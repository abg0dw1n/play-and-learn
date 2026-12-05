// Browser check of the play lock: there is always a visible way back to Grown-ups, the PIN unlocks, and
// "Forgot PIN?" lets a grown-up in with a times-table question (clearing the old PIN).
// Needs Playwright and the site on :8091:  python3 -m http.server 8091 & node tests/lock-e2e.mjs <screenshot-dir>
import { chromium } from 'playwright';
const b = await chromium.launch();
const page = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
let bad = 0; const ok = (c, m) => { if (!c) bad++; console.log(c ? '  ok -' : '  FAIL -', m); };
const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('playlearn:v1')));
const hold = async (sel) => { await page.dispatchEvent(sel, 'pointerdown'); await page.waitForTimeout(1400); };
const typePin = async (pin) => { for (const d of pin) await page.click(`dialog .pin-key:text-is("${d}")`); await page.waitForTimeout(250); };

await page.goto('http://127.0.0.1:8091/');
await page.evaluate(() => localStorage.setItem('playlearn:v1', JSON.stringify({ name: 'Elaina', sound: false })));
await page.reload(); await page.waitForSelector('.tile');

// Lock it with PIN 2468.
await hold('.grownups');
await page.waitForSelector('.grownups-dialog');
await page.click('.grownups-dialog button:has-text("Lock the app")');
await typePin('2468'); await typePin('2468');
await page.waitForTimeout(400);
ok((await saved()).locked === true, 'locked with a PIN');
await page.evaluate(() => { location.hash = '#/'; }); await page.waitForTimeout(300);
ok(/Grown-ups \(hold\)/.test(await page.textContent('.home .grownups')), 'locked: the Grown-ups button is still on the home screen');
const badge = await page.$eval('.lock-badge', (x) => getComputedStyle(x).opacity);
ok(Number(badge) === 1, 'the corner lock badge is fully visible');
await page.screenshot({ path: `${process.argv[2]}/lock-home.png` });

// The PIN unlocks.
await hold('.home .grownups');
await page.waitForSelector('.pin-dialog');
ok(await page.$('.pin-forgot'), 'the PIN pad offers "Forgot PIN?"');
await typePin('1111');
ok(/Not right/.test(await page.textContent('.pin-msg')), 'a wrong PIN is refused');
await typePin('2468');
ok((await saved()).locked === false && !(await page.$('.lock-badge')), 'the right PIN unlocks');
ok(await page.$('.home .grownups'), 'Grown-ups button is back');

// Lock again (same PIN, no prompt), then forget it.
await hold('.home .grownups'); await page.waitForSelector('.grownups-dialog');
await page.click('.grownups-dialog button:has-text("Lock the app")'); await page.waitForTimeout(400);
ok((await saved()).locked === true, 'locked again');
await page.evaluate(() => { location.hash = '#/'; }); await page.waitForTimeout(300);
await hold('.lock-badge');
await page.waitForSelector('.pin-dialog');
await page.click('.pin-forgot');
await page.waitForSelector('.gate-dialog');
await page.fill('.gate-dialog input', '1'); await page.press('.gate-dialog input', 'Enter');
ok(/Not right/.test(await page.textContent('.gate-dialog .pin-msg')) && (await saved()).locked === true, 'a wrong answer keeps it locked (and asks a new question)');
await page.screenshot({ path: `${process.argv[2]}/lock-gate.png` });
const [x, y] = (await page.textContent('.gate-q')).match(/\d+/g).map(Number);
await page.fill('.gate-dialog input', String(x * y)); await page.click('.gate-actions .pin-key:has-text("OK")');
await page.waitForTimeout(400);
const s = await saved();
ok(s.locked === false && !s.pinHash, 'the right answer unlocks and clears the old PIN');
ok(await page.$('.home .grownups') && !(await page.$('.lock-badge')), 'Grown-ups is reachable again');

console.log('errors:', errs);
await b.close(); process.exit(bad || errs.length ? 1 : 0);
