// Renders a sample in Chromium and screenshots it: node tests/shot.js <file.nwc> <out.png> [height]
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const [,, file, out, hh] = process.argv; const root = path.join(__dirname, '..', 'web');
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = u.startsWith('/__f') ? file : path.join(root, u === '/' ? 'index.html' : u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); } }); });
srv.listen(0, async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: +hh || 900 }, deviceScaleFactor: 1.3 });
  const errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto(`http://localhost:${srv.address().port}/index.html?file=/__f/x.nwc`); await pg.waitForSelector('svg', { timeout: 15000 }).catch(() => {}); await pg.waitForTimeout(600);
  await pg.screenshot({ path: out }); if (errs.length) console.log('ERRORS', errs); await b.close(); srv.close();
});
