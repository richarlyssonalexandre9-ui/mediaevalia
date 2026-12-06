import type { InspectableDef, LevelDefinition } from '../../data/schema';
import { INTERACTION } from '../constants';
import { EventBus } from '../events/EventBus';
import type { GameEvents } from '../events/gameEvents';
import type { TickInput } from '../input';
import { InspectableRegistry } from '../interaction/InspectableRegistry';
import { type InteractionVolume, InteractionSystem } from '../interaction/InteractionSystem';
import { type AABB, aabbFromBox, inflateAabb, unionAabb } from '../physics/aabb';
import { type Collider, PhysicsWorld } from '../physics/PhysicsWorld';
import { Player, type PlayerView } from '../player/Player';
import { Door, type DoorView } from './Door';
import { validateLevel } from './levelValidation';

/**
 * Everything the render/UI layers may read. They get this interface, never the
 * mutable `GameWorld`, so they cannot change the simulation.
 */
export interface WorldView {
  readonly level: Readonly<LevelDefinition>;
  readonly player: PlayerView;
  readonly doors: ReadonlyMap<string, DoorView>;
  readonly targetId: string | null;
  readonly inspectingId: string | null;
  readonly events: Pick<EventBus<GameEvents>, 'on'>;
}

export class LevelValidationError extends Error {
  override name = 'LevelValidationError';
  constructor(readonly problems: string[]) {
    super(`Level is invalid:\n- ${problems.join('\n- ')}`);
  }
}

/**
 * The whole simulation for one level: player, physics, doors and
 * interactions. Pure TypeScript — no three.js, no DOM — so it runs headless in
 * tests exactly as it runs in the browser.
 */
export class GameWorld implements WorldView {
  readonly events = new EventBus<GameEvents>();
  readonly level: LevelDefinition;
  readonly registry: InspectableRegistry;
  readonly physics = new PhysicsWorld();
  readonly player: Player;
  readonly doors = new Map<string, Door>();
  readonly interaction: InteractionSystem;
  private elapsed = 0;

  constructor(level: LevelDefinition, inspectables: Iterable<InspectableDef>) {
    this.level = level;
    this.registry = new InspectableRegistry(inspectables);

    const problems = validateLevel(level, this.registry);
    if (problems.length > 0) throw new LevelValidationError(problems);

    for (const solid of level.solids) {
      if (solid.collide === false) continue;
      const collider: Collider = solid.inspectableId
        ? { aabb: aabbFromBox(solid), kind: 'inspectable', ownerId: solid.inspectableId }
        : { aabb: aabbFromBox(solid), kind: 'structure' };
      this.physics.addStatic(collider);
    }
    for (const blocker of level.blockers) {
      this.physics.addStatic({ aabb: aabbFromBox(blocker), kind: 'blocker' });
    }

    for (const def of level.doors) this.doors.set(def.id, new Door(def));
    this.physics.addDynamicProvider(() => {
      const colliders: Collider[] = [];
      for (const door of this.doors.values()) {
        const collider = door.collider();
        if (collider) colliders.push(collider);
      }
      return colliders;
    });

    this.interaction = new InteractionSystem(
      this.registry,
      buildInteractionVolumes(level),
      this.doors,
      this.physics,
      this.events,
    );

    const { position, yaw, pitch } = level.spawn;
    this.player = new Player(position, yaw, pitch ?? 0);
  }

  get targetId(): string | null {
    return this.interaction.targetId;
  }

  get inspectingId(): string | null {
    return this.interaction.inspectingId;
  }

  /** Seconds of simulated time since the level started. */
  get time(): number {
    return this.elapsed;
  }

  /** Mouse look in radians; called once per rendered frame. */
  look(deltaYaw: number, deltaPitch: number): void {
    if (this.inspectingId !== null) return;
    this.player.look(deltaYaw, deltaPitch);
  }

  /** Advances the simulation by one fixed tick. */
  step(dt: number, input: TickInput): void {
    this.elapsed += dt;
    for (const door of this.doors.values()) door.step(dt);
    this.player.step(dt, input, this.physics, this.inspectingId !== null);
    this.interaction.step(this.player, input);
  }
}

const buildInteractionVolumes = (level: LevelDefinition): InteractionVolume[] =>
  level.interactables.map(({ id, bounds }) => {
    if (bounds) return { id, aabb: aabbFromBox(bounds) };
    let aabb: AABB | null = null;
    for (const solid of level.solids) {
      if (solid.inspectableId !== id) continue;
      const box = aabbFromBox(solid);
      aabb = aabb ? unionAabb(aabb, box) : box;
    }
    // validateLevel guarantees at least one tagged solid here.
    return { id, aabb: inflateAabb(aabb as AABB, INTERACTION.boundsPadding) };
  });
