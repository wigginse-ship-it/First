import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1100,'height':620})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800)
        await pg.click('#go'); await pg.wait_for_timeout(300)
        out = {}
        # deterministic stepping for combos/throw
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; G.setRunning(false);
          const e = G.fighters.find(f => f !== p && f.constructor.name === 'Enemy' && !f.boss);
          for (const f of G.fighters.slice()) if (f !== p && f !== e) f.aggroRange = 0;
          e.aggroRange = 0; e.maxHp = e.hp = 9999; window.__e = e;
          const put = (d) => { const fw = p.forward(); e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.setState(0); p.setState(0); p.target = e; };
          const run = (taps, frames) => { const seen = []; for (let f = 0; f < frames; f++) { const t = taps[f]; if (t) for (const k of t.split('+')) { if (k === 'block') G.input.held.block = true; else if (k === 'noblock') G.input.held.block = false; else G.input.taps[k] = true; } gm.step(1/60); if (p.state === 1 && seen[seen.length-1] !== p.atkName) seen.push(p.atkName); } return seen; };
          const res = {};
          put(1.1); res.KKKK = run({0:'kick', 22:'kick', 44:'kick', 70:'kick'}, 200).join('>') + ' | ' + gm.seq;
          put(1.1); res.PPPPP = run({0:'punch', 16:'punch', 34:'punch', 54:'punch', 72:'punch'}, 200).join('>');
          put(1.1); res.PKPK = run({0:'punch', 16:'kick', 40:'punch', 60:'kick'}, 220).join('>');
          res.comboName = window.__game ? (G.hudComboName && G.hudComboName()) : '';
          put(0.9); const hp0 = e.hp; const seq = run({0:'block', 3:'punch', 4:'noblock'}, 160); res.throw = seq.join('>') + ' dmg ' + (hp0 - e.hp).toFixed(1) + ' victimState ' + e.state;
          return res; }""")
        for k,v in r.items(): print(k, v)
        # loot: gear equip + weapon + scroll + chest, then gear menu screenshot
        await pg.evaluate("""() => { const G = window.__game, p = G.game.player; G.setRunning(true);
          p.offerGear(G.makeGear(3, 3, 'hands')); p.offerGear(G.makeGear(3, 2, 'body')); p.offerGear(G.makeGear(3, 1, 'head')); p.offerGear(G.makeGear(3, 2, 'feet'));
          p.equipWeapon('flame'); p.learn('p_haymaker', 'Technique scroll'); }""")
        await pg.wait_for_timeout(600)
        await pg.screenshot(path='/tmp/g_gear.png')
        await pg.keyboard.press('KeyI'); await pg.wait_for_timeout(400)
        await pg.screenshot(path='/tmp/g_menu.png')
        await pg.keyboard.press('KeyI'); await pg.wait_for_timeout(200)
        # boss: stairs sealed until boss dies; damage numbers + corpse persistence
        r2 = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; const boss = G.fighters.find(f => f.boss);
          return { bossAlive: gm.bossAlive, boss: boss && boss.name + ' hp ' + Math.round(boss.hp) + ' size ' + boss.size }; }""")
        print(r2)
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; const boss = G.fighters.find(f => f.boss);
          const fw = p.forward(); boss.place(new p.pos.constructor(p.pos.x + fw.x*1.3, 0, p.pos.z + fw.z*1.3)); boss.aggroRange = 20; p.maxHp = p.hp = 1e5; G.cam.snap && 0; }""")
        await pg.wait_for_timeout(1600)
        await pg.screenshot(path='/tmp/g_boss.png')
        await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player; const boss = G.fighters.find(f => f.boss); boss.hp = 1; p.target = boss; G.input.taps.punch = true; }""")
        await pg.wait_for_timeout(300)
        await pg.evaluate("""() => { const G = window.__game, p = G.game.player; const boss = G.fighters.find(f => f.boss); if (boss && boss.state !== 6) { boss.hp = 0.5; boss.takeHit(p, G.MOVES.straight, boss.pos.clone().setY(1.5)); } }""")
        await pg.wait_for_timeout(3500)
        r3 = await pg.evaluate("""() => { const G = window.__game, gm = G.game; return { bossAlive: gm.bossAlive, corpses: gm.corpses.length, corpseVisible: gm.corpses.every(c => c.obj.parent !== null) }; }""")
        print(r3)
        await pg.screenshot(path='/tmp/g_after.png')
        print(errs[:5])
        await b.close()
asyncio.run(main())
