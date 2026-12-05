const { chromium } = require('playwright'); const path = require('path'); const http = require('http'); const fs = require('fs');
const root = path.join(__dirname, '..', 'web'); const OUT = process.argv[2] || '/tmp';
const srv = http.createServer((q, r) => { const p = path.join(root, decodeURIComponent(q.url.split('?')[0]) === '/' ? 'index.html' : decodeURIComponent(q.url.split('?')[0]));
  fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': p.endsWith('.html') ? 'text/html' : p.endsWith('.js') ? 'text/javascript' : p.endsWith('.png') ? 'image/png' : 'application/octet-stream' }); r.end(d); } }); });
srv.listen(0, async () => {
  const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 1280, height: 760 } });
  const errs = []; pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); pg.on('pageerror', e => errs.push(String(e)));
  const ok = (n, c) => console.log(c ? 'ok  ' : 'FAIL', n);
  await pg.goto(`http://localhost:${srv.address().port}/index.html`); await pg.waitForTimeout(400);
  await pg.screenshot({ path: OUT + '/ui1-empty.png' });
  ok('menubar has 9 menus', (await pg.$$('.mb-i')).length === 9);
  ok('toolbar buttons', (await pg.$$('#tbs button')).length > 60);
  ok('save disabled w/o doc', await pg.$eval('button[data-c="4"]', e => e.disabled));
  ok('new enabled', !(await pg.$eval('button[data-c="2"]', e => e.disabled)));
  // new blank via dialog
  await pg.click('button[data-c="2"]'); await pg.waitForSelector('.d-ov'); await pg.screenshot({ path: OUT + '/ui2-templates.png' }); await pg.click('.d-btns .def'); await pg.waitForSelector('svg');
  ok('title', (await pg.title()).includes('<SONG1>'));
  for (const k of ['Enter','ArrowUp','Enter','ArrowUp','Enter','Tab','4','Enter','Space']) await pg.keyboard.press(k);
  const n1 = await pg.evaluate(() => window.__nwc.editor.items().length); ok('items typed', n1 >= 6);
  // zoom
  const gw=()=>pg.evaluate(()=>document.querySelector('#page svg').getBoundingClientRect().height); const w0 = await gw(); await pg.click('#tbs button[data-c="48"]'); const w1 = await gw(); ok('zoom in', w1 > w0);
  await pg.click('#tbs button[data-c="49"]'); await pg.click('#tbs button[data-c="49"]'); const w2 = await gw(); ok('zoom out', w2 < w0);
  await pg.click('#tbs button[data-c="48"]');
  // menus
  for (const m of ['File', 'Edit', 'View', 'Staff', 'Insert', 'Notes', 'Tools', 'Window', 'Help']) { await pg.click(`.mb-i:has-text("${m}")`); const c = (await pg.$$('.pm-i')).length; ok('menu ' + m + ' items ' + c, c > 2); if (m === 'Notes') await pg.screenshot({ path: OUT + '/ui3-notes.png' }); await pg.keyboard.press('Escape'); console.log('pm after esc', (await pg.$$('.pm')).length); await pg.mouse.click(5, 400); if (await pg.$('.d-ov')) console.log('DIALOG after', m, await pg.$eval('.d-box h3', e => e.textContent)); }
  // context menu
  const box = await (await pg.$('svg')).boundingBox(); await pg.mouse.click(box.x + 700, box.y + 120);
  await pg.mouse.click(box.x + 80, box.y + 100, { button: 'right' }); await pg.waitForSelector('.pm'); await pg.screenshot({ path: OUT + '/ui4-context.png' });
  const labels = await pg.$$eval('.pm-l', a => a.map(x => x.textContent)); console.log('ctx:', labels.join(' | '));
  ok('ctx has MIDI Control', labels.includes('Midi Control')); ok('ctx has Notation', labels.some(l => /Notation/.test(l)));
  await pg.keyboard.press('Escape'); await pg.mouse.click(5, 500);
  // select a note and right-click -> selection menu
  const note = await pg.$('svg .n'); if (note) { const nb = await note.boundingBox(); await pg.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2); ok('selection', await pg.evaluate(() => !!window.__nwc.editor.sel)); await pg.mouse.click(nb.x + nb.width / 2, nb.y + nb.height / 2, { button: 'right' }); await pg.waitForSelector('.pm'); const l2 = await pg.$$eval('.pm-l', a => a.map(x => x.textContent)); console.log('ctx sel:', l2.join(' | ')); ok('sel ctx has Notes/Properties', l2.includes('Properties...') || l2.some(l => /Properties/.test(l))); await pg.screenshot({ path: OUT + '/ui5-ctxsel.png' }); await pg.keyboard.press('Escape'); await pg.mouse.click(5, 500); }
  // dialogs
  for (const [id, nm] of [[219, 'staffprops'], [11, 'info'], [208, 'pagesetup'], [15, 'review'], [12, 'mixer'], [158, 'mpc'], [157, 'instr'], [148, 'tempo']]) { await pg.evaluate(i => window.__nwc.run(i), id); await pg.waitForSelector('.d-ov', { timeout: 2000 }).catch(() => errs.push('no dialog ' + nm)); await pg.screenshot({ path: OUT + '/ui6-' + nm + '.png' }); await pg.keyboard.press('Escape'); await pg.waitForTimeout(80); }
  // staff props midi tab apply
  await pg.evaluate(() => window.__nwc.run(219)); await pg.waitForSelector('.d-ov'); await pg.click('.d-tab:has-text("Midi")'); await pg.selectOption('select[data-k="Patch"]', '40'); await pg.click('.d-btns .def');
  ok('patch set', await pg.evaluate(() => window.__nwc.editor.getStaffProps().Patch) == '40');
  await pg.keyboard.press('Meta+z'); await pg.keyboard.press('Control+z');
  await pg.screenshot({ path: OUT + '/ui7-final.png' });
  console.log('ERRORS', errs); await b.close(); srv.close();
});
