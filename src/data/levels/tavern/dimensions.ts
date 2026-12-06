/**
 * Shared measurements of the Crooked Lantern (metres). Both floors and the
 * staircase are authored against these, so the building stays consistent.
 */

/** Upstairs: floor top, ceiling bottom, wall top (walls reach into the ceiling slab). */
export const UP = { floor: 0, ceiling: 2.8, wallTop: 3.0 } as const;

/** Ground floor: floor top, ceiling bottom, top of the ceiling slab (= bottom of the upstairs floor). */
export const GROUND = { floor: -3.25, ceiling: -0.6, slabTop: -0.3 } as const;

/**
 * The staircase between the floors: 12 steps going down toward +X from the
 * east end of the upstairs hallway (x = 6) to the ground floor (x = 9).
 * 13 risers of 0.25 m: 12 steps plus the last riser onto the ground floor.
 */
export const STAIRS = {
  xStart: 6.0,
  xEnd: 9.0,
  zNorth: -4.0,
  zSouth: -2.2,
  rise: 0.25,
  run: 0.25,
  steps: 12,
} as const;

/** Outer walls of the building on both floors. */
export const BUILDING = { west: -7.2, east: 10.2, north: -4.2, south: 2.2, wall: 0.2 } as const;
