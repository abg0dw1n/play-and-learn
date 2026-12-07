// Simple hash router:  #/  (home)   #/world/<id>   #/play/<gameId>   #/stickers   #/sound-check   #/print   #/adult   #/worksheets   #/worksheet/<id>
import { hush } from './core/voice.js';
import { runChoiceGame } from './core/choice-game.js';
import { renderMyWorld } from './ui/myworld.js';
import { renderSoundCheck } from './core/sound-check.js';
import { games, worlds, worldOf } from './games/index.js';
import { renderWorksheets, renderWorksheet } from './worksheets/hub.js';
import { renderPrintShop } from './print/shop.js';
import { applyTheme } from './core/themes.js';
import { watchNight } from './core/night.js';
import { renderHome, renderWorld } from './ui/home.js';
import { grownUpsButton, openGrownUps } from './ui/grownups.js';
import { installLock, screenAllowed } from './core/lock.js';
import { sync } from './core/sync.js';

const app = document.getElementById('app');
applyTheme();
watchNight();
let cleanup = null;

function go(hash) {
  if (location.hash === hash) route();
  else location.hash = hash;
}

const grownUps = () => grownUpsButton(() => openGrownUps({ go, done: route }));
installLock(() => go('#/'));

let lastDepth = 0;
function route() {
  cleanup?.();
  cleanup = null;
  document.querySelectorAll('.gift-overlay, .flyer, .secret-overlay').forEach((n) => n.remove()); // never leave a gift box over another page
  hush();
  const [, page, id] = location.hash.replace(/^#\/?/, '#/').split('/');
  if (!screenAllowed(page)) { location.replace('#/'); return; } // play lock: only home, worlds, games and stickers
  document.body.dataset.page = page || 'home';
  // Screens slide in from the right going deeper (home > world > game) and from the left coming back.
  const depth = { world: 1, stickers: 1, print: 1, adult: 1, worksheets: 1, 'sound-check': 1, play: 2, worksheet: 2 }[page] ?? 0;
  app.classList.toggle('going-back', depth < lastDepth);
  lastDepth = depth;
  const wid = page === 'world' ? id : page === 'play' ? worldOf(id) : '';
  if (wid) document.body.dataset.world = wid; else delete document.body.dataset.world;
  const game = page === 'play' && games.find((g) => g.id === id && !g.paused);
  const world = page === 'world' && worlds.find((w) => w.id === id);
  if (game) {
    const run = game.run || runChoiceGame;
    const w = worldOf(game.id);
    const back = () => go(w ? `#/world/${w}` : '#/');
    // "Play again" goes back through route() so the old round is fully stopped first.
    cleanup = run(app, game, { onHome: () => go('#/'), onBack: back, onRestart: route, onStickers: () => go('#/stickers') });
  } else if (world) {
    cleanup = renderWorld(app, world, { go, onHome: () => go('#/'), onPlay: (gid) => go(`#/play/${gid}`) });
  } else if (page === 'stickers') {
    cleanup = renderMyWorld(app, { onHome: () => go('#/'), onPrint: () => go('#/print') });
  } else if (page === 'print') {
    cleanup = renderPrintShop(app, { onHome: () => go('#/') });
  } else if (page === 'adult') {
    cleanup = renderPrintShop(app, { onHome: () => go('#/'), adult: true });
  } else if (page === 'worksheets') {
    cleanup = renderWorksheets(app, { onHome: () => go('#/'), onOpen: (wid) => go(`#/worksheet/${wid}`), onPrint: () => go('#/print') });
  } else if (page === 'worksheet' && /^[0-9a-f-]{36}$/i.test(id || '')) {
    cleanup = renderWorksheet(app, id, { onBack: () => go('#/worksheets'), onSignedOut: () => go('#/worksheets') });
  } else if (page === 'sound-check') {
    cleanup = renderSoundCheck(app, { onHome: () => go('#/') });
  } else {
    renderHome(app, { go, onGrownUps: grownUps() });
  }
  window.scrollTo(0, 0);
  repaint();
}

/* iPhones can leave bits of the previous page (tile edges, shadows) painted in space the new page doesn't cover.
   Briefly hiding and showing the page makes Safari redraw the whole screen; it's invisible to her. */
function repaint() {
  const b = document.body;
  b.style.display = 'none';
  void b.offsetHeight;
  b.style.display = '';
}

window.addEventListener('hashchange', route);
route();

// Progress sync (Grown-ups → Sync). When progress from another device arrives, redraw the home screen or My World
// so she sees it; never mid-game, and never under a celebration or an open dialog.
sync.onSync(({ changed }) => {
  if (!changed) return;
  const page = location.hash.replace(/^#\/?/, '').split('/')[0];
  if (!['', 'stickers'].includes(page)) return;
  if (document.querySelector('dialog[open], .secret-overlay, .gift-overlay, .flyer')) return;
  route();
});
sync.start();

if ('serviceWorker' in navigator && location.hostname !== 'localhost' && location.hostname !== '127.0.0.1') {
  navigator.serviceWorker.register('/sw.js').catch(() => {});
}

// The opening screen lingers just long enough to be seen, then fades away.
{
  const splash = document.getElementById('splash');
  if (splash) setTimeout(() => { splash.classList.add('gone'); setTimeout(() => splash.remove(), 450); }, 700);
}
