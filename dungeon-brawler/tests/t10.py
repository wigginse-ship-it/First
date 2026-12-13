import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':844,'height':390}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/t10_btn.jpg', type='jpeg', quality=60)
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; G.setRunning(false); p.maxHp = p.hp = 1e5;
          window.__mk = (role, d = 0.8) => { for (const f of G.fighters.slice()) if (f !== p) f.remove(); const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], role); e.mech = null; e.react = null; e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.maxHp = e.hp = 400; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.target = p; p.setState(0); return e; };
          window.__run = (n) => { for (let i = 0; i < n; i++) { gm.step(1/60); G.cam.update(1/60); } }; }""")
        for btn, expect in [('punch', 'heave'), ('kick', 'spin'), ('block', 'drag'), ('pk', 'smash'), (None, 'heave')]:
            r = await pg.evaluate("""(btn) => { const G = window.__game, gm = G.game, p = gm.player; const e = window.__mk('bull'); G.press('grab'); G.release('grab');
              for (let i = 0; i < 40 && !(gm.cine); i++) window.__run(1);
              const ph = gm.cine ? gm.cine.phase : 'nocine'; window.__run(20);
              if (btn) { G.press(btn); G.release(btn); }
              for (let i = 0; i < 140 && gm.cine && gm.cine.phase === 'hold'; i++) window.__run(1);
              const kind = gm.cine ? gm.cine.kind : 'none'; for (let i = 0; i < 700 && gm.cine; i++) window.__run(1);
              return ph + ' -> ' + kind + ' dmg ' + (400 - e.hp).toFixed(0); }""", btn)
            print(btn, 'expect', expect, ':', r)
        # screenshot the grab menu
        await pg.evaluate("""() => { const G = window.__game; window.__mk('bull'); G.press('grab'); G.release('grab'); for (let i = 0; i < 40 && !G.game.cine; i++) window.__run(1); window.__run(15); }""")
        await pg.wait_for_timeout(150); await pg.screenshot(path='/tmp/t10_grab.jpg', type='jpeg', quality=60)
        await pg.evaluate("() => { const G = window.__game; G.press('punch'); G.release('punch'); for (let i = 0; i < 800 && G.game.cine; i++) window.__run(1); }")
        # flick dodge: no threat -> tap and release; threat -> immediate
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, S = G.S; const out = {};
          window.__mk('bull', 3); window.__run(5);
          G.press('right'); window.__run(4); G.release('right'); window.__run(2); out.tap = 'state ' + p.state + ' anim ' + p.anim.name;
          window.__run(60); G.press('right'); window.__run(30); out.hold = 'state ' + p.state + ' anim ' + p.anim.name; G.release('right'); window.__run(30);
          const e = window.__mk('bull', 1.4); e.startAttack('e_front_kick'); window.__run(10); G.press('left'); window.__run(2); out.threat = 'state ' + p.state + ' anim ' + p.anim.name; G.release('left');
          return out; }""")
        print(r, errs[:3]); await b.close()
asyncio.run(main())
