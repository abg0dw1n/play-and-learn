// Home screen (4 big picture tiles + Pip) and the world pages that list each world's games.
import { art } from './art.js';
import { nightOn } from '../core/night.js';
import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { speak, soundToggle } from '../core/voice.js';
import { sfx } from '../core/sfx.js';
import { guide, setPose } from '../core/guide.js';
import { ownedCommon, ownedRare, STICKERS } from '../core/stickers.js';
import { games, worlds } from '../games/index.js';
import { isLocked, unlockButton } from '../core/lock.js';

export const PIP_GREETING = "Hi! I'm Pip. What do you want to play?";
const PIP_INTRO = "I'm Pip. What do you want to play?"; // recorded separately so a name can go between "Hi" and this

/** The greeting text shown in the bubble: personal if a grown-up has set her name. */
export function greetingText(name) {
  return name ? `Hi, ${name}! ${PIP_INTRO}` : PIP_GREETING;
}

/** What to pass to speak(): "Hi, <name>!" (recorded, or the phone's voice for the name), then the recorded intro. */
function greetingSpeech(name) {
  return name ? [{ hello: name }, PIP_INTRO] : PIP_GREETING;
}

/** Pip you can tap: waves, winks and says something. */
function tappablePip(size, line) {
  const pip = guide(nightOn() ? 'sleepy' : 'happy', size, 'pip-tap', store.get().character);
  pip.setAttribute('role', 'button');
  pip.setAttribute('aria-label', 'Pip');
  pip.removeAttribute('aria-hidden');
  pip.addEventListener('click', () => {
    sfx.tap();
    setPose(pip, 'wink');
    pip.classList.remove('hop'); void pip.offsetWidth; pip.classList.add('hop');
    speak(line); // stays quiet until sound is turned on
    setTimeout(() => setPose(pip, 'happy'), 1500);
  });
  return pip;
}

export function renderHome(root, { go, onGrownUps }) {
  root.className = 'screen home';
  root.style.removeProperty('--accent');
  root.innerHTML = '';
  const { stars, name } = store.get();
  const greetText = greetingText(name);

  const tile = (emoji, title, color, hash, extra = '') => el('button', {
    class: 'tile world-tile', style: { '--accent': color }, 'aria-label': title,
    onclick: () => { sfx.tap(); go(hash); },
  }, el('span', { class: 'tile-emoji' }, art(hash === '#/stickers' ? 'myworld' : hash.split('/').pop()) || emoji), el('span', { class: 'tile-title' }, title), extra && el('span', { class: 'tile-blurb' }, extra));

  root.append(
    el('header', { class: 'home-head' },
      tappablePip(120, greetingSpeech(name)),
      el('div', { class: 'bubble' }, greetText),
      el('div', { class: 'home-right' },
        el('div', { class: 'star-count', 'aria-label': `${stars} stars` }, '⭐ ', stars),
        soundToggle({ label: true }))),
    el('section', { class: 'tiles worlds' },
      ...worlds.map((w) => tile(w.emoji, w.title, w.color, `#/world/${w.id}`)),
      tile('🌈', 'My World', '#43b05c', '#/stickers', `${ownedCommon().length} of ${STICKERS.length}${ownedRare().length ? ` · ✨${ownedRare().length}` : ''}`)),
    // Locked: the same spot holds a button that asks for the PIN, so there is always a way back to Grown-ups.
    ...(onGrownUps ? [isLocked() ? unlockButton() : onGrownUps] : []));
}

export function renderWorld(root, world, { go, onHome, onPlay, grownUps }) {
  root.className = 'screen world';
  root.style.setProperty('--accent', world.color);
  root.innerHTML = '';
  const list = world.games.map((id) => games.find((g) => g.id === id)).filter(Boolean);

  const gameTile = (g) => g.paused
    ? el('div', { class: 'tile soon', 'aria-disabled': 'true' },
      el('span', { class: 'tile-emoji' }, art(g.id) || g.emoji), el('span', { class: 'tile-title' }, g.title),
      el('span', { class: 'tile-blurb' }, 'Taking a nap — back soon!'))
    : el('button', { class: 'tile', style: { '--accent': g.color }, onclick: () => { sfx.tap(); onPlay(g.id); } },
      el('span', { class: 'tile-emoji' }, art(g.id) || g.emoji), el('span', { class: 'tile-title' }, g.title), el('span', { class: 'tile-blurb' }, g.blurb));

  root.append(
    el('header', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: onHome }, '🏠'),
      el('h2', { class: 'world-title' }, `${world.emoji} ${world.title}`),
      el('div', { class: 'topbar-right' }, soundToggle(), tappablePip(70, world.say))),
    el('section', { class: 'tiles world-games' }, list.map(gameTile),
      (world.links || []).map((l) => el('button', { class: 'tile', style: { '--accent': l.color }, onclick: () => { sfx.tap(); go(l.hash); } },
        el('span', { class: 'tile-emoji' }, art(l.hash.split('/').pop()) || l.emoji), el('span', { class: 'tile-title' }, l.title), el('span', { class: 'tile-blurb' }, l.blurb)))));
  setTimeout(() => speak(world.say), 250);
  return () => {};
}
