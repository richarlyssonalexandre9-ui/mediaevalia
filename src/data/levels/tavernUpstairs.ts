/**
 * Level 1 — The Crooked Lantern, upstairs.
 *
 * The player's rented room (Room II) and the second-floor hallway outside it.
 * The stairs down to the common room are visible but blocked: the ground floor
 * does not exist yet.
 *
 * Layout (top view, metres; -Z is "north"):
 *
 *   z=-4.2 ┌──────────────────────────────────────────────┬───────────┐
 *          │ vase   [Room III]   notice    [Room IV]  ☼  │ stairs ↓  │
 *   z=-2.2 ├──────[Room I]────┬────────[door]──┬─painting──┴───────────┘
 *          │                  │  washstand     │                 x=6  x=9.2
 *          │                  │  bed   rug  wardrobe
 *          │                  │  chest     chair table+candle+letter
 *   z= 2.2 └──────────────────┴────[window]────┘
 *        x=-7.2            x=-2.7            x=2.7
 */
import {
  bed,
  candle,
  chair,
  chest,
  doorTrim,
  part,
  place,
  slab,
  table,
  tag,
  wallLantern,
  wardrobe,
  washstand,
} from '../prefabs';
import type { DoorDef, LevelDefinition, SolidDef } from '../schema';

const H = 2.8; // ceiling height
const W = H + 0.2; // walls reach into the ceiling slab (no light leaks at the seam)
const FLOOR_BOTTOM = -0.3;
const STAIR_BOTTOM = -3.0;
const QUARTER = Math.PI / 2;

// ---------------------------------------------------------------- structure
const structure: SolidDef[] = [
  // Floors
  slab([-2.7, FLOOR_BOTTOM, -2.0], [2.7, 0, 2.2], 'wood_floor'),
  slab([-7.2, FLOOR_BOTTOM, -4.2], [6.0, 0, -2.0], 'wood_floor'),
  // Ceilings
  slab([-2.7, H, -2.0], [2.7, H + 0.2, 2.2], 'plaster'),
  slab([-7.2, H, -4.2], [9.2, H + 0.2, -2.0], 'plaster'),

  // Room II — west and east walls
  slab([-2.7, 0, -2.2], [-2.5, W, 2.2], 'plaster'),
  slab([2.5, 0, -2.2], [2.7, W, 2.2], 'plaster'),
  // Room II — south wall with a window opening (x -0.6..0.6, y 1.0..2.0)
  slab([-2.7, 0, 2.0], [-0.6, W, 2.2], 'plaster'),
  slab([0.6, 0, 2.0], [2.7, W, 2.2], 'plaster'),
  slab([-0.6, 0, 2.0], [0.6, 1.0, 2.2], 'plaster'),
  slab([-0.6, 2.0, 2.0], [0.6, W, 2.2], 'plaster'),
  // Shared wall Room II / hallway, with the door opening (x 0.8..1.8, y 0..2.1)
  slab([-7.2, 0, -2.2], [0.8, W, -2.0], 'plaster'),
  slab([0.8, 2.1, -2.2], [1.8, W, -2.0], 'plaster'),
  slab([1.8, 0, -2.2], [6.0, W, -2.0], 'plaster'),

  // Hallway — north wall, west end wall
  slab([-7.2, 0, -4.2], [6.0, W, -4.0], 'plaster'),
  slab([-7.2, 0, -4.2], [-7.0, W, -2.0], 'plaster'),

  // Stairwell — walls reach down to the floor below
  slab([6.0, STAIR_BOTTOM, -2.2], [9.2, W, -2.0], 'plaster'),
  slab([6.0, STAIR_BOTTOM, -4.2], [9.2, W, -4.0], 'plaster'),
  slab([9.0, STAIR_BOTTOM, -4.0], [9.2, W, -2.2], 'stone'),
  // Steps (0.3 m run, 0.2 m rise) and the landing below
  ...Array.from({ length: 8 }, (_, i) =>
    slab([6.0 + 0.3 * i, STAIR_BOTTOM, -4.0], [6.3 + 0.3 * i, -0.2 * (i + 1), -2.2], 'wood_dark'),
  ),
  slab([8.4, STAIR_BOTTOM, -4.0], [9.0, -1.8, -2.2], 'wood_floor'),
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

const rug = part([-0.5, 0.005, 0.0], [1.8, 0.01, 1.4], 'rug', { collide: false, castShadow: false });

const nightSky = part([0, 1.5, 9.0], [18, 9, 0.1], 'night_sky', { collide: false, castShadow: false });

// ------------------------------------------------------------- inspectables
const roomFurniture: SolidDef[] = [
  ...place(bed(), { x: -1.97, y: 0, z: 0.97 }, 0, 'tavern_room.bed'),
  ...place(chest(), { x: -1.97, y: 0, z: -0.33 }, 0, 'tavern_room.chest'),
  ...place(wardrobe(), { x: 2.205, y: 0, z: -0.4 }, 1, 'tavern_room.wardrobe'),
  ...place(washstand(), { x: -1.4, y: 0, z: -1.76 }, 2, 'tavern_room.washstand'),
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
  // House-rules notice between Room III and Room IV
  ...tag('tavern_hall.notice', [
    part([0, 1.5, -3.985], [0.8, 0.6, 0.03], 'wood_dark', { collide: false }),
    part([0, 1.5, -3.965], [0.5, 0.42, 0.006], 'parchment', { collide: false }),
  ]),
  // Painting east of Room II's door
  ...tag('tavern_hall.painting', [
    part([4.0, 1.55, -2.215], [1.0, 0.72, 0.03], 'wood_dark', { collide: false }),
    part([4.0, 1.55, -2.232], [0.88, 0.6, 0.006], 'painting', { collide: false }),
  ]),
  // Side table with a jug of lavender at the west end
  ...place(table(0.6, 0.4, 0.8), { x: -6.78, y: 0, z: -3.1 }, 1),
  ...tag('tavern_hall.vase', [
    part([-6.78, 0.95, -3.1], [0.16, 0.3, 0.16], 'ceramic', { shape: 'cylinder', collide: false }),
    part([-6.78, 1.18, -3.1], [0.24, 0.26, 0.24], 'lavender', { shape: 'sphere', collide: false }),
  ]),
  // Wall lanterns (their light is declared in `lights`)
  ...place(wallLantern(), { x: -1.8, y: 1.95, z: -3.82 }, 2),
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

// ------------------------------------------------------------------- level
export const tavernUpstairs: LevelDefinition = {
  id: 'tavern_upstairs',
  name: 'The Crooked Lantern — Upstairs',
  spawn: { position: { x: -0.9, y: 0, z: 0.25 }, yaw: -1.4, pitch: -0.12 },
  background: 0x05070d,
  solids: [...structure, ...beams, ...trims, rug, nightSky, ...roomFurniture, ...hallwayDetails],
  blockers: [
    // Top of the stairs: the common room is not part of the game yet.
    { center: { x: 6.1, y: 1.4, z: -3.1 }, size: { x: 0.2, y: 2.8, z: 1.8 } },
  ],
  doors: [
    roomDoor,
    lockedDoor('tavern_hall.door_room_1', -5.0, -2.225, -QUARTER),
    lockedDoor('tavern_hall.door_room_3', -3.48, -3.975, QUARTER),
    lockedDoor('tavern_hall.door_room_4', 2.52, -3.975, QUARTER),
  ],
  interactables: [
    { id: 'tavern_room.bed' },
    { id: 'tavern_room.chest' },
    { id: 'tavern_room.wardrobe' },
    { id: 'tavern_room.washstand' },
    { id: 'tavern_room.candle' },
    { id: 'tavern_room.letter', bounds: { center: { x: 1.52, y: 0.77, z: 1.18 }, size: { x: 0.3, y: 0.06, z: 0.36 } } },
    { id: 'tavern_room.window', bounds: { center: { x: 0, y: 1.5, z: 2.05 }, size: { x: 1.3, y: 1.1, z: 0.3 } } },
    { id: 'tavern_hall.notice' },
    { id: 'tavern_hall.painting' },
    { id: 'tavern_hall.vase' },
    { id: 'tavern_hall.stairs', bounds: { center: { x: 6.6, y: -0.2, z: -3.1 }, size: { x: 1.2, y: 1.2, z: 1.8 } } },
  ],
  lights: [
    { kind: 'hemisphere', skyColor: 0x46557a, groundColor: 0x3a2818, intensity: 2.0 },
    {
      kind: 'directional',
      position: { x: -0.9, y: 6.0, z: 9.6 },
      target: { x: 0.3, y: 0, z: -0.4 },
      color: 0x9fb4ff,
      intensity: 2.2,
      castShadow: true,
    },
    {
      kind: 'point',
      position: { x: 1.98, y: 1.0, z: 1.42 },
      color: 0xffa04a,
      intensity: 5,
      distance: 9,
      castShadow: true,
      flicker: true,
    },
    { kind: 'point', position: { x: -1.8, y: 1.93, z: -3.82 }, color: 0xffa452, intensity: 4, distance: 7, flicker: true },
    { kind: 'point', position: { x: 4.6, y: 1.93, z: -3.82 }, color: 0xffa452, intensity: 4, distance: 7, flicker: true },
    { kind: 'point', position: { x: 8.6, y: -1.1, z: -3.1 }, color: 0xff8238, intensity: 10, distance: 7, flicker: true },
  ],
};
