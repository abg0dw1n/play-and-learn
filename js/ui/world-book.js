// The Book tab of My World: the Wonder Book. Overall progress, then Stickers (collections), Rare finds and Secrets.
import { art } from './art.js';
import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { speak } from '../core/voice.js';
import { sfx } from '../core/sfx.js';
import { owned, RARE } from '../core/stickers.js';
import { SETS, setCount } from '../world/data.js';
import { SECRETS, foundSecrets } from '../world/secrets.js';
import { NAMES } from '../world/names.js';
import { wonders } from '../world/wonders.js';

let view = 'stickers'; // remembered while the page stays open

const wiggle = (node) => { node.classList.remove('wiggle'); void node.offsetWidth; node.classList.add('wiggle'); };

/** Draws the tab into host. */
export function renderBook(host) {
  const have = owned();
  const st = () => store.get();
  const w = wonders();

  const header = el('div', { class: 'panel wonder-panel' },
    el('h3', {}, `📖 Wonder Book  ${w.found} / ${w.total}`),
    el('div', { class: 'bar' }, el('i', { style: { width: `${Math.round((w.found / w.total) * 100)}%` } })),
    el('div', { class: 'wonder-parts' }, w.parts.map((p) => el('span', { class: `wonder-chip${p.found === p.total ? ' full' : ''}`, title: p.label }, `${p.icon} ${p.found}/${p.total}`))));

  const sticker = (e, got, extra = '') => {
    const c = el('button', { class: `sticker${got ? '' : ' locked'}${(st().shinies || []).includes(e) ? ' shiny' : ''}${extra}`, 'aria-label': got ? NAMES[e] : 'Not found yet' }, art(e) || e);
    c.addEventListener('click', () => { if (got) { wiggle(c); sfx.tap(); speak(NAMES[e] || e); } else { sfx.tap(); speak('Play a game to find this one!'); } });
    return c;
  };
  const collections = () => el('div', {}, SETS.map((set) => {
    const n = setCount(set, have);
    const done = n === set.members.length;
    return el('div', { class: `set${done ? ' done' : ''}` },
      el('div', { class: 'set-head' }, el('span', {}, set.icon), el('span', {}, set.name), el('div', { class: 'bar' }, el('i', { style: { width: `${(n / 5) * 100}%` } })), el('span', {}, `${n}/5`)),
      el('div', { class: 'set-row' }, ...set.members.map((e) => sticker(e, have.includes(e))),
        el('button', { class: 'sticker bonus', 'aria-label': done ? set.bonus.name : 'Finish the set for a surprise' }, done ? set.bonus.emoji : '🎁')));
  }));

  const rare = () => {
    const hint = el('p', { class: 'rare-hint', role: 'status' }, 'Rare stickers are hard to find! Tap a ❓ for a hint.');
    const grid = el('div', { class: 'sticker-grid rare-grid' }, RARE.map((r) => {
      const got = have.includes(r.emoji);
      const cell = el('button', { class: `sticker ${r.rarity}${got ? '' : ' mystery'}`, 'aria-label': got ? `${r.name}, ${r.rarity} sticker` : `A ${r.rarity} sticker not found yet` }, got ? (art(r.emoji) || r.emoji) : [art(r.emoji), el('span', { class: 'mystery-mark', 'aria-hidden': 'true' }, '❓')]);
      cell.addEventListener('click', () => {
        hint.textContent = got ? `${r.emoji} ${r.name}: ${r.hint}` : `Hint: ${r.hint}`;
        if (got) { wiggle(cell); sfx.tap(); speak(NAMES[r.emoji] || r.emoji); } else { sfx.tap(); speak(`This is ${r.rarity === 'legendary' ? 'a legendary' : 'a rare'} sticker. Can you find it?`); }
      });
      return cell;
    }));
    return el('div', {}, hint, grid);
  };

  const secrets = () => {
    const found = foundSecrets();
    const note = el('p', { class: 'bar-note' }, 'Tap a ❓ for a clue!');
    return el('div', { class: 'panel secret-panel' }, el('h3', {}, `🤫 Secrets  ${found.length} / ${SECRETS.length}`),
      el('div', { class: 'secret-row' }, SECRETS.map((x) => {
        const got = found.includes(x.id);
        const b = el('button', { class: `secret-btn${got ? ' found' : ' locked'}`, 'aria-label': got ? x.name : 'Secret not found yet' }, got ? x.icon : '❓');
        b.addEventListener('click', () => { sfx.tap(); note.textContent = got ? `${x.icon} ${x.name}` : `Clue: ${x.hint}`; speak(got ? x.name : x.hint); });
        return b;
      })), note);
  };

  const VIEWS = [
    { id: 'stickers', label: '🧸 Stickers', draw: collections },
    { id: 'rare', label: '✨ Rare', draw: rare },
    { id: 'secrets', label: '🤫 Secrets', draw: secrets },
  ];
  const body = el('div', { class: 'book-body' });
  const seg = el('div', { class: 'seg', role: 'tablist' });
  const show = (id) => {
    view = id;
    seg.replaceChildren(...VIEWS.map((v) => {
      const b = el('button', { class: `seg-btn${v.id === id ? ' on' : ''}`, role: 'tab', 'aria-selected': v.id === id ? 'true' : 'false' }, v.label);
      b.addEventListener('click', () => { if (v.id !== view) { sfx.tap(); show(v.id); } });
      return b;
    }));
    body.replaceChildren(VIEWS.find((v) => v.id === id).draw());
  };
  host.replaceChildren(header, seg, body);
  show(VIEWS.some((v) => v.id === view) ? view : 'stickers');
}
