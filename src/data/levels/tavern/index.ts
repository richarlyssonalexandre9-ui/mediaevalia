/**
 * Level: The Crooked Lantern — both floors of the tavern as one continuous
 * space, built from sections (see `upstairs.ts`, `stairs.ts`, `groundFloor.ts`).
 *
 * The player starts in their rented room upstairs. The outside of the tavern
 * (street, kitchen, cellar, other guests' rooms) is not built: those doors are
 * locked.
 */
import { buildLevel } from '../../levelBuilder';
import type { LevelDefinition } from '../../schema';
import { groundFloor } from './groundFloor';
import { stairs } from './stairs';
import { upstairs } from './upstairs';

export const tavern: LevelDefinition = buildLevel(
  {
    id: 'tavern',
    name: 'The Crooked Lantern',
    spawn: { position: { x: -0.9, y: 0, z: 0.25 }, yaw: -1.4, pitch: -0.12 },
    background: 0x05070d,
  },
  [
    {
      // Global lighting: night-time ambience and the twin moons through the window.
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
      ],
    },
    upstairs,
    stairs,
    groundFloor,
  ],
);
