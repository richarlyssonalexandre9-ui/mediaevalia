import type { InteractionPrompt } from '../logic/events/gameEvents';
import type { WorldView } from '../logic/world/GameWorld';

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, className: string, text?: string): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

/**
 * DOM overlay: crosshair, interaction prompt, inspection panel and the
 * start/pause screen. It listens to logic events and never touches the
 * simulation directly. All text is English.
 */
export class Hud {
  private readonly root = el('div', 'hud');
  private readonly crosshair = el('div', 'hud-crosshair');
  private readonly prompt = el('div', 'hud-prompt');
  private readonly panel = el('div', 'hud-inspect');
  private readonly panelTitle = el('h2', 'hud-inspect-title');
  private readonly panelBody = el('div', 'hud-inspect-body');
  private readonly overlay = el('div', 'hud-overlay');
  private readonly overlayAction = el('p', 'hud-overlay-action');
  private readonly unsubscribe: Array<() => void> = [];

  constructor(parent: HTMLElement, world: WorldView, onPlay: () => void) {
    this.panel.append(this.panelTitle, this.panelBody, el('p', 'hud-inspect-hint', '[E] Close'));

    const controls = el('ul', 'hud-controls');
    for (const [keys, action] of [
      ['W A S D', 'Move'],
      ['Mouse', 'Look'],
      ['E / Left click', 'Interact'],
      ['Shift', 'Hurry'],
      ['Space', 'Jump'],
      ['Esc', 'Pause'],
    ] as const) {
      const item = el('li', '');
      item.append(el('kbd', '', keys), el('span', '', action));
      controls.append(item);
    }
    this.overlay.append(
      el('h1', 'hud-title', 'Mediaevalia'),
      el('p', 'hud-subtitle', 'The Crooked Lantern'),
      this.overlayAction,
      controls,
    );
    this.overlay.addEventListener('click', onPlay);
    this.setPaused(true, false);

    this.root.append(this.crosshair, this.prompt, this.panel, this.overlay);
    parent.append(this.root);

    this.unsubscribe.push(
      world.events.on('targetChanged', ({ prompt }) => this.showPrompt(prompt)),
      world.events.on('inspectionOpened', ({ name, paragraphs }) => this.showInspection(name, paragraphs)),
      world.events.on('inspectionClosed', () => this.hideInspection()),
    );
  }

  /** Shows the start (first time) or pause screen. */
  setPaused(paused: boolean, started: boolean): void {
    this.overlay.classList.toggle('visible', paused);
    this.overlayAction.textContent = started ? 'Paused — click to continue' : 'Click to begin';
  }

  dispose(): void {
    for (const off of this.unsubscribe) off();
    this.root.remove();
  }

  private showPrompt(prompt: InteractionPrompt | null): void {
    this.crosshair.classList.toggle('active', prompt !== null);
    this.prompt.classList.toggle('visible', prompt !== null);
    if (!prompt) return;
    this.prompt.replaceChildren(el('kbd', '', 'E'), document.createTextNode(` ${prompt.verb} ${prompt.name}`));
  }

  private showInspection(name: string, paragraphs: readonly string[]): void {
    this.panelTitle.textContent = name;
    this.panelBody.replaceChildren(...paragraphs.map((p) => el('p', '', p)));
    this.panel.classList.add('visible');
    this.prompt.classList.remove('visible');
    this.crosshair.classList.add('hidden');
  }

  private hideInspection(): void {
    this.panel.classList.remove('visible');
    this.crosshair.classList.remove('hidden');
  }
}
