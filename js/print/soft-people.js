// Princess, Flower Fairy and Mermaid, drawn like a printed coloring book: a big-eyed girl with flowing hair, tiered scalloped
// gowns, dotted trims, and a decorative frame behind her. Picture area: 650 x 800.
import { INK, spline } from './draw.js';
import { P, L, C, E, B, RR, T, at, mirrorPts, SL, happyFace, star, heart, cloud, sun, flower, butterfly, birds, bubble, bunting } from './soft.js';

const f = (n) => +(+n).toFixed(1);
export const dotted = (d, w = 2.6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="0.1 8.5"/>`;
/** A four-point sparkle. */
export const sparkle = (x, y, r = 12, w = 2.6) => P(`M${f(x)} ${f(y - r)} Q${f(x)} ${f(y)} ${f(x + r)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y + r)} Q${f(x)} ${f(y)} ${f(x - r)} ${f(y)} Q${f(x)} ${f(y)} ${f(x)} ${f(y - r)} Z`, w);
/** One tier of a gown: slanted sides and a scalloped (or petal-pointed) hem. */
function tier(yt, wt, yb, wb, n, { drop = 22, petal = false, w = 4 } = {}) {
  const step = (2 * wb) / n;
  let d = `M${-wt} ${yt} L${-wb} ${yb}`;
  for (let i = 0; i < n; i++) {
    const x0 = -wb + i * step;
    d += petal ? ` Q${f(x0 + step * 0.1)} ${f(yb + drop * 0.9)} ${f(x0 + step / 2)} ${f(yb + drop)} Q${f(x0 + step * 0.9)} ${f(yb + drop * 0.9)} ${f(x0 + step)} ${f(yb)}`
      : ` Q${f(x0 + step / 2)} ${f(yb + drop * 2)} ${f(x0 + step)} ${f(yb)}`;
  }
  return P(`${d} L${wt} ${yt} Z`, w);
}
const bow = (x, y, s = 1, w = 3.2) => B([[x, y], [x - 34 * s, y - 24 * s], [x - 40 * s, y + 6 * s], [x - 34 * s, y + 28 * s]], w) + B([[x, y], [x + 34 * s, y - 24 * s], [x + 40 * s, y + 6 * s], [x + 34 * s, y + 28 * s]], w) + C(x, y, 8 * s, w);
/** Long petals fanned around a point, like a daisy: used for hair flowers and the mermaid shell fan. */
const fan = (x, y, r, n, a0, a1, w = 3) => { let o = ''; for (let i = 0; i < n; i++) { const a = (a0 + ((a1 - a0) * i) / (n - 1)) * Math.PI / 180; o += E(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.2, r * 0.5, (a * 180) / Math.PI + 90, w); } return o; };

/** The head: big eyes, rosy cheeks, a swept fringe and flowing side locks. Centred on (0,0); radius 84. */
function head({ accessory = 'none', curl = true } = {}) {
  const back = B([[0, -100], [88, -84], [128, -4], [132, 100], [150, 200], [118, 270], [80, 232], [42, 274], [0, 240], [-42, 274], [-80, 232], [-118, 270], [-150, 200], [-132, 100], [-128, -4], [-88, -84]], 4.6)
    + SL([[-96, 30], [-112, 110], [-120, 190]], 2.4) + SL([[96, 30], [112, 110], [120, 190]], 2.4);
  const face = C(0, 0, 84, 5) + happyFace(0, 10, 1.5, { gap: 22 }) + L('M-4 30 q4 4 8 0', 2.4);
  const lock = [[-70, -26], [-108, 40], [-116, 130], [-100, 210], [-122, 252]];
  let front = B([[-88, 8], [-86, -50], [-50, -86], [4, -96], [58, -82], [86, -40], [88, 8], [72, -28], [40, -46], [12, -28], [-12, -54], [-46, -36], [-72, -14]], 4.4)
    + SL([[-6, -90], [2, -64], [14, -34]], 2.2) + SL([[-42, -80], [-36, -58], [-26, -42]], 2.2)
    + T(lock, 46, 0, 4.2) + T(mirrorPts(lock), 46, 0, 4.2)
    + SL([[-96, 60], [-102, 130], [-96, 200]], 2.2) + SL([[96, 60], [102, 130], [96, 200]], 2.2);
  if (curl) front += SL([[-110, 226], [-96, 244], [-108, 258]], 2.2) + SL([[110, 226], [96, 244], [108, 258]], 2.2);
  if (accessory === 'crown') front += B([[-50, -70], [-60, -130], [-28, -104], [0, -150], [28, -104], [60, -130], [50, -70], [0, -62]], 4) + C(0, -100, 8, 2.8) + C(-34, -86, 6, 2.6) + C(34, -86, 6, 2.6) + C(0, -150, 6, 2.6) + C(-60, -132, 5, 2.4) + C(60, -132, 5, 2.4) + dotted('M-44 -76 Q0 -58 44 -76', 2.2);
  if (accessory === 'flowers') for (const [x, y, s] of [[-56, -74, 0.9], [-20, -92, 0.75], [22, -94, 0.9], [58, -72, 0.75], [-84, -34, 0.6]]) front += flower(x, y, s, 0);
  if (accessory === 'shell') front += fan(60, -70, 56, 5, 200, 340, 3) + C(60, -66, 11, 3);
  if (accessory === 'bow') front += bow(60, -78, 1.1);
  return { back, face, front };
}

// ---------- Princess ----------
export function princessPicture() {
  let o = '';
  // sky, a rose arch to frame her, a castle far away
  o += sun(560, 100, 32) + cloud(100, 130, 0.95, true) + cloud(330, 70, 0.7) + birds([[220, 200], [250, 184, 0.8]]);
  const arc = (r, w) => `M${325 - r} 560 A${r} ${r} 0 0 1 ${325 + r} 560 L${325 + r - w} 560 A${r - w} ${r - w} 0 0 0 ${325 - r + w} 560 Z`;
  o += P(arc(300, 44), 4.4) + P(arc(244, 14), 3);
  for (let i = 0; i <= 12; i++) { const a = (180 + i * 15) * Math.PI / 180; o += flower(325 + Math.cos(a) * 280, 560 + Math.sin(a) * 280, i % 2 ? 0.62 : 0.78, 0); }
  for (let i = 0; i < 12; i++) { const a = (187 + i * 15) * Math.PI / 180; o += T([[325 + Math.cos(a) * 296, 560 + Math.sin(a) * 296], [325 + Math.cos(a) * 316, 560 + Math.sin(a) * 316 - 10]], 16, 0, 2.6); }
  o += P('M0 740 C140 700 260 730 360 732 C470 734 560 700 650 712 L650 800 L0 800 Z', 3.8);
  const g = head({ accessory: 'crown' });
  let body = g.back;
  body += E(-36, 556, 30, 15, 0, 3.6) + E(36, 556, 30, 15, 0, 3.6);
  // gown: three scalloped tiers with dotted trims and hearts
  body += tier(300, 120, 420, 176, 9, { drop: 20 }) + tier(250, 80, 340, 140, 7, { drop: 18 });
  body += tier(222, 50, 280, 96, 5, { drop: 16 });
  body = body.replace(/$/, '');
  body += dotted('M-100 408 Q0 438 100 408') + dotted('M-70 326 Q0 350 70 326') + dotted('M-166 520 Q0 560 166 520', 2.6);
  for (const [x, y] of [[-120, 470], [-60, 480], [0, 484], [60, 480], [120, 470], [-90, 380], [-30, 392], [30, 392], [90, 380], [-50, 300], [50, 300], [0, 312]]) body += heart(x, y - 10, 0.34, 2.2);
  // bodice, puffed sleeves, arms holding a bouquet
  body += B([[-52, 108], [-24, 98], [0, 116], [24, 98], [52, 108], [52, 160], [44, 224], [0, 234], [-44, 224], [-52, 160]], 4.2) + SL([[-24, 102], [0, 132], [24, 102]], 2.4);
  body += RR(-14, 74, 28, 34, 8, 3.4);
  body += T([[-62, 128], [-92, 176], [-76, 224], [-34, 244]], 26, 18, 3.8) + T([[62, 128], [92, 176], [76, 224], [34, 244]], 26, 18, 3.8);
  body += C(-64, 128, 32, 4) + C(64, 128, 32, 4) + SL([[-84, 112], [-78, 128], [-84, 146]], 2) + SL([[84, 112], [78, 128], [84, 146]], 2) + bow(-64, 128, 0.38, 2.6) + bow(64, 128, 0.38, 2.6);
  body += RR(-50, 214, 100, 24, 12, 3.6) + bow(34, 226, 0.7, 3);
  body += flower(-26, 190, 0.8, 0) + flower(26, 190, 0.8, 0) + flower(0, 170, 0.9, 0) + T([[-10, 200], [-30, 230], [-22, 250]], 14, 4, 2.8) + T([[10, 200], [30, 230], [22, 250]], 14, 4, 2.8);
  body += C(-30, 246, 16, 3.6) + C(30, 246, 16, 3.6);
  body += g.face.replace(/^/, '') + g.front;
  o += at(325, 196, 1, body);
  o += butterfly(80, 330, 1.1) + butterfly(572, 420, 1) + star(70, 560, 14) + star(590, 560, 12) + sparkle(120, 480, 14) + sparkle(540, 300, 12) + heart(560, 200, 0.5);
  return o + bunting(0, 14, 650, 14, 12, 10);
}

// ---------- Flower Fairy ----------
export function fairyPicture() {
  let o = '';
  // a night-garden sky of sparkles, and a big moon
  o += P('M520 60 A64 64 0 1 0 596 156 A52 52 0 0 1 520 60 Z', 4) + cloud(110, 120, 0.9, true);
  for (const [x, y, r] of [[60, 220, 14], [250, 60, 12], [440, 190, 10], [600, 260, 14], [40, 360, 12], [610, 450, 10]]) o += sparkle(x, y, r);
  // giant flowers and a mushroom house along the ground
  o += P('M0 690 C150 660 300 700 430 690 C520 684 590 664 650 672 L650 800 L0 800 Z', 3.8);
  const mush = (x, y, s) => B([[x - 78 * s, y], [x - 70 * s, y - 50 * s], [x, y - 84 * s], [x + 70 * s, y - 50 * s], [x + 78 * s, y], [x, y + 12 * s]], 4)
    + B([[x - 28 * s, y + 6 * s], [x + 28 * s, y + 6 * s], [x + 32 * s, y + 80 * s], [x - 32 * s, y + 80 * s]], 3.8) + P(`M${x - 12 * s} ${y + 80 * s} V${y + 44 * s} Q${x} ${y + 28 * s} ${x + 12 * s} ${y + 44 * s} V${y + 80 * s} Z`, 3)
    + C(x - 34 * s, y - 40 * s, 12 * s, 2.6) + C(x + 14 * s, y - 58 * s, 14 * s, 2.6) + C(x + 44 * s, y - 24 * s, 9 * s, 2.6) + C(x - 6 * s, y - 20 * s, 7 * s, 2.4);
  o += mush(96, 650, 1.1) + mush(560, 680, 0.85);
  for (const [x, y, s] of [[200, 700, 1], [330, 730, 0.8], [440, 706, 1.05]]) o += flower(x, y, s * 1.2, 60);
  // the fairy: big wings, a petal skirt, bare legs with flower shoes, a wand
  const g = head({ accessory: 'flowers' });
  let body = '';
  for (const k of [-1, 1]) {
    body += B([[k * 16, 136], [k * 90, 30], [k * 210, 0], [k * 262, 70], [k * 224, 168], [k * 110, 206], [k * 40, 196]], 4.4)
      + B([[k * 22, 196], [k * 120, 236], [k * 176, 310], [k * 132, 372], [k * 64, 300]], 4.2)
      + C(k * 188, 76, 30, 3) + C(k * 188, 76, 13, 2.4) + C(k * 128, 288, 18, 2.8) + SL([[k * 36, 150], [k * 120, 100], [k * 222, 52]], 2.2) + SL([[k * 40, 180], [k * 130, 160], [k * 214, 130]], 2.2) + SL([[k * 30, 210], [k * 100, 260], [k * 140, 330]], 2.2);
    for (const [x, y] of [[238, 108], [212, 152], [150, 188], [160, 40]]) body += C(k * x, y, 5, 2);
  }
  body += g.back;
  body += T([[-24, 330], [-28, 380], [-24, 430]], 28, 24, 3.8) + T([[24, 330], [28, 380], [24, 430]], 28, 24, 3.8) + flower(-24, 446, 0.9, 0) + flower(24, 446, 0.9, 0);
  body += tier(300, 60, 356, 120, 6, { drop: 34, petal: true }) + tier(262, 52, 322, 100, 6, { drop: 30, petal: true });
  body += B([[-48, 108], [-22, 98], [0, 114], [22, 98], [48, 108], [48, 170], [38, 244], [0, 254], [-38, 244], [-48, 170]], 4.2) + SL([[-22, 102], [0, 128], [22, 102]], 2.4) + RR(-14, 74, 28, 34, 8, 3.4);
  body += RR(-42, 236, 84, 22, 11, 3.6) + flower(0, 247, 0.7, 0);
  body += dotted('M-90 332 Q0 356 90 332');
  for (const [x, y] of [[-70, 330], [-30, 340], [30, 340], [70, 330], [0, 300]]) body += star(x, y, 9, 2.2);
  // arms: one waves a star wand, one holds a flower
  body += T([[-52, 124], [-86, 186], [-76, 244], [-56, 282]], 24, 16, 3.8) + C(-54, 288, 15, 3.6) + flower(-54, 268, 0.8, 0).replace(/$/, '');
  body += T([[52, 124], [96, 100], [138, 70]], 24, 16, 3.8) + C(142, 64, 15, 3.6) + L('M142 64 L186 6', 5) + star(194, -8, 30, 3.6);
  body += C(-52, 126, 28, 4) + C(52, 126, 28, 4);
  body += g.face + g.front;
  o += at(325, 232, 0.96, body);
  o += sparkle(190, 150, 14) + sparkle(470, 150, 12) + sparkle(110, 420, 12) + sparkle(560, 560, 14) + butterfly(70, 500, 1) + butterfly(580, 360, 0.9) + heart(80, 300, 0.5) + star(530, 90, 12);
  return o;
}

// ---------- Mermaid ----------
export function mermaidPicture() {
  let o = '';
  for (const [x, y, r] of [[60, 80, 20], [110, 40, 10], [590, 60, 16], [610, 140, 9], [40, 250, 14], [610, 320, 18], [560, 420, 10], [50, 440, 16], [600, 540, 24], [70, 560, 12], [150, 120, 9]]) o += bubble(x, y, r);
  // a giant scallop shell behind her
  let shell = '';
  const ox = 325, oy = 470, R = 300;
  let d = `M${ox - R} ${oy}`;
  const n = 9;
  for (let i = 0; i < n; i++) { const a0 = Math.PI + (Math.PI * i) / n, a1 = Math.PI + (Math.PI * (i + 1)) / n, am = (a0 + a1) / 2; d += ` Q${f(ox + Math.cos(am) * (R + 38))} ${f(oy + Math.sin(am) * (R + 38))} ${f(ox + Math.cos(a1) * R)} ${f(oy + Math.sin(a1) * R)}`; }
  shell += P(`${d} L${ox + R} ${oy + 150} L${ox - R} ${oy + 150} Z`, 4.6);
  for (let i = 1; i < n; i++) { const a = Math.PI + (Math.PI * i) / n; shell += L(`M${ox} ${oy + 40} L${f(ox + Math.cos(a) * (R - 6))} ${f(oy + Math.sin(a) * (R - 6))}`, 2.6); }
  o += shell + E(ox, oy + 150, 190, 36, 0, 3.4);
  // sea floor, seaweed
  o += P('M0 716 C100 690 200 724 330 730 C450 736 550 692 650 708 L650 800 L0 800 Z', 3.8);
  for (const [sp, w] of [[[[40, 724], [26, 676], [46, 626], [30, 576]], 28], [[[84, 726], [100, 676], [82, 630]], 22], [[[606, 724], [620, 672], [600, 622], [618, 572]], 28], [[[566, 726], [552, 684], [568, 644]], 22]]) o += T(sp, w, 4, 3.6) + SL(sp.slice(0, -1), 2);
  const g = head({ accessory: 'shell' });
  let body = g.back;
  // tail: an S-curve with scale rows and a fan fin
  const spine = [[0, 250], [-10, 330], [-60, 410], [-70, 490], [-20, 560], [40, 590]];
  body += T(spine, 150, 34, 4.4);
  const s = spline(spine, 14);
  for (let i = 4; i < s.length - 10; i += 5) {
    const [x, y] = s[i], [x2, y2] = s[i + 1], t = i / s.length, w = 150 + (34 - 150) * t, row = (i / 5) % 2;
    const nx = -(y2 - y), ny = x2 - x, nl = Math.hypot(nx, ny) || 1;
    for (let k = -2; k <= 2; k++) { const off = (k + row * 0.5) * (w / 5.4); if (Math.abs(off) < w * 0.46) { const px = x + (nx / nl) * off, py = y + (ny / nl) * off; body += L(`M${f(px - 12)} ${f(py - 4)} Q${f(px)} ${f(py + 20)} ${f(px + 12)} ${f(py - 4)}`, 2.4); } }
  }
  body += B([[40, 590], [100, 540], [150, 560], [130, 620], [150, 670], [96, 660], [44, 616]], 4.2) + SL([[50, 596], [110, 568], [138, 570]], 2.2) + SL([[54, 606], [110, 620], [132, 648]], 2.2);
  body += B([[-50, 130], [-22, 108], [0, 124], [22, 108], [50, 130], [46, 190], [34, 250], [0, 262], [-34, 250], [-46, 190]], 4.2) + RR(-14, 74, 28, 36, 8, 3.4);
  // shell top, a hand on the hip and a wave
  for (const k of [-1, 1]) body += B([[k * 4, 140], [k * 56, 128], [k * 62, 176], [k * 30, 196], [k * 4, 178]], 4) + SL([[k * 8, 146], [k * 40, 150], [k * 50, 172]], 2) + SL([[k * 6, 160], [k * 34, 168]], 2);
  body += C(0, 170, 9, 3) + dotted('M-34 214 Q0 232 34 214', 2.4);
  body += T([[-48, 136], [-92, 190], [-84, 246], [-44, 262]], 24, 16, 3.8) + C(-40, 262, 15, 3.6);
  body += T([[48, 136], [96, 112], [132, 60]], 24, 16, 3.8) + C(134, 54, 15, 3.6) + sparkle(168, 30, 14) + sparkle(172, 96, 9);
  body += g.face + g.front;
  o += at(325, 196, 1, body);
  // fish friends and a starfish
  const fish = (x, y, k) => B([[x - 40 * k, y], [x - 18 * k, y - 26], [x + 22 * k, y - 24], [x + 40 * k, y], [x + 22 * k, y + 24], [x - 18 * k, y + 26]], 3.4) + B([[x + 38 * k, y], [x + 64 * k, y - 20], [x + 68 * k, y], [x + 64 * k, y + 20]], 3.2) + `<circle cx="${x - 20 * k}" cy="${y - 4}" r="3.6" fill="${INK}"/>` + SL([[x + 4 * k, y - 22], [x + 12 * k, y], [x + 4 * k, y + 22]], 2.2);
  o += fish(110, 360, 1) + fish(556, 250, -1) + fish(540, 640, -1);
  const stx = 150, sty = 748; const sp = []; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? 14 : 36; sp.push([stx + Math.cos(a) * rr, sty + Math.sin(a) * rr]); }
  return o + B(sp, 3.6) + C(stx, sty, 4, 2) + sparkle(520, 520, 12) + sparkle(100, 500, 10) + P('M300 740 C304 706 346 706 350 740 C334 750 316 750 300 740 Z', 3.4) + L('M312 732 v-14 M325 732 v-18 M338 732 v-14', 2.2);
}
