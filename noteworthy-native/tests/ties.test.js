// MIDI import -> notation -> playback must reproduce every MIDI note (pitch, start, length): held notes become ties, accidentals carry through the bar
global.self = global; const fs = require('fs'), path = require('path');
const NWC = require('../web/nwc.js'); global.NWC = NWC; require('../web/midiimport.js');
const u8 = new Uint8Array(fs.readFileSync(path.join(__dirname, 'fixtures', 'ice_castle_0.mid')));
const m = NWCMidiImport.parse(u8), sc = NWC.parse(NWCMidiImport.toText(u8, 'ice')), pb = NWC.buildPlayback(sc, { keepMuted: true }), q = m.div / 4;
const byCh = {}; m.tracks.forEach(tr => tr.notes.forEach(n => { (byCh[n.ch] = byCh[n.ch] || []).push({ on: Math.round(n.on / q) / 4, off: Math.max(Math.round(n.on / q) + 1, Math.round(n.off / q)) / 4, midi: n.midi }); }));
const chs = Object.keys(byCh).map(Number); let tot = 0, bad = 0;
sc.staves.forEach((st, si) => { const ev = pb.events.filter(e => e.staff === si), used = new Set();
  byCh[chs[si]].forEach(n => { tot++; const j = ev.findIndex((e, i) => !used.has(i) && e.midi === n.midi && Math.abs(e.t - n.on) < 1e-6); if (j < 0 || Math.abs(ev[j].len - (n.off - n.on)) > 1e-6) { bad++; } else used.add(j); }); });
if (bad) throw new Error(bad + ' of ' + tot + ' MIDI notes are not reproduced in playback');
console.log('ties ok:', tot, 'notes reproduced');
// a tie follows the staff position: a sharp tied over a barline stays one long note, while an untied natural after the bar is a new pitch
{ const ev = t => NWC.buildPlayback(NWC.parse(NWC.blankText('') + '\n' + t.join('\n')), {}).events.map(e => [e.midi, e.t, e.len]);
  const a = ev(['|Note|Dur:4th|Pos:#3^', '|Bar', '|Note|Dur:Half|Pos:3']), b = ev(['|Note|Dur:4th|Pos:#3', '|Bar', '|Note|Dur:Half|Pos:3']);
  if (a.length !== 1 || a[0][2] !== 3) throw new Error('accidental tie across a barline not merged: ' + JSON.stringify(a));
  if (b.length !== 2) throw new Error('untied notes must stay separate: ' + JSON.stringify(b)); console.log('tie across barline with accidental ok'); }
// every notehead of a tied chain is highlighted for its own span: the parts of an event add up to its length
{ const bad = pb.events.filter(e => !e.parts || Math.abs(e.parts.reduce((s, p) => s + p.len, 0) - e.len) > 1e-6 || Math.abs(e.parts[0].t - e.t) > 1e-6 || e.parts.some((p, i) => i && Math.abs(p.t - (e.parts[i - 1].t + e.parts[i - 1].len)) > 1e-6));
  if (bad.length) throw new Error(bad.length + ' tied events have inconsistent highlight parts'); console.log('highlight parts ok'); }
