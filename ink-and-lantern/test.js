// Run: node test.js
const assert = require('assert');
const fs = require('fs');
const D = require('./data.js'), E = require('./engine.js');
const p = s => E.parse(s.split(' '));

assert.strictEqual(p('teki o tataku').kind, 'hit');
assert.strictEqual(p('fude de teki o tataku').kind, 'hitWith');
assert.ok(E.sameMeaning('teki o fude de tataku'.split(' '), 'fude de teki o tataku'.split(' ')), 'pairs may swap');
assert.ok(E.sameMeaning('teki ni iwa o nageru'.split(' '), 'iwa o teki ni nageru'.split(' ')));
assert.ok(!p('teki de fude o tataku').ok, 'swapping particles changes the meaning');
assert.ok(p('teki de fude o tataku').why.includes('You said'));
assert.ok(!p('tataku teki o').ok, 'action goes last');
assert.ok(!p('teki tataku').ok, 'particle needed');
assert.strictEqual(p('ocha o kudasai').kind, 'request');
assert.ok(!p('teki o kudasai').ok);

for (const g of E.GOALS) {
  assert.ok(g.parse.ok, g.ids.join(' ') + ' ' + g.parse.why);
  assert.ok(g.text, g.ids.join(' '));
}
const clip = k => assert.ok(fs.existsSync(`${__dirname}/audio/${k}.mp3`), 'missing clip ' + k);
D.CARDS.forEach(c => clip(c.id));
D.PROMPTS.forEach(x => clip(x.id));
D.CARDS.filter(c => c.type === 'noun').forEach(c => clip('q_' + c.id));
E.GOALS.forEach(g => E.orders(g.ids).forEach(ids => clip('s_' + ids.join('-'))));
const taught = D.LESSONS.flatMap(l => l.cards);
assert.deepStrictEqual([...taught].sort(), D.CARDS.map(c => c.id).sort(), 'every card is taught once');
assert.strictEqual(D.LESSONS.length, D.ENEMIES.length);

let s = E.fresh();
s = E.grade(s, true, 1000); assert.strictEqual(s.box, 1);
assert.strictEqual(E.grade(s, true, 2000).box, 1, 'not due yet, no promotion');
assert.strictEqual(E.grade({ box: 4, due: 0 }, false, 1).box, 2);
console.log('all tests passed');
