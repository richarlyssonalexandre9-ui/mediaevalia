/**
 * Small furniture builders. Each prefab is authored in its own local space
 * (origin on the floor at the centre of its footprint, front facing -Z) and
 * placed with `place()`, which only allows quarter turns so that colliders
 * stay axis-aligned.
 *
 * Pure data helpers: no three.js, no logic imports.
 */
import type { MaterialKey, SolidDef, SolidShape, Vec3 } from './schema';

export type QuarterTurns = 0 | 1 | 2 | 3;

export interface PartOptions {
  shape?: SolidShape;
  collide?: boolean;
  castShadow?: boolean;
}

/** One solid, from a centre and a size given as tuples. */
export const part = (
  center: readonly [number, number, number],
  size: readonly [number, number, number],
  material: MaterialKey,
  options: PartOptions = {},
): SolidDef => ({
  center: { x: center[0], y: center[1], z: center[2] },
  size: { x: size[0], y: size[1], z: size[2] },
  material,
  ...options,
});

/** A solid given by its min and max corners — handy for walls and floors. */
export const slab = (
  min: readonly [number, number, number],
  max: readonly [number, number, number],
  material: MaterialKey,
  options: PartOptions = {},
): SolidDef =>
  part(
    [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2, (min[2] + max[2]) / 2],
    [max[0] - min[0], max[1] - min[1], max[2] - min[2]],
    material,
    options,
  );

/** Same rotation as three.js `rotation.y = turns * π/2`, exact for quarter turns. */
const rotateQuarter = (x: number, z: number, turns: QuarterTurns): [number, number] => {
  switch (turns) {
    case 0:
      return [x, z];
    case 1:
      return [z, -x];
    case 2:
      return [-x, -z];
    case 3:
      return [-z, x];
  }
};

/**
 * Moves local-space parts into the world: rotate by `turns` quarter turns
 * about +Y, translate to `at`, and tag every part with `inspectableId`.
 */
export const place = (
  parts: readonly SolidDef[],
  at: Vec3,
  turns: QuarterTurns = 0,
  inspectableId?: string,
): SolidDef[] =>
  parts.map((p) => {
    const [x, z] = rotateQuarter(p.center.x, p.center.z, turns);
    const swap = turns % 2 === 1;
    const placed: SolidDef = {
      ...p,
      center: { x: at.x + x, y: at.y + p.center.y, z: at.z + z },
      size: swap ? { x: p.size.z, y: p.size.y, z: p.size.x } : { ...p.size },
    };
    if (inspectableId !== undefined) placed.inspectableId = inspectableId;
    return placed;
  });

const DECOR = { collide: false } as const;

/** 1 m × 2 m bed, headboard toward +Z. */
export const bed = (): SolidDef[] => [
  part([0, 0.25, 0], [1.0, 0.26, 2.0], 'wood_dark'),
  ...[-0.45, 0.45].flatMap((x) =>
    [-0.95, 0.95].map((z) => part([x, 0.06, z], [0.08, 0.12, 0.08], 'wood_dark', DECOR)),
  ),
  part([0, 0.46, 0.02], [0.92, 0.16, 1.9], 'linen'),
  part([0, 0.565, -0.3], [0.97, 0.06, 1.32], 'wool_red', DECOR),
  part([0, 0.59, 0.7], [0.62, 0.11, 0.34], 'linen', DECOR),
  part([0, 0.55, 0.98], [1.04, 1.1, 0.06], 'wood_dark'),
  part([0, 0.32, -0.98], [1.04, 0.64, 0.06], 'wood_dark'),
];

/** Iron-banded travel chest, 0.8 m wide. */
export const chest = (): SolidDef[] => [
  part([0, 0.21, 0], [0.8, 0.42, 0.46], 'wood_dark'),
  part([0, 0.46, 0], [0.82, 0.08, 0.48], 'wood_dark', DECOR),
  part([-0.25, 0.25, 0], [0.05, 0.5, 0.49], 'iron', DECOR),
  part([0.25, 0.25, 0], [0.05, 0.5, 0.49], 'iron', DECOR),
  part([0, 0.4, -0.245], [0.08, 0.1, 0.02], 'brass', DECOR),
];

/** Simple four-legged table. */
export const table = (width = 1.0, depth = 0.65, height = 0.75): SolidDef[] => {
  const top = 0.05;
  const legH = height - top;
  return [
    part([0, height - top / 2, 0], [width, top, depth], 'wood_light'),
    ...[-1, 1].flatMap((sx) =>
      [-1, 1].map((sz) =>
        part([sx * (width / 2 - 0.06), legH / 2, sz * (depth / 2 - 0.06)], [0.06, legH, 0.06], 'wood_light', DECOR),
      ),
    ),
  ];
};

/** Chair facing -Z, backrest at +Z. */
export const chair = (): SolidDef[] => [
  part([0, 0.44, 0], [0.44, 0.05, 0.44], 'wood_light'),
  ...[-0.19, 0.19].flatMap((x) =>
    [-0.19, 0.19].map((z) => part([x, 0.21, z], [0.045, 0.42, 0.045], 'wood_light', DECOR)),
  ),
  part([-0.19, 0.72, 0.19], [0.045, 0.52, 0.045], 'wood_light', DECOR),
  part([0.19, 0.72, 0.19], [0.045, 0.52, 0.045], 'wood_light', DECOR),
  part([0, 0.84, 0.19], [0.42, 0.2, 0.03], 'wood_light', DECOR),
];

/** Tall wardrobe, doors facing -Z. */
export const wardrobe = (): SolidDef[] => [
  part([0, 1.0, 0], [1.1, 2.0, 0.55], 'wood_dark'),
  part([0, 2.03, 0.01], [1.18, 0.06, 0.6], 'wood_dark', DECOR),
  part([-0.27, 1.05, -0.285], [0.5, 1.75, 0.02], 'wood_light', DECOR),
  part([0.27, 1.05, -0.285], [0.5, 1.75, 0.02], 'wood_light', DECOR),
  part([-0.06, 1.05, -0.305], [0.03, 0.12, 0.02], 'brass', DECOR),
  part([0.06, 1.05, -0.305], [0.03, 0.12, 0.02], 'brass', DECOR),
];

/** Washstand with basin, pitcher and towel. */
export const washstand = (): SolidDef[] => [
  ...table(0.6, 0.42, 0.8),
  part([0, 0.86, 0.02], [0.38, 0.1, 0.38], 'ceramic', { ...DECOR, shape: 'cylinder' }),
  part([0.21, 0.93, -0.1], [0.12, 0.24, 0.12], 'ceramic', { ...DECOR, shape: 'cylinder' }),
  part([-0.31, 0.62, 0], [0.02, 0.3, 0.26], 'linen', DECOR),
];

/** Candle in a brass dish. The light itself is a LightDef in the level. */
export const candle = (): SolidDef[] => [
  part([0, 0.01, 0], [0.08, 0.02, 0.08], 'brass', { shape: 'cylinder', collide: false }),
  part([0, 0.09, 0], [0.035, 0.14, 0.035], 'wax', { shape: 'cylinder', collide: false }),
  part([0, 0.185, 0], [0.022, 0.05, 0.022], 'flame', { shape: 'sphere', collide: false, castShadow: false }),
];

/** Wall lantern, mounted on a wall behind it at local +Z. */
export const wallLantern = (): SolidDef[] => [
  part([0, 0, 0.09], [0.04, 0.04, 0.18], 'iron', { collide: false, castShadow: false }),
  part([0, 0.11, 0], [0.16, 0.03, 0.16], 'iron', { collide: false, castShadow: false }),
  part([0, 0.0, 0], [0.13, 0.19, 0.13], 'glass', { collide: false, castShadow: false }),
  part([0, -0.1, 0], [0.15, 0.025, 0.15], 'iron', { collide: false, castShadow: false }),
  part([0, -0.02, 0], [0.025, 0.06, 0.025], 'flame', { shape: 'sphere', collide: false, castShadow: false }),
];

/** Frame trims around a door opening, on a wall face (front facing -Z). */
export const doorTrim = (width: number, height: number): SolidDef[] => [
  part([-width / 2 - 0.05, height / 2 + 0.05, 0], [0.1, height + 0.1, 0.03], 'wood_dark', DECOR),
  part([width / 2 + 0.05, height / 2 + 0.05, 0], [0.1, height + 0.1, 0.03], 'wood_dark', DECOR),
  part([0, height + 0.05, 0], [width + 0.2, 0.1, 0.03], 'wood_dark', DECOR),
];

/** Tags already-placed solids with an inspectable ID (for one-off objects). */
export const tag = (inspectableId: string, parts: readonly SolidDef[]): SolidDef[] =>
  parts.map((p) => ({ ...p, inspectableId }));
