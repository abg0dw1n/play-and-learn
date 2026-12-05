// The Pets tab of My World: the magic egg nursery, her pets (feed them, play with them, watch them grow up),
// creatures still waiting to hatch, and Pip's closet.
import { el } from '../core/util.js';
import { art as draw } from './art.js';
import { store } from '../core/store.js';
import { speak } from '../core/voice.js';
import { sfx } from '../core/sfx.js';
import { burstAt } from '../core/confetti.js';
import { guide, applyHat, CHARACTERS } from '../core/guide.js';
import { HATS, HATCHLINGS, LEGENDARY_HATCHLINGS, eggState, hatchEgg, findSecret, hatsOwned } from '../world/secrets.js';
import { petsOwned, feed, play, fetchGift } from '../world/pets.js';
import { behaviorOf } from '../world/data.js';
import { eggSvg, cracksFor } from '../world/egg.js';
import { hatchCeremony, celebrateGrow, celebrateSecrets } from '../world/celebrate.js';

export const eggLine = (left) => `Play ${left} more ${left === 1 ? 'game' : 'games'} to hatch your egg!`;
// Spoken lines (plain strings so tools/collect-lines.mjs can record them).
export const NO_TREATS_LINE = 'Finish a game to get a treat!';
export const YUM_LINE = 'Yum!';
export const GIFT_LINE = 'Your pet found a gift for you!';

const REACTIONS = ['jump', 'spin', 'grow', 'shake', 'zoom', 'wiggle'];
const react = (node, how) => { REACTIONS.forEach((c) => node.classList.remove(`tap-${c}`)); void node.offsetWidth; node.classList.add(`tap-${how}`); };
/** A little heart (or other symbol) floats up from a spot on the screen. */
function floatUp(near, symbol = '❤️') {
  const r = near.getBoundingClientRect();
  const h = el('span', { class: 'float-heart', style: { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 3}px` } }, symbol);
  document.body.append(h);
  setTimeout(() => h.remove(), 1300);
}

/** Draws the tab into host. refresh() redraws it (after anything changes). */
export function renderPets(host, { refresh }) {
  const st = () => store.get();
  const treats = () => st().treats || 0;
  const note = el('p', { class: 'bar-note pet-note', role: 'status' }, '');
  const say = (t, speech = t) => { note.textContent = t; if (speech) speak(speech); };
  const later = (fn, ms = 700) => setTimeout(() => host.isConnected && fn(), ms);

  const treatBar = () => el('div', { class: 'panel treat-bar' },
    el('span', { class: 'treat-num' }, `🍎 ${treats()}`),
    el('span', {}, treats() ? 'treats to feed your pets' : 'Finish a game to get treats!'));

  // ---- the egg ----
  const eggPanel = () => {
    const e = eggState();
    if (e.done) return el('div', { class: 'panel egg-panel' }, el('h3', {}, '🥚 Magic egg'), el('p', {}, 'All your eggs have hatched! 🎉'));
    const art = el('span', { class: 'egg-art' });
    art.innerHTML = eggSvg({ golden: e.golden, cracks: e.ready ? 4 : cracksFor(e.n) });
    const btn = el('button', { class: `egg-btn${e.golden ? ' golden' : ''}${e.ready ? ' ready' : ''}`, 'aria-label': e.ready ? 'Tap the egg to hatch it' : 'Your magic egg' }, art);
    btn.addEventListener('click', () => {
      if (!e.ready) {
        sfx.critter('crack'); react(btn, 'wiggle');
        say(eggLine(e.need - e.n), eggLine(e.need - e.n));
        return;
      }
      // The ceremony does the real hatching on its last tap, so leaving early loses nothing.
      hatchCeremony({ golden: e.golden, hatch: () => hatchEgg(), onDone: () => celebrateSecrets(findSecret('hatch'), refresh) });
    });
    return el('div', { class: 'panel egg-panel' }, el('h3', {}, e.golden ? '🌟 Golden magic egg' : '🥚 Magic egg'), btn,
      el('div', { class: 'egg-dots' }, Array.from({ length: e.need }, (_, i) => el('span', { class: i < e.n ? 'on' : '' }, '⭐'))),
      el('p', { class: 'bar-note' }, e.ready ? 'It is ready! Tap the egg!' : `Finish ${e.need - e.n} more ${e.need - e.n === 1 ? 'game' : 'games'} to hatch it.`));
  };

  // ---- pets ----
  const petCard = (p) => {
    const emo = el('span', { class: `pet-emo pet-s${p.stage}` }, draw(p.emoji, { stage: p.stage }) || p.emoji);
    const face = el('button', { class: 'pet-face', 'aria-label': `${p.name}, ${p.stageName}` }, emo);
    const beh = behaviorOf(p.emoji);
    face.addEventListener('click', () => { react(emo, beh.tap); sfx.critter(beh.sound); floatUp(face); speak(p.name); });

    const grewOr = (r) => { if (r.grew) later(() => celebrateGrow(r.pet, refresh), 500); else later(refresh); };
    const feedBtn = el('button', { class: `pet-act${treats() ? '' : ' dim'}`, 'aria-label': `Feed ${p.name}` }, '🍎', el('small', {}, String(treats())));
    feedBtn.addEventListener('click', () => {
      const r = feed(p.emoji);
      if (!r.ok) { sfx.tap(); react(emo, 'shake'); say(NO_TREATS_LINE); return; }
      sfx.critter(beh.sound); react(emo, beh.tap); floatUp(face); floatUp(emo, '🍎'); say(YUM_LINE);
      grewOr(r);
    });
    const playBtn = el('button', { class: `pet-act${p.playReady ? '' : ' dim'}`, 'aria-label': `Play with ${p.name}` }, p.playReady ? '🎾' : '💤', el('small', {}, p.playReady ? 'play' : 'rest'));
    playBtn.addEventListener('click', () => {
      const r = play(p.emoji);
      if (!r.ok) { sfx.tap(); react(emo, 'wiggle'); say('Your pet is resting for a little while.', ''); return; }
      sfx.critter(beh.sound); react(emo, beh.tap); floatUp(face);
      grewOr(r);
    });
    const actions = [feedBtn, playBtn];
    if (p.stage === 2) {
      const giftBtn = el('button', { class: `pet-act${p.giftReady ? ' has' : ' dim'}`, 'aria-label': p.giftReady ? `${p.name} has a gift` : 'Gift tomorrow' }, p.giftReady ? '🎁' : '✅', el('small', {}, p.giftReady ? 'gift!' : 'tomorrow'));
      giftBtn.addEventListener('click', () => {
        if (!fetchGift(p.emoji).ok) { sfx.tap(); say('Come back tomorrow for another gift!', ''); return; }
        sfx.critter('sparkle'); burstAt(face, 40); say('🎁 +1 gift box! Open it on the Today page.', GIFT_LINE);
        later(refresh, 1200);
      });
      actions.push(giftBtn);
    }
    return el('div', { class: `pet-card stage-${p.stage}${p.legendary ? ' legendary' : ''}` },
      face,
      el('div', { class: 'pet-name' }, p.name),
      el('div', { class: 'pet-stage' }, p.stage === 0 ? '🍼 baby' : p.stage === 1 ? '🌱 young' : '👑 grown-up'),
      el('div', { class: 'bar' }, el('i', { style: { width: `${p.pct}%` } })),
      el('div', { class: 'pet-hearts' }, p.stage === 2 ? `❤️ ${p.hearts}` : `❤️ ${p.left} more to grow`),
      el('div', { class: 'pet-actions' }, ...actions));
  };

  const petsPanel = () => {
    const mine = petsOwned();
    const hatched = new Set(mine.map((p) => p.emoji));
    const waiting = [...HATCHLINGS, ...LEGENDARY_HATCHLINGS].filter((c) => !hatched.has(c.emoji));
    const total = HATCHLINGS.length + LEGENDARY_HATCHLINGS.length;
    return el('div', { class: 'panel' }, el('h3', {}, `🐾 My pets  ${mine.length} / ${total}`),
      mine.length ? el('div', { class: 'pet-grid' }, mine.map(petCard))
        : el('p', { class: 'bar-note' }, 'Finish games to warm your egg. A baby pet will hatch!'),
      waiting.length ? el('h3', { class: 'pet-wait-title' }, 'Still to hatch') : null,
      waiting.length ? el('div', { class: 'pet-silhouettes' }, waiting.map((c) => {
        const legend = LEGENDARY_HATCHLINGS.some((l) => l.emoji === c.emoji);
        const b = el('button', { class: `silhouette${legend ? ' legendary' : ''}`, 'aria-label': legend ? 'A legendary friend, not hatched yet' : 'A friend not hatched yet' }, el('span', { class: 'sil-emo' }, draw(c.emoji) || c.emoji));
        b.addEventListener('click', () => {
          sfx.tap();
          const t = legend ? 'A legendary friend! It hatches from a golden egg.' : 'A new friend is waiting in the magic egg!';
          say(t, '');
        });
        return b;
      })) : null);
  };

  // ---- Pip's closet ----
  const closet = () => {
    const mine = hatsOwned();
    const wear = (id, name) => {
      store.set({ hat: id }); sfx.yes();
      document.querySelectorAll('.guide').forEach((g) => applyHat(g, id));
      speak(name); host.querySelectorAll('.wear-btn').forEach((b) => b.classList.toggle('on', b.dataset.hat === String(id)));
    };
    const btn = (id, emoji, name) => {
      const b = el('button', { class: `wear-btn${st().hat === id ? ' on' : ''}`, 'aria-label': name, 'data-hat': String(id) }, emoji);
      b.addEventListener('click', () => wear(id, name));
      return b;
    };
    const pick = (c) => {
      const b = el('button', { class: `char-pick${st().character === c.id ? ' on' : ''}`, 'aria-label': c.name }, guide('happy', 52, '', c.id));
      b.addEventListener('click', () => { if (st().character === c.id) return; store.set({ character: c.id }); sfx.yes(); speak(c.name); refresh(); });
      return b;
    };
    return el('div', { class: 'panel' }, el('h3', {}, '🐾 Pick your Pip'), el('div', { class: 'char-row' }, CHARACTERS.map(pick)),
      el('h3', {}, `👗 Pip's wardrobe  ${mine.length} / ${HATS.length}`),
      el('div', { class: 'wear-row' }, btn(null, '🙂', 'No hat'), mine.map((h) => btn(h.id, h.emoji, h.name)),
        HATS.filter((h) => !mine.includes(h)).map(() => {
          const b = el('button', { class: 'wear-btn locked', 'aria-label': 'Not found yet' }, '❓');
          b.addEventListener('click', () => { sfx.tap(); speak('Find more secrets for Pip to wear!'); });
          return b;
        })));
  };

  host.replaceChildren(treatBar(), eggPanel(), note, petsPanel(), closet());
}
