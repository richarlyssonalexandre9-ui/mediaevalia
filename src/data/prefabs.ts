/**
 * Small furniture builders. Each prefab is authored in its own local space
 * (origin on the floor at the centre of its footprint, front facing -Z) and
 * placed with `place()`, which only allows quarter turns so that colliders
 * stay axis-aligned.
 *
 * Pure data helpers: no three.js, no logic imports.
 */
import type { MaterialKey, SolidDef, Vec3 } from './schema';

export type QuarterTurns = 0 | 1 | 2 | 3;

export type PartOptions = Pick<SolidDef, 'shape' | 'axis' | 'rotation' | 'collide' | 'castShadow'>;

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
    if (swap && p.axis !== undefined && p.axis !== 'y') placed.axis = p.axis === 'x' ? 'z' : 'x';
    // Rotations are applied yaw-first (Y-X-Z), so a quarter turn just adds to the yaw.
    if (p.rotation) placed.rotation = { ...p.rotation, y: p.rotation.y + (turns * Math.PI) / 2 };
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

/** Large carved linen chest (the inn's), front facing -Z. */
export const coffer = (): SolidDef[] => [
  part([0, 0.24, 0], [1.0, 0.48, 0.5], 'wood_dark'),
  part([0, 0.51, 0], [1.04, 0.06, 0.54], 'wood_dark', DECOR),
  part([-0.25, 0.25, -0.255], [0.36, 0.3, 0.02], 'wood_light', DECOR),
  part([0.25, 0.25, -0.255], [0.36, 0.3, 0.02], 'wood_light', DECOR),
  part([0, 0.44, -0.27], [0.07, 0.08, 0.02], 'iron', DECOR),
];

/** Wall peg rail with a hanging cloak; mounted on a wall at local +Z. */
export const cloakPegs = (): SolidDef[] => [
  part([0, 1.72, 0.03], [0.8, 0.07, 0.04], 'wood_beam', DECOR),
  ...[-0.28, 0, 0.28].map((x) => part([x, 1.72, -0.02], [0.03, 0.03, 0.08], 'wood_dark', DECOR)),
  part([-0.1, 1.2, -0.03], [0.5, 1.0, 0.05], 'wool_green', DECOR),
  part([-0.1, 1.66, -0.06], [0.2, 0.09, 0.05], 'wool_green', DECOR),
];

/** Three-legged stool with a basin and an ewer: medieval washing. */
export const basinStool = (): SolidDef[] => [
  part([0, 0.5, 0], [0.42, 0.06, 0.42], 'wood_light', { shape: 'cylinder' }),
  ...[0, 2.1, 4.2].map((a) =>
    part([Math.cos(a) * 0.14, 0.235, Math.sin(a) * 0.14], [0.045, 0.47, 0.045], 'wood_light', DECOR),
  ),
  part([0, 0.58, 0], [0.36, 0.1, 0.36], 'ceramic', { ...DECOR, shape: 'cylinder' }),
  part([0.28, 0.13, 0.12], [0.13, 0.26, 0.13], 'ceramic', { ...DECOR, shape: 'cylinder' }),
  part([0.28, 0.29, 0.12], [0.08, 0.06, 0.08], 'ceramic', { ...DECOR, shape: 'cone' }),
];

/** Long trestle table (length along X). */
export const trestleTable = (length = 2.0, depth = 0.8, height = 0.76): SolidDef[] => [
  part([0, height - 0.03, 0], [length, 0.06, depth], 'wood_light'),
  ...[-1, 1].map((sx) => part([sx * (length / 2 - 0.25), (height - 0.06) / 2, 0], [0.08, height - 0.06, depth - 0.2], 'wood_dark', DECOR)),
  ...[-1, 1].map((sx) => part([sx * (length / 2 - 0.25), 0.04, 0], [0.12, 0.08, depth - 0.05], 'wood_dark', DECOR)),
  part([0, 0.3, 0], [length - 0.5, 0.06, 0.06], 'wood_dark', DECOR),
];

/** Plank bench (length along X). */
export const bench = (length = 1.8): SolidDef[] => [
  part([0, 0.42, 0], [length, 0.05, 0.3], 'wood_light'),
  ...[-1, 1].map((sx) => part([sx * (length / 2 - 0.15), 0.2, 0], [0.05, 0.4, 0.26], 'wood_dark', DECOR)),
];

/** High-backed oak chair facing -Z. */
export const highChair = (): SolidDef[] => [
  part([0, 0.45, 0], [0.55, 0.06, 0.5], 'wood_dark'),
  ...[-0.23, 0.23].flatMap((x) => [-0.2, 0.2].map((z) => part([x, 0.21, z], [0.06, 0.42, 0.06], 'wood_dark', DECOR))),
  part([0, 0.95, 0.23], [0.55, 1.0, 0.06], 'wood_dark', DECOR),
  part([0, 0.75, 0.2], [0.45, 0.5, 0.02], 'wool_red', DECOR),
];

/** A barrel lying on its side along X, on a low cradle. */
export const keg = (): SolidDef[] => [
  part([0, 0.36, 0], [0.75, 0.56, 0.56], 'wood_light', { shape: 'cylinder', axis: 'x' }),
  ...[-0.24, 0.24].map((x) => part([x, 0.36, 0], [0.04, 0.58, 0.58], 'iron', { ...DECOR, shape: 'cylinder', axis: 'x' })),
  part([-0.39, 0.3, 0], [0.04, 0.04, 0.04], 'brass', DECOR),
  part([0, 0.05, 0], [0.6, 0.1, 0.5], 'wood_dark'),
];

/** Pewter tankard. */
export const tankard = (): SolidDef[] => [
  part([0, 0.07, 0], [0.09, 0.14, 0.09], 'pewter', { ...DECOR, shape: 'cylinder' }),
  part([0.06, 0.07, 0], [0.03, 0.09, 0.015], 'pewter', DECOR),
];

/** Wooden plate. */
export const plate = (): SolidDef[] => [part([0, 0.01, 0], [0.24, 0.02, 0.24], 'wood_light', { ...DECOR, shape: 'cylinder' })];

/** Candle in a brass dish. The light itself is a LightDef in the level. */
export const candle = (): SolidDef[] => [
  // No shadows: next to a light (as on a chandelier) a candle would throw a huge one.
  part([0, 0.01, 0], [0.08, 0.02, 0.08], 'brass', { shape: 'cylinder', collide: false, castShadow: false }),
  part([0, 0.09, 0], [0.035, 0.14, 0.035], 'wax', { shape: 'cylinder', collide: false, castShadow: false }),
  part([0, 0.185, 0], [0.022, 0.05, 0.022], 'flame', { shape: 'sphere', collide: false, castShadow: false }),
];

/**
 * Wagon-wheel chandelier with candles, hung from a chain `chain` metres long.
 * Origin at the centre of the wheel. Its light is a LightDef in the level.
 */
export const candleWheel = (chain: number, radius = 0.45): SolidDef[] => {
  const sides = 8;
  const sideLength = 2 * radius * Math.tan(Math.PI / sides) + 0.02;
  const rim = Array.from({ length: sides }, (_, i) => {
    const a = ((i + 0.5) / sides) * Math.PI * 2;
    return part([Math.cos(a) * radius, 0, Math.sin(a) * radius], [sideLength, 0.06, 0.06], 'wood_dark', {
      ...DECOR,
      rotation: { x: 0, y: Math.PI / 2 - a, z: 0 },
    });
  });
  const candles = [0, 1, 2, 3, 4, 5].flatMap((i) => {
    const a = (i / 6) * Math.PI * 2;
    return candle().map((p) => ({
      ...p,
      center: { x: p.center.x + Math.cos(a) * radius, y: p.center.y + 0.03, z: p.center.z + Math.sin(a) * radius },
    }));
  });
  return [
    ...rim,
    part([0, 0, 0], [radius * 2, 0.04, 0.05], 'wood_dark', DECOR),
    part([0, 0, 0], [0.05, 0.04, radius * 2], 'wood_dark', DECOR),
    // The chain runs through where the level puts the light: it must not cast a shadow.
    part([0, 0.03 + chain / 2, 0], [0.025, chain, 0.025], 'iron', { ...DECOR, castShadow: false }),
    ...candles,
  ];
};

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
