// keys struck together become one chord; spelling and bar accidentals still come out as played
global.self = global; const NWC = require('../web/nwc.js'); global.NWC = NWC; require('../web/editor.js');
const mk = () => { const ed = new NWCEditor(() => {}); ed.load(NWC.parse(NWC.blankText('')), true); return ed; };
const heard = ed => NWC.buildPlayback(ed.score, {}).events.map(e => e.midi + '@' + e.t).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).join(' ');
let ed = mk(); ed.addMidi(60, false); ed.addMidi(64, true); ed.addMidi(67, true);
if (heard(ed) !== '60@0 64@0 67@0') throw new Error('C chord: ' + heard(ed));
ed = mk(); ed.addMidi(60, false); ed.addMidi(62, false); if (heard(ed) !== '60@0 62@1') throw new Error('separate notes: ' + heard(ed));
// a sharp earlier in the bar must not turn the chord's natural into a sharp
ed = mk(); ed.addMidi(66, false); ed.addMidi(65, false); ed.addMidi(62, false); ed.addMidi(69, true);
if (heard(ed) !== '62@2 65@1 66@0 69@2') throw new Error('accidentals: ' + heard(ed));
ed = mk(); ed.addMidi(61, false); ed.addMidi(65, true); ed.addMidi(68, true);
if (heard(ed) !== '61@0 65@0 68@0') throw new Error('black-key chord: ' + heard(ed));
// a dotted chord keeps the dot on every head (the first head already used the dot setting up)
ed = mk(); ed.dur = '8th'; ed.dots = 1; ed.addMidi(60, false); ed.addMidi(64, true); ed.addMidi(67, true);
{ const l = ed.items().map(i => i.line).filter(x => /Chord/.test(x)); if (l.length !== 1 || /Dur2/.test(l[0]) || !/Dur:8th,Dotted/.test(l[0]) || !/Pos:-6,-4,-2/.test(l[0])) throw new Error('dotted chord: ' + l.join(' | ')); }
// bar lines appear by themselves when the measure is full (4/4 unless a time signature says otherwise), chords stay whole
{ ed = mk(); for (let i = 0; i < 9; i++) ed.addMidi(60 + (i % 5), false);
  const kinds = ed.items().map(i => i.type === 'Bar' ? '|' : i.type === 'Note' ? 'n' : '').join('');
  if (kinds !== 'nnnn|nnnn|n') throw new Error('4/4 auto bars: ' + kinds);
  ed = mk(); ed.dur = 'Half'; ed.addMidi(60, false); ed.addMidi(64, true); ed.addMidi(67, true); ed.addMidi(62, false);
  if (ed.items().map(i => i.type === 'Bar' ? '|' : i.type === 'Chord' ? 'C' : i.type === 'Note' ? 'n' : '').join('') !== 'Cn|' ) throw new Error('chord bars: ' + ed.items().map(i => i.type).join());
  ed = mk(); ed.insertLine('|TimeSig|Signature:3/4'); for (let i = 0; i < 4; i++) ed.addMidi(60, false);
  if (ed.items().map(i => i.type === 'Bar' ? '|' : i.type === 'Note' ? 'n' : '').join('') !== 'nnn|n') throw new Error('3/4 auto bars');
  ed.doUndo(); ed.doUndo(); if (ed.items().some(i => i.type === 'Bar')) throw new Error('undo should remove the note and its bar'); }
// ambiguous black keys default to flats, except C# and F#
{ const sp = m => { const e = mk(); e.addMidi(m, false); return e.items().filter(i => i.type === 'Note')[0].line.replace(/.*Pos:/, '').replace(/\|.*/, ''); };
  const want = { 61: '#', 63: 'b', 66: '#', 68: 'b', 70: 'b' };
  for (const k in want) if (!sp(+k).includes(want[k])) throw new Error('spelling ' + k + ' -> ' + sp(+k)); }
console.log('midi input entry ok');
// typing notes with the computer keyboard (letters / rests) also closes full measures, and chord edits still reach the last note
{ const ed2 = mk(); ed2.dur = 'Half'; ed2.addLetter('C'); ed2.addLetter('E');
  if (ed2.items().map(i => i.type === 'Bar' ? '|' : i.type === 'Note' ? 'n' : '').join('') !== 'nn|') throw new Error('letter entry bars');
  ed2.curPos = -4; if (!ed2.addToChord(-4)) throw new Error('could not add to the chord behind the bar'); 
  const k = ed2.items().map(i => i.type === 'Bar' ? '|' : i.type === 'Chord' ? 'C' : i.type === 'Note' ? 'n' : '').join('');
  if (k !== 'nC|') throw new Error('chord behind auto bar: ' + k);
  ed2.dur = '4th'; ed2.rest = true; ed2.addLetter('C'); ed2.addLetter('C'); ed2.addLetter('C'); ed2.addLetter('C');
  if (ed2.items().filter(i => i.type === 'Bar').length !== 2) throw new Error('rests should close a measure too'); console.log('keyboard entry bars ok'); }
