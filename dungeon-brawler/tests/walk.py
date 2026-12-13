import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1100,'height':620})
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1000)
        await pg.click('#go')
        # side-view camera
        await pg.evaluate("""() => { const G = window.__game; for (const f of G.fighters.slice()) if (f !== G.game.player) f.remove();
          G.cam.update = function(){ const p = G.game.player, o = p.obj.position, r = p.obj.rotation.y;
            const rx = Math.cos(r), rz = -Math.sin(r);
            G.camera.position.set(o.x + rx*3, 1.1, o.z + rz*3); G.camera.lookAt(o.x, 0.95, o.z); }; }""")
        for mode, key in [('run','KeyW'), ('back','KeyS')]:
            await pg.keyboard.down(key)
            for i in range(3):
                await pg.wait_for_timeout(180)
                await pg.screenshot(path=f'/tmp/walk_{mode}{i}.png', clip={'x':350,'y':120,'width':400,'height':450})
            await pg.keyboard.up(key)
            await pg.wait_for_timeout(500)
        await b.close()
asyncio.run(main())
