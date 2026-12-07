// The grown-ups corner: opened by pressing and holding the button on the home screen.
// Everything that isn't for her lives here (name, challenge level, look, voice check, worksheets, progress).
import { el } from '../core/util.js';
import { store, levelCap, DIFFICULTY_NAMES } from '../core/store.js';
import { sfx } from '../core/sfx.js';
import { ownedCommon, ownedRare, STICKERS, RARE } from '../core/stickers.js';
import { THEMES, setTheme, currentTheme } from '../core/themes.js';
import { applyNight } from '../core/night.js';
import { games } from '../games/index.js';
import { speak } from '../core/voice.js';
import { CHARACTERS, guide, setPose } from '../core/guide.js';
import { readStats } from '../core/rare.js';
import { setGoal, clearGoal, goalProgress } from '../world/progress.js';
import { hasPin, startLock, changePin } from '../core/lock.js';
import { sync } from '../core/sync.js';

/** Press-and-hold so little fingers don't wander in. */
export function grownUpsButton(open) {
  let timer;
  const btn = el('button', { class: 'grownups' }, '🔒 Grown-ups (hold)');
  const start = (e) => { e.preventDefault(); btn.classList.add('holding'); timer = setTimeout(open, 1200); };
  const stop = () => { btn.classList.remove('holding'); clearTimeout(timer); };
  btn.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => btn.addEventListener(ev, stop));
  btn.addEventListener('contextmenu', (e) => e.preventDefault());
  return btn;
}

/** go(hash) navigates; done() runs after the dialog closes and nothing else happened (refresh the screen). */
export function openGrownUps({ go, done }) {
  const s = store.get();
  const nameInput = el('input', { type: 'text', value: s.name, maxlength: 20, placeholder: "Child's first name", autocomplete: 'off' });

  // Challenge level
  const diffRow = el('div', { class: 'diff-row' });
  const stars = ['⭐', '⭐⭐', '⭐⭐⭐'];
  DIFFICULTY_NAMES.forEach((label, i) => {
    const b = el('button', { type: 'button', class: `diff-btn${i === store.getDifficulty() ? ' on' : ''}`, 'aria-pressed': String(i === store.getDifficulty()) }, `${stars[i]} ${label}`);
    b.addEventListener('click', () => {
      store.setDifficulty(i);
      diffRow.querySelectorAll('.diff-btn').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      levelsList.replaceChildren(...levelItems());
    });
    diffRow.append(b);
  });

  // Look
  const grid = el('div', { class: 'look-grid' });
  THEMES.forEach((t) => {
    const opt = el('button', {
      type: 'button', class: `look-opt${t.id === currentTheme().id ? ' on' : ''}`,
      style: { background: `linear-gradient(180deg, ${t.vars['--sky-1']}, ${t.vars['--sky-2']})`, color: t.vars['--bg-ink'] },
    }, el('span', { class: 'sw' }, t.emoji), t.name);
    opt.addEventListener('click', () => {
      setTheme(t.id); sfx.yes();
      grid.querySelectorAll('.look-opt').forEach((o) => o.classList.toggle('on', o === opt));
    });
    grid.append(opt);
  });

  // Night mode
  const nightRow = el('div', { class: 'diff-row' });
  [['auto', '🌙 Auto (evenings)'], ['on', '🌙 Always'], ['off', '☀️ Off']].forEach(([id, label]) => {
    const on = (s.nightMode || 'auto') === id;
    const b = el('button', { type: 'button', class: `diff-btn${on ? ' on' : ''}`, 'aria-pressed': String(on) }, label);
    b.addEventListener('click', () => {
      store.set({ nightMode: id }); applyNight(); sfx.tap();
      nightRow.querySelectorAll('.diff-btn').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
    });
    nightRow.append(b);
  });

  // Pip's voice
  const voiceRow = el('div', { class: 'diff-row' });
  const voices = [['heart', 'Heart'], ['bella', 'Bella']];
  voices.forEach(([id, label]) => {
    const b = el('button', { type: 'button', class: `diff-btn${s.ttsVoice === id || (!s.ttsVoice && id === 'heart') ? ' on' : ''}`, 'aria-pressed': String(s.ttsVoice === id) }, `🎙️ ${label}`);
    b.addEventListener('click', () => {
      store.set({ ttsVoice: id });
      voiceRow.querySelectorAll('.diff-btn').forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', String(x === b)); });
      sfx.tap();
      speak("Hi! I'm Pip. What do you want to play?", { force: true });
    });
    voiceRow.append(b);
  });

  // Pip's look (character design)
  const charGrid = el('div', { class: 'char-grid' });
  const charState = { id: s.character || 'bunny' };
  CHARACTERS.forEach((c) => {
    const thumb = guide('happy', 64, 'char-thumb', c.id);
    const opt = el('button', {
      type: 'button', class: `char-opt${c.id === charState.id ? ' on' : ''}`, 'aria-pressed': String(c.id === charState.id),
    }, thumb, el('span', { class: 'char-name' }, c.name));
    opt.addEventListener('click', () => {
      if (charState.id === c.id) return;
      charState.id = c.id;
      store.set({ character: c.id });
      charGrid.querySelectorAll('.char-opt').forEach((o) => o.classList.toggle('on', o === opt));
      charGrid.querySelectorAll('.char-opt').forEach((o) => o.setAttribute('aria-pressed', String(o === opt)));
      sfx.yes();
      setPose(thumb, 'cheer', c.id);
      setTimeout(() => setPose(thumb, 'happy', c.id), 1200);
    });
    charGrid.append(opt);
  });

  const summaryItems = () => {
    const played = games.filter((g) => !g.paused).map((g) => [g, store.game(g.id).plays || 0]).sort((a, b) => b[1] - a[1]);
    const out = [];
    if (played[0]?.[1]) out.push(el('li', {}, `👍 Plays most: ${played[0][0].emoji} ${played[0][0].title}`));
    const least = played.filter(([, n]) => n === 0).slice(0, 3).map(([g]) => `${g.emoji} ${g.title}`);
    if (played[0]?.[1] && least.length) out.push(el('li', {}, `🌱 Not tried yet: ${least.join(', ')}`));
    const days = new Set(readStats().days);
    let week = 0;
    for (let i = 0; i < 7; i++) { const d = new Date(); d.setDate(d.getDate() - i); if (days.has(d.toLocaleDateString('en-CA'))) week++; }
    out.push(el('li', {}, `📅 Played on ${week} of the last 7 days`));
    return out;
  };
  // A reward goal: she fills a bar with stickers; when it is full, a grown-up gives the treat.
  const goalLabel = el('input', { type: 'text', maxlength: '40', placeholder: 'e.g. ice cream trip', 'aria-label': 'Reward' });
  const goalIcon = el('select', { 'aria-label': 'Reward picture' }, ['🍦', '🎁', '🎬', '🛝', '🍕', '📚', '🧁'].map((e) => el('option', { value: e }, e)));
  const goalNeed = el('input', { type: 'number', min: '1', max: '200', value: '20', 'aria-label': 'Stickers needed' });
  const goalNote = el('p', { class: 'lock-note' }, '');
  const showGoal = () => {
    const g = goalProgress();
    goalNote.textContent = g ? `${g.icon} ${g.label}: ${g.have} of ${g.need} stickers${g.reached ? ' (reached! 🎉)' : ''}` : 'No goal set. She will see a progress bar in My World.';
  };
  showGoal();
  const goalSet = el('button', { type: 'button', class: 'sc-link', onclick: () => {
    if (!goalLabel.value.trim()) { goalLabel.focus(); return; }
    setGoal({ label: goalLabel.value, icon: goalIcon.value, need: Number(goalNeed.value) || 20 }); sfx.yes(); showGoal();
  } }, '🎯 Start this goal');
  const goalClear = el('button', { type: 'button', class: 'sc-link', onclick: () => { clearGoal(); showGoal(); } }, 'Clear goal');

  const levelItems = () => {
    const d = store.getDifficulty();
    return [
      ...games.map((g) => el('li', {}, g.fun ? `${g.emoji} ${g.title}: played ${store.game(g.id).plays || 0}×${store.game(g.id).stage ? `, up to stage ${store.game(g.id).stage}` : ''}`
        : `${g.emoji} ${g.title}: level ${Math.min(store.level(g.id, d), levelCap(g, d))} of ${levelCap(g, d)}, played ${store.game(g.id).plays || 0}×${store.game(g.id).of ? `, last game ${store.game(g.id).last}/${store.game(g.id).of} right first try` : ''}`)),
      ...summaryItems(),
      el('li', {}, `⭐ ${store.get().stars} stars, 🌈 ${ownedCommon().length} of ${STICKERS.length} stickers, ✨ ${ownedRare().length} of ${RARE.length} rare`),
    ];
  };
  const levelsList = el('ul', {}, levelItems());

  // ---- Sync across devices ----
  const syncBox = el('div', { class: 'sync-box' });
  const ago = (t) => {
    const m = Math.round((Date.now() - t) / 60000);
    return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : `${Math.round(m / 1440)} days ago`;
  };
  const WHY = {
    offline: "No internet right now. It will sync when it's back.",
    error: "Couldn't reach the server. It will try again later.",
    signin: 'Please enter the passcode again to keep syncing.',
    busy: 'Another device is saving. Try again in a moment.',
    unlinked: 'This device is not linked.',
  };
  const syncBtn = (label, fn) => { const b = el('button', { type: 'button', class: 'sc-link' }, label); b.addEventListener('click', fn); return b; };
  const drawSync = (msg = '') => {
    const note = msg && el('p', { class: 'sync-msg', role: 'status' }, msg);
    if (sync.linked()) {
      const last = sync.lastSync();
      syncBox.replaceChildren(
        el('p', { class: 'lock-note' }, `✅ This device is linked.${last ? ` Last synced ${ago(last)}.` : ''} Her stickers, pets, levels and My World stay the same on every linked device.`),
        syncBtn('🔄 Sync now', async () => {
          drawSync('Syncing…');
          const r = await sync.now();
          if (r.ok) levelsList.replaceChildren(...levelItems());
          drawSync(r.ok ? (r.changed ? '✨ Synced. New progress arrived from another device!' : 'Synced. Everything is up to date.') : WHY[r.why] || WHY.error);
        }),
        syncBtn('Unlink this device', () => {
          if (confirm('Stop syncing on this device? Her progress here stays.')) { sync.unlink(); drawSync('Unlinked. This device keeps its progress but no longer syncs.'); }
        }),
        note);
      return;
    }
    const pass = el('input', { type: 'password', autocomplete: 'current-password', 'aria-label': 'My Worksheets passcode' });
    const link = async () => {
      if (!pass.value) { drawSync('Enter the passcode first.'); return; }
      drawSync('Linking…');
      try {
        const r = await sync.link(pass.value);
        if (r.ok) levelsList.replaceChildren(...levelItems());
        drawSync(r.ok ? (r.changed ? '✨ Linked! Her progress from your other devices is here.' : '✅ Linked! Her progress will sync from now on.') : WHY[r.why] || WHY.error);
      } catch (e) { drawSync(e.message); }
    };
    // Enter links the device (instead of submitting the whole Grown-ups form).
    pass.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); link(); } });
    syncBox.replaceChildren(
      el('p', { class: 'lock-note' }, sync.needsSignIn()
        ? 'This device has not synced for a while. Enter the passcode to link it again.'
        : 'Keep her stickers, pets, levels and My World the same on every device she uses. Enter your My Worksheets passcode once on each device.'),
      el('label', {}, 'Passcode', pass),
      syncBtn('🔗 Link this device', link),
      note);
  };
  drawSync();

  const dialog = el('dialog', { class: 'settings grownups-dialog', style: { '--accent': '#4d96ff' } },
    el('form', { method: 'dialog' },
      el('h2', {}, 'Grown-ups'),
      el('label', {}, 'Name (used in the "Great job" cheer)', nameInput),
      el('h3', {}, 'Challenge level'), diffRow,
      el('h3', {}, 'Look'), grid,
      el('h3', {}, 'Night mode'), el('p', { class: 'lock-note' }, 'A calm, dimmer look from 7:30 pm to 6 am. Pip yawns.'), nightRow,
      el('h3', {}, 'Pip the…'), charGrid,
      el('h3', {}, "Pip's voice"), voiceRow,
      el('h3', {}, '🔄 Sync across devices'), syncBox,
      el('h3', {}, 'Play lock'),
      el('p', { class: 'lock-note' }, 'Keeps her in the games: no Grown-ups corner, printing or worksheets, and the back button stays in the app. A PIN (press and hold the little 🔒) unlocks it.'),
      el('button', { type: 'button', class: 'sc-link', onclick: () => dialog.close('lock') }, hasPin() ? '🔒 Lock the app for play' : '🔒 Set a PIN and lock the app'),
      hasPin() && el('button', { type: 'button', class: 'sc-link', onclick: () => changePin() }, '🔑 Change PIN'),
      el('details', { class: 'lock-tip' }, el('summary', {}, 'Want to lock the whole phone too?'),
        el('p', {}, 'iPhone/iPad: Settings → Accessibility → Guided Access, turn it on, then triple-click the side button inside Play & Learn. Android: Settings → Security → App pinning (also called Screen pinning), then pin Play & Learn from the recent apps screen.')),
      el('h3', {}, 'More'),
      // type=button so pressing Enter in the name box saves (Done) instead of opening a link
      el('button', { type: 'button', class: 'sc-link', onclick: () => dialog.close('soundcheck') }, '🔊 Sound Check: voice and letter sounds'),
      el('button', { type: 'button', class: 'sc-link', onclick: () => dialog.close('worksheets') }, '📄 My Worksheets: upload her school sheets'),
      el('button', { type: 'button', class: 'sc-link', onclick: () => dialog.close('adult') }, '🖍️ Adult coloring: mandalas and funny pages (just for you)'),
      el('h3', {}, 'Reward goal'),
      el('p', { class: 'lock-note' }, 'Pick a treat and how many new stickers earn it.'),
      el('label', {}, 'Treat', goalLabel), el('label', {}, 'Picture', goalIcon), el('label', {}, 'New stickers needed', goalNeed), goalNote, goalSet, goalClear,
      el('h3', {}, 'Progress on this device'), levelsList,
      el('div', { class: 'settings-actions' },
        el('button', { type: 'button', class: 'link-danger', onclick: () => {
          const q = sync.linked() ? 'Reset her stars, stickers, pets and levels? Sync is on, so this resets every linked device.' : 'Reset stars, stickers and levels on this device?';
          if (confirm(q)) { store.reset(); if (sync.linked()) sync.now(); dialog.close(); }
        } }, 'Reset progress'),
        el('button', { value: 'save', class: 'big-btn' }, 'Done'))));

  dialog.addEventListener('close', () => {
    if (dialog.returnValue) store.set({ name: nameInput.value.trim() });
    dialog.remove();
    if (dialog.returnValue === 'soundcheck') go('#/sound-check');
    else if (dialog.returnValue === 'worksheets') go('#/worksheets');
    else if (dialog.returnValue === 'adult') go('#/adult');
    else if (dialog.returnValue === 'lock') startLock().then((ok) => (ok ? go('#/') : done()));
    else done();
  });
  document.body.append(dialog);
  dialog.showModal();
}
