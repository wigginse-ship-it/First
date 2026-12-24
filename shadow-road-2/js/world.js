'use strict';
// ---------- the painted world: backdrop layers, scenery, props, pickups, effects, drifting air ----------
// All of it is the supplied Level 1 environment art (art/env/, from tools/import_environment.py). Layer placement follows the pack's
// own notes (sky first; far, mid, floor, front; floor feathered into mid; everything but the sky repeats; actors and scenery are sorted by foot depth).
const Env = (() => {
  const im = {}, want = {};
  const M = () => window.ENV_META || {};
  function img(n) { if (want[n]) return im[n]; want[n] = 1; const i = new Image(); i.onload = () => { im[n] = i; }; i.src = `art/env/${n}.webp`; return null; }
  const loadScript = (src) => new Promise((res) => { const s = document.createElement('script'); s.src = src; s.onload = () => res(true); s.onerror = () => res(false); document.head.appendChild(s); });
  const pending = (names) => Promise.all(names.map((n) => new Promise((res) => { const i = new Image(); i.onload = () => { im[n] = i; want[n] = 1; res(); }; i.onerror = () => res(); i.src = `art/env/${n}.webp`; })));
  const SHOW_FRONT = false;   // the leaf-and-vine foreground layer is off for now (it felt cramped); set true to bring it back (the art stays in art/env/*_front.webp)
  const SHARED = ['props_pod', 'props_toadstool', 'props_pickups', 'air', 'fx_1', 'fx_2', 'fx_3', 'fx_4', 'fx_5'];
  const ZL = (z) => ['sky', 'far', 'mid', 'floor', ...(SHOW_FRONT ? ['front'] : []), 'hide', 'decals'].map((k) => `${z}_${k}`);
  async function boot() { await loadScript('art/env/meta.js'); await pending(SHARED.concat(ZL('bloom'))); }
  function loadZone(id) { return pending(ZL(id)); }

  // a rough seeded random, so a place always has the same scenery
  function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // ----- the backdrop. Tops/heights are the pack's, scaled from its 600-high preview to our 360; z is how much each layer is magnified
  // about the bottom edge (the street itself is magnified 1.3), sp is how far it moves per unit the camera moves (far slowest)
  const LAYERS = [
    { k: 'sky',   top: -40, h: 300, z: 1,    sp: .02, fit: 1 },
    { k: 'far',   top: -73, h: 318, z: 1.0, sp: .22 },
    { k: 'mid',   top: 0,   h: 248, z: 1.04, sp: .55 },
    { k: 'floor', top: 235, h: 125, z: 1.3,  sp: 1.3, feather: 1 },
  ];
  const FRONT = { k: 'front', top: -26, h: 441, z: 1, sp: 1.65 };
  const feathered = {};
  function floorOf(zid) {
    if (feathered[zid]) return feathered[zid];
    const f = im[`${zid}_floor`]; if (!f) return null;
    const c = document.createElement('canvas'); c.width = f.width; c.height = f.height; const x = c.getContext('2d'); x.drawImage(f, 0, 0);
    // the top of each floor painting still shows the scenery behind the street (arches, thorns, branches), which doubled the backdrop and looked see-through: cut that band off, and soften just the new edge
    const cut = f.height * ({ bloom: .17, bloom2: .21, bloomBoss: .17 }[zid] || .18), fe = f.height * .035;
    const gr = x.createLinearGradient(0, cut, 0, cut + fe); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,1)');
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = gr; x.fillRect(0, 0, f.width, f.height);
    x.globalCompositeOperation = 'source-over';
    return (feathered[zid] = c);
  }
  // each layer is scaled once to the size it is drawn at (on screen pixels), so every frame only copies it
  const scaled = {}; let lastZ = '';
  function fitted(key, src, wv, hv) {
    const Kk = typeof K === 'number' ? K : 1, pw = Math.max(1, Math.round(wv * Kk)), ph = Math.max(1, Math.round(hv * Kk)), id = `${key}|${pw}x${ph}`;
    if (scaled[id]) return scaled[id];
    for (const k in scaled) if (k.startsWith(key + '|')) delete scaled[k];
    const c = document.createElement('canvas'); c.width = pw; c.height = ph; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, pw, ph); return (scaled[id] = c);
  }
  function tileLayer(g, src, L, cam, key) {
    const hh = L.h * L.z + (L.feather ? 8 : 0), y0 = VH - (VH - L.top) * L.z, w = (L.h * L.z) * src.width / src.height;
    if (L.fit) { const W = VW * 1.1; g.drawImage(fitted(key, src, W, hh), -Math.min(cam * L.sp, VW * .1), y0, W, hh); return; }
    const c = fitted(key, src, Math.ceil(w) + 1, hh), off = -((cam * L.sp) % w);
    for (let x = off; x < VW + 1; x += w) g.drawImage(c, Math.floor(x), y0, Math.ceil(w) + 1, hh);
  }
  function drawBack(g, cam, zid) {
    zid = zid || (typeof zone !== 'undefined' && zone ? zone.id : 'bloom');
    if (zid !== lastZ) { lastZ = zid; for (const k in scaled) if (!k.startsWith(zid + '_')) delete scaled[k]; }
    const sky = im[`${zid}_sky`];
    if (!sky) { g.fillStyle = '#2a2140'; g.fillRect(0, 0, VW, VH); return; }
    for (const L of LAYERS) { const src = L.feather ? floorOf(zid) : im[`${zid}_${L.k}`]; if (src) tileLayer(g, src, L, cam, `${zid}_${L.k}`); }
  }
  function drawFront(g, cam, zid) {
    zid = zid || (typeof zone !== 'undefined' && zone ? zone.id : 'bloom'); const src = SHOW_FRONT && im[`${zid}_front`]; if (src) tileLayer(g, src, FRONT, cam, `${zid}_front`);
  }

  // ----- cells of a sheet
  function cell(g, sheet, i, x, y, s, o) {
    o = o || {}; const m = M()[sheet], src = im[sheet]; if (!m || !src) return false;
    const c = m.cells[i]; if (!c) return false;
    const col = i % m.cols, row = Math.floor(i / m.cols), sx = col * m.cw, sy = row * m.ch;
    const ax = o.ax == null ? (c[0] + c[2]) / 2 : o.ax, ay = o.ay == null ? (o.foot ? c[3] : (c[1] + c[3]) / 2) : o.ay;
    g.save(); if (o.alpha != null) g.globalAlpha = o.alpha; g.translate(x, y); if (o.rot) g.rotate(o.rot); g.scale((o.flip ? -1 : 1) * s, (o.sy || 1) * s);
    if (o.add) g.globalCompositeOperation = 'lighter';
    g.drawImage(src, sx, sy, m.cw, m.ch, -ax, -ay, m.cw, m.ch); g.restore(); return true;
  }
  const boundsOf = (sheet, idxs) => { const m = M()[sheet]; let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1; for (const i of idxs) { const c = m && m.cells[i]; if (!c) continue; x0 = Math.min(x0, c[0]); y0 = Math.min(y0, c[1]); x1 = Math.max(x1, c[2]); y1 = Math.max(y1, c[3]); } return x1 < 0 ? null : [x0, y0, x1, y1]; };

  // ----- scenery: things the fighters stand among and behind (the 2 x 2 'hide' sheet), and flat ground decals (4 x 2)
  // how tall each of a place's four scenery pieces stands in the street, and the foot depths it may take (tall pieces keep to the back so they never hide the fight)
  const HIDE_H = { bloom: [118, 112, 66, 58], bloom2: [112, 58, 52, 96], bloomBoss: [100, 96, 78, 56] };   // Vale: tree, pillar, bush, rock. Hollow: tree, thorns, log, toadstools. Grove: standing stone, leaning stone, reeds, boulder
  const HIDE_Y = { bloom: [[244, 258], [244, 256], [258, 292], [262, 300]], bloom2: [[244, 258], [258, 290], [262, 300], [246, 262]], bloomBoss: [[244, 256], [244, 258], [258, 290], [262, 300]] };
  const DECAL_W = [42, 46, 46, 48, 44, 50, 58, 40];
  function build(z) {
    const r = rng(z.id), hide = [], decals = [];
    const clear = (x) => (z.pods || []).concat(z.mech === 'spores' ? LEVEL1.shrooms : []).some((p) => Math.abs(p - x) < 90);
    let x = 230 + r() * 80;
    while (x < z.len - 120) {
      const t = Math.floor(r() * 4), [a, b] = HIDE_Y[z.id][t];
      if (!clear(x)) { const c = M()[`${z.id}_hide`]; const bb = c && c.cells[t]; if (bb) { const s = HIDE_H[z.id][t] / (bb[3] - bb[1]); hide.push({ t, x, y: a + r() * (b - a), s, flip: r() < .5, w: (bb[2] - bb[0]) * s, hgt: HIDE_H[z.id][t] }); } }
      x += 250 + r() * 170;
    }
    const n = Math.round(z.len / 55);
    for (let i = 0; i < n; i++) decals.push({ t: Math.floor(r() * 8), x: r() * z.len, y: FLOOR_TOP + 8 + r() * (FLOOR_BOT - FLOOR_TOP - 16), flip: r() < .5 });
    decals.sort((a, b) => a.y - b.y);
    return { hide, decals };
  }
  function drawDecals(g, sc, z, camX) {
    for (const d of sc.decals) { if (d.x < camX - 60 || d.x > camX + VWZ + 60) continue; const bb = M()[`${z.id}_decals`] && M()[`${z.id}_decals`].cells[d.t]; if (!bb) continue; cell(g, `${z.id}_decals`, d.t, d.x, d.y, DECAL_W[d.t] / (bb[2] - bb[0]), { foot: true, flip: d.flip, alpha: .92 }); }
  }
  function hideDraw(g, h, z) { cell(g, `${z.id}_hide`, h.t, h.x, h.y + 4 * Math.max(.6, h.s / .2), h.s, { foot: true, flip: h.flip }); }   // (the painted grass fringe at the foot is thin and soft, so he sinks it a few units onto the floor: no gap under it)

  // ----- props: pods (idle x3, bursting, opening, remains), toadstools (glow x2, warning, puff x2, spent)
  const POD = { s: .42 }, TOAD = { s: .36 };
  function podDraw(g, p, t) {
    const b = boundsOf('props_pod', [0, 1, 2, 3, 4, 5]); if (!b) return false; const ay = b[3];
    let f, alpha = 1; if (!p.broken) f = [0, 1, 2, 1][Math.floor(t * 3) % 4]; else { f = p.t < .12 ? 3 : p.t < .3 ? 4 : 5; if (p.t > 3) alpha = Math.max(0, 1 - (p.t - 3)); }
    if (alpha <= 0) return true; return cell(g, 'props_pod', f, p.x, p.y, POD.s, { ax: 128, ay, alpha });
  }
  function toadDraw(g, s, t) {
    const b = boundsOf('props_toadstool', [0, 1, 2, 3, 4, 5]); if (!b) return false; const ay = b[3];
    let f; if (s.looted) f = 5; else if (s.puff > 0) f = s.puff > .28 ? 3 : 4; else if (s.cd < .55 && s.cd > 0) f = 2; else f = Math.floor(t * 2.5) % 2;
    return cell(g, 'props_toadstool', f, s.x, s.y, TOAD.s, { ax: 128, ay });
  }
  // pickups: four frames each (shard, sigil, heal)
  const PICK = { shard: [0, .5], sigil: [4, .5], heal: [8, .55] };
  function pickup(g, l, t) {
    const [b, s] = PICK[l.kind] || PICK.shard, f = b + Math.floor(t * 8) % 4, bob = Math.sin(t * 4 + l.x) * 2.5 + (l.z <= 0 ? 7 : 0);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(l.x, l.y, 7, 2.4, 0, 0, TAU); g.fill();
    if (l.kind === 'heal') {   // health drops are hearts (drawn in code, a placeholder for art): a soft red glow, a glossy heart that beats
      const x = l.x, y = l.y - l.z - bob - 9, beat = 1 + Math.max(0, Math.sin(t * 7)) * .12, r = 8 * beat;
      const gl = g.createRadialGradient(x, y, 1, x, y, r * 2.2); gl.addColorStop(0, 'rgba(255,120,130,.5)'); gl.addColorStop(1, 'rgba(255,90,110,0)'); g.fillStyle = gl; g.beginPath(); g.arc(x, y, r * 2.2, 0, TAU); g.fill();
      g.save(); g.translate(x, y + r * .15); g.scale(r / 10, r / 10);
      g.beginPath(); g.moveTo(0, 9); g.bezierCurveTo(-14, -1, -9, -11, 0, -4); g.bezierCurveTo(9, -11, 14, -1, 0, 9); g.closePath();
      const hg = g.createLinearGradient(0, -10, 0, 10); hg.addColorStop(0, '#FF7A86'); hg.addColorStop(.55, '#E02A44'); hg.addColorStop(1, '#8E1230'); g.fillStyle = hg; g.fill(); g.lineWidth = 1.4; g.strokeStyle = '#4A0A1A'; g.stroke();
      g.fillStyle = 'rgba(255,255,255,.65)'; g.beginPath(); g.ellipse(-4.6, -4.2, 2.6, 1.5, -.7, 0, TAU); g.fill();
      g.restore(); return;
    }
    cell(g, 'props_pickups', f, l.x, l.y - l.z - bob, s, { add: l.kind !== 'shard' });
    cell(g, 'props_pickups', f, l.x, l.y - l.z - bob, s, { alpha: .9 });
  }

  // ----- effects: one clip per row of fx_1..fx_5. w = the width to draw the clip's widest frame at (world units)
  const FX = {
    hit:       { sheet: 'fx_1', cells: [0, 1, 2, 3, 4],       ms: 45, w: 62 },
    crit:      { sheet: 'fx_1', cells: [5, 6, 7, 8, 9],       ms: 55, w: 96 },
    dust:      { sheet: 'fx_2', cells: [0, 1, 2, 3, 4],       ms: 70, w: 64, foot: 1 },
    landing:   { sheet: 'fx_2', cells: [5, 6, 7, 8, 9],       ms: 55, w: 96, foot: 1 },
    shockwave: { sheet: 'fx_3', cells: [0, 1, 2, 3, 4, 5],    ms: 60, w: 160, foot: 1 },
    eruption:  { sheet: 'fx_3', cells: [6, 7, 8, 9, 10, 11],  ms: 80, w: 150, foot: 1 },
    spores:    { sheet: 'fx_4', cells: [0, 1, 2, 3, 4],       ms: 130, w: 260 },
    warning:   { sheet: 'fx_4', cells: [5, 6, 7, 8, 9],       ms: 90, w: 140 },
    arrow:     { sheet: 'fx_5', cells: [0, 1],                ms: 90, w: 34 },
    bolt:      { sheet: 'fx_5', cells: [2, 3, 4, 5],          ms: 60, w: 34 },
    orb:       { sheet: 'fx_5', cells: [6, 7, 8, 9],          ms: 80, w: 28 },
  };
  let list = [];
  function fx(name, x, y, z, o) { const d = FX[name]; if (!d || !im[d.sheet]) return; list.push(Object.assign({ name, x, y, z: z || 0, t: 0, dur: d.cells.length * d.ms / 1000, flip: false }, o || {})); if (list.length > 60) list.shift(); }
  function frameOf(name, t, loop) { const d = FX[name], n = d.cells.length, i = Math.floor(t * 1000 / d.ms); return d.cells[loop ? i % n : Math.min(i, n - 1)]; }
  function drawFx(g, name, i, x, y, z, o) {
    const d = FX[name], b = boundsOf(d.sheet, d.cells); if (!b) return; o = o || {};
    const s = (o.w || d.w) / (b[2] - b[0]);
    return cell(g, d.sheet, i, x, y - z, s, { ax: (b[0] + b[2]) / 2, ay: d.foot ? b[3] : (b[1] + b[3]) / 2, flip: o.flip, alpha: o.alpha, rot: o.rot, add: o.add, sy: o.sy });
  }
  function update(dt) { for (const e of list) e.t += dt; list = list.filter((e) => e.t < e.dur); }
  function draw(g) {
    for (const e of list) { const d = FX[e.name]; drawFx(g, e.name, frameOf(e.name, e.t), e.x, e.y, e.z, { w: e.w, flip: e.flip, alpha: e.alpha == null ? 1 : e.alpha, rot: e.rot, sy: e.sy }); }
  }
  // a looping effect drawn straight away (spore clouds, telegraphs, shots in flight)
  function loopFx(g, name, t, x, y, z, o) { drawFx(g, name, frameOf(name, t, true), x, y, z || 0, o); }

  // ----- the air: drifting pollen, fireflies, petals and dust (screen space, parallax with the camera)
  const MOTES = []; const KIND = [0, 3, 6, 9]; const MIX = { bloom: [3, 2, 3, 1], bloom2: [4, 4, 0, 2], bloomBoss: [1, 4, 0, 4] };
  function motes(zid) { MOTES.length = 0; const r = rng('air' + zid), mix = MIX[zid] || MIX.bloom, bag = []; mix.forEach((n, k) => { for (let i = 0; i < n; i++) bag.push(k); });
    for (let i = 0; i < 24; i++) { const k = bag[Math.floor(r() * bag.length)]; MOTES.push({ k, v: Math.floor(r() * 3), x: r() * VW, y: r() * VH * .9, vx: -4 - r() * 14, vy: k === 2 ? 6 + r() * 10 : k === 1 ? 0 : -2 - r() * 5, ph: r() * 6.28, par: .2 + r() * .5, s: k === 3 ? .1 + r() * .1 : .16 + r() * .16 }); } }
  function drawAir(g, t, cam, dt) {
    for (const m of MOTES) {
      m.x += m.vx * dt; m.y += (m.vy + Math.sin(t * 1.3 + m.ph) * 6) * dt; if (m.k === 1) { m.x += Math.sin(t * .9 + m.ph) * 9 * dt; m.y += Math.cos(t * 1.1 + m.ph) * 8 * dt; }
      if (m.y > VH + 20) m.y = -20; if (m.y < -30) m.y = VH + 10;
      const sx = (((m.x - cam * m.par) % (VW + 60)) + (VW + 60)) % (VW + 60) - 30, pulse = m.k === 1 ? .55 + .45 * Math.sin(t * 3 + m.ph * 2) : .8;
      cell(g, 'air', KIND[m.k] + m.v, sx, m.y, m.s, { alpha: pulse * .85, add: m.k === 1 || m.k === 0, rot: m.k === 2 ? Math.sin(t + m.ph) * .9 : 0 });
    }
  }
  return { boot, loadZone, drawBack, drawFront, build, drawDecals, hideDraw, podDraw, toadDraw, pickup, fx, drawFx, loopFx, update, draw, drawAir, motes, ready: (n) => !!im[n], cell, FX };
})();
