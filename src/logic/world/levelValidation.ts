import type { LevelDefinition } from '../../data/schema';
import type { InspectableRegistry } from '../interaction/InspectableRegistry';

const QUARTER = Math.PI / 2;

/**
 * Cross-checks a level against the inspectable registry.
 * Returns a list of human-readable problems (empty = valid).
 */
export const validateLevel = (level: LevelDefinition, registry: InspectableRegistry): string[] => {
  const errors: string[] = [];
  const placed = new Set<string>();

  const place = (id: string, what: string): void => {
    if (placed.has(id)) errors.push(`${what}: ID "${id}" is placed more than once in level "${level.id}".`);
    placed.add(id);
    if (!registry.has(id)) errors.push(`${what}: ID "${id}" has no entry in the inspectable registry.`);
  };

  for (const interactable of level.interactables) place(interactable.id, 'Interactable');
  for (const door of level.doors) {
    place(door.id, 'Door');
    for (const angle of [door.closedYaw, door.openAngle]) {
      const turns = angle / QUARTER;
      if (Math.abs(turns - Math.round(turns)) > 1e-6) {
        errors.push(`Door "${door.id}": angles must be multiples of π/2.`);
      }
    }
  }

  const tagged = new Set<string>();
  level.solids.forEach((solid, index) => {
    if (solid.rotation && solid.collide !== false) {
      errors.push(`Solid #${index} has a rotation but collides: colliders must stay axis-aligned (set collide: false).`);
    }
    if (solid.axis && solid.axis !== 'y' && solid.shape !== 'cylinder' && solid.shape !== 'cone') {
      errors.push(`Solid #${index}: "axis" only applies to cylinders and cones.`);
    }
    if (solid.inspectableId === undefined) return;
    tagged.add(solid.inspectableId);
    // Tagging a solid with a door's ID is allowed too (e.g. a bar across a locked door).
    if (!placed.has(solid.inspectableId)) {
      errors.push(
        `Solid #${index} is tagged "${solid.inspectableId}" but no interactable or door with that ID is placed in the level.`,
      );
    }
  });

  for (const interactable of level.interactables) {
    if (!interactable.bounds && !tagged.has(interactable.id)) {
      errors.push(`Interactable "${interactable.id}" has no bounds and no solid tagged with its ID.`);
    }
  }

  for (const [index, box] of [...level.solids, ...level.blockers].entries()) {
    if (box.size.x <= 0 || box.size.y <= 0 || box.size.z <= 0) {
      errors.push(`Box #${index} has a non-positive size.`);
    }
  }

  return errors;
};
