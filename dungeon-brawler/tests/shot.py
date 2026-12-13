import asyncio, sys
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg = await b.new_page(viewport={'width':1280,'height':720})
        errs=[]
        pg.on('console', lambda m: errs.append(m.type+': '+m.text) if m.type in ('error','warning') else None)
        pg.on('pageerror', lambda e: errs.append('PAGEERROR '+str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html')
        await pg.wait_for_timeout(1500)
        await pg.screenshot(path='/tmp/w0_intro.png')
        await pg.click('#go')
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player;
          const hum = G.fighters.find(f => f !== p && f.constructor.name === 'Enemy');
          const sl = G.fighters.find(f => f.constructor.name === 'Slime');
          for (const f of G.fighters.slice()) if (f !== p && f !== hum && f !== sl) f.remove();
          const fw = p.forward();
          hum.place({x: p.pos.x + fw.x*1.3, y:0, z: p.pos.z + fw.z*1.3, clone(){}}.x !== undefined ? new p.pos.constructor(p.pos.x + fw.x*1.3, 0, p.pos.z + fw.z*1.3) : null);
          hum.aggroRange = 0; hum.target = p; p.target = hum;
          if (sl) { sl.place(new p.pos.constructor(p.pos.x + fw.x*3 - 1.4, 0, p.pos.z + fw.z*3)); sl.aggroRange = 0; }
          window.__hum = hum; }""")
        await pg.wait_for_timeout(1200)
        await pg.screenshot(path='/tmp/w1_lock.png')
        # punch combo
        for k in ['KeyJ','KeyJ','KeyJ']:
            await pg.keyboard.down(k); await pg.wait_for_timeout(60); await pg.keyboard.up(k); await pg.wait_for_timeout(150)
        await pg.wait_for_timeout(50)
        await pg.screenshot(path='/tmp/w2_combo.png')
        info = await pg.evaluate("() => ({hp: window.__hum.hp, max: window.__hum.maxHp, state: window.__hum.state, fps: Math.round(window.__game.game.player.hp)})")
        print('enemy after combo', info)
        await pg.wait_for_timeout(1500)
        await pg.keyboard.down('KeyK'); await pg.wait_for_timeout(60); await pg.keyboard.up('KeyK')
        await pg.wait_for_timeout(230)
        await pg.screenshot(path='/tmp/w3_kick.png')
        print('\n'.join(errs[:15]))
        await b.close()
asyncio.run(main())
