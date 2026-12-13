import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':844,'height':390}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(600)
        await pg.evaluate("() => { for (const f of window.__game.fighters.slice()) if (f !== window.__game.game.player) f.remove(); }")
        st = lambda: pg.evaluate("() => window.__game.game.player.state + ' ' + window.__game.game.player.anim.name")
        # keyboard tap
        await pg.keyboard.down('KeyD'); await pg.wait_for_timeout(80); await pg.keyboard.up('KeyD'); await pg.wait_for_timeout(120); print('key tap D:', await st())
        await pg.wait_for_timeout(1200)
        await pg.keyboard.down('KeyW'); await pg.wait_for_timeout(600); print('key hold W:', await st()); await pg.keyboard.up('KeyW'); await pg.wait_for_timeout(200); print('after hold release:', await st())
        await pg.wait_for_timeout(800)
        # touch pad tap on the right arrow
        rest = await pg.evaluate("() => { const U = Math.min(390/560, 844/1000); return { x: 170 * U, y: 390 - 170 * U, R: 95 * U }; }")
        await pg.mouse.move(rest['x'] + rest['R'] * 0.75, rest['y']); await pg.mouse.down(); await pg.wait_for_timeout(90); await pg.mouse.up(); await pg.wait_for_timeout(120)
        print('pad tap right:', await st())
        await pg.wait_for_timeout(1200)
        await pg.mouse.move(rest['x'], rest['y'] - rest['R'] * 0.7); await pg.mouse.down(); await pg.wait_for_timeout(700); print('pad hold up:', await st()); await pg.mouse.up(); await pg.wait_for_timeout(150); print('after pad release:', await st())
        await pg.screenshot(path='/tmp/t11.jpg', type='jpeg', quality=60)
        print(errs[:3]); await b.close()
asyncio.run(main())
