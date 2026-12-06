import * as THREE from 'three';
import type { MaterialKey } from '../data/schema';
import * as tex from './textures';

export interface MaterialEntry {
  material: THREE.Material;
  /**
   * World size, in metres, covered by one texture tile. `null` stretches the
   * texture once over each face (paintings, letters, the sky backdrop).
   */
  tileSize: number | null;
}

const standard = (params: THREE.MeshStandardMaterialParameters): THREE.MeshStandardMaterial =>
  new THREE.MeshStandardMaterial({ roughness: 0.85, metalness: 0, ...params });

/** Builds every material once; meshes share them (cloned only for highlighting). */
export const createMaterialLibrary = (): Record<MaterialKey, MaterialEntry> => ({
  wood_floor: { material: standard({ map: tex.makeTexture(1, tex.planks('#5a3d26', 6)) }), tileSize: 1.2 },
  wood_dark: { material: standard({ map: tex.makeTexture(2, tex.grain('#3f2a1a')) }), tileSize: 0.8 },
  wood_light: { material: standard({ map: tex.makeTexture(3, tex.grain('#7a5636')) }), tileSize: 0.8 },
  wood_beam: { material: standard({ map: tex.makeTexture(4, tex.grain('#2e1f14')) }), tileSize: 1.0 },
  plaster: { material: standard({ map: tex.makeTexture(5, tex.plaster), roughness: 0.95 }), tileSize: 1.6 },
  stone: { material: standard({ map: tex.makeTexture(6, tex.stone), roughness: 0.95 }), tileSize: 1.2 },
  linen: { material: standard({ map: tex.makeTexture(7, tex.cloth('#d8cdb4')), roughness: 1 }), tileSize: 0.5 },
  wool_red: { material: standard({ map: tex.makeTexture(8, tex.cloth('#7d2622')), roughness: 1 }), tileSize: 0.5 },
  iron: { material: standard({ color: 0x2b2b2e, metalness: 0.8, roughness: 0.55 }), tileSize: null },
  brass: { material: standard({ color: 0xb08a3c, metalness: 0.9, roughness: 0.35 }), tileSize: null },
  ceramic: { material: standard({ color: 0xd9d2c2, roughness: 0.4 }), tileSize: null },
  wax: { material: standard({ color: 0xeee3c4, roughness: 0.6, emissive: 0x3a2008, emissiveIntensity: 0.6 }), tileSize: null },
  flame: { material: new THREE.MeshBasicMaterial({ color: 0xffd27a }), tileSize: null },
  parchment: { material: standard({ map: tex.makeTexture(10, tex.parchment, 256, false) }), tileSize: null },
  glass: {
    material: new THREE.MeshStandardMaterial({
      color: 0x9fb6c8,
      roughness: 0.1,
      metalness: 0,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    }),
    tileSize: null,
  },
  night_sky: { material: new THREE.MeshBasicMaterial({ map: tex.makeTexture(12, tex.nightSky, 1024, false) }), tileSize: null },
  lavender: { material: standard({ map: tex.makeTexture(13, tex.lavender), roughness: 1 }), tileSize: 0.3 },
  rushes: { material: standard({ map: tex.makeTexture(9, tex.rushes), roughness: 1 }), tileSize: 0.6 },
  tapestry: {
    material: standard({
      map: tex.makeTexture(11, tex.tapestry(), 512, false),
      emissiveMap: tex.makeTexture(11, tex.tapestry(true), 256, false),
      emissive: 0xffffff,
      emissiveIntensity: 0.9,
      roughness: 1,
    }),
    tileSize: null,
  },
  wool_green: { material: standard({ map: tex.makeTexture(14, tex.cloth('#34492c')), roughness: 1 }), tileSize: 0.5 },
  bone: { material: standard({ color: 0xd8ccae, roughness: 0.7 }), tileSize: null },
  pewter: { material: standard({ color: 0x8a8c8e, metalness: 0.7, roughness: 0.45 }), tileSize: null },
  bottle_glass: {
    material: new THREE.MeshStandardMaterial({
      color: 0x2f5a3a,
      roughness: 0.15,
      metalness: 0.1,
      transparent: true,
      opacity: 0.75,
    }),
    tileSize: null,
  },
  ember: {
    material: standard({ map: tex.makeTexture(15, tex.ember), emissiveMap: tex.makeTexture(15, tex.ember), emissive: 0xffffff, emissiveIntensity: 1.4 }),
    tileSize: 0.5,
  },
  wisp: { material: new THREE.MeshBasicMaterial({ color: 0xb8fff0 }), tileSize: null },
});

/**
 * Rescales a BoxGeometry's UVs so textures tile by world size instead of
 * stretching once per face. Face order in three.js: +x, -x, +y, -y, +z, -z.
 */
export const applyWorldUvs = (geometry: THREE.BoxGeometry, size: THREE.Vector3, tileSize: number): void => {
  const uv = geometry.getAttribute('uv') as THREE.BufferAttribute;
  const faceDims: Array<[number, number]> = [
    [size.z, size.y],
    [size.z, size.y],
    [size.x, size.z],
    [size.x, size.z],
    [size.x, size.y],
    [size.x, size.y],
  ];
  const perFace = uv.count / 6;
  for (let face = 0; face < 6; face++) {
    const [u, v] = faceDims[face]!;
    for (let i = 0; i < perFace; i++) {
      const index = face * perFace + i;
      uv.setXY(index, (uv.getX(index) * u) / tileSize, (uv.getY(index) * v) / tileSize);
    }
  }
  uv.needsUpdate = true;
};
