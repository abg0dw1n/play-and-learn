// Night mode: from 7:30 in the evening until 6 in the morning the app dims to a calm, sleepy look and Pip yawns.
// Grown-ups can set it to Auto (default), On or Off. Device setting: a bedtime tablet and a daytime phone can differ.
import { store } from './store.js';

export const NIGHT_FROM = 19.5; // 7:30 pm
export const NIGHT_TO = 6;      // 6:00 am
export const MODES = ['auto', 'on', 'off'];

export function nightOn(now = new Date(), mode = store.get().nightMode) {
  if (mode === 'on') return true;
  if (mode === 'off') return false;
  const h = now.getHours() + now.getMinutes() / 60;
  return h >= NIGHT_FROM || h < NIGHT_TO;
}

export function applyNight() { document.documentElement.classList.toggle('night', nightOn()); }

/** Apply now, and again every minute (and when she comes back to the tab) so the evening starts by itself. */
export function watchNight() {
  applyNight();
  setInterval(applyNight, 60 * 1000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) applyNight(); });
}
