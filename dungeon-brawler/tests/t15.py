import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':640,'height':300}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(500)
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, S = G.S; G.setRunning(false); p.maxHp = p.hp = 1e5; const out = {};
          for (const react of [false, true]) for (const d of [0.9, 1.3, 1.7]) {
            const res = {}; 
            for (const mv of ['jab', 'straight', 'front_kick', 'roundhouse', 'sp_upper']) {
              let miss = 0, ev = 0, bl = 0;
              for (let k = 0; k < 12; k++) {
                for (const f of G.fighters.slice()) if (f !== p) f.remove();
                const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], 'bull'); e.mech = null; if (!react) e.react = null;
                e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.rotY = e.prevRot = Math.atan2(fw.x, fw.z); e.maxHp = e.hp = 400; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.target = p; e.walkSpeed = 0; e.runSpeed = 0;
                for (let i = 0; i < 3; i++) gm.step(1/60);
                p.setState(0); p.startAttack(mv); let hit = false, st = new Set();
                for (let i = 0; i < 50; i++) { gm.step(1/60); st.add(e.state); if (p.hasHit) hit = true; }
                if (!hit) { miss++; if (st.has(S.DODGE)) ev++; }
                else if (st.has(S.BLOCKSTUN)) bl++;
              }
              res[mv] = miss + '/12 miss (' + ev + ' evaded), ' + bl + ' blocked';
            }
            out[(react ? 'AI on' : 'AI off') + ' @' + d + 'm'] = JSON.stringify(res);
          }
          return out; }""")
        for k, v in r.items(): print(k, v)
        print(errs[:3]); await b.close()
asyncio.run(main())
