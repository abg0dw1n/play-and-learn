// Play lock: a grown-up locks the app for play. While locked she can only reach the home screen, the worlds,
// the games and her stickers: no Grown-ups corner, Print & Color, worksheets or Sound Check, and the browser's
// back button / swipe can't leave the app. A grown-up PIN (held for a moment on the little lock) unlocks it.
// This guards against wandering inside the app and accidental taps; for a hard lock on the whole phone, also use
// the phone's own Guided Access (iPhone) or Screen Pinning (Android).
import { el } from './util.js';
import { store } from './store.js';

const PIN_LEN = 4;
const ROUNDS = 100_000;
const MAX_TRIES = 3;
const COOLDOWN_MS = 60_000;
/** The only screens she can reach while locked. */
const ALLOWED = ['', 'world', 'play', 'stickers', 'print'];

const enc = new TextEncoder();
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
const unhex = (s) => new Uint8Array((s.match(/../g) || []).map((h) => parseInt(h, 16)));

async function hashPin(pin, saltHex) {
  const key = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveBits']);
  return hex(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unhex(saltHex), iterations: ROUNDS }, key, 256));
}

export const hasPin = () => !!store.get().pinHash;
export const isLocked = () => !!store.get().locked && hasPin();
export const screenAllowed = (page) => !isLocked() || ALLOWED.includes(page || '');

async function setPin(pin) {
  const salt = hex(crypto.getRandomValues(new Uint8Array(16)));
  store.set({ pinSalt: salt, pinHash: await hashPin(pin, salt), pinFails: 0, pinWaitUntil: 0 });
}

/** null when the PIN is right, otherwise a message to show. Three wrong tries in a row pause the pad for a minute. */
async function checkPin(pin) {
  const s = store.get();
  const wait = (s.pinWaitUntil || 0) - Date.now();
  if (wait > 0) return `Too many tries. Wait ${Math.ceil(wait / 1000)} seconds.`;
  if (s.pinHash && await hashPin(pin, s.pinSalt) === s.pinHash) { store.set({ pinFails: 0, pinWaitUntil: 0 }); return null; }
  const fails = (s.pinFails || 0) + 1;
  if (fails >= MAX_TRIES) { store.set({ pinFails: 0, pinWaitUntil: Date.now() + COOLDOWN_MS }); return 'Not right. Wait a minute and try again.'; }
  store.set({ pinFails: fails });
  return `Not right. ${MAX_TRIES - fails} ${MAX_TRIES - fails === 1 ? 'try' : 'tries'} left.`;
}

const FORGOT = 'forgot';

/** A number pad in a dialog. Resolves with the digits, or null if cancelled. `check(pin)` may return an error message to keep it open.
 *  With `forgot`, a "Forgot PIN?" link closes it with FORGOT. */
function askPin(title, { note = '', check, forgot = false } = {}) {
  return new Promise((resolve) => {
    let digits = '';
    let busy = false;
    const dots = el('div', { class: 'pin-dots', 'aria-live': 'polite' });
    const msg = el('p', { class: 'pin-msg', role: 'status' }, note);
    const draw = () => { dots.textContent = '●'.repeat(digits.length) + '○'.repeat(PIN_LEN - digits.length); dots.setAttribute('aria-label', `${digits.length} of ${PIN_LEN} numbers`); };
    const press = async (d) => {
      if (busy || digits.length >= PIN_LEN) return;
      digits += d; draw();
      if (digits.length < PIN_LEN) return;
      busy = true;
      const err = check ? await check(digits) : null;
      busy = false;
      if (err) { msg.textContent = err; msg.classList.add('bad'); digits = ''; draw(); return; }
      dlg.close(digits);
    };
    const key = (label, onclick, cls = '') => el('button', { type: 'button', class: `pin-key ${cls}`, onclick }, label);
    const pad = el('div', { class: 'pin-pad' },
      ...'123456789'.split('').map((d) => key(d, () => press(d))),
      key('✕', () => dlg.close(''), 'alt'), key('0', () => press('0')), key('⌫', () => { if (!busy) { digits = digits.slice(0, -1); draw(); } }, 'alt'));
    const dlg = el('dialog', { class: 'settings pin-dialog', 'aria-label': title }, el('h2', {}, title), dots, msg, pad,
      ...(forgot ? [el('button', { type: 'button', class: 'pin-forgot', onclick: () => dlg.close(FORGOT) }, 'Forgot PIN?')] : []));
    dlg.addEventListener('keydown', (e) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace' && !busy) { digits = digits.slice(0, -1); draw(); }
    });
    dlg.addEventListener('close', () => { const v = dlg.returnValue || null; dlg.remove(); resolve(v); });
    draw();
    document.body.append(dlg);
    dlg.showModal();
  });
}

/** Ask for a new PIN twice. Resolves with it, or null if cancelled. */
async function chooseNewPin() {
  for (;;) {
    const a = await askPin(`Choose a ${PIN_LEN}-number PIN`, { note: 'Only grown-ups should know it.' });
    if (!a) return null;
    const b = await askPin('Type it again');
    if (!b) return null;
    if (a === b) return a;
    await new Promise((r) => setTimeout(r, 0));
    alert('Those two did not match. Let’s try again.');
  }
}

/** Grown-ups corner: Lock the app (choosing a PIN first time). Resolves true when locked. */
export async function startLock() {
  if (!hasPin()) {
    const pin = await chooseNewPin();
    if (!pin) return false;
    await setPin(pin);
  }
  store.set({ locked: true });
  apply();
  document.documentElement.requestFullscreen?.().catch(() => {}); // Android Chrome: hides the browser bars
  return true;
}

export async function changePin() {
  const ok = await askPin('Enter your current PIN', { check: checkPin });
  if (!ok) return false;
  const pin = await chooseNewPin();
  if (!pin) return false;
  await setPin(pin);
  return true;
}

/** A grown-up check a 5-year-old can't pass: a times-table question, typed. Resolves true when answered right. */
function grownUpGate() {
  return new Promise((resolve) => {
    const r = () => 6 + Math.floor(Math.random() * 4); // 6 to 9
    let a = r(), b = r();
    const q = el('p', { class: 'gate-q' });
    const input = el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', 'aria-label': 'Answer', maxlength: '3' });
    const msg = el('p', { class: 'pin-msg', role: 'status' }, '');
    const ask = () => { q.textContent = `What is ${a} × ${b}?`; input.value = ''; };
    const submit = () => {
      if (Number(input.value.trim()) === a * b) { dlg.close('yes'); return; }
      a = r(); b = r(); ask();
      msg.textContent = 'Not right. Here is a new one.'; msg.classList.add('bad');
      input.focus();
    };
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    const dlg = el('dialog', { class: 'settings pin-dialog gate-dialog', 'aria-label': 'Grown-ups check' },
      el('h2', {}, 'Grown-ups only'),
      el('p', {}, 'Answer this to unlock. The old PIN will be cleared and you can choose a new one next time you lock.'),
      q, input, msg,
      el('div', { class: 'gate-actions' },
        el('button', { type: 'button', class: 'pin-key alt', onclick: () => dlg.close('') }, 'Cancel'),
        el('button', { type: 'button', class: 'pin-key', onclick: submit }, 'OK')));
    dlg.addEventListener('close', () => { const ok = dlg.returnValue === 'yes'; dlg.remove(); resolve(ok); });
    ask();
    document.body.append(dlg);
    dlg.showModal();
    input.focus();
  });
}

async function unlockFlow(onUnlocked) {
  const got = await askPin('Grown-ups: enter the PIN', { check: checkPin, forgot: true });
  if (!got) return;
  if (got === FORGOT) {
    if (!await grownUpGate()) return;
    store.set({ pinHash: null, pinSalt: null, pinFails: 0, pinWaitUntil: 0 }); // choose a new PIN next time
  }
  store.set({ locked: false });
  apply();
  if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
  onUnlocked?.();
}

/* ---- while locked ---- */
let onUnlocked = null;
let badge = null;

const keepIn = () => { history.pushState(null, '', location.href); }; // back / swipe-back stays in the app
const warnLeave = (e) => { e.preventDefault(); e.returnValue = ''; };

/** A press-and-hold button that unlocks (after the PIN). Used for the corner badge and, on the home screen, in the
 *  usual Grown-ups spot so there is always an obvious way back in. */
export function unlockButton() {
  const b = makeBadge();
  b.className = 'grownups';
  b.textContent = '🔒 Grown-ups (hold)';
  b.setAttribute('aria-label', 'Grown-ups: press and hold, then enter the PIN');
  return b;
}

function makeBadge() {
  let timer;
  const b = el('button', { class: 'lock-badge', type: 'button', 'aria-label': 'Locked. Grown-ups: press and hold to unlock.' }, '🔒');
  const start = (e) => { e.preventDefault(); b.classList.add('holding'); timer = setTimeout(() => { b.classList.remove('holding'); unlockFlow(onUnlocked); }, 1200); };
  const stop = () => { b.classList.remove('holding'); clearTimeout(timer); };
  b.addEventListener('pointerdown', start);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => b.addEventListener(ev, stop));
  b.addEventListener('contextmenu', (e) => e.preventDefault());
  return b;
}

/** Make the page match the saved lock state. */
function apply() {
  const locked = isLocked();
  document.body.classList.toggle('locked', locked);
  window.removeEventListener('popstate', keepIn);
  window.removeEventListener('beforeunload', warnLeave);
  badge?.remove(); badge = null;
  if (!locked) return;
  keepIn();
  window.addEventListener('popstate', keepIn);
  window.addEventListener('beforeunload', warnLeave);
  badge = makeBadge();
  document.body.append(badge);
}

/** Call once at start-up. `afterUnlock` runs when a grown-up unlocks (to refresh the screen). */
export function installLock(afterUnlock) {
  onUnlocked = afterUnlock;
  if (store.get().locked && !hasPin()) store.set({ locked: false }); // never trap her without a way out
  apply();
}
