// Run: node tests/onereward.test.mjs   (one finished game pays out at most one sticker and one gift box)
const noop = () => {};
globalThis.window = { addEventListener: noop };
globalThis.speechSynthesis = { getVoices: () => [], addEventListener: noop, cancel: noop };
globalThis.SpeechSynthesisUtterance = function () {};
globalThis.document = { addEventListener: noop, hidden: false };
const mem = {};
globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: (k) => { delete mem[k]; } };
const { store } = await import('../js/core/store.js');
const { awardRare } = await import('../js/core/stickers.js');
let problems = 0;
const ok = (c, m) => { if (!c) { problems++; console.log('  FAIL -', m); } else console.log('  ok -', m); };

store.reset();
store.set({ difficulty: 1, stickers: ['🐶'] });
// A perfect Balloon Pop stage on Growing Strong earns diamond AND bullseye at once (both "event" stickers).
const first = await awardRare({ id: 'pop' }, { perfect: true, difficulty: 1 });
ok(first.length === 1, `one rare sticker in one finish (${first.map((r) => r.name)})`);
ok(store.get().stickers.length === 2, 'only one sticker was added to her book');
const queued = store.get().rareQueue || [];
ok(queued.length >= 1, `the other rare sticker waits (${queued})`);
let guard = 0, seen = [first[0].emoji];
for (let i = 0; i < 6 && (store.get().rareQueue || []).length; i++) {
  const more = await awardRare({ id: 'pop' }, { perfect: false, difficulty: 1 });
  ok(more.length <= 1, 'the next finish gives at most one');
  seen.push(...more.map((r) => r.emoji)); guard++;
}
ok(new Set(seen).size === seen.length && (store.get().rareQueue || []).length === 0, 'the queue drains, nothing lost or doubled');
ok(['💎', '🎯'].every((e) => store.get().stickers.includes(e)), 'diamond and bullseye both end up in her book');
console.log(problems ? `\n${problems} PROBLEM(S)` : '\nALL ONE-REWARD CHECKS PASSED');
process.exit(problems ? 1 : 0);
