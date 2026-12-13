import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for vw, vh in [(844, 390), (390, 844), (1180, 820)]:
            pg = await b.new_page(viewport={'width':vw,'height':vh}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
            await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
            await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
            await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(500)
            await pg.screenshot(path=f'/tmp/t9_btn_{vw}.jpg', type='jpeg', quality=60)
            if vw == 844:
                info = await pg.evaluate("""() => { const G = window.__game, gm = G.game; return { pickups: G.fighters.length, shrines: gm.shrines.length }; }""")
                print('level', info)
                # boss kill cinematic
                await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; const boss = G.fighters.find(f => f.boss); window.__boss = boss;
                  boss.place(p.pos.clone().addScaledVector(p.forward(), 1.2)); boss.hp = 1; boss.react = null; boss.openT = 1; boss.takeHit(p, G.MOVES.power, boss.pos.clone().setY(1.2)); }""")
                for ms, nm in [(900, 'a'), (2200, 'b'), (3600, 'c')]:
                    await pg.wait_for_timeout(ms - (0 if nm == 'a' else (900 if nm == 'b' else 2200)))
                    st = await pg.evaluate("() => window.__game.game.bossCine ? window.__game.game.bossCine.t.toFixed(2) : 'none'")
                    print('bossCine t', st); await pg.screenshot(path=f'/tmp/t9_boss_{nm}.jpg', type='jpeg', quality=60)
                await pg.wait_for_timeout(2500)
                print('after', await pg.evaluate("() => (window.__game.game.bossCine ? 'still' : 'ended') + ' bossAlive ' + window.__game.game.bossAlive"))
                # stairs prompt
                await pg.evaluate("() => { const gm = window.__game.game; gm.player.place(new gm.player.pos.constructor(gm.stairs.x, 0, gm.stairs.z)); }")
                await pg.wait_for_timeout(600)
                print('deal', await pg.evaluate("() => JSON.stringify(window.__game.game.deal)"))
                await pg.screenshot(path='/tmp/t9_stairs.jpg', type='jpeg', quality=60)
                await pg.keyboard.press('KeyN'); await pg.wait_for_timeout(500)
                print('after N deal', await pg.evaluate("() => JSON.stringify(window.__game.game.deal) + ' floor ' + window.__game.game.floor"))
                await pg.evaluate("() => { const gm = window.__game.game; gm.player.place(gm.player.pos.clone().add(new gm.player.pos.constructor(2.5, 0, 0))); }"); await pg.wait_for_timeout(300)
                await pg.evaluate("() => { const gm = window.__game.game; gm.player.place(new gm.player.pos.constructor(gm.stairs.x, 0, gm.stairs.z)); }"); await pg.wait_for_timeout(500)
                await pg.keyboard.press('KeyY'); await pg.wait_for_timeout(800)
                print('after Y floor', await pg.evaluate("() => window.__game.game.floor"))
            print(vw, errs[:3]); await pg.close()
        await b.close()
asyncio.run(main())
