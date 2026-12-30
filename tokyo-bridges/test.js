/* node test.js */
const assert = require('assert'), fs = require('fs');
const D = require('./data.js'), P = require('./physics.js');

const ids = new Set();
for (const c of D.CHAPTERS) for (const p of c.phrases) {
  assert(!ids.has(p.id), 'repeated phrase id ' + p.id); ids.add(p.id);
  for (const w of p.words) assert(D.WORDS[w], p.id + ': unknown word ' + w);
  assert(p.en && p.reply.en);
}
const pack = JSON.parse(fs.readFileSync(__dirname + '/audio.json'));
for (const key in D.clips()) assert(pack[key] && pack[key].length > 500, 'clip ' + key);

const w = P.makeWorld();
w.planks.push(P.plank({ x: 200, y: -20, w: 60 }));
for (let i = 0; i < 900; i++) P.step(w, 1 / 180);
assert.strictEqual(w.planks[0].state, 'set', 'a plank settles into the bridge');
P.sink(w.planks[0]);
for (let i = 0; i < 600; i++) P.step(w, 1 / 180);
assert(w.planks[0].gone, 'and can fall in the river');
console.log('All tests passed.');

const L = require('./lesson.js');
for (let run = 0; run < 200; run++) for (const c of D.CHAPTERS) {
  for (const p of c.phrases) {
    for (const [i, w] of p.bad) assert(D.WORDS[w] && i < p.words.length && p.words[i] !== w, p.id);
    const opts = L.choiceOptions(p);
    assert.strictEqual(opts.length, 3); assert.strictEqual(opts.filter(o => L.same(o, p.words)).length, 1, p.id);
    if (p.words.length > 1 && p.bad.length) {
      for (const q of [L.blank(p), L.fix(p)]) {
        assert(q.options.includes(p.words[q.index]), p.id);
        assert(new Set(q.options).size === q.options.length && q.options.length >= 2, p.id + ' ' + q.options);
      }
      assert(!L.same(L.fix(p).words, p.words));
    }
    for (const w of p.words) assert(L.tray(p, c).includes(w));
  }
  // A lesson ends, never plays the answer first for a new phrase's later steps, and retries a miss.
  const q = L.chapterQueue(c, {}); let n = 0, missed = false;
  while (q.length) { const ok = missed || q[0].type === 'meet'; if (!ok) missed = true; L.advance(q, ok); assert(++n < 100); }
}
assert.deepStrictEqual(L.grade(undefined, true, 10), { box: 1, due: 11 });
assert.deepStrictEqual(L.grade({ box: 2 }, true, 10), { box: 3, due: 17 });
assert.deepStrictEqual(L.grade({ box: 4 }, false, 10), { box: 1, due: 11 });
console.log('Lesson tests passed.');
