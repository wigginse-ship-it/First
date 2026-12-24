// Old Mossback's effects (art/boss/boss_*.webp, listed in art/boss/meta.js) and the small particle jobs that go with them.
// The sheets are loaded by the sprite engine (Sprites.bossImg); this draws them in world space, in the street's zoom.
// Effects play at 12 fps on their own clock (Claude.md: "Use a separate clock for effects at 12 fps"); the boss itself runs at 18.
const BossFX = (() => {
  const S = BOSS_SCALE;                                      // world units per art pixel, the same as the boss's own
  const meta = () => window.BOSS_META && BOSS_META.effects;
  function cellOf(name, i) {
    const e = meta() && meta()[name]; if (!e) return null; const im = Sprites.bossImg[e.file]; if (!im) return null;
    const k = e.start + Math.max(0, Math.min(e.count - 1, i));
    return { im, e, x: (k % e.cols) * e.cell[0], y: Math.floor(k / e.cols) * e.cell[1], w: e.cell[0], h: e.cell[1] };
  }
  const frameCount = (name) => { const e = meta() && meta()[name]; return e ? e.count : 0; };
  const fpsOf = (name) => { const e = meta() && meta()[name]; return e ? e.fps : 12; };
  // draw one cell; (x, y) is the world point it stands on (ground), z lifts it; o: scale (x art scale), anchor 'foot' | 'mid', flip, alpha, add, rot, sy, w (target width in world units)
  function draw(g, name, i, x, y, z, o) {
    const c = cellOf(name, i); if (!c) return false; o = o || {};
    const s = o.w ? o.w / c.w : S * (o.scale || 1), mid = o.anchor === 'mid';
    g.save(); g.translate(x, y - (z || 0)); g.scale((o.flip ? -1 : 1) * s, s * (o.sy || 1)); if (o.rot) g.rotate(o.rot);
    if (o.alpha !== undefined) g.globalAlpha = o.alpha; if (o.add) g.globalCompositeOperation = 'lighter';
    g.drawImage(c.im, c.x, c.y, c.w, c.h, -c.w / 2, mid ? -c.h / 2 : -c.h, c.w, c.h);
    g.restore(); return true;
  }
  const frameAt = (name, t, loop) => { const n = frameCount(name); if (!n) return 0; const i = Math.floor(t * fpsOf(name)); return loop ? i % n : Math.min(i, n - 1); };
  const loop = (g, name, t, x, y, z, o) => draw(g, name, frameAt(name, t, true), x, y, z, o);

  // one-shot effects that play once where they are put
  let list = [];
  function spawn(name, x, y, z, o) { if (!frameCount(name)) return; list.push(Object.assign({ name, x, y, z: z || 0, t: 0, dur: frameCount(name) / fpsOf(name), hold: 0 }, o || {})); if (list.length > 40) list.shift(); }
  // falling maple leaves: the tree sheds them on hits, roars and phase changes
  let leaves = [];
  function shed(x, y, z, n, spread) { if (!frameCount('leaf 1')) return; for (let i = 0; i < n; i++) leaves.push({ k: 1 + Math.floor(Math.random() * 4), x: x + rand(-(spread || 60), spread || 60), y, z: z + rand(-10, 30), vx: rand(-26, 26), vz: rand(-8, 26), t: rand(0, 1), life: rand(1.6, 2.8), age: 0, s: rand(.22, .36) }); if (leaves.length > 60) leaves.splice(0, leaves.length - 60); }
  function update(dt) {
    for (const e of list) { e.t += dt; if (e.vx) e.x += e.vx * dt; }
    list = list.filter((e) => e.t < e.dur + e.hold);
    for (const l of leaves) { l.age += dt; l.t += dt; l.x += (l.vx + Math.sin(l.age * 3 + l.k) * 22) * dt; l.z += l.vz * dt; l.vz -= 46 * dt; if (l.vz < -34) l.vz = -34; if (l.z < 0) { l.z = 0; l.vz = 0; l.vx *= .8; } }
    leaves = leaves.filter((l) => l.age < l.life);
  }
  // effects that lie on the ground (waves, roots, cracks, tells) are sorted into the street with the bodies by their own y, so the boss and Corwin stand in front of the ones behind them and behind the ones in front;
  // the rest (sparks, auras, breaks, gusts, seeds) are drawn over everything, as before
  const GROUND = new Set(['water_wave', 'roots', 'root_hazard', 'root_tell', 'ground_crack', 'steam', 'roll_trail', 'gale_tell']);
  const one = (g, e) => { const f = Math.min(e.t * fpsOf(e.name), frameCount(e.name) - 1), fade = e.t > e.dur ? 1 - (e.t - e.dur) / e.hold : 1; draw(g, e.name, Math.floor(f), e.x, e.y, e.z, { scale: e.scale, flip: e.flip, alpha: (e.alpha == null ? 1 : e.alpha) * fade, add: e.add, anchor: e.anchor, w: e.w, sy: e.sy }); };
  function groundItems(g) { return list.filter((e) => e.t >= 0 && GROUND.has(e.name)).map((e) => ({ y: e.y - 1, f: () => one(g, e) })); }
  function drawAll(g) {
    for (const e of list) { if (e.t < 0 || GROUND.has(e.name)) continue; one(g, e); }
    for (const e of []) { if (e.t < 0) continue; const f = Math.min(e.t * fpsOf(e.name), frameCount(e.name) - 1), fade = e.t > e.dur ? 1 - (e.t - e.dur) / e.hold : 1; draw(g, e.name, Math.floor(f), e.x, e.y, e.z, { scale: e.scale, flip: e.flip, alpha: (e.alpha == null ? 1 : e.alpha) * fade, add: e.add, anchor: e.anchor, w: e.w, sy: e.sy }); }
    for (const l of leaves) { const name = 'leaf ' + l.k, i = Math.floor(l.t * 12) % 3; draw(g, name, i, l.x, l.z <= 0 ? l.y : l.y, l.z, { scale: l.s * 2.2, anchor: 'mid', alpha: Math.min(1, (l.life - l.age) * 1.5) }); }
  }
  function clear() { list = []; leaves = []; }
  return { cellOf, frameCount, fpsOf, draw, loop, frameAt, spawn, shed, update, drawAll, groundItems, clear };
})();
