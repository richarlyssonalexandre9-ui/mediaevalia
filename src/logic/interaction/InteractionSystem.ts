import type { Vec3 } from '../../data/schema';
import { INTERACTION } from '../constants';
import type { EventBus } from '../events/EventBus';
import type { GameEvents, InteractionPrompt } from '../events/gameEvents';
import type { TickInput } from '../input';
import { type AABB, aabbOverlaps, inflateAabb, rayAabb } from '../physics/aabb';
import { type PhysicsWorld, bodyAabb } from '../physics/PhysicsWorld';
import type { Player } from '../player/Player';
import type { Door } from '../world/Door';
import type { InspectableRegistry } from './InspectableRegistry';

/** A static interaction volume tied to an inspectable ID. */
export interface InteractionVolume {
  id: string;
  aabb: AABB;
}

/**
 * Finds what the player is looking at (a ray from the eyes, limited by reach
 * and blocked by walls) and runs interactions on it, all by inspectable ID.
 */
export class InteractionSystem {
  /** ID under the crosshair, or null. */
  targetId: string | null = null;
  /** ID whose inspection text is open, or null. */
  inspectingId: string | null = null;
  private promptKey = '';

  constructor(
    private readonly registry: InspectableRegistry,
    private readonly volumes: readonly InteractionVolume[],
    private readonly doors: ReadonlyMap<string, Door>,
    private readonly physics: PhysicsWorld,
    private readonly events: EventBus<GameEvents>,
  ) {}

  step(player: Player, input: TickInput): void {
    if (this.inspectingId !== null) {
      if (input.interact) this.closeInspection();
      return;
    }

    this.targetId = this.findTarget(player.eyePosition(), player.viewDirection());
    if (input.interact && this.targetId !== null) this.interact(this.targetId, player);
    // While a text is open the prompt stays hidden; it is re-announced on close.
    if (this.inspectingId === null) this.publishPrompt();
  }

  /** Closes the open inspection, if any. */
  closeInspection(): void {
    if (this.inspectingId === null) return;
    const id = this.inspectingId;
    this.inspectingId = null;
    this.promptKey = ''; // re-announce the current target once the text is gone
    this.events.emit('inspectionClosed', { id });
  }

  /** Opens the inspection text of `id` directly (scripts, tests, debug). */
  inspect(id: string): void {
    const { def, paragraphs, timesInspected } = this.registry.inspect(id);
    this.inspectingId = id;
    this.events.emit('inspectionOpened', { id, name: def.name, paragraphs, timesInspected });
  }

  promptFor(id: string): InteractionPrompt {
    const { name } = this.registry.get(id);
    const door = this.doors.get(id);
    let verb = 'Inspect';
    if (door) verb = door.isOpen ? 'Close' : 'Open';
    return { id, name, verb };
  }

  /** Nearest interactable hit by the ray, unless a wall is closer. */
  findTarget(origin: Vec3, dir: Vec3): string | null {
    let bestId: string | null = null;
    let bestDistance: number = INTERACTION.reach;

    const consider = (id: string, aabb: AABB): void => {
      const t = rayAabb(origin, dir, aabb, INTERACTION.reach);
      if (t !== null && t <= bestDistance) {
        bestDistance = t;
        bestId = id;
      }
    };

    for (const volume of this.volumes) consider(volume.id, volume.aabb);
    for (const door of this.doors.values()) {
      consider(door.id, inflateAabb(door.panelAabb(door.isOpen), INTERACTION.boundsPadding));
    }
    if (bestId === null) return null;

    const wall = this.physics.raycast(origin, dir, bestDistance, (c) => c.kind === 'structure');
    return wall === null ? bestId : null;
  }

  private interact(id: string, player: Player): void {
    const door = this.doors.get(id);
    if (door && !door.locked) {
      const body = bodyAabb(player);
      if (door.toggle((destination) => aabbOverlaps(destination, body))) {
        this.events.emit('doorStateChanged', { id, open: door.isOpen });
      }
      return;
    }
    this.inspect(id);
  }

  private publishPrompt(): void {
    const prompt = this.targetId === null ? null : this.promptFor(this.targetId);
    const key = prompt ? `${prompt.id}|${prompt.verb}` : '';
    if (key === this.promptKey) return;
    this.promptKey = key;
    this.events.emit('targetChanged', { prompt });
  }
}
