// Browser check of My World: tabs, secrets, magic, the hatching ceremony, pets growing up, hats.
// Needs Playwright and the site on :8091:  python3 -m http.server 8091 & node tests/secrets-e2e.mjs <screenshot-dir>
import { chromium } from 'playwright';
const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 430, height: 900 } });
const page = await ctx.newPage(); const errs = [];
page.on('pageerror', (e) => errs.push(String(e)));
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '  ok -' : '  FAIL -', m); };
const shot = (n, full = false) => page.screenshot({ path: `${process.argv[2]}/${n}.png`, fullPage: full });
const tab = async (label) => { await page.click(`.world-tab[aria-label="${label}"]`); await page.waitForTimeout(350); };
const closeCard = async () => { await page.click('.secret-card .big-btn'); await page.waitForTimeout(400); };
await page.clock.setFixedTime(new Date('2026-11-14T12:00:00'));
await page.goto('http://127.0.0.1:8091/');
await page.evaluate(() => localStorage.setItem('playlearn:v1', JSON.stringify({ stars: 9, stickers: ['🐶','🐱','🐰','🐢','🐸','🦁','🐼','🐉'], eggN: 4, character: 'fox' })));
await page.reload(); await page.evaluate(() => { location.hash = '#/stickers'; }); await page.waitForSelector('.world-tabs'); await page.waitForTimeout(600);

// A ready egg opens the Pets tab.
ok(await page.$('.world-tab.on[aria-label="Pets"]'), 'a ready egg opens the Pets tab');
ok(await page.$('.egg-btn.ready .egg-svg'), 'egg is ready and wobbling');
ok((await page.$$('.egg-btn .crack.on')).length === 4, 'four games, four cracks');
ok(await page.$('.world-tab[aria-label="Pets"]') && !(await page.$('.world-tab.on[aria-label="Pets"] .tab-dot')), 'no dot on the tab she is on');
await shot('pets-egg');

// World tab: magic and the sun secret.
await tab('World'); await page.waitForSelector('.scene');
await page.click('.tool-btn[aria-label="Magic"]'); // magic lives in its own drawer
ok((await page.$$('.magic-btn:not(.locked)')).length === 1, 'dragon sticker unlocked one magic');
await page.click('.magic-btn:not(.locked)'); await page.waitForTimeout(300);
ok(await page.$('.fx-fly'), 'dragon flies across');
ok(await page.$('.world-tab[aria-label="Pets"] .tab-dot'), 'Pets tab shows a dot while the egg waits');
const sunFree = await page.evaluate(() => { const r = document.querySelector('.scene-sun').getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2).classList.contains('scene-sun'); });
ok(sunFree, 'nothing covers the sun');
for (let i = 0; i < 3; i++) { await page.click('.scene-sun', { force: true }); await page.waitForTimeout(100); }
await page.waitForSelector('.secret-overlay'); await shot('secret');
ok(/SECRET FOUND/.test(await page.textContent('.secret-overlay')), 'sun secret celebrated');
await closeCard();
ok(await page.$('.world-tab.on[aria-label="World"]'), 'after a secret she stays on the same tab');

// Pets tab: the wardrobe.
await tab('Pets');
ok(await page.$('.wear-btn[data-hat="shades"]'), 'sunglasses in the wardrobe');
await page.click('.wear-btn[data-hat="shades"]');
await tab('World');
ok(await page.$eval('.map-pip .guide', (g) => g.dataset.hat === '🕶️'), 'Pip wears sunglasses');

// The hatching ceremony: five taps.
await tab('Pets');
await page.click('.egg-btn');
await page.waitForSelector('.hatch-egg');
ok(/TAP TO HATCH/.test(await page.textContent('.secret-overlay')), 'ceremony starts');
for (let i = 0; i < 3; i++) { await page.click('.hatch-egg'); await page.waitForTimeout(250); }
ok((await page.$$('.hatch-egg .crack.on')).length === 7 && (await page.$$('.hatch-dots .on')).length === 3, 'each tap adds a crack and a star');
ok(!(await page.evaluate(() => JSON.parse(localStorage.getItem('playlearn:v1')).hatched || [])).length, 'nothing hatches until the last tap');
await shot('hatch-cracking');
for (let i = 0; i < 2; i++) { await page.click('.hatch-egg'); await page.waitForTimeout(120); }
await page.waitForTimeout(300); await shot('hatch-burst');
await page.waitForFunction(() => /HATCHED/.test(document.querySelector('.secret-overlay')?.textContent || ''));
ok(/A baby/.test(await page.textContent('.secret-overlay')), 'egg hatches a baby');
await page.waitForTimeout(900); await shot('hatch');
await closeCard();
ok(/First hatch/.test(await page.textContent('.secret-overlay')), 'first hatch secret follows');
await closeCard();
const hatched = await page.evaluate(() => JSON.parse(localStorage.getItem('playlearn:v1')).hatched);
ok(hatched.length === 1, 'one creature hatched');
ok(await page.$('.pet-card.stage-0'), 'it is a baby on the Pets tab');

// Feeding: no treats yet, then treats from games.
await page.click('.pet-act[aria-label^="Feed"]'); await page.waitForTimeout(200);
ok(/treat/.test(await page.textContent('.pet-note')), 'no treats: she is told how to get some');
await page.evaluate(async () => { const { store } = await import('/js/core/store.js'); store.set({ treats: 5 }); });
await tab('Book'); await tab('Pets');
ok(/🍎 5/.test(await page.textContent('.treat-num')), 'treats show');
for (let i = 0; i < 3; i++) { await page.click('.pet-act[aria-label^="Feed"]'); await page.waitForTimeout(900); }
await page.waitForSelector('.secret-overlay');
ok(/IT GREW/.test(await page.textContent('.secret-overlay')), 'three treats: the baby grows');
await page.waitForTimeout(900); await shot('grew');
await closeCard();
ok(await page.$('.pet-card.stage-1'), 'now it is young');
ok((await page.$$('.silhouette')).length > 0, 'creatures still to hatch show as silhouettes');
await shot('pets', true);

// World tab: the pet lives there, bigger as it grows; the nest treasure; the dig secret.
await tab('World'); await page.waitForSelector('.scene');
ok(await page.$(`.scene-item[data-emoji="${hatched[0]}"]`), 'creature lives in the world');
ok(await page.$('.scene-item[data-emoji="🪺"]'), 'nest treasure placed');
await page.evaluate(() => document.querySelector('.scene').scrollIntoView({ block: 'center' })); await page.waitForTimeout(300);
const spot = await page.evaluate(() => { const r = document.querySelector('.scene-hill.front').getBoundingClientRect(); for (let y = r.bottom - 10; y > r.top; y -= 12) for (let x = r.left + 10; x < r.right; x += 12) { const e = document.elementFromPoint(x, y); if (e?.classList.contains('scene-hill')) return { x, y }; } return null; });
ok(spot, 'free grass to dig in');
for (let i = 0; i < 5; i++) { await page.mouse.click(spot.x, spot.y); await page.waitForTimeout(80); }
await page.waitForSelector('.secret-overlay'); ok(/Buried/.test(await page.textContent('.secret-overlay')), 'dig secret');
await closeCard();
await shot('world', true);

// Book and Today.
await tab('Book');
ok(/Wonder Book/.test(await page.textContent('.wonder-panel')) && (await page.$$('.wonder-chip')).length === 8, 'Wonder Book with 8 kinds of wonders');
await page.click('.seg-btn:nth-child(2)'); ok(await page.$('.rare-grid'), 'rare view');
await page.click('.seg-btn:nth-child(3)'); ok(await page.$('.secret-row'), 'secrets view');
await shot('book', true);
await tab('Today');
ok(await page.$('.gift-panel') && await page.$('.hunt-pips'), 'Today tab: gifts and the hunt');
await shot('today', true);

// Home Pip wears the hat too.
await page.evaluate(() => { location.hash = '#/'; }); await page.waitForTimeout(500);
ok(await page.$('.guide[data-hat]'), 'hat shows on home Pip');
console.log('errors:', errs);
await b.close(); process.exit(bad || errs.length ? 1 : 0);
