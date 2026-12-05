// Compares old-binary decode (2.5 installer samples) to the 2.75 text versions of the same songs.
// OLD_DIR=.../nwc/out/SAMPLES NEW_DIR=.../nwc275/out/SAMPLES node tests/compare.test.js
const fs = require('fs'), path = require('path'); global.self = global; const NWC = require('../web/nwc.js');
const { OLD_DIR, NEW_DIR } = process.env; if (!OLD_DIR || !NEW_DIR) { console.log('set OLD_DIR and NEW_DIR; skipping'); process.exit(0); }
const sig = (o) => { // timeline of sounding things per staff: type, dur, notes
  if (o.kind === 'chord') return (o.rest ? 'R' : 'N') + o.len + ':' + o.notes.map(n => n.midi + (n.tie ? '^' : '')).sort().join(',');
  if (o.type === 'Bar') return 'B'; if (o.type === 'Clef') return 'C' + o.clef; if (o.type === 'Key') return 'K' + Object.entries(o.accs).filter(e => e[1]).map(e => e[0] + e[1]).sort().join('');
  if (o.type === 'TimeSig') return 'T' + o.sig; return null; };
(async () => { let tot = 0, bad = 0;
  for (const f of fs.readdirSync(NEW_DIR).filter(f => /\.nwc$/i.test(f))) {
    if (!fs.existsSync(path.join(OLD_DIR, f))) continue;
    const load = async d => NWC.parse(await NWC.bytesToText(new Uint8Array(fs.readFileSync(path.join(d, f)))));
    let a, b; try { a = await load(OLD_DIR); b = await load(NEW_DIR); } catch (e) { console.log(f, 'ERR', e.message); bad++; continue; }
    if (a.staves.length !== b.staves.length) { console.log(f, 'staff count', a.staves.length, b.staves.length); bad++; continue; }
    let diffs = [], n = 0;
    a.staves.forEach((sa, i) => {
      const A = NWC.analyzeStaff(sa).els.map(sig).filter(Boolean), B = NWC.analyzeStaff(b.staves[i]).els.map(sig).filter(Boolean);
      n += B.length; const m = Math.max(A.length, B.length);
      for (let k = 0; k < m; k++) if (A[k] !== B[k]) { diffs.push(`staff ${i + 1} #${k}: old=${A[k]} new=${B[k]}`); if (diffs.length > 4) break; }
    });
    tot++; if (diffs.length) bad++;
    console.log(f.padEnd(14), diffs.length ? 'DIFF ' + diffs.slice(0, 3).join(' ; ') : 'identical (' + n + ' items)');
  }
  console.log({ compared: tot, withDifferences: bad }); })();
