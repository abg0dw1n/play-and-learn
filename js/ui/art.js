// Hand-drawn pictures (inline SVG) that replace emoji, so every phone shows the same art in Pip's style:
// soft flat colors, a thick plum outline, round corners. Each picture is a 120 x 120 box and scales to any size.
// art(id) returns a <span class="art"> holding the picture, or null when there is no picture for that id yet
// (the caller then keeps its emoji).
const INK = '#3a2a5e';
const star = (cx, cy, r, fill = '#ffd93d') => {
  const pts = Array.from({ length: 10 }, (_, i) => {
    const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.48 : r;
    return `${(cx + Math.cos(a) * d).toFixed(1)},${(cy + Math.sin(a) * d).toFixed(1)}`;
  }).join(' ');
  return `<polygon points="${pts}" fill="${fill}"/>`;
};
const cloud = (parts) => `<g>${parts.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('')}</g>`;
const arc = (r, color, w = 10) => `<path d="M${60 - r} 92 A${r} ${r} 0 0 1 ${60 + r} 92" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="butt"/>`;
const block = (x, y, fill, n, rot) => `<g transform="rotate(${rot} ${x + 22} ${y + 22})"><rect x="${x}" y="${y}" width="44" height="44" rx="11" fill="${fill}"/>`
  + `<path d="M${x + 8} ${y + 10} Q${x + 8} ${y + 7} ${x + 12} ${y + 7} L${x + 22} ${y + 7}" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="4"/>`
  + `<text x="${x + 22}" y="${y + 35}" text-anchor="middle" font-size="32" font-weight="700" fill="#fff" stroke="${INK}" stroke-width="3.5" paint-order="stroke" style="font-family:inherit">${n}</text></g>`;

const PICTURES = {
  reading: `
    <ellipse cx="60" cy="106" rx="42" ry="6" fill="${INK}" fill-opacity=".12" stroke="none"/>
    <path d="M8 38 Q34 31 60 44 Q86 31 112 38 L112 96 Q86 90 60 102 Q34 90 8 96 Z" fill="#ff6fa5"/>
    <path d="M15 42 Q36 37 60 48 L60 95 Q36 85 15 90 Z" fill="#fffaf0"/>
    <path d="M105 42 Q84 37 60 48 L60 95 Q84 85 105 90 Z" fill="#fffaf0"/>
    <path d="M25 55 Q38 55 50 61 M25 66 Q38 66 50 72 M25 77 Q38 77 50 83 M95 55 Q82 55 70 61 M95 66 Q82 66 70 72 M95 77 Q82 77 70 83" fill="none" stroke="#c9b8e8" stroke-width="3.5"/>
    ${star(60, 22, 17)}`,
  math: `
    <ellipse cx="60" cy="110" rx="46" ry="5" fill="${INK}" fill-opacity=".12" stroke="none"/>
    ${block(12, 64, '#5aa2ff', 1, -4)}${block(64, 64, '#ffb020', 2, 4)}${block(38, 18, '#4cc97a', 3, -5)}`,
  fun: `
    <ellipse cx="60" cy="112" rx="26" ry="4" fill="${INK}" fill-opacity=".1" stroke="none"/>
    <path d="M60 84 Q50 96 62 104 Q70 110 58 118" fill="none" stroke-width="3.5"/>
    <path d="M60 8 C90 8 100 30 95 52 C91 70 73 83 60 83 C47 83 29 70 25 52 C20 30 30 8 60 8 Z" fill="#ff5a4f"/>
    <path d="M60 82 L52 92 L68 92 Z" fill="#ff5a4f"/>
    <path d="M41 24 Q33 33 34 47" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="6"/>
    <g stroke-width="3">${star(102, 26, 10)}<circle cx="16" cy="34" r="6" fill="#5aa2ff"/><rect x="98" y="68" width="14" height="7" rx="3.5" fill="#ff6fa5" transform="rotate(-30 105 71)"/></g>`,
  myworld: `
    <g stroke="none">${arc(47, '#ff5a4f')}${arc(37, '#ffa526')}${arc(27, '#ffd93d')}${arc(17, '#4dabf7')}</g>
    <path d="M4 92 A56 56 0 0 1 116 92" fill="none" stroke-width="4"/>
    <path d="M10 92 A50 50 0 0 1 110 92" fill="none" stroke="none"/>
    <path d="M48 92 A12 12 0 0 1 72 92" fill="none" stroke-width="4"/>
    <g stroke-width="4">${cloud([[14, 100, 11], [27, 92, 14], [40, 100, 11]]).replace(/fill="#fff"/g, `fill="#fff"`)}${cloud([[106, 100, 11], [93, 92, 14], [80, 100, 11]])}</g>
    <g stroke="none">${[[14, 100, 11], [27, 92, 14], [40, 100, 11], [106, 100, 11], [93, 92, 14], [80, 100, 11]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r - 2}" fill="#fff"/>`).join('')}</g>
    <g stroke-width="2.5">${star(100, 22, 10)}${star(20, 28, 7, '#ff9ec7')}</g>`,
};

export const hasArt = (id) => id in PICTURES;

/** A picture for `id`, or null. Decorative: the button around it carries the label. */
export function art(id) {
  const body = PICTURES[id];
  if (!body) return null;
  const span = document.createElement('span');
  span.className = `art art-${id}`;
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
  return span;
}
