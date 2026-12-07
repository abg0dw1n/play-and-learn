// Ornate animals for adult coloring: henna / zentangle style. Shapes are filled with clipped pattern bands; halves are mirrored.
// Picture area 650 x 800, symmetrical about x = 325.
import { coloringPage, INK, smoothClosed, lockShape } from './draw.js';
import { P, L, C, E } from './soft.js';
import { SHAPES, layer, disc, CX, CY } from './mandalas.js';
import { FLOWERS, leaf, place } from './collage.js';

const f = (n) => +(+n).toFixed(1);
const SW = 4.2;
let uid = 0;

/** A region with clipped pattern art inside it and a crisp outline over the top. */
function shape(d, inner = '', w = SW) {
  const id = `or${uid++}`;
  return P(d, w) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" pointer-events="none"/>`;
}
const body = (pts, inner, w) => shape(smoothClosed(pts), inner, w);
const mir = (s) => `<g transform="translate(650 0) scale(-1 1)">${s.replace(/or(\d+)/g, 'om$1')}</g>`;
const shrink = (pts, k) => { const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cy = pts.reduce((a, p) => a + p[1], 0) / pts.length; return [pts.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * k]), [cx, cy]]; };
const at = (x, y, s, rot, inner) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(s)}) translate(${-CX} ${-CY})">${inner}</g>`;

// ---- pattern fills (drawn over a bounding box, then clipped by shape()) ----
const dots = (x0, y0, x1, y1, s, r) => { let o = ''; for (let y = y0, j = 0; y < y1; y += s * 0.87, j++) for (let x = x0 + (j % 2) * s / 2; x < x1; x += s) o += C(x, y, r, 1.8); return o; };
const scales = (x0, y0, x1, y1, s) => { let o = ''; for (let y = y0, j = 0; y < y1 + s; y += s * 0.5, j++) for (let x = x0 - s + (j % 2) * s / 2; x < x1 + s; x += s) o += P(`M${f(x)} ${f(y)} q${f(s / 2)} ${f(s * 0.95)} ${f(s)} 0 Z`, 1.8); return o; };
const lattice = (x0, y0, x1, y1, s) => { let o = ''; for (let y = y0, j = 0; y < y1 + s; y += s / 2, j++) for (let x = x0 - s + (j % 2) * s / 2; x < x1 + s; x += s) o += P(`M${f(x)} ${f(y)} l${f(s / 2)} ${f(s / 2)} l${f(-s / 2)} ${f(s / 2)} l${f(-s / 2)} ${f(-s / 2)} Z`, 1.8); return o; };
const rosettes = (x0, y0, x1, y1, s) => { let o = ''; for (let y = y0, j = 0; y < y1 + s; y += s * 0.9, j++) for (let x = x0 + (j % 2) * s / 2; x < x1 + s; x += s) { for (let k = 0; k < 6; k++) { const a = k * 60 * Math.PI / 180; o += E(x + Math.cos(a) * s * 0.26, y + Math.sin(a) * s * 0.26, s * 0.2, s * 0.12, k * 60, 1.6); } o += C(x, y, s * 0.1, 1.6); } return o; };
const paisleys = (x0, y0, x1, y1, s, a0 = 0) => { let o = ''; for (let y = y0, j = 0; y < y1 + s; y += s * 0.95, j++) for (let x = x0 + (j % 2) * s / 2, i = 0; x < x1 + s; x += s, i++) o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${a0 + ((i + j) % 2) * 180}) translate(${-CX} ${-CY})">${SHAPES.paisley(0, s * 0.85, s * 0.28)}</g>`; return o; };
const chevrons = (x0, y0, x1, y1, s) => { let o = ''; for (let y = y0; y < y1 + s; y += s * 0.6) o += L(`M${x0} ${f(y)} ` + Array.from({ length: Math.ceil((x1 - x0) / s) + 1 }, (_, i) => `l${f(s / 2)} ${f(s * 0.4)} l${f(s / 2)} ${f(-s * 0.4)}`).join(' '), 2); return o; };
const FILLS = { dots, scales, lattice, rosettes, paisleys, chevrons };

// ---- elephant ----
export function elephantPicture() {
  let o = '';
  // background blooms and leaves in the corners
  const corner = (x, y) => place(x, y, -50, leaf(120, 32)) + place(x, y, -105, leaf(100, 28)) + at(x + 4, y + 8, 0.6, 0, FLOWERS.daisy()) + at(x + 96, y - 36, 0.3, 20, FLOWERS.swirl());
  const bg = corner(86, 722) + at(52, 560, 0.3, 0, FLOWERS.rose()) + place(40, 500, -20, leaf(80, 22)) + at(44, 60, 0.34, 0, FLOWERS.eye());
  o += bg + mir(bg);
  // big fan ears attached to the head: border of dots, field of tiny flowers, and a medallion
  const earPts = [[240, 140], [196, 54], [104, 34], [36, 98], [10, 220], [24, 340], [78, 430], [160, 472], [228, 424], [250, 300]];
  const [inner, ec] = shrink(earPts, 0.76);
  const ear = body(earPts, dots(0, 0, 330, 480, 17, 2.6)) + body(inner, rosettes(0, 0, 330, 480, 24)) + at(ec[0], ec[1], 0.66, 0, FLOWERS.scallop()) + at(ec[0], ec[1], 0.4, 0, FLOWERS.rose());
  o += ear + mir(ear);
  // tusks, tucked behind the trunk
  const tusk = shape(lockShape([[300, 480], [262, 548], [226, 588], [196, 566]], 38, 6), dots(180, 470, 310, 600, 12, 2.2));
  o += tusk + mir(tusk);
  // head and trunk as one long tapering shape
  const half = [[325, 62], [404, 80], [440, 160], [434, 260], [408, 350], [392, 440], [380, 540], [368, 640], [352, 716]];
  const full = [...half, [325, 754], ...[...half].reverse().slice(1).map(([x, y]) => [650 - x, y])];
  let skin = dots(200, 60, 450, 450, 22, 2.2);
  const kinds = ['lattice', 'dots', 'scales', 'chevrons', 'rosettes', 'dots', 'lattice'];
  for (let k = 0; k < 7; k++) { const y0 = 462 + k * 42; skin += `<g>${FILLS[kinds[k]](240, y0 + 6, 410, y0 + 36, k % 2 ? 16 : 22, 2.6)}</g>` + L(`M236 ${y0 + 40} Q325 ${y0 + 58} 414 ${y0 + 40}`, 3.4); }
  o += body(full, skin);
  // forehead medallion with a crown of teardrops
  o += at(325, 196, 0.8, 0, layer('drop', 16, 82, 134, 13) + disc(80, 3)) + at(325, 196, 0.64, 0, FLOWERS.scallop()) + at(325, 196, 0.36, 0, FLOWERS.daisy());
  for (let i = 0; i < 9; i++) { const a = (-160 + i * 20) * Math.PI / 180; o += C(325 + Math.cos(a) * 136, 196 + Math.sin(a) * 136, 4.4, 2.2); }
  // patterned cheeks and gems down the middle
  const cheekPts = [[302, 322], [262, 336], [238, 396], [262, 450], [302, 424], [310, 366]];
  const [cin, cc] = shrink(cheekPts, 0.58);
  const cheek = body(cheekPts, lattice(220, 300, 320, 470, 16)) + body(cin, rosettes(220, 300, 320, 470, 18)) + C(cc[0], cc[1], 5, 2.4);
  o += cheek + mir(cheek);
  for (const y of [306, 358, 410]) o += P(`M325 ${y - 20} l12 20 l-12 20 l-12 -20 Z`, 2.6);
  // eyes
  for (const x of [284, 366]) o += E(x, 262, 17, 11, 0, 3.4) + `<circle cx="${x}" cy="262" r="7" fill="${INK}"/><circle cx="${x + 2.5}" cy="259" r="2.4" fill="#fff"/>` + L(`M${x - 17} 256 q${x < 325 ? -8 : 8} -8 ${x < 325 ? -14 : 14} -2`, 2.4);
  return o;
}

// ---- owl ----
export function owlPicture() {
  let o = '';
  // night sky: moon and sparkles
  const spark = (x, y, r) => L(`M${x} ${y - r} Q${x} ${y} ${x + r} ${y} Q${x} ${y} ${x} ${y + r} Q${x} ${y} ${x - r} ${y} Q${x} ${y} ${x} ${y - r} Z`, 2.4);
  o += P('M96 60 A62 62 0 1 0 150 170 A50 50 0 0 1 96 60 Z', 4) + spark(560, 90, 18) + spark(500, 160, 10) + spark(600, 230, 12) + spark(60, 260, 10) + spark(210, 40, 12);
  // wings behind the body
  const wingPts = [[238, 330], [150, 292], [84, 380], [70, 520], [120, 622], [212, 640], [252, 520]];
  const [wi] = shrink(wingPts, 0.74);
  const wing = body(wingPts, scales(40, 250, 280, 660, 34)) + body(wi, rosettes(40, 250, 280, 660, 24));
  o += wing + mir(wing);
  // body with ear tufts
  const tuft = shape(smoothClosed([[246, 236], [214, 150], [284, 196]]), lattice(200, 140, 300, 260, 12));
  o += tuft + mir(tuft);
  const owl = [[325, 176], [410, 196], [462, 270], [476, 400], [448, 530], [392, 626], [325, 656], [258, 626], [202, 530], [174, 400], [188, 270], [240, 196]];
  o += body(owl, dots(160, 160, 490, 400, 20, 2.2) + scales(160, 400, 490, 680, 26));
  const belly = [[325, 404], [384, 432], [400, 520], [366, 610], [325, 628], [284, 610], [250, 520], [266, 432]];
  const [bi] = shrink(belly, 0.7);
  o += body(belly, scales(240, 400, 410, 640, 24)) + body(bi, lattice(240, 400, 410, 640, 20));
  // big mandala eyes
  for (const x of [252, 398]) o += C(x, 300, 74, 4.2) + at(x, 300, 0.72, 0, layer('petal', 16, 46, 100, 17, 0, 1)) + C(x, 300, 34, 3.4) + C(x, 300, 20, 3) + `<circle cx="${x}" cy="300" r="12" fill="${INK}"/><circle cx="${x + 4}" cy="296" r="4" fill="#fff"/>`;
  // beak and brow
  o += P('M325 336 Q352 352 325 396 Q298 352 325 336 Z', 3.6) + L('M325 350 V382', 2) + P('M300 410 Q325 440 350 410 Q325 424 300 410 Z', 2.4);
  // branch, feet, leaves and flowers
  o += shape(lockShape([[-30, 668], [200, 650], [440, 672], [680, 646]], 44, 34), lattice(0, 620, 650, 720, 18));
  for (const x of [284, 366]) { o += E(x, 650, 22, 16, 0, 3.2); for (const dx of [-17, 0, 17]) o += E(x + dx, 668, 7, 12, 0, 2.6); }
  const sprig = place(70, 640, -35, leaf(100, 28)) + place(70, 640, -110, leaf(84, 24)) + at(60, 590, 0.3, 0, FLOWERS.daisy()) + place(40, 720, -80, leaf(90, 24)) + at(110, 730, 0.36, 0, FLOWERS.rose());
  o += sprig + mir(sprig);
  return o;
}

// ---- butterfly ----
export function butterflyPicture() {
  let o = '';
  const upper = [[300, 300], [224, 176], [110, 84], [34, 130], [30, 260], [92, 350], [214, 372]];
  const lower = [[300, 392], [222, 384], [132, 424], [104, 520], [152, 616], [238, 598], [292, 500]];
  const wing = (pts, fills, med) => {
    let w = '', cur = pts;
    for (let k = 0; k < fills.length; k++) { w += body(cur, FILLS[fills[k]](0, 0, 330, 720, [26, 22, 20, 26][k] || 22, 2.4)); [cur] = shrink(cur, 0.8); }
    const c = shrink(pts, 1)[1];
    return w + at(c[0] - 6, c[1], med, 0, FLOWERS.scallop()) + at(c[0] - 6, c[1], med * 0.55, 0, FLOWERS.eye());
  };
  const wings = wing(upper, ['dots', 'lattice', 'scales', 'rosettes'], 0.5) + wing(lower, ['dots', 'rosettes', 'lattice'], 0.4);
  o += wings + mir(wings);
  // body and head with antennae
  o += shape(lockShape([[325, 262], [325, 440], [325, 640]], 34, 6), L('M300 330 Q325 346 350 330 M302 372 Q325 388 348 372 M304 414 Q325 430 346 414 M308 456 Q325 470 342 456 M312 498 Q325 510 338 498 M316 540 Q325 550 334 540', 2.4)) + C(325, 244, 26, 4);
  o += L('M312 226 Q290 170 238 150 M338 226 Q360 170 412 150', 3.4) + C(236, 148, 8, 2.8) + C(414, 148, 8, 2.8);
  // blooms, leaves and curls around
  const corner = place(80, 710, -50, leaf(110, 30)) + place(80, 710, -105, leaf(90, 26)) + at(88, 716, 0.52, 0, FLOWERS.rose()) + at(190, 740, 0.28, 0, FLOWERS.daisy());
  const top = at(56, 40, 0.3, 0, FLOWERS.daisy()) + at(160, 36, 0.22, 0, FLOWERS.swirl());
  o += corner + mir(corner) + top + mir(top) + at(325, 740, 0.34, 0, FLOWERS.lace());
  return o;
}

const page = (title, draw) => () => ({ title, svg: coloringPage(title, draw(), { bare: true }), free: true });
export const ORNATE = [
  { id: 'o-elephant', title: 'Ornate Elephant', emoji: '🐘', blurb: 'Henna-style patterns', make: page('Ornate Elephant', elephantPicture) },
  { id: 'o-owl', title: 'Ornate Owl', emoji: '🦉', blurb: 'Mandala eyes, feathered wings', make: page('Ornate Owl', owlPicture) },
  { id: 'o-butterfly', title: 'Ornate Butterfly', emoji: '🦋', blurb: 'Layered wings', make: page('Ornate Butterfly', butterflyPicture) },
];
