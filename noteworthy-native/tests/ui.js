// UI smoke test: blank workspace -> File>New -> type notes -> open old binary file
const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const root = path.join(__dirname, '..', 'web'); const OUT = process.argv[2] || '/tmp'; const old = process.argv[3];
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]); const p = u === '/__old' ? old : path.join(root, u === '/' ? 'index.html' : u);
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : 'application/octet-stream' }); r.end(d); } }); });
srv.listen(0, async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1100, height: 700 } });
  const errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('pageerror', e => errs.push(String(e)));
  await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForTimeout(500);
  await pg.screenshot({ path: OUT + '/ui1-empty.png' });
  console.log('save disabled at start:', await pg.$eval('#b-save', e => e.disabled), 'svg:', !!(await pg.$('svg')));
  await pg.click('#b-new'); await pg.waitForSelector('svg');
  await pg.keyboard.type('cdefg'); await pg.keyboard.press('|'); await pg.keyboard.type('5ab'); await pg.keyboard.press('Backspace');
  await pg.click('#keys [data-m="61"]');
  console.log('status:', await pg.$eval('#st-pos', e => e.textContent), '|', await pg.$eval('#st-staff', e => e.textContent));
  console.log('title:', await pg.title());
  const box = await (await pg.$('svg')).boundingBox(); await pg.mouse.click(box.x + 600, box.y + 100);
  await pg.screenshot({ path: OUT + '/ui2-edit.png' });
  if (old) { await pg.evaluate(async () => { const b = new Uint8Array(await (await fetch('/__old')).arrayBuffer()); await window.__nwc.openBytes('old.nwc', b); }); await pg.waitForTimeout(500); await pg.screenshot({ path: OUT + '/ui3-old.png' }); }
  console.log('ERRORS', errs); await b.close(); srv.close();
});
