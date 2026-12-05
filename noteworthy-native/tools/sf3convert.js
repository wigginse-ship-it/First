// Converts one-preset SF3 files (GeneralUser GS cut per GM program) into compact sampler files for the web build.
// usage: node sf3convert.js <srcDir> <outDir>
// out file (base64 text, because the artifact host only serves text-like extensions): [u32 headerLen][header JSON utf8][mp3 blobs...]; header.zones[i] = {k:[lo,hi], v:[lo,hi], root, tune, sr, loop:[s,e]|null, a,d,s,r (sec/ratio), g (gain), pan, o, n}
const fs = require('fs'), path = require('path'), cp = require('child_process'), os = require('os');
const [src, out] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sf3-'));
function riff(buf, off, end, cb) { while (off + 8 <= end) { const id = buf.toString('latin1', off, off + 4), n = buf.readUInt32LE(off + 4); if (id === 'LIST') cb('LIST:' + buf.toString('latin1', off + 8, off + 12), off + 12, off + 8 + n); else cb(id, off + 8, off + 8 + n); off += 8 + n + (n & 1); } }
function parse(buf) {
  const c = {}; let smpl = null;
  riff(buf, 12, buf.length, (id, s, e) => { if (id === 'LIST:sdta') riff(buf, s, e, (i2, s2, e2) => { if (i2 === 'smpl') smpl = [s2, e2]; }); if (id === 'LIST:pdta') riff(buf, s, e, (i2, s2, e2) => { c[i2] = [s2, e2]; }); });
  const rec = (name, size, f) => { const [s, e] = c[name]; const r = []; for (let o = s; o + size <= e; o += size) r.push(f(o)); return r; };
  const gens = (name) => rec(name, 4, o => ({ op: buf.readUInt16LE(o), lo: buf.readUInt8(o + 2), hi: buf.readUInt8(o + 3), amt: buf.readInt16LE(o + 2), u: buf.readUInt16LE(o + 2) }));
  const bags = name => rec(name, 4, o => ({ g: buf.readUInt16LE(o), m: buf.readUInt16LE(o + 2) }));
  const phdr = rec('phdr', 38, o => ({ name: buf.toString('latin1', o, o + 20).replace(/\0.*/, ''), preset: buf.readUInt16LE(o + 20), bank: buf.readUInt16LE(o + 22), bag: buf.readUInt16LE(o + 24) }));
  const inst = rec('inst', 22, o => ({ name: buf.toString('latin1', o, o + 20).replace(/\0.*/, ''), bag: buf.readUInt16LE(o + 20) }));
  const shdr = rec('shdr', 46, o => ({ name: buf.toString('latin1', o, o + 20).replace(/\0.*/, ''), start: buf.readUInt32LE(o + 20), end: buf.readUInt32LE(o + 24), ls: buf.readUInt32LE(o + 28), le: buf.readUInt32LE(o + 32), sr: buf.readUInt32LE(o + 36), root: buf.readUInt8(o + 40), corr: buf.readInt8(o + 41), type: buf.readUInt16LE(o + 44) }));
  return { smpl, phdr, inst, shdr, pbag: bags('pbag'), pgen: gens('pgen'), ibag: bags('ibag'), igen: gens('igen') };
}
function zonesOf(bagList, genList, i, n, last) { // returns [{gens:{op:rec}}] with global zone merged
  const zs = []; let glob = {};
  for (let b = bagList[i].bag; b < bagList[i + 1].bag; b++) { const g = {}; for (let k = genList.bagG(b); k < genList.bagG(b + 1); k++) { const x = genList.list[k]; g[x.op] = x; } zs.push(g); }
  return zs;
}
const tc = v => Math.pow(2, v / 1200);
const files = fs.readdirSync(src).filter(f => /^(p\d+|drums|click)\.sf3$/.test(f)).sort(); let total = 0;
for (const f of files) {
  const buf = fs.readFileSync(path.join(src, f)), P = parse(buf);
  const ph = P.phdr[0]; // single preset
  const pz = []; for (let b = ph.bag; b < P.phdr[1].bag; b++) { const g = {}; for (let k = P.pbag[b].g; k < P.pbag[b + 1].g; k++) g[P.pgen[k].op] = P.pgen[k]; pz.push(g); }
  const pglob = pz.length && pz[0][41] === undefined ? pz[0] : {};
  const zones = [], blobs = new Map(); let ofs = 0; const bl = [];
  const sampleBlob = id => {
    if (blobs.has(id)) return blobs.get(id); const sh = P.shdr[id]; const comp = sh.type & 0x10;
    const a = path.join(tmp, comp ? 'a.ogg' : 'a.raw'), b = path.join(tmp, 'a.mp3');
    fs.writeFileSync(a, comp ? buf.subarray(P.smpl[0] + sh.start, P.smpl[0] + sh.end) : buf.subarray(P.smpl[0] + sh.start * 2, P.smpl[0] + sh.end * 2));
    cp.execFileSync('ffmpeg', ['-v', 'error', '-y', ...(comp ? [] : ['-f', 's16le', '-ar', String(sh.sr), '-ac', '1']), '-i', a, '-ac', '1', '-codec:a', 'libmp3lame', '-q:a', '5', b]);
    const mp = fs.readFileSync(b); const r = { o: ofs, n: mp.length }; ofs += mp.length; bl.push(mp); blobs.set(id, r); return r;
  };
  for (const prz of pz) {
    if (prz === pglob && pz.length > 1 && prz[41] === undefined) continue;
    const ii = prz[41] ? prz[41].u : null; if (ii === null) continue;
    const iz = []; for (let b = P.inst[ii].bag; b < P.inst[ii + 1].bag; b++) { const g = {}; for (let k = P.ibag[b].g; k < P.ibag[b + 1].g; k++) g[P.igen[k].op] = P.igen[k]; iz.push(g); }
    const iglob = iz.length && iz[0][53] === undefined ? iz[0] : {};
    for (const z of iz) {
      if (z[53] === undefined) continue; const sh = P.shdr[z[53].u]; if (sh.type & 0x8000) continue;
      const G = (op, d) => { const x = z[op] || iglob[op]; const px = prz[op] || pglob[op]; let v = x ? x.amt : d; if (px && [34, 35, 36, 37, 38, 48, 17, 51, 52].includes(op)) v += px.amt; return v; };
      const rng = (op, d) => { const x = z[op] || iglob[op]; const px = prz[op] || pglob[op]; let lo = x ? x.lo : d[0], hi = x ? x.hi : d[1]; if (px) { lo = Math.max(lo, px.lo); hi = Math.min(hi, px.hi); } return [lo, hi]; };
      const k = rng(43, [0, 127]), v = rng(44, [0, 127]); if (k[0] > k[1] || v[0] > v[1]) continue;
      const mode = (z[54] || iglob[54] || { u: 0 }).u & 3; const root = (z[58] || iglob[58]) ? (z[58] || iglob[58]).amt : sh.root;
      const tune = G(51, 0) * 100 + G(52, 0) + sh.corr;
      const env = c => tc(G(c, -12000));
      const sus = Math.pow(10, -G(37, 0) / 200); // sustain attenuation in cB
      const att = Math.pow(10, -G(48, 0) / 200);
      const bb = sampleBlob(z[53].u);
      const loop = (mode === 1 || mode === 3) ? [sh.ls, sh.le] : null;
      zones.push({ k, v, root: root === -1 ? sh.root : root, tune: Math.round(tune), sr: sh.sr, loop, a: +env(34).toFixed(4), h: +env(35).toFixed(4), d: +env(36).toFixed(4), s: +Math.min(1, sus).toFixed(4), r: +env(38).toFixed(4), g: +att.toFixed(4), pan: (G(17, 0)) / 500, sc: (z[56] || iglob[56] || { amt: 100 }).amt, o: bb.o, n: bb.n, ex: (z[57] || iglob[57] || { u: 0 }).u });
    }
  }
  const head = Buffer.from(JSON.stringify({ name: ph.name, zones })); const len = Buffer.alloc(4); len.writeUInt32LE(head.length);
  const outBuf = Buffer.concat([len, head, ...bl]); fs.writeFileSync(path.join(out, f.replace('.sf3', '.txt')), outBuf.toString('base64')); total += outBuf.length;
  console.log(f, ph.name, zones.length, 'zones', outBuf.length);
}
console.log('total', total);
