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
});
