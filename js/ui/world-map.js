// The travel map on the World tab: each place is an island, a dotted path joins them, and Pip hops to the one she picks.
import { art } from './art.js';
import { el } from '../core/util.js';
import { guide } from '../core/guide.js';
import { SCENES } from '../world/data.js';

// Where each island sits on the map (percent of the map's width and height), zig-zagging left to right.
export const SPOTS = { meadow: [12, 66], beach: [31, 34], space: [50, 66], snow: [69, 34], candy: [88, 66] };

/** Returns { node, go(sceneId) }. onGo(scene, isOpen) runs when an island is tapped. */
export function buildMap({ sceneId, total, residents, character, onGo }) {
  const pts = SCENES.map((s) => SPOTS[s.id]);
  const path = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  const svg = `<svg class="map-path" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${path}" fill="none" stroke="rgba(58,42,94,.35)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="0.1 3.4" vector-effect="non-scaling-stroke"/></svg>`;
  const wrap = el('div', { class: 'map-wrap' });
  wrap.innerHTML = svg;
  const pip = el('div', { class: 'map-pip', 'aria-hidden': 'true' }, guide('happy', 44, '', character));
  const islands = new Map();
  const put = (id) => { const [x, y] = SPOTS[id]; pip.style.left = `${x}%`; pip.style.top = `${y}%`; };

  for (const s of SCENES) {
    const isOpen = total >= s.at;
    const n = residents[s.id] || 0;
    const [x, y] = SPOTS[s.id];
    const b = el('button', {
      class: `island island-${s.id}${isOpen ? '' : ' locked'}${s.id === sceneId ? ' on' : ''}`,
      style: { left: `${x}%`, top: `${y}%` },
      'aria-label': isOpen ? `${s.name}, ${n} friends live here` : `${s.name}, locked until ${s.at} stickers`,
    },
    el('span', { class: 'isle' }, isOpen ? (art(s.icon) || s.icon) : '🔒'),
    el('small', {}, isOpen ? s.name : `${s.at} stickers`),
    isOpen && n ? el('i', { class: 'isle-count', 'aria-hidden': 'true' }, String(n)) : null);
    b.addEventListener('click', () => onGo(s, isOpen));
    islands.set(s.id, b);
    wrap.append(b);
  }
  wrap.append(pip);
  put(sceneId);

  return {
    node: wrap,
    go(id) {
      for (const [k, b] of islands) b.classList.toggle('on', k === id);
      pip.classList.remove('hopping'); void pip.offsetWidth; pip.classList.add('hopping');
      put(id);
    },
  };
}
