import * as THREE from 'three';
import type { WorldView } from '../logic/world/GameWorld';
import { LevelView } from './LevelView';

/** How fast (1/s) the camera catches up after a step, and the largest hop it smooths. */
const STEP_SMOOTHING_RATE = 14;
const STEP_SMOOTHING_MAX = 0.6;

/**
 * Owns the WebGL renderer, the scene and the first-person camera. Each frame
 * it copies (interpolated) logic state into three.js objects and draws.
 * This is the only place where logic state meets three.js.
 */
export class GameRenderer {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(70, 1, 0.05, 100);
  private readonly levelView: LevelView;
  private readonly eye = new THREE.Vector3();
  /** Camera height offset that eases out the instant hops of walking up or down steps. */
  private stepOffset = 0;
  private lastFeetY: number | null = null;
  private lastTime: number | null = null;

  constructor(
    private readonly container: HTMLElement,
    private readonly world: WorldView,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.classList.add('game-canvas');
    container.appendChild(this.renderer.domElement);

    this.scene.background = new THREE.Color(world.level.background);
    this.camera.rotation.order = 'YXZ'; // yaw, then pitch: standard FPS camera

    this.levelView = new LevelView(world.level, world.doors);
    this.scene.add(this.levelView.root);

    this.resize();
    window.addEventListener('resize', this.resize);
  }

  get canvas(): HTMLCanvasElement {
    return this.renderer.domElement;
  }

  /** `alpha` ∈ [0, 1): how far we are between the previous and current tick. */
  render(alpha: number, time: number): void {
    const { player } = this.world;
    const feetY = THREE.MathUtils.lerp(player.previousPosition.y, player.position.y, alpha);
    this.eye.set(
      THREE.MathUtils.lerp(player.previousPosition.x, player.position.x, alpha),
      feetY + player.eyeHeight + this.smoothSteps(feetY, time, player.grounded),
      THREE.MathUtils.lerp(player.previousPosition.z, player.position.z, alpha),
    );
    this.camera.position.copy(this.eye);
    this.camera.rotation.set(player.pitch, player.yaw, 0);

    this.levelView.update(alpha, time, this.world.targetId);
    this.renderer.render(this.scene, this.camera);
  }

  /**
   * The logic moves the feet up or down a whole step in one tick. While on the
   * ground, the camera absorbs those hops into an offset that eases back to
   * zero, so climbing stairs feels like a slope instead of a staircase of jolts.
   * Purely visual: the simulation never sees it.
   */
  private smoothSteps(feetY: number, time: number, grounded: boolean): number {
    const dt = this.lastTime === null ? 0 : Math.min(Math.max(time - this.lastTime, 0), 0.1);
    this.lastTime = time;
    if (this.lastFeetY !== null && grounded) this.stepOffset -= feetY - this.lastFeetY;
    this.lastFeetY = feetY;
    this.stepOffset *= Math.exp(-STEP_SMOOTHING_RATE * dt);
    if (Math.abs(this.stepOffset) > STEP_SMOOTHING_MAX) this.stepOffset = 0; // a teleport, not a step
    return this.stepOffset;
  }

  dispose(): void {
    window.removeEventListener('resize', this.resize);
    this.levelView.dispose();
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }

  private readonly resize = (): void => {
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };
}
