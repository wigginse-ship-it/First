import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':844,'height':390}); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800); await pg.click('#go'); await pg.wait_for_timeout(300)
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; G.setRunning(false); p.maxHp = p.hp = 1e5;
          window.__mk = (role, d = 1.0) => { for (const f of G.fighters.slice()) if (f !== p) f.remove(); const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], role); e.mech = null; e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.rotY = e.prevRot = Math.atan2(fw.x, fw.z); e.maxHp = e.hp = 400; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.target = p; p.setState(0); return e; };
          window.__run = (n) => { for (let i = 0; i < n; i++) { gm.step(1/60); G.cam.update(1/60); } }; }""")
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, S = G.S; const out = {};
          // enemy defense stats over 40 jabs
          let ev = 0, bl = 0, gd = 0, tot = 0;
          for (let k = 0; k < 40; k++) { const e = window.__mk('ironhide', 1.0); e.mech = null; window.__run(2); p.target = e; const h = e.hp; p.startAttack('jab'); let st = new Set(); for (let i = 0; i < 30; i++) { window.__run(1); st.add(e.state); } if (st.has(S.DODGE)) ev++; else if (st.has(S.BLOCK) || st.has(S.BLOCKSTUN)) bl++; else gd++; tot += h - e.hp; }
          out.defense = 'evaded ' + ev + ' blocked ' + bl + ' took-guard ' + gd + ' avgDmg ' + (tot / 40).toFixed(2);
          // dodge variety
          const dv = {};
          for (const mv of ['e_jab', 'e_front_kick']) { const e = window.__mk('bull', 1.4); e.react = null; e.startAttack(mv); for (let i = 0; i < 40 && e.windup > 0; i++) window.__run(1); p.setState(0); p.startDodge(); dv[mv] = p.anim.name; window.__run(3);
            // perfect: let it reach
            let perf = ''; for (let i = 0; i < 60; i++) { window.__run(1); if (p.anim.name === 'cartwheel' || p.anim.name === 'backroll') { perf = p.anim.name; break; } } dv[mv] += ' -> perfect ' + perf; }
          out.dodges = JSON.stringify(dv);
          // auto lock: far vs near
          let e = window.__mk('bull', 6); e.aggro = true; window.__run(3); const far = p.target ? 'engaged' : (p.focus ? 'focus only' : 'none');
          e.place(p.pos.clone().addScaledVector(p.forward(), 2.5)); window.__run(3); const near = p.target ? 'engaged' : 'not';
          out.lock = 'at 6m: ' + far + ', at 2.5m: ' + near;
          // timed vs regular damage
          e = window.__mk('bull', 1.0); e.react = null; let h = e.hp; p.target = e; p.startAttack('straight'); window.__run(30); const reg = h - e.hp;
          e = window.__mk('bull', 1.0); e.react = null; e.openT = 1.5; h = e.hp; p.target = e; p.startAttack('straight'); window.__run(30); const opn = h - e.hp;
          out.damage = 'regular ' + reg.toFixed(1) + ' vs opened ' + opn.toFixed(1);
          return out; }""")
        for k, v in r.items(): print(k, '=>', v)
        await pg.evaluate("() => { const G = window.__game; const e = window.__mk('bull', 1.0); e.react = null; e.openT = 1.5; G.game.player.target = e; G.game.player.startAttack('power'); window.__run(14); }")
        await pg.wait_for_timeout(100); await pg.screenshot(path='/tmp/t8_hit.jpg', type='jpeg', quality=65)
        print(errs[:4]); await b.close()
asyncio.run(main())
