#!/usr/bin/env node
/**
 * Enforces the layer rules described in CLAUDE.md by scanning import
 * statements under src/. Exits with code 1 and lists every violation.
 *
 *   data/   → may import only data/
 *   logic/  → may import logic/ and *types* from data/schema.ts; never three.js
 *   render/ → may import three, data/, logic/ (read-only views); never ui/input/app
 *   input/  → may import logic/ (input types)
 *   ui/     → may import logic/ (events, views); never three, render, input, app
 *   app/, main.ts → composition root, may import anything
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');

const RULES = {
  data: { allowLayers: ['data'], allowThree: false },
  logic: { allowLayers: ['logic', 'data'], allowThree: false },
  render: { allowLayers: ['render', 'logic', 'data'], allowThree: true },
  input: { allowLayers: ['input', 'logic'], allowThree: false },
  ui: { allowLayers: ['ui', 'logic', 'data'], allowThree: false },
  app: { allowLayers: ['app', 'logic', 'data', 'render', 'input', 'ui'], allowThree: false },
};

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : /\.(ts|tsx|js|mjs)$/.test(name) ? [path] : [];
  });

const layerOf = (file) => {
  const [first] = relative(src, file).split(sep);
  return first && first in RULES ? first : null;
};

const IMPORT_RE = /^\s*(import|export)\s+(type\s+)?[^'"]*?from\s+['"]([^'"]+)['"]|^\s*import\s+['"]([^'"]+)['"]/gm;

const violations = [];
for (const file of walk(src)) {
  const layer = layerOf(file);
  if (!layer) continue; // main.ts and other root files are composition code
  const rule = RULES[layer];
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(IMPORT_RE)) {
    const typeOnly = Boolean(match[2]);
    const spec = match[3] ?? match[4];
    const where = `${relative(root, file)}: import '${spec}'`;

    if (spec === 'three' || spec.startsWith('three/')) {
      if (!rule.allowThree) violations.push(`${where} — three.js is only allowed in src/render/`);
      continue;
    }
    if (!spec.startsWith('.')) continue; // other packages: not policed here

    const target = resolve(dirname(file), spec);
    const targetLayer = layerOf(target.endsWith('.ts') ? target : `${target}.ts`);
    if (!targetLayer) continue;
    if (!rule.allowLayers.includes(targetLayer)) {
      violations.push(`${where} — ${layer}/ must not depend on ${targetLayer}/`);
      continue;
    }
    if (layer === 'logic' && targetLayer === 'data') {
      const isSchema = relative(join(src, 'data'), target).replace(/\.ts$/, '') === 'schema';
      if (!isSchema || !typeOnly) {
        violations.push(`${where} — logic/ may only use \`import type\` from data/schema (content is injected)`);
      }
    }
  }
}

if (violations.length > 0) {
  console.error(`Architecture check failed (${violations.length}):\n  ${violations.join('\n  ')}`);
  process.exit(1);
}
console.log('Architecture check passed.');
