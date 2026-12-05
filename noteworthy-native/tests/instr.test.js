global.window = global; global.self = global; global.NWC = require('../web/nwc.js'); const NWC = global.NWC; require('../web/midi.js');
const txt = `!NoteWorthyComposer(2.75)
|AddStaff|Name:"A"|Group:"Standard"
|StaffProperties|EndingBar:Section Close|Visible:Y|Channel:1|Volume:100|StereoPan:64
|StaffInstrument|Name:"Piano"|Patch:0|Trans:0|DynVel:10,30,45,60,75,92,108,127
|Clef|Type:Treble
|Note|Dur:4th|Pos:0
|Instrument|Name:"Violin"|Patch:40|Trans:0|DynVel:10,30,45,60,75,92,108,127|Pos:13
|Dynamic|Style:ppp|Pos:-8
|Note|Dur:4th|Pos:2
`;
const sc = NWC.parse(txt), pb = NWC.buildPlayback(sc);
console.assert(pb.events[0].patch === 0 && pb.events[1].patch === 40, 'patches', pb.events.map(e => e.patch));
console.assert(pb.patches.length === 1 && pb.patches[0].patch === 40 && pb.patches[0].t === 1, 'patch change');
console.assert(pb.events[1].vel === 10, 'dyn vel', pb.events[1].vel);
const smf = NWCMidi.exportMidi(sc, 1); let found = false; for (let i = 0; i < smf.length - 1; i++) if (smf[i] === 0xC0 && smf[i + 1] === 40) found = true;
console.assert(found, 'program change 40 in SMF'); console.log('instrument tests ok');
