// NoteWorthy 1.75 binary (zlib-wrapped "[NWZ]") must open: header flag bytes + overshooting object count used to break it
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const NWCBin = require('../web/nwcbin.js');
const raw = fs.readFileSync(path.join(__dirname, 'fixtures', 'blindprince_1.nwc'));
const bin = raw.subarray(0, 5).toString() === '[NWZ]' ? zlib.inflateSync(raw.subarray(6)) : raw;
const t = NWCBin.binaryToText(new Uint8Array(bin));
const L = t.split('\r\n');
const staves = L.filter(l => l.startsWith('|AddStaff|')).length, patches = L.filter(l => l.startsWith('|StaffInstrument|')).map(l => /Patch:(\d+)/.exec(l)[1]).join(',');
const notes = L.filter(l => /^\|(Note|Chord)\|/.test(l)).length;
if (staves !== 4) throw new Error('staves ' + staves);
if (patches !== '40,24,0,0' || (t.match(/\|Instrument\|Patch:49/g) || []).length !== 2) throw new Error('patches ' + patches);
if (notes < 100) throw new Error('notes ' + notes);
console.log('v1.75 open ok', staves, 'staves', notes, 'notes');
// a damaged / truncated file still opens what could be read, with a warning
const cut = new Uint8Array(bin.subarray(0, 1000));
const part = NWCBin.binaryToText(cut);
if (!NWCBin.warning && part.split('\r\n').filter(l => l.startsWith('|AddStaff|')).length < 1) throw new Error('truncated file should open partially');
console.log('truncated ok:', (NWCBin.warning || 'no warning').slice(0, 70));
// whole rests alone in a bar fill the measure (6 beats in 12/8), so every staff's bars line up in time
const NWC = require('../web/nwc.js'); global.NWCBin = NWCBin;
const sc = NWC.parse(t);
const starts = sc.staves.map(st => NWC.analyzeStaff(st).els.filter(e => e.type === 'Bar').slice(0, 6).map(e => e.t).join(','));
if (new Set(starts).size !== 1) throw new Error('bars drift between staves: ' + starts.join(' | '));
console.log('bars aligned:', starts[0]);
// the in-line instrument change reaches the MIDI export used for native playback (ch3 and ch4 switch to GM #50)
global.NWC = NWC; global.NWCBin = NWCBin;
const MIDI = require('../web/midi.js').NWCMidi || global.NWCMidi;
const smf = Buffer.from((MIDI || require('../web/midi.js').NWCMidi).exportMidi(sc, 1, { keepMuted: true }));
const pcs = []; for (let k = 14; k < smf.length - 1; k++) if (smf[k] >= 0xC0 && smf[k] <= 0xCF && smf[k + 1] < 128) pcs.push('ch' + ((smf[k] & 15) + 1) + '=#' + (smf[k + 1] + 1));
if (!pcs.includes('ch3=#50') || !pcs.includes('ch4=#50')) throw new Error('in-line instrument change missing in MIDI: ' + pcs.join(' '));
console.log('midi program changes ok');
// NoteWorthy 1.70 (0x0146): all 12 fonts are stored, so the staff count and notes must come out right
{
  const raw2 = fs.readFileSync(path.join(__dirname, 'fixtures', 'dragon2.nwc'));
  const t2 = NWCBin.binaryToText(new Uint8Array(zlib.inflateSync(raw2.subarray(6)))), L2 = t2.split('\r\n');
  const st2 = L2.filter(l => l.startsWith('|AddStaff|')).length, n2 = L2.filter(l => /^\|(Note|Chord)\|/.test(l)).length;
  if (st2 !== 3 || n2 < 50) throw new Error('1.70 file: ' + st2 + ' staves, ' + n2 + ' notes');
  if ((t2.match(/\|Instrument\|Patch:6\|/g) || []).length !== 3) throw new Error('1.70 in-line instruments missing');
  console.log('v1.70 open ok', st2, 'staves', n2, 'notes');
}
// unfamiliar versions: patch the version word of known files to values we have no layout for and expect a (warned) best-effort reading
for (const [name, bytes, nst] of [['blindprince_1.nwc', null, 4], ['dragon2.nwc', null, 3]]) {
  const rawf = fs.readFileSync(path.join(__dirname, 'fixtures', name)), b = Buffer.from(zlib.inflateSync(rawf.subarray(6)));
  for (const v of [0x0150, 0x0160, 0x0148, 0x0300]) {
    const c = Buffer.from(b); c.writeUInt16LE(v, 45);
    const tt = NWCBin.binaryToText(new Uint8Array(c)), n = tt.split('\r\n').filter(l => l.startsWith('|AddStaff|')).length;
    if (n !== nst) throw new Error(name + ' as 0x' + v.toString(16) + ': ' + n + ' staves (want ' + nst + ')');
  }
}
console.log('unfamiliar versions open ok');
