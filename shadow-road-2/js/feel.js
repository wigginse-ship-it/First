'use strict';
// ---------- game feel ----------
// Hit impacts, debris, dust and camera punches, ported from Shadow Road's combat feel and re-dressed for the painted art:
// soft glowing sparks, torn leaves and petals, stone chips, goo, and a warm flash rather than hard pixels.
// Everything here is drawn by code (no art needed). Called from game.js; globals (g, camX, P, rand, pick, clamp) are looked up at call time.
let parts = [], impacts = [];
let zoomP = 0, flashT = 0, flashCol = '255,255,255', slowmo = 0, hurtFlash = 0, shakeDir = 0;

// What flies off a foe is what it is made of. Colours are sampled from the foe's own sprite (so green things shed green, stone sheds stone grey),
// and each foe has a recipe of materials: [kind, weight]. Bits are small and mostly dull; only glass, crystal and brass catch the light.
//   chip = angular fragment (stone, bark, hide)   splinter = thin sliver (thorns, wood)   leaf = a torn leaf bit   fibre = a thread of cloth
//   shard = a crystal / glass sliver with a glint   goo = a droplet   pollen = a soft speck   grit = fine dust   glint = a quick sparkle
const SHED = {
  bandit:   [['fibre', 4], ['chip', 2], ['splinter', 2], ['leaf', 1]],           // red cloak, leather and thorn-wrapped limbs
  archer:   [['leaf', 4], ['fibre', 2], ['splinter', 2]],
  boar:     [['splinter', 4], ['chip', 2], ['grit', 2], ['leaf', 1]],            // thorn quills and hide
  slime:    [['goo', 6], ['pollen', 2], ['leaf', 1]],
  sentinel: [['chip', 5], ['grit', 3], ['leaf', 2]],                             // stone with moss
  lantern:  [['shard', 4], ['chip', 2], ['glint', 2]],                           // glass and brass
  wisp:     [['pollen', 5], ['leaf', 3], ['glint', 2]],
  golem:    [['chip', 5], ['grit', 3], ['leaf', 2], ['shard', 1]],               // stone, moss, a few teal crystals
  mossback: [['splinter', 4], ['chip', 3], ['leaf', 3], ['grit', 1]],            // bark, moss and leaves
};
const PLAYER_SHED = { cols: ['#c8ccd8', '#a8a0b0'], kind: 'grit' };
// the colours of a foe, taken from its idle frame (opaque pixels only, the darkest and the near-white skipped), cached
const palettes = {};
function paletteOf(type) {
  if (palettes[type]) return palettes[type];
  let cols = [];
  try {
    const fr = Sprites.frames(type, 'idle')[0], img = fr && (fr.img || Sprites.loaded[type].img);
    if (fr && img) {
      const c = document.createElement('canvas'), N = 48; c.width = c.height = N; const x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(img, fr.x, fr.y, fr.w, fr.h, 0, 0, N, N); const d = x.getImageData(0, 0, N, N).data;
      for (let i = 0; i < d.length; i += 4) { if (d[i + 3] < 200) continue; const l = (d[i] + d[i + 1] + d[i + 2]) / 3; if (l < 38 || l > 235) continue; cols.push([d[i], d[i + 1], d[i + 2]]); }
    }
  } catch (e) {}
  if (cols.length < 6) cols = [[150, 150, 140], [110, 120, 100], [90, 80, 70]];
  return (palettes[type] = cols);
}
const rgb = (c, v = 0) => `rgb(${clamp(c[0] + v, 0, 255) | 0},${clamp(c[1] + v, 0, 255) | 0},${clamp(c[2] + v, 0, 255) | 0})`;
const BITS = {   // size range, gravity, life, spin
  chip: [1.1, 2.3, 1, .55, 14], splinter: [1.6, 3, .8, .6, 9], leaf: [1.5, 2.8, .3, .8, 6], fibre: [1.6, 3, .35, .7, 8],
  shard: [1.1, 2.2, .9, .6, 12], goo: [1.1, 2.3, .9, .6, 0], pollen: [.8, 1.5, .1, .9, 0], grit: [.5, 1.1, .7, .45, 0], glint: [1.4, 2.4, 0, .2, 0],
};
function addBit(x, y, z, kind, col, dir, power, speed = 1) {
  const B = BITS[kind], sp = rand(35, 120 + 55 * power) * speed, a = rand(-.5, 1.0), up = rand(25, 90 + 50 * power);
  parts.push({ x: x + rand(-4, 4), y: y + rand(-5, 5), z, vx: (dir || (Math.random() < .5 ? -1 : 1)) * sp * Math.cos(a) * rand(.4, 1) + rand(-24, 24), vy: rand(-14, 14), vz: up,
    life: rand(.7, 1) * B[3] * (kind === 'glint' ? .4 : 1) + .1, max: 1, col, size: rand(B[0], B[1]) * 1.35, kind, rot: rand(0, 6.28), vr: rand(-B[4], B[4]), grav: B[2] || (kind === 'pollen' ? .12 : 1) });
}
// n bits from a foe, by its recipe, in its own colours
function foeBurst(e, x, y, z, n, dir, power = 1) {
  const R = SHED[e.type] || SHED.bandit, pal = paletteOf(e.type), tot = R.reduce((a, b) => a + b[1], 0);
  for (let i = 0; i < n; i++) {
    let r = Math.random() * tot, kind = R[0][0]; for (const [k, w] of R) { if ((r -= w) <= 0) { kind = k; break; } }
    let col = pal[Math.floor(Math.random() * pal.length)], v = rand(-18, 18);
    if (kind === 'glint') col = [255, 244, 214]; else if (kind === 'grit') col = [(col[0] + 150) / 2, (col[1] + 150) / 2, (col[2] + 140) / 2];
    addBit(x, y, z, kind, kind === 'glint' ? 'rgb(255,244,214)' : rgb(col, v), dir, power);
  }
}
// plain bits in given colours (sparks off a wall, Corwin's own hurt)
function burst(x, y, z, cols, n, kind, dir, power = 1) { for (let i = 0; i < n; i++) addBit(x, y, z, kind === 'spark' ? 'glint' : kind, pick(cols), dir, power, .8); }
function dustAt(x, y, n = 5, big = 1) {
  Env.fx('dust', x, y, 0, { w: 38 + n * 5 * big });
  for (let i = 0; i < n; i++) parts.push({ x: x + rand(-8, 8) * big, y: y + rand(-3, 3), z: rand(0, 4), vx: rand(-60, 60) * big, vy: rand(-8, 8), vz: rand(10, 50), life: rand(.35, .6), max: 1, col: '#d8c9a8', size: rand(3, 6) * big, kind: 'dust', rot: 0, vr: 0, grav: .05 });
}
// hit rings, slashes, flares and stars
// rings, slashes, flares and stars are now the painted effects (js/world.js): a ground ring becomes the landing burst, any other ring a small hit
function impact(kind, x, y, z, o = {}) {
  if (kind === 'ring') { if (o.flat) Env.fx('landing', x, y, 0, { w: (o.size || 22) * 3.2 }); else Env.fx('hit', x, y, z, { w: (o.size || 22) * 2.4 }); }
}

// everything a blow on a foe does: bits, a slash, a ring, a flare; the harder the bigger
function hitFX(e, dir, pw, crit, m) {
  const hx = e.x - dir * e.hw * .4, hz = e.z + hhOf(e) * .55;
  foeBurst(e, hx, e.y, hz, 3 + pw * 3 + (crit ? 3 : 0), dir, pw);
  Env.fx(crit ? 'crit' : 'hit', hx, e.y, hz, { flip: dir < 0, w: (crit ? 90 : 52) + pw * 16, rot: rand(-.25, .25) });
}

function updateFeel(dt) {
  for (const p of parts) {
    p.life -= dt; if (p.kind === 'dust') { p.size += dt * 14; } else p.vz -= GRAV * p.grav * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rot += p.vr * dt;
    if (p.z <= 0 && p.kind !== 'dust') { p.z = 0; p.vz = Math.abs(p.vz) * .3; p.vx *= .5; if (p.kind === 'goo') { p.vz = 0; p.vx = 0; p.life = Math.min(p.life, .25); } }
    p.vx *= Math.pow(.25, dt * (p.kind === 'dust' ? 2 : .6));
  }
  parts = parts.filter((p) => p.life > 0);
  if (parts.length > 400) parts.splice(0, parts.length - 400);
  for (const i of impacts) i.t += dt; impacts = impacts.filter((i) => i.t < i.life);
}
function drawParts() {
  for (const p of parts) {
    const a = clamp(p.life / .25, 0, 1), s = p.size; if (a <= 0) continue;
    g.save(); g.globalAlpha = p.kind === 'dust' ? .3 * a : a; g.translate(p.x, p.y - p.z); g.rotate(p.rot); g.fillStyle = p.col; g.strokeStyle = p.col;
    switch (p.kind) {
      case 'chip': g.beginPath(); g.moveTo(-s, -s * .5); g.lineTo(s * .8, -s * .7); g.lineTo(s, s * .6); g.lineTo(-s * .4, s); g.closePath(); g.fill(); break;
      case 'splinter': g.lineWidth = Math.max(.6, s * .22); g.lineCap = 'round'; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.stroke(); break;
      case 'fibre': g.lineWidth = .7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .9, s, 0); g.stroke(); break;
      case 'leaf': g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .8, s, 0); g.quadraticCurveTo(0, s * .8, -s, 0); g.fill(); break;
      case 'shard': g.beginPath(); g.moveTo(-s * .5, s); g.lineTo(0, -s * 1.3); g.lineTo(s * .5, s * .8); g.closePath(); g.fill(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .5; g.fillStyle = 'rgb(200,240,255)'; g.beginPath(); g.moveTo(0, -s * 1.3); g.lineTo(s * .2, s * .2); g.lineTo(-s * .1, s * .2); g.closePath(); g.fill(); break;
      case 'goo': g.beginPath(); g.arc(0, 0, s * (p.z <= 0 ? 1.5 : 1), 0, TAU); g.fill(); if (p.z > 0) { g.globalAlpha = a * .5; g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-s * .3, -s * .3, s * .3, 0, TAU); g.fill(); } break;
      case 'pollen': g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * .7; g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); break;
      case 'grit': g.fillRect(-s * .5, -s * .5, s, s); break;
      case 'glint': g.globalCompositeOperation = 'lighter'; g.lineWidth = .7; g.lineCap = 'round'; g.beginPath(); g.moveTo(-s, 0); g.lineTo(s, 0); g.moveTo(0, -s); g.lineTo(0, s); g.stroke(); break;
      case 'dust': g.beginPath(); g.arc(0, 0, s, 0, TAU); g.fill(); break;
    }
    g.restore();
  }
}
function drawImpacts() {
  for (const i of impacts) {
    const k = i.t / i.life, a = 1 - k, sx = i.x, sy = i.y - i.z;
    g.save(); g.translate(sx, sy); g.globalCompositeOperation = 'lighter';
    if (i.kind === 'slash') { // a tapering crescent that lengthens and fades
      g.rotate(i.ang); const L = i.size * (.5 + k * .9);
      g.strokeStyle = `rgba(${i.col},${.5 * a})`; g.lineWidth = 5 * a + 1; g.lineCap = 'round'; g.beginPath(); g.moveTo(-L, L * .12); g.quadraticCurveTo(0, -L * .32, L, L * .12); g.stroke();
      g.strokeStyle = `rgba(255,255,255,${a})`; g.lineWidth = 1.6 * a + .4; g.beginPath(); g.moveTo(-L * .9, L * .1); g.quadraticCurveTo(0, -L * .27, L * .9, L * .1); g.stroke();
    } else if (i.kind === 'ring') {
      g.strokeStyle = `rgba(${i.col},${.7 * a})`; g.lineWidth = 2.4 * a + .5; g.beginPath(); g.ellipse(0, 0, i.size * (.4 + k * 1.2), i.size * (.4 + k * 1.2) * (i.flat ? .32 : 1), 0, 0, TAU); g.stroke();
    } else if (i.kind === 'flare') {
      const r = i.size * (.6 + k * .5), gr = g.createRadialGradient(0, 0, 0, 0, 0, r); gr.addColorStop(0, `rgba(255,255,255,${.85 * a})`); gr.addColorStop(.4, `rgba(${i.col},${.45 * a})`); gr.addColorStop(1, `rgba(${i.col},0)`); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    } else if (i.kind === 'star') {
      g.strokeStyle = `rgba(${i.col},${a})`; g.lineWidth = 2 * a + .5; g.lineCap = 'round'; const L = i.size * (.4 + k * .8);
      for (let n = 0; n < 8; n++) { const an = n * Math.PI / 4 + k * .4, l = n % 2 ? L * .55 : L; g.beginPath(); g.moveTo(Math.cos(an) * L * .22, Math.sin(an) * L * .22); g.lineTo(Math.cos(an) * l, Math.sin(an) * l); g.stroke(); }
    }
    g.restore();
  }
}
// screen-space: a warm flash on a big hit, a red wash when Corwin is hurt
function drawScreenFx() {
  if (flashT > 0) { g.fillStyle = `rgba(${flashCol},${Math.min(.55, flashT * 3.2)})`; g.fillRect(0, 0, VW, VH); }
  if (hurtFlash > 0) { const gr = g.createRadialGradient(VW / 2, VH / 2, VH * .25, VW / 2, VH / 2, VH * .85); gr.addColorStop(0, 'rgba(200,30,50,0)'); gr.addColorStop(1, `rgba(200,30,50,${Math.min(.5, hurtFlash * 1.6)})`); g.fillStyle = gr; g.fillRect(0, 0, VW, VH); }
}
function decayFeel(realDt) { zoomP = Math.max(0, zoomP - realDt * .5); flashT = Math.max(0, flashT - realDt); hurtFlash = Math.max(0, hurtFlash - realDt); }
