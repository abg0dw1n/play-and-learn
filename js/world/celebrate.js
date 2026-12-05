// Big full-screen moments: a secret found, an egg hatching, a pet growing up.
import { el } from '../core/util.js';
import { art } from '../ui/art.js';
import { sfx } from '../core/sfx.js';
import { speak } from '../core/voice.js';
import { burst } from '../core/confetti.js';
import { hatById, powerById, TREASURES, rewardLine } from './secrets.js';
import { eggSvg, setCracks } from './egg.js';
import { STAGES } from './pets.js';

const rewardOf = (s) => {
  const r = s.reward;
  if (r.hat) { const h = hatById(r.hat); return [h.emoji, `Pip can wear it!`]; }
  if (r.power) { const p = powerById(r.power); return [p.emoji, `New magic: ${p.name}`]; }
  const t = TREASURES.find((x) => x.emoji === r.treasure); return [t.emoji, `A ${t.name} for your world`];
};

function overlay(build, onDone) {
  const o = el('div', { class: 'secret-overlay', role: 'dialog' });
  const card = el('div', { class: 'secret-card' });
  o.append(card); document.body.append(o);
  const close = () => { o.remove(); onDone?.(); };
  build(card, close);
}

/** Shows each newly found secret in turn, then calls onDone. */
export function celebrateSecrets(list, onDone) {
  if (!list.length) { onDone?.(); return; }
  const [s, ...rest] = list;
  overlay((card, close) => {
    const [icon, text] = rewardOf(s);
    const all = s.id === 'all';
    card.append(
      el('div', { class: 'secret-badge' }, all ? '👑 YOU FOUND EVERY SECRET! 👑' : '🤫 SECRET FOUND! 🤫'),
      el('div', { class: 'secret-icon' }, s.icon),
      el('div', { class: 'secret-name' }, s.name),
      el('div', { class: 'secret-reward' }, el('span', { class: 'big' }, icon), el('span', {}, text)),
      el('div', {}, el('button', { class: 'big-btn again', onclick: close }, '✨ Yay!')));
    sfx.fanfare(); burst({ count: all ? 320 : 200 });
    speak([all ? 'You found every secret! You are the secret keeper!' : 'You found a secret!', rewardLine(s)]);
  }, () => celebrateSecrets(rest, onDone));
}

// Spoken lines (kept here as plain strings so tools/collect-lines.mjs can record them).
export const HATCH_PROMPT = 'Tap the egg to help it hatch!';
export const GROW_PROMPT = 'Feed it treats to help it grow!';
export const GREW_LINE = 'Look how big!';
export const GROWN_LINE = "It's all grown up!";
export const HATCH_TAPS = 5;
const withA = (n) => `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`;

/** The egg hatching, one tap at a time: each tap adds a crack, a wobble and a rising sound; the last tap bursts it open
 *  and the creature (a baby) pops out. hatch() does the real hatching and returns the creature, or null. */
export function hatchCeremony({ golden, hatch, onDone }) {
  overlay((card, close) => {
    card.classList.add('hatch-card');
    const eggArt = el('span', { class: 'egg-art' });
    eggArt.innerHTML = eggSvg({ golden, cracks: 4 });
    const egg = el('button', { class: 'hatch-egg', 'aria-label': 'Tap the egg to help it hatch' }, eggArt);
    const glow = el('div', { class: 'hatch-glow' });
    const stage = el('div', { class: 'hatch-stage' }, glow, egg);
    const title = el('div', { class: 'secret-badge' }, golden ? '🌟 A GOLDEN EGG! 🌟' : '🥚 TAP TO HATCH! 🥚');
    const dots = el('div', { class: 'hatch-dots' }, Array.from({ length: HATCH_TAPS }, () => el('span', {}, '⭐')));
    card.append(title, stage, dots);
    speak(HATCH_PROMPT);

    let taps = 0;
    let done = false;
    const reveal = (c) => {
      stage.replaceChildren(el('div', { class: 'secret-icon hatch-pet', style: { '--to': STAGES[0].scale } }, art(c.emoji) || c.emoji));
      dots.remove();
      title.textContent = c.golden ? '🌟 LEGENDARY FRIEND! 🌟' : '🐣 IT HATCHED! 🐣';
      card.append(
        el('div', { class: 'secret-name' }, c.name),
        el('div', { class: 'hatch-tag' }, '🍼 A baby! Feed it treats to help it grow!'),
        el('div', {}, el('button', { class: 'big-btn again', onclick: close }, '💛 Hello!')));
      sfx.fanfare(); burst({ count: c.golden ? 360 : 220 });
      speak([c.golden ? 'Wow! A legendary friend!' : 'Your egg hatched!', `It's ${withA(c.name)}!`, GROW_PROMPT]);
    };
    const burstOpen = () => {
      const c = hatch();
      if (!c) { close(); return; }
      egg.disabled = true;
      stage.classList.add('burst');
      stage.append(el('div', { class: 'hatch-flash' }));
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        stage.append(el('i', {
          class: 'shard',
          style: { '--dx': `${Math.round(Math.cos(a) * 150)}px`, '--dy': `${Math.round(Math.sin(a) * 130 - 20)}px`, '--r': `${(i % 2 ? 1 : -1) * (90 + i * 30)}deg`, '--c': golden ? '#ffd23f' : '#ffe2b0' },
        }));
      }
      setTimeout(() => { if (card.isConnected) reveal(c); }, 700);
    };
    egg.addEventListener('click', () => {
      if (done) return;
      taps++;
      egg.classList.remove('hit'); void egg.offsetWidth; egg.classList.add('hit');
      setCracks(eggArt, 4 + taps);
      stage.style.setProperty('--glow', (taps / HATCH_TAPS).toFixed(2));
      dots.children[taps - 1]?.classList.add('on');
      sfx.critter(taps < HATCH_TAPS ? 'crack' : 'hatch');
      if (taps >= HATCH_TAPS) { done = true; burstOpen(); }
    });
  }, onDone);
}

/** A pet just grew a stage: baby to young, or young to grown-up. pet is the pet's info (see pets.js petOf). */
export function celebrateGrow(pet, onDone) {
  overlay((card, close) => {
    const grown = pet.stage === 2;
    card.append(
      el('div', { class: 'secret-badge' }, grown ? '👑 ALL GROWN UP! 👑' : '⬆️ IT GREW! ⬆️'),
      el('div', { class: 'secret-icon grow-up', style: { '--from': STAGES[pet.stage - 1].scale, '--to': STAGES[pet.stage].scale } }, art(pet.emoji, { stage: pet.stage }) || pet.emoji),
      el('div', { class: 'secret-name' }, pet.name),
      el('div', { class: 'hatch-tag' }, grown ? '🎁 It will find you a gift every day!' : 'Keep going! It can still grow more!'),
      el('div', {}, el('button', { class: 'big-btn again', onclick: close }, '💛 Yay!')));
    sfx.fanfare(); burst({ count: grown ? 320 : 180 });
    speak([pet.name, grown ? GROWN_LINE : GREW_LINE]);
  }, onDone);
}
