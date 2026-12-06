import type { Vec3 } from '../../data/schema';

export type { Vec3 };

export const vec3 = (x = 0, y = 0, z = 0): Vec3 => ({ x, y, z });

export const copyVec3 = (v: Readonly<Vec3>): Vec3 => ({ x: v.x, y: v.y, z: v.z });

export const setVec3 = (out: Vec3, v: Readonly<Vec3>): Vec3 => {
  out.x = v.x;
  out.y = v.y;
  out.z = v.z;
  return out;
};

export const addVec3 = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => ({
  x: a.x + b.x,
  y: a.y + b.y,
  z: a.z + b.z,
});

export const subVec3 = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});

export const scaleVec3 = (v: Readonly<Vec3>, s: number): Vec3 => ({ x: v.x * s, y: v.y * s, z: v.z * s });

export const lengthVec3 = (v: Readonly<Vec3>): number => Math.hypot(v.x, v.y, v.z);

export const lerpVec3 = (a: Readonly<Vec3>, b: Readonly<Vec3>, t: number): Vec3 => ({
  x: a.x + (b.x - a.x) * t,
  y: a.y + (b.y - a.y) * t,
  z: a.z + (b.z - a.z) * t,
});

/** Horizontal forward direction for a yaw (yaw 0 faces -Z, three.js convention). */
export const forwardFromYaw = (yaw: number): Vec3 => ({ x: -Math.sin(yaw), y: 0, z: -Math.cos(yaw) });

/** Horizontal right direction for a yaw. */
export const rightFromYaw = (yaw: number): Vec3 => ({ x: Math.cos(yaw), y: 0, z: -Math.sin(yaw) });

/** Unit view direction for a yaw/pitch pair (pitch > 0 looks up). */
export const directionFromYawPitch = (yaw: number, pitch: number): Vec3 => {
  const c = Math.cos(pitch);
  return { x: -Math.sin(yaw) * c, y: Math.sin(pitch), z: -Math.cos(yaw) * c };
};

/** Rotates a point about +Y by `yaw` (same matrix as three.js rotation.y). */
export const rotateY = (v: Readonly<Vec3>, yaw: number): Vec3 => {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  return { x: v.x * c + v.z * s, y: v.y, z: -v.x * s + v.z * c };
};
