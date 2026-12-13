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
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; p.maxHp = p.hp = 1e5; gm.mod = null;
          for (const f of G.fighters.slice()) if (f !== p) f.remove();
          const r0 = G.world.rooms[G.world.start]; p.place(new p.pos.constructor((r0.x + r0.w / 2) * 2, 0, (r0.y + r0.h / 2) * 2));
          const fw = p.forward(); const e = gm.spawnEnemy(r0, 'bull'); e.mech = null; e.react = null;
          e.place(new p.pos.constructor(p.pos.x + fw.x*1.0, 0, p.pos.z + fw.z*1.0)); e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.walkSpeed = 0; e.runSpeed = 0;
          e.hp = 1; e.openT = 1; p.target = e; p.startAttack('roundhouse'); }""")
        for ms, nm in [(500, 'a'), (900, 'b')]:
            await pg.wait_for_timeout(ms - (0 if nm == 'a' else 500))
            print(nm, await pg.evaluate("() => window.__game.game.killCine ? 'killcam t ' + window.__game.game.killCine.t.toFixed(2) : 'none'"))
            await pg.screenshot(path=f'/tmp/t17_{nm}.jpg', type='jpeg', quality=60)
        await pg.wait_for_timeout(1500)
        print('later', await pg.evaluate("() => window.__game.game.killCine ? 'still' : 'ended'"))
        print(errs[:3]); await b.close()
asyncio.run(main())
