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
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; G.setRunning(false); for (const f of G.fighters.slice()) if (f !== p) f.remove();
          const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], 'bull'); e.mech = null; e.react = null; e.place(new p.pos.constructor(p.pos.x + fw.x*3.3, 0, p.pos.z + fw.z*3.3)); e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.walkSpeed = 0; e.runSpeed = 0;
          const out = []; G.input.held.up = true;
          for (let i = 0; i < 40; i++) { gm.step(1/60); if (i % 8 == 0) out.push('eng ' + !!p.target + ' spd ' + Math.hypot(p.vel.x, p.vel.z).toFixed(1) + ' ' + p.anim.name + ' d ' + Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z).toFixed(1)); }
          G.input.held.up = false; return out.join(' | '); }""")
        print(r, errs[:3]); await b.close()
asyncio.run(main())
