import { describe, expect, it } from 'vitest';
import { slab } from '../src/data/prefabs';
import { GameWorld } from '../src/logic/world/GameWorld';
import { boxRoom, noInspectables, run } from './helpers';

describe('player physics', () => {
  it('falls onto the floor and becomes grounded', () => {
    const world = new GameWorld(boxRoom({ spawn: { position: { x: 0, y: 2, z: 0 }, yaw: 0 } }), noInspectables);
    run(world, 1.5);
    expect(world.player.position.y).toBeCloseTo(0, 3);
    expect(world.player.grounded).toBe(true);
  });

  it('cannot walk through a wall', () => {
    const world = new GameWorld(boxRoom(), noInspectables);
    // yaw 0 faces -Z; the north wall's inner face is at z = -5.
    run(world, 5, { moveForward: 1, sprint: true });
    expect(world.player.position.z).toBeGreaterThanOrEqual(-5 + world.player.radius - 1e-3);
    expect(world.player.position.z).toBeLessThan(-4.6);
  });

  it('slides along a wall when walking into it diagonally', () => {
    const world = new GameWorld(boxRoom(), noInspectables);
    world.player.yaw = Math.PI / 4; // facing north-west
    run(world, 4, { moveForward: 1 });
    expect(world.player.position.z).toBeCloseTo(-5 + world.player.radius, 2);
    expect(world.player.position.x).toBeLessThan(-4.5);
  });

  it('stands on top of obstacles and jumps', () => {
    const level = boxRoom({
      solids: [...boxRoom().solids, slab([-0.5, 0, -0.5], [0.5, 0.4, 0.5], 'wood_dark')],
      spawn: { position: { x: 0, y: 1, z: 0 }, yaw: 0 },
    });
    const world = new GameWorld(level, noInspectables);
    run(world, 1);
    expect(world.player.position.y).toBeCloseTo(0.4, 3);

    run(world, 0.1, (tick) => ({ jump: tick === 0 }));
    expect(world.player.position.y).toBeGreaterThan(0.6);
    run(world, 1.5);
    expect(world.player.position.y).toBeCloseTo(0.4, 3);
  });

  it('does not move while an inspection is open', () => {
    const world = new GameWorld(
      boxRoom({ solids: [...boxRoom().solids, { ...slab([1, 0, 1], [2, 1, 2], 'wood_dark'), inspectableId: 'test_room.box' }], interactables: [{ id: 'test_room.box' }] }),
      [{ id: 'test_room.box', name: 'Box', text: ['A box.'] }],
    );
    run(world, 0.5);
    world.interaction.inspect('test_room.box');
    const before = { ...world.player.position };
    run(world, 1, { moveForward: 1 });
    expect(world.player.position.x).toBeCloseTo(before.x, 5);
    expect(world.player.position.z).toBeCloseTo(before.z, 5);
  });

  describe('stairs', () => {
    // 12 steps of 0.25 m rise and 0.25 m run going up toward -Z, from z = -1.
    const stairs = Array.from({ length: 12 }, (_, i) =>
      slab([-1, 0, -1.25 - 0.25 * i], [1, 0.25 * (i + 1), -1 - 0.25 * i], 'wood_dark'),
    );
    const top = slab([-1, 0, -5], [1, 3, -4], 'wood_floor');
    const stairLevel = () => boxRoom({ solids: [...boxRoom().solids, ...stairs, top] });

    it('climbs steps up to the step height by walking', () => {
      const world = new GameWorld(stairLevel(), noInspectables);
      run(world, 0.3);
      run(world, 4, { moveForward: 1 }); // yaw 0 faces -Z, up the stairs
      expect(world.player.position.z).toBeLessThan(-4);
      expect(world.player.position.y).toBeCloseTo(3, 3);
      expect(world.player.grounded).toBe(true);
    });

    it('walks down without leaving the ground on each step', () => {
      const world = new GameWorld(
        boxRoom({ solids: [...boxRoom().solids, ...stairs, top], spawn: { position: { x: 0, y: 3, z: -4.5 }, yaw: Math.PI } }),
        noInspectables,
      );
      run(world, 0.3);
      let airborneTicks = 0;
      run(world, 3, () => {
        if (!world.player.grounded) airborneTicks++;
        return { moveForward: 1 };
      });
      expect(world.player.position.y).toBeCloseTo(0, 3);
      expect(airborneTicks).toBe(0);
    });

    it('does not climb obstacles taller than the step height', () => {
      const world = new GameWorld(
        boxRoom({ solids: [...boxRoom().solids, slab([-1, 0, -2], [1, 0.4, -1], 'wood_dark')] }),
        noInspectables,
      );
      run(world, 0.3);
      run(world, 2, { moveForward: 1 });
      expect(world.player.position.y).toBeCloseTo(0, 3);
      expect(world.player.position.z).toBeGreaterThan(-0.75);
    });

    it('does not step up while airborne', () => {
      const world = new GameWorld(
        boxRoom({
          solids: [...boxRoom().solids, slab([-1, 0, -2], [1, 0.25, -1], 'wood_dark')],
          // Falling with the feet below the step top, pushing into the step.
          spawn: { position: { x: 0, y: 0.2, z: -0.695 }, yaw: 0 },
        }),
        noInspectables,
      );
      run(world, 6 / 60, { moveForward: 1 });
      expect(world.player.grounded).toBe(false);
      expect(world.player.position.y).toBeLessThan(0.25);
      expect(world.player.position.z).toBeCloseTo(-0.7, 3); // blocked by the step, not lifted onto it

      run(world, 0.5, { moveForward: 1 }); // once on the floor, it climbs
      expect(world.player.position.y).toBeCloseTo(0.25, 3);
    });
  });
});
