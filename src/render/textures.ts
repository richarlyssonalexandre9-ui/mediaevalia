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

export const rug: Painter = (ctx, size, rand) => {
  ctx.fillStyle = '#6b2420';
  ctx.fillRect(0, 0, size, size);
  const bands = ['#c9a25a', '#2d3b52', '#c9a25a'];
  bands.forEach((color, i) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 6;
    const inset = 14 + i * 14;
    ctx.strokeRect(inset, inset, size - inset * 2, size - inset * 2);
  });
  ctx.fillStyle = '#c9a25a';
  ctx.save();
  ctx.translate(size / 2, size / 2);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-36, -36, 72, 72);
  ctx.fillStyle = '#2d3b52';
  ctx.fillRect(-22, -22, 44, 44);
  ctx.restore();
  noise(ctx, size, rand, 5000, 0.12);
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

export const painting: Painter = (ctx, size, rand) => {
  const sky = ctx.createLinearGradient(0, 0, 0, size);
  sky.addColorStop(0, '#1c2433');
  sky.addColorStop(0.6, '#4b4a52');
  sky.addColorStop(1, '#2a2622');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = '#121010';
  ctx.beginPath();
  ctx.moveTo(size * 0.45, size);
  ctx.lineTo(size * 0.55, size * 0.55);
  ctx.lineTo(size, size * 0.5);
  ctx.lineTo(size, size);
  ctx.fill();
  ctx.fillStyle = '#d9d2c0';
  ctx.fillRect(size * 0.7, size * 0.25, size * 0.07, size * 0.28);
  const glow = ctx.createRadialGradient(size * 0.735, size * 0.24, 1, size * 0.735, size * 0.24, size * 0.18);
  glow.addColorStop(0, 'rgba(255,230,150,1)');
  glow.addColorStop(1, 'rgba(255,200,100,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, size, size);
  ctx.strokeStyle = 'rgba(200,210,220,0.25)';
  for (let i = 0; i < 12; i++) {
    ctx.beginPath();
    const y = size * (0.75 + rand() * 0.2);
    ctx.moveTo(0, y);
    ctx.quadraticCurveTo(size * 0.2, y - 6, size * 0.45, y);
    ctx.stroke();
  }
  noise(ctx, size, rand, 2500, 0.12);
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
