import type { Vec3 } from '../../data/schema';
import { type AABB, type Axis, EPSILON, aabbOverlaps, rayAabb } from './aabb';

/**
 * Who a collider belongs to. Interaction rays are blocked only by `structure`
 * colliders: furniture tagged with an inspectable ID and invisible blockers
 * never hide an interactable object.
 */
export type ColliderKind = 'structure' | 'inspectable' | 'blocker' | 'door';

export interface Collider {
  aabb: AABB;
  kind: ColliderKind;
  /** Inspectable ID of the owner, when there is one. */
  ownerId?: string;
}

/** A vertical box body: `position` is the centre of its feet. */
export interface Body {
  position: Vec3;
  radius: number;
  height: number;
}

export interface MoveResult {
  blockedX: boolean;
  blockedY: boolean;
  blockedZ: boolean;
  /** True when downward motion was stopped by something under the body. */
  landed: boolean;
}

export interface MoveOptions {
  /**
   * When > 0, a horizontal move blocked by an obstacle at most this tall is
   * retried on top of it (stairs, thresholds). Only pass it for grounded bodies.
   */
  stepHeight?: number;
}

export interface RayHit {
  distance: number;
  collider: Collider;
}

/** Largest distance a body moves in one sub-step, to avoid tunnelling. */
const MAX_SUBSTEP = 0.1;

export const bodyAabb = (body: Body, position: Vec3 = body.position): AABB => ({
  min: { x: position.x - body.radius, y: position.y, z: position.z - body.radius },
  max: { x: position.x + body.radius, y: position.y + body.height, z: position.z + body.radius },
});

/**
 * Kinematic collision world built from axis-aligned boxes.
 * Static colliders come from level data; dynamic ones (doors) are queried
 * through providers every time, so they can change from tick to tick.
 */
export class PhysicsWorld {
  private readonly statics: Collider[] = [];
  private readonly providers: Array<() => Iterable<Collider>> = [];

  addStatic(collider: Collider): void {
    this.statics.push(collider);
  }

  addDynamicProvider(provider: () => Iterable<Collider>): void {
    this.providers.push(provider);
  }

  *colliders(): Generator<Collider> {
    yield* this.statics;
    for (const provider of this.providers) yield* provider();
  }

  /** True if `box` overlaps any collider accepted by `filter`. */
  overlaps(box: AABB, filter: (c: Collider) => boolean = () => true): boolean {
    for (const c of this.colliders()) {
      if (filter(c) && aabbOverlaps(box, c.aabb)) return true;
    }
    return false;
  }

  /**
   * Moves a body by `delta`, one axis at a time (Y, then X, then Z), clamping
   * it against colliders. Mutates `body.position`.
   */
  moveBody(body: Body, delta: Vec3, options: MoveOptions = {}): MoveResult {
    const result: MoveResult = { blockedX: false, blockedY: false, blockedZ: false, landed: false };
    const largest = Math.max(Math.abs(delta.x), Math.abs(delta.y), Math.abs(delta.z));
    const steps = Math.max(1, Math.ceil(largest / MAX_SUBSTEP));
    const colliders = [...this.colliders()];
    const stepHeight = options.stepHeight ?? 0;

    for (let i = 0; i < steps; i++) {
      for (const axis of ['y', 'x', 'z'] as const) {
        const d = delta[axis] / steps;
        if (d === 0) continue;
        if (axis === 'y') {
          if (this.moveAxis(body, 'y', d, colliders)) {
            result.blockedY = true;
            if (d < 0) result.landed = true;
          }
          continue;
        }
        const start = { ...body.position };
        if (!this.moveAxis(body, axis, d, colliders)) continue;
        if (stepHeight > 0 && this.stepUp(body, axis, d, start, stepHeight, colliders)) {
          result.landed = true;
          continue;
        }
        if (axis === 'x') result.blockedX = true;
        else result.blockedZ = true;
      }
    }
    return result;
  }

  /**
   * Retries a blocked horizontal move `stepHeight` higher, then settles back
   * down onto whatever is underneath. Restores the blocked position and
   * returns false when the obstacle is too tall or there is no headroom.
   */
  private stepUp(
    body: Body,
    axis: 'x' | 'z',
    d: number,
    start: Vec3,
    stepHeight: number,
    colliders: readonly Collider[],
  ): boolean {
    const blocked = { ...body.position };
    body.position.x = start.x;
    body.position.y = start.y;
    body.position.z = start.z;

    const raised = !this.moveAxis(body, 'y', stepHeight, colliders);
    const moved = raised && !this.moveAxis(body, axis, d, colliders);
    if (!moved) {
      body.position.x = blocked.x;
      body.position.y = blocked.y;
      body.position.z = blocked.z;
      return false;
    }
    this.moveAxis(body, 'y', -stepHeight, colliders);
    return true;
  }

  /** Nearest collider hit by a ray, among those accepted by `filter`. */
  raycast(
    origin: Vec3,
    dir: Vec3,
    maxDistance: number,
    filter: (c: Collider) => boolean = () => true,
  ): RayHit | null {
    let best: RayHit | null = null;
    for (const collider of this.colliders()) {
      if (!filter(collider)) continue;
      const t = rayAabb(origin, dir, collider.aabb, maxDistance);
      if (t !== null && (best === null || t < best.distance)) best = { distance: t, collider };
    }
    return best;
  }

  /** Returns true when the movement on this axis was blocked. */
  private moveAxis(body: Body, axis: Axis, d: number, colliders: readonly Collider[]): boolean {
    const start = body.position[axis];
    body.position[axis] = start + d;
    let blocked = false;
    const box = bodyAabb(body);

    for (const c of colliders) {
      if (!aabbOverlaps(box, c.aabb)) continue;
      // Ignore colliders the body was already inside before this move: pushing
      // out of them would teleport the body. (Doors refuse to close on bodies,
      // so this only happens with badly authored data.)
      const before = bodyAabb(body, { ...body.position, [axis]: start });
      if (aabbOverlaps(before, c.aabb)) continue;

      blocked = true;
      const extentMin = axis === 'y' ? 0 : body.radius;
      const extentMax = axis === 'y' ? body.height : body.radius;
      if (d > 0) {
        body.position[axis] = Math.min(body.position[axis], c.aabb.min[axis] - extentMax - EPSILON);
      } else {
        body.position[axis] = Math.max(body.position[axis], c.aabb.max[axis] + extentMin + EPSILON);
      }
      box.min[axis] = body.position[axis] - extentMin;
      box.max[axis] = body.position[axis] + extentMax;
    }
    return blocked;
  }
}
