import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':844,'height':390}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(500)
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; G.setRunning(false); p.maxHp = p.hp = 1e5;
          window.__mk = (role, d = 1.0) => { for (const f of G.fighters.slice()) if (f !== p) f.remove(); const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], role); e.mech = null; e.react = null; e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.maxHp = e.hp = 400; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.target = p; p.setState(0); return e; };
          window.__run = (n) => { for (let i = 0; i < n; i++) { gm.step(1/60); G.cam.update(1/60); } }; }""")
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, out = {};
          const tryIt = (btn, stickY) => { const e = window.__mk('bull'); p.stick = { x: 0, y: stickY }; input_hold(stickY); G.press(btn); G.release(btn); window.__run(2); const n = p.atkName; window.__run(60); input_hold(0); return n + ' dmg ' + (400 - e.hp).toFixed(1); };
          function input_hold(y) { G.input.held.up = y < 0; G.input.held.down = y > 0; }
          out.base = tryIt('pk', 0) + ' | ' + tryIt('kg', 0);
          out.locked_fwd = tryIt('pk', -1) + ' | ' + tryIt('kg', -1);
          p.gainXp(99999); out.level = p.level + ' unlocked ' + [...p.unlocked].join(',');
          out.fwd = tryIt('pk', -1) + ' | ' + tryIt('kg', -1);
          out.back = tryIt('pk', 1) + ' | ' + tryIt('kg', 1);
          // cancel jab into special
          const e = window.__mk('bull'); p.startAttack('jab'); window.__run(6); G.press('kg'); G.release('kg'); let seen = ''; for (let i = 0; i < 40; i++) { window.__run(1); if (p.atkName !== 'jab') { seen = p.atkName; break; } } out.cancel = 'jab -> ' + seen;
          return out; }""")
        for k, v in r.items(): print(k, '=>', v)
        # themes
        for fl in range(1, 7):
            await pg.evaluate("(fl) => { const gm = window.__game.game; for (const f of window.__game.fighters.slice()) if (f !== gm.player) f.remove(); gm.floor = fl; gm.build(); window.__game.cam.snap(); }", fl)
            await pg.evaluate("() => { const gm = window.__game.game; for (const f of window.__game.fighters.slice()) if (f !== gm.player) f.remove(); window.__run(30); }")
            await pg.wait_for_timeout(150); await pg.screenshot(path=f'/tmp/t12_f{fl}.jpg', type='jpeg', quality=55)
        # camera against a wall: walk player into a wall on the right
        res = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; const S = G.solid; let best = null;
          for (let a = 0; a < 16 && !best; a++) { const ang = a * Math.PI / 8, dx = Math.cos(ang), dz = Math.sin(ang); for (let d = 0.2; d < 12; d += 0.1) { const x = p.pos.x + dx * d, z = p.pos.z + dz * d; if (S(x, 1, z)) { best = { x: x - dx * 0.45, z: z - dz * 0.45, ang }; break; } } }
          p.place(new p.pos.constructor(best.x, 0, best.z)); p.rotY = p.prevRot = best.ang + Math.PI / 2; G.cam.snap(); window.__run(40);
          const c = G.camera.position; return 'cam inside wall: ' + S(c.x, c.y, c.z) + ' len ' + G.cam.len.toFixed(2) + ' sh ' + G.cam.sh.toFixed(2); }""")
        print(res); await pg.wait_for_timeout(150); await pg.screenshot(path='/tmp/t12_wall.jpg', type='jpeg', quality=55)
        print(errs[:4]); await b.close()
asyncio.run(main())
