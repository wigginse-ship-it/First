/* Playback: a small WebAudio synthesiser driven by NWC.buildPlayback events. */
(function (root) {
  'use strict';
  function Player(onHighlight) {
    this.ctx = null; this.onHighlight = onHighlight; this.playing = false; this.timers = []; this.nodes = []; this.pb = null; this.tempoScale = 1;
  }
  Player.prototype.load = function (score) { this.stop(); this.score = score; this.pb = NWC.buildPlayback(score); };
  // quarter-note time -> seconds using tempo map
  Player.prototype.toSec = function (q) {
    const tm = this.pb.tempos; let sec = 0, last = tm[0];
    for (let i = 1; i < tm.length && tm[i].t < q; i++) { sec += (tm[i].t - last.t) * 60 / last.bpm; last = tm[i]; }
    return (sec + (q - last.t) * 60 / last.bpm) / this.tempoScale;
  };
  Player.prototype.duration = function () { return this.pb ? this.toSec(this.pb.total) : 0; };
  function voiceFor(patch, perc) {
    if (perc) return { type: 'noise' };
    if (patch >= 24 && patch <= 31) return { type: 'sawtooth', a: 0.005, d: 0.35, s: 0.25, filt: 2800 }; // guitars
    if (patch >= 40 && patch <= 55) return { type: 'sawtooth', a: 0.08, d: 0.2, s: 0.75, filt: 2200 };   // strings
    if (patch >= 56 && patch <= 71) return { type: 'square', a: 0.03, d: 0.1, s: 0.6, filt: 1800 };     // brass/reeds
    if (patch >= 72 && patch <= 79) return { type: 'sine', a: 0.04, d: 0.1, s: 0.8, filt: 4000 };       // pipes
    if (patch >= 52 && patch <= 54) return { type: 'triangle', a: 0.06, d: 0.1, s: 0.8, filt: 3000 };   // choir
    return { type: 'triangle', a: 0.004, d: 0.5, s: 0.3, filt: 4000 };                                  // piano & default
  }
  Player.prototype.start = async function (fromSec) {
    if (!this.pb) return;
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    await this.ctx.resume();
    this.stop(); this.playing = true;
    const ctx = this.ctx, t0 = ctx.currentTime + 0.1 - (fromSec || 0);
    const master = ctx.createGain(); master.gain.value = 0.35; master.connect(ctx.destination); this.master = master;
    const evs = this.pb.events; const staves = this.score.staves;
    for (const ev of evs) {
      const s = this.toSec(ev.t), e = this.toSec(ev.t + ev.len);
      if (e < (fromSec || 0)) continue;
      const st = staves[ev.staff];
      const start = t0 + s; let dur = Math.max(0.05, e - s); if (ev.stac) dur *= 0.5;
      if (!this.silent) this.note(ev, st, Math.max(start, ctx.currentTime), start + dur, master);
      this.timers.push({ at: s, rid: ev.staff + '_' + ev.src.idx, off: e });
    }
    const total = this.duration();
    this.startedAt = t0; this.tick(); this.endAt = total;
  };
  Player.prototype.note = function (ev, st, start, end, dest) {
    const ctx = this.ctx; const patch = ev.patch !== undefined ? ev.patch : (+st.instr.Patch || 0);
    const vol = (+st.props.Volume || 127) / 127;
    const dv = (st.instr.DynVel || '10,30,45,60,75,92,108,127').split(',').map(Number);
    const vel = (ev.vel || dv[3] || 75) * (ev.acc ? 1.25 : 1) / 127;
    const g = ctx.createGain(); const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) { pan.pan.value = ((+st.props.StereoPan || 64) - 64) / 64; g.connect(pan); pan.connect(dest); } else g.connect(dest);
    const v = voiceFor(patch, ev.perc), peak = Math.min(1, vel * vol) * 0.5;
    let src;
    if (v.type === 'noise') {
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.2, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
      src = ctx.createBufferSource(); src.buffer = buf; g.gain.setValueAtTime(peak, start); src.connect(g); src.start(start); this.nodes.push(src); return;
    }
    src = ctx.createOscillator(); src.type = v.type; src.frequency.value = 440 * Math.pow(2, (ev.midi - 69) / 12);
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = Math.min(v.filt, 400 + 440 * Math.pow(2, (ev.midi - 60) / 12) * 4);
    src.connect(f); f.connect(g);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(peak, start + v.a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak * v.s), start + v.a + v.d);
    g.gain.setValueAtTime(Math.max(0.0002, peak * v.s), Math.max(start + v.a + v.d, end - 0.05));
    g.gain.linearRampToValueAtTime(0.0001, end + 0.12);
    src.start(start); src.stop(end + 0.15); this.nodes.push(src);
  };
  Player.prototype.tick = function () {
    if (!this.playing) return;
    const now = this.ctx.currentTime - this.startedAt;
    if (this.onHighlight) this.onHighlight(this.timers.filter(t => t.at <= now && now < t.off).map(t => t.rid), now);
    if (now > this.endAt + 0.3) { this.stop(); if (this.onEnd) this.onEnd(); return; }
    this.raf = requestAnimationFrame(() => this.tick());
  };
  Player.prototype.preview = async function (midi, patch) {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    await this.ctx.resume();
    const g = this.ctx.createGain(); g.connect(this.ctx.destination);
    const o = this.ctx.createOscillator(), f = this.ctx.createBiquadFilter(), t = this.ctx.currentTime;
    o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); f.type = 'lowpass'; f.frequency.value = 3000;
    o.connect(f); f.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0002, t + 0.7);
    o.start(t); o.stop(t + 0.75);
  };
  Player.prototype.stop = function () {
    this.playing = false; cancelAnimationFrame(this.raf);
    for (const n of this.nodes) { try { n.stop(); } catch (e) {} }
    this.nodes = []; this.timers = [];
    if (this.master) { try { this.master.disconnect(); } catch (e) {} this.master = null; }
    if (this.onHighlight) this.onHighlight([], 0);
  };
  root.NWCPlayer = Player;
})(typeof self !== 'undefined' ? self : this);
