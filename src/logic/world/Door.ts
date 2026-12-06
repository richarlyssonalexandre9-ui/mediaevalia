import type { DoorDef, Vec3 } from '../../data/schema';
import { DOOR } from '../constants';
import { type AABB, aabbFromPoints } from '../physics/aabb';
import type { Collider } from '../physics/PhysicsWorld';
import { rotateY } from '../math/vec3';

/** Read-only view of a door, for the render layer. */
export interface DoorView {
  readonly id: string;
  readonly def: Readonly<DoorDef>;
  /** Current panel yaw (closedYaw + swing). */
  readonly yaw: number;
  /** Panel yaw at the previous tick, for interpolation. */
  readonly previousYaw: number;
  readonly isOpen: boolean;
  readonly locked: boolean;
}

const QUARTER = Math.PI / 2;

const isQuarterTurn = (angle: number): boolean => {
  const turns = angle / QUARTER;
  return Math.abs(turns - Math.round(turns)) < 1e-6;
};

/**
 * A hinged door. `progress` goes from 0 (closed) to 1 (open). The door only
 * collides when it is fully closed or fully open, where its panel is
 * axis-aligned; while swinging it is intangible.
 */
export class Door implements DoorView {
  readonly id: string;
  readonly def: Readonly<DoorDef>;
  locked: boolean;
  private progress = 0;
  private previousProgress = 0;
  private targetProgress = 0;

  constructor(def: DoorDef) {
    if (!isQuarterTurn(def.closedYaw) || !isQuarterTurn(def.openAngle) || def.openAngle === 0) {
      throw new Error(`Door "${def.id}": closedYaw and openAngle must be non-zero multiples of π/2.`);
    }
    this.id = def.id;
    this.def = def;
    this.locked = def.locked ?? false;
  }

  get isOpen(): boolean {
    return this.targetProgress === 1;
  }

  get isMoving(): boolean {
    return this.progress !== this.targetProgress;
  }

  get yaw(): number {
    return this.yawAt(this.progress);
  }

  get previousYaw(): number {
    return this.yawAt(this.previousProgress);
  }

  /** Box covered by the panel when fully closed (`open` false) or open. */
  panelAabb(open: boolean): AABB {
    const { hinge, width, height, thickness } = this.def;
    const yaw = this.yawAt(open ? 1 : 0);
    const corners: Vec3[] = [];
    for (const x of [0, width]) {
      for (const z of [-thickness / 2, thickness / 2]) {
        for (const y of [0, height]) {
          const p = rotateY({ x, y, z }, yaw);
          corners.push({ x: hinge.x + p.x, y: hinge.y + p.y, z: hinge.z + p.z });
        }
      }
    }
    return aabbFromPoints(corners);
  }

  /** Current collider, or null while the door is swinging. */
  collider(): Collider | null {
    if (this.isMoving) return null;
    return { aabb: this.panelAabb(this.isOpen), kind: 'door', ownerId: this.id };
  }

  /**
   * Starts opening/closing. `isBlocked` tells whether the destination panel
   * box is occupied (e.g. by the player); if so the door does not move.
   * Returns true when the door started moving.
   */
  toggle(isBlocked: (destination: AABB) => boolean): boolean {
    if (this.locked) return false;
    const opening = this.targetProgress === 0;
    if (isBlocked(this.panelAabb(opening))) return false;
    this.targetProgress = opening ? 1 : 0;
    return true;
  }

  step(dt: number): void {
    this.previousProgress = this.progress;
    if (!this.isMoving) return;
    const delta = dt / DOOR.swingSeconds;
    this.progress =
      this.targetProgress > this.progress
        ? Math.min(this.targetProgress, this.progress + delta)
        : Math.max(this.targetProgress, this.progress - delta);
  }

  private yawAt(progress: number): number {
    // Smoothstep easing: the door accelerates and settles gently.
    const eased = progress * progress * (3 - 2 * progress);
    return this.def.closedYaw + this.def.openAngle * eased;
  }
}
