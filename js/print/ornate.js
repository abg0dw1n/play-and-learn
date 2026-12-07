// Ornate animals for adult coloring: henna / zentangle style.
// Ornament follows each shape's own contour: rows of petals, scallops and beads sit at set distances inside the outline,
// with bold outlines on the big shapes and one large medallion per piece. Picture area 650 x 800.
import { coloringPage, INK, lockShape } from './draw.js';
import { P, L, C, E } from './soft.js';
import { rng } from './mandalas.js';
import { FLOWERS, leaf, place } from './collage.js';

const f = (n) => +(+n).toFixed(1);
const rad = Math.PI / 180;
let uid = 0, rnd = null; // rnd is set while a random page is being drawn

// ---- geometry: smooth closed outlines, equal-spaced samples with inward normals ----
function dense(pts, per = 14) {
  const n = pts.length, out = [];
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [pts[(i + n - 1) % n], pts[i], pts[(i + 1) % n], pts[(i + 2) % n]];
    for (let t = 0; t < per; t++) { const u = t / per, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3))); }
  }
  return out;
}
function resample(poly, step) {
  const n = poly.length, len = [0]; let area = 0;
  for (let i = 0; i < n; i++) { const a = poly[i], b = poly[(i + 1) % n]; len.push(len[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); area += a[0] * b[1] - b[0] * a[1]; }
  const total = len[n], m = Math.max(8, Math.round(total / step)), out = []; let j = 0;
  for (let k = 0; k < m; k++) {
    const s = (k * total) / m; while (len[j + 1] < s) j++;
    const a = poly[j], b = poly[(j + 1) % n], u = (s - len[j]) / ((len[j + 1] - len[j]) || 1), x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
    const pa = poly[(j + n - 1) % n], pb = poly[(j + 2) % n], tx = pb[0] - pa[0], ty = pb[1] - pa[1], tl = Math.hypot(tx, ty) || 1;
    out.push(area > 0 ? { x, y, nx: -ty / tl, ny: tx / tl } : { x, y, nx: ty / tl, ny: -tx / tl });
  }
  return out;
}
const centroid = (pts) => [pts.reduce((a, p) => a + p[0], 0) / pts.length, pts.reduce((a, p) => a + p[1], 0) / pts.length];
const mir = (s) => `<g transform="translate(650 0) scale(-1 1)">${s.replace(/or(\d+)/g, 'om$1')}</g>`;
const at = (x, y, s, rot, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)}) translate(-325 -400)">${inner}</g>`;

// ---- motifs: drawn at the origin pointing up (-y), h long and w wide ----
const MOTIF = {
  petal: (h, w) => P(`M0 0 C${f(w * 0.75)} ${f(-h * 0.2)} ${f(w * 0.55)} ${f(-h * 0.8)} 0 ${f(-h)} C${f(-w * 0.55)} ${f(-h * 0.8)} ${f(-w * 0.75)} ${f(-h * 0.2)} 0 0 Z`, 2.4) + L(`M0 ${f(-h * 0.14)} V${f(-h * 0.66)}`, 1.6),
  leaf: (h, w) => MOTIF.petal(h, w) + P(`M0 ${f(-h * 0.2)} C${f(w * 0.3)} ${f(-h * 0.3)} ${f(w * 0.25)} ${f(-h * 0.5)} 0 ${f(-h * 0.58)} C${f(-w * 0.25)} ${f(-h * 0.5)} ${f(-w * 0.3)} ${f(-h * 0.3)} 0 ${f(-h * 0.2)} Z`, 1.6).replace('class="region"', 'class="region"'),
  scallop: (h, w) => P(`M${f(-w / 2)} 0 A${f(w / 2)} ${f(h)} 0 0 1 ${f(w / 2)} 0 Z`, 2.4) + L(`M0 ${f(-h * 0.2)} V${f(-h * 0.7)}`, 1.5),
  bead: (h, w) => C(0, -w * 0.42, w * 0.36, 2.2),
  diamond: (h, w) => P(`M0 0 L${f(w / 2)} ${f(-h / 2)} L0 ${f(-h)} L${f(-w / 2)} ${f(-h / 2)} Z`, 2.4),
  ring: (h, w) => C(0, -h * 0.5, Math.min(h, w) * 0.46, 2.4) + C(0, -h * 0.5, Math.min(h, w) * 0.2, 1.8),
  drop: (h, w) => P(`M0 0 C${f(w * 0.3)} ${f(-h * 0.2)} ${f(w * 0.6)} ${f(-h * 0.5)} ${f(w * 0.5)} ${f(-h * 0.75)} C${f(w * 0.4)} ${f(-h)} ${f(-w * 0.4)} ${f(-h)} ${f(-w * 0.5)} ${f(-h * 0.75)} C${f(-w * 0.6)} ${f(-h * 0.5)} ${f(-w * 0.3)} ${f(-h * 0.2)} 0 0 Z`, 2.4) + C(0, -h * 0.7, w * 0.16, 1.6),
  feather: (h, w) => MOTIF.petal(h, w) + P(`M0 ${f(-h * 0.3)} C${f(w * 0.4)} ${f(-h * 0.42)} ${f(w * 0.35)} ${f(-h * 0.74)} 0 ${f(-h * 0.84)} C${f(-w * 0.35)} ${f(-h * 0.74)} ${f(-w * 0.4)} ${f(-h * 0.42)} 0 ${f(-h * 0.3)} Z`, 2) + C(0, -h * 0.56, w * 0.17, 2),
  spike: (h, w) => P(`M${f(-w / 2)} 0 L0 ${f(-h)} L${f(w / 2)} 0 Z`, 2.4),
};
const FAM = { point: ['petal', 'leaf', 'diamond', 'drop'], round: ['scallop', 'bead', 'ring'] };
/** In a random page, swap a motif for another of the same kind. */
const mo = (name) => (rnd && FAM.point.includes(name) ? FAM.point[Math.floor(rnd() * FAM.point.length)] : rnd && FAM.round.includes(name) ? FAM.round[Math.floor(rnd() * FAM.round.length)] : name);
const placeMotif = (x, y, deg, m, h, w) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)})">${MOTIF[m](h, w)}</g>`;

/** A row of motifs along a contour, d inside the outline, pointing inward (or outward when flip). */
function row(S, { d = 0, m = 'petal', h = 26, w = 18, flip = false, gap = 1.12, keep }) {
  const k = Math.max(1, Math.round((w * gap) / 3)), motif = mo(m); let o = '';
  for (let i = 0; i < S.length; i += k) { const s = S[i]; if (keep && !keep(s.x, s.y)) continue;
    const deg = Math.atan2(s.nx, -s.ny) / rad + (flip ? 180 : 0);
    o += placeMotif(s.x + s.nx * d, s.y + s.ny * d, deg, motif, h, w); }
  return o;
}
const contour = (S, d, w = 2, keep) => {
  let p = '', pen = false;
  S.forEach((s, i) => { if (i % 2) return; if (keep && !keep(s.x, s.y)) { pen = false; return; } p += `${pen ? 'L' : 'M'}${f(s.x + s.nx * d)} ${f(s.y + s.ny * d)}`; pen = true; });
  return L(p + (keep ? '' : 'Z'), w);
};

/** A region with clipped ornament inside it and a crisp outline over the top. */
function shape(d, inner = '', w = 4.2) {
  const id = `or${uid++}`;
  return P(d, w) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" pointer-events="none"/>`;
}
/** An outlined shape whose inside is decorated by `bands(S)` (S = equal-spaced samples of its outline). */
function ornShape(pts, bands, w = 4.2) {
  const poly = dense(pts), S = resample(poly, 3), d = `M${poly.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`;
  return shape(d, bands(S, poly), w);
}

// ---- circular ornament ----
function polar(cx, cy, r, n, m, h, w, { rot = 0, inward = false, from = -999, to = 999 } = {}) {
  let o = ''; const motif = mo(m);
  for (let i = 0; i < n; i++) { const a = rot + (i * 360) / n, an = ((a + 540) % 360) - 180; if (an < from || an > to) continue; o += placeMotif(cx + Math.sin(a * rad) * r, cy - Math.cos(a * rad) * r, a + (inward ? 180 : 0), motif, h, w); }
  return o;
}
const circ = (cx, cy, r, w = 2.4) => C(cx, cy, r, w);
/** A round medallion: rings of scallops, petals and beads around a flower center. */
function medallion(cx, cy, R, v = 0) {
  const n = (r, w) => Math.max(6, Math.round((2 * Math.PI * r) / w));
  const alt = rnd ? Math.floor(rnd() * 3) : v;
  let o = circ(cx, cy, R, 3.4) + polar(cx, cy, R * 0.97, n(R, R * 0.2), 'scallop', R * 0.1, R * 0.19, { inward: true });
  o += circ(cx, cy, R * 0.8, 2.2) + polar(cx, cy, R * 0.8, n(R * 0.8, R * 0.3), 'petal', R * 0.3, R * 0.27, { inward: true, rot: 3 });
  o += circ(cx, cy, R * 0.5, 2.6);
  if (alt === 1) o += polar(cx, cy, R * 0.5, 12, 'drop', R * 0.2, R * 0.16, { inward: true }) + circ(cx, cy, R * 0.24, 2.4);
  else if (alt === 2) o += polar(cx, cy, R * 0.5, 16, 'bead', R * 0.1, R * 0.12, { inward: true }) + polar(cx, cy, R * 0.3, 8, 'diamond', R * 0.2, R * 0.12, { inward: true }) + circ(cx, cy, R * 0.12, 2.2);
  else o += polar(cx, cy, R * 0.48, 8, 'petal', R * 0.36, R * 0.24, { inward: true }) + circ(cx, cy, R * 0.12, 2.4);
  return o;
}
const FL = (name) => FLOWERS[rnd ? Object.keys(FLOWERS)[Math.floor(rnd() * Object.keys(FLOWERS).length)] : name]();
const sprig = (x, y, flip = false) => place(x, y, flip ? 50 : -50, leaf(120, 32)) + place(x, y, flip ? 105 : -105, leaf(100, 28)) + at(x + (flip ? -4 : 4), y + 8, 0.6, 0, FL('daisy')) + at(x + (flip ? -96 : 96), y - 36, 0.3, 20, FL('swirl'));

// ---- elephant ----
export function elephantPicture() {
  let o = '';
  const bg = sprig(86, 722) + at(52, 560, 0.3, 0, FL('rose')) + place(40, 500, -20, leaf(80, 22)) + at(44, 60, 0.34, 0, FL('eye'));
  o += bg + mir(bg);
  // ears: scalloped edge, a row of petals, a row of beads, then two medallions
  const earPts = [[240, 140], [196, 54], [104, 34], [36, 98], [10, 220], [24, 340], [78, 430], [160, 472], [228, 424], [250, 300]];
  const ear = ornShape(earPts, (S) => row(S, { d: 0, m: 'scallop', h: 17, w: 26 }) + contour(S, 20, 2) + row(S, { d: 24, m: 'petal', h: 34, w: 24 }) + contour(S, 62, 2) + row(S, { d: 66, m: 'bead', h: 12, w: 14, gap: 1.1 }) + contour(S, 84, 2.4)) + medallion(112, 188, 52, 1) + medallion(114, 306, 44, 2) + circ(116, 250, 7, 2.2);
  o += ear + mir(ear);
  // tusks behind the trunk
  const tusk = shape(lockShape([[300, 480], [262, 548], [226, 588], [196, 566]], 38, 6), L('M286 488 Q252 548 214 580', 2.2) + L('M282 506 l-18 -10 M270 526 l-18 -10 M256 546 l-18 -10 M240 564 l-16 -8', 1.8));
  o += tusk + mir(tusk);
  // head and trunk as one tapering shape
  const half = [[325, 62], [404, 80], [440, 160], [434, 260], [408, 350], [392, 440], [380, 540], [368, 640], [352, 716]];
  const full = [...half, [325, 754], ...[...half].reverse().slice(1).map(([x, y]) => [650 - x, y])];
  const head = (S) => row(S, { d: 0, m: 'scallop', h: 13, w: 20, keep: (x, y) => y < 430 }) + contour(S, 16, 2, (x, y) => y < 430);
  let ribs = '';
  const bands = ['scallop', 'diamond', 'petal', 'ring', 'scallop', 'diamond', 'petal'];
  for (let k = 0; k < 7; k++) { const y0 = 460 + k * 41, hw = 74 - k * 5; ribs += L(`M${325 - hw - 20} ${y0 + 41} Q325 ${y0 + 59} ${325 + hw + 20} ${y0 + 41}`, 3.2);
    const w = 22; for (let x = 325 - hw; x <= 325 + hw; x += w) { const dy = ((x - 325) / hw) ** 2 * 2; ribs += placeMotif(x, y0 + 38 + dy, 0, mo(bands[k]) === 'scallop' ? 'scallop' : mo(bands[k]), 26, w - 3).replace('rotate(0)', 'rotate(0)'); } }
  o += shape(smoothOf(full), head(resample(dense(full), 3)) + ribs);
  // forehead medallion with a crown of petals, a lotus below it, scrolls on the cheeks
  o += polar(325, 192, 76, 20, 'petal', 30, 22, { from: -100, to: 100 }) + medallion(325, 192, 74, 0);
  o += polar(325, 336, 6, 7, 'petal', 40, 22, { rot: -90 }) + circ(325, 340, 9, 2.4);
  o += placeMotif(280, 318, 196, 'feather', 92, 40) + placeMotif(370, 318, 164, 'feather', 92, 40);
  for (const x of [284, 366]) o += E(x, 262, 17, 11, 0, 3.4) + `<circle cx="${x}" cy="262" r="7" fill="${INK}"/><circle cx="${x + 2.5}" cy="259" r="2.4" fill="#fff"/>` + L(`M${x - 17} 256 q${x < 325 ? -8 : 8} -8 ${x < 325 ? -14 : 14} -2`, 2.4);
  return o;
}
function smoothOf(pts) { const poly = dense(pts); return `M${poly.map((p) => `${f(p[0])} ${f(p[1])}`).join('L')}Z`; }

// ---- owl ----
const sparkle = (x, y, r) => P(`M${x} ${y - r} Q${x + r * 0.18} ${y - r * 0.18} ${x + r} ${y} Q${x + r * 0.18} ${y + r * 0.18} ${x} ${y + r} Q${x - r * 0.18} ${y + r * 0.18} ${x - r} ${y} Q${x - r * 0.18} ${y - r * 0.18} ${x} ${y - r} Z`, 2.4);
/** Staggered rows of feathers (upside-down scallops), for bellies and bodies. */
function feathers(x0, y0, x1, y1, w, h) {
  const rows = []; for (let y = y0, j = 0; y < y1; y += h * 0.7, j++) { let r = ''; for (let x = x0 - w + (j % 2) * w / 2; x < x1 + w; x += w) r += placeMotif(x, y, 180, 'scallop', h, w); rows.push(r); }
  return rows.reverse().join('');
}

export function owlPicture() {
  let o = P('M96 60 A62 62 0 1 0 150 170 A50 50 0 0 1 96 60 Z', 4) + sparkle(560, 90, 20) + sparkle(500, 170, 11) + sparkle(604, 240, 13) + sparkle(56, 262, 11) + sparkle(214, 44, 13);
  const wingPts = [[238, 330], [150, 292], [84, 380], [70, 520], [120, 622], [212, 640], [252, 520]];
  const wing = ornShape(wingPts, (S) => row(S, { m: 'scallop', h: 14, w: 22 }) + contour(S, 18) + row(S, { d: 22, m: 'feather', h: 44, w: 26 }) + contour(S, 72) + row(S, { d: 76, m: 'bead', h: 12, w: 14 }));
  const tuft = ornShape([[246, 236], [214, 150], [284, 196]], (S) => contour(S, 10, 1.8));
  o += wing + mir(wing) + tuft + mir(tuft);
  const owl = [[325, 176], [410, 196], [462, 270], [476, 400], [448, 530], [392, 626], [325, 656], [258, 626], [202, 530], [174, 400], [188, 270], [240, 196]];
  o += ornShape(owl, (S) => row(S, { m: 'scallop', h: 14, w: 22 }) + contour(S, 18) + row(S, { d: 22, m: 'petal', h: 30, w: 20, keep: (x, y) => y > 380 }) + feathers(190, 400, 470, 660, 40, 38));
  const belly = [[325, 404], [384, 432], [400, 520], [366, 610], [325, 628], [284, 610], [250, 520], [266, 432]];
  o += ornShape(belly, (S) => row(S, { m: 'scallop', h: 12, w: 18 }) + contour(S, 15) + feathers(250, 420, 410, 640, 32, 30));
  // eye medallions with pupils, brows of little petals
  for (const x of [252, 398]) o += polar(x, 300, 74, 22, 'petal', 22, 16, { from: -90, to: 90 }) + medallion(x, 300, 72, 1) + C(x, 300, 30, 3) + `<circle cx="${x}" cy="300" r="16" fill="${INK}"/><circle cx="${x + 5}" cy="295" r="5" fill="#fff"/>`;
  o += P('M325 340 Q354 356 325 402 Q296 356 325 340 Z', 3.6) + L('M325 354 V388', 2);
  o += shape(lockShape([[-30, 668], [200, 650], [440, 672], [680, 646]], 44, 34), L('M-20 664 Q200 648 440 668 T680 644', 2) + Array.from({ length: 13 }, (_, i) => placeMotif(i * 52 + 10, 662 - Math.sin(i) * 3, 70, 'petal', 22, 12)).join(''));
  for (const x of [284, 366]) { o += E(x, 650, 22, 16, 0, 3.2); for (const dx of [-17, 0, 17]) o += E(x + dx, 668, 7, 12, 0, 2.6); }
  const sp = sprig(70, 720) + at(60, 590, 0.3, 0, FL('daisy'));
  return o + sp + mir(sp);
}

// ---- butterfly ----
export function butterflyPicture() {
  let o = '';
  const upper = [[300, 300], [224, 176], [110, 84], [34, 130], [30, 260], [92, 350], [214, 372]];
  const lower = [[300, 392], [222, 384], [132, 424], [104, 520], [152, 616], [238, 598], [292, 500]];
  const wing = (pts, R) => { const [cx, cy] = centroid(pts); return ornShape(pts, (S) => row(S, { m: 'scallop', h: 16, w: 24 }) + contour(S, 20) + row(S, { d: 24, m: 'petal', h: 36, w: 24 }) + contour(S, 66) + row(S, { d: 70, m: 'bead', h: 12, w: 14 }) + contour(S, 88, 2.4) + medallion(cx - 4, cy, R, 2)); };
  const wings = wing(upper, 44) + wing(lower, 32);
  o += wings + mir(wings);
  o += shape(lockShape([[325, 262], [325, 440], [325, 640]], 34, 6), [330, 372, 414, 456, 498, 540].map((y, i) => L(`M${300 + i * 2.6} ${y} Q325 ${y + 16} ${350 - i * 2.6} ${y}`, 2.4)).join('')) + C(325, 244, 26, 4) + C(314, 238, 4, 2) + C(336, 238, 4, 2);
  o += L('M312 226 Q290 170 238 150 Q216 146 222 128 Q232 116 244 128', 3.2) + L('M338 226 Q360 170 412 150 Q434 146 428 128 Q418 116 406 128', 3.2);
  const corner = sprig(80, 712) + at(190, 744, 0.28, 0, FL('daisy'));
  const top = at(56, 40, 0.3, 0, FL('daisy')) + at(160, 36, 0.22, 0, FL('swirl'));
  return o + corner + mir(corner) + top + mir(top) + at(325, 740, 0.34, 0, FL('lace'));
}

// ---- peacock ----
export function peacockPicture() {
  let o = shape(`M25 400 A300 300 0 1 1 625 400 A300 300 0 1 1 25 400 Z`,
    polar(325, 400, 298, 64, 'scallop', 16, 30, { inward: true }) + circ(325, 400, 278, 2.2) + polar(325, 400, 150, 18, 'petal', 96, 34, { rot: 10 }) + polar(325, 400, 140, 18, 'feather', 136, 54) + circ(325, 400, 140, 2.6) + polar(325, 400, 136, 40, 'bead', 12, 16, { inward: true }) + circ(325, 400, 118, 2.2) + polar(325, 400, 116, 18, 'drop', 44, 30, { inward: true }) + circ(325, 400, 70, 2.2));
  const bodyPts = [[325, 286], [352, 300], [358, 360], [350, 420], [384, 500], [396, 600], [372, 690], [325, 730], [278, 690], [254, 600], [266, 500], [300, 420], [292, 360], [298, 300]];
  o += ornShape(bodyPts, (S) => row(S, { m: 'scallop', h: 10, w: 16 }) + contour(S, 13) + feathers(250, 420, 400, 730, 32, 30) + row(S, { d: 16, m: 'bead', h: 8, w: 10, keep: (x, y) => y < 420 }));
  o += C(325, 266, 34, 4) + E(311, 262, 9, 7, 0, 2.6) + `<circle cx="311" cy="262" r="4" fill="${INK}"/>` + P('M330 276 L352 288 L330 292 Z', 2.6);
  for (const [dx, h] of [[-26, 70], [0, 84], [26, 70]]) o += L(`M325 234 L${325 + dx} ${234 - h}`, 2.2) + placeMotif(325 + dx, 234 - h + 4, 0, 'drop', 24, 18);
  const sp = sprig(70, 726) + at(150, 760, 0.3, 0, FL('daisy'));
  return o + sp + mir(sp);
}

// ---- lion ----
export function lionPicture() {
  let o = polar(325, 400, 150, 16, 'petal', 150, 78, { rot: 11.25 }) + polar(325, 400, 150, 16, 'feather', 140, 66);
  o += shape(`M125 400 A200 200 0 1 1 525 400 A200 200 0 1 1 125 400 Z`, polar(325, 400, 197, 40, 'scallop', 14, 30, { inward: true }) + circ(325, 400, 180, 2) + polar(325, 400, 176, 32, 'drop', 30, 22, { inward: true }) + circ(325, 400, 140, 2));
  for (const x of [238, 412]) o += C(x, 268, 42, 4) + C(x, 268, 24, 2.4) + polar(x, 268, 34, 12, 'bead', 7, 8);
  const face = [[325, 250], [400, 262], [452, 320], [460, 400], [430, 480], [384, 540], [325, 568], [266, 540], [220, 480], [190, 400], [198, 320], [250, 262]];
  o += ornShape(face, (S) => row(S, { m: 'scallop', h: 12, w: 20 }) + contour(S, 16) + row(S, { d: 20, m: 'petal', h: 26, w: 18, keep: (x, y) => y < 300 || y > 470 }) + polar(325, 318, 44, 14, 'petal', 22, 14, { from: -100, to: 100 }));
  o += medallion(325, 318, 38, 2) + placeMotif(250, 470, -140, 'feather', 74, 36) + placeMotif(400, 470, 140, 'feather', 74, 36);
  for (const [x, k] of [[276, -1], [374, 1]]) o += P(`M${x - 24} 392 Q${x} 370 ${x + 24} 392 Q${x} 408 ${x - 24} 392 Z`, 3) + `<circle cx="${x}" cy="391" r="8" fill="${INK}"/><circle cx="${x + 2.5}" cy="388" r="2.6" fill="#fff"/>` + L(`M${x - 28} 374 Q${x} ${360} ${x + 28} 372`, 2.6) + L(`M${x + k * 30} 392 l${k * 10} -4`, 2);
  o += P('M298 436 Q325 426 352 436 Q350 458 325 472 Q300 458 298 436 Z', 3.4) + L('M325 472 V488', 2.4);
  o += E(298, 500, 32, 22, 0, 3.2) + E(352, 500, 32, 22, 0, 3.2) + E(325, 532, 18, 12, 0, 2.6);
  for (const [x, y] of [[284, 494], [298, 506], [312, 494], [338, 494], [352, 506], [366, 494]]) o += C(x, y, 2.6, 1.6);
  const sp = sprig(70, 726);
  return o + sp + mir(sp);
}

// ---- sea turtle (from above) ----
export function turtlePicture() {
  let o = '';
  for (const [x, y, r] of [[80, 120, 16], [116, 84, 9], [570, 200, 14], [600, 160, 8], [70, 420, 12], [590, 470, 16], [560, 520, 8]]) o += placeMotif(x, y + r, 0, 'ring', r * 2, r * 2);
  const front = [[220, 330], [150, 260], [70, 240], [48, 290], [96, 340], [190, 380]];
  const rear = [[232, 540], [170, 590], [150, 650], [196, 650], [256, 590]];
  const flip = ornShape(front, (S) => contour(S, 12) + row(S, { d: 16, m: 'petal', h: 22, w: 16 })) + ornShape(rear, (S) => contour(S, 10) + row(S, { d: 13, m: 'bead', h: 10, w: 12 }));
  o += flip + mir(flip) + ornShape([[325, 600], [342, 640], [325, 690], [308, 640]], (S) => contour(S, 8, 1.6));
  o += ornShape([[325, 136], [362, 150], [374, 200], [356, 250], [325, 262], [294, 250], [276, 200], [288, 150]], (S) => row(S, { m: 'scallop', h: 10, w: 16 }) + contour(S, 13) + polar(325, 196, 4, 6, 'petal', 22, 14)) + `<circle cx="290" cy="176" r="6" fill="${INK}"/><circle cx="360" cy="176" r="6" fill="${INK}"/>`;
  const shell = Array.from({ length: 16 }, (_, i) => { const a = (i * 22.5) * rad; return [325 + Math.sin(a) * 178, 420 - Math.cos(a) * 200]; });
  o += ornShape(shell, (S) => row(S, { m: 'scallop', h: 18, w: 30 }) + contour(S, 24) + row(S, { d: 28, m: 'petal', h: 34, w: 26 }) + contour(S, 70) + row(S, { d: 74, m: 'bead', h: 12, w: 14 }) + medallion(325, 420, 84, 1));
  const sp = sprig(76, 730);
  return o + sp + mir(sp);
}

// ---- koi (from above, swimming up) ----
export function koiPicture() {
  let o = '';
  const pad = (x, y, r, a) => shape(`M${x} ${y} L${f(x + Math.cos(a + 0.5) * r)} ${f(y + Math.sin(a + 0.5) * r)} A${r} ${r} 0 1 1 ${f(x + Math.cos(a) * r)} ${f(y + Math.sin(a) * r)} Z`, Array.from({ length: 7 }, (_, i) => L(`M${x} ${y} L${f(x + Math.cos(a + 0.9 + i * 0.75) * r * 0.9)} ${f(y + Math.sin(a + 0.9 + i * 0.75) * r * 0.9)}`, 1.6)).join(''), 3.4);
  o += pad(90, 690, 80, -0.8) + pad(560, 120, 70, 2.2) + at(150, 610, 0.5, 0, FL('rose')) + at(520, 230, 0.44, 0, FL('daisy'));
  const tail = [[325, 548], [400, 610], [452, 720], [396, 770], [325, 706], [254, 770], [198, 720], [250, 610]];
  o += ornShape(tail, (S) => row(S, { m: 'scallop', h: 12, w: 20 }) + contour(S, 16) + [-60, -36, -12, 12, 36, 60].map((d) => L(`M325 570 Q${325 + d * 1.2} 650 ${325 + d * 2} 742`, 1.8)).join(''));
  const fin = ornShape([[256, 260], [170, 280], [120, 350], [170, 360], [244, 320]], (S) => contour(S, 10) + [0, 1, 2, 3].map((i) => L(`M250 ${284 + i * 6} L${150 + i * 18} ${330 + i * 8}`, 1.6)).join(''));
  const fin2 = ornShape([[272, 470], [216, 500], [200, 548], [248, 534], [284, 500]], (S) => contour(S, 8));
  o += fin + mir(fin) + fin2 + mir(fin2);
  const half = [[325, 100], [372, 118], [404, 180], [414, 280], [400, 400], [370, 500], [345, 570]];
  const koi = [...half, [325, 596], ...[...half].reverse().slice(1).map(([x, y]) => [650 - x, y])];
  o += ornShape(koi, (S) => row(S, { m: 'scallop', h: 12, w: 20 }) + contour(S, 16) + L('M262 236 Q325 268 388 236', 2.6) + feathers(230, 262, 420, 590, 38, 36)) + medallion(325, 176, 40, 0);
  o += `<circle cx="280" cy="150" r="7" fill="${INK}"/><circle cx="370" cy="150" r="7" fill="${INK}"/>` + L('M296 112 Q270 96 262 70 M354 112 Q380 96 388 70', 2.4);
  return o;
}

const ANIMALS = { elephant: elephantPicture, owl: owlPicture, butterfly: butterflyPicture, peacock: peacockPicture, lion: lionPicture, turtle: turtlePicture, koi: koiPicture };
/** A random animal with random motifs, medallions and flowers. */
export function randomOrnate(seed = Math.floor(Math.random() * 1e9)) {
  rnd = rng(seed);
  try { const keys = Object.keys(ANIMALS); return ANIMALS[keys[Math.floor(rnd() * keys.length)]](); } finally { rnd = null; }
}

const page = (title, draw) => () => ({ title, svg: coloringPage(title, draw(), { bare: true }), free: true });
export const ORNATE = [
  { id: 'o-random', title: 'Surprise Ornate Animal', emoji: '🎲', blurb: 'New animal and patterns each time', make: page('Ornate Animal', () => randomOrnate()) },
  { id: 'o-elephant', title: 'Ornate Elephant', emoji: '🐘', blurb: 'Henna-style patterns', make: page('Ornate Elephant', elephantPicture) },
  { id: 'o-lion', title: 'Ornate Lion', emoji: '🦁', blurb: 'A mane of petals', make: page('Ornate Lion', lionPicture) },
  { id: 'o-peacock', title: 'Ornate Peacock', emoji: '🦚', blurb: 'A full feather fan', make: page('Ornate Peacock', peacockPicture) },
  { id: 'o-owl', title: 'Ornate Owl', emoji: '🦉', blurb: 'Medallion eyes', make: page('Ornate Owl', owlPicture) },
  { id: 'o-butterfly', title: 'Ornate Butterfly', emoji: '🦋', blurb: 'Layered henna wings', make: page('Ornate Butterfly', butterflyPicture) },
  { id: 'o-turtle', title: 'Ornate Sea Turtle', emoji: '🐢', blurb: 'A mandala shell', make: page('Ornate Sea Turtle', turtlePicture) },
  { id: 'o-koi', title: 'Ornate Koi', emoji: '🐟', blurb: 'Scales and lily pads', make: page('Ornate Koi', koiPicture) },
];
