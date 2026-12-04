// Run: node tests/merge.test.mjs   (merging her progress from two devices)
import { merge, syncable, same, DEVICE_ONLY } from '../js/core/merge.js';

let problems = 0;
const ok = (c, m) => { if (!c) { problems++; console.log('  FAIL -', m); } else console.log('  ok -', m); };

const base = {
  name: 'Elaina', character: 'fox', stars: 10, treats: 4, gifts: 1, eggN: 2, giftsOpened: 3, giftTick: 1,
  stickers: ['🐶', '🐱'], hatched: ['🐣'], secrets: ['sun'], visited: ['meadow'], shinies: [], decor: [],
  games: { spell: { plays: 5, levels: { 1: 2 }, last: 6, of: 8 }, read: { plays: 2 } },
  pets: { '🐣': { hearts: 3, played: 1000, gifted: '' } },
  world: { scene: 'meadow', items: { '🐶': { x: 10, y: 20, s: 1 }, '🐱': { x: 50, y: 50, s: 1 } } },
  daily: { day: '2026-12-04', games: ['spell'], claimed: false },
  hat: null,
};
const clone = (o) => JSON.parse(JSON.stringify(o));

// 1. She plays on the phone while the iPad also played.
{
  const phone = clone(base), ipad = clone(base);
  phone.stars = 12; phone.treats = 5; phone.stickers.push('🐰'); phone.games.spell.plays = 6; phone.games.spell.levels[1] = 3;
  phone.pets['🐣'].hearts = 5; phone.world.items['🐶'] = { x: 80, y: 80, s: 1.5 }; phone.daily.games.push('read');
  ipad.stars = 11; ipad.treats = 3; ipad.stickers.push('🦊'); ipad.games.spell.plays = 7; ipad.games.read.plays = 3;
  ipad.pets['🐣'].hearts = 4; ipad.world.items['🐱'] = { x: 5, y: 5, s: 1 }; ipad.secrets.push('moon'); ipad.daily.claimed = true;
  const m = merge(base, phone, ipad);
  ok(m.stars === 13, 'stars earned on both devices add up (10 +2 +1)');
  ok(m.treats === 4, 'treats: +1 on the phone, -1 eaten on the iPad');
  ok(same(m.stickers.sort(), ['🐰', '🐱', '🐶', '🦊'].sort()), 'stickers found on either device are all kept');
  ok(m.games.spell.plays === 8 && m.games.read.plays === 3, 'plays add up');
  ok(m.games.spell.levels[1] === 3, 'the level changed on the phone wins');
  ok(m.games.spell.last === 6 && m.games.spell.of === 8, 'unchanged score stays');
  ok(m.pets['🐣'].hearts === 6, 'pet hearts from feeding on both devices add up (3 +2 +1)');
  ok(m.world.items['🐶'].x === 80 && m.world.items['🐱'].x === 5, 'each friend stays where it was last moved, on either device');
  ok(same(m.secrets, ['sun', 'moon']), 'secrets from both');
  ok(same(m.daily.games, ['spell', 'read']) && m.daily.claimed === true, 'same day hunt: games combined, claimed if claimed anywhere');
  ok(m.name === 'Elaina' && m.character === 'fox', 'unchanged settings stay');
}

// 2. Settings: whichever side changed it.
{
  const l = clone(base), r = clone(base);
  r.character = 'unicorn'; l.hat = 'crown';
  const m = merge(base, l, r);
  ok(m.character === 'unicorn' && m.hat === 'crown', 'a setting changed on one device is taken from that device');
  l.character = 'panda';
  ok(merge(base, l, r).character === 'panda', 'changed on both: this device wins');
}

// 3. Limits: counts never go below 0 or above their cap.
{
  const l = clone(base), r = clone(base);
  l.treats = 0; r.treats = 1; // ate 4 here, 3 there (only 4 existed)
  l.eggN = 0; r.eggN = 3;     // hatched here, warmed there
  r.treats = 0;
  const m = merge(base, l, r);
  ok(m.treats === 0 && m.eggN === 1, 'counts never go below zero (and the egg keeps the warmth from the other device)');
  l.treats = 30; r.treats = 30;
  ok(merge(base, l, r).treats === 30, 'counts stay within their cap');
}

// 4. First sync from a device (no base): counts take the larger, never double.
{
  const m = merge(null, clone(base), clone(base));
  ok(m.stars === 10 && m.treats === 4 && m.games.spell.plays === 5 && m.pets['🐣'].hearts === 3, 'linking a device that already has the same progress does not double it');
  const fresh = { name: '', stars: 0, stickers: [], games: {} };
  const m2 = merge(null, fresh, clone(base));
  ok(m2.stars === 10 && m2.stickers.length === 2 && m2.games.spell.plays === 5, 'a brand new device picks up her progress');
  ok(m2.name === 'Elaina', 'a new device takes her name and settings from the saved copy');
  const m3 = merge(null, clone(base), { stars: 0, stickers: [] });
  ok(m3.stars === 10 && m3.stickers.length === 2 && m3.name === 'Elaina', 'the first device to link uploads her progress');
}

// 5. New things on one side.
{
  const l = clone(base), r = clone(base);
  l.hatched.push('🦄'); l.pets['🦄'] = { hearts: 0, played: 0, gifted: '' };
  r.games.math = { plays: 1, levels: { 1: 1 } };
  r.world.items['🐰'] = { x: 30, y: 30, s: 1 };
  const m = merge(base, l, r);
  ok(m.hatched.includes('🦄') && m.pets['🦄'].hearts === 0, 'a pet hatched here arrives as a baby');
  ok(m.games.math.plays === 1, 'a game first played on the other device arrives');
  ok(m.world.items['🐰'].x === 30, 'a friend placed on the other device arrives');
}

// 6. Reset: the newest reset wins everywhere.
{
  const l = { ...clone(base), stars: 0, stickers: [], resetAt: 5000 };
  const r = clone(base); r.stars = 20;
  const m = merge(base, l, r);
  ok(m.stars === 0 && m.stickers.length === 0 && m.resetAt === 5000, 'reset here: the other device\'s old progress does not come back');
  const m2 = merge(base, { ...clone(base), stars: 30 }, l);
  ok(m2.stars === 0 && m2.resetAt === 5000, 'reset on the other device: this device starts over too');
  const after = { ...clone(l), stars: 2, resetAt: 5000 };
  ok(merge(l, after, l).stars === 2, 'after a reset, new progress syncs normally');
}

// 7. Daily hunt on different days: the later day wins.
{
  const l = clone(base), r = clone(base);
  r.daily = { day: '2026-12-05', games: ['read'], claimed: false };
  ok(merge(base, l, r).daily.day === '2026-12-05', 'the newer day wins');
  ok(merge(base, r, l).daily.day === '2026-12-05', '...from either side');
}

// 8. Device-only settings never leave the device.
{
  const s = { ...clone(base), sound: true, pinHash: 'a'.repeat(64), pinSalt: 'b'.repeat(32), locked: true, voiceName: 'Samantha', newest: '🐶' };
  const out = syncable(s);
  ok(DEVICE_ONLY.every((k) => !(k in out)) && out.stars === 10, 'sound, PIN, lock and device voice are not synced');
}

// 9. Nothing changed: merging is stable.
{
  ok(same(merge(base, clone(base), clone(base)), merge(base, clone(base), clone(base))) && merge(base, clone(base), clone(base)).stars === 10, 'no changes, no surprises');
  const m = merge(base, clone(base), clone(base));
  ok(same(merge(m, m, m), m), 'merging a merged state with itself changes nothing');
}

console.log(problems ? `\n${problems} PROBLEM(S)` : '\nALL MERGE CHECKS PASSED');
process.exit(problems ? 1 : 0);
