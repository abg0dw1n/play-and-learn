// Run: node tests/habitats.test.mjs   (My World: who lives where, and spread-out starting spots)
const noop = () => {};
globalThis.window = { addEventListener: noop };
globalThis.speechSynthesis = { getVoices: () => [], addEventListener: noop, cancel: noop };
globalThis.SpeechSynthesisUtterance = function () {};
globalThis.document = { addEventListener: noop, hidden: false };
const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const { HABITATS, homesOf, livesIn } = await import('../js/world/habitats.js');
const { SETS, SCENES, DECOR, BONUS_DECOR } = await import('../js/world/data.js');
const { spreadSpots } = await import('../js/world/scene.js');

let problems = 0;
const ok = (c, m) => { if (!c) { problems++; console.log('  FAIL -', m); } else console.log('  ok -', m); };
const ids = SCENES.map((s) => s.id);
ok(Object.keys(HABITATS).every((k) => ids.includes(k)) && ids.every((k) => HABITATS[k]), 'habitats match the places exactly');
const everyday = SETS.flatMap((s) => s.members);
ok([...everyday, ...DECOR.map((d) => d.emoji), ...BONUS_DECOR.map((d) => d.emoji)].every((e) => homesOf(e)), 'every everyday sticker and decoration has a home');
ok(HABITATS.meadow.length >= 20, 'the free place (meadow) has plenty of residents');
ok(['🐙', '🦀'].every((e) => livesIn(e, 'beach') && !livesIn(e, 'meadow')), 'sea friends live at the beach only');
ok(livesIn('🥇', 'space') && livesIn('🐣', 'candy') && homesOf('🐣') === null, 'rares and pets (not listed) go everywhere');
ok(['🍩', '🦄'].every((e) => livesIn(e, 'candy') && !livesIn(e, 'snow')), 'sweet and fairy friends live in candy land');

const names = ['🐶', '🐱', '🐰', '🐢', '🐸', '🦁', '🐼', '🐨', '🦒', '🐘', '🦊', '🦖'];
const a = spreadSpots(names), b = spreadSpots(names);
ok(names.every((e) => a.get(e).x === b.get(e).x && a.get(e).y === b.get(e).y), 'starting spots are steady');
let min = 999;
for (const e of names) for (const f of names) if (e < f) min = Math.min(min, Math.hypot(a.get(e).x - a.get(f).x, a.get(e).y - a.get(f).y));
ok(min > 8, `friends start well apart (closest ${min.toFixed(1)}%)`);
const more = spreadSpots([...names, '🦋']);
ok(names.every((e) => more.get(e).x === a.get(e).x), 'a new friend does not shuffle the ones already there');
const kept = spreadSpots(names, { '🐶': { x: 50, y: 70 } });
ok(kept.get('🐶').x === 50 && kept.get('🐶').y === 70, 'a friend she moved stays where she put it');
console.log(problems ? `\n${problems} problem(s)` : '\nAll good.');
process.exit(problems ? 1 : 0);
