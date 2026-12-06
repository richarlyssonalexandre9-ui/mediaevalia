/**
 * Procedural canvas textures, so the prototype needs no external assets.
 * A seeded PRNG keeps every texture identical between runs.
 */
import * as THREE from 'three';

type Painter = (ctx: CanvasRenderingContext2D, size: number, rand: () => number) => void;

const mulberry32 = (seed: number) => () => {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const shade = (hex: string, amount: number): string => {
  const c = new THREE.Color(hex);
  c.offsetHSL(0, 0, amount);
  return `#${c.getHexString()}`;
};

export const makeTexture = (seed: number, painter: Painter, size = 256, repeat = true): THREE.CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('2D canvas unavailable');
  painter(ctx, size, mulberry32(seed));
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  if (repeat) texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
};

const noise = (ctx: CanvasRenderingContext2D, size: number, rand: () => number, count: number, alpha: number): void => {
  for (let i = 0; i < count; i++) {
    const v = Math.floor(rand() * 255);
    ctx.fillStyle = `rgba(${v},${v},${v},${alpha * rand()})`;
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1 + rand() * 2);
  }
};

/** Planks running along U. */
export const planks =
  (base: string, rows: number): Painter =>
  (ctx, size, rand) => {
    const h = size / rows;
    for (let r = 0; r < rows; r++) {
      ctx.fillStyle = shade(base, (rand() - 0.5) * 0.08);
      ctx.fillRect(0, r * h, size, h);
      for (let g = 0; g < 14; g++) {
        ctx.strokeStyle = `rgba(0,0,0,${0.05 + rand() * 0.1})`;
        ctx.lineWidth = 0.5 + rand();
        ctx.beginPath();
        const y0 = r * h + rand() * h;
        ctx.moveTo(0, y0);
        for (let x = 0; x <= size; x += 16) ctx.lineTo(x, y0 + Math.sin(x * 0.03 + rand()) * 1.5);
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(0, r * h, size, 2);
      const seam = rand() * size;
      ctx.fillRect(seam, r * h, 2, h);
    }
    noise(ctx, size, rand, 1500, 0.08);
  };

export const grain =
  (base: string): Painter =>
  (ctx, size, rand) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let g = 0; g < 60; g++) {
      ctx.strokeStyle = `rgba(0,0,0,${0.04 + rand() * 0.08})`;
      ctx.lineWidth = 0.5 + rand() * 1.5;
      ctx.beginPath();
      const y0 = rand() * size;
      ctx.moveTo(0, y0);
      for (let x = 0; x <= size; x += 8) ctx.lineTo(x, y0 + Math.sin(x * 0.02 + g) * 3);
      ctx.stroke();
    }
    noise(ctx, size, rand, 1200, 0.07);
  };

export const plaster: Painter = (ctx, size, rand) => {
  ctx.fillStyle = '#cbbd9f';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 20 + rand() * 60;
    const blot = ctx.createRadialGradient(x, y, 0, x, y, r);
    blot.addColorStop(0, `rgba(${rand() > 0.5 ? '255,250,235' : '90,70,50'},${0.02 + rand() * 0.03})`);
    blot.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = blot;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  noise(ctx, size, rand, 4000, 0.1);
};

export const stone: Painter = (ctx, size, rand) => {
  ctx.fillStyle = '#4a4540';
  ctx.fillRect(0, 0, size, size);
  const rows = 4;
  const h = size / rows;
  for (let r = 0; r < rows; r++) {
    let x = r % 2 === 0 ? 0 : -h / 2;
    while (x < size) {
      const w = h * (0.9 + rand() * 0.8);
      ctx.fillStyle = shade('#77706a', (rand() - 0.5) * 0.12);
      ctx.fillRect(x + 2, r * h + 2, w - 4, h - 4);
      x += w;
    }
  }
  noise(ctx, size, rand, 3000, 0.15);
};

export const cloth =
  (base: string): Painter =>
  (ctx, size, rand) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < size; i += 3) {
      ctx.fillStyle = `rgba(0,0,0,${0.04 + rand() * 0.04})`;
      ctx.fillRect(i, 0, 1, size);
      ctx.fillRect(0, i, size, 1);
    }
    noise(ctx, size, rand, 1500, 0.08);
  };

/** A woven mat of rushes: tight diagonal plaits in straw tones. */
export const rushes: Painter = (ctx, size, rand) => {
  ctx.fillStyle = '#8f7442';
  ctx.fillRect(0, 0, size, size);
  const cell = size / 16;
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      const across = (row + col) % 2 === 0;
      ctx.fillStyle = shade('#b8955a', (rand() - 0.5) * 0.12 + (across ? 0.03 : -0.04));
      ctx.fillRect(col * cell + 1, row * cell + 1, cell - 2, cell - 2);
      ctx.strokeStyle = 'rgba(60,48,20,0.45)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        if (across) {
          ctx.moveTo(col * cell + 1, row * cell + (i * cell) / 4);
          ctx.lineTo(col * cell + cell - 1, row * cell + (i * cell) / 4);
        } else {
          ctx.moveTo(col * cell + (i * cell) / 4, row * cell + 1);
          ctx.lineTo(col * cell + (i * cell) / 4, row * cell + cell - 1);
        }
        ctx.stroke();
      }
    }
  }
  noise(ctx, size, rand, 2500, 0.12);
};

export const parchment: Painter = (ctx, size, rand) => {
  const g = ctx.createRadialGradient(size / 2, size / 2, size * 0.1, size / 2, size / 2, size * 0.75);
  g.addColorStop(0, '#efe2c0');
  g.addColorStop(1, '#c7ad7a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(60,40,20,0.55)';
  ctx.lineWidth = 1.2;
  for (let y = size * 0.15; y < size * 0.85; y += size * 0.07) {
    ctx.beginPath();
    let x = size * 0.12;
    ctx.moveTo(x, y);
    while (x < size * (0.7 + rand() * 0.18)) {
      x += 4 + rand() * 6;
      ctx.lineTo(x, y + (rand() - 0.5) * 3);
    }
    ctx.stroke();
  }
  noise(ctx, size, rand, 1500, 0.08);
};

/**
 * A woven hanging: a dragon coiled around a lighthouse whose lamp burns gold.
 * `lampOnly` paints just the lamp on black, for use as an emissive map.
 */
export const tapestry =
  (lampOnly = false): Painter =>
  (ctx, size, rand) => {
    const lamp = { x: size * 0.5, y: size * 0.27 };
    if (lampOnly) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, size, size);
      const glow = ctx.createRadialGradient(lamp.x, lamp.y, 1, lamp.x, lamp.y, size * 0.09);
      glow.addColorStop(0, 'rgba(255,214,120,1)');
      glow.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, size, size);
      return;
    }
    // Field and border
    ctx.fillStyle = '#23324a';
    ctx.fillRect(0, 0, size, size);
    ctx.strokeStyle = '#8f2a24';
    ctx.lineWidth = size * 0.05;
    ctx.strokeRect(size * 0.025, size * 0.025, size * 0.95, size * 0.95);
    ctx.strokeStyle = '#c4a050';
    ctx.lineWidth = size * 0.012;
    ctx.strokeRect(size * 0.07, size * 0.07, size * 0.86, size * 0.86);
    // Sea
    ctx.fillStyle = '#1a2a3c';
    ctx.fillRect(size * 0.08, size * 0.78, size * 0.84, size * 0.14);
    ctx.strokeStyle = 'rgba(190,200,210,0.45)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const y = size * (0.8 + i * 0.02);
      ctx.beginPath();
      for (let x = size * 0.09; x < size * 0.9; x += size * 0.06) {
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + size * 0.015, y - 4, x + size * 0.03, y);
      }
      ctx.stroke();
    }
    // Rock and lighthouse tower
    ctx.fillStyle = '#3a3530';
    ctx.beginPath();
    ctx.moveTo(size * 0.3, size * 0.8);
    ctx.lineTo(size * 0.4, size * 0.7);
    ctx.lineTo(size * 0.62, size * 0.7);
    ctx.lineTo(size * 0.72, size * 0.8);
    ctx.fill();
    ctx.fillStyle = '#d8ceb4';
    ctx.beginPath();
    ctx.moveTo(size * 0.44, size * 0.7);
    ctx.lineTo(size * 0.465, size * 0.31);
    ctx.lineTo(size * 0.535, size * 0.31);
    ctx.lineTo(size * 0.56, size * 0.7);
    ctx.fill();
    ctx.fillStyle = '#8f2a24';
    for (const y of [0.42, 0.55]) ctx.fillRect(size * 0.448, size * y, size * 0.104, size * 0.035);
    ctx.fillStyle = '#2b2b2e';
    ctx.fillRect(size * 0.455, size * 0.2, size * 0.09, size * 0.035);
    // The lamp
    const glow = ctx.createRadialGradient(lamp.x, lamp.y, 1, lamp.x, lamp.y, size * 0.12);
    glow.addColorStop(0, 'rgba(255,224,140,1)');
    glow.addColorStop(0.4, 'rgba(230,170,70,0.8)');
    glow.addColorStop(1, 'rgba(200,140,50,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, size, size);
    // The dragon: a green body coiling twice around the tower
    ctx.strokeStyle = '#3f6b3a';
    ctx.lineCap = 'round';
    ctx.lineWidth = size * 0.045;
    ctx.beginPath();
    ctx.moveTo(size * 0.2, size * 0.74);
    ctx.bezierCurveTo(size * 0.35, size * 0.6, size * 0.75, size * 0.66, size * 0.68, size * 0.52);
    ctx.bezierCurveTo(size * 0.6, size * 0.4, size * 0.25, size * 0.48, size * 0.3, size * 0.36);
    ctx.bezierCurveTo(size * 0.34, size * 0.27, size * 0.62, size * 0.3, size * 0.7, size * 0.2);
    ctx.stroke();
    ctx.strokeStyle = '#c4a050';
    ctx.lineWidth = 2;
    ctx.setLineDash([3, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    // Head, wing and tail tip
    ctx.fillStyle = '#3f6b3a';
    ctx.beginPath();
    ctx.ellipse(size * 0.73, size * 0.18, size * 0.05, size * 0.03, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c4a050';
    ctx.fillRect(size * 0.745, size * 0.165, 3, 3);
    ctx.fillStyle = '#5a3a5a';
    ctx.beginPath();
    ctx.moveTo(size * 0.66, size * 0.5);
    ctx.lineTo(size * 0.86, size * 0.36);
    ctx.lineTo(size * 0.82, size * 0.5);
    ctx.lineTo(size * 0.88, size * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3f6b3a';
    ctx.beginPath();
    ctx.moveTo(size * 0.2, size * 0.74);
    ctx.lineTo(size * 0.14, size * 0.7);
    ctx.lineTo(size * 0.17, size * 0.78);
    ctx.fill();
    // Stars on the field
    ctx.fillStyle = '#c4a050';
    for (let i = 0; i < 14; i++) ctx.fillRect(size * (0.1 + rand() * 0.8), size * (0.1 + rand() * 0.15), 2, 2);
    // Weave texture
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 1;
    for (let x = 0; x < size; x += 3) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, size);
      ctx.stroke();
    }
    noise(ctx, size, rand, 4000, 0.1);
  };

/** Glowing coals: dark crust with orange cracks. */
export const ember: Painter = (ctx, size, rand) => {
  ctx.fillStyle = '#2a0d04';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 160; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 4 + rand() * 16;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rand() > 0.5 ? 'rgba(255,170,60,0.95)' : 'rgba(255,110,30,0.9)');
    g.addColorStop(1, 'rgba(120,20,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  noise(ctx, size, rand, 1500, 0.3);
};

export const nightSky: Painter = (ctx, size, rand) => {
  const g = ctx.createLinearGradient(0, 0, 0, size);
  g.addColorStop(0, '#05070f');
  g.addColorStop(0.7, '#17223d');
  g.addColorStop(1, '#22304f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(255,255,240,${0.3 + rand() * 0.7})`;
    ctx.fillRect(rand() * size, rand() * size * 0.65, rand() > 0.9 ? 2 : 1, rand() > 0.9 ? 2 : 1);
  }
  const moon = ctx.createRadialGradient(size * 0.38, size * 0.2, 2, size * 0.38, size * 0.2, size * 0.09);
  moon.addColorStop(0, 'rgba(250,248,230,1)');
  moon.addColorStop(0.35, 'rgba(240,238,220,1)');
  moon.addColorStop(0.45, 'rgba(180,190,220,0.35)');
  moon.addColorStop(1, 'rgba(120,140,200,0)');
  ctx.fillStyle = moon;
  ctx.fillRect(0, 0, size, size);
  // The lesser moon, small and rust-red
  const red = ctx.createRadialGradient(size * 0.62, size * 0.12, 1, size * 0.62, size * 0.12, size * 0.04);
  red.addColorStop(0, 'rgba(240,150,120,1)');
  red.addColorStop(0.4, 'rgba(210,110,90,1)');
  red.addColorStop(0.55, 'rgba(160,80,90,0.3)');
  red.addColorStop(1, 'rgba(120,60,80,0)');
  ctx.fillStyle = red;
  ctx.fillRect(0, 0, size, size);
  // Rooftops
  ctx.fillStyle = '#06080d';
  let x = 0;
  while (x < size) {
    const w = 30 + rand() * 60;
    const base = size * (0.68 + rand() * 0.1);
    ctx.beginPath();
    ctx.moveTo(x, size);
    ctx.lineTo(x, base);
    ctx.lineTo(x + w / 2, base - 15 - rand() * 30);
    ctx.lineTo(x + w, base);
    ctx.lineTo(x + w, size);
    ctx.fill();
    if (rand() > 0.6) {
      ctx.fillStyle = 'rgba(255,170,80,0.85)';
      ctx.fillRect(x + w * 0.3, base + 10, 4, 5);
      ctx.fillStyle = '#06080d';
    }
    x += w - 4;
  }
};

export const lavender: Painter = (ctx, size, rand) => {
  ctx.fillStyle = '#4a5a3a';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = shade('#8c76b8', (rand() - 0.5) * 0.2);
    ctx.fillRect(rand() * size, rand() * size, 3, 5);
  }
};
