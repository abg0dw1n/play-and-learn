// The magic egg, drawn as SVG so it can show a few more cracks with every game she plays, then burst open.
// 8 cracks in all: games 1-4 add the first four; the hatching ceremony adds the other four, one per tap.
export const CRACKS = 8;

// Each crack is a zigzag across the shell.
const CRACK_PATHS = [
  'M50 30 L44 42 L52 50',
  'M70 50 L62 60 L70 68',
  'M27 62 L38 70 L30 80',
  'M50 72 L58 84 L48 92 L56 102',
  'M18 90 L31 94 L27 106',
  'M82 86 L70 94 L76 106',
  'M40 22 L50 36 L40 48 L50 58',
  'M62 28 L56 44 L67 52 L58 68',
];

/** The egg as an SVG string. cracks: how many cracks show (0 to 8). */
export function eggSvg({ golden = false, cracks = 0 } = {}) {
  const paths = CRACK_PATHS.map((d, i) => `<path class="crack${i < cracks ? ' on' : ''}" d="${d}"/>`).join('');
  const spots = golden
    ? '<circle cx="34" cy="48" r="4" fill="#fff6a8"/><circle cx="68" cy="40" r="3" fill="#fff6a8"/><circle cx="60" cy="96" r="5" fill="#fff6a8"/><circle cx="30" cy="94" r="3" fill="#fff6a8"/>'
    : '<circle cx="34" cy="50" r="7" fill="#ffb3c7"/><circle cx="66" cy="44" r="5" fill="#a9d8ff"/><circle cx="62" cy="96" r="8" fill="#c8f0b5"/><circle cx="30" cy="92" r="5" fill="#ffe08a"/><circle cx="48" cy="76" r="4" fill="#d9c2ff"/>';
  return `<svg class="egg-svg${golden ? ' golden' : ''}" viewBox="0 0 100 130" role="img" aria-hidden="true" focusable="false">`
    + `<defs><radialGradient id="eggFill" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fffdf2"/><stop offset="1" stop-color="#ffe2b0"/></radialGradient>`
    + `<radialGradient id="eggGold" cx="38%" cy="30%" r="80%"><stop offset="0" stop-color="#fff7b0"/><stop offset=".6" stop-color="#ffd23f"/><stop offset="1" stop-color="#f0a30a"/></radialGradient></defs>`
    + `<path d="M50 6 C78 6 94 52 94 82 C94 110 74 124 50 124 C26 124 6 110 6 82 C6 52 22 6 50 6 Z" fill="url(#${golden ? 'eggGold' : 'eggFill'})" stroke="${golden ? '#d98e00' : '#e2b66a'}" stroke-width="3"/>`
    + `${spots}<ellipse cx="36" cy="30" rx="8" ry="14" fill="#fff" opacity=".45" transform="rotate(-25 36 30)"/>${paths}</svg>`;
}

/** Shows exactly n cracks on an egg that is already on the page. */
export function setCracks(root, n) {
  root.querySelectorAll('.crack').forEach((c, i) => c.classList.toggle('on', i < n));
}

/** Cracks to show on the nursery egg after n finished games (the ceremony adds the rest). */
export const cracksFor = (warm) => Math.max(0, Math.min(4, warm));
