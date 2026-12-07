/* Playback: a small WebAudio synthesiser driven by NWC.buildPlayback events. */
(function (root) {
  'use strict';
  function Player(onHighlight) {
    this.ctx = null; this.onHighlight = onHighlight; this.playing = false; this.timers = []; this.nodes = []; this.pb = null; this.tempoScale = 1;
  }
  Player.prototype.load = function (score) { this.stop(); this.score = score; this.pb = NWC.buildPlayback(score, { keepMuted: true }); };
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
    this.stop(); const token = this.token = (this.token || 0) + 1;
    const evs = this.pb.events; const staves = this.score.staves;
    await this.prepare(evs, staves); if (token !== this.token) return; this.playing = true;
    const ctx = this.ctx, t0 = ctx.currentTime + 0.15 - (fromSec || 0);
    const master = this.makeBus(); this.master = master; this.chan = {};
    for (const ev of evs) {
      const s = this.toSec(ev.t), e = this.toSec(ev.t + ev.len);
      if (e < (fromSec || 0)) continue;
      const st = staves[ev.staff];
      const start = t0 + s; let dur = Math.max(0.05, e - s); if (ev.stac) dur *= 0.5;
      if (!this.silent) this.note(ev, st, Math.max(start, ctx.currentTime), start + dur, this.dest(ev.staff, st));
      (ev.parts || [{ idx: ev.src.idx, t: ev.t, len: ev.len }]).forEach(pt => this.timers.push({ at: this.toSec(pt.t), rid: ev.staff + '_' + pt.idx, off: this.toSec(pt.t + pt.len) }));   // a tied note sounds once but each notehead lights up while its own part is due
    }
    const total = this.duration();
    this.startedAt = t0; this.tick(); this.endAt = total;
  };
  // shared mix bus: per-staff volume/pan -> master -> compressor (many voices stay clean) + short room reverb
  Player.prototype.makeBus = function () {
    const ctx = this.ctx, m = ctx.createGain(); m.gain.value = 0.8;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.knee.value = 14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.25;
    m.connect(comp); comp.connect(ctx.destination);
    const dry = ctx.createGain(); dry.gain.value = 0.8; dry.connect(comp); this.dry = dry;   // drums skip the room reverb: a noise-based tail on a kick sounds like a second, smeared hit
    if (ctx.createConvolver) {
      if (!this.ir) { const n = Math.floor(ctx.sampleRate * 1.5), ir = ctx.createBuffer(2, n, ctx.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6); } this.ir = ir; }
      const cv = ctx.createConvolver(); cv.buffer = this.ir; const wet = ctx.createGain(); wet.gain.value = 0.16; m.connect(cv); cv.connect(wet); wet.connect(comp);
    }
    this.bus = m; return m;
  };
  // live mute/unmute while playing: every staff has its own gain node, so the change is heard immediately (no notes are rescheduled)
  Player.prototype.syncMutes = function (score) {
    if (!this.chan || !this.ctx) return; const t = this.ctx.currentTime;
    for (const si in this.chan) { const st = score.staves[si]; if (!st) continue; this.chan[si].gain.cancelScheduledValues(t); this.chan[si].gain.setTargetAtTime(st.props.Muted === 'Y' ? 0 : Math.min(1, (+st.props.Volume || 127) / 127) * 0.9, t, 0.015); }
  };
  Player.prototype.dest = function (si, st) {
    if (this.chan[si]) return this.chan[si]; const ctx = this.ctx, g = ctx.createGain(), drum = +st.props.Channel === 10 && this.dry; g.gain.value = st.props.Muted === 'Y' ? 0 : Math.min(1, (+st.props.Volume || 127) / 127) * 0.9;
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = ((+st.props.StereoPan || 64) - 64) / 64; g.connect(p); p.connect(drum ? this.dry : this.master); } else g.connect(drum ? this.dry : this.master);
    return (this.chan[si] = g);
  };
  // Load the instrument banks a score needs (all staves play at once, each with its own General MIDI program).
  Player.prototype.prepare = async function (evs, staves) {
    this.banks = this.banks || {}; if (!root.NWCSampler || this.silent) return; const need = new Map();
    for (const ev of evs) { const st = staves[ev.staff]; const patch = ev.patch !== undefined ? ev.patch : (+st.instr.Patch || 0); need.set(NWCSampler.key(patch, ev.perc), [patch, !!ev.perc]); }
    const todo = [...need].filter(([k]) => !this.banks[k]); if (!todo.length) return;
    if (this.onLoading) this.onLoading(true, todo.length);
    await Promise.all(todo.map(async ([k, [p, pc]]) => { const b = await NWCSampler.load(this.ctx, p, pc); if (b) this.banks[k] = b; }));
    if (this.onLoading) this.onLoading(false, 0);
  };
  Player.prototype.note = function (ev, st, start, end, dest) {
    const ctx = this.ctx; const patch = ev.patch !== undefined ? ev.patch : (+st.instr.Patch || 0);
    const vol = (+st.props.Volume || 127) / 127;
    const dv = (st.instr.DynVel || '10,30,45,60,75,92,108,127').split(',').map(Number);
    const vel = (ev.vel || dv[3] || 75) * (ev.acc ? 1.25 : 1) / 127;
    const g = ctx.createGain(); g.connect(dest);
    if (root.NWCSampler && this.banks) { const bk = this.banks[NWCSampler.key(patch, ev.perc)]; if (bk && NWCSampler.play(ctx, bk, { midi: ev.midi, vel: Math.min(1, vel), when: start, until: end, dest: dest, perc: ev.perc, nodes: this.nodes, gain: 1 })) return; }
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
  Player.prototype.warm = function (patch, perc) {
    if (!root.NWCSampler) return; try { if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    this.banks = this.banks || {}; const k = NWCSampler.key(patch, perc); if (!this.banks[k]) NWCSampler.load(this.ctx, patch, perc).then(b => { if (b) this.banks[k] = b; });
  };
  Player.prototype.preview = async function (midi, patch, perc) {
    if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    const ctx = this.ctx; const r = ctx.state !== 'running' ? ctx.resume() : null; if (r) await r;
    if (root.NWCSampler) {
      this.banks = this.banks || {}; const k = NWCSampler.key(patch, perc); if (!this.banks[k]) { const b = await NWCSampler.load(ctx, patch, perc); if (b) this.banks[k] = b; }
      if (this.banks[k]) { if (!this.pbus) { const g = ctx.createGain(); g.gain.value = 0.9; g.connect(ctx.destination); this.pbus = g; } if (NWCSampler.play(ctx, this.banks[k], { midi, vel: 0.7, when: ctx.currentTime, until: ctx.currentTime + 0.5, dest: this.pbus, perc })) return; }
    }
    const g = ctx.createGain(); g.connect(ctx.destination);
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), t = ctx.currentTime;
    o.type = 'triangle'; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); f.type = 'lowpass'; f.frequency.value = 3000;
    o.connect(f); f.connect(g); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0002, t + 0.7);
    o.start(t); o.stop(t + 0.75);
  };
  Player.prototype.stop = function () {
    this.playing = false; this.token = (this.token || 0) + 1; cancelAnimationFrame(this.raf);
    for (const n of this.nodes) { try { n.stop(); } catch (e) {} }
    this.nodes = []; this.timers = [];
    if (this.master) { try { this.master.disconnect(); } catch (e) {} this.master = null; } this.chan = {};
    if (this.onHighlight) this.onHighlight([], 0);
  };
  root.NWCPlayer = Player;
})(typeof self !== 'undefined' ? self : this);
