// Browser check of progress sync with two "devices" (two browser profiles) and the real server code (core.js)
// running in this process with an in-memory database: linking, progress moving both ways, earning on both
// devices, a sync-only token, wrong passcodes, and a reset.
// Needs Playwright and the site on :8091:  python3 -m http.server 8091 & node tests/sync-e2e.mjs <screenshot-dir>
import { chromium } from 'playwright';
import { createHandler } from '../supabase/functions/worksheets/core.js';

// ---- the server, in memory (same rules as the SQL functions take_attempt and put_progress)
const settings = new Map();
let progress = null;
let fails = 0, lockUntil = 0;
const db = {
  async getSetting(k) { return settings.get(k) ?? null; },
  async setSetting(k, v) { settings.set(k, v); if (k === 'fail_count') fails = Number(v); },
  async takeAttempt(now, max, lockMs) { if (now < lockUntil) return false; fails++; if (fails >= max) { lockUntil = now + lockMs; fails = 0; } return true; },
  async getProgress() { return progress; },
  async putProgress(data, ifVersion) { const cur = progress?.version ?? 0; if (cur !== ifVersion) return null; progress = { data: JSON.parse(JSON.stringify(data)), version: cur + 1 }; return cur + 1; },
};
const handler = createHandler({ db, storage: {}, allowedOrigins: ['http://127.0.0.1:8091'] });
const PASS = 'family-pass-1';
await handler(new Request('https://x/f', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'setup', passcode: PASS }) }));

const b = await chromium.launch();
const errs = [];
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '  ok -' : '  FAIL -', m); };
async function device(name, saved) {
  const ctx = await b.newContext({ viewport: { width: 430, height: 900 } });
  await ctx.route('**/functions/v1/worksheets', async (route) => {
    const r = route.request();
    const res = await handler(new Request('https://x/f', { method: r.method(), headers: r.headers(), body: r.postData() }));
    await route.fulfill({ status: res.status, headers: Object.fromEntries(res.headers), body: await res.text() });
  });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errs.push(`${name}: ${e}`));
  await page.goto('http://127.0.0.1:8091/');
  await page.evaluate((s) => { localStorage.clear(); if (s) localStorage.setItem('playlearn:v1', JSON.stringify(s)); }, saved);
  await page.reload(); await page.waitForSelector('.tile, .home');
  return page;
}
const state = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('playlearn:v1')));
const syncInfo = (p) => p.evaluate(() => JSON.parse(localStorage.getItem('playlearn:sync') || 'null'));
const openGrownUps = (p) => p.evaluate(async () => { document.querySelectorAll('dialog').forEach((d) => d.remove()); const m = await import('/js/ui/grownups.js'); m.openGrownUps({ go: () => {}, done: () => {} }); });
const link = async (p, pass) => {
  await openGrownUps(p);
  await p.fill('.sync-box input[type=password]', pass);
  await p.click('.sync-box .sc-link');
  await p.waitForFunction(() => /Linked|not right|Too many|reach/.test(document.querySelector('.sync-msg')?.textContent || ''));
  return p.textContent('.sync-msg');
};
const syncNow = (p) => p.evaluate(async () => { const { sync } = await import('/js/core/sync.js'); return sync.now(); });
const earn = (p, patch) => p.evaluate(async (fn) => {
  const { store } = await import('/js/core/store.js');
  const s = store.get();
  store.set(new Function('s', `return (${fn})(s)`)(s));
}, patch.toString());

// ---- the phone has been used for a while; the iPad is new
const phone = await device('phone', {
  name: 'Elaina', character: 'fox', stars: 12, stickers: ['🐶', '🐱', '🐰'], hatched: ['🐣'], treats: 3,
  pets: { '🐣': { hearts: 2, played: 0, gifted: '' } }, games: { spell: { plays: 6, levels: { 1: 3 } } }, sound: false, pinHash: 'a'.repeat(64), pinSalt: 'b'.repeat(32),
});
const ipad = await device('ipad', null);

// Wrong passcode first.
ok(/not right/.test(await link(phone, 'wrong-pass')), 'a wrong passcode is refused with a clear message');
await phone.reload(); await phone.waitForSelector('.tile, .home');
ok(/Linked/.test(await link(phone, PASS)), 'the phone links with the passcode');
await phone.screenshot({ path: `${process.argv[2]}/sync-linked.png` });
const si = await syncInfo(phone);
ok(si.token.startsWith('s1.'), 'the device gets a sync-only token');
ok(await phone.evaluate(() => !localStorage.getItem('playlearn:ws-token')), '...and is not signed in to My Worksheets');
ok(progress?.data?.stars === 12 && progress.data.stickers.length === 3, 'her progress is saved on the server');
ok(!('pinHash' in progress.data) && !('sound' in progress.data), 'the play-lock PIN and sound setting stay on the phone');

// The iPad links and gets everything.
ok(/Linked! Her progress from your other devices is here/.test(await link(ipad, PASS)), 'the iPad links and says her progress arrived');
let s = await state(ipad);
ok(s.name === 'Elaina' && s.character === 'fox' && s.stars === 12 && s.stickers.length === 3 && s.hatched[0] === '🐣' && s.games.spell.levels[1] === 3, 'the iPad has her name, Pip, stars, stickers, pet and levels');
ok(!s.pinHash, 'the PIN did not travel');

// She earns on the iPad: it syncs by itself a few seconds later.
await ipad.evaluate(() => document.querySelector('dialog')?.close());
await earn(ipad, (x) => ({ stars: x.stars + 1, stickers: [...x.stickers, '🦊'], treats: x.treats + 1 }));
await ipad.waitForTimeout(5500);
ok(progress.data.stickers.includes('🦊') && progress.data.stars === 13, 'earning on the iPad is saved by itself after a few seconds');

// Meanwhile she earned on the phone too (before it heard from the iPad).
await earn(phone, (x) => ({ stars: x.stars + 2, stickers: [...x.stickers, '🐼'], pets: { ...x.pets, '🐣': { ...x.pets['🐣'], hearts: x.pets['🐣'].hearts + 2 } } }));
await syncNow(phone);
s = await state(phone);
ok(s.stars === 15, 'stars from both devices add up (12 + 1 + 2)');
ok(['🐶', '🐱', '🐰', '🦊', '🐼'].every((e) => s.stickers.includes(e)), 'stickers from both devices are on the phone');
ok(s.treats === 4 && s.pets['🐣'].hearts === 4, 'treats and pet hearts merged');
ok(s.pinHash === 'a'.repeat(64), 'the phone keeps its own PIN');
await syncNow(ipad);
s = await state(ipad);
ok(s.stars === 15 && s.stickers.includes('🐼') && s.pets['🐣'].hearts === 4, 'and the iPad catches up');

// Both save at the same moment: nobody's progress is lost.
await earn(phone, (x) => ({ stars: x.stars + 1 }));
await earn(ipad, (x) => ({ stars: x.stars + 1 }));
await Promise.all([syncNow(phone), syncNow(ipad)]);
await syncNow(phone); await syncNow(ipad);
ok((await state(phone)).stars === 17 && (await state(ipad)).stars === 17 && progress.data.stars === 17, 'two devices saving at once: both stars count');

// My World redraws when progress arrives.
await ipad.evaluate(() => { location.hash = '#/stickers'; }); await ipad.waitForSelector('.world-tabs');
await earn(phone, (x) => ({ stickers: [...x.stickers, '🐸'] }));
await syncNow(phone); await syncNow(ipad);
await ipad.waitForTimeout(500);
ok(await ipad.$('.scene-item[data-emoji="🐸"]'), 'a sticker earned on the phone appears in My World on the iPad');

// Reset on the phone resets everywhere.
await phone.evaluate(async () => { const { store } = await import('/js/core/store.js'); store.reset(); });
await syncNow(phone); await syncNow(ipad);
s = await state(ipad);
ok(s.stars === 0 && (s.stickers || []).length === 0 && s.name === 'Elaina', 'Reset progress on one device resets the others (her name stays)');

// Unlink: stops syncing, keeps progress.
await openGrownUps(phone);
phone.once('dialog', (d) => d.accept());
await phone.click('.sync-box .sc-link:has-text("Unlink")');
ok(!(await syncInfo(phone)) && (await state(phone)).name === 'Elaina', 'unlinking stops sync and keeps her progress on the device');

console.log('errors:', errs);
await b.close(); process.exit(bad || errs.length ? 1 : 0);
