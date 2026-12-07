/* Standard MIDI File -> nwctxt (quantised to 16ths; one staff per track/channel with notes). */
(function (root) {
  'use strict';
  const NAMES = ['C', 'C', 'D', 'D', 'E', 'F', 'F', 'G', 'G', 'A', 'A', 'B'], SHARP = [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0];
  const LET = { C: 0, D: 1, E: 2, F: 3, G: 4, A: 5, B: 6 };
  function parse(u8) {
    let p = 0; const r32 = () => (u8[p++] << 24 | u8[p++] << 16 | u8[p++] << 8 | u8[p++]) >>> 0, r16 = () => u8[p++] << 8 | u8[p++];
    const id = n => String.fromCharCode(...u8.slice(p, p + n)); if (id(4) !== 'MThd') throw new Error('This is not a Standard MIDI File.'); p += 4; const hl = r32(); const fmt = r16(), ntr = r16(), div = r16(); p += hl - 6;
    if (div & 0x8000) throw new Error('SMPTE time division MIDI files are not supported.');
    const tracks = [];
    for (let t = 0; t < ntr && p < u8.length; t++) {
      if (id(4) !== 'MTrk') break; p += 4; const len = r32(), end = p + len; let tick = 0, run = 0; const tr = { notes: [], name: '', programs: {}, tempos: [], times: [], ch: new Set() }; const open = {};
      const vlq = () => { let v = 0, b; do { b = u8[p++]; v = (v << 7) | (b & 127); } while (b & 128); return v; };
      while (p < end) {
        tick += vlq(); let st = u8[p]; if (st & 128) { p++; run = st; } else st = run;
        if (st === 0xFF) { const ty = u8[p++], l = vlq(); const d = u8.slice(p, p + l); p += l;
          if (ty === 3) tr.name = new TextDecoder().decode(d); else if (ty === 0x51) tr.tempos.push({ tick, us: d[0] << 16 | d[1] << 8 | d[2] }); else if (ty === 0x58) tr.times.push({ tick, n: d[0], d: 1 << d[1] }); }
        else if (st === 0xF0 || st === 0xF7) { p += vlq(); }
        else { const hi = st & 0xF0, ch = st & 15; const a = u8[p++], b = (hi === 0xC0 || hi === 0xD0) ? 0 : u8[p++];
          if (hi === 0x90 && b > 0) { const k = ch + ':' + a; if (open[k]) { tr.notes.push({ on: open[k].tick, off: tick, midi: a, ch, vel: open[k].vel }); } open[k] = { tick, vel: b }; tr.ch.add(ch); }
          else if (hi === 0x80 || (hi === 0x90 && b === 0)) { const k = ch + ':' + a; if (open[k]) { tr.notes.push({ on: open[k].tick, off: tick, midi: a, ch, vel: open[k].vel }); delete open[k]; } }
          else if (hi === 0xC0) tr.programs[ch] = a; }
      }
      p = end; tracks.push(tr);
    }
    return { fmt, div, tracks };
  }
  const DURS = [[16, 'Whole', 0], [12, 'Half', 1], [8, 'Half', 0], [6, '4th', 1], [4, '4th', 0], [3, '8th', 1], [2, '8th', 0], [1, '16th', 0]];
  function durText(u) { const hit = DURS.find(d => d[0] === u); return hit ? hit[1] + (hit[2] ? ',Dotted' : '') : null; }
  function splitUnits(n) { const out = []; while (n > 0) { const d = DURS.find(x => x[0] <= n); out.push(d[0]); n -= d[0]; } return out; }
  function posOf(midi, clef) { const oct = Math.floor(midi / 12) - 1; const pc = midi % 12; const letter = NAMES[pc]; const diat = oct * 7 + LET[letter]; const M = clef === 'Bass' ? 22 : 34; return { pos: diat - M, acc: SHARP[pc] ? '#' : '' }; }
  function toText(buf, title) {
    const m = parse(buf); const q = m.div / 4; // ticks per 16th
    let ts = { n: 4, d: 4 }; const tm = m.tracks.flatMap(t => t.times).sort((a, b) => a.tick - b.tick); if (tm.length) ts = tm[0];
    const tempos = m.tracks.flatMap(t => t.tempos).sort((a, b) => a.tick - b.tick); const bpm = tempos.length ? Math.round(60000000 / tempos[0].us) : 120;
    const unitsPerBar = Math.round(ts.n * 16 / ts.d); const lines = [];
    const base = NWC.blankText(title || 'Imported MIDI').split('\n'); const pre = base.slice(0, base.findIndex(l => l.startsWith('|AddStaff')));
    const staves = []; let chNext = 1;
    m.tracks.forEach((tr, ti) => {
      const byCh = {}; tr.notes.forEach(n => { (byCh[n.ch] = byCh[n.ch] || []).push(n); });
      for (const ch of Object.keys(byCh).map(Number)) {
        const ns = byCh[ch].map(n => ({ on: Math.round(n.on / q), off: Math.max(Math.round(n.on / q) + 1, Math.round(n.off / q)), midi: n.midi, vel: n.vel })).sort((a, b) => a.on - b.on || a.midi - b.midi);
        if (!ns.length) continue; const perc = ch === 9;
        const med = ns.map(n => n.midi).sort((a, b) => a - b)[ns.length >> 1]; const clef = perc || med < 57 ? 'Bass' : 'Treble';   // drums sit on a bass clef: the written pitch picks the drum sound; Percussion clef only when the user chooses it
        const name = (tr.name || 'Track ' + (ti + 1)) + (Object.keys(byCh).length > 1 ? ' ch' + (ch + 1) : '');
        const head = ['|AddStaff|Name:"' + name.replace(/"/g, '') + '"|Group:"Standard"', '|StaffProperties|EndingBar:Section Close|Visible:Y|BoundaryTop:12|BoundaryBottom:12|Lines:5|Color:Default', '|StaffProperties|Muted:N|Volume:127|StereoPan:64|Device:0|Channel:' + (ch + 1), '|StaffInstrument|Patch:' + (tr.programs[ch] || 0) + '|Trans:0|DynVel:10,30,45,60,75,92,108,127'];
        const items = ['|Clef|Type:' + clef, '|Key|Signature:C|Tonic:C', '|TimeSig|Signature:' + ts.n + '/' + ts.d]; if (staves.length === 0) items.push('|Tempo|Tempo:' + bpm + '|Pos:8');
        // Cut the time line wherever any note starts or stops. Each slice becomes one chord of every note sounding through it; a note that goes on into the next slice is
        // tied to it, so a held note under moving notes becomes a real tie (and a silent slice a rest), as in the original notation.
        let t = 0, barPos = 0, barAcc = {}; /* an accidental holds for the rest of the bar, so a later natural needs an explicit one */ const emit = (kind, units, notes) => {
          while (units > 0) { const room = unitsPerBar - barPos; const take = Math.min(units, room); const parts = splitUnits(take);
            parts.forEach((u, k) => { const last = k === parts.length - 1 && take === units; const d = durText(u);
              if (kind === 'rest') items.push('|Rest|Dur:' + d);
              else { const pos = notes.map(nn => { const p = posOf(nn.midi, clef); const st = barAcc[p.pos] || ''; let acc = p.acc; if (p.acc === '#') { if (st === '#') acc = ''; } else if (st === '#') acc = 'n'; barAcc[p.pos] = p.acc === '#' ? '#' : ''; return acc + p.pos + ((!last || nn.tie) ? '^' : ''); }); items.push('|' + (pos.length > 1 ? 'Chord' : 'Note') + '|Dur:' + d + '|Pos:' + pos.join(',')); } });
            units -= take; barPos += take; if (barPos >= unitsPerBar) { items.push('|Bar'); barPos = 0; barAcc = {}; } }
        };
        const cuts = [...new Set(ns.flatMap(n => [n.on, n.off]))].sort((a, b) => a - b);
        for (let c = 0; c + 1 < cuts.length; c++) {
          const a = cuts[c], z = cuts[c + 1]; if (a > t) { emit('rest', a - t); t = a; }
          const sounding = ns.filter(n => n.on <= a && n.off >= z);
          if (!sounding.length) { emit('rest', z - a); t = z; continue; }
          const seen = new Set(), notes = []; for (const n of sounding.slice().sort((x, y) => x.midi - y.midi || y.on - x.on)) if (!seen.has(n.midi)) { seen.add(n.midi); notes.push({ midi: n.midi, tie: n.off > z }); }
          emit('note', z - a, notes); t = z;
        }
        if (barPos > 0) { /* pad final bar with rest */ emit('rest', unitsPerBar - barPos); } else if (items[items.length - 1] === '|Bar') items.pop();
        staves.push({ head, items });
      }
    });
    if (!staves.length) throw new Error('No notes were found in this MIDI file.');
    const out = ['!NoteWorthyComposer(2.75)', ...pre.slice(1)];
    staves.forEach(s => out.push(...s.head, ...s.items)); out.push('!NoteWorthyComposer-End');
    return out.join('\r\n') + '\r\n';
  }
  root.NWCMidiImport = { toText, parse };
})(self);
