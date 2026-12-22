'use strict';
// ---------- game feel ----------
// Hit impacts, debris, dust and camera punches, ported from Shadow Road's combat feel and re-dressed for the painted art:
// soft glowing sparks, torn leaves and petals, stone chips, goo, and a warm flash rather than hard pixels.
// Everything here is drawn by code (no art needed). Called from game.js; globals (g, camX, P, rand, pick, clamp) are looked up at call time.
let parts = [], impacts = [];
let zoomP = 0, flashT = 0, flashCol = '255,255,255', slowmo = 0, hurtFlash = 0, shakeDir = 0;

// what each foe sheds when it is hit: colours, and the kind of bit
const SHED = {
  bandit:   { cols: ['#b8352f', '#e0584a', '#5a3a28', '#d9c79a'], kind: 'chip' },       // torn cloak and leather
  archer:   { cols: ['#2f6fb0', '#3fb5b0', '#5a7a3a', '#d9c79a'], kind: 'leaf' },
  boar:     { cols: ['#f08a32', '#c85a1e', '#6b7580', '#3a3f45'], kind: 'chip' },       // thorns and hide
  slime:    { cols: ['#5fe0a0', '#9af0c0', '#ff4f9a', '#ffd8e8'], kind: 'goo' },
  sentinel: { cols: ['#8e6bb8', '#b79ad8', '#6b7a52', '#4a4358'], kind: 'chip' },       // stone and moss
  lantern:  { cols: ['#ffc24a', '#ffe08a', '#d89a2a', '#6aa0e0'], kind: 'spark' },      // brass and glass
  wisp:     { cols: ['#ff7ab8', '#ffd0e4', '#ffe58a', '#b8d0ff'], kind: 'petal' },
  golem:    { cols: ['#8a97a0', '#b8c4cc', '#3aa88c', '#e8a050'], kind: 'chip' },
  mossback: { cols: ['#9a5a2a', '#d6502a', '#f0b43a', '#5a6a2a'], kind: 'leaf' },
};
const PLAYER_SHED = { cols: ['#f0e6d0', '#c8ccd8', '#a8a0b0'], kind: 'spark' };

// a burst of bits. dir = the way the blow went (they fly mostly that way, and up), power 0..2 how hard
function burst(x, y, z, cols, n, kind, dir, power = 1) {
  for (let i = 0; i < n; i++) {
    const sp = rand(40, 150 + 70 * power), a = rand(-.5, 1.0), up = rand(40, 120 + 60 * power);
    const k = kind === 'mix' ? pick(['chip', 'leaf', 'spark']) : kind;
    parts.push({ x: x + rand(-4, 4), y: y + rand(-5, 5), z, vx: (dir || (Math.random() < .5 ? -1 : 1)) * sp * Math.cos(a) * rand(.4, 1) + rand(-30, 30), vy: rand(-18, 18), vz: up,
      life: rand(.35, .8) * (k === 'goo' ? 1.1 : 1), max: 1, col: pick(cols), size: k === 'chip' ? rand(1.6, 3.6) : k === 'leaf' || k === 'petal' ? rand(2.4, 4.4) : k === 'goo' ? rand(1.8, 3.6) : rand(.8, 1.6),
      kind: k, rot: rand(0, 6.28), vr: rand(-12, 12), grav: k === 'spark' ? .25 : k === 'leaf' || k === 'petal' ? .35 : 1 });
  }
}
function dustAt(x, y, n = 5, big = 1) {
  for (let i = 0; i < n; i++) parts.push({ x: x + rand(-8, 8) * big, y: y + rand(-3, 3), z: rand(0, 4), vx: rand(-60, 60) * big, vy: rand(-8, 8), vz: rand(10, 50), life: rand(.35, .6), max: 1, col: '#d8c9a8', size: rand(3, 6) * big, kind: 'dust', rot: 0, vr: 0, grav: .05 });
}
// hit rings, slashes, flares and stars
function impact(kind, x, y, z, o = {}) { impacts.push(Object.assign({ kind, x, y, z, t: 0, life: .2, size: 20, col: '255,244,214', ang: 0 }, o)); }

// everything a blow on a foe does: bits, a slash, a ring, a flare; the harder the bigger
function hitFX(e, dir, pw, crit, m) {
  const S = SHED[e.type] || SHED.bandit, hx = e.x - dir * e.hw * .4, hz = e.z + hhOf(e) * .55;
  burst(hx, e.y, hz, S.cols, 6 + pw * 5 + (crit ? 6 : 0), S.kind, dir, pw);
  burst(hx, e.y, hz, ['#fff4d6', '#ffe08a'], 3 + pw * 3, 'spark', dir, pw);
  impact('slash', hx, e.y, hz, { life: .17, size: 22 + pw * 12, ang: rand(-.6, .6) + (m && m.launch ? -1.2 : 0), col: pw === 2 ? '255,214,120' : '255,248,230' });
  impact('ring', hx, e.y, hz, { life: .22, size: 10 + pw * 9, col: pw === 2 ? '255,214,120' : '255,244,214' });
  impact('flare', hx, e.y, hz, { life: .12, size: 22 + pw * 10 + (crit ? 14 : 0), col: crit ? '255,150,80' : '255,236,190' });
  if (crit) impact('star', hx, e.y, hz, { life: .3, size: 34 + pw * 10, col: '255,120,70' });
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
    const a = clamp(p.life / .25, 0, 1), sx = p.x, sy = p.y - p.z;
    g.save(); g.globalAlpha = p.kind === 'dust' ? .35 * a : a; g.translate(sx, sy); g.rotate(p.rot);
    if (p.kind === 'spark') { g.globalCompositeOperation = 'lighter'; g.strokeStyle = p.col; g.lineWidth = p.size; g.lineCap = 'round'; const l = Math.min(9, 2 + Math.hypot(p.vx, p.vz) * .03); g.rotate(-p.rot + Math.atan2(-p.vz, p.vx)); g.beginPath(); g.moveTo(-l, 0); g.lineTo(0, 0); g.stroke(); }
    else if (p.kind === 'leaf' || p.kind === 'petal') { g.fillStyle = p.col; g.beginPath(); g.ellipse(0, 0, p.size, p.size * .5, 0, 0, TAU); g.fill(); }
    else if (p.kind === 'goo') { g.fillStyle = p.col; g.beginPath(); g.arc(0, 0, p.size * (p.z <= 0 ? 1.4 : 1), 0, TAU); g.fill(); }
    else if (p.kind === 'dust') { g.fillStyle = p.col; g.beginPath(); g.arc(0, 0, p.size, 0, TAU); g.fill(); }
    else { g.fillStyle = p.col; g.fillRect(-p.size, -p.size * .7, p.size * 2, p.size * 1.4); }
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
