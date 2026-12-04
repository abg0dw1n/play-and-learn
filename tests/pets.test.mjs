// Run: node tests/pets.test.mjs   (pets: growth stages, feeding, playing, daily gift, treats, save repair)
const noop = () => {};
globalThis.window = { addEventListener: noop };
globalThis.speechSynthesis = { getVoices: () => [], addEventListener: noop, cancel: noop };
globalThis.SpeechSynthesisUtterance = function () {};
globalThis.document = { addEventListener: noop, hidden: false };
const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const { store } = await import('../js/core/store.js');
const { eggState, warmEgg, hatchEgg, HATCHLINGS } = await import('../js/world/secrets.js');
const P = await import('../js/world/pets.js');
const { afterFinish } = await import('../js/world/progress.js');

let problems = 0;
const ok = (c, m) => { if (!c) { problems++; console.log('  FAIL -', m); } else console.log('  ok -', m); };

ok(P.stageIndex(0) === 0 && P.stageIndex(P.KID_AT - 1) === 0 && P.stageIndex(P.KID_AT) === 1
  && P.stageIndex(P.GROWN_AT - 1) === 1 && P.stageIndex(P.GROWN_AT) === 2, 'stage boundaries: baby < 5 <= young < 12 <= grown-up');
ok(P.STAGES.every((s, i) => !i || s.scale > P.STAGES[i - 1].scale), 'pets get bigger as they grow');

store.reset();
ok(P.petOf('🦔') === null && P.petsOwned().length === 0 && P.stageScale('🐶') === 1, 'nothing hatched: no pets, other friends keep normal size');
ok(!P.feed('🦔').ok && !P.play('🦔').ok && !P.fetchGift('🦔').ok, 'care for a creature that has not hatched does nothing');

// Hatch a real egg: a newborn is a baby.
for (let i = 0; i < 4; i++) warmEgg();
ok(eggState().ready, 'four games make the egg ready');
const baby = hatchEgg(() => 0);
const b = P.petOf(baby.emoji);
ok(b && b.stage === 0 && b.hearts === 0 && b.stageName === 'baby' && b.scale === P.STAGES[0].scale, 'a newborn is a baby with no hearts');
ok(b.left === P.KID_AT && b.pct === 0 && !b.giftReady, 'baby needs hearts to grow and has no gift yet');

// Feeding needs treats.
let r = P.feed(baby.emoji);
ok(!r.ok && r.why === 'treats' && P.petOf(baby.emoji).hearts === 0, 'no treats: feeding is refused and nothing changes');
P.addTreat(3);
ok(store.get().treats === 3, 'treats are added');
r = P.feed(baby.emoji);
ok(r.ok && r.pet.hearts === P.FEED_HEARTS && !r.grew && store.get().treats === 2, 'a treat is spent and gives hearts');
r = P.feed(baby.emoji);
r = P.feed(baby.emoji);
ok(r.ok && r.grew && r.pet.stage === 1 && r.pet.stageName === 'young', 'enough hearts: baby grows into young (and says so)');
ok(store.get().treats === 0 && P.stageScale(baby.emoji) === P.STAGES[1].scale, 'treats used up; the pet stands bigger in the world');
ok(P.addTreat(999) === P.TREAT_MAX, 'treats are capped');
store.set({ treats: 0 });

// Playing: free, once per pet every few minutes.
const t0 = new Date('2026-12-03T10:00:00');
const hearts0 = P.petOf(baby.emoji).hearts;
r = P.play(baby.emoji, t0);
ok(r.ok && r.pet.hearts === hearts0 + P.PLAY_HEARTS, 'playing gives a heart');
r = P.play(baby.emoji, new Date(t0.getTime() + 60 * 1000));
ok(!r.ok && r.why === 'wait' && P.petOf(baby.emoji).hearts === hearts0 + P.PLAY_HEARTS, 'playing again right away waits');
ok(!P.petOf(baby.emoji, new Date(t0.getTime() + 60 * 1000)).playReady && P.petOf(baby.emoji, new Date(t0.getTime() + P.PLAY_WAIT_MS)).playReady, 'playReady follows the wait');
r = P.play(baby.emoji, new Date(t0.getTime() + P.PLAY_WAIT_MS));
ok(r.ok, 'after the wait she can play again');

// Grown-up: a gift once a day.
store.set({ treats: 30 });
while (P.petOf(baby.emoji).stage < 2) P.feed(baby.emoji);
const grown = P.petOf(baby.emoji, t0);
ok(grown.stage === 2 && grown.stageName === 'grown-up' && grown.pct === 100 && grown.left === 0, 'grown-up: stage 3, full bar, nothing left to grow');
ok(grown.giftReady, 'a grown-up pet has a gift ready');
const giftsBefore = store.get().gifts || 0;
ok(P.fetchGift(baby.emoji, t0).ok && store.get().gifts === giftsBefore + 1, 'the gift is a gift box');
ok(!P.fetchGift(baby.emoji, t0).ok && store.get().gifts === giftsBefore + 1 && !P.petOf(baby.emoji, t0).giftReady, 'only one gift a day');
ok(P.fetchGift(baby.emoji, new Date('2026-12-04T09:00:00')).ok, 'a new day, a new gift');
store.set({ gifts: 99 });
P.fetchGift(baby.emoji, new Date('2026-12-05T09:00:00'));
ok(store.get().gifts === 99, 'gift boxes stay capped');

// A young pet cannot fetch gifts.
store.reset();
store.set({ hatched: ['🦔'] });
ok(P.petOf('🦔').stage === 1 && !P.petOf('🦔').giftReady && !P.fetchGift('🦔').ok, 'pets from before this update start young and cannot fetch yet');

// Treats from finished games.
store.reset();
const out1 = afterFinish({ game: { id: 'spell' }, before: [], after: ['🐶'], now: new Date('2026-12-03T10:00:00') });
ok(out1.treats === 1 && store.get().treats === 1, 'a finished game earns one treat');
const out2 = afterFinish({ game: { id: 'spell' }, before: ['🐶'], after: ['🐶', '🐱'], now: new Date('2026-12-03T10:05:00'), perfect: true });
ok(out2.treats === 2 && store.get().treats === 3, 'a perfect game earns two');

// A damaged save can never break the screen (a fresh copy of the store loads the damaged data).
mem['playlearn:v1'] = JSON.stringify({ hatched: ['🦔', '🐹'], treats: 'lots', pets: { '🦔': { hearts: -5, played: 'x', gifted: 'yesterday' }, '👻': { hearts: 5 }, '🐹': 'nope' } });
const damaged = (await import('../js/core/store.js?damaged')).store;
const s = damaged.get();
ok(s.treats === 0, 'bad treats become 0');
ok(s.pets['🦔'] && s.pets['🦔'].hearts === 0 && s.pets['🦔'].played === 0 && s.pets['🦔'].gifted === '', 'a damaged pet entry is repaired');
ok(!s.pets['👻'] && !s.pets['🐹'], 'entries for creatures that never hatched, or that are not objects, are dropped');
ok(HATCHLINGS.length > 0, 'there are creatures to hatch');
store.set({ hatched: ['🦔'], pets: { '🦔': { hearts: 3, played: 0, gifted: '' } }, treats: 4 });
store.reset();
ok(store.get().treats === 0 && Object.keys(store.get().pets).length === 0 && store.get().hatched.length === 0, 'tidying the whole world also clears pets and treats');

console.log(problems ? `\n${problems} PROBLEM(S)` : '\nALL PET CHECKS PASSED');
process.exit(problems ? 1 : 0);
