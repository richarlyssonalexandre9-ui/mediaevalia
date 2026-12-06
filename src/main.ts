import { Game } from './app/Game';
import { tavernUpstairsInspectables } from './data/inspectables/tavernUpstairs';
import { tavernUpstairs } from './data/levels/tavernUpstairs';
import './ui/styles.css';

const container = document.getElementById('app');
if (!container) throw new Error('#app container missing');

const game = new Game(container, tavernUpstairs, tavernUpstairsInspectables);
game.start();

if (import.meta.env.DEV) {
  // Debug handle for the browser console and automated screenshots.
  (window as unknown as { game: Game }).game = game;
}
