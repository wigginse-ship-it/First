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
        for case in ['right', 'behind', 'corner']:
            r = await pg.evaluate("""(cs) => { const G = window.__game, gm = G.game, p = gm.player, S = G.solid; G.setRunning(false);
              for (const f of G.fighters.slice()) if (f !== p) f.remove();
              const r0 = G.world.rooms[G.world.start]; const cx = (r0.x + r0.w / 2) * 2, cz = (r0.y + r0.h / 2) * 2;
              // walk east from room centre to the wall
              let x = cx; while (!S(x + 0.5, 1, cz)) x += 0.1;
              const px = x + 0.5 - 0.45, pz = cs === 'corner' ? (() => { let z = cz; while (!S(px, 1, z + 0.5)) z += 0.1; return z + 0.5 - 0.45; })() : cz;
              p.place(new p.pos.constructor(px, 0, pz));
              const yaw = cs === 'right' ? Math.atan2(-0, 1) : cs === 'behind' ? Math.atan2(1, 0) : Math.atan2(1, 1);
              p.rotY = p.prevRot = cs === 'right' ? 0 : cs === 'behind' ? Math.PI / 2 : Math.PI / 4;   // right=(cos,-sin): yaw 0 -> right=+x ; behind: back=(sin,cos)=(1,0) -> yaw=pi/2
              p.setState(0); G.cam.snap(); G.cam.len = undefined; G.cam.sh = undefined;
              for (let i = 0; i < 40; i++) { gm.step(1/60); G.cam.update(1/60); }
              const c = G.camera.position; let bad = S(c.x, c.y, c.z); for (const [dx, dz] of [[0.1,0],[-0.1,0],[0,0.1],[0,-0.1]]) bad = bad || S(c.x+dx, c.y, c.z+dz);
              return cs + ': lens near wall ' + bad + ' len ' + G.cam.len.toFixed(2) + ' shoulder ' + G.cam.sh.toFixed(2) + ' heroVisible ' + p.visual.visible; }""", case)
            print(r); await pg.evaluate("() => window.__game.setRunning(true)"); await pg.wait_for_timeout(200); await pg.evaluate("() => window.__game.setRunning(false)")
            await pg.screenshot(path=f'/tmp/t13_{case}.jpg', type='jpeg', quality=55)
        print(errs[:3]); await b.close()
asyncio.run(main())
