// Coloring pages of Pip's friends, drawn in the soft, happy style (soft.js): a round, waving Pip with its own ears, snout,
// beak or horn, standing in a little scene that fits. Picture area: 650 x 800.
import { coloringPage } from './draw.js';
import { CHARACTERS } from '../core/guide.js';
import { P, L, C, E, B, RR, T, mirrorPts, SL, happyFace, star, heart, cloud, sun, flower, tulip, butterfly, hills, tree, birds } from './soft.js';

const CX = 325;
const m = (pts) => mirrorPts(pts, CX);
const both = (pts, fn) => fn(pts) + fn(m(pts));
const darkOval = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#2b2d42"/>`;

// ---- the extra bits behind the body or head ("back") and on top of the face ("front") for each friend ----
const FEATURES = {
  bunny: {
    nose: true,
    back: () => C(440, 668, 24, 3.4) + [-1, 1].map((k) => E(CX + k * 58, 168, 32, 98, k * 8, 3.8) + E(CX + k * 58, 176, 15, 68, k * 8, 2.4)).join(''),
    front: () => both([[262, 338], [214, 330]], ([a, b]) => L(`M${a[0]} ${a[1]} L${b[0]} ${b[1]} M${a[0]} ${a[1] + 14} L${b[0] - 4} ${b[1] + 24}`, 2.2)),
  },
  fox: {
    nose: true,
    back: () => T([[410, 660], [495, 668], [556, 604], [548, 514]], 46, 84, 3.8) + B([[528, 508], [548, 470], [572, 508], [556, 540]], 3)
      + both([[224, 262], [196, 150], [292, 222]], (p) => B(p, 3.8) + B(p.map(([x, y]) => [x + (CX - x) * 0.05 + (x < CX ? 12 : -12), y + 26]).slice(0, 3), 2.4)),
    front: () => both([[214, 352], [164, 368], [206, 398], [250, 384]], (p) => B(p, 3)) + both([[300, 300], [325, 262], [350, 300]], () => '') ,
  },
  panda: {
    nose: true,
    back: () => both([[238, 232]], ([[x, y]]) => C(x, y, 44, 3.8) + C(x, y + 4, 20, 2.4)),
    mid: () => [-1, 1].map((k) => E(CX + k * 32, 338, 30, 38, k * 16, 3.2)).join(''),
  },
  dino: {
    back: () => T([[400, 650], [480, 690], [548, 656], [584, 590]], 56, 8, 3.8)
      + [-1, 0, 1].map((k) => P(`M${CX + k * 62 - 26} 236 L${CX + k * 62} ${k ? 170 : 150} L${CX + k * 62 + 26} 236 Z`, 3.6)).join('')
      + [[470, 624, 14], [520, 646, 12]].map(([x, y, r]) => P(`M${x - r} ${y - 4} L${x} ${y - r * 2.2} L${x + r} ${y - 4} Z`, 3)).join(''),
    front: () => C(250, 270, 11, 2.4) + C(395, 262, 8, 2.2) + C(370, 410, 7, 2.2),
    belly: () => [0, 1, 2, 3].map((i) => L(`M${CX - 56 + i * 4} ${540 + i * 34} Q${CX} ${556 + i * 34} ${CX + 56 - i * 4} ${540 + i * 34}`, 2.6)).join(''),
  },
  owl: {
    mouth: 'smile', cheeks: false,
    back: () => both([[232, 250], [222, 168], [292, 220]], (p) => B(p, 3.8)),
    mid: () => [-1, 1].map((k) => C(CX + k * 36, 332, 44, 3.6)).join(''),
    front: () => P(`M${CX - 20} 350 Q${CX} 342 ${CX + 20} 350 L${CX} 392 Z`, 3.4),
    belly: () => [0, 1, 2].map((r) => [-1, 0, 1].map((k) => L(`M${CX + k * 40 - 18} ${526 + r * 38} q18 22 36 0`, 2.6)).join('')).join(''),
  },
  kitty: {
    nose: true,
    back: () => T([[408, 664], [494, 674], [532, 612], [492, 566]], 30, 22, 3.8)
      + both([[232, 256], [210, 160], [290, 222]], (p) => B(p, 3.8) + B([[236, 240], [224, 188], [272, 220]], 2.4)),
    front: () => both([[258, 346], [196, 330], [258, 358], [196, 362], [262, 368], [204, 392]], ([a, b, c, d, e, f]) =>
      L(`M${a[0]} ${a[1]} L${b[0]} ${b[1]} M${c[0]} ${c[1]} L${d[0]} ${d[1]} M${e[0]} ${e[1]} L${f[0]} ${f[1]}`, 2.2))
      + L(`M${CX - 14} 232 L${CX - 10} 252 M${CX} 228 L${CX} 250 M${CX + 14} 232 L${CX + 10} 252`, 3),
  },
  puppy: {
    nose: true,
    back: () => T([[404, 660], [456, 640], [478, 586]], 28, 14, 3.8),
    front: () => both([[226, 236], [188, 262], [166, 350], [190, 406], [236, 378], [246, 296]], (p) => B(p, 3.8))
      + E(CX + 70, 318, 30, 34, 10, 3) + P(`M${CX - 14} 380 Q${CX} 428 ${CX + 14} 380 Z`, 3.2) + L(`M${CX} 384 V404`, 2),
  },
  unicorn: {
    back: () => T([[400, 650], [486, 676], [540, 630], [520, 566]], 52, 20, 3.8) + L('M452 668 q40 -6 56 -40 M470 676 q44 -10 60 -52', 2.4)
      + [248, 296, 346, 396].map((y, i) => E(208 - (i % 2) * 6, y, 36, 42, 0, 3.6)).join('')
      + both([[262, 236], [250, 190], [296, 222]], (p) => B(p, 3.4)).replace(/$/, ''),
    front: () => P(`M${CX - 22} 232 L${CX} 100 L${CX + 22} 232 Z`, 3.8) + L(`M${CX - 18} 205 L${CX + 14} 188 M${CX - 14} 172 L${CX + 10} 156 M${CX - 9} 140 L${CX + 6} 128`, 2.6)
      + star(CX + 62, 392, 14, 2.6),
    belly: () => star(CX, 590, 36, 3),
  },
  penguin: {
    cheeks: true,
    back: () => B([[418, 668], [470, 692], [446, 704], [404, 690]], 3.4),
    mid: () => B([[236, 330], [262, 270], [CX, 258], [388, 270], [414, 330], [400, 398], [CX, 430], [250, 398]], 3.4),
    front: () => P(`M${CX - 24} 350 Q${CX} 340 ${CX + 24} 350 L${CX} 394 Z`, 3.4)
      + L(`M${CX - 8} 226 q-4 -22 4 -34 M${CX + 8} 226 q4 -22 -2 -34`, 3)
      + RR(238, 446, 174, 34, 17, 3.4) + P('M372 474 L392 540 L418 530 L404 474 Z', 3.2),
    belly: () => '',
  },
  bear: {
    nose: true,
    back: () => both([[238, 240]], ([[x, y]]) => C(x, y, 40, 3.8) + C(x, y + 4, 18, 2.4)),
    mid: () => E(CX, 372, 40, 30, 0, 3.2),
    front: () => B([[CX, 462], [CX - 46, 440], [CX - 50, 486]], 3.2) + B([[CX, 462], [CX + 46, 440], [CX + 50, 486]], 3.2) + C(CX, 462, 10, 3),
  },
  koala: {
    back: () => both([[214, 252]], ([[x, y]]) => C(x, y, 56, 3.8) + C(x, y + 2, 30, 2.4)),
    front: () => darkOval(CX, 346, 19, 25) + `<ellipse cx="${CX - 6}" cy="${338}" rx="5" ry="7" fill="#fff"/>`,
  },
};

// ---- the scene behind each friend ----
const flowersRow = (y) => [60, 140, 520, 590].map((x, i) => (i % 2 ? tulip(x, y + 6, 0.8) : flower(x, y, 0.7, 50))).join('');
const bamboo = (x) => RR(x, 150, 26, 560, 8, 3.4) + [250, 380, 510, 640].map((y) => L(`M${x} ${y} h26`, 3)).join('') + P(`M${x + 26} 300 q50 -30 80 -4 q-40 30 -80 4 Z`, 3);
const SCENES = {
  bunny: () => sun(556, 112, 32) + cloud(120, 140, 1) + hills(690) + flowersRow(722) + butterfly(560, 380, 0.9) + butterfly(90, 380, 0.7),
  fox: () => sun(90, 110, 30) + cloud(520, 130, 0.9) + hills(700) + tree(76, 700, 0.95) + tree(584, 710, 0.85) + flowersRow(740).slice(0, 0) + heart(580, 250, 0.7),
  panda: () => cloud(110, 120, 0.9) + sun(560, 110, 30) + bamboo(40) + bamboo(86) + bamboo(540) + hills(730) + star(480, 250, 14),
  dino: () => P('M0 640 L110 340 Q140 320 170 340 L290 640 Z', 3.6) + L('M110 360 q30 -26 60 0', 2.6) + C(140, 292, 14, 2.6) + C(166, 262, 10, 2.4) + C(120, 240, 9, 2.4)
    + sun(560, 110, 32) + cloud(330, 100, 0.8) + hills(700) + flower(580, 640, 0.8, 60) + birds([[470, 220]]),
  owl: () => P('M470 70 A62 62 0 1 0 560 150 A50 50 0 0 1 470 70 Z', 3.6) + [[90, 110, 16], [200, 70, 12], [350, 120, 14], [560, 260, 12], [80, 300, 14], [150, 220, 10]].map(([x, y, r]) => star(x, y, r)).join('')
    + hills(700) + tree(70, 700, 0.85) + C(580, 640, 30, 3),
  kitty: () => cloud(120, 130, 0.9) + sun(560, 110, 30) + hills(720) + C(530, 690, 36) + L('M502 674 q28 -22 56 4 M498 690 q34 -18 60 6 M506 708 q28 -14 44 -2', 2.4)
    + P('M80 700 L120 660 L160 700 L120 740 Z', 3) + heart(560, 400, 0.8) + heart(90, 400, 0.6) + star(80, 250, 14),
  puppy: () => sun(556, 112, 32) + cloud(130, 130, 1) + hills(700) + P('M470 560 L560 500 L640 560 V720 H470 Z', 3.6) + P('M545 720 V640 Q560 616 575 640 V720 Z', 3) + L('M470 560 L560 500 L640 560', 3.6)
    + B([[60, 700], [80, 680], [100, 700], [150, 700], [170, 680], [190, 700], [170, 724], [150, 706], [100, 706], [80, 724]], 3.2) + flower(300, 730, 0.6, 30),
  unicorn: () => ['#', '#', '#', '#'].map((_, i) => { const r = 300 - i * 42; return P(`M${CX - r} 560 A${r} ${r} 0 0 1 ${CX + r} 560 L${CX + r - 42} 560 A${r - 42} ${r - 42} 0 0 0 ${CX - r + 42} 560 Z`, 3.2); }).join('')
    + cloud(70, 590, 1.1, true) + cloud(580, 590, 1.1, true) + sun(556, 92, 26, false).replace(/$/, '') + hills(730) + star(90, 200, 14) + star(560, 300, 12) + heart(140, 330, 0.6),
  penguin: () => P('M0 560 L130 330 L250 560 Z', 3.6) + L('M130 330 L100 400 M130 330 L160 410', 2.2) + P('M470 600 L560 420 L650 600 Z', 3.6)
    + [[90, 110, 14], [200, 80, 10], [350, 130, 12], [560, 90, 14], [440, 250, 10], [70, 260, 12]].map(([x, y, r]) => star(x, y, r)).join('')
    + P('M0 700 Q160 660 325 700 T650 690 V800 H0 Z', 3.6) + E(120, 748, 44, 14, 0, 3) + E(560, 752, 38, 12, 0, 3)
    + E(500, 690, 26, 14, -10, 3) + P('M522 686 L548 670 L546 704 Z', 3),
  bear: () => sun(560, 100, 30) + cloud(110, 120, 0.9) + hills(700) + tree(70, 690, 0.9) + tree(590, 700, 0.8)
    + P('M80 720 Q70 680 100 672 H170 Q200 680 190 720 Q135 742 80 720 Z', 3.6) + E(135, 672, 38, 10, 0, 3) + L('M100 700 h70', 2.4)
    + C(210, 600, 8, 2.4) + L('M202 596 q-10 -8 -18 0 M218 596 q10 -8 18 0', 2),
  koala: () => sun(90, 110, 30) + cloud(330, 100, 0.8) + hills(710) + T([[560, 760], [548, 560], [570, 360], [552, 180]], 60, 26, 3.8)
    + [[470, 230, 64, 26, -20], [600, 190, 60, 24, 20], [488, 400, 56, 22, 20], [610, 340, 52, 22, -20]].map(([x, y, rx, ry, r]) => E(x, y, rx, ry, r, 3.2)).join('')
    + heart(90, 330, 0.7) + star(110, 480, 12),
};

/** One of Pip's friends, waving, from head to feet. */
function friend(id) {
  const ft = FEATURES[id] || {};
  const arm = [[250, 520], [204, 490], [172, 432]];
  let o = (ft.back?.() || '');
  o += E(CX, 578, 100, 116, 0, 3.8) + E(CX, 596, 62, 80, 0, 2.6) + (ft.belly?.() || '');
  o += E(266, 694, 44, 22, 0, 3.6) + E(384, 694, 44, 22, 0, 3.6);
  o += T(arm, 36, 28, 3.6) + T(m(arm), 36, 28, 3.6) + C(168, 428, 24, 3.4) + C(482, 428, 24, 3.4);
  o += E(CX, 338, 130, 116, 0, 4.2);
  o += ft.mid?.() || '';
  o += happyFace(CX, 336, 1.35, { gap: 24, nose: !!ft.nose, cheeks: ft.cheeks !== false, lashes: false, mouth: ft.mouth || 'open' });
  o += ft.front?.() || '';
  return o;
}

export function pipPage(id) {
  const ch = CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
  return { title: `Pip the ${ch.name.toLowerCase()}`, svg: coloringPage(`Pip the ${ch.name.toLowerCase()}`, (SCENES[ch.id] || SCENES.bunny)() + friend(ch.id)), free: true };
}

export const PIP_PAGES = CHARACTERS.map((c) => ({ id: `pip-${c.id}`, emoji: c.emoji, title: `Pip the ${c.name.toLowerCase()}`, blurb: 'Color Pip!', make: () => pipPage(c.id) }));
