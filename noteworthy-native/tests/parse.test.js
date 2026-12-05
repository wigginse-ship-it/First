// Run: SAMPLES_DIR=/path/to/SAMPLES node tests/parse.test.js
const fs = require('fs'), path = require('path'), NWC = require('../web/nwc.js');
const dir = process.env.SAMPLES_DIR;
if (!dir) { console.log('SAMPLES_DIR not set; skipping'); process.exit(0); }
(async () => {
  let ok = 0, legacy = 0, fail = 0;
  for (const f of fs.readdirSync(dir).filter(f => /\.nwc$/i.test(f))) {
    try {
      const text = await NWC.bytesToText(new Uint8Array(fs.readFileSync(path.join(dir, f))));
      const s = NWC.parse(text), pb = NWC.buildPlayback(s);
      if (!s.staves.length) throw new Error('no staves');
      const sec = pb.total; // quarter notes
      console.log(f.padEnd(24), 'staves', s.staves.length, 'notes', pb.events.length, 'quarters', sec.toFixed(1), JSON.stringify(s.info.Title));
      ok++;
    } catch (e) { if (/older binary/.test(e.message)) { legacy++; console.log(f.padEnd(24), 'legacy binary (skipped)'); } else { fail++; console.log(f, 'FAIL', e.message); } }
  }
  console.log({ ok, legacy, fail }); process.exit(fail ? 1 : 0);
})();
