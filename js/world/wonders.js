// Wonders: one number for everything she can collect in My World, so there is always a next thing to find.
import { owned, ownedCommon, ownedRare, STICKERS, RARE } from '../core/stickers.js';
import { store } from '../core/store.js';
import { DECOR, BONUS_DECOR } from './data.js';
import { SECRETS, HATS, POWERS, TREASURES, allCreatures, foundSecrets, hatsOwned, powersOwned, treasuresOwned } from './secrets.js';

/** { found, total, parts: [{ id, icon, label, found, total }] } for the Wonder Book. */
export function wonders() {
  const decorAll = [...DECOR, ...BONUS_DECOR].map((d) => d.emoji);
  const decorHave = new Set((store.get().decor || []).filter((e) => decorAll.includes(e)));
  const parts = [
    { id: 'stickers', icon: '🧸', label: 'Stickers', found: ownedCommon().length, total: STICKERS.length },
    { id: 'rare', icon: '✨', label: 'Rare', found: ownedRare().length, total: RARE.length },
    { id: 'pets', icon: '🐣', label: 'Pets', found: (store.get().hatched || []).length, total: allCreatures().length },
    { id: 'secrets', icon: '🤫', label: 'Secrets', found: foundSecrets().length, total: SECRETS.length },
    { id: 'hats', icon: '👒', label: 'Hats', found: hatsOwned().length, total: HATS.length },
    { id: 'magic', icon: '🪄', label: 'Magic', found: powersOwned(owned()).length, total: POWERS.length },
    { id: 'treasure', icon: '💰', label: 'Treasure', found: treasuresOwned().length, total: TREASURES.length },
    { id: 'decor', icon: '🏡', label: 'Decorations', found: decorHave.size, total: decorAll.length },
  ];
  return { found: parts.reduce((n, p) => n + p.found, 0), total: parts.reduce((n, p) => n + p.total, 0), parts };
}
