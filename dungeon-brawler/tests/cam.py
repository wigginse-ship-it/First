import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1100,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1000)
        await pg.click('#go')
        await pg.evaluate("() => { const G = window.__game; for (const f of G.fighters.slice()) if (f !== G.game.player) f.remove(); }")
        await pg.keyboard.down('KeyW'); await pg.keyboard.down('KeyD'); await pg.wait_for_timeout(900)
        await pg.screenshot(path='/tmp/c1_turnrun.png')
        r = await pg.evaluate("() => { const G = window.__game, p = G.game.player; return {rot: p.rotY, yaw: G.cam.yaw}; }")
        await pg.keyboard.up('KeyD'); await pg.keyboard.up('KeyW')
        await pg.keyboard.down('KeyS'); await pg.wait_for_timeout(500); await pg.keyboard.up('KeyS')
        r2 = await pg.evaluate("() => { const G = window.__game, p = G.game.player; return {rot: p.rotY, yaw: G.cam.yaw}; }")
        print(r, r2, errs)
        await b.close()
asyncio.run(main())
