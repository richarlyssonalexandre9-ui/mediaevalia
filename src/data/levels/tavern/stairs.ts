/**
 * The staircase between the upstairs hallway and the common room.
 *
 * It runs down toward +X along the north wall. Upstairs it is enclosed by the
 * stairwell walls; below the ground-floor ceiling its south side is open to
 * the common room, with a handrail (and an invisible blocker so nobody steps
 * off the side).
 */
import { part, place, slab, wallLantern } from '../../prefabs';
import type { LevelSection, SolidDef } from '../../schema';
import { GROUND, STAIRS, UP } from './dimensions';

const { xStart, zNorth, zSouth, rise, run, steps } = STAIRS;
const stepTop = (i: number): number => UP.floor - rise * (i + 1);
const zMid = (zNorth + zSouth) / 2;

const treads: SolidDef[] = Array.from({ length: steps }, (_, i) =>
  slab([xStart + run * i, GROUND.floor, zNorth], [xStart + run * (i + 1), stepTop(i), zSouth], 'wood_dark'),
);

const walls: SolidDef[] = [
  // North wall, full height on both floors.
  slab([6.0, GROUND.floor, -4.2], [9.2, UP.wallTop, -4.0], 'plaster'),
  // South and east walls only above the ground-floor ceiling: below it the stairs open onto the common room.
  slab([6.0, GROUND.slabTop, -2.2], [9.2, UP.wallTop, -2.0], 'plaster'),
  slab([9.0, GROUND.slabTop, -4.0], [9.2, UP.wallTop, -2.2], 'plaster'),
];

// Handrail on the open (south) side: a 45° rail and one post per step, up to the rail.
const railZ = zSouth - 0.05;
const railStart = { x: xStart, y: UP.floor + 0.65 };
const railHeightAt = (x: number): number => railStart.y - (x - xStart) * (rise / run);
const posts: SolidDef[] = Array.from({ length: steps }, (_, i) => {
  const x = xStart + run * (i + 0.5);
  const height = railHeightAt(x) - stepTop(i);
  return part([x, stepTop(i) + height / 2, railZ], [0.05, height, 0.05], 'wood_dark', { collide: false });
});
const railEnd = { x: STAIRS.xEnd - 0.05, y: railHeightAt(STAIRS.xEnd - 0.05) };
const rail = part(
  [(railStart.x + railEnd.x) / 2, (railStart.y + railEnd.y) / 2, railZ],
  [Math.hypot(railEnd.x - railStart.x, railEnd.y - railStart.y), 0.06, 0.07],
  'wood_beam',
  { collide: false, rotation: { x: 0, y: 0, z: -Math.atan2(rise, run) } },
);
const newel = part([STAIRS.xEnd - 0.05, GROUND.floor + 0.6, railZ], [0.1, 1.2, 0.1], 'wood_beam', { collide: false });

// Lantern on the stairwell wall, halfway down (its light is in `lights`).
const lantern = place(wallLantern(), { x: 7.6, y: 0.2, z: -3.82 }, 2);

export const stairs: LevelSection = {
  solids: [...treads, ...walls, ...posts, rail, newel, ...lantern],
  blockers: [
    // Keeps the player on the stairs (the rail itself is decoration).
    {
      center: { x: (xStart + STAIRS.xEnd - run) / 2, y: (stepTop(steps - 1) + GROUND.slabTop) / 2, z: zSouth - 0.04 },
      size: { x: STAIRS.xEnd - run - xStart, y: GROUND.slabTop - stepTop(steps - 1), z: 0.08 },
    },
  ],
  interactables: [
    // The top of the stairs, seen from the hallway.
    { id: 'tavern_hall.stairs', bounds: { center: { x: xStart + 0.3, y: -0.25, z: zMid }, size: { x: 0.6, y: 0.5, z: 1.8 } } },
  ],
  lights: [
    { kind: 'point', position: { x: 7.6, y: 0.18, z: -3.82 }, color: 0xffa452, intensity: 3.5, distance: 5, flicker: true },
  ],
};

