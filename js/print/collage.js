// Floral collages: the whole page packed with overlapping mini-mandala flowers, leaves and paisleys (adult coloring).
// Flowers are drawn big-to-small so smaller ones sit on top; leaves peek out from underneath; gaps get leaves and paisleys.
import { coloringPage } from './draw.js';
import { P, L, C } from './soft.js';
import { layer, disc, scallop, SHAPES, rng, CX, CY } from './mandalas.js';

const f = (n) => +(+n).toFixed(1);

// Flower recipes, drawn around (CX, CY) with an outer radius of about 100.
export const FLOWERS = {
  daisy: () => layer('petal', 12, 40, 100, 21, 0, 1) + layer('petal', 12, 46, 74, 10, 15) + disc(42, 2.6) + layer('dot', 16, 30, 0, 4) + C(CX, CY, 15, 2.6) + C(CX, CY, 6, 2),
  rose: () => layer('petal', 8, 56, 100, 32, 0, 1) + layer('petal', 8, 36, 78, 21, 22.5) + layer('petal', 8, 16, 54, 14, 0) + C(CX, CY, 9, 2.4),
  scallop: () => scallop(16, 82, 18) + disc(62, 2.6) + layer('drop', 16, 30, 60, 9, 11.25) + disc(30, 2.4) + C(CX, CY, 14, 2.6),
  star: () => layer('spike', 12, 32, 100, 22) + layer('diamond', 12, 36, 72, 10, 15) + disc(32, 2.6) + layer('dot', 12, 20, 0, 3.4) + C(CX, CY, 9, 2.4),
  eye: () => layer('eye', 9, 42, 100, 30) + disc(42, 2.6) + layer('dot', 18, 29, 0, 4) + C(CX, CY, 13, 2.6),
  swirl: () => layer('paisley', 8, 24, 100, 30) + disc(26, 2.4) + C(CX, CY, 17, 2.6) + C(CX, CY, 7, 2),
  tulip: () => layer('petal', 6, 34, 100, 30, 0, 1) + layer('heart', 6, 40, 0, 12, 30) + disc(36, 2.6) + C(CX, CY, 16, 2.6) + layer('dot', 12, 26, 0, 3.2),
  lace: () => disc(100, 2.8) + layer('ring', 10, 76, 0, 15, 0) + layer('petal', 10, 28, 64, 17, 18, 1) + disc(30, 2.4) + C(CX, CY, 12, 2.6),
};
const MOODS = {
  garden: { types: ['daisy', 'rose', 'daisy', 'swirl', 'tulip', 'rose', 'eye'], leaf: 0.65, big: 1 },
  wild: { types: ['daisy', 'rose', 'tulip', 'swirl', 'star'], leaf: 0.5, big: 1.25 },
  mosaic: { types: ['scallop', 'star', 'eye', 'lace', 'rose', 'scallop', 'star'], leaf: 0.2, big: 1 },
  paisley: { types: ['swirl', 'eye', 'rose', 'daisy', 'swirl', 'lace'], leaf: 0.3, big: 0.9 },
};

/** A leaf pointing up from the origin, with a midrib and side veins. */
export function leaf(len, wid) {
  let o = P(`M0 0 C${f(wid)} ${f(-len * 0.3)} ${f(wid * 0.8)} ${f(-len * 0.75)} 0 ${f(-len)} C${f(-wid * 0.8)} ${f(-len * 0.75)} ${f(-wid)} ${f(-len * 0.3)} 0 0 Z`, 2.6) + L(`M0 ${f(-len * 0.06)} V${f(-len * 0.88)}`, 1.8);
  for (let k = 0; k < 4; k++) { const y = -len * (0.18 + 0.17 * k), dx = wid * (0.8 - k * 0.12); o += L(`M0 ${f(y)} q${f(dx * 0.6)} ${f(-len * 0.05)} ${f(dx)} ${f(-len * 0.13)}`, 1.5) + L(`M0 ${f(y)} q${f(-dx * 0.6)} ${f(-len * 0.05)} ${f(-dx)} ${f(-len * 0.13)}`, 1.5); }
  return o;
}
export const place = (x, y, rot, body) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">${body}</g>`;

/** @param {{seed?:number, mood?:keyof typeof MOODS}} o */
export function collageSvg({ seed = Math.floor(Math.random() * 1e9), mood = 'garden' } = {}) {
  const rand = rng(seed), pick = (a) => a[Math.floor(rand() * a.length)], M = MOODS[mood];
  const CELL = 24, W = 650, H = 800, cols = Math.ceil(W / CELL), rows = Math.ceil(H / CELL), cov = new Uint8Array(cols * rows);
  const cells = (x, y, r, fn) => { for (let j = Math.max(0, Math.floor((y - r) / CELL)); j <= Math.min(rows - 1, Math.floor((y + r) / CELL)); j++) for (let i = Math.max(0, Math.floor((x - r) / CELL)); i <= Math.min(cols - 1, Math.floor((x + r) / CELL)); i++) { const dx = (i + 0.5) * CELL - x, dy = (j + 0.5) * CELL - y; if (dx * dx + dy * dy <= r * r) fn(j * cols + i); } };
  const gain = (x, y, r) => { let g = 0; cells(x, y, r, (k) => { if (!cov[k]) g++; }); return g; };
  const mark = (x, y, r) => cells(x, y, r, (k) => { cov[k] = 1; });
  const flowers = [];
  for (let tries = 0; tries < 220 && flowers.length < 70; tries++) {
    const n = flowers.length, R = (n < 3 ? 120 + rand() * 50 : n < 12 ? 70 + rand() * 40 : n < 28 ? 46 + rand() * 28 : 36 + rand() * 18) * (n < 12 ? M.big : 1);
    let best = null;
    for (let t = 0; t < 40; t++) {
      const x = -10 + rand() * (W + 20), y = -10 + rand() * (H + 20);
      if (flowers.some((q) => Math.hypot(q.x - x, q.y - y) < 0.72 * (q.R + R))) continue;
      const g = gain(x, y, R * 0.9); if (!best || g > best.g) best = { x, y, g };
    }
    if (!best || best.g < 3) continue;
    flowers.push({ x: best.x, y: best.y, R, type: pick(M.types), rot: rand() * 360 }); mark(best.x, best.y, R * 0.92);
  }
  // leaves peeking out from under the bigger flowers, then leaves and paisleys in whatever gaps are left
  let back = '';
  for (const fl of flowers) if (fl.R > 60) { const n = 3 + Math.floor(rand() * 3), a0 = rand() * 360; for (let i = 0; i < n; i++) { const len = fl.R * (1.3 + rand() * 0.25); back += place(fl.x, fl.y, a0 + (i * 360) / n + rand() * 25, leaf(len, len * 0.27)); mark(fl.x + 0, fl.y + 0, 0); } }
  const order = []; for (let k = 0; k < cov.length; k++) order.push(k); order.sort(() => rand() - 0.5);
  for (const k of order) {
    if (cov[k]) continue;
    const x = (k % cols + 0.5) * CELL, y = (Math.floor(k / cols) + 0.5) * CELL, len = 54 + rand() * 40, rot = rand() * 360;
    if (rand() < M.leaf) back += place(x, y, rot, leaf(len, len * 0.3)); else back += place(x, y, rot, `<g transform="translate(${-CX} ${-CY})">${SHAPES.paisley(0, len, len * 0.34)}</g>`);
    mark(x, y - 0, len * 0.55);
  }
  let front = '';
  for (const fl of flowers.sort((a, b) => b.R - a.R)) front += `<g transform="translate(${f(fl.x)} ${f(fl.y)}) rotate(${f(fl.rot)}) scale(${f(fl.R / 100)}) translate(${-CX} ${-CY})">${FLOWERS[fl.type]()}</g>`;
  return back + front;
}

const make = (title, mood) => () => ({ title, svg: coloringPage(title, collageSvg({ mood }), { bare: true }), free: true });
export const COLLAGES = [
  { id: 'c-garden', title: 'Garden Collage', emoji: '🌸', blurb: 'Blooms and leaves, new each time', make: make('Garden Collage', 'garden') },
  { id: 'c-wild', title: 'Wildflower Collage', emoji: '🌻', blurb: 'Big bold blooms', make: make('Wildflower Collage', 'wild') },
  { id: 'c-mosaic', title: 'Mandala Mosaic', emoji: '🔯', blurb: 'Mandalas packed together', make: make('Mandala Mosaic', 'mosaic') },
  { id: 'c-paisley', title: 'Paisley Garden', emoji: '🍃', blurb: 'Swirls, eyes and paisley', make: make('Paisley Garden', 'paisley') },
];
