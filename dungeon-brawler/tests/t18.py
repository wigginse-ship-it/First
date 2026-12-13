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
        n = await pg.evaluate("() => { const gm = window.__game.game; let ok = 0; for (let i = 0; i < 40; i++) { gm.floor = 1; gm.build(); if (window.__game.world.door) ok++; } for (let i = 0; i < 20 && !window.__game.world.door; i++) gm.build(); return ok; }")
        print('doors found in', n, '/ 40 floors')
        # walk up to the sealed door
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, D = G.world.door; p.maxHp = p.hp = 1e5;
          for (const f of G.fighters.slice()) if (f !== p) f.remove();
          const c = { x: (D.x + 0.5) * 2, z: (D.y + 0.5) * 2 }; p.place(new p.pos.constructor(c.x - D.dx * 3.2, 0, c.z - D.dy * 3.2)); p.rotY = p.prevRot = Math.atan2(-D.dx, -D.dy); G.cam.snap(); }""")
        await pg.wait_for_timeout(600); await pg.screenshot(path='/tmp/t18_sealed.jpg', type='jpeg', quality=60)
        await pg.evaluate("() => { const gm = window.__game.game; gm.bossAlive = false; window.__game.game.player.pos; }")
        await pg.evaluate("() => { const gm = window.__game.game; gm.bossAlive = false; }")
        await pg.evaluate("() => { const G = window.__game; G.game.bossAlive = false; }")
        await pg.evaluate("() => { const G = window.__game; G.game.bossAlive = false; G.game.bossFight = null; }")
        await pg.evaluate("() => { window.__game.game.bossAlive = false; }")
        await pg.evaluate("() => { const G = window.__game; G.game.bossAlive = false; (G.unseal || (() => {}))(); }")
        await pg.evaluate("() => { const G = window.__game; G.game.bossAlive = false; G.game.unsealForTest && G.game.unsealForTest(); }")
        await pg.evaluate("() => { const b = window.__game.fighters.find(f => f.boss); }")
        # kill boss quickly via direct unseal function exposed? use resolve: emulate boss death
        await pg.evaluate("() => { const G = window.__game, gm = G.game; gm.bossAlive = false; G.unsealStairs(); }")
        await pg.wait_for_timeout(1800); await pg.screenshot(path='/tmp/t18_open.jpg', type='jpeg', quality=60)
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, D = G.world.door; const c = { x: (D.x + 0.5) * 2, z: (D.y + 0.5) * 2 }; p.place(new p.pos.constructor(c.x - D.dx * 1.0, 0, c.z - D.dy * 1.0)); }""")
        await pg.wait_for_timeout(500); print('deal', await pg.evaluate("() => JSON.stringify(window.__game.game.deal)"))
        await pg.keyboard.press('KeyY')
        for ms, nm in [(700, 'a'), (1500, 'b'), (2500, 'c'), (3200, 'd')]:
            await pg.wait_for_timeout(ms - {'a': 0, 'b': 700, 'c': 1500, 'd': 2500}[nm])
            st = await pg.evaluate("() => { const g = window.__game.game; return 'floor ' + g.floor + ' cine ' + (g.descendCine ? g.descendCine.t.toFixed(2) + (g.descendCine.built ? ' built' : '') : 'none') + ' py ' + g.player.pos.y.toFixed(2); }")
            print(nm, st); await pg.screenshot(path=f'/tmp/t18_{nm}.jpg', type='jpeg', quality=60)
        print(errs[:3]); await b.close()
asyncio.run(main())
