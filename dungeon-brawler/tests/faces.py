import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1000,'height':520})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800)
        await pg.click('#go')
        await pg.evaluate("""() => { const G = window.__game, p = G.game.player; G.setRunning(false);
          for (const f of G.fighters.slice()) if (f !== p) f.remove();
          G.cam.update = () => {};
          const V = p.pos.constructor;
          const exprs = ['neutral','attack','hit','ko'];
          const base = new V(p.pos.x, 0, p.pos.z);
          exprs.forEach((e, i) => {
            const f = new p.constructor(); f.place(new V(base.x + (i - 1.5) * 0.85, 0, base.z)); f.rotY = f.prevRot = 0; f.syncObj(1);
            f.play('idle',1,0,true); f.advanceAnim(0); f.updateMeshes(); f.face.material = G.FACE[e];
          });
          p.remove();
          G.level.visible = false; G.camera.position.set(base.x, 1.55, base.z - 2.2); G.camera.lookAt(base.x, 1.45, base.z);
        }""")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/faces.png')
        print(errs)
        await b.close()
asyncio.run(main())
