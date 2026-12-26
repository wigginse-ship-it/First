/* node test.js */
const assert = require('assert'), fs = require('fs');
const D = require('./data.js'), L = require('./logic.js'), P = require('./physics.js');

assert(L.parse(['oni', 'o', 'kawa', 'ni', 'osu']).ok);
assert.deepStrictEqual(L.parse(['kawa', 'ni', 'oni', 'o', 'osu']).cmd, L.parse(['oni', 'o', 'kawa', 'ni', 'osu']).cmd, 'particles, not order, give the role');
for (const bad of [[], ['oni', 'o'], ['osu', 'oni', 'o'], ['oni', 'osu'], ['oni', 'akai', 'o', 'osu'], ['kawa', 'o', 'osu'], ['oni', 'ni', 'osu']]) assert(!L.parse(bad).ok, bad.join(' '));

const foes = [{ kind: 'oni', adj: 'aoi', x: 100 }, { kind: 'oni', adj: 'akai', x: 200 }];
const order = L.parse(['aoi', 'oni', 'o', 'osu']).cmd;
assert(L.follows(L.parse(['oni', 'o', 'osu']).cmd, order, foes), 'noun alone picks the nearest');
assert(!L.follows(L.parse(['akai', 'oni', 'o', 'osu']).cmd, order, foes));
assert(!L.follows(L.parse(['oni', 'ni', 'iwa', 'o', 'osu']).cmd, order, foes), 'swapped particles change the meaning');

for (const w of D.WAVES) for (const e of w.enemies) for (const t of w.orders) {
  const words = D.orderWords(t, e);
  assert(L.parse(words).ok, words.join(' '));
  assert(fs.existsSync(`${__dirname}/audio/${D.sentenceKey(words)}.mp3`), 'clip for ' + words.join(' '));
}
for (const id in D.WORDS) assert(fs.existsSync(`${__dirname}/audio/${id}.mp3`), 'clip for ' + id);

const world = P.makeWorld(), a = P.body({ x: 200, y: 150 });
world.bodies.push(a);
for (let i = 0; i < 600; i++) P.step(world, 1 / 180);
assert(a.grounded && Math.abs(a.y + a.r - P.surface(world, a.x)) < 4, 'rests on the bridge');
a.over = true;
for (let i = 0; i < 600; i++) P.step(world, 1 / 180);
assert(a.gone, 'falls into the river');
console.log('All tests passed.');
