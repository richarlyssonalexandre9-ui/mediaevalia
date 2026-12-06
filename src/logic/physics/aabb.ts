import type { BoxSpec, Vec3 } from '../../data/schema';

/** Axis-aligned bounding box. The whole physics layer works with these. */
export interface AABB {
  min: Vec3;
  max: Vec3;
}

export type Axis = 'x' | 'y' | 'z';
export const AXES: readonly Axis[] = ['x', 'y', 'z'];

/** Tolerance used so that boxes that merely touch are not considered overlapping. */
export const EPSILON = 1e-6;

export const aabbFromBox = (box: BoxSpec): AABB => ({
  min: {
    x: box.center.x - box.size.x / 2,
    y: box.center.y - box.size.y / 2,
    z: box.center.z - box.size.z / 2,
  },
  max: {
    x: box.center.x + box.size.x / 2,
    y: box.center.y + box.size.y / 2,
    z: box.center.z + box.size.z / 2,
  },
});

export const aabbFromPoints = (points: readonly Vec3[]): AABB => {
  const min = { x: Infinity, y: Infinity, z: Infinity };
  const max = { x: -Infinity, y: -Infinity, z: -Infinity };
  for (const p of points) {
    for (const axis of AXES) {
      min[axis] = Math.min(min[axis], p[axis]);
      max[axis] = Math.max(max[axis], p[axis]);
    }
  }
  return { min, max };
};

export const unionAabb = (a: AABB, b: AABB): AABB => ({
  min: { x: Math.min(a.min.x, b.min.x), y: Math.min(a.min.y, b.min.y), z: Math.min(a.min.z, b.min.z) },
  max: { x: Math.max(a.max.x, b.max.x), y: Math.max(a.max.y, b.max.y), z: Math.max(a.max.z, b.max.z) },
});

export const inflateAabb = (a: AABB, amount: number): AABB => ({
  min: { x: a.min.x - amount, y: a.min.y - amount, z: a.min.z - amount },
  max: { x: a.max.x + amount, y: a.max.y + amount, z: a.max.z + amount },
});

/** True when the interiors overlap (touching faces do not count). */
export const aabbOverlaps = (a: AABB, b: AABB): boolean =>
  a.min.x < b.max.x - EPSILON &&
  a.max.x > b.min.x + EPSILON &&
  a.min.y < b.max.y - EPSILON &&
  a.max.y > b.min.y + EPSILON &&
  a.min.z < b.max.z - EPSILON &&
  a.max.z > b.min.z + EPSILON;

export const aabbCenter = (a: AABB): Vec3 => ({
  x: (a.min.x + a.max.x) / 2,
  y: (a.min.y + a.max.y) / 2,
  z: (a.min.z + a.max.z) / 2,
});

/**
 * Ray vs AABB (slab method). Returns the distance along `dir` to the entry
 * point, 0 if the origin is inside, or null when there is no hit within
 * `maxDistance`. `dir` should be normalised for the distance to be in metres.
 */
export const rayAabb = (origin: Vec3, dir: Vec3, box: AABB, maxDistance: number): number | null => {
  let tMin = 0;
  let tMax = maxDistance;
  for (const axis of AXES) {
    const o = origin[axis];
    const d = dir[axis];
    if (Math.abs(d) < 1e-12) {
      if (o < box.min[axis] || o > box.max[axis]) return null;
      continue;
    }
    const inv = 1 / d;
    let t1 = (box.min[axis] - o) * inv;
    let t2 = (box.max[axis] - o) * inv;
    if (t1 > t2) [t1, t2] = [t2, t1];
    tMin = Math.max(tMin, t1);
    tMax = Math.min(tMax, t2);
    if (tMin > tMax) return null;
  }
  return tMin;
};
