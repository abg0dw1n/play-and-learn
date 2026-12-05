// My World, in four tabs so each part has room:
//   🌈 World  the living scene she can arrange, places to unlock, magic
//   🐾 Pets   the magic egg, her pets that grow up, Pip's closet            (world-pets.js)
//   📖 Book   the Wonder Book: stickers, rare finds, secrets                (world-book.js)
//   🎁 Today  gift boxes, the daily hunt, the goal, the trail               (world-today.js)
import { art } from './art.js';
import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { speak, soundToggle } from '../core/voice.js';
import { sfx } from '../core/sfx.js';
import { burstAt } from '../core/confetti.js';
import { owned, ownedCommon, ownedRare, STICKERS, RARE } from '../core/stickers.js';
import { RARE_EMOJIS, rarityOf } from '../core/rare.js';
import { SCENES, sceneById, unlockedScenes, decorName } from '../world/data.js';
import { buildScene } from '../world/scene.js';
import { livesIn, homesOf } from '../world/habitats.js';
import { buildMap } from './world-map.js';
import { openGiftBox } from '../world/gift.js';
import { SECRETS, POWERS, isLegendaryCreature, findSecret, foundSecrets, powersOwned, treasuresOwned, eggState } from '../world/secrets.js';
import { celebrateSecrets } from '../world/celebrate.js';
import { petsOwned, stageScale } from '../world/pets.js';
import { NAMES } from '../world/names.js';
import { renderPets } from './world-pets.js';
import { renderBook } from './world-book.js';
import { renderToday } from './world-today.js';

export { eggLine } from './world-pets.js';
// Taps needed on a part of the world to find its secret.
const POKES = { sun: 3, moon: 3, cloud: 3, stars: 3, dig: 5, rainbow: 1 };
const NEW_FRIEND_LINE = 'Look! A new friend!';
const TABS = [
  { id: 'world', icon: '🌈', label: 'World' },
  { id: 'pets', icon: '🐾', label: 'Pets' },
  { id: 'book', icon: '📖', label: 'Book' },
  { id: 'today', icon: '🎁', label: 'Today' },
];

let activeStop = null;
let lastTab = 'world';    // the tab she was on, remembered while the page stays open
let eggTabShown = false;  // a ready egg takes her to the Pets tab once, not every time

export function renderMyWorld(root, opts) {
  const { onHome, onPrint } = opts;
  const have = owned();
  const st = () => store.get();
  const total = have.length;
  const open = unlockedScenes(total);
  let sceneId = open.some((s) => s.id === st().world?.scene) ? st().world.scene : 'meadow';
  let live = null; // the running scene
  let newest = st().newest || null;
  if (newest) store.set({ newest: null });
  // A brand-new friend: Pip takes her to where it lives.
  if (newest && !livesIn(newest, sceneId)) sceneId = open.find((s) => homesOf(newest).includes(s.id))?.id || sceneId;

  root.innerHTML = '';
  root.className = 'screen stickers';
  root.style.setProperty('--accent', '#43b05c');

  // A ready egg opens the Pets tab, once, so the glowing egg is the first thing she sees.
  if (eggState().ready) { if (!eggTabShown) { lastTab = 'pets'; eggTabShown = true; } } else eggTabShown = false;
  let tab = TABS.some((t) => t.id === lastTab) ? lastTab : 'world';

  const saveItem = (emoji, patch) => {
    const w = st().world;
    store.set({ world: { ...w, items: { ...w.items, [emoji]: { ...(w.items[emoji] || {}), ...patch } } } });
  };

  const itemList = () => [
    ...owned().map((e) => ({ emoji: e, name: NAMES[e] || e, shiny: (st().shinies || []).includes(e), rarity: RARE_EMOJIS.has(e) ? rarityOf(e) : null })),
    ...(st().decor || []).map((e) => ({ emoji: e, name: NAMES[e] || decorName(e) || e })),
    // Pets stand bigger as they grow up.
    ...(st().hatched || []).map((e) => ({ emoji: e, name: NAMES[e] || e, rarity: isLegendaryCreature(e) ? 'legendary' : null, scale: stageScale(e) })),
    ...treasuresOwned().map((t) => ({ emoji: t.emoji, name: t.name })),
  ];
  const sceneItems = () => itemList().filter((i) => livesIn(i.emoji, sceneId));
  if (newest && !itemList().some((i) => i.emoji === newest)) newest = null;

  const rerender = () => { live?.stop(); renderMyWorld(root, opts); };
  // A secret found: celebrate it, then redraw (it may have given a hat, magic or a treasure).
  const secret = (id) => {
    if (document.querySelector('.secret-overlay')) { setTimeout(() => root.isConnected && secret(id), 1500); return false; } // one celebration at a time
    const found = findSecret(id);
    if (found.length) { live?.stop(); celebrateSecrets(found, rerender); }
    return found.length > 0;
  };
  const pokes = {};
  let pipTaps = [];
  const unfound = () => SECRETS.filter((x) => x.id !== 'all' && !foundSecrets().includes(x.id));

  // ---- the World tab ----
  const bubble = el('p', { class: 'bubble' }, '');
  const say = (t) => { bubble.textContent = t; };
  const worldRow = el('div', { class: 'world-row' }, bubble);
  const sceneHost = el('div', { class: 'scene-host' });
  const toolsHost = el('div', { class: 'world-tools main-tools' });
  const mapHost = el('div', { class: 'map-host' });
  const editBar = el('div', { class: 'world-tools sel-bar' });
  const drawerHost = el('div', { class: 'drawer-host' });
  let drawer = null; // 'decorate' | 'magic' | null: the one panel that is open under the scene
  let map = null;

  const mountScene = () => {
    live?.stop();
    live = buildScene({
      items: sceneItems(), layout: () => st().world.items, sceneId, newest,
      onTap: (it) => { speak(it.name); say(it.name); },
      onMove: (e, pos) => saveItem(e, pos),
      onSelect: () => drawEdit(),
      character: st().character,
      onScene: (kind, node) => {
        if (kind === 'party') { if (!foundSecrets().includes('party')) { node.forEach((n) => n.classList.add('dropped')); speak('Party time!'); setTimeout(() => secret('party'), 900); } return; }
        pokes[kind] = (pokes[kind] || 0) + 1;
        if (pokes[kind] >= POKES[kind]) secret(kind);
      },
      onPip: (pipNode) => {
        const now = Date.now();
        pipTaps = [...pipTaps.filter((t) => now - t < 4000), now];
        if (pipTaps.length >= 5 && !foundSecrets().includes('pipdance')) {
          pipNode.classList.add('dance'); speak('Pip is dancing!'); setTimeout(() => secret('pipdance'), 1600); return true;
        }
        const left = unfound();
        if (left.length && Math.random() < 0.5) { const h = left[Math.floor(Math.random() * left.length)]; say(`Psst! ${h.hint}`); speak(['Psst!', h.hint]); return true; }
        return false;
      },
    });
    live.node.classList.add('arriving');
    const here = sceneItems().length;
    sceneHost.replaceChildren(live.node, ...(here ? [] : [el('p', { class: 'scene-empty' }, total ? `Nobody lives in the ${sceneById(sceneId).name} yet. Find new friends to move in!` : 'Finish a game to find your first friend!')]));
  };

  const visit = (id) => {
    const v = st().visited || [];
    const seen = v.includes(id) ? v : [...v, id];
    if (seen !== v) store.set({ visited: seen });
    if (open.length >= 2 && open.every((o) => seen.includes(o.id))) setTimeout(() => secret('traveler'), 1200);
  };

  const drawPlaces = () => {
    const residents = Object.fromEntries(SCENES.map((sc) => [sc.id, itemList().filter((i) => livesIn(i.emoji, sc.id)).length]));
    map = buildMap({
      sceneId, total, residents, character: st().character,
      onGo: (s, isOpen) => {
        if (!isOpen) { sfx.tap(); speak('Keep finding stickers to open this place!'); say(`Find ${s.at - total} more stickers to open the ${s.name}!`); return; }
        if (s.id === sceneId) { sfx.tap(); speak(s.name); return; }
        sceneId = s.id; sfx.tap(); map.go(s.id);
        store.set({ world: { ...st().world, scene: s.id } });
        live?.stop(); live = null; sceneHost.classList.add('leaving');
        setTimeout(() => { if (!root.isConnected) return; sceneHost.classList.remove('leaving'); mountScene(); drawEdit(); speak(s.name); say(`Welcome to the ${s.name}!`); visit(s.id); }, 520);
      },
    });
    mapHost.replaceChildren(map.node);
  };

  const magicPanel = () => {
    const mine = powersOwned(owned()).map((p) => p.id);
    return el('div', { class: 'panel drawer' }, el('h3', {}, `🪄 Magic  ${mine.length} / ${POWERS.length}`),
      el('div', { class: 'magic-row' }, POWERS.map((p) => {
        const has = mine.includes(p.id);
        const b = el('button', { class: `magic-btn${has ? '' : ' locked'}`, 'aria-label': has ? p.name : 'Locked magic' }, has ? p.emoji : '🔒');
        b.addEventListener('click', () => {
          if (!has) { sfx.tap(); speak('Find secrets and legendary stickers to unlock more magic!'); say('Find secrets and legendary stickers to unlock more magic!'); return; }
          sfx.critter('sparkle'); live?.effect(p.id); speak(p.name); say(`${p.emoji} ${p.name}!`);
          sceneHost.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
        return b;
      })));
  };

  // The Decorate drawer: tidy up, and the friends she put away.
  const decoratePanel = () => {
    const reset = el('button', { class: 'tool-btn', 'aria-label': 'Tidy up my world' }, '🧹', el('small', {}, 'Tidy up'));
    reset.addEventListener('click', () => { sfx.tap(); store.set({ world: { ...st().world, items: {} } }); mountScene(); drawEdit(); speak('All tidy!'); say('All tidy!'); });
    const away = Object.entries(st().world.items).filter(([, v]) => v.away).map(([e]) => e).filter((e) => itemList().some((i) => i.emoji === e));
    return el('div', { class: 'panel drawer' }, el('h3', {}, '🎨 Decorate'),
      el('p', { class: 'world-hint' }, '👆 Drag a friend to move it. Tap it to make it bigger, smaller or flip it.'),
      el('div', { class: 'world-tools' }, reset),
      ...(away.length ? [el('p', { class: 'tray-title' }, '📦 Put away. Tap to bring back!'), el('div', { class: 'tray' }, away.map((e) => {
        const c = el('button', { class: 'sticker', 'aria-label': `Bring back ${NAMES[e] || e}` }, art(e) || e);
        c.addEventListener('click', () => { saveItem(e, { away: false, x: undefined, y: undefined }); sfx.yes(); mountScene(); drawEdit(); speak(NAMES[e] || e); });
        return c;
      }))] : []));
  };

  const drawDrawer = () => {
    drawerHost.replaceChildren(...(drawer === 'decorate' ? [decoratePanel()] : drawer === 'magic' ? [magicPanel()] : []));
    drawTools();
  };

  const drawTools = () => {
    const gifts = st().gifts || 0;
    const gift = el('button', { class: `tool-btn gift-btn${gifts ? ' has' : ''}`, 'aria-label': `Gift boxes: ${gifts}`, disabled: gifts ? null : true }, '🎁', el('small', {}, gifts ? `${gifts} to open` : 'none yet'));
    // A gift can add a sticker, a decoration or a new place, so redraw the whole page afterwards.
    gift.addEventListener('click', () => openGiftBox({ onClose: rerender }));
    const toggle = (id, icon, label) => {
      const b = el('button', { class: `tool-btn${drawer === id ? ' on' : ''}`, 'aria-label': label, 'aria-expanded': drawer === id ? 'true' : 'false' }, icon, el('small', {}, label));
      b.addEventListener('click', () => { sfx.tap(); drawer = drawer === id ? null : id; drawDrawer(); if (drawer) drawerHost.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
      return b;
    };
    const print = onPrint && el('button', { class: 'tool-btn', 'aria-label': 'Print my world poster', onclick: onPrint }, '🖨️', el('small', {}, 'Poster'));
    toolsHost.replaceChildren(...[toggle('decorate', '🎨', 'Decorate'), toggle('magic', '🪄', 'Magic'), gift, print].filter(Boolean));
  };

  // The little bar that appears under the scene while a friend is picked.
  const drawEdit = () => {
    const sel = live?.selected;
    const cur = (sel && st().world.items[sel]) || {};
    editBar.replaceChildren();
    editBar.hidden = !sel;
    if (sel) {
      const btn = (label, aria, fn) => { const b = el('button', { class: 'tool-btn', 'aria-label': aria }, label); b.addEventListener('click', () => { sfx.tap(); fn(); }); return b; };
      const resize = (f) => () => { saveItem(sel, { s: Math.max(0.5, Math.min(2.5, +((cur.s || 1) * f).toFixed(2))) }); live.refresh(sel); drawEdit(); };
      editBar.append(
        btn('➕', 'Bigger', resize(1.25)), btn('➖', 'Smaller', resize(0.8)),
        btn('↔️', 'Flip', () => { saveItem(sel, { f: !cur.f }); live.refresh(sel); drawEdit(); }),
        btn('📦', 'Put away', () => { saveItem(sel, { away: true }); mountScene(); drawEdit(); }),
        el('p', { class: 'bubble' }, NAMES[sel] || sel));
    }
    if (drawer === 'decorate') drawerHost.replaceChildren(decoratePanel());
  };

  const commons = ownedCommon().length;
  const rares = ownedRare().length;
  let arrived = false; // the arrival and time-of-day moments happen once, the first time the World tab shows

  const drawWorld = () => {
    pane.replaceChildren(worldRow, mapHost, sceneHost, editBar, toolsHost, drawerHost);
    say(commons === STICKERS.length && rares === RARE.length ? 'You found them all! 🎉'
      : have.length ? 'Look how your world is growing! Tap your friends.' : 'Finish a game to put the first friend in your world!');
    drawPlaces(); mountScene(); drawTools(); drawEdit();
    if (arrived) return;
    arrived = true;

    const newestShown = !!newest;
    if (newest) {
      const name = NAMES[newest] || '';
      say(`${NEW_FRIEND_LINE} ${name}`);
      speak([NEW_FRIEND_LINE, name]);
      const item = sceneHost.querySelector('.newest');
      setTimeout(() => item && burstAt(item, 50), 1200);
      newest = null; // only the first time: moving things around later shouldn't replay the arrival
    }
    // Secrets for visiting at the right time of day.
    const h = new Date().getHours();
    const timeSecret = h >= 19 || h < 5 ? 'night' : h >= 5 && h < 9 ? 'morning' : null;
    if (timeSecret && !foundSecrets().includes(timeSecret)) setTimeout(() => { if (root.isConnected) secret(timeSecret); }, newestShown ? 3500 : 1200);
    visit(sceneId);
  };

  // ---- the tabs ----
  const pane = el('div', { class: 'world-pane' });
  const tabBar = el('nav', { class: 'world-tabs', 'aria-label': 'My World sections' });
  const badges = () => {
    const pets = petsOwned();
    const treats = st().treats || 0;
    return {
      pets: eggState().ready || pets.some((p) => p.giftReady) || (treats > 0 && pets.some((p) => p.stage < 2)),
      today: (st().gifts || 0) > 0,
    };
  };
  const drawTabs = () => {
    const dots = badges();
    tabBar.replaceChildren(...TABS.map((t) => {
      const b = el('button', { class: `world-tab${t.id === tab ? ' on' : ''}`, 'aria-label': t.label, 'aria-current': t.id === tab ? 'page' : null },
        el('span', { class: 'tab-icon' }, t.icon), el('span', { class: 'tab-label' }, t.label), dots[t.id] && t.id !== tab ? el('i', { class: 'tab-dot', 'aria-hidden': 'true' }) : null);
      b.addEventListener('click', () => { if (t.id !== tab) { sfx.tap(); showTab(t.id); window.scrollTo({ top: 0 }); } });
      return b;
    }));
  };
  const showTab = (id) => {
    live?.stop(); live = null;
    tab = id; lastTab = id;
    drawTabs();
    if (id === 'world') drawWorld();
    else if (id === 'pets') renderPets(pane, { refresh: () => showTab('pets') });
    else if (id === 'book') renderBook(pane);
    else renderToday(pane, { rerender });
  };

  root.append(
    el('header', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Home', onclick: onHome }, '🏠'),
      el('h2', { class: 'book-title' }, '🌈 My World'),
      el('div', { class: 'topbar-right' }, el('div', { class: 'star-count' }, `${commons} / ${STICKERS.length}`), soundToggle())),
    pane, tabBar);

  showTab(tab);
  activeStop = () => live?.stop();
  return () => activeStop?.();
}
