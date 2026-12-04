// Progress saved on this device (localStorage). Safe if storage is blocked.

const KEY = 'playlearn:v1';
// Sound is never remembered: every time the page loads it starts silent, and a grown-up or child turns it on with the bell.
const defaults = () => ({ name: '', sound: false, stars: 0, games: {}, ttsVoice: 'heart', character: 'bunny',
  shinies: [], decor: [], gifts: 0, giftTick: 0, world: { scene: 'meadow', items: {} },
  secrets: [], hatched: [], eggN: 0, giftsOpened: 0, visited: [], hat: null,
  treats: 0, pets: {} });
const CHARACTER_IDS = ['bunny', 'fox', 'panda', 'dino', 'owl', 'kitty', 'puppy', 'unicorn', 'penguin', 'bear', 'koala'];

// Difficulty modes: 0 = First Steps, 1 = Growing Strong (default), 2 = Super Star
export const DIFFICULTY_NAMES = ['First Steps', 'Growing Strong', 'Super Star'];

// Read saved progress, repairing anything missing or damaged so the app always starts.
function load() {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { /* damaged or blocked */ }
  return repair(saved);
}

// The same checks for progress that arrives from another device (sync.js), so it can never break the app either.
function repair(saved) {
  if (!saved || typeof saved !== 'object' || Array.isArray(saved)) saved = {};
  const s = { ...defaults(), ...saved };
  if (!s.games || typeof s.games !== 'object' || Array.isArray(s.games)) s.games = {};
  if (!Number.isFinite(s.stars) || s.stars < 0) s.stars = 0;
  if (!Number.isFinite(s.resetAt) || s.resetAt < 0) delete s.resetAt; // when "Reset progress" was last used (sync)
  if (typeof s.name !== 'string') s.name = '';
  if (s.ttsVoice !== 'heart' && s.ttsVoice !== 'bella') s.ttsVoice = 'heart';
  if (!CHARACTER_IDS.includes(s.character)) s.character = 'bunny';
  const hexOk = (v, n) => typeof v === 'string' && new RegExp(`^[0-9a-f]{${n}}$`).test(v);
  if (!hexOk(s.pinHash, 64) || !hexOk(s.pinSalt, 32)) { delete s.pinHash; delete s.pinSalt; }
  s.locked = s.locked === true && !!s.pinHash; // locked only counts when there is a PIN to unlock it
  if (!Number.isFinite(s.pinFails) || s.pinFails < 0) s.pinFails = 0;
  if (!Number.isFinite(s.pinWaitUntil)) s.pinWaitUntil = 0;
  s.sound = false; // ignore anything saved by older versions
  if (![0, 1, 2].includes(s.difficulty)) delete s.difficulty;
  if (s.stickers != null && !Array.isArray(s.stickers)) delete s.stickers;
  // My World extras: all repaired to something safe so a damaged save can never break the screen.
  const emojiList = (v, max) => (Array.isArray(v) ? [...new Set(v.filter((e) => typeof e === 'string' && e.length > 0 && e.length <= 12))].slice(0, max) : []);
  s.shinies = emojiList(s.shinies, 100);
  s.decor = emojiList(s.decor, 100);
  const count = (v, max) => (Number.isInteger(v) && v >= 0 ? Math.min(v, max) : 0);
  s.gifts = count(s.gifts, 99);
  s.hatched = emojiList(s.hatched, 50);
  s.eggN = count(s.eggN, 10);
  s.treats = count(s.treats, 30);
  // pets: { emoji: { hearts, played (ms), gifted (YYYY-MM-DD) } } for creatures that hatched.
  const pets = {};
  if (s.pets && typeof s.pets === 'object' && !Array.isArray(s.pets)) {
    for (const [k, v] of Object.entries(s.pets).slice(0, 50)) {
      if (!v || typeof v !== 'object' || k.length > 12 || !s.hatched.includes(k)) continue;
      pets[k] = { hearts: count(v.hearts, 99), played: Number.isFinite(v.played) && v.played > 0 ? v.played : 0, gifted: typeof v.gifted === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v.gifted) ? v.gifted : '' };
    }
  }
  s.pets = pets;
  s.giftsOpened = count(s.giftsOpened, 9999);
  const idList = (v) => (Array.isArray(v) ? [...new Set(v.filter((x) => typeof x === 'string' && /^[a-z]{1,20}$/.test(x)))].slice(0, 50) : []);
  s.secrets = idList(s.secrets);
  s.visited = idList(s.visited);
  s.hat = typeof s.hat === 'string' && /^[a-z]{1,20}$/.test(s.hat) ? s.hat : null;
  s.giftTick = count(s.giftTick, 9);
  const w = s.world && typeof s.world === 'object' && !Array.isArray(s.world) ? s.world : {};
  const items = {};
  if (w.items && typeof w.items === 'object' && !Array.isArray(w.items)) {
    for (const [k, v] of Object.entries(w.items).slice(0, 200)) {
      if (!v || typeof v !== 'object' || k.length > 12) continue;
      const num = (n, lo, hi) => (Number.isFinite(n) ? Math.max(lo, Math.min(hi, n)) : undefined);
      items[k] = { x: num(v.x, 0, 100), y: num(v.y, 0, 100), s: num(v.s, 0.5, 2.5), f: v.f === true, away: v.away === true };
    }
  }
  s.world = { scene: typeof w.scene === 'string' ? w.scene.slice(0, 20) : 'meadow', items };
  const d = s.daily;
  s.daily = d && typeof d === 'object' && /^\d{4}-\d\d-\d\d$/.test(d.day) ? { day: d.day, games: Array.isArray(d.games) ? d.games.filter((g) => typeof g === 'string').slice(0, 20) : [], claimed: d.claimed === true } : undefined;
  const g = s.goal;
  s.goal = g && typeof g === 'object' && Number.isInteger(g.need) && g.need > 0 && g.need <= 200 && Number.isInteger(g.base) && g.base >= 0
    ? { label: String(g.label || '').slice(0, 40), icon: typeof g.icon === 'string' ? g.icon.slice(0, 8) : '🎁', need: g.need, base: g.base, reached: g.reached === true }
    : undefined;
  return s;
}

let state = load();

const listeners = new Set();
function save(notify = true) {
  try { const saved = { ...state }; delete saved.sound; localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* private mode etc. */ }
  if (notify) for (const fn of listeners) { try { fn(); } catch { /* a listener must not break saving */ } }
}

export const store = {
  get: () => state,
  /** Called after every change (sync.js uses it to send her progress soon after she earns something). */
  onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  /** Replace the synced part of her progress (from sync.js); this device's own settings (sound, PIN...) stay. */
  replace(data, keepHere) {
    const here = Object.fromEntries(keepHere.filter((k) => k in state).map((k) => [k, state[k]]));
    state = repair({ ...data, ...here });
    state.sound = here.sound ?? false;
    save(false);
  },
  set(patch) { state = { ...state, ...patch }; save(); },
  game(id) { return state.games[id] || { plays: 0 }; },
  setGame(id, patch) {
    state.games = { ...state.games, [id]: { ...store.game(id), ...patch } };
    save();
  },
  addStar(n = 1) { state.stars += n; save(); return state.stars; },
  // Clears stars, stickers and levels; keeps name, look, sound, difficulty, voice, character, play lock/PIN and Sound Check picks.
  reset() {
    const { name, sound, difficulty, voiceName, soundSpellings, theme, ttsVoice, character, locked, pinSalt, pinHash } = state;
    // resetAt: with sync, the newest reset wins on every device (see merge.js).
    state = { ...defaults(), name, sound, difficulty, voiceName, soundSpellings, theme, ttsVoice, character, locked, pinSalt, pinHash, resetAt: Date.now() };
    save();
  },

  // Difficulty
  getDifficulty() { return state.difficulty ?? 1; },
  setDifficulty(d) { state.difficulty = Math.max(0, Math.min(2, d)); save(); },

  // Each difficulty keeps its own level per game.
  // (Older saves had a single `level`, which was Growing Strong.)
  level(id, d) {
    const g = state.games[id] || {};
    return g.levels?.[d] ?? (d === 1 ? g.level : undefined) ?? 1;
  },
  setLevel(id, d, level) {
    store.setGame(id, { levels: { ...(store.game(id).levels || {}), [d]: level } });
  },
};

/** Highest level a game goes to on a given difficulty. */
export function levelCap(game, d) {
  return game.maxLevels?.[d] ?? game.maxLevel ?? 1;
}
