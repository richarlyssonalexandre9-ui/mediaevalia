import type { Vec3 } from '../../data/schema';
import { PLAYER } from '../constants';
import type { TickInput } from '../input';
import { copyVec3, directionFromYawPitch, forwardFromYaw, rightFromYaw, setVec3 } from '../math/vec3';
import type { Body, PhysicsWorld } from '../physics/PhysicsWorld';

/** Read-only view of the player, for the render layer. */
export interface PlayerView {
  /** Centre of the feet. */
  readonly position: Readonly<Vec3>;
  /** Feet position at the previous tick, for interpolation. */
  readonly previousPosition: Readonly<Vec3>;
  readonly yaw: number;
  readonly pitch: number;
  readonly eyeHeight: number;
  readonly grounded: boolean;
}

const approach = (current: number, target: number, maxDelta: number): number =>
  current < target ? Math.min(target, current + maxDelta) : Math.max(target, current - maxDelta);

export class Player implements PlayerView, Body {
  readonly position: Vec3;
  readonly previousPosition: Vec3;
  readonly velocity: Vec3 = { x: 0, y: 0, z: 0 };
  readonly radius = PLAYER.radius;
  readonly height = PLAYER.height;
  readonly eyeHeight = PLAYER.eyeHeight;
  yaw: number;
  pitch: number;
  grounded = false;

  constructor(position: Vec3, yaw = 0, pitch = 0) {
    this.position = copyVec3(position);
    this.previousPosition = copyVec3(position);
    this.yaw = yaw;
    this.pitch = pitch;
  }

  /** Mouse look, in radians. Applied every frame (not per tick) for responsiveness. */
  look(deltaYaw: number, deltaPitch: number): void {
    this.yaw = (this.yaw + deltaYaw) % (Math.PI * 2);
    this.pitch = Math.max(-PLAYER.maxPitch, Math.min(PLAYER.maxPitch, this.pitch + deltaPitch));
  }

  eyePosition(): Vec3 {
    return { x: this.position.x, y: this.position.y + this.eyeHeight, z: this.position.z };
  }

  viewDirection(): Vec3 {
    return directionFromYawPitch(this.yaw, this.pitch);
  }

  teleport(position: Vec3): void {
    setVec3(this.position, position);
    setVec3(this.previousPosition, position);
    this.velocity.x = this.velocity.y = this.velocity.z = 0;
  }

  /** Advances one fixed tick. `frozen` ignores movement input (e.g. while reading). */
  step(dt: number, input: TickInput, physics: PhysicsWorld, frozen: boolean): void {
    setVec3(this.previousPosition, this.position);

    let wishX = 0;
    let wishZ = 0;
    if (!frozen) {
      const forward = forwardFromYaw(this.yaw);
      const right = rightFromYaw(this.yaw);
      wishX = forward.x * input.moveForward + right.x * input.moveRight;
      wishZ = forward.z * input.moveForward + right.z * input.moveRight;
      const length = Math.hypot(wishX, wishZ);
      if (length > 1) {
        wishX /= length;
        wishZ /= length;
      }
    }

    const speed = input.sprint ? PLAYER.sprintSpeed : PLAYER.walkSpeed;
    const acceleration = (this.grounded ? PLAYER.groundAcceleration : PLAYER.airAcceleration) * dt;
    this.velocity.x = approach(this.velocity.x, wishX * speed, acceleration);
    this.velocity.z = approach(this.velocity.z, wishZ * speed, acceleration);

    const wasGrounded = this.grounded;
    const jumped = !frozen && input.jump && wasGrounded;
    if (jumped) this.velocity.y = PLAYER.jumpSpeed;
    this.velocity.y = Math.max(-PLAYER.maxFallSpeed, this.velocity.y - PLAYER.gravity * dt);

    const result = physics.moveBody(
      this,
      { x: this.velocity.x * dt, y: this.velocity.y * dt, z: this.velocity.z * dt },
      { stepHeight: wasGrounded && !jumped ? PLAYER.stepHeight : 0 },
    );

    if (result.blockedX) this.velocity.x = 0;
    if (result.blockedZ) this.velocity.z = 0;
    if (result.blockedY) this.velocity.y = 0;
    this.grounded = result.landed;

    // Walking down stairs: stay glued to the next step instead of hopping off it.
    if (wasGrounded && !jumped && !this.grounded) this.snapDown(physics);
  }

  /** Drops onto ground at most one step below, or leaves the body where it was. */
  private snapDown(physics: PhysicsWorld): void {
    const before = copyVec3(this.position);
    const probe = physics.moveBody(this, { x: 0, y: -PLAYER.stepHeight, z: 0 });
    if (probe.landed) {
      this.grounded = true;
      this.velocity.y = 0;
    } else {
      setVec3(this.position, before);
    }
  }
}
