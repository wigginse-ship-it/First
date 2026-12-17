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
console.log('midi input entry ok');
