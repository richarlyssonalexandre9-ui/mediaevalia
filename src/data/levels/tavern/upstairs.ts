/**
 * The Crooked Lantern — upstairs: the player's room (the Stag room) and the
 * hallway outside it. The staircase lives in `stairs.ts`.
 *
 * Top view (metres; -Z is "north"):
 *
 *   z=-4.2 ┌──────────────────────────────────────────────┬───────────┐
 *          │ vase ☼ [Owl]       notice    [Swan]    ☼     │ ☼ stairs ↓│
 *   z=-2.2 ├──────[Boar]──────┬──────[door]───┬─tapestry──┴───────────┘
 *          │                  │ basin   pegs+cloak       x=6        x=9.2
 *          │   (Boar room,    │ bed  mat  linen chest
 *          │    not built)    │ chest  chair table+candle+letter
 *   z= 2.2 └──────────────────┴───[window]────┘
 *        x=-7.2            x=-2.7            x=2.7
 */
import {
  basinStool,
  bed,
  candle,
  chair,
  chest,
  cloakPegs,
  coffer,
  doorTrim,
  part,
  place,
  slab,
  table,
  tag,
  wallLantern,
} from '../../prefabs';
import type { DoorDef, LevelSection, SolidDef } from '../../schema';
import { UP } from './dimensions';

const H = UP.ceiling;
const W = UP.wallTop; // walls reach into the ceiling slab (no light leaks at the seam)
const FLOOR_BOTTOM = -0.3;
const QUARTER = Math.PI / 2;

// ---------------------------------------------------------------- structure
const structure: SolidDef[] = [
  // Floors (their undersides are the ground floor's ceiling)
  slab([-2.7, FLOOR_BOTTOM, -2.0], [2.7, 0, 2.2], 'wood_floor'),
  slab([-7.2, FLOOR_BOTTOM, -4.2], [6.0, 0, -2.0], 'wood_floor'),
  // Ceilings (the hallway ceiling also covers the stairwell)
  slab([-2.7, H, -2.0], [2.7, H + 0.2, 2.2], 'plaster'),
  slab([-7.2, H, -4.2], [9.2, H + 0.2, -2.0], 'plaster'),

  // Stag room — west and east walls
  slab([-2.7, 0, -2.2], [-2.5, W, 2.2], 'plaster'),
  slab([2.5, 0, -2.2], [2.7, W, 2.2], 'plaster'),
  // Stag room — south wall with a window opening (x -0.6..0.6, y 1.0..2.0)
  slab([-2.7, 0, 2.0], [-0.6, W, 2.2], 'plaster'),
  slab([0.6, 0, 2.0], [2.7, W, 2.2], 'plaster'),
  slab([-0.6, 0, 2.0], [0.6, 1.0, 2.2], 'plaster'),
  slab([-0.6, 2.0, 2.0], [0.6, W, 2.2], 'plaster'),
  // Shared wall Stag room / hallway, with the door opening (x 0.8..1.8, y 0..2.1)
  slab([-7.2, 0, -2.2], [0.8, W, -2.0], 'plaster'),
  slab([0.8, 2.1, -2.2], [1.8, W, -2.0], 'plaster'),
  slab([1.8, 0, -2.2], [6.0, W, -2.0], 'plaster'),

  // Hallway — north wall, west end wall
  slab([-7.2, 0, -4.2], [6.0, W, -4.0], 'plaster'),
  slab([-7.2, 0, -4.2], [-7.0, W, -2.0], 'plaster'),
];

// ------------------------------------------------------------------ details
const beams: SolidDef[] = [
  ...[-0.7, 0.9].map((z) => part([0, H - 0.09, z], [5.0, 0.18, 0.18], 'wood_beam', { collide: false })),
  ...[-6, -4, -2, 0, 2, 4, 6, 8].map((x) =>
    part([x, H - 0.08, -3.1], [0.16, 0.16, 1.8], 'wood_beam', { collide: false }),
  ),
];

const trims: SolidDef[] = [
  ...place(doorTrim(1.0, 2.1), { x: 1.3, y: 0, z: -1.985 }),
  ...place(doorTrim(1.0, 2.1), { x: 1.3, y: 0, z: -2.215 }),
  ...place(doorTrim(0.96, 2.08), { x: -4.52, y: 0, z: -2.215 }),
  ...place(doorTrim(0.96, 2.08), { x: -3.0, y: 0, z: -3.985 }),
  ...place(doorTrim(0.96, 2.08), { x: 3.0, y: 0, z: -3.985 }),
];

const rushMat = part([-0.5, 0.005, 0.0], [1.8, 0.01, 1.4], 'rushes', { collide: false, castShadow: false });

const nightSky = part([0, 1.5, 9.0], [18, 9, 0.1], 'night_sky', { collide: false, castShadow: false });

// ------------------------------------------------------------- inspectables
const roomFurniture: SolidDef[] = [
  ...place(bed(), { x: -1.97, y: 0, z: 0.97 }, 0, 'tavern_room.bed'),
  ...place(chest(), { x: -1.97, y: 0, z: -0.33 }, 0, 'tavern_room.chest'),
  ...place(coffer(), { x: 2.22, y: 0, z: -0.05 }, 1, 'tavern_room.coffer'),
  ...place(cloakPegs(), { x: 2.45, y: 0, z: -1.0 }, 1, 'tavern_room.cloak'),
  ...place(basinStool(), { x: -1.4, y: 0, z: -1.68 }, 2, 'tavern_room.basin'),
  ...place(table(), { x: 1.7, y: 0, z: 1.25 }),
  ...place(chair(), { x: 0.98, y: 0, z: 1.25 }, 3),
  ...place(candle(), { x: 1.98, y: 0.75, z: 1.42 }, 0, 'tavern_room.candle'),
  ...tag('tavern_room.letter', [
    part([1.52, 0.753, 1.18], [0.21, 0.006, 0.28], 'parchment', { collide: false, castShadow: false }),
  ]),
  // Window: sill, leaded mullions and glass (the glass blocks the player)
  ...tag('tavern_room.window', [
    part([0, 0.975, 1.95], [1.34, 0.05, 0.22], 'wood_dark', { collide: false }),
    part([0, 1.5, 2.1], [0.04, 1.0, 0.04], 'iron', { collide: false }),
    part([0, 1.5, 2.1], [1.2, 0.04, 0.04], 'iron', { collide: false }),
    part([0, 1.5, 2.12], [1.2, 1.0, 0.01], 'glass', { castShadow: false }),
  ]),
];

const hallwayDetails: SolidDef[] = [
  // House rules between the Owl and Swan rooms
  ...tag('tavern_hall.notice', [
    part([0, 1.5, -3.985], [0.8, 0.6, 0.03], 'wood_dark', { collide: false }),
    part([0, 1.5, -3.965], [0.5, 0.42, 0.006], 'parchment', { collide: false }),
  ]),
  // Tapestry east of the Stag room's door
  ...tag('tavern_hall.tapestry', [
    part([4.0, 2.17, -2.24], [1.3, 0.04, 0.04], 'iron', { collide: false, shape: 'cylinder', axis: 'x' }),
    part([4.0, 1.45, -2.215], [1.1, 1.4, 0.01], 'tapestry', { collide: false }),
  ]),
  // Side table with a jug of lavender at the west end
  ...place(table(0.6, 0.4, 0.8), { x: -6.78, y: 0, z: -3.1 }, 1),
  ...tag('tavern_hall.vase', [
    part([-6.78, 0.95, -3.1], [0.16, 0.3, 0.16], 'ceramic', { shape: 'cylinder', collide: false }),
    part([-6.78, 1.18, -3.1], [0.24, 0.26, 0.24], 'lavender', { shape: 'sphere', collide: false }),
  ]),
  // Wall lanterns (their light is declared in `lights`)
  ...place(wallLantern(), { x: -4.2, y: 1.95, z: -3.82 }, 2),
  ...place(wallLantern(), { x: 4.6, y: 1.95, z: -3.82 }, 2),
];

// -------------------------------------------------------------------- doors
const roomDoor: DoorDef = {
  id: 'tavern_room.door',
  hinge: { x: 1.77, y: 0, z: -2.1 },
  width: 0.96,
  height: 2.08,
  thickness: 0.06,
  closedYaw: Math.PI,
  openAngle: QUARTER, // swings into the room
  material: 'wood_dark',
};

const lockedDoor = (id: string, hingeX: number, faceZ: number, openAngle: number): DoorDef => ({
  id,
  hinge: { x: hingeX, y: 0, z: faceZ },
  width: 0.96,
  height: 2.08,
  thickness: 0.05,
  closedYaw: 0,
  openAngle,
  locked: true,
  material: 'wood_dark',
});

// ------------------------------------------------------------------ section
export const upstairs: LevelSection = {
  solids: [...structure, ...beams, ...trims, rushMat, nightSky, ...roomFurniture, ...hallwayDetails],
  doors: [
    roomDoor,
    lockedDoor('tavern_hall.door_room_1', -5.0, -2.225, -QUARTER),
    lockedDoor('tavern_hall.door_room_3', -3.48, -3.975, QUARTER),
    lockedDoor('tavern_hall.door_room_4', 2.52, -3.975, QUARTER),
  ],
  interactables: [
    { id: 'tavern_room.bed' },
    { id: 'tavern_room.chest' },
    { id: 'tavern_room.coffer' },
    { id: 'tavern_room.cloak' },
    { id: 'tavern_room.basin' },
    { id: 'tavern_room.candle' },
    { id: 'tavern_room.letter', bounds: { center: { x: 1.52, y: 0.77, z: 1.18 }, size: { x: 0.3, y: 0.06, z: 0.36 } } },
    { id: 'tavern_room.window', bounds: { center: { x: 0, y: 1.5, z: 2.05 }, size: { x: 1.3, y: 1.1, z: 0.3 } } },
    { id: 'tavern_hall.notice' },
    { id: 'tavern_hall.tapestry' },
    { id: 'tavern_hall.vase' },
  ],
  lights: [
    {
      kind: 'point',
      position: { x: 1.98, y: 1.0, z: 1.42 },
      color: 0xffa04a,
      intensity: 5,
      distance: 9,
      castShadow: true,
      flicker: true,
    },
    // Short range so they do not shine through the floor into the common room.
    { kind: 'point', position: { x: -4.2, y: 1.93, z: -3.82 }, color: 0xffa452, intensity: 4, distance: 5.5, flicker: true },
    { kind: 'point', position: { x: 4.6, y: 1.93, z: -3.82 }, color: 0xffa452, intensity: 4, distance: 5.5, flicker: true },
  ],
};
