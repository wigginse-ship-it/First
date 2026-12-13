import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1100,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800)
        await pg.click('#go'); await pg.wait_for_timeout(300)
        # move timing table
        t = await pg.evaluate("() => Object.entries(window.__game.MOVES).map(([k,m]) => k+':'+m.startup+'/'+m.active+'/'+m.recovery+'/'+m.limb).join(' ')")
        print(t)
        # jump attacks + specials against a dummy
        await pg.evaluate("""() => { const G = window.__game, p = G.game.player;
          const e = G.fighters.find(f => f !== p && f.constructor.name === 'Enemy');
          for (const f of G.fighters.slice()) if (f !== p && f !== e) f.remove();
          window.__e = e; e.aggroRange = 0; e.maxHp = e.hp = 9999;
          const fw = p.forward(); e.place(new p.pos.constructor(p.pos.x + fw.x*1.6, 0, p.pos.z + fw.z*1.6)); }""")
        async def tap(k, hold=60):
            await pg.keyboard.down(k); await pg.wait_for_timeout(hold); await pg.keyboard.up(k)
        res = []
        for label, seq in [('jump+P', ['Space','KeyJ']), ('jump+K', ['Space','KeyK'])]:
            await pg.evaluate("() => { const G=window.__game,p=G.game.player,e=window.__e; const fw=p.forward(); e.place(new p.pos.constructor(p.pos.x+fw.x*1.7,0,p.pos.z+fw.z*1.7)); e.hp=9999; window.__hits=0; e.__h = e.__h || (()=>{}); }")
            hp0 = await pg.evaluate("() => window.__e.hp")
            await tap(seq[0]); await pg.wait_for_timeout(120); await tap(seq[1])
            await pg.wait_for_timeout(250)
            nm = await pg.evaluate("() => window.__game.game.player.atkName + '/' + window.__game.game.player.state")
            await pg.wait_for_timeout(1300)
            hp1 = await pg.evaluate("() => window.__e.hp")
            res.append((label, nm, round(hp0-hp1,1)))
        await pg.evaluate("() => { const p = window.__game.game.player; p.gainXp(10000); }")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/f_levelup.png')
        lv = await pg.evaluate("() => { const p=window.__game.game.player; return p.level + ' ' + [...p.unlocked].join(','); }")
        res.append(('level', lv))
        await pg.wait_for_timeout(3500)
        for label, key, stick in [('fwd+P','KeyJ','KeyW'), ('back+K','KeyK','KeyS'), ('fwd+K','KeyK','KeyW')]:
            await pg.evaluate("() => { const G=window.__game,p=G.game.player,e=window.__e; const fw=p.forward(); e.place(new p.pos.constructor(p.pos.x+fw.x*1.5,0,p.pos.z+fw.z*1.5)); p.target = e; }")
            await pg.keyboard.down(stick); await pg.wait_for_timeout(60); await tap(key); await pg.wait_for_timeout(100); await pg.keyboard.up(stick)
            nm = await pg.evaluate("() => window.__game.game.player.atkName")
            await pg.wait_for_timeout(1500)
            res.append((label, nm))
        # food lineup
        await pg.evaluate("""() => { const G = window.__game, p = G.game.player; G.setRunning(false); G.cam.update = () => {};
          const V = p.pos.constructor, keys = Object.keys(G.FOODS); p.obj.visible = false; if (window.__e) window.__e.obj.visible = false;
          keys.forEach((k, i) => G.spawnPickup(k, new V(p.pos.x + (i - 5) * 0.55, 0, p.pos.z - 2)));
          G.camera.position.set(p.pos.x, 1.4, p.pos.z + 0.6); G.camera.lookAt(p.pos.x, 0.5, p.pos.z - 2); }""")
        await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/f_food.png')
        for r in res: print(r)
        print(errs[:5])
        await b.close()
asyncio.run(main())
