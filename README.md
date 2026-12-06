# Mediaevalia

A first-person, narrative high-fantasy RPG set in a medieval world, built with
[three.js](https://threejs.org/), TypeScript and Vite. Keyboard and mouse only. The game is in English.

**Play:** https://richarlyssonalexandre9-ui.github.io/mediaevalia/ (deployed from `main` by GitHub Actions).

The first (and, for now, only) location is **The Crooked Lantern** tavern, on two floors: the
player's rented room and the hallway upstairs, and down the stairs the common room — a hearth with
a salamander in the coals, a wyvern skull, and the crooked lantern itself, with a will-o'-wisp inside.

```bash
npm install
npm run dev     # http://localhost:5173 — click to play
npm run check   # typecheck + architecture rules + tests
npm run build   # production build in dist/
```

| Key | Action |
|---|---|
| W A S D | Move |
| Mouse | Look |
| E / Left click | Interact |
| Shift | Hurry |
| Space | Jump |
| Esc | Pause |

Simulation (physics, collision, interaction) lives in `src/logic/` and never imports three.js;
rendering lives in `src/render/`. Every inspectable object has its own permanent ID. See
[`CLAUDE.md`](./CLAUDE.md) for the architecture and conventions.
