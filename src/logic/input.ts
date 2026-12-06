/**
 * Device-independent input consumed by one logic tick. The input layer turns
 * keyboard/mouse events into this; the logic never sees DOM events.
 */
export interface TickInput {
  /** -1..1, forward is positive. */
  moveForward: number;
  /** -1..1, right is positive. */
  moveRight: number;
  sprint: boolean;
  /** Edge-triggered: true for exactly one tick per key press. */
  jump: boolean;
  /** Edge-triggered: true for exactly one tick per key/button press. */
  interact: boolean;
}

export const emptyTickInput = (): TickInput => ({
  moveForward: 0,
  moveRight: 0,
  sprint: false,
  jump: false,
  interact: false,
});
