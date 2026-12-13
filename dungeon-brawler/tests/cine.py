import asyncio, sys
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':844,'height':390}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(300)
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; G.setRunning(false); for (const f of G.fighters.slice()) if (f !== p) f.remove();
          const fw = p.forward(); p.maxHp = p.hp = 1e4;
          const mk = (d, s) => { const e = gm.spawnEnemy(G.world.rooms[G.world.start], 'ironhide'); e.place(new p.pos.constructor(p.pos.x + fw.x*d - fw.z*s, 0, p.pos.z + fw.z*d + fw.x*s)); e.maxHp = e.hp = 300; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.blockSkill = 0; return e; };
          window.__v = mk(0.8, 0); window.__b = mk(3.4, 0.1); p.target = window.__v; p.setState(0); p.startAttack('throw'); }""")
        shots = [10, 40, 70, 120, 160, 200, 230, 260, 290, 330]
        n = 0; log = []
        for i in range(400):
            info = await pg.evaluate("""() => { const G = window.__game, gm = G.game; gm.step(1/60); const C = gm.cine;
               G.cam.update(1/60); return C ? C.phase + ' t' + C.t.toFixed(2) + ' k' + C.kneeN + ' V' + window.__v.pos.y.toFixed(2) + ' A' + gm.player.anim.name + ' v' + window.__v.anim.name : 'none'; }""")
            if i % 20 == 0: log.append(f'{i}:{info}')
            if i in shots:
                await pg.evaluate("() => { window.__game.renderOnce && window.__game.renderOnce(); }")
                await pg.wait_for_timeout(60)
                await pg.screenshot(path=f'/tmp/cine_{i:03d}.jpg', type='jpeg', quality=60)
            if info == 'none' and i > 20: break
        print('\n'.join(log))
        r = await pg.evaluate("() => ({ vhp: window.__v.hp.toFixed(1), vstate: window.__v.state, bhp: window.__b.hp.toFixed(1), bstate: window.__b.state, dist: Math.hypot(window.__v.pos.x - window.__game.game.player.pos.x, window.__v.pos.z - window.__game.game.player.pos.z).toFixed(2), pstate: window.__game.game.player.state })")
        print(r, errs[:4]); await b.close()
asyncio.run(main())
