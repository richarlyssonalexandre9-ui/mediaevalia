import type { InspectableDef, LevelDefinition } from '../src/data/schema';
import { slab } from '../src/data/prefabs';
import { TICK_SECONDS } from '../src/logic/constants';
import { type TickInput, emptyTickInput } from '../src/logic/input';
import type { GameWorld } from '../src/logic/world/GameWorld';

/** A closed 10 m × 10 m box room with a floor at y = 0 and 5 m walls. */
export const boxRoom = (overrides: Partial<LevelDefinition> = {}): LevelDefinition => ({
  id: 'test_room',
  name: 'Test room',
  spawn: { position: { x: 0, y: 0, z: 0 }, yaw: 0 },
  background: 0,
  solids: [
    slab([-5, -0.5, -5], [5, 0, 5], 'wood_floor'),
    slab([-5, 0, -5.2], [5, 5, -5], 'plaster'),
    slab([-5, 0, 5], [5, 5, 5.2], 'plaster'),
    slab([-5.2, 0, -5], [-5, 5, 5], 'plaster'),
    slab([5, 0, -5], [5.2, 5, 5], 'plaster'),
  ],
  blockers: [],
  doors: [],
  interactables: [],
  lights: [],
  ...overrides,
});

export const noInspectables: InspectableDef[] = [];

/** Runs `seconds` of fixed ticks. `input` may be a function of the tick index. */
export const run = (
  world: GameWorld,
  seconds: number,
  input: Partial<TickInput> | ((tick: number) => Partial<TickInput>) = {},
): void => {
  const ticks = Math.round(seconds / TICK_SECONDS);
  for (let i = 0; i < ticks; i++) {
    const partial = typeof input === 'function' ? input(i) : input;
    world.step(TICK_SECONDS, { ...emptyTickInput(), ...partial });
  }
};

/** Points the player's view at a world-space point. */
export const lookAt = (world: GameWorld, target: { x: number; y: number; z: number }): void => {
  const eye = world.player.eyePosition();
  const dx = target.x - eye.x;
  const dy = target.y - eye.y;
  const dz = target.z - eye.z;
  world.player.yaw = Math.atan2(-dx, -dz);
  world.player.pitch = Math.atan2(dy, Math.hypot(dx, dz));
};
