// Browser check of Balloon Pop's 12 stages: the map, clearing and unlocking, falling short, rain clouds, the finale.
// Needs Playwright and the site on :8091:  python3 -m http.server 8091 & node tests/pop-e2e.mjs <screenshot-dir>
import { chromium } from 'playwright';
const b = await chromium.launch();
const page = await (await b.newContext({ viewport: { width: 430, height: 900 } })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '  ok -' : '  FAIL -', m); };
const shot = (n) => page.screenshot({ path: `${process.argv[2]}/${n}.png` });
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('playlearn:v1')));
// Pops every balloon that isn't a rain cloud (tough and giant ones get tapped until they pop).
const autoPop = (clouds = false) => page.evaluate((c) => {
  window.__pop = setInterval(() => {
    for (const x of document.querySelectorAll(`.pop-field .balloon:not(.popped)${c ? '' : ':not(.cloud)'}`)) x.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true }));
  }, 120);
}, clouds);
const stopPop = () => page.evaluate(() => clearInterval(window.__pop));
// A cleared stage shows the sticker pack first; tapping it reveals the title and buttons.
const openPack = async () => { await page.waitForSelector('.pack'); await page.click('.pack', { force: true }); await page.waitForSelector('.finish .again'); };

await page.goto('http://127.0.0.1:8091/');
await page.evaluate(() => localStorage.setItem('playlearn:v1', JSON.stringify({ name: 'Elaina', sound: false, stickers: ['🐶'], stars: 1 })));
await page.reload();
await page.evaluate(() => { location.hash = '#/play/pop'; });
await page.waitForSelector('.stage-grid');
ok((await page.$$('.stage-btn')).length === 12, 'the map shows 12 stages');
ok((await page.$$('.stage-btn:not(.locked)')).length === 1 && await page.$('.stage-btn.next .stage-num:text-is("1")'), 'only stage 1 is open, and it is next');
await page.click('.stage-btn:nth-child(2)');
ok(await page.$('.stage-grid'), 'a locked stage does not start');
await shot('pop-map');

// Stage 1: pop everything.
await page.click('.finish-actions .big-btn');
await page.waitForSelector('.stage-intro');
ok(/Stage 1/.test(await page.textContent('.prompt')), 'stage 1 starts with its intro');
await autoPop();
await page.waitForSelector('.finish', { timeout: 40000 });
await stopPop();
await openPack();
ok(/Stage 1 cleared! ⭐⭐⭐/.test(await page.textContent('.finish')), 'popping everything: cleared with 3 stars');
ok(/Stage 2/.test(await page.textContent('.finish .again')), 'the button goes to stage 2');
let s = await saved();
ok(s.games.pop.stage === 2 && s.games.pop.stars[0] === 3, 'stage 2 unlocked and the stars saved');

// Stage 2: pop nothing.
const stickersBefore = s.stickers.length;
await page.click('.finish .again');
await page.waitForSelector('.stage-intro');
await page.waitForSelector('.finish.practice', { timeout: 40000 });
ok(/So close/.test(await page.textContent('.finish')), 'not enough points: "So close! Try again"');
s = await saved();
ok(s.stickers.length === stickersBefore && s.games.pop.stage === 2, 'no sticker and no new stage for falling short');

// Stage 8: rain clouds cost points.
await page.evaluate(() => { const x = JSON.parse(localStorage.getItem('playlearn:v1')); x.games.pop.stage = 12; localStorage.setItem('playlearn:v1', JSON.stringify(x)); });
await page.reload(); await page.evaluate(() => { location.hash = '#/play/pop'; }); await page.waitForSelector('.stage-grid');
ok((await page.$$('.stage-btn:not(.locked)')).length === 12, 'with every stage open, all 12 can be picked');
await page.click('.stage-btn:nth-child(8)');
await page.waitForSelector('.pop-field .balloon:not(.cloud)', { timeout: 15000 });
await page.evaluate(() => document.querySelector('.pop-field .balloon:not(.cloud)').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })));
await page.waitForSelector('.pop-field .balloon.cloud', { timeout: 30000 });
const before = Number((await page.textContent('.topbar .star-count')).match(/\d+/)[0]);
await page.evaluate(() => document.querySelector('.pop-field .balloon.cloud').dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true })));
await page.waitForTimeout(100);
const after = Number((await page.textContent('.topbar .star-count')).match(/\d+/)[0]);
ok(after === Math.max(0, before - 2), `popping a rain cloud costs 2 points (${before} -> ${after})`);
await shot('pop-stage8');
await page.click('.topbar .icon-btn'); await page.waitForSelector('.stage-grid');
ok(true, 'back during a stage returns to the map');

// Stage 12: the finale with the giant balloon.
await page.click('.stage-btn:nth-child(12)', { force: true });
await page.waitForSelector('.pop-field .balloon.boss', { timeout: 30000 });
ok(/^\d+$/.test(await page.textContent('.balloon.boss .balloon-label')), 'the giant balloon shows how many taps it needs');
await shot('pop-boss');
await autoPop();
await page.waitForSelector('.finish', { timeout: 60000 });
await stopPop();
await openPack();
ok(/Stage 12 cleared!/.test(await page.textContent('.finish')) && /All stages/.test(await page.textContent('.finish .again')), 'the finale can be cleared, and leads back to all stages');
s = await saved();
ok(s.games.pop.stars[11] >= 1 && s.stickers.length > stickersBefore, 'finale stars saved, and clearing a stage earns the sticker');

console.log('errors:', errs);
await b.close(); process.exit(bad || errs.length ? 1 : 0);
