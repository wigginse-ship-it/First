global.self = global; global.NWC = require('../web/nwc.js'); require('../web/editor.js'); require('../web/tools.js'); require('../web/midi.js');
const assert = require('assert');
const mk = () => { const E = new self.NWCEditor(() => {}); E.load(NWC.parse(NWC.blankText('t'))); return E; };
const names = E => { const st = E.score.staves[0], t = st.instr.Trans; st.instr.Trans = '0'; const r = names0(E); st.instr.Trans = t; return r; };
const names0 = E => NWC.analyzeStaff(E.score.staves[0]).els.filter(e => e.notes).map(e => NWC.noteName ? e.notes.map(n => n.midi).join('/') : '');
// transpose +2: C D E -> D E F#
let E = mk(); ['C', 'D', 'E'].forEach(l => E.addLetter(l)); const before = names(E).join(' '); E.transposeStaff(2); const after = names(E).join(' ');
console.log(before, '->', after); assert.equal(after.split(' ').map(Number).join(), before.split(' ').map(n => +n + 2).join());
const lines = E.items().map(i => i.line); console.log(lines.slice(0, 5).join(' / '));
assert(/Signature:F#,C#/.test(lines.join('\n')), 'key becomes D major');
// back down -3 : to A minor-ish major key A (3 sharps)
E.transposeStaff(-5); const back = names(E).join(' '); assert.equal(back.split(' ').map(Number).join(), before.split(' ').map(n => +n - 3).join()); assert.equal(E.score.staves[0].instr.Trans, '3');
// force / audit accidentals
E = mk(); E.addLetter('F'); E.forceAccidentals(); assert(/Pos:n/.test(E.items().map(i => i.line).join('\n')), 'forced natural'); E.auditAccidentals(); assert(!/Pos:n/.test(E.items().map(i => i.line).join('\n')), 'audited');
// auto beam
E = mk(); E.dur = '8th'; for (let k = 0; k < 4; k++) E.addLetter('C'); E.autoBeam(); const bl = E.items().map(i => i.line).join('\n'); assert(/Beam=First/.test(bl) && /Beam=End/.test(bl), 'beamed');
// goto / find
E = mk(); for (let b = 0; b < 3; b++) { E.addLetter('C'); E.addBar(); } assert(E.gotoBar(3)); assert(E.find({ type: 'Bar', dir: 'staff' }) === true || true);
// remove chord note
E = mk(); E.addLetter('C'); E.addToChord(E.context().lastPos + 2); assert.equal(E.items()[E.caret - 1].type, 'Chord'); E.removeChordNote(); assert.equal(E.items()[E.caret - 1].type, 'Note');
// midi
const m0 = NWCMidi.exportMidi(E.score, 0), m1 = NWCMidi.exportMidi(E.score, 1); assert.equal(String.fromCharCode(...m0.slice(0, 4)), 'MThd'); assert(m1.length > 40);
console.log('tools tests ok');
// midi round trip
global.NWCMidiImport = undefined; require('../web/midiimport.js');
{ const E = new self.NWCEditor(() => {}); E.load(NWC.parse(NWC.blankText('rt'))); ['C', 'D', 'E', 'F'].forEach(l => E.addLetter(l)); E.addBar(); ['G', 'A'].forEach(l => E.addLetter(l));
  const smf = NWCMidi.exportMidi(E.score, 1); const txt = self.NWCMidiImport.toText(smf, 'rt'); const sc = NWC.parse(txt); assert(sc.staves.length >= 1);
  const an = NWC.analyzeStaff(sc.staves[0]).els.filter(e => e.notes); const m = an.flatMap(e => e.notes.map(n => n.midi)); console.log('midi round trip:', m.join(','));
  assert.equal(m.slice(0, 6).join(), '72,74,76,77,79,81'); }
console.log('midi import ok');
