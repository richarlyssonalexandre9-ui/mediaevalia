import { describe, expect, it } from 'vitest';
import { slab } from '../src/data/prefabs';
import type { DoorDef, InspectableDef } from '../src/data/schema';
import type { GameEvents } from '../src/logic/events/gameEvents';
import { GameWorld } from '../src/logic/world/GameWorld';
import { boxRoom, lookAt, run } from './helpers';

// A wall across the room at z ∈ [-2.1, -1.9] with a 1 m opening at x ∈ [0, 1],
// closed by a door hinged at x = 1 that swings toward +Z (toward the spawn).
const door: DoorDef = {
  id: 'test_room.door',
  hinge: { x: 1, y: 0, z: -2 },
  width: 1,
  height: 2,
  thickness: 0.06,
  closedYaw: Math.PI,
  openAngle: Math.PI / 2,
  material: 'wood_dark',
};

const content: InspectableDef[] = [
  { id: 'test_room.door', name: 'Door', text: ['A door.'] },
  { id: 'test_room.locked', name: 'Door', text: ['Locked.'] },
];

const makeWorld = (extraDoors: DoorDef[] = []): GameWorld =>
  new GameWorld(
    boxRoom({
      spawn: { position: { x: 0.5, y: 0, z: 0 }, yaw: 0 },
      solids: [
        ...boxRoom().solids,
        slab([-5, 0, -2.1], [0, 3, -1.9], 'plaster'),
        slab([1, 0, -2.1], [5, 3, -1.9], 'plaster'),
        slab([0, 2, -2.1], [1, 3, -1.9], 'plaster'),
      ],
      doors: [door, ...extraDoors],
    }),
    content,
  );

const press = (world: GameWorld): void => run(world, 1 / 60, { interact: true });

describe('doors', () => {
  it('block the doorway while closed', () => {
    const world = makeWorld();
    run(world, 3, { moveForward: 1 });
    expect(world.player.position.z).toBeGreaterThan(-1.9);
  });

  it('open on interact and let the player through', () => {
    const world = makeWorld();
    const events: Array<GameEvents['doorStateChanged']> = [];
    world.events.on('doorStateChanged', (e) => events.push(e));

    run(world, 0.2);
    lookAt(world, { x: 0.5, y: 1.2, z: -2 });
    run(world, 1 / 60);
    expect(world.targetId).toBe('test_room.door');
    expect(world.interaction.promptFor('test_room.door').verb).toBe('Open');

    press(world);
    expect(events).toEqual([{ id: 'test_room.door', open: true }]);
    expect(world.doors.get('test_room.door')!.collider()).toBeNull(); // intangible while swinging
    run(world, 1);
    expect(world.doors.get('test_room.door')!.yaw).toBeCloseTo(Math.PI * 1.5, 5);

    world.player.yaw = 0;
    world.player.pitch = 0;
    run(world, 3, { moveForward: 1 });
    expect(world.player.position.z).toBeLessThan(-2.5);
  });

  it('refuse to close on the player', () => {
    const world = makeWorld();
    run(world, 0.2);
    lookAt(world, { x: 0.5, y: 1.2, z: -2 });
    press(world);
    run(world, 1);

    // Stand in the doorway: the closed panel would overlap the player.
    world.player.teleport({ x: 0.5, y: 0, z: -2 });
    lookAt(world, { x: 0.97, y: 1.2, z: -1.5 }); // the open panel
    run(world, 1 / 60);
    expect(world.targetId).toBe('test_room.door');
    press(world);
    run(world, 1);
    expect(world.doors.get('test_room.door')!.isOpen).toBe(true);
  });

  it('show their text instead of opening when locked', () => {
    const locked: DoorDef = { ...door, id: 'test_room.locked', hinge: { x: -3, y: 0, z: -1.85 }, closedYaw: 0, locked: true };
    const world = makeWorld([locked]);
    const opened: string[] = [];
    world.events.on('inspectionOpened', (e) => opened.push(...e.paragraphs));

    run(world, 0.2);
    world.player.teleport({ x: -2.5, y: 0, z: -0.8 });
    lookAt(world, { x: -2.5, y: 1.2, z: -1.85 });
    run(world, 1 / 60);
    expect(world.targetId).toBe('test_room.locked');
    press(world);
    expect(opened).toEqual(['Locked.']);
    expect(world.doors.get('test_room.locked')!.isOpen).toBe(false);
  });
});
