// Merging her progress from two devices (see sync.js). Pure functions, no storage, so they are easy to test.
//
// base   = what this device and the server agreed on at the last sync (null if this device never synced)
// local  = this device now
// remote = the server now (which may include progress from her other devices)
//
// Rules:
//   things she collects (stickers, hatched pets, secrets...)  -> both devices' finds are kept (union)
//   counts (stars, treats, plays, pet hearts...)              -> server + what changed here since the last sync,
//                                                                so earning on two devices adds up
//   everything else (name, Pip, hat, levels, layout...)       -> whichever side changed it (this device if both did)
//   "Reset progress" in Grown-ups                             -> the newest reset wins everywhere
//
// Without a base (a device's first sync) counts take the larger of the two, so linking a device twice never doubles,
// and everything else comes from the server (a new device adopts her progress) unless the server has nothing yet.

/** Settings that belong to one device and are never synced: sound, the play-lock PIN, the device voice. */
export const DEVICE_ONLY = ['sound', 'pinHash', 'pinSalt', 'locked', 'pinFails', 'pinWaitUntil', 'voiceName', 'soundSpellings', 'newest', 'nightMode'];

/** The part of the saved state that syncs. */
export function syncable(state) {
  const out = { ...state };
  for (const k of DEVICE_ONLY) delete out[k];
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k];
  return out;
}

const COUNTERS = { stars: [0, 1e6], gifts: [0, 99], eggN: [0, 10], treats: [0, 30], giftsOpened: [0, 9999], giftTick: [0, 9] };
const SETS = ['stickers', 'shinies', 'decor', 'hatched', 'secrets', 'visited', 'rareQueue'];
const SPECIAL = new Set([...Object.keys(COUNTERS), ...SETS, 'games', 'pets', 'world', 'daily', 'resetAt']);

export const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const num = (v) => (Number.isFinite(v) ? v : 0);
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const keys = (...os) => [...new Set(os.flatMap((o) => Object.keys(obj(o))))];


export function merge(base, local, remote) {
  const fresh = base == null; // first sync from this device
  const b = obj(base), l = obj(local), r = obj(remote);

  // A reset ("start over") wins over everything that came before it.
  if (num(l.resetAt) !== num(r.resetAt)) return num(l.resetAt) > num(r.resetAt) ? { ...l } : { ...r };

  /** This device's value if it changed since the last sync, otherwise the server's. */
  const pick = (bv, lv, rv) => (fresh ? (rv !== undefined ? rv : lv) : same(lv, bv) ? rv : lv);
  const count = (bv, lv, rv, [lo, hi]) => Math.max(lo, Math.min(hi, fresh ? Math.max(num(lv), num(rv)) : num(rv) + num(lv) - num(bv)));
  const out = {};

  for (const k of keys(r, l)) if (!SPECIAL.has(k)) {
    const v = pick(b[k], l[k], r[k]);
    if (v !== undefined) out[k] = v;
  }
  if (l.resetAt || r.resetAt) out.resetAt = num(l.resetAt);
  for (const [k, range] of Object.entries(COUNTERS)) if (k in l || k in r) out[k] = count(b[k], l[k], r[k], range);
  for (const k of SETS) if (k in l || k in r) out[k] = [...new Set([...arr(r[k]), ...arr(l[k])])];

  // Games: plays add up; levels and the last score go with whichever side changed them.
  const games = {};
  for (const id of keys(r.games, l.games)) {
    const gb = obj(b.games?.[id]), gl = obj(l.games?.[id]), gr = obj(r.games?.[id]);
    const g = {};
    for (const k of keys(gr, gl)) {
      if (k === 'plays') g.plays = count(gb.plays, gl.plays, gr.plays, [0, 1e6]);
      // Balloon Pop stages: the furthest stage reached and the best stars per stage, from either device.
      else if (k === 'stage') g.stage = Math.max(num(gl.stage), num(gr.stage));
      else if (k === 'stars') g.stars = Array.from({ length: Math.max(arr(gl.stars).length, arr(gr.stars).length) }, (_, i) => Math.max(num(arr(gl.stars)[i]), num(arr(gr.stars)[i])));
      else if (k === 'levels') {
        g.levels = {};
        for (const d of keys(gr.levels, gl.levels)) {
          const v = pick(obj(gb.levels)[d], obj(gl.levels)[d], obj(gr.levels)[d]);
          if (v !== undefined) g.levels[d] = v;
        }
      } else if (k === 'last' || k === 'of') {
        const [last, of] = pick([gb.last, gb.of], [gl.last, gl.of], [gr.last, gr.of]);
        if (of !== undefined) Object.assign(g, { last, of });
      } else {
        const v = pick(gb[k], gl[k], gr[k]);
        if (v !== undefined) g[k] = v;
      }
    }
    games[id] = g;
  }
  if ('games' in l || 'games' in r) out.games = games;

  // Pets: hearts add up; the latest play and gift dates win.
  if ('pets' in l || 'pets' in r) {
    out.pets = {};
    for (const e of keys(r.pets, l.pets)) {
      const pb = obj(b.pets?.[e]), pl = obj(l.pets?.[e]), pr = obj(r.pets?.[e]);
      // A pet new on one side starts from that side's numbers.
      const hearts = !(e in obj(r.pets)) ? num(pl.hearts) : !(e in obj(l.pets)) ? num(pr.hearts) : count(pb.hearts, pl.hearts, pr.hearts, [0, 99]);
      out.pets[e] = { hearts, played: Math.max(num(pl.played), num(pr.played)), gifted: [pl.gifted || '', pr.gifted || ''].sort().pop() };
    }
  }

  // Her world: the place she's in and each friend's spot go with whichever side moved it.
  if ('world' in l || 'world' in r) {
    const wb = obj(b.world), wl = obj(l.world), wr = obj(r.world);
    const items = {};
    for (const e of keys(wr.items, wl.items)) {
      const v = pick(obj(wb.items)[e], obj(wl.items)[e], obj(wr.items)[e]);
      if (v !== undefined) items[e] = v;
    }
    out.world = { scene: pick(wb.scene, wl.scene, wr.scene) ?? 'meadow', items };
  }

  // Today's hunt: the later day wins; the same day combines the games played on both.
  if (l.daily || r.daily) {
    const dl = l.daily, dr = r.daily;
    if (!dl || !dr || dl.day !== dr.day) out.daily = (!dr || (dl && dl.day > dr.day)) ? dl : dr;
    else out.daily = { day: dl.day, games: [...new Set([...arr(dr.games), ...arr(dl.games)])], claimed: !!(dl.claimed || dr.claimed) };
  }
  return out;
}
