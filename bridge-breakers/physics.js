/* A rope bridge (verlet) and round bodies that walk, tumble, collide and fall in the river. */
(function (root) {
  const L = 52, R = 368, DECK = 222, WATER = 330, G = 900, N = 22;

  function makeWorld() {
    const nodes = [];
    for (let i = 0; i < N; i++) {
      const x = L + (R - L) * i / (N - 1), y = DECK + Math.sin(Math.PI * i / (N - 1)) * 6;
      nodes.push({ x, y, rest: y, v: 0 });
    }
    return { nodes, bodies: [], events: [] };
  }

  function surface(w, x) {
    if (x <= L || x >= R) return DECK;
    const f = (x - L) / (R - L) * (N - 1), i = Math.floor(f), t = f - i;
    return w.nodes[i].y * (1 - t) + w.nodes[Math.min(i + 1, N - 1)].y * t;
  }

  function jolt(w, x, v) {
    for (let i = 1; i < N - 1; i++) {
      const d = Math.abs(w.nodes[i].x - x);
      if (d < 60) w.nodes[i].v += v * (1 - d / 60);
    }
  }

  function body(o) {
    return Object.assign({ x: 0, y: 0, vx: 0, vy: 0, r: 16, a: 0, va: 0, m: 1, over: false, down: 0, grounded: false, gone: false }, o);
  }

  function step(w, dt) {
    const ns = w.nodes;
    for (let i = 1; i < N - 1; i++) {
      const n = ns[i];
      n.v += ((n.rest - n.y) * 90 + (ns[i - 1].y - ns[i - 1].rest + ns[i + 1].y - ns[i + 1].rest - 2 * (n.y - n.rest)) * 500 - n.v * 3.5) * dt;
    }
    for (let i = 1; i < N - 1; i++) ns[i].y += ns[i].v * dt;

    for (const b of w.bodies) {
      if (b.gone || b.held) continue;
      const oldBottom = b.y + b.r;
      b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      const s = surface(w, b.x);
      const onDeck = !b.over && b.vy >= 0 && oldBottom <= s + 14 && b.y + b.r >= s;
      if (onDeck) {
        if (b.vy > 140) { jolt(w, b.x, Math.min(b.vy, 700) * 0.14 * b.m); w.events.push({ type: 'thud', x: b.x, y: s, power: b.vy }); }
        b.y = s - b.r;
        b.vy = b.vy > 220 ? -b.vy * 0.25 : 0;
        b.vx *= Math.pow(0.04, dt); b.va = b.vx / b.r;
        b.grounded = true;
        if (b.x > L && b.x < R) {
          const i = Math.round((b.x - L) / (R - L) * (N - 1));
          if (i > 0 && i < N - 1) ns[i].v += 55 * b.m * dt;
        }
      } else b.grounded = false;
      // Stone walls at the far edges of the screen.
      if (b.x < 14 && !b.over) { b.x = 14; b.vx = Math.abs(b.vx) * 0.4; }
      if (b.x > 392 && !b.over) { b.x = 392; b.vx = -Math.abs(b.vx) * 0.4; }
      if (b.y - b.r > WATER) { b.gone = true; w.events.push({ type: 'splash', x: b.x, y: WATER, body: b }); }
    }

    const bs = w.bodies.filter(b => !b.gone && !b.held && !b.over);
    for (let i = 0; i < bs.length; i++) for (let j = i + 1; j < bs.length; j++) {
      const a = bs[i], b = bs[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, min = a.r + b.r;
      if (d >= min) continue;
      const nx = dx / d, ny = dy / d, push = (min - d) / (a.m + b.m);
      a.x -= nx * push * b.m; a.y -= ny * push * b.m; b.x += nx * push * a.m; b.y += ny * push * a.m;
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel >= 0) continue;
      const k = -1.5 * rel / (1 / a.m + 1 / b.m);
      a.vx -= k * nx / a.m; a.vy -= k * ny / a.m; b.vx += k * nx / b.m; b.vy += k * ny / b.m;
      if (rel < -160) {
        a.down = b.down = 1; a.va = -a.vx / a.r; b.va = b.vx / b.r;
        w.events.push({ type: 'bump', x: a.x + nx * a.r, y: a.y + ny * a.r, power: -rel });
      }
    }
  }

  // Launch velocity to travel from (x,y) to (tx,ty) in t seconds.
  const aim = (x, y, tx, ty, t) => ({ vx: (tx - x) / t, vy: (ty - y - 0.5 * G * t * t) / t });
  const calm = w => w.bodies.every(b => b.gone || (!b.held && b.grounded && Math.hypot(b.vx, b.vy) < 14));

  const api = { L, R, DECK, WATER, G, makeWorld, surface, jolt, body, step, aim, calm };
  if (typeof module !== 'undefined') module.exports = api; else root.PHYS = api;
})(this);
