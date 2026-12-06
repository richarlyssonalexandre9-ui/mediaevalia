import { type TickInput, emptyTickInput } from '../logic/input';

/** Physical key codes (layout independent: WASD stays WASD on AZERTY). */
export const KEY_BINDINGS = {
  forward: ['KeyW', 'ArrowUp'],
  back: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  sprint: ['ShiftLeft', 'ShiftRight'],
  jump: ['Space'],
  interact: ['KeyE'],
} as const;

type Action = keyof typeof KEY_BINDINGS;

const actionForCode = (code: string): Action | null => {
  for (const [action, codes] of Object.entries(KEY_BINDINGS) as Array<[Action, readonly string[]]>) {
    if (codes.includes(code)) return action;
  }
  return null;
};

/**
 * Keyboard + mouse (pointer lock) → plain {@link TickInput} snapshots.
 * Presses are latched until a logic tick consumes them, so a quick tap is
 * never lost between ticks and never counted twice.
 */
export class InputController {
  private readonly held = new Set<Action>();
  private jumpLatched = false;
  private interactLatched = false;
  private lookX = 0;
  private lookY = 0;
  private locked = false;
  private readonly lockListeners = new Set<(locked: boolean) => void>();

  constructor(private readonly element: HTMLElement) {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.reset);
    document.addEventListener('mousemove', this.onMouseMove);
    document.addEventListener('mousedown', this.onMouseDown);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  get isPointerLocked(): boolean {
    return this.locked;
  }

  requestPointerLock(): void {
    // Browsers refuse a re-lock right after Esc; the user simply clicks again.
    Promise.resolve(this.element.requestPointerLock()).catch(() => undefined);
  }

  onPointerLockChange(listener: (locked: boolean) => void): () => void {
    this.lockListeners.add(listener);
    return () => this.lockListeners.delete(listener);
  }

  /** Mouse movement since the last call, in pixels. */
  consumeLook(): { dx: number; dy: number } {
    const delta = { dx: this.lookX, dy: this.lookY };
    this.lookX = this.lookY = 0;
    return delta;
  }

  /** Input for one logic tick; clears latched presses. */
  consumeTick(): TickInput {
    const input = emptyTickInput();
    input.moveForward = (this.held.has('forward') ? 1 : 0) - (this.held.has('back') ? 1 : 0);
    input.moveRight = (this.held.has('right') ? 1 : 0) - (this.held.has('left') ? 1 : 0);
    input.sprint = this.held.has('sprint');
    input.jump = this.jumpLatched;
    input.interact = this.interactLatched;
    this.jumpLatched = this.interactLatched = false;
    return input;
  }

  dispose(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.reset);
    document.removeEventListener('mousemove', this.onMouseMove);
    document.removeEventListener('mousedown', this.onMouseDown);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    if (!this.locked) return;
    const action = actionForCode(event.code);
    if (!action) return;
    event.preventDefault();
    if (!event.repeat) {
      if (action === 'jump') this.jumpLatched = true;
      if (action === 'interact') this.interactLatched = true;
    }
    this.held.add(action);
  };

  private readonly onKeyUp = (event: KeyboardEvent): void => {
    const action = actionForCode(event.code);
    if (action) this.held.delete(action);
  };

  private readonly onMouseMove = (event: MouseEvent): void => {
    if (!this.locked) return;
    this.lookX += event.movementX;
    this.lookY += event.movementY;
  };

  private readonly onMouseDown = (event: MouseEvent): void => {
    if (this.locked && event.button === 0) this.interactLatched = true;
  };

  private readonly handlePointerLockChange = (): void => {
    this.locked = document.pointerLockElement === this.element;
    if (!this.locked) this.reset();
    for (const listener of this.lockListeners) listener(this.locked);
  };

  private readonly reset = (): void => {
    this.held.clear();
    this.jumpLatched = this.interactLatched = false;
    this.lookX = this.lookY = 0;
  };
}
