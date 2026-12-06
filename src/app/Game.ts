import type { InspectableDef, LevelDefinition } from '../data/schema';
import { InputController } from '../input/InputController';
import { TICK_SECONDS } from '../logic/constants';
import { GameWorld } from '../logic/world/GameWorld';
import { GameRenderer } from '../render/GameRenderer';
import { Hud } from '../ui/Hud';

/** Radians of view rotation per pixel of mouse movement. */
const MOUSE_SENSITIVITY = 0.0022;
/** Longest frame we simulate; longer stalls (tab switch, debugger) are dropped. */
const MAX_FRAME_SECONDS = 0.25;

/**
 * Composition root and main loop. Logic advances in fixed ticks
 * (TICK_SECONDS); rendering runs once per animation frame and interpolates
 * between the last two ticks. Mouse look is applied per frame for low latency.
 */
export class Game {
  readonly world: GameWorld;
  readonly renderer: GameRenderer;
  private readonly input: InputController;
  private readonly hud: Hud;
  private accumulator = 0;
  private lastTime = 0;
  private frameHandle = 0;
  private started = false;

  constructor(container: HTMLElement, level: LevelDefinition, inspectables: InspectableDef[]) {
    this.world = new GameWorld(level, inspectables);
    this.renderer = new GameRenderer(container, this.world);
    this.input = new InputController(this.renderer.canvas);
    this.hud = new Hud(container, this.world, () => this.input.requestPointerLock());

    this.input.onPointerLockChange((locked) => {
      if (locked) this.started = true;
      this.hud.setPaused(!locked, this.started);
      this.accumulator = 0;
    });
  }

  get paused(): boolean {
    return !this.input.isPointerLocked;
  }

  start(): void {
    this.lastTime = performance.now();
    this.frameHandle = requestAnimationFrame(this.frame);
  }

  dispose(): void {
    cancelAnimationFrame(this.frameHandle);
    this.input.dispose();
    this.hud.dispose();
    this.renderer.dispose();
  }

  private readonly frame = (now: number): void => {
    this.frameHandle = requestAnimationFrame(this.frame);
    const dt = Math.min((now - this.lastTime) / 1000, MAX_FRAME_SECONDS);
    this.lastTime = now;

    if (!this.paused) {
      const { dx, dy } = this.input.consumeLook();
      this.world.look(-dx * MOUSE_SENSITIVITY, -dy * MOUSE_SENSITIVITY);

      this.accumulator += dt;
      while (this.accumulator >= TICK_SECONDS) {
        this.world.step(TICK_SECONDS, this.input.consumeTick());
        this.accumulator -= TICK_SECONDS;
      }
    }

    this.renderer.render(this.paused ? 1 : this.accumulator / TICK_SECONDS, now / 1000);
  };
}
