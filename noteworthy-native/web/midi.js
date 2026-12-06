/* Standard MIDI File export (type 0 / type 1) from the playback model. */
(function (root) {
  'use strict';
  const PPQ = 480;
  const u32 = n => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255], u16 = n => [(n >> 8) & 255, n & 255];
  function vlq(n) { const b = [n & 127]; while ((n >>= 7)) b.unshift((n & 127) | 128); return b; }
  function chunk(id, data) { return [...[...id].map(c => c.charCodeAt(0)), ...u32(data.length), ...data]; }
  function trackBytes(events) { // events: [{tick, bytes}] stable-sorted
    events.sort((a, b) => a.tick - b.tick || (a.ord || 0) - (b.ord || 0));
    const out = []; let last = 0;
    for (const e of events) { out.push(...vlq(Math.max(0, e.tick - last)), ...e.bytes); last = e.tick; }
    out.push(0, 0xFF, 0x2F, 0);
    return chunk('MTrk', out);
  }
  function exportMidi(score, type, opts) {
    const only = opts && opts.only !== undefined && opts.only !== null ? opts.only : null;
    const pb = NWC.buildPlayback(score, { keepMuted: !!(opts && opts.keepMuted) }), tracks = [];
    const tick = q => Math.round(q * PPQ);
    const conductor = [{ tick: 0, bytes: [0xFF, 0x58, 4, 4, 2, 24, 8] }];
    for (const t of pb.tempos) { const us = Math.round(60000000 / Math.max(1, t.bpm)); conductor.push({ tick: tick(t.t), bytes: [0xFF, 0x51, 3, (us >> 16) & 255, (us >> 8) & 255, us & 255] }); }
    const title = String(score.info.Title || ''); if (title) { const tb = [...new TextEncoder().encode(title)]; conductor.unshift({ tick: 0, bytes: [0xFF, 0x03, ...vlq(tb.length), ...tb] }); }
    const per = score.staves.map((st, i) => {
      const ev = []; const perc = +st.props.Channel === 10; const ch = Math.max(0, Math.min(15, (+st.props.Channel || (i + 1)) - 1));
      ev.push({ tick: 0, ord: -2, bytes: [0xB0 | ch, 7, Math.max(0, Math.min(127, st.props.Volume === undefined ? 100 : +st.props.Volume))] });
      ev.push({ tick: 0, ord: -2, bytes: [0xB0 | ch, 10, Math.max(0, Math.min(127, st.props.StereoPan === undefined ? 64 : +st.props.StereoPan))] });
      if (!perc) ev.push({ tick: 0, ord: -1, bytes: [0xC0 | ch, Math.max(0, Math.min(127, +st.instr.Patch || 0))] });
      for (const c of pb.patches) if (c.staff === i && !perc) { const b = String(c.bank || '0,0').split(',').map(Number); if (b[0] || b[1]) ev.push({ tick: tick(c.t), ord: -1, bytes: [0xB0 | ch, 0, b[0] & 127] }, { tick: tick(c.t), ord: -1, bytes: [0xB0 | ch, 32, b[1] & 127] }); ev.push({ tick: tick(c.t), ord: -1, bytes: [0xC0 | ch, Math.max(0, Math.min(127, c.patch))] }); }
      for (const c of pb.ctls) if (c.staff === i) { const v = Math.max(0, Math.min(127, Math.round(c.v))); if (c.ctl === 'pitch') { const pv = Math.max(0, Math.min(16383, Math.round(c.v * 128))); ev.push({ tick: tick(c.t), ord: -1, bytes: [0xE0 | ch, pv & 127, pv >> 7] }); } else if (c.cc !== undefined) ev.push({ tick: tick(c.t), ord: -1, bytes: [0xB0 | ch, c.cc, v] }); }
      for (const e of pb.events) if (e.staff === i && (only === null || only === i)) {
        const on = tick(e.t), off = Math.max(on + 1, tick(e.t + e.len * (e.stac ? 0.5 : 1)));
        const m = Math.max(0, Math.min(127, e.midi)), v = Math.max(1, Math.min(127, Math.round(e.vel || 80)));
        ev.push({ tick: on, ord: 1, bytes: [0x90 | ch, m, v] }, { tick: off, ord: 0, bytes: [0x80 | ch, m, 0] });
      }
      return ev;
    });
    let body;
    if (type === 0) {
      const all = conductor.slice(); per.forEach(p => all.push(...p)); tracks.push(trackBytes(all)); body = tracks;
      return new Uint8Array([...chunk('MThd', [...u16(0), ...u16(1), ...u16(PPQ)]), ...tracks.flat()]);
    }
    tracks.push(trackBytes(conductor)); per.forEach((p, i) => { const nb = [...new TextEncoder().encode(score.staves[i].name || ('Staff ' + (i + 1)))]; tracks.push(trackBytes([{ tick: 0, ord: -3, bytes: [0xFF, 0x03, ...vlq(nb.length), ...nb] }, ...p])); });
    return new Uint8Array([...chunk('MThd', [...u16(1), ...u16(tracks.length), ...u16(PPQ)]), ...tracks.flat()]);
  }
  root.NWCMidi = { exportMidi };
})(typeof self !== 'undefined' ? self : this);
