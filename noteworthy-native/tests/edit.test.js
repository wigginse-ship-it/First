// Editor logic tests (Node): selection, flags, ties, staff props, lyrics, clipboard
global.self = global; global.NWC = require('../web/nwc.js'); require('../web/editor.js');
const assert = require('assert');
const E = new self.NWCEditor(() => {}); E.load(NWC.parse(NWC.blankText('t')));
['c', 'd', 'e'].forEach(l => E.addLetter(l.toUpperCase()));
const lines = () => E.items().map(i => i.line);
E.setSel(0, 3, 5); E.toggleFlag('Staccato'); assert(lines().slice(3).every(l => /Staccato/.test(l)), 'staccato');
E.toggleFlag('Staccato'); assert(!lines().some(l => /Staccato/.test(l)), 'staccato off');
E.setSel(0, 3, 5); E.setDots(1); assert(/Dotted/.test(lines()[4]), 'dot sel');
E.toggleTie(); assert(/\^/.test(lines()[3]), 'tie');
E.toggleTriplet(); assert(/Triplet=First/.test(lines()[3]) && /Triplet=End/.test(lines()[5]), 'triplet');
E.toggleBeam(); assert(/Beam=First/.test(lines()[3]));
E.setOpt('Stem', 'Up'); assert(/Stem=Up/.test(lines()[3]));
E.stepShift(1);
E.setSel(0, 3, 4); E.copy(); E.caret = E.items().length; const n = E.items().length; E.paste(); assert.equal(E.items().length, n + 2);
E.setStaffProps({ Name: 'Violin', Channel: 3, Patch: 40, Volume: 90, Label: 'Vln' });
const p = E.getStaffProps(); assert.equal(p.Name, 'Violin'); assert.equal(p.Channel, '3'); assert.equal(p.Patch, '40'); assert.equal(p.Label, 'Vln');
E.setLyrics('la-la\nlo'); assert.equal(E.getLyrics(), 'la-la\nlo');
const txt = NWC.serialize(E.score); const re = NWC.parse(txt); assert.equal(re.staves[0].name, 'Violin'); assert.equal(re.staves[0].lyrics[0], 'la-la\nlo');
E.addStaff(); assert.equal(E.score.staves.length, 2); E.deleteStaff(); assert.equal(E.score.staves.length, 1);
E.doUndo(); E.doUndo();
console.log('edit tests ok');
// header insert replaces the existing Key/TimeSig and keeps clef,key,time order
{
  global.window = global; const E = require('../web/editor.js'); require('../web/tools.js');
  const ed = new (global.NWCEditor || E)(() => {}); ed.load(NWC.parse(NWC.blankText('')), true);
  ed.caret = 1; ed.insertLines(['|Key|Signature:D|Tonic:D']);
  let t = ed.items().map(i => i.type + ':' + (i.f.Signature || i.f.Type || '')).join(' ');
  console.assert(t === 'Clef:Treble Key:D TimeSig:4/4', 'key replaced: ' + t);
  ed.caret = 0; ed.insertLines(['|TimeSig|Signature:3/4']);
  t = ed.items().map(i => i.type + ':' + (i.f.Signature || i.f.Type || '')).join(' ');
  console.assert(t === 'Clef:Treble Key:D TimeSig:3/4', 'time replaced: ' + t);
  console.log('header insert ok');
}
