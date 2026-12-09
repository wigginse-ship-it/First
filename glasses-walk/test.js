// Run: node test.js
const assert = require('assert');
const N = require('./nav.js');

const proj = N.makeProjector({ lat: 37.7749, lon: -122.4194 });
const xy = proj.toXY(37.7749 + 0.001, -122.4194);
assert(Math.abs(xy.y - 110.54) < 0.01 && Math.abs(xy.x) < 1e-9, 'projection north');
const ll = proj.toLL(100, 200), back = proj.toXY(ll.lat, ll.lon);
assert(Math.abs(back.x - 100) < 1e-6 && Math.abs(back.y - 200) < 1e-6, 'round trip');

assert.strictEqual(N.bearing(0, 1), 0); assert.strictEqual(N.bearing(1, 0), 90); assert.strictEqual(N.bearing(0, -1), 180); assert.strictEqual(N.bearing(-1, 0), 270);
assert.strictEqual(N.angleDiff(350, 10), 20); assert.strictEqual(N.angleDiff(10, 350), -20);

// facing east, a point to the east is dead ahead; north is on your left
let f = N.toForward(10, 0, 90); assert(Math.abs(f.x) < 1e-9 && Math.abs(f.y - 10) < 1e-9, 'east ahead');
f = N.toForward(0, 10, 90); assert(Math.abs(f.x + 10) < 1e-9 && Math.abs(f.y) < 1e-9, 'north on left');

// route: north 100 m, then east 100 m
const mkLL = (x, y) => { const p = proj.toLL(x, y); return [p.lon, p.lat]; };
const osrm = {
  distance: 200, duration: 150, geometry: { coordinates: [mkLL(0, 0), mkLL(0, 100), mkLL(100, 100)] },
  legs: [{ steps: [
    { maneuver: { type: 'depart', location: mkLL(0, 0) }, name: 'A St', distance: 100 },
    { maneuver: { type: 'turn', modifier: 'right', location: mkLL(0, 100) }, name: 'B St', distance: 100 },
    { maneuver: { type: 'arrive', location: mkLL(100, 100) }, name: '', distance: 0 },
  ] }],
};
const r = N.buildRoute(osrm, proj);
assert(Math.abs(r.total - 200) < 0.5);
let sn = N.snap(r.pts, r.cum, { x: 3, y: 40 });
assert(Math.abs(sn.along - 40) < 0.5 && Math.abs(sn.dist - 3) < 0.1, 'snap');
let p = N.progress(r, sn.along);
assert.strictEqual(p.index, 0); assert.strictEqual(p.next.modifier, 'right');
assert(Math.abs(p.toManeuver - 60) < 0.5, 'distance to turn');
p = N.progress(r, 150); assert.strictEqual(p.index, 1); assert.strictEqual(p.next.type, 'arrive');
p = N.progress(r, 199); assert(p.arrived || p.toManeuver < 2);
assert.strictEqual(N.arrowAngle(r.steps[1]), 90); assert.strictEqual(N.arrowAngle(r.steps[2]), 0);

// snap window stops a doubling-back route from jumping to its second half
const loop = [{ x: 0, y: 0 }, { x: 0, y: 100 }, { x: 5, y: 100 }, { x: 5, y: 0 }];
const lc = N.cumulative(loop);
sn = N.snap(loop, lc, { x: 2, y: 50 }, 0, 1); assert.strictEqual(sn.seg, 0);

assert.strictEqual(N.instruction(r.steps[1]), 'Turn right onto B St');
assert.strictEqual(N.instruction({ type: 'turn', modifier: 'uturn', name: '' }), 'Make a U-turn');
assert.strictEqual(N.instruction(r.steps[2]), 'Arrive at destination');

assert.deepStrictEqual(N.formatDist(30, 'imperial'), { v: '100', u: 'ft' });
assert.deepStrictEqual(N.formatDist(800, 'imperial'), { v: '0.5', u: 'mi' });
assert.deepStrictEqual(N.formatDist(430, 'metric'), { v: '430', u: 'm' });
assert.deepStrictEqual(N.formatDist(2500, 'metric'), { v: '2.5', u: 'km' });
assert.strictEqual(N.formatEta(30), '1 min'); assert.strictEqual(N.formatEta(4000), '1 h 7 min');

// near-plane clipping
assert.strictEqual(N.clipNear({ x: 0, y: -5 }, { x: 0, y: -1 }, 1), null);
const c = N.clipNear({ x: 0, y: -1 }, { x: 4, y: 3 }, 1); assert(Math.abs(c[0].x - 2) < 1e-9 && c[0].y === 1);

// ---- GPS filter: noisy 1 Hz fixes of a 1.4 m/s walk east, sigma 5 m
{
  let seed = 11; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const f = N.createFilter();
  let rawSq = 0, fSq = 0, midSq = 0, vSq = 0, n = 0;
  for (let t = 0; t <= 90; t++) {
    const truth = { x: 1.4 * t, y: 0 }, z = { x: truth.x + 5 * gauss(), y: truth.y + 5 * gauss() };
    f.update(z, 5, null, null, t);
    if (t >= 15) { // after warm-up
      const e = f.at(t), m = f.at(t + 0.5), tm = { x: 1.4 * (t + 0.5), y: 0 };
      rawSq += (z.x - truth.x) ** 2 + (z.y - truth.y) ** 2; fSq += (e.x - truth.x) ** 2 + (e.y - truth.y) ** 2;
      midSq += (m.x - tm.x) ** 2 + (m.y - tm.y) ** 2; vSq += (e.vx - 1.4) ** 2 + e.vy ** 2; n++;
    }
  }
  const raw = Math.sqrt(rawSq / n), fil = Math.sqrt(fSq / n), mid = Math.sqrt(midSq / n);
  assert(fil < raw * 0.7, `filter should beat raw GPS: raw ${raw.toFixed(2)} filtered ${fil.toFixed(2)}`);
  assert(mid < raw, 'dead-reckoned position between fixes is no worse than a raw fix');
  const vel = Math.sqrt(vSq / n); assert(vel < 1.0, 'velocity learned from positions alone, rms error ' + vel.toFixed(2));
  console.log(`  gps filter: raw rms ${raw.toFixed(1)} m -> ${fil.toFixed(1)} m (between fixes ${mid.toFixed(1)} m), velocity rms ${vel.toFixed(2)} m/s`);
}
{ // standing still: no drift, reads as stationary
  let seed = 5; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  const f = N.createFilter();
  for (let t = 0; t < 120; t++) f.update({ x: 100 + 5 * gauss(), y: 50 + 5 * gauss() }, 5, null, null, t);
  const e = f.at(120.4); assert(Math.hypot(e.x - 100, e.y - 50) < 4, 'stationary position settles'); assert.strictEqual(e.speed, 0, 'stationary reads as 0');
}
{ // device speed+heading sharpen the velocity fast; wild low-accuracy jump is ignored
  const f = N.createFilter();
  for (let t = 0; t < 8; t++) f.update({ x: 1.4 * t, y: 0 }, 4, 1.4, 90, t);
  const e = f.at(7); assert(Math.abs(e.vx - 1.4) < 0.25 && Math.abs(e.vy) < 0.25, 'velocity from speed/heading');
  f.update({ x: 900, y: 900 }, 80, null, null, 8); const j = f.at(8); assert(j.x < 30 && j.y < 30, 'ignores a wild 80 m-accuracy jump');
}
assert(Math.abs(N.lerpAngle(350, 10, 0.5) - 0) < 1e-9 || Math.abs(N.lerpAngle(350, 10, 0.5) - 360) < 1e-9, 'lerpAngle wraps');

// ---- head turns: heading counts clockwise, so turning your head RIGHT must slide the route LEFT of centre
for (const h of [10, 45, 90]) { const f = N.toForward(0, 50, h); assert(f.x < 0, `route ahead should move left when heading goes to ${h}`); }
for (const h of [350, 315, 270]) { const f = N.toForward(0, 50, h); assert(f.x > 0, `route ahead should move right when heading goes to ${h}`); }

// ---- head calibration: robust offset from noisy walking samples with glances
{
  let seed = 21; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const gauss = () => Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
  for (const bias of [25, -40, 175, 350]) { // true offset (degrees), including wrap-around cases
    const samples = [];
    for (let i = 0; i < 60; i++) samples.push(i % 5 === 0 ? bias + (rnd() < 0.5 ? -1 : 1) * (45 + rnd() * 50) : bias + 8 * gauss()); // 20% of samples are glances 45-95 deg off
    const r = N.robustOffset(samples.map((a) => (a + 360) % 360));
    assert(r, 'estimate exists'); const err = Math.abs(N.angleDiff(bias, r.off));
    assert(err < 5, `offset ${bias}: estimate ${r.off.toFixed(1)} is ${err.toFixed(1)} deg off`);
    assert(r.spread < 14 && r.n >= 40, 'inlier statistics');
  }
  assert.strictEqual(N.robustOffset([0, 120, 240, 60, 300, 180]), null, 'no consistent answer -> null, not a guess');
  assert.strictEqual(N.robustOffset([10, 12]), null, 'too few samples');
  console.log('  head calibration: bias recovered within 5 deg through 20% glances (4 cases, incl. wrap-around)');
}

// ---- sidewalks: offsetting a polyline
{
  const north = [{ x: 0, y: 0 }, { x: 0, y: 50 }, { x: 0, y: 100 }];
  const L = N.offsetLine(north, 3), R = N.offsetLine(north, -3);
  assert(Math.abs(L[1].x + 3) < 1e-9 && Math.abs(R[1].x - 3) < 1e-9, 'left of a northbound line is west, right is east');
  // a right-angle corner (east then north): the right-hand offset stays ~3 m from the original line on both legs
  const corner = [{ x: 0, y: 0 }, { x: 50, y: 0 }, { x: 50, y: 50 }], rc = N.offsetLine(corner, -3);
  for (const p of rc) { const dd = N.distToLine(corner, p).d; assert(dd > 2.9 && dd < 4.6, 'corner offset distance ' + dd.toFixed(2)); }
  assert(Math.abs(rc[0].y + 3) < 1e-9 && Math.abs(rc[2].x - 53) < 1e-9, 'ends offset square to the line');
  // per-vertex distances (used to fade the route onto / off the sidewalk)
  const v = N.offsetLine(north, [0, 2, 4]); assert(Math.abs(v[0].x) < 1e-9 && Math.abs(v[1].x + 2) < 1e-9 && Math.abs(v[2].x + 4) < 1e-9, 'per-vertex distance');
  assert(N.distToLine(north, { x: 4, y: 30 }).d === 4, 'distToLine');
  console.log('  sidewalk geometry: offset, corners, per-vertex distances OK');
}
console.log('all nav tests passed');
