import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':640,'height':300}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(300)
        for skip in (False, True):
            await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; for (const f of G.fighters.slice()) if (f !== p) f.remove();
              const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], 'bull'); e.place(new p.pos.constructor(p.pos.x + fw.x*0.8, 0, p.pos.z + fw.z*0.8)); e.aggro = true; e.maxHp = e.hp = 300; window.__v = e; p.setState(0); p.target = e; p.startAttack('throw'); }""")
            await pg.wait_for_timeout(1500)
            st = await pg.evaluate("() => window.__game.game.cine ? window.__game.game.cine.phase : 'none'")
            if skip: await pg.evaluate("() => { window.__game.press('punch'); window.__game.release('punch'); }")
            await pg.wait_for_timeout(9000 if not skip else 800)
            print('skip' if skip else 'full', 'mid', st, 'after', await pg.evaluate("() => (window.__game.game.cine ? 'still' : 'done') + ' vstate ' + window.__v.state + ' hp ' + window.__v.hp.toFixed(0) + ' pstate ' + window.__game.game.player.state"))
        print(errs[:3]); await b.close()
asyncio.run(main())
