// Progress sync: keeps her progress the same on every device she uses.
//
// A grown-up links a device once (Grown-ups → Sync, with the My Worksheets passcode). The device gets a sync-only
// token: it can read and save her progress and nothing else. After that it syncs by itself:
//   when the app opens, a few seconds after she earns something, when the app is hidden or shown again,
//   and when the internet comes back.
// Each sync: fetch the saved copy, merge it with this device (merge.js), save the result if it changed (only if
// nobody saved in the meantime, otherwise fetch and merge again), then use it here.
// Without internet nothing breaks: she keeps playing and the next sync catches up.
import { store } from './store.js';
import { merge, syncable, same, DEVICE_ONLY } from './merge.js';
import { WORKSHEETS_API } from '../config.js';

const KEY = 'playlearn:sync'; // { token, base, version, at, signin }
const DELAY_MS = 4000;
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { return null; } };
const write = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch { /* private mode */ } };

async function post(body, token) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers['x-parent-token'] = token;
  try {
    const res = await fetch(WORKSHEETS_API, { method: 'POST', headers, body: JSON.stringify(body) });
    let json = {};
    try { json = await res.json(); } catch { /* not JSON */ }
    return { status: res.status, ok: res.ok, json };
  } catch {
    return { status: 0, ok: false, json: {} };
  }
}

const online = () => typeof navigator === 'undefined' || navigator.onLine !== false;
let running = null;
let timer = null;
const listeners = new Set();
const tell = (info) => { for (const fn of listeners) { try { fn(info); } catch { /* ignore */ } } };

async function run() {
  const s = read();
  if (!s?.token) return { ok: false, why: s?.signin ? 'signin' : 'unlinked' };
  if (!online()) return { ok: false, why: 'offline' };
  for (let attempt = 0; attempt < 3; attempt++) {
    const g = await post({ action: 'progressGet' }, s.token);
    if (g.status === 401) { write({ ...s, token: null, signin: true }); tell({ ok: false, why: 'signin' }); return { ok: false, why: 'signin' }; }
    if (!g.ok) return { ok: false, why: g.status ? 'error' : 'offline' };
    let token = g.json.token || s.token;
    const before = syncable(store.get());
    const remote = g.json.data;
    const merged = remote ? merge(s.base, before, remote) : before;
    let version = g.json.version;
    if (!remote || !same(merged, remote)) {
      const p = await post({ action: 'progressPut', data: merged, ifVersion: version }, token);
      if (p.status === 409) continue; // another device saved first: fetch and merge again
      if (p.status === 401) { write({ ...s, token: null, signin: true }); return { ok: false, why: 'signin' }; }
      if (!p.ok) return { ok: false, why: p.status ? 'error' : 'offline' };
      version = p.json.version;
      token = p.json.token || token;
    }
    // Anything she earned while this was talking to the server is kept too.
    const now = syncable(store.get());
    const result = same(now, before) ? merged : merge(before, now, merged);
    const changed = !same(now, result);
    if (changed) store.replace(result, DEVICE_ONLY);
    write({ token, base: merged, version, at: Date.now() });
    const info = { ok: true, changed, at: Date.now() };
    tell(info);
    return info;
  }
  return { ok: false, why: 'busy' };
}

export const sync = {
  /** Is this device linked? */
  linked: () => !!read()?.token,
  /** Linked once, but the link ran out (not used for a month): a grown-up needs to enter the passcode again. */
  needsSignIn: () => !read()?.token && !!read()?.signin,
  /** When this device last synced (ms), or 0. */
  lastSync: () => read()?.at || 0,
  /** Link this device with the parent passcode, then sync. Throws an Error with a message for the grown-up. */
  async link(passcode) {
    const st = await post({ action: 'status' });
    if (st.ok && st.json.hasPasscode === false) throw new Error('Set up a passcode in My Worksheets first, then link this device.');
    const r = await post({ action: 'login', passcode, scope: 'sync' });
    if (!r.ok) throw new Error(r.json.error || (r.status ? 'Something went wrong. Please try again.' : "Can't reach the server. Check the internet connection."));
    const old = read();
    // Keep the last base if this device synced before, so re-linking never double-counts.
    write({ token: r.json.token, base: old?.base ?? null, version: old?.version ?? 0, at: old?.at ?? 0 });
    return sync.now();
  },
  /** Stop syncing on this device (her progress here stays). */
  unlink() { write(null); tell({ ok: false, why: 'unlinked' }); },
  /** Sync now (joins a sync that is already running). */
  now() {
    clearTimeout(timer);
    if (!running) running = run().finally(() => { running = null; });
    return running;
  },
  /** Sync a few seconds from now (many changes in a row become one sync). */
  soon() { if (!sync.linked()) return; clearTimeout(timer); timer = setTimeout(() => sync.now(), DELAY_MS); },
  /** fn({ ok, changed, why }) after each sync. */
  onSync(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  /** Start syncing by itself (called once by app.js). */
  start() {
    store.onChange(() => sync.soon());
    document.addEventListener('visibilitychange', () => { if (sync.linked()) sync.now(); });
    window.addEventListener('online', () => { if (sync.linked()) sync.now(); });
    if (sync.linked()) sync.now();
  },
};
