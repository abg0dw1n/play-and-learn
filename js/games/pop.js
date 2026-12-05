// Balloon Pop — 12 stages that get harder and harder. Each stage has a points goal; clearing it unlocks the next.
// New things arrive along the way: golden balloons (3 points), wobbly ones, a giant balloon to tap lots, tough
// balloons (2 pops), rain clouds NOT to pop (-2 points), then speedy, tiny, a storm, and a grand finale.
// Stars per stage: 1 = cleared, 2 = well over the goal, 3 = popped everything and no rain clouds.
import { el, rand } from '../core/util.js';
import { store } from '../core/store.js';
import { speak, hush, soundToggle } from '../core/voice.js';
import { sfx } from '../core/sfx.js';
import { burstAt } from '../core/confetti.js';
import { renderFinish } from '../core/finish.js';
import { guide } from '../core/guide.js';

const COLORS = ['#ff5d6c', '#ff9f1c', '#43b05c', '#4d96ff', '#8e5bd9', '#ff6fb5', '#22b8cf'];
// n balloons; need points to clear; rise = seconds to float off the top; every = ms between balloons; size px;
// sway px either side; gold / tough / cloud = chance of each kind; boss = taps the giant balloon needs.
export const STAGES = [
  { name: 'Slow and easy', icon: '🎈', say: 'Pop the balloons!', n: 10, need: 7, rise: [7, 8.5], every: 1200, size: 72, sway: 0 },
  { name: 'A little faster', icon: '🎈', say: 'They are a little faster now!', n: 12, need: 9, rise: [6, 7.5], every: 1000, size: 68, sway: 0 },
  { name: 'Lots of balloons', icon: '🎈', say: 'Here come lots of balloons!', n: 16, need: 12, rise: [5.5, 7], every: 850, size: 64, sway: 0 },
  { name: 'Golden balloons', icon: '⭐', say: 'Golden balloons are worth three!', n: 16, need: 16, rise: [5.5, 7], every: 850, size: 64, sway: 0, gold: 0.15 },
  { name: 'Wobbly balloons', icon: '〰️', say: 'Wobbly balloons! Watch them wiggle!', n: 18, need: 17, rise: [5, 6.5], every: 800, size: 62, sway: 30, gold: 0.12 },
  { name: 'Giant balloon', icon: '🎈', say: 'A giant balloon is coming! Tap it lots!', n: 18, need: 20, rise: [5, 6.5], every: 800, size: 60, sway: 30, gold: 0.12, boss: 6 },
  { name: 'Tough balloons', icon: '💪', say: 'Tough balloons need two pops!', n: 20, need: 18, rise: [4.6, 6], every: 750, size: 60, sway: 34, gold: 0.1, tough: 0.2 },
  { name: 'Rain clouds', icon: '🌧️', say: 'Watch out! Do not pop the rain clouds!', n: 22, need: 20, rise: [4.5, 6], every: 700, size: 58, sway: 36, gold: 0.1, tough: 0.15, cloud: 0.15 },
  { name: 'Speedy balloons', icon: '💨', say: 'Speedy balloons! Be quick!', n: 24, need: 22, rise: [3.8, 5], every: 650, size: 56, sway: 40, gold: 0.1, tough: 0.2, cloud: 0.15 },
  { name: 'Tiny balloons', icon: '🔍', say: 'Tiny balloons! Look closely!', n: 24, need: 22, rise: [3.8, 5], every: 650, size: 46, sway: 40, gold: 0.12, tough: 0.2, cloud: 0.18 },
  { name: 'Balloon storm', icon: '🌪️', say: 'A balloon storm! Pop pop pop!', n: 30, need: 28, rise: [3.4, 4.6], every: 520, size: 46, sway: 50, gold: 0.12, tough: 0.25, cloud: 0.2 },
  { name: 'Grand finale', icon: '🏆', say: 'The grand finale! Pop the giant balloon!', n: 30, need: 34, rise: [3.2, 4.4], every: 500, size: 44, sway: 56, gold: 0.12, tough: 0.25, cloud: 0.2, boss: 12 },
];
export const POINTS = { normal: 1, gold: 3, tough: 2, boss: 10, cloud: -2 };
// Spoken lines (plain strings so they can be recorded: tools/ui-lines.json).
export const LINES = {
  pick: 'Pick a stage!',
  stage: (i) => `Stage ${i + 1}!`,
  cleared: 'You cleared the stage!',
  champion: 'You beat every stage! You are a balloon champion!',
  close: 'So close! Try again!',
};

const between = ([a, b]) => a + Math.random() * (b - a);

/** The balloons of one stage, in order: n of them by the stage's chances, plus the giant one in the middle. */
export function plan(stage, rng = Math.random) {
  const kinds = [];
  for (let i = 0; i < stage.n; i++) {
    const r = rng();
    const g = stage.gold || 0, t = stage.tough || 0, c = stage.cloud || 0;
    // Never start with a rain cloud: the first balloon should always be a friendly one.
    kinds.push(r < g ? 'gold' : r < g + t ? 'tough' : r < g + t + c && i > 0 ? 'cloud' : 'normal');
  }
  if (stage.boss) kinds.splice(Math.floor(stage.n / 2), 0, 'boss');
  return kinds;
}

/** Stars for a finished stage: 0 = not cleared yet. max = all the points she could have got. */
export function starsFor({ points, need, max, perfect }) {
  if (points < need) return 0;
  if (perfect) return 3;
  return points >= need + Math.ceil((max - need) / 2) ? 2 : 1;
}

/** Her stage progress: { unlocked: 1..12, stars: [12 numbers] }. */
export function progress() {
  const g = store.game('pop');
  const stars = STAGES.map((_, i) => Math.max(0, Math.min(3, Number(g.stars?.[i]) || 0)));
  const unlocked = Math.max(1, Math.min(STAGES.length, Number(g.stage) || 1));
  return { unlocked, stars };
}
function saveCleared(i, stars) {
  const p = progress();
  p.stars[i] = Math.max(p.stars[i], stars);
  store.setGame('pop', { stage: Math.max(p.unlocked, Math.min(STAGES.length, i + 2)), stars: p.stars });
}

export default {
  id: 'pop',
  title: 'Balloon Pop',
  emoji: '🎈',
  color: '#ff5d6c',
  blurb: '12 stages of balloons!',
  fun: true,
  maxLevels: [1, 1, 1],

  run(root, game, nav) {
    let alive = true;
    let timers = [];
    const later = (fn, ms) => { timers.push(setTimeout(() => alive && fn(), ms)); };
    const stopStage = () => { timers.forEach(clearTimeout); timers = []; };
    const leaveGame = nav.onBack || nav.onHome;

    const screen = (...kids) => {
      stopStage();
      root.innerHTML = '';
      root.className = `screen game theme-${game.id} pop`;
      root.style.setProperty('--accent', game.color);
      root.append(...kids);
    };
    const header = (back, middle) => el('header', { class: 'topbar' },
      el('button', { class: 'icon-btn', 'aria-label': 'Back', onclick: back }, '⬅️'), middle, el('div', { class: 'topbar-right' }, soundToggle()));

    // ---- the stage map ----
    function showMap() {
      const { unlocked, stars } = progress();
      const next = Math.min(unlocked, STAGES.length) - 1;
      const total = stars.reduce((a, b) => a + b, 0);
      screen(
        header(leaveGame, el('div', { class: 'star-count' }, `⭐ ${total} / ${STAGES.length * 3}`)),
        el('h2', { class: 'prompt' }, 'Pick a stage!'),
        el('div', { class: 'stage-grid' }, STAGES.map((s, i) => {
          const open = i < unlocked;
          const b = el('button', { class: `stage-btn${open ? '' : ' locked'}${i === next ? ' next' : ''}${stars[i] === 3 ? ' gold' : ''}`, 'aria-label': open ? `Stage ${i + 1}, ${s.name}, ${stars[i]} stars` : `Stage ${i + 1}, locked` },
            el('span', { class: 'stage-num' }, open ? String(i + 1) : '🔒'),
            el('span', { class: 'stage-icon' }, open ? s.icon : ''),
            el('span', { class: 'stage-stars' }, open ? [0, 1, 2].map((k) => (k < stars[i] ? '⭐' : '☆')).join('') : ''));
          b.addEventListener('click', () => { if (!open) { sfx.tap(); speak('Clear the stage before it to open this one!'); return; } sfx.tap(); play(i); });
          return b;
        })),
        el('div', { class: 'finish-actions' }, el('button', { class: 'big-btn again', onclick: () => { sfx.tap(); play(next); } }, `▶️ Play stage ${next + 1}`)));
      speak(LINES.pick);
    }

    // ---- one stage ----
    function play(i) {
      const st = STAGES[i];
      const kinds = plan(st);
      let spawned = 0, gone = 0, points = 0, max = 0, missedPop = 0, cloudHit = false;
      const score = el('div', { class: 'star-count' }, `⭐ 0 / ${st.need}`);
      const bar = el('i', { style: { width: '0%' } });
      const field = el('div', { class: 'pop-field' });
      screen(
        header(() => { sfx.tap(); hush(); showMap(); }, score),
        el('h2', { class: 'prompt' }, `Stage ${i + 1}: ${st.name}`),
        el('div', { class: 'bar pop-goal' }, bar),
        field);

      const intro = el('div', { class: 'stage-intro' }, el('div', { class: 'stage-intro-icon' }, st.icon), el('div', {}, `Stage ${i + 1}`), el('small', {}, st.say));
      field.append(intro);
      later(() => intro.remove(), 2400);
      speak([LINES.stage(i), st.say]);

      const add = (n, near) => {
        points = Math.max(0, points + n);
        score.textContent = `⭐ ${points} / ${st.need}`;
        bar.style.width = `${Math.min(100, Math.round((points / st.need) * 100))}%`;
        score.classList.toggle('done', points >= st.need);
        const r = near.getBoundingClientRect();
        const f = el('span', { class: `pop-float${n < 0 ? ' minus' : ''}`, style: { left: `${r.left + r.width / 2}px`, top: `${r.top + r.height / 3}px` } }, n > 0 ? `+${n}` : String(n));
        document.body.append(f);
        setTimeout(() => f.remove(), 900);
      };

      function settle() {
        gone++;
        if (spawned >= kinds.length && gone >= kinds.length) later(finish, 600);
      }

      function spawn() {
        const kind = kinds[spawned];
        const size = kind === 'boss' ? Math.round(st.size * 2.4) : st.size;
        const rise = kind === 'boss' ? 11 : kind === 'gold' ? between(st.rise) * 0.7 : between(st.rise);
        if (kind !== 'cloud') max += POINTS[kind];
        let taps = kind === 'tough' ? 2 : kind === 'boss' ? st.boss : 1;
        const label = el('span', { class: 'balloon-label' }, kind === 'gold' ? '⭐' : kind === 'tough' ? '●●' : kind === 'boss' ? String(taps) : kind === 'cloud' ? '🌧️' : '');
        const b = el('button', { class: `balloon ${kind}`, 'aria-label': kind === 'cloud' ? 'Rain cloud, do not pop' : 'Balloon', style: {
          '--c': kind === 'gold' ? '#ffcc2e' : COLORS[rand(COLORS.length)], '--rise': `${rise}s`, '--w': `${size}px`, '--h': `${Math.round(size * (kind === 'cloud' ? 0.8 : 1.24))}px`,
          '--sway': `${kind === 'boss' ? Math.min(st.sway, 20) : st.sway}px`, '--swayT': `${between([0.9, 2.2])}s`, left: `${3 + rand(kind === 'boss' ? 50 : 84)}%` } }, label);
        // Each balloon leaves exactly once: popped, floated off the top, or (backup) its time ran out.
        let left = false;
        const leave = () => {
          if (left) return;
          left = true;
          if (!b.classList.contains('popped') && kind !== 'cloud') missedPop++;
          b.remove(); settle();
        };
        b.addEventListener('pointerdown', (e) => {
          if (left || b.classList.contains('popped')) return;
          e.preventDefault();
          if (kind === 'cloud') {
            if (b.classList.contains('zapped')) return;
            b.classList.add('zapped'); cloudHit = true; sfx.oops(); add(POINTS.cloud, b);
            return;
          }
          taps--;
          if (taps > 0) {
            b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
            if (kind === 'tough') { label.textContent = '●'; sfx.critter('boing'); } else { label.textContent = String(taps); sfx.critter('crack'); burstAt(b, 10); }
            return;
          }
          b.classList.add('popped');
          if (kind === 'boss') { sfx.fanfare(); burstAt(b, 120); } else { (kind === 'gold' ? sfx.critter('sparkle') : sfx.yes()); burstAt(b, kind === 'gold' ? 50 : 24); }
          add(POINTS[kind], b);
          later(leave, 180);
        });
        b.addEventListener('animationend', (e) => { if (e.animationName === 'rise' && !b.classList.contains('popped')) leave(); });
        later(() => { if (!b.classList.contains('popped')) leave(); }, rise * 1000 + 800);
        field.append(b);
        spawned++;
        if (spawned < kinds.length) later(spawn, (kind === 'boss' ? st.every * 1.5 : st.every) * (0.7 + Math.random() * 0.6));
      }

      function finish() {
        const stars = starsFor({ points, need: st.need, max, perfect: missedPop === 0 && !cloudHit });
        if (!stars) { tryAgain(i, points); return; }
        saveCleared(i, stars);
        const last = i === STAGES.length - 1;
        renderFinish(root, game, {
          ...nav,
          onRestart: last ? () => showMap() : () => play(i + 1),
        }, {
          alive: () => alive,
          perfect: stars === 3,
          title: `Stage ${i + 1} cleared! ${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}`,
          say: last ? LINES.champion : LINES.cleared,
          againLabel: last ? '🗺️ All stages' : `➡️ Stage ${i + 2}`,
        });
      }

      later(spawn, 2200); // after the stage intro
    }

    // Not enough points: no prize, just a cheerful "so close" and another go.
    function tryAgain(i, points) {
      const st = STAGES[i];
      screen(el('div', { class: 'finish practice' }, guide('happy', 120, 'finish-pip', store.get().character),
        el('div', { class: 'finish-stage' },
          el('h2', {}, 'So close! 💪'),
          el('p', { class: 'earned' }, `You got ${points} of ${st.need} points. Try again!`),
          ...(st.cloud ? [el('p', { class: 'practice-tip' }, '🌧️ Remember: don’t pop the rain clouds!')] : []),
          el('div', { class: 'finish-actions' },
            el('button', { class: 'big-btn again', onclick: () => { sfx.tap(); play(i); } }, '🔁 Try again'),
            el('button', { class: 'big-btn home', onclick: () => { sfx.tap(); showMap(); } }, '🗺️ Stages')))));
      sfx.yes();
      speak(LINES.close);
    }

    showMap();
    return () => { alive = false; stopStage(); hush(); };
  },
};
