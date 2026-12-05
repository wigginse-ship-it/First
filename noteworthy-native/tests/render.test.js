// Renders every sample to SVG and checks nothing throws / produces NaN. SAMPLES_DIR=... node tests/render.test.js
const fs = require('fs'), path = require('path');
global.self = global; const NWC = require('../web/nwc.js'); global.NWC = NWC; const R = require('../web/render.js');
const dir = process.env.SAMPLES_DIR; if (!dir) { console.log('SAMPLES_DIR not set; skipping'); process.exit(0); }
(async () => { let bad = 0;
  for (const f of fs.readdirSync(dir).filter(f => /\.nwc$/i.test(f))) {
    try { const s = NWC.parse(await NWC.bytesToText(new Uint8Array(fs.readFileSync(path.join(dir, f)))));
      const t = Date.now(), r = R.render(s, { width: 1000 });
      if (/NaN|undefined|Infinity/.test(r.svg)) throw new Error('bad coordinates in SVG: ' + (r.svg.match(/.{30}(NaN|undefined|Infinity).{20}/) || [])[0]);
      console.log(f.padEnd(24), (r.svg.length / 1024 | 0) + ' KB', (Date.now() - t) + ' ms', 'h=' + r.height);
    } catch (e) { if (/older binary/.test(e.message)) continue; bad++; console.log(f, 'FAIL', e.message); } }
  process.exit(bad ? 1 : 0); })();
