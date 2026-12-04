// The Today tab of My World: gift boxes, today's sticker hunt, the sticker goal and the trail to the next place.
import { el } from '../core/util.js';
import { store } from '../core/store.js';
import { owned } from '../core/stickers.js';
import { SCENES, unlockedScenes, nextScene } from '../world/data.js';
import { openGiftBox } from '../world/gift.js';
import { dailyToday, goalProgress, DAILY_NEED } from '../world/progress.js';

/** Draws the tab into host. rerender() redraws the whole of My World (a gift can add a sticker, decoration or place). */
export function renderToday(host, { rerender }) {
  const total = owned().length;
  const open = unlockedScenes(total);
  const gifts = store.get().gifts || 0;

  const giftBtn = el('button', { class: `big-btn gift-card${gifts ? ' has' : ''}`, 'aria-label': `Gift boxes: ${gifts}`, disabled: gifts ? null : true },
    '🎁', el('span', {}, gifts ? `${gifts} gift ${gifts === 1 ? 'box' : 'boxes'} to open!` : 'No gift boxes yet'));
  giftBtn.addEventListener('click', () => openGiftBox({ onClose: rerender }));
  const giftCard = el('div', { class: 'panel gift-panel' }, el('h3', {}, '🎁 Gift boxes'), giftBtn,
    el('p', { class: 'bar-note' }, 'You get one for every 3 games, for the daily hunt, and from your grown-up pets!'));

  const daily = dailyToday();
  const hunt = el('div', { class: 'panel' }, el('h3', {}, "🔎 Today's sticker hunt"),
    el('div', { class: 'hunt-pips' }, ...Array.from({ length: DAILY_NEED }, (_, i) => el('span', { class: i < daily.games.length ? 'on' : '' }, '🎮')), el('span', { class: daily.claimed ? 'on' : '' }, '🎁')),
    el('div', { class: 'bar-note' }, el('span', {}, daily.claimed ? 'You did it! 🎉' : `Play ${DAILY_NEED} different games for a gift!`)));

  const goal = goalProgress();
  const goalCard = goal && el('div', { class: 'panel' }, el('h3', {}, `${goal.icon} ${goal.label}`),
    el('div', { class: 'bar' }, el('i', { style: { width: `${Math.round((goal.have / goal.need) * 100)}%` } })),
    el('div', { class: 'bar-note' }, el('span', {}, goal.reached ? 'You did it! Show a grown-up! 🎉' : `${goal.left} more ${goal.left === 1 ? 'sticker' : 'stickers'}`)));

  const nx = nextScene(total);
  const prev = [...open].pop().at;
  const pct = nx ? Math.round(((total - prev) / (nx.at - prev)) * 100) : 100;
  const trail = el('div', { class: 'panel' },
    el('h3', {}, nx ? `🛤️ Trail to ${nx.name}` : '🛤️ You found every place!'),
    el('div', { class: 'trail' }, `${open[open.length - 1].icon}`, el('div', { class: 'bar' }, el('i', { style: { width: `${pct}%` } })), nx ? nx.icon : '🏆'),
    nx && el('div', { class: 'bar-note' }, el('span', {}, `${total} stickers`), el('span', {}, `${nx.at - total} to go`)),
    el('div', { class: 'trail-places' }, SCENES.map((s) => el('span', { class: total >= s.at ? 'on' : '' }, total >= s.at ? s.icon : '🔒'))));

  host.replaceChildren(...[giftCard, hunt, goalCard, trail].filter(Boolean));
}
