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

// Rare and legendary stickers, keyed by their emoji (the key the rest of the app already uses).
const thick = (d, color, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 6}"/><path d="${d}" fill="none" stroke="${color}" stroke-width="${w}"/>`;
const feather = (deg, c) => `<g transform="rotate(${deg} 60 100)"><ellipse cx="60" cy="46" rx="12" ry="32" fill="${c}"/><ellipse cx="60" cy="32" rx="6.5" ry="8" fill="#5aa2ff" stroke-width="2.5"/><circle cx="60" cy="32" r="2.5" fill="#ffd93d" stroke="none"/></g>`;
const STICKERS = {
  '💎': `<path d="M32 22 H88 L108 48 L60 104 L12 48 Z" fill="#6fd3ff"/>
    <path d="M32 22 H60 L44 48 H12 Z" fill="#c4f0ff" stroke="none"/><path d="M76 48 L60 104 L108 48 Z" fill="#3fb0ec" stroke="none"/>
    <path d="M32 22 H88 L108 48 L60 104 L12 48 Z M12 48 H108 M32 22 L44 48 L60 22 L76 48 L88 22 M44 48 L60 104 L76 48" fill="none"/>${star(104, 16, 9)}${star(16, 20, 7, '#ff9ec7')}`,
  '🥇': `<path d="M36 8 H58 L68 46 L48 54 Z" fill="#ff5a4f"/><path d="M84 8 H62 L52 46 L72 54 Z" fill="#5aa2ff"/>
    <circle cx="60" cy="76" r="32" fill="#ffd93d"/><circle cx="60" cy="76" r="22" fill="#ffc107" stroke-width="3"/>${star(60, 76, 14, '#fff3b0')}`,
  '🧩': `<path d="M20 38 H46 C42 26 50 14 60 14 C70 14 78 26 74 38 H98 V60 C110 56 118 64 118 74 C118 84 110 92 98 88 V108 H20 Z" fill="#9b7bff"/>
    <path d="M30 50 V98" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="5"/>${star(64, 74, 12, '#fff3b0')}`,
  '🦸': `<path d="M60 8 L106 22 V58 C106 84 84 102 60 114 C36 102 14 84 14 58 V22 Z" fill="#ff5a4f"/>
    <path d="M60 18 L96 29 V58 C96 78 80 92 60 102 C40 92 24 78 24 58 V29 Z" fill="#ff8a7a" stroke="none"/>${star(60, 58, 28)}`,
  '🔥': `<path d="M60 8 C64 32 94 44 94 76 C94 98 78 112 60 112 C42 112 26 98 26 76 C26 58 38 50 42 36 C48 46 52 50 56 50 C52 34 54 20 60 8 Z" fill="#ff7a1a"/>
    <path d="M60 54 C62 66 78 72 78 86 C78 98 70 104 60 104 C50 104 42 98 42 86 C42 72 56 68 60 54 Z" fill="#ffd93d"/>`,
  '🐦': `<circle cx="24" cy="24" r="13" fill="#ffb020"/><path d="M52 40 Q48 24 58 26 M60 38 Q62 20 72 26" fill="none"/>
    <ellipse cx="56" cy="68" rx="36" ry="32" fill="#ffd93d"/><path d="M88 62 L110 69 L88 77 Z" fill="#ff9f1a"/>
    <path d="M30 70 Q44 62 54 76 Q42 92 28 82 Z" fill="#ffb020"/><circle cx="72" cy="58" r="5.5" fill="${INK}" stroke="none"/><circle cx="78" cy="68" r="4" fill="#ff9ec7" stroke="none"/>
    <path d="M48 98 V110 M64 98 V110" fill="none"/>`,
  '🎓': `<path d="M30 62 V86 C30 100 90 100 90 86 V62 L60 76 Z" fill="#3b46b3"/><path d="M60 22 L112 46 L60 70 L8 46 Z" fill="#4b5bd6"/>
    <path d="M104 50 V84" fill="none"/><circle cx="104" cy="90" r="7" fill="#ffd93d"/><circle cx="60" cy="46" r="5" fill="#ffd93d" stroke-width="3"/>`,
  '🦉': `<path d="M30 42 L26 16 L52 32 Z M90 42 L94 16 L68 32 Z" fill="#cf9f5f"/><ellipse cx="60" cy="68" rx="36" ry="40" fill="#cf9f5f"/>
    <ellipse cx="60" cy="86" rx="20" ry="20" fill="#f2ddb6" stroke="none"/><circle cx="43" cy="56" r="16" fill="#fff"/><circle cx="77" cy="56" r="16" fill="#fff"/>
    <circle cx="45" cy="58" r="7" fill="${INK}" stroke="none"/><circle cx="75" cy="58" r="7" fill="${INK}" stroke="none"/><path d="M53 68 H67 L60 82 Z" fill="#ff9f1a"/><path d="M46 108 V114 M74 108 V114" fill="none"/>`,
  '🧠': `<path d="M60 26 C54 10 28 12 26 34 C10 38 8 62 22 66 C16 84 34 98 48 90 C52 104 68 104 72 90 C86 98 104 84 98 66 C112 62 110 38 94 34 C92 12 66 10 60 26 Z" fill="#ff9ec7"/>
    <path d="M60 28 V92 M38 44 Q48 48 44 58 M82 44 Q72 48 76 58 M34 70 Q46 72 50 82 M86 70 Q74 72 70 82" fill="none" stroke-width="3"/>`,
  '🎯': `<circle cx="54" cy="66" r="46" fill="#ff5a4f"/><circle cx="54" cy="66" r="33" fill="#fff"/><circle cx="54" cy="66" r="21" fill="#ff5a4f"/><circle cx="54" cy="66" r="9" fill="#fff"/>
    <path d="M56 64 L100 20" fill="none" stroke-width="6"/><path d="M96 24 L98 8 L112 22 Z" fill="#ffd93d"/>`,
  '🏆': `${thick('M32 26 H16 C14 48 24 54 38 56', '#ffd93d')}${thick('M88 26 H104 C106 48 96 54 82 56', '#ffd93d')}
    <path d="M30 14 H90 V46 C90 70 76 82 60 82 C44 82 30 70 30 46 Z" fill="#ffd93d"/><path d="M54 82 H66 V96 H54 Z" fill="#ffc107"/><rect x="36" y="96" width="48" height="14" rx="5" fill="#ff9f1a"/>${star(60, 44, 14, '#fff3b0')}`,
  '🎪': `<path d="M60 14 L108 54 H12 Z" fill="#ff5a4f"/><path d="M60 14 L38 54 H56 Z M60 14 L64 54 H82 Z" fill="#fff" stroke="none"/><path d="M60 14 L108 54 H12 Z" fill="none"/>
    <path d="M20 54 H100 V102 H20 Z" fill="#ffd93d"/><path d="M46 102 V78 Q60 64 74 78 V102 Z" fill="#7a2e6e"/><path d="M60 14 V3 L74 8 L60 12" fill="#5aa2ff"/>`,
  '🐉': `<path d="M26 66 L4 44 L10 72 L2 84 L28 82 Z M94 66 L116 44 L110 72 L118 84 L92 82 Z" fill="#9b7bff"/>
    <path d="M52 38 L60 20 L68 38" fill="#ffd93d"/><path d="M36 46 L28 18 L52 38 Z M84 46 L92 18 L68 38 Z" fill="#ffd93d"/>
    <ellipse cx="60" cy="68" rx="36" ry="34" fill="#5fd38d"/><ellipse cx="60" cy="84" rx="20" ry="13" fill="#bdf3d4"/>
    <circle cx="53" cy="79" r="2.4" fill="${INK}" stroke="none"/><circle cx="67" cy="79" r="2.4" fill="${INK}" stroke="none"/>
    <path d="M50 88 Q60 96 70 88" fill="none" stroke-width="3"/><path d="M56 91 L58 96 L60 92 M62 92 L64 96 L66 90" fill="#fff" stroke-width="2"/>
    <circle cx="45" cy="60" r="6" fill="${INK}" stroke="none"/><circle cx="75" cy="60" r="6" fill="${INK}" stroke="none"/><circle cx="47" cy="58" r="2" fill="#fff" stroke="none"/><circle cx="77" cy="58" r="2" fill="#fff" stroke="none"/>
    <circle cx="32" cy="76" r="5" fill="#ff9ec7" stroke="none"/><circle cx="88" cy="76" r="5" fill="#ff9ec7" stroke="none"/>`,
  '🌠': `<path d="M54 70 C38 78 20 92 4 112 C30 108 54 100 70 84 Z" fill="#ffb020"/><path d="M56 76 C44 84 32 94 22 104 C40 100 54 94 64 86 Z" fill="#ffd93d" stroke="none"/>${star(72, 50, 38)}${star(104, 104, 8, '#ff9ec7')}`,
  '🪐': `<circle cx="60" cy="60" r="32" fill="#9b7bff"/><circle cx="48" cy="48" r="6" fill="#b69cff" stroke="none"/><circle cx="72" cy="72" r="8" fill="#8363f0" stroke="none"/>
    <g transform="rotate(-22 60 60)"><ellipse cx="60" cy="60" rx="54" ry="15" fill="none" stroke="${INK}" stroke-width="13"/><ellipse cx="60" cy="60" rx="54" ry="15" fill="none" stroke="#ffd93d" stroke-width="6"/></g>${star(14, 20, 7)}${star(106, 100, 6, '#ff9ec7')}`,
  '🧞': `${thick('M60 46 C34 38 84 26 56 8', '#bfe9ff', 7)}${thick('M98 66 Q120 62 114 84 Q110 94 94 88', '#ffd93d', 6)}
    <path d="M16 68 Q22 96 60 96 Q98 96 104 68 Z" fill="#ffd93d"/><path d="M16 68 Q2 60 4 46 Q14 54 28 60" fill="#ffd93d"/><path d="M42 68 Q60 46 78 68 Z" fill="#ffc107"/><circle cx="60" cy="48" r="5" fill="#ffd93d"/><path d="M44 96 H76 L80 108 H40 Z" fill="#ffc107"/>${star(100, 22, 9)}`,
  '🦚': `${feather(-62, '#3fb7a6')}${feather(-31, '#5fd38d')}${feather(0, '#3fb7a6')}${feather(31, '#5fd38d')}${feather(62, '#3fb7a6')}
    <ellipse cx="60" cy="98" rx="17" ry="14" fill="#5aa2ff"/><circle cx="60" cy="82" r="11" fill="#3a7bd5"/><path d="M60 69 V62 M54 71 L50 65 M66 71 L70 65" fill="none" stroke-width="3"/>
    <circle cx="56" cy="81" r="2.2" fill="${INK}" stroke="none"/><circle cx="64" cy="81" r="2.2" fill="${INK}" stroke="none"/><path d="M57 87 L60 92 L63 87 Z" fill="#ffd93d" stroke-width="2.5"/>`,
};
Object.assign(PICTURES, STICKERS);

// Game tiles, keyed by game id.
const letter = (x, y, fill, ch, rot) => `<g transform="rotate(${rot} ${x + 17} ${y + 17})"><rect x="${x}" y="${y}" width="34" height="34" rx="9" fill="${fill}"/><text x="${x + 17}" y="${y + 26}" text-anchor="middle" font-size="24" font-weight="700" fill="#fff" stroke="${INK}" stroke-width="3" paint-order="stroke" style="font-family:inherit">${ch}</text></g>`;
const bookRow = (y, x, w, fill) => `<rect x="${x}" y="${y}" width="${w}" height="20" rx="6" fill="${fill}"/><path d="M${x + 10} ${y + 6} V${y + 14}" stroke-width="3" fill="none"/>`;
const GAMES = {
  spell: `<ellipse cx="60" cy="96" rx="48" ry="5" fill="${INK}" fill-opacity=".12" stroke="none"/>${letter(6, 52, '#ff6fa5', 'C', -6)}${letter(43, 44, '#5aa2ff', 'A', 3)}${letter(80, 52, '#4cc97a', 'T', 7)}${star(60, 20, 12)}`,
  read: `<rect x="16" y="14" width="88" height="92" rx="14" fill="#fffaf0"/>
    <circle cx="60" cy="44" r="17" fill="#ffb020"/><path d="M46 34 L44 20 L56 28 M74 34 L76 20 L64 28" fill="#ffb020"/><circle cx="54" cy="43" r="2.5" fill="${INK}" stroke="none"/><circle cx="66" cy="43" r="2.5" fill="${INK}" stroke="none"/><path d="M56 51 Q60 55 64 51" fill="none" stroke-width="3"/>
    <text x="60" y="94" text-anchor="middle" font-size="30" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">cat</text>`,
  sight: `<ellipse cx="36" cy="64" rx="26" ry="32" fill="#fff"/><ellipse cx="84" cy="64" rx="26" ry="32" fill="#fff"/>
    <circle cx="42" cy="68" r="12" fill="${INK}" stroke="none"/><circle cx="90" cy="68" r="12" fill="${INK}" stroke="none"/><circle cx="46" cy="63" r="4" fill="#fff" stroke="none"/><circle cx="94" cy="63" r="4" fill="#fff" stroke="none"/>
    <path d="M14 24 Q30 12 46 22 M74 22 Q90 12 106 24" fill="none"/>${star(104, 104, 8, '#ff9ec7')}`,
  story: `<ellipse cx="60" cy="108" rx="46" ry="5" fill="${INK}" fill-opacity=".12" stroke="none"/>${bookRow(86, 14, 86, '#5aa2ff')}${bookRow(64, 22, 80, '#ff6fa5')}${bookRow(42, 12, 84, '#ffb020')}
    <path d="M78 6 A15 15 0 1 0 96 28 A12 12 0 0 1 78 6 Z" fill="#ffd93d"/>`,
  sounds: `<path d="M26 22 H100 Q112 22 112 34 V68 Q112 80 100 80 H62 L40 100 V80 H26 Q14 80 14 68 V34 Q14 22 26 22 Z" fill="#fff"/>
    <text x="63" y="66" text-anchor="middle" font-size="44" font-weight="700" fill="#ff6fa5" stroke="${INK}" stroke-width="3.5" paint-order="stroke" style="font-family:inherit">Aa</text>
    <path d="M12 96 Q4 104 12 112 M22 94 Q10 104 22 116" fill="none" stroke-width="3.5"/>`,
  addsub: `<circle cx="38" cy="42" r="30" fill="#4cc97a"/><path d="M38 26 V58 M22 42 H54" fill="none" stroke="#fff" stroke-width="9"/>
    <circle cx="82" cy="82" r="30" fill="#ff7a59"/><path d="M66 82 H98" fill="none" stroke="#fff" stroke-width="9"/>${star(98, 22, 10)}`,
  compare: `<path d="M8 56 Q6 26 36 22 L106 30 Q114 32 110 40 L52 58 L110 76 Q114 84 106 86 L36 94 Q6 90 8 60 Z" fill="#5fd38d"/>
    <path d="M62 38 L68 47 L76 36 M64 78 L70 69 L78 80 M88 32 L92 40 L98 31" fill="#fff" stroke-width="2.5"/>
    <circle cx="30" cy="30" r="10" fill="#fff"/><circle cx="32" cy="31" r="5" fill="${INK}" stroke="none"/><circle cx="20" cy="70" r="6" fill="#ff9ec7" stroke="none"/>
    <path d="M70 58 H100" fill="none" stroke="none"/>`,
  weight: `<path d="M60 40 V98 M38 100 H82" fill="none" stroke-width="6"/><path d="M42 100 H78 L70 88 H50 Z" fill="#ffb020"/>
    <g transform="rotate(-10 60 36)"><path d="M10 36 H110" fill="none" stroke-width="6"/>
      <path d="M10 36 L2 62 H34 L26 36 M110 36 L102 62 H134 L126 36" fill="none" stroke-width="0"/>
      <path d="M12 36 L0 64 H38 Z" fill="#fff" stroke-width="3"/><path d="M108 36 L96 64 H120 Z" fill="#fff" stroke-width="3"/>
      <rect x="5" y="46" width="26" height="18" rx="4" fill="#7c8aa5"/><circle cx="108" cy="56" r="7" fill="#ffd93d"/></g><circle cx="60" cy="34" r="8" fill="#ff6fa5"/>`,
  tictactoe: `<rect x="10" y="10" width="100" height="100" rx="20" fill="#cdefff"/><path d="M45 20 V100 M75 20 V100 M20 45 H100 M20 75 H100" fill="none" stroke-width="5"/>
    ${thick('M24 24 L40 40 M40 24 L24 40', '#ff6fa5', 5)}<circle cx="60" cy="60" r="9" fill="none" stroke="${INK}" stroke-width="11"/><circle cx="60" cy="60" r="9" fill="none" stroke="#ffd93d" stroke-width="5"/>${thick('M84 84 L96 96 M96 84 L84 96', '#ff6fa5', 5)}`,
  memory: `<g transform="rotate(-12 44 60)"><rect x="12" y="20" width="62" height="86" rx="12" fill="#5aa2ff"/>${star(43, 63, 18, '#fff3b0')}</g>
    <g transform="rotate(10 76 60)"><rect x="46" y="14" width="62" height="86" rx="12" fill="#fff"/><path d="M77 78 C58 64 56 48 66 44 C72 42 77 46 77 50 C77 46 82 42 88 44 C98 48 96 64 77 78 Z" fill="#ff5a4f"/></g>`,
  pop: `<path d="M34 78 Q38 98 30 112 M60 84 Q56 100 64 114 M88 76 Q84 96 92 110" fill="none" stroke-width="3"/>
    <path d="M34 8 C54 8 60 26 56 42 C53 56 42 66 34 66 C26 66 15 56 12 42 C8 26 14 8 34 8 Z" fill="#ff5a4f"/>
    <path d="M60 26 C82 26 90 46 85 62 C81 76 69 84 60 84 C51 84 39 76 35 62 C30 46 38 26 60 26 Z" fill="#5aa2ff"/>
    <path d="M90 14 C108 14 114 30 110 44 C107 56 97 64 90 64 C83 64 73 56 70 44 C66 30 72 14 90 14 Z" fill="#ffd93d"/>
    <path d="M22 20 Q18 28 19 38 M48 38 Q44 46 45 56" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="5"/>`,
  print: `<path d="M14 98 Q40 82 62 98 T106 96" fill="none" stroke="#ff6fa5" stroke-width="7"/>
    <g transform="rotate(40 60 54)"><rect x="46" y="26" width="28" height="64" rx="5" fill="#ffa526"/><path d="M46 38 H74 M46 78 H74" fill="none" stroke-width="3"/>
    <path d="M46 26 L60 2 L74 26 Z" fill="#ffd9a0"/><path d="M55 12 L60 2 L65 12 Z" fill="#ffa526" stroke-width="2"/></g>`,
};
Object.assign(PICTURES, GAMES);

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
