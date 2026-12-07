// Beautify must leave pitches, starts and lengths exactly as they were
global.self = global; const fs = require('fs'), path = require('path');
const NWC = require('../web/nwc.js'); global.NWC = NWC; require('../web/nwcbin.js'); require('../web/midiimport.js'); require('../web/editor.js'); require('../web/tools.js');
const Editor = global.NWCEditor || NWC.Editor || (global.Editor);
(async () => {
  const fx = f => new Uint8Array(fs.readFileSync(path.join(__dirname, 'fixtures', f)));
  const texts = { ice: NWCMidiImport.toText(fx('ice_castle_0.mid'), 'ice') };
  for (const f of ['blindprince_1.nwc', 'dragon2.nwc', 'RuGaard.nwc']) texts[f] = await NWC.bytesToText(fx(f));
  for (const [k, t] of Object.entries(texts)) {
    const ed = new Editor(() => {}); ed.load(NWC.parse(t), true);
    const snd = () => NWC.buildPlayback(ed.score, { keepMuted: true }).events.map(e => e.staff + ':' + e.midi + ':' + Math.round(e.t * 1e4) + ':' + Math.round(e.len * 1e4)).sort().join('|');
    const a = snd(), r = ed.beautify(), b = snd();
    if (r.refused || a !== b) throw new Error(k + ': beautify changed the music ' + JSON.stringify(r));
    const txt = NWC.serialize(ed.score); const again = NWC.parse(txt); ed.score = again;
    console.log(k, 'ok', JSON.stringify(r), 'beams', (txt.match(/Beam/g) || []).length);
  }
})().catch(e => { console.error(e.message); process.exit(1); });
