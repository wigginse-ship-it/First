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
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; p.maxHp = p.hp = 1e5; gm.mod = 'volatile';
          for (const f of G.fighters.slice()) if (f !== p) f.remove();
          const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], 'bull'); e.mech = null; e.react = null;
          e.place(new p.pos.constructor(p.pos.x + fw.x*2.2, 0, p.pos.z + fw.z*2.2)); e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.walkSpeed = 0; e.runSpeed = 0;
          e.hp = 1; e.openT = 1; e.takeHit(p, G.MOVES.straight, e.pos.clone().setY(1.2)); window.__e = e; }""")
        for ms, nm in [(650, 'a'), (900, 'b'), (2600, 'c')]:
            await pg.wait_for_timeout(ms - {'a': 0, 'b': 650, 'c': 900}[nm])
            info = await pg.evaluate("() => { const g = window.__game.gibs; return g.length + ' gibs, resting ' + g.filter(b => b.rest).length + ', avg height ' + (g.reduce((a, b) => a + b.g.position.y, 0) / Math.max(1, g.length)).toFixed(2); }")
            print(nm, info); await pg.screenshot(path=f'/tmp/t16_{nm}.jpg', type='jpeg', quality=60)
        await pg.evaluate("() => { const gm = window.__game.game; gm.floor++; gm.build(); }"); await pg.wait_for_timeout(300)
        print('after new floor gibs', await pg.evaluate("() => window.__game.gibs.length"))
        print(errs[:3]); await b.close()
asyncio.run(main())
