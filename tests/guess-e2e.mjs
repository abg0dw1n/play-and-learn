// Browser check of the guessing guard: tapping around until something works earns no sticker; knowing does.
// Needs Playwright and the site on :8091:  python3 -m http.server 8091 & node tests/guess-e2e.mjs <screenshot-dir>
import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 430, height: 900 } });
const page = await ctx.newPage(); const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '  ok -' : '  FAIL -', m); };
const shot = (n) => page.screenshot({ path: `${process.argv[2]}/${n}.png` });
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('playlearn:v1')));
const GAME = 'sight';

await page.goto('http://127.0.0.1:8091/');
await page.evaluate(() => localStorage.setItem('playlearn:v1', JSON.stringify({ name: 'Mia', sound: false, stars: 3, stickers: ['🐶', '🐱', '🐰'], difficulty: 1 })));
await page.reload();

// ---- 1. Guessing: fast wrong taps, then whatever is left ----
await page.evaluate((g) => { location.hash = `#/play/${g}`; }, GAME);
await page.waitForSelector('.choice');
const rounds = await page.$$eval('.progress .dot', (d) => d.length);
for (let r = 0; r < rounds; r++) {
  await page.waitForSelector('.choices:not(.locked) .choice');
  if (r === 0) {
    // A real "guess": tap a wrong answer the moment the answers appear (clicked inside the page, so it is truly quick).
    await page.evaluate(() => document.querySelector('.choice:not([data-correct])').click());
  } else {
    const wrong = await page.$$('.choice:not([data-correct])');
    await wrong[0].click();
  }
  if (r === 0) {
    ok(await page.$('.choices.cooldown'), 'a wrong tap right away: answers pause ("slow down")');
    await shot('guess-cooldown');
  }
  await page.waitForSelector('.choices:not(.locked)', { timeout: 6000 });
  const wrong2 = await page.$$('.choice:not([data-correct]):not(:disabled)');
  if (wrong2.length) {
    await wrong2[0].click();
    if (r === 0) {
      ok(await page.$('.choice[data-correct].hint'), 'second miss: Pip shows the answer');
      ok((await page.$$('.choice:not([data-correct]):not(:disabled)')).length === 0, '...and the other answers stop working');
      await shot('guess-teach');
    }
  }
  await page.click('.choice[data-correct]');
  if (r === 0) ok(await page.$('.progress .dot.practice') && !(await page.$('.progress .dot.on')), 'the round gets a practice dot, not a star');
  await page.click('.next-btn');
}
await page.waitForSelector('.finish');
ok(/Good practice/.test(await page.textContent('.finish')), 'guessing ends with "Good practice!"');
ok(!(await page.$('.pack')), 'no sticker pack');
let s = await saved();
ok(s.stickers.length === 3 && s.stars === 3 && !s.eggN && !s.treats && !s.giftTick, 'no sticker, star, egg warmth, treats or gift progress');
ok(s.games[GAME].last === 0 && s.games[GAME].of === rounds && s.games[GAME].plays === 1, 'the score is saved for grown-ups');
await shot('guess-practice');

// ---- 2. Knowing: the right answer first, after listening ----
await page.click('.finish .again');
await page.waitForSelector('.choice');
for (let r = 0; r < rounds; r++) {
  await page.waitForSelector('.choices:not(.locked) .choice');
  await page.waitForTimeout(900);
  await page.click('.choice[data-correct]');
  if (r === rounds - 1) ok(await page.$$eval('.progress .dot.on', (d) => d.length) === rounds, 'every first-try answer is a gold star');
  await page.click('.next-btn');
}
await page.waitForSelector('.pack');
ok(true, 'knowing the answers earns the sticker pack');
await page.click('.pack', { force: true }); await page.waitForTimeout(800);
ok((await page.$$('.score-stars .on')).length === rounds, 'the finish screen shows her first-try stars');
s = await saved();
ok(s.stickers.length >= 4 && s.stars === 4 && s.eggN === 1 && s.treats === 2, 'sticker (plus any rare it unlocked), star, egg warmth and 2 treats for a perfect game');
await shot('know-finish');

// ---- 3. Pass mark: 5 of 8 first try is enough, 4 is not ----
const { needToPass } = await page.evaluate(async () => { const m = await import('/js/core/finish.js'); return { needToPass: [m.needToPass(8), m.needToPass(10), m.needToPass(6)] }; });
ok(needToPass[0] === 5 && needToPass[1] === 6 && needToPass[2] === 4, 'pass mark is 60% of the rounds (5 of 8)');

// Grown-ups see the score.
console.log('errors:', errs);
await b.close(); process.exit(bad || errs.length ? 1 : 0);
