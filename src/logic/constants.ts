/** Fixed logic tick: the simulation always advances in steps of this size. */
export const TICK_RATE = 60;
export const TICK_SECONDS = 1 / TICK_RATE;

export const PLAYER = {
  radius: 0.3,
  height: 1.75,
  eyeHeight: 1.62,
  walkSpeed: 2.4,
  sprintSpeed: 4.0,
  groundAcceleration: 28,
  airAcceleration: 6,
  jumpSpeed: 4.2,
  gravity: 20,
  maxFallSpeed: 20,
  /** Tallest ledge climbed without jumping (stairs rise 0.25 m). Beds and benches are taller. */
  stepHeight: 0.3,
  /** Keeps the view from flipping over the poles. */
  maxPitch: Math.PI / 2 - 0.01,
} as const;

export const INTERACTION = {
  /** Maximum reach, in metres, measured from the eyes. */
  reach: 2.2,
  /** How much a derived interaction volume is inflated around its solids. */
  boundsPadding: 0.04,
} as const;

export const DOOR = {
  /** Seconds for a full open or close swing. */
  swingSeconds: 0.6,
} as const;
