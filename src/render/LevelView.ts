import * as THREE from 'three';
import type { DoorDef, LevelDefinition, LightDef, MaterialKey, SolidDef } from '../data/schema';
import type { DoorView } from '../logic/world/Door';
import { type MaterialEntry, applyWorldUvs, createMaterialLibrary } from './materials';

const HIGHLIGHT_EMISSIVE = new THREE.Color(0x4a3418);
/** Solids smaller than this (largest side, metres) cast no shadow unless they ask to. */
const TINY_SHADOW_SIZE = 0.12;
/** Self-lit materials: receiving shadows would only darken them wrongly. */
const UNLIT: ReadonlySet<MaterialKey> = new Set(['flame', 'night_sky', 'wisp', 'ember']);

interface FlickerLight {
  light: THREE.PointLight;
  base: number;
  phase: number;
}

interface OriginalEmissive {
  color: THREE.Color;
  intensity: number;
  map: THREE.Texture | null;
}

type RoundShape = 'cylinder' | 'cone' | 'sphere';

/** A Y-up unit-sized geometry, turned so its long axis runs along `axis`. */
const unitGeometry = (shape: RoundShape, axis: SolidDef['axis']): THREE.BufferGeometry => {
  const geometry =
    shape === 'cylinder'
      ? new THREE.CylinderGeometry(0.5, 0.5, 1, 20)
      : shape === 'cone'
        ? new THREE.ConeGeometry(0.5, 1, 20)
        : new THREE.SphereGeometry(0.5, 16, 12);
  if (axis === 'x') geometry.rotateZ(-Math.PI / 2);
  if (axis === 'z') geometry.rotateX(Math.PI / 2);
  return geometry;
};

interface ShadowLight {
  light: THREE.PointLight | THREE.DirectionalLight;
  /** How far the light reaches; Infinity for the moon. */
  reach: number;
}

interface DoorObject {
  view: DoorView;
  pivot: THREE.Group;
}

/**
 * Builds and updates the three.js scene graph for a level. It only READS the
 * level definition and logic views; it never changes the simulation.
 */
export class LevelView {
  readonly root = new THREE.Group();
  private readonly materials: Record<MaterialKey, MaterialEntry>;
  /** Meshes of every inspectable object, by inspectable ID. */
  private readonly meshesById = new Map<string, THREE.Mesh[]>();
  /** Round unit geometries, shared by every mesh of the same shape and axis. */
  private readonly unitGeometries = new Map<string, THREE.BufferGeometry>();
  private readonly doors: DoorObject[] = [];
  private readonly flickers: FlickerLight[] = [];
  /** Shadow-casting lights. The level is static, so their maps are drawn once and redrawn only when a door moves nearby. */
  private readonly shadowLights: ShadowLight[] = [];
  private highlightedId: string | null = null;

  constructor(level: LevelDefinition, doors: ReadonlyMap<string, DoorView>) {
    this.root.name = `level:${level.id}`;
    this.materials = createMaterialLibrary();
    for (const solid of level.solids) this.addSolid(solid);
    for (const def of level.doors) {
      const view = doors.get(def.id);
      if (!view) throw new Error(`No logic door for "${def.id}"`);
      this.addDoor(def, view);
    }
    for (const light of level.lights) this.addLight(light);
  }

  /** Called once per rendered frame. `alpha` interpolates between logic ticks. */
  update(alpha: number, time: number, targetId: string | null): void {
    for (const { view, pivot } of this.doors) {
      const yaw = THREE.MathUtils.lerp(view.previousYaw, view.yaw, alpha);
      if (yaw === pivot.rotation.y) continue;
      pivot.rotation.y = yaw;
      this.refreshShadowsNear(pivot.position, view.def.width);
    }
    for (const f of this.flickers) {
      const t = time + f.phase;
      f.light.intensity =
        f.base * (1 + 0.07 * Math.sin(t * 11.3) + 0.05 * Math.sin(t * 23.1 + 1.7) + 0.03 * Math.sin(t * 41.9));
    }
    this.setHighlight(targetId);
  }

  /** Asks every shadow-casting light that can reach `point` to redraw its shadow map this frame. */
  private refreshShadowsNear(point: THREE.Vector3, radius: number): void {
    for (const { light, reach } of this.shadowLights) {
      if (light.position.distanceTo(point) <= reach + radius) light.shadow.needsUpdate = true;
    }
  }

  private makeStaticShadow(light: THREE.PointLight | THREE.DirectionalLight, reach: number): void {
    light.castShadow = true;
    light.shadow.autoUpdate = false;
    light.shadow.needsUpdate = true;
    this.shadowLights.push({ light, reach });
  }

  /** Meshes belonging to an inspectable ID (empty when it has no visuals). */
  meshesOf(id: string): readonly THREE.Mesh[] {
    return this.meshesById.get(id) ?? [];
  }

  dispose(): void {
    this.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        const material = obj.material as THREE.Material;
        if (obj.userData['ownMaterial']) material.dispose();
      }
    });
    for (const entry of Object.values(this.materials)) {
      const material = entry.material as THREE.MeshStandardMaterial;
      material.map?.dispose();
      material.emissiveMap?.dispose();
      material.dispose();
    }
  }

  private setHighlight(id: string | null): void {
    if (id === this.highlightedId) return;
    if (this.highlightedId) this.paintHighlight(this.highlightedId, false);
    if (id) this.paintHighlight(id, true);
    this.highlightedId = id;
  }

  private paintHighlight(id: string, on: boolean): void {
    for (const mesh of this.meshesOf(id)) {
      const material = mesh.material;
      if (!(material instanceof THREE.MeshStandardMaterial)) continue;
      const original = mesh.userData['emissive'] as OriginalEmissive;
      material.emissive.copy(on ? HIGHLIGHT_EMISSIVE : original.color);
      material.emissiveIntensity = on ? 1 : original.intensity;
      // A glow map (the tapestry's lamp, embers) would confine the highlight to the glowing spots.
      if (original.map) {
        material.emissiveMap = on ? null : original.map;
        material.needsUpdate = true;
      }
    }
  }

  private createMesh(
    material: MaterialKey,
    shape: SolidDef['shape'],
    size: THREE.Vector3,
    id?: string,
    axis?: SolidDef['axis'],
  ): THREE.Mesh {
    const entry = this.materials[material];
    let geometry: THREE.BufferGeometry;
    let scale = new THREE.Vector3(1, 1, 1);
    if (shape === 'cylinder' || shape === 'cone' || shape === 'sphere') {
      // `size` is the bounding box in the solid's own frame, whatever the axis.
      const key = `${shape}:${axis ?? 'y'}`;
      geometry = this.unitGeometries.get(key) ?? unitGeometry(shape, axis);
      this.unitGeometries.set(key, geometry);
      scale = size.clone();
    } else {
      const box = new THREE.BoxGeometry(size.x, size.y, size.z);
      if (entry.tileSize !== null) applyWorldUvs(box, size, entry.tileSize);
      geometry = box;
    }

    // Inspectable meshes get their own material so highlighting one object
    // does not light up every object sharing the material.
    let meshMaterial = entry.material;
    const ownMaterial = id !== undefined && entry.material instanceof THREE.MeshStandardMaterial;
    if (ownMaterial) meshMaterial = entry.material.clone();

    const mesh = new THREE.Mesh(geometry, meshMaterial);
    mesh.scale.copy(scale);
    mesh.userData['ownMaterial'] = ownMaterial;
    if (id !== undefined) {
      mesh.userData['inspectableId'] = id;
      if (meshMaterial instanceof THREE.MeshStandardMaterial) {
        const original: OriginalEmissive = {
          color: meshMaterial.emissive.clone(),
          intensity: meshMaterial.emissiveIntensity,
          map: meshMaterial.emissiveMap,
        };
        mesh.userData['emissive'] = original;
      }
      const list = this.meshesById.get(id) ?? [];
      list.push(mesh);
      this.meshesById.set(id, list);
    }
    return mesh;
  }

  private addSolid(solid: SolidDef): void {
    const size = new THREE.Vector3(solid.size.x, solid.size.y, solid.size.z);
    const mesh = this.createMesh(solid.material, solid.shape, size, solid.inspectableId, solid.axis);
    mesh.position.set(solid.center.x, solid.center.y, solid.center.z);
    if (solid.rotation) {
      // Same convention as the camera: yaw first, then pitch, then roll.
      mesh.rotation.order = 'YXZ';
      mesh.rotation.set(solid.rotation.x, solid.rotation.y, solid.rotation.z);
    }
    // Tiny pieces (dice, tankards, pegs) would cost a draw call per shadow pass for an invisible shadow.
    const tiny = Math.max(solid.size.x, solid.size.y, solid.size.z) < TINY_SHADOW_SIZE;
    const casts = solid.castShadow ?? !tiny;
    mesh.castShadow = casts;
    mesh.receiveShadow = !UNLIT.has(solid.material);
    if (solid.material === 'glass' || solid.material === 'bottle_glass') mesh.renderOrder = 1;
    this.root.add(mesh);
  }

  private addDoor(def: DoorDef, view: DoorView): void {
    const pivot = new THREE.Group();
    pivot.name = `door:${def.id}`;
    pivot.position.set(def.hinge.x, def.hinge.y, def.hinge.z);
    pivot.rotation.y = view.yaw;

    const panel = this.createMesh(def.material, 'box', new THREE.Vector3(def.width, def.height, def.thickness), def.id);
    panel.position.set(def.width / 2, def.height / 2, 0);
    pivot.add(panel);

    // Iron straps and a ring handle on both faces.
    for (const side of [-1, 1]) {
      for (const y of [0.35, def.height - 0.35]) {
        const strap = this.createMesh('iron', 'box', new THREE.Vector3(def.width * 0.8, 0.05, 0.012), def.id);
        strap.position.set(def.width * 0.42, y, side * (def.thickness / 2 + 0.006));
        pivot.add(strap);
      }
      const handle = this.createMesh('brass', 'sphere', new THREE.Vector3(0.06, 0.06, 0.04), def.id);
      handle.position.set(def.width - 0.1, 1.0, side * (def.thickness / 2 + 0.02));
      pivot.add(handle);
    }

    pivot.traverse((obj) => {
      obj.castShadow = true;
      obj.receiveShadow = true;
    });
    this.root.add(pivot);
    this.doors.push({ view, pivot });
  }

  /**
   * Fits a directional light's orthographic shadow camera around every
   * shadow-casting mesh, so no part of the level is lit "through" walls.
   */
  private fitShadowCamera(light: THREE.DirectionalLight): void {
    const bounds = new THREE.Box3();
    this.root.updateMatrixWorld(true);
    this.root.traverse((obj) => {
      if (obj instanceof THREE.Mesh && obj.castShadow) bounds.expandByObject(obj);
    });
    if (bounds.isEmpty()) return;

    const view = new THREE.OrthographicCamera();
    view.position.copy(light.position);
    view.lookAt(light.target.position);
    view.updateMatrixWorld(true);

    const local = new THREE.Box3();
    const corner = new THREE.Vector3();
    for (let i = 0; i < 8; i++) {
      corner.set(i & 1 ? bounds.max.x : bounds.min.x, i & 2 ? bounds.max.y : bounds.min.y, i & 4 ? bounds.max.z : bounds.min.z);
      local.expandByPoint(corner.applyMatrix4(view.matrixWorldInverse));
    }
    const margin = 0.5;
    const cam = light.shadow.camera;
    cam.left = local.min.x - margin;
    cam.right = local.max.x + margin;
    cam.bottom = local.min.y - margin;
    cam.top = local.max.y + margin;
    cam.near = Math.max(0.1, -local.max.z - margin);
    cam.far = -local.min.z + margin;
    cam.updateProjectionMatrix();
  }

  private addLight(def: LightDef): void {
    switch (def.kind) {
      case 'hemisphere': {
        this.root.add(new THREE.HemisphereLight(def.skyColor, def.groundColor, def.intensity));
        break;
      }
      case 'directional': {
        const light = new THREE.DirectionalLight(def.color, def.intensity);
        light.position.set(def.position.x, def.position.y, def.position.z);
        light.target.position.set(def.target.x, def.target.y, def.target.z);
        if (def.castShadow) {
          this.makeStaticShadow(light, Infinity);
          light.shadow.mapSize.set(2048, 2048);
          light.shadow.bias = -0.0004;
          light.shadow.normalBias = 0.02;
          this.fitShadowCamera(light);
        }
        this.root.add(light, light.target);
        break;
      }
      case 'point': {
        const light = new THREE.PointLight(def.color, def.intensity, def.distance, 2);
        light.position.set(def.position.x, def.position.y, def.position.z);
        if (def.castShadow) {
          this.makeStaticShadow(light, def.distance);
          light.shadow.mapSize.set(1024, 1024);
          light.shadow.camera.near = 0.05;
          light.shadow.bias = -0.002;
          light.shadow.normalBias = 0.02;
        }
        if (def.flicker) this.flickers.push({ light, base: def.intensity, phase: this.flickers.length * 3.1 });
        this.root.add(light);
        break;
      }
    }
  }
}
