/**
 * Data contract shared by every layer.
 *
 * This file is a leaf: it imports nothing. It describes levels and inspectable
 * content as plain serialisable data. The logic layer reads the parts it needs
 * (colliders, doors, interaction volumes, spawn) and the render layer reads the
 * visual parts (materials, shapes, lights). Neither layer owns the other's data.
 *
 * Units: metres. Axes: +Y up, right-handed. Yaw is a rotation about +Y,
 * positive = counter-clockwise seen from above (same convention as three.js
 * `object.rotation.y`). A yaw of 0 faces -Z.
 */

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

/** Axis-aligned box described by its centre and full size. */
export interface BoxSpec {
  center: Vec3;
  size: Vec3;
}

/**
 * Visual material keys. The render layer maps each key to a three.js material;
 * the logic layer never looks at them.
 */
export type MaterialKey =
  | 'wood_floor'
  | 'wood_dark'
  | 'wood_light'
  | 'wood_beam'
  | 'plaster'
  | 'stone'
  | 'linen'
  | 'wool_red'
  | 'iron'
  | 'brass'
  | 'ceramic'
  | 'wax'
  | 'flame'
  | 'parchment'
  | 'glass'
  | 'night_sky'
  | 'lavender'
  | 'rushes'
  | 'tapestry'
  | 'wool_green'
  | 'bone'
  | 'pewter'
  | 'bottle_glass'
  | 'ember'
  | 'wisp';

export type SolidShape = 'box' | 'cylinder' | 'cone' | 'sphere';

/**
 * A piece of static geometry. It is drawn by the render layer and, unless
 * `collide` is false, becomes an axis-aligned collider in the logic layer.
 * Colliding solids must stay axis-aligned (no free rotation): the collider is
 * always the box `center ± size / 2`, whatever the visual `shape`.
 */
export interface SolidDef extends BoxSpec {
  material: MaterialKey;
  shape?: SolidShape;
  /**
   * Long axis of a cylinder or cone (default 'y', standing up). Use 'x'/'z' for
   * barrels and logs lying down; `size` is still the world-space box, so the
   * collider stays exact.
   */
  axis?: 'x' | 'y' | 'z';
  /**
   * Visual-only rotation in radians, applied in Y-X-Z order (yaw first).
   * Only allowed together with `collide: false` — colliders never rotate.
   */
  rotation?: Vec3;
  /** Defaults to true. Set to false for decoration (rugs, trims, flames...). */
  collide?: boolean;
  /** Defaults to true. Set to false for emissive or transparent pieces. */
  castShadow?: boolean;
  /**
   * Marks this solid as (part of) an inspectable object. The render layer uses
   * it to highlight the object; the logic layer uses it to derive the
   * interaction volume and to stop the solid from hiding its own object.
   */
  inspectableId?: string;
}

/**
 * A door. Its panel is a box hinged on one vertical edge.
 * In door-local space the panel spans x ∈ [0, width], y ∈ [0, height],
 * z ∈ [-thickness/2, thickness/2]; the hinge is the local origin.
 */
export interface DoorDef {
  /** Inspectable ID of the door (name, locked text...). Must be registered. */
  id: string;
  hinge: Vec3;
  width: number;
  height: number;
  thickness: number;
  /** Yaw of the closed panel. Must be a multiple of π/2. */
  closedYaw: number;
  /** Signed swing added to `closedYaw` when fully open: +π/2 or -π/2. */
  openAngle: number;
  locked?: boolean;
  material: MaterialKey;
}

/**
 * An object the player can aim at and interact with. `bounds` is the
 * interaction volume; when omitted it is the union of every solid tagged with
 * the same `inspectableId`, slightly inflated.
 */
export interface InteractableDef {
  id: string;
  bounds?: BoxSpec;
}

export type LightDef =
  | {
      kind: 'point';
      position: Vec3;
      color: number;
      intensity: number;
      distance: number;
      castShadow?: boolean;
      /** Candle/torch style flicker, purely visual. */
      flicker?: boolean;
    }
  | {
      kind: 'directional';
      position: Vec3;
      target: Vec3;
      color: number;
      intensity: number;
      castShadow?: boolean;
    }
  | {
      kind: 'hemisphere';
      skyColor: number;
      groundColor: number;
      intensity: number;
    };

/**
 * A part of a level (one floor, a staircase...). Sections are merged into a
 * single LevelDefinition with `buildLevel()` from `data/levelBuilder.ts`.
 */
export interface LevelSection {
  solids?: SolidDef[];
  blockers?: BoxSpec[];
  doors?: DoorDef[];
  interactables?: InteractableDef[];
  lights?: LightDef[];
}

export interface LevelDefinition {
  id: string;
  name: string;
  spawn: { position: Vec3; yaw: number; pitch?: number };
  solids: SolidDef[];
  /** Invisible colliders. They block movement but never block interaction rays. */
  blockers: BoxSpec[];
  doors: DoorDef[];
  interactables: InteractableDef[];
  lights: LightDef[];
  /** Background colour (render only). */
  background: number;
}

/**
 * Text content of an inspectable object, identified by a unique, permanent ID.
 * All player-facing text is written in English.
 */
export interface InspectableDef {
  /** Format: `<area>.<object>`, lower snake case, e.g. `tavern_room.letter`. */
  id: string;
  /** Short display name used in the interaction prompt, e.g. "Letter". */
  name: string;
  /** Paragraphs shown the first time the object is inspected. */
  text: string[];
  /** Paragraphs shown on later inspections. Falls back to `text`. */
  repeatText?: string[];
}
