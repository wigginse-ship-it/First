import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def run(b, touch):
    ctx = await b.new_context(viewport={'width':844,'height':390}, has_touch=touch, is_mobile=touch)
    pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
    await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
    await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
    await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800)
    if touch: await pg.tap('#go')
    else: await pg.click('#go')
    await pg.wait_for_timeout(600)
    await pg.evaluate("() => { for (const f of window.__game.fighters.slice()) if (f !== window.__game.game.player) f.remove(); }")
    st = lambda: pg.evaluate("() => window.__game.game.player.state + ' ' + window.__game.game.player.anim.name")
    if not touch:
        await pg.mouse.click(600, 200); await pg.mouse.click(200, 300); await pg.wait_for_timeout(100)
        await pg.keyboard.down('KeyW'); await pg.wait_for_timeout(500); print('desktop after clicks, hold W:', await st()); await pg.keyboard.up('KeyW'); await pg.wait_for_timeout(400)
        await pg.keyboard.press('KeyK'); await pg.wait_for_timeout(100); print('desktop K (punch):', await st())
        await pg.screenshot(path='/tmp/t19_desk.jpg', type='jpeg', quality=55)
    else:
        rest = await pg.evaluate("() => { const U = Math.min(390/560, 844/1000); return { x: 170 * U, y: 390 - 170 * U, R: 95 * U }; }")
        await pg.touchscreen.tap(rest['x'] + rest['R'] * 0.75, rest['y']); await pg.wait_for_timeout(120); print('touch pad tap right:', await st())
        await pg.screenshot(path='/tmp/t19_touch.jpg', type='jpeg', quality=55)
    print('touch' if touch else 'desktop', errs[:3]); await ctx.close()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        await run(b, False); await run(b, True); await b.close()
asyncio.run(main())
