'use strict';
// ---------- the moveset's special mechanics and hand-built poses ----------
// game.js calls moveExtras() every frame of a move, learnedCue() when a learned move starts; draw.js asks MOVE_POSE
// for a move's own pose after the generic one is built, and blends the prince's final pose from frame to frame.
const sstep = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const span = (k, a, b) => clamp((k - a) / (b - a), 0, 1);

// ---------- mechanics ----------
function airHeavyHold(m) { // hold Heavy through the air heavy and it turns into the weapon's learned dive
  const tree = WEAPONS[P.w].tree;
  if (m.key === 'JH' && input.heavy && (P.holdH || 0) >= .2 && unlocked(tree.AH) && P.z > 8) { begin(tree.AH); return true; }
  return false;
}
function moveExtras(m, k, dt, airborne) {
  if (airHeavyHold(m)) return true;
  if (P.specialT > 0) learnedTrail(dt);
  if (m.slamDrop && airborne && k >= m.slamDrop) P.vz = Math.min(P.vz, -430); // the hammer pulls him down out of the flip
  if (m.drag && k < m.drag && P.z < 3 && Math.random() < dt * 45) { // the head scraping the street throws sparks
    const sx = P.x + rand(-62, 62);
    parts.push({ x: sx, y: P.y + rand(-4, 4), z: 2, vx: rand(-120, 120), vy: 0, vz: rand(60, 200), life: .35, max: .35, col: pick(['#FFD27A', '#FF9A5A', '#FFF4D8']), size: rand(1.5, 2.6), shape: 'star', rot: 0, vr: 6 });
    if (Math.random() < .3) dust(sx, P.y, 1);
  }
  if (m.slide && k < .62 && Math.random() < dt * 30) dust(P.x - P.facing * 6, P.y, 1);
  if (m.vortex && k < m.vortex) for (const e of enemies) { // the whirlwind draws them in after him: each is pulled toward a ring just outside the staff's sweep, and up off the street as he rises
    if (e.dead || e.boss || Math.abs(e.x - P.x) > 170 || Math.abs(e.y - P.y) > 44) continue;
    const side = Math.sign(e.x - P.x) || -P.facing, a = Math.min(1, dt * 6);
    e.x += (P.x + side * (e.hw + 34) - e.x) * a; e.y += (P.y - e.y) * a * .5;
  }
  if (m.turnAt) { // the vault: carried clean over whoever is ahead, and turned to face them as he comes down
    if (P.vaultVx === undefined) {
      const foe = enemies.filter(e => !e.dead && (e.x - P.x) * P.facing > -4 && (e.x - P.x) * P.facing < 180 && Math.abs(e.y - P.y) < 40).sort((a, b) => Math.abs(a.x - P.x) - Math.abs(b.x - P.x))[0];
      P.vaultFoe = foe || null; const travel = foe ? Math.abs(foe.x - P.x) + foe.hw + 30 : 90;
      P.vaultVx = P.facing * travel / (2 * (m.hop || 300) / GRAV);
    }
    if (airborne) P.vx = P.vaultVx; else if (P.turned) P.vx *= Math.pow(.001, dt);
    if (airborne && k < .5 && Math.random() < dt * 22) addGhost(false); // pale afterimages trace the flip
    for (const [n, at] of [[1, .2], [2, .36]]) if (k >= at && (P.vaultChip || 0) < n) { P.vaultChip = n; // two quick hits as the staff whirls round through the vault (the big blow still comes at the end)
      for (const e of enemies) if (!e.dead && Math.abs(e.x - P.x) < 62 + e.hw && Math.abs(e.y - P.y) < 30 && Math.abs(e.z - P.z) < 90) { const d = 4 * wMult(P.w); strike(e, d, Math.sign(e.x - P.x) || P.facing, { dmg: d, kb: 30, launch: 0, power: 0, noStun: 1, chip: 1 }); } }
    if (k < .2) P.vaultChip = 0;
    if (!P.turned && k >= m.turnAt) { P.turned = true; if (P.vaultFoe) P.facing = -P.facing; } // nobody to vault over: he just lands facing on
  }
  if (m.tornado && !P.stormed && k >= m.h[0] + .1) { // the staff tears a whirlwind loose
    P.stormed = true; sfx('whoosh');
    { const tp = { owner: 'p', tornado: 1, x: P.x + P.facing * 50, y: P.y, z: 0, vx: P.facing * 150, life: 2.4, max: 2.4, dmg: Math.round(m.tornado * wMult(P.w) * (m.pmul || 1)), perfect: m.perfect, hitT: new Map(), hit: new Set(), seed: Math.random() * 9 }; projs.push(window.tornadoSpawn ? tornadoSpawn(tp) : tp); } // (its form by the staff in hand: staffproj.js)
  }
  if (m.blink && P.blinkList && P.blinkList.length) { // Hellride: step out of Shadow beside each of them in turn
    const n = P.blinkList.length, slot = (m.h[1] - m.h[0]) / n, i = Math.floor((k - m.h[0]) / slot);
    if (k >= m.h[0] && i >= P.blinkI && i < n) {
      P.blinkI = i + 1; const e = P.blinkList[i];
      if (!e.dead) {
        addGhost(true);
        for (let j = 0; j < 8; j++) parts.push({ x: P.x + rand(-8, 8), y: P.y + rand(-3, 3), z: rand(6, 50), vx: rand(-40, 40), vy: 0, vz: rand(10, 50), life: .4, max: .4, col: pick(['rgba(42,24,64,.8)', 'rgba(90,60,140,.7)']), size: rand(4, 7), shape: 'puff', rot: 0, vr: 0 });
        const side = i % 2 ? 1 : -1;
        P.x = e.x + side * (e.hw + 26); P.y = e.y; P.facing = -side; P.vx = 0;
        addGhost(true);
        const hs = hitstop; strike(e, m.dmg * wMult(P.w) * (P.blinkTwin && i > 0 ? .65 : 1), P.facing, m); P.hits.set(e, P.t); // (the twin ride's second thrust is the lighter one)
        if (P.blinkI > 1) hitstop = Math.max(hs, Math.min(hitstop, .06)); // only the first thrust gets the full crit freeze: the rest keep the ride moving
        fx.push({ kind: 'slash', x: e.x, y: e.y, z: e.z + e.hh * .55, ang: rand(-.3, .3), t: .3, max: .3, size: 34 + e.hw, col: '#C8D0FF' }); sfx('slice');
      }
    }
    if (P.blinkDouble && k >= m.h[0]) { // the third glint: every one he steps to is run through twice, the second thrust a beat after the first
      const off = Math.min(slot * .45, .15 / m.dur), j = Math.floor((k - m.h[0] - off) / slot);
      if (j >= (P.blinkJ || 0) && j < n && j < P.blinkI) {
        P.blinkJ = j + 1; const e = P.blinkList[j];
        if (!e.dead && enemies.includes(e)) {
          const hs = hitstop; strike(e, m.dmg * wMult(P.w) * .65, P.facing, m); P.hits.set(e, P.t);
          hitstop = Math.max(hs, Math.min(hitstop, .06));
          fx.push({ kind: 'slash', x: e.x, y: e.y, z: e.z + e.hh * .6, ang: rand(-.3, .3) + 1.2, t: .26, max: .26, size: 28 + e.hw, col: '#E8D8FF' }); sfx('slice');
        }
      }
    }
  }
  if (m.twinAt && !P.twinDone && k >= m.twinAt) rapierTwin(m);
  return false;
}
// ---------- the rapier's charge (game.js, state 'charge'): two glints down the blade, then the Rose Thrust ----------
function rapierChime(lvl) { // a small clear chime for each glint, a note higher and brighter for the second, and a deeper, darker one for the third
  if (typeof sfxOn === 'undefined' || !sfxOn || !actx) return;
  try { if (lvl >= 3) [523, 784, 1047, 1568].forEach((f, i) => tone(f, .36 - i * .05, i ? 'sine' : 'triangle', .07, 0, i * .06)); else (lvl === 2 ? [1976, 2637, 3322] : [1760, 2349]).forEach((f, i) => tone(f, .24 - i * .04, 'sine', lvl === 2 ? .07 : .055, 0, i * .05)); } catch (err) {}
}
function rapierChargeCue(lvl) {
  rapierChime(lvl);
  const hx = P.x + P.facing * 24, hz = P.z + 56; // about where the guard is, drawn back by his shoulder
  if (lvl === 2) for (let i = 0; i < 4; i++) parts.push({ x: hx + P.facing * rand(0, 8), y: P.y + rand(-2, 2), z: hz + rand(-3, 3), vx: P.facing * rand(30, 110), vy: rand(-8, 8), vz: rand(70, 150), life: rand(.45, .7), max: .7, col: pick(['#C8506A', '#E07890', '#F2A8B8']), size: rand(2, 3), shape: 'tuft', rot: rand(0, TAU), vr: rand(-9, 9) }); // a flick of rose petals off the guard
  if (lvl === 3) for (let i = 0; i < 5; i++) parts.push({ x: hx + rand(-4, 4), y: P.y + rand(-3, 3), z: hz + rand(-4, 4), vx: rand(-20, 20), vy: 0, vz: rand(10, 40), life: .4, max: .4, col: pick(['rgba(42,24,64,.7)', 'rgba(90,60,140,.6)']), size: rand(2.5, 4), shape: 'puff', rot: 0, vr: 0 }); // a breath of Shadow off the guard
}
function rapierRelease(lvl) { // let go: a tap is the Lunge; charged, the charged lunge or Rose Thrust, or once it is learned the Hellride
  const T = WEAPONS.rapier.tree;
  if (lvl < 1) { begin(T.H); return; }
  const on = enemies.filter(e => !e.dead && e.x > camX - e.hw && e.x < camX + VW + e.hw);
  const foe = lvl >= 2 && on.length === 1 ? on[0] : null; // the second glint, and exactly one on screen (a boss counts): the blade strikes them twice
  if (unlocked(T.HC)) { // Hellride: the first glint rides as it always has; the second, against a lone foe, steps out of Shadow beside them twice;
    // the third (held past 1.5 s) runs every one of them through twice
    if (lvl >= 3) { begin(T.HC); P.blinkDouble = true; P.blinkJ = 0; return; }
    begin(foe ? Object.assign({}, T.HC, { dur: .7, h: [.12, .62] }) : T.HC);
    if (foe && P.blinkList && P.blinkList.length === 1 && P.blinkList[0] === foe) { P.blinkList.push(foe); P.blinkTwin = true; }
    return;
  }
  if (lvl === 1) { begin(T.HC1); return; }
  if (foe && Math.abs(foe.x - P.x) < 300) P.facing = Math.sign(foe.x - P.x) || P.facing;
  begin(foe ? Object.assign({}, T.HC2, T.HC2.lone, { lone: null }) : T.HC2);
  P.twinE = foe; P.twinDone = false;
}
function rapierTwin(m) { // out of the lunge he recovers half a step and runs the lone foe through a second time
  P.twinDone = true; const e = P.twinE;
  if (!e || e.dead || !enemies.includes(e)) return;
  const dx = (e.x - P.x) * P.facing;
  if (dx > e.hw + 70) P.x += P.facing * Math.min(50, dx - e.hw - 70); // (a short step after them if the first thrust drove them back)
  P.vx = dx > e.hw + 50 ? P.facing * 160 : 0; // (already close: he stabs from where he stands)
  const d2 = (e.x - P.x) * P.facing;
  if (d2 < -e.hw - 10 || d2 > m.x1 + e.hw + 40 || Math.abs(e.y - P.y) > 44 || !zOverlap(P.z - 6, 90, e.z, e.hh)) return;
  const m2 = Object.assign({}, m, { kb: m.twinKb || m.kb, twinAt: 0, lunge: 0, power: 2, wall: 1 }); // (the first stab only pins them; the second is the heavy one)
  strike(e, m.dmg * (m.twinDmg || .65) * wMult(P.w), P.facing, m2); P.hits.set(e, P.t);
  fx.push({ kind: 'slash', x: e.x - P.facing * e.hw * .3, y: e.y, z: e.z + e.hh * .55, ang: 0, t: .22, max: .22, size: 26 + e.hw * .5, col: '#F2E4EC' }); sfx('slice');
}
// ---------- the perfect charge (game.js, chargeTiming): the window's cues, and the release ----------
function chargeGlint(pc, dt) { // while the window is open, white-gold sparks off the weapon; once the last one has passed, the glow gutters and smokes
  const hx = P.x - P.facing * 4, hz = P.z + 62;
  if (pc.open && P.clvl) {
    if (P.pcShown !== pc.at) { P.pcShown = pc.at; fx.push({ kind: 'ring', x: P.x, y: P.y, z: P.z + 46, t: .14, max: .14, r: 34, col: '#FFF4D0' }); } // the window opens: a quick ring of light
    for (let i = 0; i < 3; i++) parts.push({ x: hx + rand(-16, 16), y: P.y + rand(-3, 3), z: hz + rand(-22, 18), vx: rand(-30, 30), vy: 0, vz: rand(20, 90), life: .22, max: .22, col: pick(['#FFFFFF', '#FFF4D0', '#FFE08A']), size: rand(1.6, 2.8), shape: 'star', rot: rand(0, TAU), vr: rand(-8, 8) });
  } else if (pc.over > 0 && Math.random() < dt * (6 + 10 * (1 - pc.mul) / (1 - PC_FLOOR))) // over-held: a thin dark smoke off the weapon, thickening as it sours
    parts.push({ x: hx + rand(-12, 12), y: P.y + rand(-3, 3), z: hz + rand(-16, 10), vx: rand(-10, 10), vy: 0, vz: rand(14, 34), life: .5, max: .5, col: pick(['rgba(70,56,52,.55)', 'rgba(110,90,70,.45)']), size: rand(3, 5), shape: 'puff', rot: 0, vr: 0 });
}
function perfectGlow() { // the charge's glow on the weapon: steady white-gold through the window, dimming and wavering once over-held (null: leave it be)
  if (!P || P.state !== 'charge') return null;
  const pc = chargeTiming(WEAPONS[P.w]);
  if (pc.open && P.clvl) return 'rgba(255,250,228,.98)';
  if (pc.over > 0) { const q = (pc.mul - PC_FLOOR) / (1 - PC_FLOOR), t = performance.now() / 1000;
    return `rgba(200,150,80,${(.12 + .5 * q * (.65 + .35 * Math.sin(t * 29) * Math.sin(t * 7.3))).toFixed(2)})`; }
  return null;
}
function perfectCue() { // let go in the window: as the bow's perfect release, a word, a flash and a spray of white-gold
  floatText(P.x, P.y, 96, 'PERFECT', '#FFE08A', 15); flashT = Math.max(flashT, .06);
  burst(P.x + P.facing * 20, P.y, P.z + 52, ['#FFE08A', '#FFFFFF'], 14, 'spark', P.facing, true);
  fx.push({ kind: 'ring', x: P.x, y: P.y, z: P.z + 46, t: .22, max: .22, r: 44, col: '#FFF4D0' });
  sfx('crit');
}
function landFx(m) { // a move that comes down with a payload (game.js, onLand: m.land)
  if (P.w === 'sword') { // the Wheel of Steel bites into the street: a gash of light across the stones, grit and sparks thrown up both ways
    fx.push({ kind: 'slash', x: P.x + P.facing * 30, y: P.y, z: 4, ang: 0, t: .3, max: .3, size: 90, col: '#E8E0FF' });
    burst(P.x + P.facing * 30, P.y, 6, ['#FFFFFF', '#D8D0F0', '#EED48A'], 14, 'spark', 0, true);
    hitstop = Math.max(hitstop, .06); shakeMag = Math.max(shakeMag, 10);
  }
}
function rapierChargePose(pose) { // en garde and drawn back: weight settling on the back leg, the point held level at them
  const q = sstep(Math.min(1, (P.ct || 0) / .4));
  pose.crouch = 0; pose.glow = ''; pose.walk = 0; pose.trail = 0;
  pose.legs = { f: lerp(7, 10, q), b: lerp(-7, -12, q), fk: lerp(9, 6, q), bk: lerp(9, 13, q) }; pose.sink = lerp(2, 5, q); pose.lean = lerp(.04, -.06, q);
  pose.arm = lerp(.08, .3, q) - pose.lean * .9; pose.elbow = lerp(.3, 1.2, q); pose.grip = lerp(.15, .95, q); pose.ext = lerp(-.1, -.3, q); // the sword hand drawn back by the shoulder, the blade kept level
  rapierOffHand(pose, 'guard', 0, q);
  pose.rGlint = { lvl: P.clvl || 0, k: P.clvl ? ((P.ct || 0) - (P.clAt || 0)) / .26 : 9 }; // the glint runs down the blade (art_rapier.js)
  pose.glow = perfectGlow() || ''; // the perfect window: the blade flares white-gold (and sours past the last glint)
}
{ const _pp = playerPose; playerPose = function () { const pose = _pp(); if (P && P.state === 'charge' && P.w === 'rapier' && !pose.down) rapierChargePose(pose); return pose; }; }
function tornadoTick(p, dt) { // the staff's whirlwind: drags whoever it touches into itself and beats at them, then throws them all
  p.vx *= Math.pow(.6, dt);
  const now = p.max - p.life, end = p.life <= dt;
  const hs = hitstop, sh = shakeMag; // its many small blows don't freeze the game the way a hand-struck blow does
  for (const e of enemies) {
    if (e.dead || Math.abs(e.x - p.x) > 46 + e.hw * .5 || Math.abs(e.y - p.y) > 30) continue;
    if (!e.boss) { e.x += (p.x - e.x) * Math.min(1, dt * 5); e.y += (p.y - e.y) * Math.min(1, dt * 3); }
    const last = p.hitT.get(e);
    if (end) { strike(e, p.dmg * 1.6, Math.sign(e.x - P.x) || 1, { key: 'HC', dmg: p.dmg, kb: 260, launch: 520, power: 2, crit: p.perfect }); continue; } // (a perfect release: the throw at the end is a sure critical)
    if (last === undefined || now - last >= .2) { p.hitT.set(e, now); strike(e, p.dmg, Math.sign(p.vx) || 1, { key: 'HC', dmg: p.dmg, kb: 0, launch: 160, power: 1 }); }
  }
  if (!end) { hitstop = Math.max(hs, Math.min(hitstop, .015)); shakeMag = Math.max(sh, Math.min(shakeMag, 2)); }
  if (Math.random() < dt * 30) parts.push({ x: p.x + rand(-20, 20), y: p.y + rand(-4, 4), z: rand(0, 20), vx: rand(-90, 90), vy: 0, vz: rand(120, 260), life: .5, max: .5, col: pick(['#B8A47E', '#8A7458', 'rgba(200,240,230,.8)']), size: rand(2, 3.5), shape: 'tuft', rot: rand(0, 6), vr: 9 });
  if (end) { fx.push({ kind: 'ring', x: p.x, y: p.y, z: 2, t: .4, max: .4, r: 70, col: '#BFF5E8', flat: 1 }); sfx('whoosh'); }
}
function drawTornado(p, t) {
  const a = Math.min(1, p.life * 2, (p.max - p.life) * 4), x = p.x, y = p.y;
  onPage(() => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 2, x, y, 50); g.addColorStop(0, `rgba(126,194,176,${.35 * a})`); g.addColorStop(1, 'rgba(126,194,176,0)');
    ctx.fillStyle = g; ell(x, y, 50, 14); ctx.fill();
    ctx.lineCap = 'round';
    for (let i = 0; i < 14; i++) { // bands of wind wound round a funnel that widens as it climbs
      const h = i / 13, r = 10 + h * 34, yy = y - h * 104, ph = t * 11 + i * .9 + p.seed, w = Math.sin(ph);
      ctx.strokeStyle = i % 3 ? `rgba(200,240,230,${(.25 + .3 * h) * a})` : `rgba(255,255,255,${.45 * a})`; ctx.lineWidth = 1.2 + 2.2 * (1 - h);
      ctx.beginPath(); ctx.ellipse(x + w * 4 * h, yy, r, r * .26, 0, ph % TAU, ph % TAU + 3.6); ctx.stroke();
    }
    ctx.restore();
  });
}

// ---------- the learned-move cue ----------
// short and gilded: a bright chime, a little flourish of gold scrollwork, a gold rim round the prince, gold afterimages
// tracing the swing, and a beat of hitstop on the first blow it lands
function learnedCue(m) {
  P.specialT = P.specialMax = .5; P.specialHit = true; P.goldT = 0;
  sfx('learned');
  fx.push({ kind: 'gild', x: P.x + P.facing * 6, y: P.y, z: P.z + 60, t: .5, max: .5, dir: P.facing, tone: gildTone(m) });
}
// the flourish's colour: gold for every move, but violet and blood for a cursed weapon's own moves, and white fire for
// those same moves once the weapon is purified (cursedw.js)
function gildTone(m) { if (!m || !m.cw) return ''; const c = typeof save !== 'undefined' && save && save.cw && P && save.cw[P.w]; return c && c.pure ? 'pure' : 'cursed'; }
const GILD_TONE = { '': ['#FFE2A0', '#FFF4D0', '#FFFFFF', null], cursed: ['#B070E0', '#E83A5A', '#F0C8FF', '120,30,90'], pure: ['#FFFFFF', '#FFF8E0', '#FFFFFF', '255,244,200'] };
function learnedTrail(dt) {
  P.goldT = (P.goldT || 0) - dt;
  if (P.goldT <= 0 && P.specialT > .1 && ghosts.length < 18) { P.goldT = .04; ghosts.push({ x: P.x, y: P.y, z: P.z, facing: P.facing, pose: playerPose(), a: .5 * P.specialT / (P.specialMax || .5), gold: 1 }); }
}
function learnedFirstHit(e, dir) {
  P.specialHit = false; hitstop = Math.max(hitstop, .11);
  const hz = e.z + e.hh * .55;
  burst(e.x, e.y, hz, ['#FFE9A0', '#EED48A', '#FFFFFF'], 12, 'spark', dir, true);
  fx.push({ kind: 'ring', x: e.x, y: e.y, z: hz, t: .26, max: .26, r: 34, col: '#FFE9A0' });
}
function drawLearnedRim(pose) { // a gold rim of light just outside his silhouette; drawn under the ink layer so only the rim shows
  const a = clamp(P.specialT / (P.specialMax || .5), 0, 1); if (a <= 0) return;
  onMain(() => {
    ctx.globalCompositeOperation = 'lighter';
    const cy = P.y - P.z - 34, g = ctx.createRadialGradient(P.x, cy, 4, P.x, cy, 62);
    g.addColorStop(0, `rgba(255,214,120,${.22 * a})`); g.addColorStop(1, 'rgba(255,214,120,0)'); ctx.fillStyle = g; ell(P.x, cy, 62, 56); ctx.fill();
    TINT = '#F2C866';
    for (const [dx, dy] of [[2.6, 0], [-2.6, 0], [0, 2.6], [0, -2.6]]) drawPlayerAt(P.x + dx, P.y + dy, P.z, P.facing, Object.assign({}, pose, { noSim: 1 }), .5 * a);
    TINT = null;
  });
}
function drawGild(f) { // a gilded flourish: two scrolls curling out from a lozenge, opening and fading
  const k = f.t / f.max, o = 1 - k, s = .7 + o * .5, T = GILD_TONE[f.tone || ''] || GILD_TONE[''];
  ctx.translate(f.x, f.y - f.z); ctx.scale(s, s); ctx.globalAlpha = Math.min(1, k * 2.2);
  if (T[3] && !FLASH && !TINT) { const g = ctx.createRadialGradient(0, 0, 2, 0, 0, 30); g.addColorStop(0, `rgba(${T[3]},.55)`); g.addColorStop(1, `rgba(${T[3]},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.fill(); } // (a cursed one smoulders, a purified one shines)
  ctx.lineCap = 'round'; ctx.strokeStyle = C(T[0]); ctx.lineWidth = 2;
  for (const d of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(d * 5, 0); ctx.bezierCurveTo(d * 14, -9, d * 24, -2, d * 20, 4); ctx.bezierCurveTo(d * 17, 8, d * 12, 4, d * 15, 1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(d * 5, 1); ctx.quadraticCurveTo(d * 16, 9, d * 28, 3); ctx.stroke();
  }
  ctx.fillStyle = C(T[1]); ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(4, 0); ctx.lineTo(0, 6); ctx.lineTo(-4, 0); ctx.closePath(); ctx.fill();
  ctx.rotate(o * 2); ctx.fillStyle = C(T[2]); for (let i = 0; i < 4; i++) { ctx.rotate(TAU / 4); ctx.fillRect(9 + o * 14, -.8, 3, 1.6); }
}

// ---------- poses ----------
const ARM_REACH = 19;
function groundGrip(pose, len, sinkY = 0) { // keep a dragged weapon's far end on the street, not through it
  const a = pose.arm, s = Math.sin(a), lim = clamp((30 + sinkY) / len, .2, .95);
  if (s > lim) { const d = Math.cos(a) >= 0 ? Math.asin(lim) : Math.PI - Math.asin(lim); pose.grip = d - a; }
}
function goldify(pose) { // during a learned move the swing's trail turns to gold and burns a little wider
  if (pose.trail && pose.trailFrom !== undefined) { const d = (pose.arm ?? 1.1) - pose.trailFrom; if (Math.abs(d) > 2.3) pose.trailFrom = pose.arm - Math.sign(d) * 2.3; } // a trail shows the last of the swing, not a whole circle
  if (!(P.specialT > 0)) return;
  const col = 'rgba(255,214,120,.98)';
  if (pose.trail) { pose.trailCol = col; pose.trailW = (pose.trailW || 6) + 2.5; }
  if (pose.flat) pose.flat = Object.assign({}, pose.flat, { col, w: pose.flat.w + 2.5 });
  if (pose.streak) pose.streak = Object.assign({}, pose.streak, { col });
  if (!pose.glow) pose.glow = `rgba(255,214,120,${(.6 * P.specialT / (P.specialMax || .5)).toFixed(2)})`;
}
const tcolOf = (m) => brandT > 0 ? `rgba(${ELEMENTS[brandEl].rgb},.95)` : m.power === 2 ? 'rgba(216,170,85,.95)' : TRAIL[P.w];
const ring = (pose, m, r, w) => { pose.flat = { r, k: .96, rev: false, col: tcolOf(m), w }; };
const MOVE_POSE = {
  // ---- fists ----
  'fists:H'(pose, m, k) { // Crescent Backfist: coil, the lead fist cocked across the chest, then a whole turn on the lead foot,
    // the arm flung out level so the back of the fist comes round twice through the space in front of him
    const h0 = m.h[0], h1 = m.h[1]; pose.trail = 0; pose.yaw = 0; pose.spin = 0;
    if (k < h0) { const q = ease(k / h0);
      pose.sink = 7 * q; pose.lean = .22 * q; pose.yaw = -.55 * q; pose.legs = { f: 10, b: -9, fk: 4 + 5 * q, bk: 3 + 5 * q };
      pose.arm = lerp(1, 2.5, q); pose.elbow = lerp(1.9, 2.3, q); pose.backArm = lerp(1.3, 1.6, q); pose.backElbow = 2.3;
    } else if (k < h1) { const q = span(k, h0, h1), s = ease(q);
      pose.spin = TAU * s; pose.sink = lerp(7, 3, s); pose.lean = lerp(.22, .08, s); pose.legs = { f: 9, b: -8, fk: 6, bk: 5 + 3 * Math.sin(q * Math.PI) };
      pose.arm = lerp(.35, -.05, s); pose.elbow = .2; pose.ext = .9; pose.backArm = 1.6; pose.backElbow = 2.4;
      pose.trail = 26; pose.trailFrom = .5; pose.trailCol = 'rgba(255,236,190,.8)'; pose.trailW = 3.5; pose.flow = 3;
    } else { const q = ease(span(k, h1, 1));
      pose.sink = lerp(3, 2, q); pose.lean = lerp(.08, .06, q); pose.legs = { f: 9, b: -8, fk: lerp(6, 4, q), bk: lerp(5, 3, q) };
      pose.arm = lerp(-.05, 1, q); pose.elbow = lerp(.2, 1.9, q); pose.backArm = lerp(1.6, 1.3, q); pose.backElbow = lerp(2.4, 2, q);
    }
  },
  'fists:HH'(pose, m, k) { // Reeling Palms: the lead palm driven out, then the rear, each hand hauling back as the other goes, drawing them in
    const h0 = m.h[0], h1 = m.h[1]; pose.spin = 0; pose.trail = 0;
    pose.legs = { f: 11, b: -10, fk: 6, bk: 5 }; pose.sink = 6; pose.lean = .3;
    if (k < h0) { const q = ease(k / h0); pose.yaw = -.3 * q; pose.arm = lerp(1, .9, q); pose.elbow = lerp(1.9, 2.4, q); pose.backArm = lerp(1.3, .9, q); pose.backElbow = lerp(2, 2.2, q); return; }
    if (k < h1) { const q = span(k, h0, h1), a = q < .5 ? ease(q * 2) : 1 - ease((q - .5) * 2), b = q < .5 ? 0 : ease((q - .5) * 2);
      pose.yaw = lerp(-.3, .35, q); pose.shift = lerp(-.6, .8, q);
      pose.arm = lerp(.9, -.02, a); pose.elbow = lerp(2.3, .1, a); pose.ext = a; // the lead palm out, then hauled back
      pose.backArm = lerp(.9, .02, b); pose.backElbow = lerp(2.2, .1, b); // the rear palm out after it
      pose.trail = 12; pose.trailFrom = .3; pose.trailCol = 'rgba(255,236,190,.7)'; pose.trailW = 2.5; pose.flow = 2; return; }
    const q = ease(span(k, h1, 1)); pose.yaw = lerp(.35, 0, q); pose.shift = lerp(.8, 0, q); pose.sink = lerp(6, 2, q); pose.lean = lerp(.3, .06, q);
    pose.arm = lerp(.6, 1, q); pose.elbow = lerp(1.6, 1.9, q); pose.backArm = lerp(.02, 1.3, q); pose.backElbow = lerp(.1, 2, q);
  },
  'fists:HHH'(pose, m, k) { // Dragon's Wake: a storm of palms, left right left right, that holds them up off the street; then he
    // sinks into the knees and comes up through them with an uppercut that sends them up into the air
    const F = m.fin ? m.fin.at : (m.finBase ? m.finBase.fin.at : .68), h0 = (m.finBase || m).h[0]; pose.spin = 0; pose.trail = 0;
    pose.legs = { f: 12, b: -11, fk: 7, bk: 6 }; pose.sink = 7; pose.lean = .34;
    if (k < F - .06) { const r = Math.max(0, (k - h0)) * m.dur * 26, a = .5 + .5 * Math.sin(r * Math.PI), b = 1 - a; // (the palms take turns, several to the second)
      pose.yaw = .12 * Math.sin(r * Math.PI); pose.shift = .4 * Math.sin(r * Math.PI);
      pose.arm = lerp(.9, -.05, a); pose.elbow = lerp(2.3, .12, a); pose.ext = a;
      pose.backArm = lerp(.9, .05, b); pose.backElbow = lerp(2.3, .12, b);
      pose.flow = 2; // (no trail on the flurry: the palms are seen, not smeared out past where they reach)
      return; }
    if (k < F) { const q = ease(span(k, F - .06, F)); // (he drops into the knees, the lead fist sunk down by the hip)
      pose.sink = lerp(7, 13, q); pose.yaw = -.45 * q; pose.lean = lerp(.34, .3, q); pose.arm = lerp(.4, 1.35, q); pose.elbow = lerp(1, 1.7, q); pose.ext = 0;
      pose.backArm = lerp(.4, 1.1, q); pose.backElbow = lerp(1, 2.4, q); return; }
    if (k < F + .14) { const q = ease(span(k, F, F + .08)); // the uppercut: up off the legs, the hips turning through, the fist rising close past the chin
      pose.sink = lerp(13, 0, q); pose.yaw = lerp(-.45, .3, q); pose.lean = lerp(.3, -.14, q); pose.legs = { f: lerp(12, 14, q), b: lerp(-11, -13, q), fk: lerp(7, 3, q), bk: lerp(6, 1, q) };
      pose.arm = lerp(1.35, -1.38, q); pose.elbow = lerp(1.7, .75, q); pose.ext = 0;
      pose.backArm = 1.1; pose.backElbow = 2.4; // (the other hand stays up at the guard)
      if (q < .95) { pose.trail = 16; pose.trailFrom = 1.1; pose.trailCol = 'rgba(255,226,150,.8)'; pose.trailW = 3; } // (a short arc up the line of the fist)
      pose.glow = 'rgba(255,226,150,.5)'; return; }
    const q = ease(span(k, F + .14, 1)); pose.sink = lerp(0, 2, q); pose.lean = lerp(-.14, .06, q); pose.yaw = lerp(.3, 0, q); pose.legs = { f: lerp(14, 9, q), b: lerp(-13, -8, q), fk: lerp(3, 4, q), bk: lerp(1, 3, q) };
    pose.arm = lerp(-1.38, 1, q); pose.elbow = lerp(.75, 1.9, q); pose.backArm = lerp(1.1, 1.3, q); pose.backElbow = lerp(2.4, 2, q);
  },
  'fists:X'(pose, m, k) { // Rising Fist: sink into the knees with the lead fist dropped to the hip, then drive up off the legs, the fist
    // travelling close up the body past the chin, the hips turning through, and he goes up with it, the arm finishing long overhead
    const t = k * m.dur, t0 = m.dur * m.h[0] * .8, t1 = m.dur * m.h[1], air = !!m.rise; // (absolute times: the grounded fallback, rise 0, is shorter)
    pose.trail = 0; pose.streak = null; delete pose.sweep; pose.spin = 0; pose.rot = 0; pose.ext = 0; pose.flow = 0;
    if (t < t0) { const q = ease(t / t0); // the load: knees bent, hips turned away, the lead shoulder dropped and the fist down by the hip
      pose.sink = 12 * q; pose.lean = .36 * q; pose.yaw = -.34 * q; pose.shift = -1.2 * q;
      pose.legs = { f: 10, b: -10, fk: 3 + 9 * q, bk: 3 + 8 * q };
      pose.arm = lerp(1, 1.55, q); pose.elbow = lerp(1.9, 1.45, q); // the upper arm let down beside the ribs, the forearm level in front: the fist down at the hip
      pose.backArm = lerp(1.3, 1.15, q); pose.backElbow = lerp(2, 2.2, q); // the rear fist guarding the chin
    } else if (t < t1 + .03) { const q = sstep((t - t0) / (t1 + .03 - t0)); // the drive: legs straighten, hips turn through, the fist rises in a tight arc up the body
      pose.sink = lerp(12, -3, q); pose.lean = lerp(.36, -.1, q); pose.yaw = lerp(-.34, .3, q); pose.shift = lerp(-1.2, .8, q);
      pose.legs = air ? { f: lerp(10, 7, q), b: lerp(-10, -9, q), fk: lerp(12, 11, q), bk: lerp(11, 0, q), fl: 17 * q } : { f: 10, b: lerp(-10, -8, q), fk: lerp(12, 2, q), bk: lerp(11, 1, q), bh: .7 * q }; // the lead knee driven up, the back leg long beneath him (on the street: up onto the back toes)
      pose.arm = lerp(1.55, -.5, q); pose.elbow = lerp(1.45, 1.2, q); // the elbow stays bent: the fist goes up close to the body, not round it
      pose.backArm = lerp(1.15, 1.5, q); pose.backElbow = lerp(2.2, 2.45, q); // the off hand pulled in to the ribs
      pose.flow = 3 * q;
    } else if (air) { const q = sstep((t - t1 - .03) / .14), d = sstep(span(k, .8, 1)); // the follow-through: carried up behind the fist, the arm reaching long overhead
      pose.sink = -3; pose.lean = lerp(-.1, -.16, q) * (1 - d) + .04 * d; pose.yaw = lerp(.3, .22, q) * (1 - d) + .1 * d; pose.shift = .8 * (1 - d);
      pose.legs = { f: lerp(7, 6, d), b: lerp(-9, -4, d), fk: lerp(11, 10, d), bk: lerp(0, 8, d), fl: lerp(17, 10, d), bl: 7 * d }; // the lead knee high, the other leg long; near the top both fold up toward the jump's
      pose.arm = lerp(-.5, -1.32, q) + .2 * d; pose.elbow = lerp(1.2, .3, q) + .25 * d; pose.ext = .5 * q * (1 - d);
      pose.backArm = 1.5; pose.backElbow = 2.45; pose.flow = 3;
    } else { const q = sstep((t - t1 - .03) / Math.max(.05, m.dur - t1 - .03)); // grounded (it could not leave the street): the fist comes back to the guard
      pose.sink = lerp(-3, 2, q); pose.lean = lerp(-.1, .06, q); pose.yaw = lerp(.3, 0, q); pose.legs = { f: 9, b: -8, fk: lerp(2, 3, q), bk: lerp(1, 3, q), bh: .7 * (1 - q) };
      pose.arm = lerp(-.5, 1, q); pose.elbow = lerp(1.2, 1.9, q); pose.backArm = lerp(1.5, 1.3, q); pose.backElbow = lerp(2.45, 2, q);
    }
  },
  'fists:D'(pose, m, k) { // Running Haymaker: pulled up off the run with the lead fist raised high, cocked above his head, then one short
    // overhand, the fist coming down from that upward angle and on into them, his whole body pitched forward behind it like a dash
    const h0 = m.h[0], h1 = m.h[1], air = P.z > 2;
    pose.trail = 0; pose.streak = null; delete pose.sweep; pose.spin = 0; pose.rot = 0; pose.ext = 0; delete pose.kick; delete pose.kickK;
    if (k < h0) { const q = ease(k / h0); // the wind-up: the weight back on the rear foot, the chest turned away, the fist raised high
      pose.arm = lerp(TAU + 1, 5.15, q); pose.elbow = lerp(1.9, 1.1, q); // lifted up in front from the guard: the upper arm raised almost straight up, the fist cocked just behind his head
      pose.backArm = lerp(1.3, .55, q); pose.backElbow = lerp(2, 1.1, q); // the rear hand pushed out in front, measuring
      pose.lean = lerp(.3, -.08, q); pose.yaw = -.25 * q; pose.sink = 2 + 4 * q; pose.shift = -1.6 * q;
      pose.legs = { f: lerp(9, 13, q), b: lerp(-9, -12, q), fk: lerp(5, 7, q), bk: lerp(4, 7, q) }; pose.flow = 8;
    } else if (k < h1 + .06) { const q = sstep((k - h0) / (h1 + .06 - h0)); // the throw: down from above and forward, the hips and chest turning through
      pose.lean = lerp(-.08, .8, q); pose.yaw = lerp(-.25, .55, q); pose.sink = lerp(6, 9, q); pose.shift = lerp(-1.6, 4, q); // pitched forward, low, the weight thrown over the front foot
      pose.arm = lerp(5.15, TAU + .1, q); pose.elbow = lerp(1.1, .15, q) + .25 * Math.sin(Math.PI * q); // the elbow kept a little bent on the way down, straightening into them
      pose.backArm = lerp(.55, 2.5, q); pose.backElbow = lerp(1.1, .7, q); // the rear arm flung back for balance
      pose.backReach = 0; pose.flow = 14;
      pose.legs = air ? { f: 14, b: -15, fk: 10, bk: 6, fl: 6 * q } : { f: lerp(13, 17, q), b: lerp(-12, -21, q), fk: lerp(8, 12, q), bk: lerp(3, 0, q), bh: .7 * q }; // the front knee driving forward, the back leg long behind
    } else { const q = sstep((k - h1 - .06) / (1 - h1 - .06)), r = sstep(span(k, .8, 1)); // the follow-through, landing on the front foot, then back to the guard
      pose.lean = lerp(.8, .2, r); pose.yaw = lerp(.55, .15, r); pose.sink = 9 * (1 - r) + 2 * r; pose.shift = 4 * (1 - r);
      pose.arm = lerp(TAU + .1, TAU + .35, q) * (1 - r) + (TAU + 1) * r; pose.elbow = lerp(.15, .4, q) * (1 - r) + 1.9 * r; // (TAU + 1 is the guard: the fist settles down into it)
      pose.backArm = lerp(2.5, 1.3, r); pose.backElbow = lerp(.7, 2, r); pose.flow = 10 * (1 - r);
      pose.legs = air ? { f: 14, b: -14, fk: 9, bk: 7 } : { f: lerp(17, 10, r), b: lerp(-21, -10, r), fk: lerp(12, 5, r), bk: lerp(0, 4, r), bh: .7 * (1 - r) };
    }
  },
  'fists:DA'(pose, m, k) { // Superman Punch: laid out in the air, the rear hand thrown long, the lead hand pulled back to the hip
    const h0 = m.h[0], h1 = m.h[1], e = k < h0 ? 0 : k < h1 ? Math.min(1, (k - h0) / ((h1 - h0) * .4)) : Math.max(0, 1 - (k - h1) / (1 - h1) * 1.2), l = k < h0 ? ease(k / h0) : 1;
    pose.trail = 0; pose.ext = 0; pose.streak = null;
    pose.rot = .38 * l * (.6 + .4 * e); pose.lean = .2 + .1 * e; pose.yaw = .4 * e;
    pose.backArm = lerp(1.3, -.12 - pose.lean - pose.rot * .5, e); pose.backElbow = lerp(2, .05, e); pose.backReach = .45 * e;
    pose.arm = lerp(1, 2.2, e); pose.elbow = lerp(1.9, 1.1, e);
    pose.legs = { f: lerp(7, 5, l), b: lerp(-7, -19, l), fk: lerp(4, 14, l), bk: lerp(3, -3, l) }; pose.sink = 2; pose.flow = 16;
  },
  // ---- hammer ----
  'hammer:H'(pose, m, k) { // Pivot Crusher: through his back, and the head comes round flat at chest height
    delete pose.sweep; pose.trail = 0;
    const s = sstep(span(k, .08, .6));
    pose.spin = -TAU * s - (k > .6 ? .35 * Math.sin(Math.PI * span(k, .6, 1)) : 0); // carried a little past, then unwinding
    pose.arm = k < .12 ? lerp(1.95, 2.4, ease(k / .12)) : lerp(2.4, .3, sstep(span(k, .12, .45))); pose.grip = lerp(.28, 0, span(k, 0, .3));
    pose.backArm = lerp(.9, 2.8, span(k, .1, .45)); pose.backElbow = .3;
    const hit = span(k, .4, .62), out = k > .62 ? 1 - span(k, .7, 1) : hit;
    pose.lean = lerp(-.12, .38, out); pose.sink = 4 + 5 * out; pose.legs = { f: 9 + 4 * out, b: -10 - 3 * out, fk: 5 + 4 * out, bk: 5 }; pose.flow = 8;
    if (k > .36 && k < .7) pose.flat = { r: 70, k: span(k, .36, .62), rev: false, col: tcolOf(m), w: 8 };
  },
  'hammer:HH'(pose, m, k) { // Rising Ruin: dragged low through the street, then up under them, the chest opening to us as he rises
    pose.yaw = lerp(-.3, .5, sstep(span(k, .2, .6))) * (k > .8 ? 1 - span(k, .8, 1) : 1);
    if (k < m.h[0]) pose.arm = lerp(.3, 2.4, ease(k / m.h[0]));
    groundGrip(pose, 70, pose.sink || 0);
    if (k > m.h[1]) { const q = ease(span(k, m.h[1], 1)); pose.arm = lerp(-2.5, -2.1, q); }
  },
  'hammer:HHH'(pose, m, k) { // Maelstrom Slam: two turns at arm's length, leaning back against the pull, then up and down into the street
    delete pose.sweep; pose.trail = 0; pose.flat = null;
    const sp = sstep(span(k, .06, .58));
    pose.spin = -2 * TAU * sp;
    if (k < .58) {
      pose.arm = lerp(1.95, .35, ease(span(k, 0, .12))); pose.grip = 0; pose.backArm = 2.9; pose.backElbow = .2; pose.lean = -.22 * ease(span(k, 0, .15)); pose.sink = 6;
      pose.legs = { f: 9 + 2 * Math.sin(k * 40), b: -9 + 2 * Math.sin(k * 40), fk: 6, bk: 6 }; pose.flow = 12;
      if (k > .1) ring(pose, m, 72, 8);
    } else if (k < .68) { const q = ease(span(k, .58, .68));
      pose.arm = lerp(.35, -2.75, q); pose.backArm = lerp(2.9, -2.6, q); pose.backElbow = .3; pose.lean = lerp(-.22, -.45, q); pose.sink = lerp(6, 1, q);
      pose.legs = { f: 7, b: -9, fk: 2, bk: 3 };
    } else { const q = ease(span(k, .68, .74)), r = span(k, .82, 1);
      pose.arm = lerp(-2.75, 1.45, q); pose.backArm = lerp(-2.6, 1.3, q); pose.backElbow = .2;
      pose.lean = lerp(-.45, .8, q) * (1 - .7 * r); pose.sink = lerp(1, 11, q) * (1 - .6 * r);
      pose.legs = { f: lerp(7, 13, q), b: lerp(-9, -12, q), fk: lerp(2, 9, q), bk: 1 + 3 * r };
      if (k < .8) { pose.trail = 66; pose.trailFrom = -2.75; pose.trailCol = tcolOf(m); pose.trailW = 9; }
    }
  },
  'hammer:JH'(pose, m, k) { // Somersault Smash: up and over, the hammer held high so the flip carries it round, then down into the street
    const f = sstep(span(k, .06, .6));
    pose.rot = TAU * f; pose.trail = 0;
    const tuck = Math.sin(Math.PI * span(k, .04, .62));
    pose.legs = { f: lerp(6, 9, tuck), b: lerp(-6, -1, tuck), fk: lerp(4, 15, tuck), bk: lerp(4, 15, tuck) }; pose.crouch = 0;
    if (k < .44) { pose.arm = lerp(.4, -2.55, ease(span(k, 0, .2))); pose.backArm = lerp(1.3, -2.4, ease(span(k, 0, .2))); pose.backElbow = .3; pose.lean = -.1 * tuck; pose.trail = 0; }
    else { const q = ease(span(k, .44, .6)); pose.arm = lerp(-2.55, 1.45, q); pose.backArm = lerp(-2.4, 1.2, q); pose.backElbow = .2; pose.lean = lerp(-.1, .6, q);
      if (k < .7) { pose.trail = 66; pose.trailFrom = -2.55; pose.trailCol = tcolOf(m); pose.trailW = 9; } }
    if (k > .62) { const l = ease(span(k, .62, .8)), r = span(k, .85, 1); pose.legs = { f: lerp(9, 13, l), b: lerp(-1, -12, l), fk: lerp(15, 9, l), bk: lerp(15, 1, l) + 3 * r }; pose.sink = 10 * l * (1 - .6 * r); pose.lean = .7 * (1 - .7 * r); }
    pose.flow = 10;
  },
  'hammer:DA'(pose, m, k) { // Flying Wheel: one turn in the air, the hammer held out flat
    delete pose.sweep; pose.trail = 0;
    pose.spin = -TAU * sstep(span(k, .05, .8)); pose.arm = lerp(1.9, .32, ease(span(k, 0, .18))); pose.grip = 0;
    pose.backArm = 2.8; pose.backElbow = .3; pose.lean = .08; pose.legs = { f: 11, b: -11, fk: 9, bk: 5 }; pose.flow = 12;
    pose.flat = k > .15 && k < .85 ? { r: 72, k: .96, rev: false, col: tcolOf(m), w: 8 } : null;
  },
  'hammer:RH'(pose, m, k) { // Tempest Uplift: a low corkscrew, the head dragged round on the street, then whipped up and over
    delete pose.sweep; pose.trail = 0; pose.flat = null;
    if (k < .6) { const q = span(k, .04, .6);
      pose.spin = -2 * TAU * (q * q * (2.2 - 1.2 * q)); // accelerating into it
      pose.arm = lerp(1.3, 1.0, ease(span(k, 0, .1))); groundGrip(pose, 70, 10);
      pose.sink = 10; pose.lean = .32; pose.legs = { f: 11 + 2 * Math.sin(k * 50), b: -12 + 2 * Math.sin(k * 50 + 1), fk: 9, bk: 8 }; pose.backArm = 3.0; pose.backElbow = .3; pose.flow = 14;
      if (k > .1) ring(pose, m, 64, 6);
    } else { const q = ease(span(k, .6, .74)), r = span(k, .8, 1);
      pose.spin = -2 * TAU;
      pose.arm = lerp(2.35, -2.6, q); pose.grip = lerp(-.4, 0, q);
      pose.lean = lerp(.32, -.45, q) * (1 - .6 * r); pose.sink = lerp(10, -3, q) + 4 * r; pose.yaw = .5 * q * (1 - r);
      pose.legs = { f: lerp(11, 7, q), b: lerp(-12, -5, q), fk: lerp(9, 10, q), bk: lerp(8, 2, q) };
      pose.backArm = lerp(3, -2.3, q); pose.backElbow = .3;
      if (k < .82) { pose.trail = 66; pose.trailFrom = 2.35; pose.trailCol = tcolOf(m); pose.trailW = 9; }
      if (k > .78) { const d = ease(r); pose.arm = lerp(-2.6, -1.9, d); }
    }
  },
  'hammer:DX'(pose, m, k) { // Leaping Slam: up off the run, the hammer lifted in both hands over the front and back behind his head, then down into the street
    pose.trail = 0; delete pose.sweep; pose.spin = 0; pose.rot = 0;
    const h0 = m.h[0];
    if (k < h0) { const q = sstep(k / h0);
      pose.arm = lerp(1.2, -2.6, q); pose.backArm = pose.arm; pose.backElbow = .15; pose.lean = lerp(.25, -.35, q); pose.sink = 0;
      pose.legs = { f: 8, b: -9, fk: lerp(4, 12, q), bk: lerp(4, 10, q), fl: 8 * q }; pose.flow = 8; // knees drawn up under him at the top
      if (k > h0 * .5) { pose.trail = 64; pose.trailFrom = pose.arm + 1.2; pose.trailCol = tcolOf(m); pose.trailW = 6; }
    } else { const q = ease(span(k, h0, h0 + .1)), r = span(k, .84, 1);
      pose.arm = lerp(-2.6, 1.42, q); pose.backArm = pose.arm - .05; pose.backElbow = .15;
      pose.lean = lerp(-.35, .75, q) * (1 - .7 * r); pose.sink = (P.z > 2 ? 0 : 12 * q) * (1 - .7 * r);
      pose.legs = P.z > 2 ? { f: 10, b: -9, fk: 8, bk: 6 } : { f: 11, b: -11, fk: 12 * (1 - .5 * r), bk: 15 * (1 - .7 * r) }; // landing into a deep crouch behind the blow
      if (k < h0 + .16) { pose.trail = 68; pose.trailFrom = -2.6; pose.trailCol = tcolOf(m); pose.trailW = 10; }
    }
  },
  'hammer:RHH'(pose, m, k) { MOVE_POSE['hammer:DX'](pose, m, k); }, // Thunderfall: the Leaping Slam's heave up over the head and drive down, thrown from the top of the Uplift
  'hammer:R'(pose, m, k) { // Overhead Drive, the dodge counter's heavy form (the light Lunging Drive keeps draw.js's plain dodge lunge and is left alone):
    // planted out of the dodge, the hammer wheeled the whole way round: up from behind him, over his head, down through
    // them in front and on past his feet, finishing low behind him with the body bowed over the follow-through
    if (!m.overhead) return;
    // the arm's angle (0 out in front, PI/2 straight down, PI behind, -PI/2 straight up) unwound: behind and low, up, over, down, through to down-back
    // the weight does the rest: it falls faster and faster over the top, and what it has gathered carries it on past his feet
    // and round behind him, pulling him after it (bowed over, hips turned, the back heel lifting) until it spends itself,
    // swings a little back on its own weight, and he gathers it up
    const A0 = 2.7, UP = TAU - Math.PI / 2, DN = TAU + Math.PI / 2, END = TAU + 2.45, OVER = .3, w1 = .2, w2 = .38, w3 = .66;
    let a, pull = 0;
    if (k < w1) a = lerp(A0, UP, sstep(k / w1));
    else if (k < w2) a = lerp(UP, DN, Math.pow(span(k, w1, w2), 1.7));
    else if (k < w3) { const q = span(k, w2, w3), c = 1 - Math.pow(1 - q, 3); a = lerp(DN, END + OVER, c) - OVER * Math.max(0, (q - .7) / .3) * Math.sin(Math.max(0, (q - .7) / .3) * Math.PI / 2); pull = Math.sin(Math.min(1, q * 1.6) * Math.PI / 2) * (1 - .4 * Math.max(0, (q - .6) / .4)); }
    else { a = END; pull = .6; }
    const rec = sstep(span(k, .82, 1));
    if (k >= w3) { a = lerp(END, TAU + 1.75, rec); pull = .6 * (1 - rec); }
    a = ((a + Math.PI) % TAU + TAU) % TAU - Math.PI; pose.arm = a; pose.backArm = a - .08; pose.backElbow = .15; pose.elbow = 0; pose.grip = 0;
    delete pose.sweep; pose.streak = null; pose.trail = 0; pose.flat = null; pose.spin = 0; pose.ext = 0;
    const up = k < w1 ? sstep(k / w1) : 1 - sstep(span(k, w1, w2)), bow = k < w1 ? 0 : sstep(span(k, w1 + .08, w2 + .12)) * (1 - .75 * rec);
    pose.lean = lerp(.2, -.45, up) * (1 - bow) + (.7 + .25 * pull) * bow; pose.sink = -3 * up + (10 + 5 * pull) * bow; pose.yaw = .45 * pull;
    pose.shift = 3 * pull;
    pose.legs = { f: lerp(9, 14, bow), b: lerp(-8, -15, bow) - 3 * pull, fk: lerp(3, 13, bow), bk: lerp(2, 6, bow) + 6 * pull, bh: .8 * pull }; pose.flow = 6 + 12 * bow + 6 * pull;
    if (k > w1 * .55 && k < w3 + .02) { pose.trail = 72; pose.trailFrom = pose.arm - Math.min(2.8, (k - w1 * .55) * 10); pose.trailCol = tcolOf(m); pose.trailW = k > w2 ? 11 : 9; }
  },
  'hammer:D'(pose, m, k) { // Battering Run: off the run the hammer trails behind him at the waist; the hips and chest turn and it is swept round
    // flat in front of him, level, at full stretch, and carried on across his body before he gathers it back
    delete pose.kick; pose.streak = null; pose.trail = 0; pose.spin = 0; pose.crouch = 0; pose.elbow = 0; pose.grip = 0; pose.flat = null;
    const w0 = .08, s1 = .36, s2 = .56; // wound by w0, in front of him at s1, the follow-through spent by s2
    // th: the hammer's way round him, seen from above: 0 straight behind, PI/2 out to our side, PI in front, past PI across to the far side
    const th = k < w0 ? 0 : k < s1 ? Math.PI * Math.pow(span(k, w0, s1), 1.35) : k < s2 ? Math.PI + 1.05 * Math.sin(Math.PI / 2 * span(k, s1, s2)) : Math.PI + 1.05 * (1 - sstep(span(k, .7, 1)));
    // the sweep turns the arm's whole line about the shoulder (swept back it points along arm + PI), so to keep the head a little
    // below his shoulder all the way round, against his forward lean, the arm reads -.5 behind him and .14 in front;
    // past the front the swing's own weight lifts it a little round toward his far shoulder
    const lv = th <= Math.PI ? lerp(-.5, .14, (1 - Math.cos(th)) / 2) : .14 - .5 * (th - Math.PI);
    pose.sweep = -Math.cos(th); pose.ext = .5 + .5 * Math.sin(th / 2);
    if (k < w0) { pose.sweep = 1; pose.arm = lerp(1.9, Math.PI - .5, sstep(k / w0)); } // from the run's trailing carry back to the waist (unswept, the same place as -.5 swept fully back)
    else pose.arm = k > .7 ? lerp(lv, .95, sstep(span(k, .7, 1))) : lv; // and at the end let down in front
    const turn = k < w0 ? sstep(k / w0) : 1, g = sstep(span(k, w0, s2)), r = sstep(span(k, .72, 1)); // wound, swung through, recovered
    pose.yaw = (lerp(-.5, .6, g) * turn) * (1 - r) + .1 * r; // turned away to wind, then the hips and chest open to us as it comes through
    pose.lean = (k < w0 ? lerp(.36, .14, turn) : lerp(.14, .26, Math.sin(Math.PI * g))) * (1 - r) + .1 * r;
    pose.sink = lerp(3, 6, Math.sin(Math.PI * Math.min(1, g * 1.4))) * (1 - r) + 2 * r; pose.shift = lerp(-1.5, 3, g) * (1 - r);
    pose.legs = { f: lerp(12, 15, g) * (1 - r) + 9 * r, b: lerp(-13, -15, g) * (1 - r) - 9 * r, fk: 7 - 3 * r, bk: lerp(5, 2, g) * (1 - r) + 3 * r, bh: .5 * g * (1 - r) };
    pose.backArm = lerp(1.7, 2.6, g); pose.flow = 12 * (1 - r);
    if (k > w0 + .02 && k < s2 + .08) pose.flat = { r: 68, k: clamp(th / Math.PI, 0, 1) * (k > s2 ? 1 - span(k, s2, s2 + .08) : 1), rev: false, col: tcolOf(m), w: 9 };
  },
  'hammer:LLLL'(pose, m, k) { // Worldbreaker: a great wheel back over the shoulder, both hands, and down onto one knee
    pose.trail = 0;
    if (k < .56) { const q = sstep(span(k, 0, .56));
      pose.arm = lerp(1.2, -2.9 + TAU, q) % TAU; if (pose.arm > Math.PI) pose.arm -= TAU; // round the back: down, behind, up
      pose.backArm = pose.arm; pose.backElbow = .15; pose.lean = lerp(.1, -.42, q); pose.sink = lerp(4, 1, q) + 4 * Math.sin(Math.PI * q);
      pose.legs = { f: 7, b: -10, fk: 3, bk: 4 }; pose.flow = 6;
      if (k > .2) { pose.trail = 66; pose.trailFrom = pose.arm - 1.6; pose.trailCol = tcolOf(m); pose.trailW = 7; }
    } else { const q = ease(span(k, .56, .62)), r = span(k, .82, 1);
      pose.arm = lerp(-2.9, 1.42, q); pose.backArm = pose.arm - .05; pose.backElbow = .15;
      pose.lean = lerp(-.42, .85, q) * (1 - .7 * r); pose.sink = lerp(1, 15, q) * (1 - .7 * r);
      pose.legs = { f: lerp(7, 11, q), b: lerp(-10, -11, q), fk: lerp(3, 13, q) * (1 - .5 * r), bk: lerp(4, 17, q) * (1 - .7 * r) }; // down on the back knee
      if (k < .74) { pose.trail = 68; pose.trailFrom = -2.9; pose.trailCol = tcolOf(m); pose.trailW = 10; }
    }
  },
  // ---- bowstaff ----
  // the heavy string is one dance: the Reaping Wheel's swing carries the staff up over his head, the Turning Tide brings it
  // down level and is turned by it, and its turn winds it back behind his head; the Mountain Fall drops it into the street and
  // leaves him crouched over it, and the Cyclone springs up out of that crouch
  'staff:H'(pose, m, k) { // Reaping Wheel: weight back on the rear leg with the staff low behind him, then wheeled up through them from the street
    delete pose.sweep; pose.streak = null; pose.flat = null; pose.trail = 0; pose.spin = 0; pose.elbow = 0; pose.ext = .2;
    const h0 = m.h[0], h1 = m.h[1];
    // the arm's way round: from the guard back and down behind him (slow, the weight loading), then faster and faster under
    // the hips and up in front, and on past over his head as the weight it has gathered spends itself
    let a, drive = 0, load = 0;
    const w0 = h0 * .55;
    if (k < w0) { load = sstep(k / w0); a = lerp(.5, 2.4, load); pose.grip = .5 * load; }
    else if (k < h0) { const q = span(k, w0, h0); load = 1; drive = .25 * q * q; a = lerp(2.4, 1.1, q * q); pose.grip = lerp(.5, .2, q); } // falling faster and faster under him
    else if (k < h1) { const q = span(k, h0, h1); drive = .25 + .75 * q; a = lerp(1.1, -1.2, Math.pow(q, .85)); load = 1 - q; pose.grip = lerp(.2, -.1, q); }
    else { const q = span(k, h1, 1); a = -1.2 - .45 * Math.sin(Math.PI * .5 * Math.min(1, q * 1.6)) + .1 * sstep(span(q, .6, 1)); drive = 1; pose.grip = -.1; }
    pose.arm = a; groundGrip(pose, 60, 6);
    const out = k < h1 ? 0 : sstep(span(k, h1, 1)), step = sstep(span(k, h0 - .08, h0 + .16));
    pose.lean = k < h0 ? lerp(.08, -.18, load) : lerp(-.18, .32, Math.sin(Math.PI * .5 * Math.min(1, drive * 1.4))) * (1 - out) - .12 * out; // back on the heel, then pulled in after the blow, then drawn up tall by the staff rising over him
    pose.sink = k < h0 ? 2 + 5 * load : lerp(7, 9, Math.sin(Math.PI * drive)) * (1 - out) + 2 * out;
    pose.yaw = k < h0 ? -.45 * load : lerp(-.45, .5, sstep(drive)) * (1 - .4 * out); pose.shift = lerp(-1.5, 3, step) * (1 - .5 * out);
    pose.legs = { f: lerp(9, 15, step), b: lerp(-11, -14, step), fk: lerp(3, 9, step) - 4 * out, bk: lerp(10, 2, step), bh: .7 * step * (1 - out) };
    pose.backArm = lerp(1.4, 2.4, drive); pose.flow = 6 + 12 * drive;
    if (k > w0 && k < h1 + .14) { pose.trail = 80; pose.trailFrom = a + Math.min(2.8, (k - w0) * 12); pose.trailCol = tcolOf(m); pose.trailW = 8; pose.trailBack = 1; }
  },
  'staff:HH'(pose, m, k) { // Turning Tide: the staff brought down level, and its pull turns him once round at arm's length; the turn winds it up behind his head
    delete pose.sweep; pose.trail = 0; pose.streak = null; pose.elbow = 0;
    const q = span(k, .06, .72);
    // the turn builds as the staff's weight swings out, runs fast through the middle, and is spent past the full turn
    const t = q * q * (3 - 2 * q) * .4 + Math.pow(q, 1.7) * .6;
    pose.spin = -TAU * t - (k > .72 ? .3 * Math.sin(Math.PI * span(k, .72, 1)) : 0);
    const level = ease(span(k, 0, .12)), wind = sstep(span(k, .68, .92));
    pose.arm = lerp(lerp(-1.4, .28, level), -1.72, wind); pose.grip = lerp(-.35, -.6, wind); pose.ext = .5 * (1 - wind); // (the arm is measured in the leaning chest's frame: leaned back, -1.72 is up behind his head)
    pose.backArm = lerp(2.9, -2.2, wind); pose.backElbow = .3; if (wind > .4) pose.twoHand = 1;
    const pull = Math.sin(Math.PI * Math.min(1, q * 1.15));
    pose.lean = lerp(.05, -.2, pull) * (1 - wind) - .28 * wind; pose.sink = 4 + 5 * pull - 2 * wind; // leaning back against the staff's pull
    pose.legs = { f: 12 + 2 * Math.sin(k * 38), b: -12 + 2 * Math.sin(k * 38 + 1.6), fk: 5 + 3 * pull, bk: 6 + 2 * pull }; pose.flow = 10 + 10 * pull;
    if (k > .1 && k < .8) pose.flat = { r: 94, k: k < .7 ? .96 : .96 * (1 - span(k, .7, .8)), rev: false, col: tcolOf(m), w: 6 + 4 * pull };
    if (wind > .05 && wind < 1) { pose.trail = 72; pose.trailFrom = pose.arm + 1.4 * Math.sin(Math.PI * wind); pose.trailCol = tcolOf(m); pose.trailW = 6; }
  },
  'staff:HHH'(pose, m, k) { // Mountain Fall: reared up on his toes, the staff behind his head in both hands, then folded behind it into the street
    delete pose.sweep; pose.trail = 0; pose.streak = null; pose.flat = null; pose.spin = 0; pose.elbow = 0; pose.ext = 0; pose.twoHand = 1;
    const h1 = m.h[1], h0 = m.h[0] - .1; // (the blow falls through the last tenth before the hit: it lands at m.h[0])
    if (k < h0) { const q = sstep(k / h0);
      pose.arm = lerp(-1.72, -1.62, q); pose.grip = lerp(-.6, -.8, q); pose.backArm = pose.arm + .1; pose.backElbow = .2;
      pose.lean = lerp(-.28, -.42, q); pose.sink = lerp(2, -3, q); pose.yaw = -.2 * q;
      pose.legs = { f: lerp(10, 8, q), b: lerp(-11, -9, q), fk: lerp(4, 2, q), bk: lerp(5, 3, q), bh: .5 * q }; pose.flow = 6;
      if (k > h0 * .5) { pose.trail = 70; pose.trailFrom = pose.arm + .5 * q; pose.trailCol = tcolOf(m); pose.trailW = 5; }
    } else { const q = Math.pow(span(k, h0, h0 + .1), 1.7), r = sstep(span(k, .8, 1)), ring = k > h0 + .1 ? Math.sin(Math.PI * span(k, h0 + .1, h0 + .24)) : 0;
      pose.arm = lerp(-1.62, .05, q) - .18 * ring; pose.grip = lerp(-.8, -.15, q); // (with the chest folded forward over the blow, .05 is down in front of him)
      pose.backArm = pose.arm - .05; pose.backElbow = .15;
      pose.lean = lerp(-.42, .85, q) * (1 - .45 * r); pose.sink = lerp(-3, 14, q) * (1 - .4 * r); pose.yaw = .25 * q * (1 - r);
      pose.legs = { f: lerp(8, 14, q), b: lerp(-9, -13, q), fk: lerp(2, 13, q) * (1 - .3 * r), bk: lerp(3, 16, q) * (1 - .5 * r) }; pose.flow = 8 + 10 * q; // down on the back knee behind the blow
      if (k < h1 + .08) { pose.trail = 84; pose.trailFrom = -2.2; pose.trailCol = tcolOf(m); pose.trailW = 11; pose.trailBack = 1; }
    }
  },
  'staff:HHHH'(pose, m, k) { // Cyclone: up out of the crouch in a whirlwind, the staff flat round him, then heaved overhead at the top and driven down
    delete pose.sweep; pose.trail = 0; pose.streak = null; pose.flat = null; pose.elbow = 0; pose.rot = 0;
    const F = .5, air = P.z > 2;
    if (k < .1) { const q = sstep(k / .1); // the crouch the Mountain Fall left him in, and deeper: the spring loading
      pose.arm = lerp(.05, .4, q); pose.grip = lerp(-.15, -.3, q); pose.ext = .3; pose.backArm = 2.6; pose.backElbow = .3;
      pose.lean = lerp(.5, .3, q); pose.sink = lerp(11, 13, q); pose.yaw = -.3 * q; pose.spin = -.5 * q * q;
      pose.legs = { f: 13, b: -12, fk: 12, bk: 13 }; pose.flow = 8;
    } else if (k < F) { const q = span(k, .1, F); // the spiral: slow off the street, faster and faster as it climbs
      pose.spin = -.5 - (2 * TAU - .5) * (q * q * (1.6 - .6 * q));
      pose.arm = .3 - .25 * q; pose.grip = -.3; pose.ext = .5; pose.backArm = 3.1; pose.backElbow = .3;
      pose.lean = lerp(.3, -.08, sstep(q)); pose.sink = air ? 0 : 13 * (1 - sstep(span(q, 0, .2)));
      const tuck = sstep(span(q, .1, .5)); pose.legs = { f: lerp(12, 8, tuck), b: lerp(-11, -5, tuck), fk: lerp(10, 14, tuck), bk: lerp(10, 13, tuck), fl: 8 * tuck }; pose.flow = 12 + 10 * q;
      if (q > .05) pose.flat = { r: 84 + 14 * q, k: .96, rev: false, col: tcolOf(m), w: 5 + 6 * q };
    } else { const h = ease(span(k, F, F + .045)), d = Math.pow(span(k, F + .04, F + .11), 1.6), r = sstep(span(k, .8, 1)); // heaved over his head at the top, and down with everything
      pose.spin = -2 * TAU;
      pose.arm = d > 0 ? lerp(-1.7, 0, d) : lerp(.05, -1.7, h); pose.grip = d > 0 ? lerp(-.6, -.15, d) : lerp(-.3, -.6, h); pose.twoHand = 1; pose.backArm = pose.arm - .05; pose.backElbow = .15;
      pose.lean = d > 0 ? lerp(-.4, .9, d) * (1 - .5 * r) : lerp(-.08, -.4, h);
      pose.sink = air ? 0 : 15 * (1 - .45 * r);
      pose.legs = air ? { f: lerp(8, 11, d), b: lerp(-5, -9, d), fk: lerp(14, 9, d), bk: lerp(13, 7, d), fl: 6 * (1 - d) } : { f: 14, b: -13, fk: 13 * (1 - .3 * r), bk: 17 * (1 - .5 * r) };
      pose.flow = 20 * (1 - r);
      if (k < F + .2) { pose.trail = 86; pose.trailFrom = d > 0 ? -2.2 : pose.arm + 1.6 * h; pose.trailCol = tcolOf(m); pose.trailW = d > 0 ? 13 : 7; pose.trailBack = d > 0 ? 1 : 0; }
    }
  },
  'staff:LLH'(pose, m, k) { // Windmill: the staff whirled through his fingers, faster and faster, as he walks it forward into them; the last turn spent in one hard crack
    delete pose.sweep; pose.trail = 0; pose.streak = null; pose.flat = null; pose.elbow = 0; pose.spin = 0;
    const F = m.fin ? m.fin.at : (m.finBase ? m.finBase.fin.at : .78);
    if (k < F) { const q = span(k, 0, F), g = TAU * 4.048 * (q * q * .45 + q * .55); // the turns quicken (and the last one comes round to where the crack starts)
      pose.grip = g; pose.arm = lerp(.35 - .55 * Math.sin(q * TAU * 1.5) * Math.min(1, q * 4), -1.3, sstep(span(q, .82, 1))); pose.ext = .25 + .2 * Math.sin(q * TAU * 3); // a figure of eight, then raised for the last turn
      pose.backArm = 1.5 + .6 * Math.sin(q * TAU * 1.5 + 1); pose.backElbow = .6; pose.openHand = 1;
      pose.lean = .1 + .06 * Math.sin(q * TAU * 3); pose.sink = 4 + 1.5 * Math.sin(q * TAU * 3);
      const st = Math.sin(q * TAU * 2); pose.legs = { f: 9 + 4 * st, b: -9 + 4 * st, fk: 5 - 2 * st, bk: 5 + 2 * st }; pose.flow = 8 + 8 * q;
      pose.whirl = { span: Math.min(2.6, .8 + q * 3), col: tcolOf(m), w: 4 + 3 * q };
    } else { const q = span(k, F, F + .07), e = Math.pow(q, 1.5), r = sstep(span(k, F + .1, 1)); // caught in both hands, and the far end cracked down through them
      pose.grip = lerp(.3, 0, e); pose.arm = lerp(-1.3, .35, e) - .08 * r; pose.ext = .6 * e * (1 - .5 * r); pose.twoHand = 1;
      pose.backArm = pose.arm + .2; pose.backElbow = .3;
      pose.lean = lerp(.05, .45, e) * (1 - .6 * r); pose.sink = lerp(3, 8, e) * (1 - .5 * r); pose.yaw = .35 * e * (1 - r); pose.shift = 2.5 * e * (1 - r);
      pose.legs = { f: lerp(9, 15, e), b: lerp(-9, -14, e), fk: lerp(4, 9, e), bk: lerp(5, 2, e), bh: .6 * e * (1 - r) }; pose.flow = 14 * (1 - r);
      if (k < F + .16) { pose.trail = 80; pose.trailFrom = -1.3 - .6; pose.trailCol = tcolOf(m); pose.trailW = 9; pose.trailBack = 1; }
    }
  },
  'staff:HL'(pose, m, k) { // Pole Flip: the tip planted ahead, up it and over in a front flip, the staff carried over with him and down on them
    delete pose.sweep; pose.trail = 0; pose.streak = null; pose.flat = null; pose.spin = 0; pose.elbow = 0;
    const f = sstep(span(k, .08, .6)); pose.rot = TAU * f;
    const tuck = Math.sin(Math.PI * span(k, .1, .6)), plant = 1 - sstep(span(k, .1, .26));
    if (k < .3) { pose.arm = lerp(-.4, 1.2, sstep(span(k, 0, .1))) * plant + -2.1 * (1 - plant); pose.grip = .5 * plant; pose.backArm = pose.arm + .2; pose.backElbow = .3; pose.lean = .35 * plant - .1 * (1 - plant); pose.twoHand = 1; }
    else if (k < .44) { pose.arm = -2.1; pose.grip = -.5; pose.backArm = -2.0; pose.backElbow = .3; pose.lean = -.1; pose.twoHand = 1;
      pose.trail = 72; pose.trailFrom = -2.1 + 1.2 * span(k, .3, .44); pose.trailCol = tcolOf(m); pose.trailW = 5; }
    else { const q = Math.pow(span(k, .44, .56), 1.5); pose.arm = lerp(-2.1, .3, q); pose.grip = lerp(-.5, -.15, q); pose.backArm = pose.arm - .05; pose.backElbow = .15; pose.lean = lerp(-.1, .65, q); pose.twoHand = 1;
      if (k < .72) { pose.trail = 82; pose.trailFrom = -2.4; pose.trailCol = tcolOf(m); pose.trailW = 10; pose.trailBack = 1; } }
    pose.legs = { f: lerp(9, 8, tuck), b: lerp(-9, -1, tuck), fk: lerp(4, 15, tuck), bk: lerp(4, 15, tuck) }; pose.crouch = 0;
    if (k < .12) { const l = sstep(k / .12); pose.sink = 7 * l; pose.legs = { f: 10, b: -11, fk: 3 + 8 * l, bk: 4 + 8 * l }; }
    if (k > .62 && P.z <= 2) { const r = span(k, .8, 1); pose.legs = { f: 13, b: -12, fk: 11 * (1 - .4 * r), bk: 13 * (1 - .6 * r) }; pose.sink = 11 * (1 - .6 * r); pose.lean = .65 * (1 - .7 * r); }
    pose.flow = 14;
  },
  'staff:D'(pose, m, k) { // Comet Sweep: down into the slide with the staff whirled flat round him along the street, then planted, sprung up off, and swept up through them in a rising turn
    pose.streak = null; pose.trail = 0; delete pose.sweep;
    const F = .56;
    if (k < F) { // the slide: low and laid back, the staff turning flat round him at the street, a ring of wood about his ankles
      const d = ease(span(k, 0, .12));
      pose.sink = 14 * d; pose.lean = lerp(.3, -.25, d); pose.oy = 6 * d;
      pose.legs = { f: lerp(9, 22, d), b: lerp(-9, -2, d), fk: lerp(4, 0, d), bk: lerp(4, 17, d) };
      pose.arm = .9 + .35 * Math.sin(k * 48); pose.grip = -.45; pose.ext = .5; pose.elbow = 0;
      pose.backArm = lerp(.6, 2.4, d); pose.backElbow = .4; pose.openHand = 1; pose.flow = 18;
      pose.flat = k > .06 ? { r: 88, k: .96, rev: false, col: tcolOf(m), w: 7 } : null;
    } else { // planted and sprung: up off the staff, turned once in the air, the staff swept from the street up over his head
      pose.flat = null; const u = ease(span(k, F, F + .16)), r = span(k, .86, 1);
      pose.spin = -TAU * sstep(span(k, F, F + .22));
      pose.arm = lerp(1.3, -2.5, u); pose.grip = lerp(-.2, 0, u); pose.ext = .35; pose.elbow = 0; pose.backArm = lerp(2.4, -2.2, u); pose.backElbow = .3;
      pose.lean = lerp(.2, -.3, u) * (1 - r); pose.sink = lerp(10, -4, u) * (1 - r);
      pose.legs = { f: lerp(12, 7, u), b: lerp(-6, -10, u), fk: lerp(8, 14, u), bk: lerp(10, 12, u), fl: 8 * u * (1 - r) }; pose.flow = 18;
      if (k < .86) { pose.trail = 84; pose.trailFrom = 1.3; pose.trailCol = tcolOf(m); pose.trailW = 9; }
      if (k > .86) { const g = ease(r); pose.arm = lerp(-2.5, .5, g); pose.backArm = lerp(-2.2, 1.4, g); pose.backElbow = .35; }
    }
  },
  'staff:M'(pose, m, k) { // Piercing Gale: the staff twirled once at his side, then two hands on it, the rear one driving it through like a cue
    if (k < m.h[0] * .8) { const q = sstep(k / (m.h[0] * .8)); pose.arm = .06 + TAU * q; if (pose.arm > Math.PI) pose.arm -= TAU; pose.grip = -.4; pose.ext = .1; pose.elbow = .3;
      pose.backArm = 1.4; pose.backElbow = 1.0; pose.lean = -.1; pose.legs = { f: 7, b: -10, fk: 3, bk: 8 }; pose.sink = 4; pose.flow = 10;
      if (q > .15) { pose.trail = 72; pose.trailFrom = pose.arm - Math.min(3, q * 4); pose.trailCol = tcolOf(m); pose.trailW = 6; } return; }
    pose.trail = 0;
    const h0 = m.h[0], h1 = m.h[1], e = k < h0 ? -.4 * ease(k / h0) : k < h1 ? lerp(-.4, 1, ease(span(k, h0, h0 + (h1 - h0) * .45))) : 1 - .8 * ease(span(k, h1, 1));
    const p = Math.max(0, e);
    pose.legs = { f: lerp(6, 17, p), b: lerp(-10, -17, p), fk: lerp(3, 11, p), bk: lerp(8, 0, p) }; pose.sink = lerp(4, 8, p); pose.lean = lerp(-.12, .48, p) + (e < 0 ? .1 * e : 0);
    pose.arm = .06 - pose.lean * .9; pose.ext = e; pose.elbow = 0; pose.grip = 0;
    pose.backArm = pose.arm + .25 - .2 * p; pose.backElbow = lerp(1.2, .15, p); pose.backReach = .35 * p; pose.openHand = 0; pose.yaw = .2 * p;
  },
  'staff:DH'(pose, m, k) { // Vaulting Dragon: plant the staff, swing up on it and drive both feet in
    delete pose.kick;
    const kv = Math.min(1, k + .09); // the feet are already driving out as the blow lands
    pose.kickK = kv; pose.kickH = m.h; pose.kickStyle = 'drop';
    const out = kickOut(kv, m.h[0], m.h[1]);
    pose.rot = -1.35 * out; pose.lean = lerp(.4, 0, out); pose.yaw = lerp(0, -.6, out);
    const plant = 1 - ease(span(k, .18, .36));
    pose.arm = lerp(.85, 2.5, 1 - plant); pose.grip = lerp(.55, .2, 1 - plant); pose.backArm = lerp(.9, 2.3, 1 - plant); pose.backElbow = .3; pose.trail = 0;
    pose.flow = 14;
  },
  'staff:RH'(pose, m, k) { // Vaulting Reversal: planted, over in a front flip, turned in the air, and a cut down across their back
    pose.trail = 0;
    // a gymnast's twisting flip: up the planted staff, upside down at the top with the legs split wide, and a full twist
    // (and a half, over a foe, so he comes down facing them) wound into the somersault
    const f = sstep(span(k, .08, .44)), tuck = Math.sin(Math.PI * span(k, .06, .48)), split = Math.sin(Math.PI * span(k, .16, .4));
    pose.rot = TAU * f;
    pose.spin = k < .5 ? -(P.vaultFoe ? 3 : 2) * Math.PI * sstep(span(k, .12, .5)) : 0; // (the facing swaps at .5, where the twist comes round)
    pose.legs = { f: lerp(lerp(7, 8, tuck), 16, split), b: lerp(lerp(-8, 0, tuck), -17, split), fk: lerp(lerp(3, 15, tuck), 1, split), bk: lerp(lerp(3, 15, tuck), 1, split) };
    pose.flow = 18;
    if (k < .5) { pose.arm = lerp(1.0, -.4, ease(span(k, .05, .3))); pose.grip = lerp(.45, 0, span(k, .05, .3)); pose.backArm = 2.6; pose.backElbow = .3; pose.lean = .1; }
    else { const q = ease(span(k, .56, .72)), r = span(k, .84, 1);
      pose.arm = lerp(-2.2, .55, q); pose.grip = 0; pose.backArm = lerp(2.6, 1.5, q); pose.lean = lerp(-.2, .5, q) * (1 - .7 * r);
      pose.legs = { f: lerp(8, 12, q), b: lerp(-2, -11, q), fk: lerp(10, 8, q), bk: 2 }; pose.sink = 8 * q * (1 - .6 * r);
      if (k < .8) { pose.trail = 72; pose.trailFrom = -2.2; pose.trailCol = tcolOf(m); pose.trailW = 6; }
      if (k > .8) { const g = ease(span(k, .8, 1)); pose.arm = lerp(.55, .5, g); pose.backArm = lerp(1.5, 1.4, g); pose.backElbow = .35; }
    }
  },
  'staff:LH'(pose, m, k) { // Rising Spiral: down into the knees, then up and forward in a corkscrew, the staff level at its length and both ends whipping round, the knees tucked and the cloak streaming behind
    delete pose.sweep; pose.trail = 0; pose.streak = null; pose.elbow = 0;
    const h0 = m.h[0];
    if (k < h0) { const q = sstep(k / h0); pose.arm = lerp(.5, 1.1, q); pose.grip = lerp(0, -.5, q); pose.backArm = 2.2; pose.backElbow = .4; pose.lean = .35 * q; pose.sink = 10 * q; pose.yaw = -.4 * q; pose.spin = -.4 * q * q; pose.legs = { f: 10, b: -11, fk: 3 + 9 * q, bk: 4 + 9 * q }; pose.flow = 6; return; }
    const q = span(k, h0, .86), out = sstep(span(k, .82, 1));
    pose.spin = -.4 - (2 * TAU - .4) * (q * q * (3 - 2 * q) * .5 + q * .5); // off fast, and spent by the top
    pose.arm = lerp(1.1, -.2, ease(span(q, 0, .2))) * (1 - out) + .5 * out; pose.grip = lerp(-.5, -.3, ease(span(q, 0, .2))) * (1 - out); pose.ext = .5 * (1 - out); pose.backArm = 3; pose.backElbow = .3;
    const up = Math.sin(Math.PI * clamp(q, 0, 1));
    pose.lean = .1 + .28 * up; pose.sink = 0; pose.flow = 8 + 12 * up;
    pose.legs = { f: 9, b: -6, fk: lerp(4, 14, up), bk: lerp(4, 11, up), fl: 9 * up };
    if (k < .84) pose.flat = { r: 86, k: .96, rev: false, col: tcolOf(m), w: 5 + 3 * up };
  },
  'staff:JH'(pose, m, k) { // Halo Sweep: two fast turns in the air, the staff level at the waist and run out to its full length, a wide ring of wood round him
    delete pose.sweep; pose.trail = 0;
    pose.spin = -2 * TAU * sstep(span(k, .06, .86)); pose.arm = lerp(.5, .3, ease(span(k, 0, .12))); pose.grip = -.35; pose.ext = .5; pose.backArm = 1.2; pose.backElbow = 1.2; pose.lean = .05;
    pose.legs = { f: 11, b: -10, fk: 12, bk: 8, fl: 6 }; pose.flow = 16;
    pose.flat = k > .1 && k < .86 ? { r: 92, k: .96, rev: false, col: tcolOf(m), w: 9 } : null;
  },
  'staff:A'(pose, m, k) { // Wheel Cut: the staff wheeled once end over end in front of him, the knees drawn up behind it
    delete pose.sweep; pose.streak = null; pose.flat = null;
    const q = Math.pow(sstep(span(k, .04, .8)), .85); pose.arm = lerp(-2.6, -2.6 + TAU * .78, q); if (pose.arm > Math.PI) pose.arm -= TAU;
    pose.grip = -.3; pose.ext = .25; pose.elbow = 0; pose.backArm = 2.6; pose.backElbow = .3; pose.lean = .15 + .2 * Math.sin(Math.PI * q);
    pose.legs = { f: 8, b: -7, fk: 14, bk: 12, fl: 8 }; pose.flow = 14;
    if (k > .06 && k < .86) { pose.trail = 80; pose.trailFrom = pose.arm - Math.min(3.4, (k - .04) * 9); pose.trailCol = tcolOf(m); pose.trailW = 8; }
  },
  'staff:AA'(pose, m, k) { // Somersault Wheel: over in a front flip, the staff turned the whole way round with him, held out at its length
    delete pose.sweep; pose.streak = null; pose.flat = null;
    const q = sstep(span(k, .04, .82)); pose.rot = TAU * q;
    pose.arm = lerp(1.4, .2, q); pose.grip = -.4; pose.ext = .45; pose.elbow = 0; pose.backArm = 2.4; pose.backElbow = .3; pose.lean = .1;
    const t = Math.sin(Math.PI * q); pose.legs = { f: lerp(9, 6, t), b: lerp(-8, -2, t), fk: lerp(6, 16, t), bk: lerp(6, 16, t) }; pose.flow = 18;
    if (k > .08 && k < .86) { pose.trail = 84; pose.trailFrom = pose.arm - 2.6; pose.trailCol = tcolOf(m); pose.trailW = 8; }
  },
  'staff:AAA'(pose, m, k) { // Falling Star: up over his head in both hands and down out of the sky point-first, his body stretched behind the blow
    delete pose.sweep; pose.flat = null; pose.trail = 0;
    const q = ease(span(k, 0, .22)); pose.arm = lerp(-2.6, 1.15, q); pose.backArm = pose.arm + .1; pose.backElbow = .2; pose.grip = 0; pose.ext = .35 * q; pose.elbow = 0;
    pose.lean = lerp(-.3, .55, q); pose.rot = .25 * q; pose.legs = { f: 4, b: -12, fk: lerp(12, 4, q), bk: lerp(10, 2, q) }; pose.flow = 20;
    if (k < .3) { pose.trail = 80; pose.trailFrom = -2.6; pose.trailCol = tcolOf(m); pose.trailW = 10; }
    else { pose.streak = { len: WEAPONS.staff.reach + 40, a: .85, col: tcolOf(m) }; }
  },
  'staff:DA'(pose, m, k) { // Flying Lance: laid out behind the staff like a thrown spear
    const h0 = m.h[0], e = k < h0 ? -.3 * ease(k / h0) : k < m.h[1] ? Math.min(1, (k - h0) / ((m.h[1] - h0) * .4)) : 1 - span(k, m.h[1], 1) * .7;
    pose.rot = .3 * (k < h0 ? ease(k / h0) : 1); pose.lean = .25; pose.ext = e; pose.arm = .22 - pose.rot - .1; pose.elbow = 0; pose.grip = 0;
    pose.backArm = pose.arm + .2; pose.backElbow = .2; pose.backReach = .3 * Math.max(0, e); pose.openHand = 0;
    pose.legs = { f: 2, b: -15, fk: 9, bk: 3 }; pose.sink = 2; pose.flow = 16;
  },
  'staff:HC'(pose, m, k) { // Eye of the Storm: the staff spun overhead until it tears the wind loose
    const q = ease(span(k, 0, .2)) * (1 - ease(span(k, .85, 1)));
    pose.arm = lerp(.5, -.25, q); pose.elbow = 0; pose.ext = .4 * q; pose.backArm = lerp(1.4, 3.3, q); pose.backElbow = .3; pose.lean = -.1 * q;
    pose.legs = { f: 10, b: -10, fk: 6, bk: 6 }; pose.sink = 5; pose.flow = 10 + 6 * Math.sin(k * 30); pose.trail = 0;
  },
  // ---- great sword ----
  'sword:L'(pose, m, k, kk) { // Rising Cut: low behind, the hips turn the chest toward us as the blade comes up through them
    pose.yaw = k < m.h[0] ? -.3 * ease(k / m.h[0]) : lerp(-.3, .4, kk) * (k > m.h[1] ? 1 - span(k, m.h[1] + .1, 1) : 1);
    if (k < m.h[0]) { pose.sink = 2 + 4 * ease(k / m.h[0]); pose.lean = .25 * ease(k / m.h[0]); } else pose.lean = lerp(.25, -.08, kk);
    pose.backArm = lerp(1.4, 2.6, kk);
    groundGrip(pose, 96, pose.sink || 0); // the point skims the street, it doesn't go through it
  },
  'sword:LL'(pose, m, k, kk) { pose.yaw = k < m.h[0] ? .35 : lerp(.35, -.3, kk); },
  'sword:JH'(pose, m, k) { // Wheel of Steel: a front flip with the blade held straight out, so the flip itself is the cut
    const R = (x) => TAU * sstep(span(x, .08, .7)), rr = R(k);
    pose.rot = rr; pose.arm = -.2; pose.elbow = 0; pose.grip = 0;
    const tuck = Math.sin(Math.PI * span(k, .05, .74));
    pose.legs = { f: lerp(7, 8, tuck), b: lerp(-7, -2, tuck), fk: lerp(3, 14, tuck), bk: lerp(3, 12, tuck) }; pose.backArm = 2.3; pose.backElbow = .3; pose.lean = 0;
    const d = rr - R(k - .12);
    pose.trail = d > .15 ? WEAPONS.sword.reach + 18 : 0; pose.trailFrom = pose.arm - Math.min(2.8, d); pose.trailCol = tcolOf(m); pose.trailW = 9;
  },
  'sword:DA'(pose, m, k, kk) { pose.legs = { f: 12, b: -14, fk: 5, bk: 8 }; pose.sink = 2; pose.lean = .28; pose.yaw = k < m.h[0] ? -.3 : lerp(-.3, .4, kk); pose.backArm = 2.8; pose.flow = 12; },
  'sword:J7'(pose, m, k) { // Judgement of Amber: a turn on the heel, a leap, reared right back, and the whole street split
    pose.trail = 0;
    if (k < .4) { pose.arm = 2.4; pose.grip = 0; pose.backArm = 1.6; pose.lean = .15; pose.legs = { f: 9, b: -9, fk: 6, bk: 6 }; pose.sink = 5; }
    else if (k < .56) { const q = ease(span(k, .4, .56)); pose.arm = lerp(2.4, -3, q) ; pose.backArm = lerp(1.6, -2.7, q); pose.lean = lerp(.15, -.5, q); pose.legs = { f: 8, b: -5, fk: 12, bk: 8 }; }
    else { const q = ease(span(k, .56, .66)), r = span(k, .82, 1);
      pose.arm = lerp(-3, 1.5, q); pose.backArm = lerp(-2.7, 1.4, q); pose.lean = lerp(-.5, .8, q) * (1 - .7 * r); pose.sink = 11 * q * (1 - .6 * r);
      pose.legs = { f: lerp(8, 14, q), b: lerp(-5, -13, q), fk: lerp(12, 10, q), bk: 1 };
      if (k < .76) { pose.trail = 96; pose.trailFrom = -3; pose.trailCol = 'rgba(255,214,120,.98)'; pose.trailW = 12; }
    }
  },
  // ---- rapier ----
  'rapier:JH'(pose, m, k) { pose.legs = { f: 8, b: -6, fk: 13, bk: 3 }; pose.backArm = 3.5; pose.backElbow = -.8; pose.flow = 10; },
  'rapier:DA'(pose, m, k) {
    const h0 = m.h[0], e = k < h0 ? -.3 * ease(k / h0) : k < m.h[1] ? Math.min(1, (k - h0) / ((m.h[1] - h0) * .35)) : 1 - span(k, m.h[1], 1) * .7;
    pose.rot = .28 * (k < h0 ? ease(k / h0) : 1); pose.lean = .3; pose.ext = e; pose.arm = .18 - pose.rot; pose.elbow = 0; pose.grip = 0;
    rapierOffHand(pose, 'guard', clamp(e, 0, 1)); pose.legs = { f: 3, b: -16, fk: 10, bk: 2 }; pose.sink = 2; pose.flow = 16;
  },
  'rapier:HC'(pose, m, k) { // Hellride: a lunge at every one of them, each from a new side
    const n = (P.blinkList && P.blinkList.length) || 1, slot = (m.h[1] - m.h[0]) / n, ph = k < m.h[0] ? -1 : ((k - m.h[0]) / slot) % 1;
    const e = ph < 0 ? -.4 * ease(k / m.h[0]) : ph < .35 ? ease(ph / .35) : 1 - .7 * ease((ph - .35) / .65), p = Math.max(0, e);
    pose.ext = e; pose.legs = { f: lerp(7, 17, p), b: lerp(-9, -17, p), fk: lerp(3, 10, p), bk: lerp(4, 0, p) }; pose.sink = lerp(3, 7, p); pose.lean = lerp(.05, .45, p);
    pose.arm = .03 - pose.lean * .9; pose.elbow = 0; rapierOffHand(pose, 'guard', p); pose.glow = 'rgba(160,140,255,.5)';
  },
  'rapier:HC2'(pose, m, k) { // the Rose Thrust: a deep lunge; against a lone foe he recovers half way and stabs again
    const h0 = m.h[0], tw = m.twinAt, out = (a) => Math.min(1, (k - h0) / ((m.h[1] - h0) * a));
    let e;
    if (k < h0) e = -.45 * ease(k / h0);
    else if (!tw) e = k < m.h[1] ? out(.35) : 1 - .8 * ease(span(k, m.h[1] + .08, 1));
    else { const a = tw - .07; e = k < m.h[1] ? out(.4) : k < a ? lerp(1, .2, ease(span(k, m.h[1], a))) : k < tw ? lerp(.2, 1, sstep(span(k, a, tw))) : k < tw + .1 ? 1 : 1 - .8 * ease(span(k, tw + .1, 1)); }
    const p = clamp(e, 0, 1);
    pose.ext = e; pose.legs = { f: lerp(7, 19, p), b: lerp(-9, -18, p), fk: lerp(3, 11, p), bk: lerp(4, 0, p) }; pose.sink = lerp(3, 8, p); pose.lean = lerp(.05, .5, p);
    pose.arm = .03 - pose.lean * .9; pose.elbow = 0; rapierOffHand(pose, 'guard', p);
    if (tw && k >= tw - .03 && k <= tw + .12) pose.streak = { len: WEAPONS.rapier.reach + 30, a: .85 * (1 - span(k, tw + .04, tw + .12)), col: 'rgba(242,228,236,.95)' }; // the second stab's own streak
  },
};
function movePoseKey(m) { return P.w === 'sword' && m.lvl === 7 ? 'sword:J7' : P.w + ':' + m.key; }

// ---------- blending the prince's pose from frame to frame ----------
// Only the live, on-screen prince is blended (draw.js). Each joint eases toward where this frame's pose wants it with
// its own time constant: the weapon arm quick, the torso and legs a little slower, the back arm and head slowest, so
// a change of move flows instead of snapping. Spins, flips, hit frames and falls are left exact.
const BLEND_TAU = { legX: .08, armS: .07, arm: .055, elbow: .06, grip: .06, ext: .05, backArm: .11, backElbow: .1, backWrist: .1, backReach: .09, lean: .085, yaw: .1, crouchK: .08, flow: .16, shift: .08, hipLead: .06, leanLead: .07 };
const BLEND_ANG = { arm: 1, backArm: 1, grip: 1 };
const BLEND_DEF = { legX: 1, armS: 1, arm: 1.1, elbow: 0, grip: 0, ext: 0, backArm: 1.25, backElbow: -.25, backWrist: 0, backReach: 0, lean: 0, yaw: 0, flow: 0, shift: 0, hipLead: 0, leanLead: 0 };
const BL = { prev: null, at: 0, off: false };
const CHAIN = { on: true, lead: .04 }; // seconds the body leads the weapon arm by (draw.js)
function blendPose(pose) {
  const now = BL.clock ? BL.clock() : performance.now(), dt = Math.min(.1, (now - BL.at) / 1000); BL.at = now;
  pose.crouchK = pose.crouch ? 8 : (pose.sink || 0);
  const prev = BL.prev;
  const hard = BL.off || ['down', 'dead'].includes(P.state) || pose.down || dt <= 0;
  const m = P.move, live = (P.state === 'atk' || P.state === 'air') && m, k = live ? P.t / m.dur : 0;
  const active = live && k >= m.h[0] - .02 && k <= m.h[1] + .04; // the strike itself stays exactly on its arc
  const twirl = live && (m.twirl || m.flurry || m.weave);
  const armTgt = pose.arm; // (the arm as the move set it: its swing trail is measured back from there)
  if (prev && !hard) {
    for (const f in BLEND_TAU) {
      if (prev[f] === undefined) continue;
      if (active && (f === 'arm' || f === 'elbow' || f === 'grip' || f === 'ext')) continue;
      if (twirl && (f === 'grip' || f === 'ext' || f === 'arm')) continue;
      const tgt = pose[f] ?? BLEND_DEF[f]; let d = tgt - prev[f];
      if (BLEND_ANG[f]) d = Math.atan2(Math.sin(d), Math.cos(d));
      const tau = f === 'arm' && live ? .045 : BLEND_TAU[f];
      if (Math.abs(d) > 1e-4) pose[f] = prev[f] + d * (1 - Math.exp(-dt / tau));
    }
    // a swing trail runs back from the arm along the swing: when the arm was eased (the short way round, which can put it a
    // whole turn from where the move set it), the trail's start moves with it, or the trail would wrap all the way round him
    if (pose.trail && pose.trailFrom !== undefined && armTgt !== undefined && pose.arm !== armTgt) pose.trailFrom += pose.arm - armTgt;
    // the legs: blended when both frames plant them; leaving a planted stance for the plain stance eases out of it too
    const st = pose.stance && !pose.walk ? { f: 7, b: -7, fk: 9, bk: 9 } : null, tl = pose.legs || (pose.kickK === undefined && !pose.walk && !pose.run ? st : null);
    if (prev.legs && tl && pose.kickK === undefined) {
      const a = 1 - Math.exp(-dt / .075), L = {};
      for (const j of ['f', 'b', 'fk', 'bk']) L[j] = prev.legs[j] + (tl[j] - prev.legs[j]) * a;
      for (const j of ['fl', 'bl', 'bh']) { const v = (prev.legs[j] || 0) + ((tl[j] || 0) - (prev.legs[j] || 0)) * a; if (Math.abs(v) > .01) L[j] = v; } // a lifted foot, a raised heel
      L.w = (prev.legs.w || 1) + ((tl.w || 1) - (prev.legs.w || 1)) * a; // how wide the feet are set
      if (pose.legs || Math.abs(L.f - tl.f) + Math.abs(L.b - tl.b) + Math.abs(L.fk - tl.fk) > .6) pose.legs = L;
    }
  }
  const keep = {}; for (const f in BLEND_TAU) keep[f] = pose[f] ?? BLEND_DEF[f];
  keep.legs = pose.legs ? Object.assign({}, pose.legs) : (pose.stance && !pose.walk ? { f: 7, b: -7, fk: 9, bk: 9 } : null);
  if (!keep.legs && pose.walk && !pose.run && pose.stance && !pose.crouch) { const w = Math.sin(pose.walk) * 11.5; keep.legs = { f: -w, b: w, fk: 1.5, bk: 1.5, w: 1 }; } // mid-stride, so stopping eases the feet into his stance
  BL.prev = keep;
  return pose;
}

