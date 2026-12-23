'use strict';
// World 4 art, enemies, boss, passages and approach rule: THE COURTS OF CHAOS
//   chaos     - The Black Road: a road of fused black glass running out over the Abyss under an eclipsed sun,
//               crags of obsidian rising out of nothing, fragments of other worlds drifting past overhead
//   chaos2    - The Thelbane Spires: the needle towers of the Chaos lords, floating, hanging, joined by bridges to nowhere;
//               a causeway of bone-white stone inlaid with the gold of the Logrus. Here the Abyss breathes (rule 'w4breath')
//   chaosBoss - The Rim of the Abyss: the last dais at the edge of everything, the Abyss turning overhead like a storm
// Enemies: Knight of the Courts, Logrus Adept, Borel Duke of Chaos (human looks), Hound of Chaos, Watcher of the Abyss,
// Eclipse Moth, Abyss Brute. Boss: the Ty'iga, Shifter of Shapes (wolf, Drake of the Courts, Mask of a Thousand Faces).
// Passages: 'w4logrus' (the Logrus closes in like ink, then the dark burns away) and 'w4trump' (drawn through a Trump card).
// Everything lives inside this closure so nothing collides with the other files.
(() => {
  // (the street's far edge is read live as FLOOR_TOP: the glide view moves it, core.js)
  const DET = () => !FLASH && !TINT && !LITE; // fine shading is skipped in a hit flash or a flat afterimage tint
  const add = (fn) => { if (!DET()) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); };
  const addB = (fn) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; fn(); ctx.restore(); }; // light, at build time (no flash test)
  const poly = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); };
  const fillPoly = (pts, col, ow) => { poly(pts); ctx.fillStyle = C(col); ctx.fill(); if (ow) outline(ow); };
  const detPoly = (pts, col, a = 1) => { if (!DET()) return; poly(pts); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fill(); ctx.globalAlpha = 1; };
  const clipIn = (path, fn) => { if (!DET()) return; ctx.save(); path(); ctx.clip(); fn(); ctx.restore(); };
  const glowAt = (x, y, r, rgb, a) => add(() => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.45, `rgba(${rgb},${a * .4})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); });
  const glowB = (x, y, r, rgb, a) => addB(() => { const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.45, `rgba(${rgb},${a * .4})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); });
  const hsh = (n) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }; // stable randomness
  const sm = (k) => k * k * (3 - 2 * k);
  const cl01 = (k) => clamp(k, 0, 1);
  // a tapered, curved spike (horn, claw, fang, spine, thorn): two-toned, the side away from the light in shadow, a lit edge
  function taper(x0, y0, cx, cy, x1, y1, w0, w1, n = 7) {
    const L = [], R = [], M = [];
    for (let i = 0; i <= n; i++) {
      const u = i / n, iu = 1 - u, x = iu * iu * x0 + 2 * iu * u * cx + u * u * x1, y = iu * iu * y0 + 2 * iu * u * cy + u * u * y1;
      const dx = 2 * iu * (cx - x0) + 2 * u * (x1 - cx), dy = 2 * iu * (cy - y0) + 2 * u * (y1 - cy), d = Math.hypot(dx, dy) || 1, w = (w0 + (w1 - w0) * u) / 2;
      L.push(x - dy / d * w, y + dx / d * w); R.push(x + dy / d * w, y - dx / d * w); M.push(x, y);
    }
    return { L, R, M };
  }
  const trace = (A, B) => { ctx.beginPath(); ctx.moveTo(A[0], A[1]); for (let i = 2; i < A.length; i += 2) ctx.lineTo(A[i], A[i + 1]); for (let i = B.length - 2; i >= 0; i -= 2) ctx.lineTo(B[i], B[i + 1]); ctx.closePath(); };
  function horn(x0, y0, cx, cy, x1, y1, w0, w1, col, ow = 1.1, dark) {
    const s = taper(x0, y0, cx, cy, x1, y1, w0, w1);
    trace(s.L, s.R); ctx.fillStyle = C(col); ctx.fill();
    if (DET()) { // the half facing down-left in shadow, a lit line along the other edge
      const k = (s.L.length >> 2) & ~1, nx = s.L[k] - s.M[k], ny = s.L[k + 1] - s.M[k + 1], darkL = nx * -.6 + ny * .8 > 0;
      trace(darkL ? s.L : s.R, s.M); ctx.fillStyle = dark || shade(col, -.4); ctx.fill();
      const lit = darkL ? s.R : s.L; ctx.strokeStyle = shade(col, .45); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(lit[0], lit[1]); for (let i = 2; i < lit.length - 2; i += 2) ctx.lineTo(lit[i], lit[i + 1]); ctx.stroke();
    }
    if (ow) { trace(s.L, s.R); outline(ow); }
    return s;
  }
  // a smooth closed blob through points (a body, a cloud, a lobe)
  function blob(pts) {
    const n = pts.length / 2; ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = i % n, b = (i + 1) % n, mx = (pts[a * 2] + pts[b * 2]) / 2, my = (pts[a * 2 + 1] + pts[b * 2 + 1]) / 2;
      if (i === 0) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(pts[a * 2], pts[a * 2 + 1], mx, my);
    }
    ctx.closePath();
  }
  // cel shading for a path: a flat base, a hard shadow plane down-left (the shape minus itself nudged toward the light),
  // a lit rim up-right, optional texture painted inside, and an inked outline
  const BIGR = () => ctx.rect(-900, -900, 1800, 1800);
  function cel(path, col, o = {}) {
    const d = o.d ?? 3, r = o.r ?? 1.1, w = o.w ?? 1.6;
    path(0, 0); ctx.fillStyle = C(col); ctx.fill();
    if (DET()) {
      ctx.save(); path(0, 0); ctx.clip();
      if (o.under) o.under();
      if (d) { ctx.fillStyle = o.dark || shade(col, -.34); ctx.beginPath(); BIGR(); path(.8 * d, -.6 * d, true); ctx.fill('evenodd'); }
      if (r) { ctx.fillStyle = o.lite || shade(col, .3); ctx.beginPath(); BIGR(); path(-.8 * r, .6 * r, true); ctx.fill('evenodd'); }
      if (o.tex) o.tex();
      ctx.restore();
    }
    if (w) { path(0, 0); outline(w); }
  }
  // turn a point list into a path function usable with cel (ox, oy: offset; cont: append to the current path)
  const PB = (pts) => (ox, oy, cont) => { if (!cont) ctx.beginPath(); const n = pts.length / 2;
    for (let i = 0; i <= n; i++) { const a = i % n, b = (i + 1) % n, mx = (pts[a * 2] + pts[b * 2]) / 2 + ox, my = (pts[a * 2 + 1] + pts[b * 2 + 1]) / 2 + oy;
      if (i === 0) ctx.moveTo(mx, my); else ctx.quadraticCurveTo(pts[a * 2] + ox, pts[a * 2 + 1] + oy, mx, my); }
    ctx.closePath(); };
  const PP = (pts) => (ox, oy, cont) => { if (!cont) ctx.beginPath(); ctx.moveTo(pts[0] + ox, pts[1] + oy); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i] + ox, pts[i + 1] + oy); ctx.closePath(); };
  const PE = (x, y, rx, ry, rot = 0) => (ox, oy, cont) => { if (!cont) ctx.beginPath(); ctx.moveTo(x + ox + Math.cos(rot) * rx, y + oy + Math.sin(rot) * rx); ctx.ellipse(x + ox, y + oy, Math.max(.1, rx), Math.max(.1, ry), rot, 0, TAU); };
  // a burning eye: dark socket, a glowing iris with a slit, a glint
  function emberEye(x, y, s, iris, rgb, hot) {
    ctx.fillStyle = C('#0E0610'); ell(x, y, 2.6 * s, 1.5 * s, -.2); ctx.fill();
    ctx.fillStyle = C(iris); ell(x + .3 * s, y, 1.6 * s, .9 * s, -.2); ctx.fill();
    if (DET()) { ctx.fillStyle = '#1A0808'; ell(x + .5 * s, y, .3 * s, .75 * s); ctx.fill(); ctx.fillStyle = '#FFF4D0'; circle(x + 1.1 * s, y - .4 * s, .35 * s); ctx.fill(); glowAt(x, y, 7 * s, rgb, hot ? .7 : .35); }
  }
  // palettes
  let EMBER = '255,138,60', SULF = '240,196,90', BRUISE = '150,90,190'; // (let: the curse turns them, while it is drawn corrupted)
  const OBS = { base: '#140D1A', lit: '#3E2C52', dark: '#050308', sheen: '#E8D0F8', vein: '#FF8A3C' };

  // ======================================================================================================
  // shared sky pieces: the eclipsed sun and the drifting fragments of other worlds (painted once, hung in the live sky)
  // ======================================================================================================
  let eclC = null, eclS = 0, frags = [], roadSeams = [], spireSeams = [], vortC = null, rimSeams = [];
  function buildEclipse(R, seed, cor = '255,214,150') {
    const S = Math.ceil(R * 8), [c, g] = makeLayer(S, S), old = ctx, rnd = mulberry(seed); ctx = g; ctx.translate(S / 2, S / 2);
    addB(() => {
      softDab(0, 0, R * 3.9, '170,60,80', .28); softDab(0, 0, R * 2.4, '255,170,100', .34); softDab(0, 0, R * 1.5, '255,230,190', .42);
      // the corona: streamers curling out of the dark limb, long and short, like petals of fire
      for (let i = 0; i < 52; i++) {
        const a = i / 52 * TAU + (rnd() - .5) * .1, L = R * (1.25 + rnd() * (i % 4 ? .9 : 2.6)), w = R * (.06 + rnd() * .1), bend = (rnd() - .5) * .5;
        const ex = Math.cos(a + bend) * L, ey = Math.sin(a + bend) * L, mx = Math.cos(a + bend * .4) * (R + (L - R) * .5), my = Math.sin(a + bend * .4) * (R + (L - R) * .5);
        const gr = ctx.createRadialGradient(0, 0, R * .9, 0, 0, L); gr.addColorStop(0, `rgba(${cor},.62)`); gr.addColorStop(.5, `rgba(${cor},.2)`); gr.addColorStop(1, `rgba(${cor},0)`);
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(Math.cos(a - w / R) * R, Math.sin(a - w / R) * R);
        ctx.quadraticCurveTo(mx - Math.sin(a) * w, my + Math.cos(a) * w, ex, ey); ctx.quadraticCurveTo(mx + Math.sin(a) * w, my - Math.cos(a) * w, Math.cos(a + w / R) * R, Math.sin(a + w / R) * R); ctx.fill();
      }
      ctx.strokeStyle = 'rgba(255,220,170,.35)'; ctx.lineWidth = R * .3; circle(0, 0, R * 1.04); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,250,232,.95)'; ctx.lineWidth = R * .07; circle(0, 0, R * 1.01); ctx.stroke(); // the diamond ring of light
      for (let i = 0; i < 5; i++) { const a = rnd() * TAU; softDab(Math.cos(a) * R, Math.sin(a) * R, R * (.12 + rnd() * .14), '255,120,90', .8); } // prominences, red at the limb
    });
    const dg = ctx.createRadialGradient(-R * .2, -R * .2, R * .1, 0, 0, R); dg.addColorStop(0, '#0A0610'); dg.addColorStop(.85, '#120A18'); dg.addColorStop(1, '#2A1426');
    ctx.fillStyle = dg; circle(0, 0, R); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,.5)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.arc(0, 0, R - .4, -1.4, .4); ctx.stroke();
    ctx = old; return [c, S];
  }
  // a fragment of another world adrift in the Abyss: a clod of rock carrying a piece of somewhere else
  function buildFrag(kind, seed, haze) {
    const W = 120, H = 120, [c, g] = makeLayer(W, H), old = ctx, rnd = mulberry(seed); ctx = g; ctx.translate(W / 2, H / 2);
    const rock = (w, d, top) => { // the torn underside: an inverted cone of strata, lit on the right
      const pts = [-w, top]; for (let i = 1; i < 8; i++) { const k = i / 8; pts.push(-w + k * w * 2, top + Math.sin(k * Math.PI) * d * (.7 + rnd() * .5) + (rnd() - .5) * 4); } pts.push(w, top);
      poly(pts); const gr = ctx.createLinearGradient(-w, 0, w, 0); gr.addColorStop(0, '#2A1A2A'); gr.addColorStop(.6, '#4A3040'); gr.addColorStop(1, '#8A5A5A'); ctx.fillStyle = gr; ctx.fill();
      ctx.strokeStyle = 'rgba(20,10,20,.5)'; ctx.lineWidth = .7; for (let s = 1; s < 4; s++) { ctx.beginPath(); ctx.moveTo(-w * (1 - s * .2), top + s * d * .18); ctx.lineTo(w * (1 - s * .2), top + s * d * .2); ctx.stroke(); }
      for (let i = 0; i < 4; i++) { ctx.strokeStyle = '#3A2830'; ctx.lineWidth = .8; const rx = -w * .6 + rnd() * w * 1.2; ctx.beginPath(); ctx.moveTo(rx, top + d * .5); ctx.quadraticCurveTo(rx + 2, top + d * .8, rx - 1, top + d + 4 + rnd() * 6); ctx.stroke(); } // dangling roots
    };
    if (kind === 'meadow') { // a clod of the Bloomwild: turf, a round tree, a few flowers
      rock(34, 30, 4); ctx.fillStyle = '#5E7A4A'; ell(0, 4, 35, 5); ctx.fill(); ctx.fillStyle = '#86A060'; ell(6, 2.5, 26, 2.6); ctx.fill();
      ctx.strokeStyle = '#3A2A26'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-8, 3); ctx.quadraticCurveTo(-10, -12, -6, -22); ctx.stroke();
      for (let i = 0; i < 16; i++) dab(-6 + (rnd() - .5) * 30, -28 + (rnd() - .5) * 18, 6 + rnd() * 5, ['#3E6A4A', '#5E8A56', '#9AB070'][i % 3], .95);
      for (let i = 0; i < 6; i++) dab(10 + rnd() * 18, 1 - rnd() * 2, 1.2, i % 2 ? '#F2B8C8' : '#FFF2E0', 1);
    } else if (kind === 'tower') { // a piece of the Skyport: a brass tower and a gear
      rock(30, 34, 6); ctx.fillStyle = '#6A5A66'; ell(0, 6, 31, 4); ctx.fill();
      ctx.fillStyle = '#8A6A44'; ctx.fillRect(-7, -34, 14, 40); ctx.fillStyle = '#C8A06A'; ctx.fillRect(3, -34, 4, 40);
      ctx.fillStyle = '#4E7A74'; ctx.beginPath(); ctx.arc(0, -34, 9, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#FFE0A0'; ctx.fillRect(-2, -26, 4, 5); ctx.fillRect(-2, -14, 4, 5);
      ctx.fillStyle = '#A8844A'; for (let k = 0; k < 10; k++) { ctx.save(); ctx.translate(16, -14); ctx.rotate(k / 10 * TAU); ctx.fillRect(7, -2, 4, 4); ctx.restore(); } circle(16, -14, 8); ctx.fill(); ctx.fillStyle = '#4E3A22'; circle(16, -14, 3); ctx.fill();
    } else if (kind === 'prism') { // a shard of the Prism Rim
      rock(28, 28, 4);
      for (const [x, h, w, hue] of [[-10, 30, 7, 190], [2, 44, 9, 290], [13, 24, 6, 330], [-18, 16, 5, 170]]) {
        ctx.fillStyle = `hsl(${hue},40%,46%)`; poly([x - w, 5, x - w, 5 - h * .8, x, 5 - h, x + w, 5 - h * .8, x + w, 5]); ctx.fill();
        ctx.fillStyle = `hsla(${hue},60%,78%,.8)`; poly([x, 5 - h, x + w, 5 - h * .8, x + w, 5, x + w * .3, 5]); ctx.fill();
      }
    } else if (kind === 'house') { // a cottage torn out whole, hanging upside down under its clod
      rock(30, 22, -6); ctx.save(); ctx.scale(1, -1); ctx.translate(0, 8);
      ctx.fillStyle = '#B8A890'; ctx.fillRect(-16, -22, 32, 22); ctx.fillStyle = '#8A7A68'; ctx.fillRect(-16, -22, 8, 22);
      ctx.fillStyle = '#7A3A3A'; poly([-21, -21, 0, -40, 21, -21]); ctx.fill(); ctx.fillStyle = '#A85A4A'; poly([0, -40, 21, -21, 10, -21]); ctx.fill();
      ctx.fillStyle = '#FFD890'; ctx.fillRect(2, -16, 6, 6); ctx.fillStyle = '#4A3428'; ctx.fillRect(-6, -12, 6, 12);
      ctx.restore();
    } else { // a broken flight of stairs going nowhere
      rock(24, 24, 6);
      for (let s = 0; s < 6; s++) { ctx.fillStyle = s % 2 ? '#C8B898' : '#B4A486'; ctx.fillRect(-20 + s * 7, 4 - s * 6, 8, 6 + s * 6); ctx.fillStyle = '#E8DCC0'; ctx.fillRect(-20 + s * 7, 4 - s * 6, 8, 1.2); }
    }
    // aerial perspective: the far air of the Abyss lies over it
    ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = `rgba(${haze},.38)`; ctx.fillRect(-W / 2, -H / 2, W, H); ctx.globalCompositeOperation = 'source-over';
    ctx = old; paintLayer(c, { ink: '#1A0E18', line: .45, lw: .8, brush: .7, hatch: 0, seed: seed % 17 }); return c;
  }
  function buildSky(R, seed, haze, kinds, cor) {
    retire(eclC); for (const f of frags) retire(f.c);
    [eclC, eclS] = buildEclipse(R, seed, cor);
    frags = kinds.map((k, i) => ({ c: buildFrag(k, seed * 7 + i * 13, haze), k: i }));
  }
  // the live sky: the eclipse where the sun is, and the fragments drifting slowly across (each at its own depth)
  function skyEclipse(th, camX) {
    if (!eclC) return;
    const sx = VW * th.sun[0] - camX * .02, sy = Y_OFF + VIEW_H * th.sun[1];
    ctx.drawImage(eclC, sx - eclS / 2, sy - eclS / 2, eclS, eclS);
  }
  function skyFrags(camX, t, y0, y1, sc = 1) {
    const W = VW + 260;
    frags.forEach((f, i) => {
      const s = (.42 + (i * .37) % .4) * sc, x = ((i * 233 + t * (2.2 + i % 3) - camX * (.03 + s * .04)) % W + W) % W - 130, y = y0 + ((i * 53) % Math.max(1, y1 - y0)) + Math.sin(t * .18 + i * 2) * 4;
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * .07 + i) * .12); ctx.globalAlpha = .9; ctx.drawImage(f.c, -60 * s, -60 * s, 120 * s, 120 * s); ctx.restore();
    });
  }

  // ======================================================================================================
  // THE BLACK ROAD
  // ======================================================================================================
  // a crag of obsidian rising out of the Abyss: facets, a sheen on the lit face, ember veins in the cracks
  function shard(x, base, top, w, lean, rnd, P, veins) { // one blade of black glass: a dark face, a lit face split down its ridge, a bright edge
    const tx = x + lean, ty = top, rx = x + w * (.25 + rnd() * .2) + lean * .4;
    const L = [x - w, base, tx, ty, rx, base], Rf = [rx, base, tx, ty, x + w * (.9 + rnd() * .2), base];
    poly([x - w, base, tx, ty, x + w * (.9 + rnd() * .2), base]); ctx.fillStyle = P.base; ctx.fill();
    poly(AW_SUN > 0 ? Rf : L); ctx.fillStyle = P.lit; ctx.fill();
    poly(AW_SUN > 0 ? L : Rf); ctx.fillStyle = P.dark; ctx.globalAlpha = .7; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = P.sheen; ctx.lineWidth = .9; ctx.globalAlpha = .8; ctx.beginPath(); ctx.moveTo(tx, ty + 1); ctx.lineTo(lerp(tx, rx, .55), lerp(ty, base, .55)); ctx.stroke(); ctx.globalAlpha = .35; ctx.beginPath(); ctx.moveTo(tx + .5, ty + 2); ctx.lineTo(lerp(tx, Rf[4], .4), lerp(ty, base, .4)); ctx.stroke(); ctx.globalAlpha = 1;
    if (veins) awGlow(`rgb(${EMBER})`, 5, () => { ctx.strokeStyle = 'rgba(255,150,70,.85)'; ctx.lineWidth = .8; ctx.beginPath(); let vx = lerp(tx, x, .3), vy = lerp(ty, base, .3); ctx.moveTo(vx, vy); for (let s2 = 0; s2 < 4; s2++) { vx += (rnd() - .5) * w * .5; vy += (base - ty) * .14; ctx.lineTo(vx, vy); } ctx.stroke(); });
  }
  // a crag of obsidian rising out of the Abyss: a cluster of glass blades, the tallest in the middle
  function crag(x, top, w, rnd, P, o = {}) {
    const base = FLOOR_TOP + 6, n = 2 + Math.floor(rnd() * 3), H = base - top;
    const order = [...Array(n)].map((_, i) => i).sort(() => rnd() - .5);
    for (const i of order) { const k = n === 1 ? 0 : i / (n - 1) - .5, hh = H * (1 - Math.abs(k) * (.5 + rnd() * .3)), ww = w * (.45 + rnd() * .3);
      shard(x + k * w * 1.4, base, base - hh, ww, (k * .6 + (rnd() - .5) * .3) * hh * .25, rnd, P, o.veins !== 0 && rnd() < .6); }
    for (let i = 0; i < 5; i++) dab(x + (rnd() - .5) * w * 1.4, base - rnd() * H * .3, 2 + rnd() * 3, P.dark, .4);
    return [x, top];
  }
  // a twisted thorn-tree of the Black Road: black limbs, few sulfur leaves
  function thornTree(x, base, h, rnd) {
    ctx.lineCap = 'round'; ctx.strokeStyle = '#120A10';
    const limb = (x0, y0, a, len, wdt, d) => {
      const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len, mx = (x0 + x1) / 2 + (rnd() - .5) * len * .4, my = (y0 + y1) / 2 + (rnd() - .5) * len * .3;
      ctx.lineWidth = wdt; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
      for (let k = 0; k < 3; k++) { const q = .3 + k * .25, tx = lerp(x0, x1, q), ty = lerp(y0, y1, q), sa = a + (k % 2 ? .9 : -.9); ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + Math.cos(sa) * 4, ty + Math.sin(sa) * 4); ctx.stroke(); } // thorns
      if (d > 0) { limb(x1, y1, a - .35 - rnd() * .4, len * .68, wdt * .62, d - 1); limb(x1, y1, a + .3 + rnd() * .4, len * .62, wdt * .58, d - 1); }
      else if (rnd() < .6) { dab(x1, y1, 1.8, '#C8A040', .9); dab(x1 + 1, y1 - 1, .8, '#FFE08A', .9); }
    };
    limb(x, base, -Math.PI / 2 + (rnd() - .5) * .3, h * .42, 4.2, 3);
  }
  // a banner of the Courts on an iron pole: tattered maroon cloth with the gold sign of the Logrus
  function banner4(x, base, h, rnd, col = '#6A1A2A') {
    ctx.fillStyle = '#1A1218'; ctx.fillRect(x - 1.4, base - h, 2.8, h); ctx.fillStyle = '#5A4A58'; ctx.fillRect(x + .4, base - h, .8, h);
    ctx.fillStyle = '#C8A040'; poly([x - 3, base - h, x, base - h - 9, x + 3, base - h]); ctx.fill();
    ctx.fillRect(x - 1, base - h + 3, 18, 1.6);
    const top = base - h + 4, L = 30 + rnd() * 14, w = 15;
    const cloth = [x + 1, top]; for (let i = 0; i <= 6; i++) { const k = i / 6; cloth.push(x + 1 + w + Math.sin(k * 5 + rnd()) * 2, top + k * L); }
    cloth.push(x + 1 + w * .8, top + L + 6, x + 1 + w * .5, top + L - 2, x + 1 + w * .25, top + L + 5, x + 1, top + L);
    poly(cloth); const cg = ctx.createLinearGradient(x, 0, x + w, 0); cg.addColorStop(0, shade(col, -.4)); cg.addColorStop(.6, col); cg.addColorStop(1, shade(col, .25)); ctx.fillStyle = cg; ctx.fill();
    ctx.strokeStyle = '#D8AA50'; ctx.lineWidth = .9; ctx.beginPath(); const cx = x + 1 + w * .5, cy = top + L * .42; // the sigil: a spiral that never closes
    for (let a = 0; a < TAU * 1.6; a += .3) { const r = 1 + a * 1.1; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * 1.1; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.fillStyle = 'rgba(255,220,160,.25)'; ctx.fillRect(x + 1 + w - 3, top, 2, L);
  }
  function chain(x0, y0, x1, y1, sag, col = '#2A2028', lit = '#7A6A70') {
    const n = Math.max(6, Math.round(Math.hypot(x1 - x0, y1 - y0) / 4));
    for (let i = 0; i < n; i++) { const k = (i + .5) / n, x = lerp(x0, x1, k), y = lerp(y0, y1, k) + Math.sin(k * Math.PI) * sag, a = Math.atan2(y1 - y0 + Math.cos(k * Math.PI) * sag * Math.PI / n * 4, x1 - x0);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.strokeStyle = col; ctx.lineWidth = 1.2; if (i % 2) { ell(0, 0, 2.4, 1.1); ctx.stroke(); ctx.strokeStyle = lit; ctx.lineWidth = .5; ctx.beginPath(); ctx.ellipse(0, 0, 2.4, 1.1, 0, Math.PI, TAU); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(-2.2, 0); ctx.lineTo(2.2, 0); ctx.stroke(); } ctx.restore(); }
  }
  // a far needle spire of Thelbane: a thin tower with swellings, a needle point and windows burning sulfur
  function needle(x, base, h, w, P, rnd, o = {}) {
    const pts = [], R = []; const N = 12;
    for (let i = 0; i <= N; i++) { const k = i / N, y = base - k * h, sw = (1 + Math.sin(k * Math.PI * (o.bulbs || 3) + (o.ph || 0)) * .45) * (1 - Math.pow(k, 2.2)) * w * .5 + .4; pts.push(x - sw, y); R.push(x + sw, y); }
    const all = pts.concat([x, base - h - w * 1.5]); for (let i = R.length - 2; i >= 0; i -= 2) all.push(R[i], R[i + 1]);
    poly(all); ctx.fillStyle = P.base; ctx.fill();
    ctx.save(); poly(all); ctx.clip(); ctx.fillStyle = P.lit; ctx.globalAlpha = P.litA ?? .6; ctx.fillRect(x + w * .05, base - h - w * 2, w, h + w * 2); ctx.globalAlpha = 1;
    ctx.strokeStyle = P.band; ctx.lineWidth = .8; for (let k = 1; k < 6; k++) { const y = base - h * k / 6.5; ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y + 1); ctx.stroke(); }
    ctx.restore();
    if (P.win) for (let i = 0; i < 4 + h / 30; i++) { const y = base - rnd() * h * .85, ww = .9; awGlow(P.win, 4, () => { ctx.fillStyle = P.win; ctx.fillRect(x - ww + (rnd() - .5) * w * .3, y, ww * 2, 2.2); }); }
    if (o.flag) { ctx.strokeStyle = P.base; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(x, base - h - w * 1.5); ctx.lineTo(x, base - h - w * 1.5 - 8); ctx.stroke(); ctx.fillStyle = '#8A2A3A'; poly([x, base - h - w * 1.5 - 8, x + 7, base - h - w * 1.5 - 6, x, base - h - w * 1.5 - 4]); ctx.fill(); }
  }
  // a floating island of rock: an inverted cone with strata, lit on the right
  function isle(x, y, w, d, P, rnd) {
    const pts = [x - w, y]; for (let i = 1; i < 9; i++) { const k = i / 9; pts.push(x - w + k * w * 2, y + Math.pow(Math.sin(k * Math.PI), .8) * d * (.75 + rnd() * .4)); } pts.push(x + w, y);
    poly(pts); const gr = ctx.createLinearGradient(x - w, 0, x + w, 0); gr.addColorStop(0, P.dark); gr.addColorStop(.6, P.base); gr.addColorStop(1, P.lit); ctx.fillStyle = gr; ctx.fill();
    ctx.fillStyle = P.top; ell(x, y, w, Math.max(1.5, w * .1)); ctx.fill();
    if (d > 14) for (let i = 0; i < 3; i++) { const rx = x + (rnd() - .5) * w; dab(rx, y + d * (.5 + rnd() * .5) + 3, 1.5 + rnd() * 2, P.dark, .9); } // crumbs falling away
  }
  function roadFar(rnd, th, f) {
    AW_SUN = 1;
    buildSky(24, 41, '120,50,80', ['meadow', 'tower', 'house', 'prism', 'stairs'], '255,210,150');
    // long bands of storm cloud, maroon and bruise, laid in with tapering brush strokes, their tops lit by the corona
    const streak = (x, y, L, h, col, a) => { ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x - L, y); ctx.quadraticCurveTo(x - L * .25, y - h * 1.7, x + L, y - h * .25); ctx.quadraticCurveTo(x - L * .1, y + h * .9, x - L, y); ctx.fill(); ctx.globalAlpha = 1; };
    for (let b = 0; b < 5; b++) {
      const y0 = 140 + b * 13 + rnd() * 5, wv = awWave(77 + b, [[2, 6], [5, 3], [11, 1.2]]), dens = awWave(91 + b * 3, [[3, 1], [7, .6]]);
      const body = ['#4E2242', '#5E2844', '#702E46', '#843848', '#964448'][b], under = shade(body, -.4), lit = ['#C8708A', '#D88070', '#E89060', '#F0A060', '#F6B86C'][b];
      for (let x = 0; x < AW_W; x += 15) { if (dens(x) < -.3) continue; const y = y0 + wv(x) + (rnd() - .5) * 3, L = 24 + rnd() * 46, h = 1.8 + rnd() * 3.2;
        awWrap(x, L, (x) => { streak(x + 2, y + h * .8, L * .95, h, under, .65); streak(x, y, L, h, body, .9); streak(x + L * .12, y - h * .55, L * .62, h * .4, lit, .5); }); }
    }
    // the glow of the depths along the far horizon: whatever burns at the bottom of the Abyss
    { const g = ctx.createLinearGradient(0, 170, 0, FLOOR_TOP); g.addColorStop(0, 'rgba(255,170,90,0)'); g.addColorStop(.7, 'rgba(255,150,80,.35)'); g.addColorStop(1, 'rgba(255,200,120,.6)'); ctx.fillStyle = g; ctx.fillRect(0, 170, AW_W, FLOOR_TOP - 170); }
    // Thelbane, far off: needle spires on islands of rock, hazy violet against the glow
    const FP = { base: '#6A4A6E', lit: '#B07A8A', litA: .45, band: 'rgba(40,20,50,.35)', win: '#FFD890', dark: '#3A2848', top: '#7A5A70' };
    for (let i = 0; i < 6; i++) awWR(i * 213 + rnd() * 80, 60, rnd, (x, r) => {
      const y = 184 + r() * 26, w = 24 + r() * 26; isle(x, y, w, 20 + r() * 26, { dark: '#3A2840', base: '#5A3E58', lit: '#A0707A', top: '#7A5A6A' }, r);
      const n = 1 + Math.floor(r() * 3); for (let k = 0; k < n; k++) needle(x + (k - (n - 1) / 2) * w * .6 + (r() - .5) * 6, y + 1, 30 + r() * 50 * (k === 0 ? 1.4 : 1), 3.5 + r() * 3.5, FP, r, { bulbs: 2 + Math.floor(r() * 3), ph: r() * 3, flag: r() < .4 });
    });
    hazeBand(f, th.haze, 140, FLOOR_TOP, .35);
    // nearer islands and loose rocks hanging in the air
    for (let i = 0; i < 9; i++) awWR(rnd() * AW_W, 30, rnd, (x, r) => isle(x, 120 + r() * 70, 5 + r() * 12, 6 + r() * 12, { dark: '#2A1A2A', base: '#4A2E40', lit: '#B07070', top: '#6A4A58' }, r));
    hazeBand(f, th.haze, 196, FLOOR_TOP, .3);
  }
  function roadMid(rnd) {
    AW_SUN = 1;
    // mist rising out of the depths behind the road's edge
    for (let i = 0; i < 22; i++) { const x = rnd() * AW_W, y = 214 + rnd() * 20, r = 30 + rnd() * 40; awWrap(x, r, (x) => awSoft(x, y, r, r * .3, '60,24,50', .45)); }
    // crags of obsidian rising out of nothing, the black thorn growing on them, chains slung between them
    const tops = [];
    for (let i = 0; i < 5; i++) { const x = 60 + i * 256 + rnd() * 90, w = 18 + rnd() * 26, top = FLOOR_TOP - 60 - rnd() * 90; tops.push([x, top + w * .2]); awWR(x, w * 1.4, rnd, (x, r) => { const tip = crag(x, top, w, r, OBS); if (r() < .55) thornTree(x + (r() - .3) * w * .5, top + w * .3, 40 + r() * 30, r); }); }
    for (let i = 0; i < tops.length; i++) { const a = tops[i], b = tops[(i + 1) % tops.length], bx = i === tops.length - 1 ? b[0] + AW_W : b[0]; if (rnd() < .6) for (const ox of [0, -AW_W]) chain(a[0] + ox + 4, a[1] + 14, bx + ox - 4, b[1] + 16, 18 + rnd() * 14); }
    for (let i = 0; i < 4; i++) awWR(130 + i * 320 + rnd() * 60, 26, rnd, (x, r) => banner4(x, FLOOR_TOP + 4, 84 + r() * 30, r));
    // low shards of glass along the back of the road
    for (let i = 0; i < 16; i++) awWR(rnd() * AW_W, 16, rnd, (x, r) => crag(x, FLOOR_TOP - 10 - r() * 24, 5 + r() * 8, r, OBS, { veins: r() < .4 ? 1 : 0 }));
  }
  // a network of cracks over a glossy surface: rows of plates, each joint a dark line with a lit lip; returns the plates
  function crackNet(rnd, y0, rows, o) {
    const plates = []; let y = y0;
    const rowLines = [[]]; for (let x = -20; x <= AW_W + 20; x += 14) rowLines[0].push([x, y0 + (rnd() - .5) * 1.2]);
    for (const h of rows) { const ln = [], ny = y + h; for (let x = -20; x <= AW_W + 20; x += 14 + h * .4) ln.push([x, ny + (rnd() - .5) * h * .25]); rowLines.push(ln); y = ny; }
    const yAt = (ln, x) => { for (let i = 1; i < ln.length; i++) if (ln[i][0] >= x) { const a = ln[i - 1], b = ln[i]; return lerp(a[1], b[1], (x - a[0]) / (b[0] - a[0])); } return ln[ln.length - 1][1]; };
    y = y0;
    rows.forEach((h, ri) => {
      const top = rowLines[ri], bot = rowLines[ri + 1];
      const row = awRow(rnd, h * o.min, h * o.max), leans = row.map(() => (rnd() - .5) * h * .9); // each joint runs at a slant, shared by the plates either side
      row.forEach(([x0, w], j) => {
        const lL = leans[(j + row.length - 1) % row.length], lR = leans[j];
        for (const ox of x0 + w > AW_W ? [0, -AW_W] : [0]) {
          const xa = x0 + ox, xb = x0 + w + ox, pts = [];
          for (let x = xa; x < xb; x += 7) pts.push(x, yAt(top, x)); pts.push(xb, yAt(top, xb), xb + lR, yAt(bot, xb + lR));
          for (let x = xb + lR - 7; x > xa + lL; x -= 7) pts.push(x, yAt(bot, x)); pts.push(xa + lL, yAt(bot, xa + lL));
          plates.push({ pts, x: xa, w, y, h, row: ri, lean: lR, k: rnd(), k2: rnd() });
        }
      });
      y += h;
    });
    return plates;
  }
  function roadFloor(rnd, th) {
    roadSeams = [];
    // the road is one glossy pour of black glass: it mirrors the warm glow of the horizon at the back, the dark sky at the front
    { const g = ctx.createLinearGradient(0, FLOOR_TOP - 3, 0, VH); g.addColorStop(0, '#3A1C2A'); g.addColorStop(.1, '#1A0E18'); g.addColorStop(.4, '#0C0810'); g.addColorStop(1, '#030205'); ctx.fillStyle = g; ctx.fillRect(0, FLOOR_TOP - 3, AW_W, VH - FLOOR_TOP + 3); }
    addB(() => { // reflections of the crags and their veins, standing in the glass
      for (let i = 0; i < 30; i++) { const x = rnd() * AW_W, w = 3 + rnd() * 16, L = 30 + rnd() * 70, warm = rnd() < .4; awWrap(x, w, (x) => { const g = ctx.createLinearGradient(0, FLOOR_TOP, 0, FLOOR_TOP + L); g.addColorStop(0, warm ? 'rgba(255,120,60,.2)' : 'rgba(150,110,200,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, FLOOR_TOP, w, L); }); }
    });
    const plates = crackNet(rnd, FLOOR_TOP + 1, [8, 10, 12, 15, 18, 22, 26], { min: 2.6, max: 6 });
    for (const p of plates) { // each plate a slightly different pour: a tone, a few brushed dabs, flow marks where it ran
      poly(p.pts); ctx.fillStyle = p.k < .5 ? `rgba(70,40,80,${.08 + p.k2 * .14})` : `rgba(4,2,8,${.15 + p.k2 * .3})`; ctx.fill();
      ctx.save(); poly(p.pts); ctx.clip();
      for (let i = 0; i < 3; i++) dab(p.x + rnd() * p.w, p.y + rnd() * p.h, p.h * (.3 + rnd() * .4), rnd() < .5 ? '#2E1E36' : '#08050C', .35);
      if (p.k2 < .3) { ctx.strokeStyle = 'rgba(160,120,190,.16)'; ctx.lineWidth = .6; const cx = p.x + p.w * (.3 + p.k * .4), cy = p.y + p.h * .6; for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(cx, cy, k * p.h * .55, k * p.h * .17, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke(); } }
      ctx.restore();
    }
    for (const p of plates) { // the joints: a dark crack with a thin lit lip on its far side, where the eclipse catches the edge
      ctx.strokeStyle = '#030206'; ctx.lineWidth = 1.3 + p.row * .12; poly(p.pts); ctx.stroke();
      const n = p.pts.length; ctx.strokeStyle = 'rgba(210,170,230,.42)'; ctx.lineWidth = .6; ctx.beginPath(); let started = false;
      for (let i = 0; i < n; i += 2) { const x = p.pts[i], y = p.pts[i + 1] + 1; if (x > p.x + p.w + .5) break; started ? ctx.lineTo(x, y) : ctx.moveTo(x, y); started = true; } ctx.stroke();
      if (p.k2 > .55 && rnd() < .55) { ctx.fillStyle = 'rgba(255,240,255,.55)'; const gx = p.x + p.w * (.2 + rnd() * .6); ctx.fillRect(gx, p.y + 1.2, 3 + rnd() * 6, .7); } // a glint
    }
    for (const p of plates) if (rnd() < .2 && p.x >= 0 && p.x < AW_W) { // some joints glow: the fire under the road shows through
      const pts = []; for (let i = 0; i < p.pts.length; i += 2) { if (p.pts[i] > p.x + p.w + .5) break; pts.push([p.pts[i], p.pts[i + 1]]); }
      const a = Math.floor(rnd() * Math.max(1, pts.length - 3)), seg = pts.slice(a, a + 3 + Math.floor(rnd() * 3)); if (seg.length < 2) continue;
      roadSeams.push({ pts: seg, ph: rnd() * TAU });
      awGlow(`rgb(${EMBER})`, 6, () => { ctx.strokeStyle = 'rgba(255,150,70,.85)'; ctx.lineWidth = 1; ctx.beginPath(); seg.forEach((q, i) => i ? ctx.lineTo(q[0], q[1]) : ctx.moveTo(q[0], q[1])); ctx.stroke(); });
    }
    for (let i = 0; i < 9; i++) { // cracks running across plates, fire inside them
      let cx = rnd() * AW_W, cy = FLOOR_TOP + 10 + rnd() * 70; const pts = [[cx, cy]]; for (let s = 0; s < 4; s++) { cx += 4 + rnd() * 10; cy += (rnd() - .4) * 8; pts.push([cx, cy]); }
      if (cx < AW_W) roadSeams.push({ pts, ph: rnd() * TAU });
      awGlow('rgb(255,120,50)', 6, () => { ctx.strokeStyle = 'rgba(255,180,100,.85)'; ctx.lineWidth = .8; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); });
    }
    // small gold sigils of the Courts set into the glass down the middle of the road, like milestones
    for (let i = 0; i < 4; i++) { const x = 160 + i * 320 + rnd() * 40, yy = FLOOR_TOP + 56 + rnd() * 8;
      awGlow('rgba(240,196,90,.6)', 3, () => { ctx.strokeStyle = 'rgba(232,186,90,.6)'; ctx.lineWidth = .9; ctx.beginPath(); for (let a = 0; a < TAU * 1.7; a += .2) { const rr = 1.5 + a * 1.25; const px = x + Math.cos(a) * rr * 1.6, py = yy + Math.sin(a) * rr * .4; a ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
        ell(x, yy, 13, 3.4); ctx.stroke(); }); }
    // the near edge: the road simply ends, broken, and under it there is nothing but the glow far below
    { const ey = 349, g = ctx.createLinearGradient(0, ey, 0, VH); g.addColorStop(0, '#1A0A10'); g.addColorStop(1, '#5A2018'); ctx.fillStyle = g; ctx.fillRect(0, ey, AW_W, VH - ey);
      ctx.fillStyle = '#08060C'; ctx.beginPath(); ctx.moveTo(0, ey - 2); for (let x = 0; x <= AW_W; x += 6) ctx.lineTo(x, ey + 2 + Math.abs(Math.sin(x * .37) * 3 + Math.sin(x * .11) * 2)); ctx.lineTo(AW_W, ey - 2); ctx.closePath(); ctx.fill();
      for (let x = 3; x < AW_W; x += 11) { const d = 3 + Math.abs(Math.sin(x * .7)) * 6; ctx.fillStyle = '#08060C'; poly([x - 3, ey + 3, x + 3, ey + 3, x, ey + 3 + d]); ctx.fill(); } } // glass dripping off the edge
    // the back verge: black grass with ember-lit tips in clumps, glass shards, iron stakes and the odd skull
    for (let i = 0; i < 40; i++) awWR(rnd() * AW_W, 30, rnd, (x, r) => { const w = 10 + r() * 30, n = Math.round(w * 2.4);
      ctx.lineCap = 'round'; for (const [col, lw] of [['#0A050A', 1.4], ['#1E0E18', 1.1], ['#7A3420', .7]]) { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath();
        for (let k = 0; k < (col[1] === '7' ? n * .12 : n * .5); k++) { const bx = x + (r() - .5) * w, by = FLOOR_TOP + 2 + r() * 3, l = (5 + r() * 12) * (1 - Math.abs(bx - x) / w), lean = (r() - .4) * l * .5; ctx.moveTo(bx, by); ctx.quadraticCurveTo(bx + lean * .2, by - l * .6, bx + lean, by - l); } ctx.stroke(); } });
    for (let i = 0; i < 22; i++) awWR(rnd() * AW_W, 10, rnd, (x, r) => { const hgt = 6 + r() * 16, w = 2 + r() * 4, lean = (r() - .5) * 6; poly([x - w, FLOOR_TOP + 3, x + lean, FLOOR_TOP + 3 - hgt, x + w, FLOOR_TOP + 3]); ctx.fillStyle = '#100A16'; ctx.fill(); poly([x + lean, FLOOR_TOP + 3 - hgt, x + w, FLOOR_TOP + 3, x + w * .2, FLOOR_TOP + 3]); ctx.fillStyle = '#5A4672'; ctx.globalAlpha = .7; ctx.fill(); ctx.globalAlpha = 1; });
    for (let i = 0; i < 5; i++) awWR(rnd() * AW_W, 10, rnd, (x, r) => { const hh = 26 + r() * 10; ctx.fillStyle = '#1A1218'; ctx.fillRect(x - 1.2, FLOOR_TOP + 2 - hh, 2.4, hh); ctx.fillStyle = '#6A5A68'; ctx.fillRect(x + .2, FLOOR_TOP + 2 - hh, .6, hh); chain(x, FLOOR_TOP + 6 - hh, x + 26, FLOOR_TOP - 4, 6); });
    for (let i = 0; i < 3; i++) awWR(rnd() * AW_W, 8, rnd, (x) => { ctx.fillStyle = '#B8AC94'; ell(x, FLOOR_TOP + 1, 4, 3.4); ctx.fill(); ctx.fillRect(x - 2.4, FLOOR_TOP + 2, 4.8, 2.6); ctx.fillStyle = '#1A1014'; circle(x - 1.5, FLOOR_TOP + .7, 1); ctx.fill(); circle(x + 1.5, FLOOR_TOP + .7, 1); ctx.fill(); });
    const sh = ctx.createLinearGradient(0, VH - 40, 0, VH - 11); sh.addColorStop(0, 'rgba(6,2,8,0)'); sh.addColorStop(1, 'rgba(6,2,8,.45)'); ctx.fillStyle = sh; ctx.fillRect(0, VH - 40, AW_W, 29);
  }
  // seams of fire breathing slowly in the floor (shared by the three locales)
  function liveSeams(seams, camX, t, rgb, a0, a1) {
    const x0 = ((camX % AW_W) + AW_W) % AW_W; ctx.lineWidth = 1.5;
    for (const s of seams) for (const tile of [0, AW_W]) {
      const sx = s.pts[0][0] + tile - x0; if (sx > VW + 4 || s.pts[s.pts.length - 1][0] + tile - x0 < -4) continue;
      ctx.strokeStyle = `rgba(${rgb},${a0 + a1 * Math.sin(t * .9 + s.ph)})`; ctx.beginPath(); s.pts.forEach((p, i) => i ? ctx.lineTo(p[0] + tile - x0, p[1]) : ctx.moveTo(p[0] + tile - x0, p[1])); ctx.stroke();
    }
  }
  // embers rising slowly from the road (fixed in the world, so nothing swims or flickers)
  function liveEmbers(camX, t, step, y0, y1, rgb) {
    for (let x = ((-camX) % step + step) % step - step; x < VW + step; x += step) {
      const w = Math.floor((x + camX) / step + .5), life = (t * .22 + hsh(w)) % 1, px = x + hsh(w + 1) * step + Math.sin(t * .5 + w) * 6, py = lerp(y1, y0, life) - hsh(w + 2) * 20;
      ctx.fillStyle = `rgba(${rgb},${Math.sin(life * Math.PI) * .7})`; circle(px, py, 1.1 + hsh(w + 3)); ctx.fill();
    }
  }
  THEMES.chaos = {
    name: 'the black road', sky: ['#1C0C26', '#3E1636', '#86304A', '#E0985A'], sun: [0.72, 0.17, '255,200,140'], haze: '150,70,90',
    floorA: '#2A2034', floorB: '#0A070E', path: '#C8642A', skyKind: 'none',
    grade: { desat: .1, top: 'rgba(70,40,140,.45)', bot: 'rgba(210,90,50,.4)', vig: 'rgba(14,4,16,.62)' },
    liveSky(camX, t) { skyEclipse(THEMES.chaos, camX); skyFrags(camX, t, Y_OFF + 14, Y_OFF + 80); },
    liveFloor(camX, t) { liveSeams(roadSeams, camX, t, '255,150,70', .22, .16); liveEmbers(camX, t, 90, FLOOR_TOP - 30, FLOOR_TOP + 90, '255,170,90'); },
  };
  AW_FAR.chaos = roadFar; AW_MID.chaos = roadMid; AW_FLOOR.chaos = roadFloor;

  // ======================================================================================================
  // THE THELBANE SPIRES: needle towers of bone-white stone, floating, hanging, joined by bridges to nowhere
  // ======================================================================================================
  const BONE = { base: '#C8B89A', lit: '#FFF0D0', dark: '#6A5A64', band: '#C9A040', win: '#FFD860' };
  // a great Thelbane spire: a shaft swelling into balconied bulbs, gold-banded, a needle at the top; it may float on a root
  // of rock, or hang upside down from an island
  function spire(x, base, h, w, P, rnd, o = {}) {
    ctx.save(); if (o.flip) { ctx.translate(0, 2 * base); ctx.scale(1, -1); }
    const N = 18, L = [], R = [];
    for (let i = 0; i <= N; i++) { const k = i / N, bul = Math.max(0, Math.sin(k * Math.PI * (o.bulbs || 2.5) + (o.ph || 0))) * .55, sw = w * .5 * (1 - Math.pow(k, 2.4)) * (1 + bul) + .6; L.push([x - sw, base - k * h]); R.push([x + sw, base - k * h]); }
    const tip = [x, base - h - w * 2.2], pts = []; for (const p of L) pts.push(p[0], p[1]); pts.push(tip[0], tip[1]); for (let i = R.length - 1; i >= 0; i--) pts.push(R[i][0], R[i][1]);
    poly(pts); const g = ctx.createLinearGradient(x - w * AW_SUN, 0, x + w * AW_SUN, 0); g.addColorStop(0, P.dark); g.addColorStop(.35, P.dark); g.addColorStop(.6, P.base); g.addColorStop(.85, P.lit); g.addColorStop(1, P.base); ctx.fillStyle = g; ctx.fill();
    ctx.save(); poly(pts); ctx.clip();
    for (let i = 1; i < N; i += 2) { const y = L[i][1]; ctx.fillStyle = P.band; ctx.globalAlpha = .7; ctx.fillRect(x - w * 2, y, w * 4, 1.1); ctx.globalAlpha = 1; } // gold bands
    for (let i = 0; i < 10; i++) dab(x + (rnd() - .5) * w, base - rnd() * h, 2 + rnd() * 3, rnd() < .5 ? P.dark : P.lit, .25);
    ctx.restore();
    if (P.win) for (let i = 0; i < 3 + h / 26; i++) { const k = .1 + rnd() * .8, y = base - k * h; awGlow(P.win, 4, () => { ctx.fillStyle = P.win; rrect(x + (rnd() - .3) * w * .5, y, 1.6, 3, .8); ctx.fill(); }); }
    ctx.restore();
  }
  function bridge(x0, y0, x1, y1, sag, col, lit) { // a thin arched bridge, the far end broken off into nothing
    ctx.strokeStyle = col; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - sag, x1, y1); ctx.stroke();
    ctx.strokeStyle = lit; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x0, y0 - 1.2); ctx.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - sag - 1.2, x1, y1 - 1.2); ctx.stroke();
    for (let k = 1; k < 8; k++) { const u = k / 8, x = (1 - u) * (1 - u) * x0 + 2 * u * (1 - u) * (x0 + x1) / 2 + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * u * (1 - u) * (Math.min(y0, y1) - sag) + u * u * y1; ctx.fillStyle = col; ctx.fillRect(x - .5, y, 1, 4); }
  }
  function stairs(x, y, n, s, P, dir = 1) { // a flight of floating steps
    for (let i = 0; i < n; i++) { const sx = x + i * s * 1.3 * dir, sy = y - i * s; ctx.fillStyle = P.dark; ctx.fillRect(sx, sy, s * 1.4, s * 1.1); ctx.fillStyle = P.base; ctx.fillRect(sx, sy, s * 1.4, s * .5); ctx.fillStyle = P.lit; ctx.fillRect(sx, sy, s * 1.4, .8); }
  }
  function spiresFar(rnd, th, f) {
    AW_SUN = -1;
    buildSky(17, 77, '200,150,120', ['tower', 'meadow', 'stairs', 'house', 'prism'], '255,236,190');
    // high veils of sulfur cloud
    for (let i = 0; i < 26; i++) { const x = rnd() * AW_W, y = 110 + rnd() * 60, r = 40 + rnd() * 60; awWrap(x, r, (x) => awSoft(x, y, r, r * .18, i % 2 ? '240,200,140' : '200,140,170', .3)); }
    // the far city: rank on rank of needles in the haze, some floating, some hanging upside down from islands
    const far = { base: '#9A7A98', lit: '#E8C8B8', dark: '#6A5480', band: 'rgba(230,190,110,.6)', win: null };
    for (let i = 0; i < 16; i++) awWR(rnd() * AW_W, 20, rnd, (x, r) => spire(x, 214 - r() * 30, 40 + r() * 70, 4 + r() * 5, far, r, { bulbs: 1.5 + r() * 2, ph: r() * 3 }));
    hazeBand(f, th.haze, 150, FLOOR_TOP, .35);
    const mid = { base: '#9A7A8E', lit: '#F4D8B8', dark: '#4E3A62', band: 'rgba(220,170,80,.8)', win: '#FFE08A' };
    for (let i = 0; i < 7; i++) awWR(i * 183 + rnd() * 60, 50, rnd, (x, r) => {
      const fl = r() < .35, y = fl ? 92 + r() * 40 : 226;
      if (fl) { isle(x, y, 22 + r() * 14, 14 + r() * 10, { dark: '#5A4660', base: '#8A7088', lit: '#E0C0B0', top: '#B89AA0' }, r); spire(x + (r() - .5) * 10, y + 4, 40 + r() * 40, 7 + r() * 4, mid, r, { flip: 1, bulbs: 2, ph: r() * 3 }); }
      else spire(x, y, 90 + r() * 70, 8 + r() * 6, mid, r, { bulbs: 2 + r() * 2, ph: r() * 3 });
    });
    for (let i = 0; i < 5; i++) { const x = rnd() * AW_W; awWrap(x, 90, (x) => bridge(x, 150 + rnd() * 40, x + 60 + rnd() * 40, 140 + rnd() * 50, 12 + rnd() * 10, '#8A7088', '#F0D8C0')); }
    for (let i = 0; i < 6; i++) awWR(rnd() * AW_W, 30, rnd, (x, r) => stairs(x, 120 + r() * 60, 4 + Math.floor(r() * 4), 2.4, { dark: '#6A5276', base: '#A88A98', lit: '#F4DCC8' }, r() < .5 ? 1 : -1));
    hazeBand(f, th.haze, 190, FLOOR_TOP, .4);
  }
  function spiresMid(rnd) {
    AW_SUN = -1;
    // the near towers: great bone spires with gold bands and burning windows; between them floating stair-flights and chains
    const near = { base: '#B49C8C', lit: '#FFEACC', dark: '#3E2C48', band: '#C9A040', win: '#FFD860' };
    const xs = []; for (let i = 0; i < 4; i++) xs.push(90 + i * 320 + rnd() * 90);
    for (const x of xs) awWR(x, 60, rnd, (x, r) => {
      spire(x, FLOOR_TOP + 6, 150 + r() * 50, 22 + r() * 8, near, r, { bulbs: 2.2 + r(), ph: r() * 2 });
      for (let k = 0; k < 2; k++) { const by = FLOOR_TOP - 50 - k * 50 - r() * 20; ctx.fillStyle = '#5E4A62'; rrect(x - 30, by, 60, 4, 2); ctx.fill(); ctx.fillStyle = '#E8D8BC'; ctx.fillRect(x - 30, by, 60, 1.2); for (let b = -26; b <= 26; b += 6) { ctx.fillStyle = '#B8A48C'; ctx.fillRect(x + b, by - 7, 2, 7); } ctx.fillStyle = '#C9A040'; ctx.fillRect(x - 30, by - 8, 60, 1.4); } // balconies
    });
    for (let i = 0; i < 4; i++) { const a = xs[i], b = i === 3 ? xs[0] + AW_W : xs[i + 1]; for (const ox of [0, -AW_W]) chain(a + 20 + ox, FLOOR_TOP - 120 - rnd() * 20, b - 20 + ox, FLOOR_TOP - 110 - rnd() * 20, 26, '#3A2A3A', '#B89A88'); }
    for (let i = 0; i < 5; i++) awWR(rnd() * AW_W, 40, rnd, (x, r) => stairs(x, FLOOR_TOP - 70 - r() * 70, 4 + Math.floor(r() * 3), 4.2, { dark: '#5E4A62', base: '#C8B49C', lit: '#FFF2D8' }, r() < .5 ? 1 : -1));
    for (let i = 0; i < 4; i++) awWR(rnd() * AW_W, 40, rnd, (x, r) => { const y = FLOOR_TOP - 140 - r() * 50; isle(x, y, 16 + r() * 10, 12 + r() * 8, { dark: '#3A2A3E', base: '#7A6276', lit: '#E8C8B0', top: '#B8A08C' }, r); });
  }
  function spiresFloor(rnd, th) {
    spireSeams = [];
    { const g = ctx.createLinearGradient(0, FLOOR_TOP - 3, 0, VH); g.addColorStop(0, '#B8A48C'); g.addColorStop(.3, '#8A7672'); g.addColorStop(1, '#3A2C3A'); ctx.fillStyle = g; ctx.fillRect(0, FLOOR_TOP - 3, AW_W, VH - FLOOR_TOP + 3); }
    // the causeway: flagstones of bone-white stone in courses, a few missing so the Abyss shows through
    const plates = crackNet(rnd, FLOOR_TOP + 4, [9, 11, 13, 16, 19, 23, 27], { min: 2.2, max: 4.6 });
    for (const p of plates) {
      const l = 1 - p.row * .085, hole = p.k < .045 && p.row > 0 && p.row < 6;
      if (hole) { // a missing stone: the Abyss far below, a few stars in it
        poly(p.pts); const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h); g.addColorStop(0, '#05020A'); g.addColorStop(1, '#2A1238'); ctx.fillStyle = g; ctx.fill();
        ctx.save(); poly(p.pts); ctx.clip(); for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,230,255,.7)'; circle(p.x + rnd() * p.w, p.y + rnd() * p.h, .5); ctx.fill(); } ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(p.x - 10, p.y, p.w + 20, p.h * .35); ctx.restore();
        continue;
      }
      poly(p.pts); const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h); g.addColorStop(0, awMix('#D8C8AC', '#6A5464', (1 - l) * 1.6)); g.addColorStop(1, awMix('#9A8678', '#3A2838', (1 - l) * 1.6)); ctx.fillStyle = g; ctx.fill();
      ctx.save(); poly(p.pts); ctx.clip(); for (let i = 0; i < 3; i++) dab(p.x + rnd() * p.w, p.y + rnd() * p.h, p.h * (.3 + rnd() * .4), rnd() < .5 ? '#FFF4E0' : '#7A6A72', .1); ctx.restore();
    }
    for (const p of plates) { ctx.strokeStyle = 'rgba(50,30,50,.75)'; ctx.lineWidth = 1 + p.row * .1; poly(p.pts); ctx.stroke(); ctx.strokeStyle = 'rgba(255,250,235,.45)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(p.pts[0], p.pts[1] + 1); ctx.lineTo(p.x + p.w - 1, p.pts[1] + 1); ctx.stroke(); }
    // the Logrus inlaid down the causeway in gold: lines that writhe and branch and never repeat
    for (let i = 0; i < 14; i++) { let x = i * 91 + rnd() * 40, y = FLOOR_TOP + 26 + rnd() * 60, a = rnd() * TAU; const pts = [[x, y]];
      for (let s = 0; s < 10; s++) { a += (rnd() - .5) * 1.4; x += Math.cos(a) * 9; y = clamp(y + Math.sin(a) * 3, FLOOR_TOP + 22, FLOOR_TOP + 90); pts.push([x, y]); }
      if (pts[0][0] < AW_W - 140) spireSeams.push({ pts, ph: rnd() * TAU });
      awGlow('rgba(240,200,90,.8)', 4, () => { ctx.strokeStyle = 'rgba(214,166,60,.85)'; ctx.lineWidth = .9; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }); }
    // the balustrade along the back of the causeway: bone balusters under a gold-lit rail
    const by = FLOOR_TOP + 3; ctx.fillStyle = '#5E4A62'; ctx.fillRect(0, by - 2, AW_W, 5);
    for (let x = 3; x < AW_W; x += 7) { const g = ctx.createLinearGradient(x - 2, 0, x + 2, 0); g.addColorStop(0, '#7A6476'); g.addColorStop(.6, '#E8DCC4'); g.addColorStop(1, '#B8A48C'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 1.6, by - 2); ctx.quadraticCurveTo(x - 3, by - 9, x - 1.2, by - 15); ctx.lineTo(x + 1.2, by - 15); ctx.quadraticCurveTo(x + 3, by - 9, x + 1.6, by - 2); ctx.fill(); }
    for (let x = 0; x <= AW_W; x += 84) awWrap(x, 8, (x) => { ctx.fillStyle = '#C8B49C'; ctx.fillRect(x - 4, by - 22, 8, 22); ctx.fillStyle = '#FFF2D8'; ctx.fillRect(x - 4, by - 22, 2, 22); ctx.fillStyle = '#C9A040'; poly([x - 5, by - 22, x, by - 30, x + 5, by - 22]); ctx.fill(); });
    ctx.fillStyle = '#D8C8AC'; ctx.fillRect(0, by - 18, AW_W, 3); ctx.fillStyle = '#FFF4DC'; ctx.fillRect(0, by - 18, AW_W, .9); ctx.fillStyle = '#C9A040'; ctx.fillRect(0, by - 15.4, AW_W, .8);
    // the near edge of the causeway, carved, over nothing
    const ey = 350; ctx.fillStyle = '#2A1A2A'; ctx.fillRect(0, ey, AW_W, VH - ey); ctx.fillStyle = '#C8B49C'; ctx.fillRect(0, ey - 1, AW_W, 2.4);
    for (let x = 0; x < AW_W; x += 16) { ctx.fillStyle = '#8A7680'; ctx.beginPath(); ctx.arc(x + 8, ey + 1.4, 6, 0, Math.PI); ctx.fill(); }
    const sh = ctx.createLinearGradient(0, VH - 44, 0, VH - 10); sh.addColorStop(0, 'rgba(30,14,30,0)'); sh.addColorStop(1, 'rgba(30,14,30,.4)'); ctx.fillStyle = sh; ctx.fillRect(0, VH - 44, AW_W, 34);
  }
  THEMES.chaos2 = {
    name: 'the thelbane spires', sky: ['#160C2A', '#3E2056', '#9A5A70', '#E8B070'], sun: [0.3, 0.2, '255,220,160'], haze: '220,170,150',
    floorA: '#B8A48C', floorB: '#3A2C3A', path: '#C9A040', skyKind: 'none',
    grade: { desat: .06, top: 'rgba(60,40,150,.5)', bot: 'rgba(190,110,80,.3)', vig: 'rgba(24,8,30,.66)' },
    liveSky(camX, t) { skyEclipse(THEMES.chaos2, camX); skyFrags(camX, t, Y_OFF + 30, Y_OFF + 90, .9); },
    liveFloor(camX, t) { liveSeams(spireSeams, camX, t, '255,210,110', .16, .14); },
  };
  AW_FAR.chaos2 = spiresFar; AW_MID.chaos2 = spiresMid; AW_FLOOR.chaos2 = spiresFloor;

  // ======================================================================================================
  // THE RIM OF THE ABYSS: the last dais at the edge of everything; overhead the Abyss turns like a storm round the black sun
  // ======================================================================================================
  function buildVortex(seed) {
    const S = 760, [c, g] = makeLayer(S, S), old = ctx, rnd = mulberry(seed); ctx = g; ctx.translate(S / 2, S / 2);
    // arms of dark cloud wound into the eye, their leading edges lit by the fire at the bottom of the Abyss
    for (let arm = 0; arm < 5; arm++) for (let i = 0; i < 46; i++) {
      const k = i / 46, a = arm / 5 * TAU + k * 4.2, d = 40 + k * 330, r = 14 + k * 50;
      const x = Math.cos(a) * d, y = Math.sin(a) * d * .62, col = ['#2A1028', '#3A1432', '#4A1A34', '#2E1230', '#3E1838'][(i + arm) % 5];
      ctx.save(); ctx.translate(x, y); ctx.rotate(a + Math.PI / 2); ctx.globalAlpha = .55 + rnd() * .3; ctx.fillStyle = col; ell(0, 0, r, r * .34); ctx.fill();
      ctx.globalAlpha = .45 * (1 - k * .6); ctx.fillStyle = k < .5 ? '#E88A50' : '#B0506A'; ell(-r * .1, -r * .22, r * .8, r * .07); ctx.fill(); ctx.restore();
    }
    ctx.globalAlpha = 1;
    addB(() => { softDab(0, 0, 120, '255,150,90', .35); softDab(0, 0, 60, '255,220,170', .4);
      for (let arm = 0; arm < 5; arm++) { ctx.strokeStyle = 'rgba(255,170,100,.2)'; ctx.lineWidth = 2; ctx.beginPath(); for (let k = 0; k <= 1; k += .02) { const a = arm / 5 * TAU + k * 4.2 + .3, d = 50 + k * 320; ctx.lineTo(Math.cos(a) * d, Math.sin(a) * d * .62); } ctx.stroke(); } });
    ctx = old; paintLayer(c, { ink: '#140810', line: .3, lw: .8, brush: .8, hatch: 0, seed: 5 }); return c;
  }
  function statue(x, base, h, rnd) { // a Lord of Chaos in black stone, hooded and crowned with horns, leaning on a sword
    const w = h * .26, P = { base: '#2E2434', lit: '#9A6A6A', dark: '#120C16' }, dir = AW_SUN;
    const sideG = (x0, x1) => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(dir > 0 ? 0 : 1, P.dark); g.addColorStop(.5, P.base); g.addColorStop(dir > 0 ? 1 : 0, P.lit); return g; };
    ctx.fillStyle = sideG(x - w * 1.3, x + w * 1.3); ctx.fillRect(x - w * 1.3, base - h * .1, w * 2.6, h * .1); // the plinth
    ctx.fillStyle = '#C9A040'; ctx.fillRect(x - w * 1.3, base - h * .1, w * 2.6, 1.2);
    const robe = [x - w * 1.1, base - h * .1, x - w * .7, base - h * .62, x - w * .45, base - h * .8, x + w * .45, base - h * .8, x + w * .7, base - h * .62, x + w * 1.1, base - h * .1];
    poly(robe); ctx.fillStyle = sideG(x - w, x + w); ctx.fill();
    ctx.strokeStyle = 'rgba(10,6,12,.6)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = -2; i <= 2; i++) { ctx.moveTo(x + i * w * .2, base - h * .7); ctx.quadraticCurveTo(x + i * w * .3, base - h * .4, x + i * w * .42, base - h * .1); } ctx.stroke(); // folds
    // the hood, a void of a face, the crown of horns
    const hy = base - h * .86; ctx.fillStyle = sideG(x - w * .5, x + w * .5); blob([x - w * .5, hy + w * .3, x - w * .45, hy - w * .4, x, hy - w * .6, x + w * .45, hy - w * .4, x + w * .5, hy + w * .3, x, hy + w * .45]); ctx.fill();
    ctx.fillStyle = '#05030A'; ell(x, hy, w * .24, w * .3); ctx.fill();
    awGlow('rgba(255,190,90,.9)', 6, () => { ctx.fillStyle = '#FFC060'; circle(x - w * .09, hy - w * .04, 1.3); ctx.fill(); circle(x + w * .09, hy - w * .04, 1.3); ctx.fill(); });
    for (let i = -2; i <= 2; i++) { ctx.fillStyle = i % 2 ? '#1A1220' : '#2A1E2C'; const bx = x + i * w * .18; poly([bx - 2.4, hy - w * .5, bx + i * 3, hy - w * .5 - h * (.06 + (2 - Math.abs(i)) * .025), bx + 2.4, hy - w * .5]); ctx.fill(); }
    // the sword held point-down before it, both hands on the pommel
    ctx.fillStyle = '#3A3044'; ctx.fillRect(x - 1.6, base - h * .56, 3.2, h * .46); ctx.fillStyle = '#7A6A8A'; ctx.fillRect(x + (dir > 0 ? .4 : -1.4), base - h * .56, 1, h * .46);
    ctx.fillStyle = '#C9A040'; ctx.fillRect(x - w * .4, base - h * .58, w * .8, 2.4); circle(x, base - h * .62, 2.6); ctx.fill();
    ctx.fillStyle = sideG(x - w * .3, x + w * .3); ell(x, base - h * .65, w * .3, w * .16); ctx.fill();
    for (let i = 0; i < 12; i++) dab(x + (rnd() - .5) * w * 1.6, base - rnd() * h * .8, 2 + rnd() * 3, rnd() < .5 ? P.dark : P.base, .3);
  }
  function rimFar(rnd, th, f) {
    AW_SUN = 1;
    buildSky(30, 13, '120,40,60', ['house', 'meadow', 'tower', 'stairs', 'prism', 'meadow'], '255,200,140');
    retire(vortC); vortC = buildVortex(29);
    // the far rim: cliffs of the Abyss's lip curving away, black against the glow, their edges burning
    for (const [base, amp, col, edge, seed] of [[206, 26, '#2A1220', 'rgba(255,140,80,.55)', 3], [222, 18, '#1A0A16', 'rgba(255,120,70,.45)', 9]]) {
      const wv = awWave(seed, [[3, amp], [7, amp * .5], [17, amp * .25], [31, amp * .1]]);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, FLOOR_TOP); for (let x = 0; x <= AW_W; x += 4) ctx.lineTo(x, base + wv(x) - Math.abs(Math.sin(x * .09)) * 4); ctx.lineTo(AW_W, FLOOR_TOP); ctx.fill();
      awGlow('rgba(255,150,80,.8)', 4, () => { ctx.strokeStyle = edge; ctx.lineWidth = 1.2; ctx.beginPath(); for (let x = 0; x <= AW_W; x += 4) ctx.lineTo(x, base + wv(x) - Math.abs(Math.sin(x * .09)) * 4); ctx.stroke(); });
      for (let i = 0; i < 6; i++) awWR(rnd() * AW_W, 20, rnd, (x, r) => { const y = base + wv(x) - 2; ctx.fillStyle = col; poly([x - 3, y + 2, x - 1, y - 18 - r() * 30, x + 1, y - 18 - r() * 30, x + 3, y + 2]); ctx.fill(); }); // broken towers on the rim
    }
    hazeBand(f, th.haze, 200, FLOOR_TOP, .3);
  }
  function rimMid(rnd) {
    // the two Lords of Chaos who stand at the last edge, one each side of the dais; between them broken pillars and chains
    AW_SUN = 1; awWR(225, 60, rnd, (x, r) => statue(x, FLOOR_TOP + 4, 168, r));
    AW_SUN = -1; awWR(775, 60, rnd, (x, r) => statue(x, FLOOR_TOP + 4, 168, r));
    AW_SUN = 1;
    for (const [x, h] of [[90, 90], [360, 60], [640, 40], [1020, 110], [1180, 70]]) awWR(x + rnd() * 30, 20, rnd, (x, r) => { // broken pillars
      const w = 9 + r() * 4, g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, '#120C16'); g.addColorStop(.6, '#2E2434'); g.addColorStop(1, '#6A4A56'); ctx.fillStyle = g;
      poly([x - w, FLOOR_TOP + 4, x - w, FLOOR_TOP - h, x - w * .3, FLOOR_TOP - h - 6, x + w * .2, FLOOR_TOP - h + 2, x + w, FLOOR_TOP - h - 4, x + w, FLOOR_TOP + 4]); ctx.fill();
      ctx.strokeStyle = 'rgba(10,6,12,.5)'; ctx.lineWidth = .8; for (let y = FLOOR_TOP - h + 10; y < FLOOR_TOP; y += 14) { ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x + w, y + 1); ctx.stroke(); }
    });
    chain(240, FLOOR_TOP - 120, 760, FLOOR_TOP - 120, 60, '#1A1018', '#7A5A60');
    for (let i = 0; i < 14; i++) awWR(rnd() * AW_W, 16, rnd, (x, r) => crag(x, FLOOR_TOP - 6 - r() * 20, 5 + r() * 8, r, OBS, { veins: r() < .5 ? 1 : 0 }));
  }
  function rimFloor(rnd, th) {
    rimSeams = [];
    { const g = ctx.createLinearGradient(0, FLOOR_TOP - 3, 0, VH); g.addColorStop(0, '#4A2A32'); g.addColorStop(.2, '#2A1A26'); g.addColorStop(1, '#0C080E'); ctx.fillStyle = g; ctx.fillRect(0, FLOOR_TOP - 3, AW_W, VH - FLOOR_TOP + 3); }
    const plates = crackNet(rnd, FLOOR_TOP + 3, [10, 12, 15, 18, 22, 26], { min: 2, max: 4.4 });
    for (const p of plates) { poly(p.pts); ctx.fillStyle = p.k < .5 ? `rgba(120,80,110,${.08 + p.k2 * .1})` : `rgba(0,0,0,${.12 + p.k2 * .25})`; ctx.fill();
      ctx.save(); poly(p.pts); ctx.clip(); for (let i = 0; i < 3; i++) dab(p.x + rnd() * p.w, p.y + rnd() * p.h, p.h * .4, rnd() < .5 ? '#4A3444' : '#08050A', .25); ctx.restore(); }
    for (const p of plates) { ctx.strokeStyle = '#05030A'; ctx.lineWidth = 1.2 + p.row * .12; poly(p.pts); ctx.stroke(); ctx.strokeStyle = 'rgba(230,160,140,.3)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(p.pts[0], p.pts[1] + 1); ctx.lineTo(p.x + p.w - 1, p.pts[1] + 1); ctx.stroke(); }
    // the great sign set into the dais where it waits: rings, and the arms of the Logrus spiraling out of the middle
    const sx = 700, sy = FLOOR_TOP + 58, R = 200;
    awGlow('rgba(255,170,80,.9)', 6, () => {
      ctx.strokeStyle = 'rgba(230,170,80,.6)'; ctx.lineWidth = 1.6; ell(sx, sy, R, R * .2); ctx.stroke(); ctx.lineWidth = 1; ell(sx, sy, R * .9, R * .18); ctx.stroke(); ell(sx, sy, R * .3, R * .06); ctx.stroke();
      ctx.beginPath(); for (let k = 0; k < 48; k++) { const a = k / 48 * TAU, c = Math.cos(a), s = Math.sin(a); ctx.moveTo(sx + c * R * .9, sy + s * R * .18); ctx.lineTo(sx + c * R, sy + s * R * .2); } ctx.stroke();
    });
    for (let arm = 0; arm < 7; arm++) { const pts = []; for (let k = 0; k <= 1.001; k += .06) { const a = arm / 7 * TAU + k * 2.6 + Math.sin(k * 9 + arm) * .15, d = R * (.3 + k * .6); pts.push([sx + Math.cos(a) * d, sy + Math.sin(a) * d * .2]); }
      rimSeams.push({ pts, ph: arm * .9 }); awGlow('rgba(255,150,70,.9)', 5, () => { ctx.strokeStyle = 'rgba(255,170,90,.8)'; ctx.lineWidth = 1.2; ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); }); }
    // the broken back edge of the dais, the glow of the Abyss rising behind it
    ctx.fillStyle = '#1A0E16'; ctx.beginPath(); ctx.moveTo(0, FLOOR_TOP + 4); for (let x = 0; x <= AW_W; x += 5) ctx.lineTo(x, FLOOR_TOP - 1 - Math.abs(Math.sin(x * .21) * 3 + Math.sin(x * .07) * 3)); ctx.lineTo(AW_W, FLOOR_TOP + 4); ctx.fill();
    for (let i = 0; i < 18; i++) awWR(rnd() * AW_W, 10, rnd, (x, r) => { const hgt = 5 + r() * 12, w = 2 + r() * 4; poly([x - w, FLOOR_TOP + 3, x + (r() - .5) * 4, FLOOR_TOP + 3 - hgt, x + w, FLOOR_TOP + 3]); ctx.fillStyle = '#120A16'; ctx.fill(); });
    const ey = 350, g = ctx.createLinearGradient(0, ey, 0, VH); g.addColorStop(0, '#1A0A10'); g.addColorStop(1, '#6A2418'); ctx.fillStyle = g; ctx.fillRect(0, ey, AW_W, VH - ey);
    ctx.fillStyle = '#0C080E'; ctx.beginPath(); ctx.moveTo(0, ey - 2); for (let x = 0; x <= AW_W; x += 6) ctx.lineTo(x, ey + 2 + Math.abs(Math.sin(x * .29) * 4)); ctx.lineTo(AW_W, ey - 2); ctx.fill();
    const sh = ctx.createLinearGradient(0, VH - 44, 0, VH - 10); sh.addColorStop(0, 'rgba(6,2,8,0)'); sh.addColorStop(1, 'rgba(6,2,8,.45)'); ctx.fillStyle = sh; ctx.fillRect(0, VH - 44, AW_W, 34);
  }
  THEMES.chaosBoss = {
    name: 'the rim of the abyss', sky: ['#06030A', '#1A0818', '#4A1426', '#A0402E'], sun: [0.5, 0.27, '255,190,120'], haze: '120,40,50',
    floorA: '#2A1A26', floorB: '#0C080E', path: '#FF9A50', skyKind: 'none',
    grade: { desat: .08, top: 'rgba(60,30,130,.5)', bot: 'rgba(220,90,50,.42)', vig: 'rgba(8,2,10,.7)' },
    liveSky(camX, t) {
      const th = THEMES.chaosBoss, sx = VW * th.sun[0] - camX * .02, sy = Y_OFF + VIEW_H * th.sun[1];
      // (only down to the dais: the floor is painted solid over everything below its back edge, so the storm stops there)
      if (vortC) { ctx.save(); ctx.beginPath(); ctx.rect(-20, sy - 400, VW + 40, FLOOR_TOP - 1 - (sy - 400)); ctx.clip(); ctx.translate(sx, sy); ctx.rotate(t * .025); ctx.scale(1, 1); ctx.globalAlpha = .95; ctx.drawImage(vortC, -380, -380, 760, 760); ctx.restore(); }
      skyEclipse(th, camX);
      const W = VW + 260; // fragments of worlds, falling slowly round into the eye
      frags.forEach((f, i) => { const a = t * .03 + i / frags.length * TAU, d = 150 + (i % 3) * 50 + Math.sin(t * .05 + i) * 20, s = .3 + (i % 3) * .1;
        const x = sx + Math.cos(a) * d * 1.3, y = sy + Math.sin(a) * d * .5; ctx.save(); ctx.translate(x, y); ctx.rotate(a * .5); ctx.globalAlpha = .85; ctx.drawImage(f.c, -60 * s, -60 * s, 120 * s, 120 * s); ctx.restore(); });
    },
    liveFloor(camX, t) { liveSeams(rimSeams, camX, t, '255,170,90', .22, .2); liveEmbers(camX, t, 70, FLOOR_TOP - 40, FLOOR_TOP + 100, '255,160,90'); },
  };
  AW_FAR.chaosBoss = rimFar; AW_MID.chaosBoss = rimMid; AW_FLOOR.chaosBoss = rimFloor;
  window.W4_ART = { spire, isle, stairs, chain, banner4, crag, thornTree, shard, OBS }; // (the end of each area paints with these: thresholds.js)

  // ======================================================================================================
  // THE HUMANS OF THE COURTS: their looks for drawHumanoid, and their weapons
  // ======================================================================================================
  Object.assign(HUMANS, {
    // a knight of the Courts: grey-violet skin, maroon surcoat over black steel, a horned gold circlet, eyes like coals
    w4knight: { skin: '#B4A2B2', hair: '#120A10', body: '#5A1828', sleeve: '#481422', trim: '#C9A040', legs: '#1C1218', boots: '#120A10', plate: '#3A3244', plateTrim: '#C9A040', pauldron: '#2E2836', cape: '#2A0A16', mask: '#1A0E16', eye: '#FFC850', weapon: 'w4flamberge' },
    // an adept of the Logrus: a deep bruise-violet hood and robe, a black rod crowned with a knot of living chaos
    w4adept: { skin: '#C8B4C2', hood: '#2E1640', body: '#3E1E4E', sleeve: '#341844', trim: '#E0B040', legs: '#1A0E22', boots: '#120A18', coat: '#2E1840', coat2: '#3E2252', eye: '#F0D070', mask: '#1A0E1E', weapon: 'w4rod' },
    // Borel, Duke of Chaos, master of swords: silver plate chased with gold, long white hair, a crimson cloak
    w4borel: { skin: '#D2C2CC', hair: '#E4DCD4', longHair: 1, body: '#6A1A2A', sleeve: '#5A1422', trim: '#E8C060', legs: '#241418', boots: '#1A1014', plate: '#9A8CA4', plateTrim: '#E8C060', pauldron: '#8A7C96', cape: '#5A0E20', crown: '#E8C060', eye: '#FF9A50', weapon: 'w4greatblade' },
  });
  // a wavy blade of black glass, its edge still glowing from the fire it was drawn out of
  function wavyBlade(x0, x1, w0, waves, cols) {
    const top = [], bot = [];
    for (let x = x0; x <= x1; x += 2) { const k = (x - x0) / (x1 - x0), w = w0 * (1 - k * .7) + .5, wv = Math.sin((x - x0) * waves) * 1.1 * (1 - k * .4); top.push(x, -w + wv); bot.push(x, w + wv); }
    const tipX = x1 + w0 * 1.6, path = () => { ctx.beginPath(); ctx.moveTo(top[0], top[1]); for (let i = 2; i < top.length; i += 2) ctx.lineTo(top[i], top[i + 1]); ctx.lineTo(tipX, 0); for (let i = bot.length - 2; i >= 0; i -= 2) ctx.lineTo(bot[i], bot[i + 1]); ctx.closePath(); };
    path(); const g = ctx.createLinearGradient(0, -w0, 0, w0); g.addColorStop(0, C(cols[1])); g.addColorStop(.45, C(cols[0])); g.addColorStop(1, C(shade(cols[0], -.5))); ctx.fillStyle = g; ctx.fill();
    if (DET()) {
      ctx.strokeStyle = cols[2]; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(x0 + 2, 0); for (let x = x0 + 2; x < x1 - 6; x += 2) ctx.lineTo(x, Math.sin((x - x0) * waves) * 1.1 * .7); ctx.stroke(); // the ridge down the middle
      add(() => { ctx.strokeStyle = cols[3]; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(bot[0], bot[1] - .3); for (let i = 2; i < bot.length; i += 2) ctx.lineTo(bot[i], bot[i + 1] - .3); ctx.lineTo(tipX, 0); ctx.stroke(); ctx.lineWidth = 3; ctx.globalAlpha = .25; ctx.stroke(); });
    }
    path(); outline(1.25);
  }
  Object.assign(ENEMY_WEAPONS, {
    w4flamberge(pose) {
      awInked('#C9A040', 1.2, () => ctx.arc(4.2, 0, 2.3, 0, TAU)); // pommel
      limb([6.4, 0, 16, 0], '#2A1018', 4);
      if (awPlain()) { ctx.strokeStyle = '#8A2A30'; ctx.lineWidth = .7; ctx.beginPath(); for (let x = 7; x < 15; x += 1.6) { ctx.moveTo(x, -2); ctx.lineTo(x + 1.1, 2); } ctx.stroke(); }
      awHand(pose);
      wavyBlade(21, 54, 3.4, .55, ['#241A2E', '#6A5684', '#9A86B8', 'rgba(255,150,70,.9)']);
      // the guard: two gold horns curling back toward the hand
      horn(19.5, -1, 18, -7, 13, -10, 3, .4, '#C9A040', 1); horn(19.5, 1, 18, 7, 13, 10, 3, .4, '#C9A040', 1);
      rrect(18.4, -3.4, 3.2, 6.8, 1); ctx.fillStyle = C('#B08A34'); ctx.fill(); outline(1);
      awSwingGlow(pose, 16, 46);
    },
    w4greatblade(pose) { // Borel's sword: longer, silver-black, with a ruby set in the guard
      awInked('#E8C060', 1.3, () => ctx.arc(3.6, 0, 2.8, 0, TAU));
      limb([6.4, 0, 18, 0], '#3A1018', 4.4);
      if (awPlain()) { ctx.strokeStyle = '#E8C060'; ctx.lineWidth = .6; ctx.beginPath(); for (let x = 7; x < 17; x += 1.5) { ctx.moveTo(x, -2.2); ctx.lineTo(x + 1, 2.2); } ctx.stroke(); }
      awHand(pose);
      wavyBlade(24, 76, 4.2, .42, ['#3A3448', '#C8C0D8', '#F0ECFA', 'rgba(255,170,90,.85)']);
      horn(22, -1.2, 21, -9, 15, -12, 3.4, .4, '#E8C060', 1); horn(22, 1.2, 21, 9, 15, 12, 3.4, .4, '#E8C060', 1);
      rrect(20.6, -4, 3.6, 8, 1.2); ctx.fillStyle = C('#C8A048'); ctx.fill(); outline(1);
      ctx.fillStyle = C('#C8203A'); circle(22.4, 0, 1.6); ctx.fill(); if (awPlain()) { ctx.fillStyle = '#FFC0C8'; circle(22, -.5, .5); ctx.fill(); }
      awSwingGlow(pose, 18, 66);
    },
    // the adept's rod: black iron, banded in gold, crowned by a knot of chaos that will not hold one shape
    w4rod(pose) {
      limb([-18, 0, 40, 0], '#1E1424', 3.2);
      if (awPlain()) { ctx.strokeStyle = '#4A3A58'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(-16, -1); ctx.lineTo(38, -1); ctx.stroke(); }
      ctx.fillStyle = C('#C9A040'); for (const x of [-19, 12, 33]) { rrect(x, -2.3, 2.2, 4.6, .8); ctx.fill(); outline(.7); }
      // the knot: three crossing loops of dark matter with a sulfur fire at their heart, turning slowly
      const now = performance.now() / 1000, a0 = now * .8, ox = 48;
      awHalo(ox, 0, 18, SULF, .3);
      for (let k = 0; k < 3; k++) {
        const a = a0 + k * TAU / 3; ctx.save(); ctx.translate(ox, 0); ctx.rotate(a); ctx.scale(1, .42);
        ctx.strokeStyle = C(OUT); ctx.lineWidth = 3.2; circle(0, 0, 6.5); ctx.stroke();
        ctx.strokeStyle = C(['#4A2A5E', '#6A3A7A', '#3A1E4A'][k]); ctx.lineWidth = 1.8; circle(0, 0, 6.5); ctx.stroke();
        ctx.restore();
      }
      ctx.fillStyle = C('#FFE6A0'); circle(ox, 0, 2.2); ctx.fill();
      awAdd(() => { ctx.fillStyle = 'rgba(255,200,110,.6)'; circle(ox, 0, 3.6); ctx.fill(); });
      horn(40, -1.5, 42, -6, 45, -8, 2.2, .3, '#C9A040', .9); horn(40, 1.5, 42, 6, 45, 8, 2.2, .3, '#C9A040', .9); // claws holding it
      awHand(pose);
    },
  });
  // the knights step through Shadow (they fade out and back in), and Borel stands a head taller than his men
  const humanDraw = CREATURES.human;
  CREATURES.human = function (e, a) {
    const v = e.w4vis ?? 1; if (v <= .02) return;
    ctx.save(); if (v < 1) ctx.globalAlpha *= v;
    if (e.def.w4scale) { const s = e.def.w4scale; ctx.scale(s, s); }
    if (e.w4pose && a) a = Object.assign({}, a, { pose: Object.assign({}, a.pose, e.w4pose) });
    const bareLook = e.bare && BARE_LOOK[e.def.look];
    if (bareLook) { const keep = e.def; e.def = Object.create(keep, { look: { value: bareLook } }); try { humanDraw(e, a); } finally { e.def = keep; } } else humanDraw(e, a);
    ctx.restore();
    if (bareLook && typeof armorHumanFrame === 'function') { ctx.save(); if (v < 1) ctx.globalAlpha *= v; const F = armorHumanFrame(e, a, true); BARE_HEAD[e.def.look](F.hy, a.t || 0, e, a); ctx.restore(); }
  };
  // what was under the armor of the Courts, once its guard is broken (armor_b.js): the knight's own shape, horned, the fire
  // of the Courts showing through cracks in its face; and in the adept's hood no face at all, only the knot of the Logrus
  Object.assign(HUMANS, {
    w4knightBare: Object.assign({}, HUMANS.w4knight, { skin: '#5A2A4A', hair: '#0A0408', mask: null, eye: '#FFE070' }),
    w4adeptBare: Object.assign({}, HUMANS.w4adept, { skin: '#0E0614', eye: '#0E0614' }),
  });
  const BARE_LOOK = { w4knight: 'w4knightBare', w4adept: 'w4adeptBare' };
  const BARE_HEAD = {
    w4knight(hy, t, e, a) {
      horn(-1, hy - 8, -6, hy - 19, -14, hy - 21, 3.6, .5, '#B8A88A', 1); // horns grown out of his brow
      cracks([[2, hy - 8, 4, hy - 5, 3, hy - 2], [7, hy + 2, 5, hy + 5, 6.5, hy + 8], [-3, hy - 4, -1, hy]], .95);
      emberEye(6.4, hy - .8, .8, '#FFE070', SULF, e.state === 'wind');
      for (let i = 0; i < 3; i++) smokeTongue(-4 + i * 4, hy - 9, 7 + i, 3, -5, t, i + 7, '#2A1430'); // he smoulders
      horn(3, hy - 9, 3, hy - 20, -4, hy - 25, 4, .5, '#D8CCB0', 1.1);
    },
    w4adept(hy, t, e, a) {
      ctx.fillStyle = C('#05020A'); ell(6, hy + 1, 4.6, 7.2); ctx.fill(); // the hood's opening: nothing in it
      const a0 = t * 1.6, ox = 6, oy = hy;
      glowAt(ox, oy, 12, SULF, .45);
      for (let k = 0; k < 3; k++) { ctx.save(); ctx.translate(ox, oy); ctx.rotate(a0 + k * TAU / 3); ctx.scale(1, .42);
        ctx.strokeStyle = C(OUT); ctx.lineWidth = 2.2; circle(0, 0, 4); ctx.stroke(); ctx.strokeStyle = C(['#8A5AB0', '#B070C0', '#6A3A8A'][k]); ctx.lineWidth = 1.2; circle(0, 0, 4); ctx.stroke(); ctx.restore(); }
      ctx.fillStyle = C('#FFE6A0'); circle(ox, oy, 1.4); ctx.fill();
    },
  };
  // the breakable pods of this world: geodes of black glass, cracked open on a heart of fire
  const podDraw = drawPod;
  drawPod = function (p, t) {
    if (p.theme !== 'chaos') { podDraw(p, t); return; }
    const sp = propSprite('pod-chaos', 50, 50, 25, 42, (th, s) => { // painted like the road's own glass (paint.js propSprite)
      const pts = [-14, 0, -15, -14, -8, -27, 3, -31, 12, -22, 15, -9, 12, 0];
      poly(pts); ctx.fillStyle = '#2A1E36'; ctx.fill();
      ctx.save(); poly(pts); ctx.clip();
      poly(s > 0 ? [3, -31, 12, -22, 15, -9, 12, 0, 2, 0, 0, -18] : [-14, 0, -15, -14, -8, -27, 3, -31, 0, -18, 2, 0]); ctx.fillStyle = '#5A4278'; ctx.globalAlpha = .8; ctx.fill(); ctx.globalAlpha = 1; // the face toward the light
      for (let i = 0; i < 10; i++) dab(((i * 7.3) % 26) - 13, -3 - (i * 5.9) % 26, 2 + (i % 3), i % 2 ? '#140D1A' : '#7A5A98', .35);
      ctx.restore();
      awGlow(`rgb(${EMBER})`, 5, () => { ctx.strokeStyle = 'rgba(255,150,70,.9)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(-6, -26); ctx.lineTo(-2, -17); ctx.lineTo(-7, -9); ctx.lineTo(-3, -2); ctx.moveTo(-2, -17); ctx.lineTo(5, -14); ctx.stroke(); }); // its heart of fire showing through
      ctx.fillStyle = 'rgba(230,200,255,.5)'; poly([3, -31, 12, -22, 6, -22]); ctx.fill();
    }, { foot: 8, seed: 37, haze: .06, line: .75 });
    propDraw(sp, p.x, p.y, { sh: 20, flash: FLASH });
    if (DET()) onMain(() => glowAt(p.x - 3, p.y - 14, 14 + Math.sin(t * 1.2 + p.x) * 2, EMBER, .4));
  };

  // ======================================================================================================
  // THE BEASTS OF THE ABYSS
  // ======================================================================================================
  // ember cracks running over dark hide, as if the fire inside were showing through
  function cracks(list, a = .85) {
    if (!DET()) return;
    add(() => { ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const [w, al] of [[2.6, .22 * a], [.9, a]]) { ctx.strokeStyle = `rgba(255,${al > .5 ? 170 : 120},70,${al})`; ctx.lineWidth = w; ctx.beginPath(); for (const c of list) { ctx.moveTo(c[0], c[1]); for (let i = 2; i < c.length; i += 2) ctx.lineTo(c[i], c[i + 1]); } ctx.stroke(); } });
  }
  // a lobe of smoke: dark, soft-edged, lit faintly violet on top
  function smokeLobe(x, y, r, col = '#1A1022', a = .9) {
    ctx.globalAlpha = a; ctx.fillStyle = C(col); circle(x, y, r); ctx.fill();
    if (DET()) { ctx.fillStyle = 'rgba(120,90,150,.35)'; ell(x + r * .25, y - r * .35, r * .55, r * .3, -.3); ctx.fill(); }
    ctx.globalAlpha = 1;
  }

  // ---------------- HOUND OF CHAOS: a lean black hound wearing a skull of bone, its mane a banner of smoke ----------------
  CREATURES.w4hound = function (e, a) {
    a = a || {}; const t = a.t || 0, ph = a.walk || 0, wind = a.wind || 0, st = e.state;
    const leap = st === 'pounce', bite = st === 'strike', crouch = st === 'wind' ? wind : 0, moving = ph ? 1 : 0;
    const by = -21 + crouch * 6 + (leap ? -2 : 0) + Math.abs(Math.sin(ph)) * -1.5 * moving, tilt = leap ? -.12 : crouch * .12;
    const hide = '#1E1426', dk = '#0A060E', lit = '#5E4878';
    ctx.save(); ctx.lineJoin = 'round'; ctx.rotate(tilt);
    const AR = e.elite && !e.bare ? (e.armA = { body: ctx.getTransform(), by }) : null, bare = e.bare; // (armor_b.js paints its barding in these)
    // the tail: a whip that ends in smoke
    const tw = Math.sin(t * 2.4) * 3;
    ctx.strokeStyle = C(OUT); ctx.lineWidth = 4.4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-16, by - 2); ctx.quadraticCurveTo(-28, by - 6 + tw, -34, by - 14 + tw * 1.5); ctx.stroke();
    ctx.strokeStyle = C(hide); ctx.lineWidth = 2.4; ctx.stroke();
    smokeTongue(-34, by - 14 + tw * 1.5, 10, 4, -6, t, 2, '#241830');
    // legs: hip/shoulder -> knee -> hock/wrist -> paw. far pair darker, behind the body
    const leg = (hx, front, off, far) => {
      const s = Math.sin(ph + off) * moving, lift = Math.max(0, Math.cos(ph + off)) * 3.2 * moving, col = far ? '#120C18' : hide;
      let k, h2, p;
      if (leap) { k = front ? [hx + 6, by + 8] : [hx - 6, by + 8]; h2 = front ? [hx + 13, by + 10] : [hx - 13, by + 8]; p = front ? [hx + 19, by + 8] : [hx - 20, by + 5]; }
      else if (front) { k = [hx + s * 3, by + 11 - crouch * 2]; h2 = [hx + 2 + s * 6, -5 - lift]; p = [hx + 5 + s * 7, -.8 - lift]; }
      else { k = [hx + 4 + s * 4, by + 9]; h2 = [hx - 3 + s * 6, -6 - lift + crouch * 2]; p = [hx - 1 + s * 7, -.8 - lift]; }
      seg(hx, by + 2, k[0], k[1], 7.5, 4.4, col, 1.2); seg(k[0], k[1], h2[0], h2[1], 4, 3, col, .3); seg(h2[0], h2[1], p[0], p[1], 3, 2.6, col, 0);
      ctx.fillStyle = C(far ? '#08050A' : '#140C18'); ell(p[0] + 1.6, p[1] - .2, 3.2, 1.6); ctx.fill(); outline(.9);
      if (!far && DET()) { ctx.fillStyle = '#C8B898'; for (let c = 0; c < 3; c++) { ctx.beginPath(); ctx.moveTo(p[0] + 3 + c * .2, p[1] - 1 + c * .8); ctx.lineTo(p[0] + 5.4, p[1] - .2 + c * .9); ctx.lineTo(p[0] + 3, p[1] + .2 + c * .8); ctx.fill(); } } // bone claws
    };
    leg(-12, false, Math.PI, true); leg(9, true, 0, true);
    // the body: a deep chest, a tucked waist, haunches
    const body = PB([16, by - 2, 12, by + 9, 2, by + 6, -6, by + 3, -15, by + 6, -20, by - 1, -16, by - 7, -6, by - 7, 6, by - 10]);
    cel(body, hide, { d: 3.4, r: 1.4, w: 1.8, dark: dk, lite: lit, tex: () => {
      ctx.strokeStyle = 'rgba(120,96,150,.35)'; ctx.lineWidth = .7; ctx.beginPath(); for (let i = 0; i < 5; i++) { const x = -10 + i * 5; ctx.moveTo(x, by - 4); ctx.quadraticCurveTo(x + 2, by, x + 1, by + 4); } ctx.stroke(); // the ribs, showing
    } });
    cracks([[-14, by - 3, -10, by + 1, -12, by + 4], [2, by - 6, 4, by - 1, 1, by + 3, 3, by + 6], [-4, by - 5, -6, by - 1]].concat(bare ? [[-18, by, -15, by - 4, -16, by - 7], [8, by - 9, 10, by - 4, 8, by + 2], [-8, by + 2, -5, by + 5]] : []), leap || bite || bare ? 1 : .75);
    leg(-12, false, 0, false); leg(9, true, Math.PI, false);
    // the mane: smoke streaming back from the neck
    for (let i = 0; i < 6; i++) { const k = i / 5, sx = 12 - k * 22, sy = by - 7 - Math.sin(k * Math.PI) * 3; smokeTongue(sx - (leap ? 4 : 0), sy, 10 - k * 3, 5 - k * 1.5, -9 - (leap ? 6 : 0), t, i, i % 2 ? '#2A1A36' : '#1E1228'); }
    // the neck, and the skull it wears: bone, cracked, with horns swept back
    const hx = 21 + (bite ? 5 : 0) - crouch * 2, hy = by - 9 + crouch * 7 + (bite ? 2 : 0);
    seg(10, by - 4, hx - 3, hy + 1, 10, 7, hide, 1);
    const open = bite ? .55 : leap ? .4 : crouch * .35;
    ctx.save(); ctx.translate(hx, hy); if (AR) AR.head = ctx.getTransform();
    if (bare) { houndFireHead(t, open, wind, a.hurt); ctx.restore(); ctx.restore(); return; }
    horn(-2, -4, -6, -10, -13, -12, 3.4, .4, '#B8A88A', 1); // the far horn
    ctx.save(); ctx.rotate(open); // the lower jaw
    fillPoly([-3, 1, 12, 2, 13, 4, 2, 6, -3, 4], '#A89878', 1.1); ctx.fillStyle = C('#F4ECDA'); for (let x = 2; x <= 11; x += 3) { poly([x, 2, x + 1, -.6, x + 2, 2]); ctx.fill(); }
    ctx.restore();
    if (open > .2) { ctx.fillStyle = C('#3A0A14'); poly([0, 0, 13, 0, 12, 2 + open * 10, 0, 4]); ctx.fill(); glowAt(6, 2, 8, EMBER, .35 * open); }
    const skull = PB([-5, -5, 2, -8, 10, -6, 16, -2, 15, 1, 6, 1.5, -3, 2]);
    cel(skull, '#D8CCB0', { d: 2, r: .9, w: 1.4, dark: '#8A7C62', lite: '#FFF6E0', tex: () => { ctx.strokeStyle = '#6A5C48'; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(7, -6.5); ctx.lineTo(9, -3); ctx.lineTo(8, -1); ctx.moveTo(12, -3); ctx.lineTo(14, -.5); ctx.stroke(); } });
    ctx.fillStyle = C('#F4ECDA'); for (let x = 6; x <= 14; x += 2.7) { poly([x, 1, x + .9, 3.6, x + 1.8, 1]); ctx.fill(); }
    ctx.fillStyle = C('#140A10'); ell(4.4, -3.4, 2.6, 2, -.2); ctx.fill(); // the socket
    if (!a.hurt) { ctx.fillStyle = C(wind ? '#FFE48A' : '#FFB050'); ell(4.8, -3.4, 1.3, .9, -.2); ctx.fill(); glowAt(4.8, -3.4, 7, EMBER, wind ? .7 : .4); }
    ctx.fillStyle = C('#140A10'); ell(14.5, -1.5, .9, .6); ctx.fill(); // nostril
    horn(0, -6, -4, -12, -12, -15, 3.8, .4, '#E0D4B8', 1.1); // the near horn
    ctx.restore();
    ctx.restore();
  };

  // the hound's skull knocked away (its guard broken: armor_b.js): there was never a head under the bone, only the fire
  // of the Abyss in the shape of one, a maw of embers and two coals for eyes
  function houndFireHead(t, open, wind, hurt) {
    for (let i = 0; i < 4; i++) smokeTongue(-2 + i * 3, -4 - i * .6, 9 - i, 4, -8, t, i + 3, i % 2 ? '#2A1A36' : '#1E1228');
    const skull = PB([-5, -5, 2, -8.4, 10, -6.4, 16, -2, 14, 1.4, 6, 2, -3, 2.4]);
    cel(skull, '#2A1430', { d: 2, r: 1, w: 1.3, dark: '#12081A', lite: '#7A3A60', tex: () => { const g = ctx.createRadialGradient(6, -1, 0, 6, -1, 10); g.addColorStop(0, 'rgba(255,150,60,.75)'); g.addColorStop(1, 'rgba(255,90,40,0)'); ctx.fillStyle = g; ctx.fillRect(-6, -10, 24, 14); } });
    add(() => { for (let i = 0; i < 5; i++) { const x = -2 + i * 3, fl = 5 + Math.sin(t * 9 + i * 2.1) * 2; ctx.fillStyle = `rgba(255,${150 + i * 15},70,.75)`; ctx.beginPath(); ctx.moveTo(x - 1.8, -5 - i * .3); ctx.quadraticCurveTo(x - 1, -9 - fl, x - 3, -11 - fl); ctx.quadraticCurveTo(x + 1.4, -8 - fl * .6, x + 1.8, -5.6 - i * .3); ctx.fill(); } }); // its crown of fire
    ctx.save(); ctx.rotate(open + .15); ctx.fillStyle = C('#FF8A3C'); poly([0, 1, 13, 2.4, 0, 5]); ctx.fill(); outline(.8); ctx.restore(); // the maw
    glowAt(7, 1.5, 9, EMBER, .5 + open * .5);
    if (!hurt) { emberEye(5.2, -3.4, 1, wind ? '#FFF0A0' : '#FFC040', SULF, true); emberEye(9.4, -3, .7, '#FFC040', SULF, wind > .3); }
  }

  // ---------------- WATCHER OF THE ABYSS: a great eye in a husk of bone and flesh, trailing feelers ----------------
  CREATURES.w4eye = function (e, a) {
    a = a || {}; const t = a.t || 0, wind = a.wind || 0, hurt = a.hurt;
    const cy = -18, R = 11, bob = Math.sin(t * 1.6 + (e.walk || 0)) * 1.2;
    ctx.save(); ctx.translate(0, bob); ctx.lineCap = 'round'; if (e.elite && !e.bare) e.armA = { root: ctx.getTransform() };
    // feelers hanging below, swaying slowly
    for (let i = 0; i < 5; i++) {
      const x0 = -7 + i * 3.5, sw = Math.sin(t * 1.3 + i * 1.7) * 3, L = 14 + (i % 2) * 6;
      ctx.strokeStyle = C(OUT); ctx.lineWidth = 3.2 - i % 2; ctx.beginPath(); ctx.moveTo(x0, cy + 8); ctx.quadraticCurveTo(x0 - 3 + sw, cy + 8 + L * .55, x0 - 6 + sw * 1.6, cy + 8 + L); ctx.stroke();
      ctx.strokeStyle = C(i % 2 ? '#5A1E36' : '#7A2A44'); ctx.lineWidth = 1.6 - (i % 2) * .5; ctx.stroke();
      if (DET()) { ctx.fillStyle = '#FFB060'; circle(x0 - 6 + sw * 1.6, cy + 8 + L, .9); ctx.fill(); }
    }
    // the husk: a cup of flesh with ridges of bone raying out of it
    for (let i = 0; i < 7; i++) { const an = Math.PI * (.95 + i / 6 * 1.1) - Math.PI * .02, x0 = Math.cos(an) * R * .9, y0 = cy + Math.sin(an) * R * .9; horn(x0, y0, Math.cos(an) * R * 1.5, cy + Math.sin(an) * R * 1.5 - 2, Math.cos(an) * R * 2, cy + Math.sin(an) * R * 1.9 - 4, 3.6, .4, '#C8B898', 1); }
    cel(PB([-R - 3, cy - 2, -R + 1, cy + 9, 0, cy + 13, R - 1, cy + 9, R + 3, cy - 2, R, cy - R - 2, -R, cy - R - 2]), '#6A1E34', { d: 3, r: 1.2, w: 1.7, dark: '#3A0A1C', lite: '#B04A5E', tex: () => {
      ctx.strokeStyle = 'rgba(40,6,20,.6)'; ctx.lineWidth = .7; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(-R + i * 5, cy + 4); ctx.quadraticCurveTo(-R + i * 5 + 3, cy + 9, -R + i * 5 + 1, cy + 12); } ctx.stroke(); } });
    // the eye itself, looking toward its prey
    const lid = hurt ? .25 : 1, look = 2.4 + wind * 1.2;
    ctx.save(); ell(1, cy, R, R * .86 * lid); ctx.fillStyle = C('#F0E4D0'); ctx.fill(); ctx.clip();
    if (DET()) { ctx.fillStyle = 'rgba(160,60,70,.4)'; ell(-3, cy + 4, R, R * .6); ctx.fill(); ctx.strokeStyle = 'rgba(170,40,50,.55)'; ctx.lineWidth = .5; ctx.beginPath(); for (let i = 0; i < 5; i++) { const an = i * 1.3; ctx.moveTo(1 + Math.cos(an) * R, cy + Math.sin(an) * R); ctx.lineTo(1 + Math.cos(an) * R * .55, cy + Math.sin(an) * R * .55); } ctx.stroke(); } // veins
    const ix = 1 + look, ir = 6.2 + wind * .8, ig = ctx.createRadialGradient(ix, cy, 1, ix, cy, ir); ig.addColorStop(0, C('#FFF0A0')); ig.addColorStop(.55, C(wind ? '#FFC040' : '#E0A030')); ig.addColorStop(1, C('#8A4A10'));
    ctx.fillStyle = ig; circle(ix, cy, ir); ctx.fill();
    ctx.fillStyle = C('#140808'); ell(ix + .6, cy, 1.3 - wind * .5, 4.6); ctx.fill(); // the slit
    if (DET()) { ctx.fillStyle = 'rgba(255,255,255,.85)'; ell(ix + 2.4, cy - 2.6, 1.4, .9, -.4); ctx.fill(); ctx.fillStyle = 'rgba(40,10,20,.35)'; ell(1, cy - R * .7, R, R * .4); ctx.fill(); } // the lid's shadow
    ctx.restore();
    ell(1, cy, R, R * .86 * lid); outline(1.6);
    // heavy lids of flesh above and below
    cel(PB([-R - 1, cy - 3, -4, cy - R * .95 * lid - 3, 6, cy - R * .95 * lid - 2.5, R + 2, cy - 4, 6, cy - R * .7 * lid, -4, cy - R * .75 * lid]), '#7A2A44', { d: 1.6, r: .8, w: 1.3, lite: '#C0607A' });
    glowAt(ix, cy, 12 + wind * 8, SULF, .2 + wind * .5);
    if (e.bare) { // its shutters broken (armor_b.js): the husk splits, and all round its rim other eyes open, each on its own time
      for (let i = 0; i < 6; i++) { const an = -2.5 + i * 1.0, ex = 1 + Math.cos(an) * (R + 3.4), ey = cy + Math.sin(an) * (R * .9 + 3), s = .55 + hsh(i) * .3, open = hurt ? .2 : clamp(Math.sin(t * (1.3 + hsh(i + 4)) + i * 2) * 3 + 1.5, .1, 1);
        cel(PE(ex, ey, 4 * s, 3.2 * s), '#7A2A44', { d: .8, r: .4, w: 1 });
        ctx.fillStyle = C('#F0E4D0'); ell(ex, ey, 3 * s, 2.4 * s * open); ctx.fill(); ctx.fillStyle = C(wind ? '#FFC040' : '#E0A030'); circle(ex + look * .4 * s, ey, 1.5 * s * Math.min(1, open * 1.5)); ctx.fill(); ctx.fillStyle = C('#140808'); ell(ex + look * .4 * s, ey, .4 * s, 1.2 * s * open); ctx.fill();
        ell(ex, ey, 3 * s, 2.4 * s * open); outline(.8); }
      cracks([[-R + 1, cy - 8, -R + 4, cy - 4], [R - 3, cy + 6, R, cy + 9], [-3, cy + 9, -1, cy + 12]], 1);
    }
    ctx.restore();
  };

  // ---------------- ECLIPSE MOTH: a great moth whose wings each carry a black sun ----------------
  CREATURES.w4moth = function (e, a) {
    a = a || {}; const t = a.t || 0, wind = a.wind || 0, dash = e.state === 'dash';
    const flap = dash ? -.7 : Math.sin(t * 7 + (e.walk || 0)) * .85, bob = Math.sin(t * 7) * 1.2, cy = -16 + bob;
    ctx.save(); ctx.lineJoin = 'round'; ctx.scale(1.35, 1.35);
    if (dash) ctx.rotate(.18);
    const AR = e.elite && !e.bare ? (e.armA = { body: ctx.getTransform(), cy }) : null; // (armor_b.js paints its armor in these)
    const wing = (far, hind) => {
      const k = Math.cos(flap * (far ? 1 : 1.05)), sy = (hind ? .72 : 1) * Math.max(.12, Math.abs(k)) * (k < 0 ? -1 : 1);
      ctx.save(); ctx.translate(-2, cy - 2); if (dash) ctx.rotate(-.5); ctx.scale(far ? .82 : 1, sy); if (AR && !hind) AR[far ? 'wingF' : 'wingN'] = ctx.getTransform();
      const L = hind ? 20 : 28, path = hind ? PB([0, 0, -8, -6, -18, -14, -21, -20, -12, -20, -2, -8]) : PB([2, 0, 0, -10, -6, -22, -16, -30, -28, -28, -26, -18, -12, -6]);
      cel(path, far ? '#3A2440' : '#55304E', { d: 2.4, r: 1.2, w: 1.4, dark: '#22142A', lite: '#9A6A80', tex: () => {
        ctx.fillStyle = 'rgba(230,190,120,.5)'; if (!hind) { ell(-17, -25, 9, 4, -.5); ctx.fill(); }
        ctx.strokeStyle = 'rgba(20,10,20,.5)'; ctx.lineWidth = .6; ctx.beginPath(); for (let i = 0; i < 4; i++) { ctx.moveTo(0, -2); ctx.lineTo(-L * (.4 + i * .2), -L * (.9 - i * .2)); } ctx.stroke(); // veins
      } });
      if (!hind) { // the eye-spot: a black sun with its gold ring of corona
        const ex = -15, ey = -18;
        if (e.bare) { // the eclipse is over (armor_b.js): the black sun takes fire, flames licking off its rim
          add(() => { for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + t * 1.5, L = 6.6 + Math.sin(t * 8 + i * 2) * 1.6; ctx.fillStyle = 'rgba(255,150,60,.75)'; ctx.beginPath(); ctx.moveTo(ex + Math.cos(an - .3) * 4.6, ey + Math.sin(an - .3) * 4.6); ctx.lineTo(ex + Math.cos(an) * L, ey + Math.sin(an) * L); ctx.lineTo(ex + Math.cos(an + .3) * 4.6, ey + Math.sin(an + .3) * 4.6); ctx.fill(); } });
          ctx.fillStyle = C('#E86A20'); circle(ex, ey, 5.2); ctx.fill(); ctx.fillStyle = C('#FFC850'); circle(ex, ey, 4.2); ctx.fill(); ctx.fillStyle = C('#FFF6D0'); circle(ex - .6, ey - .6, 2.4); ctx.fill(); glowAt(ex, ey, 12, EMBER, .55);
        } else { ctx.fillStyle = C('#E8B848'); circle(ex, ey, 5.2); ctx.fill(); ctx.fillStyle = C('#FFE6A0'); circle(ex, ey, 4.4); ctx.fill(); ctx.fillStyle = C('#0A060C'); circle(ex, ey, 3.6); ctx.fill();
        if (DET()) { ctx.strokeStyle = 'rgba(255,240,200,.9)'; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(ex, ey, 3.7, -1.6, .2); ctx.stroke(); } }
      } else if (DET()) { ctx.fillStyle = '#8A3A48'; circle(-12, -13, 2.6); ctx.fill(); }
      ctx.restore();
    };
    wing(true, true); wing(true, false);
    // the body: a furred thorax, a banded abdomen hanging behind, feathered antennae
    cel(PB([-4, cy - 1, -14, cy + 2, -22, cy + 6, -24, cy + 3, -14, cy - 3, -4, cy - 5]), '#5A1E2E', { d: 1.6, r: .7, w: 1.3, tex: () => { ctx.strokeStyle = '#2A0A14'; ctx.lineWidth = .8; ctx.beginPath(); for (let x = -8; x > -22; x -= 3.4) { ctx.moveTo(x, cy - 4); ctx.lineTo(x - 1, cy + 4); } ctx.stroke(); } });
    cel(PE(1, cy - 2, 7, 5.6), '#C8B8A4', { d: 1.8, r: .8, w: 1.4, dark: '#7A6A5E', tex: () => { for (let i = 0; i < 7; i++) dab(-3 + i * 1.5, cy - 4 + (i % 3) * 2, 1.6, i % 2 ? '#E8DCC8' : '#9A8A7A', .7); } });
    cel(PE(8, cy - 3, 3.6, 3.2), '#B8A894', { d: 1, r: .6, w: 1.2 });
    emberEye(9.6, cy - 3.6, .8, wind ? '#FFE070' : '#F0B040', SULF, wind > .3);
    for (const s of [0, 1]) { ctx.strokeStyle = C(OUT); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(9, cy - 6); ctx.quadraticCurveTo(13 + s * 2, cy - 14, 9 + s * 6, cy - 18 + s); ctx.stroke();
      if (DET()) { ctx.strokeStyle = '#8A7A6A'; ctx.lineWidth = .5; ctx.beginPath(); for (let k = 0; k < 6; k++) { const q = k / 6, px = lerp(9, 9 + s * 6, q) + 2 * q, py = lerp(cy - 6, cy - 18 + s, q); ctx.moveTo(px, py); ctx.lineTo(px + 2, py - 1); } ctx.stroke(); } }
    wing(false, true); wing(false, false);
    ctx.restore();
  };

  // ---------------- ABYSS BRUTE: a hunched demon plated in obsidian, magma in its cracks, horns of bone ----------------
  CREATURES.w4brute = function (e, a) {
    a = a || {}; const t = a.t || 0, ph = a.walk || 0, wind = a.wind || 0, st = e.state, moving = ph ? 1 : 0;
    const swing = st === 'strike', leap = st === 'leap', windSwing = st === 'wind' && e.plan === 'swing', windSlam = st === 'wind' && e.plan === 'slam';
    const breath = Math.sin(t * 2) * .8, sink = (windSlam ? wind * 6 : 0) + (swing ? 3 : 0);
    const hide = '#2A1E2C', plate = '#3A2C3E', lit = '#8A6A90', dk = '#100A12';
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    const HIP = -30 + sink, SH = -54 + sink + breath, bare = e.bare;
    const AR = e.elite && !bare ? (e.armA = { root: ctx.getTransform(), SH }) : null; // (armor_b.js paints its yoke and cage in these)
    // goat legs: thigh forward, shin back, hoof
    const legP = (hx, off, far) => {
      const s = Math.sin(ph + off) * moving, lift = Math.max(0, Math.cos(ph + off)) * 4 * moving, col = far ? '#160E18' : hide;
      const kx = hx + 7 + s * 5, ky = HIP + 13, hk = hx - 1 + s * 7, hky = -9 - lift, fx = hx + 3 + s * 8, fy = -1 - lift;
      seg(hx, HIP, kx, ky, 14, 9, col, 2); seg(kx, ky, hk, hky, 8.5, 6, col, .6); seg(hk, hky, fx, fy, 5.6, 5, col, 0);
      fillPoly([fx - 4, fy - 2, fx + 3, fy - 2.4, fx + 5.4, fy + 1, fx - 4.4, fy + 1], far ? '#0A060A' : '#1A1214', 1.1);
    };
    legP(-6, Math.PI, true);
    // the far arm, behind the body
    const armFar = windSwing ? -2.4 * wind : swing ? .6 : leap ? -2.9 : 1.35 + Math.sin(ph) * .2 * moving;
    { const sx = -8, sy = SH + 4, ex = sx + Math.cos(armFar) * 16, ey = sy + Math.sin(armFar) * 16, wx = ex + Math.cos(armFar + .25) * 16, wy = ey + Math.sin(armFar + .25) * 16;
      seg(sx, sy, ex, ey, 13, 10, '#1A121C', 2); seg(ex, ey, wx, wy, 10, 9, '#1A121C', 1); cel(PE(wx, wy, 7.5, 7), '#1A121C', { d: 2, r: .8, w: 1.5 }); }
    // the tail
    ctx.strokeStyle = C(OUT); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-14, HIP + 2); ctx.quadraticCurveTo(-30, HIP + 8 + Math.sin(t * 1.5) * 2, -36, -6); ctx.stroke(); ctx.strokeStyle = C(hide); ctx.lineWidth = 3.6; ctx.stroke();
    horn(-36, -6, -40, -4, -44, -8, 5, .4, '#C8B898', 1);
    // the torso: a great hunched wedge, shoulders like a yoke of rock
    const torso = PB([-14, HIP + 4, -20, HIP - 10, -22, SH + 2, -12, SH - 8, 6, SH - 9, 20, SH - 1, 18, SH + 12, 10, HIP - 2, 4, HIP + 5]);
    cel(torso, hide, { d: 4.5, r: 1.6, w: 2.2, dark: dk, lite: '#5E4864', tex: () => {
      // obsidian plates over shoulders and back, each with a lit facet
      for (const [px, py, w, h, r] of [[-8, SH - 2, 12, 8, -.2], [6, SH - 3, 11, 7, .15], [-15, SH + 10, 8, 10, -.4], [12, SH + 9, 7, 8, .3]]) {
        ctx.save(); ctx.translate(px, py); ctx.rotate(r); ctx.fillStyle = plate; poly([-w, h * .2, -w * .6, -h, w * .7, -h * .8, w, h * .3, 0, h]);
        if (bare) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, '#FFE6A0'); g.addColorStop(.4, '#FF8A3C'); g.addColorStop(1, '#8A2A18'); ctx.fillStyle = g; } // its plates gone with its armor: the magma under them
        ctx.fill();
        if (!bare) { ctx.fillStyle = lit; ctx.globalAlpha = .55; poly([-w * .6, -h, w * .7, -h * .8, w * .2, -h * .2]); ctx.fill(); ctx.globalAlpha = 1; }
        ctx.strokeStyle = dk; ctx.lineWidth = .8; poly([-w, h * .2, -w * .6, -h, w * .7, -h * .8, w, h * .3, 0, h]); ctx.stroke(); ctx.restore();
      }
      ctx.fillStyle = 'rgba(90,60,90,.35)'; ell(4, HIP - 10, 9, 6); ctx.fill(); // the gut, a lighter hide
    } });
    cracks([[-16, HIP - 4, -12, HIP - 12, -14, HIP - 18], [2, HIP - 6, 6, HIP - 12, 4, HIP - 18, 8, SH + 6], [-4, SH + 4, -2, SH + 10]].concat(bare ? [[-19, SH + 4, -15, SH + 10, -18, SH + 16], [12, SH - 2, 15, SH + 4, 13, SH + 9], [-8, HIP - 2, -5, HIP - 8]] : []), windSlam || leap || bare ? 1 : .8);
    if (bare) glowAt(-2, SH + 6, 30, EMBER, .25 + Math.sin(t * 3) * .06);
    legP(4, 0, false);
    // the head, low and thrust forward between the shoulders: ram horns of bone, a jaw of tusks, burning eyes
    const hx = 15 + (swing ? 3 : 0), hy = SH + 2 + (windSlam ? wind * 3 : 0);
    ctx.save(); ctx.translate(hx, hy); if (AR) AR.head = ctx.getTransform();
    horn(-3, -5, -12, -16, -4, -24, 6, .6, '#A89878', 1.2); // the far horn
    cel(PB([-6, -6, 2, -9, 9, -6, 11, 0, 8, 5, 0, 6, -5, 3]), '#3A2A3A', { d: 2.4, r: 1, w: 1.6, lite: '#7A5A7A' });
    ctx.fillStyle = C('#E8DCC0'); poly([4, 4, 6, -1.5, 7.4, 4]); ctx.fill(); outline(.8); poly([7.6, 4.2, 9.6, .2, 10, 4]); ctx.fill(); outline(.8); // tusks
    emberEye(5.6, -3.2, .9, a.hurt ? '#FFFFFF' : wind ? '#FFF0A0' : '#FFC040', SULF, wind > .3);
    ctx.strokeStyle = C(OUT); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2, -6.2); ctx.lineTo(9, -4.4); ctx.stroke(); // the brow
    horn(-1, -6, -6, -20, 6, -24, 6.6, .6, '#D8CCB0', 1.3); // the near horn, curling forward
    ctx.restore();
    // the near arm: shoulder, a forearm like a club of rock, a fist that drags on the ground
    const arm = windSwing ? -2.5 * wind - .2 : swing ? .25 : leap ? -2.7 : windSlam ? -1.6 * wind + 1.2 : 1.4 + Math.sin(ph + Math.PI) * .2 * moving;
    { const sx = 12, sy = SH + 3, ex = sx + Math.cos(arm) * 17, ey = sy + Math.sin(arm) * 17, fa = arm + (swing ? -.1 : .3), wx = ex + Math.cos(fa) * 17, wy = ey + Math.sin(fa) * 17;
      seg(sx, sy, ex, ey, 15, 11, hide, 3); seg(ex, ey, wx, wy, 12, 11, plate, 2);
      cracks([[ex + (wx - ex) * .3, ey + (wy - ey) * .3 - 2, ex + (wx - ex) * .6, ey + (wy - ey) * .6 + 1]], swing ? 1 : .7);
      cel(PE(wx + Math.cos(fa) * 3, wy + Math.sin(fa) * 3, 9, 8.4), plate, { d: 2.4, r: 1, w: 1.8, lite: lit, tex: () => { ctx.strokeStyle = dk; ctx.lineWidth = .8; ctx.beginPath(); for (let k = -1; k <= 1; k++) { ctx.moveTo(wx + Math.cos(fa) * 9 + Math.cos(fa + 1.6) * k * 3.4, wy + Math.sin(fa) * 9 + Math.sin(fa + 1.6) * k * 3.4); ctx.lineTo(wx + Math.cos(fa) * 5 + Math.cos(fa + 1.6) * k * 3.4, wy + Math.sin(fa) * 5 + Math.sin(fa + 1.6) * k * 3.4); } ctx.stroke(); } });
      if (swing || leap) glowAt(wx, wy, 16, EMBER, .3);
    }
    ctx.restore();
  };

  // ======================================================================================================
  // THE TY'IGA, SHIFTER OF SHAPES: a demon of the Abyss with no shape of its own. It wears three:
  //   phase 1  a great shadow-wolf, its edges always coming apart into smoke, six burning eyes
  //   phase 2  the Drake of the Courts: a wyvern crossed with a herald's eagle, wings of membrane and ember-tipped pinions,
  //            a long maned neck, a hooked beak of gilt horn, talons and a long barbed tail
  //   phase 3  a colossal Mask of a Thousand Faces: porcelain mended with gold, an aureole set round with the faces it
  //            has taken, a mantle of darkness, two great hands drifting free; its expression shifts with its mood
  // Between them it pours itself into a churning ball of smoke and comes out as the next.
  // ======================================================================================================
  const TY = { fur: '#1C1424', furDk: '#08050C', furLit: '#5A4476', smoke: '#1E1428', bone: '#DCD0B4', boneDk: '#8E806A', boneLit: '#FFF6E2', eye: '#FFD860', maw: '#2A060E' };
  // a spiky silhouette of fur through points: every edge gets a pointed tuft swept back along it
  function furPath(pts, amp, seed = 0, every = 1) {
    return (ox, oy, cont) => {
      if (!cont) ctx.beginPath(); const n = pts.length / 2;
      ctx.moveTo(pts[0] + ox, pts[1] + oy);
      for (let i = 1; i <= n; i++) {
        const a = (i - 1) % n, b = i % n, x0 = pts[a * 2] + ox, y0 = pts[a * 2 + 1] + oy, x1 = pts[b * 2] + ox, y1 = pts[b * 2 + 1] + oy, dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1;
        const s = amp * (.55 + hsh(i * 3.1 + seed) * .9) * (i % every === 0 ? 1 : 0);
        if (s < .3) { ctx.lineTo(x1, y1); continue; }
        const nx = dy / L, ny = -dx / L, k = .45 + hsh(i + seed) * .2, bx = x0 + dx * k, by = y0 + dy * k;
        ctx.quadraticCurveTo(x0 + dx * .3 + nx * s * .25, y0 + dy * .3 + ny * s * .25, bx + nx * s - dx / L * s * .5, by + ny * s - dy / L * s * .5); // out to the tuft's point, swept back
        ctx.quadraticCurveTo(bx + dx * .1, by + dy * .1, x1, y1);
      }
      ctx.closePath();
    };
  }
  function eyeRow(list, wind, hurt) { // a row of burning eyes
    for (const [x, y, s] of list) {
      ctx.fillStyle = C('#0A0408'); ell(x, y, 2.6 * s, 1.5 * s, -.25); ctx.fill();
      if (hurt) { ctx.strokeStyle = C('#FFE8A0'); ctx.lineWidth = .8 * s; ctx.beginPath(); ctx.moveTo(x - 2 * s, y); ctx.lineTo(x + 2 * s, y - .4 * s); ctx.stroke(); continue; }
      ctx.fillStyle = C(wind ? '#FFF2B0' : TY.eye); ctx.beginPath(); ctx.moveTo(x - 2.2 * s, y + .5 * s); ctx.quadraticCurveTo(x, y - 1.6 * s, x + 2.3 * s, y - .6 * s); ctx.quadraticCurveTo(x, y + .9 * s, x - 2.2 * s, y + .5 * s); ctx.fill();
      if (DET()) { ctx.fillStyle = '#1A0606'; ell(x + .3 * s, y - .2 * s, .3 * s, .8 * s); ctx.fill(); glowAt(x, y, 6 * s, SULF, wind ? .75 : .4); }
    }
  }
  // a tongue of smoke licking up off its body: a tapering, curling stroke that thins as it rises
  function smokeTongue(x, y, len, w, lean, t, i, col = '#1E1428') {
    const sw = Math.sin(t * 1.3 + i * 2.1) * len * .18, s = taper(x, y, x + lean * .5 + sw, y - len * .55, x + lean + sw * 1.6, y - len, w, .5, 6);
    trace(s.L, s.R); ctx.fillStyle = C(col); ctx.globalAlpha = .9; ctx.fill(); ctx.globalAlpha = 1;
    if (DET()) { ctx.strokeStyle = 'rgba(140,110,180,.45)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(s.R[2], s.R[3]); for (let k = 4; k < s.R.length - 2; k += 2) ctx.lineTo(s.R[k], s.R[k + 1]); ctx.stroke(); }
  }
  function wisps(list, t) { for (let i = 0; i < list.length; i += 4) smokeTongue(list[i], list[i + 1], list[i + 2], list[i + 3], -list[i + 2] * .6, t, i); }
  // locks of fur laid over a body: each a tapered, slightly bent stroke from its root along angle a; all of them in one dark
  // pass and their tips caught by the light in a second (two fills however many locks). list: [x, y, a, L, w, ...]
  function furLocks(list, dark, lit, bend = .25) {
    if (!DET()) return;
    for (const [col, k0] of [[dark, 0], [lit, .45]]) {
      ctx.fillStyle = col; ctx.beginPath();
      for (let i = 0; i < list.length; i += 5) {
        const x = list[i], y = list[i + 1], a = list[i + 2], L = list[i + 3], w = list[i + 4], ca = Math.cos(a), sa = Math.sin(a), bx = x + ca * L * k0, by = y + sa * L * k0, ww = w * (1 - k0 * .9);
        const tx = x + ca * L - sa * L * bend * .3, ty = y + sa * L + ca * L * bend * .3, mx = (bx + tx) / 2 - sa * L * bend * .2, my = (by + ty) / 2 + ca * L * bend * .2;
        ctx.moveTo(bx - sa * ww, by + ca * ww); ctx.quadraticCurveTo(mx - sa * ww * .6, my + ca * ww * .6, tx, ty); ctx.quadraticCurveTo(mx + sa * ww * .4, my - ca * ww * .4, bx + sa * ww, by - ca * ww); ctx.closePath();
      }
      ctx.fill();
    }
  }
  // a field of locks scattered over a box (stable: hashed from seed), all lying along angle a
  function lockField(n, seed, x0, y0, w, h, a, L, wd) {
    const out = []; for (let i = 0; i < n; i++) out.push(x0 + hsh(i * 1.37 + seed) * w, y0 + hsh(i * 2.71 + seed + 5) * h, a + (hsh(i * 4.1 + seed) - .5) * .5, L * (.65 + hsh(i * 3.3 + seed) * .7), wd);
    return out;
  }
  // soft occlusion: a dark pool where two masses meet (inside a clip)
  function occlude(x, y, r, a = .5, rgb = '0,0,0') { if (!DET()) return; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
  // a form turned in light: lit along its top edge, falling into shade toward its underside (inside a clip)
  function volume(y0, y1, x0, x1, lit, dark) { if (!DET()) return; const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, lit); g.addColorStop(.45, 'rgba(0,0,0,0)'); g.addColorStop(1, dark); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); }
  // ---------------------------------------------------------------- the shadow-wolf
  function tyWolf(e, a, t) {
    const st = e.state, plan = e.plan, wind = a.wind || 0, ph = a.walk || 0, moving = ph ? 1 : 0;
    const act = st === 'w4act' ? e.w4a : null, crouch = (st === 'wind' && plan === 'w4rake') ? wind : act === 'rake' && !e.w4dash ? .7 : 0;
    const howl = (st === 'wind' && plan === 'w4howl') ? wind : act === 'howl' ? 1 : 0, maw = (st === 'wind' && plan === 'w4maw') ? wind : act === 'maw' ? 1 : 0;
    const dash = act === 'rake' && e.w4dash, down = st === 'down';
    const B = -46 + crouch * 10 + (down ? 12 : 0) + Math.sin(t * 1.8) * .8 + Math.abs(Math.sin(ph)) * 2 * moving;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (dash) ctx.scale(1.12, .92);
    // the haunches and back come apart into tongues of smoke
    wisps([-46, B - 2, 22, 6, -36, B - 12, 26, 7, -22, B - 16, 20, 6, -8, B - 20, 16, 5, -54, B + 8, 18, 6], t);
    // the tail: a long plume of fur that frays into smoke
    const tw = Math.sin(t * 1.6) * 4;
    wisps([-74, B - 4 + tw * 1.3, 14, 5, -66, B - 8 + tw, 12, 4], t);
    cel(furPath([-44, B - 6, -58, B - 12 + tw * .6, -72, B - 8 + tw * 1.2, -80, B + 2 + tw * 1.4, -70, B + 4 + tw, -56, B + 4 + tw * .4, -46, B + 6], 5, 3), TY.fur, { d: 3, r: 1.4, w: 1.6, dark: TY.furDk, lite: TY.furLit, tex: () => {
      const L = []; for (let i = 0; i < 7; i++) { const u = i / 6; L.push(-46 - u * 28, B - 4 + tw * u * 1.2 - (i % 2) * 3, Math.PI - .1 + (i % 2) * .2, 12, 2); } furLocks(L, 'rgba(6,3,10,.5)', 'rgba(140,112,190,.5)'); // the plume combed back in locks
    } });
    const leg = (front, off, far) => { // long sinewy legs: the fore straight as columns, the hind bent at the hock; bone claws
      const s = Math.sin(ph + off) * moving, lift = Math.max(0, Math.cos(ph + off)) * 6 * moving, col = far ? '#0E0914' : TY.fur;
      const hx = front ? 18 : -34, hy = B + (front ? 6 : 2);
      let k, w, p;
      if (dash) { k = front ? [hx + 14, hy + 16] : [hx - 12, hy + 18]; w = front ? [hx + 30, hy + 26] : [hx - 28, hy + 30]; p = front ? [hx + 40, hy + 30] : [hx - 40, hy + 34]; }
      else if (front) { k = [hx - 2 + s * 5 + crouch * 4, hy + 20 - crouch * 4]; w = [hx + s * 10 + crouch * 10, -10 - lift]; p = [hx + 5 + s * 11 + crouch * 12, -1.5 - lift]; }
      else { k = [hx + 10 + s * 5, hy + 20 - crouch * 3]; w = [hx - 6 + s * 9, -14 - lift + crouch * 5]; p = [hx - 1 + s * 11, -1.5 - lift]; }
      if (down) { k = [hx + (front ? 10 : -10), hy + 14]; w = [hx + (front ? 24 : -24), -4]; p = [hx + (front ? 32 : -30), -1]; }
      seg(hx, hy, k[0], k[1], front ? 20 : 26, 11, col, 4); seg(k[0], k[1], w[0], w[1], 10, 7, col, 1); seg(w[0], w[1], p[0], p[1], 7.4, 7, col, 0);
      if (DET()) { // the light along the front of the leg, and the fur feathering off the back of the joints
        ctx.strokeStyle = far ? 'rgba(80,60,112,.45)' : 'rgba(156,128,212,.6)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(hx + 6, hy + 2); ctx.quadraticCurveTo((hx + k[0]) / 2 + 7, (hy + k[1]) / 2, k[0] + 3.6, k[1]); ctx.lineTo(w[0] + 2.6, w[1] - 1); ctx.stroke();
        const ba = front ? 2.0 : 2.4; furLocks([k[0] - 3, k[1] - 4, ba, 8, 2.2, k[0] - 3, k[1] + 1, ba + .2, 6, 1.8], far ? '#08050C' : '#120C1A', far ? 'rgba(60,46,86,.5)' : 'rgba(120,96,164,.55)', .5);
      }
      cel(PB([p[0] - 6, p[1] - 2, p[0], p[1] - 5, p[0] + 7, p[1] - 3, p[0] + 9, p[1] + 1.4, p[0] - 6, p[1] + 1.4]), far ? '#08060C' : '#160E1C', { d: 1.4, r: .7, w: 1.2, lite: TY.furLit });
      for (let c = 0; c < 3; c++) horn(p[0] + 6 + c * .4, p[1] - 3 + c * 1.6, p[0] + 10, p[1] - 2 + c * 1.5, p[0] + 12.5 + c * .3, p[1] + 1.3 + c * .2, 2.4, .3, far ? '#9A8C72' : TY.bone, .8);
    };
    leg(false, Math.PI, true); leg(true, 0, true);
    if (TYC) tyWrongLegs(B, ph, moving, crouch, true);
    // the body: massive forequarters, a back sloping down to lean haunches; a mass of dark fur, the shape inside glowing through
    const body = furPath([28, B - 26, 40, B - 8, 36, B + 6, 24, B + 16, 10, B + 14, -6, B + 8, -20, B + 10, -36, B + 14, -48, B + 8, -52, B - 4, -44, B - 12, -28, B - 16, -10, B - 22, 6, B - 30, 18, B - 34], 6, 7);
    const breath = Math.sin(t * 1.8), heave = (down ? 1.6 : 1) * (howl > .3 ? 1.5 : 1); // its flanks heave with each breath
    ctx.save(); ctx.translate(4, B + 6); ctx.scale(1 + breath * .006 * heave, 1 + breath * .018 * heave); ctx.translate(-4, -B - 6);
    cel(body, TY.fur, { d: 6, r: 2.2, w: 2.2, dark: TY.furDk, lite: TY.furLit, under: () => {
      volume(B - 36, B + 18, -56, 44, 'rgba(150,120,210,.3)', 'rgba(4,2,8,.42)'); // lit along the spine, the belly falling into shade
      const g = ctx.createRadialGradient(10, B - 4, 2, 10, B - 4, 44); g.addColorStop(0, `rgba(${BRUISE},.55)`); g.addColorStop(1, `rgba(${BRUISE},0)`); ctx.fillStyle = g; ctx.fillRect(-50, B - 50, 100, 80);
    }, tex: () => { // fur in locks, swept back from the head, the tips catching a violet light; dark tufts lower down
      furLocks(lockField(30, 3, -50, B - 28, 84, 24, Math.PI - .35, 15, 1.5), 'rgba(10,5,16,.32)', 'rgba(176,146,226,.5)', .4);
      furLocks(lockField(16, 8, -48, B - 2, 78, 14, Math.PI - .9, 11, 1.3), 'rgba(0,0,0,.3)', 'rgba(110,86,150,.35)', .4);
      ctx.lineWidth = .8; ctx.strokeStyle = 'rgba(130,104,170,.35)'; ctx.beginPath();
      for (let i = 0; i < 18; i++) { const x = -46 + (i * 37) % 86, y = B - 26 + (i * 13) % 36; ctx.moveTo(x, y); ctx.quadraticCurveTo(x - 4, y + 1, x - 9, y + 4); } ctx.stroke();
      occlude(19, B + 12, 17, .55); occlude(-33, B + 10, 16, .5); occlude(30, B - 22, 14, .45); // where the legs and the ruff meet the body
      // the shape inside, showing through its ribs: ember fissures that brighten as it breathes in (and blaze as it attacks)
      const glow = .3 + .2 * breath + Math.max(howl, maw, crouch) * .5;
      add(() => { const g = ctx.createRadialGradient(4, B - 4, 1, 4, B - 4, 26); g.addColorStop(0, `rgba(${EMBER},${.22 * glow})`); g.addColorStop(1, `rgba(${EMBER},0)`); ctx.fillStyle = g; ctx.fillRect(-24, B - 32, 56, 56); });
      cracks([[-6, B - 15, -9, B - 8, -6, B - 1, -8, B + 5], [6, B - 17, 3, B - 9, 6, B - 2], [3, B - 9, -1, B - 5], [16, B - 13, 14, B - 6, 16, B]], cl01(glow) * .5);
    } });
    ctx.restore();
    if (TYC) tyWolfCurse(B, t, breath);
    leg(false, 0, false); leg(true, Math.PI, false);
    if (TYC) tyWrongLegs(B, ph, moving, crouch, false);
    // the ruff: a great collar of fur and smoke standing up behind the head
    cel(furPath([16, B - 30, 14, B - 46, 24, B - 54, 36, B - 50, 44, B - 38, 42, B - 22, 30, B - 14, 20, B - 18], 6, 11), '#261C34', { d: 3.4, r: 1.6, w: 1.8, dark: TY.furDk, lite: '#8A6CB4', tex: () => {
      volume(B - 56, B - 12, 10, 48, 'rgba(170,140,230,.3)', 'rgba(0,0,0,.45)');
      const L = []; for (let i = 0; i < 12; i++) { const an = -2.2 + i * .2, r = 6 + (i % 3) * 5; L.push(30 + Math.cos(an) * r, B - 34 + Math.sin(an) * r, an + Math.PI + .4, 12, 2.4); } furLocks(L, 'rgba(8,4,12,.55)', 'rgba(170,140,230,.55)'); // the ruff standing up in locks
    } });
    // the head: a long skull and muzzle held low; it lifts to howl and gapes to devour
    const hr = -howl * .8 + crouch * .3 + maw * .25 + (dash ? .15 : 0) + (down ? .4 : 0), open = Math.max(howl * .7, maw * .95, a.atk ? .5 : 0, dash ? .4 : 0, .06 + Math.sin(t * 1.4) * .03);
    ctx.save(); ctx.translate(40, B - 30); ctx.rotate(hr); ctx.scale(1.15, 1.15);
    // the ears, laid back and ragged
    horn(-2, -12, -6, -24, -14, -32, 9, .6, '#140E1C', 1.3, '#08050C');
    // the lower jaw
    ctx.save(); ctx.translate(0, 5); ctx.rotate(open * .75);
    cel(furPath([-6, -2, 30, 0, 36, 3, 22, 9, -4, 8], 2.4, 5), '#1A1220', { d: 2, r: .8, w: 1.5, lite: TY.furLit });
    ctx.fillStyle = C(TY.bone); for (let x = 8; x <= 32; x += 5) { poly([x, 0, x + 1.4, -5.4 - (x >= 28 ? 2.4 : 0), x + 2.8, 0]); ctx.fill(); outline(.6); }
    ctx.restore();
    if (open > .2) { ctx.fillStyle = C(TY.maw); poly([-2, 4, 34, 2, 30, 6 + open * 26, 0, 12]); ctx.fill(); glowAt(14, 8 + open * 7, 20, EMBER, .3 + open * .45); }
    const skull = furPath([-12, -12, 2, -16, 16, -13, 30, -7, 38, -3, 38, 3, 20, 5, 2, 8, -14, 5], 2.4, 9, 2);
    cel(skull, '#241A32', { d: 3.2, r: 1.4, w: 1.8, dark: TY.furDk, lite: '#8C70B8', tex: () => {
      volume(-17, 8, -16, 40, 'rgba(170,140,230,.3)', 'rgba(0,0,0,.5)'); // the brow lit, the jaw in shadow
      occlude(-4, -2, 12, .45); // the hollow behind the eyes
      furLocks([-8, -10, Math.PI - .2, 9, 2, -10, -4, Math.PI - .5, 8, 2, -6, 2, Math.PI - .7, 7, 1.8, 0, -13, Math.PI - .1, 8, 1.8], 'rgba(8,4,12,.5)', 'rgba(150,124,200,.5)'); // the cheek ruff
      ctx.strokeStyle = 'rgba(140,120,180,.55)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(8, -13); ctx.quadraticCurveTo(22, -9, 36, -3); ctx.stroke(); // the line of the muzzle
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.moveTo(24, 2); ctx.quadraticCurveTo(16, -1, 6, 2); ctx.stroke(); // the lip
    } });
    ctx.fillStyle = C(TY.bone); for (let x = 10; x <= 34; x += 4.6) { poly([x, 3, x + 1.2, 9.4 + (x > 30 ? 3.4 : 0), x + 2.4, 3]); ctx.fill(); outline(.6); } // the upper fangs
    if (DET()) { ctx.strokeStyle = 'rgba(255,248,230,.85)'; ctx.lineWidth = .5; ctx.beginPath(); for (let x = 10; x <= 34; x += 4.6) { ctx.moveTo(x + 1.6, 3.6); ctx.lineTo(x + 1.3, 7.6 + (x > 30 ? 3 : 0)); } ctx.stroke(); } // a glint down each
    ctx.fillStyle = C('#0A0408'); ell(37.6, -2.6, 1.6, 1.1); ctx.fill(); // the nose
    eyeRow([[17, -8.6, 1.2], [10, -10.6, 1], [3.6, -12, .82], ...(TYC ? TY_EYES.slice(0, 1 + TYC.L.bt * 2) : [])], wind > .4 || howl > .3 || maw > .3, a.hurt);
    ctx.strokeStyle = C(OUT); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(1, -15); ctx.lineTo(21, -11); ctx.stroke(); // the brow, drawn down over the eyes
    horn(4, -14, 2, -26, -6, -34, 9, .6, '#261C34', 1.3, '#0A060E'); // the near ear
    ctx.restore();
    if (dash && DET()) add(() => { ctx.strokeStyle = 'rgba(170,130,220,.4)'; ctx.lineWidth = 2.2; ctx.beginPath(); for (let i = 0; i < 6; i++) { const y = B - 24 + i * 9; ctx.moveTo(-62 - i * 5, y); ctx.lineTo(-108 - i * 9, y + 2); } ctx.stroke(); }); // speed, smeared into shadow
    ctx.restore();
  }
  // ---------------------------------------------------------------- the Mask of a Thousand Faces
  // a colossal mask of glazed porcelain mended with gold, hung in a mantle of darkness before an aureole of beaten gold
  // set round with the small masks of the faces it has taken. Its expression shifts with its mood; its two great hands
  // drift free of any arm, only smoke where the wrists should be
  const MK = { glaze: '#ECE4D2', glazeDk: '#A69E90', glazeLit: '#FFFCF2', gilt: '#E6C676', giltDk: '#9A7030', gold: '#C8962E', goldLit: '#F6DC92', umber: '#4A2A1C', robe: '#170F1E', robeDk: '#07040A', robeLit: '#4C3862', hole: '#0E0508' };
  // a small mask: kind 1 laughing (gilded), -1 weeping (pale, with tears)
  function miniFace(x, y, r, kind, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    const col = kind > 0 ? MK.gilt : MK.glaze;
    cel(PB([-r * .8, -r * .95, 0, -r * 1.12, r * .8, -r * .95, r * .9, r * .2, r * .42, r * 1.05, -r * .42, r * 1.05, -r * .9, r * .2]), col, { d: r * .2, r: r * .08, w: Math.max(.9, r * .1), dark: kind > 0 ? MK.giltDk : MK.glazeDk, lite: MK.glazeLit });
    ctx.fillStyle = C(MK.hole);
    for (const s of [-1, 1]) { ell(s * r * .36, -r * .18, r * .22, r * .1, s * kind * -.4); ctx.fill(); }
    ctx.beginPath(); // the mouth: a crescent bent up in laughter, or down in grief
    if (kind > 0) { ctx.moveTo(-r * .46, r * .34); ctx.quadraticCurveTo(0, r * .98, r * .46, r * .34); ctx.quadraticCurveTo(0, r * .56, -r * .46, r * .34); }
    else { ctx.moveTo(-r * .4, r * .74); ctx.quadraticCurveTo(0, r * .18, r * .4, r * .74); ctx.quadraticCurveTo(0, r * .46, -r * .4, r * .74); }
    ctx.fill();
    if (DET() && r > 5) {
      ctx.fillStyle = 'rgba(255,255,255,.6)'; ell(r * .3, -r * .72, r * .26, r * .1, -.4); ctx.fill(); // a glint of glaze
      if (kind < 0) { ctx.strokeStyle = 'rgba(60,70,120,.6)'; ctx.lineWidth = Math.max(.6, r * .07); ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(s * r * .36, -r * .06); ctx.quadraticCurveTo(s * r * .46, r * .3, s * r * .38, r * .62); } ctx.stroke(); }
      else { ctx.fillStyle = 'rgba(200,80,70,.3)'; for (const s of [-1, 1]) { ell(s * r * .5, r * .22, r * .18, r * .12); ctx.fill(); } }
    }
    ctx.restore();
  }
  // one of its hands: the wrist at the origin, the fingers reaching along +x; curl closes them, flip turns the hand over
  function maskHand(x, y, rot, curl, sc, far, flip = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc * flip);
    const col = far ? '#BDB4A4' : MK.glaze, dk = far ? '#7A7266' : MK.glazeDk, lt = far ? '#E2DACA' : MK.glazeLit;
    smokeLobe(-8, 1, 6.5, '#1A1022', .85); smokeLobe(-14, -1, 4.4, '#140C1A', .7); // where an arm should be, only smoke
    horn(5, -7, 10, -14 + curl * 5, 15 + curl * 3, -15 + curl * 9, 5.4, 2.2, col, 1.2, dk); // the thumb
    { const tx = 15 + curl * 3, ty = -15 + curl * 9; horn(tx - 1.4, ty + .4, tx + 1.2, ty - .6, tx + 3.6, ty + .4, 2.2, .3, '#1A1016', .7); }
    cel(PB([-3, -8, 9, -10, 19, -8, 21, 0, 19, 8, 8, 9, -3, 7]), col, { d: 2.2, r: 1, w: 1.6, dark: dk, lite: lt, tex: () => {
      ctx.strokeStyle = 'rgba(110,90,80,.5)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.moveTo(4, -4); ctx.quadraticCurveTo(10, 0, 16, -3); ctx.moveTo(3, 3); ctx.quadraticCurveTo(10, 4, 17, 2); ctx.stroke(); // the lines of the palm
      if (!far) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ell(11, -6.4, 4.4, 1.2, -.1); ctx.fill(); } occlude(19, 0, 6, .25); // a glint of glaze on its back; the shadow at the knuckles
    } });
    const nf = TYC ? 4 + (TYC.L.bt >= 2 ? 1 : 0) + (TYC.L.bt >= 4 ? 1 : 0) : 4; // (corrupted: too many fingers)
    for (let i = 0; i < nf; i++) { // the fingers, long and jointed, with nails of black lacquer
      const by = -6 + i * 4.2 * 4 / nf, L = [14, 16, 15, 12, 17, 13][i], sp = (i - (nf - 1) / 2) * .1, a1 = sp + curl * .9, a2 = sp + curl * 2.1;
      const mx = 19 + Math.cos(a1) * L * .55, my = by + Math.sin(a1) * L * .55, tx = mx + Math.cos(a2) * L * .5, ty = my + Math.sin(a2) * L * .5;
      horn(19, by, mx, my, tx, ty, 4.4, 2.3, col, 1.1, dk);
      const ca = Math.cos(a2), sa = Math.sin(a2); horn(tx - ca * 1.5, ty - sa * 1.5, tx + ca * 2, ty + sa * 2 + .3, tx + ca * 4.6, ty + sa * 4.6 + .8, 2.3, .3, '#1A1016', .7);
      if (i === 2) { ctx.strokeStyle = C(MK.gold); ctx.lineWidth = 1.6; ctx.beginPath(); const rx = 19 + (mx - 19) * .45, ry = by + (my - by) * .45; ctx.moveTo(rx - sa * 2.2, ry + ca * 2.2); ctx.lineTo(rx + sa * 2.2, ry - ca * 2.2); ctx.stroke(); } // a ring of gold
    }
    ctx.strokeStyle = C(MK.gold); ctx.lineWidth = 1.8; ell(-3, 0, 2.6, 7.4); ctx.stroke(); // the broken wrist, its rim gilded
    ctx.restore();
  }
  // its mood: s smile (-1 grief .. 1 laughter), b brow (-1 wrath .. 1 sorrow), o how far the mouth is open
  function maskMood(e, a, t) {
    const st = e.state, w = a.wind || 0, act = st === 'w4act' ? e.w4a : null, is = (p, n) => (st === 'wind' && e.plan === p) ? w : act === n ? 1 : 0;
    let s = .3 * Math.sin(t * .37), b = .3 * Math.sin(t * .37 + 1.6), o = .06; // at rest it drifts, slowly, between a smile and sorrow
    const mix = (k, S, B, O) => { if (k <= 0) return; s += (S - s) * k; b += (B - b) * k; o += (O - o) * k; };
    mix(is('w4clap', 'clap'), -.4, -1, act === 'clap' ? .55 : .2);
    if (e.w4mood) mix(1, e.w4mood > 0 ? 1 : -1, e.w4mood > 0 ? .35 : 1, e.w4mood > 0 ? .75 : .45);
    mix(is('w4howl', 'howl'), -.2, -.6, 1);
    mix(is('w4maw', 'maw'), .2, -1, 1);
    if (a.hurt) mix(1, -.7, .9, .3);
    if (e.phase === 3) o *= .12 + .88 * cl01(e.w4open ?? 1); // warded, its mouth is sealed shut
    const X = e.w4ex || (e.w4ex = { s, b, o }); X.s += (s - X.s) * .2; X.b += (b - X.b) * .2; X.o += (o - X.o) * .2;
    return X;
  }
  // the Mask's ward, drawn over the face in its own frame: shut, a pale shimmer of glaze runs over it and a ring of runes turns
  // round it; open, its eyes and mouth burn gold, pulsing: the places it can be hurt
  const MASK_PATH = [-20, -34, 0, -40, 18, -36, 27, -16, 26, 6, 20, 24, 8, 36, -6, 36, -18, 24, -26, 4, -26, -18];
  function maskWard(fx, mx, my, op, t) {
    const w = 1 - op;
    if (w > .03) {
      ctx.save(); poly(MASK_PATH); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
      const sx = -60 + ((t * 46) % 130), g = ctx.createLinearGradient(sx - 14, -40, sx + 14, 40); g.addColorStop(0, 'rgba(200,190,255,0)'); g.addColorStop(.5, `rgba(220,210,255,${.45 * w})`); g.addColorStop(1, 'rgba(200,190,255,0)');
      ctx.fillStyle = g; ctx.fillRect(-30, -42, 60, 82); // the sheen running over the glaze
      if (DET()) { ctx.strokeStyle = `rgba(190,170,255,${.22 * w})`; ctx.lineWidth = .8; ctx.beginPath(); for (let i = -4; i <= 4; i++) { ctx.moveTo(i * 9 - 20, -42); ctx.lineTo(i * 9 + 20, 40); ctx.moveTo(i * 9 + 20, -42); ctx.lineTo(i * 9 - 20, 40); } ctx.stroke(); } // a lattice of warding
      ctx.restore();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(200,180,255,${.5 * w})`; ctx.lineWidth = 1.6; ctx.setLineDash([5, 7]); ctx.lineDashOffset = -t * 20; ell(0, -2, 36, 44); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = `rgba(230,220,255,${.7 * w})`; for (let i = 0; i < 8; i++) { const an = i / 8 * TAU + t * .6; poly([Math.cos(an) * 36, -2 + Math.sin(an) * 44 - 2.4, Math.cos(an) * 36 + 1.8, -2 + Math.sin(an) * 44, Math.cos(an) * 36, -2 + Math.sin(an) * 44 + 2.4, Math.cos(an) * 36 - 1.8, -2 + Math.sin(an) * 44]); ctx.fill(); } // runes riding the ring
      ctx.restore();
    }
    if (op > .5) { const k = (op - .5) * 2, pu = .75 + .25 * Math.sin(t * 9);
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [x, y, r] of [[fx - 10, -6, 9], [fx + 11, -6, 9], [mx, my + 3, 13]]) { glowAt(x, y, r * 1.7, SULF, .55 * k * pu); ctx.strokeStyle = `rgba(255,226,122,${.8 * k * pu})`; ctx.lineWidth = 1.6; circle(x, y, r * (1.1 + .15 * Math.sin(t * 9))); ctx.stroke(); }
      ctx.restore(); }
  }
  function tyMask(e, a, t) {
    const X = maskMood(e, a, t), down = e.state === 'down', live = e.w4hl && !e.dead && !(e.w4shift > 0), fierce = e.state === 'wind' || e.state === 'w4act';
    const wo = e.dead ? 1 : cl01(e.w4open ?? 1), shut = wo < .5, tilt = (e.w4pose && e.w4pose.tilt) || 0; // the ward: shut, it is hard as glaze; open, its eyes and mouth are its weak points
    const bob = Math.sin(t * .9) * 2, cy = -64 + bob + (down ? 16 : 0), cx = 2, sw = Math.sin(t * .7) * 3;
    const ghost = e.phase === 3 && shut && !e.dead, LK = maskLook(e, cy); // half out of the world (phased), and where its eyes are turned
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    maskVeil(e, cx, t); // the veil streaming out behind it as it flies
    if (!live) maskHand(-74, -24 - bob, -2.1, .35, .92, true);
    // the aureole: a disc of beaten gold, tooled with rays and punched dots, the dark of the Abyss inside it
    const hx = cx - 6, hy = cy - 4;
    cel(PE(hx, hy, 46, 46), MK.gold, { d: 4, r: 1.6, w: 2, dark: MK.giltDk, lite: MK.goldLit, tex: () => {
      { const g = ctx.createLinearGradient(hx + 30, hy - 40, hx - 30, hy + 40); g.addColorStop(0, 'rgba(255,246,206,.55)'); g.addColorStop(.3, 'rgba(255,236,170,0)'); g.addColorStop(.55, 'rgba(255,240,190,.28)'); g.addColorStop(.7, 'rgba(90,50,10,0)'); g.addColorStop(1, 'rgba(70,36,8,.4)'); ctx.fillStyle = g; ctx.fillRect(hx - 46, hy - 46, 92, 92); } // beaten gold: a hot glint, a second soft band, the far side in umber
      ctx.strokeStyle = 'rgba(255,240,190,.5)'; ctx.lineWidth = .8; circle(hx, hy, 43.4); ctx.stroke(); // a bead of light round its outer lip
      ctx.strokeStyle = 'rgba(110,70,24,.6)'; ctx.lineWidth = .8; ctx.beginPath(); for (let i = 0; i < 28; i++) { const an = i / 28 * TAU; ctx.moveTo(hx + Math.cos(an) * 37, hy + Math.sin(an) * 37); ctx.lineTo(hx + Math.cos(an) * 44, hy + Math.sin(an) * 44); } ctx.stroke();
      ctx.fillStyle = MK.robeDk; circle(hx, hy, 36); ctx.fill();
      const g = ctx.createRadialGradient(hx + 4, hy + 6, 4, hx, hy, 36); g.addColorStop(0, `rgba(${BRUISE},.55)`); g.addColorStop(1, `rgba(${BRUISE},0)`); ctx.fillStyle = g; ctx.fillRect(hx - 36, hy - 36, 72, 72);
      ctx.strokeStyle = 'rgba(150,110,200,.35)'; ctx.lineWidth = 1; ctx.beginPath(); for (let i = 0; i < 3; i++) ctx.arc(hx, hy, 14 + i * 7, i * 2.1 + t * .05, i * 2.1 + t * .05 + 2.2); ctx.stroke(); // the Abyss turning in it, slowly
      ctx.fillStyle = 'rgba(255,238,180,.75)'; for (let i = 0; i < 40; i++) { const an = i / 40 * TAU; circle(hx + Math.cos(an) * 40.5, hy + Math.sin(an) * 40.5, .9); ctx.fill(); }
      ctx.strokeStyle = MK.giltDk; ctx.lineWidth = 1.4; circle(hx, hy, 36); ctx.stroke();
    } });
    // the faces it has taken, set round the rim; when they fall they grow back slowly
    const hk = sm(cl01(e.w4halo ?? 1));
    for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * .4, x = hx + Math.cos(an) * 46, y = hy + Math.sin(an) * 46;
      if (hk < .2) { ctx.fillStyle = C(MK.robeDk); ell(x, y, 4, 5, an + Math.PI / 2); ctx.fill(); outline(.9); }
      else miniFace(x, y, 7.6 * hk, i % 2 ? -1 : 1, an + Math.PI / 2); }
    if (TYC && hk >= .2) tyHaloWeep(hx, hy, t);
    // the mantle of darkness it hangs in, its hem fraying into smoke
    wisps([cx - 34 + sw, -4, 14, 5, cx - 8 + sw, -1, 12, 4, cx + 26 + sw, -2, 13, 5], t);
    const robe = PB([cx - 20, cy + 6, cx - 30, cy + 30, cx - 38 + sw * .4, -18, cx - 34 + sw, -2, cx - 16 + sw, -6, cx + sw, 2, cx + 16 + sw, -5, cx + 30 + sw, 0, cx + 36 + sw * .4, -20, cx + 28, cy + 32, cx + 20, cy + 6]);
    cel(robe, MK.robe, { d: 5, r: 1.6, w: 2, dark: MK.robeDk, lite: MK.robeLit, under: () => {
      const g = ctx.createLinearGradient(0, cy + 30, 0, 0); g.addColorStop(0, 'rgba(255,120,60,0)'); g.addColorStop(1, 'rgba(255,120,60,.22)'); ctx.fillStyle = g; ctx.fillRect(cx - 8 + sw * .5, cy + 30, 16, -cy - 30); // the void inside it, warm at the hem
    }, tex: () => { // folds hanging straight down, swaying with the hem
      { const g = ctx.createLinearGradient(cx - 38, 0, cx + 38, 0); g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(.4, 'rgba(0,0,0,0)'); g.addColorStop(.85, 'rgba(110,86,160,.22)'); g.addColorStop(1, 'rgba(0,0,0,.2)'); ctx.fillStyle = g; ctx.fillRect(cx - 40, cy, 80, -cy + 4); } // the mantle turned round its shoulders
      ctx.lineWidth = 1.1; for (let i = 0; i < 6; i++) { const x = cx - 22 + i * 9; ctx.strokeStyle = i % 2 ? 'rgba(0,0,0,.5)' : 'rgba(120,96,160,.45)'; ctx.beginPath(); ctx.moveTo(x * .7, cy + 22); ctx.quadraticCurveTo(x, cy + 50, x * 1.12 + sw * .8, -6); ctx.stroke(); }
    } });
    smokeLobe(cx + 1, cy + 34, 11, '#0E0812', 1); // the dark under its chin
    if (DET()) { ctx.save(); robe(0, 0); ctx.clip(); occlude(cx, cy + 36, 30, .6); ctx.restore(); } // the shadow the mask casts down the mantle
    // the mask itself
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(t * .5) * .04 + (down ? .3 : 0) - X.o * .06 + tilt);
    const fx = 3;
    cel(PB([-20, -34, 0, -40, 18, -36, 27, -16, 26, 6, 20, 24, 8, 36, -6, 36, -18, 24, -26, 4, -26, -18]), MK.glaze, { d: 4.5, r: 1.6, w: 2.3, dark: MK.glazeDk, lite: MK.glazeLit, under: () => {
      const g = ctx.createLinearGradient(-26, 0, 26, 0); g.addColorStop(0, 'rgba(90,100,140,.32)'); g.addColorStop(.6, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(-30, -42, 60, 82);
    }, tex: () => {
      for (const [x, y] of [[-11, 10], [fx + 14, 10]]) { const g = ctx.createRadialGradient(x, y, 0, x, y, 9); g.addColorStop(0, 'rgba(210,100,100,.32)'); g.addColorStop(1, 'rgba(210,100,100,0)'); ctx.fillStyle = g; ctx.fillRect(x - 9, y - 9, 18, 18); } // rouge
      // the glaze: a broad soft sheen on the brow and a hard window-glint, the cheekbone and the bridge of the nose catching it too
      { const g = ctx.createRadialGradient(8, -26, 1, 8, -26, 16); g.addColorStop(0, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = g; ctx.fillRect(-10, -42, 36, 32); }
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ell(12, -29, 4.2, 1.6, -.5); ctx.fill(); ell(6.6, -26.4, 1.2, .8, -.5); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.45)'; ell(20, 3, 3.4, 1.4, -.9); ctx.fill(); ell(-17, 4, 2.2, 1, -.6); ctx.fill();
      { const g = ctx.createLinearGradient(0, 18, 0, 38); g.addColorStop(0, 'rgba(70,60,80,0)'); g.addColorStop(1, 'rgba(70,60,80,.35)'); ctx.fillStyle = g; ctx.fillRect(-28, 18, 56, 22); } // its chin turning away into shadow
      ctx.strokeStyle = 'rgba(120,110,95,.32)'; ctx.lineWidth = .5; ctx.beginPath(); ctx.moveTo(-22, -20); ctx.lineTo(-14, -16); ctx.lineTo(-16, -8); ctx.moveTo(14, -32); ctx.lineTo(18, -24); ctx.lineTo(24, -22); ctx.moveTo(-8, 30); ctx.lineTo(-2, 26); ctx.lineTo(4, 31); ctx.stroke(); // the glaze crazed with age
    } });
    // seams of gold where it was broken and mended
    ctx.beginPath(); ctx.moveTo(6, -39); ctx.lineTo(2, -30); ctx.lineTo(8, -22); ctx.lineTo(3, -14); ctx.moveTo(-25, 4); ctx.lineTo(-17, 11); ctx.lineTo(-15, 21); ctx.lineTo(-7, 27); ctx.moveTo(27, -9); ctx.lineTo(21, -5); ctx.lineTo(23, 2);
    ctx.strokeStyle = C(MK.giltDk); ctx.lineWidth = 2.4; ctx.stroke(); if (DET()) { ctx.strokeStyle = MK.goldLit; ctx.lineWidth = 1; ctx.stroke(); }
    fillPoly([fx, -30, fx + 3, -26, fx, -22, fx - 3, -26], MK.gold, .8); // a lozenge of gold on the brow
    if (e.w4crack > .02) maskCracks(e.w4crack, t); // splitting: light breaking out through cracks across the face
    const eye = (x, y, d, sx) => { // d: which way the outer corner lies; grief lifts the inner corners, wrath drags them down, laughter narrows them to crescents
      const ix = x - d * 7 * sx, ox = x + d * 7.5 * sx, iy = y - X.b * (X.b > 0 ? 3 : 2.5), oy = y + X.b * 1.2, up = y - 5.5 + Math.max(0, -X.b) * 2.2, lo = y + 4 - Math.max(0, X.s) * 4;
      ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(x, up, ox, oy); ctx.quadraticCurveTo(x, lo, ix, iy); ctx.closePath(); ctx.fillStyle = C(MK.hole); ctx.fill(); outline(1.3);
      if (e.w4decoy) { if (DET()) { ctx.strokeStyle = 'rgba(150,120,210,.55)'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(ix + d * 1.5, iy); ctx.quadraticCurveTo(x, lo - 1.2, ox - d * 1.5, oy); ctx.stroke(); } } // a decoy's eyes are empty: nothing looks out of them
      else if (shut && !ghost) { // the porcelain lid, drawn down over the eye: a glazed shell with a gilt lash line
        const lid = lerp(lo, up, wo * 2); ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(x, up, ox, oy); ctx.quadraticCurveTo(x, lid + 2.4, ix, iy); ctx.closePath(); ctx.fillStyle = C(MK.glazeDk); ctx.fill(); outline(1.1);
        if (DET()) { ctx.strokeStyle = MK.glazeLit; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(ix + d * 2, iy - 1.4); ctx.quadraticCurveTo(x, up + 1.2, ox - d * 2, oy - 1.6); ctx.stroke(); }
        ctx.strokeStyle = C(MK.giltDk); ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(ix, iy); ctx.quadraticCurveTo(x, lid + 2.4, ox, oy); ctx.stroke();
        ctx.lineWidth = .8; ctx.beginPath(); for (let j = 1; j < 5; j++) { const u = j / 5, lx = lerp(ix, ox, u), ly = lerp(iy, oy, u) + Math.sin(u * Math.PI) * (lid + 2.4 - (iy + oy) / 2) * .9; ctx.moveTo(lx, ly); ctx.lineTo(lx + d * .8, ly + 2); } ctx.stroke();
      } else if (!a.hurt && DET()) { const ey = (up + lo) / 2 + .8 + LK[1], eh = Math.max(.5, Math.min(1.9, (lo - up) * .28)), px = x + 1 + LK[0] * sx; // (its eyes follow you)
        ctx.fillStyle = fierce ? '#FFF0A8' : ghost ? '#E4D8FF' : TY.eye; ell(px, ey, 2.4 * sx, eh); ctx.fill(); ctx.fillStyle = '#1A0606'; ell(px + .5, ey, .5, eh * .8); ctx.fill(); glowAt(px, ey, 9, ghost ? '190,160,255' : SULF, fierce ? .6 : .32); }
      ctx.strokeStyle = C(MK.umber); ctx.lineWidth = 1.8; ctx.beginPath(); ctx.moveTo(ix - d, iy - 5 - Math.max(0, X.b) * 1.5); ctx.quadraticCurveTo(x, up - 4 - Math.max(0, X.b) * 1.5 + Math.max(0, -X.b) * 2.4, ox + d * 1.5, oy - 4.5 + Math.max(0, -X.b) * .5); ctx.stroke(); // the painted brow
    };
    eye(fx - 10, -6, -1, .85); eye(fx + 11, -6, 1, 1);
    ctx.strokeStyle = C(MK.glazeDk); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(fx + 2, -4); ctx.quadraticCurveTo(fx + 6, 6, fx + 3, 11); ctx.lineTo(fx - 1, 12); ctx.stroke(); // the nose
    if (DET()) { ctx.strokeStyle = MK.glazeLit; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(fx + 3.5, -3); ctx.quadraticCurveTo(fx + 7, 5, fx + 4.6, 9.5); ctx.stroke(); }
    if (DET() && X.b > .5 && X.s < -.2) { const k = (X.b - .5) * 2 * Math.min(1, -X.s * 2); ctx.strokeStyle = `rgba(60,30,70,${.6 * k})`; ctx.lineWidth = 1.4; ctx.beginPath(); for (const x of [fx - 10, fx + 11]) { ctx.moveTo(x, -1); ctx.quadraticCurveTo(x - 2, 8, x + 1, 18); } ctx.stroke(); } // tears painted down the cheeks
    if (X.s > .4) { ctx.strokeStyle = C(MK.umber); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(fx - 9, 10); ctx.quadraticCurveTo(fx - 14, 16, fx - 11, 22); ctx.moveTo(fx + 12, 10); ctx.quadraticCurveTo(fx + 17, 16, fx + 14, 22); ctx.stroke(); } // laughter lines
    // the mouth: a hole in the porcelain, bent by its mood
    const mx = fx + 1, my = 21, mw = 9 + Math.max(0, X.s) * 3, cyc = my - X.s * 5, op = 1 + X.o * 12, top = my - 2 - X.o * 3 + X.s * 1.5;
    ctx.beginPath(); ctx.moveTo(mx - mw, cyc); ctx.quadraticCurveTo(mx, top, mx + mw, cyc); ctx.quadraticCurveTo(mx, my + op + X.s * 3, mx - mw, cyc); ctx.closePath(); ctx.fillStyle = C(TY.maw); ctx.fill(); outline(1.4);
    if (X.o > .3) { const mid = (cyc + top) / 2; ctx.fillStyle = C(MK.glazeLit); for (let i = -2; i <= 2; i++) { const x = mx + i * mw * .3, y = lerp(mid, cyc, (Math.abs(i) / 2.8) ** 2) + .4, L = 2 + X.o * 1.6; poly([x - 1.3, y, x, y + L, x + 1.3, y]); ctx.fill(); } glowAt(mx, my + op * .5, 12 + X.o * 8, EMBER, .25 + X.o * .4); }
    if (DET()) { ctx.strokeStyle = 'rgba(150,40,40,.7)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(mx - mw + 1, cyc - 1); ctx.quadraticCurveTo(mx, top - 2, mx + mw - 1, cyc - 1); ctx.stroke(); } // the painted lip
    if (shut) { ctx.strokeStyle = C(MK.giltDk); ctx.lineWidth = 1.4; ctx.beginPath(); for (let i = -2; i <= 2; i++) { const x = mx + i * mw * .36; ctx.moveTo(x, cyc - 3); ctx.lineTo(x + .6, cyc + 3); } ctx.stroke(); } // stitched shut with gold
    maskWard(fx, mx, cyc, wo, t);
    if (TYC) tyMaskCurse(fx, t);
    ctx.restore();
    if (!live) maskHand(48, -30 - bob, -1.25, .35, 1, false);
    if (TYC && TYC.L.bt >= 2) { maskHand(-30, -6 - bob * .5, -2.6, .7 + .2 * Math.sin(t * 1.3), .6, false); if (TYC.L.bt >= 4 || TYC.L.surge) maskHand(34, -4 + bob * .5, -.6, .8 + .2 * Math.sin(t * 1.1 + 2), .55, false, -1); } // (more hands than it should have, clutching at its mantle)
    ctx.restore();
  }
  // ---------------------------------------------------------------- the Drake of the Courts
  // a beast out of a bestiary of Chaos, a wyvern crossed with a herald's eagle: wings of black membrane strung on
  // finger-spars, their outer half a fan of great pinions dipped in ember; a long neck maned with burning plumes; a
  // hooked beak of gilt horn with fangs in the jaw beneath; eagle-feathered thighs over scaled shanks and pale talons;
  // a long tail ending in a barb like a heraldic dart
  const DR = { hide: '#24143A', hideDk: '#0C0616', hideLit: '#6A4890', mem: '#2E1236', memDk: '#12060F', memLit: '#7E3C66', pin: '#1A0E28', pinLit: '#5A3A7A', ember: '#FF8A3C', gold: '#D8A040', goldDk: '#8A5A1C', goldLit: '#F8DC90', beak: '#E2BA62', claw: '#E8DCC0' };
  // a tapered strip (neck, tail) as a path usable with cel
  const stripPath = (s) => (ox, oy, cont) => { if (!cont) ctx.beginPath(); ctx.moveTo(s.L[0] + ox, s.L[1] + oy); for (let i = 2; i < s.L.length; i += 2) ctx.lineTo(s.L[i] + ox, s.L[i + 1] + oy); for (let i = s.R.length - 2; i >= 0; i -= 2) ctx.lineTo(s.R[i] + ox, s.R[i + 1] + oy); ctx.closePath(); };
  // one great flight feather, from its quill root at the origin out along +x: a dark vane, a gilt quill down it, its end dipped in ember
  function pinion(x, y, ang, L, w, far, tip = DR.ember) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
    cel(PB([0, -w * .3, L * .45, -w, L * .9, -w * .7, L * 1.04, 0, L * .7, w * .55, L * .2, w * .5]), far ? '#120A1C' : DR.pin, { d: w * .3, r: w * .12, w: 1.1, dark: '#07040C', lite: far ? '#3A2650' : DR.pinLit, tex: () => {
      ctx.fillStyle = far ? '#5A2414' : shade(tip, -.35); ctx.fillRect(L * .66, -w * 1.2, L * .5, w * 2.4); ctx.fillStyle = far ? '#8A3A1C' : tip; ctx.fillRect(L * .76, -w * 1.2, L * .4, w * 2.4); // the ember tip, dipped deeper toward its end
      if (!far) { ctx.fillStyle = 'rgba(255,236,190,.35)'; ctx.fillRect(L * .9, -w * 1.2, L * .2, w * .9); } // and its end catching the light
      ctx.strokeStyle = 'rgba(0,0,0,.42)'; ctx.lineWidth = .6; ctx.beginPath(); for (let i = 1; i < 5; i++) { const u = i / 5 * L; ctx.moveTo(u, 0); ctx.lineTo(u + L * .08, -w * .8); ctx.moveTo(u, 0); ctx.lineTo(u + L * .08, w * .5); } ctx.stroke(); // the barbs of the vane
    } });
    if (L > 22) { ctx.strokeStyle = C(far ? '#6A5A48' : DR.gold); ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(L * .5, -w * .15, L * .9, 0); ctx.stroke(); } // the quill, on the great feathers
    ctx.restore();
  }
  // a wing, from the shoulder at the origin, rising up and back. beat (-1 down .. 1 raised) is the stroke, seen side-on;
  // fold (0..1) sweeps it back along the body for a dive
  function drakeWing(far, beat, fold, hot) {
    // the stroke is seen side-on: raised the wing stands above the back, driven down it hangs below the belly, and between the
    // two it passes edge-on, a thin spread blade; it swings a little forward on the downstroke
    const sy = Math.sign(beat || 1) * Math.max(.16, Math.abs(beat));
    ctx.save(); ctx.rotate(-fold * .95 + (1 - beat) * .1); ctx.scale(1 - fold * .2, sy * (1 - fold * .45));
    const E = [-18, -26], W = [-10, -56], F = [[-72, -40], [-82, -12], [-58, 8]]; // elbow, wrist, the tips of the finger-spars
    // the primaries fan out from the wrist, up and back: the feathered half
    for (let i = 6; i >= 0; i--) pinion(W[0] - 1, W[1] + 2 + i * 1.6, -1.95 - i * .18, 56 - Math.abs(i - 2) * 3.4, 5.4, far, hot && !far ? DR.goldLit : DR.ember);
    // the membrane strung between the spars and back to the flank: the wyvern half, its trailing edge scalloped
    const tips = [W, ...F, [-16, 8]], mem = (ox, oy, cont) => { if (!cont) ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(E[0] + ox, E[1] + oy); ctx.lineTo(W[0] + ox, W[1] + oy);
      for (let i = 1; i < tips.length; i++) { const p = tips[i - 1], q = tips[i], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; ctx.quadraticCurveTo(mx + (-18 - mx) * .32 + ox, my + (-24 - my) * .32 + oy, q[0] + ox, q[1] + oy); }
      ctx.closePath(); };
    cel(mem, far ? '#1C0A20' : DR.mem, { d: 3.2, r: 1.3, w: 1.6, dark: DR.memDk, lite: far ? '#4A2440' : DR.memLit, tex: () => {
      ctx.strokeStyle = 'rgba(255,138,60,.32)'; ctx.lineWidth = .8; ctx.beginPath(); // veins of ember running out to the edge
      for (let i = 0; i < 4; i++) { const p = tips[i], q = tips[i + 1], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; ctx.moveTo(W[0] * .6 + E[0] * .4, W[1] * .6 + E[1] * .4); ctx.quadraticCurveTo(mx * .6 - 6, my * .6 - 12, mx + (-18 - mx) * .3, my + (-24 - my) * .3); } ctx.stroke();
      ctx.strokeStyle = 'rgba(0,0,0,.35)'; ctx.lineWidth = 1.2; ctx.beginPath(); for (const f of F) { ctx.moveTo(W[0] - 2, W[1] + 3); ctx.lineTo(f[0] + 2, f[1] + 2); } ctx.stroke(); // the shadow under each spar
      if (!far) { const g = ctx.createLinearGradient(-14, -22, -70, 6); g.addColorStop(0, 'rgba(0,0,0,.35)'); g.addColorStop(.55, 'rgba(255,110,60,0)'); g.addColorStop(1, 'rgba(255,120,60,.26)'); ctx.fillStyle = g; ctx.fillRect(-90, -64, 92, 80); } // thin at its trailing edge, the light coming through it
    } });
    // the arm and its finger-spars, with a hooked claw of gold at the wrist
    seg(0, 0, E[0], E[1], 10, 7, far ? '#140A1E' : DR.hide, 1); seg(E[0], E[1], W[0], W[1], 7, 5, far ? '#140A1E' : DR.hide, .5);
    for (const f of F) horn(W[0], W[1], (W[0] + f[0]) / 2 - 3, (W[1] + f[1]) / 2 - 4, f[0], f[1], 3.6, .8, far ? '#1E1228' : '#3A2452', 1, '#120A1A');
    horn(W[0], W[1], W[0] + 3, W[1] - 6, W[0] + 9, W[1] - 7, 3.4, .3, far ? '#8A6A3A' : DR.gold, .9, DR.goldDk);
    // the coverts along the arm, small feathers edged with gold
    if (!far) for (let i = 0; i < 5; i++) { const u = .15 + i * .2, x = lerp(E[0], W[0], u), y = lerp(E[1], W[1], u); pinion(x + 2, y, -2.75 + i * .06, 15, 4.8, false, DR.gold); }
    ctx.restore();
  }
  function tyDrake(e, a, t) {
    const st = e.state, plan = e.plan, wind = a.wind || 0, act = st === 'w4act' ? e.w4a : null, dazed = e.w4daze > 0 && !e.dead, down = st === 'down' || dazed;
    const W = (p) => (st === 'wind' && plan === p) ? wind : 0, pose = e.w4pose || {};
    const swoop = (act === 'swoop' || act === 'circle') && e.w4dash, swoopW = W('w4swoop'), flameW = W('w4flame'), flaming = act === 'flame', gustW = W('w4gust');
    const howl = Math.max(W('w4howl'), act === 'howl' ? 1 : 0), maw = Math.max(W('w4maw'), act === 'maw' ? 1 : 0);
    const hot = flameW > .3 || flaming || maw > .3 || howl > .3;
    // how it is moving (kept by drakeMotion each frame): the stroke's phase, its velocity, how far it has settled into a glide
    const M = e.w4m || { ph: t * 9, vx: 0, vy: 0, vz: 0, ax: 0, sp: 0, tl: 0, tw: t * 2, glide: 0 }, f = e.facing || 1, fwd = M.vx * f;
    // the stroke: a snapping downstroke and a quicker recovery (1 the wings high, -1 driven right down); held spread in a glide
    const w = M.ph + .45 * Math.sin(M.ph); let beat = Math.cos(w);
    beat = lerp(beat, .6 + .05 * Math.sin(t * 1.4), M.glide);
    if (pose.beat !== undefined) beat = pose.beat;
    beat = lerp(beat, 1, Math.max(flameW, gustW, swoopW * .8, howl * .6, maw * .5));
    if (down) beat = dazed ? .2 + .1 * Math.sin(t * 2.4) : .1; // (on the floor its wings sag half open)
    const fold = swoop ? 1 : Math.max(pose.fold || 0, cl01((M.sp - 520) / 400) * .5 * (1 - M.glide)), rear = Math.max(flameW, howl * .8, gustW * .6), lunge = flaming ? 1 : maw;
    // its attitude: nose down as it drops and on the stoop, up as it climbs; leaning into a burst of speed; rolled as it slips across the arena in depth
    let pitch = clamp(-M.vz / 520, -.42, .7) + clamp(M.ax * f / 2600, -.18, .22) + (swoop ? .12 : 0) + (flaming ? .16 : 0) - .16 * Math.max(flameW, gustW) + (pose.pitch || 0);
    if (down) pitch = .1;
    pitch = clamp(pitch, -.5, .78);
    const bank = down ? 0 : clamp(M.vy / 240, -1, 1);
    const stroke = (1 - fold) * (1 - M.glide) * (down ? 0 : 1), B = (down ? 30 : 0) - beat * 2.4 * stroke; // the body rises on each downstroke
    const S = .84; // drawn a little smaller and leaner than its reach (its hit box is unchanged)
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.translate(0, -50 + B); ctx.rotate(pitch + bank * .06); ctx.scale(S, S * (1 - .14 * Math.abs(bank)));
    // speed: lines of torn air behind it
    const streak = swoop || pose.streak || M.sp > 380;
    if (streak) add(() => { const L = 30 + Math.min(1, M.sp / 900) * 70; ctx.lineWidth = 1.8; for (let i = 0; i < 6; i++) { const y = -26 + i * 9 + Math.sin(t * 30 + i) * 1.5, x0 = -24 - (i % 3) * 10; ctx.strokeStyle = `rgba(255,${150 + i * 12},90,${.18 + .06 * (i % 3)})`; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 - L * (.6 + .4 * ((i * 7) % 3) / 2), y - pitch * 8); ctx.stroke(); } });
    const wr = pose.wrot || 0, SH = [4, -8], sweep = -.32 - fold * .2; // its shoulders; the wings are swept back from them
    ctx.save(); ctx.translate(SH[0] - 7, SH[1] - 1); ctx.rotate(sweep + .12 + wr); ctx.scale(1, 1 - .25 * bank); drakeWing(true, beat * .92, fold, hot); ctx.restore();
    // the tail: long and thin, whipping a beat behind the body; it streams out straight on the dive and hangs as it climbs
    const lag = clamp(M.tl / 320, -1, 1), wv = (1 - fold * .7) * (down ? .3 : 1), tw = M.tw;
    const tp = taper(-24, -1, -66, 2 + lag * 12 + Math.sin(tw - .9) * 6 * wv + (down ? 14 : 0), -124, -2 + lag * 30 + Math.sin(tw - 1.9) * 13 * wv + (down ? 24 : 0), 11, 2, 14);
    for (let i = 2; i < 13; i += 2) { const k = i * 2, x = tp.L[k], y = tp.L[k + 1], s = 1 - i / 15; horn(x, y + 1, x - 3, y - 5 * s, x - 7, y - 6 * s, 3.6 * s + .8, .3, '#1E1230', .9, '#0A0610'); }
    cel(stripPath(tp), DR.hide, { d: 2.2, r: .9, w: 1.6, dark: DR.hideDk, lite: DR.hideLit, tex: () => {
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = .7; ctx.beginPath(); for (let k = 2; k < tp.L.length - 2; k += 2) { ctx.moveTo(tp.L[k], tp.L[k + 1]); ctx.quadraticCurveTo(tp.M[k] + 2, tp.M[k + 1], tp.R[k], tp.R[k + 1]); } ctx.stroke();
      ctx.strokeStyle = 'rgba(216,160,64,.5)'; ctx.lineWidth = .9; ctx.beginPath(); ctx.moveTo(tp.R[2], tp.R[3] - 1); for (let k = 4; k < tp.R.length - 4; k += 2) ctx.lineTo(tp.R[k], tp.R[k + 1] - 1); ctx.stroke();
    } });
    { const n = tp.M.length, x = tp.M[n - 2], y = tp.M[n - 1], dx = x - tp.M[n - 4], dy = y - tp.M[n - 3], d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
      fillPoly([x - ux * 2, y - uy * 2, x + ux * 6 + nx * 6, y + uy * 6 + ny * 6, x + ux * 17, y + uy * 17, x + ux * 6 - nx * 6, y + uy * 6 - ny * 6], DR.gold, 1.1); // the barb, a heraldic dart of gold
      detPoly([x + ux * 6, y + uy * 6, x + ux * 17, y + uy * 17, x + ux * 6 - nx * 6, y + uy * 6 - ny * 6], DR.goldDk, .7); }
    // the legs: tucked back along the belly in flight, thrown forward talons-open for the strike, splayed when it is down
    const strike = swoop || swoopW > .5 ? 1 : 0;
    const leg = (far) => {
      const hx = far ? -16 : -10, hy = 2, col = far ? '#140A1E' : DR.hide, s = Math.sin(t * 1.3 + (far ? 1.4 : 0)) * 1.5;
      let K = [hx - 8, 10 + s], A = [hx - 22, 12 + s];
      if (strike) { K = [hx + 10, 14]; A = [hx + 24, 22]; }
      if (down) { K = [hx + 6, 14]; A = [hx + 14, 22]; }
      seg(K[0], K[1], A[0], A[1], 4.6, 3.4, col, 0);
      const cc = far ? '#9A8C72' : DR.claw, g0 = strike ? -.2 : down ? .4 : 1.9;
      for (let c = 0; c < 3; c++) { const g = g0 + c * .4, x1 = A[0] + Math.cos(g) * 5, y1 = A[1] + Math.sin(g) * 5; seg(A[0], A[1], x1, y1, 2.8, 2.2, col, 0); horn(x1, y1, x1 + Math.cos(g) * 2.6, y1 + Math.sin(g) * 2.6, x1 + Math.cos(g + 1) * 4.4, y1 + Math.sin(g + 1) * 4.4, 2.2, .3, cc, .7); }
      cel(furPath([hx - 9, hy - 4, hx + 7, hy - 3, K[0] + 5, K[1] - 2, K[0] + 2, K[1] + 3, K[0] - 5, K[1] + 1, hx - 11, hy + 6], 2.6, far ? 7 : 3), far ? '#120A1C' : DR.pin, { d: 2, r: .9, w: 1.3, dark: '#06030A', lite: DR.pinLit });
    };
    leg(true);
    // the body: lean and long, a keel of a breast tapering to narrow hips; diapered with gold along the breast, scaled on the back
    const body = PB([22, -6, 16, -12, 2, -13, -14, -10, -27, -4, -26, 3, -12, 7, 4, 9, 16, 6]);
    cel(body, DR.hide, { d: 3.6, r: 1.5, w: 2, dark: DR.hideDk, lite: DR.hideLit, under: () => {
      volume(-14, 10, -30, 26, 'rgba(160,120,220,.3)', 'rgba(0,0,0,.4)');
      const g = ctx.createRadialGradient(8, -2, 2, 8, -2, 24); g.addColorStop(0, `rgba(${BRUISE},.45)`); g.addColorStop(1, `rgba(${BRUISE},0)`); ctx.fillStyle = g; ctx.fillRect(-30, -20, 60, 34);
    }, tex: () => {
      occlude(4, -10, 10, .5); occlude(-12, 4, 9, .4); // under the wing root, and where the thigh meets the belly
      for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) { const x = 17 - i * 6 - r * 3, y = -1 + r * 4.4 + i * .8;
        ctx.fillStyle = r % 2 ? '#34204C' : '#2C1A42'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI); ctx.fill(); ctx.strokeStyle = 'rgba(216,160,64,.62)'; ctx.lineWidth = .7; ctx.beginPath(); ctx.arc(x, y, 3, .2, Math.PI - .2); ctx.stroke(); }
      ctx.strokeStyle = 'rgba(0,0,0,.4)'; ctx.lineWidth = .7; ctx.beginPath(); for (let i = 0; i < 9; i++) { const x = -22 + (i * 17) % 34, y = -10 + (i * 5) % 6; ctx.moveTo(x - 2.6, y); ctx.quadraticCurveTo(x, y + 2.2, x + 2.6, y); } ctx.stroke();
    } });
    cracks([[-16, 4, -8, 6, 0, 5], [-22, 1, -18, 4]], .55); // the fire inside, showing through the belly
    if (TYC) tyDrakeCurse(t, down);
    leg(false);
    // the neck: long and swan-curved, maned with plumes of ember; thrust out straight for a lunge, drawn back to rear
    const H = [54 + lunge * 16 - rear * 10 + (swoop ? 10 : 0), -26 + lunge * 22 - rear * 10 + Math.sin(t * .9) * 1.2 + (down ? 26 : 0) + (swoop ? 18 : 0) - beat * 1.5 * stroke];
    const nk = taper(14, -8, 36 - rear * 6 + (swoop ? 12 : 0), -26 + lunge * 12 + (swoop ? 10 : 0), H[0] - 4, H[1] + 4, 13, 7, 12);
    for (let i = 12; i >= 2; i -= 2) { const k = i * 2; pinion(nk.R[k] + 1, nk.R[k + 1], 2.5 + i * .04 + Math.sin(t * 1.2 + i) * .05 + fold * .3, 9 + i * .5, 3.6, false, DR.ember); }
    cel(stripPath(nk), DR.hide, { d: 2.6, r: 1.1, w: 1.7, dark: DR.hideDk, lite: DR.hideLit, tex: () => {
      ctx.strokeStyle = 'rgba(150,112,206,.45)'; ctx.lineWidth = .7; ctx.beginPath(); // its throat scaled like a snake's, small overlapping arcs
      for (let k = 2; k < nk.M.length - 2; k += 2) { const x = (nk.M[k] + nk.L[k]) / 2, y = (nk.M[k + 1] + nk.L[k + 1]) / 2, r = 2.4 - k * .05; ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, Math.PI); const x2 = (nk.M[k] * 2 + nk.R[k]) / 3, y2 = (nk.M[k + 1] * 2 + nk.R[k + 1]) / 3; ctx.moveTo(x2 + r, y2); ctx.arc(x2, y2, r, 0, Math.PI); }
      ctx.stroke();
      ctx.strokeStyle = 'rgba(216,160,64,.55)'; ctx.lineWidth = .8; ctx.beginPath(); for (let k = 4; k < nk.L.length - 2; k += 4) { ctx.moveTo(nk.L[k], nk.L[k + 1]); ctx.lineTo(nk.M[k] * .5 + nk.L[k] * .5, nk.M[k + 1] * .5 + nk.L[k + 1] * .5 - 1); } ctx.stroke();
    } });
    if (hot) glowAt(nk.L[12], nk.L[13], 14, EMBER, .25 + .35 * Math.max(flameW, flaming ? 1 : 0)); // the throat kindling
    if (TYC) CURSE_ART.bigEye(nk.M[10], nk.M[11] + 1, 6.5, TYC.L, { lid: DR.hide, look: TYC.look, seed: 4 }); // (corrupted: its weak point, an eye in its throat)
    // the head: crested, with a hooked beak of gilt horn and fangs in the jaw below
    const hr = .12 + lunge * .45 - rear * .35 - howl * .25 + (down ? .5 : 0) + (swoop ? .1 : 0) - pitch * .35, open = Math.max(maw * .9, howl * .8, flaming ? .85 : flameW * .3, a.atk ? .5 : 0, swoop ? .35 : 0, .05 + Math.sin(t * .9) * .03);
    ctx.save(); ctx.translate(H[0], H[1]); ctx.rotate(hr);
    for (let i = 0; i < 5; i++) pinion(-4, -3 + i * .8, -2.05 - i * .24 + Math.sin(t * .8 + i) * .03, 15 + (i === 1 ? 6 : i * 1.5), 3.2, false, DR.ember); // the crest, a fan of plumes
    horn(-3, -6, -12, -12, -22, -10, 5, .4, '#1A1024', 1.1, '#08040C'); horn(0, -7, -8, -16, -16, -20, 4.4, .4, DR.gold, 1.1, DR.goldDk); // two horns swept back
    ctx.save(); ctx.translate(2, 3); ctx.rotate(open * .7); // the lower jaw, fanged
    cel(PB([-6, -1, 18, 0, 22, 2, 14, 6, -4, 5]), '#1A0E26', { d: 1.6, r: .7, w: 1.4, lite: DR.hideLit });
    ctx.fillStyle = C(TY.bone); for (let x = 6; x <= 16; x += 3.4) { poly([x, 0, x + 1, -3.4 - (x > 14 ? 1.6 : 0), x + 2, 0]); ctx.fill(); outline(.5); }
    if (open > .4) { ctx.strokeStyle = C(DR.ember); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(2, 1); ctx.quadraticCurveTo(14, -1, 22, 2 + open * 3); ctx.stroke(); fillPoly([22, 2 + open * 3 - 2.6, 27, 3 + open * 3, 22, 2 + open * 3 + 2.6, 23.4, 2 + open * 3], DR.ember, .6); } // the tongue, barbed like a dart
    ctx.restore();
    if (open > .15) { ctx.fillStyle = C(TY.maw); poly([-2, 2, 18, 0, 16, 4 + open * 14, 0, 7]); ctx.fill(); glowAt(8, 4 + open * 5, 14, EMBER, .25 + open * .45); }
    cel(PB([-9, -5, 1, -10, 12, -9, 17, -3, 15, 4, 3, 6, -7, 4]), DR.hide, { d: 2.4, r: 1, w: 1.7, dark: DR.hideDk, lite: DR.hideLit });
    horn(11, -7, 24, -9, 29, 4, 10, .5, DR.beak, 1.3, DR.goldDk); // the beak, hooked
    ctx.fillStyle = C(TY.bone); for (const x of [9, 12.4]) { poly([x, 3, x + 1, 7, x + 2, 3]); ctx.fill(); outline(.5); } // fangs at the root of the beak
    if (DET()) { ctx.strokeStyle = 'rgba(120,70,20,.7)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(12, -6); ctx.quadraticCurveTo(15, -1, 13, 3); ctx.stroke(); } // the cere
    if (a.hurt) { ctx.strokeStyle = C('#FFE8A0'); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(2, -3.4); ctx.lineTo(8, -4); ctx.stroke(); }
    else emberEye(5, -3.6, 1.1, hot || wind > .4 ? '#FFF0A8' : TY.eye, SULF, hot);
    ctx.strokeStyle = C(OUT); ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-1, -7.6); ctx.quadraticCurveTo(5, -9.4, 10, -6.4); ctx.stroke(); // the brow, drawn down over the eye
    ctx.restore();
    ctx.save(); ctx.translate(SH[0], SH[1]); ctx.rotate(sweep + wr); ctx.scale(1, 1 + .2 * bank); drakeWing(false, beat, fold, hot); if (TYC) tyWingEyes(beat, fold, t); ctx.restore();
    if (dazed) { // knocked silly: embers wheeling round its head
      const hx = H[0] + 2, hy = H[1] - 16;
      for (let i = 0; i < 4; i++) { const an = t * 5.5 + i * TAU / 4, x = hx + Math.cos(an) * 15, y = hy + Math.sin(an) * 4.5, s = 2.4 + (Math.sin(an) + 1) * .9;
        fillPoly([x, y - s * 1.6, x + s * .5, y - s * .5, x + s * 1.6, y, x + s * .5, y + s * .5, x, y + s * 1.6, x - s * .5, y + s * .5, x - s * 1.6, y, x - s * .5, y - s * .5], i % 2 ? DR.goldLit : DR.ember, .7); glowAt(x, y, 7, EMBER, .35); }
    }
    ctx.restore();
  }
  // ---------------------------------------------------------------- the change between shapes
  function tyChurn(k, t) { // a ball of churning smoke, eyes opening and closing in it
    const R = 34 * (1 - Math.abs(k - .5) * 1.2);
    for (let i = 0; i < 10; i++) { const an = i / 10 * TAU + t * 1.2 * (i % 2 ? 1 : -1), d = R * .55; smokeLobe(Math.cos(an) * d, -40 + Math.sin(an) * d * .8, R * .55, i % 2 ? '#22182E' : '#160E1E', .9); }
    smokeLobe(0, -40, R * .7, '#1A1024', 1);
    add(() => { const g = ctx.createRadialGradient(0, -40, 2, 0, -40, R * 1.4); g.addColorStop(0, `rgba(${BRUISE},.6)`); g.addColorStop(1, `rgba(${BRUISE},0)`); ctx.fillStyle = g; ctx.fillRect(-R * 1.5, -40 - R * 1.5, R * 3, R * 3); });
    eyeRow([[-8, -46, .9], [10, -38, 1], [2, -52, .7], [-12, -32, .6]], true, false);
  }
  // ---------------------------------------------------------------- CORRUPTED (New Game+: window.CURSE_ART, corruption.js)
  // Its shapes come back wrong. Its colours go to the Circle's (black, ash and blood: its palettes are turned while it is
  // drawn corrupted), and each shape keeps something it should not have, more of it as the curse deepens:
  //   the wolf grows too many legs (thin and jointed high like a spider's, twitching), too many eyes up its skull, bones
  //   through its back; its weak point is an eye in its flank, shut under a lid of fur until the mark opens;
  //   the drake keeps the wolf: its jaws jut from the drake's breast and snap, two wolf legs dangle from its belly, eyes
  //   open in the membranes of its wings; its weak point is an eye in its breast;
  //   the mask cracks, black, and down its middle a crack that opens: something looks out of it (its weak point); the
  //   faces round its aureole weep black, and it has more hands than it should, with too many fingers.
  const TY_C = { fur: '#140C10', furDk: '#050304', furLit: '#5A3440', smoke: '#160A0E', bone: '#C8BCA6', boneDk: '#6E6252', boneLit: '#F0E6D2', eye: '#FF3A2A', maw: '#1A0206' };
  const DR_C = { hide: '#1A0E16', hideDk: '#070306', hideLit: '#5A2E40', mem: '#200A14', memDk: '#0A0306', memLit: '#6A2236', pin: '#140A12', pinLit: '#4A2A3A', ember: '#E8303A', gold: '#6A4A2A', goldDk: '#2A1A10', goldLit: '#A88A5A', beak: '#5A4632', claw: '#C8BCA6' };
  const MK_C = { glaze: '#A9A598', glazeDk: '#5E5A50', glazeLit: '#D8D4C6', gilt: '#5A4A2E', giltDk: '#2A2016', gold: '#5E4A28', goldLit: '#9A8456', umber: '#2A1012', robe: '#0E080C', robeDk: '#040204', robeLit: '#3A2430', hole: '#050203' };
  const TY_EYES = [[23.5, -5.4, .7], [-2.4, -13, .7], [13.4, -13, .6], [27.6, -3.6, .55], [-6.4, -8.6, .62], [7.4, -15.4, .5], [20.4, -10.6, .5], [-1, -7, .5], [31, -1.6, .45]];
  let TYC = null; // (set while it is drawn corrupted: { L, k, m, look, t })
  function tyCursed(e, a, L, ph) {
    const k = Math.min(1, .5 + .5 * L.d) * (.3 + .7 * L.g), keep = [Object.assign({}, TY), Object.assign({}, DR), Object.assign({}, MK), EMBER, SULF, BRUISE];
    for (const [O, Z] of [[TY, TY_C], [DR, DR_C], [MK, MK_C]]) for (const f in Z) O[f] = CURSE_ART.mix(O[f], Z[f], k);
    EMBER = '232,52,48'; SULF = '255,96,70'; BRUISE = '120,24,44';
    TYC = { L, k, m: CURSE_ART.morph(e, ph), look: CURSE_ART.toward(e), t: L.T, ph };
    try { CREATURES.tyiga(e, a); } finally { Object.assign(TY, keep[0]); Object.assign(DR, keep[1]); Object.assign(MK, keep[2]); EMBER = keep[3]; SULF = keep[4]; BRUISE = keep[5]; TYC = null; }
  }
  // the wolf's extra legs: thin, jointed high above its back like a spider's, twitching (the far ones first)
  function tyWrongLegs(B, ph, moving, crouch, far) {
    const bt = TYC.L.bt, n = 1 + (bt >= 3 ? 1 : 0) + (bt >= 4 || TYC.L.surge ? 1 : 0), t = TYC.t;
    for (let i = 0; i < n; i++) { if ((i % 2 === 0) !== far) continue;
      const hx = [-8, 6, -22][i], hy = B + 6, s = Math.sin(ph * 1.3 + i * 2.1) * moving, tw = Math.sin(t * 9 + i * 3) * .8 * Math.max(0, Math.sin(t * 1.7 + i));
      const col = far ? '#0A0608' : TY.fur, K = [hx - 6 + s * 4, B - 36 + crouch * 6 + tw], W = [hx + 16 + s * 8, -20], Pp = [hx + 12 + s * 10, -1.5];
      seg(hx, hy, K[0], K[1], 7.5, 4.4, col, 1); seg(K[0], K[1], W[0], W[1], 4.4, 3, col, .5); seg(W[0], W[1], Pp[0], Pp[1], 3, 2.2, col, 0);
      fillCirc(K[0], K[1], 2.6, far ? '#3A3028' : TY.boneDk); if (DET()) fillCirc(K[0] + .6, K[1] - .8, 1.1, TY.bone);
      for (let c = 0; c < 2; c++) horn(Pp[0] + 1, Pp[1] - 2 + c * 1.4, Pp[0] + 5, Pp[1] - 1, Pp[0] + 7, Pp[1] + 1.2, 2, .3, far ? '#8A7E6A' : TY.bone, .7);
    }
  }
  function fillCirc(x, y, r, col) { circle(x, y, r); ctx.fillStyle = C(col); ctx.fill(); outline(.7); }
  // bones out through its back, and the eye in its flank (its weak point)
  function tyWolfCurse(B, t, breath) {
    const bt = TYC.L.bt, n = 2 + bt + (TYC.L.surge ? 2 : 0);
    for (let i = 0; i < n; i++) { const u = i / Math.max(1, n - 1), x = lerp(-40, 14, u), y = lerp(B - 13, B - 31, u * u) + 3, l = 7 + 6 * hsh(i * 3.3) + bt * 1.5;
      horn(x, y, x - 3, y - l * .6, x - 7 - hsh(i) * 4, y - l, 4.2, .4, TY.bone, .9, TY.boneDk); }
    CURSE_ART.bigEye(-4, B - 3 + breath * .4, 9, TYC.L, { lid: TY.fur, look: TYC.look, seed: 3 });
  }
  // the drake, keeping the wolf: its jaws out of the drake's breast, two of its legs dangling, an eye in the breast (its weak point)
  function tyDrakeCurse(t, down) {
    const m = TYC.m, sn = Math.max(0, Math.sin(t * 3.4)) * .35 + .1;
    for (const [x, o] of [[-8, 0], [2, 1.9]]) { const sw = Math.sin(t * 2 + o) * 4, k = [x - 2 + sw * .3, 18 + (down ? -6 : 0)], p = [x + 2 + sw, 30 + (down ? -12 : 0)];
      seg(x, 6, k[0], k[1], 6, 4, TY.fur, 1); seg(k[0], k[1], p[0], p[1], 4, 3, TY.fur, 0);
      for (let c = 0; c < 3; c++) horn(p[0] - 1 + c * 1.4, p[1], p[0] + c * 1.6, p[1] + 3, p[0] - .5 + c * 2.2, p[1] + 5, 1.8, .3, TY.bone, .6); }
    ctx.save(); ctx.translate(19, 3); ctx.scale(.5 + .5 * m, .5 + .5 * m);
    ctx.save(); ctx.rotate(sn); poly([0, 0, 14, 1, 17, 3, 10, 6, 0, 5]); ctx.fillStyle = C(TY.fur); ctx.fill(); outline(1);
    ctx.fillStyle = C(TY.bone); for (let x = 4; x <= 14; x += 3.2) { poly([x, 1, x + .9, -2.6, x + 1.8, 1]); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.rotate(-sn * .6); poly([0, 0, 12, -4, 18, -1, 16, 1, 0, 2]); ctx.fillStyle = C(TY.furLit); ctx.fill(); outline(1);
    ctx.fillStyle = C(TY.bone); for (let x = 4; x <= 14; x += 3.2) { poly([x, .4, x + .9, 3.6, x + 1.8, .4]); ctx.fill(); } ctx.restore();
    ctx.restore();
  }
  // eyes opened in the near wing's membrane (in the wing's own space, as drakeWing sets it)
  function tyWingEyes(beat, fold, t) {
    const sy = Math.sign(beat || 1) * Math.max(.16, Math.abs(beat)), n = 1 + TYC.L.bt, P = [[-42, -22], [-58, -8], [-30, -4], [-66, -26], [-46, 2]];
    ctx.save(); ctx.rotate(-fold * .95 + (1 - beat) * .1); ctx.scale(1 - fold * .2, sy * (1 - fold * .45));
    for (let i = 0; i < Math.min(n, P.length); i++) CURSE_ART.eye(P[i][0], P[i][1], 3.4 - i * .25, TYC.m * Math.min(1, Math.abs(sy) * 2), { t, seed: i + 2, look: -TYC.look * .5, lid: DR.mem, rot: -.3 });
    ctx.restore();
  }
  // the faces round its aureole weeping black, their eyes gone red
  function tyHaloWeep(hx, hy, t) {
    const d = [];
    for (let i = 0; i < 9; i++) { const an = -Math.PI / 2 + (i - 4) * .4, x = hx + Math.cos(an) * 46, y = hy + Math.sin(an) * 46; d.push(x - 1.6, y + 1, 4 + 8 * hsh(i + 3) * (.4 + TYC.L.d), .9, x + 2, y + 1.4, 3 + 6 * hsh(i + 9) * TYC.L.d, .7);
      if (DET()) { ctx.fillStyle = '#FF3A2A'; circle(x - 2, y - 1, .7); ctx.fill(); circle(x + 2, y - 1, .7); ctx.fill(); } }
    CURSE_ART.drips(d, t);
  }
  // the mask cracked black, and the crack down its middle that opens on something looking out (its weak point)
  function tyMaskCurse(fx, t) {
    const L = TYC.L, CR = [[-22, -26, -15, -21, -18, -13, -12, -7], [21, -31, 16, -23, 22, -16, 19, -11], [-25, 13, -17, 19, -19, 27], [15, 23, 11, 29, 17, 35], [-9, -36, -6, -30, -10, -24]];
    for (let i = 0; i < Math.min(CR.length, L.bt + 1); i++) CURSE_ART.crack(CR[i], 1.5 + .3 * L.bt, L, { seed: i });
    const look = TYC.look;
    CURSE_ART.wound(fx - 1, -9, 52, 1.5, 1.4, 8, L, { lip: MK.glazeDk, seed: 5, ember: true, under: .9, ow: 1.2, reach: .55, coreR: .25, heart: (wd, LL) => {
      ctx.save(); ctx.rotate(-1.5); const k = Math.min(1, .25 + .75 * Math.max(LL.open, LL.burn * .5, LL.wind * .3));
      CURSE_ART.eye(0, 0, Math.max(3, wd * 1.6), k, { t, seed: 6, look, white: LL.burn > 0 ? '#FFF0C8' : '#D8C49A', iris: LL.burn > 0 ? '#E09A20' : '#B01418', blink: false, round: true });
      ctx.restore(); } });
  }
  // ---------------------------------------------------------------- the Mask on the wing (phase 3)
  // where its eyes are turned: toward the hero, in its own (mirrored) frame; a little offset of the pupils
  function maskLook(e, cy) {
    if (typeof P === 'undefined' || !P || e.x === undefined) return [0, 0];
    const s = e.size || 1, dx = (P.x - e.x) * (e.facing || 1), dy = (P.y - (P.z || 0) - 40) - (e.y - (e.z || 0) + cy * s), d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 50);
    return [clamp(dx / d * 2.4 * k, -2.4, 2.4), clamp(dy / d * 1.5 * k, -1.3, 1.5)];
  }
  // the veil: as it flies its mantle streams out behind it, a long banner of darkness rippling, its end fraying into smoke
  function maskVeil(e, cx, t) {
    const M = e.w4mm; if (!M) return; const s = e.size || 1;
    const vx = M.vx * (e.facing || 1) / s, vy = (M.vy * .5 - M.vz) / s, sp = Math.hypot(vx, vy), L = Math.min(190, (sp - 60) * .24); if (L < 10) return;
    const ux = -vx / sp, uy = -vy / sp, nx = -uy, ny = ux, ax = cx, ay = -14, N = 10, A = [], B = [], mid = [];
    for (let i = 0; i <= N; i++) { const q = i / N, w = 26 * Math.pow(1 - q, .75) + 1.5, wv = Math.sin(t * 9 - q * 7) * 9 * q, x = ax + ux * L * q + nx * wv, y = ay + uy * L * q + ny * wv + q * q * 12;
      A.push(x + nx * w, y + ny * w); B.push(x - nx * w, y - ny * w); mid.push(x, y); }
    trace(A, B); ctx.fillStyle = C(MK.robe); ctx.fill(); outline(1.6);
    if (DET()) {
      ctx.save(); trace(A, B); ctx.clip(); ctx.lineWidth = 1.2; // its folds, catching the violet light, running down its length
      for (const [o, c] of [[-.55, 'rgba(120,96,170,.5)'], [0, 'rgba(0,0,0,.45)'], [.5, 'rgba(150,120,200,.35)']]) { ctx.strokeStyle = c; ctx.beginPath();
        for (let i = 0; i <= N; i++) { const q = i / N, w = 26 * Math.pow(1 - q, .75) * o; ctx.lineTo(mid[i * 2] + nx * w, mid[i * 2 + 1] + ny * w); } ctx.stroke(); }
      const g = ctx.createLinearGradient(ax, ay, ax + ux * L, ay + uy * L); g.addColorStop(0, 'rgba(255,120,60,.16)'); g.addColorStop(1, 'rgba(255,120,60,0)'); ctx.fillStyle = g; ctx.fillRect(-300, -300, 600, 600); // the warm void inside it
      ctx.restore();
    }
    for (let i = 0; i < 3; i++) { const q = .78 + i * .1; smokeLobe(ax + ux * L * q + Math.sin(t * 5 + i) * 5, ay + uy * L * q + q * q * 12 + Math.cos(t * 4 + i) * 4, 9 - i * 2.4, '#140C1A', .75 - i * .2); } // the end of it fraying into smoke
  }
  // the cracks that split it: light breaking out of the porcelain along lines running from the middle of the face to its rim
  const MCRACK = [[3, -8, 0, -18, 5, -27, 1, -39], [3, -8, 12, -12, 17, -21, 26, -23], [3, -8, -6, -5, -15, -11, -26, -9], [3, -8, 9, 4, 6, 16, 12, 30], [3, -8, -4, 7, -11, 17, -14, 31], [3, -8, 14, -2, 22, 2, 27, 8]];
  function maskCracks(k, t) {
    const path = () => { ctx.beginPath(); for (const c of MCRACK) { const n = c.length / 2 - 1, e = k * n; ctx.moveTo(c[0], c[1]);
      for (let i = 1; i <= n; i++) { const u = Math.min(1, e - (i - 1)); if (u <= 0) break; ctx.lineTo(lerp(c[i * 2 - 2], c[i * 2], u), lerp(c[i * 2 - 1], c[i * 2 + 1], u)); } } };
    path(); ctx.strokeStyle = C('#1A0A12'); ctx.lineWidth = 2.6; ctx.stroke();
    if (!DET()) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const pu = .75 + .25 * Math.sin(t * 22);
    path(); ctx.strokeStyle = `rgba(255,200,120,${.5 * k * pu})`; ctx.lineWidth = 4; ctx.stroke(); path(); ctx.strokeStyle = `rgba(255,246,214,${.9 * k})`; ctx.lineWidth = 1.1; ctx.stroke();
    ctx.restore(); glowAt(3, -8, 26 * k, SULF, .5 * k);
  }
  // a flat silhouette of it (aureole, face, mantle): its shadow-double, and the afterimages it leaves when it moves fast
  function maskGhost(rgb, a) {
    ctx.fillStyle = `rgba(${rgb},${a})`; ctx.beginPath(); ctx.arc(-4, -68, 46, 0, TAU); ctx.fill();
    poly([-18, -58, -30, -34, -38, -18, -34, -2, 0, 2, 34, -2, 38, -20, 30, -34, 22, -58]); ctx.fill();
    ctx.save(); ctx.translate(2, -64); poly(MASK_PATH); ctx.fillStyle = `rgba(${rgb},${Math.min(1, a * 1.4)})`; ctx.fill(); ctx.restore();
  }
  // the Mask as it is drawn now: phased (half out of the world, between its attacks) it is pale and see-through, its double slipping
  // out of step with it; solid (attacking, or spent after an attack) it is all there, a hot gold light behind it
  function maskForm(e, a, t) {
    const so = e.dead || e.w4decoy ? 1 : cl01(e.w4open ?? 1), ph = 1 - so;
    if (ph > .02) {
      if (DET()) { const o = Math.sin(t * 5.3) * 6 * ph; ctx.save(); ctx.globalAlpha *= .3 * ph; ctx.translate(o, -2 + Math.cos(t * 4.1) * 3 * ph); maskGhost(TYC ? '150,40,70' : '150,110,235', 1); ctx.restore(); }
      ctx.save(); ctx.globalAlpha *= 1 - .48 * ph; tyMask(e, a, t); ctx.restore();
      return;
    }
    if (!e.dead && !e.w4decoy && DET()) { const pu = .8 + .2 * Math.sin(t * 7); glowAt(-4, -66, 92, '255,200,110', .3 * pu); add(() => { // its aureole blazing: the light of it all being there
      ctx.strokeStyle = `rgba(255,220,140,${.35 * pu})`; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i < 16; i++) { const an = i / 16 * TAU + t * .4; ctx.moveTo(-4 + Math.cos(an) * 52, -68 + Math.sin(an) * 52); ctx.lineTo(-4 + Math.cos(an) * (62 + 6 * Math.sin(t * 6 + i)), -68 + Math.sin(an) * (62 + 6 * Math.sin(t * 6 + i))); } ctx.stroke(); }); }
    tyMask(e, a, t);
  }
  const FORMS = { 1: tyWolf, 2: tyDrake, 3: maskForm };
  CREATURES.tyiga = function (e, a) { // (w4vis: it can leave sight, as in the Hunting Leap)
    const v = e.w4vis ?? 1; if (v <= .02) return; if (v < 1) { ctx.save(); ctx.globalAlpha *= v; const sv = e.w4vis; e.w4vis = 1; CREATURES.tyiga(e, a); e.w4vis = sv; ctx.restore(); return; }
    a = a || {}; const t = a.t || 0, ph = Math.min(3, Math.max(1, e.phase || 1));
    const CL = window.CURSE_ART && CURSE_ART.look(e); if (CL && !TYC) return tyCursed(e, a, CL, ph);
    const sh = e.w4shift || 0; // 1 -> 0 while it changes
    if (sh > 0 && !e.dead) {
      const k = 1 - sh, from = e.w4from || Math.max(1, ph - 1);
      if (k < .5) { const s = 1 - k * 2; ctx.save(); ctx.translate(0, -40); ctx.scale(s, s); ctx.translate(0, 40); FORMS[from](e, a, t); ctx.restore(); }
      else { const s = (k - .5) * 2; ctx.save(); ctx.translate(0, -40); ctx.scale(s, s); ctx.translate(0, 40); FORMS[ph](e, a, t); ctx.restore(); }
      tyChurn(k, t);
      return;
    }
    FORMS[ph](e, a, t);
  };

  // the attacks, rules and passages plug into world.js and zones.js, which load after this file: data_w4.js calls this once they exist
  const late = () => {

  // ======================================================================================================
  // ATTACKS: plans for the Courts' fighters and the Ty'iga, their tells, and the hazards they leave
  // ======================================================================================================
  const HZ = {}; // this world's hazards: { update(h, dt), draw(h, t) on the floor, ups(h, list, t) upright, box(h, box) }
  const reg = (kind, o) => { HZ[kind] = o; HAZARD_FX[kind] = { update: o.update || (() => {}), draw: o.draw || (() => {}) }; };
  const inEll = (x, y, cx, cy, r) => Math.hypot(x - cx, (y - cy) * 2.2) < r;
  const yClamp = (y) => clamp(y, FLOOR_TOP + 10, FLOOR_BOT - 2);
  const xClamp = (x) => clamp(x, leftWall() + 24, rightWall() - 24);
  const hitP = (dmg, fromX, big) => { if (P.state !== 'dead') playerDamage(dmg, fromX, big); };
  // an attack that takes time: the enemy is held in the 'w4act' state while a controller hazard drives it each frame
  function act(e, name, step, o = {}) {
    e.state = 'w4act'; e.w4a = name; e.struck = false; e.walk = 0;
    const h = Object.assign({ kind: 'w4ctl', e, name, el: 0, step, t: 99, max: 99, y: e.y }, o); hazards.push(h); return h;
  }
  function endAct(h) { const e = h.e; h.t = -1; e.w4dash = 0; e.w4pose = null; if (e.w4vis !== undefined && e.w4vis < 1) e.w4vis = 1; }
  reg('w4ctl', {
    update(h, dt) { const e = h.e; if (h.done) { h.t = -1; return; } if (e.dead || e.state !== 'w4act' || e.w4a !== h.name) { endAct(h); h.done = 1; return; } h.el += dt; if (h.step(h, dt, e)) { endAct(h); h.done = 1; } },
    draw(h, t) { if (h.draw) h.draw(h, t); },
    ups(h, list, t) { if (h.up) list.push([h.uy ?? h.e.y, () => h.up(h, t)]); },
  });
  const smokePuff = (x, y, z, n = 14) => { for (let i = 0; i < n; i++) parts.push({ x: x + rand(-10, 10), y: y + rand(-4, 4), z: z + rand(0, 50), vx: rand(-50, 50), vy: rand(-6, 6), vz: rand(10, 70), life: .6, max: .6, col: pick(['rgba(30,18,40,.85)', 'rgba(70,40,90,.7)', 'rgba(20,10,26,.8)']), size: rand(5, 9), shape: 'puff', rot: 0, vr: 0 }); };
  // a lasting tell for the player when a target is fixed
  function targets(e, make) { // targets fixed when the wind-up starts, kept until the attack is done
    const T0 = e.w4T;
    if (!T0 || T0.plan !== e.plan || (e.state === 'wind' && e.t > T0.lastT + 1e-6)) { e.w4T = Object.assign({ plan: e.plan, lastT: e.t }, make(e)); }
    if (e.state === 'wind') e.w4T.lastT = e.t;
    return e.w4T;
  }

  // ---------------- the Knight's step through Shadow: gone in a puff of dark, and at your back an instant later ----------------
  PLAN_FX.w4blink = (e) => {
    sfx('whoosh'); smokePuff(e.x, e.y, 10);
    let tx = P.x - P.facing * 48; if (tx < leftWall() + 20 || tx > rightWall() - 20) tx = P.x + P.facing * 48;
    const h = act(e, 'blink', (h, dt, e) => {
      if (h.el < .24) { e.w4vis = 1 - h.el / .24; return false; }
      if (!h.moved) { h.moved = true; e.x = xClamp(h.tx); e.y = h.ty; e.facing = Math.sign(P.x - e.x) || 1; smokePuff(e.x, e.y, 10); sfx('swing'); }
      e.w4vis = Math.min(1, (h.el - .24) / .2); e.facing = Math.sign(P.x - e.x) || e.facing;
      if (h.el > .5) { e.w4vis = 1; e.state = 'strike'; e.t = .2; e.struck = false; sfx('swing'); return true; }
      return false;
    }, { tx, ty: yClamp(P.y) });
    h.draw = (h, t) => { if (h.moved) return; const k = h.el / .24; ctx.save(); ctx.strokeStyle = `rgba(190,140,255,${.4 + .4 * k})`; ctx.lineWidth = 2; ell(h.tx, h.ty, 16 + 8 * k, 5 + 2.6 * k); ctx.stroke(); ctx.fillStyle = `rgba(40,20,60,${.3 * k})`; ell(h.tx, h.ty, 16 + 8 * k, 5 + 2.6 * k); ctx.fill(); ctx.restore(); };
  };
  // ---------------- Borel's flurry: three cuts, each a step closer ----------------
  PLAN_FX.w4flurry = (e) => {
    act(e, 'flurry', (h, dt, e) => {
      const n = Math.floor(h.el / .3), k = (h.el % .3) / .3;
      if (n >= 3) { recover(e, .8); return true; }
      e.x += e.facing * 110 * dt * (k < .5 ? 1 : 0);
      e.w4pose = k < .35 ? { arm: -2.2 + n * .3, lean: -.2 } : { arm: 1.1, trail: 64, trailFrom: -2.2, trailCol: 'rgba(255,170,90,.9)', lean: .45 };
      if (k >= .35 && h.hitN !== n) { h.hitN = n; sfx('swing'); const fwd = (P.x - e.x) * e.facing; if (fwd > -10 && fwd < e.def.reach + e.hw && Math.abs(P.y - e.y) < 20 && P.z < 40) hitP(Math.round(edmg(e) * .7), e.x, n === 2); }
      return false;
    });
  };
  // ---------------- the Adept's grasp: the Logrus opens under you and something reaches up out of it ----------------
  PLAN_FX.w4grasp = (e) => {
    sfx('charge', 1);
    hazards.push({ kind: 'w4grasp', x: P.x, y: yClamp(P.y), r: 30, t: 1.05, max: 1.05, dmg: edmg(e), up: 0 });
    act(e, 'cast', (h, dt, e) => { e.w4pose = { arm: -2.4, backArm: -2, lean: -.15 }; if (h.el > .5) { recover(e, .9); return true; } return false; });
  };
  reg('w4grasp', {
    update(h, dt) { if (h.t <= 0) { if (!h.fired) { h.fired = true; sfx('crunch'); shakeMag = Math.max(shakeMag, 4); if (inEll(P.x, P.y, h.x, h.y, h.r + 6) && P.z < 30) hitP(h.dmg, h.x, true); } h.up = Math.min(1, -h.t / .12); if (h.t < -.36) h.t = -1; } },
    draw(h, t) { // the sign of the Logrus burning open on the floor
      const k = 1 - Math.max(0, h.t) / h.max, r = h.r * (h.t > 0 ? .5 + .5 * k : 1);
      ctx.save(); ctx.fillStyle = `rgba(20,8,30,${.35 + .3 * k})`; ell(h.x, h.y, r, r * .32); ctx.fill();
      ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(230,170,90,${.35 + .5 * k})`; ctx.lineWidth = 1.4; ctx.beginPath();
      for (let i = 0; i < 5; i++) { const a0 = i / 5 * TAU + t * .6; ctx.moveTo(h.x + Math.cos(a0) * r, h.y + Math.sin(a0) * r * .32); for (let s = 1; s <= 6; s++) { const a = a0 + s * .3, rr = r * (1 - s * .12); ctx.lineTo(h.x + Math.cos(a) * rr, h.y + Math.sin(a) * rr * .32); } }
      ctx.stroke(); ctx.lineWidth = 2; ell(h.x, h.y, r, r * .32); ctx.stroke(); ctx.restore();
    },
    ups(h, list, t) { if (h.up > 0) list.push([h.y + 1, () => { // dark tendrils lashing up out of it
      const u = h.up, f = h.t < -.2 ? 1 - (-h.t - .2) / .16 : 1;
      for (let i = 0; i < 5; i++) { const ox = (i - 2) * 9, L = (36 + (i % 2) * 14) * u * f, sw = Math.sin(i * 2.3) * 8; if (L < 2) continue;
        horn(h.x + ox, h.y + (i % 2) * 3, h.x + ox + sw, h.y - L * .6, h.x + ox + sw * 1.6 - 4, h.y - L, 7, .4, i % 2 ? '#2A1238' : '#3A1A4A', 1.3, '#140820'); }
      glowAt(h.x, h.y - 10, 30, SULF, .3 * f);
    }]); },
    box(h, box) { box(h.x, h.y, 0, 50, 80); },
  });

  // ---------------- the Ty'iga ----------------
  Object.assign(BOSS_WIND, { w4rake: 1.1, w4howl: .95, w4clap: 1.05, w4faces: 1.0, w4swoop: 1.05, w4flame: 1.0, w4gust: .95, w4maw: 1.1 });
  const LANES = 4, LH = () => (FLOOR_BOT - FLOOR_TOP - 8) / LANES, laneY = (i) => FLOOR_TOP + 8 + (i + .5) * LH(), laneOf = (y) => clamp(Math.floor((y - FLOOR_TOP - 8) / LH()), 0, LANES - 1);
  const tellCol = (k, a = 1) => `rgba(230,70,80,${(.14 + .3 * k) * a})`, tellLine = (k) => `rgba(255,130,110,${.5 + .4 * k})`;
  function clawMark(x, y, r, k, n) { // three gouges across an ellipse: where the wolf's claws will land
    ctx.fillStyle = tellCol(k); ell(x, y, r, r * .3); ctx.fill(); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.6; ell(x, y, r, r * .3); ctx.stroke();
    ctx.lineWidth = 2.6; ctx.lineCap = 'round'; ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(x - r * .5 + i * 6, y - 5 + i * 2.5); ctx.lineTo(x + r * .5 + i * 6, y + 3 + i * 2.5); } ctx.stroke();
    ctx.fillStyle = `rgba(255,230,210,${.6 + .3 * k})`; ctx.font = '700 9px Cinzel, Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(String(n), x, y - r * .3 - 3);
  }
  // RAKE (wolf): three marks on the floor, and it blurs from one to the next, raking each
  const rakeT = (e) => targets(e, () => {
    const d = Math.sign(P.x - e.x) || 1, side = P.y > (FLOOR_TOP + FLOOR_BOT) / 2 ? -1 : 1;
    return { pts: [[xClamp(P.x), yClamp(P.y)], [xClamp(P.x - d * 95), yClamp(P.y + side * 44)], [xClamp(P.x + d * 70), yClamp(P.y - side * 10)]] };
  });
  TELL_FX.w4rake = (e, t, k) => { const T = rakeT(e); ctx.save();
    ctx.setLineDash([6, 6]); ctx.strokeStyle = tellLine(k * .6); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(e.x, e.y); for (const p of T.pts) ctx.lineTo(p[0], p[1]); ctx.stroke(); ctx.setLineDash([]);
    T.pts.forEach((p, i) => clawMark(p[0], p[1], 36, cl01(k * 1.4 - i * .2), i + 1)); ctx.restore(); };
  PLAN_FX.w4rake = (e) => {
    const T = rakeT(e), pts = T.pts.slice(); e.w4T = null;
    act(e, 'rake', (h, dt, e) => {
      const i = Math.floor(h.el / .38), k = (h.el % .38) / .38;
      if (i >= 3) { e.w4dash = 0; recover(e, 1.05); return true; } // spent: your opening
      if (h.i !== i) { h.i = i; h.x0 = e.x; h.y0 = e.y; h.hit = false; sfx('whoosh'); }
      const [tx, ty] = pts[i];
      if (k < .42) { const q = sm(k / .42); e.w4dash = 1; e.x = lerp(h.x0, tx, q); e.y = lerp(h.y0, ty, q); e.facing = Math.sign(tx - h.x0) || e.facing; if (Math.random() < .6) dust(e.x - e.facing * 30, e.y, 1); }
      else { e.w4dash = 0; if (!h.hit) { h.hit = true; shakeMag = Math.max(shakeMag, 6); sfx('slam'); burst(tx, ty, 6, ['#2A1A36', '#FF9A50', '#FFFFFF'], 12, 'rock', 0); if (inEll(P.x, P.y, tx, ty, 40) && P.z < 30) hitP(edmg(e), e.x, true); h.marks.push({ x: tx, y: ty, t: 1.2 }); } }
      return false;
    }, { marks: [], i: -1 }).draw = (h) => { for (const m of h.marks) { ctx.save(); ctx.strokeStyle = 'rgba(255,140,70,.6)'; ctx.lineWidth = 2; ctx.beginPath(); for (let j = -1; j <= 1; j++) { ctx.moveTo(m.x - 18 + j * 6, m.y - 4 + j * 2.5); ctx.lineTo(m.x + 18 + j * 6, m.y + 3 + j * 2.5); } ctx.stroke(); ctx.restore(); } };
  };
  // HOWL OF MANY SHAPES: the shapes it has worn run across the arena in lanes. One lane is always clear, or jump them
  const howlT = (e) => targets(e, () => {
    const n = e.phase >= 2 ? 3 : 2, me = laneOf(P.y), all = [0, 1, 2, 3], safe = pick(all.filter(l => l !== me)), lanes = all.filter(l => l !== safe).sort(() => Math.random() - .5).slice(0, n);
    if (!lanes.includes(me)) lanes[0] = me; // the lane you stand in is always one of them
    return { lanes, dir: Math.random() < .5 ? 1 : -1 };
  });
  TELL_FX.w4howl = (e, t, k) => { const T = howlT(e); ctx.save();
    for (const l of T.lanes) { const y = laneY(l); ctx.fillStyle = tellCol(k, .8); ctx.fillRect(camX, y - LH() * .42, VW, LH() * .84);
      ctx.fillStyle = `rgba(255,180,160,${.3 + .5 * k})`; for (let i = 0; i < 9; i++) { const x = (T.dir > 0 ? camX + 20 : camX + VW - 20) + T.dir * i * 70 * Math.min(1, k * 1.6); ell(x, y + (i % 2 ? 4 : -4), 4, 2.2); ctx.fill(); ell(x + T.dir * 6, y + (i % 2 ? 4 : -4) - 3, 1.6, 1.2); ctx.fill(); } } // paw prints running down the lane
    ctx.restore(); };
  PLAN_FX.w4howl = (e) => {
    const T = howlT(e); e.w4T = null; sfx('roar'); shakeMag = 8;
    const shapes = e.phase; hazards.push({ kind: 'w4pack', lanes: T.lanes.map((l, i) => ({ y: laneY(l), x: T.dir > 0 ? camX - 60 - i * 40 : camX + VW + 60 + i * 40, form: 1 + (i % shapes), hit: false })), dir: T.dir, sp: 300 + e.phase * 40, dmg: edmg(e), t: 6, max: 6, y: FLOOR_TOP });
    act(e, 'howl', (h, dt, e) => { if (h.el > .8) { recover(e, .7); return true; } return false; });
  };
  reg('w4pack', {
    update(h, dt) { let gone = true;
      for (const g of h.lanes) { g.x += h.dir * h.sp * dt; if (h.dir > 0 ? g.x < camX + VW + 80 : g.x > camX - 80) gone = false;
        if (!g.hit && Math.abs(P.x - g.x) < 24 && Math.abs(P.y - g.y) < LH() * .55 && P.z < 26) { g.hit = true; hitP(h.dmg, g.x - h.dir * 10, true); }
        if (Math.random() < .5) parts.push({ x: g.x - h.dir * 30, y: g.y + rand(-6, 6), z: rand(4, 30), vx: -h.dir * 40, vy: 0, vz: 20, life: .5, max: .5, col: 'rgba(150,110,220,.5)', size: rand(4, 7), shape: 'puff', rot: 0, vr: 0 }); }
      if (gone) h.t = -1; },
    ups(h, list, t) { for (const g of h.lanes) list.push([g.y, () => onMain(() => { // spectral copies of its old shapes, running
      ctx.save(); ctx.translate(g.x, g.y - (g.form === 2 ? 30 : g.form === 3 ? 16 : 0)); ctx.scale(h.dir * .62, .62); ctx.globalAlpha = .55; ctx.globalCompositeOperation = 'lighter'; TINT = '#7A58C0';
      FORMS[g.form]({ state: 'idle', phase: g.form, walk: 0 }, { walk: t * 14, t }, t); TINT = null; ctx.restore(); })]); },
    // (no box: the pack is light painted straight onto the page, none of it in the figure layer)
  });
  // ---------------- the Mask's hands: they drift free of it, and wherever they are the world draws them in depth ----------------
  const pinHand = (h, x, y, z, rot, curl, side) => Object.assign(h, { x, y, z, rot, curl, side, flip: 1, pin: 2 });
  function handGoals(e, t) { // where its hands want to be, in the world, for what it is doing
    const s = e.size, f = e.facing, st = e.state, plan = e.plan, act = st === 'w4act' ? e.w4a : null, bob = Math.sin(t * .9) * 2 * s;
    const home = [{ x: e.x + f * 48 * s, y: e.y + 3, z: e.z + 30 * s + bob, rot: -1.25, curl: .35, side: f }, { x: e.x - f * 74 * s, y: e.y - 3, z: e.z + 24 * s + bob, rot: -2.1, curl: .35, side: f }];
    if (st === 'down') return [{ x: e.x + f * 50 * s, y: e.y + 4, z: 3, rot: .15, curl: .8, side: f }, { x: e.x - f * 46 * s, y: e.y - 4, z: 3, rot: .1, curl: .7, side: -f }];
    if (act === 'clap' && e.w4H) return e.w4H.map(h => Object.assign({}, h)); // held where the clap has them
    if (st === 'wind' && plan === 'w4clap') { const T = clapT(e), w = 1 - e.t / e.windMax;
      return [{ x: T.cx - T.W, y: T.y + 1, z: lerp(30, 6, w), rot: -.15, curl: .12, side: 1 }, { x: T.cx + T.W, y: T.y - 1, z: lerp(30, 6, w), rot: -.15, curl: .12, side: -1 }]; }
    if ((st === 'wind' && plan === 'w4faces') || act === 'faces') { const up = act === 'faces' ? 1.3 : 1; // lifted, palms up, offering the faces to the sky
      return [{ x: e.x + f * 34 * s * up, y: e.y + 3, z: e.z + 96 * s, rot: -1.9 + (up - 1), curl: .15, side: f }, { x: e.x - f * 30 * s * up, y: e.y - 3, z: e.z + 100 * s, rot: -1.3 - (up - 1), curl: .15, side: f }]; }
    if ((st === 'wind' && plan === 'w4howl') || act === 'howl') return [{ x: e.x + f * 74 * s, y: e.y + 3, z: e.z + 64 * s, rot: -.9, curl: .75, side: f }, { x: e.x - f * 70 * s, y: e.y - 3, z: e.z + 70 * s, rot: -2.3, curl: .75, side: f }];
    if ((st === 'wind' && plan === 'w4maw') || act === 'maw') return [{ x: e.x + f * 58 * s, y: e.y + 3, z: 30, rot: 1.2, curl: .55, side: f }, { x: e.x - f * 54 * s, y: e.y - 3, z: 30, rot: 1.9, curl: .55, side: f }];
    return home;
  }
  function handsUpdate(e, dt, t) {
    const G = handGoals(e, t);
    if (!e.w4H) e.w4H = G.map(g => Object.assign({ pin: 0, flip: 1 }, g));
    const k = Math.min(1, dt * (e.state === 'wind' && e.plan === 'w4clap' ? 6 : e.state === 'w4act' ? 4 : 11)), kr = Math.min(1, dt * 6); // (on the wing they keep up with it)
    e.w4H.forEach((h, i) => { if (h.pin > 0) { h.pin--; return; } const g = G[i];
      h.x += (g.x - h.x) * k; h.y += (g.y - h.y) * k; h.z += (g.z - h.z) * k; h.rot += (g.rot - h.rot) * kr; h.curl += (g.curl - h.curl) * kr; h.side = g.side; h.flip = 1; });
  }
  function handsList(e, list) {
    if (!e.w4hl || !e.w4H) return; const s = e.size, va = (e.w4vis ?? 1) * (1 - .45 * (1 - cl01(e.w4open ?? 1))); if (va < .03) return; // (they go out of the world with it)
    e.w4H.forEach((h, i) => list.push([h.y + (i ? -.5 : .5), () => {
      shadow(h.x, h.y, 16 * s * (1 - Math.min(.7, h.z / 160)));
      ctx.save(); ctx.globalAlpha *= va; ctx.translate(h.x, h.y - h.z); ctx.scale(h.side * s, s); FLASH = e.flash > 0; maskHand(0, 0, h.rot, h.curl, 1, i === 1, h.flip); FLASH = false; ctx.restore();
    }]));
  }
  // THE GATHERING HANDS (mask): its hands fly out to either side of you, low over the floor, and sweep together in a clap.
  // Step out of the band they sweep along, or jump them as they pass
  const clapT = (e) => targets(e, () => { const W = 150; return { cx: clamp(P.x, leftWall() + 10 + W, rightWall() - 10 - W), y: yClamp(P.y), W }; });
  function handprint(x, y, d, k) { // the shape of an open hand laid on the floor, its fingers toward the middle
    ctx.fillStyle = `rgba(120,20,30,${.25 + .35 * k})`; ell(x, y, 11, 5); ctx.fill();
    for (let i = 0; i < 4; i++) { ell(x + d * 15, y - 4.2 + i * 2.8, 6, 1.3, 0); ctx.fill(); }
    ell(x + d * 5, y - 6, 4, 1.3, -d * .5); ctx.fill();
  }
  TELL_FX.w4clap = (e, t, k) => { const T = clapT(e), x0 = T.cx - T.W, x1 = T.cx + T.W, y = T.y, hh = 20; ctx.save();
    ctx.fillStyle = tellCol(k, .85); rrect(x0, y - hh, x1 - x0, hh * 2, hh); ctx.fill(); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 2; ctx.stroke();
    ctx.lineWidth = 2.2; for (const d of [1, -1]) for (let i = 0; i < 4; i++) { const q = cl01(k * 1.3 - i * .14), x = (d > 0 ? x0 + 46 : x1 - 46) + d * i * 24; // chevrons marching in from both ends
      ctx.strokeStyle = `rgba(255,170,150,${.15 + .7 * q})`; ctx.beginPath(); ctx.moveTo(x - d * 4, y - 9); ctx.lineTo(x + d * 4, y); ctx.lineTo(x - d * 4, y + 9); ctx.stroke(); }
    handprint(x0 + 14, y, 1, k); handprint(x1 - 14, y, -1, k);
    ctx.setLineDash([4, 4]); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(T.cx, y - hh - 4); ctx.lineTo(T.cx, y + hh + 4); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore(); };
  PLAN_FX.w4clap = (e) => {
    const T = clapT(e); e.w4T = null; sfx('whoosh');
    act(e, 'clap', (h, dt, e) => {
      const H = e.w4H, s = e.size, u = cl01(h.el / .3), q = u * u, reach = 36 * s; // the hands gather speed as they come
      const xl = lerp(T.cx - T.W, T.cx - reach + 4, q), xr = lerp(T.cx + T.W, T.cx + reach - 4, q);
      if (!h.clapped) {
        if (H) { pinHand(H[0], xl, T.y + 1, 6, -.15, .12, 1); pinHand(H[1], xr, T.y - 1, 6, -.15, .12, -1); }
        if (!h.hit && P.z < 30 && Math.abs(P.y - T.y) < 22 && ((P.x > xl - 10 && P.x < xl + reach) || (P.x < xr + 10 && P.x > xr - reach))) { h.hit = true; hitP(Math.round(edmg(e) * 1.1), P.x < T.cx ? xl : xr, true); }
        if (Math.random() < .7) { dust(xl, T.y, 1); dust(xr, T.y, 1); }
        if (u >= 1) { h.clapped = true; sfx('slam'); shakeMag = Math.max(shakeMag, 9); hitstop = Math.max(hitstop, .05);
          burst(T.cx, T.y, 14, ['#ECE4D2', '#F6DC92', '#FFFFFF'], 16, 'spark', 0, true); fx.push({ kind: 'ring', x: T.cx, y: T.y, z: 4, t: .4, max: .4, r: 70, col: '#F6DC92', flat: 1 });
          if (!h.hit && inEll(P.x, P.y, T.cx, T.y, 40) && P.z < 40) { h.hit = true; hitP(Math.round(edmg(e) * 1.1), T.cx, true); } }
      } else if (H) { const c = sm(cl01((h.el - .3) / .14)); // and fold together, palm to palm, as if in prayer
        pinHand(H[0], T.cx - reach * (1 - c * .55), T.y + 1, 6 + c * 8, -.15 - c * 1.25, .12, 1); pinHand(H[1], T.cx + reach * (1 - c * .55), T.y - 1, 6 + c * 8, -.15 - c * 1.25, .12, -1); }
      if (h.el > .8) { recover(e, 1.0); return true; } // its hands are far from it now: your opening
      return false;
    });
  };
  // A THOUSAND FACES (mask): the faces round its aureole fall from the sky in a grid of marks about you, laughing and
  // weeping ones checkered. Its own face tells which fall first; the rest fall a moment later. Stand where the first
  // have already broken, on a mark of the other kind until they fall, or step clear of the grid altogether
  const FACE_DX = 80, FACE_DY = 30;
  const facesT = (e) => targets(e, () => {
    const cx = clamp(P.x, leftWall() + 34 + FACE_DX, rightWall() - 34 - FACE_DX), cy = clamp(P.y, FLOOR_TOP + 12 + FACE_DY, FLOOR_BOT - 14 - FACE_DY), m = [];
    for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) m.push({ x: cx + i * FACE_DX, y: cy + j * FACE_DY, kind: (i + j + 2) % 2 === 0 ? 1 : -1 });
    return { m, first: Math.random() < .5 ? 1 : -1 };
  });
  function faceSigil(x, y, kind, a) { // a face painted flat on the floor: a laughing one in gold, a weeping one in pale blue
    const c = kind > 0 ? `rgba(246,214,130,${a})` : `rgba(180,200,240,${a})`;
    ctx.save(); ctx.translate(x, y); ctx.scale(1, .34); ctx.strokeStyle = c; ctx.lineWidth = 2.2; circle(0, 0, 24); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); for (const s of [-1, 1]) { ctx.moveTo(s * 13, -8 + kind * 3); ctx.lineTo(s * 5, -8 - kind * 3); }
    if (kind > 0) { ctx.moveTo(-12, 5); ctx.quadraticCurveTo(0, 18, 12, 5); } else { ctx.moveTo(-11, 14); ctx.quadraticCurveTo(0, 2, 11, 14); }
    ctx.stroke(); ctx.restore();
  }
  function faceMark(x, y, kind, k, n, armed) {
    ctx.fillStyle = armed ? tellCol(k) : 'rgba(20,10,28,.32)'; ell(x, y, 30, 10); ctx.fill();
    ctx.strokeStyle = armed ? tellLine(k) : 'rgba(220,200,170,.45)'; ctx.lineWidth = armed ? 2 : 1.2; ell(x, y, 30, 10); ctx.stroke();
    faceSigil(x, y, kind, armed ? .55 + .4 * k : .5);
    if (n) { ctx.fillStyle = armed ? `rgba(255,230,210,${.6 + .3 * k})` : 'rgba(220,200,170,.6)'; ctx.font = '700 9px Cinzel, Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(String(n), x, y - 13); }
  }
  TELL_FX.w4faces = (e, t, k) => { const T = facesT(e), read = k > .42; ctx.save();
    for (const m of T.m) { const first = m.kind === T.first; faceMark(m.x, m.y, m.kind, read ? cl01((k - .42) / .58) : 0, read ? (first ? 1 : 2) : 0, read && first); }
    ctx.restore(); };
  PLAN_FX.w4faces = (e) => {
    const T = facesT(e); e.w4T = null; sfx('charge', 2); e.w4halo = 0; e.w4mood = T.first;
    for (let i = 0; i < 9; i++) parts.push({ x: e.x + rand(-40, 40) * e.size, y: e.y, z: e.z + rand(40, 120) * e.size, vx: rand(-30, 30), vy: 0, vz: rand(60, 140), life: .7, max: .7, col: pick(['#F6DC92', '#ECE4D2']), size: rand(1.6, 2.6), shape: 'star', rot: 0, vr: 2 }); // the faces tear loose from its aureole
    for (const m of T.m) { const wave = m.kind === T.first ? 0 : 1; hazards.push({ kind: 'w4face', x: m.x, y: m.y, face: m.kind, wave, wait: wave ? .82 : .06, fall: .42, el: 0, t: 9, max: 9, dmg: edmg(e), sp: rand(-1, 1) }); }
    act(e, 'faces', (h, dt, e) => { e.w4mood = h.el < .48 ? T.first : -T.first; if (h.el > 1.4) { recover(e, .9); return true; } return false; }); // and its face turns to the other mood
  };
  reg('w4face', {
    update(h, dt) { h.el += dt; const u = (h.el - h.wait) / h.fall;
      if (u >= 1 && !h.landed) { h.landed = true; h.brk = 0; sfx('crunch'); shakeMag = Math.max(shakeMag, 4); burst(h.x, h.y, 8, h.face > 0 ? ['#E6C676', '#F6DC92', '#FFFFFF'] : ['#ECE4D2', '#A69E90', '#FFFFFF'], 10, 'rock', 0);
        if (inEll(P.x, P.y, h.x, h.y, 32) && P.z < 40) hitP(h.dmg, h.x, true); }
      if (h.landed) { h.brk += dt; if (h.brk > .9) h.t = -1; } },
    draw(h, t) { const u = (h.el - h.wait) / h.fall;
      if (!h.landed) { const armed = h.wave === 0 || h.el > .48; faceMark(h.x, h.y, h.face, armed ? cl01(u + .5) : 0, h.wave + 1, armed);
        if (u > -.6) { ctx.fillStyle = `rgba(20,8,24,${.2 + .4 * cl01(u)})`; const r = 6 + 22 * cl01((u + .6) / 1.6); ell(h.x, h.y, r, r * .32); ctx.fill(); } return; } // its shadow, growing as it falls
      const f = 1 - cl01((h.brk - .5) / .4); ctx.save(); ctx.globalAlpha = f; // the broken halves, left lying on the floor
      for (const s of [-1, 1]) { ctx.save(); ctx.translate(h.x + s * (4 + h.brk * 10), h.y + 1); ctx.scale(1, .42); ctx.rotate(s * .5 + h.sp * .3);
        ctx.beginPath(); ctx.arc(0, 0, 15, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5); ctx.lineTo(s * 2, 6); ctx.lineTo(-s * 2, 0); ctx.closePath();
        ctx.fillStyle = C(h.face > 0 ? MK.gilt : MK.glaze); ctx.fill(); outline(1.4); ctx.fillStyle = C(MK.hole); ell(s * 6, -4, 3.4, 1.8); ctx.fill(); ctx.restore(); }
      ctx.restore(); },
    ups(h, list, t) { if (h.landed) return; const u = (h.el - h.wait) / h.fall; // the mask overhead: hanging, waiting, then falling face-down onto its mark
      const z = u < 0 ? 250 + Math.sin(t * 1.2 + h.sp * 3) * 4 : 250 * (1 - u * u);
      list.push([h.y, () => miniFace(h.x, h.y - z - 18, 16, h.face, h.sp * .3 + (u > 0 ? u * h.sp * .6 : 0))]); },
    box(h, box) { box(h.x, h.y, 0, 40, 290); },
  });
  // (the drake's SWOOP is its dive-bomb, below with the rest of its flight)
  // EMBER BREATH (drake): it marks the lane you stand in and rears, its throat kindling; then it flies the length of the
  // lane breathing fire down onto it, the flames racing ahead of it along the floor. Step out of the lane before it comes
  const flameT = (e) => targets(e, () => { const d = Math.sign(P.x - e.x) || 1, l = laneOf(P.y), x1 = d > 0 ? rightWall() - 16 : leftWall() + 16; return { l, y: laneY(l), d, x0: clamp(e.x + d * 30, leftWall() + 16, rightWall() - 16), x1 }; });
  const FLAME_HW = () => LH() * .62; // how far either side of the lane's middle the fire reaches
  TELL_FX.w4flame = (e, t, k) => { const T = flameT(e), lo = Math.min(T.x0, T.x1), hi = Math.max(T.x0, T.x1), hw = FLAME_HW(); ctx.save();
    ctx.fillStyle = tellCol(k, .9); rrect(lo, T.y - hw, hi - lo, hw * 2, hw * .8); ctx.fill(); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.lineWidth = 2; for (let i = 0; i < 12; i++) { const q = cl01(k * 1.5 - i * .07), x = T.x0 + T.d * (24 + i * (hi - lo - 40) / 11); if (q <= 0) break; // chevrons running the way the fire will run
      ctx.strokeStyle = `rgba(255,170,90,${.2 + .7 * q})`; ctx.beginPath(); ctx.moveTo(x - T.d * 4, T.y - 6); ctx.lineTo(x + T.d * 3, T.y); ctx.lineTo(x - T.d * 4, T.y + 6); ctx.stroke(); }
    ctx.restore(); };
  PLAN_FX.w4flame = (e) => {
    const T = flameT(e); e.w4T = null; sfx('charge', 2);
    const cells = [], n = Math.max(2, Math.ceil(Math.abs(T.x1 - T.x0) / 16)); for (let i = 0; i <= n; i++) cells.push({ x: lerp(T.x0, T.x1, i / n), lit: -1 });
    const fire = { kind: 'w4fire', y: T.y, d: T.d, cells, front: T.x0, feeding: 1, el: 0, t: 9, max: 9, dmg: edmg(e), hit: false };
    hazards.push(fire);
    const x0 = e.x, y0 = e.y, z0 = e.z, D = 1.15;
    act(e, 'flame', (h, dt, e) => {
      const u = cl01(h.el / D), k = sm(cl01(h.el / .25)); e.facing = T.d; e.w4pose = { beat: .62 + .1 * Math.sin(h.el * 5) };
      fire.front = lerp(T.x0, T.x1, u); e.x = lerp(x0, fire.front - T.d * 92 * e.size, k); e.y = lerp(y0, T.y, k); e.z = lerp(z0, 70, k);
      if (h.el - (h.sfxT ?? -1) > .3) { h.sfxT = h.el; sfx('whoosh'); }
      if (u >= 1) { fire.feeding = 0; recover(e, 1.1); return true; } // spent, at the far end of the lane: your opening
      return false;
    }, { uy: T.y + 1 }).up = (h, t) => { // the gout of fire pouring from its jaws down onto the floor ahead of it
      const e = h.e, s = e.size, mx = e.x + T.d * 70 * s, my = e.y - e.z - 55 * s, fx = fire.front, fy = T.y, q = cl01(h.el / .12);
      const st = taper(mx, my, lerp(mx, fx, .55) + T.d * 6, lerp(my, fy, .4), lerp(mx, fx, q), lerp(my, fy, q), 5, 22, 9);
      trace(st.L, st.R); ctx.fillStyle = C('#E8602A'); ctx.globalAlpha = .9; ctx.fill(); ctx.globalAlpha = 1; outline(1.2);
      if (DET()) { const s2 = taper(mx, my, lerp(mx, fx, .55) + T.d * 6, lerp(my, fy, .4), lerp(mx, fx, q), lerp(my, fy, q), 2, 10, 9); trace(s2.L, s2.R); ctx.fillStyle = '#FFD27A'; ctx.fill(); }
      glowAt(fx, fy - 8, 40, EMBER, .55); glowAt(mx, my, 18, SULF, .5);
    };
  };
  function flameTongue(x, y, hgt, i, t) { // one tongue of fire standing on the floor: slow to sway, inked, a hot core
    if (hgt < 2) return; const sw = Math.sin(t * 2.2 + i * 1.7) * hgt * .12;
    horn(x - 3, y, x + sw - 2, y - hgt * .5, x + sw * 1.8, y - hgt, 16, .5, '#E8602A', 1, '#A83A1C');
    if (DET()) { const s = taper(x - 1, y, x + sw * .6, y - hgt * .4, x + sw * 1.2, y - hgt * .62, 5, .4, 5); trace(s.L, s.R); ctx.fillStyle = '#FFD27A'; ctx.fill(); }
  }
  reg('w4fire', {
    update(h, dt) { h.el += dt; let alive = h.feeding;
      for (const c of h.cells) { if (c.lit < 0 && (c.x - h.front) * h.d <= 0 && h.feeding) { c.lit = h.el; if (Math.random() < .3) burst(c.x, h.y, 2, ['#FF8A3C', '#FFD27A'], 3, 'spark', h.d); } if (c.lit >= 0 && h.el - c.lit < .9) alive = 1; }
      if (!h.hit && P.z < 30 && Math.abs(P.y - h.y) < FLAME_HW() + 4) for (const c of h.cells) if (c.lit >= 0 && h.el - c.lit < .4 && Math.abs(P.x - c.x) < 14) { h.hit = true; hitP(h.dmg, c.x - h.d * 10, true); break; }
      if (!alive) h.t = -1; },
    draw(h, t) { const hw = FLAME_HW(); ctx.save(); // the scorch it leaves on the floor
      for (const c of h.cells) if (c.lit >= 0) { const a = h.el - c.lit; ctx.fillStyle = `rgba(30,10,8,${.45 * (1 - cl01((a - .6) / .3))})`; ell(c.x, h.y, 12, hw * .7); ctx.fill(); }
      ctx.restore(); },
    ups(h, list, t) { list.push([h.y, () => { for (let i = 0; i < h.cells.length; i++) { const c = h.cells[i]; if (c.lit < 0) continue; const a = h.el - c.lit, k = a < .12 ? a / .12 : 1 - cl01((a - .3) / .5);
      flameTongue(c.x, h.y + (i % 2 ? 3 : -3), (22 + (i % 3) * 7) * k, i, t); } }]); },
    box(h, box) { box((h.cells[0].x + h.cells[h.cells.length - 1].x) / 2, h.y, 0, Math.abs(h.cells[0].x - h.cells[h.cells.length - 1].x) / 2 + 30, 70); },
  });
  // GALE OF PINIONS (drake): it mantles its wings and a line of its great burning quills drops point-down into the floor
  // behind you, one lane left open; then it beats down, twice, and the gale drives you back onto them. Run into the
  // wind to hold your ground, slip back through the open lane, or jump the quills as you are blown over them
  const gustT = (e) => targets(e, () => {
    const d = Math.sign(P.x - e.x) || 1, room = d > 0 ? rightWall() - 30 - P.x : P.x - leftWall() - 30, me = laneOf(P.y);
    return { d, x: P.x + d * clamp(room, 40, 130), gap: pick([0, 1, 2, 3].filter(l => l !== me)) };
  });
  const GUST = 160; // how hard the gale pushes: a walk is not enough to hold against it, a run is
  TELL_FX.w4gust = (e, t, k) => { const T = gustT(e); ctx.save();
    for (let l = 0; l < LANES; l++) { const y = laneY(l); if (l === T.gap) { ctx.strokeStyle = `rgba(230,220,200,${.3 + .4 * k})`; ctx.setLineDash([3, 4]); ctx.lineWidth = 1.4; ell(T.x, y, 14, LH() * .4); ctx.stroke(); ctx.setLineDash([]); continue; }
      ctx.fillStyle = tellCol(k); ell(T.x, y, 13, LH() * .42); ctx.fill(); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.6; ctx.stroke();
      ctx.strokeStyle = `rgba(255,190,120,${.3 + .6 * k})`; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(T.x, y); ctx.lineTo(T.x, y - 10 - 26 * k); ctx.stroke(); } // where each quill will stand
    const x0 = e.x + T.d * 20, x1 = T.x - T.d * 18; ctx.lineWidth = 2; // the wind's path: long strokes running from it toward the quills
    for (let i = 0; i < 7; i++) { const y = FLOOR_TOP + 14 + i * (FLOOR_BOT - FLOOR_TOP - 24) / 6, q = cl01(k * 1.4 - (i % 3) * .12), xa = lerp(x0, x1, .1 + (i % 2) * .15), xb = lerp(xa, x1, q);
      ctx.strokeStyle = `rgba(230,210,255,${.15 + .4 * q})`; ctx.beginPath(); ctx.moveTo(xa, y); ctx.lineTo(xb, y); ctx.lineTo(xb - T.d * 6, y - 4); ctx.stroke(); }
    ctx.restore(); };
  PLAN_FX.w4gust = (e) => {
    const T = gustT(e); e.w4T = null; sfx('whoosh');
    const q = { kind: 'w4quills', x: T.x, d: T.d, gap: T.gap, el: 0, t: 9, max: 9, dmg: edmg(e), hit: false, end: 1.9 };
    hazards.push(q);
    act(e, 'gust', (h, dt, e) => {
      e.facing = T.d; const g = (h.el - .28) / 1.1;
      e.w4pose = { beat: g < 0 ? 1 : g < 1 ? Math.cos(g * TAU * 2) : 1 }; // two great downstrokes
      if (g >= 0 && g < 1 && P.state !== 'dead') { const f = .55 + .45 * Math.max(0, -Math.cos(g * TAU * 2)); if ((P.x - e.x) * T.d > -10) P.x = xClamp(P.x + T.d * GUST * f * dt);
        if (Math.random() < .6) parts.push({ x: e.x + T.d * rand(30, 200), y: rand(FLOOR_TOP, FLOOR_BOT), z: rand(2, 40), vx: T.d * rand(320, 420), vy: 0, vz: 0, life: .4, max: .4, col: 'rgba(220,200,255,.5)', size: rand(2, 3), shape: 'streak', rot: 0, vr: 0 }); }
      if (g >= 0 && !h.blown) { h.blown = 1; sfx('slam'); shakeMag = Math.max(shakeMag, 5); }
      if (g >= 1) { recover(e, 1.0); return true; } // spent: your opening
      return false;
    });
  };
  reg('w4quills', {
    update(h, dt) { h.el += dt; const u = h.el / .26;
      if (u >= 1 && !h.landed) { h.landed = 1; sfx('crunch'); for (let l = 0; l < LANES; l++) if (l !== h.gap) burst(h.x, laneY(l), 2, ['#FF8A3C', '#2A1A36', '#FFD27A'], 5, 'rock', 0); }
      if (h.landed && !h.hit && h.el < h.end - .3 && P.z < 34 && laneOf(P.y) !== h.gap && Math.abs(P.x - h.x) < 15) { h.hit = true; hitP(h.dmg, h.x + h.d * 30, true); }
      if (h.el > h.end) h.t = -1; },
    draw(h, t) { if (!h.landed) for (let l = 0; l < LANES; l++) if (l !== h.gap) { ctx.fillStyle = `rgba(20,8,24,${.2 + .4 * cl01(h.el / .26)})`; ell(h.x, laneY(l), 9, 3); ctx.fill(); } },
    ups(h, list, t) { const u = cl01(h.el / .26), z = 200 * (1 - u * u), f = 1 - cl01((h.el - h.end + .4) / .4); // the quills, falling, then standing in the floor, root down
      for (let l = 0; l < LANES; l++) { if (l === h.gap) continue; const y = laneY(l); list.push([y, () => { ctx.save(); ctx.globalAlpha = f;
        for (const [ox, lean, L] of [[-7 + (l % 2) * 3, -.22, 34], [6 - (l % 2) * 3, .2, 30]]) { ctx.save(); ctx.translate(h.x + ox, y - z); pinion(0, 0, -Math.PI / 2 + lean - h.d * .06, L, 7.4, false, DR.ember); ctx.restore(); }
        ctx.restore(); glowAt(h.x, y - z - 30, 14, EMBER, .4 * f); }]); } },
    box(h, box) { box(h.x, (FLOOR_TOP + FLOOR_BOT) / 2, 0, 40, 260); },
  });
  // THE HUNGRY DARK (close burst, every form): a ring of black fangs rises out of the floor round it and snaps shut
  const mawR = (e) => e.hw + 66;
  TELL_FX.w4maw = (e, t, k) => { const R = mawR(e); ctx.save(); ctx.fillStyle = tellCol(k); ell(e.x, e.y, R * (.4 + .6 * k), R * (.4 + .6 * k) / 3.1); ctx.fill(); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 2; ell(e.x, e.y, R, R / 3.1); ctx.stroke();
    ctx.fillStyle = `rgba(230,220,200,${.4 + .5 * k})`; for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, x = e.x + Math.cos(a) * R, y = e.y + Math.sin(a) * R / 3.1, h = 4 + 10 * k; poly([x - 3, y, x, y - h, x + 3, y]); ctx.fill(); } ctx.restore(); };
  PLAN_FX.w4maw = (e) => {
    const R = mawR(e); sfx('slam'); shakeMag = 10;
    if (Math.hypot(P.x - e.x, (P.y - e.y) * 3.1) < R && P.z < 70) hitP(Math.round(edmg(e) * 1.15), e.x, true);
    hazards.push({ kind: 'w4fangs', x: e.x, y: e.y, R, t: .5, max: .5 }); burst(e.x, e.y, 20, ['#1A0E22', '#E8DCC0', '#FF9A50'], 20, 'rock', 0, true);
    act(e, 'maw', (h, dt, e) => { if (h.el > .4) { recover(e, 1.15); return true; } return false; }); // spent for a moment afterward: your opening
  };
  reg('w4fangs', {
    ups(h, list, t) { const n = 18, k = 1 - h.t / h.max, up = k < .3 ? k / .3 : 1 - (k - .3) / .7;
      for (const front of [0, 1]) list.push([h.y + (front ? 8 : -8), () => { for (let i = 0; i < n; i++) { const a = i / n * TAU; if ((Math.sin(a) > 0) !== !!front) continue;
        const r = h.R * (1 - .25 * Math.min(1, k / .3)), x = h.x + Math.cos(a) * r, y = h.y + Math.sin(a) * r / 3.1, L = 30 * up;
        if (L > 1) horn(x - Math.cos(a) * 3, y, x - Math.cos(a) * 8, y - L * .7, x - Math.cos(a) * 16, y - L, 8, .5, '#E4D8BC', 1.1, '#8E806A'); } }]); },
    box(h, box) { box(h.x, h.y, 0, h.R + 20, 70); },
  });

  // ---------------- the Ty'iga's harder shapes of its attacks ----------------
  Object.assign(BOSS_WIND, { w4leap: .8, w4sweep: .9, w4gaze: .85 });
  // HUNTING LEAP (wolf): it leaps out of sight; a shadow hunts you across the floor, stops, and it comes down there like a falling star. Two or three times
  TELL_FX.w4leap = (e, t, k) => { ctx.save(); ctx.fillStyle = tellCol(k); ell(e.x, e.y, 30 + 20 * k, 9 + 6 * k); ctx.fill(); ctx.restore(); }; // it gathers itself
  PLAN_FX.w4leap = (e) => {
    const n = e.phase >= 2 ? 3 : 2; sfx('whoosh'); dust(e.x, e.y, 14); e.w4T = null;
    act(e, 'leap', (h, dt, e) => {
      const L = 1.25, i = Math.floor(h.el / L), k = (h.el % L) / L;
      if (i >= n) { e.w4vis = 1; recover(e, 1.0); return true; }
      if (h.i !== i) { h.i = i; h.hit = false; h.lock = null; h.tx = P.x; h.ty = P.y; }
      if (k < .14) { e.w4vis = 1 - k / .14; }
      else if (k < .66) { e.w4vis = 0; if (k < .54) { h.tx += (P.x - h.tx) * Math.min(1, dt * 7); h.ty += (P.y - h.ty) * Math.min(1, dt * 7); } else if (!h.lock) { h.lock = 1; sfx('charge', 1); } } // the shadow hunts you, then stops
      else { if (!h.hit) { h.hit = true; e.x = xClamp(h.tx); e.y = yClamp(h.ty); e.w4vis = 1; shakeMag = Math.max(shakeMag, 12); sfx('slam'); hitstop = Math.max(hitstop, .05);
          burst(e.x, e.y, 8, ['#2A1A36', '#FF9A50', '#FFFFFF'], 22, 'rock', 0, true); fx.push({ kind: 'ring', x: e.x, y: e.y, z: 2, t: .45, max: .45, r: 120, col: '#FF9A50', flat: 1 });
          if (inEll(P.x, P.y, e.x, e.y, 78) && P.z < 40) hitP(Math.round(edmg(e) * 1.35), e.x, true); } }
      return false;
    }, { i: -1 }).draw = (h, t) => { if (h.hit || h.i < 0) return; const k = ((h.el % 1.25) / 1.25); if (k < .14) return; const lock = k >= .54;
      ctx.save(); ctx.fillStyle = `rgba(20,8,24,${lock ? .55 : .3})`; ell(h.tx, h.ty, 60, 19); ctx.fill(); ctx.strokeStyle = lock ? `rgba(255,120,90,${.6 + .4 * Math.sin(t * 40)})` : 'rgba(255,130,110,.45)'; ctx.lineWidth = lock ? 2.6 : 1.6; ell(h.tx, h.ty, 78, 78 / 2.2); ctx.stroke(); ctx.restore(); };
  };
  // BURNING SWEEP (drake): walls of fire roll across the arena one after another, each with a single lane left clear, a different one each time
  const sweepT = (e) => targets(e, () => { const dir = P.x < e.x ? -1 : 1, gaps = []; let g = laneOf(P.y);
    for (let i = 0; i < 3; i++) { const opts = [0, 1, 2, 3].filter(l => l !== g && Math.abs(l - g) <= 2); g = pick(opts); gaps.push(g); } return { dir: -dir, gaps }; }); // (never the lane you stand in, never too far to reach)
  TELL_FX.w4sweep = (e, t, k) => { const T = sweepT(e), g = T.gaps[0]; ctx.save();
    for (let l = 0; l < LANES; l++) { ctx.fillStyle = l === g ? `rgba(120,230,170,${.12 + .2 * k})` : tellCol(k, .7); ctx.fillRect(camX, laneY(l) - LH() * .45, VW, LH() * .9); }
    ctx.restore(); };
  PLAN_FX.w4sweep = (e) => {
    const T = sweepT(e); e.w4T = null; sfx('roar'); shakeMag = 8;
    T.gaps.forEach((g, i) => hazards.push({ kind: 'w4firewall', gap: g, next: T.gaps[i + 1], dir: T.dir, x: T.dir > 0 ? camX - 40 : camX + VW + 40, delay: i * .95, sp: 300, dmg: Math.round(edmg(e) * 1.1), hit: false, t: 9, max: 9 }));
    act(e, 'sweep', (h, dt, e) => { if (h.el > 1.2) { recover(e, 1.6); return true; } return false; });
  };
  reg('w4firewall', {
    update(h, dt) { if (h.delay > 0) { h.delay -= dt; return; } h.x += h.dir * h.sp * dt;
      if (!h.hit && Math.abs(P.x - h.x) < 18 && laneOf(P.y) !== h.gap && P.z < 70) { h.hit = true; hitP(h.dmg, h.x - h.dir * 10, true); }
      if (Math.random() < .9) parts.push({ x: h.x + rand(-8, 8), y: rand(FLOOR_TOP + 6, FLOOR_BOT), z: rand(0, 40), vx: h.dir * rand(20, 80), vy: 0, vz: rand(40, 120), life: .5, max: .5, col: pick(['#FFD27A', '#FF8A3A', '#E84A2A']), size: rand(2, 4), shape: 'puff' });
      if (h.dir > 0 ? h.x > camX + VW + 60 : h.x < camX - 60) h.t = -1; },
    draw(h, t) { if (h.delay > 0) { if (h.delay < .7) { const k = 1 - h.delay / .7; ctx.save(); ctx.fillStyle = `rgba(120,230,170,${.25 * k})`; ctx.fillRect(camX, laneY(h.gap) - LH() * .45, VW, LH() * .9); ctx.restore(); } return; } // the next wall's clear lane shows before it comes
      ctx.save(); ctx.fillStyle = 'rgba(120,230,170,.18)'; ctx.fillRect(camX, laneY(h.gap) - LH() * .45, VW, LH() * .9); ctx.restore(); },
    ups(h, list, t) { if (h.delay > 0) return; for (let l = 0; l < LANES; l++) { if (l === h.gap) continue; const y = laneY(l);
      list.push([y + 2, () => { ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 4; i++) { const hh = 46 + 18 * Math.sin(t * 14 + i * 1.7 + l), x = h.x + (i - 1.5) * 7, g = ctx.createLinearGradient(0, y - hh, 0, y); g.addColorStop(0, 'rgba(255,90,30,0)'); g.addColorStop(.5, 'rgba(255,140,50,.55)'); g.addColorStop(1, 'rgba(255,230,160,.85)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 9, y + 3); ctx.quadraticCurveTo(x - 6 + Math.sin(t * 20 + i) * 4, y - hh * .5, x + Math.sin(t * 9 + i) * 5, y - hh); ctx.quadraticCurveTo(x + 6, y - hh * .5, x + 9, y + 3); ctx.closePath(); ctx.fill(); }
        ctx.restore(); }]); } },
    box(h, box) { box(h.x, (FLOOR_TOP + FLOOR_BOT) / 2, 0, 40, 120); },
  });
  // GAZE OF A THOUSAND FACES (mask): its faces open their eyes one after another; each line of sight follows you, holds, and burns. They overlap: keep moving
  TELL_FX.w4gaze = (e, t, k) => { ctx.save(); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.4; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t; ctx.beginPath(); ctx.moveTo(e.x, e.y - e.z * .3 - 60); ctx.lineTo(e.x + Math.cos(a) * 90 * k, e.y - 60 + Math.sin(a) * 40 * k); ctx.stroke(); } ctx.restore(); };
  PLAN_FX.w4gaze = (e) => {
    const n = 6; e.w4T = null; sfx('charge', 2);
    for (let i = 0; i < n; i++) hazards.push({ kind: 'w4gazebeam', delay: i * .34, a: rand(-.9, .9) + (i % 2 ? Math.PI : 0), track: .6, hold: .26, burn: .16, x: P.x, y: P.y, dmg: Math.round(edmg(e) * .85), hit: false, t: 9, max: 9 });
    act(e, 'gaze', (h, dt, e) => { if (h.el > n * .34 + 1.1) { recover(e, 1.3); return true; } return false; });
  };
  reg('w4gazebeam', {
    update(h, dt) { if (h.delay > 0) { h.delay -= dt; h.x = P.x; h.y = P.y; return; } h.el = (h.el || 0) + dt;
      if (h.el < h.track) { h.x += (P.x - h.x) * Math.min(1, dt * 9); h.y += (P.y - h.y) * Math.min(1, dt * 9); }
      else if (h.el >= h.track + h.hold && h.el < h.track + h.hold + h.burn) { if (!h.fired) { h.fired = true; sfx('shoot'); shakeMag = Math.max(shakeMag, 4); }
        const c = Math.cos(h.a), s = Math.sin(h.a) * .35, dx = P.x - h.x, dy = P.y - h.y, d = Math.abs(dx * s - dy * c) / Math.hypot(c, s);
        if (!h.hit && d < 13 && P.z < 60) { h.hit = true; hitP(h.dmg, h.x - c * 40, true); } }
      else if (h.el >= h.track + h.hold + h.burn) h.t = -1; },
    draw(h, t) { if (h.delay > 0 || !h.el) return; const c = Math.cos(h.a), s = Math.sin(h.a) * .35, L = 700, lock = h.el >= h.track, fire = h.el >= h.track + h.hold;
      ctx.save(); ctx.lineCap = 'round';
      if (!fire) { ctx.strokeStyle = lock ? `rgba(255,120,110,${.55 + .45 * Math.sin(t * 50)})` : 'rgba(255,140,120,.35)'; ctx.lineWidth = lock ? 2.4 : 1.2; ctx.setLineDash(lock ? [] : [8, 6]); }
      else { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(220,170,255,.9)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(h.x - c * L, h.y - s * L); ctx.lineTo(h.x + c * L, h.y + s * L); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.95)'; ctx.lineWidth = 5; }
      ctx.beginPath(); ctx.moveTo(h.x - c * L, h.y - s * L); ctx.lineTo(h.x + c * L, h.y + s * L); ctx.stroke();
      if (!fire) { ctx.setLineDash([]); ctx.strokeStyle = 'rgba(255,140,120,.6)'; ctx.lineWidth = 1.4; ell(h.x, h.y, 14, 6); ctx.stroke(); }
      ctx.restore(); },
  });

  // ======================================================================================================
  // THE DRAKE ON THE WING, AND THE WARDED MASK
  // ======================================================================================================
  // The Drake keeps to the air between its attacks, wheeling in figure-eights, darting from one high corner of the arena to
  // another, feinting a dive at you and pulling away. While it is high a blow from the ground only glances off it: jump to
  // reach it. It comes down to strike, and every strike leaves it low for a moment (dazed after a dive, panting after the
  // rakes and the feathers), and now and then it dips low over the floor of its own accord: those are your openings.
  // The Mask is warded: its eyes and mouth are sealed and a ward shimmers over the glaze, and blows barely mark it. It opens
  // them to attack (the beam, the spit, the bite), and only then, while its eyes and mouth burn gold, can it be hurt.
  // It never flinches, and if you crowd it for long it blows you away from it.
  const isTy = (e) => !!e && e.def === BOSSES.tyiga;
  const TY_HIGH = 50; // above this the Drake is out of reach of a blow from the ground
  const CRUISE = 100; // the height it wheels at
  const zCap = (y) => y - 172; // how high it can fly and still be seen, at that depth (the back of the arena is nearer the top of the view)
  const aerialBlow = (m) => P.state === 'air' || P.z > 20 || !!(m && m.dive);
  // its openings: dazed after a dive or a stoop, labouring low after the rakes and the feathers, and the dips it makes of its
  // own accord. Skimming the floor in the middle of an attack it is too fast to land a blow on from the ground
  const drakeLow = (e) => e.w4daze > 0 || e.state === 'down' || ((e.w4low > 0 || e.w4dip) && e.z < TY_HIGH + 10);
  const maskOpen = (e) => (e.w4openT || 0) > 0;
  const openMask = (e, t) => { e.w4openT = Math.max(e.w4openT || 0, t); };
  const ARENA = () => { const l = leftWall() + 64, r = rightWall() - 64; return { l, r, cx: (l + r) / 2, hw: (r - l) / 2, top: FLOOR_TOP + 16, bot: FLOOR_BOT - 12, mid: (FLOOR_TOP + FLOOR_BOT) / 2 }; };
  // steer toward a point at no more than a top speed, banking into the turn
  function steer(e, gx, gy, gz, k, top, dt) {
    gz = Math.min(gz, zCap(gy)); const q = Math.min(1, dt * k); let dx = (gx - e.x) * q, dy = (gy - e.y) * q, dz = (gz - e.z) * q;
    const d = Math.hypot(dx, dy * 2, dz), cap = top * dt; if (d > cap) { dx *= cap / d; dy *= cap / d; dz *= cap / d; }
    e.x += dx; e.y = clamp(e.y + dy, FLOOR_TOP + 8, FLOOR_BOT); e.z = Math.max(2, e.z + dz);
    const v = dx / Math.max(dt, 1e-4); if (Math.abs(v) > 90) e.facing = Math.sign(v); else e.facing = Math.sign(P.x - e.x) || e.facing;
    return Math.abs(v);
  }
  // ---------------- its figures in the air ----------------
  const FIG = { eight: 3.4, dart: 2.5, feint: 1.5, dip: 2.1 };
  function flightNext(e) {
    const F = e.w4fl || (e.w4fl = {}), last = F.mode || F.last; F.since = (F.since || 0) + 1;
    let mode = F.since >= 4 ? 'dip' : pick(['eight', 'dart', 'dart', 'feint', 'eight', 'dip'].filter(m => m !== last));
    if (mode === 'dip') F.since = 0;
    Object.assign(F, { mode, last: mode, t: 0, dur: FIG[mode], ph: Math.random() * TAU, n: -1, x0: e.x, y0: e.y, dir: Math.random() < .5 ? 1 : -1 });
    if (mode === 'feint') { sfx('growl'); F.side = Math.sign(e.x - P.x) || 1; }
    return F;
  }
  function flightGoal(e, F) { // [x, y, z, chase, top speed] for the figure it is flying
    const A = ARENA();
    if (F.mode === 'eight') { const a = F.ph + F.t / F.dur * TAU * F.dir; // a figure eight lying across the arena, rising at its loops
      return [A.cx + Math.sin(a) * A.hw * .95, A.mid + Math.sin(2 * a) * (A.bot - A.top) * .42, CRUISE + 14 * Math.sin(2 * a + 1.2), 6, 560]; }
    if (F.mode === 'dart') { // a dash to a high corner, a beat hanging there, the next
      const i = Math.floor(F.t / .82); if (i !== F.n) { F.n = i; const C4 = [[A.l, A.top], [A.r, A.top], [A.l, A.bot], [A.r, A.bot]], far = C4.filter(c => Math.abs(c[0] - e.x) > A.hw * .8);
        F.c = pick(far.length ? far : C4); F.cz = CRUISE + rand(-4, 22); sfx('whoosh'); }
      return [F.c[0], F.c[1], F.cz, 8, 720]; }
    if (F.mode === 'feint') { // it drops at you as if it means to dive, and pulls up and away at the last moment
      if (F.t < .62) return [P.x + F.side * 46, P.y, 52, 5, 560];
      return [F.side > 0 ? A.r : A.l, clamp(P.y + (P.y > A.mid ? -40 : 40), A.top, A.bot), CRUISE + 18, 6, 640]; }
    // the dip: down to labour low over the floor beside you, low enough to be hit from the ground, then back up
    if (F.t < F.dur - .5) return [clamp(P.x + (Math.sign(F.x0 - P.x) || 1) * 62, A.l, A.r), clamp(P.y, A.top, A.bot), 22, 3.4, 380];
    return [e.x, e.y, CRUISE, 4, 420];
  }
  // where it goes while it winds up each attack (the attack's own targets are fixed when the wind-up starts)
  const WIND_GO = {};
  const _upd = updateEnemy;
  function drakeUpd(e, dt) {
    e.closeCd = 99; e.w4clk = (e.w4clk || 0) + dt; e.w4dip = false;
    if (e.w4daze > 0) e.w4daze -= dt;
    if (e.w4low > 0) e.w4low -= dt;
    if (e.w4clipT > 0) e.w4clipT -= dt; else e.w4clip = 0;
    const idle = e.state === 'idle' && e.plan !== 'roar', x0 = e.x, y0 = e.y, z0 = e.z, cd = e.cd;
    if (idle) e.cd = 99; // the shared walk-in never starts its attacks: it picks its moment in the air
    _upd(e, dt);
    if (e.cd > 50) e.cd = cd - (99 - e.cd);
    if (e.dead || e.phase !== 2 || e.w4shift > 0 || e.air || e.state === 'dying' || e.state === 'down') return; // (staggered, it lies where it fell)
    if (e.state === 'w4act') { e.z = z0; return; } // its attacks fly it themselves
    if (e.state === 'idle' && e.plan !== 'roar') {
      e.x = x0; e.y = y0; e.z = z0;
      if (e.w4daze > 0) { e.z += (6 - e.z) * Math.min(1, dt * 7); return; }
      let F = e.w4fl && e.w4fl.mode ? e.w4fl : flightNext(e); F.t += dt; if (F.t >= F.dur) F = flightNext(e);
      const [gx, gy, gz, k, top] = flightGoal(e, F), v = steer(e, gx, gy, gz, k, top, dt); e.w4dip = F.mode === 'dip' && e.z < TY_HIGH;
      e.w4pose = { fold: clamp((v - 220) / 700, 0, .55), pitch: F.mode === 'feint' && F.t < .62 ? .22 : 0, beat: F.mode === 'dip' && F.t < F.dur - .5 ? .5 + .55 * Math.sin(e.w4clk * 8) : undefined, streak: v > 420 ? 1 : 0 };
      if (e.cd <= 0 && P.state !== 'dead' && F.mode !== 'dip' && F.t > .3) { if (!e.plan) e.plan = pick(bossMoves(e, e.def.p2)); F.mode = null; e.w4pose = null; e.w4T = null; wind(e, e.def.wind); }
      return;
    }
    e.w4pose = e.w4daze > 0 ? null : e.w4pose && e.state === 'wind' ? e.w4pose : null;
    e.x = x0; e.y = y0; e.z = z0;
    if (e.state === 'wind' && WIND_GO[e.plan]) { const g = WIND_GO[e.plan](e); steer(e, g[0], g[1], g[2], 5, 620, dt); e.facing = Math.sign(P.x - e.x) || e.facing; return; }
    const tz = e.w4daze > 0 ? 6 : e.w4low > 0 ? 30 : Math.min(CRUISE, zCap(e.y));
    e.z += (tz - e.z) * Math.min(1, dt * (e.w4daze > 0 ? 7 : e.state === 'hurt' ? .8 : 2));
    if (e.state === 'recover' && e.w4daze <= 0 && e.w4low <= 0) { const A = ARENA(); e.x += (clamp(e.x, A.l, A.r) - e.x) * Math.min(1, dt * 2); }
  }
  // ---------------- the Mask ----------------
  // The Mask never hangs in front of you. Between its attacks it is phased, half out of the world (pale, see-through, its
  // shadow-double slipping out of step with it): blows pass through it, doing next to nothing. And it never keeps still: it
  // circles you out of reach, sweeps over you from one side of the arena to the other, darts sideways, or goes out like a
  // snuffed candle and comes back elsewhere in a puff of shadow; come close and it slips away. It comes wholly into the world
  // to attack, and after every attack it hangs spent, low and still, its eyes and mouth burning gold: that is your opening
  // (and late in the wind-up of the attacks that use its mouth or its dive, for a quick punish)
  const SPENT = 1.8; // how long it hangs solid after an attack: time to walk up and land even a hammer's heavy blow
  const OPEN_AFTER = { bite: .8 }; // (the bite already left it stuck in the floor, mouth agape)
  const OPEN_WIND = { w4beam: .5, w4spit: .45, w4bite: .6, w4slash: .55 }; // its mouth unseals (its dive gathers) this late in the wind-up
  const bsx = (e, slot, alt) => { if (!(window.BSX && BSX.play(e, slot))) sfx(alt); }; // one of its own sounds (boss_sfx.js), or the generic one
  const MFIG = { orbit: 2.6, sweep: 1.35, dash: .75, blink: 1.05, rise: 1.0 };
  // a place to one side of you, d away (on side s if there is room there, else the other; failing both, the far end of the arena)
  function sideSpot(d0, d1, s) {
    const A = ARENA(), d = rand(d0, d1);
    for (const q of [s, -s]) { const x = P.x + q * d; if (x >= A.l && x <= A.r) return x; }
    return P.x - A.l > A.r - P.x ? A.l : A.r;
  }
  function maskNext(e, mode) {
    const F = e.w4mf || (e.w4mf = {}), A = ARENA(), last = F.last, side = Math.sign(e.x - P.x) || 1;
    mode = mode || pick(['orbit', 'sweep', 'dash', 'blink', 'orbit', 'sweep'].filter(m => m !== last));
    Object.assign(F, { mode, last: mode, t: 0, dur: MFIG[mode], dir: Math.random() < .5 ? 1 : -1, x0: e.x, y0: e.y, z0: e.z, jumped: false, ph: Math.atan2((e.y - P.y) * 3.4, e.x - P.x) });
    if (mode === 'sweep') { F.tx = sideSpot(180, 270, -side); F.ty = clamp(P.y + rand(-46, 46), A.top, A.bot); sfx('whoosh'); } // over you, to your far side (or, against a wall, across the arena)
    else if (mode === 'dash') { F.tx = Math.abs(e.x - P.x) < 160 ? sideSpot(200, 280, side) : sideSpot(180, 280, -Math.sign(e.x - P.x) * side || side); // a dart sideways, out to one side of you
      if (Math.abs(F.tx - e.x) < 120) F.tx = sideSpot(180, 280, -side); F.ty = clamp(P.y + rand(-48, 48), A.top, A.bot); F.tz = rand(58, 86); sfx('whoosh'); }
    else if (mode === 'blink') { F.tx = sideSpot(180, 250, pick([-1, 1])); F.ty = clamp(P.y + rand(-48, 48), A.top, A.bot); F.tz = rand(72, 108); bsx(e, 'blink', 'whoosh'); } // out of the world, and back in somewhere else
    else if (mode === 'rise') { F.tx = sideSpot(150, 230, side); F.ty = e.y; F.tz = 140; sfx('whoosh'); } // straight up out of your reach, and away
    return F;
  }
  function maskGoal(e, F) { // [x, y, z, chase, top speed] for the way it is moving
    const A = ARENA(), u = cl01(F.t / F.dur);
    if (F.mode === 'orbit') { const a = F.ph + F.t * 1.7 * F.dir; // round and round you, out of reach, dipping and rising
      return [clamp(P.x + Math.cos(a) * 200, A.l, A.r), clamp(P.y + Math.sin(a) * 60, A.top, A.bot), 90 + 22 * Math.sin(a * 2 + 1), 5, 660]; }
    if (F.mode === 'sweep') { const q = sm(u); return [lerp(F.x0, F.tx, q), lerp(F.y0, F.ty, q), lerp(F.z0, 84, q) + 70 * Math.sin(q * Math.PI), 12, 1000]; }
    if (F.mode === 'blink') return [e.x, e.y, F.jumped ? F.tz : e.z, 4, 200];
    return [F.tx, F.ty, F.tz, 9, F.mode === 'dash' ? 1100 : 560];
  }
  // where it goes while it winds up each attack (its targets are fixed when the wind-up starts): [x, y, z, chase, top]
  const WIND_GO_M = {
    w4beam: (e) => { const T = beamT(e); return [T.sx, T.y, 40, 7, 1200]; }, // to the end of your lane
    w4bite: (e) => { const T = biteT(e), s = Math.sign(e.x - T.x) || 1; return [T.x + s * 70, T.y, 112, 5, 900]; }, // up over you
    w4slash: (e) => { const L = slashT(e); return [L.x0, L.y0, L.z0, 8, 1200]; }, // to the start of its dive
    w4ring: (e) => [P.x + (Math.sign(e.x - P.x) || 1) * 60, P.y, 150, 4, 800], // high over you
    w4split: (e) => [clamp(P.x + (Math.sign(e.x - P.x) || 1) * 150, ARENA().l, ARENA().r), P.y, 80, 4, 600],
    w4clap: (e) => [clamp(P.x + (Math.sign(e.x - P.x) || 1) * 180, ARENA().l, ARENA().r), clamp(P.y - 20, ARENA().top, ARENA().bot), 80, 3, 500],
  };
  const mzCap = (y) => Math.max(20, y - 212); // (it is tall: how high it can go and keep its aureole in view, at that depth)
  function mSteer(e, g, dt) { return steer(e, g[0], g[1], Math.min(g[2], mzCap(g[1])), g[3], g[4], dt); }
  function maskUpd(e, dt) {
    e.closeCd = 99;
    if (e.state === 'w4act') e.w4lastA = e.w4a; // spent, after each attack: solid for a while
    else if (e.w4lastA) { if (e.state !== 'wind') openMask(e, OPEN_AFTER[e.w4lastA] ?? SPENT); e.w4lastA = null; e.w4atk = 0; }
    else if (e.w4atk && e.state === 'recover') { openMask(e, SPENT); e.w4atk = 0; }
    const was = maskOpen(e);
    if (e.w4openT > 0) e.w4openT -= dt;
    if (e.w4evCd > 0) e.w4evCd -= dt;
    const idle = e.state === 'idle' && e.plan !== 'roar', x0 = e.x, y0 = e.y, z0 = e.z, cd = e.cd;
    if (idle) e.cd = 99; // the shared walk-in never starts its attacks: it picks its moment on the wing
    _upd(e, dt);
    if (e.cd > 50) e.cd = cd - (99 - e.cd);
    if (e.dead || e.phase !== 3 || e.state === 'dying') return;
    if (stillT > 0) return;
    if (e.state !== 'down') { e.x = x0; e.y = y0; e.z = z0; }
    e.w4open = (e.w4open ?? 0) + ((maskOpen(e) ? 1 : 0) - (e.w4open ?? 0)) * Math.min(1, dt * 9);
    e.w4crack = e.state === 'wind' && e.plan === 'w4split' ? 1 - e.t / e.windMax : e.state === 'w4act' && e.w4a === 'split' ? 1 : Math.max(0, (e.w4crack || 0) - dt * 1.6);
    if (e.w4shift > 0) { e.w4open = 1; return; }
    if (e.frozen > 0 || e.state === 'down') { openMask(e, .3); e.z += (6 - e.z) * Math.min(1, dt * 6); return; } // frozen or staggered it drops, solid
    if (e.state !== 'w4act' && !(e.w4mf && e.w4mf.mode === 'blink') && (e.w4vis ?? 1) < 1) e.w4vis = Math.min(1, e.w4vis + dt * 6);
    const A = ARENA();
    if (e.state === 'wind') {
      if (e.plan !== 'roar') e.w4atk = 1;
      const k = 1 - e.t / e.windMax, g = WIND_GO_M[e.plan] && WIND_GO_M[e.plan](e);
      if (OPEN_WIND[e.plan] && k > OPEN_WIND[e.plan]) openMask(e, .15); // its mouth unseals as the attack gathers: a quick punish
      if (g) mSteer(e, g, dt); else e.z += (Math.min(76, mzCap(e.y)) - e.z) * Math.min(1, dt * 3);
      if (e.plan === 'w4bite') e.w4pose = { tilt: -.35 * k }; // it rears up and back
      e.facing = Math.sign(P.x - e.x) || e.facing;
      return;
    }
    if (e.state !== 'idle' && e.state !== 'recover') return; // (its attacks fly it themselves)
    e.w4pose = null;
    if (maskOpen(e)) { // spent: it hangs low and still, solid
      if (!was && !(e.w4exT > performance.now())) { e.w4exT = performance.now() + 1500; floatText(e.x, e.y, e.z + e.hh + 26, 'EXPOSED!', '#FFE08A', 15); }
      e.w4roam = 0; if (e.w4mf) e.w4mf.mode = null;
      e.z += (14 - e.z) * Math.min(1, dt * 5); e.x += (clamp(e.x, A.l, A.r) - e.x) * Math.min(1, dt * 3); e.y = clamp(e.y, A.top, A.bot);
      e.facing = Math.sign(P.x - e.x) || e.facing;
      return;
    }
    if (P.state === 'dead') { e.z += (90 - e.z) * Math.min(1, dt * 2); return; }
    // on the wing: a fresh figure each time; out of its opening it first gets away from you
    const fresh = !(e.w4roam > 0); e.w4roam = (e.w4roam || 0) + dt;
    let F = e.w4mf && e.w4mf.mode ? e.w4mf : maskNext(e, fresh ? pick(['blink', 'sweep', 'dash']) : null);
    F.t += dt; if (F.t >= F.dur) F = maskNext(e);
    const near = Math.abs(P.x - e.x) < e.hw + 86 && Math.abs(P.y - e.y) < 44;
    if (near && !(e.w4evCd > 0) && F.mode !== 'blink' && F.mode !== 'rise') { e.w4evCd = 1.1; F = maskNext(e, e.z < 70 || Math.random() < .5 ? 'blink' : pick(['dash', 'rise'])); } // come close and it slips away
    if (F.mode === 'blink') {
      if (F.t < .2) e.w4vis = 1 - F.t / .2;
      else if (!F.jumped) { F.jumped = true; smokePuff(e.x, e.y, Math.max(0, e.z - 10), 18); e.x = F.tx; e.y = F.ty; e.z = Math.min(F.tz, mzCap(F.ty)); e.w4H = null; e.w4tr = null; smokePuff(e.x, e.y, Math.max(0, e.z - 10), 18); bsx(e, 'blink', 'whoosh'); }
      else e.w4vis = Math.min(1, (F.t - .2) / .22);
    }
    mSteer(e, maskGoal(e, F), dt); e.facing = Math.sign(P.x - e.x) || e.facing;
    if (e.state === 'idle' && e.cd <= 0 && e.w4roam > (e.w4need || 2) && F.mode !== 'blink' && F.t > .25) {
      if (!e.plan) e.plan = pick(bossMoves(e, e.def.p3));
      if (Math.abs(P.x - e.x) < e.hw + 70 && Math.random() < .4) e.plan = 'w4bite';
      e.w4need = rand(1.8, 2.8); F.mode = null; e.w4T = null; e.w4vis = 1; wind(e, e.def.wind);
    }
  }
  updateEnemy = function (e, dt) {
    if (!isTy(e) || e.dead) return _upd(e, dt);
    if (e.phase === 2 && !(e.w4shift > 0)) return drakeUpd(e, dt);
    if (e.phase === 3) return maskUpd(e, dt);
    return _upd(e, dt);
  };
  // ---------------- blows on it ----------------
  const cue = (e, txt, col) => { const now = performance.now(); if (!(e.w4cue > now)) { e.w4cue = now + 2400; floatText(e.x, e.y, e.z + e.hh + 22, txt, col, 13); } };
  const _strike = strike;
  strike = function (e, base, dir, m, echo) {
    if (!isTy(e) || e.dead || e.w4shift > 0 || e.phase === 1) return _strike(e, base, dir, m, echo);
    m = m || {};
    if (e.phase === 2) {
      const air = aerialBlow(m), low = drakeLow(e);
      if (!air && !low) { // it is high: the blow only grazes it
        base *= m.arrow ? .5 : .15; m = Object.assign({}, m, { noStun: 1, launch: 0, kb: 0, bounce: 0, spike: 0, crit: 0 });
        const now = performance.now(); if (!(e.w4ping > now)) { e.w4ping = now + 260; floatIcon(e.x, e.y, Math.min(e.z, 40) + 30, 'shield', 14); sfx('hit-metal', .2); }
        if (!m.arrow) cue(e, 'OUT OF REACH', '#E8D8FF');
      } else if (!air || e.w4daze > 0) m = Object.assign({}, m, { noStun: 1, launch: 0, bounce: 0, spike: 0 }); // low or dazed: it takes it in full, but doesn't flinch out of it
      else { m = Object.assign({}, m, { launch: 0, spike: 0, bounce: 0 }); // from the air: in full, and it reels
        if (!echo) { e.w4clip = (e.w4clip || 0) + 1; e.w4clipT = 2.6; } }
      const r = _strike(e, base, dir, m, echo);
      if (!e.dead && air && !(e.w4daze > 0) && e.w4clip >= 5 && !drakeLow(e) && !e.air) { // struck again and again on the wing: knocked out of the sky
        e.w4clip = 0; e.w4daze = 1.7; e.plan = null; e.w4T = null; recover(e, 1.7); e.w4pose = null;
        floatText(e.x, e.y, e.z + e.hh + 24, 'GROUNDED!', '#FFD27A', 18); sfx('crunch'); shakeMag = Math.max(shakeMag, 8); burst(e.x, e.y, e.z + 40, ['#FF8A3C', '#FFD27A', '#2A1A36'], 16, 'spark', dir, true);
      }
      return r;
    }
    // the Mask: never flinches; phased, a blow passes through it and barely marks it
    m = Object.assign({}, m, { noStun: 1, launch: 0, kb: (m.kb || 0) * .15, bounce: 0, spike: 0 });
    if (maskOpen(e)) { base *= 1.5; if (!echo) e.w4hitN = (e.w4hitN || 0) + 1; } // solid, its eyes and mouth open: the weak points
    else {
      base *= m.trump ? .35 : .05; m.crit = 0;
      const now = performance.now(); if (!(e.w4ping > now)) { e.w4ping = now + 220; sfx('hit-crystal', .18); // the blow goes through it like a hand through smoke
        fx.push({ kind: 'ring', x: e.x, y: e.y, z: e.z + e.hh * .6, t: .3, max: .3, r: 44, col: '#B89CFF' });
        for (let i = 0; i < 6; i++) parts.push({ x: e.x + rand(-14, 14), y: e.y, z: e.z + e.hh * rand(.3, .9), vx: dir * rand(160, 300), vy: rand(-10, 10), vz: rand(-20, 30), life: .35, max: .35, col: pick(['rgba(190,160,255,.7)', 'rgba(120,80,190,.6)']), size: rand(2, 3.4), shape: 'streak', rot: 0, vr: 0 }); }
      cue(e, 'PHASED', '#D8C8FF');
    }
    return _strike(e, base, dir, m, echo);
  };

  // ---------------- DIVE-BOMB (drake): from a high corner it stoops across the whole arena, talons first, lowest where you
  // stand, and ploughs into the floor at the far side: dazed there for a moment ----------------
  const swoopT = (e) => targets(e, () => { const A = ARENA(), fromR = P.x < A.cx, x0 = fromR ? A.r + 10 : A.l - 10, x1 = fromR ? A.l + 6 : A.r - 6, y0 = pick([A.mid + 8, A.bot]);
    return { x0, y0, z0: Math.min(132, zCap(y0)), x1, px: clamp(P.x, A.l, A.r), py: yClamp(P.y), d: fromR ? -1 : 1 }; });
  const swoopAt = (T, u) => { const uP = clamp((T.px - T.x0) / (T.x1 - T.x0), .2, .8), x = lerp(T.x0, T.x1, u);
    if (u < uP) { const q = u / uP; return [x, lerp(T.y0, T.py, sm(q)), 6 + (T.z0 - 6) * (1 - q) * (1 - q)]; }
    const q = (u - uP) / (1 - uP); return [x, T.py, 6 + 16 * Math.sin(q * Math.PI) * (1 - q)]; };
  WIND_GO.w4swoop = (e) => { const T = swoopT(e); return [T.x0, T.y0, T.z0]; };
  TELL_FX.w4swoop = (e, t, k) => { const T = swoopT(e); ctx.save();
    for (let i = 0; i <= 34; i++) { const u = i / 34, [x, y, z] = swoopAt(T, u), danger = z < 56, w = 14 + (1 - Math.min(1, z / 120)) * 14; if (u > k * 1.25) break;
      ctx.fillStyle = danger ? tellCol(k) : `rgba(40,20,50,${.18 + .2 * k})`; ell(x, y, w, w * .3); ctx.fill(); }
    ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.6; for (let i = 1; i < 7; i++) { const [x, y] = swoopAt(T, i / 7); ctx.beginPath(); ctx.moveTo(x - T.d * 8, y - 6); ctx.lineTo(x, y); ctx.lineTo(x - T.d * 8, y + 6); ctx.stroke(); }
    { const [x, y] = swoopAt(T, 1); ctx.strokeStyle = tellLine(k); ctx.setLineDash([4, 4]); ell(x, y, 34, 11); ctx.stroke(); ctx.setLineDash([]); } // where it will plough in
    ctx.restore(); };
  PLAN_FX.w4swoop = (e) => {
    const T = Object.assign({}, swoopT(e)); T.x0 = e.x; T.y0 = e.y; T.z0 = Math.max(60, e.z); e.w4T = null; sfx('roar');
    act(e, 'swoop', (h, dt, e) => {
      const u = h.el / 1.0;
      if (u >= 1) { e.w4dash = 0; e.z = 4; e.x = xClamp(e.x); shakeMag = Math.max(shakeMag, 11); sfx('slam'); hitstop = Math.max(hitstop, .05);
        burst(e.x, e.y, 6, ['#2A1A36', '#FF9A50', '#FFFFFF'], 20, 'rock', 0, true); fx.push({ kind: 'ring', x: e.x, y: e.y, z: 2, t: .45, max: .45, r: 90, col: '#FF9A50', flat: 1 });
        if (!h.hit && inEll(P.x, P.y, e.x, e.y, 54) && P.z < 30) hitP(Math.round(edmg(e) * .8), e.x, true);
        e.w4daze = 1.6; recover(e, 1.6); return true; } // ploughed into the floor, dazed: your opening
      const [x, y, z] = swoopAt(T, sm(u) * .35 + u * .65); e.x = x; e.y = y; e.z = z; e.facing = T.d; e.w4dash = 1;
      if (!h.hit && Math.abs(P.x - x) < e.hw * .8 && Math.abs(P.y - y) < 22 && P.z < z + 40 && z < 60) { h.hit = true; hitP(Math.round(edmg(e) * 1.15), x - T.d * 10, true); }
      if (z < 40 && Math.random() < .8) dust(x, y, 1);
      return false;
    });
  };
  // ---------------- WING-RAKES (drake): it skims low across the arena twice, there and back, its wingtips raking two lanes
  // of the floor each time. Stand in a lane they leave clear, or jump the rake as it passes ----------------
  const rakesT = (e) => targets(e, () => { const me = laneOf(P.y), l0 = clamp(me - (Math.random() < .5 ? 1 : 0), 0, LANES - 2), opts = [0, 1, 2].filter(l => l !== l0), l1 = pick(opts);
    const A = ARENA(), d = e.x < A.cx ? 1 : -1; return { passes: [{ l: l0, d }, { l: l1, d: -d }], A }; });
  const rakeY = (l) => (laneY(l) + laneY(l + 1)) / 2;
  WIND_GO.w4rakes = (e) => { const T = rakesT(e), p = T.passes[0]; return [p.d > 0 ? T.A.l - 20 : T.A.r + 20, rakeY(p.l), 60]; };
  function rakeLanes(l, k, d, t) { for (const j of [l, l + 1]) { const y = laneY(j); ctx.fillStyle = tellCol(k, .85); ctx.fillRect(camX, y - LH() * .45, VW, LH() * .9);
    ctx.strokeStyle = `rgba(255,170,130,${.25 + .6 * k})`; ctx.lineWidth = 2; for (let i = 0; i < 8; i++) { const x = (d > 0 ? camX + 40 : camX + VW - 40) + d * i * VW / 8 * Math.min(1, k * 1.5); ctx.beginPath(); ctx.moveTo(x - d * 5, y - 5); ctx.lineTo(x + d * 3, y); ctx.lineTo(x - d * 5, y + 5); ctx.stroke(); } } }
  TELL_FX.w4rakes = (e, t, k) => { const T = rakesT(e), p = T.passes[0]; ctx.save(); rakeLanes(p.l, k, p.d, t); ctx.restore(); };
  PLAN_FX.w4rakes = (e) => {
    const T = rakesT(e); e.w4T = null; sfx('roar');
    const PASS = 1.45, LEAD = .5;
    act(e, 'rakes', (h, dt, e) => {
      const i = Math.floor(h.el / PASS), k = (h.el % PASS);
      if (i >= T.passes.length) { e.w4low = 1.3; recover(e, 1.3); return true; } // spent, labouring low: your opening
      const p = T.passes[i], xa = p.d > 0 ? T.A.l - 20 : T.A.r + 20, xb = p.d > 0 ? T.A.r + 20 : T.A.l - 20, y = rakeY(p.l);
      if (h.i !== i) { h.i = i; h.hit = false; h.ax = e.x; h.ay = e.y; h.az = e.z; }
      e.facing = p.d;
      if (k < LEAD) { const q = sm(k / LEAD); e.x = lerp(h.ax, xa, q); e.y = lerp(h.ay, y, q); e.z = lerp(h.az, 26, q); e.w4pose = { beat: 1 - q * .25, wrot: -1.75 * q, pitch: -.1 }; return false; }
      const u = (k - LEAD) / (PASS - LEAD); if (!h.sw) h.sw = -1; if (h.sw !== i) { h.sw = i; sfx('whoosh'); sfx('boss-ty2-rake'); shakeMag = Math.max(shakeMag, 3); } // (its claws scraping the stone the whole pass)
      e.x = lerp(xa, xb, u); e.y = y; e.z = 24 + Math.sin(u * Math.PI) * 6; e.w4pose = { beat: .75 + .06 * Math.sin(h.el * 30), wrot: -1.75, pitch: .1, streak: 1 }; // wings swung down and back, their tips raking the floor
      for (const j of [p.l, p.l + 1]) { if (Math.random() < .6) h.marks.push({ x: e.x - p.d * 20, y: laneY(j) + rand(-4, 4), t: 1.1, d: p.d }); if (Math.random() < .4) burst(e.x - p.d * 10, laneY(j), 2, ['#FF8A3C', '#FFD27A'], 2, 'spark', -p.d); }
      if (!h.hit && P.z < 30 && Math.abs(P.x - e.x) < 46 && (laneOf(P.y) === p.l || laneOf(P.y) === p.l + 1)) { h.hit = true; hitP(Math.round(edmg(e) * .9), e.x - p.d * 20, true); }
      return false;
    }, { marks: [], i: -1 }).draw = (h, t) => {
      const i = Math.floor(h.el / PASS), k = h.el % PASS, p = T.passes[i];
      if (p && k < LEAD && i > 0) { ctx.save(); rakeLanes(p.l, k / LEAD, p.d, t); ctx.restore(); } // the next pass's lanes light before it comes
      ctx.save(); ctx.lineCap = 'round';
      for (const m of h.marks) { m.t -= 1 / 60; if (m.t <= 0) continue; ctx.strokeStyle = `rgba(255,${120 + 60 * m.t},60,${.6 * Math.min(1, m.t)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.d * 22, m.y + 1.5); ctx.stroke(); }
      ctx.restore(); h.marks = h.marks.filter(m => m.t > 0); };
  };
  // ---------------- CIRCLING STOOPS (drake): it wheels round over your head, then stoops on you three times, each time
  // where the ring on the floor closes; the last drives it into the floor ----------------
  WIND_GO.w4circle = (e) => [clamp(P.x + (Math.sign(e.x - P.x) || 1) * 100, leftWall() + 40, rightWall() - 40), yClamp(P.y + 10), 124];
  TELL_FX.w4circle = (e, t, k) => { ctx.save(); ctx.strokeStyle = tellLine(k * .7); ctx.lineWidth = 1.4; ctx.setLineDash([6, 6]); ctx.lineDashOffset = -t * 30; ell(P.x, P.y, 110, 34); ctx.stroke(); ctx.setLineDash([]); ctx.restore(); };
  PLAN_FX.w4circle = (e) => {
    e.w4T = null; sfx('roar'); const ROUND = 1.0, ST = 1.02, N = 3;
    act(e, 'circle', (h, dt, e) => {
      if (h.el < ROUND) { // the wheel: round you at a height, closing in
        h.a = (h.a ?? Math.atan2((e.y - P.y) * 3, e.x - P.x)) + dt * 5.2; const r = 110 - h.el * 20;
        steer(e, clamp(P.x + Math.cos(h.a) * r, leftWall() + 30, rightWall() - 30), yClamp(P.y + Math.sin(h.a) * 30), 124, 9, 900, dt); e.facing = -Math.sign(Math.sin(h.a)) || e.facing; e.w4pose = { beat: .6 + .4 * Math.sin(h.el * 14), fold: .2 }; return false; }
      const i = Math.floor((h.el - ROUND) / ST), k = (h.el - ROUND) % ST;
      if (i >= N) { e.w4dash = 0; e.w4daze = 1.3; recover(e, 1.3); return true; } // the last stoop drove it into the floor: your opening
      if (h.i !== i) { h.i = i; h.hit = false; h.landed = false; h.tx = xClamp(P.x); h.ty = yClamp(P.y); h.sx = e.x; h.sy = e.y; h.sz = e.z; h.side = Math.sign(e.x - P.x) || 1; sfx('charge', 1); }
      if (k < .5) { // up and over the mark, the ring closing on it; it keeps tracking you for a moment, then locks
        if (k < .3) { h.tx += (xClamp(P.x) - h.tx) * Math.min(1, dt * 6); h.ty += (yClamp(P.y) - h.ty) * Math.min(1, dt * 6); }
        const q = sm(k / .5), top = Math.max(84, Math.min(136, zCap(h.ty + 30))); h.top = top; e.x = lerp(h.sx, h.tx + h.side * 70, q); e.y = lerp(h.sy, h.ty, q); e.z = lerp(h.sz, top, q); e.facing = -h.side; e.w4dash = 0; e.w4pose = { beat: 1, pitch: -.16 }; return false; }
      if (k < .72) { const q = (k - .5) / .22; e.x = lerp(h.tx + h.side * 70, h.tx, q); e.y = h.ty; e.z = lerp(h.top, 4, q * q); e.w4dash = 1; e.w4pose = null; // the stoop
        if (!h.hit && Math.abs(P.x - e.x) < 34 && Math.abs(P.y - e.y) < 20 && P.z < e.z + 30) { h.hit = true; hitP(Math.round(edmg(e) * .9), e.x, true); } return false; }
      if (!h.landed) { h.landed = true; e.w4dash = 0; sfx('slam'); shakeMag = Math.max(shakeMag, i === N - 1 ? 10 : 6); dust(h.tx, h.ty, 10); fx.push({ kind: 'ring', x: h.tx, y: h.ty, z: 2, t: .35, max: .35, r: 50, col: '#FF9A50', flat: 1 });
        if (!h.hit && inEll(P.x, P.y, h.tx, h.ty, 42) && P.z < 30) { h.hit = true; hitP(Math.round(edmg(e) * .9), h.tx, true); } }
      if (i < N - 1) { const q = sm((k - .72) / (ST - .72)); e.x = h.tx - h.side * 30 * q; e.z = lerp(4, 112, q); h.sx = e.x; h.sy = e.y; h.sz = e.z; e.w4pose = { beat: 1 - q, pitch: -.2 }; } // and back up
      else { e.z = 4; }
      return false;
    }, { i: -1 }).draw = (h, t) => { if (h.el < ROUND || h.landed || h.i < 0) return; const k = (h.el - ROUND) % ST, lock = k >= .3, q = cl01(k / .5);
      ctx.save(); ctx.fillStyle = `rgba(230,70,80,${.15 + .3 * q})`; ell(h.tx, h.ty, 42, 14); ctx.fill();
      ctx.strokeStyle = lock ? `rgba(255,120,90,${.6 + .4 * Math.sin(t * 40)})` : tellLine(q); ctx.lineWidth = lock ? 2.6 : 1.6; const r = lerp(92, 42, q); ell(h.tx, h.ty, r, r / 3); ctx.stroke();
      ctx.fillStyle = 'rgba(255,230,210,.85)'; ctx.font = '700 9px Cinzel, Georgia, serif'; ctx.textAlign = 'center'; ctx.fillText(String(h.i + 1), h.tx, h.ty - 16); ctx.restore(); };
  };
  // ---------------- BURNING FEATHERS (drake): it wheels fast and high over the arena shedding its ember-tipped pinions;
  // each one's shadow on the floor shows where it will stand. Then it hangs low, spent ----------------
  WIND_GO.w4embers = (e) => [ARENA().cx, (FLOOR_TOP + FLOOR_BOT) / 2, 122];
  TELL_FX.w4embers = (e, t, k) => { ctx.save(); for (let i = 0; i < 7; i++) { const x = camX + 60 + ((i * 131 + t * 40) % (VW - 120)), y = FLOOR_TOP + 14 + (i * 37) % (FLOOR_BOT - FLOOR_TOP - 24); ctx.fillStyle = `rgba(20,8,24,${.12 + .2 * k})`; ell(x, y, 8, 3); ctx.fill(); } ctx.restore(); };
  PLAN_FX.w4embers = (e) => {
    e.w4T = null; sfx('roar'); const D = 2.7, A = ARENA(), dir = Math.random() < .5 ? 1 : -1, ph = Math.asin(clamp((e.x - A.cx) / (A.hw * .95), -1, 1));
    act(e, 'embers', (h, dt, e) => {
      if (h.el >= D) { e.w4low = 1.2; recover(e, 1.2); return true; } // spent, it hangs low and heavy: your opening
      const a = ph + h.el / D * TAU * dir * 1.2;
      steer(e, A.cx + Math.sin(a) * A.hw * .95, A.mid + 10 + Math.sin(2 * a) * (A.bot - A.top) * .32, 120 + 10 * Math.sin(3 * a), 7, 700, dt); e.w4pose = { beat: .5 + .5 * Math.sin(h.el * 16), fold: .25 };
      h.nx = (h.nx ?? .2) - dt;
      if (h.nx <= 0 && h.el < D - .5) { h.nx = .19; h.n = (h.n || 0) + 1; const aim = h.n % 3 === 0;
        const tx = xClamp(aim ? P.x : P.x + rand(-90, 90)), ty = yClamp(aim ? P.y : P.y + rand(-34, 34));
        hazards.push({ kind: 'w4feather', x0: e.x + e.facing * 10, y0: e.y, z0: e.z + 50, x: tx, y: ty, el: 0, fall: .8, t: 9, max: 9, dmg: Math.round(edmg(e) * .55), sp: rand(-1, 1) }); }
      return false;
    });
  };
  reg('w4feather', {
    update(h, dt) { h.el += dt; const u = h.el / h.fall;
      if (u >= 1 && !h.landed) { h.landed = 1; sfx('crunch', .5); burst(h.x, h.y, 3, ['#FF8A3C', '#FFD27A', '#2A1A36'], 5, 'spark', 0); if (inEll(P.x, P.y, h.x, h.y, 24) && P.z < 30) hitP(h.dmg, h.x, false); }
      if (h.el > h.fall + .8) h.t = -1; },
    draw(h, t) { const u = cl01(h.el / h.fall); if (h.landed) { ctx.save(); ctx.fillStyle = `rgba(30,10,8,${.4 * (1 - cl01((h.el - h.fall - .4) / .4))})`; ell(h.x, h.y, 10, 3.4); ctx.fill(); ctx.restore(); return; }
      ctx.save(); ctx.fillStyle = `rgba(20,8,24,${.15 + .4 * u})`; ell(h.x, h.y, 5 + 10 * u, (5 + 10 * u) * .32); ctx.fill(); ctx.strokeStyle = `rgba(255,140,90,${.3 + .5 * u})`; ctx.lineWidth = 1.2; ell(h.x, h.y, 16, 5.4); ctx.stroke(); ctx.restore(); },
    ups(h, list, t) { const u = cl01(h.el / h.fall), f = h.landed ? 1 - cl01((h.el - h.fall - .4) / .4) : 1; if (f <= 0) return;
      const q = u * u, x = lerp(h.x0, h.x, u), y = lerp(h.y0, h.y, u), z = h.landed ? 0 : lerp(h.z0, 0, q);
      list.push([y, () => { ctx.save(); ctx.globalAlpha = f; ctx.translate(x, y - z); // the pinion: tumbling as it falls, then standing in the floor, quill up
        const ang = h.landed ? -Math.PI / 2 + h.sp * .25 : -Math.PI / 2 + Math.sin(h.el * 9 + h.sp * 3) * (1 - u) * 1.2 + (1 - u) * h.sp;
        ctx.scale(1.35, 1.35); pinion(0, 0, ang + Math.PI, 30, 6.4, false, DR.ember); glowAt(0, -30 * Math.sin(-ang) * .1, 14, EMBER, .5); ctx.restore(); }]); },
    box(h, box) { box(h.x, h.y, 0, 40, 220); },
  });
  Object.assign(BOSS_WIND, { w4rakes: 1.0, w4circle: .9, w4embers: .9, w4beam: 1.25, w4spit: .85, w4bite: 1.0, w4breath: .95 });

  // ---------------- THE MASK'S MOUTH: BEAM (mask): its mouth unseals and fills with light; a beam pours out of it onto the
  // lane you stand in and runs along it to the wall. Step out of the lane, or jump the beam as it runs under you ----------------
  const mouthAt = (e) => { const s = e.size; return [e.x + e.facing * 6 * s, e.y, e.z + 43 * s]; };
  const beamT = (e) => targets(e, () => { const A = ARENA(), sx = P.x - A.l > A.r - P.x ? A.l : A.r, d = Math.sign(P.x - sx) || 1, l = laneOf(P.y); // (it flies to the far end of your lane to pour it)
    return { d, l, sx, y: laneY(l), x0: sx + d * 40, x1: d > 0 ? rightWall() - 8 : leftWall() + 8 }; });
  TELL_FX.w4beam = (e, t, k) => { const T = beamT(e), lo = Math.min(T.x0, T.x1), hi = Math.max(T.x0, T.x1), hw = LH() * .55; ctx.save();
    ctx.fillStyle = tellCol(k, .9); rrect(lo, T.y - hw, hi - lo, hw * 2, hw * .8); ctx.fill(); ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.6; ctx.stroke();
    ctx.lineWidth = 2; for (let i = 0; i < 10; i++) { const q = cl01(k * 1.5 - i * .08), x = T.x0 + T.d * (20 + i * (hi - lo - 30) / 9); if (q <= 0) break; ctx.strokeStyle = `rgba(255,236,170,${.2 + .7 * q})`; ctx.beginPath(); ctx.moveTo(x - T.d * 4, T.y - 6); ctx.lineTo(x + T.d * 3, T.y); ctx.lineTo(x - T.d * 4, T.y + 6); ctx.stroke(); }
    const [mx, my, mz] = mouthAt(e); glowAt(mx, my - mz, 10 + 22 * k, SULF, .3 + .5 * k); ctx.restore(); };
  PLAN_FX.w4beam = (e) => {
    const T = beamT(e); e.w4T = null; sfx('charge', 2); openMask(e, 1); const RUN = .85, HOLD = .3;
    if (Math.abs(e.x - T.sx) > 30 || Math.abs(e.y - T.y) > 16) { smokePuff(e.x, e.y, e.z, 10); e.x = T.sx; e.y = T.y; e.z = Math.min(40, e.z); smokePuff(e.x, e.y, e.z, 10); } // (if it is not there yet, it steps through Shadow to it)
    act(e, 'beam', (h, dt, e) => {
      openMask(e, 1.9); e.facing = T.d;
      h.front = lerp(T.x0, T.x1, sm(cl01(h.el / RUN)));
      if (h.el - (h.sfxT ?? -1) > .22) { h.sfxT = h.el; sfx('whoosh'); }
      if (!h.hit && P.z < 32 && Math.abs(P.y - T.y) < LH() * .6 && (P.x - h.front) * T.d < 8 && (P.x - T.x0) * T.d > -10) { h.hit = true; hitP(Math.round(edmg(e) * .9), h.front - T.d * 10, true); }
      if (Math.random() < .7) burst(h.front, T.y, 3, ['#FFF0C0', '#E8C8FF', '#FFFFFF'], 2, 'spark', T.d);
      if (h.el > RUN + HOLD) { e.w4openT = 0; openMask(e, 1.9); recover(e, 1.9); return true; } // spent, its mouth still hanging open: your opening
      return false;
    }, { uy: T.y + 1 }).up = (h, t) => { const e = h.e, [mx, my, mz] = mouthAt(e), fx = h.front ?? T.x0, fy = T.y, sx = mx, sy = my - mz, on = cl01(h.el / .08);
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      const fl = 1 + .15 * Math.sin(t * 50);
      for (const [w, c] of [[30 * fl, 'rgba(150,110,255,.3)'], [16 * fl, 'rgba(230,200,255,.65)'], [6, 'rgba(255,255,240,.95)']]) { ctx.strokeStyle = c; ctx.lineWidth = w * on; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(lerp(sx, fx, .3), lerp(sy, fy, .9), fx, fy - 4); ctx.lineTo(T.x0 + (fx - T.x0) * .02, fy - 2); ctx.stroke(); }
      glowAt(fx, fy - 6, 34, SULF, .6); glowAt(sx, sy, 20, SULF, .6); ctx.restore();
      ctx.save(); ctx.fillStyle = 'rgba(40,20,60,.35)'; ctx.fillRect(Math.min(T.x0, fx), fy - 3, Math.abs(fx - T.x0), 6); ctx.restore(); }; // (the scorch down the lane)
  };
  // ---------------- SPIT (mask): it opens its mouth and spits three globs of the Abyss at you, one after another, each to
  // the mark that opens under you when it spits ----------------
  TELL_FX.w4spit = (e, t, k) => { const [mx, my, mz] = mouthAt(e); ctx.save(); glowAt(mx, my - mz, 8 + 14 * k, '170,120,255', .3 + .4 * k); ctx.strokeStyle = tellLine(k * .6); ctx.lineWidth = 1.2; ell(P.x, P.y, 26, 9); ctx.stroke(); ctx.restore(); };
  PLAN_FX.w4spit = (e) => {
    e.w4T = null; openMask(e, 1);
    act(e, 'spit', (h, dt, e) => {
      openMask(e, 1.8); e.facing = Math.sign(P.x - e.x) || e.facing;
      const n = Math.floor(h.el / .32);
      if (n < 3 && h.n !== n) { h.n = n; sfx('shoot'); const [mx, my, mz] = mouthAt(e), lead = n === 1 ? (P.vx || 0) * .4 : 0;
        hazards.push({ kind: 'w4glob', x0: mx, y0: my, z0: mz, x: xClamp(P.x + lead), y: yClamp(P.y + (n === 2 ? rand(-14, 14) : 0)), el: 0, fly: .72, t: 9, max: 9, dmg: Math.round(edmg(e) * .7) }); }
      if (h.el > 1.05) { e.w4openT = 0; openMask(e, 1.8); recover(e, 1.4); return true; }
      return false;
    });
  };
  reg('w4glob', {
    update(h, dt) { h.el += dt; if (h.el >= h.fly && !h.landed) { h.landed = 1; sfx('hit-goo', .6); burst(h.x, h.y, 3, ['#2A1238', '#B890FF', '#FFE8A0'], 10, 'goo', 0); if (inEll(P.x, P.y, h.x, h.y, 28) && P.z < 30) hitP(h.dmg, h.x, true); }
      if (h.el > h.fly + .9) h.t = -1; },
    draw(h, t) { const u = cl01(h.el / h.fly); ctx.save();
      if (!h.landed) { ctx.fillStyle = `rgba(230,70,80,${.12 + .3 * u})`; ell(h.x, h.y, 28, 9.5); ctx.fill(); ctx.strokeStyle = tellLine(u); ctx.lineWidth = 1.6; ell(h.x, h.y, 28 - 10 * u, (28 - 10 * u) / 3); ctx.stroke(); }
      else { const f = 1 - cl01((h.el - h.fly - .4) / .5); ctx.fillStyle = `rgba(42,18,56,${.7 * f})`; ell(h.x, h.y, 20, 6.5); ctx.fill(); ctx.strokeStyle = `rgba(184,144,255,${.6 * f})`; ctx.lineWidth = 1.2; ell(h.x, h.y, 20, 6.5); ctx.stroke(); }
      ctx.restore(); },
    ups(h, list, t) { if (h.landed) return; const u = cl01(h.el / h.fly), x = lerp(h.x0, h.x, u), y = lerp(h.y0, h.y, u), z = lerp(h.z0, 0, u) + Math.sin(u * Math.PI) * 60;
      list.push([y, () => { shadow(x, y, 6); const sy = y - z; ctx.save(); ctx.translate(x, sy); ctx.rotate(t * 6);
        smokeLobe(0, 0, 10, '#2A1238', 1); smokeLobe(3, -3, 5.5, '#4A2A70', .9); ctx.restore(); glowAt(x, sy, 20, '170,120,255', .55);
        ctx.fillStyle = C('#FFE8A0'); circle(x - 1, sy - 1, 1.6); ctx.fill(); }]); },
    box(h, box) { box((h.x0 + h.x) / 2, h.y, 0, Math.abs(h.x - h.x0) / 2 + 30, 200); },
  });
  // ---------------- BITE (mask): it rears up, its eyes flaring, and drops onto the ring under you mouth-first; if it misses,
  // its jaw is jammed in the floor for a moment, mouth agape ----------------
  const biteT = (e) => targets(e, () => ({ x: xClamp(P.x), y: yClamp(P.y) }));
  TELL_FX.w4bite = (e, t, k) => { const T = biteT(e); if (k < .7) { T.x += (xClamp(P.x) - T.x) * .08; T.y += (yClamp(P.y) - T.y) * .08; }
    ctx.save(); ctx.fillStyle = tellCol(k); ell(T.x, T.y, 44, 14); ctx.fill(); ctx.strokeStyle = k >= .7 ? `rgba(255,120,90,${.6 + .4 * Math.sin(t * 40)})` : tellLine(k); ctx.lineWidth = 2; ell(T.x, T.y, 44, 14); ctx.stroke();
    ctx.fillStyle = `rgba(236,228,210,${.4 + .5 * k})`; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, x = T.x + Math.cos(a) * 44, y = T.y + Math.sin(a) * 14, hh = 3 + 7 * k; poly([x - 2.4, y, x, y - hh, x + 2.4, y]); ctx.fill(); } ctx.restore(); };
  WIND_GO.w4bite = null;
  PLAN_FX.w4bite = (e) => {
    const T = Object.assign({}, biteT(e)); e.w4T = null; sfx('roar'); openMask(e, 1);
    const x0 = e.x, y0 = e.y, z0 = e.z, LUNGE = .26, STUCK = 2.0;
    act(e, 'bite', (h, dt, e) => {
      openMask(e, .6);
      if (h.el < LUNGE) { const q = h.el / LUNGE; e.x = lerp(x0, T.x - e.facing * 8, q); e.y = lerp(y0, T.y, q); e.z = lerp(z0 + 30, 0, q * q); e.w4pose = { tilt: lerp(-.35, .4, q) }; return false; }
      if (!h.snap) { h.snap = 1; sfx('crunch'); shakeMag = Math.max(shakeMag, 10); hitstop = Math.max(hitstop, .06); burst(T.x, T.y, 4, ['#2A1A36', '#ECE4D2', '#FFFFFF'], 18, 'rock', 0, true);
        fx.push({ kind: 'ring', x: T.x, y: T.y, z: 2, t: .35, max: .35, r: 60, col: '#ECE4D2', flat: 1 }); if (inEll(P.x, P.y, T.x, T.y, 46) && P.z < 40) { h.hit = 1; hitP(Math.round(edmg(e) * 1.05), T.x, true); } }
      const s = h.el - LUNGE; e.z = 0; e.w4pose = { tilt: .4 + Math.sin(s * 40) * .03 * (1 - s / STUCK) }; e.x = T.x - e.facing * 8 + Math.sin(s * 37) * 1.2;
      if (s < STUCK) { openMask(e, 1); if (Math.random() < .2) dust(e.x, e.y, 1); return false; }
      e.w4openT = 0; openMask(e, .5); e.w4pose = null; recover(e, .7); return true; // it wrenches its jaw free
    }).draw = (h, t) => { if (!h.snap) return; const f = 1 - cl01((h.el - LUNGE - STUCK) / .6); if (f <= 0) return; // the floor cracked round its jaw
      ctx.save(); ctx.strokeStyle = `rgba(14,6,18,${.75 * f})`; ctx.lineWidth = 1.8; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + .3, L = 30 + (i * 17) % 22; let x = T.x, y = T.y; ctx.moveTo(x, y); for (let j = 1; j <= 3; j++) { x = T.x + Math.cos(a + Math.sin(i * 3 + j) * .25) * L * j / 3; y = T.y + Math.sin(a + Math.sin(i * 3 + j) * .25) * L * j / 3 / 3.1; ctx.lineTo(x, y); } }
      ctx.stroke(); ctx.strokeStyle = `rgba(255,170,90,${.35 * f})`; ctx.lineWidth = .8; ctx.stroke(); ctx.restore(); };
  };
  // ---------------- THE BREATH (mask, when you crowd it): it draws in, and blows you away from it ----------------
  TELL_FX.w4breath = (e, t, k) => { ctx.save(); const R = 150; ctx.strokeStyle = `rgba(220,210,255,${.3 + .5 * k})`; ctx.lineWidth = 1.8; ell(e.x, e.y, R * (1.2 - .2 * k), R * (1.2 - .2 * k) / 3.1); ctx.stroke();
    ctx.fillStyle = `rgba(200,190,255,${.08 + .16 * k})`; ell(e.x, e.y, R, R / 3.1); ctx.fill();
    for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + t * .8, r = R * (1 - ((t * 1.6 + i * .1) % 1)); ctx.strokeStyle = `rgba(230,220,255,${.45 * k})`; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * r, e.y + Math.sin(a) * r / 3.1); ctx.lineTo(e.x + Math.cos(a) * (r - 14), e.y + Math.sin(a) * (r - 14) / 3.1); ctx.stroke(); } // the air drawn in
    ctx.restore(); };
  PLAN_FX.w4breath = (e) => {
    e.w4T = null; sfx('roar'); shakeMag = Math.max(shakeMag, 6);
    act(e, 'breath', (h, dt, e) => {
      const d = Math.hypot(P.x - e.x, (P.y - e.y) * 3.1);
      if (d < 190 && P.state !== 'dead' && P.state !== 'dodge') { const f = 1 - d / 190, dir = Math.sign(P.x - e.x) || -e.facing; P.x = xClamp(P.x + dir * 560 * f * dt); P.y = yClamp(P.y + Math.sign(P.y - e.y) * 60 * f * dt); }
      if (!h.hit && d < 150 && P.z < 60) { h.hit = 1; hitP(Math.round(edmg(e) * .4), e.x, true); }
      if (Math.random() < .9) { const a = rand(0, TAU); parts.push({ x: e.x + Math.cos(a) * 30, y: e.y + Math.sin(a) * 10, z: rand(10, 60), vx: Math.cos(a) * rand(280, 420), vy: Math.sin(a) * 40, vz: 0, life: .4, max: .4, col: 'rgba(225,215,255,.6)', size: rand(2, 3.4), shape: 'streak', rot: 0, vr: 0 }); }
      if (h.el > .55) { recover(e, .8); return true; }
      return false;
    }).draw = (h, t) => { const k = cl01(h.el / .55); ctx.save(); ctx.strokeStyle = `rgba(230,220,255,${.7 * (1 - k)})`; ctx.lineWidth = 3; ell(h.e.x, h.e.y, 40 + 170 * k, (40 + 170 * k) / 3.1); ctx.stroke(); ctx.restore(); };
  };

  // ======================================================================================================
  // THE RULES OF THE PLACES
  // ======================================================================================================
  // every area of this world paints its upright attack effects in depth with the figures
  function hzBoxes(box) { for (const h of hazards) if (HZ[h.kind] && HZ[h.kind].box) HZ[h.kind].box(h, box); }
  function hzList(list, t) { for (const h of hazards) if (HZ[h.kind] && HZ[h.kind].ups && h.t > -.4) HZ[h.kind].ups(h, list, t); }
  MECH_FX.w4road = { start() {}, update() {}, boxes(m, box) { hzBoxes(box); }, list(m, list, t) { hzList(list, t); } };

  // ---------------- THE THELBANE SPIRES: the Abyss breathes ----------------
  // Every few seconds the Abyss draws a breath. While it INHALES, the weight goes out of everything: the light enemies are
  // lifted helpless off their feet to be juggled at leisure, and your own jumps go high. Then it EXHALES and everything
  // still in the air is slammed down: enemies take damage from the fall, and if you are up there too you come down like
  // a hammer, with a shockwave that hits everyone around where you land. The heavy ones (brutes, Borel) never leave the ground.
  const ROSTER = ['chknight', 'chadept', 'chhound', 'cheye', 'chmoth', 'chbrute', 'chknight', 'chhound', 'chadept', 'cheye'];
  function chaosRoster() { // a different third wave every time: six drawn from the Courts, one of them armored, and Borel among them
    const pool = ROSTER.slice().sort(() => Math.random() - .5).slice(0, 6), el = pool.findIndex(k => k !== 'cheye' && k !== 'chmoth');
    if (el >= 0) pool[el] += '*';
    pool.splice(2, 0, 'chborel'); return pool;
  }
  const heavy = (e) => e.boss || e.def.move === 'fly' || (e.def.poise || 0) >= 3 || e.dead;
  MECH_FX.w4breath = {
    start(m) {
      if (stage.waves[0]) stage.waves[0] = chaosRoster();
      m.phase = 'calm'; m.t = 4; m.k = 0; m.debris = []; m.pslam = false;
    },
    update(m, dt) {
      for (const e of enemies) if (e.type === 'chborel' && !e.w4intro && !e.dead) { e.w4intro = 1; banner(e.def.name, 'MASTER OF SWORDS', 2.2); }
      if (stillT > 0) return;
      m.t -= dt;
      if (m.t <= 0) {
        if (m.phase === 'calm') { m.phase = 'warn'; m.t = 1.3; floatText(P.x, P.y, 110, 'THE ABYSS INHALES', '#D8B8FF', 16); sfx('charge', 1);
          m.debris = [...Array(26)].map((_, i) => ({ x: camX + rand(10, VW - 10), y: rand(FLOOR_TOP + 6, FLOOR_BOT), z: 0, vz: 0, s: rand(1.6, 4), r: rand(0, 6), kind: i % 3 })); }
        else if (m.phase === 'warn') { m.phase = 'rise'; m.t = 2.6; shakeMag = Math.max(shakeMag, 4);
          for (const e of enemies) if (!heavy(e)) { e.state = 'hurt'; e.t = .5; e.plan = null; e.air = true; e.vz = rand(150, 210); e.vx = rand(-30, 30); e.spin = rand(-1.5, 1.5); e.w4float = 1; e.w4peak = 0; } }
        else if (m.phase === 'rise') { m.phase = 'calm'; m.t = rand(5.5, 7); floatText(P.x, P.y, 110, '...AND EXHALES', '#FFC890', 16); shakeMag = 10; sfx('slam'); flashT = Math.max(flashT, .06);
          for (const e of enemies) if (e.w4float && !e.dead && e.z > 4) { e.vz = -700; e.air = true; }
          if (P.z > 18 && P.state !== 'dead') { P.vz = -760; m.pslam = true; }
          for (const d of m.debris) d.vz = -600; }
      }
      m.k += ((m.phase === 'rise' ? 1 : 0) - m.k) * Math.min(1, dt * 3);
      if (m.phase === 'rise') { // the weight goes out of the world
        if (P.z > 0 || P.vz > 0) P.vz += GRAV * dt * .66;
        for (const e of enemies) if (e.w4float && !e.dead && e.air) { e.vz += GRAV * dt * .9; if (e.z > 120) e.vz = Math.min(e.vz, 0); e.w4peak = Math.max(e.w4peak, e.z); if (e.state === 'hurt') e.t = Math.max(e.t, .2); }
      }
      for (const e of enemies) if (e.w4float && (e.z <= 0 || e.dead) && m.phase !== 'rise') { // the landing
        if (!e.dead && e.w4peak > 12) { const dmg = Math.round(10 + e.w4peak * .14); strike(e, dmg, Math.sign(e.x - P.x) || 1, { dmg, kb: 40, power: 2, trump: 1 }); burst(e.x, e.y, 4, ['#2A1A36', '#D8C8B0'], 10, 'rock', 0); }
        e.w4float = 0;
      }
      if (m.pslam && P.z <= 0) { // the prince comes down like a hammer
        m.pslam = false; shakeMag = 12; sfx('slam'); hitstop = Math.max(hitstop, .08);
        fx.push({ kind: 'ring', x: P.x, y: P.y, z: 2, t: .45, max: .45, r: 120, col: '#E8C8FF', flat: 1 }); burst(P.x, P.y, 4, ['#E8C8FF', '#FFFFFF', '#8A6ACF'], 22, 'rock', 0, true);
        for (const e of enemies) if (!e.dead && !e.boss && Math.hypot(e.x - P.x, (e.y - P.y) * 2) < 100 + e.hw && e.z < 40) strike(e, 16 * wMult(P.w), Math.sign(e.x - P.x) || P.facing, { dmg: 16, kb: 260, launch: 340, power: 2, trump: 1 });
      }
      for (const d of m.debris) { // pebbles and shards of glass lift off the floor, and come down hard
        if (m.phase === 'warn') d.z = Math.abs(Math.sin(m.t * 30 + d.r)) * 2;
        else if (m.phase === 'rise') { d.z += (30 + d.s * 14 - d.z) * dt * .8; d.r += dt * .6; }
        else { d.vz -= GRAV * dt; d.z = Math.max(0, d.z + d.vz * dt); }
      }
      if (m.phase === 'calm' && m.debris.length && m.debris.every(d => d.z <= 0)) m.debris = [];
    },
    boxes(m, box) { hzBoxes(box); for (const d of m.debris) box(d.x, d.y, d.z, d.s * 2 + 10, d.s * 2 + 10); }, // (each piece its own small box: the ink work stays on the pieces, not the whole floor)
    list(m, list, t) {
      hzList(list, t);
      for (const d of m.debris) list.push([d.y, () => { const y = d.y - d.z; shadow(d.x, d.y, d.s * (1 - Math.min(.7, d.z / 120)));
        ctx.save(); ctx.translate(d.x, y); ctx.rotate(d.r);
        if (d.kind === 0) fillPoly([-d.s, d.s * .4, -d.s * .3, -d.s, d.s, -d.s * .2, d.s * .5, d.s * .8], '#1E1428', .8);
        else if (d.kind === 1) fillPoly([-d.s * .5, d.s, 0, -d.s * 1.6, d.s * .5, d.s], '#4A3A62', .8);
        else fillPoly([-d.s, 0, 0, -d.s * .8, d.s, 0, 0, d.s * .8], '#D8CCB4', .8);
        ctx.restore(); }]);
      if (m.k > .02) list.push([FLOOR_TOP - 1, () => onMain(() => { // the inhaled air: a violet haze streaming upward
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = m.k * .5;
        for (let i = 0; i < 7; i++) { const x = camX + ((i * 97 + 30) % VW), y = FLOOR_BOT - ((t * 50 + i * 41) % 150); const g = ctx.createLinearGradient(0, y - 40, 0, y + 40); g.addColorStop(0, 'rgba(170,120,230,0)'); g.addColorStop(.5, 'rgba(170,120,230,.25)'); g.addColorStop(1, 'rgba(170,120,230,0)'); ctx.fillStyle = g; ctx.fillRect(x - 3, y - 40, 6, 80); }
        ctx.restore(); })]);
    },
  };

  // ======================================================================================================
  // THE MASK'S FLIGHT ATTACKS: a dive through you, a ring of masks closing in, and the Mask splitting into three
  // ======================================================================================================
  Object.assign(BOSS_WIND, { w4slash: 1.05, w4ring: 1.0, w4split: 1.15 });
  // a dive-line: from where it starts, down through the point it marks (your feet) and out past it, lowest where it marked
  function diveLine(x0, y0, z0, tx, ty, over = 210) {
    const A = ARENA(); let dx = tx - x0, dy = (ty - y0) * 3; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const x1 = clamp(tx + dx * over, A.l - 30, A.r + 30), y1 = clamp(ty + dy * over / 3, A.top, A.bot);
    const d1 = Math.hypot(tx - x0, (ty - y0) * 3), d2 = Math.hypot(x1 - tx, (y1 - ty) * 3);
    return { x0, y0, z0, tx, ty, x1, y1, uT: clamp(d1 / Math.max(1, d1 + d2), .3, .8) };
  }
  function diveAt(L, u) {
    if (u < L.uT) { const q = u / L.uT; return [lerp(L.x0, L.tx, q), lerp(L.y0, L.ty, q), lerp(L.z0, 12, sm(q))]; }
    const q = (u - L.uT) / (1 - L.uT); return [lerp(L.tx, L.x1, q), lerp(L.ty, L.y1, q), lerp(12, 46, sm(q))];
  }
  // did the stretch it flew this frame (a -> b, at height z) pass through him?
  function diveHits(ax, ay, bx, by, z) {
    if (P.z > z + 50 || P.state === 'dead') return false;
    const px = P.x - ax, py = (P.y - ay) * 3.1, vx = bx - ax, vy = (by - ay) * 3.1, L2 = vx * vx + vy * vy, u = L2 > 0 ? clamp((px * vx + py * vy) / L2, 0, 1) : 0;
    return Math.hypot(px - vx * u, py - vy * u) < 30;
  }
  // its tell on the floor: the band it will fly along, chevrons running down it, a slash-mark where it will be lowest
  function diveTell(L, k, t) {
    const ang = Math.atan2(L.y1 - L.y0, L.x1 - L.x0), nx = -Math.sin(ang), ny = Math.cos(ang), hw = 15, len = Math.hypot(L.x1 - L.x0, L.y1 - L.y0);
    ctx.save(); ctx.fillStyle = tellCol(k, .9); poly([L.x0 + nx * hw, L.y0 + ny * hw, L.x1 + nx * hw, L.y1 + ny * hw, L.x1 - nx * hw, L.y1 - ny * hw, L.x0 - nx * hw, L.y0 - ny * hw]); ctx.fill();
    ctx.strokeStyle = tellLine(k); ctx.lineWidth = 1.4; ctx.stroke();
    ctx.lineWidth = 2; const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let i = 0; i < 9; i++) { const q = cl01(k * 1.5 - i * .09); if (q <= 0) break; const x = L.x0 + ca * len * (.08 + i * .1), y = L.y0 + sa * len * (.08 + i * .1);
      ctx.strokeStyle = `rgba(230,200,255,${.2 + .7 * q})`; ctx.beginPath(); ctx.moveTo(x - ca * 5 + nx * 7, y - sa * 5 + ny * 7); ctx.lineTo(x + ca * 3, y + sa * 3); ctx.lineTo(x - ca * 5 - nx * 7, y - sa * 5 - ny * 7); ctx.stroke(); }
    const pu = k > .7 ? .6 + .4 * Math.sin(t * 40) : .5 + .4 * k; // where it comes lowest: a crossed slash, flashing as it is about to go
    ctx.strokeStyle = `rgba(255,150,120,${pu})`; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(L.tx - 16, L.ty - 6); ctx.lineTo(L.tx + 16, L.ty + 6); ctx.moveTo(L.tx - 16, L.ty + 6); ctx.lineTo(L.tx + 16, L.ty - 6); ctx.stroke();
    ell(L.tx, L.ty, 30, 10); ctx.stroke(); ctx.restore();
  }
  // the light of its passing: a crescent of violet and gold along the last stretch of its flight
  function slashTrail(tr, t) {
    if (tr.length < 2) return; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [w, c] of [[20, 'rgba(150,100,255,.22)'], [9, 'rgba(230,200,255,.5)'], [3, 'rgba(255,246,220,.9)']]) {
      ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); tr.forEach((p, i) => { const y = p[1] - p[2] - 46 - Math.sin(i / (tr.length - 1) * Math.PI) * 10; i ? ctx.lineTo(p[0], y) : ctx.moveTo(p[0], y); }); ctx.stroke(); }
    ctx.restore();
  }
  // DIVE-THROUGH (mask): it marks a line through you and dives along it, low and fast, its veil streaming; then it wheels,
  // marks a second line through where you are now, and comes again. Step off the line (or jump it) each time. Between the
  // two it hangs solid for a moment, and after the second it is spent at the far end
  const slashT = (e) => targets(e, () => { const A = ARENA(), s = Math.sign(e.x - P.x) || 1; let sx = clamp(P.x + s * 250, A.l, A.r); if (Math.abs(sx - P.x) < 160) sx = clamp(P.x - s * 250, A.l, A.r);
    const sy = clamp(P.y + rand(-44, 44), A.top, A.bot); return diveLine(sx, sy, Math.min(92, mzCap(sy)), xClamp(P.x), yClamp(P.y)); });
  TELL_FX.w4slash = (e, t, k) => diveTell(slashT(e), k, t);
  PLAN_FX.w4slash = (e) => {
    const L0 = slashT(e); e.w4T = null; const RUN = .34, AIM = .55;
    if (Math.hypot(e.x - L0.x0, (e.y - L0.y0) * 3) > 40) { smokePuff(e.x, e.y, e.z, 10); e.x = L0.x0; e.y = L0.y0; e.z = L0.z0; smokePuff(e.x, e.y, e.z, 10); }
    bsx(e, 'slash', 'swing');
    const H = act(e, 'slash', (h, dt, e) => {
      if (h.s < RUN) { // on the dive
        h.s += dt; const u = cl01(h.s / RUN), [x, y, z] = diveAt(h.L, u);
        if (!h.hit && diveHits(h.px, h.py, x, y, z)) { h.hit = true; hitP(Math.round(edmg(e) * .95), x - Math.sign(h.L.x1 - h.L.x0) * 20, true); }
        h.px = x; h.py = y; e.x = x; e.y = y; e.z = z; e.facing = Math.sign(h.L.x1 - h.L.x0) || e.facing; e.w4pose = { tilt: .3 };
        h.tr.push([x, y, z]); if (h.tr.length > 9) h.tr.shift(); if (Math.random() < .6) smokePuff(x, y, z + 10, 1);
        if (u >= 1) { if (h.pass >= 1) { e.w4pose = null; recover(e, SPENT); return true; } h.aim = 0; h.L2 = null; }
        return false;
      }
      // between the dives: it wheels round, solid for a beat, marks a line through where you are now, and comes again
      if (h.tr.length) h.tr.shift(); e.w4pose = null;
      if (!h.L2) { const tz = Math.min(80, mzCap(e.y)); h.L2 = diveLine(e.x, e.y, tz, xClamp(P.x), yClamp(P.y)); sfx('growl'); }
      h.aim += dt; openMask(e, .12); e.z += (h.L2.z0 - e.z) * Math.min(1, dt * 6); e.facing = Math.sign(P.x - e.x) || e.facing;
      if (h.aim >= AIM) { h.L = h.L2; h.L2 = null; h.pass++; h.s = 0; h.hit = false; h.px = e.x; h.py = e.y; h.L.x0 = e.x; h.L.y0 = e.y; h.L.z0 = e.z; bsx(e, 'slash', 'swing'); }
      return false;
    }, { L: L0, s: 0, pass: 0, px: L0.x0, py: L0.y0, tr: [] });
    H.draw = (h, t) => { if (h.L2) diveTell(h.L2, cl01(h.aim / AIM), t); };
    H.up = (h, t) => slashTrail(h.tr, t); H.uy = FLOOR_BOT;
  };
  // A RING OF MASKS (mask): masks open their eyes in a ring all round you, a gap left in it where two are missing; the ring
  // turns slowly and closes in. Get out through the gap before it reaches you, or jump it as it passes. It hangs high over
  // the ring the while, and comes down spent when they meet
  const RING_N = 12, RING_GAP = 2, RING_R = 215, RING_APP = .5, RING_CLOSE = 1.5;
  const ringT = (e) => targets(e, () => ({ gap: rand(0, TAU) }));
  const ringAng = (h, i) => h.gap + h.spin + (i + RING_GAP / 2 + .5) / RING_N * TAU; // (the gap is centred on h.gap + h.spin)
  const inRingGap = (h, a) => { let d = (a - (h.gap + h.spin)) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return Math.abs(d) < (RING_GAP + .2) / RING_N * Math.PI; };
  function ringPath(cx, cy, r, gapA, k) { // the ring on the floor, broken where the gap is, and the gap lit as the way out
    const gw = (RING_GAP + .2) / RING_N * Math.PI;
    ctx.strokeStyle = tellLine(k); ctx.lineWidth = 2; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.ellipse(cx, cy, r, r / 3.1, 0, gapA + gw, gapA - gw + TAU); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle = `rgba(140,240,190,${.4 + .5 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, r, r / 3.1, 0, gapA - gw, gapA + gw); ctx.stroke();
    const gx = cx + Math.cos(gapA) * r, gy = cy + Math.sin(gapA) * r / 3.1; ctx.fillStyle = `rgba(140,240,190,${.3 + .5 * k})`;
    for (let i = 0; i < 3; i++) { const q = i * 14 + 8, x = gx + Math.cos(gapA) * q, y = gy + Math.sin(gapA) * q / 3.1, a = gapA; poly([x + Math.cos(a) * 5, y + Math.sin(a) * 5 / 3.1, x + Math.cos(a + 2.4) * 5, y + Math.sin(a + 2.4) * 5 / 3.1, x + Math.cos(a - 2.4) * 5, y + Math.sin(a - 2.4) * 5 / 3.1]); ctx.fill(); } // chevrons pointing out
  }
  TELL_FX.w4ring = (e, t, k) => { const T = ringT(e), cx = xClamp(P.x), cy = yClamp(P.y); ctx.save(); ctx.fillStyle = tellCol(k, .5); ell(cx, cy, RING_R, RING_R / 3.1); ctx.fill(); ringPath(cx, cy, RING_R, T.gap, k); ctx.restore(); };
  PLAN_FX.w4ring = (e) => {
    const T = ringT(e); e.w4T = null; sfx('charge', 2); e.w4halo = 0;
    hazards.push({ kind: 'w4ring', e, cx: xClamp(P.x), cy: yClamp(P.y), gap: T.gap, spin: 0, r: RING_R, el: 0, dmg: Math.round(edmg(e) * .9), t: 9, max: 9 });
    act(e, 'ring', (h, dt, e) => { e.z += (Math.min(150, mzCap(e.y)) - e.z) * Math.min(1, dt * 3); if (h.el > RING_APP + RING_CLOSE + .15) { recover(e, SPENT); return true; } return false; });
  };
  reg('w4ring', {
    update(h, dt) { h.el += dt; h.spin += dt * .35;
      if (h.el > RING_APP) { const q = cl01((h.el - RING_APP) / RING_CLOSE); h.r = RING_R * (1 - Math.pow(q, 1.5)); }
      const dx = P.x - h.cx, dy = (P.y - h.cy) * 3.1, d = Math.hypot(dx, dy);
      if (!h.hit && h.el > RING_APP && P.z < 34 && Math.abs(d - h.r) < 16 && !inRingGap(h, Math.atan2(dy, dx))) { h.hit = true; hitP(h.dmg, h.cx, true); }
      if (h.el >= RING_APP + RING_CLOSE && !h.crash) { h.crash = 1; sfx('slam'); shakeMag = Math.max(shakeMag, 8); hitstop = Math.max(hitstop, .04);
        burst(h.cx, h.cy, 20, ['#ECE4D2', '#E6C676', '#FFFFFF'], 22, 'rock', 0, true); fx.push({ kind: 'ring', x: h.cx, y: h.cy, z: 4, t: .4, max: .4, r: 70, col: '#F6DC92', flat: 1 });
        if (!h.hit && d < 40 && P.z < 40) { h.hit = true; hitP(h.dmg, h.cx, true); } }
      if (h.el > RING_APP + RING_CLOSE + .2) h.t = -1; },
    draw(h, t) { if (h.crash) return; const k = h.el < RING_APP ? h.el / RING_APP : 1; ctx.save(); ringPath(h.cx, h.cy, h.r, h.gap + h.spin, k);
      ctx.fillStyle = 'rgba(20,8,24,.35)'; for (let i = 0; i < RING_N - RING_GAP; i++) { const a = ringAng(h, i); ell(h.cx + Math.cos(a) * h.r, h.cy + Math.sin(a) * h.r / 3.1, 9, 3); ctx.fill(); } ctx.restore(); },
    ups(h, list, t) { if (h.crash) return; const ap = sm(cl01(h.el / RING_APP));
      for (let i = 0; i < RING_N - RING_GAP; i++) { const a = ringAng(h, i), x = h.cx + Math.cos(a) * h.r, y = h.cy + Math.sin(a) * h.r / 3.1, z = 22 + Math.sin(t * 3 + i) * 3;
        list.push([y, () => { ctx.save(); ctx.globalAlpha *= ap; miniFace(x, y - z, 14 * (.5 + .5 * ap), i % 2 ? -1 : 1, Math.cos(a) * -.3); glowAt(x, y - z, 16, i % 2 ? '180,200,255' : SULF, .3 * ap); ctx.restore(); }]); } },
    box(h, box) { box(h.cx, h.cy, 0, h.r + 20, 80); },
  });
  // THE MASK DIVIDED (mask): cracks run over its face and it splits into three, the three scattering round you and changing
  // places twice like a shell game; then each in turn marks a line through you and dives along it. Only one of them is
  // the Mask: its eyes follow you and it casts a shadow, and while they shuffle it is solid; strike it and the others
  // shatter and it reels, spent. The decoys' eyes are empty; one blow breaks a decoy. The Mask itself dives last
  const SPLIT = { gather: .45, sh1: .95, sh2: 1.6, shd: .45, strike: 2.3, gap: .45, aim: .34, run: .3 };
  const splitT = (e) => targets(e, () => { const A = ARENA(), ys = [A.bot, A.mid + 6, A.bot - 14].sort(() => Math.random() - .5), slots = []; // (spread right across the arena: they are big)
    for (let i = 0; i < 3; i++) slots.push([lerp(A.l + 20, A.r - 20, i / 2), ys[i]]);
    return { slots, real: Math.floor(Math.random() * 3) }; });
  TELL_FX.w4split = (e, t, k) => { if (k < .45) return; const T = splitT(e), q = (k - .45) / .55; ctx.save(); ctx.strokeStyle = `rgba(220,200,255,${.25 + .5 * q})`; ctx.lineWidth = 1.4; ctx.setLineDash([4, 5]);
    for (const [x, y] of T.slots) { ell(x, y, 22 + 6 * q, 7 + 2 * q); ctx.stroke(); } ctx.setLineDash([]); ctx.restore(); };
  const fakeMask = (e) => ({ x: e.x, y: e.y, z: e.z, facing: e.facing, size: e.size, phase: 3, state: 'idle', w4open: 1, w4decoy: 1, w4halo: 1, w4crack: .45, dead: false, w4hl: false, w4shift: 0, hp: 1, maxHp: 1, def: e.def });
  function moverAt(m, el) { // where one of the three is, gliding between the places of the shell game
    const zt = (y) => Math.min(66, mzCap(y));
    if (el >= m.t1) return [m.to[0], m.to[1], zt(m.to[1]) + Math.sin(el * 2.4 + m.ph) * 5];
    const q = sm(cl01((el - m.t0) / (m.t1 - m.t0))), y = lerp(m.from[1], m.to[1], q); return [lerp(m.from[0], m.to[0], q), y, Math.min(lerp(m.from[2], zt(m.to[1]), q) + Math.sin(q * Math.PI) * 30, mzCap(y) + 6)];
  }
  function shatterDecoy(d, quiet) {
    if (!d.live) return; d.live = false; d.t = -1;
    burst(d.x, d.y, d.z + 60, ['#ECE4D2', '#A69E90', '#E6C676', '#FFFFFF'], 18, 'rock', 0, true); smokePuff(d.x, d.y, d.z + 20, 8);
    fx.push({ kind: 'ring', x: d.x, y: d.y, z: d.z + 60, t: .3, max: .3, r: 50, col: '#ECE4D2' }); if (!quiet) { bsx(d.e, 'shatter', 'crunch'); shakeMag = Math.max(shakeMag, 3); hitstop = Math.max(hitstop, .03); }
  }
  PLAN_FX.w4split = (e) => {
    const T = splitT(e), S = SPLIT; e.w4T = null; bsx(e, 'split', 'charge'); shakeMag = Math.max(shakeMag, 5);
    burst(e.x, e.y, e.z + 64, ['#ECE4D2', '#F6DC92', '#FFFFFF'], 14, 'spark', 0, true);
    const all = [], order = [0, 1, 2].filter(i => i !== T.real).concat([T.real]);
    for (let i = 0; i < 3; i++) { const real = i === T.real, m = { real, slot: i, from: [e.x, e.y, e.z], to: T.slots[i], t0: 0, t1: S.gather, ph: i * 2.1, x: e.x, y: e.y, z: e.z, di: order.indexOf(i) };
      if (!real) { Object.assign(m, { kind: 'w4decoy', e, live: true, t: 99, max: 99, s: e.size, fe: fakeMask(e), f: e.facing }); hazards.push(m); }
      all.push(m); }
    const shuffle = (el) => { for (const m of all) { m.from = [m.x, m.y, m.z]; m.slot = (m.slot + 1) % 3; m.to = T.slots[m.slot]; m.t0 = el; m.t1 = el + S.shd; } sfx('whoosh'); };
    const H = act(e, 'split', (h, dt, e) => {
      const el = h.el;
      if (!h.s1 && el >= S.sh1) { h.s1 = 1; shuffle(el); }
      if (!h.s2 && el >= S.sh2) { h.s2 = 1; shuffle(el); }
      const shuf = el >= S.gather && el < S.strike;
      if (shuf) openMask(e, .12); // while they shuffle the Mask itself is solid: find it and strike it
      if (shuf && (e.w4hitN || 0) > h.hit0) { // found: the decoys shatter and it reels, spent
        for (const m of all) if (!m.real) shatterDecoy(m);
        floatText(e.x, e.y, e.z + e.hh + 30, 'FOUND!', '#FFE08A', 16); sfx('crunch'); shakeMag = Math.max(shakeMag, 6);
        e.w4pose = null; recover(e, SPENT + .5); openMask(e, SPENT + .5); return true;
      }
      for (const m of all) {
        if (!m.real && !m.live) continue;
        const at = S.strike + m.di * S.gap;
        let p;
        if (el < at) p = moverAt(m, el);
        else { // its turn: mark a line through you, then dive along it
          if (!m.L) { m.L = diveLine(m.x, m.y, m.z, xClamp(P.x), yClamp(P.y), 170); m.px = m.x; m.py = m.y; sfx('growl'); }
          const u = cl01((el - at - S.aim) / S.run);
          if (el - at < S.aim) p = [m.x, m.y, m.z + (m.L.z0 + 10 - m.z) * Math.min(1, dt * 5)];
          else { p = diveAt(m.L, u); if (!m.sw) { m.sw = 1; bsx(e, 'slash', 'swing'); }
            if (!m.hit && diveHits(m.px, m.py, p[0], p[1], p[2])) { m.hit = true; hitP(Math.round(edmg(e) * .8), p[0], true); }
            m.px = p[0]; m.py = p[1]; m.tr = m.tr || []; m.tr.push(p); if (m.tr.length > 8) m.tr.shift(); }
          if (u >= 1) { if (!m.real) { shatterDecoy(m, true); smokePuff(p[0], p[1], p[2], 12); bsx(e, 'blink', 'whoosh'); continue; } // a decoy, its dive done, goes to smoke
            e.x = p[0]; e.y = p[1]; e.z = p[2]; e.w4pose = null; recover(e, SPENT); return true; }
        }
        const [x, y, z] = p, vx = (x - m.x) / Math.max(dt, 1e-4), vy = (y - m.y) / Math.max(dt, 1e-4), vz = (z - m.z) / Math.max(dt, 1e-4); m.x = x; m.y = y; m.z = z;
        if (m.real) { e.x = x; e.y = y; e.z = z; e.facing = m.L && el - at >= S.aim ? Math.sign(m.L.x1 - m.L.x0) || e.facing : Math.sign(P.x - x) || e.facing; e.w4pose = m.L && el - at >= S.aim ? { tilt: .3 } : null; }
        else { const fe = m.fe, M = fe.w4mm || (fe.w4mm = { vx: 0, vy: 0, vz: 0 }), k = Math.min(1, dt * 10); if (Math.abs(vx) < 3000) { M.vx += (vx - M.vx) * k; M.vy += (vy - M.vy) * k; M.vz += (vz - M.vz) * k; }
          m.f = m.L && el - at >= S.aim ? Math.sign(m.L.x1 - m.L.x0) || m.f : Math.sign(P.x - x) || m.f; Object.assign(fe, { x, y, z, facing: m.f, w4pose: m.L && el - at >= S.aim ? { tilt: .3 } : null }); }
      }
      if (el > S.strike + 3 * S.gap + S.aim + S.run + .5) { recover(e, SPENT); return true; } // (a safety net)
      return false;
    }, { hit0: e.w4hitN || 0 });
    H.draw = (h, t) => { for (const m of all) if ((m.real || m.live) && m.L && h.el - (S.strike + m.di * S.gap) < S.aim) diveTell(m.L, cl01((h.el - S.strike - m.di * S.gap) / S.aim), t); };
    H.up = (h, t) => { for (const m of all) if (m.tr && (m.real || m.live)) slashTrail(m.tr, t); }; H.uy = FLOOR_BOT;
  };
  reg('w4decoy', {
    update(h, dt) { if (!h.live) { h.t = -1; return; } const e = h.e; if (!e || e.dead || e.state !== 'w4act' || e.w4a !== 'split') shatterDecoy(h, true); },
    ups(h, list, t) { if (!h.live) return; list.push([h.y, () => { const s = h.s; ctx.save(); ctx.translate(h.x, h.y - h.z); ctx.scale(h.f, 1); ctx.scale(s, s); if (h.e.cB) { h.fe.cB = h.e.cB; h.fe.cursed = h.e.cursed; } CREATURES.tyiga(h.fe, { t }); ctx.restore(); }]); }, // (corrupted, they wear its corruption too)
    box(h, box) { box(h.x, h.y, h.z, 60 * h.s, 130 * h.s); },
  });
  // a blow lands on a decoy as it would on a foe: one is enough to break it
  { const _dh = doHits; doHits = function () { const r = _dh.apply(this, arguments);
    if (P && P.move && boss && boss.def === BOSSES.tyiga) for (const h of hazards) if (h.kind === 'w4decoy' && h.live && h.t > 0) { const s = h.s, dn = 34 * s;
      if (inReach(P.move, h.x, h.y, h.z - dn, 42 * s, 84 * s + dn)) { shatterDecoy(h); floatText(h.x, h.y, h.z + 110, 'A DECOY', '#D8C8FF', 12); } }
    return r; }; }
  // ---------------- how the Mask is moving, for its veil and its afterimages ----------------
  function maskMotion(e, dt) {
    const M = e.w4mm || (e.w4mm = { px: e.x, py: e.y, pz: e.z, vx: 0, vy: 0, vz: 0, sp: 0, gt: 0 }); if (!(dt > 0)) return;
    let vx = (e.x - M.px) / dt, vy = (e.y - M.py) / dt, vz = (e.z - M.pz) / dt; M.px = e.x; M.py = e.y; M.pz = e.z;
    if (Math.abs(vx) > 3000 || Math.abs(vz) > 3000 || Math.abs(vy) > 1500) vx = vy = vz = 0; // (a step through Shadow, not a flight)
    const k = Math.min(1, dt * 10); M.vx += (vx - M.vx) * k; M.vy += (vy - M.vy) * k; M.vz += (vz - M.vz) * k; M.sp = Math.hypot(M.vx, M.vy * 2, M.vz);
    const T = e.w4tr || (e.w4tr = []); for (const g of T) g.l -= dt; while (T.length && T[0].l <= 0) T.shift();
    M.gt -= dt; if (M.sp > 330 && M.gt <= 0 && (e.w4vis ?? 1) > .5) { M.gt = .035; T.push({ x: e.x, y: e.y, z: e.z, f: e.facing, l: .3 }); if (T.length > 7) T.shift(); }
  }
  function maskTrail(e, g) { // one afterimage: its flat silhouette in violet light, fading
    const q = g.l / .3, far = Math.hypot(g.x - e.x, g.z - e.z); if (far < 26) return; ctx.save(); ctx.translate(g.x, g.y - g.z); ctx.scale(g.f * e.size, e.size); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= .2 * q * Math.min(1, far / 80) * (e.w4vis ?? 1);
    maskGhost(e.cB ? '170,40,80' : '130,90,220', 1); ctx.restore();
  }

  // ---------------- THE RIM OF THE ABYSS: the Ty'iga's shapes ----------------
  const FORM_BOX = { 1: [52, 68], 2: [44, 72], 3: [42, 84] }; // the wolf, the drake, the Mask
  // how the Drake is moving, for its drawing: its velocity and lean from where it was last frame (after its attacks have
  // moved it), the phase of its wingbeat (faster as it climbs or darts, stilled as it settles into a glide), the lag of its tail
  function drakeMotion(e, dt) {
    const M = e.w4m || (e.w4m = { px: e.x, py: e.y, pz: e.z, vx: 0, vy: 0, vz: 0, ax: 0, sp: 0, ph: 0, tl: 0, tw: 0, glide: 0 });
    if (!(dt > 0)) return;
    let vx = (e.x - M.px) / dt, vy = (e.y - M.py) / dt, vz = (e.z - M.pz) / dt; M.px = e.x; M.py = e.y; M.pz = e.z;
    if (Math.abs(vx) > 2500 || Math.abs(vz) > 2500 || Math.abs(vy) > 1500) vx = vy = vz = 0; // (a jump cut, not a flight)
    const k = Math.min(1, dt * 9), ax = (vx - M.vx) / dt;
    M.ax += (clamp(ax, -6000, 6000) - M.ax) * Math.min(1, dt * 5);
    M.vx += (vx - M.vx) * k; M.vy += (vy - M.vy) * k; M.vz += (vz - M.vz) * k; M.sp = Math.hypot(M.vx, M.vy * 2, M.vz);
    const glide = (e.w4low > 0 || e.w4dip) && e.state !== 'w4act' && !(e.w4daze > 0);
    M.glide += ((glide ? 1 : 0) - M.glide) * Math.min(1, dt * 4);
    const hz = 1.6 + (M.vz > 40 ? 1.5 : 0) + Math.min(1.6, M.sp / 300);
    M.ph += dt * TAU * hz * (1 - .85 * M.glide);
    M.tl += (M.vz - M.tl) * Math.min(1, dt * 2.5); M.tw += dt * (2.4 + M.sp / 180);
  }
  MECH_FX.w4rim = {
    start(m) { m.ph = 1; },
    update(m, dt) {
      const e = boss && boss.def === BOSSES.tyiga ? boss : null; if (!e) return;
      if (e.phase !== m.ph) { e.w4from = m.ph; m.ph = e.phase; e.w4shift = 1; smokePuff(e.x, e.y, 30, 30); sfx('roar'); e.w4T = null; }
      if (e.w4shift > 0) e.w4shift = Math.max(0, e.w4shift - dt / 1.3);
      if (!e.dead) { const [w, h] = FORM_BOX[e.phase] || FORM_BOX[1]; e.hw = w * e.size; e.hh = h * e.size; }
      if (e.phase === 2 && !e.dead) drakeMotion(e, dt);
      if (e.phase === 3 && !e.dead) maskMotion(e, dt);
      const hl = e.phase === 3 && !e.dead && !(e.w4shift > 0); if (hl && !e.w4hl) e.w4H = null; e.w4hl = hl; // the Mask's hands live in the world
      if (stillT > 0) return;
      m.clk = (m.clk || 0) + dt;
      if (e.w4hl) handsUpdate(e, dt, m.clk);
      e.w4halo = e.state === 'w4act' && e.w4a === 'faces' ? 0 : Math.min(1, (e.w4halo ?? 1) + dt * .4); // the fallen faces grow back
      if (e.state === 'wind' && e.plan === 'w4faces') e.w4mood = 1 - e.t / e.windMax > .42 ? facesT(e).first : 0; // its face shows which fall first
      else if (!(e.state === 'w4act' && e.w4a === 'faces')) e.w4mood = 0;
      if (!e.dead && Math.random() < dt * 10) parts.push({ x: camX + rand(0, VW), y: rand(FLOOR_TOP, FLOOR_BOT), z: 0, vx: rand(-6, 6), vy: 0, vz: rand(30, 60), life: 2.2, max: 2.2, col: pick(['rgba(255,150,70,.8)', 'rgba(255,200,120,.7)', 'rgba(150,100,200,.6)']), size: rand(1.2, 2.2), shape: 'star', rot: 0, vr: 1, w4: 1 }); // embers rising out of the Abyss
    },
    boxes(m, box) { hzBoxes(box); const e = boss && boss.def === BOSSES.tyiga ? boss : null; if (e && e.w4hl && e.w4H) for (const h of e.w4H) box(h.x, h.y, h.z, 60 * e.size, 60 * e.size); },
    list(m, list, t) { hzList(list, t); const e = boss && boss.def === BOSSES.tyiga ? boss : null; if (e) handsList(e, list);
      if (e && e.phase === 3 && !e.dead && e.w4tr && !(e.w4shift > 0)) for (const g of e.w4tr) list.push([g.y - .3, () => maskTrail(e, g)]); }, // its afterimages
  };
  // the arena's weather and its light: the shared code gives an unknown boss a generic sparkle and an unset tint, so this
  // recolors the sparkle as ash and embers, and leaves the canvas holding this boss's own tint color between frames
  let lastTint = 0;
  const tintLoop = () => {
    requestAnimationFrame(tintLoop);
    if (typeof boss === 'undefined' || !boss || boss.def !== BOSSES.tyiga || boss.dead) return;
    const g = cv.getContext('2d'); g.fillStyle = ['rgba(150,60,150,.32)', 'rgba(150,60,150,.32)', 'rgba(200,70,60,.34)', 'rgba(110,70,170,.34)'][boss.phase || 1];
    for (const p of parts) if (!p.w4 && p.shape === 'star' && p.max === 1.6 && (p.col === '#D8A0E8' || p.col === '#9FD8E0' || p.col === '#FFF0C0')) { p.w4 = 1; p.col = pick(['#FF9A50', '#FFD08A', '#8A6AB0']); }
  };
  requestAnimationFrame(tintLoop);

  // ======================================================================================================
  // PASSAGES
  // ======================================================================================================
  // THE LOGRUS (Black Road -> Thelbane): the sign of Chaos reaches in from every edge like spilled ink and closes over
  // everything; then the dark burns away from the middle like paper held to a flame, its edge glowing, onto the spires
  TRANS_FX.w4logrus = (T, p, c, inP, t) => {
    const X1 = VW, Y0 = Y_OFF, Y1 = VH, H = Y1 - Y0, cx = X1 / 2, cy = Y0 + H / 2;
    if (inP) {
      ctx.fillStyle = `rgba(8,4,12,${Math.pow(c, 3)})`; ctx.fillRect(0, Y0, X1, H);
      for (let i = 0; i < 44; i++) { // tendrils of ink from all four edges, curling as they come
        const side = i % 4, u = hash1(i * 3.3), len = (110 + hash1(i + 7) * 260) * c, w = 26 + hash1(i + 2) * 40;
        const [x0, y0, ang] = side === 0 ? [u * X1, Y0 - 4, Math.PI / 2] : side === 1 ? [u * X1, Y1 + 4, -Math.PI / 2] : side === 2 ? [-4, Y0 + u * H, 0] : [X1 + 4, Y0 + u * H, Math.PI];
        const curl = (hash1(i + 11) - .5) * 2.2, mx = x0 + Math.cos(ang + curl * .3) * len * .55, my = y0 + Math.sin(ang + curl * .3) * len * .55, ex = x0 + Math.cos(ang + curl) * len, ey = y0 + Math.sin(ang + curl) * len;
        const s = taper(x0, y0, mx, my, ex, ey, w, .6, 8); trace(s.L, s.R); ctx.fillStyle = '#0A0610'; ctx.fill();
        ctx.strokeStyle = `rgba(150,100,200,${.25 * c})`; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(s.L[0], s.L[1]); for (let k = 2; k < s.L.length; k += 2) ctx.lineTo(s.L[k], s.L[k + 1]); ctx.stroke();
      }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(230,180,90,${.5 * c})`; ctx.lineWidth = 1.6; ctx.beginPath(); // the gold of the Logrus, burning in the ink
      for (let i = 0; i < 9; i++) { let x = cx + (hash1(i) - .5) * X1 * .9, y = cy + (hash1(i + 4) - .5) * H * .8, a = hash1(i + 9) * TAU; ctx.moveTo(x, y); for (let s = 0; s < 10 * c; s++) { a += Math.sin(i * 3 + s) * .9; x += Math.cos(a) * 14; y += Math.sin(a) * 10; ctx.lineTo(x, y); } }
      ctx.stroke(); ctx.restore();
    } else {
      const q = 1 - c, R = Math.hypot(X1, H) * .64 * Math.pow(q, 1.3), edge = (a) => R * (1 + .12 * Math.sin(a * 5 + 1) + .07 * Math.sin(a * 11 + 3) + .04 * Math.sin(a * 23));
      const hole = (k) => { ctx.moveTo(cx + edge(0) * k, cy); for (let i = 1; i <= 72; i++) { const a = i / 72 * TAU; ctx.lineTo(cx + Math.cos(a) * edge(a) * k, cy + Math.sin(a) * edge(a) * k * .7); } ctx.closePath(); };
      ctx.beginPath(); ctx.rect(-10, Y0 - 10, X1 + 20, H + 20); hole(1); ctx.fillStyle = '#0A0610'; ctx.fill('evenodd');
      ctx.beginPath(); hole(1); ctx.strokeStyle = 'rgba(60,24,20,.9)'; ctx.lineWidth = 9; ctx.stroke(); // the charred rim
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); hole(1); ctx.strokeStyle = 'rgba(255,140,60,.85)'; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(255,230,160,.9)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      for (let i = 0; i < 24; i++) { const a = hash1(i) * TAU, d = edge(a) * (1 + hash1(i + 3) * .1); ctx.fillStyle = `rgba(255,${150 + hash1(i + 5) * 80},80,${c})`; circle(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .7 - hash1(i + 8) * 20 * q, 1.4); ctx.fill(); } // sparks lifting off the burning edge
    }
  };
  // THE TRUMP (Thelbane -> the Rim): a Trump card of the place ahead comes up out of the dark and he is drawn into it;
  // the picture on the card becomes the place, and the gilded frame flies out past him
  function trumpPicture(x, y, w, h, t) { // the Rim of the Abyss, as a Trump painter would set it down
    const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, '#0A040E'); g.addColorStop(.5, '#4A1428'); g.addColorStop(.75, '#A0402E'); g.addColorStop(.76, '#1A0E16'); g.addColorStop(1, '#0C080E'); ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    const sx = x + w / 2, sy = y + h * .36;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    for (let arm = 0; arm < 5; arm++) { ctx.strokeStyle = 'rgba(230,110,80,.35)'; ctx.lineWidth = w * .03; ctx.beginPath(); for (let k = 0; k <= 1; k += .03) { const a = arm / 5 * TAU + k * 4 + t * .2, d = w * (.08 + k * .7); ctx.lineTo(sx + Math.cos(a) * d, sy + Math.sin(a) * d * .6); } ctx.stroke(); }
    softDab(sx, sy, w * .3, '255,190,120', .5); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#08040A'; circle(sx, sy, w * .09); ctx.fill(); ctx.strokeStyle = '#FFF0D0'; ctx.lineWidth = w * .008; circle(sx, sy, w * .092); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,170,80,.8)'; ctx.lineWidth = w * .006; ell(sx, y + h * .86, w * .38, h * .04); ctx.stroke(); ell(sx, y + h * .86, w * .2, h * .02); ctx.stroke();
    for (const d of [-1, 1]) { ctx.fillStyle = '#1A1220'; const bx = sx + d * w * .36; poly([bx - w * .07, y + h * .78, bx - w * .04, y + h * .5, bx, y + h * .45, bx + w * .04, y + h * .5, bx + w * .07, y + h * .78]); ctx.fill(); } // the two Lords
    ctx.restore();
  }
  function trumpFrame(x, y, w, h, a) {
    const b = w * .07; ctx.save(); ctx.globalAlpha = a;
    ctx.beginPath(); ctx.rect(x - b, y - b, w + b * 2, h + b * 2); ctx.rect(x, y, w, h); const g = ctx.createLinearGradient(x, y, x + w, y + h); g.addColorStop(0, '#F4D88A'); g.addColorStop(.5, '#B8862E'); g.addColorStop(1, '#E8C26A'); ctx.fillStyle = g; ctx.fill('evenodd');
    ctx.strokeStyle = '#3A2410'; ctx.lineWidth = Math.max(1, b * .1); ctx.strokeRect(x - b, y - b, w + b * 2, h + b * 2); ctx.strokeRect(x, y, w, h); ctx.strokeRect(x - b * .5, y - b * .5, w + b, h + b);
    ctx.fillStyle = '#8A1E30'; for (const [cx, cy] of [[x - b * .5, y - b * .5], [x + w + b * .5, y - b * .5], [x - b * .5, y + h + b * .5], [x + w + b * .5, y + h + b * .5]]) { ctx.beginPath(); ctx.moveTo(cx, cy - b * .4); ctx.lineTo(cx + b * .4, cy); ctx.lineTo(cx, cy + b * .4); ctx.lineTo(cx - b * .4, cy); ctx.fill(); }
    ctx.restore();
  }
  TRANS_FX.w4trump = (T, p, c, inP, t) => {
    const X1 = VW, Y0 = Y_OFF, H = VH - Y0, cx = X1 / 2, cy = Y0 + H / 2;
    if (inP) {
      ctx.fillStyle = `rgba(8,4,12,${Math.min(.85, c * 1.4)})`; ctx.fillRect(0, Y0, X1, H); // the world goes dark around the card
      const k = c, h = lerp(70, X1 / .62 * .98, Math.pow(Math.min(1, p * 2), 3)), w = h * .62, rot = (1 - k) * -.25;
      ctx.save(); ctx.translate(cx, cy + (1 - k) * 20); ctx.rotate(rot);
      ctx.fillStyle = 'rgba(255,220,150,.25)'; ctx.fillRect(-w / 2 - w * .12, -h / 2 - w * .12, w * 1.24, h + w * .24); // its glow
      trumpPicture(-w / 2, -h / 2, w, h, t); trumpFrame(-w / 2, -h / 2, w, h, 1);
      ctx.restore();
    } else {
      const k = 1 - c, h = X1 / .62 * .98 * (1 + k * 1.2), w = h * .62;
      ctx.save(); ctx.translate(cx, cy); trumpFrame(-w / 2, -h / 2, w, h, c); ctx.restore();
      ctx.fillStyle = `rgba(255,236,190,${c * .25})`; ctx.fillRect(0, Y0, X1, H);
    }
  };
  };
  window.w4Late = late;
})();
