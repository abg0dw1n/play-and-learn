// Adult coloring: mandalas and a zentangle sampler, built from rings of repeated shapes. Picture area: 650 x 800.
// Every shape is its own region, so the page can be colored on screen as well as printed.
import { coloringPage } from './draw.js';
import { P, L, C, E } from './soft.js';

const f = (n) => +(+n).toFixed(1);
const CX = 325, CY = 400;
const rotG = (n, fn, off = 0, cx = CX, cy = CY) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${f(off + (i * 360) / n)} ${cx} ${cy})">${fn(i)}</g>`).join('');

// Shapes point straight up from the middle, between radius r0 (inner) and r1 (outer).
const SHAPES = {
  petal: (r0, r1, w, d = 0) => P(`M${CX} ${CY - r0} C${CX + w} ${CY - r0 - (r1 - r0) * 0.25} ${CX + w * 0.7} ${CY - r1 + (r1 - r0) * 0.18} ${CX} ${CY - r1} C${CX - w * 0.7} ${CY - r1 + (r1 - r0) * 0.18} ${CX - w} ${CY - r0 - (r1 - r0) * 0.25} ${CX} ${CY - r0} Z`, 2.6)
    + (d ? L(`M${CX} ${CY - r0 - (r1 - r0) * 0.14} V${CY - r1 + (r1 - r0) * 0.3}`, 2) : ''),
  drop: (r0, r1, w) => P(`M${CX} ${CY - r1} C${CX + w * 0.2} ${CY - r1 + 10} ${CX + w} ${CY - r0 - (r1 - r0) * 0.5} ${CX + w * 0.8} ${CY - r0 - (r1 - r0) * 0.2} C${CX + w * 0.5} ${CY - r0 + 4} ${CX - w * 0.5} ${CY - r0 + 4} ${CX - w * 0.8} ${CY - r0 - (r1 - r0) * 0.2} C${CX - w} ${CY - r0 - (r1 - r0) * 0.5} ${CX - w * 0.2} ${CY - r1 + 10} ${CX} ${CY - r1} Z`, 2.6),
  spike: (r0, r1, w) => P(`M${CX} ${CY - r1} L${CX + w} ${CY - r0 - (r1 - r0) * 0.3} L${CX} ${CY - r0} L${CX - w} ${CY - r0 - (r1 - r0) * 0.3} Z`, 2.6),
  dot: (r0, r1, w) => C(CX, CY - r0, w, 2.4),
  ring: (r0, r1, w) => C(CX, CY - r0, w, 2.4) + C(CX, CY - r0, w * 0.45, 2),
  diamond: (r0, r1, w) => P(`M${CX} ${CY - r1} L${CX + w} ${CY - (r0 + r1) / 2} L${CX} ${CY - r0} L${CX - w} ${CY - (r0 + r1) / 2} Z`, 2.4),
  heart: (r0, r1, w) => P(`M${CX} ${CY - r0} C${CX - w * 0.2} ${CY - r0 - w} ${CX - w * 1.2} ${CY - r0 - w * 0.9} ${CX - w * 1.1} ${CY - r0 - w * 1.8} C${CX - w * 1.0} ${CY - r0 - w * 2.6} ${CX - w * 0.1} ${CY - r0 - w * 2.6} ${CX} ${CY - r0 - w * 2.0} C${CX + w * 0.1} ${CY - r0 - w * 2.6} ${CX + w * 1.0} ${CY - r0 - w * 2.6} ${CX + w * 1.1} ${CY - r0 - w * 1.8} C${CX + w * 1.2} ${CY - r0 - w * 0.9} ${CX + w * 0.2} ${CY - r0 - w} ${CX} ${CY - r0} Z`, 2.4),
  eye: (r0, r1, w) => SHAPES.petal(r0, r1, w) + E(CX, CY - (r0 + r1) / 2 - (r1 - r0) * 0.08, w * 0.5, (r1 - r0) * 0.26, 0, 2.2) + C(CX, CY - (r0 + r1) / 2 - (r1 - r0) * 0.08, w * 0.2, 2),
  paisley: (r0, r1, w) => P(`M${CX} ${CY - r0} C${CX + w * 1.3} ${CY - r0 - (r1 - r0) * 0.1} ${CX + w * 1.1} ${CY - r1 + 20} ${CX + w * 0.1} ${CY - r1} C${CX - w * 0.3} ${CY - r1 + 8} ${CX - w * 0.1} ${CY - r1 + 40} ${CX + w * 0.35} ${CY - r1 + 46} C${CX + w * 0.1} ${CY - r1 + 80} ${CX - w * 0.3} ${CY - r0 - 20} ${CX} ${CY - r0} Z`, 2.6)
    + L(`M${CX + w * 0.4} ${CY - r0 - (r1 - r0) * 0.3} Q${CX + w * 0.7} ${CY - r0 - (r1 - r0) * 0.55} ${CX + w * 0.3} ${CY - r1 + 50}`, 2) + C(CX + w * 0.45, CY - r0 - (r1 - r0) * 0.22, w * 0.18, 2),
};
/** A ring of n copies of a shape. */
const layer = (shape, n, r0, r1, w, off = 0, detail = 1) => rotG(n, () => (shape === 'petal' ? SHAPES.petal(r0, r1, w, detail) : SHAPES[shape](r0, r1, w)), off);
/** A ring of scallops (round bumps) around radius r, drawn as touching circles, with a ring behind them. */
const scallop = (n, r, bump) => C(CX, CY, r, 2.6) + rotG(n, () => C(CX, CY - r, bump, 2.4));
const disc = (r, w = 2.8) => C(CX, CY, r, w);

// ---- zentangle sampler: twelve little pattern squares ----
const tilePatterns = [
  (w, h) => { let o = ''; for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) o += P(`M${c * 38 + (r % 2) * 19 - 4} ${r * 28 + 8} q19 -26 38 0 v30 h-38 z`, 2); return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) o += C(24 + c * 48, 24 + r * 46, 20, 2.2) + C(24 + c * 48, 24 + r * 46, 9, 2); return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 6; r++) o += P(`M4 ${r * 30 + 6} L${w / 2} ${r * 30 + 28} L${w - 4} ${r * 30 + 6} L${w - 4} ${r * 30 + 22} L${w / 2} ${r * 30 + 44} L4 ${r * 30 + 22} Z`, 2); return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 4; c++) { const x = 26 + c * 46, y = 14 + r * 44; o += P(`M${x} ${y + 12} C${x - 20} ${y - 6} ${x - 6} ${y - 6} ${x} ${y + 4} C${x + 6} ${y - 6} ${x + 20} ${y - 6} ${x} ${y + 12} Z`, 2) ; } return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = 34 + c * 62, y = 30 + r * 62; for (let k = 0; k < 5; k++) { const a = (k * 72 - 90) * Math.PI / 180; o += C(x + Math.cos(a) * 12, y + Math.sin(a) * 12, 9, 2); } o += C(x, y, 7, 2); } return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) o += P(`M${c * 32 + 16} ${r * 31} l16 15 l-16 15 l-16 -15 z`, 2); return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 6; r++) o += L(`M0 ${r * 30 + 14} q12 -16 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`, 2.8) + L(`M0 ${r * 30 + 24} q12 -16 24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0 t24 0`, 2); return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) o += E(24 + c * 48 + (r % 2) * 24, 24 + r * 62, 12, 26, 35 * (r % 2 ? -1 : 1), 2.2); return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = 32 + c * 64, y = 32 + r * 62; let pts = ''; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? 10 : 22; pts += `${i ? 'L' : 'M'}${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr)} `; } o += P(pts + 'Z', 2); } return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) { const x = c * 32 + (r % 2) * 16, y = r * 46; o += P(`M${x} ${y + 40} L${x + 16} ${y + 8} L${x + 32} ${y + 40} Z`, 2); } return o; },
  (w, h) => { let o = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const x = 34 + c * 62, y = 32 + r * 62; o += L(`M${x} ${y} m0 -2 a4 4 0 1 1 4 4 a9 9 0 1 1 -9 -9 a15 15 0 1 1 15 15 a21 21 0 0 1 -21 -21`, 2.2); } return o; },
  (w, h) => { let o = ''; for (const [x, y, r] of [[30, 30, 24], [96, 24, 16], [150, 50, 26], [60, 90, 18], [118, 108, 22], [30, 146, 20], [92, 150, 14], [156, 136, 18], [60, 120, 8]]) o += C(x, y, r, 2.2) + C(x - r * 0.3, y - r * 0.3, r * 0.2, 1.6); return o; },
];
export function zentangleSampler() {
  let o = '';
  const gx = 8, gy = 8, cols = 3, w = 200, h = 192;
  for (let i = 0; i < 12; i++) {
    const c = i % cols, r = Math.floor(i / cols), x = gx + c * (w + 8), y = gy + r * (h + 8);
    o += `<g transform="translate(${x} ${y})">${`<rect class="region" fill="#fff" stroke="#2b2d42" stroke-width="3.6" rx="14" width="${w}" height="${h}"/>`}<clipPath id="zt${i}"><rect x="4" y="3" width="${w - 8}" height="${h - 6}" rx="11"/></clipPath><g clip-path="url(#zt${i})" transform="translate(4 3)">${tilePatterns[i](w - 8, h - 6)}</g></g>`;
  }
  return { title: 'Zentangle Sampler', svg: coloringPage('Zentangle Sampler', o, { bare: true }), free: true };
}


// ---- mandala generator: every call draws a brand new one (or a fixed one, with a seed) ----
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ALL_SHAPES = ['petal', 'petal', 'drop', 'spike', 'diamond', 'eye', 'paisley', 'heart', 'dot', 'ring'];
const KID_SHAPES = ['petal', 'petal', 'drop', 'diamond', 'heart', 'ring'];
const NESTS = new Set(['petal', 'drop', 'diamond', 'eye', 'spike']);
const LEVELS = {
  kid: { band: [64, 104], bead: 0, nest: 0, mult: 3, core: 70 },
  rich: { band: [34, 62], bead: 0.4, nest: 0.65, mult: 4, core: 40 },
  ultra: { band: [26, 46], bead: 0.55, nest: 0.9, mult: 5, core: 30 },
};

/** Rings of repeated shapes, outside in. @param {{seed?:number, kid?:boolean, detail?:'rich'|'ultra', fold?:number, shapes?:string[]}} o */
export function mandalaSvg({ seed = Math.floor(Math.random() * 1e9), kid = false, detail = 'rich', fold, shapes } = {}) {
  const rand = rng(seed), pick = (a) => a[Math.floor(rand() * a.length)];
  const lv = LEVELS[kid ? 'kid' : detail], sym = fold || (kid ? pick([6, 8]) : pick([8, 8, 12]));
  const pal = shapes || (kid ? KID_SHAPES : ALL_SHAPES);
  const sw = kid ? 2.8 : 2.4;
  let out = disc(306, 4.4), r, idx = 0, last = '';
  { const n = sym * (kid ? 3 : pick([3, 4, 5])), bump = Math.min((Math.PI * 280 / n) * 0.9, kid ? 34 : 18), sr = 303 - bump;
    out += scallop(n, sr, bump) + disc(sr - bump - 2, sw); r = sr - bump - 4; if (!kid) { out += disc(r - 6, 2); r -= 8; } }
  while (r - lv.core > lv.band[0] * 0.8) {
    if (idx && rand() < lv.bead && r - lv.core > 60) { // a ring of beads
      const rad = Math.min(8, (Math.PI * (r - 12)) / (sym * 6)), n = Math.max(sym * 2, Math.floor((2 * Math.PI * (r - rad - 4)) / (rad * 2.25)));
      out += layer('dot', n, r - rad - 4, 0, rad, 0) + disc(r - 2 * rad - 8, 2); r -= 2 * rad + 10; if (r - lv.core < lv.band[0]) break;
    }
    let band = Math.min(lv.band[0] + rand() * (lv.band[1] - lv.band[0]), r - lv.core);
    if (r - band - lv.core < lv.band[0] * 0.7) band = r - lv.core;
    const r1 = r - 6, r0 = r - band;
    let shape = pick(pal); for (let t = 0; shape === last && t < 6; t++) shape = pick(pal); last = shape;
    const mid = (r0 + r1) / 2, round = shape === 'dot' || shape === 'ring';
    const mult = Math.max(1, Math.round((2 * Math.PI * mid) / (sym * band * (round ? 0.9 : 1.1)))), n = sym * Math.min(mult, lv.mult);
    const arc = (2 * Math.PI * r0) / n, arcMid = (2 * Math.PI * mid) / n, off = idx % 2 ? 180 / n : 0;
    let w;
    if (round) { w = Math.max(5, Math.min(band * 0.42, arcMid * 0.38)); out += layer(shape, n, mid, 0, w, off); }
    else if (shape === 'heart') { w = Math.max(6, Math.min((band - 4) / 2.3, arc * 0.4)); out += layer('heart', n, r0, 0, w, off); }
    else if (shape === 'paisley') { w = Math.max(10, Math.min(arc * 0.5, band * 0.45)); out += layer('paisley', n, r0, r1, w, off); }
    else { w = Math.max(8, Math.min(arc * 0.47, band * 0.62)); out += layer(shape, n, r0, r1, w, off);
      if (NESTS.has(shape) && band > 30 && rand() < lv.nest) out += layer(shape === 'spike' ? 'diamond' : shape, n, r0 + band * 0.2, r1 - band * 0.24, w * 0.5, off); }
    if (!kid && w < arc * 0.36 && !round && shape !== 'heart') out += layer('dot', n, r0 + band * 0.16, 0, 3.4, off + 180 / n);
    out += disc(r0 - 2, sw);
    r = r0 - 2; idx++;
  }
  const cr = r - 4, cn = sym * (kid || cr < 56 ? 1 : 2);
  out += layer('petal', cn, 6, cr, Math.max(8, Math.min((2 * Math.PI * (cr * 0.5)) / cn * 0.46, cr * 0.4)), 0, 1);
  if (!kid && cr > 56) out += layer('petal', cn, 6, cr * 0.55, Math.max(6, Math.min((2 * Math.PI * (cr * 0.3)) / cn * 0.46, cr * 0.2)), 180 / cn);
  return out + C(CX, CY, kid ? 14 : 8, 2.8);
}

const make = (title, opts) => () => ({ title, svg: coloringPage(title, mandalaSvg(opts), { bare: !opts.kid }), free: true });
export const KID_MANDALA = { id: 'm-kid', title: 'Magic Mandala', emoji: '🔮', blurb: 'A new one every time!', make: make('Magic Mandala', { kid: true }) };

export const MANDALAS = [
  { id: 'm-new', title: 'Random Mandala', emoji: '🎲', blurb: 'Brand new each time', make: make('Random Mandala', { detail: 'rich' }) },
  { id: 'm-new2', title: 'Random: Ultra Detailed', emoji: '🌀', blurb: 'Very fine detail, brand new', make: make('Random Ultra Mandala', { detail: 'ultra' }) },
  { id: 'm-lotus', title: 'Lotus Mandala', emoji: '🪷', blurb: 'Petals within petals', make: make('Lotus Mandala', { seed: 11, fold: 8, detail: 'ultra', shapes: ['petal', 'petal', 'drop', 'eye'] }) },
  { id: 'm-sun', title: 'Sun & Moon', emoji: '☀️', blurb: 'Rays and petals', make: make('Sun and Moon Mandala', { seed: 21, fold: 12, detail: 'ultra', shapes: ['spike', 'diamond', 'petal', 'drop', 'dot'] }) },
  { id: 'm-flower', title: 'Flower Mandala', emoji: '🌼', blurb: 'Blooms and hearts', make: make('Flower Mandala', { seed: 31, fold: 8, detail: 'ultra', shapes: ['petal', 'heart', 'ring', 'drop', 'eye'] }) },
  { id: 'm-star', title: 'Star Mandala', emoji: '⭐', blurb: 'Sharp and sparkly', make: make('Star Mandala', { seed: 41, fold: 8, detail: 'ultra', shapes: ['spike', 'diamond', 'spike', 'heart', 'dot'] }) },
  { id: 'm-peacock', title: 'Peacock Mandala', emoji: '🦚', blurb: 'Feathers with eyes', make: make('Peacock Mandala', { seed: 51, fold: 12, detail: 'ultra', shapes: ['eye', 'drop', 'paisley', 'dot', 'petal'] }) },
  { id: 'm-paisley', title: 'Paisley Mandala', emoji: '🌀', blurb: 'Swirling paisley', make: make('Paisley Mandala', { seed: 61, fold: 8, detail: 'ultra', shapes: ['paisley', 'drop', 'petal', 'ring', 'heart'] }) },
  { id: 'm-zen', title: 'Zentangle Sampler', emoji: '🔲', blurb: '12 pattern squares', make: zentangleSampler },
];

export { layer, disc, scallop, SHAPES, rng, CX, CY };
