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

const mandala = (title, body) => ({ title, svg: coloringPage(title, body), free: true });

export function lotusMandala() {
  return mandala('Lotus Mandala', disc(306, 4.4) + scallop(36, 288, 14) + disc(266, 2.6)
    + layer('petal', 24, 196, 276, 26, 0, 1) + layer('dot', 48, 186, 0, 4, 3.75) + disc(182, 2.6)
    + layer('petal', 16, 112, 196, 34, 0, 1) + layer('drop', 16, 110, 164, 14, 11.25) + disc(112, 3)
    + layer('petal', 12, 46, 112, 24, 15, 1) + layer('petal', 12, 46, 90, 14, 0) + disc(46, 3.2) + layer('petal', 8, 4, 40, 10, 0) + C(CX, CY, 9, 2.8));
}
export function sunMandala() {
  return mandala('Sun and Moon Mandala', disc(306, 4.4) + layer('spike', 36, 232, 300, 13, 0) + layer('spike', 36, 232, 280, 10, 5) + disc(232, 3)
    + scallop(24, 214, 16) + disc(196, 2.6) + layer('petal', 12, 120, 196, 36, 0, 1) + layer('diamond', 12, 100, 144, 16, 15)
    + disc(120, 3) + layer('drop', 12, 58, 118, 18, 0) + layer('dot', 24, 106, 0, 5, 7.5) + disc(58, 3.2) + layer('petal', 10, 8, 54, 14, 0) + C(CX, CY, 10, 2.8));
}
export function floralMandala() {
  let flowers = '';
  for (let i = 0; i < 8; i++) { const a = (i * 45 - 90) * Math.PI / 180, x = CX + Math.cos(a) * 196, y = CY + Math.sin(a) * 196;
    for (let k = 0; k < 6; k++) { const b = k * 60 + i * 45; flowers += E(x + Math.cos(b * Math.PI / 180) * 38, y + Math.sin(b * Math.PI / 180) * 38, 18, 34, b + 90, 2.6); }
    flowers += C(x, y, 22, 2.8) + C(x, y, 9, 2.2); }
  return mandala('Flower Mandala', disc(306, 4.4) + scallop(40, 290, 12) + disc(262, 2.4) + layer('petal', 8, 206, 286, 28, 22.5, 1) + flowers
    + layer('diamond', 16, 112, 154, 12, 11.25) + disc(108, 3) + layer('heart', 8, 70, 0, 14, 0) + layer('petal', 16, 40, 100, 14, 11.25) + disc(46, 3) + layer('petal', 6, 4, 42, 14, 0) + C(CX, CY, 9, 2.8));
}
export function starMandala() {
  return mandala('Star Mandala', disc(306, 4.4) + layer('spike', 16, 200, 300, 34, 0) + layer('spike', 16, 200, 270, 22, 11.25) + layer('dot', 32, 292, 0, 5, 5.6)
    + disc(200, 3) + layer('diamond', 16, 150, 196, 14, 11.25) + layer('petal', 16, 76, 138, 22, 0, 1) + layer('dot', 16, 150, 0, 5, 11.25) + disc(70, 3) + layer('spike', 8, 6, 66, 14, 22.5) + layer('heart', 8, 22, 0, 6, 0) + C(CX, CY, 8, 2.8));
}
export function peacockMandala() {
  return mandala('Peacock Mandala', disc(306, 4.4) + scallop(48, 292, 10) + layer('eye', 14, 150, 286, 46, 0) + layer('drop', 14, 150, 230, 14, 12.86) + layer('dot', 28, 292, 0, 4, 6.4) + disc(150, 3)
    + layer('petal', 14, 76, 150, 26, 0, 1) + layer('diamond', 14, 70, 112, 12, 12.86) + disc(76, 3) + layer('petal', 10, 8, 72, 16, 18) + C(CX, CY, 10, 2.8));
}
export function paisleyMandala() {
  return mandala('Paisley Mandala', disc(306, 4.4) + scallop(30, 290, 16) + disc(262, 2.4) + layer('paisley', 10, 130, 258, 30, 0)
    + layer('drop', 10, 126, 196, 18, 18) + disc(124, 3) + layer('petal', 10, 62, 124, 20, 18) + layer('dot', 20, 130, 0, 5, 9) + disc(62, 3) + layer('paisley', 5, 6, 56, 14, 0) + C(CX, CY, 9, 2.8));
}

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
  return { title: 'Zentangle Sampler', svg: coloringPage('Zentangle Sampler', o), free: true };
}


// ---- random mandala generator: every call draws a brand new one ----
const rng = (seed) => () => { seed |= 0; seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const ADULT_SHAPES = ['petal', 'petal', 'drop', 'spike', 'diamond', 'eye', 'paisley', 'heart', 'dot', 'ring'];
const KID_SHAPES = ['petal', 'petal', 'drop', 'diamond', 'heart', 'ring'];

/** @param {{seed?:number, kid?:boolean, detail?:'simple'|'intricate', fold?:number}} o */
export function randomMandalaSvg({ seed = Math.floor(Math.random() * 1e9), kid = false, detail = 'simple', fold } = {}) {
  const rand = rng(seed), pick = (a) => a[Math.floor(rand() * a.length)];
  const sym = fold || (kid ? pick([6, 8]) : pick([6, 8, 8, 12]));
  const fine = detail === 'intricate' && !kid;
  const shapes = kid ? KID_SHAPES : ADULT_SHAPES;
  const [bandMin, bandMax] = kid ? [64, 104] : fine ? [30, 56] : [44, 80];
  let out = disc(306, 4.4), r = 296, idx = 0, lastShape = '';
  const minCore = kid ? 70 : 52;
  if (kid || rand() < 0.7) {
    const n = sym * (kid ? 3 : pick([3, 4, 5])), bump = Math.min((Math.PI * 280 / n) * 0.9, kid ? 34 : 20), sr = 303 - bump;
    out += scallop(n, sr, bump) + disc(sr - bump - 2, kid ? 2.8 : 2.4); r = sr - bump - 4;
  }
  while (r - minCore > bandMin * 0.8) {
    let band = Math.min(bandMin + rand() * (bandMax - bandMin), r - minCore);
    if (r - band - minCore < bandMin * 0.7) band = r - minCore; // use up the remainder
    const r1 = r - 6, r0 = r - band;
    let shape = pick(shapes); while (shape === lastShape) shape = pick(shapes); lastShape = shape;
    const mid = (r0 + r1) / 2, mult = Math.max(1, Math.round((2 * Math.PI * mid) / (sym * (band * (shape === 'dot' || shape === 'ring' ? 0.9 : 1.15)))));
    const n = sym * Math.min(mult, fine ? 4 : 3), arc = (2 * Math.PI * r0) / n, off = idx % 2 ? 180 / n : 0;
    const arcMid = (2 * Math.PI * mid) / n;
    if (shape === 'dot' || shape === 'ring') out += layer(shape, n, mid, 0, Math.max(5, Math.min(band * 0.42, arcMid * 0.38)), off);
    else if (shape === 'heart') out += layer('heart', n, r0, 0, Math.max(6, Math.min((band - 4) / 2.3, arc * 0.4)), off);
    else if (shape === 'paisley') out += layer('paisley', n, r0, r1, Math.max(10, Math.min(arc * 0.5, band * 0.45)), off);
    else out += layer(shape, n, r0, r1, Math.max(8, Math.min(arc * 0.47, band * 0.62)), off);
    out += disc(r0 - 2, kid ? 2.8 : 2.4);
    r = r0 - 2; idx++;
  }
  const cn = sym * (kid ? 1 : pick([1, 2]));
  out += layer('petal', cn, 6, r - 4, Math.max(10, Math.min((2 * Math.PI * (r * 0.5)) / cn * 0.45, r * 0.4)), 0, 1) + C(CX, CY, kid ? 14 : 9, 2.8);
  return out;
}

const randomPage = (title, opts) => () => ({ title, svg: coloringPage(title, randomMandalaSvg(opts)), free: true });
export const KID_MANDALA = { id: 'm-kid', title: 'Magic Mandala', emoji: '🔮', blurb: 'A new one every time!', make: randomPage('Magic Mandala', { kid: true }) };

export const MANDALAS = [
  { id: 'm-new', title: 'Random Mandala', emoji: '🎲', blurb: 'A brand new one each time', make: randomPage('Random Mandala', { detail: 'simple' }) },
  { id: 'm-new2', title: 'Random: Intricate', emoji: '🌀', blurb: 'Fine detail, brand new', make: randomPage('Random Mandala', { detail: 'intricate' }) },
  { id: 'm-lotus', title: 'Lotus Mandala', emoji: '🪷', blurb: 'Calm and flowing', make: lotusMandala },
  { id: 'm-sun', title: 'Sun & Moon', emoji: '☀️', blurb: 'Rays and petals', make: sunMandala },
  { id: 'm-flower', title: 'Flower Mandala', emoji: '🌼', blurb: 'Eight blooms in a ring', make: floralMandala },
  { id: 'm-star', title: 'Star Mandala', emoji: '⭐', blurb: 'Sharp and sparkly', make: starMandala },
  { id: 'm-peacock', title: 'Peacock Mandala', emoji: '🦚', blurb: 'Feathers with eyes', make: peacockMandala },
  { id: 'm-paisley', title: 'Paisley Mandala', emoji: '🌀', blurb: 'Swirling paisley', make: paisleyMandala },
  { id: 'm-zen', title: 'Zentangle Sampler', emoji: '🔲', blurb: '12 pattern squares', make: zentangleSampler },
];
