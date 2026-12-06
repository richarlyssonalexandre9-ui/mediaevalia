/**
 * The Crooked Lantern — ground floor: the common room.
 *
 * Top view (metres; -Z is "north"). The stairs come down along the north wall
 * and land behind the bar side of the room.
 *
 *   z=-4.2 ┌───────────────────────────[Kitchen]──┬──stairs ↓ (to x=9)──┬────┐
 *          │ ▓  table    table                    │                      │foot│
 *          │ ▓  (lute)                            └──────rail────────────┘    │
 *          │ hearth chair  ▪post       ▪post                      bottles ░ │
 *          │ ▓  table    table                         ║bar║   hatch     ░ │
 *          │ ▓  (dice)                                 ║   ║  kegs ○○○    │
 *   z= 2.2 └──[shutters]────[shutters]───[Front door]──notices──────────────┘
 *        x=-7.2                                                       x=10.2
 */
import {
  bench,
  candle,
  candleWheel,
  highChair,
  keg,
  part,
  place,
  plate,
  slab,
  tag,
  tankard,
  trestleTable,
  wallLantern,
} from '../../prefabs';
import type { PartOptions } from '../../prefabs';
import type { DoorDef, LevelSection, SolidDef, Vec3 } from '../../schema';
import { BUILDING, GROUND } from './dimensions';

const G = GROUND.floor;
const C = GROUND.ceiling;
const S = GROUND.slabTop;
const { west, east, north, south } = BUILDING;
const QUARTER = Math.PI / 2;
const DECOR = { collide: false } as const;

/** Raises local parts (authored with y = 0 at the floor) onto the ground floor. */
const at = (x: number, z: number, y: number = G): Vec3 => ({ x, y, z });

// ---------------------------------------------------------------- structure
const structure: SolidDef[] = [
  slab([west, G - 0.3, north], [east, G, south], 'wood_floor'),
  // Ceiling: the underside of the upstairs floor, with a hole over the stairs (x 6..9, z -4..-2.2).
  slab([west, C, -2.2], [east, S, south], 'wood_floor'),
  slab([west, C, north], [6.0, S, -2.2], 'wood_floor'),
  slab([9.0, C, north], [east, S, -2.2], 'wood_floor'),
  // Outer walls (the north wall at x 6..9.2 belongs to the stairwell).
  slab([west, G, 2.0], [east, S, south], 'plaster'),
  slab([west, G, north], [-7.0, S, south], 'plaster'),
  slab([10.0, G, north], [east, S, south], 'plaster'),
  slab([west, G, north], [6.0, S, -4.0], 'plaster'),
  slab([9.2, G, north], [east, S, -4.0], 'plaster'),
];

const wainscot = (from: number, to: number, z: number): SolidDef =>
  part([(from + to) / 2, G + 0.5, z], [to - from, 1.0, 0.03], 'wood_dark', DECOR);

const timber: SolidDef[] = [
  // Posts holding up the long beam over the middle aisle.
  ...[-1.5, 3.5].map((x) => slab([x - 0.12, G, -1.12], [x + 0.12, C, -0.88], 'wood_beam')),
  part([1.5, C - 0.13, -1.0], [17.0, 0.26, 0.26], 'wood_beam', DECOR),
  ...[-5.0, -1.5, 3.5].map((x) => part([x, C - 0.11, -1.0], [0.22, 0.22, 6.0], 'wood_beam', DECOR)),
  part([7.5, C - 0.11, -0.1], [0.22, 0.22, 4.2], 'wood_beam', DECOR),
  part([9.6, C - 0.11, -1.0], [0.22, 0.22, 6.0], 'wood_beam', DECOR),
  // Wainscot along the long walls.
  wainscot(-7.0, 3.3, 1.985),
  wainscot(4.7, 10.0, 1.985),
  wainscot(-7.0, 2.4, -3.985),
  wainscot(3.6, 6.0, -3.985),
];

// ------------------------------------------------------------------- hearth
const fireX = -6.55;
const fireZ = -1.2;
const hearthStructure: SolidDef[] = [
  // Chimney breast with a firebox opening facing east (z -1.75..-0.65, 1 m tall).
  slab([-7.0, G, -2.2], [-6.3, C, -1.75], 'stone'),
  slab([-7.0, G, -0.65], [-6.3, C, -0.2], 'stone'),
  slab([-7.0, G + 1.0, -1.75], [-6.3, C, -0.65], 'stone'),
  slab([-7.0, G, -1.75], [-6.75, G + 1.0, -0.65], 'stone'),
  slab([-6.75, G, -1.75], [-6.3, G + 0.06, -0.65], 'stone'),
  // Hearthstone in front, and the mantel shelf.
  slab([-6.3, G, -2.35], [-5.75, G + 0.06, -0.05], 'stone'),
  slab([-6.32, G + 1.0, -2.35], [-6.1, G + 1.1, -0.05], 'wood_beam'),
];

const fire: SolidDef[] = tag('tavern_common.hearth', [
  part([fireX, G + 0.13, fireZ - 0.15], [0.13, 0.13, 0.75], 'wood_dark', { ...DECOR, shape: 'cylinder', axis: 'z' }),
  part([fireX + 0.12, G + 0.13, fireZ + 0.1], [0.12, 0.12, 0.65], 'wood_dark', { ...DECOR, shape: 'cylinder', axis: 'z' }),
  part([fireX + 0.05, G + 0.24, fireZ], [0.11, 0.11, 0.6], 'wood_dark', { ...DECOR, shape: 'cylinder', axis: 'z' }),
  part([fireX + 0.05, G + 0.09, fireZ], [0.38, 0.05, 0.85], 'ember', { ...DECOR, castShadow: false }),
  part([fireX + 0.05, G + 0.42, fireZ - 0.1], [0.15, 0.36, 0.15], 'flame', { ...DECOR, shape: 'cone', castShadow: false }),
  part([fireX + 0.1, G + 0.38, fireZ + 0.2], [0.11, 0.26, 0.11], 'flame', { ...DECOR, shape: 'cone', castShadow: false }),
  part([fireX, G + 0.36, fireZ - 0.35], [0.1, 0.22, 0.1], 'flame', { ...DECOR, shape: 'cone', castShadow: false }),
]);

// The wyvern skull above the mantel, snout pointing into the room.
const skullY = G + 1.72;
const wyvernSkull: SolidDef[] = tag('tavern_common.wyvern_skull', [
  part([-6.28, skullY, fireZ], [0.04, 0.5, 0.62], 'wood_dark', DECOR),
  part([-6.12, skullY + 0.04, fireZ], [0.34, 0.26, 0.3], 'bone', { ...DECOR, shape: 'sphere' }),
  part([-5.9, skullY - 0.03, fireZ], [0.32, 0.12, 0.16], 'bone', DECOR),
  part([-5.95, skullY - 0.13, fireZ], [0.3, 0.04, 0.13], 'bone', DECOR),
  part([-5.99, skullY + 0.06, fireZ - 0.09], [0.05, 0.05, 0.05], 'iron', { ...DECOR, shape: 'sphere' }),
  part([-5.99, skullY + 0.06, fireZ + 0.09], [0.05, 0.05, 0.05], 'iron', { ...DECOR, shape: 'sphere' }),
  part([-6.2, skullY + 0.27, fireZ - 0.17], [0.06, 0.34, 0.06], 'bone', { ...DECOR, shape: 'cone', rotation: { x: -0.5, y: 0, z: 0.7 } }),
  part([-6.2, skullY + 0.27, fireZ + 0.17], [0.06, 0.34, 0.06], 'bone', { ...DECOR, shape: 'cone', rotation: { x: 0.5, y: 0, z: 0.7 } }),
]);

// --------------------------------------------------------------------- bar
const barFront = 7.6;
const bar: SolidDef[] = [
  ...tag('tavern_common.bar', [
    slab([barFront, G, -0.8], [barFront + 0.6, G + 1.0, 1.6], 'wood_dark'),
    slab([barFront - 0.08, G + 1.0, -0.86], [barFront + 0.66, G + 1.07, 1.66], 'wood_light'),
    part([barFront - 0.12, G + 0.15, 0.4], [0.04, 0.04, 2.4], 'brass', { ...DECOR, shape: 'cylinder', axis: 'z' }),
    part([barFront + 0.3, G + 1.08, -0.3], [0.25, 0.02, 0.18], 'linen', { ...DECOR, castShadow: false }),
    // The coin box, lid thrown open, empty.
    part([barFront + 0.35, G + 1.12, 1.25], [0.16, 0.1, 0.22], 'wood_dark', DECOR),
    part([barFront + 0.44, G + 1.24, 1.25], [0.02, 0.14, 0.22], 'wood_dark', DECOR),
    part([barFront + 0.35, G + 1.12, 1.25], [0.165, 0.02, 0.225], 'brass', DECOR),
  ]),
  ...place(tankard(), at(barFront + 0.25, 0.7, G + 1.07), 0, 'tavern_common.tankard'),
];

const bottleShelf: SolidDef[] = [
  ...[1.2, 1.65].map((h) => part([9.86, G + h, -0.9], [0.28, 0.04, 1.6], 'wood_dark', DECOR)),
  ...tag(
    'tavern_common.bottles',
    [
      [1.2, -1.5, 0.28, 'bottle_glass'],
      [1.2, -1.3, 0.3, 'bottle_glass'],
      [1.2, -0.95, 0.22, 'ceramic'],
      [1.2, -0.6, 0.3, 'bottle_glass'],
      [1.65, -1.4, 0.26, 'bottle_glass'],
      [1.65, -1.05, 0.3, 'bottle_glass'],
      [1.65, -0.75, 0.24, 'pewter'],
      [1.65, -0.35, 0.32, 'bottle_glass'],
    ].map(([shelf, z, h, material]) =>
      part([9.86, G + (shelf as number) + 0.02 + (h as number) / 2, z as number], [0.08, h as number, 0.08], material as 'bottle_glass', {
        ...DECOR,
        shape: 'cylinder',
        castShadow: false,
      }),
    ),
  ),
];

const kegs: SolidDef[] = [0.35, 0.95, 1.55].flatMap((z) => place(keg(), at(9.6, z), 0, 'tavern_common.kegs'));

const cellarHatch: SolidDef[] = tag('tavern_common.cellar_hatch', [
  part([8.85, G + 0.01, -0.35], [0.7, 0.02, 0.7], 'wood_dark', { ...DECOR, castShadow: false }),
  ...[-0.2, 0.2].map((dz) => part([8.85, G + 0.025, -0.35 + dz], [0.72, 0.012, 0.06], 'iron', { ...DECOR, castShadow: false })),
  part([8.85, G + 0.03, -0.35], [0.06, 0.02, 0.6], 'iron', { ...DECOR, castShadow: false }),
]);

// The Crooked Lantern itself: hanging askew above the bar, a wisp inside.
// Parts are authored around the lantern's centre, then tilted about Z.
const lantern = { x: barFront + 0.3, y: -1.32, z: 0.4, tilt: 0.35 };
const tiltedPart = (
  offset: readonly [number, number, number],
  size: readonly [number, number, number],
  material: 'iron' | 'glass' | 'wisp',
  options: PartOptions = {},
): SolidDef => {
  const [dx, dy, dz] = offset;
  const cos = Math.cos(lantern.tilt);
  const sin = Math.sin(lantern.tilt);
  return part([lantern.x + dx * cos - dy * sin, lantern.y + dx * sin + dy * cos, lantern.z + dz], size, material, {
    ...DECOR,
    ...options,
    rotation: { x: 0, y: 0, z: lantern.tilt },
  });
};
const lanternTopY = lantern.y + 0.25 * Math.cos(lantern.tilt);
const lanternTopX = lantern.x - 0.25 * Math.sin(lantern.tilt);
const crookedLantern: SolidDef[] = tag('tavern_common.crooked_lantern', [
  // The chain still hangs straight down from the beam: only the lantern is askew.
  part([lanternTopX, (C + lanternTopY) / 2, lantern.z], [0.025, C - lanternTopY, 0.025], 'iron', { ...DECOR, castShadow: false }),
  tiltedPart([0, 0.24, 0], [0.32, 0.14, 0.32], 'iron', { shape: 'cone' }),
  tiltedPart([0, 0.16, 0], [0.28, 0.03, 0.28], 'iron'),
  tiltedPart([0, -0.17, 0], [0.28, 0.04, 0.28], 'iron'),
  ...[-1, 1].flatMap((sx) =>
    [-1, 1].map((sz) => tiltedPart([sx * 0.12, 0, sz * 0.12], [0.025, 0.32, 0.025], 'iron', { castShadow: false })),
  ),
  tiltedPart([0, 0, 0], [0.22, 0.3, 0.22], 'glass', { castShadow: false }),
  tiltedPart([0, -0.02, 0], [0.11, 0.11, 0.11], 'wisp', { shape: 'sphere', castShadow: false }),
]);

// ------------------------------------------------------------------ tables
const tableRow = (x: number, z: number): SolidDef[] => [
  ...place(trestleTable(), at(x, z)),
  ...place(bench(), at(x, z - 0.62)),
  ...place(bench(), at(x, z + 0.62)),
];
const tableTop = G + 0.76;

const tables: SolidDef[] = [
  ...tableRow(-3.5, 0.7),
  ...tableRow(0.5, 0.7),
  ...tableRow(-3.5, -2.7),
  ...tableRow(0.5, -2.7),
  // Table by the south wall (west): dice, tankards, a candle
  ...place(tankard(), at(-4.1, 0.55, tableTop)),
  ...place(tankard(), at(-2.75, 0.95, tableTop)),
  ...place(plate(), at(-2.9, 0.55, tableTop)),
  ...place(candle(), at(-3.05, 0.8, tableTop)),
  ...tag('tavern_common.dice', [
    ...[
      [-3.62, 0.62],
      [-3.55, 0.7],
      [-3.47, 0.6],
    ].map(([x, z]) => part([x!, tableTop + 0.0125, z!], [0.025, 0.025, 0.035], 'bone', DECOR)),
    // The fourth, balanced on its point.
    part([-3.52, tableTop + 0.024, 0.52], [0.025, 0.025, 0.035], 'bone', { ...DECOR, rotation: { x: 0.95, y: 0.4, z: 0.6 } }),
    ...[
      [-3.7, 0.75],
      [-3.4, 0.78],
    ].map(([x, z]) => part([x!, tableTop + 0.004, z!], [0.03, 0.008, 0.03], 'brass', { ...DECOR, shape: 'cylinder' })),
  ]),
  // Table by the south wall (east): supper left half-eaten
  ...place(plate(), at(0.0, 0.5, tableTop)),
  ...place(plate(), at(1.0, 0.9, tableTop)),
  ...place(tankard(), at(0.25, 0.95, tableTop)),
  // North-west table: the lute
  ...tag('tavern_common.lute', [
    part([-3.8, tableTop + 0.05, -2.75], [0.34, 0.1, 0.44], 'wood_light', { ...DECOR, shape: 'sphere' }),
    part([-3.8, tableTop + 0.05, -2.38], [0.06, 0.03, 0.4], 'wood_dark', DECOR),
    part([-3.8, tableTop + 0.06, -2.14], [0.08, 0.03, 0.12], 'wood_dark', DECOR),
  ]),
  ...place(plate(), at(-2.9, -2.55, tableTop)),
  // North-east table: another candle, more plates
  ...place(candle(), at(0.9, -2.75, tableTop)),
  ...place(plate(), at(0.2, -2.9, tableTop)),
  ...place(tankard(), at(-0.1, -2.5, tableTop)),
  // The high-backed chair by the fire, facing it (off to one side, so the fire stays in view).
  ...place(highChair(), at(-5.0, -0.35), 1),
];

// ------------------------------------------------------------------ lights
// Two wagon-wheel chandeliers hang from the long beam over the tables.
const wheelY = C - 0.55;
const chandeliers: SolidDef[] = [-3.5, 0.5].flatMap((x) => place(candleWheel(0.55 - 0.26 - 0.03), at(x, -1.0, wheelY)));
const lanterns: SolidDef[] = [
  ...place(wallLantern(), at(9.82, 1.0, G + 1.95), 1), // behind the bar, above the kegs
  ...place(wallLantern(), at(5.15, 1.82, G + 1.95)), // between the front door and the notice board
];

// ------------------------------------------------------------- south wall
const shutteredWindow = (x: number): SolidDef[] => [
  part([x, G + 1.6, 1.985], [1.1, 1.1, 0.03], 'wood_dark', DECOR),
  part([x - 0.25, G + 1.6, 1.96], [0.48, 1.0, 0.03], 'wood_light', DECOR),
  part([x + 0.25, G + 1.6, 1.96], [0.48, 1.0, 0.03], 'wood_light', DECOR),
  part([x, G + 1.6, 1.94], [0.6, 0.04, 0.02], 'iron', DECOR),
];

const southWall: SolidDef[] = [
  ...shutteredWindow(-3.5),
  ...tag('tavern_common.shutters', shutteredWindow(0.5)),
  // Front door frame and the oak bar across it.
  part([3.32, G + 1.15, 1.985], [0.12, 2.3, 0.03], 'wood_beam', DECOR),
  part([4.68, G + 1.15, 1.985], [0.12, 2.3, 0.03], 'wood_beam', DECOR),
  part([4.0, G + 2.3, 1.985], [1.48, 0.12, 0.03], 'wood_beam', DECOR),
  ...tag('tavern_common.front_door', [
    part([4.0, G + 1.1, 1.91], [1.6, 0.12, 0.08], 'wood_beam', DECOR),
    part([3.25, G + 1.1, 1.93], [0.08, 0.2, 0.1], 'iron', DECOR),
    part([4.75, G + 1.1, 1.93], [0.08, 0.2, 0.1], 'iron', DECOR),
  ]),
  // Notice board east of the door.
  ...tag('tavern_common.notice_board', [
    part([6.2, G + 1.5, 1.985], [1.1, 0.8, 0.03], 'wood_dark', DECOR),
    part([5.92, G + 1.58, 1.965], [0.36, 0.48, 0.006], 'parchment', DECOR),
    part([6.38, G + 1.62, 1.965], [0.3, 0.36, 0.006], 'parchment', DECOR),
    part([6.5, G + 1.28, 1.963], [0.28, 0.2, 0.006], 'parchment', DECOR),
  ]),
];

const doorTrimNorth: SolidDef[] = [
  part([2.42, G + 1.09, -3.985], [0.1, 2.18, 0.03], 'wood_beam', DECOR),
  part([3.58, G + 1.09, -3.985], [0.1, 2.18, 0.03], 'wood_beam', DECOR),
  part([3.0, G + 2.13, -3.985], [1.26, 0.1, 0.03], 'wood_beam', DECOR),
];

// -------------------------------------------------------------------- doors
const doors: DoorDef[] = [
  {
    id: 'tavern_common.front_door',
    hinge: { x: 3.4, y: G, z: 1.975 },
    width: 1.2,
    height: 2.2,
    thickness: 0.05,
    closedYaw: 0,
    openAngle: -QUARTER,
    locked: true,
    material: 'wood_dark',
  },
  {
    id: 'tavern_common.kitchen_door',
    hinge: { x: 2.52, y: G, z: -3.975 },
    width: 0.96,
    height: 2.08,
    thickness: 0.05,
    closedYaw: 0,
    openAngle: QUARTER,
    locked: true,
    material: 'wood_dark',
  },
];

// ------------------------------------------------------------------ section
export const groundFloor: LevelSection = {
  solids: [
    ...structure,
    ...timber,
    ...hearthStructure,
    ...fire,
    ...wyvernSkull,
    ...bar,
    ...bottleShelf,
    ...kegs,
    ...cellarHatch,
    ...crookedLantern,
    ...tables,
    ...southWall,
    ...doorTrimNorth,
    ...chandeliers,
    ...lanterns,
  ],
  doors,
  interactables: [
    { id: 'tavern_common.hearth', bounds: { center: { x: -6.45, y: G + 0.45, z: fireZ }, size: { x: 0.7, y: 0.9, z: 1.2 } } },
    { id: 'tavern_common.wyvern_skull' },
    { id: 'tavern_common.crooked_lantern' },
    // Just the counter itself, so the tankard and the coin box on top stay separately targetable.
    { id: 'tavern_common.bar', bounds: { center: { x: barFront + 0.3, y: G + 0.55, z: 0.4 }, size: { x: 0.8, y: 1.1, z: 2.6 } } },
    { id: 'tavern_common.tankard' },
    { id: 'tavern_common.bottles' },
    { id: 'tavern_common.kegs' },
    { id: 'tavern_common.cellar_hatch', bounds: { center: { x: 8.85, y: G + 0.08, z: -0.35 }, size: { x: 0.75, y: 0.16, z: 0.75 } } },
    { id: 'tavern_common.notice_board' },
    { id: 'tavern_common.lute' },
    { id: 'tavern_common.dice', bounds: { center: { x: -3.55, y: tableTop + 0.04, z: 0.66 }, size: { x: 0.4, y: 0.08, z: 0.32 } } },
    { id: 'tavern_common.shutters' },
  ],
  // Lights under the Stag room and the hallway cast (static) shadows: without
  // them their light would shine up through the floor onto the walls above.
  lights: [
    { kind: 'point', position: { x: -6.05, y: G + 0.55, z: fireZ }, color: 0xff7a2e, intensity: 14, distance: 14, castShadow: true, flicker: true },
    ...[-3.5, 0.5].map((x) => ({
      kind: 'point' as const,
      position: { x, y: wheelY + 0.2, z: -1.0 },
      color: 0xffb060,
      intensity: 7,
      distance: 10,
      castShadow: true,
      flicker: true,
    })),
    { kind: 'point', position: { x: lantern.x, y: lantern.y, z: lantern.z }, color: 0x7cf0d4, intensity: 2.5, distance: 4.5, flicker: true },
    { kind: 'point', position: { x: 9.82, y: G + 1.93, z: 1.0 }, color: 0xffa452, intensity: 4, distance: 6, flicker: true },
    { kind: 'point', position: { x: 5.15, y: G + 1.93, z: 1.82 }, color: 0xffa452, intensity: 4, distance: 6, flicker: true },
    { kind: 'point', position: { x: -3.05, y: tableTop + 0.3, z: 0.8 }, color: 0xffa04a, intensity: 2, distance: 3.5, flicker: true },
  ],
};
