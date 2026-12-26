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
