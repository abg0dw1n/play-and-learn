// Run: node tests/pop.test.mjs   (Balloon Pop stages: harder each time, every goal reachable, stars, progress)
const noop = () => {};
globalThis.window = { addEventListener: noop };
globalThis.speechSynthesis = { getVoices: () => [], addEventListener: noop, cancel: noop };
globalThis.SpeechSynthesisUtterance = function () {};
globalThis.document = { addEventListener: noop, hidden: false };
const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const { store } = await import('../js/core/store.js');
const { STAGES, POINTS, plan, starsFor, progress } = await import('../js/games/pop.js');
const { merge } = await import('../js/core/merge.js');

let problems = 0;
const ok = (c, m) => { if (!c) { problems++; console.log('  FAIL -', m); } else console.log('  ok -', m); };

ok(STAGES.length === 12, '12 stages');
// Harder and harder: never easier than the stage before, on every dial.
const never = (f, cmp, what) => ok(STAGES.every((s, i) => !i || cmp(f(s), f(STAGES[i - 1]))), `${what} never gets easier`);
never((s) => s.rise[1], (a, b) => a <= b, 'speed (time to float away)');
never((s) => s.every, (a, b) => a <= b, 'time between balloons');
never((s) => s.size, (a, b) => a <= b, 'balloon size');
never((s) => s.n, (a, b) => a >= b, 'number of balloons');
never((s) => s.sway, (a, b) => a >= b, 'wobble');
const hard = (s) => (1000 / s.every) * (8 / s.rise[0]) * (64 / s.size) * (1 + s.sway / 60) * (1 + (s.cloud || 0) * 3);
ok(STAGES.every((s, i) => !i || hard(s) >= hard(STAGES[i - 1])), 'overall, each stage is harder than the one before');
ok(hard(STAGES[11]) > hard(STAGES[0]) * 5, 'the finale is far harder than stage 1');

// Every goal can be reached: the goal is at most 85% of the points the stage usually offers.
for (const [i, s] of STAGES.entries()) {
  const g = s.gold || 0, t = s.tough || 0, c = s.cloud || 0;
  const expected = s.n * (g * POINTS.gold + t * POINTS.tough + (1 - g - t - c) * POINTS.normal) + (s.boss ? POINTS.boss : 0);
  ok(s.need <= expected * 0.85 && s.need >= expected * 0.6, `stage ${i + 1}: goal ${s.need} of about ${Math.round(expected)} points is fair`);
}

// New things arrive in order.
const first = (k) => STAGES.findIndex((s) => s[k]);
ok(first('gold') === 3 && first('boss') === 5 && first('tough') === 6 && first('cloud') === 7, 'golden (4), giant (6), tough (7), rain clouds (8)');
ok(STAGES[11].boss > STAGES[5].boss, 'the finale giant balloon needs more taps');

// The plan for a stage.
let seed = 1; const rng = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
for (let k = 0; k < 50; k++) {
  for (const s of STAGES) {
    const p = plan(s, rng);
    if (p.length !== s.n + (s.boss ? 1 : 0) || p[0] === 'cloud' || (s.boss && p.filter((x) => x === 'boss').length !== 1)
      || (!s.cloud && p.includes('cloud')) || (!s.gold && p.includes('gold')) || (!s.tough && p.includes('tough'))) { ok(false, `bad plan for ${s.name}: ${p}`); break; }
  }
}
ok(true, 'plans: right number of balloons, one giant balloon where due, never a rain cloud first, only the kinds a stage has');

// Stars.
ok(starsFor({ points: 6, need: 7, max: 10, perfect: false }) === 0, 'below the goal: not cleared');
ok(starsFor({ points: 7, need: 7, max: 10, perfect: false }) === 1, 'just the goal: 1 star');
ok(starsFor({ points: 9, need: 7, max: 10, perfect: false }) === 2, 'well over the goal: 2 stars');
ok(starsFor({ points: 10, need: 7, max: 10, perfect: true }) === 3, 'everything popped, no rain clouds: 3 stars');

// Progress is saved and can never be broken by bad data.
store.reset();
ok(progress().unlocked === 1 && progress().stars.every((x) => x === 0), 'new: only stage 1 is open');
store.setGame('pop', { stage: 99, stars: [3, 'x', -4, 9] });
const p = progress();
ok(p.unlocked === 12 && p.stars[0] === 3 && p.stars[1] === 0 && p.stars[2] === 0 && p.stars[3] === 3 && p.stars.length === 12, 'bad saved data is kept in range');

// Sync: stages cleared on two devices combine.
const base = { games: { pop: { stage: 3, stars: [3, 2, 0], plays: 2 } } };
const phone = { games: { pop: { stage: 5, stars: [3, 2, 1, 2, 0], plays: 4 } } };
const ipad = { games: { pop: { stage: 4, stars: [3, 3, 2, 0], plays: 3 } } };
const m = merge(base, phone, ipad).games.pop;
ok(m.stage === 5 && m.stars.join() === '3,3,2,2,0' && m.plays === 5, 'sync keeps the furthest stage and the best stars from both devices');

console.log(problems ? `\n${problems} PROBLEM(S)` : '\nALL BALLOON POP CHECKS PASSED');
process.exit(problems ? 1 : 0);
