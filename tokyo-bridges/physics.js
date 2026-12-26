/* A springy deck, round things that bounce on it, and planks that drop into it (or into the river). */
(function (root) {
  const L = 62, R = 338, DECK = 190, WATER = 272, G = 900, N = 22;

  function makeWorld() {
    const nodes = [];
    for (let i = 0; i < N; i++) nodes.push({ x: L + (R - L) * i / (N - 1), y: DECK, v: 0 });
    return { nodes, bodies: [], planks: [], events: [] };
  }
  function surface(w, x) {
    if (x <= L || x >= R) return DECK;
    const f = (x - L) / (R - L) * (N - 1), i = Math.floor(f), t = f - i;
    return w.nodes[i].y * (1 - t) + w.nodes[Math.min(i + 1, N - 1)].y * t;
  }
  function jolt(w, x, v) {
    for (let i = 1; i < N - 1; i++) {
      const d = Math.abs(w.nodes[i].x - x);
      if (d < 70) w.nodes[i].v += v * (1 - d / 70);
    }
  }
  const body = o => Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 12, a: 0, va: 0, gone: false }, o);
  // state: 'fall' (dropping onto its place) | 'set' (part of the bridge) | 'sink' (heading for the river)
  const plank = o => Object.assign({ x: 0, y: 0, w: 60, a: 0, va: 0, vx: 0, vy: 0, wait: 0, state: 'fall', gone: false }, o);

  function step(w, dt) {
    const ns = w.nodes;
    for (let i = 1; i < N - 1; i++) ns[i].v += ((DECK - ns[i].y) * 90 + (ns[i - 1].y + ns[i + 1].y - 2 * ns[i].y) * 500 - ns[i].v * 4) * dt;
    for (let i = 1; i < N - 1; i++) ns[i].y += ns[i].v * dt;

    for (const p of w.planks) {
      if (p.gone) continue;
      if (p.wait > 0) { p.wait -= dt; continue; }
      if (p.state === 'set') {
        p.y = surface(w, p.x);
        p.a = Math.atan2(surface(w, p.x + p.w / 2) - surface(w, p.x - p.w / 2), p.w);
        continue;
      }
      p.vy += G * dt; p.y += p.vy * dt; p.x += p.vx * dt; p.a += p.va * dt;
      const s = surface(w, p.x);
      if (p.state === 'fall') {
        p.a *= Math.pow(0.002, dt);
        if (p.vy > 0 && p.y >= s) {
          p.y = s;
          jolt(w, p.x, p.vy * 0.16);
          w.events.push({ type: 'clack', x: p.x, power: p.vy });
          if (p.vy > 200) p.vy = -p.vy * 0.28; else { p.state = 'set'; p.vy = 0; }
        }
      } else if (p.y > WATER) { p.gone = true; w.events.push({ type: 'splash', x: p.x, y: WATER }); }
    }

    for (const b of w.bodies) {
      if (b.gone) continue;
      b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      const s = surface(w, b.x);
      if (b.vy >= 0 && b.y + b.r >= s && b.y + b.r < s + 30) {
        if (b.vy > 120) { jolt(w, b.x, b.vy * 0.1); w.events.push({ type: 'clack', x: b.x, power: b.vy }); }
        b.y = s - b.r; b.vy = b.vy > 160 ? -b.vy * 0.4 : 0; b.vx *= Math.pow(0.1, dt); b.va *= Math.pow(0.05, dt); b.a *= Math.pow(0.05, dt);
      }
      if (b.y > WATER + 60) b.gone = true;
    }
  }

  // Sends a plank off the bridge.
  function sink(p) { if (p.state !== 'sink') { p.state = 'sink'; p.vy = -140; p.vx = (Math.random() - 0.5) * 90; p.va = (Math.random() - 0.5) * 9; } }

  const api = { L, R, DECK, WATER, G, makeWorld, surface, jolt, body, plank, step, sink };
  if (typeof module !== 'undefined') module.exports = api; else root.PHYS = api;
})(this);
