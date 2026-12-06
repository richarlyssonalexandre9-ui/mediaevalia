import { Game } from './app/Game';
import { tavernInspectables } from './data/inspectables/tavern';
import { tavern } from './data/levels/tavern';
import './ui/styles.css';

const container = document.getElementById('app');
if (!container) throw new Error('#app container missing');

const game = new Game(container, tavern, tavernInspectables);
game.start();

if (import.meta.env.DEV) {
  // Debug handle for the browser console and automated screenshots.
  (window as unknown as { game: Game }).game = game;
}
