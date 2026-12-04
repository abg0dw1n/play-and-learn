// Pets: every creature that hatches from the magic egg lives in her world and grows up when she looks after it.
// Finished games earn treats; feeding a pet with a treat (or playing with it) gives hearts; hearts make it grow:
// baby -> young -> grown-up. A grown-up pet finds a little gift for her once a day. Nothing here is ever sad or
// punishing: pets don't get hungry, lonely or sick, they just love the attention.
import { store } from '../core/store.js';
import { allCreatures, isLegendaryCreature } from './secrets.js';

export const KID_AT = 5;          // hearts to become young
export const GROWN_AT = 12;       // hearts to become grown-up
export const TREAT_MAX = 30;
export const FEED_HEARTS = 2;
export const PLAY_HEARTS = 1;
export const PLAY_WAIT_MS = 5 * 60 * 1000; // playing earns a heart at most once per pet every 5 minutes
export const STAGES = [
  { id: 'baby', name: 'baby', scale: 0.7 },
  { id: 'young', name: 'young', scale: 1 },
  { id: 'grown', name: 'grown-up', scale: 1.3 },
];

const get = () => store.get();
const day = (d) => d.toLocaleDateString('en-CA'); // YYYY-MM-DD, her own time zone (same format as the daily hunt)
export const stageIndex = (hearts) => (hearts >= GROWN_AT ? 2 : hearts >= KID_AT ? 1 : 0);
// A creature that hatched before pets existed has no entry: it starts out young so nothing she earned shrinks.
const entry = (emoji) => get().pets?.[emoji] ?? { hearts: KID_AT, played: 0, gifted: '' };
const isPet = (emoji) => (get().hatched || []).includes(emoji);

/** Everything the screen needs to know about one pet, or null if that creature hasn't hatched. */
export function petOf(emoji, now = new Date()) {
  if (!isPet(emoji)) return null;
  const e = entry(emoji);
  const i = stageIndex(e.hearts);
  const next = [KID_AT, GROWN_AT][i]; // undefined once grown
  const base = [0, KID_AT][i] ?? GROWN_AT;
  const info = allCreatures().find((c) => c.emoji === emoji);
  return {
    emoji, name: info?.name || emoji, legendary: isLegendaryCreature(emoji),
    hearts: e.hearts, stage: i, stageName: STAGES[i].name, scale: STAGES[i].scale,
    left: next == null ? 0 : next - e.hearts,
    pct: next == null ? 100 : Math.round(((e.hearts - base) / (next - base)) * 100),
    playReady: now.getTime() - e.played >= PLAY_WAIT_MS,
    giftReady: i === 2 && e.gifted !== day(now),
  };
}
export const petsOwned = (now = new Date()) => (get().hatched || []).map((e) => petOf(e, now)).filter(Boolean);
/** How big a pet stands in her world (1 for anything that isn't a pet). */
export const stageScale = (emoji) => (isPet(emoji) ? STAGES[stageIndex(entry(emoji).hearts)].scale : 1);

function give(emoji, n, patch = {}) {
  const e = entry(emoji);
  const hearts = Math.min(99, e.hearts + n);
  store.set({ pets: { ...get().pets, [emoji]: { ...e, hearts, ...patch } } });
  return { grew: stageIndex(hearts) > stageIndex(e.hearts), pet: petOf(emoji) };
}

/** Feed a pet one treat. { ok, why?, grew, pet } ; why is 'treats' when she has none. */
export function feed(emoji) {
  if (!isPet(emoji)) return { ok: false, why: 'none' };
  const t = get().treats || 0;
  if (t < 1) return { ok: false, why: 'treats' };
  store.set({ treats: t - 1 });
  return { ok: true, ...give(emoji, FEED_HEARTS) };
}
/** Play with a pet. { ok, why?, grew, pet } ; why is 'wait' if she played with it a moment ago. */
export function play(emoji, now = new Date()) {
  if (!isPet(emoji)) return { ok: false, why: 'none' };
  if (now.getTime() - entry(emoji).played < PLAY_WAIT_MS) return { ok: false, why: 'wait' };
  return { ok: true, ...give(emoji, PLAY_HEARTS, { played: now.getTime() }) };
}
/** A grown-up pet finds a gift box, once a day. */
export function fetchGift(emoji, now = new Date()) {
  const p = petOf(emoji, now);
  if (!p?.giftReady) return { ok: false };
  give(emoji, 0, { gifted: day(now) });
  store.set({ gifts: Math.min(99, (get().gifts || 0) + 1) });
  return { ok: true };
}
/** Treats come from finished games. */
export function addTreat(n = 1) {
  const t = Math.min(TREAT_MAX, (get().treats || 0) + n);
  store.set({ treats: t });
  return t;
}
