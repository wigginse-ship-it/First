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
          window.__mk = (role, d = 0.8) => { for (const f of G.fighters.slice()) if (f !== p) f.remove(); const fw = p.forward(); const e = gm.spawnEnemy(G.world.rooms[G.world.start], role); e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.maxHp = e.hp = 400; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.target = p; p.target = e; p.setState(0); return e; };
          window.__run = (n) => { for (let i = 0; i < n; i++) { gm.step(1/60); G.cam.update(1/60); } }; }""")
        for kind in ['heave', 'smash', 'drag', 'spin']:
            r = await pg.evaluate("""(kind) => { const G = window.__game, gm = G.game, p = gm.player; const e = window.__mk('berserker'); p.throwKind = kind; p.startAttack('throw');
               const ph = new Set(); let maxD = 0; for (let i = 0; i < 700; i++) { window.__run(1); if (gm.cine) ph.add(gm.cine.phase); maxD = Math.max(maxD, Math.hypot(e.pos.x - p.pos.x, e.pos.z - p.pos.z)); if (!gm.cine && i > 30) break; }
               return kind + ': phases ' + [...ph].join('>') + ' dmg ' + (400 - e.hp).toFixed(1) + ' maxDist ' + maxD.toFixed(2) + ' vstate ' + e.state + ' cine ' + !!gm.cine; }""", kind)
            print(r)
        # snapshots of each new throw mid-way
        for kind, at in [('smash', 50), ('drag', 60), ('spin', 40)]:
            await pg.evaluate("""([kind, at]) => { const G = window.__game, gm = G.game, p = gm.player; const e = window.__mk('berserker'); p.throwKind = kind; p.startAttack('throw'); window.__run(at); }""", [kind, at])
            await pg.wait_for_timeout(120); await pg.screenshot(path=f'/tmp/t7_{kind}.jpg', type='jpeg', quality=60)
            await pg.evaluate("() => { const gm = window.__game.game; if (gm.cine) gm.cine.skip = true; window.__run(60); }")
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, S = G.S; const out = {};
          // mashing jabs into a guard
          let e = window.__mk('ironhide', 1.0); e.mech = null; let gc = false; const h0 = e.hp;
          for (let k = 0; k < 4; k++) { p.setState(0); p.startAttack(k % 2 ? 'front_kick' : 'jab'); for (let i = 0; i < 26; i++) { window.__run(1); if (e.state === S.ATTACK) gc = true; } }
          out.mash = 'dmg ' + (h0 - e.hp).toFixed(1) + ' guardCounter ' + gc;
          // whiff then punish
          e = window.__mk(null, 1.6); e.blockSkill = 0; e.startAttack('e_jab'); p.pos.addScaledVector(p.forward(), -2.5); let open = 0; for (let i = 0; i < 80; i++) { window.__run(1); if (e.openT > 0) { open = e.openT; break; } }
          p.place(e.pos.clone().addScaledVector(p.forward(), -1.0)); p.setState(0); const h1 = e.hp; p.startAttack('jab'); window.__run(20);
          out.whiff = 'openT ' + open.toFixed(2) + ' punish dmg ' + (h1 - e.hp).toFixed(1);
          // dodge attack
          e = window.__mk(null, 1.2); p.setState(0); p.startDodge(); window.__run(6); p.buffer('K'); window.__run(3); out.dodge = 'after dodge+K state ' + p.atkName;
          // superman punch travel
          e = window.__mk(null, 3.0); const x0 = p.pos.clone(); p.setState(0); p.setState(S.JUMP); p.play('jump', 1.1, 0.1, true); window.__run(4); p.buffer('P'); window.__run(40); out.superman = p.atkName + ' traveled ' + p.pos.distanceTo(x0).toFixed(2) + ' enemy dmg ' + (400 - e.hp).toFixed(1);
          return out; }""")
        for k, v in r.items(): print(k, '=>', v)
        await pg.evaluate("() => { const gm = window.__game.game; for (const f of window.__game.fighters.slice()) if (f !== gm.player) f.remove(); gm.menu = false; }")
        await pg.wait_for_timeout(150); await pg.screenshot(path='/tmp/t7_hud.jpg', type='jpeg', quality=60)
        await pg.evaluate("() => { window.__game.press('gear'); }"); await pg.wait_for_timeout(200); await pg.screenshot(path='/tmp/t7_menu.jpg', type='jpeg', quality=70)
        print(errs[:4]); await b.close()
asyncio.run(main())
