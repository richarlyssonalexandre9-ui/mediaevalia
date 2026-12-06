import { describe, expect, it } from 'vitest';
import { tavernInspectables } from '../src/data/inspectables/tavern';
import { GROUND } from '../src/data/levels/tavern/dimensions';
import { tavern } from '../src/data/levels/tavern';
import type { Vec3 } from '../src/data/schema';
import { InspectableRegistry } from '../src/logic/interaction/InspectableRegistry';
import { GameWorld } from '../src/logic/world/GameWorld';
import { validateLevel } from '../src/logic/world/levelValidation';
import { lookAt, run } from './helpers';

const G = GROUND.floor;
const EAST = -Math.PI / 2;
const WEST = Math.PI / 2;

const newWorld = (): GameWorld => {
  const world = new GameWorld(tavern, tavernInspectables);
  run(world, 0.2); // settle on the floor
  return world;
};

/** Stands the player at `feet`, aims at `target` and returns what is under the crosshair. */
const aim = (world: GameWorld, feet: Vec3, target: Vec3): string | null => {
  world.player.teleport(feet);
  lookAt(world, target);
  run(world, 1 / 60);
  return world.targetId;
};

describe('level: The Crooked Lantern', () => {
  it('passes validation against its inspectable content', () => {
    const registry = new InspectableRegistry(tavernInspectables);
    expect(validateLevel(tavern, registry)).toEqual([]);
  });

  it('places every inspectable of its content exactly once', () => {
    const placed = [...tavern.interactables.map((i) => i.id), ...tavern.doors.map((d) => d.id)];
    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual(tavernInspectables.map((d) => d.id).sort());
  });

  it('spawns the player standing on the floor of their room', () => {
    const world = newWorld();
    run(world, 0.3);
    expect(world.player.grounded).toBe(true);
    expect(world.player.position.y).toBeCloseTo(0, 3);
  });

  it('lets the player read the letter on the table by its ID', () => {
    const world = newWorld();
    const read: string[] = [];
    world.events.on('inspectionOpened', (e) => read.push(e.id));

    expect(aim(world, { x: 0.9, y: 0, z: 0.4 }, { x: 1.52, y: 0.76, z: 1.18 })).toBe('tavern_room.letter');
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

    log.length = 0;
    world.player.teleport({ x: 0.9, y: 0, z: 0.4 });
    lookAt(world, { x: 1.52, y: 0.76, z: 1.18 });
    run(world, 1 / 60, { interact: true }); // aim and press in the same tick
    run(world, 0.5);
    run(world, 1 / 60, { interact: true }); // closes the text
    run(world, 1 / 60); // next tick re-announces what is under the crosshair
    expect(log).toEqual(['open:tavern_room.letter', 'close:tavern_room.letter', 'target:tavern_room.letter']);
  });

  it('does not target objects through walls or floors', () => {
    const world = newWorld();
    // The basin is right behind the wall between the hallway and the room.
    expect(aim(world, { x: -1.4, y: 0, z: -2.6 }, { x: -1.4, y: 0.58, z: -1.68 })).toBeNull();
    // The bed is right above the common room's ceiling.
    expect(aim(world, { x: -1.97, y: G, z: 0.6 }, { x: -1.97, y: 0.3, z: 0.97 })).toBeNull();
  });

  it('walks from the room to the hallway, down the stairs to the common room, and back up', () => {
    const world = newWorld();

    // In front of the door, inside the room. The door swings in: open it, then wait.
    expect(aim(world, { x: 1.25, y: 0, z: -0.8 }, { x: 1.3, y: 1.2, z: -2.1 })).toBe('tavern_room.door');
    run(world, 1 / 60, { interact: true });
    expect(world.doors.get('tavern_room.door')!.isOpen).toBe(true);
    run(world, 1);

    world.player.yaw = 0; // north, into the hallway
    world.player.pitch = 0;
    run(world, 1, { moveForward: 1 });
    expect(world.player.position.z).toBeLessThan(-2.8);
    expect(world.player.position.z).toBeGreaterThan(-3.5);

    // The stairs can be inspected from the top.
    world.player.yaw = EAST;
    run(world, 1.8, { moveForward: 1 }); // along the hallway, almost to the stairs
    expect(world.player.position.x).toBeLessThan(6.0);
    lookAt(world, { x: 6.2, y: -0.1, z: -3.1 });
    run(world, 1 / 60);
    expect(world.targetId).toBe('tavern_hall.stairs');

    // Down the stairs: they run east and end by the common room's east wall.
    world.player.yaw = EAST;
    world.player.pitch = 0;
    let lowest = 0;
    run(world, 6, () => {
      lowest = Math.min(lowest, world.player.position.y);
      return { moveForward: 1, sprint: true };
    });
    expect(world.player.position.x).toBeGreaterThan(9.0);
    expect(world.player.position.y).toBeCloseTo(G, 3);
    expect(world.player.grounded).toBe(true);
    expect(lowest).toBeGreaterThan(G - 0.01); // never fell through anything

    // And back up again, west.
    world.player.yaw = WEST;
    run(world, 2, { moveForward: 1, sprint: true });
    expect(world.player.position.x).toBeLessThan(6.0);
    expect(world.player.position.y).toBeCloseTo(0, 3);
    expect(world.player.grounded).toBe(true);
  });

  it('keeps the player from stepping off the open side of the stairs', () => {
    const world = newWorld();
    // Halfway down (on the 6th step), walking south toward the common room.
    world.player.teleport({ x: 7.4, y: -1.5, z: -3.1 });
    run(world, 0.2);
    expect(world.player.position.y).toBeCloseTo(-1.5, 3);
    world.player.yaw = Math.PI;
    run(world, 1, { moveForward: 1 });
    expect(world.player.position.z).toBeLessThan(-2.2 - 0.29);
    expect(world.player.position.y).toBeCloseTo(-1.5, 3);
  });

  describe('common room', () => {
    // Where to stand and where to look for each object on the ground floor.
    const views: Array<[id: string, feet: Vec3, target: Vec3]> = [
      ['tavern_common.hearth', { x: -5.3, y: G, z: -1.95 }, { x: -6.45, y: G + 0.45, z: -1.2 }],
      ['tavern_common.wyvern_skull', { x: -5.0, y: G, z: -1.9 }, { x: -6.0, y: G + 1.72, z: -1.2 }],
      ['tavern_common.crooked_lantern', { x: 7.0, y: G, z: 0.4 }, { x: 7.9, y: -1.32, z: 0.4 }],
      ['tavern_common.bar', { x: 6.8, y: G, z: 0.0 }, { x: 7.6, y: G + 0.8, z: 0.0 }],
      ['tavern_common.tankard', { x: 7.0, y: G, z: 0.7 }, { x: 7.85, y: G + 1.14, z: 0.7 }],
      ['tavern_common.bottles', { x: 9.0, y: G, z: -1.0 }, { x: 9.86, y: G + 1.5, z: -1.0 }],
      ['tavern_common.kegs', { x: 8.8, y: G, z: 1.0 }, { x: 9.6, y: G + 0.4, z: 0.95 }],
      ['tavern_common.cellar_hatch', { x: 9.0, y: G, z: -1.2 }, { x: 8.85, y: G + 0.05, z: -0.35 }],
      ['tavern_common.notice_board', { x: 6.2, y: G, z: 1.0 }, { x: 6.2, y: G + 1.5, z: 1.97 }],
      ['tavern_common.lute', { x: -3.8, y: G, z: -1.5 }, { x: -3.8, y: G + 0.81, z: -2.6 }],
      ['tavern_common.dice', { x: -3.55, y: G, z: -0.5 }, { x: -3.55, y: G + 0.78, z: 0.66 }],
      ['tavern_common.shutters', { x: 2.0, y: G, z: 1.6 }, { x: 0.6, y: G + 1.6, z: 1.96 }],
      ['tavern_common.front_door', { x: 4.0, y: G, z: 1.2 }, { x: 4.0, y: G + 1.3, z: 1.97 }],
      ['tavern_common.kitchen_door', { x: 3.0, y: G, z: -3.2 }, { x: 3.0, y: G + 1.2, z: -3.97 }],
    ];

    it.each(views)('can aim at %s', (id, feet, target) => {
      const world = newWorld();
      expect(aim(world, feet, target)).toBe(id);
      // Standing there is legal: the spot is on the floor, not inside furniture.
      run(world, 0.2);
      expect(world.player.position.y).toBeCloseTo(G, 3);
      expect(world.player.position.x).toBeCloseTo(feet.x, 3);
      expect(world.player.position.z).toBeCloseTo(feet.z, 3);
    });

    it('covers every ground-floor inspectable', () => {
      const ids = tavernInspectables.map((d) => d.id).filter((id) => id.startsWith('tavern_common.'));
      expect(views.map(([id]) => id).sort()).toEqual(ids.sort());
    });

    it.each(['tavern_common.front_door', 'tavern_common.kitchen_door'])('%s is locked: it shows text and stays shut', (id) => {
      const world = newWorld();
      const [, feet, target] = views.find(([viewId]) => viewId === id)!;
      const opened: string[] = [];
      world.events.on('inspectionOpened', (e) => opened.push(e.id));
      aim(world, feet, target);
      run(world, 1 / 60, { interact: true });
      run(world, 1);
      expect(opened).toEqual([id]);
      expect(world.doors.get(id)!.isOpen).toBe(false);
    });
  });
});
