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
if (patches !== '40,24,0,0') throw new Error('patches ' + patches);
if (notes < 100) throw new Error('notes ' + notes);
console.log('v1.75 open ok', staves, 'staves', notes, 'notes');
// a damaged / truncated file still opens what could be read, with a warning
const cut = new Uint8Array(bin.subarray(0, 1000));
const part = NWCBin.binaryToText(cut);
if (!NWCBin.warning && part.split('\r\n').filter(l => l.startsWith('|AddStaff|')).length < 1) throw new Error('truncated file should open partially');
console.log('truncated ok:', (NWCBin.warning || 'no warning').slice(0, 70));
