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

// Everyday stickers: animals (more groups follow). Keyed by emoji, like the rare ones.
const eye = (x, y, r = 5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${INK}" stroke="none"/><circle cx="${x + r * 0.35}" cy="${y - r * 0.35}" r="${r * 0.35}" fill="#fff" stroke="none"/>`;
const cheek = (x, y, r = 5, c = '#ff9ec7') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="none" fill-opacity=".85"/>`;
const smile = (x, y, w = 8) => `<path d="M${x - w} ${y} Q${x} ${y + w * 0.9} ${x + w} ${y}" fill="none" stroke-width="3"/>`;
const ANIMALS = {
  '🦄': `<circle cx="28" cy="58" r="13" fill="#ff9ec7"/><circle cx="26" cy="76" r="11" fill="#c9a8ff"/><path d="M36 46 L30 24 L52 38 Z" fill="#fff"/><path d="M84 46 L90 24 L68 38 Z" fill="#fff"/>
    <ellipse cx="62" cy="72" rx="32" ry="30" fill="#fbf6ff"/><path d="M62 4 L53 40 L71 40 Z" fill="#ffd93d"/><ellipse cx="62" cy="88" rx="17" ry="12" fill="#ffe3f0" stroke-width="3"/>${eye(50, 66)}${eye(74, 66)}${cheek(40, 78)}${cheek(84, 78)}${smile(62, 90, 6)}`,
  '🐶': `<ellipse cx="22" cy="58" rx="14" ry="28" fill="#a8703a" transform="rotate(14 22 58)"/><ellipse cx="98" cy="58" rx="14" ry="28" fill="#a8703a" transform="rotate(-14 98 58)"/>
    <circle cx="60" cy="64" r="36" fill="#e3ad72"/><ellipse cx="60" cy="80" rx="20" ry="15" fill="#f8e2c4"/><ellipse cx="60" cy="72" rx="8" ry="6" fill="${INK}"/><path d="M60 78 V84" fill="none" stroke-width="3"/><path d="M52 86 Q60 96 68 86 Q60 100 52 86 Z" fill="#ff7a9a" stroke-width="2.5"/>${eye(44, 54)}${eye(76, 54)}`,
  '🐱': `<path d="M26 52 L22 14 L52 34 Z" fill="#ffb36b"/><path d="M94 52 L98 14 L68 34 Z" fill="#ffb36b"/><path d="M30 44 L28 26 L42 36 Z M90 44 L92 26 L78 36 Z" fill="#ff9ec7" stroke="none"/>
    <ellipse cx="60" cy="70" rx="40" ry="34" fill="#ffb36b"/><path d="M52 40 L56 50 M68 40 L64 50 M60 38 V48" fill="none" stroke="#e2802e" stroke-width="3"/>${eye(44, 66, 5.5)}${eye(76, 66, 5.5)}<path d="M55 76 H65 L60 82 Z" fill="#ff7a9a" stroke-width="2.5"/>${smile(52, 86, 7).replace('M45', 'M45')}${smile(68, 86, 7)}
    <path d="M8 74 H30 M10 84 L30 80 M112 74 H90 M110 84 L90 80" fill="none" stroke-width="2.5"/>${cheek(34, 80, 5)}${cheek(86, 80, 5)}`,
  '🦁': `<circle cx="60" cy="62" r="50" fill="#e2891c"/><circle cx="24" cy="34" r="10" fill="#e2891c"/><circle cx="96" cy="34" r="10" fill="#e2891c"/><circle cx="60" cy="66" r="34" fill="#ffd27a"/>
    <circle cx="36" cy="38" r="9" fill="#ffd27a"/><circle cx="84" cy="38" r="9" fill="#ffd27a"/><ellipse cx="60" cy="78" rx="14" ry="10" fill="#fff3d6" stroke-width="3"/><path d="M53 70 H67 L60 77 Z" fill="${INK}"/>${eye(47, 58)}${eye(73, 58)}${smile(60, 84, 6)}${cheek(38, 72, 5)}${cheek(82, 72, 5)}`,
  '🐼': `<circle cx="26" cy="30" r="16" fill="${INK}"/><circle cx="94" cy="30" r="16" fill="${INK}"/><ellipse cx="60" cy="66" rx="42" ry="38" fill="#fff"/>
    <ellipse cx="42" cy="62" rx="12" ry="15" fill="${INK}" transform="rotate(18 42 62)"/><ellipse cx="78" cy="62" rx="12" ry="15" fill="${INK}" transform="rotate(-18 78 62)"/>
    <circle cx="43" cy="61" r="4.5" fill="#fff" stroke="none"/><circle cx="77" cy="61" r="4.5" fill="#fff" stroke="none"/><ellipse cx="60" cy="78" rx="7" ry="5" fill="${INK}"/>${smile(60, 86, 7)}${cheek(30, 84, 5)}${cheek(90, 84, 5)}`,
  '🐨': `<circle cx="20" cy="40" r="22" fill="#a9afba"/><circle cx="100" cy="40" r="22" fill="#a9afba"/><circle cx="20" cy="40" r="11" fill="#f2d4e0" stroke="none"/><circle cx="100" cy="40" r="11" fill="#f2d4e0" stroke="none"/>
    <ellipse cx="60" cy="68" rx="38" ry="36" fill="#bcc1cb"/><ellipse cx="60" cy="72" rx="11" ry="15" fill="${INK}"/><ellipse cx="57" cy="66" rx="3" ry="4" fill="#fff" stroke="none" fill-opacity=".6"/>${eye(40, 58)}${eye(80, 58)}${smile(60, 92, 7)}`,
  '🐸': `<ellipse cx="60" cy="74" rx="44" ry="34" fill="#6fd66f"/><circle cx="34" cy="36" r="17" fill="#6fd66f"/><circle cx="86" cy="36" r="17" fill="#6fd66f"/><circle cx="34" cy="36" r="10" fill="#fff"/><circle cx="86" cy="36" r="10" fill="#fff"/>${eye(35, 37, 6)}${eye(85, 37, 6)}
    <path d="M28 76 Q60 104 92 76" fill="none" stroke-width="4"/><circle cx="52" cy="62" r="2.2" fill="${INK}" stroke="none"/><circle cx="68" cy="62" r="2.2" fill="${INK}" stroke="none"/>${cheek(26, 80, 6)}${cheek(94, 80, 6)}`,
  '🐙': `<path d="M18 80 Q8 108 26 108 Q34 108 32 96 M40 90 Q36 114 50 112 M80 90 Q84 114 70 112 M102 80 Q112 108 94 108 Q86 108 88 96 M60 94 V112" fill="none" stroke="${INK}" stroke-width="13"/><path d="M18 80 Q8 108 26 108 Q34 108 32 96 M40 90 Q36 114 50 112 M80 90 Q84 114 70 112 M102 80 Q112 108 94 108 Q86 108 88 96 M60 94 V112" fill="none" stroke="#b58cff" stroke-width="7"/>
    <path d="M16 70 C16 26 104 26 104 70 C104 94 90 98 60 98 C30 98 16 94 16 70 Z" fill="#b58cff"/>${eye(44, 66, 6)}${eye(76, 66, 6)}${smile(60, 80, 7)}${cheek(32, 78, 5)}${cheek(88, 78, 5)}`,
  '🦋': `<path d="M58 56 C40 6 6 14 12 44 C14 58 40 64 58 62 Z" fill="#ff9ec7"/><path d="M62 56 C80 6 114 14 108 44 C106 58 80 64 62 62 Z" fill="#ff9ec7"/>
    <path d="M58 66 C36 66 14 80 24 98 C32 110 54 100 58 78 Z" fill="#c9a8ff"/><path d="M62 66 C84 66 106 80 96 98 C88 110 66 100 62 78 Z" fill="#c9a8ff"/>
    <circle cx="34" cy="36" r="8" fill="#fff" stroke="none"/><circle cx="86" cy="36" r="8" fill="#fff" stroke="none"/><rect x="54" y="38" width="12" height="62" rx="6" fill="${INK}"/><path d="M57 38 Q50 20 42 18 M63 38 Q70 20 78 18" fill="none" stroke-width="3.5"/>`,
  '🐢': `<ellipse cx="22" cy="76" rx="16" ry="14" fill="#8de08d"/><path d="M34 92 H44 V108 H34 Z M80 92 H90 V108 H80 Z" fill="#8de08d"/>
    <path d="M30 88 C30 30 100 30 104 88 Z" fill="#4cb85c"/><path d="M60 40 L78 52 V72 L60 84 L42 72 V52 Z" fill="#7fd98a" stroke-width="3"/><path d="M60 40 V28 M78 52 L92 44 M78 72 L94 80 M42 72 L30 80 M42 52 L30 46" fill="none" stroke-width="3"/>${eye(18, 72, 3.5)}${smile(22, 82, 5)}`,
  '🐬': `<path d="M50 32 L60 10 L74 32 Z" fill="#3f86e8"/><path d="M4 70 Q8 62 20 60 Q34 26 70 30 Q96 32 108 50 L120 38 L118 68 L106 60 Q92 86 60 92 Q30 98 16 80 Q6 78 4 70 Z" fill="#5aa2ff"/>
    <path d="M18 80 Q44 98 86 80 Q50 104 18 80 Z" fill="#cdeaff" stroke="none"/><path d="M6 72 Q16 76 24 70" fill="none" stroke-width="3"/>${eye(30, 58, 5)}${cheek(36, 70, 4)}<path d="M60 70 Q72 84 84 76" fill="none" stroke="#3f86e8" stroke-width="3"/>`,
  '🦖': `<path d="M6 86 L34 70 L40 96 Z" fill="#5fd38d"/><ellipse cx="56" cy="78" rx="38" ry="28" fill="#5fd38d"/><path d="M40 52 L46 36 L54 52 M58 50 L64 34 L72 50" fill="#ffa526"/>
    <path d="M70 62 C70 30 112 28 114 52 C115 66 104 70 94 70 L82 76 Z" fill="#5fd38d"/><path d="M104 62 L92 66 L98 58 Z" fill="#fff" stroke-width="2.5"/>${eye(94, 46, 5)}<path d="M42 100 H56 V112 H42 Z M72 100 H86 V112 H72 Z" fill="#5fd38d"/>${cheek(78, 62, 4)}<ellipse cx="54" cy="86" rx="20" ry="14" fill="#c8f5d6" stroke="none"/>`,
  '🐧': `<ellipse cx="60" cy="64" rx="38" ry="46" fill="#3e4c70"/><ellipse cx="60" cy="74" rx="26" ry="34" fill="#fff"/><path d="M22 66 Q8 84 18 92 Q30 84 30 72 Z M98 66 Q112 84 102 92 Q90 84 90 72 Z" fill="#3e4c70"/>
    ${eye(46, 46, 5)}${eye(74, 46, 5)}<path d="M52 54 H68 L60 66 Z" fill="#ffa526"/><path d="M38 108 H54 V114 H38 Z M66 108 H82 V114 H66 Z" fill="#ffa526"/>${cheek(36, 56, 5)}${cheek(84, 56, 5)}`,
  '🦊': `<path d="M60 102 L14 58 L20 14 L48 38 Q60 34 72 38 L100 14 L106 58 Z" fill="#ff9a52"/><path d="M60 102 L26 68 Q60 80 94 68 Z" fill="#fff"/><path d="M24 34 L28 48 L38 42 Z M96 34 L92 48 L82 42 Z" fill="${INK}" stroke="none"/>${eye(42, 58)}${eye(78, 58)}<ellipse cx="60" cy="90" rx="7" ry="5" fill="${INK}"/>`,
  '🐰': `<ellipse cx="42" cy="30" rx="12" ry="28" fill="#fff"/><ellipse cx="78" cy="30" rx="12" ry="28" fill="#fff"/><ellipse cx="42" cy="30" rx="5" ry="20" fill="#ffb3d1" stroke="none"/><ellipse cx="78" cy="30" rx="5" ry="20" fill="#ffb3d1" stroke="none"/>
    <ellipse cx="60" cy="78" rx="36" ry="32" fill="#fff"/>${eye(46, 74)}${eye(74, 74)}<path d="M55 84 H65 L60 90 Z" fill="#ff7a9a" stroke-width="2.5"/>${smile(60, 92, 6)}${cheek(36, 86, 5)}${cheek(84, 86, 5)}<path d="M54 96 V104 H66 V96" fill="#fff" stroke-width="2.5"/>`,
  '🐝': `<ellipse cx="44" cy="30" rx="16" ry="22" fill="#cdeaff" transform="rotate(-24 44 30)"/><ellipse cx="76" cy="30" rx="16" ry="22" fill="#cdeaff" transform="rotate(24 76 30)"/>
    <ellipse cx="60" cy="72" rx="42" ry="32" fill="#ffd93d"/><path d="M44 42 Q36 72 44 102 M72 42 Q80 72 72 102" fill="none" stroke-width="10"/><path d="M100 72 L116 72" fill="none" stroke-width="4"/>${eye(26, 64, 4.5)}${smile(34, 76, 5)}${cheek(26, 80, 4)}`,
  '🐞': `<circle cx="60" cy="40" r="22" fill="${INK}"/><circle cx="52" cy="36" r="3.5" fill="#fff" stroke="none"/><circle cx="68" cy="36" r="3.5" fill="#fff" stroke="none"/><path d="M50 22 Q44 10 36 10 M70 22 Q76 10 84 10" fill="none" stroke-width="3.5"/>
    <path d="M12 76 C12 36 108 36 108 76 C108 104 84 110 60 110 C36 110 12 104 12 76 Z" fill="#ff5a4f"/><path d="M60 52 V110" fill="none"/><circle cx="36" cy="72" r="7" fill="${INK}" stroke="none"/><circle cx="84" cy="72" r="7" fill="${INK}" stroke="none"/><circle cx="42" cy="94" r="5" fill="${INK}" stroke="none"/><circle cx="78" cy="94" r="5" fill="${INK}" stroke="none"/>`,
  '🦒': `<path d="M36 40 V14 M84 40 V14" fill="none" stroke-width="6"/><circle cx="36" cy="12" r="6" fill="#c98a4b"/><circle cx="84" cy="12" r="6" fill="#c98a4b"/><ellipse cx="22" cy="48" rx="14" ry="8" fill="#ffd27a" transform="rotate(-20 22 48)"/><ellipse cx="98" cy="48" rx="14" ry="8" fill="#ffd27a" transform="rotate(20 98 48)"/>
    <ellipse cx="60" cy="58" rx="30" ry="28" fill="#ffd27a"/><ellipse cx="60" cy="86" rx="26" ry="22" fill="#ffe7b0"/><circle cx="46" cy="42" r="5" fill="#c98a4b" stroke="none"/><circle cx="76" cy="46" r="4" fill="#c98a4b" stroke="none"/><circle cx="60" cy="34" r="3.5" fill="#c98a4b" stroke="none"/>${eye(46, 58)}${eye(74, 58)}<circle cx="52" cy="84" r="3" fill="${INK}" stroke="none"/><circle cx="68" cy="84" r="3" fill="${INK}" stroke="none"/>${smile(60, 94, 6)}`,
  '🐘': `<circle cx="22" cy="50" r="24" fill="#a9b6cf"/><circle cx="98" cy="50" r="24" fill="#a9b6cf"/><circle cx="22" cy="50" r="12" fill="#f2c4d4" stroke="none"/><circle cx="98" cy="50" r="12" fill="#f2c4d4" stroke="none"/>
    <circle cx="60" cy="56" r="36" fill="#bccade"/>${thick('M60 70 C60 100 40 104 44 112', '#bccade', 14)}${eye(46, 48)}${eye(74, 48)}${cheek(36, 66, 5)}${cheek(84, 66, 5)}`,
  '🦩': `${thick('M60 112 V96', '#ff9ec7', 3)}<ellipse cx="52" cy="80" rx="30" ry="20" fill="#ff9ec7"/><path d="M30 78 Q44 86 54 78 Q44 94 30 78 Z" fill="#ff7aa8" stroke-width="3"/>
    ${thick('M72 70 C96 66 94 40 76 38 C62 36 66 22 80 20', '#ff9ec7', 7)}<circle cx="82" cy="20" r="11" fill="#ff9ec7"/><path d="M90 20 Q106 22 104 34 Q96 32 90 28 Z" fill="${INK}"/><circle cx="82" cy="18" r="3" fill="${INK}" stroke="none"/>`,
  '🐳': `<path d="M8 76 C8 40 38 30 70 36 C92 40 104 54 104 68 C104 90 70 106 40 100 C20 96 8 88 8 76 Z" fill="#5aa2ff"/><path d="M92 62 Q110 54 112 30 Q100 40 86 44" fill="#5aa2ff"/><path d="M20 88 C46 100 82 98 100 72 C84 106 40 108 20 88 Z" fill="#cdeaff" stroke="none"/>
    <path d="M54 34 Q50 16 36 14 M54 34 Q60 16 74 14" fill="none" stroke="#7ec8ff" stroke-width="5"/>${eye(30, 66, 5)}${smile(22, 80, 5)}${cheek(36, 78, 4)}`,
  '🦀': `<path d="M20 74 Q4 66 8 46 M100 74 Q116 66 112 46 M28 90 L12 104 M40 98 L32 112 M80 98 L88 112 M92 90 L108 104" fill="none" stroke-width="5"/>
    <path d="M8 46 C-2 30 14 14 26 24 L22 36 L34 32 C40 44 22 56 8 46 Z" fill="#ff5a4f"/><path d="M112 46 C122 30 106 14 94 24 L98 36 L86 32 C80 44 98 56 112 46 Z" fill="#ff5a4f"/>
    <ellipse cx="60" cy="76" rx="38" ry="26" fill="#ff5a4f"/><path d="M46 52 V40 M74 52 V40" fill="none"/><circle cx="46" cy="36" r="8" fill="#fff"/><circle cx="74" cy="36" r="8" fill="#fff"/>${eye(46, 37, 4)}${eye(74, 37, 4)}${smile(60, 74, 9)}${cheek(36, 82, 5, '#ff9ec7')}${cheek(84, 82, 5, '#ff9ec7')}`,
};
Object.assign(PICTURES, ANIMALS);

// Everyday stickers: sky, flowers, food, things.
const around = (n, f) => Array.from({ length: n }, (_, i) => f((i * 360) / n)).join('');
const THINGS = {
  '⭐': `${star(60, 62, 56)}${eye(46, 62)}${eye(74, 62)}${smile(60, 74, 7)}${cheek(36, 74, 5)}${cheek(84, 74, 5)}`,
  '🌙': `<path d="M76 10 A50 50 0 1 0 110 84 A40 40 0 0 1 76 10 Z" fill="#ffd93d"/><path d="M40 62 Q46 56 52 62 M36 80 Q44 90 54 82" fill="none" stroke-width="3.5"/>${cheek(30, 76, 5)}${star(98, 30, 9)}`,
  '☀️': `${around(12, (a) => `<path d="M60 4 L68 24 H52 Z" fill="#ffb020" transform="rotate(${a} 60 62)"/>`)}<circle cx="60" cy="62" r="34" fill="#ffd93d"/>${eye(48, 58)}${eye(72, 58)}${smile(60, 70, 8)}${cheek(40, 72, 5, '#ff9a52')}${cheek(80, 72, 5, '#ff9a52')}`,
  '🌸': `${around(5, (a) => `<circle cx="60" cy="26" r="20" fill="#ff9ec7" transform="rotate(${a} 60 62)"/>`)}<circle cx="60" cy="62" r="20" fill="#ffd93d"/>${eye(53, 59, 3.5)}${eye(67, 59, 3.5)}${smile(60, 68, 5)}`,
  '🌻': `<path d="M60 72 V114" fill="none" stroke="${INK}" stroke-width="11"/><path d="M60 72 V114" fill="none" stroke="#4cb85c" stroke-width="5"/><path d="M60 100 Q84 92 90 78 Q70 80 60 100 Z" fill="#4cb85c"/>
    ${around(12, (a) => `<ellipse cx="60" cy="18" rx="9" ry="16" fill="#ffd93d" transform="rotate(${a} 60 46)"/>`)}<circle cx="60" cy="46" r="21" fill="#a8703a"/>${eye(53, 44, 3.5)}${eye(67, 44, 3.5)}${smile(60, 53, 5)}`,
  '🍓': `<path d="M60 112 C26 94 14 58 22 42 C34 24 86 24 98 42 C106 58 94 94 60 112 Z" fill="#ff5a4f"/><path d="M60 30 L50 14 L58 22 L60 8 L64 22 L72 12 L70 30 Z M38 36 L60 26 L82 36 L60 42 Z" fill="#4cb85c"/>
    <g fill="#ffd93d" stroke="none"><ellipse cx="42" cy="58" rx="2.5" ry="4"/><ellipse cx="78" cy="58" rx="2.5" ry="4"/><ellipse cx="60" cy="96" rx="2.5" ry="4"/><ellipse cx="46" cy="80" rx="2.5" ry="4"/><ellipse cx="74" cy="80" rx="2.5" ry="4"/></g>${eye(50, 66, 4.5)}${eye(70, 66, 4.5)}${smile(60, 74, 5)}`,
  '🍉': `<path d="M6 40 A54 54 0 0 0 114 40 Z" fill="#4cb85c"/><path d="M14 40 A46 46 0 0 0 106 40 Z" fill="#e6f5c8" stroke="none"/><path d="M20 40 A40 40 0 0 0 100 40 Z" fill="#ff5a6f"/>
    <g fill="${INK}" stroke="none"><ellipse cx="42" cy="56" rx="3" ry="5"/><ellipse cx="78" cy="56" rx="3" ry="5"/><ellipse cx="60" cy="48" rx="3" ry="5"/><ellipse cx="60" cy="78" rx="3" ry="5"/></g>${eye(46, 68, 4)}${eye(74, 68, 4)}${smile(60, 78, 4)}`,
  '🧁': `<path d="M24 60 L34 108 H86 L96 60 Z" fill="#ff9ec7"/><path d="M44 62 L48 106 M60 62 V106 M76 62 L72 106" fill="none" stroke-width="3" stroke-opacity=".6"/>
    <path d="M16 62 C8 44 30 40 34 34 C28 14 58 10 62 16 C72 6 100 18 86 36 C112 40 106 62 96 62 Z" fill="#fff3d6"/><circle cx="62" cy="12" r="8" fill="#ff5a4f"/><path d="M62 6 Q66 -2 72 0" fill="none" stroke-width="3"/>${eye(48, 48, 4.5)}${eye(76, 48, 4.5)}${smile(62, 54, 5)}`,
  '🍦': `<path d="M34 62 L60 116 L86 62 Z" fill="#f0c27a"/><path d="M42 76 L72 76 M48 90 L66 90 M44 64 L62 108 M76 64 L58 108" fill="none" stroke-width="3" stroke-opacity=".5"/>
    <circle cx="60" cy="52" r="28" fill="#ff9ec7"/><circle cx="60" cy="28" r="20" fill="#bdf3d4"/><circle cx="60" cy="10" r="7" fill="#ff5a4f"/>${eye(50, 52, 4.5)}${eye(70, 52, 4.5)}${smile(60, 60, 5)}`,
  '🍩': `<path d="M60 12 a48 48 0 1 0 0.01 0 Z M60 46 a14 14 0 1 1 -0.01 0 Z" fill="#e8a76a" fill-rule="evenodd"/>
    <path d="M60 20 C84 18 102 34 100 58 C98 84 78 102 58 100 C34 98 18 80 20 58 C22 34 38 22 60 20 Z M60 46 a14 14 0 1 1 -0.01 0 Z" fill="#ff9ec7" fill-rule="evenodd"/>
    <g stroke-width="4"><path d="M36 38 L44 32" stroke="#4dabf7"/><path d="M82 36 L88 44" stroke="#ffd93d"/><path d="M30 66 L38 70" stroke="#4cc97a"/><path d="M84 82 L78 88" stroke="#fff"/><path d="M52 90 L60 92" stroke="#ffd93d"/><path d="M76 60 L84 62" stroke="#4dabf7"/></g>`,
  '🎈': `<path d="M60 112 Q50 104 60 96 Q70 90 60 84" fill="none" stroke-width="3.5"/><path d="M60 6 C90 6 100 28 95 50 C91 68 73 82 60 82 C47 82 29 68 25 50 C20 28 30 6 60 6 Z" fill="#c9a8ff"/><path d="M60 80 L52 90 L68 90 Z" fill="#c9a8ff"/>
    <path d="M40 22 Q32 31 33 45" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="6"/>${eye(48, 46, 4.5)}${eye(72, 46, 4.5)}${smile(60, 58, 6)}${cheek(38, 58, 5)}${cheek(82, 58, 5)}`,
  '🎀': `<path d="M54 62 L8 30 V92 Z" fill="#ff6fa5"/><path d="M66 62 L112 30 V92 Z" fill="#ff6fa5"/><path d="M50 70 L34 112 L52 104 L58 80 Z M70 70 L86 112 L68 104 L62 80 Z" fill="#ff9ec7"/>
    <path d="M50 62 L18 42 M70 62 L102 42 M50 62 L18 80 M70 62 L102 80" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="3"/><circle cx="60" cy="62" r="15" fill="#ff9ec7"/><path d="M54 56 Q58 52 62 54" fill="none" stroke="#fff" stroke-width="3.5"/>`,
  '👑': `<path d="M12 88 L8 34 L38 56 L60 18 L82 56 L112 34 L108 88 Z" fill="#ffd93d"/><rect x="12" y="88" width="96" height="16" rx="5" fill="#ffb020"/><path d="M26 66 Q40 74 54 62" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="4"/>
    <circle cx="60" cy="72" r="7" fill="#ff5a4f"/><circle cx="34" cy="96" r="4" fill="#5aa2ff" stroke-width="2"/><circle cx="60" cy="96" r="4" fill="#4cc97a" stroke-width="2"/><circle cx="86" cy="96" r="4" fill="#5aa2ff" stroke-width="2"/><circle cx="8" cy="32" r="6" fill="#ff9ec7"/><circle cx="112" cy="32" r="6" fill="#ff9ec7"/><circle cx="60" cy="16" r="6" fill="#ff9ec7"/>`,
  '🚀': `<path d="M42 94 Q60 126 78 94 Z" fill="#ffb020"/><path d="M50 94 Q60 112 70 94 Z" fill="#ffe27a" stroke="none"/><path d="M40 62 L18 96 L42 88 Z M80 62 L102 96 L78 88 Z" fill="#ff5a4f"/>
    <path d="M60 6 C86 26 90 66 82 94 H38 C30 66 34 26 60 6 Z" fill="#eef3ff"/><path d="M60 6 C72 14 78 26 80 40 H40 C42 26 48 14 60 6 Z" fill="#ff5a4f"/><circle cx="60" cy="62" r="12" fill="#5aa2ff"/><circle cx="56" cy="58" r="4" fill="#fff" stroke="none"/>`,
  '🚒': `<path d="M10 52 H68 V92 H10 Z" fill="#ff5a4f"/><path d="M68 44 H98 L114 68 V92 H68 Z" fill="#ff5a4f"/><path d="M76 52 H94 L104 68 H76 Z" fill="#cdeaff"/><rect x="82" y="34" width="10" height="10" rx="3" fill="#ffd93d"/>
    <path d="M14 44 H62 M14 36 H62 M24 36 V44 M38 36 V44 M52 36 V44" fill="none" stroke-width="4" stroke="${INK}"/><rect x="14" y="62" width="50" height="8" rx="4" fill="#ffd93d" stroke="none"/>
    <circle cx="34" cy="96" r="13" fill="#4b5575"/><circle cx="90" cy="96" r="13" fill="#4b5575"/><circle cx="34" cy="96" r="5" fill="#cfd6e6" stroke-width="2.5"/><circle cx="90" cy="96" r="5" fill="#cfd6e6" stroke-width="2.5"/>`,
  '🎠': `<path d="M8 44 L60 10 L112 44 Z" fill="#ff6fa5"/><path d="M60 10 L40 44 H60 Z M60 10 L80 44 H100 Z" fill="#fff" stroke="none"/><path d="M8 44 L60 10 L112 44 Z" fill="none"/><path d="M60 10 V2 L74 6 L60 9" fill="#ffd93d" stroke-width="2.5"/>
    <path d="M24 44 V92 M60 44 V92 M96 44 V92" fill="none" stroke-width="5"/><path d="M24 44 V92 M60 44 V92 M96 44 V92" fill="none" stroke="#ffd93d" stroke-width="2" stroke-opacity=".9"/>
    <ellipse cx="60" cy="98" rx="52" ry="12" fill="#c9a8ff"/><circle cx="42" cy="70" r="9" fill="#fff"/><circle cx="78" cy="70" r="9" fill="#ffd93d"/><path d="M36 64 L42 58 L48 64 M72 64 L78 58 L84 64" fill="none" stroke-width="3"/>`,
  '🏰': `<path d="M20 112 V50 H36 V112 Z M84 112 V50 H100 V112 Z" fill="#ffb3d1"/><path d="M14 50 L28 22 L42 50 Z M78 50 L92 22 L106 50 Z" fill="#c9a8ff"/>
    <path d="M36 112 V58 H84 V112 Z" fill="#ffc9e0"/><path d="M42 58 L60 16 L78 58 Z" fill="#c9a8ff"/><path d="M48 112 V88 Q60 72 72 88 V112 Z" fill="#7a2e6e"/><circle cx="60" cy="50" r="6" fill="#ffd93d" stroke-width="3"/>
    <path d="M28 22 V8 L40 12 L28 16 M60 16 V2 L72 6 L60 10 M92 22 V8 L104 12 L92 16" fill="#ff5a4f" stroke-width="2.5"/><rect x="24" y="66" width="8" height="12" rx="4" fill="#5aa2ff" stroke-width="2.5"/><rect x="88" y="66" width="8" height="12" rx="4" fill="#5aa2ff" stroke-width="2.5"/>`,
};
Object.assign(PICTURES, THINGS);
PICTURES['🌈'] = PICTURES.myworld;

// Pets that hatch from the magic egg (also keyed by emoji). A grown-up pet gets sparkles when drawn with { stage: 2 }.
const PETS = {
  '🐣': `<path d="M60 18 Q56 6 48 8 M60 18 Q66 4 74 8" fill="none" stroke-width="4"/><circle cx="60" cy="56" r="38" fill="#ffe14d"/><path d="M52 62 H68 L60 74 Z" fill="#ff9f1a"/>${eye(46, 52, 5.5)}${eye(74, 52, 5.5)}${cheek(36, 64, 5, '#ff9a52')}${cheek(84, 64, 5, '#ff9a52')}
    <path d="M18 84 L30 76 L40 88 L50 76 L60 88 L70 76 L80 88 L90 76 L102 84 Q98 114 60 114 Q22 114 18 84 Z" fill="#fff"/>`,
  '🦔': `${[-80, -64, -48, -32, -16, 0, 16, 32, 48, 64, 80].map((r) => `<path d="M60 12 L70 40 H50 Z" fill="#6b4423" transform="rotate(${r} 60 74)"/>`).join('')}<ellipse cx="60" cy="72" rx="46" ry="36" fill="#8c5c33"/><path d="M28 62 Q60 20 92 62 Q92 100 60 104 Q28 100 28 62 Z" fill="#f8d9b0"/>
    ${eye(46, 66)}${eye(74, 66)}<ellipse cx="60" cy="82" rx="6" ry="4.5" fill="${INK}"/>${smile(60, 90, 6)}${cheek(38, 82, 5)}${cheek(82, 82, 5)}<circle cx="30" cy="44" r="9" fill="#8c5c33"/><circle cx="90" cy="44" r="9" fill="#8c5c33"/>`,
  '🦦': `<circle cx="28" cy="38" r="10" fill="#8f5d30"/><circle cx="92" cy="38" r="10" fill="#8f5d30"/><circle cx="60" cy="64" r="38" fill="#a8703a"/><ellipse cx="60" cy="80" rx="22" ry="17" fill="#f2d9b3"/><ellipse cx="60" cy="72" rx="8" ry="6" fill="${INK}"/>
    ${eye(44, 56)}${eye(76, 56)}${smile(60, 86, 6)}<path d="M30 80 H44 M32 88 L44 84 M90 80 H76 M88 88 L76 84" fill="none" stroke-width="2.5"/>`,
  '🐹': `<circle cx="30" cy="36" r="12" fill="#ffc477"/><circle cx="90" cy="36" r="12" fill="#ffc477"/><circle cx="30" cy="36" r="6" fill="#ffb3d1" stroke="none"/><circle cx="90" cy="36" r="6" fill="#ffb3d1" stroke="none"/>
    <ellipse cx="60" cy="70" rx="48" ry="38" fill="#ffc477"/><path d="M36 48 Q60 36 84 48 Q70 60 60 58 Q50 60 36 48 Z" fill="#fff" stroke="none"/><ellipse cx="60" cy="84" rx="22" ry="16" fill="#fff3e0" stroke-width="3"/>
    ${eye(44, 62)}${eye(76, 62)}<path d="M55 74 H65 L60 80 Z" fill="#ff7a9a" stroke-width="2.5"/><path d="M54 88 V96 H66 V88" fill="#fff" stroke-width="2.5"/>${cheek(28, 80, 7)}${cheek(92, 80, 7)}`,
  '🦥': `<ellipse cx="60" cy="66" rx="44" ry="38" fill="#c8a77a"/><path d="M26 56 Q40 44 52 62 Q40 76 28 70 Z M94 56 Q80 44 68 62 Q80 76 92 70 Z" fill="#7a5a3a"/><circle cx="42" cy="62" r="5" fill="${INK}" stroke="none"/><circle cx="78" cy="62" r="5" fill="${INK}" stroke="none"/>
    <circle cx="43" cy="60" r="1.8" fill="#fff" stroke="none"/><circle cx="79" cy="60" r="1.8" fill="#fff" stroke="none"/><ellipse cx="60" cy="76" rx="7" ry="5" fill="${INK}"/>${smile(60, 84, 9)}<path d="M30 112 Q60 96 90 112" fill="none" stroke="#7a5a3a" stroke-width="5"/>`,
  '🦜': `<path d="M44 26 Q40 6 54 10 Q56 0 62 10 Q72 4 72 22 Z" fill="#ff5a4f"/><circle cx="60" cy="54" r="34" fill="#4cc97a"/><path d="M92 58 Q112 70 100 100 Q84 84 84 66 Z" fill="#5aa2ff"/>
    <circle cx="46" cy="46" r="11" fill="#fff"/>${eye(48, 47, 5.5)}<path d="M62 50 Q94 48 88 78 Q70 74 60 62 Z" fill="#ffb020"/><path d="M66 70 Q76 72 84 68" fill="none" stroke-width="2.5"/>${cheek(40, 66, 5, '#ff9a52')}`,
  '🦢': `<ellipse cx="54" cy="94" rx="42" ry="20" fill="#f1f6ff"/><path d="M68 84 Q96 82 100 62" fill="none" stroke="none"/>${thick('M70 84 C96 84 98 50 78 44 C62 38 70 24 80 24', '#fff', 11)}
    <circle cx="82" cy="24" r="13" fill="#fff"/><path d="M92 20 L110 26 L92 32 Z" fill="#ffa526"/><path d="M76 20 Q82 16 90 20" fill="none" stroke-width="2.5"/>${eye(82, 22, 3.5)}<path d="M24 92 Q40 80 62 90 Q46 104 24 92 Z" fill="#eef3ff" stroke-width="3"/>`,
  '🦭': `<circle cx="60" cy="66" r="40" fill="#9db2c9"/><ellipse cx="60" cy="80" rx="26" ry="19" fill="#e3edf7"/><ellipse cx="60" cy="72" rx="9" ry="6.5" fill="${INK}"/>${eye(44, 56, 6.5)}${eye(76, 56, 6.5)}${smile(60, 86, 7)}
    <path d="M26 80 H42 M28 90 L42 85 M94 80 H78 M92 90 L78 85" fill="none" stroke-width="2.5"/><path d="M14 90 Q4 108 24 108 Z M106 90 Q116 108 96 108 Z" fill="#9db2c9"/>${cheek(34, 70, 4)}${cheek(86, 70, 4)}`,
  '🐿️': `<circle cx="34" cy="34" r="11" fill="#d9985a"/><circle cx="86" cy="34" r="11" fill="#d9985a"/><ellipse cx="60" cy="68" rx="42" ry="36" fill="#d9985a"/><path d="M60 34 V52 M46 38 L50 52 M74 38 L70 52" fill="none" stroke="${INK}" stroke-width="4"/>
    <ellipse cx="60" cy="82" rx="24" ry="17" fill="#fff0d4"/>${eye(44, 62)}${eye(76, 62)}<ellipse cx="60" cy="74" rx="6" ry="4.5" fill="${INK}"/><path d="M55 88 V98 H65 V88" fill="#fff" stroke-width="2.5"/>${cheek(30, 82, 6)}${cheek(90, 82, 6)}`,
  '🦘': `<ellipse cx="38" cy="22" rx="10" ry="22" fill="#d9a066" transform="rotate(-12 38 22)"/><ellipse cx="82" cy="22" rx="10" ry="22" fill="#d9a066" transform="rotate(12 82 22)"/>
    <ellipse cx="38" cy="22" rx="4.5" ry="15" fill="#ffb3d1" stroke="none" transform="rotate(-12 38 22)"/><ellipse cx="82" cy="22" rx="4.5" ry="15" fill="#ffb3d1" stroke="none" transform="rotate(12 82 22)"/>
    <ellipse cx="60" cy="70" rx="34" ry="38" fill="#d9a066"/><ellipse cx="60" cy="86" rx="18" ry="15" fill="#f7dfbd"/><ellipse cx="60" cy="78" rx="7" ry="5" fill="${INK}"/>${eye(46, 62)}${eye(74, 62)}${smile(60, 92, 6)}${cheek(34, 80, 5)}${cheek(86, 80, 5)}`,
  '🦕': `<ellipse cx="44" cy="92" rx="36" ry="20" fill="#7fd98a"/><path d="M10 98 Q0 108 4 112 Q22 108 26 98 Z" fill="#7fd98a"/><path d="M32 108 V116 H44 V108 M62 108 V116 H74 V108" fill="#7fd98a"/>
    ${thick('M58 84 C84 80 84 44 78 28', '#7fd98a', 13)}<circle cx="82" cy="22" r="15" fill="#7fd98a"/>${eye(88, 20, 4.5)}${smile(86, 30, 5)}${cheek(76, 28, 3.5)}<g fill="#4cb85c" stroke="none"><circle cx="30" cy="84" r="5"/><circle cx="50" cy="80" r="5"/><circle cx="44" cy="98" r="5"/></g>`,
  '🧜‍♀️': `<path d="M42 36 Q36 12 60 12 Q84 12 78 36 Q84 66 70 74 L50 74 Q36 66 42 36 Z" fill="#ff9a52"/><path d="M46 70 H74 Q80 94 62 102 Q44 94 46 70 Z" fill="#3fb7a6"/><path d="M62 98 L38 118 L62 110 L86 118 Z" fill="#5fd38d"/>
    <circle cx="60" cy="40" r="17" fill="#fde0c4"/>${eye(54, 40, 3.5)}${eye(66, 40, 3.5)}${smile(60, 47, 4)}${cheek(48, 46, 3.5)}${cheek(72, 46, 3.5)}<path d="M44 62 Q60 70 76 62 L74 74 H46 Z" fill="#ff9ec7"/>`,
  '🧚': `<ellipse cx="26" cy="56" rx="20" ry="30" fill="#bfe9ff" transform="rotate(-20 26 56)"/><ellipse cx="94" cy="56" rx="20" ry="30" fill="#bfe9ff" transform="rotate(20 94 56)"/>
    <path d="M60 60 L36 104 H84 Z" fill="#ff9ec7"/><path d="M50 104 V114 M70 104 V114" fill="none"/><circle cx="60" cy="40" r="19" fill="#fde0c4"/><path d="M40 40 Q38 16 60 16 Q82 16 80 40 Q70 28 60 28 Q50 28 40 40 Z" fill="#ffd93d"/><circle cx="60" cy="12" r="8" fill="#ffd93d"/>
    ${eye(53, 42, 3.5)}${eye(67, 42, 3.5)}${smile(60, 50, 4)}${cheek(47, 48, 3.5)}${cheek(73, 48, 3.5)}<path d="M84 70 L106 40" fill="none"/>${star(106, 34, 11)}`,
};
PETS['🐲'] = PICTURES['🐉'].replace(/#5fd38d/g, '#ff9a52').replace(/#bdf3d4/g, '#ffe3c2');
Object.assign(PICTURES, PETS);
const SPARKLES = `<g stroke="${INK}" stroke-width="2.5">${star(14, 22, 9)}${star(108, 16, 8, '#ff9ec7')}${star(112, 100, 7)}</g>`;

// Things she places in her world: decorations and the place icons.
const DECOR_ART = {
  '🌳': `<path d="M54 76 H66 V112 H54 Z" fill="#a8703a"/><path d="M60 8 C86 6 102 26 94 46 C108 58 98 84 76 80 H44 C22 84 12 58 26 46 C18 26 34 6 60 8 Z" fill="#4cb85c"/><circle cx="44" cy="44" r="5" fill="#ff5a4f" stroke-width="2.5"/><circle cx="76" cy="58" r="5" fill="#ff5a4f" stroke-width="2.5"/><circle cx="58" cy="30" r="5" fill="#ff5a4f" stroke-width="2.5"/>`,
  '🌲': `<path d="M54 92 H66 V114 H54 Z" fill="#a8703a"/><path d="M60 6 L90 44 H72 L98 76 H70 L106 100 H14 L50 76 H22 L48 44 H30 Z" fill="#2f9e5a"/><path d="M60 22 L46 44 M62 56 L48 76" fill="none" stroke="#7fd98a" stroke-width="4" stroke-opacity=".7"/>`,
  '🌴': `${thick('M58 112 C52 80 64 56 66 36', '#a8703a', 10)}<g fill="#4cb85c">${[-70, -35, 0, 35, 70].map((r) => `<path d="M66 36 Q66 6 90 14 Q76 18 70 36 Z" transform="rotate(${r} 66 36)"/>`).join('')}</g><circle cx="60" cy="42" r="6" fill="#8c5c33" stroke-width="3"/><circle cx="72" cy="44" r="6" fill="#8c5c33" stroke-width="3"/>`,
  '🍄': `<path d="M44 66 H76 L80 106 H40 Z" fill="#fff3d6"/><path d="M8 68 C8 26 112 26 112 68 Z" fill="#ff5a4f"/><circle cx="36" cy="52" r="8" fill="#fff" stroke-width="3"/><circle cx="66" cy="42" r="9" fill="#fff" stroke-width="3"/><circle cx="92" cy="56" r="7" fill="#fff" stroke-width="3"/>${eye(54, 88, 3.5)}${eye(66, 88, 3.5)}${smile(60, 96, 4)}`,
  '🌷': `<path d="M60 58 V112" fill="none" stroke-width="10"/><path d="M60 58 V112" fill="none" stroke="#4cb85c" stroke-width="5"/><path d="M60 100 Q92 98 96 68 Q66 72 60 100 Z" fill="#4cb85c"/><path d="M30 20 Q28 62 60 66 Q92 62 90 20 L74 36 L60 14 L46 36 Z" fill="#ff6fa5"/>`,
  '🌼': `${around(10, (a) => `<ellipse cx="60" cy="24" rx="10" ry="19" fill="#fff" transform="rotate(${a} 60 60)"/>`)}<circle cx="60" cy="60" r="19" fill="#ffd93d"/>${eye(54, 58, 3.5)}${eye(66, 58, 3.5)}${smile(60, 66, 5)}`,
  '🏠': `<path d="M16 54 H104 V108 H16 Z" fill="#fff3d6"/><path d="M6 58 L60 12 L114 58 Z" fill="#ff5a4f"/><rect x="48" y="72" width="24" height="36" rx="12" fill="#a8703a"/><rect x="22" y="66" width="20" height="20" rx="4" fill="#cdeaff"/><rect x="78" y="66" width="20" height="20" rx="4" fill="#cdeaff"/><path d="M84 28 V10 H96 V38" fill="#ff9a52"/>`,
  '⛲': `<path d="M54 30 V74 M66 30 V74" fill="none"/><path d="M60 14 Q30 24 20 52 M60 14 Q90 24 100 52" fill="none" stroke="#5aa2ff" stroke-width="6"/><path d="M10 78 H110 L100 104 H20 Z" fill="#c9d3e6"/><path d="M20 78 Q60 96 100 78 Z" fill="#7ec8ff" stroke-width="3"/><rect x="50" y="48" width="20" height="30" rx="5" fill="#c9d3e6"/>`,
  '🪁': `<path d="M60 8 L100 46 L60 92 L20 46 Z" fill="#ff6fa5"/><path d="M60 8 V92 M20 46 H100" fill="none" stroke-width="3"/><path d="M60 8 L100 46 H60 Z" fill="#ffd93d" stroke-width="3"/><path d="M60 92 Q40 100 56 106 Q76 112 60 118" fill="none" stroke-width="3.5"/><path d="M52 104 L46 98 L46 110 Z" fill="#5aa2ff" stroke-width="2.5"/>`,
  '🧸': `<circle cx="32" cy="22" r="11" fill="#c98a4b"/><circle cx="88" cy="22" r="11" fill="#c98a4b"/><circle cx="60" cy="38" r="28" fill="#c98a4b"/><ellipse cx="60" cy="90" rx="30" ry="24" fill="#c98a4b"/><ellipse cx="60" cy="94" rx="16" ry="14" fill="#f2d4a6" stroke="none"/><ellipse cx="60" cy="46" rx="12" ry="9" fill="#f2d4a6" stroke-width="3"/><ellipse cx="60" cy="42" rx="4" ry="3" fill="${INK}"/>${eye(48, 32, 3.5)}${eye(72, 32, 3.5)}<circle cx="34" cy="108" r="9" fill="#c98a4b"/><circle cx="86" cy="108" r="9" fill="#c98a4b"/>`,
  '⛺': `<path d="M6 104 L60 14 L114 104 Z" fill="#ff9a52"/><path d="M60 14 L40 104 H80 Z" fill="#ffd9a0" stroke-width="3"/><path d="M60 40 L48 104 H72 Z" fill="#7a2e6e"/><path d="M60 14 V4 L74 8 L60 12" fill="#ff5a4f" stroke-width="2.5"/>`,
  '🌵': `<path d="M44 108 V40 Q44 14 60 14 Q76 14 76 40 V108 Z" fill="#4cb85c"/><path d="M44 72 H26 Q16 72 16 60 V44 M76 62 H94 Q104 62 104 50 V34" fill="none" stroke="${INK}" stroke-width="18"/><path d="M44 72 H26 Q16 72 16 60 V44 M76 62 H94 Q104 62 104 50 V34" fill="none" stroke="#4cb85c" stroke-width="10"/><path d="M60 24 V100" fill="none" stroke="#7fd98a" stroke-width="3"/>${eye(54, 52, 3.5)}${eye(66, 52, 3.5)}${smile(60, 60, 4)}<circle cx="60" cy="12" r="7" fill="#ff6fa5" stroke-width="3"/>`,
  '🎡': `<path d="M60 60 L30 112 M60 60 L90 112" fill="none" stroke-width="6"/><circle cx="60" cy="56" r="42" fill="none" stroke-width="5"/><path d="M60 14 V98 M18 56 H102 M30 26 L90 86 M90 26 L30 86" fill="none" stroke-width="3"/>
    <circle cx="60" cy="14" r="8" fill="#ff6fa5" stroke-width="3"/><circle cx="102" cy="56" r="8" fill="#ffd93d" stroke-width="3"/><circle cx="60" cy="98" r="8" fill="#4cc97a" stroke-width="3"/><circle cx="18" cy="56" r="8" fill="#5aa2ff" stroke-width="3"/><circle cx="60" cy="56" r="7" fill="#fff" stroke-width="3"/>`,
  '⛱️': `<path d="M62 40 L50 112" fill="none" stroke-width="6"/><path d="M6 52 C6 14 114 14 114 52 Z" fill="#ff5a4f"/><path d="M60 22 L36 52 M60 22 L84 52" fill="none" stroke="#fff" stroke-width="10" stroke-opacity=".9"/><path d="M6 52 C6 14 114 14 114 52 Z" fill="none"/><ellipse cx="60" cy="112" rx="40" ry="5" fill="#f2d9a0" stroke-width="3"/>`,
  '⛄': `<circle cx="60" cy="86" r="28" fill="#fff"/><circle cx="60" cy="42" r="21" fill="#fff"/><path d="M42 24 H78 V10 H42 Z M36 26 H84" fill="#3a3a6e" stroke-width="4"/><path d="M42 62 Q60 72 78 62 L78 72 Q60 82 42 72 Z" fill="#ff5a4f"/>${eye(52, 40, 3.5)}${eye(68, 40, 3.5)}<path d="M60 46 L76 50 L60 52 Z" fill="#ff9a52" stroke-width="2.5"/><circle cx="60" cy="88" r="3" fill="${INK}" stroke="none"/><circle cx="60" cy="100" r="3" fill="${INK}" stroke="none"/>`,
  '🍭': `<path d="M60 70 V114" fill="none" stroke-width="6"/><circle cx="60" cy="44" r="36" fill="#ff9ec7"/><path d="M60 44 m0 -26 a26 26 0 0 1 0 52 a16 16 0 0 1 0 -32 a8 8 0 0 1 0 16" fill="none" stroke="#fff" stroke-width="7"/><circle cx="60" cy="44" r="36" fill="none"/>`,
};
Object.assign(PICTURES, DECOR_ART);

// Print & Color tiles, keyed 'print-<sheet id>'. The practice pages reuse the matching game picture.
const PRINT_ART = {
  'print-p-math': PICTURES.addsub, 'print-p-compare': PICTURES.compare, 'print-p-sight': PICTURES.sight,
  'print-p-spell': PICTURES.spell, 'print-p-match': PICTURES.read, 'print-p-weight': PICTURES.weight,
  // Color by Number: a paint palette with numbered dabs.
  'print-number': `<path d="M60 14 C28 14 10 36 12 62 C14 90 40 106 64 104 C76 103 74 92 68 88 C62 83 66 74 78 74 H92 C104 74 110 66 108 54 C104 30 86 14 60 14 Z" fill="#fff3d6"/>
    <circle cx="36" cy="48" r="9" fill="#ff6fa5"/><circle cx="58" cy="34" r="9" fill="#ffd93d"/><circle cx="82" cy="40" r="9" fill="#4cc97a"/><circle cx="34" cy="76" r="9" fill="#5aa2ff"/>
    <text x="36" y="53" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">1</text><text x="58" y="39" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">2</text><text x="82" y="45" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">3</text><text x="34" y="81" text-anchor="middle" font-size="13" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">4</text>`,
  // Color by Word: a crayon and a word.
  'print-word': `<g transform="rotate(-35 60 60)"><rect x="40" y="10" width="40" height="78" rx="6" fill="#ff6fa5"/><path d="M40 34 H80 M40 62 H80" fill="none"/><path d="M40 88 L60 112 L80 88 Z" fill="#ffd0e3"/><path d="M54 100 L60 112 L66 100 Z" fill="#ff6fa5"/></g>
    <rect x="62" y="16" width="52" height="26" rx="9" fill="#fff"/><text x="88" y="35" text-anchor="middle" font-size="17" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">red</text>`,
  // Color by Sum: a big plus sign with a sparkle.
  'print-sum': `<rect x="14" y="14" width="92" height="92" rx="24" fill="#fff"/><path d="M60 34 V86 M34 60 H86" fill="none" stroke="#4cc97a" stroke-width="16" stroke-linecap="round"/><path d="M60 34 V86 M34 60 H86" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="1 9" stroke-linecap="round"/>${star(98, 24, 11)}`,
  // Mazes: a little mouse at the end of a path, with cheese.
  'print-maze': `<rect x="12" y="12" width="96" height="96" rx="14" fill="#fff"/><path d="M12 36 H70 M42 60 H108 M12 84 H72 M42 36 V60 M72 60 V84" fill="none" stroke-width="5" stroke-linecap="round"/>
    <path d="M78 74 L104 94 V100 H78 Z" fill="#ffd93d"/><circle cx="90" cy="92" r="2.5" fill="#f0b400" stroke="none"/><circle cx="98" cy="96" r="2" fill="#f0b400" stroke="none"/>
    <circle cx="22" cy="24" r="8" fill="#c9c3dc"/><circle cx="14" cy="16" r="5" fill="#ffc2dd"/><circle cx="30" cy="16" r="5" fill="#ffc2dd"/>${eye(20, 23, 2.4)}${eye(26, 23, 2.4)}`,
  // Word Search: a magnifying glass over letters.
  'print-words': `<rect x="10" y="12" width="76" height="76" rx="12" fill="#fff"/>
    <text x="26" y="40" font-size="20" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">C A</text><text x="26" y="66" font-size="20" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">T O</text>
    <circle cx="74" cy="70" r="24" fill="#d9f2ff" fill-opacity=".85"/><path d="M92 88 L110 108" stroke-width="11" stroke-linecap="round"/><path d="M92 88 L110 108" stroke="#ff9f43" stroke-width="5" stroke-linecap="round"/>`,
  // Dot to Dot: numbered dots joined into a star.
  'print-dots': `<path d="M60 12 L74 48 L112 50 L82 74 L92 110 L60 90 L28 110 L38 74 L8 50 L46 48 Z" fill="#fff3a8" fill-opacity=".7" stroke-dasharray="6 7"/>
    <circle cx="60" cy="12" r="8" fill="#ff6fa5"/><circle cx="112" cy="50" r="8" fill="#5aa2ff"/><circle cx="92" cy="110" r="8" fill="#4cc97a"/><circle cx="28" cy="110" r="8" fill="#ffb020"/><circle cx="8" cy="50" r="8" fill="#b47cff"/>
    <text x="60" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">1</text><text x="112" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">2</text><text x="92" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">3</text><text x="28" y="114" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">4</text><text x="8" y="54" text-anchor="middle" font-size="11" font-weight="700" fill="${INK}" stroke="none" style="font-family:inherit">5</text>`,
};
Object.assign(PICTURES, PRINT_ART);
PICTURES['🏖️'] = PICTURES['⛱️'];

export const hasArt = (id) => id in PICTURES;

/** A picture for `id`, or null. Decorative: the button around it carries the label. */
export function art(id, { stage } = {}) {
  const body = PICTURES[id];
  if (!body) return null;
  const span = document.createElement('span');
  span.className = `art art-${id}`;
  span.setAttribute('aria-hidden', 'true');
  span.innerHTML = `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${body}${stage === 2 ? SPARKLES : ''}</svg>`;
  return span;
}
