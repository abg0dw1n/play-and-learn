// Adult coloring pages (grown-ups only): mandalas and sweary, funny lettering sheets. Picture area 650 x 800.
import { coloringPage, INK } from './draw.js';
import { P, L, C, E } from './soft.js';
import { MANDALAS } from './mandalas.js';
import { COLLAGES } from './collage.js';
import { ORNATE } from './ornate.js';

const f = (n) => +(+n).toFixed(1);
const FONT = `font-family="'Arial Black', Impact, 'Helvetica Neue', Arial, sans-serif" font-weight="900"`;

const blossom = (x, y, r, petals = 5, rot = 0) => {
  let o = '';
  for (let i = 0; i < petals; i++) { const a = (rot + (i * 360) / petals) * Math.PI / 180; o += E(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.42, r * 0.3, rot + (i * 360) / petals, 2.4); }
  return o + C(x, y, r * 0.26, 2.4);
};
const leaf = (x, y, len, rot) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">${P(`M0 0 C${len * 0.3} ${-len * 0.28} ${len * 0.75} ${-len * 0.2} ${len} 0 C${len * 0.75} ${len * 0.2} ${len * 0.3} ${len * 0.28} 0 0 Z`, 2.4)}${L(`M${len * 0.1} 0 H${len * 0.8}`, 1.8)}</g>`;
const corners = () => blossom(54, 56, 46, 6) + leaf(98, 40, 70, -8) + leaf(84, 96, 62, 62) + blossom(596, 56, 38, 5, 20) + leaf(500, 44, 66, 188) + leaf(570, 104, 56, 118)
  + blossom(52, 748, 40, 5, 14) + leaf(94, 766, 66, -4) + leaf(70, 696, 58, -64) + blossom(598, 744, 48, 6, 8) + leaf(504, 764, 70, 184) + leaf(566, 690, 60, 244);

const ICONS = {
  mug: (x, y) => `<g transform="translate(${x} ${y})">${L('M-30 -52 q-14 -20 0 -40 M0 -52 q-14 -20 0 -40 M30 -52 q-14 -20 0 -40', 3.4)}${P('M62 -30 h46 q36 0 36 40 t-36 40 h-48', 4)}${P('M-90 -40 H70 V10 q0 66 -70 66 H-20 q-70 0 -70 -66 Z', 4.4)}${L('M-70 -12 H50', 2.4)}${P('M-60 86 H40 q16 0 16 14 H-76 q0 -14 16 -14 Z', 3)}</g>`,
  wine: (x, y) => `<g transform="translate(${x} ${y})">${P('M-62 -90 H62 Q74 -10 0 14 Q-74 -10 -62 -90 Z', 4.4)}${P('M-66 -48 Q0 -26 66 -48 Q60 -10 0 12 Q-60 -10 -66 -48 Z', 3)}${P('M-7 14 H7 V84 H-7 Z', 3.4)}${P('M-48 96 Q0 76 48 96 Q48 108 0 108 Q-48 108 -48 96 Z', 3.4)}</g>`,
  cactus: (x, y) => `<g transform="translate(${x} ${y})">${P('M-62 100 H62 L50 40 H-50 Z', 4)}${P('M-26 40 V-70 Q-26 -96 0 -96 Q26 -96 26 -70 V40 Z', 4.4)}${P('M26 -10 H56 Q70 -10 70 -26 V-50 Q70 -62 58 -62 Q46 -62 46 -50 V-30 H26 Z', 3.6)}${P('M-26 8 H-56 Q-70 8 -70 -8 V-32 Q-70 -44 -58 -44 Q-46 -44 -46 -32 V-12 H-26 Z', 3.6)}${L('M0 -88 V30 M-12 -76 V20 M12 -76 V20', 1.8)}${blossom(0, -102, 20, 5)}</g>`,
  lotus: (x, y) => `<g transform="translate(${x} ${y})">${[-70, -38, 0, 38, 70].map((a) => `<g transform="rotate(${a} 0 70)">${P('M0 70 C-34 30 -30 -30 0 -76 C30 -30 34 30 0 70 Z', 3.6)}${L('M0 56 V-40', 1.8)}</g>`).join('')}${P('M-96 82 Q0 118 96 82 Q60 106 0 108 Q-60 106 -96 82 Z', 3)}</g>`,
  moon: (x, y) => `<g transform="translate(${x} ${y})">${P('M30 -90 A90 90 0 1 0 90 36 A70 70 0 0 1 30 -90 Z', 4.4)}${[[-110, -70, 14], [96, -64, 10], [-60, 96, 9], [110, 60, 12]].map(([sx, sy, r]) => { let d = ''; for (let i = 0; i < 10; i++) { const a = (i * 36 - 90) * Math.PI / 180, rr = i % 2 ? r * 0.45 : r; d += `${i ? 'L' : 'M'}${f(sx + Math.cos(a) * rr)} ${f(sy + Math.sin(a) * rr)} `; } return P(d + 'Z', 2.4); }).join('')}</g>`,
};

/** Big outlined lettering with a solid ink shadow; each letter shape can be colored. */
function lettering(lines, { top = 130, bottom = 560, icon }) {
  const n = lines.length, slot = (bottom - top) / n;
  let out = corners();
  lines.forEach((t, i) => {
    const fs = Math.min(150, slot * 0.9, 560 / (t.length * 0.62));
    const w = Math.min(540, t.length * fs * 0.66), y = top + slot * (i + 0.5) + fs * 0.34;
    out += `<text x="${325 + 5}" y="${f(y + 5)}" text-anchor="middle" fill="${INK}" ${FONT} font-size="${f(fs)}" textLength="${f(w)}" lengthAdjust="spacingAndGlyphs">${t}</text>`
      + `<text class="region" x="325" y="${f(y)}" text-anchor="middle" fill="#fff" stroke="${INK}" stroke-width="4" stroke-linejoin="round" paint-order="stroke" ${FONT} font-size="${f(fs)}" textLength="${f(w)}" lengthAdjust="spacingAndGlyphs">${t}</text>`;
  });
  if (icon) out += `<g transform="translate(325 668) scale(.82) translate(-325 -668)">${ICONS[icon](325, 668)}</g>`;
  return out;
}

const sheet = (title, lines, icon, opts = {}) => ({ title, svg: coloringPage(title, lettering(lines, { icon, ...opts }), { bare: true }), free: true });

export const FUNNY = [
  { id: 'f-coffee', title: 'Holy Sh*t, Coffee', emoji: '☕', blurb: 'Before 9am', make: () => sheet('Coffee First', ['HOLY', 'SHIT', 'I NEED', 'COFFEE'], 'mug') },
  { id: 'f-namaste', title: 'Namaste in Bed', emoji: '🪷', blurb: 'Self-care, obviously', make: () => sheet('Namaste in Bed', ['NAMASTE', 'THE HELL', 'IN BED'], 'lotus') },
  { id: 'f-adult', title: "Can't Adult Today", emoji: '🙃', blurb: 'Out of office', make: () => sheet("Can't Adult Today", ["I CAN'T", 'ADULT', 'TODAY'], 'moon') },
  { id: 'f-wine', title: "Damn, It's Wine Time", emoji: '🍷', blurb: 'Pour me one', make: () => sheet('Wine Time', ['DAMN', "IT'S WINE", "O'CLOCK"], 'wine') },
  { id: 'f-shit', title: 'Shit Happens', emoji: '💩', blurb: 'Breathe anyway', make: () => sheet('Shit Happens', ['SHIT', 'HAPPENS', 'BREATHE', 'ANYWAY'], 'lotus') },
  { id: 'f-badass', title: 'Badass in Progress', emoji: '💪', blurb: 'Under construction', make: () => sheet('Badass in Progress', ['BADASS', 'IN', 'PROGRESS'], 'cactus') },
  { id: 'f-nope', title: 'Hell No', emoji: '🙅', blurb: 'Not today, Satan', make: () => sheet('Hell No', ['HELL', 'NO', 'NOT TODAY', 'SATAN'], 'moon') },
  { id: 'f-prickly', title: 'Prickly As Hell', emoji: '🌵', blurb: 'But still cute', make: () => sheet('Prickly as Hell', ['STAY', 'PRICKLY', 'AS HELL'], 'cactus') },
];

export const ADULT = [
  { group: 'Floral collages (new every time)', pages: COLLAGES },
  { group: 'Ornate animals', pages: ORNATE },
  { group: 'Mandalas & patterns', pages: MANDALAS },
  { group: 'Funny & sweary', pages: FUNNY },
];
