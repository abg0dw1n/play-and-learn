// What to call each thing in her world (emoji -> spoken name), used by every My World screen.
import { STICKERS, RARE } from '../core/stickers.js';
import { DECOR, BONUS_DECOR } from './data.js';
import { TREASURES, allCreatures } from './secrets.js';

export const NAMES = Object.fromEntries([
  ...STICKERS,
  ...RARE.map((r) => [r.emoji, r.name]),
  ...[...DECOR, ...BONUS_DECOR, ...TREASURES, ...allCreatures()].map((d) => [d.emoji, d.name]),
]);
