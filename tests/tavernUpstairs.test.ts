import { describe, expect, it } from 'vitest';
import { tavernUpstairsInspectables } from '../src/data/inspectables/tavernUpstairs';
import { tavernUpstairs } from '../src/data/levels/tavernUpstairs';
import { InspectableRegistry } from '../src/logic/interaction/InspectableRegistry';
import { GameWorld } from '../src/logic/world/GameWorld';
import { validateLevel } from '../src/logic/world/levelValidation';
import { lookAt, run } from './helpers';

const newWorld = (): GameWorld => new GameWorld(tavernUpstairs, tavernUpstairsInspectables);

describe('level: tavern upstairs', () => {
  it('passes validation against its inspectable content', () => {
    const registry = new InspectableRegistry(tavernUpstairsInspectables);
    expect(validateLevel(tavernUpstairs, registry)).toEqual([]);
  });

  it('places every inspectable of its content exactly once', () => {
    const placed = [...tavernUpstairs.interactables.map((i) => i.id), ...tavernUpstairs.doors.map((d) => d.id)];
    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual(tavernUpstairsInspectables.map((d) => d.id).sort());
  });

  it('spawns the player standing on the floor of the room', () => {
    const world = newWorld();
    run(world, 0.5);
    expect(world.player.grounded).toBe(true);
    expect(world.player.position.y).toBeCloseTo(0, 3);
  });

  it('lets the player read the letter on the table by its ID', () => {
    const world = newWorld();
    const read: string[] = [];
    world.events.on('inspectionOpened', (e) => read.push(e.id));

    run(world, 0.2);
    world.player.teleport({ x: 0.9, y: 0, z: 0.4 });
    lookAt(world, { x: 1.52, y: 0.76, z: 1.18 });
    run(world, 1 / 60);
    expect(world.targetId).toBe('tavern_room.letter');
    run(world, 1 / 60, { interact: true });
    expect(read).toEqual(['tavern_room.letter']);
    expect(world.registry.timesInspected('tavern_room.letter')).toBe(1);

    run(world, 1 / 60, { interact: true }); // closes the text
    expect(world.inspectingId).toBeNull();
  });

  it('keeps the prompt hidden while a text is open, and re-announces it on close', () => {
    const world = newWorld();
    const log: string[] = [];
    world.events.on('targetChanged', ({ prompt }) => log.push(`target:${prompt?.id ?? 'none'}`));
    world.events.on('inspectionOpened', ({ id }) => log.push(`open:${id}`));
    world.events.on('inspectionClosed', ({ id }) => log.push(`close:${id}`));

    run(world, 0.2);
    log.length = 0;
    world.player.teleport({ x: 0.9, y: 0, z: 0.4 });
    lookAt(world, { x: 1.52, y: 0.76, z: 1.18 });
    run(world, 1 / 60, { interact: true }); // aim and press in the same tick
    run(world, 0.5);
    run(world, 1 / 60, { interact: true }); // closes the text
    run(world, 1 / 60); // next tick re-announces what is under the crosshair
    expect(log).toEqual(['open:tavern_room.letter', 'close:tavern_room.letter', 'target:tavern_room.letter']);
  });

  it('does not target objects through walls', () => {
    const world = newWorld();
    run(world, 0.2);
    // Hallway painting is right behind the room's north wall.
    world.player.teleport({ x: 3.9, y: 0, z: -1.5 });
    lookAt(world, { x: 4.0, y: 1.55, z: -2.23 });
    run(world, 1 / 60);
    expect(world.targetId).toBeNull();
  });

  it('walks from the room, through the door, into the hallway — but not down the stairs', () => {
    const world = newWorld();
    run(world, 0.2);

    // In front of the door, inside the room.
    world.player.teleport({ x: 1.25, y: 0, z: -0.8 });
    lookAt(world, { x: 1.3, y: 1.2, z: -2.1 });
    run(world, 1 / 60);
    expect(world.targetId).toBe('tavern_room.door');

    // The door swings into the room: step back out of its way first.
    run(world, 1 / 60, { interact: true });
    expect(world.doors.get('tavern_room.door')!.isOpen).toBe(true);
    run(world, 1);

    world.player.yaw = 0; // face north
    world.player.pitch = 0;
    run(world, 1, { moveForward: 1 });
    expect(world.player.position.z).toBeLessThan(-2.8); // in the hallway
    expect(world.player.position.z).toBeGreaterThan(-3.5);

    world.player.yaw = -Math.PI / 2; // face east, toward the stairs
    run(world, 4, { moveForward: 1, sprint: true });
    expect(world.player.position.x).toBeGreaterThan(5.5); // reached the top of the stairs...
    expect(world.player.position.x).toBeLessThan(6.0); // ...and was stopped by the blocker
    expect(world.player.position.y).toBeCloseTo(0, 3);

    // The stairs themselves can still be inspected.
    lookAt(world, { x: 6.6, y: -0.2, z: -3.1 });
    run(world, 1 / 60);
    expect(world.targetId).toBe('tavern_hall.stairs');
  });
});
