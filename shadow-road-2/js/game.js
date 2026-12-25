'use strict';
// ---------- Shadow Road 2: the engine ----------
// The same beat-'em-up as the original (a street with depth: x along it, y across its lanes, z up), but every fighter
// is drawn from sprite frames (art.js). Animations drive the game: a blow's frames play across its wind-up, its live
// window (the frames art.js marks as the strike) and its recovery, so what you see is what hits.

const $ = (s) => document.querySelector(s);
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const sgn = (v) => (v < 0 ? -1 : 1);

const cv = $('#cv'), g = cv.getContext('2d');
let K = 1;
function layout() {
  const w = innerWidth, h = innerHeight, s = Math.min(w / VW, h / VH), dpr = Math.min(devicePixelRatio || 1, 2);
  cv.style.width = VW * s + 'px'; cv.style.height = VH * s + 'px';
  cv.style.left = (w - VW * s) / 2 + 'px'; cv.style.top = (h - VH * s) / 2 + 'px';
  cv.width = Math.round(VW * s * dpr); cv.height = Math.round(VH * s * dpr); K = cv.width / VW;
  const hud = $('#hud'); hud.style.width = VW * s + 'px'; hud.style.height = VH * s + 'px'; hud.style.left = cv.style.left; hud.style.top = cv.style.top; hud.style.fontSize = 10 * s + 'px';
}
addEventListener('resize', layout);

// ---------- save ----------
const SAVE_KEY = 'shadowroad2-save-v1';
let save = { shards: 0, sigils: 0, clears: 0 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} };

// ---------- sound: CC0 sample banks (audio/, see audio/LICENSES.md), chosen by what is hit, what hits and how hard; synth blips if they have not loaded ----------
let volume = (() => { try { const v = parseFloat(localStorage.getItem('sr2.volume')); return isFinite(v) ? Math.max(0, Math.min(1, v)) : 1; } catch (e) { return 1; } })();   // the master volume slider in the pause card (0..1, kept between visits)
let actx = null, muted = false, master = null, bufs = {}, bankState = 0;
const lastPlay = {}, lastPick = {}, recent = [];
function audioInit() {
  if (actx) return;
  try {
    actx = new (window.AudioContext || window.webkitAudioContext)();
    const comp = actx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = .003; comp.release.value = .2;
    master = actx.createGain(); master.gain.value = .9 * volume * volume; master.connect(comp); comp.connect(actx.destination);
    bankState = 1;
    fetch('audio/manifest.json').then((r) => r.json()).then(async (man) => {
      await Promise.all(Object.entries(man).map(async ([k, fs]) => { bufs[k] = (await Promise.all(fs.map((f) => fetch(f).then((r) => r.arrayBuffer()).then((b) => actx.decodeAudioData(b)).catch(() => null)))).filter(Boolean); }));
      bankState = 2;
    }).catch(() => { bankState = 0; });
  } catch (e) { actx = null; }
}
['keydown', 'pointerdown'].forEach((ev) => addEventListener(ev, audioInit, { once: false, passive: true }));
// one sample from a bank (never the same twice running), pitch-varied, with a short minimum gap, and quieter when the air is busy
function play(bank, vol = 1, rate = 1, o = {}) {
  const b = bufs[bank]; if (!b || !b.length || !actx) return;
  const now = actx.currentTime, gap = o.gap == null ? .035 : o.gap; if (lastPlay[bank] && now - lastPlay[bank] < gap) return; lastPlay[bank] = now;
  while (recent.length && now - recent[0] > .25) recent.shift(); recent.push(now);
  let i = Math.floor(Math.random() * b.length); if (b.length > 1 && i === lastPick[bank]) i = (i + 1) % b.length; lastPick[bank] = i;
  const s = actx.createBufferSource(), v = actx.createGain(); s.buffer = b[i]; s.playbackRate.value = rate * (1 + (Math.random() - .5) * .08);
  v.gain.value = vol * (recent.length > 4 ? .6 : 1) * (o.vol || 1); s.connect(v); v.connect(master); s.start(now + (o.delay || 0));
}
// a low body to the blow: the weight under the sample
function thump(vol = .3, f = 120, d = .14) {
  if (!actx) return; const t = actx.currentTime, o = actx.createOscillator(), a = actx.createGain();
  o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(40, t + d); a.gain.setValueAtTime(vol, t); a.gain.exponentialRampToValueAtTime(.0001, t + d);
  o.connect(a); a.connect(master); o.start(t); o.stop(t + d + .02);
}
// bare hands: no sword samples. A punch or kick is a body thud with a slap of filtered noise on top; the swing is a soft rush of air (all made here, no files)
let noiseBuf = null;
function noiseBurst(vol, f0, f1, d, type = 'bandpass', Q = 1.1, delay = 0) {
  if (!actx) return; const t = actx.currentTime + delay;
  if (!noiseBuf) { noiseBuf = actx.createBuffer(1, Math.floor(actx.sampleRate * .5), actx.sampleRate); const ch = noiseBuf.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }
  const s = actx.createBufferSource(), f = actx.createBiquadFilter(), a = actx.createGain(); s.buffer = noiseBuf; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(40, f1), t + d);
  a.gain.setValueAtTime(.0001, t); a.gain.exponentialRampToValueAtTime(vol, t + Math.min(.012, d * .3)); a.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f); f.connect(a); a.connect(master); s.start(t, Math.random() * .2); s.stop(t + d + .02);
}
const bareHands = () => !!(P && P.w === 'fists');
function punchSfx(pw, crit, mat) {
  const k = pw >= 2 ? 1.5 : pw === 1 ? 1.15 : .9;
  thump(.32 * k + (crit ? .15 : 0), pw >= 2 ? 105 : 150 - 12 * pw, .11 + .05 * pw);                 // the weight of the blow
  noiseBurst(.5 * k, 1500, 520, .07 + .02 * pw);                                                 // the slap of the fist or the shin
  if (pw >= 1) noiseBurst(.32 * k, 420, 130, .13, 'lowpass', .8);                                // a heavier one adds a dull body crack under it
  if (crit) noiseBurst(.5, 3600, 1800, .06, 'highpass', .7);                                     // and a critical a bright crack
  if (mat === 'metal') play('metal', .16, .7, { gap: .03 }); else if (mat === 'goo') play('goo', .4, 1.05, { gap: .03 }); else if (mat === 'shade') play('shade', .3, 1.2, { gap: .03 }); else play('cloth', .22, .85 + .1 * pw, { gap: .03 });
}
// what each foe is made of, and what it says when struck
const MAT = {
  bandit: { hit: ['slash', 'cloth'], voice: null }, archer: { hit: ['slash', 'cloth'], voice: null },
  boar: { hit: ['slash', 'cloth'], voice: ['beast', 1, .35] }, slime: { hit: ['goo', 'goo'], voice: ['goo', 1, .3] },
  sentinel: { hit: ['clash', 'metal'], voice: ['giant', 1.5, .25] }, golem: { hit: ['clash', 'metal'], voice: ['giant', 1, .3] },
  lantern: { hit: ['clash', 'metal'], voice: null }, wisp: { hit: ['shade', 'magic'], voice: ['shade', 1.1, .3] },
  mossback: { hit: ['clash', 'slash'], voice: ['ogre', .8, .3] },
};
function sfx(kind, type, pw = 1) {
  if (muted) return;
  try {
    audioInit(); if (!actx) return; if (actx.state === 'suspended') actx.resume();
    if (bankState === 2) {
      const M = MAT[type] || MAT.bandit, WS = P && (P.w === 'gsword' || P.w === 'hammer' || P.w === 'bstaff') ? P.w : null;
      if (WS && (kind === 'swing' || kind === 'hit' || kind === 'crit')) {   // each weapon from the pack has its own voice: the Great Sword a low steel rush and a ringing cut, the Hammer a slow heavy whump and a crushing thud, the Bowstaff a quick whistle and a crack of wood
        const voice = (d = .03) => { if (M.voice && Math.random() < M.voice[2] * (1 + pw * .5)) play(M.voice[0], .5, M.voice[1], { delay: d, gap: .15 }); };
        if (kind === 'swing') {
          if (WS === 'gsword') { play('swing', .6, rand(.58, .68)); noiseBurst(.16, 260, 900, .24, 'bandpass', .7); }
          else if (WS === 'hammer') { play('swing', .55, rand(.45, .55)); noiseBurst(.18, 160, 520, .32, 'bandpass', .6); thump(.1, 70, .2); }
          else { play('swing', .42, rand(1.4, 1.6)); noiseBurst(.13, 1500, 3400, .12, 'bandpass', .9); }
          return;
        }
        if (kind === 'hit') {
          if (WS === 'gsword') { play('slash', .55, rand(.78, .88)); play(M.hit[0], .4 + .18 * pw, .8, { gap: .01 }); thump(.18 + .12 * pw, 110, .14); }
          else if (WS === 'hammer') { play(M.hit[0], .6, rand(.6, .7)); play('clash', .3, .5, { gap: .01 }); thump(.32 + .2 * pw, 78, .24); }
          else { play('wood', .6, rand(1.05, 1.3)); play(M.hit[0], .28, 1.15, { gap: .01 }); thump(.09, 190, .07); }
          voice(); return;
        }
        if (WS === 'gsword') { play('clash', .9, .8); play('slash', .6, .7, { gap: .01 }); thump(.4, 100, .2); }
        else if (WS === 'hammer') { thump(.65, 68, .32); play('clash', .7, .55); play('giant', .4, .7, { gap: .02 }); }
        else { play('wood', .85, 1.4); play('clash', .5, 1.3, { gap: .01 }); play('metal', .3, 1.5, { gap: .02 }); }
        voice(.03); return;
      }
      switch (kind) {
        case 'swing': if (bareHands()) { noiseBurst(.26, 700, 2200, .13, 'bandpass', .6); return; } play('swing', .5, rand(.92, 1.12)); return;
        case 'hit': { if (bareHands()) { const mt = type === 'slime' ? 'goo' : ['sentinel', 'golem', 'lantern'].includes(type) ? 'metal' : type === 'wisp' ? 'shade' : 'flesh'; punchSfx(pw, false, mt); if (M.voice && Math.random() < M.voice[2] * (1 + pw * .5)) play(M.voice[0], .5, M.voice[1], { delay: .03, gap: .15 }); return; }
          const heavy = pw >= 1; play(M.hit[0], .45 + .22 * pw, pw === 2 ? .8 : 1 - .05 * pw); if (M.hit[1] !== M.hit[0] && (heavy || Math.random() < .5)) play(M.hit[1], .35, 1, { gap: .02 }); thump(.14 + .14 * pw, 150 - 25 * pw, .1 + .04 * pw);
          if (M.voice && Math.random() < M.voice[2] * (1 + pw * .5)) play(M.voice[0], .5, M.voice[1], { delay: .03, gap: .15 }); return; }
        case 'crit': if (bareHands()) { punchSfx(2, true, type === 'slime' ? 'goo' : ['sentinel', 'golem', 'lantern'].includes(type) ? 'metal' : 'flesh'); if (M.voice) play(M.voice[0], .55, M.voice[1], { delay: .03, gap: .1 }); return; }
          play('clash', .8, 1.05); play(M.hit[0], .5, .9, { gap: .01 }); play('metal', .3, 1.2, { gap: .02 }); thump(.34, 130, .16); if (M.voice) play(M.voice[0], .55, M.voice[1], { delay: .03, gap: .1 }); return;
        case 'kill': { const big = pw >= 2; if (bareHands()) { punchSfx(2, false, type === 'slime' ? 'goo' : 'flesh'); } else play(M.hit[0], .6, big ? .7 : .85); thump(big ? .55 : .3, big ? 90 : 120, big ? .3 : .18);
          const v = M.voice ? M.voice : ['cloth', 1, 1]; play(big ? 'ogre' : v[0], big ? .9 : .6, big ? .7 : v[1] * .85, { delay: .05, gap: 0 }); if (type === 'slime') play('bubble', .45, 1, { delay: .08 }); return; }
        case 'hurt': play('mail', .6, 1); play('cloth', .45, .9, { gap: 0 }); thump(.3 + .15 * pw, 100, .2); return;
        case 'spore': noiseBurst(.17, 520, 170, .42, 'lowpass', .5); noiseBurst(.045, 1900, 800, .2, 'bandpass', .8); thump(.1, 120, .1); return;   // a mushroom's spore puff: a soft muffled breath of air, nothing like a voice
        case 'sporepop': noiseBurst(.15, 950, 280, .16, 'lowpass', .5); thump(.14, 170, .08); return;
        case 'pick': play('coin', .4, rand(.95, 1.2), { gap: .05 }); return;
        case 'break': play('wood', .6, rand(.85, 1.05)); play('cloth', .3, 1, { gap: 0 }); thump(.18, 160, .1); return;
        case 'boom': thump(.6, 80, .35); play('giant', .6, .6, { gap: .2 }); play('clash', .35, .5, { gap: 0 }); return;
        case 'land': thump(.12 + .12 * pw, 110, .12); if (pw >= 1) play('cloth', .3, .8, { gap: .08 }); return;
        case 'wall': thump(.45, 95, .2); play('clash', .5, .65, { gap: .05 }); play('cloth', .3, .7, { gap: 0 }); return;
        case 'shot': play(type === 'archer' ? 'bow' : 'magic', .5, type === 'archer' ? 1 : 1.3); return;
        case 'atk': { const m = { boar: ['bite', .6, 1], slime: ['goo', .5, 1.2], golem: ['giant', .55, .9], sentinel: ['giant', .5, 1.4], mossback: ['ogre', .7, .75], bandit: ['swing', .4, .9], lantern: ['magic', .4, 1.4], wisp: ['shade', .4, 1.2] }[type]; if (m) play(m[0], m[1], m[2], { gap: .1 }); return; }
        case 'roar': play('ogre', .95, .6, { gap: 0 }); play('giant', .7, .5, { gap: 0 }); thump(.5, 70, .5); return;
        case 'dodge': play('swing', .35, 1.3); return;
      }
      return;
    }
    const [f, d, wave, v] = { swing: [320, .07, 'triangle', .05], hit: [150, .09, 'square', .07], crit: [520, .14, 'sawtooth', .07], hurt: [110, .18, 'sawtooth', .09], pick: [880, .06, 'sine', .05], break: [200, .2, 'square', .08], kill: [180, .2, 'square', .08], boom: [70, .3, 'sawtooth', .12], land: [90, .08, 'sine', .05], wall: [100, .12, 'square', .08] }[kind] || [200, .08, 'square', .05];
    const o = actx.createOscillator(), a = actx.createGain(); o.type = wave; o.frequency.setValueAtTime(f, actx.currentTime); o.frequency.exponentialRampToValueAtTime(Math.max(30, f * .5), actx.currentTime + d);
    a.gain.setValueAtTime(v, actx.currentTime); a.gain.exponentialRampToValueAtTime(.0001, actx.currentTime + d); o.connect(a); a.connect(master || actx.destination); o.start(); o.stop(actx.currentTime + d);
  } catch (e) {}
}

// ---------- input ----------
const input = { mx: 0, my: 0, run: false };
const held = { light: false, heavy: false, jump: false, dodge: false, swap: false }, pressed = { light: false, heavy: false, jump: false, dodge: false, swap: false };
const KEYMAP = { KeyJ: 'light', KeyZ: 'light', KeyK: 'heavy', KeyX: 'heavy', Space: 'jump', KeyC: 'jump', KeyL: 'dodge', KeyV: 'dodge', KeyQ: 'swap', Tab: 'swap' };
const dirKeys = new Set(), lastTap = {}; let shiftDown = false;
let debug = /[?&]debug=1/.test(location.search);
function setBtn(b, on) { if (on && !held[b]) pressed[b] = true; held[b] = on; }
addEventListener('keydown', (e) => {
  if (e.code === 'F2') { devToggle(); e.preventDefault(); return; }
  if (dev.on) { devKey(e); e.preventDefault(); return; }
  if (e.repeat) return;
  if (e.code === 'F1') { debug = !debug; e.preventDefault(); return; }
  if (e.code === 'KeyM') { muted = !muted; return; }
  if (mode === 'title' && (e.code === 'Enter' || e.code === 'NumpadEnter') && !$('#startBtn').disabled) { startGame(); e.preventDefault(); return; }
  if (e.code === 'Escape' || e.code === 'KeyP') { togglePause(); return; }
  if (KEYMAP[e.code]) { setBtn(KEYMAP[e.code], true); e.preventDefault(); return; }
  if (/^(Arrow|Key[WASD])/.test(e.code)) {
    e.preventDefault(); dirKeys.add(e.code);
    if (/Arrow(Left|Right)|Key[AD]/.test(e.code)) { const n = performance.now(); if (lastTap[e.code] && n - lastTap[e.code] < 260) input.run = true; lastTap[e.code] = n; }
  }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { shiftDown = true; input.run = true; }
});
addEventListener('keyup', (e) => {
  if (KEYMAP[e.code]) setBtn(KEYMAP[e.code], false);
  dirKeys.delete(e.code);
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { shiftDown = false; input.run = false; }
});
function readDirs() {
  const k = (c) => dirKeys.has(c) ? 1 : 0;
  let mx = k('ArrowRight') + k('KeyD') - k('ArrowLeft') - k('KeyA'), my = k('ArrowDown') + k('KeyS') - k('ArrowUp') - k('KeyW');
  if (touchDir) { mx = touchDir.x; my = touchDir.y; }
  input.mx = mx; input.my = my; if (!mx && !my && !shiftDown) input.run = false;
}
// touch: a stick on the left, four buttons on the right
let touchDir = null;
(function touch() {
  const joy = $('#joy'), knob = $('#knob'); let id = null, ox = 0, oy = 0;
  joy.addEventListener('pointerdown', (e) => { id = e.pointerId; joy.setPointerCapture(id); const r = joy.getBoundingClientRect(); ox = r.left + r.width / 2; oy = r.top + r.height / 2; mv(e); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === id) mv(e); });
  const end = (e) => { if (e.pointerId === id) { id = null; touchDir = null; input.run = false; knob.style.transform = ''; } };
  joy.addEventListener('pointerup', end); joy.addEventListener('pointercancel', end);
  function mv(e) { const dx = e.clientX - ox, dy = e.clientY - oy, m = Math.hypot(dx, dy), r = 44, c = Math.min(1, m / r); const nx = dx / (m || 1) * c, ny = dy / (m || 1) * c;
    knob.style.transform = `translate(${nx * 34}px,${ny * 34}px)`; touchDir = { x: Math.abs(nx) > .25 ? sgn(nx) : 0, y: Math.abs(ny) > .3 ? sgn(ny) : 0 }; input.run = Math.abs(nx) > .92; }
  document.querySelectorAll('#controls [data-b]').forEach((b) => {
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); setBtn(b.dataset.b, true); }); b.addEventListener('pointerup', () => setBtn(b.dataset.b, false)); b.addEventListener('pointercancel', () => setBtn(b.dataset.b, false));
  });
})();

// ---------- world state ----------
let mode = 'title', paused = false, zoneIdx = 0, zone = null;
let scenery = { hide: [], decals: [] }, lastClock = 0;
let P = null, enemies = [], props = [], loot = [], floats = [], projs = [], bursts = [], clouds = [], spawnQ = [], fxs = [];
let camX = 0, lockX = null, waveIdx = 0, waveActive = false, bossSpawned = false, boss = null;
// one buffered action (Attack, Heavy, Jump or Dodge), kept for 150 ms: a press made a moment early still happens the moment it can
let buf = null; const BUF_T = .15;
function want(b) { if (buf && buf.b === b && buf.age <= BUF_T) { buf = null; return true; } return false; }
let lastWeaponDrop = -99, bossReady = true, hitstop = 0, shake = 0, comboN = 0, comboT = 0, fade = 0, fadeDir = 0, nextZone = -1, retryZone = 0, winT = 0, clock = 0, runShards = 0;

// what he carries: Fists always, and any weapon found so far (a weapon drops from foes; Q / Tab swaps between what he has)
const Inv = { owned: { fists: true }, weapon: 'fists' };
const weaponNow = () => WEAPONS[P.w] || FISTS;
function newPlayer() {
  return { w: Inv.weapon, jvx: 0, x: 80, y: 300, z: 0, vx: 0, vz: 0, facing: 1, state: 'free', t: 0, hp: MAX_HP, inv: 0, seq: '', seqT: 0, move: null, hits: null, q: null, animT: 0, flash: 0,
    shrink: 1, shrinkT: 0, airN: 0, landT: 0, running: false, armT: 0, armed: false, holdL: 0, holdH: 0, diveGo: false, diveZ: 0, holdUsed: false, hurtN: 0, knocked: false };
}
const hwOf = (e) => e.hw * (e.shrink || 1), hhOf = (e) => e.hh * (e.shrink || 1);

// ---------- the player ----------
// airborne for the purpose of choosing the next blow: the small hop of a ground blow (the Balestra) is still the ground chain, not a jump
function airborne() { return P.z > 3 && !(P.hopFlag && P.z < 40); }
function pickMove(key) {
  const T = weaponNow().tree, air = airborne();
  if (air) {
    if (key === 'light') { if (P.running && P.airN === 0) return T.DA; const k = 'A'.repeat(Math.min(3, P.airN + 1)); return T[k]; }
    return T.JH;
  }
  if (P.state === 'dodge') return T.R;
  if (P.running) return key === 'light' ? T.D : T.DX;
  const k = key === 'light' ? 'L' : 'H';
  return (P.seq && T[P.seq + k]) || T[k];
}
function begin(m) {
  if (!m) return;
  const air = airborne();
  if (!air && m.hop && !m.launcher) P.hopFlag = true; else if (air) P.hopFlag = false;
  P.holdT = 0; P.slamed = false; P.reachPrev = 0; P.state = 'atk'; P.move = m; P.t = m.skipMs && m.timedBy ? m.skipMs / 1000 / (m.rate || 1) : 0;   // skipMs: the first, slowest poses of the art are left out (the second Heavy comes straight off the first)
   P.q = null; P.hits = new Map(); P.winI = -1; P.seq = air ? '' : m.key; P.seqT = 0;
  if (Math.abs(input.mx) > .3) P.facing = sgn(input.mx);
  P.vx = (m.lunge || 0) * P.facing * (P.shrink < 1 ? P.shrink : 1);
  if (m.dive) { P.vz = 0; P.diveGo = false; P.diveZ = P.z; P.jvx = P.jvx || 0; }
  else if (m.hop) P.vz = m.hop; else if (air) P.vz = Math.max(P.vz, m.fly ? 70 : 110);
  if (m.fly && !m.reach) P.vx = P.facing * Math.max(Math.abs(P.vx), 270);   // (the weapon pack's swings carry their own travel)
  if (air) P.airN++;
  if (m.launcher) P.holdUsed = true;
  sfx('swing'); P.running = false;
}
// the dodge's whoosh (as in SR1): dark afterimages of him left along the dash, fading, and a few speed streaks off his back
const dashGhosts = [], dashStreaks = [], dashFx = { t: 0 };
function dashGhost(pale) { if (dashGhosts.length > 24) dashGhosts.shift(); const [clip, fi] = playerClip(); dashGhosts.push({ x: P.x, y: P.y, z: P.z, facing: P.facing, clip, fi, scale: P.shrink, t: pale ? .22 : .3, max: pale ? .22 : .3, a: pale ? .32 : .5, pale }); }
const capeGhosts = [], capeFx = { t: 0, x: 0, y: 0 };   // a faint, always-on version of the dash's afterimage: a dark echo of the cloak trails behind him as he moves, and breathes a little when he stands
function capeGhostTick(dt) {
  for (let i = capeGhosts.length - 1; i >= 0; i--) if ((capeGhosts[i].t -= dt) <= 0) capeGhosts.splice(i, 1);
  if (!P || P.hp <= 0 || P.state === 'dodge' || (capeFx.t -= dt) > 0) return; capeFx.t = .055;
  const mv = Math.hypot(P.x - capeFx.x, P.y - capeFx.y); capeFx.x = P.x; capeFx.y = P.y; const [clip, fi] = playerClip();
  capeGhosts.push({ x: P.x - P.facing * (mv > .8 ? 0 : 2.5), y: P.y, z: P.z, facing: P.facing, clip, fi, scale: P.shrink, t: .26, max: .26, a: mv > .8 ? .17 : .08 });
  if (capeGhosts.length > 10) capeGhosts.shift();
}
function dashStreak(dir) { for (let i = 0; i < 3; i++) dashStreaks.push({ x: P.x - dir * rand(0, 14), y: P.y, z: rand(8, 58), len: rand(26, 56), dir, t: .2, max: .2 }); }
function dashFxTick(dt) { for (const a of [dashGhosts, dashStreaks]) for (let i = a.length - 1; i >= 0; i--) { a[i].t -= dt; if (a[i].t <= 0) a.splice(i, 1); } }
function startDodge() {
  if (weaponNow().parry && !input.mx && !input.my && (P.parryCd || 0) <= 0) { dashGhost(true); startParry(); return; }   // no direction held: a parry, not a dodge
  const dx = input.mx || P.facing, dy = input.my;
  P.state = 'dodge'; sfx('dodge'); P.t = .28; P.seq = ''; P.dvx = dx * 330; P.dvy = dy * 150; if (Math.abs(dx) > 0) P.facing = sgn(dx); P.inv = Math.max(P.inv, .3); P.running = false;
  P.dashGT = 0; dashGhost(); dashStreak(P.facing); dashFx.t = 0;
}
// ----- the parry: raise the blade in place; a blow landing inside the window is turned aside and answered with the Riposte -> Parry Flourish
function startParry() {
  P.state = 'parry'; P.t = 0; P.seq = ''; P.q = null; P.vx = 0; P.running = false; P.move = null; sfx('swing');
}
function parrySuccess(fromX) {
  let tgt = null, bd = 520;
  for (const e of enemies) { if (e.dead || e.hidden || e.state === 'enter') continue; const dd = Math.abs(e.x - fromX) + Math.abs(e.y - P.y) * 1.5; if (dd < bd) { bd = dd; tgt = e; } }
  P.inv = Math.max(P.inv, .9); P.state = 'pwait'; P.t = 0; P.ptgt = tgt; P.vx = 0; P.hits = new Map();
  if (tgt) P.facing = sgn(tgt.x - P.x) || P.facing;
  hitstop = Math.max(hitstop, .2); flashT = Math.max(flashT, .1); flashCol = '255,244,200'; zoomP = Math.max(zoomP, .07); shake = Math.max(shake, 7); sfx('crit', 'bandit', 2);
  impact('ring', P.x + P.facing * 30, P.y, P.z + 52, { life: .35, size: 64, col: '255,244,200' });
  burst(P.x + P.facing * 30, P.y, P.z + 52, ['#FFFFFF', '#FFE9A8', '#BFE6FF'], 16, 'glint', P.facing, 1.2);
  floatText(P.x, P.y, 96, 'PARRY!', '#FFE9A8', 17);
  if (tgt) {   // the attacker is thrown open
    const heavyBoss = tgt.boss; tgt.armorT = 0; tgt.cd = Math.max(tgt.cd, .6);
    if (tgt.state === 'wind' || tgt.state === 'atk' || tgt.state === 'hunt') { tgt.state = 'hurt'; tgt.t = 0; tgt.plan = null; tgt.hidden = false; tgt.vx = 0; tgt.hit = true; tgt.flash = .15; tgt.vx = -sgn(P.x - tgt.x) * 60; if (heavyBoss) tgt.poiseL = Math.min(tgt.poiseL, 1); }
  }
}
function updateParry(dt) {
  P.t += dt; P.vx = 0;
  if (P.t >= .4) { P.state = 'free'; P.parryCd = .25; }
}
function updatePwait(dt) {   // the beat after the deflect: held on the parry pose, then he is gone from here and into the Riposte
  P.t += dt;
  if (P.t < .12) return;
  const e = P.ptgt; P.ptgt = null;
  if (e && !e.dead) {
    const ox = P.x; P.x = clamp(e.x - P.facing * (hwOf(e) * .55 + 30), camX + 24, camX + VWZ - 24); P.y = clamp(e.y + 2, FLOOR_TOP + 4, FLOOR_BOT);   // a flash step to the attacker
    burst((ox + P.x) / 2, P.y, 40, ['#FFFFFF', '#BFE6FF'], 10, 'glint', P.facing, 1); impact('ring', P.x, P.y, 40, { life: .25, size: 40, col: '200,230,255' });
  }
  P.state = 'free'; P.move = null; begin(WEAPONS.rapier.tree.RIP); P.facing = e ? (sgn(e.x - P.x) || P.facing) : P.facing; P.inv = Math.max(P.inv, .8);
}
function setWeapon(id) {
  P.w = id; Inv.weapon = id; P.seq = ''; P.q = null; P.holdUsed = true; P.armT = 0;
  const n = $('.wname'); if (n) n.textContent = WEAPONS[id].name.toUpperCase();
}
function swapWeapon() {
  const owned = WEAPON_ORDER.filter((id) => Inv.owned[id]);
  if (owned.length < 2) { floatText(P.x, P.y, 90, 'FOES DROP WEAPONS', '#F4EADB', 11); return; }
  setWeapon(owned[(owned.indexOf(P.w) + 1) % owned.length]);
  floatText(P.x, P.y, 90, WEAPONS[P.w].name.toUpperCase(), '#F0C46A', 14); sfx('pick');
  burst(P.x, P.y, 44, ['#F0C46A', '#FFFFFF'], 10, 'glint', 0, 1);
}
function gainWeapon(id) {
  Inv.owned[id] = true; setWeapon(id);
  sfx('crit', 'bandit', 1); banner(WEAPONS[id].name + ' found', 'Q TO SWAP · FISTS ALWAYS', 2.4); shake = Math.max(shake, 3);
  burst(P.x, P.y, 50, ['#F0C46A', '#FFFFFF', '#BFE6FF'], 22, 'glint', 0, 1.2);
}
// a weapon pickup, drawn in code (placeholder until it has art): the weapon itself, lying on the street at an angle with a soft glow and a short label.
// Each weapon has a drawing in WEAPON_ICON (drawn pointing right, centred, about 44 units long); a weapon without one shows a plain mote.
const WEAPON_ICON = {
  rapier(g) {   // Corwin's own rapier as his sprites show it (painted once at high resolution, pointing right): a long, very slim blade, a small straight crossguard, a short grip and a small round pommel, all in muted steel and brass
    const lg = (x0, y0, x1, y1, st) => { const r = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => r.addColorStop(t, c)); return r; };
    g.lineCap = 'round'; g.lineJoin = 'round';
    // the blade: about 40 units long and barely 2 wide at the guard, tapering to a needle point; a pale lit upper half, a darker lower half, a thin ridge between
    g.beginPath(); g.moveTo(-3, -1.25); g.lineTo(34, -.35); g.lineTo(38.5, 0); g.lineTo(34, .35); g.lineTo(-3, 1.25); g.closePath(); g.fillStyle = '#5E646E'; g.fill();
    g.beginPath(); g.moveTo(-3, -1.1); g.lineTo(34, -.3); g.lineTo(38, 0); g.lineTo(-3, 0); g.closePath(); g.fillStyle = lg(-3, 0, 38, 0, [[0, '#A9AEB8'], [.5, '#D6DAE2'], [1, '#F4F6FA']]); g.fill();
    g.beginPath(); g.moveTo(-3, 0); g.lineTo(38, 0); g.lineTo(34, .3); g.lineTo(-3, 1.1); g.closePath(); g.fillStyle = lg(-3, 0, 38, 0, [[0, '#6C727E'], [1, '#9AA0AC']]); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.85)'; g.lineWidth = .22; g.beginPath(); g.moveTo(-2, -.85); g.lineTo(33, -.22); g.stroke();                       // the bright edge
    g.strokeStyle = 'rgba(40,44,54,.55)'; g.lineWidth = .16; g.beginPath(); g.moveTo(-2, .05); g.lineTo(36, 0); g.stroke();                              // the ridge
    // a short ricasso, then a plain crossguard with its ends turned slightly down, in aged brass
    g.fillStyle = '#8C8F98'; g.fillRect(-5.2, -1.35, 2.4, 2.7);
    const br = lg(0, -6.5, 0, 6.5, [[0, '#E7CB80'], [.45, '#B38E43'], [1, '#6E5320']]);
    g.strokeStyle = '#3E2C0E'; g.lineWidth = 1.9; g.beginPath(); g.moveTo(-4.2, -6.8); g.quadraticCurveTo(-4.9, -3, -4.4, 0); g.quadraticCurveTo(-4.9, 3, -4.2, 6.8); g.stroke();
    g.strokeStyle = br; g.lineWidth = 1.2; g.beginPath(); g.moveTo(-4.2, -6.8); g.quadraticCurveTo(-4.9, -3, -4.4, 0); g.quadraticCurveTo(-4.9, 3, -4.2, 6.8); g.stroke();
    g.strokeStyle = 'rgba(255,240,190,.8)'; g.lineWidth = .28; g.beginPath(); g.moveTo(-4.4, -6.2); g.quadraticCurveTo(-5, -3, -4.6, -.6); g.stroke();
    for (const y of [-6.9, 6.9]) { g.fillStyle = '#D8B863'; g.beginPath(); g.arc(-4.2, y, .9, 0, TAU); g.fill(); }
    // a slim knuckle bow back toward the grip
    g.strokeStyle = '#3E2C0E'; g.lineWidth = 1; g.beginPath(); g.moveTo(-4.6, 3.2); g.quadraticCurveTo(-9.5, 5, -11.4, 1.1); g.stroke();
    g.strokeStyle = '#B38E43'; g.lineWidth = .6; g.beginPath(); g.moveTo(-4.6, 3.2); g.quadraticCurveTo(-9.5, 5, -11.4, 1.1); g.stroke();
    // the grip: dark wrapped leather, wire-bound, short
    g.fillStyle = lg(0, -1.4, 0, 1.4, [[0, '#5B4033'], [.5, '#33231C'], [1, '#1A110E']]); g.beginPath(); g.moveTo(-5.1, -1.3); g.lineTo(-12.4, -1.15); g.lineTo(-12.4, 1.15); g.lineTo(-5.1, 1.3); g.closePath(); g.fill();
    g.strokeStyle = 'rgba(200,170,100,.75)'; g.lineWidth = .22; for (let x = -5.8; x > -12.2; x -= .9) { g.beginPath(); g.moveTo(x, -1.3); g.lineTo(x - .5, 1.3); g.stroke(); }
    // the pommel: a small round brass knob
    const pg = g.createRadialGradient(-13.5, -.6, .1, -13.2, 0, 1.9); pg.addColorStop(0, '#FFF1B8'); pg.addColorStop(.5, '#B38E43'); pg.addColorStop(1, '#4E3A12'); g.fillStyle = pg; g.beginPath(); g.arc(-13.2, 0, 1.8, 0, TAU); g.fill();
  },
  gsword(g) {   // the Great Sword (pointing right, painted once at high resolution): a long, wide, flat dark-steel blade with a pale honed edge and a central groove, a plain brass cross-guard, a long leather grip and a round brass pommel
    const lg = (x0, y0, x1, y1, st) => { const r = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => r.addColorStop(t, c)); return r; };
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(-2, -4.1); g.lineTo(37, -4); g.lineTo(44.5, 0); g.lineTo(37, 4); g.lineTo(-2, 4.1); g.closePath(); g.fillStyle = '#3C4048'; g.fill();      // the blade, dark steel
    g.beginPath(); g.moveTo(-2, -4); g.lineTo(37, -3.9); g.lineTo(44, 0); g.lineTo(-2, 0); g.closePath(); g.fillStyle = lg(0, -4, 0, 0, [[0, '#9AA1AC'], [.35, '#626872'], [1, '#444952']]); g.fill();   // the lit upper face
    g.beginPath(); g.moveTo(-2, 0); g.lineTo(44, 0); g.lineTo(37, 3.9); g.lineTo(-2, 4); g.closePath(); g.fillStyle = lg(0, 0, 0, 4, [[0, '#2F333A'], [1, '#22252B']]); g.fill();   // the shaded lower face
    g.strokeStyle = 'rgba(232,236,244,.9)'; g.lineWidth = .35; g.beginPath(); g.moveTo(-1.5, -3.75); g.lineTo(37, -3.65); g.lineTo(43, -.3); g.stroke();                              // the honed upper edge
    g.strokeStyle = 'rgba(150,156,168,.7)'; g.lineWidth = .3; g.beginPath(); g.moveTo(-1.5, 3.8); g.lineTo(37, 3.7); g.lineTo(43, .3); g.stroke();
    g.strokeStyle = 'rgba(20,22,28,.75)'; g.lineWidth = .9; g.beginPath(); g.moveTo(1, 0); g.lineTo(34, 0); g.stroke(); g.strokeStyle = 'rgba(190,196,208,.45)'; g.lineWidth = .3; g.beginPath(); g.moveTo(1, -.6); g.lineTo(34, -.6); g.stroke();   // the fuller
    g.fillStyle = 'rgba(0,0,0,.35)'; for (const [x, w] of [[12, 3], [22, 2], [30, 1.6]]) g.fillRect(x, 3.1, w, .35);                                                              // nicks along the edge
    g.fillStyle = lg(0, -9, 0, 9, [[0, '#E3C77C'], [.5, '#A98840'], [1, '#6A4F1E']]); g.strokeStyle = '#3A290C'; g.lineWidth = .8;                                                   // the cross-guard, aged brass
    g.beginPath(); g.moveTo(-4.4, -9.4); g.lineTo(-2.2, -9.2); g.lineTo(-1.6, -1.8); g.lineTo(-1.6, 1.8); g.lineTo(-2.2, 9.2); g.lineTo(-4.4, 9.4); g.lineTo(-4.9, 5); g.lineTo(-4.9, -5); g.closePath(); g.fill(); g.stroke();
    g.strokeStyle = 'rgba(255,240,190,.75)'; g.lineWidth = .3; g.beginPath(); g.moveTo(-2.6, -8.6); g.lineTo(-2.1, -2); g.stroke();
    g.fillStyle = lg(0, -2, 0, 2, [[0, '#5A4033'], [.5, '#33231C'], [1, '#1A110E']]); g.beginPath(); g.moveTo(-5, -1.6); g.lineTo(-16.5, -1.45); g.lineTo(-16.5, 1.45); g.lineTo(-5, 1.6); g.closePath(); g.fill();   // the long leather grip
    g.strokeStyle = 'rgba(210,180,110,.7)'; g.lineWidth = .25; for (let x = -5.6; x > -16.2; x -= 1) { g.beginPath(); g.moveTo(x, -1.6); g.lineTo(x - .6, 1.6); g.stroke(); }
    const pg = g.createRadialGradient(-18.4, -.7, .1, -18, 0, 2.6); pg.addColorStop(0, '#FFF1B8'); pg.addColorStop(.5, '#B38E43'); pg.addColorStop(1, '#4E3A12'); g.fillStyle = pg; g.beginPath(); g.arc(-18, 0, 2.4, 0, TAU); g.fill();   // the round pommel
  },
  hammer(g) {   // the Hammer: a long iron-banded ash haft and a heavy squared iron head with a flat striking face and a blunt peen
    const lg = (x0, y0, x1, y1, st) => { const r = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => r.addColorStop(t, c)); return r; };
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.fillStyle = lg(0, -1.9, 0, 1.9, [[0, '#B28A5A'], [.45, '#7A5B3A'], [1, '#3F2D1B']]); g.beginPath(); g.moveTo(-15, -1.8); g.lineTo(30, -1.6); g.lineTo(30, 1.6); g.lineTo(-15, 1.8); g.closePath(); g.fill();   // the haft
    g.strokeStyle = 'rgba(60,40,22,.55)'; g.lineWidth = .25; for (const y of [-.7, .5]) { g.beginPath(); g.moveTo(-14, y); g.lineTo(29, y * .9); g.stroke(); }                                                      // the grain
    g.fillStyle = lg(0, -2, 0, 2, [[0, '#5B4033'], [1, '#1A110E']]); g.fillRect(-15, -2, 11, 4); g.strokeStyle = 'rgba(210,180,110,.6)'; g.lineWidth = .25; for (let x = -14.4; x < -4.5; x += 1.1) { g.beginPath(); g.moveTo(x, -2); g.lineTo(x + .6, 2); g.stroke(); }   // the leather grip
    g.fillStyle = '#2A2118'; g.beginPath(); g.arc(-15.5, 0, 1.6, 0, TAU); g.fill(); g.strokeStyle = '#A9AEB8'; g.lineWidth = .5; g.beginPath(); g.arc(-15.5, 0, 1.6, 0, TAU); g.stroke();                             // the lanyard ring
    for (const x of [18, 24]) { g.fillStyle = lg(0, -2.6, 0, 2.6, [[0, '#8E949E'], [.5, '#4A4F58'], [1, '#2B2E34']]); g.fillRect(x, -2.5, 2.4, 5); }                                                              // the iron bands
    const hx = 26.5; g.fillStyle = '#25282E'; g.beginPath(); g.moveTo(hx, -9); g.lineTo(hx + 15, -9.4); g.lineTo(hx + 15, 9.4); g.lineTo(hx, 9); g.closePath(); g.fill();                                              // the head, dark iron
    g.fillStyle = lg(0, -9, 0, 9, [[0, '#8A9099'], [.3, '#565B64'], [1, '#2C2F36']]); g.beginPath(); g.moveTo(hx + .3, -8.5); g.lineTo(hx + 14.4, -8.9); g.lineTo(hx + 14.4, 8.9); g.lineTo(hx + .3, 8.5); g.closePath(); g.fill();
    g.fillStyle = lg(hx + 11, 0, hx + 15.5, 0, [[0, '#6C727C'], [1, '#C7CCD4']]); g.fillRect(hx + 11, -9.2, 4.4, 18.4);                                                                                    // the flat striking face, scuffed pale
    g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(hx + 12.2, -3, .9, 2); g.fillRect(hx + 13.4, 2, .8, 2.4);
    g.strokeStyle = 'rgba(235,238,246,.8)'; g.lineWidth = .35; g.beginPath(); g.moveTo(hx + .6, -8.4); g.lineTo(hx + 14.4, -8.8); g.stroke();
    g.fillStyle = '#B9BEC7'; for (const [x, y] of [[hx + 2, -6.8], [hx + 2, 6.8], [hx + 8, -7], [hx + 8, 7]]) { g.beginPath(); g.arc(x, y, .75, 0, TAU); g.fill(); }                                                  // the rivets
    g.fillStyle = lg(0, -3, 0, 3, [[0, '#6C727C'], [1, '#2C2F36']]); g.beginPath(); g.moveTo(hx, -3.6); g.lineTo(hx - 5.2, -2); g.lineTo(hx - 5.2, 2); g.lineTo(hx, 3.6); g.closePath(); g.fill();                  // the blunt peen behind
  },
  bstaff(g) {   // the Bowstaff: a long, slim, straight hardwood pole with a slight recurve at the tips, iron caps, a leather-wrapped centre and a pale tassel on one end
    const lg = (x0, y0, x1, y1, st) => { const r = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([t, c]) => r.addColorStop(t, c)); return r; };
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = '#2C1D10'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(-18, -1.1); g.lineTo(-14, 0); g.lineTo(30, 0); g.lineTo(38, -1.2); g.stroke();                                                         // the outline of the shaft
    g.strokeStyle = lg(0, -1.3, 0, 1.3, [[0, '#B88A5C'], [.5, '#8A6240'], [1, '#4A3220']]); g.lineWidth = 2.1; g.beginPath(); g.moveTo(-18, -1.1); g.lineTo(-14, 0); g.lineTo(30, 0); g.lineTo(38, -1.2); g.stroke();
    g.strokeStyle = 'rgba(255,230,190,.55)'; g.lineWidth = .3; g.beginPath(); g.moveTo(-14, -.55); g.lineTo(30, -.55); g.stroke();
    g.strokeStyle = 'rgba(50,32,18,.5)'; g.lineWidth = .22; for (const [a, b] of [[-8, 4], [10, 20]]) { g.beginPath(); g.moveTo(a, .35); g.lineTo(b, .35); g.stroke(); }                                          // the grain
    g.fillStyle = lg(0, -1.7, 0, 1.7, [[0, '#5B4033'], [.5, '#33231C'], [1, '#1A110E']]); g.fillRect(5, -1.7, 8.5, 3.4); g.strokeStyle = 'rgba(210,180,110,.7)'; g.lineWidth = .24; for (let x = 5.4; x < 13.4; x += .9) { g.beginPath(); g.moveTo(x, -1.7); g.lineTo(x + .5, 1.7); g.stroke(); }   // the wrapped grip
    for (const x of [-12.4, 33]) { g.fillStyle = '#2A2D33'; g.fillRect(x, -1.5, 1.2, 3); }                                                                                                                      // the nocks' iron rings
    g.fillStyle = lg(0, -1.5, 0, 1.5, [[0, '#8E949E'], [1, '#33363D']]); g.beginPath(); g.moveTo(-18.4, -1.3); g.lineTo(-20.4, -.4); g.lineTo(-20.4, .4); g.lineTo(-18.4, 1.3); g.closePath(); g.fill();         // the blunt iron cap (end A)
    g.fillStyle = lg(0, -1.5, 0, 1.5, [[0, '#8E949E'], [1, '#33363D']]); g.beginPath(); g.moveTo(38, -2.6); g.lineTo(40.2, -2); g.lineTo(40.2, -1); g.lineTo(38, -.4); g.closePath(); g.fill();                // the ferrule (end B)
    g.strokeStyle = '#CFC7B5'; g.lineWidth = .7; g.beginPath(); g.moveTo(39.2, -1.4); g.quadraticCurveTo(42, 1, 41, 4.6); g.stroke(); g.lineWidth = .45; g.beginPath(); g.moveTo(39.2, -1.4); g.quadraticCurveTo(43, 0, 43.4, 3.6); g.stroke();   // the pale tassel
  },
};
const WSPR = 7, WSPR_W = 70, WSPR_H = 24, weaponCache = {};
function weaponSprite(id) {
  if (weaponCache[id]) return weaponCache[id];
  const cv = document.createElement('canvas'); cv.width = WSPR_W * WSPR; cv.height = WSPR_H * WSPR; const c = cv.getContext('2d'); c.scale(WSPR, WSPR); c.translate(WSPR_W / 2 - 12, WSPR_H / 2);
  c.save(); c.translate(1.2, 2.2); c.globalAlpha = .35; c.filter = 'blur(1.2px) brightness(0)'; WEAPON_ICON[id](c); c.restore();   // a soft dark edge shadow cast on the stone below it, built in
  c.save(); c.filter = 'brightness(0) opacity(.85)'; for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-.7, -.7], [.7, -.7], [-.7, .7], [.7, .7]]) { c.save(); c.translate(dx * .8, dy * .8); WEAPON_ICON[id](c); c.restore(); } c.restore();   // a dark outline all round, so it stands out from the stones
  WEAPON_ICON[id](c);
  return (weaponCache[id] = cv);
}
function drawWeaponPickup(l) {
  const bob = Math.sin(l.t * 3.2) * 2 + 19, x = l.x, y = l.y - l.z - bob, a = .7 + .3 * Math.sin(l.t * 6), ic = WEAPON_ICON[l.weapon], lift = Math.min(1, bob / 26);
  // the shadow on the ground: long, soft, thinner as it floats up, and thrown to the lower right with the rest of the street's shadows
  g.save(); g.translate(l.x + 6, l.y + 1); g.scale(1, .17); let sg = g.createRadialGradient(0, 0, 0, 0, 0, 34); sg.addColorStop(0, `rgba(8,6,16,${.62 - lift * .3})`); sg.addColorStop(.6, `rgba(8,6,16,${.3 - lift * .12})`); sg.addColorStop(1, 'rgba(8,6,16,0)'); g.fillStyle = sg; g.beginPath(); g.arc(0, 0, 34, 0, TAU); g.fill(); g.restore();
  g.save(); g.globalCompositeOperation = 'lighter';
  const gr = g.createRadialGradient(x, y, 0, x, y, 38); gr.addColorStop(0, `rgba(255,236,180,${.7 * a})`); gr.addColorStop(.5, `rgba(240,196,106,${.28 * a})`); gr.addColorStop(1, 'rgba(240,196,106,0)'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, 38, 0, TAU); g.fill();
  const bm = g.createLinearGradient(0, y - 70, 0, y); bm.addColorStop(0, 'rgba(255,236,170,0)'); bm.addColorStop(1, `rgba(255,236,170,${.22 * a})`); g.fillStyle = bm; g.fillRect(x - 9, y - 70, 18, 70);   // a faint shaft of light rising from it
  g.restore();
  if (l.hold > 0) { g.strokeStyle = '#FFF4D0'; g.lineWidth = 2.4; g.beginPath(); g.ellipse(l.x, l.y, 28, 8, 0, -Math.PI / 2, -Math.PI / 2 + TAU * l.hold / WEAPON_HOLD); g.stroke(); }   // filling while he stands over it
  g.save(); g.translate(x, y); g.rotate(-.3 + Math.sin(l.t * 2.2) * .04);
  if (ic) { const im = weaponSprite(l.weapon), k = 1.05; g.drawImage(im, -(WSPR_W / 2 - 12) * k, -WSPR_H / 2 * k, WSPR_W * k, WSPR_H * k); }
  else { g.fillStyle = '#FFF4D0'; g.beginPath(); g.moveTo(0, -8); g.lineTo(4, 0); g.lineTo(0, 8); g.lineTo(-4, 0); g.closePath(); g.fill(); }
  g.restore();
  g.save(); g.globalCompositeOperation = 'lighter'; const sp = (l.t * .9) % 1; g.fillStyle = `rgba(255,255,255,${.9 * Math.sin(sp * Math.PI)})`; const sx = x + (-12 + sp * 40) * Math.cos(-.3), sy = y + (-12 + sp * 40) * Math.sin(-.3) - 1; g.fillRect(sx - 3, sy - .4, 6, .8); g.fillRect(sx - .4, sy - 3, .8, 6); g.restore();   // a glint running up the blade
  g.font = '700 8px sans-serif'; g.textAlign = 'center'; g.lineWidth = 2.4; g.strokeStyle = 'rgba(20,12,6,.9)'; g.strokeText(WEAPONS[l.weapon].name.toUpperCase(), x, y - 24); g.fillStyle = '#FFE08A'; g.fillText(WEAPONS[l.weapon].name.toUpperCase(), x, y - 24);
}
// keep an attack's forward motion from carrying him through a foe straight ahead in his lane (it stops a body's width short)
// the weapon pack's advancing attacks: where the swing has got to (frame, and how far through it), read off the art's own frame times
function reachAt(m, t) {
  const R = m.reach, L = Sprites.msList('corwin', m.clip); let ms = Math.max(0, t * 1000 * (m.rate || 1)), f = 0;
  while (f < L.length - 1 && ms >= L[f]) { ms -= L[f]; f++; }
  const u = clamp(ms / L[f], 0, 1), x = R.rootX;
  return { frame: f, travel: x[f] + (x[f + 1] - x[f]) * u, drawX: R.drawX[f] || 0, drawY: (R.drawY && R.drawY[f]) || 0 };
}
function stopAtFoe(prevX) {
  for (const e of enemies) {
    if (e.hp <= 0 || e.hidden || Math.abs(e.y - P.y) > 22) continue;
    if ((e.x - prevX) * P.facing <= 0) continue;                   // behind him already
    const lim = e.x - P.facing * (hwOf(e) * .5 + 12);
    if ((prevX - lim) * P.facing <= 0 && (P.x - lim) * P.facing > 0) { P.x = lim; P.vx *= .3; }
  }
}
function updatePlayer(dt) {
  // the sword is drawn while a foe is about (or one is coming) and for a few seconds after a fight; otherwise he walks sheathed
  P.armT = (P.state === 'atk' || P.state === 'hurt' || enemies.some((e) => !e.dead) || spawnQ.length) ? 3.5 : Math.max(0, P.armT - dt); P.armed = P.w === 'rapier';   // the Rapier stays drawn the whole time it is equipped (the drawn idle, walk and run); bare-handed there is no sword
  dashFxTick(dt); capeGhostTick(dt); P.animT += dt; P.edge = Math.max(0, (P.edge || 0) - dt); P.dodgeFx = Math.max(0, (P.dodgeFx || 0) - dt); P.inv = Math.max(0, P.inv - dt); P.flash = Math.max(0, P.flash - dt); P.landT = Math.max(0, P.landT - dt);
  if (P.z <= 0 && P.vz <= 0) P.hopFlag = false;
  if (P.shrinkT > 0) { P.shrinkT -= dt; } P.shrink += ((P.shrinkT > 0 ? .6 : 1) - P.shrink) * Math.min(1, dt * 8);
  if (P.seqT > 0) { P.seqT -= dt; if (P.seqT <= 0) P.seq = ''; }
  const MV = weaponNow().move || 1, sp = SPX * W_SPEED * P.shrink * MV, grounded = P.z <= 0 && P.vz <= 0;
  if (P.parryCd > 0) P.parryCd -= dt;
  if (held.heavy) P.holdH += dt; else P.holdH = 0;                                    // how long Heavy has been held (held in the air it becomes the dive)
  if (held.light) P.holdL += dt; else { P.holdL = 0; P.holdUsed = false; }   // how long Attack has been held, from the press (a held Attack becomes Rising Moon)
  switch (P.state) {
    case 'free': {
      const mv = input.mx || input.my;
      if (mv) {
        P.running = grounded ? input.run : P.running;
        const v = P.running ? RUN * P.shrink * MV : sp;
        if (input.mx) { P.facing = sgn(input.mx); P.x += input.mx * v * dt * (grounded ? 1 : .8); }
        P.y += input.my * SPY * W_SPEED * MV * dt * P.shrink * (P.running ? 1.2 : 1);
      } else if (grounded) P.running = false;
      if (pressed.swap) swapWeapon();
      if (grounded && !P.holdUsed && held.light && P.holdL >= weaponNow().holdX) { P.holdUsed = true; begin(weaponNow().tree.X); break; }
      { const ah = weaponNow().airHold || {}; if (!grounded && ah.light && !P.holdUsed && held.light && P.holdL >= ah.t) { P.holdUsed = true; begin(weaponNow().tree[ah.light]); break; } }
      if (grounded && want('dodge')) { startDodge(); break; }
      if (grounded && want('jump')) { P.vz = JUMP; P.jvx = (input.mx || 0) * (P.running ? RUN * MV : sp) ; P.airN = 0; }
      if (want('light')) begin(pickMove('light'));
      else if (want('heavy')) begin(pickMove('heavy'));
      if (!grounded && P.jvx) P.x += P.jvx * dt * .85;
      break;
    }
    case 'atk': {
      const m = P.move; P.t += dt; const k = P.t / m.dur; const px0 = P.x;
      P.x += P.vx * dt; P.vx *= Math.pow(.02, dt);
      // air attacks keep the jump's own momentum (they used to stop dead)
      if (P.z > 3 && !m.fly && !m.dive) { if (P.jvx) P.x += P.jvx * dt * .85; if (input.mx) P.x += input.mx * Math.max(Math.abs(P.jvx || 0), SPX * W_SPEED * P.shrink) * dt * .8; }   // the jump's carry, and the same steering as in the air without a blow
      // hold Heavy through a Falling Petal and it becomes the dive; the dive hangs through its wind-up poses, then is thrown down by the art's thrust frame
      { const ah = weaponNow().airHold || {};   // hold Attack or Heavy in the air through a tap's blow and it becomes the dive / the meteor strike
        if (P.z > 3 && !m.dive) {
          if (ah.heavy && m.key === 'JH' && held.heavy && P.holdH >= ah.t) { begin(weaponNow().tree[ah.heavy]); break; }
          if (ah.light && !P.holdUsed && /^(A|AA|AAA|DA)$/.test(m.key) && held.light && P.holdL >= ah.t) { P.holdUsed = true; begin(weaponNow().tree[ah.light]); break; }
        } }
      if (m.holdSpan && held[m.holdKey || (m.charge ? 'heavy' : 'light')] && (P.holdT = (P.holdT || 0) + dt) < (m.charge ? 1.6 : 1.2) && P.t >= m.holdSpan[1]) { P.t = m.holdSpan[0]; if (m.hover) P.vz = Math.max(P.vz, -4); }   // Rising Fist / the Great Sword's charge / the Helicopter: the held poses repeat while the key stays down
      if (m.hover && P.z > 3 && P.vz < -30) P.vz = -30;   // the staff's wheels hold him up
      const mh = m.charge ? chargedMove(m) : m;
      if (m.dive && !P.diveGo) { P.z = P.diveZ; P.vz = 0; if (k >= m.h[0] || (m.diveAt !== undefined && P.t >= m.diveAt)) { P.diveGo = true; P.vz = -560; P.vx = m.reach ? 0 : P.facing * 230; } }
      if (m.winK) { for (let i = 0; i < m.winK.length; i++) { const w = m.winK[i]; if (k >= w[0] && k <= w[1]) { const mw = Object.assign({}, mh, { dmg: Math.round(mh.dmg * w[2]), kb: mh.kb + w[3] }, w[4] || {}); if (weaponNow().kit && i < m.winK.length - 1 && !(w[4] && w[4].kb)) mw.kb = Math.min(mw.kb, 45); if (P.winI !== i) { P.winI = i; P.hits = new Map(); if (mw.slam) slamFx(mw); } doHits(mw); } } }
      else if (k >= m.h[0] && k <= m.h[1] && (!m.dive || P.diveGo)) { if (mh.slam && !P.slamed) { P.slamed = true; slamFx(mh); } doHits(mh); }
      if (m.stepV && k >= m.h[0] && k <= m.h[1]) P.x += P.facing * m.stepV * dt;                 // a small step into the light thrust, spread over its extension
      if (m.reach) {   // the body travels with the swing (the sheets keep him on a fixed pivot); a wall or a foe in the way ends it
        const trv = reachAt(m, P.t).travel, d = Math.max(0, trv - (P.reachPrev || 0)); P.reachPrev = Math.max(P.reachPrev || 0, trv);
        if (d) { const x0 = P.x; P.x += P.facing * m.reach.sc * d * (P.shrink < 1 ? P.shrink : 1); if (P.z <= 3) stopAtFoe(x0); }
      }
      if (P.z <= 3 && !m.fly && (P.vx || m.stepV)) stopAtFoe(px0);   // a lunge or step ends in front of the foe it is aimed at, never through it (the longer, art-timed swings arrive later than they used to)
      if (m.launcher && k >= m.h[0] && P.z <= 0) P.vz = Math.max(P.vz, m.launchVz || 330);       // the Rising Moon lifts him (the art lifts him a little too, so less here)
      const air = (P.z > 3 || P.vz > 0) && !(P.hopFlag && P.z < 40);
      // SR1's chain rule: from 30% of a move on, the next Attack / Heavy press is remembered and runs the moment the move ends;
      // an earlier press is ignored; a dodge pressed after 40% cancels the recovery
      if (k <= .3 && buf && (buf.b === 'light' || buf.b === 'heavy')) buf = null;            // (too early: ignored, as in SR1)
      if (k > .3 && !P.q) P.q = want('light') ? 'light' : want('heavy') ? 'heavy' : null;
      if (k > .4 && !air && !m.counter && want('dodge')) { P.q = null; startDodge(); break; }
      if (P.q && m.chainAt && P.t >= m.chainAt && !air && P.t < m.dur) { const q = P.q; P.q = null; P.state = 'free'; P.move = null; begin(pickMove(q)); break; }   // the art's branch point: a queued press goes straight on, the recovery frames are left out
      if (P.t >= m.dur && m.next) { P.state = 'free'; P.move = null; P.q = null; begin(weaponNow().tree[m.next]); P.inv = Math.max(P.inv, .7); break; }
      if (P.t >= m.dur && !(m.dive && P.z > 0)) {
        const q = P.q || (want('light') ? 'light' : want('heavy') ? 'heavy' : null); P.q = null; P.state = 'free'; P.move = null;
        if (!air) P.seqT = .38;
        if (q && (!air || P.airN < 4)) { if (q === 'light' && air && P.airN >= 3) break; begin(pickMove(q)); }
      }
      break;
    }
    case 'parry': updateParry(dt); break;
    case 'pwait': updatePwait(dt); break;
    case 'dodge':
      P.t -= dt; P.x += P.dvx * dt; P.y += P.dvy * dt; P.dvx *= Math.pow(.15, dt);
      if ((P.dashGT = (P.dashGT || 0) - dt) <= 0 && P.t > .03) { P.dashGT = .03; dashGhost(); if (Math.random() < .55) dashStreak(P.facing); }
      if (P.t < .2 && want('light')) { begin(weaponNow().tree.R); break; }
      if (P.t < .2 && want('heavy')) { begin(weaponNow().tree.RH); break; }               // Heavy out of a dodge: the overhead smash
      if (P.t <= 0) P.state = 'free';
      break;
    case 'hurt':
      P.t -= dt; P.x += P.vx * dt; P.vx *= Math.pow(.01, dt);
      if (P.t <= 0 && P.z <= 0) { if (P.knocked) { P.state = 'down'; P.t = (P.w === 'fists' || weaponNow().kit) ? FD_T : .7; P.knocked = false; } else P.state = 'free'; }
      break;
    case 'down':
      P.t -= dt; if (P.t <= 0) { P.state = 'free'; P.inv = Math.max(P.inv, 1); }
      break;
    case 'dead':
      P.t -= dt; P.x += P.vx * dt; P.vx *= Math.pow(.01, dt);
      if (P.t <= 0 && mode === 'play') gameOver();
      break;
    case 'victory': P.t += dt; P.x += P.vx * dt; P.vx *= Math.pow(.01, dt); break;     // the level-clear pose, held on its last frame
  }
  // gravity
  if (P.z > 0 || P.vz > 0) {
    P.vz -= GRAV * dt; P.z += P.vz * dt;
    if (P.z <= 0) { if (P.state === 'atk' && P.move && P.move.dive && P.diveGo) diveLand(P.move); P.z = 0; P.vz = 0; P.airN = 0; P.landT = .1; P.jvx = 0; if (P.state === 'atk' && P.move && /^(A|JH|DA)/.test(P.move.key)) { P.state = 'free'; P.move = null; } }
  }
  pushOutOfScenery(P, 9 * P.shrink, P.state === 'hurt' || P.state === 'down');
  P.y = clamp(P.y, FLOOR_TOP + 6, FLOOR_BOT); P.x = clamp(P.x, camX + 14, lockX !== null ? lockX + VWZ - 14 : zone.len - 14);
}

// ---------- hits ----------
// the Great Sword's charge: the longer Heavy was held in the loop poses, the harder the release (full at one second); a long charge also launches
function chargedMove(m) {
  const u = clamp((P.holdT || 0) / 1.0, 0, 1), cm = 1 + (m.chargeMax - 1) * u;
  return Object.assign({}, m, { dmg: Math.round(m.dmg * cm), kb: m.kb * (1 + u * .5), power: u > .5 ? 2 : m.power, launch: u > .85 ? 300 : m.launch, slam: u > .85 ? 80 : m.slam });
}
// a heavy blow into the street: the ground bursts round the landing, and foes standing near it (that the blow itself does not reach) are knocked up
function slamFx(m) {
  const r = m.slam, x = P.x + P.facing * m.x1 * .5;
  shake = Math.max(shake, 5 + r / 40); hitstop = Math.max(hitstop, .05); sfx('break');
  dustAt(x, P.y, 8, 1.5); impact('ring', x, P.y, 3, { life: .35, size: r * .9, flat: 1, col: '255,236,200' });
  for (const e of enemies) {
    if (e.dead || e.hidden || e.boss || e.state === 'enter' || e.z > 24 || inReach(m, e)) continue;
    if (Math.abs(e.x - x) < r && Math.abs(e.y - P.y) < r * .45) hurtEnemy(e, Math.max(2, Math.round(m.dmg * .22)), sgn(e.x - x) || P.facing, { kb: 120, launch: 230, power: 1 }, false);
  }
}
// the Falling Star lands: the street bursts round him and everything near the spot that the dive did not already strike is hit
function diveLand(m) {
  if (m.diveHold !== undefined && m.timedBy) P.t = Sprites.spanMs('corwin', m.clip, m.diveHold + 1, m.diveHold + 1)[0] / 1000 / (m.rate || 1);   // the landing pose (the art's pose after the held one) shows on the very frame he lands
  shake = Math.max(shake, 8); hitstop = Math.max(hitstop, .08); sfx('break');
  for (const e of enemies) {
    if (e.dead || e.hidden || e.state === 'enter' || P.hits.has(e) || e.z > 24) continue;
    if (Math.abs(e.x - P.x) < m.shock + hwOf(e) && Math.abs(e.y - P.y) < 32) { P.hits.set(e, P.t); strike(e, Object.assign({}, m, { around: 1, dmg: Math.round(m.dmg * .7) })); }
  }
}
function inReach(m, e) {
  const dx = (e.x - P.x) * P.facing, hw = hwOf(e), hh = hhOf(e);
  const fwd = m.around ? Math.abs(e.x - P.x) - hw < m.x1 : (dx + hw > -4 && dx - hw < m.x1);
  return fwd && Math.abs(e.y - P.y) < (m.depth || 22) + hw * .2 && P.z < e.z + hh && e.z < P.z + 62;
}
function doHits(m) {
  const now = P.t;
  for (const e of enemies) {
    if (e.dead || e.hidden || e.state === 'enter' || (e.state === 'down' && !e.boss && !m.launcher && !m.counter)) continue;
    const last = P.hits.get(e); if (last !== undefined && !(m.multi && now - last >= m.multi)) continue;
    if (!inReach(m, e)) continue;
    P.hits.set(e, now); strike(e, m);
  }
  for (const p of props) {
    if (p.broken || P.hits.has(p)) continue;
    if (Math.abs(p.x - P.x) < m.x1 + 16 && (p.x - P.x) * P.facing > -16 && Math.abs(p.y - P.y) < 26) { P.hits.set(p, now); hitProp(p); }
  }
}
const FISTS_DMG = .855;   // bare hands hit a little softer than the Rapier's numbers
function critChance(e) {
  let c = .04; if ((P.x - e.x) * e.facing < 0) c += .12; if (e.state === 'down') c += .14; else if (e.z > 6) c += .05;
  if (P.w === 'fists') c = c * 1.4 + .02;   // bare hands crit more often than the Rapier (about 2x the base chance)
  return Math.min(.35 * 2.05 * (P.w === 'fists' ? 1.3 : 1), c * 2.05) * (weaponNow().critRate || 1);   // the heavy weapons (Great Sword, Hammer) crit less often
}
function strike(e, m) {
  const dir = m.around ? (Math.sign(e.x - P.x) || P.facing) : P.facing, crit = !!m.crit || Math.random() < critChance(e);
  let dmg = Math.max(1, Math.round(m.dmg * PLAYER_DMG * (P.w === 'fists' ? FISTS_DMG : 1) * rand(.9, 1.1) * (crit ? (P.w === 'fists' ? 3.6 : weaponNow().critMul || 2.8) : .78)));
  if (P.edge > 0) dmg = Math.round(dmg * 1.5);   // just after slipping a blow
  if (P.z > 15 && e.z > 6) dmg = Math.round(dmg * 1.25);
  if (e.shrink < .8) dmg = Math.round(dmg * 1.4);
  if (P.shrink < .8) dmg = Math.max(1, Math.round(dmg * .75));
  // chances: the Flourish's last cut may knock down; the Heavies sometimes knock down or knock far, but not every time
  if (m.downP || m.farP || m.finalDownP) {
    const lastTick = m.finalDownP && P.t >= m.dur * m.h[1] - m.multi * 2.2, r = Math.random();
    const down = lastTick ? r < m.finalDownP : (m.downP && r < m.downP);
    const far = !down && m.farP && Math.random() < m.farP;
    if (down || far) m = Object.assign({}, m, { knockDown: down, far, kb: far ? m.kb * 1.7 : m.kb });
  }
  hurtEnemy(e, Math.max(1, dmg), dir, m, crit);
}
// a boss caught mid-roar or mid-change cannot be hurt: the blow glances off
function bossSafe(e) { return e.boss && !e.dead && (e.state === 'roar' || e.state === 'phase' || e.enterKind === 'intro'); }
// and the roar throws him clear of it: a shove that carries the player back (no damage), with a ring and a shake
function bossShove(e, big) {   // big: the surge from the water and the phase changes: a real blast that throws the player clear (he is knocked down), with a long shudder
  if (e.pushed && !big) return; if (big) { if (e.pushedBig) return; e.pushedBig = true; } e.pushed = true; const d = sgn(P.x - e.x) || 1;
  shake = Math.max(shake, big ? 17 : 10); if (big) { e.quake = .8; hitstop = Math.max(hitstop, .09); flashT = Math.max(flashT, .04); flashCol = '255,240,210'; zoomP = Math.max(zoomP, .035); }
  sfx('boom'); impact('ring', e.x, e.y, 3, { life: .5, size: big ? 300 : 190, flat: 1, col: '255,236,200' }); if (big) impact('ring', e.x, e.y, 3, { life: .8, size: 460, flat: 1, col: '255,236,200' });
  dustAt(e.x + d * hwOf(e), e.y, big ? 20 : 12, big ? 2.4 : 1.8); BossFX.shed(e.x, e.y, e.hh, big ? 18 : 10, big ? 160 : 120);
  BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: big ? 1.1 : .8, alpha: .85, vx: 220 }); BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: big ? 1.1 : .8, alpha: .85, flip: true, vx: -220 });
  const R = hwOf(e) + (big ? 480 : 240);
  if (P.state !== 'dead' && Math.abs(P.x - e.x) < R && Math.abs(P.y - e.y) < (big ? 130 : 60)) {
    const f = big ? 1 : 1;
    P.vx = d * (big ? 700 : 520) * f; P.vy = 0;
    if (P.state !== 'down') { if (big) { P.state = 'hurt'; P.knocked = true; P.t = P.hurtT0 = .45; P.vz = 190; } else if (P.z <= 0) { P.state = 'hurt'; P.knocked = false; P.t = P.hurtT0 = .35; } P.move = null; P.seq = ''; }
    P.inv = Math.max(P.inv, big ? .9 : .5);
  }
}
function hurtEnemy(e, dmg, dir, m, crit) {
  if (bossSafe(e)) { e.flash = .06; burst(e.x + dir * -hwOf(e) * .6, e.y, e.hh * .5, ['#FFFFFF', '#FFE9A8'], 4, 'glint', dir, 1); sfx('hit', 'sentinel', 0); return; }
  // impact: how hard the blow is (0 light, 1 heavy, 2 big) sets the hit stop, the shake, the squash and the burst
  const pw = m.power === 2 || m.launch || m.launcher || m.knockDown ? 2 : m.power ? 1 : 0;
  e.hp -= dmg; e.barT = 3; if (e.boss) BossFX.shed(e.x + rand(-40, 40), e.y, e.hh * 1.05, 2, 50); comboN++; comboT = 2.2;
  hitstop = Math.max(hitstop, [.045, .075, .12][pw], crit ? .14 : 0); e.jit = hitstop + .04;
  e.sqx = 1.18 + .1 * pw; e.sqy = .84 - .06 * pw;                    // squashed flat by the blow, springs back
  shake = Math.max(shake, crit ? 7 : [2, 4, 7.5][pw]); shakeDir = dir;
  if (pw === 2) zoomP = Math.max(zoomP, .045); if (crit) { zoomP = Math.max(zoomP, .04); }
  floatText(e.x, e.y, e.z + hhOf(e) + 8, crit ? dmg + '!' : dmg, crit ? '#FF6A4A' : pw === 2 ? '#F0C46A' : '#F4EADB', crit ? 16 + pw * 3 : 11 + pw * 3);
  hitFX(e, dir, pw, crit, m);
  sfx(crit ? 'crit' : 'hit', e.type, pw);
  if (e.hp <= 0) { killEnemy(e, dir, m); return; }
  const heavy = m.power === 2 || m.launch || m.launcher;
  e.facing = -dir;
  if (e.boss && !m.counter && ((e.state === 'wind' || e.state === 'atk' || e.state === 'hunt') || e.armorT > 0)) { e.vx += dir * (m.kb || 0) * e.def.weight * .1; e.poiseL = Math.max(1, e.poiseL - (heavy ? 1 : .5)); if (e.state === 'wind' || e.state === 'atk' || e.state === 'hunt' || e.state === 'idle' || e.state === 'recover' || e.poiseL > 0 || e.armorT > 0) return; }   // winding up or mid-move he cannot be knocked out of it by blows at all (only a parry does)   // armoured: mid-attack, or just after a stagger, blows do not interrupt him: you have to dodge, not mash
  if (e.def.poise || e.boss) {
    if (e.boss && clock - (e.lastBrk || -99) > 9) e.brk = 0;   // a boss that has been broken lately holds out longer each time (no stunlock)
    e.poiseL -= heavy ? 2 : 1; if (e.poiseL > 0 && (!m.launch || e.boss)) { e.vx += dir * (m.kb || 0) * e.def.weight * .35; return; }
    if (e.boss) { e.brk = (e.brk || 0) + 1; e.lastBrk = clock; e.poiseL = e.def.poise * (1 + .45 * Math.min(3, e.brk)); } else e.poiseL = e.def.poise;
  }
  if (m.noStun && !e.boss && e.state !== 'wind') { e.vx += dir * (m.kb || 0) * .5 / e.def.weight; return; }
  if (e.state === 'wind' && !heavy && !m.launch && !e.boss && Math.random() < .4) { e.vx += dir * 20; return; } // some foes shrug a light blow off mid wind-up
  e.vx = dir * (m.kb || 0) * (e.boss ? .35 : e.def.weight); e.plan = null; e.hidden = false;   // (as in the first game: a heavy foe goes less far, a light one further)
  e.vy = sideKick(e, m);
  e.wallOK = !!(m.wall || m.far || m.launch || m.launcher || (m.kb || 0) >= 260); e.walls = e.walls || 0; e.spin = 0; if (m.bounce) { e.bounce = true; e.slam = true; }
  e.jug = (e.jug || 0) + 1;
  if ((m.launch || m.launcher) && !(e.boss && e.brk > 1 && !e.dead)) { e.vz = (m.launch || 580) * (e.def.weight > 1 ? 1.1 : 1) * (e.jug > 10 ? .4 : 1); e.state = 'air'; e.t = 0; e.hitAir = (e.hitAir || 0) + 1; e.spin = dir * (2 + pw * 1.5) * (e.boss ? .2 : 1); }
  else if (e.state === 'air' || e.z > 4) { e.vz = Math.max(e.vz, e.jug > 10 ? -100 : 140); e.state = 'air'; e.spin = dir * (2 + pw) * (e.boss ? .2 : 1); }   // juggled: held up by every hit
  else if (m.far && !e.boss) { e.vz = 170 * clamp(e.def.weight, .75, 1.2); e.state = 'air'; e.t = 0; e.spin = dir * 4; e.bounce = false; }   // sent flying: round the screen, off the walls
  else if (m.knockDown || (m.power === 2 && !m.noDown)) { e.state = 'down'; e.t = 0; e.vz = 150; e.vx = dir * Math.max(Math.abs(e.vx), 150); }   // thrown down: a short skid
  else { e.state = 'hurt'; e.t = 0; e.stunX = m.stun || 0; if (e.boss) e.armorT = 2.6 + .5 * Math.min(3, e.brk || 0); }
}
// a spinning or lateral blow sends them away from Corwin along the depth lanes too, so they fly off at an angle, not only straight along the line
function sideKick(e, m) {
  if (!m || !(m.around || m.diag)) return 0;
  const dy = e.y - P.y, sd = Math.abs(dy) > 5 ? sgn(dy) : (Math.random() < .5 ? -1 : 1), mag = clamp(Math.abs(e.vx) * (m.diag === 1 || m.around ? .62 : m.diag), 60, 230) * rand(.7, 1.1);
  return sd * mag * (e.boss ? .25 : 1);
}
function killEnemy(e, dir, m) {
  const wasLying = e.state === 'down' && e.z <= 0 && e.vz <= 0;
  e.dead = true; e.state = 'dead'; e.t = 0; e.hidden = false;
  if (e.boss) { BossFX.spawn('death', e.x, e.y, e.hh * .55, { anchor: 'mid', scale: 1.1, hold: .8, alpha: .75 }); BossFX.shed(e.x, e.y, e.hh, 24, 130); }
  e.vx = dir * Math.max(260, ((m && m.kb) || 0) * 1.2) * (e.boss ? .3 : 1); e.vz = Math.max(e.vz, e.boss ? 200 : 300); e.spin = dir * 12 * (e.boss ? .15 : 1);   // a finishing blow throws it: up, over, off the walls
  e.vy = sideKick(e, m) * 1.2;
  if (wasLying) { e.vz = 0; e.vx = dir * 90; e.spin = 0; e.landAt = -1; }   // already lying: it stays lying, no second pop
  if (m && m.kill && !e.boss && Sprites.count(e.type, 'idle') > 0) {   // the weapon decides how it is left: cut in two, flattened into the street, or folded up
    e.corpse = m.kill; e.cdir = dir; e.lx0 = e.x; e.ly0 = e.y; e.lz0 = e.z; e.rotA = 0; e.spin = 0;
    if (m.kill !== 'halve') { e.vz = 0; e.landAt = -1; e.vy = 0; e.vx = 0; e.z = 0; e.bounce = false; e.wallOK = false; }   // a flattened or folded body stays where it was struck; a body with a limb cut off is thrown, bounces and slides like any other finished foe (the drawing topples it)
    if (m.kill === 'halve') {   // a limb is cut clean off (a head, an arm or a leg); the rest of him falls where he stood
      e.cut = ['head', 'arm', 'arm', 'leg'][Math.floor(Math.random() * 4)]; { const k = .8 + clamp((m.kb || 200) / 500, 0, .8), h = e.cut === 'head'; e.limb = { vx: dir * (60 + Math.random() * 90) * k, vy: -(h ? 230 : e.cut === 'arm' ? 160 : 90) * (.75 + Math.random() * .6) * k, w: dir * (4 + Math.random() * 8) * (Math.random() < .2 ? -1 : 1), X: null, tt: 0 }; }   // the cut-away part leaves with the blow's own push (its direction, its weight) and a spin; drawCorpse then runs it as a falling, bouncing body
     const hh = hhOf(e), cy = e.cut === 'head' ? .9 : e.cut === 'arm' ? .6 : .25;
      burst(e.x + dir * hwOf(e) * .4, e.y, e.z + hh * cy, ['#8E1424', '#C8323F', '#E8505C'], 16, 'grit', dir, 1.5); burst(e.x, e.y, e.z + hh * cy, ['#FFFFFF', '#FFE9A8'], 6, 'glint', dir, 1.2); sfx('crit', e.type, 2); }
    else if (m.kill === 'smush') { dustAt(e.x, e.y, 14, 1.8); impact('ring', e.x, e.y, 3, { life: .4, size: 46 + e.hw, flat: 1, col: '255,236,200' }); shake = Math.max(shake, 8); sfx('break'); }
    else { sfx('crit', e.type, 1); burst(e.x, e.y, e.z + hhOf(e) * .5, ['#FFFFFF', '#E8D8A8'], 8, 'glint', dir, 1); }
  }
  e.wallOK = !e.boss && !wasLying; e.walls = 0; e.bounce = !e.boss && !wasLying; e.bounces = 0; hitstop = Math.max(hitstop, .13); zoomP = Math.max(zoomP, .05);
  { foeBurst(e, e.x, e.y, e.z + hhOf(e) * .5, e.boss ? 26 : 11, dir, 2); impact('ring', e.x, e.y, e.z + hhOf(e) * .5, { life: .3, size: 30 + e.hw, col: '255,224,160' }); }
  if (!enemies.some((o) => !o.dead && o !== e) && !spawnQ.length || e.boss) slowmo = e.boss ? 1.4 : .45;
  const [a, b] = e.def.shards || [4, 7], n = e.boss ? 14 : 3 + Math.floor(Math.random() * 2), tot = Math.round(rand(a, b) * (e.boss ? 6 : 1));
  for (let i = 0; i < n; i++) loot.push({ kind: 'shard', x: e.x + rand(-14, 14), y: e.y + rand(-6, 6), z: 10, vz: rand(120, 260), vx: rand(-50, 50), val: Math.max(1, Math.round(tot / n)), t: 0 });
  if (e.def.sigil && Math.random() < e.def.sigil || e.boss) loot.push({ kind: 'sigil', x: e.x, y: e.y, z: 10, vz: 220, vx: 0, val: e.boss ? 3 : 1, t: 0 });
  if (!e.boss && clock - (lastWeaponDrop || -99) > 9 && !loot.some((o) => o.kind === 'weapon') && Math.random() < WEAPON_DROP) { lastWeaponDrop = clock; const pool = WEAPON_ORDER.filter((id) => id !== 'fists' && !Inv.owned[id] && !loot.some((o) => o.kind === 'weapon' && o.weapon === id)); if (pool.length) loot.push({ kind: 'weapon', weapon: pool[Math.floor(Math.random() * pool.length)], x: e.x, y: e.y, z: 10, vz: 240, vx: rand(-30, 30), val: 0, t: 0 }); }
  if (!e.boss && Math.random() < .08) loot.push({ kind: 'heal', x: e.x, y: e.y, z: 10, vz: 200, vx: 0, val: 20, t: 0 });
  sfx('kill', e.type, e.boss ? 2 : 1); shake = Math.max(shake, e.boss ? 9 : 2); hitstop = Math.max(hitstop, e.boss ? .25 : .06);
  if (e.boss) { winT = 2.4; $('#bossbar').hidden = true; }
}
function hitProp(p) {
  if (p.kind === 'shroom') { if (p.looted) return; p.looted = true; p.flash = .12; const n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) loot.push({ kind: 'shard', x: p.x, y: p.y, z: 30, vz: rand(100, 200), vx: rand(-60, 60), val: 3, t: 0 }); if (Math.random() < .2) loot.push({ kind: 'heal', x: p.x, y: p.y, z: 30, vz: 180, vx: 0, val: 20, t: 0 }); sfx('sporepop'); sfx('pick'); return; }
  p.broken = true; p.t = 0; sfx('break'); hitstop = Math.max(hitstop, .04);
  const n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) loot.push({ kind: 'shard', x: p.x, y: p.y, z: 20, vz: rand(120, 240), vx: rand(-70, 70), val: 2, t: 0 });
  if (Math.random() < .25) loot.push({ kind: 'heal', x: p.x, y: p.y, z: 20, vz: 200, vx: 0, val: 20, t: 0 });
}
function playerDamage(dmg, fromX, big) {
  if (practice && practiceGod) return;
  if (P.state === 'parry' && P.t >= .05 && P.t <= .27 && P.hp > 0) { parrySuccess(fromX); return; }
  if (P.state === 'pwait' || (P.move && P.move.counter && P.state === 'atk')) return;
  if (P.state === 'dodge' && P.hp > 0 && (P.dodgeFx || 0) <= 0) { P.dodgeFx = .5; P.edge = 2.2; floatText(P.x, P.y, 80, 'DODGE', '#BFE6FF', 12); sfx('crit', 'dodge', 0); }   // slipping a blow in the dodge: his next strikes hit harder for a moment
  if (P.inv > 0 || P.state === 'dead' || P.state === 'dodge' || P.state === 'down' || (P.state === 'hurt' && P.knocked)) return;
  if (boss && !boss.dead && boss.def.ease) dmg = Math.max(1, Math.round(dmg * boss.def.ease.hurt));
  if (P.shrink < .8) dmg = Math.max(1, Math.round(dmg * 1)); // (a shrunken prince is hit as hard, but hits softer himself)
  dmg = Math.max(1, Math.round(dmg * ENEMY_DMG)); P.edge = 0;
  buf = null; P.hp -= dmg; P.inv = .55; shake = Math.max(shake, big ? 7 : 4); hitstop = Math.max(hitstop, big ? .1 : .07); sfx('hurt', big ? 1 : 0); hurtFlash = big ? .3 : .22; shakeDir = Math.sign(P.x - fromX) || 1;
  burst(P.x, P.y, P.z + 40, PLAYER_SHED.cols, big ? 6 : 3, 'grit', Math.sign(P.x - fromX) || 1, 1);
  floatText(P.x, P.y, 70, '-' + dmg, '#D0566A', 13);
  const dir = Math.sign(P.x - fromX) || -P.facing; P.vx = dir * (big ? 240 : 130); P.facing = -dir; P.seq = ''; P.move = null; comboN = 0; P.running = false;
  if (P.hp <= 0) { P.hp = 0; P.state = 'dead'; P.vz = 120; P.t = 1.6; return; }
  P.state = 'hurt'; P.knocked = !!big; P.t = P.hurtT0 = big ? .45 : .3; if (big) P.vz = 220;
}

// ---------- enemies ----------
// how each foe makes its entrance (they used to all walk in from the sides): dropping in from above, walking out of the background,
// swooping in from a top corner, fading in, or the old way (boars still charge in from an edge)
const ENTER = { bandit: ['drop', 'back', 'hide', 'hide', 'smoke', 'rope', 'vault', 'perch'], archer: ['hide', 'back', 'perch', 'volley', 'volley', 'rope'], boar: ['side', 'crash', 'crash', 'burrow', 'back'],
                slime: ['drop', 'hide', 'plop', 'puddle', 'puddle'], sentinel: ['slam', 'back', 'assemble', 'assemble', 'rise'], lantern: ['swoop', 'fade', 'kindle', 'kindle', 'drift'],
                wisp: ['fade', 'swoop', 'zigzag', 'swarm', 'swarm'], golem: ['back', 'slam', 'rise', 'rise', 'assemble'] };
// the new ways in, each from something about the foe: bandits throw a smoke bomb, slide down a rope, vault in from the edge, or fall out of a tree; archers loose a warning arrow first, or drop from a branch or a rope;
// boars crash through the undergrowth or burst up out of the dirt; Jellybloom plop down from above or rise out of a puddle; sentinels and golems pull themselves together out of flying stone or climb out of the ground;
// lantern drones are lit like a wick, or drift down like a sky lantern; Thornjaw buzz in zig-zagging, or coalesce out of a swarm
let entryArrows = [];
function entryBits(e, n, T, cols, kind, size) {   // bits flying in from all round to the spot, to make the body
  const hh = hhOf(e);
  for (let i = 0; i < n; i++) { const a = rand(0, TAU), d = rand(70, 180), z0 = rand(0, hh * 1.2), dz = rand(hh * .15, hh * .85) - z0, dx = -Math.cos(a) * d, dy = -Math.sin(a) * d * .35; parts.push({ x: e.x - dx, y: e.y - dy, z: z0, vx: dx / T * 1.55, vy: dy / T * 1.55, vz: dz / T, life: T, max: T, col: pick(cols), size: rand(size * .6, size * 1.4), rot: rand(0, TAU), vr: rand(-8, 8), kind, grav: 0 }); }
}
function entryRing(e, col) { impact('ring', e.x, e.y, 3, { life: .3, size: 44, flat: 1, col: col || '255,236,200' }); dustAt(e.x, e.y, 8, 1.2); }
function startEntrance(e, side) {
  const def = e.def, L = camX + 70, R = camX + VWZ - 70;
  let kind = pick(ENTER[e.type] || ['side']); let tx = rand(L, R); if (Math.abs(tx - P.x) < 70) tx = clamp(tx + (tx < P.x ? -90 : 90), L, R);
  e.enterKind = kind; e.enterT = 0; e.enterA = 1;
  if (kind === 'side') { e.enterKind = null; return; }
  let hd = null;
  if (kind === 'perch') {   // out of a tree or off a ruin: down from a branch, in a shower of leaves
    const c = scenery.hide.filter((h) => h.hgt >= 100 && h.x > camX + 90 && h.x < camX + VWZ - 90 && Math.abs(h.x - P.x) > 60 && h.y + 10 < FLOOR_BOT - 8);
    if (c.length) { const h = pick(c); e.x = h.x + rand(-.2, .2) * h.w; e.y = h.y + 10; e.ty = e.y; e.z = h.hgt * .72; e.vz = 0; e.enterDur = 99; e.enterKind = 'perch'; e.state = 'enter'; e.t = 0; e.facing = sgn(P.x - e.x) || -side; burst(e.x, e.y, e.z, ['#6E8A3A', '#8FAE55', '#C98A3A'], 7, 'leaf', 0, 1); sfx('whoosh'); return; }
    kind = e.enterKind = 'drop';
  }
  if (kind === 'hide' || kind === 'crash') {   // step out from behind a tree trunk, bush or ruin that is on screen
    const c = scenery.hide.filter((h) => h.hgt >= (kind === 'crash' ? 30 : 40) && h.w >= 30 && h.x > camX + 70 && h.x < camX + VWZ - 70 && Math.abs(h.x - P.x) > 80 && h.y > FLOOR_TOP + 20 && h.y < FLOOR_BOT - 30);
    if (c.length) hd = pick(c); else { e.enterKind = 'back'; kind = 'back'; }
  }
  const ty = e.y; e.ty = ty; e.tx = tx; e.state = 'enter'; e.t = 0;
  if (hd) { e.hd = hd; e.enterKind = kind; e.x = hd.x + rand(-.15, .15) * hd.w; e.y = hd.y - 3; e.x0 = e.x; e.tx = hd.x + sgn(P.x - hd.x || 1) * (hd.w * .5 + 34); e.ty = clamp(hd.y + rand(8, 30), FLOOR_TOP + 30, FLOOR_BOT - 8); e.y0 = e.y; e.enterDur = kind === 'crash' ? .95 : 1.35; e.enterA = 1; e.facing = sgn(P.x - e.x) || -side; return; }
  kind = e.enterKind;
  if (kind === 'drop' || kind === 'slam') { e.x = tx; e.z = kind === 'slam' ? 380 : 300; e.vz = 0; e.enterDur = 99; }
  else if (kind === 'plop') { e.x = tx; e.z = 280; e.vz = 0; e.enterDur = 99; }
  else if (kind === 'smoke') { e.x = tx; e.enterA = 0; e.enterDur = .95; }
  else if (kind === 'rope') { e.x = tx; e.z = 300; e.vz = 0; e.enterDur = 1.25; sfx('whoosh'); }
  else if (kind === 'vault') { e.x0 = camX + (side > 0 ? VWZ + 40 : -40); e.x = e.x0; e.enterDur = .8; sfx('whoosh'); }
  else if (kind === 'volley') { const ax = camX + (side > 0 ? VWZ + 20 : -20), ty2 = clamp(P.y + rand(-14, 22), FLOOR_TOP + 8, FLOOR_BOT - 4); entryArrows.push({ x0: ax, y0: ty2 - 130, x1: clamp(P.x + (side > 0 ? 70 : -70) + rand(-20, 20), camX + 40, camX + VWZ - 40), y1: ty2, t0: clock, landed: false }); e.enterDur = 1.05; e.enterA = 1; sfx('shoot'); }
  else if (kind === 'burrow' || kind === 'rise' || kind === 'puddle') { e.x = tx; e.emerge = 1; e.enterA = 1; e.enterDur = kind === 'rise' ? 1.5 : kind === 'puddle' ? 1.05 : .8; }
  else if (kind === 'assemble' || kind === 'swarm') { e.x = tx; e.enterA = 0; e.enterDur = 1.15; e.z = kind === 'swarm' ? def.hover : 0; const cols = kind === 'swarm' ? ['#241418', '#4A2024', '#B8303A'] : e.type === 'golem' ? ['#8A8F94', '#5C6166', '#5FD8D0', '#4E7A3E'] : ['#6A5A7A', '#8E6AB0', '#4E7A3E', '#3A304A']; entryBits(e, kind === 'swarm' ? 34 : 26, .85, cols, kind === 'swarm' ? 'chip' : 'chip', kind === 'swarm' ? 1.6 : 3.4); sfx('whoosh'); }
  else if (kind === 'kindle') { e.x = tx; e.z = def.hover; e.enterA = 0; e.enterDur = .95; }
  else if (kind === 'drift') { e.x0 = tx; e.x = tx; e.z0 = def.hover + 300; e.z = e.z0; e.enterDur = 1.8; }
  else if (kind === 'zigzag') { e.x0 = camX + (side > 0 ? VWZ + 30 : -30); e.x = e.x0; e.enterDur = 1.4; }
  else if (kind === 'back') { e.x = tx + rand(-30, 30); e.y = FLOOR_TOP + 2; e.enterA = 0; e.enterDur = 1.25; e.x0 = e.x; }
  else if (kind === 'swoop') { e.x0 = camX + (side > 0 ? VWZ + 30 : -30); e.x = e.x0; e.z0 = def.hover + 190; e.z = e.z0; e.enterDur = 1.0; }
  else if (kind === 'fade') { e.x = tx; e.z = def.hover; e.enterA = 0; e.enterDur = .7; }
  e.facing = sgn(P.x - e.x) || -side;
}
function updateEntrance(e, dt) {
  const k = e.enterKind; e.enterT += dt; const u = Math.min(1, e.enterT / (e.enterDur || 1)), ease = 1 - Math.pow(1 - u, 2);
  const done = () => { e.state = 'idle'; e.t = 0; e.enterKind = null; e.enterA = 1; e.cd = rand(.5, 1.1); };
  if (k !== 'intro') e.facing = sgn(P.x - e.x) || e.facing;
  if (k === 'intro') {   // he starts as a tree standing in the water, hung with offerings; when the player comes near he trembles, then surges up and the offerings fly off
    const TREM = .95, EMD = 8 / 18;
    e.facing = -1;
    if (!e.introGo) {
      e.hidden = true; if (bossSpawned) e.introT += dt;   // (his clock starts when the fight is set off)
      if (bossSpawned && ((Math.abs(P.x - e.x) < 240 && e.introT > .9) || e.introT > 7)) { e.introGo = true; e.tremT = 0; sfx('charge'); }
    } else if (!e.introUp) {
      e.hidden = true; e.tremT += dt; const w = e.tremT / TREM; shake = Math.max(shake, 1 + 3 * w);
      e.ripT = (e.ripT || 0) - dt; if (e.ripT <= 0) { e.ripT = .12; BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: .45 + .5 * w, alpha: .6 }); }
      e.jingT = (e.jingT || 0) - dt; if (e.jingT <= 0) { e.jingT = rand(.07, .16); sfx('pick'); }
      if (e.tremT >= TREM) {   // up he comes: the offerings are flung off
        e.introUp = true; e.hidden = false; e.emT = 0; flashCol = '210,240,250'; bossShove(e, true); flashT = Math.max(flashT, .06); flashCol = '210,240,250';
        BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: 1.6 }); dustAt(e.x, e.y, 14, 1.6); BossFX.shed(e.x, e.y, e.hh, 12, 130);
        for (let i = 0; i < 30; i++) { const a = rand(0, TAU), v = rand(60, 220); parts.push({ x: e.x + Math.cos(a) * 30, y: e.y + Math.sin(a) * 10, z: rand(4, 30), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .4, vz: rand(180, 380), life: .9, max: .9, col: pick(['#CFE8EE', '#9CC8D6', '#FFFFFF']), size: rand(2, 4) }); }
        for (const o of OFFER) { const [qx, qy] = e.crownGeo ? crownPoint(e.crownGeo, o.ix, o.iy) : [e.x + o.dx * 2.5, e.y + o.dy * 2.5]; offerFly.push({ kind: o.kind, col: o.col, x: qx, y: e.y + rand(-14, 14), z: e.y - qy, vx: (qx - e.x) * rand(1.1, 1.8) + rand(-40, 40), vy: rand(-30, 30), vz: rand(220, 420), rot: rand(0, TAU), vr: rand(-12, 12), t: 0, bounced: false }); }
      }
    } else {
      e.hidden = false; e.emT += dt;
      if (e.emT >= EMD + .1) {
        e.enterKind = null; e.state = 'roar'; e.t = 0; e.pushed = false; e.cd = 1.6; e.rumble = 0;
        $('#bossbar').hidden = false; sfx('roar'); shake = Math.max(shake, 8); BossFX.shed(e.x, e.y, 150, 14, 120); banner(e.def.name, e.def.title, 2.6);
      }
    }
    return;
  }
  if (k === 'smoke') {   // a smoke bomb: a cloud billows up, and when it thins he is standing in it
    if (e.enterT < .6) { if (Math.random() < dt * 40) parts.push({ x: e.x + rand(-26, 26), y: e.y + rand(-6, 6), z: rand(0, hhOf(e) * .8), vx: rand(-30, 30), vy: rand(-6, 6), vz: rand(10, 50), life: rand(.5, .8), max: .8, col: pick(['#6A6470', '#8A8490', '#4E4A56']), size: rand(9, 14), rot: 0, vr: 0, kind: 'dust', grav: 0 }); }
    if (!e.smoked && e.enterT >= .42) { e.smoked = true; e.enterA = 1; sfx('land', e.type, 0); for (let i = 0; i < 14; i++) parts.push({ x: e.x + rand(-20, 20), y: e.y + rand(-5, 5), z: rand(6, hhOf(e) * .9), vx: rand(-90, 90), vy: rand(-10, 10), vz: rand(10, 60), life: .6, max: .6, col: '#7A7480', size: rand(10, 16), rot: 0, vr: 0, kind: 'dust', grav: 0 }); }
    if (u >= 1) done();
  } else if (k === 'rope') {   // down a rope from the branches, let go a body-length above the ground
    e.z = 300 * Math.pow(1 - Math.min(1, u / .9), 1.6);
    if (u >= 1) { e.z = 0; entryRing(e); sfx('land', e.type, 0); e.sqy = .85; e.sqx = 1.12; done(); }
  } else if (k === 'vault') {   // over the edge of the screen in one leap, landing in a roll
    e.x = e.x0 + (e.tx - e.x0) * u; e.z = 120 * Math.sin(Math.PI * u) * (1 - u * .4); if (u >= 1) { e.z = 0; entryRing(e); sfx('land', e.type, 1); e.sqy = .8; e.sqx = 1.16; done(); }
  } else if (k === 'volley') {   // the arrow comes first, thudding into the ground by his mark; then he walks in behind it
    if (u >= 1) done();
  } else if (k === 'crash') {   // rustling in the undergrowth, then through it at a run in a spray of leaves
    if (e.enterT < .4) { if (Math.random() < dt * 22) burst(e.hd.x + rand(-e.hd.w * .35, e.hd.w * .35), e.hd.y, e.hd.hgt * rand(.2, .6), ['#6E8A3A', '#8FAE55', '#C98A3A'], 1, 'leaf', 0, 1); shake = Math.max(shake, .8); }
    else { if (!e.crashed) { e.crashed = true; burst(e.hd.x, e.hd.y, e.hd.hgt * .4, ['#6E8A3A', '#8FAE55', '#C98A3A', '#5E4A2A'], 14, 'leaf', e.facing, 1); dustAt(e.hd.x, e.hd.y, 8, 1.4); shake = Math.max(shake, 4); sfx('land', e.type, 1); }
      const w = Math.min(1, (e.enterT - .4) / (e.enterDur - .4)); e.x = e.x0 + (e.tx - e.x0) * (1 - Math.pow(1 - w, 2)); e.y = e.y0 + (e.ty - e.y0) * Math.max(0, (w - .3) / .7); e.animT += dt * 2; if (u >= 1) done(); }
  } else if (k === 'burrow' || k === 'rise' || k === 'puddle') {   // up out of the ground (the body is clipped at the floor): dirt, rubble or petals fly
    const w = ease; e.emerge = 1 - w; e.sqx = 1; e.sqy = 1;
    if (Math.random() < dt * 34) { const kk = k === 'puddle' ? 'goo' : 'chip', cols = k === 'puddle' ? ['#7FE0A8', '#A8F0C0'] : k === 'rise' ? ['#8A8F94', '#5C6166', '#5FD8D0'] : ['#6B4E32', '#4A3624', '#8A6A44']; parts.push({ x: e.x + rand(-hwOf(e), hwOf(e)), y: e.y + rand(-4, 4), z: rand(0, 8), vx: rand(-60, 60), vy: rand(-8, 8), vz: rand(90, 220), life: rand(.4, .7), max: .7, col: pick(cols), size: rand(2, 4.5), rot: rand(0, TAU), vr: rand(-10, 10), kind: kk, grav: 1 }); if (k === 'puddle' && Math.random() < .3) burst(e.x, e.y, 10, ['#E8408A', '#FF7AB0'], 1, 'leaf', 0, 1); }
    if (k === 'rise') shake = Math.max(shake, 1.8 * (1 - u));
    if (!e.rumbled) { e.rumbled = true; sfx(k === 'rise' ? 'boom' : 'land', e.type, 0); }
    if (u >= 1) { e.emerge = undefined; entryRing(e); shake = Math.max(shake, 2.5); done(); }
  } else if (k === 'assemble' || k === 'swarm') {   // the bits fly in and bind, then a flash, and he is there
    e.enterA = clamp((e.enterT - .8) / .25, 0, 1); if (!e.bound && e.enterT >= .8) { e.bound = true; entryRing(e, k === 'swarm' ? '255,150,130' : '210,190,255'); shake = Math.max(shake, 3); sfx('land', e.type, 1); e.sqy = .85; e.sqx = 1.1; }
    if (u >= 1) done();
  } else if (k === 'kindle') {   // a spark, a flicker, then the lamp burns steady
    e.enterA = e.enterT < .55 ? (Math.random() < .5 ? .15 : .75) * Math.min(1, e.enterT / .2) : 1; if (Math.random() < dt * 30) parts.push({ x: e.x + rand(-10, 10), y: e.y, z: e.z + rand(-10, 14), vx: rand(-20, 20), vy: 0, vz: rand(20, 80), life: .5, max: .5, col: pick(['#FFD070', '#FFF0B0', '#FF9A40']), size: rand(1.2, 2.4), rot: 0, vr: 0, kind: 'chip', grav: 0 });
    if (u >= 1) done();
  } else if (k === 'drift') {   // let go like a sky lantern, swaying down on the air
    e.x = e.x0 + Math.sin(u * 10) * 46 * (1 - u); e.z = e.z0 + (e.def.hover - e.z0) * (1 - Math.pow(1 - u, 1.6)); if (u >= 1) done();
  } else if (k === 'zigzag') {   // a swarming insect's flight: fast, erratic, never straight
    e.x = e.x0 + (e.tx - e.x0) * ease; e.z = e.def.hover + Math.sin(u * 19) * 38 * (1 - u) + Math.sin(u * 7) * 20 * (1 - u); if (u >= 1) done();
  } else if (k === 'drop' || k === 'slam' || k === 'perch' || k === 'plop') {
    if (k === 'plop') { e.sqx = .7; e.sqy = 1.35; }
    e.vz -= GRAV * dt * (k === 'slam' ? 1.3 : 1); e.z += e.vz * dt;
    if (e.z <= 0 && k === 'plop') { for (let i = 0; i < 16; i++) { const a = rand(0, TAU), v = rand(50, 140); parts.push({ x: e.x, y: e.y, z: 2, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .3, vz: rand(60, 170), life: .6, max: .6, col: pick(['#7FE0A8', '#A8F0C0', '#5CC890']), size: rand(2, 4), rot: 0, vr: 0, kind: 'goo', grav: 1 }); } }
    if (e.z <= 0) { e.z = 0; e.vz = 0; dustAt(e.x, e.y, k === 'slam' ? 10 : 6, 1.2); impact('ring', e.x, e.y, 3, { life: .25, size: k === 'slam' ? 40 : 26, flat: 1, col: '255,236,200' }); sfx('land', e.type, 1); shake = Math.max(shake, k === 'slam' ? 6 : 2.5); e.sqy = .78; e.sqx = 1.18; done(); }
  } else if (k === 'hide') {   // a beat of rustling behind the cover, then out the side and down into the lane
    const w = Math.max(0, (e.enterT - .45) / (e.enterDur - .45)), ew = 1 - Math.pow(1 - Math.min(1, w), 2);
    if (e.enterT < .45) { if (Math.random() < dt * 14) burst(e.hd.x + rand(-e.hd.w * .3, e.hd.w * .3), e.hd.y, e.hd.hgt * rand(.3, .8), ['#6E8A3A', '#8FAE55', '#C98A3A'], 1, 'leaf', 0, 1); }
    else { e.x = e.x0 + (e.tx - e.x0) * ew; e.y = e.y0 + (e.ty - e.y0) * Math.max(0, (w - .45) / .55); e.animT += dt; if (u >= 1) done(); }
  } else if (k === 'back') {
    e.enterA = Math.min(1, u * 1.8); e.y = FLOOR_TOP + 2 + (e.ty - FLOOR_TOP - 2) * ease; e.x = e.x0 + (e.tx - e.x0) * ease * .5; e.animT += dt;
    if (u >= 1) done();
  } else if (k === 'swoop') {
    e.x = e.x0 + (e.tx - e.x0) * ease; e.z = e.z0 + (e.def.hover - e.z0) * ease; if (u >= 1) done();
  } else if (k === 'fade') {
    e.enterA = u; e.z = e.def.hover + (1 - u) * 14; if (u >= 1) done();
  } else done();
}
function spawnEnemy(type, side, isBoss) {
  const def = EDEF[type];
  const e = { type, def, boss: !!isBoss, x: isBoss ? camX + VWZ - 150 : camX + (side > 0 ? VWZ + 30 : -30), y: isBoss ? 296 : rand(FLOOR_TOP + 30, FLOOR_BOT - 8), z: def.move === 'fly' ? def.hover : 0, vx: 0, vz: 0, facing: -side,
    hp: Math.max(1, Math.round(def.hp * ENEMY_HP)), max: Math.max(1, Math.round(def.hp * ENEMY_HP)), hw: def.hw, hh: def.hh, state: 'idle', t: 0, cd: rand(.6, 1.4), plan: null, planName: '', animT: Math.random(), flash: 0, shrink: 1, shrinkT: 0, poiseL: def.poise || 0, hopT: rand(0, .6), phase: 1, barT: 0, hit: false, sqx: 1, sqy: 1, jit: 0, rotA: 0, spin: 0, walls: 0, jug: 0, bounces: 0 };
  if (!isBoss) startEntrance(e, side);
  if (isBoss) {   // his entrance: the crown of his tree ploughs across the water, then he surges up, then he roars and the name comes up
    const L = zone.boss ? zone.len - VWZ : lockX !== null && lockX !== undefined ? lockX : camX;
    e.cd = 1.6; e.state = 'enter'; e.t = 0; e.enterKind = 'intro'; e.enterT = 0; e.enterA = 1; e.hidden = true; e.introDone = false; e.emT = 0;
    e.tx = L + VWZ * .62; e.x = e.tx; e.y = 306; e.facing = -1; e.introT = 0; e.introGo = false; e.introUp = false; e.tremT = 0;
  }
  enemies.push(e); return e;
}
// attack timing taken from the art (new-art foes only): how long the attack clip runs, when the blow is live, when a projectile or shockwave leaves
const MB2 = () => Sprites.mbVer() === 2;   // Mossback 2.0 (the three-painting package) or the original
const CONTACT_V2 = { tailspin: { hit: [2, 9] } };   // 2.0's tail-spin is 12 frames: the tail comes round on frames 3-10
const planClip = (e) => (e.type === 'mossback' && e.plan && e.plan.leap && MB2()) ? 'leap' : (e.plan && e.plan.clip) || e.planName;   // the clip a plan plays (the boss's new moves name theirs)   // the clip a plan plays (the boss's new moves name theirs)
function artAtk(e) {
  const c = (e.type === 'mossback' && MB2() && CONTACT_V2[e.planName]) || (CONTACT[e.type] && CONTACT[e.type][e.planName]), a = ART[e.type];
  if (!c || !a || !Sprites.has(e.type) || !e.plan) return null;
  const n = Sprites.count(e.type, e.plan.hide ? 'emerge' : planClip(e)); if (!n) return null;
  const fps = a.fps || 12, p = e.plan, dur = p.run || p.hop ? Math.max(p.live, n / fps) : Math.max(.12, n / fps);
  const h = c.hit;
  return { n, dur, a: h ? h[0] / n * dur : 0, b: h ? (p.run ? dur : (h[1] + 1) / n * dur) : 0, rel: c.rel !== undefined ? c.rel / n * dur : 0, rels: c.rels ? c.rels.map((r) => r / n * dur) : null, hasHit: !!h, hasRel: c.rel !== undefined || !!c.rels };
}
function fireShot(e) { sfx('shot', e.type); projs.push({ x: e.x + e.facing * (e.hw + 6), y: e.y, z: Math.max(14, e.z + e.hh * .6), vx: e.facing * 170, dmg: e.def.dmg, t: 0, life: 2.4, name: e.type, sk: e.shrink || 1 }); }
function fireGale(e) {   // one long gust along the ground, from the mouth: light damage and a shove, no knockdown
  sfx('roar'); shake = Math.max(shake, 3); BossFX.shed(e.x, e.y, e.hh * 1.3, 8, 90);
  projs.push({ x: e.x + e.facing * (e.hw + 30), y: e.y, z: 0, vx: e.facing * 300, dmg: Math.max(2, Math.round(e.def.dmg * e.plan.dmgMul)), t: 0, life: 1.7, name: 'gale', gale: 1 });
}
function fireSeed(e) {   // a seed spat from the head, aimed at where the player stands
  sfx('shot', e.type); const x0 = e.x + e.facing * (e.hw + 40), dy = P.y - e.y;
  projs.push({ x: x0, y: e.y, z: 70, vx: e.facing * 240, vy: clamp(dy * 1.1, -60, 60), dmg: Math.max(2, Math.round(e.def.dmg * e.plan.dmgMul)), t: 0, life: 2.2, name: 'seed', seed: 1 });
}
// the close-range burst: rings of thorns spread out from the boss; one narrow gap runs through all three (the original's bramble)
let rings = [];
// the roar: he has breathed in, and now bellows. A ring goes out, and anyone near is hurt and thrown back
function fireRoar(e) {
  const p = e.plan; shake = Math.max(shake, 11); sfx('roar'); impact('ring', e.x, e.y, 3, { life: .55, size: 230, flat: 1, col: '255,236,200' }); impact('ring', e.x, e.y, e.hh * .5, { life: .4, size: 120, col: '255,224,160' }); dustAt(e.x + e.facing * hwOf(e), e.y, 14, 1.8); BossFX.shed(e.x, e.y, e.hh, 12, 120);
  const dx = P.x - e.x;
  if (P.state !== 'dead' && Math.abs(dx) < hwOf(e) + 230 && Math.abs(P.y - e.y) < 50) { playerDamage(Math.round(e.def.dmg * p.dmgMul), e.x, true); P.vx += sgn(dx || e.facing) * 420; }
}
function fireBramble(e) {
  const gap = e.bgap !== undefined ? e.bgap : Math.atan2((P.y - e.y) * 2.2, P.x - e.x) + rand(-1.2, 1.2), hw = hwOf(e); e.bgap = undefined;
  for (let i = 0; i < 3; i++) rings.push({ x: e.x, y: e.y, r: 20, R: hw + 40 + i * 55, delay: i * .28, gap: gap + rand(-.12, .12), t: 0, hit: false, popped: false, dmg: Math.round(e.def.dmg * e.plan.dmgMul), seed: Math.random() * 6 });
  shake = Math.max(shake, 8); sfx('boom'); dustAt(e.x + e.facing * 60, e.y, 8, 1); BossFX.shed(e.x, e.y, e.hh, 6, 80);
}
function updateRings(dt) {
  for (const h of rings) {
    h.t += dt; if (h.delay > 0) { h.delay -= dt; continue; }
    h.r = Math.min(h.R, h.r + 420 * dt);
    const d = Math.hypot(P.x - h.x, (P.y - h.y) * 2.2), ang = Math.atan2((P.y - h.y) * 2.2, P.x - h.x), off = Math.abs(((ang - h.gap) % TAU + TAU * 1.5) % TAU - Math.PI);
    if (!h.hit && Math.abs(d - h.r) < 26 && P.z < 18 && off > .36 && P.state !== 'dead') { h.hit = true; playerDamage(h.dmg, h.x, true); }
    if (h.r >= h.R && !h.popped) { h.popped = true; for (let i = 0; i < 60; i++) { const a = (i + rand(-.3, .3)) / 60 * TAU + h.gap; if (Math.abs(((a - h.gap) % TAU + TAU * 1.5) % TAU - Math.PI) < .4) continue; const rr = h.r + rand(-6, 6); BossFX.spawn('roots', h.x + Math.cos(a) * rr, h.y + Math.sin(a) * rr / 2.2, 0, { w: rand(30, 46), flip: Math.random() < .5, alpha: .95 }); } }
  }
  rings = rings.filter((h) => h.t < 1.7);
}
function drawRings() {
  // the thorn triangles are retired. Each ring is now a subtle ripple on the ground: a thin pale-green wave that travels out and fades, broken at the safe gap so the gap stays readable
  for (const h of rings) {
    if (h.delay > 0) continue;
    const fade = Math.min(1, h.t / .25) * Math.min(1, (1.7 - h.t) * 2.2), gapHalf = .3;
    g.save(); g.lineCap = 'round';
    for (const [lw, al, off] of [[5, .12, 0], [2.2, .42, 0], [1, .55, -1]]) {
      g.strokeStyle = `rgba(190,232,170,${al * fade})`; g.lineWidth = lw;
      g.beginPath(); g.ellipse(h.x, h.y + off, h.r, h.r / 2.2, 0, h.gap + gapHalf, h.gap + TAU - gapHalf); g.stroke();   // the arc that is not the gap
    }
    g.strokeStyle = `rgba(255,255,230,${.22 * fade})`; g.lineWidth = .8; g.beginPath(); g.ellipse(h.x, h.y - 1, h.r - 4, (h.r - 4) / 2.2, 0, h.gap + gapHalf + .1, h.gap + TAU - gapHalf - .1); g.stroke();
    g.restore();
  }
  return;
  for (const h of rings) {
    if (h.delay > 0) continue;
    const fade = Math.min(1, h.t / .4) * Math.min(1, (1.7 - h.t) * 3);
    for (let i = 0; i < 22; i++) {
      const a = i / 22 * TAU + h.gap; if (Math.abs(((a - h.gap) % TAU + TAU * 1.5) % TAU - Math.PI) < .3) continue;
      const px = h.x + Math.cos(a) * h.r, py = h.y + Math.sin(a) * h.r / 2.2, hgt = (14 + (i % 3) * 6) * fade;
      g.globalAlpha = fade; g.fillStyle = i % 2 ? '#7A5A34' : '#5E7A3A'; g.beginPath(); g.moveTo(px - 3.5, py); g.quadraticCurveTo(px + Math.cos(a) * 2, py - hgt * .6, px + Math.cos(a) * 5, py - hgt); g.lineTo(px + 3.5, py); g.closePath(); g.fill();
    }
  }
  g.globalAlpha = 1;
}
function fireShock(e) { const p = e.plan; bursts.push({ x: e.x + e.facing * (e.hw + 24) * (e.shrink || 1), y: e.y, r: p.shock * (e.shrink || 1), t: 0, at: 0, live: .25, e, dmg: Math.round(e.def.dmg * p.dmgMul), done: false }); shake = Math.max(shake, 4); sfx('boom'); }
function planList(e) { const d = e.def; return d.boss ? d['p' + e.phase] : d.plans; }
function dist(e) { return { dx: P.x - e.x, dy: P.y - e.y }; }
function planReach(e, p) { return (e.def.reach || 40) * (p.reachMul || 1) * (e.shrink || 1) + hwOf(e) + 8; }
function chooseAttack(e, forced) {
  const list = planList(e), { dx, dy } = dist(e);
  const opts = forced ? [forced] : list.filter((n) => { const p = PLANS[n]; if (p.roar) return Math.abs(dx) < 330 && Math.abs(dy) < 50; if (p.gale || p.spit) return Math.abs(dx) > 110 && Math.abs(dx) < 430 && Math.abs(dy) < 50; if (p.proj) return Math.abs(dx) < 330 && Math.abs(dx) > 70 && Math.abs(dy) < 26;
    if (p.burstAtPlayer) return true; if (p.run) return Math.abs(dx) > 70 && Math.abs(dy) < 20; return Math.abs(dx) < planReach(e, p) && Math.abs(dy) < 22; });
  if (!opts.length) return false;
  e.planName = pick(opts); e.plan = PLANS[e.planName]; e.state = 'wind'; e.facing = sgn(dx || e.facing);
  const ease = e.boss && e.def.ease ? e.def.ease.wind : 1;
  e.t = 0; e.windT = e.def.wind * e.plan.wind * ease; e.hit = false; e.rep = 1; e.relN = 0;
  const aa = artAtk(e); e.timed = aa;
  if (e.plan.hide && !aa) { e.hidden = true; }
  if (e.plan.hide) BossFX.spawn('water_wave', e.x, e.y + 2, 0, { flip: e.facing < 0 });
  if (e.plan.leap) { e.lx = e.x; e.ly = e.y; e.landed = false; }
  if (e.plan.burstAtPlayer) { e.tx = P.x; e.ty = P.y; if (!e.plan.hide) bursts.push({ x: P.x, y: P.y, r: e.plan.burstAtPlayer * (e.shrink || 1), t: 0, at: e.windT + (e.plan.leap ? e.plan.live * .9 : aa && aa.hasRel ? aa.rel : 0), live: e.plan.leap ? .25 : e.plan.live, e, dmg: Math.round(e.def.dmg * e.plan.dmgMul), done: false }); }
  return true;
}
function mbArtTick(e) {   // Mossback 2.0 wears a different painting in each phase: the next one is fetched ahead of the change and swapped in once the phase's convulsion has played
  if (!e.boss || e.type !== 'mossback' || !MB2() || !Sprites.has('mossback')) return;
  const f = e.hp / e.max; if (!e.art) e.art = 1;
  if (e.phase < 3 && f < (e.phase === 1 ? .8 : .45)) Sprites.bossPhaseLoad(e.phase + 1);
  if (e.art < e.phase && !(e.state === 'phase' && e.t < .32) && Sprites.bossPhaseReady(e.phase)) { Sprites.bossPhaseUse('mossback', e.phase); e.art = e.phase; }
}
function updateEnemy(e, dt) {
  mbArtTick(e);
  if (e.quake > 0) { e.quake -= dt; shake = Math.max(shake, 12 * e.quake / .8); }   // the long shudder after a big blast
  e.t += dt; e.animT += dt; e.flash = Math.max(0, e.flash - dt); e.cd -= dt; if (e.armorT > 0) e.armorT -= dt; e.barT = Math.max(0, e.barT - dt);
  if (e.shrinkT > 0) e.shrinkT -= dt; e.shrink += ((e.shrinkT > 0 ? .6 : 1) - e.shrink) * Math.min(1, dt * 8);
  const def = e.def, sk = e.shrink, { dx, dy } = dist(e); const x0 = e.x, y0 = e.y;
  // body physics
  e.sqx += (1 - e.sqx) * Math.min(1, dt * 12); e.sqy += (1 - e.sqy) * Math.min(1, dt * 12); e.jit = Math.max(0, e.jit - dt);   // the squash from a blow springs back
  const flying = e.state === 'air' || (e.dead && (e.z > 0 || e.vz > 0));
  if (def.move !== 'fly' || e.state === 'air' || e.dead || e.state === 'down') {
    if (e.z > 0 || e.vz > 0) { e.vz -= GRAV * dt; e.z += e.vz * dt; if (e.z <= 0) { e.z = 0; landEnemy(e); } }
  }
  { const hasD = Sprites.count(e.type, 'down') > 0;   // bodies with a fall pose only lean a little (the art does the falling); flyers still tumble
    if (flying && !hasD) e.rotA += e.spin * dt; else e.rotA += ((flying ? clamp(e.vx * .0011, -.28, .28) : 0) - e.rotA) * Math.min(1, dt * 18); }
  e.x += e.vx * dt * sk;
  if (e.vy) { e.y += e.vy * dt * sk; e.vy *= Math.pow(flying ? .45 : .02, dt); if (Math.abs(e.vy) < 4) e.vy = 0; if ((e.y < FLOOR_TOP + 8 && e.vy < 0) || (e.y > FLOOR_BOT - 2 && e.vy > 0)) e.vy *= -.4; }   // thrown at an angle: it also slides across the lanes
  if (!flying) { if (e.state !== 'atk') e.vx *= Math.pow(.02, dt); else if (!(e.plan && e.plan.far && e.boss)) e.vx *= Math.pow(.1, dt); }   // in the air nothing slows it: it flies the whole way
  // thrown hard enough, it bounces off the edges of the screen (twice at most)
  if (e.wallOK && e.walls < 2 && (flying || e.state === 'down' || e.dead)) {
    const L = camX + 16, R = camX + VWZ - 16;
    if ((e.x < L && e.vx < -150) || (e.x > R && e.vx > 150)) {
      e.vx = -e.vx * .55; e.vz = Math.max(e.vz, 200); e.walls++; e.wallOK = e.walls < 2; e.spin = -e.spin; shake = Math.max(shake, 6); hitstop = Math.max(hitstop, .06);
      if (!e.dead && !e.boss) { e.state = 'air'; e.t = 0; e.jug = Math.max(0, (e.jug || 0) - 3); }   // off the wall and still alive: back up in the air, open to another hit and the juggle goes on
      burst(e.x, e.y, e.z + 20, ['#fff4d6'], 4, 'glint', Math.sign(e.vx), 1); impact('ring', e.x, e.y, e.z + 20, { life: .25, size: 30, col: '255,240,200' }); sfx('wall', e.type, 1);
    }
  }
  switch (e.state) {
    case 'enter': e.vx = 0; updateEntrance(e, dt); break;
    case 'roar': if (e.t > .45) bossShove(e); if (e.t > 1.4) { e.state = 'idle'; e.t = 0; } break;
    case 'phase': e.vx = 0; if (e.t > .4) bossShove(e, true); if (e.t > 1.2) { e.state = 'idle'; e.t = 0; e.cd = .5; } break;
    case 'idle': {
      e.facing = sgn(dx || e.facing);
      const range = def.ranged ? 190 : (def.stand || (def.reach || 40) * .75), sp = def.spd * sk;
      if (def.move === 'fly') {
        e.z += ((def.hover + Math.sin(e.animT * 2.2) * 8) - e.z) * Math.min(1, dt * 4);
        const want = Math.abs(dx) - range;
        e.x += sgn(dx) * clamp(want, -1, 1) * sp * dt; e.y += clamp(dy, -12, 12) * dt * 2;
      } else if (def.move === 'hop') {
        e.hopT -= dt;
        if (e.z <= 0 && e.hopT <= 0) { e.vz = 210; e.vx = sgn(dx) * sp * 2.6; e.hopT = rand(.6, 1.0); e.y += clamp(dy, -20, 20) * .6; }
      } else {
        const want = Math.abs(dx) - range;
        if (def.ranged) { if (want < -40) e.x -= sgn(dx) * sp * dt * .8; else if (want > 0) e.x += sgn(dx) * sp * dt; } else if (want > 0) e.x += sgn(dx) * sp * dt;
        if (Math.abs(dy) > 8) e.y += sgn(dy) * Math.min(Math.abs(dy), sp * .7 * dt);
      }
      if (e.boss && e.def.close !== false) e.closeCd = Math.max(0, (e.closeCd || 0) - dt);
      if (e.boss && e.cd <= 0 && !(e.closeCd > 0) && P.state !== 'dead' && Math.abs(dx) < hwOf(e) + 40 && Math.abs(dy) < 34 && e.z <= 4) { e.closeCd = 4.5; if (chooseAttack(e, Math.random() < .5 ? 'bramble' : 'leap')) break; }   // stay up against him and he bursts the ground: stop mashing
      if (e.cd <= 0 && e.z <= 4 + (def.move === 'fly' ? def.hover : 0)) { if (!chooseAttack(e)) e.cd = .25; }
      break; }
    case 'wind': {
      e.vx = 0;
      if (e.plan.hide) e.hidden = e.timed ? e.t > e.windT * .85 : true;   // the new art shows the boss sinking before it is gone
      if (e.t >= e.windT && e.plan.hide && e.boss) {   // sunk: only the top of his tree shows, travelling over the water
        e.state = 'hunt'; e.t = 0; e.huntT = 0; e.huntDur = e.phase === 3 ? 1.5 : 1.9; e.locked = false; e.hidden = true; e.ripT = 0; sfx('whoosh'); break;
      }
      if (e.t >= e.windT) {
        e.state = 'atk'; e.t = 0; e.hit = false; sfx('atk', e.type);
        const p = e.plan;
        if (p.hide) { BossFX.spawn('water_wave', P.x, P.y + 2, 0, { flip: e.facing < 0 }); e.hidden = false; e.x = e.tx = P.x; e.y = e.ty = P.y; bursts.push({ x: e.x, y: e.y, r: p.burstAtPlayer * (e.shrink || 1), t: 0, at: 0, live: p.live, e, dmg: Math.round(def.dmg * p.dmgMul), done: false }); }
        e.vx = (p.lunge || 0) * e.facing; if (p.hop) e.vz = p.hop;
        e.fired = false; e.rep = 1; e.relN = 0;
        if (!e.timed) { if (p.proj) fireShot(e); if (p.shock) fireShock(e); }   // on the new art they leave at the art's release frame, below
      }
      break; }
    case 'hunt': {
      const p = e.plan; e.vx = 0; e.hidden = true; e.huntT += dt;
      const lo = camX + 50, hi = camX + VWZ - 50;
      if (!e.locked) {
        const sp = 105 + 20 * e.phase;
        e.x = clamp(e.x + clamp(P.x - e.x, -sp * dt, sp * dt), lo, hi); e.y = clamp(e.y + clamp(P.y - e.y, -sp * .55 * dt, sp * .55 * dt), FLOOR_TOP + 8, FLOOR_BOT);
        if (e.huntT > e.huntDur - .75) { e.locked = true; e.facing = sgn(P.x - e.x) || e.facing; sfx('charge'); }
      }
      if ((e.ripT -= dt) <= 0) { e.ripT = e.locked ? .09 : .16; BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: .55, alpha: .65 }); }
      if (e.huntT >= e.huntDur) {   // up he comes: a splash that hits everything round the spot
        e.hidden = false; e.state = 'atk'; e.t = 0; e.hit = false; e.fired = false; e.rep = 1; e.relN = 0; sfx('atk', e.type);
        BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: 1.5 }); dustAt(e.x, e.y, 12, 1.5); BossFX.shed(e.x, e.y, e.hh, 10, 120); shake = Math.max(shake, 9); sfx('boom');
        for (let i = 0; i < 26; i++) { const a = rand(0, TAU), v = rand(60, 200); parts.push({ x: e.x + Math.cos(a) * 20, y: e.y + Math.sin(a) * 8, z: rand(4, 24), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .4, vz: rand(160, 340), life: .8, max: .8, col: pick(['#CFE8EE', '#9CC8D6', '#FFFFFF']), size: rand(2, 4) }); }
        bursts.push({ x: e.x, y: e.y, r: p.burstAtPlayer * (e.shrink || 1), t: 0, at: 0, live: p.live, e, dmg: Math.round(def.dmg * p.dmgMul), done: false });
      }
      break; }
    case 'atk': {
      const p = e.plan, T = e.timed;
      if (p.leap) {   // the leap: up and over in one arc to the marked spot, then the landing
        const LT = p.live * .9, u = clamp(e.t / LT, 0, 1); e.vx = 0; e.x = e.lx + (e.tx - e.lx) * u; e.y = e.ly + (e.ty - e.ly) * u; e.z = 190 * 4 * u * (1 - u); e.facing = sgn(e.tx - e.lx || e.facing);
        if (u >= 1 && !e.landed) { e.landed = true; e.z = 0; shake = Math.max(shake, 12); sfx('boom'); hitstop = Math.max(hitstop, .06); dustAt(e.x, e.y, 6, 1.4);
          // the splash comes up out of the water at the spot he lands: a low ripple running out each way along the ground, and droplets thrown out and up from the surface (not leaves from his canopy)
          BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: .75, alpha: .8, vx: 170 }); BossFX.spawn('water_wave', e.x, e.y + 2, 0, { scale: .75, alpha: .8, flip: true, vx: -170 });
          for (let i = 0; i < 34; i++) { const a = rand(0, TAU), r = rand(10, 70), v = rand(50, 190); parts.push({ x: e.x + Math.cos(a) * r, y: e.y + Math.sin(a) * r * .35, z: rand(0, 6), vx: Math.cos(a) * v, vy: Math.sin(a) * v * .3, vz: rand(70, 210), life: .65, max: .65, col: pick(['#CFE8EE', '#9CC8D6', '#FFFFFF']), size: rand(2, 4.5), kind: 'dust', grav: 1 }); } impact('ring', e.x, e.y, 3, { life: .45, size: p.burstAtPlayer * 1.1, flat: 1, col: '255,236,200' }); }
      }
      if (p.far && e.boss) {   // the roll: the whole width of the screen, faster each phase; later phases bounce off the walls
        const sp = 470 + 70 * e.phase, lo = camX + hwOf(e) * .75, hi = camX + VWZ - hwOf(e) * .75;
        e.vx = e.facing * sp; e.y = clamp(e.y + clamp(P.y - e.y, -42 * dt, 42 * dt), FLOOR_TOP + 8, FLOOR_BOT);
        if (e.hit && e.t - (e.hitAt || 0) > .55) e.hit = false;   // it can catch you again if you stay in its path
        if ((e.x <= lo && e.facing < 0) || (e.x >= hi && e.facing > 0)) {
          e.x = clamp(e.x, lo, hi);
          if ((e.bnc || 0) < e.phase - 1) { e.bnc = (e.bnc || 0) + 1; e.facing = -e.facing; e.hit = false; shake = Math.max(shake, 10); sfx('boom'); dustAt(e.x, e.y, 10, 1.4); BossFX.shed(e.x, e.y, e.hh, 8, 100); hitstop = Math.max(hitstop, .05); }
          else { e.bnc = 0; e.vx = 0; e.state = 'recover'; e.t = -.7; e.chainTo = null; shake = Math.max(shake, 8); sfx('boom'); dustAt(e.x, e.y, 10, 1.4); break; }   // spent against the wall: his opening
        } else if (e.t > 5) { e.bnc = 0; e.state = 'recover'; e.t = 0; break; }
      }
      if (T && !e.fired && T.hasRel && !T.rels && e.t >= T.rel) { e.fired = true; if (p.proj) fireShot(e); if (p.shock) fireShock(e); if (p.gale) fireGale(e); if (p.bramble) fireBramble(e); }
      if (p.roar && !e.fired && e.t >= .12) { e.fired = true; fireRoar(e); }
      if (T && T.rels) while (e.relN < T.rels.length && e.t >= T.rels[e.relN]) { e.relN++; if (p.spit) fireSeed(e); }
      if (p.crack && T && !e.fired && e.t >= T.a) { e.fired = true; const cx = e.x + e.facing * (planReach(e, p) * .8); shake = Math.max(shake, 4); sfx('boom'); BossFX.spawn('ground_crack', cx, e.y + 2, 0, { flip: e.facing < 0 }); dustAt(cx, e.y, 4, 1); }
      if (e.boss && e.planName === 'roll' && (e.rollFx = (e.rollFx || 0) - dt) <= 0) { e.rollFx = .11; BossFX.spawn('roll_trail', e.x - e.facing * 70, e.y + 2, 0, { flip: e.facing < 0, alpha: .8 }); }
      if (!p.proj && !p.burstAtPlayer && !p.shock && !p.gale && !p.spit && !p.bramble && !p.roar && !e.hit && (p.far && e.boss ? true : T ? T.hasHit && e.t >= T.a && e.t <= T.b : e.t > .02)) {
        const reach = planReach(e, p) + (p.run ? 14 : 0), ddx = (P.x - e.x) * e.facing;
        if ((p.around ? Math.abs(P.x - e.x) < reach : ddx > -hwOf(e) && ddx < reach) && Math.abs(P.y - e.y) < 24 && P.z < hhOf(e)) { e.hit = true; e.hitAt = e.t; playerDamage(Math.round(def.dmg * p.dmgMul), e.x, e.boss || p.dmgMul > 1.2); }
      }
      if (!(p.far && e.boss) && e.t >= (T ? T.dur : Math.max(.12, p.live))) {
        if (p.repeat && e.rep < p.repeat) { e.rep++; e.t = 0; e.hit = false; e.fired = false; e.relN = 0; e.facing = sgn(dx || e.facing); e.vx = (p.lunge || 0) * e.facing; sfx('atk', e.type); }   // the next stomp of the combo
        else { e.state = 'recover'; e.t = 0; e.chainTo = p.then && e.phase === 3 ? p.then : null; }
      }
      break; }
    case 'recover':
      if (e.t > (e.boss ? .55 : .4)) {
        const nx = e.chainTo; e.chainTo = null;
        if (nx && chooseAttack(e, nx)) break;   // phase 3: the Seed Volley runs straight into a Gale
        e.state = 'idle'; e.t = 0; e.plan = null; const c = def.cd; e.cd = rand(c[0], c[1]) * (e.boss && e.def.ease ? 1 : 1);
      }
      break;
    case 'hurt': if (e.t > .28 * (e.boss ? .8 : 1) + (e.stunX || 0)) { e.state = 'idle'; e.t = 0; } break;
    case 'air': e.hitAir = e.hitAir || 0; break;
    case 'down': if (e.t > (e.boss ? 1.3 : .8) && e.z <= 0) { e.state = 'idle'; e.t = 0; e.poiseL = def.poise || 0; e.cd = .6; e.jug = 0; e.walls = 0; } break;
    case 'dead': break;   // the body stays where it fell until the zone ends
  }
  // boss phases (the notches on its bar: 67% and 34%)
  if (e.boss && !e.dead) { const f = e.hp / e.max, ph = f < .34 ? 3 : f < .67 ? 2 : 1; if (ph > e.phase) { e.phase = ph; e.auraT = 1.4; e.auraPh = ph; BossFX.shed(e.x, e.y, e.hh, 16, 110); e.state = 'phase'; e.t = 0; e.pushed = false; e.plan = null; e.hidden = false; banner(ph === 2 ? 'THE GROVE STIRS' : 'THE GROVE ROARS', '', 1.6); shake = 6; for (let i = 0; i < 7; i++) loot.push({ kind: 'shard', x: e.x + rand(-60, 60), y: e.y + rand(-14, 14), z: 40, vz: rand(160, 300), vx: rand(-90, 90), val: 2, t: 0 }); loot.push({ kind: 'heal', x: e.x + rand(-40, 40), y: e.y + 4, z: 40, vz: 240, vx: rand(-40, 40), val: 15, t: 0 }); } }   // a breather between phases: shards and a little health shake loose }
  if (e.state === 'idle' && dt > 0 && (Math.abs(e.x - x0) + Math.abs(e.y - y0)) / dt > 8) e.walkT = .18; else e.walkT = Math.max(0, (e.walkT || 0) - dt);   // on the move: play the walk
  if (!e.boss && !e.hidden && e.state !== 'enter' && !e.enterKind) pushOutOfScenery(e, Math.max(8, hwOf(e) * .5), e.state === 'air' || e.state === 'down' || e.state === 'hurt' || e.dead);
  e.y = clamp(e.y, FLOOR_TOP + 6, FLOOR_BOT);
  e.x = clamp(e.x, camX - 60, (lockX !== null ? lockX + VWZ : zone.len) + 60);
  if (lockX !== null && e.state !== 'dead' && e.t > 1) e.x = clamp(e.x, lockX + 10, lockX + VWZ - 10);
  if (!e.boss && (flying || e.state === 'hurt' || e.state === 'down')) e.x = clamp(e.x, camX + (flying ? 10 : 14), camX + VWZ - (flying ? 10 : 14));   // a foe thrown about stays in the view
  if (e.state === 'idle') { e.jug = 0; e.walls = 0; }
  if (e.state === 'idle' && e.def.move !== 'fly' && e.z > 0 && !e.vz) e.z = 0;
}
// a body coming down: a hard fall bounces once, then it lies where it landed (the dust of it)
function landEnemy(e) {
  if (e.bounce && e.bounces < (e.dead ? 2 : 1) && (e.vz < -140 || (e.slam && !e.dead))) {   // (a slam always bounces, even off its short hop)
    if (e.slam && !e.dead && e.state === 'down') { e.state = 'air'; e.t = 0; }   // after the slam's bounce he is in the air, not lying down: open to a follow-up (a launcher, a juggle) at the top of it
    e.vz = e.slam ? 300 * (e.boss ? .4 : e.def.weight) : -e.vz * (e.dead ? .5 : .38); e.slam = false; e.bounces++; e.spin *= .5; dustAt(e.x, e.y, 7, 1.3); impact('ring', e.x, e.y, 3, { life: .28, size: 30, flat: 1, col: '255,236,200' });
    shake = Math.max(shake, 3 + (e.boss ? 4 : 0)); sfx('land', e.type, 1); return;
  }
  const hard = e.vz < -200; e.vz = 0; if (Sprites.count(e.type, 'down') <= 0) e.rotA = 0; e.spin = 0; e.bounces = 0; e.bounce = false;
  if (hard || e.dead) { dustAt(e.x, e.y, 5, 1); impact('ring', e.x, e.y, 3, { life: .22, size: 22, flat: 1, col: '255,236,200' }); sfx('land', e.type, .6); }
  if (e.state === 'air') { e.state = 'down'; e.t = 0; e.vx *= .5; }
  if (e.dead) e.vx *= .5;
  e.landAt = e.t;
}

// ---------- solid scenery: the trees, pillars, rocks, logs and standing stones are in the way. Fighters walk round them; a body thrown into one bounces off ----------
// which of each place's four scenery pieces are solid, and how much of its width its base takes up (a trunk is narrow at the foot, a boulder is not)
const SOLID_T = { bloom: [[1, .13], [1, .2], 0, [1, .32]], bloom2: [[1, .13], 0, [1, .4], 0], bloomBoss: [[1, .2], [1, .22], 0, [1, .34]] };
let solidsFor = null, solidsCache = [];
function solids() {
  if (solidsFor === scenery) return solidsCache;
  solidsFor = scenery; solidsCache = [];
  const T = SOLID_T[zone && zone.id]; if (!T) return solidsCache;
  for (const h of scenery.hide) { const t = T[h.t]; if (t) solidsCache.push({ x: h.x, y: h.y, hw: Math.max(6, h.w * t[1]), hd: 7, hgt: h.hgt }); }
  return solidsCache;
}
// push o (a fighter at o.x,o.y, a body of half-width r) out of anything solid; the way out is the shorter one, so walking into a trunk sideways stops you and walking up or down slides you round
function pushOutOfScenery(o, r, thrown) {
  if (o.z > 40) return;
  for (const s of solids()) {
    const dx = o.x - s.x, dy = o.y - s.y, px = s.hw + r - Math.abs(dx), py = s.hd + 5 - Math.abs(dy);
    if (px <= 0 || py <= 0) continue;
    if (px * .55 < py) {   // out along x
      o.x += (dx < 0 ? -1 : 1) * px;
      const v = o.vx || 0; if (thrown && Math.abs(v) > 70 && Math.sign(v) !== Math.sign(dx)) { o.vx = -v * .5; o.walls = (o.walls || 0) + 1; if (o.def && !o.dead && !o.boss && o.state !== 'air') { o.state = 'air'; o.t = 0; o.vz = Math.max(o.vz || 0, 170); o.jug = Math.max(0, (o.jug || 0) - 3); } shake = Math.max(shake, 3); sfx('wall', o.type || 'bandit', 1); dustAt(o.x, o.y, 5, 1); }
      else if (!thrown && o.vx !== undefined && Math.sign(o.vx) !== Math.sign(dx)) o.vx = 0;
    } else {
      o.y += (dy < 0 ? -1 : 1) * py;
      if (thrown && o.vy && Math.abs(o.vy) > 40 && Math.sign(o.vy) !== Math.sign(dy)) o.vy *= -.4;
    }
  }
}
// ---------- loot, props, hazards ----------
function updateLoot(dt) {
  for (const l of loot) {
    l.t += dt; l.x += l.vx * dt; l.vx *= Math.pow(.2, dt);
    if (l.z > 0 || l.vz > 0) { l.vz -= GRAV * dt; l.z += l.vz * dt; if (l.z < 0) { l.z = 0; l.vz = 0; } }
    if (l.kind === 'weapon') {   // a weapon is not grabbed in passing: stand over it for a moment (the ring fills; step off and it drains)
      const on = l.t > .35 && l.z <= 0 && P.state !== 'dead' && Math.abs(l.x - P.x) < 44 && Math.abs(l.y - P.y) < 30;
      l.hold = clamp((l.hold || 0) + (on ? dt : -dt * 1.5), 0, WEAPON_HOLD);
      if (l.hold >= WEAPON_HOLD) { l.got = true; sfx('pick'); gainWeapon(l.weapon); }
    } else if (l.t > .35 && P.state !== 'dead' && Math.abs(l.x - P.x) < 26 && Math.abs(l.y - P.y) < 20) {
      l.got = true; sfx('pick');
      if (l.kind === 'shard') { save.shards += l.val; runShards += l.val; } else if (l.kind === 'sigil') save.sigils += l.val; else if (l.kind === 'heal') { P.hp = Math.min(MAX_HP, P.hp + l.val); floatText(P.x, P.y, 80, '+' + l.val, '#7EC2B0', 12); }
    }
  }
  loot = loot.filter((l) => !l.got && l.t < (l.kind === 'weapon' ? 120 : 40));
}
function updateBursts(dt) {
  for (const b of bursts) {
    b.t += dt; if (b.t >= b.at && !b.done) { b.done = true; b.hitT = 0; shake = Math.max(shake, 4); sfx('boom'); if (b.e && b.e.boss) { BossFX.spawn('roots', b.x, b.y + 4, 0, { w: b.r * 2.8 }); BossFX.spawn('root_hazard', b.x, b.y + 4, 0, { w: b.r * 2.2, t: -.45, hold: 1.2 }); BossFX.shed(b.x, b.y, 60, 5, 50); } else Env.fx('shockwave', b.x, b.y, 0, { w: b.r * 2.3 }); const sk = P.shrink; if (Math.abs(P.x - b.x) < b.r && Math.abs(P.y - b.y) < b.r * .5 && P.z < 30) playerDamage(b.dmg, b.x, true); }
  }
  bursts = bursts.filter((b) => b.t < b.at + b.live + .3);
}
// a shot reaching the player: it strikes, unless he is slipping it (dodging: it flies on through him, and the dodge is credited once) or is otherwise untouchable (it then passes, not vanishes)
function projHit(p) {
  if (p.slip) return false;
  if (P.state === 'dodge') { p.slip = true; playerDamage(p.dmg, p.x - sgn(p.vx), false); return false; }
  if (P.inv > 0 || P.state === 'down' || (P.state === 'hurt' && P.knocked)) return false;
  playerDamage(p.dmg, p.x - sgn(p.vx), false); return true;
}
function updateProjs(dt) {
  for (const p of projs) {
    p.t += dt; p.x += p.vx * dt; if (p.vy) p.y += p.vy * dt;
    if (p.gale) { if (!p.done && Math.abs(p.x - P.x) < 50 && Math.abs(p.y - P.y) < 26 && P.z < 50 && P.state !== 'dead') { if (projHit(p)) { p.done = true; P.vx += sgn(p.vx) * 320; } } if (p.done && p.t < p.life - .35) p.life = p.t + .35; continue; }
    if (p.seed && (p.t > .12) && (Math.abs(p.x - P.x) < 14 && Math.abs(p.y - P.y) < 20 && p.z < 90 && P.z < p.z + 14 && P.state !== 'dead')) { if (projHit(p)) { BossFX.spawn('seed_burst', p.x, p.y, p.z, { anchor: 'mid' }); p.t = 99; } continue; }
    if (p.seed && p.t > .9) { p.z = Math.max(0, p.z - 90 * dt); if (p.z <= 0 && p.t < 90) { BossFX.spawn('seed_burst', p.x, p.y, 0, { anchor: 'mid' }); p.t = 99; continue; } }
    if (Math.abs(p.x - P.x) < 12 * (p.sk || 1) && Math.abs(p.y - P.y) < 18 * (p.sk || 1) && p.z < 70 && P.z < p.z + 12 && P.state !== 'dead') { if (projHit(p)) p.t = 99; }
  }
  projs = projs.filter((p) => p.t < p.life && p.x > camX - 40 && p.x < camX + VWZ + 40);
}
function updateSpores(dt) {
  if (!zone.mech) return;
  for (const s of props) if (s.kind === 'shroom') {
    s.cd -= dt; s.flash = Math.max(0, (s.flash || 0) - dt); s.puff = Math.max(0, (s.puff || 0) - dt);
    const near = Math.abs(P.x - s.x) < 195 || enemies.some((e) => !e.dead && Math.abs(e.x - s.x) < 150);
    if (s.cd <= 0 && near) { s.cd = rand(3.6, 4.4); s.puff = .5; clouds.push({ x: s.x, y: s.y, R: 88, t: 4.4, life: 4.4, seed: Math.random() * 9 }); sfx('spore'); shake = Math.max(shake, 3); }
  }
  for (const c of clouds) {
    c.t -= dt;
    const inC = (o) => { const u = (o.x - c.x) / c.R, v = (o.y - c.y) / (c.R * .5); return u * u + v * v < 1; };
    if (inC(P)) P.shrinkT = 6; for (const e of enemies) if (!e.dead && !e.boss && inC(e)) e.shrinkT = 6;
  }
  clouds = clouds.filter((c) => c.t > 0);
}

// ---------- the road: waves, places, the boss ----------
function floatText(x, y, z, text, col, size) { floats.push({ x, y, z, text, col, size, t: 0 }); }
let bannerT = 0;
function banner(t, s, dur) { $('#bt').textContent = t; $('#bs').textContent = s || ''; $('#banner').classList.add('on'); bannerT = dur || 2.4; }
function enterZone(i) {
  zoneIdx = i; zone = LEVEL1.zones[i]; setZoom(zone.boss ? 1.0 : 1.3); bossReady = !zone.boss; if (zone.boss) Sprites.ensureBoss().then(() => Sprites.bossPhaseLoad(1)).then(() => { Sprites.bossPhaseUse('mossback', 1); bossReady = true; }, () => { bossReady = true; }); else Sprites.dropBoss(); if (i > 0) retryZone = i; Env.loadZone(zone.id).then(() => { if (zone && zone === LEVEL1.zones[i]) { } }); scenery = Env.build(zone); Env.motes(zone.id);
  BossFX.clear(); rings = []; offerFly = []; enemies = []; projs = []; loot = []; floats = []; bursts = []; clouds = []; spawnQ = []; fxs = []; parts = []; impacts = []; slowmo = 0;
  props = (zone.pods || []).map((x) => ({ kind: 'pod', x, y: FLOOR_TOP + 46 + (x % 3) * 18, broken: false, t: 0 }));
  if (zone.mech === 'spores') LEVEL1.shrooms.forEach((x, k) => props.push({ kind: 'shroom', x, y: k % 2 ? FLOOR_BOT - 22 : FLOOR_TOP + 24, cd: 2 + k * .8, looted: false }));
  P.x = 50; P.vx = 0; P.state = 'free'; P.move = null; camX = 0; lockX = null; waveIdx = 0; waveActive = false; bossSpawned = false; boss = null;
  $('#go').hidden = true; $('#bossbar').hidden = true;
  if (zone.title) banner(zone.title, zone.sub, 2.6);
}
function beginWave() {
  waveActive = true; lockX = clamp(camX, 0, zone.len - VWZ); $('#go').hidden = true;
  const wave = LEVEL1.waves[zone.waves[waveIdx]];
  wave.forEach((t, j) => spawnQ.push({ type: t, side: j % 2 ? -1 : 1, at: j * .8 }));
}
function updateWorld(dt) {
  if (practice) { updatePractice(dt); return; }
  if (!zone.boss && !waveActive && waveIdx < zone.waves.length && P.x > waveAt(zone, waveIdx)) beginWave();
  const foesLeft = enemies.some((e) => !e.dead);
  if (!zone.boss && !waveActive && !nextZoneBusy() && waveIdx >= zone.waves.length) {
    if (foesLeft) { if (P.x > zone.len - 130) P.x = zone.len - 130; } else {
      $('#go').hidden = false;
      if (P.x > zone.len - 90) { fadeDir = 1; nextZone = zoneIdx + 1; }
    }
  }
  if (zone.boss && !boss && bossReady) boss = spawnEnemy(zone.boss, 1, true);   // he is in the water from the start (off the right of the screen), so the tree comes into view as the camera scrolls up to it, and does not pop in
  if (zone.boss && !bossSpawned && P.x > zone.len - VWZ * .75 && bossReady) {
    bossSpawned = true; waveActive = true; lockX = zone.len - VWZ; $('#go').hidden = true;
    if (!boss) boss = spawnEnemy(zone.boss, 1, true); $('#bossname').textContent = boss.def.name; $('#bossbar').hidden = true;   // the bar appears with his roar
  }
  for (const s of spawnQ) s.at -= dt;
  while (spawnQ.length && spawnQ[0].at <= 0) { const s = spawnQ.shift(); spawnEnemy(s.type, s.side, false); }
  if (waveActive && !bossSpawned && !spawnQ.length && !enemies.some((e) => !e.dead)) { waveActive = false; lockX = null; waveIdx++; $('#go').hidden = false; }
}
const nextZoneBusy = () => fadeDir !== 0 || nextZone >= 0;

// ---------- main loop ----------
function resetRun() { buf = null; P = newPlayer(); comboN = 0; runShards = 0; }
// ---------- practice: a quiet street with every weapon and a foe that stands still, to try the moves ----------
let practice = false, practiceGod = true, practiceSlow = false, practiceType = 'golem';
function startPractice() {
  Inv.owned = {}; for (const id of WEAPON_ORDER) Inv.owned[id] = true;
  $('#title').hidden = true; document.body.classList.remove('titling'); $('#over').hidden = true; $('#win').hidden = true; mode = 'play'; practice = true; resetRun();
  enterZone(0); waveIdx = 99; P.x = 230; setWeapon('bstaff'); $('#practice').hidden = false; $('#go').hidden = true; practiceUI();
}
function practiceDummy() {
  for (const e of enemies) e.dead = true;
  const e = spawnEnemy(practiceType, 1, false); e.state = 'idle'; e.enterKind = null; e.hidden = false; e.z = e.def.move === 'fly' ? e.def.hover || 40 : 0; e.t = 2; e.x = clamp(P.x + 130, camX + 80, camX + VWZ - 60); e.y = clamp(P.y, FLOOR_TOP + 30, FLOOR_BOT - 8);
  e.def = Object.assign({}, e.def, { spd: 0 }); e.hp = e.max = 99999; e.cd = 1e9; e.practice = true;
}
function updatePractice(dt) {
  if (practiceGod) P.hp = MAX_HP;
  for (const e of enemies) if (e.practice && !e.dead) { e.cd = 1e9; if (e.hp < e.max * .5) e.hp = e.max; }
  if (!enemies.some((e) => !e.dead)) practiceDummy();
  const m = P.state === 'atk' && P.move ? P.move : null; if (m && m !== practiceLast) { practiceLast = m; $('#pMove').textContent = (m.name || m.clip || '') + (m.dur ? '  ' + Math.round(m.dur * 1000) + ' ms' : ''); }
}
let practiceLast = null;
function practiceUI() {
  const box = $('#pWeap'); box.innerHTML = '';
  for (const id of WEAPON_ORDER) { const b = document.createElement('button'); b.type = 'button'; b.textContent = WEAPONS[id].name; b.className = P.w === id ? 'on' : ''; b.onclick = () => { setWeapon(id); practiceUI(); }; box.appendChild(b); }
  const sel = $('#pType'); if (!sel.options.length) for (const t of ['golem', 'bandit', 'boar', 'archer', 'slime', 'sentinel', 'lantern', 'wisp']) if (EDEF[t]) sel.add(new Option(EDEF[t].name || t, t));
  sel.value = practiceType; sel.onchange = () => { practiceType = sel.value; practiceDummy(); };
  $('#pGod').textContent = 'Invincible: ' + (practiceGod ? 'on' : 'off'); $('#pSlow').textContent = 'Slow-mo: ' + (practiceSlow ? 'on' : 'off');
}
function startGame() {
  Inv.owned = { fists: true }; Inv.weapon = 'fists'; $('.wname').textContent = 'FISTS';
  $('#title').hidden = true; document.body.classList.remove('titling'); $('#over').hidden = true; $('#win').hidden = true; mode = 'play'; resetRun();
  const zi = Math.min(2, Math.max(0, +(/[?&]zone=(\d)/.exec(location.search) || [0, 0])[1]));
  enterZone(zi); if (zi === 0) banner(LEVEL1.name, LEVEL1.sub, 2.6);
  persist();
}
function gameOver() { mode = 'over'; $('#over').hidden = false; }
function retry() { $('#over').hidden = true; mode = 'play'; resetRun(); enterZone(retryZone); }
function victory() { mode = 'win'; save.clears++; persist(); $('#winTxt').textContent = `${save.shards} ◆  ${save.sigils} ✦`; $('#win').hidden = false; }
function togglePause() { if (mode !== 'play') return; paused = !paused; $('#pause').hidden = !paused; }

let last = performance.now();
// a game error no longer freezes the page: it is shown (so it can be reported) and the frame carries on
let crashN = 0;
function crashed(err, where) {
  console.error(where, err); if (crashN++ > 40) return;
  let d = document.getElementById('crashBox');
  if (!d) { d = document.createElement('pre'); d.id = 'crashBox'; d.style.cssText = 'position:fixed;left:6px;bottom:6px;max-width:92vw;max-height:40vh;overflow:auto;margin:0;padding:8px 10px;z-index:20;background:rgba(40,0,10,.92);color:#ffd6dc;font:11px/1.35 monospace;white-space:pre-wrap;user-select:text;pointer-events:auto'; d.title = 'click to dismiss'; d.onclick = () => d.remove(); document.body.appendChild(d); }
  d.textContent = `Error in ${where} (click to dismiss; please send me this):\n${err && err.stack ? err.stack : err}\nmove: ${P && P.move ? P.move.name || P.move.clip : '-'}  state: ${P && P.state}`;
}
addEventListener('error', (e) => crashed(e.error || e.message, 'script'));
addEventListener('unhandledrejection', (e) => crashed(e.reason, 'promise'));
// stall watch: if frames keep coming but the game stops responding to the keys for 2.5 s, say what state it is in
let stallSig = '', stallAt = 0, lastKeyAt = 0;
addEventListener('keydown', () => { lastKeyAt = performance.now(); });
function stallWatch(now) {
  if (mode !== 'play' || paused || dev.on) { stallAt = now; return; }
  const sig = [P.state, P.t.toFixed(3), P.x.toFixed(1), P.y.toFixed(1), P.z.toFixed(1), enemies.length, enemies.map((e) => e.state + e.x.toFixed(0)).join()].join('|');
  if (sig !== stallSig) { stallSig = sig; stallAt = now; return; }
  if (P.state !== 'free' && now - stallAt > 2500 && now - lastKeyAt < 1500 && !document.getElementById('crashBox')) {
    crashed(new Error('the game stopped responding to keys (not an error: a state dump)\nhitstop ' + hitstop + '  q ' + JSON.stringify(P.q) + '  seq ' + P.seq + '  winI ' + P.winI + '\nfoes ' + enemies.map((e) => e.type + ':' + e.state + ':' + e.t.toFixed(2)).join(' ') + '\nspawnQ ' + spawnQ.length + '  mode ' + mode), 'stall');
  }
}
// self-repair: whatever the cause, a frozen or vanished Corwin is put right at once, and what was wrong is shown (so it can be reported)
let sanState = '', sanT = 0, sanHits = null, sanMove = null;
function sanity(dt) {
  if (mode !== 'play' || paused || dev.on) { sanT = 0; return; }
  const bad = [], F = Number.isFinite;
  for (const k of ['x', 'y', 'z', 'vx', 'vz', 'hp', 't', 'shrink', 'facing']) if (!F(P[k])) bad.push('P.' + k + '=' + P[k]);
  if (!F(camX)) bad.push('camX=' + camX); if (!F(hitstop) || hitstop > 1) bad.push('hitstop=' + hitstop); if (!F(slowmo) || slowmo > 3) bad.push('slowmo=' + slowmo); if (!F(clock)) bad.push('clock');
  for (const e of enemies) if (!F(e.x) || !F(e.y) || !F(e.z)) bad.push(e.type + ' position ' + e.x + ',' + e.y + ',' + e.z);
  if (P.state !== sanState || P.hits !== sanHits || P.move !== sanMove) { sanState = P.state; sanHits = P.hits; sanMove = P.move; sanT = 0; } else sanT += dt;   // (a new blow, even of the same kind, starts the count again)
  if (!bad.length && sanT > 4 && ['hurt', 'atk', 'parry', 'pwait', 'dodge'].includes(P.state)) bad.push('stuck in ' + P.state + ' for ' + sanT.toFixed(1) + ' s' + (P.move ? ' (' + P.move.key + ')' : ''));
  if (!bad.length) return;
  const info = bad.join('; ') + '  | move ' + (P.move && P.move.key) + ' state ' + P.state + ' z ' + P.z + ' vz ' + P.vz + ' hitstop ' + hitstop;
  if (!F(camX)) camX = 0; if (!F(clock)) clock = 0; hitstop = 0; slowmo = 0; sanT = 0;
  const d = { x: camX + 120, y: 300, z: 0, vx: 0, vz: 0, hp: MAX_HP, t: 0, shrink: 1, facing: 1 };
  for (const k in d) if (!F(P[k])) P[k] = d[k];
  for (const e of enemies) if (!F(e.x) || !F(e.y) || !F(e.z)) { e.remove = true; e.dead = true; e.hp = 0; }
  P.state = 'free'; P.move = null; P.q = null; P.t = 0; P.z = Math.max(0, P.z); P.vz = 0; P.inv = Math.max(P.inv || 0, .5);
  crashed(new Error('self-repair (not a crash): ' + info), 'sanity');
}
function frame(now) {
  requestAnimationFrame(frame);
  stallWatch(now);
  let dt = Math.min(.05, (now - last) / 1000); last = now; clock += dt;
  if (practice && practiceSlow) dt *= .3;
  if (dev.on) devTick(dt);
  decayFeel(dt);
  if (slowmo > 0) { slowmo -= dt; dt *= slowmo > .2 ? .3 : .3 + .7 * (1 - slowmo / .2); }   // the last kill of a fight, and a boss's end, play in slow motion
  if (mode === 'play' && !paused && !dev.on) { if (hitstop > 0) { hitstop -= dt; dt = 0; } try { update(dt); } catch (err) { crashed(err, 'update'); P.state = 'free'; P.move = null; P.q = null; P.t = 0; } try { sanity(Math.min(.05, (now - last) / 1000) || .016); } catch (err) { console.error(err); } }
  try { render(); } catch (err) { crashed(err, 'render'); }
   pressed.light = pressed.heavy = pressed.jump = pressed.dodge = pressed.swap = false;
  if (mode === 'play' || mode === 'win') refreshHud();
}
function update(dt) {
  readDirs();
  for (const b of ['light', 'heavy', 'jump', 'dodge']) if (pressed[b]) buf = { b, age: 0 };
  if (buf) buf.age += dt;
  if (dt > 0) {
    updatePlayer(dt); updateWorld(dt);
    for (const e of enemies) updateEnemy(e, dt);
    enemies = enemies.filter((e) => !e.remove);
    updateFeel(dt); Env.update(dt); BossFX.update(dt); updateRings(dt); updateOfferFly(dt); for (const e of enemies) if (e.auraT > 0) e.auraT -= dt; updateLoot(dt); updateBursts(dt); updateProjs(dt); updateSpores(dt);
    for (const p of props) if (p.broken) p.t += dt;
    for (const f of floats) f.t += dt; floats = floats.filter((f) => f.t < 1);
    for (const f of fxs) f.t += dt; fxs = fxs.filter((f) => f.t < .5);
    if (comboT > 0) { comboT -= dt; if (comboT <= 0) comboN = 0; }
    shake = Math.max(0, shake - dt * 30);
    if (bannerT > 0) { bannerT -= dt; if (bannerT <= 0) $('#banner').classList.remove('on'); }
    if (fadeDir) { fade = clamp(fade + fadeDir * dt / .6, 0, 1); if (fade >= 1 && fadeDir > 0) { fadeDir = -1; if (nextZone >= LEVEL1.zones.length) victory(); else if (nextZone >= 0) { enterZone(nextZone); } nextZone = -1; } else if (fade <= 0 && fadeDir < 0) fadeDir = 0; }
    if (winT > 0 && P.state === 'free' && P.z <= 0) { P.state = 'victory'; P.t = 0; P.inv = 9; P.vx = 0; }
    if (winT > 0) { winT -= dt; if (winT <= 0) { fadeDir = 1; nextZone = 99; } }
    // the camera only ever moves on, as in the original
    if (lockX !== null) camX += (lockX - camX) * Math.min(1, dt * 6); else { const tx = clamp(P.x - VWZ * .4, 0, zone.len - VWZ); if (tx > camX) { const gap = tx - camX; camX += Math.min(gap, Math.max(gap * dt * 5, 420 * dt)); } }   // exactly as before while he walks or runs (he stays a third of the way in); only a big gap (a fight's lock letting go) is glided across   // glides after him (it used to jump the whole way at once when a fight's lock let go)
  }
}

// ---------- drawing ----------
// (the backdrop is js/world.js: Env.drawBack / Env.drawFront)
// which of Corwin's frames is showing: every state maps its own progress onto the 8 frames of its action
const pf = (p, n) => clamp(Math.floor(clamp(p, 0, 1) * n), 0, n - 1);
// a flurry (Starfall Flurry, Thousand Needles) used to stretch one slash over its whole length, so he looked frozen while the hits rang out.
// Now the live window replays Corwin's real cuts back to back: the light cut and the return cut, alternating, each over a short cycle,
// frames and streak both read from the art's own times so they stay in step. Returns [clip, frame, streak ms] or null outside the window.
let flurryT = -1;
function flurryPose() {
  const m = P.move; if (!m || !m.flurry || m.loopT) return null;
  const u = P.t - m.h[0] * m.dur; if (u < 0 || P.t > m.h[1] * m.dur) return null;
  const cyc = m.cycle || .15, i = Math.floor(u / cyc), ph = (u - i * cyc) / cyc, clip = i % 2 ? 'attack_light2' : 'attack_light', r = clip === 'attack_light' ? [2, 6] : [1, 5];
  if (!Sprites.count('corwin', clip)) return null;
  const [a, b] = Sprites.spanMs('corwin', clip, r[0], r[1]), T = a + ph * (b - a);
  return [clip, Sprites.frameAtMs('corwin', clip, T), T];
}
// bare-handed: the weaponless reaction art (the Reactions pack): hurt, knockdown, get up, KO, dodge, victory, jump and run. The sword's frames show a sword, so Fists never use them.
const FD_T = .95;   // a Fists knockdown: the art knocks him down in 420 ms, he lies a moment, then gets up in 640 ms (the sword's is .7)
function fistsReaction() {
  const ms = (c, t) => ['f_' + c, Sprites.frameAtMs('corwin', 'f_' + c, t)];
  switch (P.state) {
    case 'hurt': return P.knocked ? ['f_udown', pf(1 - P.t / P.hurtT0, 4)] : ['f_uhurt', pf(1 - P.t / P.hurtT0, 4)];   // knocked: launch, airborne, falling, impact (frames 1-4 of the knockdown)
    case 'down': { const el = (FD_T - P.t) * 1000, up = FD_T * 1000 - 640; return el < 70 ? ['f_udown', 4] : el < up ? ['f_udown', 5] : ms('ugetup', el - up); }
    case 'dead': return ms('uko', (1.6 - P.t) * 1000);
    case 'dodge': return ms('udodge', (.28 - P.t) * 1000);
    case 'victory': return ms('uvictory', P.t * 1000);
    case 'free':
      if (P.z > 0 || P.vz > 0) return ['f_ujump', clamp(1 + Math.round((JUMP - P.vz) / (2 * JUMP) * 4), 1, 5)];   // takeoff, rise, apex, fall
      if (P.landT > 0) return ['f_ujump', 6];
      if (P.running && (input.mx || input.my)) return ['f_urun', Sprites.frameAt('corwin', 'f_urun', P.animT)];
  }
  return null;
}
// the weapons from the pack (Great Sword, Hammer, Bowstaff) bring their own idle, walk, run, jump, dodge, hurt, knockdown, get up, KO and victory: the weapon is painted into every frame
function kitClip(pre) {
  const c = (n) => pre + '_' + n, ms = (n, t) => [c(n), Sprites.frameAtMs('corwin', c(n), t)];
  if (!Sprites.count('corwin', c('idle'))) return null;
  switch (P.state) {
    case 'hurt': return P.knocked ? [c('down'), pf(1 - P.t / P.hurtT0, 4)] : [c('hurt'), pf(1 - P.t / P.hurtT0, 4)];
    case 'down': { const el = (FD_T - P.t) * 1000, up = FD_T * 1000 - 640; return el < 70 ? [c('down'), 4] : el < up ? [c('down'), 5] : ms('getup', el - up); }
    case 'dead': return ms('ko', (1.6 - P.t) * 1000);
    case 'dodge': return ms('dodge', (.28 - P.t) * 1000);
    case 'victory': return ms('victory', P.t * 1000);
    case 'free':
      if (P.z > 0 || P.vz > 0) return [c('jump'), clamp(1 + Math.floor(clamp((JUMP - P.vz) / (2 * JUMP), 0, 1) * 6), 1, 6)];
      if (P.landT > 0) return [c('jump'), 7];
      if (input.mx || input.my) return P.running ? [c('run'), Sprites.frameAt('corwin', c('run'), P.animT)] : [c('walk'), Sprites.frameAt('corwin', c('walk'), P.animT)];
      return [c('idle'), Sprites.frameAt('corwin', c('idle'), P.animT)];
  }
  return null;
}
function playerClip() {
  if (P.w === 'fists') { const r = fistsReaction(); if (r) return r; }
  else { const kk = weaponNow().kit; if (kk) { const r = kitClip(kk); if (r) return r; } }
  const m = P.move;
  flurryT = -1;
  switch (P.state) {
    case 'atk': { const f = flurryPose(); if (f) { flurryT = f[2]; return [f[0], f[1]]; }
      if (m.loopT) { const L = m.loopT, t = P.t * 1000; return [m.loop.clip, Sprites.frameAtMs('corwin', m.loop.clip, t < L.st ? t : t < L.st + L.cyc * m.loop.cycles ? L.st + (t - L.st) % L.cyc : L.st + L.cyc + (t - L.st - L.cyc * m.loop.cycles))]; }   // start-up, the looped poses, recovery
      if (m.dive && m.diveHold !== undefined && P.diveGo && P.z > 0) return [m.clip, Math.min(m.diveHold, Sprites.frameAtMs('corwin', m.clip, P.t * 1000))]; } return [m.clip, m.timedBy ? Sprites.frameAtMs('corwin', m.clip, P.t * 1000 * (m.rate || 1)) : Sprites.strikeFrame('corwin', m.clip, P.t / m.dur, m.h)];   // timed: the art's own frame times; otherwise stretched
    case 'parry': return ['parry', Sprites.frameAtMs('corwin', 'parry', P.t * 1000)];
    case 'pwait': return ['parry', 1];
    case 'dodge': return ['dodge', pf(1 - P.t / .28, 8)];
    case 'hurt': return ['hurt', pf(1 - P.t / (P.hurtT0 || .3), 8)];
    case 'down': { const e = .7 - P.t; return e < .26 ? ['down', 0] : ['getup', Sprites.frameAtMs('corwin', 'getup', (e - .26) * 1000)]; }   // lies a moment, then gets up on the art's own timing
    case 'victory': return ['victory', Sprites.frameAtMs('corwin', 'victory', P.t * 1000)];
    case 'dead': return ['ko', pf((1.6 - P.t) / .88, 8)];                                                          // holds the last frame
    default:
      if (P.z > 0 || P.vz > 0) return ['jump', clamp(2 + Math.floor((JUMP - P.vz) / (2 * JUMP) * 5), 2, 6)];       // rise, apex, fall
      if (P.landT > 0) return ['jump', 7];
      if (P.w === 'rapier' && P.running && (input.mx || input.my) && Sprites.has('corwin')) return ['f_rrun', Sprites.frameAt('corwin', 'f_rrun', P.animT)];   // the rapier-in-hand run (from the reactions pack)
      { const sfx = P.armed ? '' : '_sheathed';     // same animT either way, so the stride carries on when he draws or sheathes
        if (P.running && (input.mx || input.my)) return ['run' + sfx, Sprites.frameAt('corwin', 'run' + sfx, P.animT)];
        if (input.mx || input.my) return ['walk' + sfx, Sprites.frameAt('corwin', 'walk' + sfx, P.animT)];
        return ['idle' + sfx, Sprites.frameAt('corwin', 'idle' + sfx, P.animT)]; }
  }
}
function enemyClip(e) {
  const A = ART[e.type].clips;
  const want = { idle: e.def.move === 'hop' && e.z > 0 ? 'hop' : (Math.abs(e.vx) > 8 || e.walkT > 0 ? 'walk' : 'idle'), enter: e.enterKind === 'intro' ? 'emerge' : e.enterKind === 'back' || e.enterKind === 'hide' ? 'walk' : 'idle', wind: 'wind', atk: A[planClip(e)] ? planClip(e) : A.attack ? 'attack' : 'attack', recover: 'idle', hurt: 'hurt', air: 'hurt', down: 'down', dead: 'ko', roar: 'roar', phase: 'phase' }[e.state] || 'idle';
  if (e.boss && e.dead && Sprites.count(e.type, 'ko') > 0) return 'ko';   // Old Mossback: his own fall, held on the last frame
  if (e.state === 'wind' && e.plan && e.plan.leap && MB2() && A.leap) return 'leap';
  if (e.boss && e.state === 'phase' && MB2() && A.enrage) return (e.art || 1) < e.phase ? 'phase' : 'enrage';   // 2.0: the convulsion on the old painting, then (once the new one is in) he paws the ground
  if (e.state === 'wind' && e.plan && e.plan.windClip && A[e.plan.windClip]) return e.plan.windClip;   // the Gale's wind-up is the sac filling
  if ((e.state === 'air' || e.dead) && Sprites.count(e.type, 'down') > 0) return 'down';   // thrown or killed: the fall art (it falls on its back; the 'ko' sheet falls face first, so it is only for foes with no fall art)
  if (e.plan && e.plan.hide) { if (e.state === 'wind') return 'submerge'; if (e.state === 'atk') return 'emerge'; }   // new art: sinks in, comes up under the player
  return want;
}
// a cast shadow: the sun is up and to the left, so it falls to the lower right, long and soft at its edge with a dark core tucked under the feet; it thins and spreads as the body rises
function drawShadow(x, y, w, h = 0) {
  const k = 1 + h / 90, a = Math.max(.16, .72 - h / 260);
  g.save(); g.translate(x + w * .32 * k, y + 1); g.scale(1, .34);
  const sw = w * k, gr = g.createRadialGradient(-w * .3, 0, 0, 0, 0, sw * 1.55); gr.addColorStop(0, `rgba(8,6,16,${a})`); gr.addColorStop(.5, `rgba(10,8,20,${a * .6})`); gr.addColorStop(1, 'rgba(10,8,20,0)');
  g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, sw * 1.55, sw * 1.55, 0, 0, TAU); g.fill();
  g.restore();
  g.save(); g.translate(x, y); g.scale(1, .28); const c = g.createRadialGradient(0, 0, 0, 0, 0, w * .85); c.addColorStop(0, `rgba(4,3,10,${Math.min(.75, a * 1.5)})`); c.addColorStop(1, 'rgba(4,3,10,0)'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, w * .85, 0, TAU); g.fill(); g.restore();   // the dark core right under him
}
function drawDashFx() {
  for (const d of capeGhosts) { const k = d.t / d.max; Sprites.draw(g, 'corwin', d.clip, d.fi, d.x, d.y - d.z, { flip: d.facing < 0, scale: d.scale, flash: .85, flashCol: '8,6,12', alpha: d.a * k, noLight: 1 }); }
  for (const d of dashGhosts) { const k = d.t / d.max; Sprites.draw(g, 'corwin', d.clip, d.fi, d.x, d.y - d.z, { flip: d.facing < 0, scale: d.scale, flash: d.pale ? .55 : .85, flashCol: d.pale ? '120,124,140' : '8,6,12', alpha: d.a * k, noLight: 1 }); }
  for (const s of dashStreaks) { const k = s.t / s.max, x0 = s.x - s.dir * (1 - k) * 18; g.save(); g.globalAlpha = .55 * k; g.strokeStyle = '#2A2630'; g.lineWidth = 1.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x0, s.y - s.z); g.lineTo(x0 - s.dir * s.len * (.5 + .5 * k), s.y - s.z); g.stroke(); g.restore(); }
}
function drawPlayer(sx, sy) {
  if (!Number.isFinite(sx) || !Number.isFinite(sy)) return;
  const [clip, fi] = playerClip(); drawShadow(sx, sy, 20 * P.shrink, Math.max(0, P.z));
  const blink = P.inv > 0 && P.state !== 'dead' && P.state !== 'dodge' && P.state !== 'pwait' && P.state !== 'parry' && Math.floor(clock * 20) % 2 === 0;
  const mv = P.state === 'atk' && P.move && P.move.reach ? P.move : null, ra = mv ? reachAt(mv, P.t) : null, ox = ra ? P.facing * mv.reach.sc * ra.drawX * P.shrink : 0, oy = ra ? mv.reach.sc * ra.drawY * P.shrink : 0;   // the sprite alone is nudged (drawX); the body and its hit box are not
  const ok = Sprites.draw(g, 'corwin', clip, fi, sx + ox, sy - P.z + oy, { flip: P.facing < 0, scale: P.shrink, flash: P.flash > 0 ? .8 : 0, alpha: blink ? .55 : 1, air: P.z / 12 });
  if (!ok) Sprites.greybox(g, sx, sy - P.z, 12 * P.shrink, 62 * P.shrink, 'Corwin', clip, '#E8D8A8');
  // the supplied sword streak (js/fx.js) rides on the two ground sword clips, in the sprite's own pixel space; it keys off the move's elapsed time, which stands still in hit stop
  if (ok && P.state === 'atk' && typeof swordFX === 'function' && /^(attack_(light[23]?|heavy)|flourish)$/.test(clip)) {
    g.save(); g.translate(sx, sy - P.z); g.scale((P.facing < 0 ? -1 : 1) * ART.corwin.scale * P.shrink, ART.corwin.scale * P.shrink); swordFX(g, (clip === 'attack_light' ? 'light' : clip === 'attack_light2' ? 'return cut' : clip === 'attack_light3' ? 'spin finish' : clip === 'flourish' ? 'spin flourish' : 'heavy'), flurryT >= 0 ? flurryT : P.t * 1000 * (P.move.rate || 1)); g.restore();
  }
  if (debug) { g.fillStyle = '#FFE08A'; g.font = '8px monospace'; g.textAlign = 'center'; g.fillText(`${clip}#${fi}`, sx, sy - P.z - 80); if (P.state === 'atk' && P.t / P.move.dur >= P.move.h[0] && P.t / P.move.dur <= P.move.h[1]) { g.strokeStyle = '#ff4466'; const x0 = P.move.around ? sx - P.move.x1 : sx; g.strokeRect(P.move.around ? x0 : (P.facing > 0 ? sx : sx - P.move.x1), sy - P.z - 40, P.move.around ? P.move.x1 * 2 : P.move.x1, 40); } }
}
// Old Mossback's own effects, drawn on him in his own space: the sac glow filling for the Gale (with the gust's warning on the ground), the aura of a phase change
function bossOverlays(e) {
  const S = BOSS_SCALE, f = e.facing < 0 ? -1 : 1;
  if (e.state === 'wind' && e.plan && (e.plan.gale || e.plan.spit || e.plan.roar)) {
    const k = clamp(e.t / e.windT, 0, 1);
    BossFX.draw(g, 'sac_glow', BossFX.frameAt('sac_glow', clock, true), MB2() ? f * -2 * S : f * 136 * S, (MB2() ? -156 : -135) * S, 0, { anchor: 'mid', scale: MB2() ? .2 + k * .3 : .3 + k * .5, add: 1, alpha: MB2() ? .25 + .4 * k : .3 + .45 * k });
    if (e.plan.gale) BossFX.loop(g, 'gale_tell', clock, f * (e.hw + 150), 2, 0, { flip: f < 0, alpha: .35 + .5 * k * (.7 + .3 * Math.sin(clock * 14)) });
  }
  if (e.state === 'wind' && e.plan && e.plan.bramble) {   // the ground cracks in rings round him, leaving the gap unbroken
    const k = clamp(e.t / e.windT, 0, 1); if (e.bgap === undefined) e.bgap = Math.atan2((P.y - e.y) * 2.2, P.x - e.x) + rand(-1.2, 1.2);
    g.strokeStyle = `rgba(150,200,100,${.3 + .5 * k})`; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const r = (hwOf(e) + 40 + i * 55) * (.6 + .4 * k); g.beginPath(); g.ellipse(0, 0, r, r / 2.2, 0, e.bgap + .45, e.bgap + TAU - .45); g.stroke(); }
    BossFX.loop(g, 'root_tell', clock, 0, 0, 0, { w: (hwOf(e) + 60) * 2.4, anchor: 'mid', alpha: .4 + .5 * k });
  }
  if (e.auraT > 0) { const k = e.auraT / 1.4; BossFX.loop(g, e.auraPh === 3 ? 'violet aura' : 'amber aura', 1.4 - e.auraT, 0, -hhOf(e) * .45, 0, { anchor: 'mid', scale: 1.5, add: 1, alpha: Math.min(1, k * 2) * .9 }); }
}
// the three ways a heavy weapon leaves a body (all drawn from the foe's own idle drawing, so every kind of foe has one):
// halve = cut across the middle (the upper half is thrown off, the legs fall the other way), smush = flattened into the street with the cracks spreading, bend = folded over at the waist
function drawCorpse(e, sx, sy) {
  const T = Math.max(0, e.t), dir = e.cdir || 1, hh = hhOf(e), cut = -hh * .52, ease = (u) => 1 - Math.pow(1 - clamp(u, 0, 1), 3);
  const o = { flip: e.facing < 0, scale: e.shrink }, part = (top, fn) => { g.save(); g.beginPath(); if (top) g.rect(-200, -400, 400, 400 + cut); else g.rect(-200, cut, 400, 400); g.clip(); fn(); g.restore(); };
  const draw = (extra) => Sprites.draw(g, e.type, 'idle', 0, 0, 0, Object.assign({}, o, extra));
  g.save(); g.translate(sx + (T < .12 ? rand(-2, 2) : 0), sy - e.z);
  if (e.corpse === 'smush') {
    const u = ease(T / .16), sq = 1 - .91 * u, wx = 1 + .75 * u;
    // the cracks, spreading out over the street
    g.save(); g.scale(1, .32); g.strokeStyle = 'rgba(30,22,16,.55)'; g.lineWidth = 1.4; const R = (hwOf(e) + 14) * (.6 + .9 * u), seed = Math.abs(Math.floor(e.x * 7 + e.y * 3));
    for (let i = 0; i < 9; i++) { const a = i / 9 * TAU + (seed % 7) * .3, r1 = R * (.55 + ((seed >> i) & 3) * .12); g.beginPath(); g.moveTo(Math.cos(a) * hwOf(e) * .6, Math.sin(a) * hwOf(e) * .6); g.lineTo(Math.cos(a + .12) * r1 * .6, Math.sin(a + .12) * r1 * .6); g.lineTo(Math.cos(a - .08) * r1, Math.sin(a - .08) * r1); g.stroke(); }
    g.fillStyle = 'rgba(25,18,12,.28)'; g.beginPath(); g.ellipse(0, 0, R * .8, R * .8, 0, 0, TAU); g.fill(); g.restore();
    g.scale(wx, 1); draw({ squash: sq });
  } else if (e.corpse === 'halve') {
    // a limb cut off: the cut-away part (a head, a forward arm or a back leg) is thrown clear and tumbles; the rest of him topples and lies where he stood
    const hw = hwOf(e), f = e.facing < 0 ? -1 : 1, part = e.cut || 'arm';
    const R = part === 'head' ? [-hw * 1.4, -hh * 1.4, hw * 1.4, -hh * .8] : part === 'arm' ? [Math.min(f * hw * .15, f * hw * 1.9), -hh * .78, Math.max(f * hw * .15, f * hw * 1.9), -hh * .36] : [Math.min(-f * hw, f * hw * .1), -hh * .5, Math.max(-f * hw, f * hw * .1), 2];
    const rect = (x0, y0, x1, y1) => g.rect(x0, y0, x1 - x0, y1 - y0);
    g.save(); g.translate(0, 0); g.rotate(-dir * (part === 'leg' ? 1.2 : 1.5) * ease(T / .55));   // the body: everything but the cut part
    g.beginPath(); rect(-300, -600, 600, 800); rect(R[0], R[1], R[2], R[3]); g.clip('evenodd'); draw(); g.restore();
    const cx = (R[0] + R[2]) / 2, cyy = (R[1] + R[3]) / 2, rad = Math.max(5, Math.min(R[2] - R[0], R[3] - R[1]) * .45), u = ease(T / .6);
    // the cut part as a small physical body: thrown with the blow's push, gravity, bounces on the street, sliding to a stop
    let L = e.limb; if (!L) L = e.limb = { vx: dir * 150, vy: -170, w: dir * 7, X: null, tt: 0 };
    if (L.X === null) { L.X = cx; L.Y = cyy - (e.lz0 || 0); L.a = 0; }
    for (let n = 0; L.tt < Math.min(T, 4) && n < 600; n++) {
      const h = 1 / 120; L.tt += h; L.vy += 900 * h; L.X += L.vx * h; L.Y += L.vy * h; L.a += L.w * h;
      if (L.Y > -rad) { L.hit = true; L.Y = -rad; if (L.vy > 60) L.vy = -L.vy * .38; else L.vy = 0; L.vx *= .86; L.w *= .8; if (Math.abs(L.vx) < 8) L.vx = 0; if (Math.abs(L.w) < .3) L.w = 0; }
      if (L.hit && L.Y >= -rad - .5) { const tall = R[3] - R[1] > R[2] - R[0], tgt = tall ? Math.round((L.a - Math.PI / 2) / Math.PI) * Math.PI + Math.PI / 2 : Math.round(L.a / Math.PI) * Math.PI; L.a += (tgt - L.a) * Math.min(1, 7 * h); L.w *= .96; }   // on the street it rolls over to lie flat
    }
    g.save(); g.translate((e.lx0 === undefined ? e.x : e.lx0) - e.x, e.z + (e.ly0 === undefined ? e.y : e.ly0) - e.y); g.translate(L.X, L.Y); g.rotate(L.a);   // thrown off, tumbling and bouncing (in the street's own frame: the body flying on does not carry it)
    g.translate(-cx, -cyy); g.beginPath(); rect(R[0], R[1], R[2], R[3]); g.clip(); draw(); g.restore();
    if (T < .35) { g.fillStyle = `rgba(160,24,40,${.8 - T * 2})`; g.beginPath(); g.arc(cx * (1 - u), cyy * (1 - u), 6 * (1 - T * 2), 0, TAU); g.fill(); }
  } else {   // bend
    const u = ease(T / .35);
    g.save(); g.scale(1, 1 - .18 * u); part(false, () => draw()); g.restore();
    g.save(); g.translate(0, cut * (1 - .18 * u)); g.rotate(dir * 2.6 * u); g.translate(0, -cut); part(true, () => draw()); g.restore();
  }
  g.restore();
  return true;
}
// birds roosting in the intro tree: perched on the crown and a bare branch while it stands in the water; when it starts to tremble they startle off, one after another, and fly away over the arena (drawn in code)
const BIRD_SPOTS = [[540, 22], [640, 48], [460, 72], [760, 98], [360, 135], [865, 150], [300, 218], [950, 250]];   // where they perch, in pixels of the crown picture
function drawBird(b) {
  const fly = b.st === 'fly', col = b.col, belly = b.belly, f = Math.sin(b.flap * 1);
  g.save(); g.translate(b.x, b.y); g.scale(b.dir * b.size * 1.5, b.size * 1.5);
  if (fly) g.rotate(-.18 + Math.sin(b.flap * .5) * .05);
  g.fillStyle = col; g.strokeStyle = 'rgba(10,8,14,.7)'; g.lineWidth = .5; g.lineJoin = 'round';
  if (fly) {   // wings beat up and down, behind and in front of the body
    const w = f * .95; g.beginPath(); g.moveTo(-1, -1); g.quadraticCurveTo(-3 - Math.cos(w) * 4, -1 - Math.sin(w) * 8, -7 * Math.cos(w * .5), -2 - Math.sin(w) * 9); g.quadraticCurveTo(-1, -2, 1, -1); g.fill(); g.stroke();
  } else { g.strokeStyle = '#4A3A2A'; g.lineWidth = .6; g.beginPath(); g.moveTo(-.8, -1.5); g.lineTo(-.8, 0); g.moveTo(1, -1.5); g.lineTo(1, 0); g.stroke(); g.strokeStyle = 'rgba(10,8,14,.7)'; g.lineWidth = .5; }
  const tilt = fly ? 0 : Math.sin(b.bob * 3) * .05;
  g.save(); g.rotate(tilt); g.beginPath(); g.moveTo(-3.6, -2.6); g.lineTo(-8.6, -1.2 + (fly ? 1 : -.2)); g.lineTo(-8, -3.4); g.lineTo(-3.4, -4); g.closePath(); g.fill(); g.stroke();   // tail
  g.beginPath(); g.ellipse(0, -3.6, 4.6, 3.1, 0, 0, TAU); g.fill(); g.stroke(); g.fillStyle = belly; g.beginPath(); g.ellipse(.6, -2.6, 3.2, 1.7, 0, 0, TAU); g.fill();
  const hy = fly ? -5.4 : -6.2 + (Math.sin(b.bob * 5) > .85 ? 1.2 : 0), hx = fly ? 4.6 : 3.6;
  g.fillStyle = col; g.beginPath(); g.arc(hx, hy, 2.3, 0, TAU); g.fill(); g.stroke(); g.fillStyle = '#E8B040'; g.beginPath(); g.moveTo(hx + 1.8, hy - .7); g.lineTo(hx + 4.4, hy + .1); g.lineTo(hx + 1.8, hy + .8); g.fill();
  g.fillStyle = '#fff'; g.fillRect(hx + .5, hy - 1, .8, .8); g.restore();
  if (fly) { const w = Math.sin(b.flap * 1 + .6) * .95; g.fillStyle = col; g.beginPath(); g.moveTo(0, -4); g.quadraticCurveTo(-1 - Math.cos(w) * 3, -4 - Math.sin(w) * 8, -5 * Math.cos(w * .5), -5 - Math.sin(w) * 9); g.quadraticCurveTo(0, -3.4, 2, -3.6); g.fill(); g.stroke(); }
  g.restore();
}
function drawBirds(e) {
  if (!e.birds && !e.birdsDone && e.type === 'mossback' && e.enterKind === 'intro' && e.crownGeo) { const k = ART.mossback.scale / .72; e.birdClock = clock; e.birds = BIRD_SPOTS.slice(0, 7 + (Math.random() < .5 ? 1 : 0)).map(([dx, dy]) => ({ ix: dx, iy: dy, x: e.x, y: e.y, dir: Math.random() < .5 ? -1 : 1, st: 'perch', delay: rand(0, .6), bob: rand(0, 6), size: rand(.9, 1.15), col: pick(['#2C2C3A', '#2C2C3A', '#3A5A7A', '#6A4A3A']), belly: pick(['#8A8AA0', '#D8C8A8', '#B87A5A']), vx: 0, vy: 0, t: 0, flap: rand(0, 6) })); }
  if (!e.birds) return;
  const dt = clamp(clock - e.birdClock, 0, .05); e.birdClock = clock;
  for (const b of e.birds) {
    b.bob += dt;
    if (b.st === 'perch' && e.crownGeo) { const [qx, qy] = crownPoint(e.crownGeo, b.ix, b.iy); b.x = qx; b.y = qy; }   // perched on the leaves, rocking with them
    if (b.st === 'perch' && e.introGo && e.tremT > .04 + b.delay) { b.st = 'fly'; b.dir = b.x < e.x ? -1 : 1; b.vx = b.dir * rand(70, 140) + rand(-20, 20); b.vy = -rand(130, 210); sfx('whoosh'); }
    if (b.st === 'fly') { b.t += dt; b.flap += dt * 38; b.vy = Math.max(-230, b.vy - 70 * dt); b.vx += b.dir * 50 * dt; b.x += b.vx * dt; b.y += b.vy * dt + Math.sin(b.t * 5) * .3; }
  }
  e.birds = e.birds.filter((b) => b.t < 3.4); if (!e.birds.length) { e.birds = null; e.birdsDone = true; return; }
  for (const b of e.birds) { if (b.st === 'fly') g.globalAlpha = clamp(1 - (b.t - 2.6) / .8, 0, 1); drawBird(b); g.globalAlpha = 1; }
}
// the archer's warning shot: an arrow arcs in from the edge and thuds into the ground by the player's feet, stands there quivering, and fades; he follows it in
function drawEntryArrow(a) {
  const T = clock - a.t0, F = .38, u = Math.min(1, T / F), x = a.x0 + (a.x1 - a.x0) * u, y = a.y0 + (a.y1 - a.y0) * u * u, dir = sgn(a.x1 - a.x0);
  if (u >= 1 && !a.landed) { a.landed = true; dustAt(a.x1, a.y1, 5, .9); sfx('land', 'archer', 0); shake = Math.max(shake, 1.5); }
  g.save(); g.globalAlpha = T > 2.3 ? Math.max(0, 1 - (T - 2.3) / .7) : 1; g.lineCap = 'round';
  if (u < 1) { const ang = Math.atan2(a.y1 - a.y0, (a.x1 - a.x0) * 1) * .5 + (dir < 0 ? Math.PI : 0) * 0; g.translate(x, y); g.rotate(Math.atan2(2 * u * (a.y1 - a.y0), a.x1 - a.x0)); g.strokeStyle = '#8A6A44'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-20, 0); g.lineTo(6, 0); g.stroke(); g.fillStyle = '#C8CCD0'; g.beginPath(); g.moveTo(6, -2.4); g.lineTo(12, 0); g.lineTo(6, 2.4); g.fill(); g.strokeStyle = '#B8303A'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(-20, -2); g.lineTo(-16, 0); g.lineTo(-20, 2); g.stroke(); }
  else { const q = Math.sin(T * 60) * Math.max(0, 1 - (T - F) * 3) * .06, lean = -.25 * dir + q; g.translate(a.x1, a.y1 + 1); g.rotate(lean); g.strokeStyle = '#8A6A44'; g.lineWidth = 1.8; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -34); g.stroke(); g.strokeStyle = '#B8303A'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -34); g.lineTo(-3, -40); g.moveTo(0, -34); g.lineTo(3, -40); g.moveTo(0, -37); g.lineTo(-3, -43); g.moveTo(0, -37); g.lineTo(3, -43); g.stroke(); }
  g.restore();
}
const crownImg = new Image(); crownImg.src = 'art/mossback_crown.webp';
const CROWN = { cx: 650, wl: 585, s: .4 }, CROWN_CELL = 40;   // the high-res crown of his shell: the image x of the trunk, the image row of the waterline, and its size in world units per image pixel
let crownCells = null;
crownImg.onload = () => {   // which 40px cells of the image have anything in them (so a frame does not draw the empty ones)
  const c = document.createElement('canvas'); c.width = crownImg.naturalWidth; c.height = crownImg.naturalHeight; const x = c.getContext('2d'); x.drawImage(crownImg, 0, 0); crownCells = [];
  for (let r = 0; r * CROWN_CELL < c.height; r++) for (let q = 0; q * CROWN_CELL < c.width; q++) { const d = x.getImageData(q * CROWN_CELL, r * CROWN_CELL, CROWN_CELL, CROWN_CELL).data; let any = false; for (let i = 3; i < d.length; i += 16) if (d[i] > 8) { any = true; break; } if (any) crownCells.push([q * CROWN_CELL, r * CROWN_CELL]); }
};
function crownSway(ix, iy, T) {   // a breeze through the leaves: the canopy sways, the trunk hardly; below the waterline the picture wavers like something seen through water
  const w = Math.pow(Math.max(0, (560 - iy) / 560), 1.2), a = 7 * w;
  let dx = a * (Math.sin(T * 1.15 + ix * .006 + iy * .004) + .45 * Math.sin(T * 2.3 + ix * .012 - iy * .006)), dy = a * .25 * Math.sin(T * 1.7 + ix * .008);
  if (iy > 470) dx += Math.sin(T * 2.2 + iy * .06) * 2.6 * Math.min(1, (iy - 470) / 120);
  return [dx, dy];
}
function crownPoint(geo, ix, iy) {   // where a point of the crown picture is in the world now (swaying, and carried round with his tremor)
  const [dx, dy] = crownSway(ix, iy, geo.T), px = geo.sx + (ix + dx - CROWN.cx) * geo.cs, py = geo.sy - geo.D - CROWN.wl * geo.cs + (iy + dy) * geo.cs, ox = px - geo.sx, oy = py - geo.sy, c = Math.cos(geo.wob), n = Math.sin(geo.wob);
  return [geo.sx + ox * c - oy * n, geo.sy + geo.D + ox * n + oy * c];
}
function drawCrown(geo) {
  if (!crownImg.complete || !crownImg.naturalWidth || !crownCells) return false;
  const { sx, sy, cs, D, T } = geo, S = CROWN_CELL;
  for (const [ix, iy] of crownCells) {
    const mx = ix + S / 2, my = iy + S / 2, [dx, dy] = crownSway(mx, my, T), u = clamp((my - 420) / 190, 0, 1), al = 1 - .94 * u * u * (3 - 2 * u);   // fading out into the water
    if (al < .02) continue;
    g.globalAlpha = al; g.drawImage(crownImg, ix, iy, S, S, sx + (ix + dx - CROWN.cx) * cs, sy - D - CROWN.wl * cs + (iy + dy) * cs, S * cs + .7, S * cs + .7);
  }
  g.globalAlpha = 1; return true;
}
function drawStunStars(e) {   // a broken boss sees stars: a ring of them circles over his head while he is stunned or knocked down
  const hh = hhOf(e), cx = e.x, cy = e.y - e.z - hh * (e.state === 'down' ? .5 : 1.02) - 6, rx = clamp(hwOf(e) * .5, 34, 64), ry = 10, a = clamp(e.stunStar, 0, 1);
  const pts = []; for (let i = 0; i < 5; i++) { const t = clock * 4.2 + i * TAU / 5; pts.push({ x: cx + Math.cos(t) * rx, y: cy + Math.sin(t) * ry, d: Math.sin(t) }); }
  pts.sort((p, q) => p.d - q.d);
  g.save(); g.globalAlpha = a;
  for (const q of pts) {
    const r = 7 + 2.5 * q.d, rot = clock * 5 + q.x;
    g.save(); g.translate(q.x, q.y); g.rotate(rot); g.fillStyle = q.d > 0 ? '#FFE27A' : '#D9B84A'; g.strokeStyle = '#7A5A12'; g.lineWidth = 1.2;
    g.beginPath(); for (let k = 0; k < 10; k++) { const rr = k % 2 ? r * .45 : r, an = k * Math.PI / 5 - Math.PI / 2; g.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); g.restore();
  }
  g.restore();
}
function drawEnemy(e, sx, sy) {
  if (e.hidden && (e.state === 'hunt' || e.enterKind === 'intro')) {   // only the crown of his tree shows, ploughing through the water
    const hh = hhOf(e), intro = e.enterKind === 'intro', IB = intro ? 1.6 : 1, trem = intro && e.introGo ? clamp(e.tremT / .95, 0, 1) : 0, k = e.state === 'hunt' ? e.huntT : e.enterT, wob = intro ? Math.sin(k * 1.4) * .006 + Math.sin(k * 55) * .028 * trem : Math.sin(k * 9) * .035, fi = Math.floor(k * 18) % Math.max(1, Sprites.count(e.type, 'idle'));
    g.save(); g.fillStyle = 'rgba(30,60,70,.28)'; g.beginPath(); g.ellipse(sx, sy, 62, 16, 0, 0, TAU); g.fill();
    g.strokeStyle = `rgba(214,240,246,${e.locked ? .85 : .45})`; g.lineWidth = 2; for (let i = 0; i < 2; i++) { const r = (e.locked ? 40 + (e.huntT * 90 + i * 30) % 60 : 50 + i * 16 + Math.sin(k * 6 + i) * 4); g.beginPath(); g.ellipse(sx, sy, r, r / 2.6, 0, 0, TAU); g.stroke(); }
    if (e.locked) { const R = e.plan.burstAtPlayer, u = clamp(1 - (e.huntDur - e.huntT) / .75, 0, 1); g.strokeStyle = `rgba(255,120,90,${.35 + .5 * u})`; g.lineWidth = 3; g.beginPath(); g.ellipse(sx, sy, R, R / 2.2, 0, 0, TAU); g.stroke(); g.fillStyle = `rgba(255,90,70,${.08 + .12 * u})`; g.fill(); }
    g.beginPath(); g.rect(sx - 300, sy - 700, 600, intro ? 760 : 696); g.clip();
    g.translate(sx, sy + (intro ? 112 * ART.mossback.scale / .56 * IB : hh * 1.12) + (intro ? 0 : Math.sin(k * 7) * 2)); g.rotate(wob); g.translate(-sx, -sy);
    const crownOK = intro && (e.crownGeo = { sx, sy, cs: CROWN.s * IB / 1.6, D: 112 * ART.mossback.scale / .56 * IB, wob, T: clock }) && drawCrown(e.crownGeo);   // (the high-res crown of his shell; a little of the mound shows, going under)
    if (!crownOK) Sprites.draw(g, e.type, 'idle', intro ? 0 : fi, sx, sy, { flip: e.facing < 0, scale: e.shrink * IB });
    g.restore();
    if (intro && !e.introUp && e.crownGeo) for (let i = 0; i < OFFER.length; i++) {   // the offerings hang from the branches on strings, swinging a little (and rattling when he stirs), carried by the breeze that moves the leaves
      const geo = e.crownGeo, o = OFFER[i], q = geo.cs / .4, L = o.len * 1.5 * q, sw = Math.sin(k * 1.7 + i * 1.3) * (.05 + .22 * trem) + Math.sin(k * 40 + i) * .1 * trem + Math.sin(k * 1.15 + o.ix * .006) * .05 + geo.wob, [ax, ay] = crownPoint(geo, o.ix, o.iy);
      g.strokeStyle = 'rgba(70,50,30,.8)'; g.lineWidth = 1; g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + Math.sin(sw) * L, ay + Math.cos(sw) * L); g.stroke();
      drawOffering(o.kind, o.col, ax + Math.sin(sw) * (L + 4 * q), ay + Math.cos(sw) * (L + 4 * q) + 2, -sw, 1.15 * 1.6 * q * .85);
    }
    return;
  }
  if (e.hidden) { if (debug) Sprites.greybox(g, sx, sy, e.hw, 8, e.def.name, 'submerged', '#557'); return; }
  const clip = enemyClip(e), has = Sprites.count(e.type, clip) > 0; drawShadow(sx, sy, hwOf(e) + 4, Math.max(0, e.z));
  if (e.corpse && e.dead && !e.boss && drawCorpse(e, sx, sy)) return;
  const k = e.state === 'wind' ? e.t / e.windT : 0;
  if (e.emerge !== undefined && e.enterKind) {   // coming up out of the ground: a patch of disturbed earth (or a puddle) under him, the body shown only above the floor line
    g.save(); g.fillStyle = e.enterKind === 'puddle' ? 'rgba(110,210,160,.55)' : 'rgba(60,42,28,.7)'; g.beginPath(); g.ellipse(sx, sy, hwOf(e) * (1.1 + .3 * (1 - e.emerge)), 7, 0, 0, TAU); g.fill(); g.restore();
  }
  g.save(); if (e.emerge !== undefined && e.enterKind) { g.beginPath(); g.rect(sx - 300, sy - 800, 600, 800 + 1); g.clip(); } g.translate(sx + (e.jit > 0 ? rand(-3, 3) : 0), sy - e.z + (e.emerge !== undefined && e.enterKind ? e.emerge * hhOf(e) * 1.05 : 0));   // jitters while the hit stop holds; thrown bodies tumble about their middle, squashed by a blow
  { const cy = -hhOf(e) * .5; g.translate(0, cy); g.rotate(e.rotA || 0); g.translate(0, -cy); g.scale(e.sqx || 1, e.sqy || 1); }
  let drew = false;
  if (has) { const n = Sprites.count(e.type, clip), mbLeap = e.boss && MB2() && clip === 'leap' && e.plan, mbPh = e.boss && MB2() && e.state === 'phase', fi = mbLeap ? (e.state === 'wind' ? Math.min(1, Math.floor(k * 2)) : (() => { const LT = e.plan.live * .9; return e.t < LT ? 2 + Math.min(3, Math.floor(e.t / LT * 4)) : e.t < LT + .12 ? 6 : 7; })()) : mbPh ? (clip === 'phase' ? Math.min(n - 1, Math.floor(e.t * 18)) : Sprites.frameAt(e.type, clip, e.animT)) : e.enterKind === 'intro' ? Math.min(n - 1, Math.floor((e.emT || 0) * 18)) : clip === 'down' ? (e.z > 0 || e.vz > 0 ? (e.vz < 0 ? Math.min(1, n - 1) : 0) : (e.t - (e.landAt || 0) < .1 ? Math.min(1, n - 1) : n - 1)) : e.dead ? Math.min(n - 1, e.boss ? Math.floor(e.t * 18) : Math.floor((e.t - (e.landAt || 0)) / .35 * n)) : e.state === 'wind' ? Math.min(n - 1, Math.floor(k * n)) : (e.state === 'roar' || e.state === 'phase') && e.boss ? Math.min(n - 1, Math.floor(e.t / (e.state === 'roar' ? 1.4 : 1.2) * n)) : e.state === 'atk' && ART[e.type].clips[clip] && ART[e.type].clips[clip].loop ? Sprites.frameAt(e.type, clip, e.t) : e.state === 'atk' || e.state === 'hurt' || e.state === 'dead' ? Math.min(n - 1, Math.floor(e.t / (e.state === 'atk' && e.timed ? e.timed.dur : .35) * n)) : Sprites.frameAt(e.type, clip, e.animT);
    drew = Sprites.draw(g, e.type, clip, fi, 0, 0, { flip: e.facing < 0, scale: e.shrink * (e.enterKind === 'back' ? .86 + .14 * e.enterA : 1), flash: e.flash > 0 ? .8 : 0, alpha: e.enterKind ? e.enterA : 1 }); }
  if (e.boss && drew) bossOverlays(e);
  if (!drew) {
    const col = { wind: '#F0B050', atk: '#E8546A', hurt: '#fff', air: '#fff', down: '#88a', dead: '#666', roar: '#F0B050', phase: '#F0B050' }[e.state] || '#9fc4d8';
        Sprites.greybox(g, 0, 0, hwOf(e), hhOf(e) * (e.state === 'down' || e.state === 'dead' ? .4 : 1), e.def.name, e.state + (e.planName && (e.state === 'wind' || e.state === 'atk') ? ':' + e.planName : ''), e.flash > 0 ? '#fff' : col);
    if (e.facing) { g.fillStyle = col; g.fillRect(e.facing * hwOf(e) - 1, -hhOf(e) * .7, 2, 8); }
  }
  g.restore();
  if (!e.boss && !e.dead && e.barT > 0) { const w = 26; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(sx - w / 2, sy - e.z - hhOf(e) - 22, w, 3); g.fillStyle = '#C8485A'; g.fillRect(sx - w / 2, sy - e.z - hhOf(e) - 22, w * Math.max(0, e.hp / e.max), 3); }
}
function render() {
  g.setTransform(K, 0, 0, K, 0, 0); g.clearRect(0, 0, VW, VH); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (dev.on) { devDraw(); return; }
  if (!P) {   // the title screen: the Vale drifting slowly behind the logo, motes in the air
    const tx = 40 + 70 * (1 + Math.sin(clock * .07)); Env.drawBack(g, tx, 'bloom');
    { const dtA = Math.min(.05, Math.max(0, clock - lastClock)); lastClock = clock; try { Env.drawAir(g, clock, tx, dtA); } catch (err) {} }
    return;
  }
  g.save(); if (shake > 0) g.translate(shakeDir * rand(0, shake) * .38 + rand(-shake, shake) * .2, rand(-shake, shake) * .25);   // the shake leans the way the blow went
  if (zoomP > 0) { g.translate(VW / 2, VH); g.scale(1 + zoomP, 1 + zoomP); g.translate(-VW / 2, -VH); }   // a quick punch-in on a big hit
  Env.drawBack(g, camX);   // sky, far, mid, floor: each magnified and scrolled on its own
  g.save(); g.translate(0, VH); g.scale(ZOOM, ZOOM); g.translate(0, -VH);   // zoom in, keeping the bottom of the street where it was
  g.translate(-Math.round(camX), 0); const cx = camX;
  Env.drawDecals(g, scenery, zone, camX);
  // clouds of spores, and the warning rings that mark where a blow will land
  for (const b of bursts) if (b.t < b.at) { if (b.e && b.e.boss) BossFX.loop(g, 'root_tell', clock, b.x, b.y, 0, { w: b.r * 2.6, anchor: 'mid', alpha: .5 + .5 * (b.t / b.at) }); else Env.loopFx(g, 'warning', clock, b.x, b.y, 0, { w: b.r * 2.2, alpha: .55 + .4 * (b.t / b.at), sy: .55 }); }
  drawRings();   // the ripples lie on the floor, under everything standing on it
  // everything standing in the street, back to front
  const list = [];
  for (const p of props) list.push({ y: p.y, f: () => drawProp(p) });
  for (const l of loot) list.push({ y: l.y, f: () => l.kind === 'weapon' ? drawWeaponPickup(l) : Env.pickup(g, l, l.t) });
  for (const h of scenery.hide) if (h.x > camX - 200 && h.x < camX + VWZ + 200) list.push({ y: h.y, f: () => Env.hideDraw(g, h, zone) });
  for (const e of enemies) list.push({ y: e.dead && e.z <= 0 ? e.y - 40 : e.y, f: () => drawEnemy(e, e.x, e.y) });
  for (const e of enemies) if (e.enterKind === 'rope') list.push({ y: e.y + .2, f: () => { const hy = e.y - e.z - hhOf(e) * .92; g.save(); g.strokeStyle = '#7A6240'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(e.x, hy); g.lineTo(e.x + Math.sin(clock * 3) * 2, hy - 700); g.stroke(); g.strokeStyle = 'rgba(40,28,14,.7)'; g.lineWidth = .6; g.stroke(); g.restore(); } });
  for (const e of enemies) if (e.boss && !e.dead && !e.hidden) { e.stunStar = e.state === 'hurt' || (e.state === 'down' && e.t > .25) ? Math.min(1, (e.stunStar || 0) + .12) : Math.max(0, (e.stunStar || 0) - .12); if (e.stunStar > 0) list.push({ y: e.y + 500, f: () => drawStunStars(e) }); }
  for (const e of enemies) if (e.type === 'mossback' && (e.birds || (!e.birdsDone && e.enterKind === 'intro'))) list.push({ y: e.y + 600, f: () => drawBirds(e) });
  entryArrows = entryArrows.filter((a) => clock - a.t0 < 3); for (const a of entryArrows) list.push({ y: a.y1, f: () => drawEntryArrow(a) });
  list.push({ y: P.y - .1, f: drawDashFx });
  list.push({ y: P.y, f: () => drawPlayer(P.x, P.y) });
  for (const it of BossFX.groundItems(g)) list.push(it);   // waves, roots and cracks stand in the street, behind or in front of the bodies by where they lie
  list.sort((a, b) => a.y - b.y); for (const it of list) it.f();
  drawParts(); drawImpacts(); Env.draw(g); BossFX.drawAll(g);
  for (const p of projs) if (p.gale) BossFX.loop(g, 'gale', p.t, p.x, p.y + 2, 0, { flip: p.vx < 0, w: 190, alpha: Math.min(1, (p.life - p.t) * 3) }); else if (p.seed) BossFX.loop(g, 'seed', p.t, p.x, p.y, p.z, { anchor: 'mid', scale: .5, rot: p.t * 8 }); else { const fxn = p.name === 'archer' ? 'arrow' : p.name === 'wisp' ? 'orb' : 'bolt'; Env.loopFx(g, fxn, p.t, p.x, p.y, p.z, { flip: p.vx < 0, w: p.sk && p.sk < 1 ? Env.FX[fxn].w * p.sk : undefined }); }
  g.textAlign = 'center'; for (const f of floats) { g.globalAlpha = 1 - f.t; g.fillStyle = f.col; g.font = `700 ${f.size}px sans-serif`; g.fillText(f.text, f.x, f.y - f.z - f.t * 26); } g.globalAlpha = 1;
  drawFog(); drawOfferFly();
  g.restore();   // back out of the street's zoom
  Env.drawFront(g, camX);
  { const dtA = Math.min(.05, Math.max(0, clock - lastClock)); lastClock = clock; Env.drawAir(g, clock, camX, dtA); }
  g.restore();
  drawScreenFx();
  if (fade > 0) { g.fillStyle = `rgba(0,0,0,${fade})`; g.fillRect(0, 0, VW, VH); }
  if (debug) { g.fillStyle = '#ddd'; g.font = '9px monospace'; g.textAlign = 'left'; g.fillText(`zone ${zoneIdx} wave ${waveIdx}/${zone.waves.length}  x ${Math.round(P.x)}  foes ${enemies.length}  state ${P.state}  seq ${P.seq}`, 6, VH - 6); }
}
// the offerings hung in Old Mossback's branches while he is still "a tree": bells, paper charms, glass orbs, lanterns and ribbons (drawn in code)
const OFFER = [{ dx: -96, dy: -52, kind: 'bell', col: '#E8C25A', len: 8 , ix: 320, iy: 332}, { dx: -70, dy: -90, kind: 'charm', col: '#D8483A', len: 12 , ix: 430, iy: 252}, { dx: -46, dy: -36, kind: 'orb', col: '#7FD6D0', len: 9 , ix: 470, iy: 398}, { dx: -22, dy: -72, kind: 'ribbon', col: '#E0505A', len: 15 , ix: 610, iy: 192},
  { dx: 6, dy: -98, kind: 'bell', col: '#F0D27A', len: 8 , ix: 705, iy: 122}, { dx: 30, dy: -44, kind: 'lantern', col: '#F29A3A', len: 10 , ix: 770, iy: 330}, { dx: 54, dy: -78, kind: 'charm', col: '#F2EEDF', len: 13 , ix: 860, iy: 262}, { dx: 78, dy: -32, kind: 'orb', col: '#C99BF0', len: 8 , ix: 935, iy: 398},
  { dx: 100, dy: -62, kind: 'bell', col: '#E8C25A', len: 9 , ix: 985, iy: 400}, { dx: -4, dy: -24, kind: 'ribbon', col: '#F2EEDF', len: 12 , ix: 555, iy: 296}];
let offerFly = [];
// The offerings are painted once each at high resolution (shaded, lit from the upper left, with a rim light, a specular glint and a little depth) and kept as small sprites;
// drawOffering sets one down, centred, at its place in the world. Still drawn entirely in code (placeholders until there is art).
const OFFER_R = 6, OFFER_W = 30, OFFER_H = 40, offerCache = {};
const hex3 = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const mixc = (a, b, t) => `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(',')})`;
function offeringSprite(kind, col) {
  const key = kind + col; if (offerCache[key]) return offerCache[key];
  const cv = document.createElement('canvas'); cv.width = OFFER_W * OFFER_R; cv.height = OFFER_H * OFFER_R; const c = cv.getContext('2d');
  const base = hex3(col), W = [255, 255, 255], K = [20, 14, 18], lit = mixc(base, W, .5), mid = mixc(base, K, .08), dark = mixc(base, K, .55), deep = mixc(base, K, .8);
  c.scale(OFFER_R, OFFER_R); c.translate(OFFER_W / 2, OFFER_H / 2); c.lineJoin = 'round'; c.lineCap = 'round';
  const lg = (x0, y0, x1, y1, stops) => { const gr = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(([t, v]) => gr.addColorStop(t, v)); return gr; };
  const rg = (x, y, r0, x2, y2, r1, stops) => { const gr = c.createRadialGradient(x, y, r0, x2, y2, r1); stops.forEach(([t, v]) => gr.addColorStop(t, v)); return gr; };
  const soft = (x, y, rx, ry, a) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const gr = c.createRadialGradient(0, 0, 0, 0, 0, rx); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.beginPath(); c.arc(0, 0, rx, 0, TAU); c.fill(); c.restore(); };
  if (kind === 'bell') {   // cast brass: a flared body with a bright left shoulder, a dark lip band, the open mouth, a hanging clapper and patches of green verdigris
    c.strokeStyle = '#3A2A12'; c.lineWidth = .9; c.beginPath(); c.arc(0, -11.2, 1.6, 0, TAU); c.stroke();                         // the loop it hangs by
    c.beginPath(); c.moveTo(-2.6, -9.2); c.bezierCurveTo(-3.2, -11, 3.2, -11, 2.6, -9.2); c.closePath(); c.fillStyle = dark; c.fill();   // the crown
    c.beginPath(); c.moveTo(-2.7, -9.4); c.bezierCurveTo(-3.4, -6, -4.4, -1, -6.6, 5.4); c.quadraticCurveTo(-7.2, 7, -5.6, 7.6); c.lineTo(5.6, 7.6); c.quadraticCurveTo(7.2, 7, 6.6, 5.4); c.bezierCurveTo(4.4, -1, 3.4, -6, 2.7, -9.4); c.closePath();
    c.fillStyle = lg(-7, 0, 7, 0, [[0, deep], [.18, mid], [.34, lit], [.5, mid], [.8, dark], [1, deep]]); c.fill();
    c.strokeStyle = deep; c.lineWidth = .55; c.stroke();
    c.save(); c.clip(); c.fillStyle = 'rgba(80,170,140,.5)'; for (const [x, y, r] of [[3.6, 2.6, 1.3], [-4.2, 5.2, 1.1], [1.6, -5, .8], [4.6, 5.6, .9]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.restore();   // verdigris
    c.fillStyle = lg(0, 4.4, 0, 7.8, [[0, mixc(base, K, .35)], [1, deep]]); c.beginPath(); c.moveTo(-6.4, 4.6); c.lineTo(6.4, 4.6); c.lineTo(6.9, 6.2); c.quadraticCurveTo(7.1, 7.6, 5.6, 7.7); c.lineTo(-5.6, 7.7); c.quadraticCurveTo(-7.1, 7.6, -6.9, 6.2); c.closePath(); c.fill();   // the lip band
    c.strokeStyle = 'rgba(255,250,220,.55)'; c.lineWidth = .35; c.beginPath(); c.moveTo(-6.3, 4.8); c.lineTo(6.2, 4.8); c.stroke();
    c.fillStyle = '#120C0A'; c.beginPath(); c.ellipse(0, 7.7, 5.4, 1.5, 0, 0, Math.PI); c.fill();                          // the open mouth
    c.fillStyle = rg(-.5, 9.2, .2, 0, 9.6, 1.6, [[0, lit], [1, dark]]); c.beginPath(); c.arc(0, 9.6, 1.45, 0, TAU); c.fill();     // the clapper
    c.strokeStyle = 'rgba(255,255,235,.75)'; c.lineWidth = .7; c.beginPath(); c.moveTo(-3.7, -6.2); c.bezierCurveTo(-4.4, -3, -5.2, 0, -5.8, 2.6); c.stroke();   // the glint down the shoulder
  } else if (kind === 'charm') {   // a paper talisman: fibrous paper, an inked border and a brushed glyph, a torn lower edge, a red tie and a tassel
    soft(.6, 1.2, 5.4, 11, .22);
    c.strokeStyle = '#6A4030'; c.lineWidth = .5; c.beginPath(); c.moveTo(0, -17); c.lineTo(0, -12.4); c.stroke();
    const edge = (x) => { c.moveTo(-4.4, -12); c.lineTo(4.4, -12); c.lineTo(4.4, 10); for (let i = 0; i <= 8; i++) c.lineTo(4.4 - i * 1.1, 10 + (i % 2 ? 1.3 : .2) + (i * 7 % 3) * .3); c.lineTo(-4.4, -12); };
    c.beginPath(); edge(); c.fillStyle = lg(-4.4, -12, 4.4, 10, [[0, mixc(hex3('#F6EBD0'), base, .1)], [.55, mixc(hex3('#E6D6B0'), base, .22)], [1, mixc(hex3('#C8B488'), base, .3)]]); c.fill();
    c.strokeStyle = 'rgba(60,40,28,.7)'; c.lineWidth = .35; c.stroke();
    c.strokeStyle = mixc(base, K, .35); c.lineWidth = .55; c.strokeRect(-3.4, -11, 6.8, 19.5);                                      // the inked border
    c.strokeStyle = deep; c.lineWidth = .95; c.beginPath(); c.moveTo(-1.8, -8); c.bezierCurveTo(2.4, -8.6, 2.2, -5, -.6, -4.6); c.bezierCurveTo(2.2, -4.2, 2.6, -.6, -1.2, -.4); c.moveTo(1.4, -9); c.lineTo(1.1, 3.4); c.moveTo(-2, 2.6); c.bezierCurveTo(-.4, 4.8, 1.6, 4.6, 2.2, 3); c.stroke();   // the glyph
    c.fillStyle = base_rgba(base, .9); c.beginPath(); c.arc(0, 6.6, 1.1, 0, TAU); c.fill();                                          // the seal
    c.fillStyle = 'rgba(255,250,230,.35)'; c.fillRect(-4.4, -12, 1.3, 22);                                                           // the lit edge
    c.fillStyle = lg(0, 8, 0, 11, [[0, 'rgba(60,40,20,0)'], [1, 'rgba(60,40,20,.35)']]); c.fillRect(-4.4, 8, 8.8, 3);                // the paper curling away at the foot
    c.strokeStyle = '#B03030'; c.lineWidth = .8; c.beginPath(); c.moveTo(-4, -11); c.lineTo(4, -11); c.stroke(); c.beginPath(); c.moveTo(0, -11); c.lineTo(-1.2, -7.6); c.moveTo(0, -11); c.lineTo(1.2, -7.2); c.stroke();
  } else if (kind === 'orb') {   // a blown-glass bauble: dark at the rim, glowing at its core, the window reflected on its shoulder, a bright caustic below, and a gilded cap
    soft(1, 9.6, 6, 1.6, .25);
    c.fillStyle = rg(1.2, 1.6, .5, 0, 0, 8.6, [[0, mixc(base, W, .35)], [.45, mid], [.82, dark], [1, deep]]); c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill();
    c.save(); c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.clip();
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = .8; c.beginPath(); c.moveTo(-8, 1); c.bezierCurveTo(-3, -5, 3, 6, 8, -1); c.stroke(); c.lineWidth = .5; c.beginPath(); c.moveTo(-8, 3.6); c.bezierCurveTo(-3, -2, 3, 9, 8, 2); c.stroke();   // swirls frozen inside the glass
    c.fillStyle = rg(2.4, 5.6, .2, 2.4, 5.6, 4.6, [[0, mixc(base, W, .75)], [1, 'rgba(255,255,255,0)']]); c.globalAlpha = .75; c.fillRect(-8, -8, 16, 16); c.globalAlpha = 1;    // the light gathered at the bottom
    c.restore();
    c.strokeStyle = 'rgba(0,0,0,.4)'; c.lineWidth = .6; c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.ellipse(-3, -3.6, 2.4, 1.5, -.7, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.beginPath(); c.arc(3.8, 2.4, .7, 0, TAU); c.fill();   // the reflections
    c.fillStyle = lg(-2.6, 0, 2.6, 0, [[0, '#6A4A14'], [.35, '#F2D27A'], [1, '#6A4A14']]); c.beginPath(); c.moveTo(-2.7, -8.8); c.lineTo(2.7, -8.8); c.lineTo(2.1, -6.8); c.lineTo(-2.1, -6.8); c.closePath(); c.fill();   // the cap
    c.strokeStyle = '#8A6A24'; c.lineWidth = .7; c.beginPath(); c.arc(0, -11, 1.5, 0, TAU); c.stroke();
  } else if (kind === 'lantern') {   // a small hanging lantern: a pointed roof, dark frame, panes lit from within, a flame, a base and a tassel (its glow is added when it is drawn)
    c.fillStyle = lg(-6, -12, 6, -8, [[0, mixc(base, K, .2)], [1, deep]]); c.beginPath(); c.moveTo(0, -14); c.lineTo(6.6, -8.4); c.lineTo(-6.6, -8.4); c.closePath(); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = .5; c.stroke(); c.fillStyle = '#E8C060'; c.beginPath(); c.arc(0, -14.2, .9, 0, TAU); c.fill();
    c.fillStyle = rg(0, 0, .5, 0, 0, 8, [[0, '#FFF1B8'], [.4, mixc(hex3('#FFC46A'), base, .35)], [1, mixc(base, K, .25)]]); c.fillRect(-5.2, -8.2, 10.4, 15.4);           // the lit panes
    c.fillStyle = '#FFFBE0'; c.beginPath(); c.ellipse(0, 1, 1.5, 3.2, 0, 0, TAU); c.fill(); c.fillStyle = '#FFE27A'; c.beginPath(); c.ellipse(0, 1.8, 2.4, 4.4, 0, 0, TAU); c.globalAlpha = .55; c.fill(); c.globalAlpha = 1;   // the flame
    c.strokeStyle = deep; c.lineWidth = .9; for (const x of [-5.2, -1.7, 1.7, 5.2]) { c.beginPath(); c.moveTo(x, -8.2); c.lineTo(x, 7.2); c.stroke(); } c.strokeRect(-5.2, -8.2, 10.4, 15.4);
    c.fillStyle = lg(0, 7.2, 0, 9.6, [[0, mixc(base, K, .3)], [1, deep]]); c.beginPath(); c.moveTo(-6.4, 7.2); c.lineTo(6.4, 7.2); c.lineTo(5, 9.6); c.lineTo(-5, 9.6); c.closePath(); c.fill();
    c.strokeStyle = '#B03030'; c.lineWidth = .7; c.beginPath(); c.moveTo(0, 9.6); c.lineTo(0, 13.6); c.stroke(); c.lineWidth = .45; for (const dx of [-1.2, 0, 1.2]) { c.beginPath(); c.moveTo(dx * .3, 13); c.lineTo(dx, 16.4); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.22)'; c.fillRect(-5.2, -8.2, 1.6, 15.4);
  } else {   // a silk ribbon: a band that twists as it falls, each fold lit or in shadow, with a swallow-tailed end and a bright edge
    const N = 18, top = -15, bot = 15;
    for (let k = 0; k < N; k++) {
      const t0 = k / N, t1 = (k + 1) / N, y0 = top + (bot - top) * t0, y1 = top + (bot - top) * t1;
      const cx0 = Math.sin(t0 * 5.2) * 2.6, cx1 = Math.sin(t1 * 5.2) * 2.6, w0 = 1.1 + Math.abs(Math.cos(t0 * 5.2 + .6)) * 3, w1 = 1.1 + Math.abs(Math.cos(t1 * 5.2 + .6)) * 3;
      c.fillStyle = Math.cos(t0 * 5.2 + .6) > 0 ? mixc(base, W, .1 + .25 * Math.abs(Math.sin(t0 * 5.2))) : mixc(base, K, .16 + .16 * Math.abs(Math.sin(t0 * 5.2)));
      c.beginPath(); c.moveTo(cx0 - w0, y0); c.lineTo(cx0 + w0, y0); c.lineTo(cx1 + w1, y1); c.lineTo(cx1 - w1, y1); c.closePath(); c.fill();
    }
    c.strokeStyle = 'rgba(255,255,255,.3)'; c.lineWidth = .35; c.beginPath(); for (let k = 0; k <= N; k++) { const t = k / N, x = Math.sin(t * 5.2) * 2.6 - (1.1 + Math.abs(Math.cos(t * 5.2 + .6)) * 3), y = top + (bot - top) * t; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke();
    c.fillStyle = mixc(base, K, .25); const ex = Math.sin(5.2) * 2.6, ew = 1.1 + Math.abs(Math.cos(5.8)) * 3; c.beginPath(); c.moveTo(ex - ew, bot); c.lineTo(ex + ew, bot); c.lineTo(ex + ew * .5, bot + 4); c.lineTo(ex, bot + 1.8); c.lineTo(ex - ew * .5, bot + 4); c.closePath(); c.fill();
    c.fillStyle = mixc(base, K, .5); c.beginPath(); c.ellipse(0, top, 1.6, 1.1, 0, 0, TAU); c.fill();      // the knot at the top
  }
  return (offerCache[key] = cv);
}
const base_rgba = (b, a) => `rgba(${b[0]},${b[1]},${b[2]},${a})`;
function drawOffering(kind, col, x, y, rot, sc) {
  const im = offeringSprite(kind, col), k = (sc || 1) * .72;   // (the sprites are about 24 x 32 units at full size; the hanging pieces are smaller than that)
  g.save(); g.translate(x, y); g.rotate(rot);
  if (kind === 'lantern') { g.globalCompositeOperation = 'lighter'; const f = .75 + .25 * Math.sin(clock * 9 + x), gr = g.createRadialGradient(0, 0, 0, 0, 0, 16 * k * 1.4); gr.addColorStop(0, `rgba(255,190,90,${.55 * f})`); gr.addColorStop(1, 'rgba(255,150,50,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 16 * k * 1.4, 0, TAU); g.fill(); g.globalCompositeOperation = 'source-over'; }
  g.drawImage(im, -OFFER_W * k / 2, -OFFER_H * k / 2, OFFER_W * k, OFFER_H * k);
  g.restore();
}
function updateOfferFly(dt) {
  for (const o of offerFly) {
    o.t += dt; o.x += o.vx * dt; o.y += o.vy * dt; o.vz -= GRAV * dt; o.z += o.vz * dt; o.rot += o.vr * dt;
    if (o.z <= 0) { o.z = 0; if (!o.bounced && o.vz < -90) { o.bounced = true; o.vz = -o.vz * .35; o.vx *= .5; } else { o.vz = 0; o.vx *= Math.pow(.05, dt); o.vr *= Math.pow(.05, dt); } }
  }
  offerFly = offerFly.filter((o) => o.t < 3.2);
}
function drawOfferFly() { for (const o of offerFly) { g.globalAlpha = Math.min(1, (3.2 - o.t) * 1.6); drawOffering(o.kind, o.col, o.x, o.y - o.z, o.rot, 1.15); } g.globalAlpha = 1; }
// the spore clouds: a soft drifting fog laid over the whole patch of street they cover (drawn over the people standing in it)
let fogImg = null;
function fogSprite() {
  if (fogImg) return fogImg;
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(128, 64, 4, 128, 64, 126); gr.addColorStop(0, 'rgba(206,172,232,.9)'); gr.addColorStop(.45, 'rgba(172,128,214,.58)'); gr.addColorStop(1, 'rgba(132,92,196,0)');
  x.save(); x.scale(1, .5); x.translate(0, 64); x.fillStyle = gr; x.fillRect(0, -64, 256, 256); x.restore();
  return (fogImg = c);
}
function drawFog() {
  if (!clouds.length) return;
  const im = fogSprite();
  for (const c of clouds) {
    const a = Math.min(1, (c.life - c.t) * 1.6, c.t * 1.4);
    for (let i = 0; i < 5; i++) {   // a few puffs wandering about inside the patch
      const ph = clock * .35 + c.seed + i * 1.7, ox = Math.cos(ph) * c.R * .32 * (i ? 1 : 0), oy = Math.sin(ph * 1.3) * c.R * .1 * (i ? 1 : 0), w = c.R * (i ? 1.25 : 2.3), h = w * .5;
      g.globalAlpha = a * (i ? .42 : .8); g.drawImage(im, c.x + ox - w / 2, c.y + oy - h / 2 - 14, w, h);
    }
  }
  g.globalAlpha = 1;
}
function drawProp(p) {
  if (p.kind === 'pod') { if (!p.broken) drawShadow(p.x, p.y, 14); Env.podDraw(g, p, clock); }
  else if (p.kind === 'shroom') { drawShadow(p.x, p.y, 21); Env.toadDraw(g, p, clock); }
}
function refreshHud() {
  $('#hp').style.width = Math.max(0, P.hp / MAX_HP * 100) + '%';
  $('#shards').textContent = save.shards; $('#sigils').textContent = save.sigils;
  $('#comboN').textContent = comboN; $('#combo').classList.toggle('on', comboN >= 2);
  if (boss) $('#bosshp').style.width = Math.max(0, boss.hp / boss.max * 100) + '%';
}


// ---------- development preview (F2) ----------
// Plays any of Corwin's clips on its own, with the art's per-frame timings, mirrored if asked, with the feet line and pivot drawn,
// and says what each clip is bound to. Clips with no binding yet (guard, parry, riposte, charge, dive) show in red. The game is
// paused while it is open.   Up/Down or 1-9 choose a clip, Left/Right step a frame (pauses), Space plays, F mirrors, G grid, Esc/F2 closes.
const dev = { on: false, i: 0, f: 0, t: 0, play: true, flip: false, grid: true };
const devClips = () => ART.corwin.need.filter((c) => Sprites.count('corwin', c));
function bindingsOf(c) {
  const out = []; if (ART.corwin.clips[c].bound) out.push(ART.corwin.clips[c].bound);
  for (const W of Object.values(WEAPONS)) for (const m of Object.values(W.tree)) if (m.clip === c) out.push((m.name ? m.name + ' ' : '') + '[' + m.key + ']');
  return out;
}
function devToggle() { if (!Sprites.has('corwin')) return; dev.on = !dev.on; $('#hud').style.visibility = dev.on ? 'hidden' : ''; if (dev.on) { dirKeys.clear(); for (const b in held) held[b] = false; dev.t = 0; dev.f = 0; dev.play = true; } }
function devKey(e) {
  const n = devClips().length;
  if (e.code === 'Escape') { dev.on = false; $('#hud').style.visibility = ''; }
  else if (e.code === 'ArrowDown') { dev.i = (dev.i + 1) % n; dev.t = 0; dev.f = 0; } else if (e.code === 'ArrowUp') { dev.i = (dev.i + n - 1) % n; dev.t = 0; dev.f = 0; }
  else if (/^Digit[1-9]$/.test(e.code)) { dev.i = Math.min(n - 1, +e.code[5] - 1); dev.t = 0; dev.f = 0; }
  else if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') { const c = devClips()[dev.i], m = Sprites.count('corwin', c); dev.play = false; dev.f = (dev.f + (e.code === 'ArrowRight' ? 1 : m - 1)) % m; }
  else if (e.code === 'Space') dev.play = !dev.play; else if (e.code === 'KeyF') dev.flip = !dev.flip; else if (e.code === 'KeyG') dev.grid = !dev.grid;
}
function devTick(dt) {
  if (!dev.play) return; const c = devClips()[dev.i], tot = Sprites.totalMs('corwin', c); dev.t += dt * 1000;
  if (dev.t > tot + 350) dev.t = 0;                                    // a short rest on the last frame, then round again
  dev.f = Sprites.frameAtMs('corwin', c, dev.t);
}
function devDraw() {
  g.fillStyle = '#15111F'; g.fillRect(0, 0, VW, VH);
  const list = devClips(), c = list[dev.i], def = ART.corwin.clips[c], n = Sprites.count('corwin', c), ms = Sprites.msList('corwin', c), cx = 440, fy = 270;
  g.textAlign = 'left'; g.font = '700 9px sans-serif'; g.fillStyle = '#D8AA55'; g.fillText('ANIMATION PREVIEW', 12, 16);
  list.forEach((name, k) => { const bound = bindingsOf(name).length > 0; g.fillStyle = k === dev.i ? '#fff' : bound ? '#CBBFB2' : '#E0707F'; g.font = (k === dev.i ? '700 ' : '') + '10px sans-serif'; g.fillText((k < 9 ? (k + 1) + ' ' : '  ') + name + (bound ? '' : '  (unbound)'), 12, 34 + k * 14.5); });
  if (dev.grid) { g.strokeStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.moveTo(190, fy + .5); g.lineTo(VW - 10, fy + .5); g.moveTo(cx + .5, 40); g.lineTo(cx + .5, fy + 20); g.stroke(); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillText('feet / pivot', 196, fy + 12); }
  const SC = 1.7; Sprites.draw(g, 'corwin', c, dev.f, cx, fy, { flip: dev.flip, scale: SC });
  if (/^(attack_(light[23]?|heavy)|flourish)$/.test(c) && typeof swordFX === 'function') { g.save(); g.translate(cx, fy); g.scale((dev.flip ? -1 : 1) * ART.corwin.scale * SC, ART.corwin.scale * SC); swordFX(g, (c === 'attack_light' ? 'light' : c === 'attack_light2' ? 'return cut' : c === 'attack_light3' ? 'spin finish' : c === 'flourish' ? 'spin flourish' : 'heavy'), dev.t); g.restore(); }
  // a 89-unit marker: his standing height, to judge a clip's scale by
  g.strokeStyle = 'rgba(216,170,85,.5)'; g.beginPath(); g.moveTo(cx + 150, fy); g.lineTo(cx + 150, fy - 89 * SC); g.stroke(); g.fillStyle = '#D8AA55'; g.fillText('standing', cx + 154, fy - 89 * SC + 8);
  g.fillStyle = '#F4EADB'; g.font = '700 11px sans-serif'; g.fillText(`${c}   frame ${dev.f + 1}/${n}   ${ms[dev.f]} ms   (${ms.reduce((a, b) => a + b, 0)} ms in all)`, 190, 20);
  g.font = '10px sans-serif'; g.fillStyle = '#CBBFB2';
  const act = def.active ? `live frames ${def.active[0] + 1}-${def.active[1] + 1}` + (dev.f >= def.active[0] && dev.f <= def.active[1] ? '   <<< LIVE' : '') : (def.hold !== undefined ? 'held: ' + [].concat(def.hold).map((x) => x + 1).join(' / ') : '');
  g.fillText(act, 190, 34);
  g.fillStyle = bindingsOf(c).length ? '#7EC2B0' : '#E0707F'; g.fillText(bindingsOf(c).length ? 'bound to: ' + bindingsOf(c).join(', ') : 'UNBOUND: no move uses this yet (play it here)', 190, 46);
  g.fillStyle = '#8a7d9a'; g.fillText('↑↓ / 1-9 clip   ←→ step   Space play   F mirror   G grid   Esc close', 190, VH - 10);
}

// ---------- boot ----------
$('#startBtn').onclick = () => { startGame(); };
$('#practiceBtn').onclick = () => startPractice();
{ const b = $('#mbBtn'), show = () => { b.textContent = 'MOSSBACK ' + (Sprites.mbVer() === 2 ? '2.0' : '1.0'); }; show(); b.onclick = () => { Sprites.setMbVer(Sprites.mbVer() === 2 ? 1 : 2); Sprites.dropBoss(); show(); }; }   // the boss: the three-painting 2.0, or the original single body
$('#pGod').onclick = () => { practiceGod = !practiceGod; practiceUI(); }; $('#pSlow').onclick = () => { practiceSlow = !practiceSlow; practiceUI(); };
$('#pReset').onclick = () => { practiceDummy(); P.x = camX + 120; P.hp = MAX_HP; }; $('#pExit').onclick = () => { location.href = location.pathname; };
$('#retryBtn').onclick = retry; $('#againBtn').onclick = () => { $('#win').hidden = true; startGame(); };
document.querySelectorAll('[data-reset]').forEach((b) => { b.onclick = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} save.shards = 0; save.sigils = 0; save.clears = 0; location.reload(); }; });   // the whole page again, as if freshly opened
{ const sl = $('#volSlider'), lab = $('#volVal');   // volume slider: a squared curve so the low end is fine
  const apply = (v, save) => { volume = Math.max(0, Math.min(1, v)); if (master) master.gain.value = .9 * volume * volume; lab.textContent = Math.round(volume * 100) + '%'; sl.value = Math.round(volume * 100); if (save) { try { localStorage.setItem('sr2.volume', String(volume)); } catch (e) {} } };
  apply(volume, false); sl.addEventListener('input', () => apply(sl.value / 100, true)); sl.addEventListener('keydown', (ev) => { if (ev.code.startsWith('Arrow')) ev.stopPropagation(); }); }
$('#resumeBtn').onclick = togglePause; $('#pauseBtn').onclick = togglePause;
layout();
function refreshArtStatus() {
  const ready = Object.keys(ART).filter((id) => Sprites.has(id)).map((id) => ART[id].name), waiting = Object.keys(ART).filter((id) => !Sprites.has(id)).map((id) => ART[id].name);
  $('#artStatus').innerHTML = `<b>Art in:</b> ${ready.join(', ') || 'none'}<br><b>Waiting on art (shown as grey boxes):</b> ${waiting.join(', ') || 'nothing'}`;
}
Promise.all([Sprites.loadAll(), Env.boot()]).then(() => {
  scenery = Env.build(LEVEL1.zones[0]); Env.motes('bloom');
  if (Sprites.has('corwin')) bindTimings();
  refreshArtStatus();
  $('#startBtn').disabled = false;
  $('#practiceBtn').disabled = false;
  if (/[?&]autostart=1/.test(location.search)) startGame(); else if (/[?&]practice=1/.test(location.search)) startPractice();
});
requestAnimationFrame(frame);
window.SR2 = { get scenery() { return scenery; }, solids, playerDamage, fireBramble, get rings() { return rings; }, get dbg() { return { hitstop, slowmo, paused, mode, dtLast: last, clock, shake, zoomP, flashT, camX, lockX, impacts: impacts.length, parts: parts.length, fxs: fxs.length, projs: projs.length, bursts: bursts.length, hazards: typeof hazards !== 'undefined' ? hazards.length : -1 }; }, dev, devToggle, bindTimings, RAPIER, WEAPONS, Inv, setWeapon, gainWeapon, begin, get loot() { return loot; }, get buf() { return buf; }, get P() { return P; }, get enemies() { return enemies; }, get zone() { return zone; }, get mode() { return mode; }, get boss() { return boss; }, enterZone, startGame, spawnEnemy, get camX() { return camX; } };
