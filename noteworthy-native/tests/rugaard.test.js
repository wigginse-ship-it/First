// Old-format (v2.05) .nwc: 1-based patches, 0-based channels, drum staves, mid-staff instrument change.
const fs = require('fs'), assert = require('assert'), NWC = require('../web/nwc.js');
(async () => {
  const text = await NWC.bytesToText(new Uint8Array(fs.readFileSync(__dirname + '/fixtures/RuGaard.nwc')));
  const s = NWC.parse(text), pb = NWC.buildPlayback(s);
  assert.strictEqual(s.staves.length, 4);
  assert(/\|Channel:10/.test(text) && /Type:Percussion/.test(text));
  assert(/Name:"Brass Section"\|Patch:61/.test(text), 'Brass Section = GM patch 61');
  assert(/\|Instrument\|[^\n]*Patch:60/.test(text), 'French Horn change');
  const perc = {}; pb.events.forEach(e => { perc[e.staff] = (perc[e.staff] || false) || e.perc; });
  assert(perc[2] && perc[3] && !perc[0] && !perc[1]);
  assert(pb.events.some(e => e.staff === 0 && e.patch === 60 && !e.perc));
  console.log('rugaard ok');
})().catch(e => { console.error(e); process.exit(1); });
