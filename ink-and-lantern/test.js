// Run: node test.js
const assert = require('assert');
const fs = require('fs');
const D = require('./data.js'), E = require('./engine.js');
const clip = k => assert.ok(fs.existsSync(`${__dirname}/audio/${k}.mp3`), 'missing clip ' + k);
[D.WORDS, D.LINES, D.PHRASES].forEach(o => Object.keys(o).forEach(clip));
Object.values(D.PHRASES).forEach(p => p.parts.forEach(i => assert.ok(D.WORDS[i], 'unknown word ' + i)));
// every id named in the story exists
const src = fs.readFileSync(`${__dirname}/game.js`, 'utf8');
for (const [, id] of src.matchAll(/say\('\w+', '(\w+)'/g)) assert.ok(D.WORDS[id] || D.LINES[id], id);
for (const [, id] of src.matchAll(/build\('(\w+)'/g)) assert.ok(D.PHRASES[id], id);
for (const [, list] of src.matchAll(/learn\(\[([^\]]*)\]/g)) for (const [, id] of list.matchAll(/'(\w+)'/g)) assert.ok(D.WORDS[id], id);

let s = E.fresh();
s = E.grade(s, true, 1000); assert.strictEqual(s.box, 1);
assert.strictEqual(E.grade(s, true, 2000).box, 1, 'not due yet, no promotion');
assert.strictEqual(E.grade({ box: 4, due: 0 }, false, 1).box, 2);
assert.ok(E.options('a', ['a', 'b', 'c', 'd'], 3).includes('a'));
assert.deepStrictEqual(E.review({ a: { box: 3, due: 9e15 }, b: { box: 1, due: 0 } }, ['a', 'b'], 1, 5), ['b']);
const P = require('./physics.js');
const a = P.body({ x: 0, y: 0, vx: 300 }), b = P.body({ x: 30, y: 0 });
assert.ok(P.collide(a, b) > 0 && b.vx > 0 && a.vx < 300, 'momentum passes on');
const fixed = { x: 0, y: 0, r: 10, m: Infinity, vx: 0, vy: 0 }, ball = P.body({ x: 20, y: 0, vx: -200 });
P.collide(fixed, ball); assert.ok(ball.vx > 0 && fixed.x === 0, 'solid things bounce and stay put');
const up = P.body({ x: 100, y: 0, vz: 300 });
for (let i = 0; i < 300; i++) P.step(up, 1 / 60, [0, 480]);
assert.strictEqual(up.z, 0, 'thrown things land');
console.log('all tests passed');
