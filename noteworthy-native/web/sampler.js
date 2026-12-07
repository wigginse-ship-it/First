/* General MIDI sampler: lazy-loads one compact bank per GM program (GeneralUser GS samples, see snd/) and plays
   polyphonic, velocity-layered, looped, enveloped notes through WebAudio. */
(function (root) {
  'use strict';
  const banks = new Map(); // key -> Promise<bank|null>
  let base = 'snd/';
  const key = (patch, perc) => perc ? 'drums' : 'p' + String(Math.max(0, Math.min(127, patch | 0))).padStart(3, '0');
  // Many one-shot drum clips in the bank end with the first ~25 ms of a neighbouring sample (a second, stray attack after the sound has died away,
  // which is heard as an extra kick/echo). Cut the clip where that re-attack starts; genuine multi-stroke sounds (guiro...) are far from the end and are kept.
  function trimTail(ctx, b) {
    const d = b.getChannelData(0), sr = b.sampleRate, win = Math.max(1, Math.floor(sr * 0.004)), n = d.length, env = [];
    for (let i = 0; i < n; i += win) { let m = 0; for (let j = i; j < Math.min(n, i + win); j++) { const v = Math.abs(d[j]); if (v > m) m = v; } env.push(m); }
    const pk = Math.max(...env); let cut = -1;
    for (let i = 4; i < env.length; i++) if (env[i] >= 0.15 * pk && env[i] >= 4 * Math.max(env[i - 1], env[i - 2], env[i - 3]) && (n - i * win) / sr <= 0.09) { cut = (i - 1) * win - (win >> 1); break; }
    if (cut < win) return b;
    const out = ctx.createBuffer(b.numberOfChannels, cut, sr), f = Math.min(cut, Math.floor(sr * 0.003));
    for (let c = 0; c < b.numberOfChannels; c++) { const o = out.getChannelData(c); o.set(b.getChannelData(c).subarray(0, cut)); for (let i = 0; i < f; i++) o[cut - 1 - i] *= i / f; }
    return out;
  }
  async function fetchBank(ctx, k) {
    const r = await fetch(base + k + '.txt'); if (!r.ok) throw new Error(k + ' ' + r.status);
    const b64 = (await r.text()).trim(), bin = atob(b64), u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const buf = u8.buffer, dv = new DataView(buf), hl = dv.getUint32(0, true);
    const head = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), off = 4 + hl;
    const cache = new Map();
    await Promise.all(head.zones.map(async z => {
      const id = z.o; if (!cache.has(id)) cache.set(id, ctx.decodeAudioData(buf.slice(off + z.o, off + z.o + z.n)).then(b => k === 'drums' ? trimTail(ctx, b) : b));
      z.buf = await cache.get(id);
    }));
    head.key = k; return head;
  }
  function load(ctx, patch, perc) {
    const k = key(patch, perc);
    if (!banks.has(k)) banks.set(k, fetchBank(ctx, k).catch(e => { banks.delete(k); return null; }));
    return banks.get(k);
  }
  // Start one note. Returns the stop() function's nodes list item, or false if the bank has no sample for it.
  function play(ctx, bank, o) { // o: {midi, vel(0..1), when, until, dest, perc}
    if (!bank) return false;
    const vv = Math.max(1, Math.min(127, Math.round(o.vel * 127))); let hit = false;
    let zones = bank.zones;
    if (o.perc) {   // a drum hit is ONE sample: several zones on a key are stacked layers a pitch apart (heard as a flam/echo), so keep only the best-fitting one
      const c = zones.filter(z => o.midi >= z.k[0] && o.midi <= z.k[1] && vv >= z.v[0] && vv <= z.v[1] && z.buf);
      if (c.length > 1) { const ok = c.filter(z => z.a <= 0.5), pool = ok.length ? ok : c; pool.sort((x, y) => Math.abs(x.root - o.midi) - Math.abs(y.root - o.midi) || y.n - x.n); zones = [pool[0]]; }
    }
    else if (/^p0(5[6-9]|6[0-3])$/.test(bank.key || '')) {   // brass: layered zones whose attacks start at different times (e.g. Brass Section = one sample twice, 40 ms apart) are heard as a slap echo, so play only the best-fitting one
      const c = zones.filter(z => o.midi >= z.k[0] && o.midi <= z.k[1] && vv >= z.v[0] && vv <= z.v[1] && z.buf);
      if (c.length > 1 && Math.max(...c.map(z => z.a)) - Math.min(...c.map(z => z.a)) > 0.015) { c.sort((x, y) => Math.abs(x.root - o.midi) - Math.abs(y.root - o.midi) || x.a - y.a); zones = [c[0]]; }
    }
    else {   // any other layered patch: the same recording stacked twice with different fade-in times is heard as an echo / phasing, so keep one copy of each recording (different recordings and left/right pairs of the same attack are real layers and stay)
      const c = zones.filter(z => o.midi >= z.k[0] && o.midi <= z.k[1] && vv >= z.v[0] && vv <= z.v[1] && z.buf), drop = new Set();
      for (const z of c) { if (drop.has(z)) continue; const same = c.filter(y => y.o === z.o && y.n === z.n); if (same.length > 1 && Math.max(...same.map(y => y.a)) - Math.min(...same.map(y => y.a)) > 0.015) { same.sort((x, y) => Math.abs(x.root - o.midi) - Math.abs(y.root - o.midi) || x.a - y.a); same.slice(1).forEach(y => drop.add(y)); } }
      if (drop.size) zones = zones.filter(z => !drop.has(z));
    }
    for (const z of zones) {
      if (o.midi < z.k[0] || o.midi > z.k[1] || vv < z.v[0] || vv > z.v[1] || !z.buf) continue; hit = true;
      const src = ctx.createBufferSource(); src.buffer = z.buf;
      src.playbackRate.value = Math.pow(2, ((o.midi - z.root) * z.sc + z.tune) / 1200);
      if (z.loop && !o.perc) { src.loop = true; src.loopStart = z.loop[0] / z.sr; src.loopEnd = z.loop[1] / z.sr; }
      const g = ctx.createGain(), when = o.when, peak = z.g * (0.12 + 0.88 * Math.pow(vv / 127, 1.7)) * (o.gain || 1);   // steeper than linear so ppp..fff is a clearly audible range
      const a = Math.max(0.004, z.a), hold = z.h, dec = Math.max(0.001, z.d), sus = Math.max(0.0005, z.s);
      g.gain.setValueAtTime(0.0001, when); g.gain.linearRampToValueAtTime(peak, when + a);
      const t1 = when + a + hold; g.gain.setValueAtTime(peak, t1); g.gain.setTargetAtTime(peak * sus, t1, dec / 3.2);
      let out = g;
      if (z.pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, z.pan)); g.connect(p); out = p; }
      src.connect(g); out.connect(o.dest);
      let end;
      if (o.perc) { end = when + z.buf.duration / src.playbackRate.value + 0.05; }
      else { const rel = Math.min(1.6, Math.max(0.06, z.r)); const until = Math.max(o.until, when + a + 0.02); g.gain.cancelScheduledValues(until); const tau = dec / 3.2, cur = until <= t1 ? peak : peak * (sus + (1 - sus) * Math.exp(-(until - t1) / tau)); g.gain.setValueAtTime(Math.max(0.0002, cur), until); g.gain.setTargetAtTime(0.0001, until, rel / 4); end = until + rel * 1.2 + 0.05; }
      src.start(when); src.stop(end); o.nodes && o.nodes.push(src);
    }
    return hit;
  }
  root.NWCSampler = { load, play, key, setBase: b => { base = b; }, has: k => banks.has(k) };
})(typeof self !== 'undefined' ? self : this);
