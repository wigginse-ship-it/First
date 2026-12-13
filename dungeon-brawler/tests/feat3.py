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
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, S = G.S; G.setRunning(false);
          const res = {};
          const enemies = G.fighters.filter(f => f !== p && f.team === 1 && !f.boss && f.anim);
          const e = enemies[0]; for (const f of G.fighters) if (f !== p && f !== e) f.aggroRange = 0;
          e.maxHp = e.hp = 500; p.maxHp = p.hp = 1e4;
          const put = d => { const fw = p.forward(); e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.rotY = e.prevRot = Math.atan2(fw.x, fw.z); e.setState(0); p.setState(0); p.target = e; e.target = p; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 999; e.openT = 0; e.poise = e.maxPoise; };
          const steps = n => { for (let i = 0; i < n; i++) gm.step(1/60); };
          // 1 guarded damage
          put(1.1); let h = e.hp; G.input.taps.punch = true; steps(30); res.guarded = (h - e.hp).toFixed(1);
          // 2 parry: enemy attacks, player taps block just before impact
          put(1.0); e.startAttack('e_jab'); const imp = e.windup + e.atkData.startup; steps(imp - 6); G.input.held.block = true; G.input.taps.block = true; steps(12); G.input.held.block = false;
          res.parry = 'enemy state ' + e.state + ' openT ' + (e.openT||0).toFixed(2) + ' playerHP ' + p.hp.toFixed(0);
          steps(4); h = e.hp; G.input.taps.punch = true; steps(25); res.openHit = (h - e.hp).toFixed(1);
          // 3 counter-hit during windup
          put(1.0); e.startAttack('e_haymaker'); steps(3); h = e.hp; p.startAttack('jab'); steps(14); res.counter = (h - e.hp).toFixed(1) + ' openT ' + (e.openT||0).toFixed(2);
          // 4 guard break -> dizzy -> finisher
          put(1.0); e.poise = 3; e.setState(0); p.startAttack('straight'); steps(20); res.dizzy = e.state === S.DIZZY;
          h = e.hp; p.startAttack('roundhouse'); steps(30); res.finisher = (h - e.hp).toFixed(1);
          // 5 perfect dodge
          put(1.0); e.setState(0); e.startAttack('e_haymaker'); steps(e.windup + e.atkData.startup - 6); p.moveInput.set(0,0,0); p.startDodge(); steps(14); res.perfectDodge = (e.openT||0) > 0;
          // 6 shuriken reflect
          put(5); const before = G.projectiles.length; G.spawnShuriken(e, e.pos.clone().setY(1.3), p.pos.clone().setY(1.2)); steps(18); G.input.held.block = true; G.input.taps.block = true; steps(30); G.input.held.block = false;
          res.reflect = G.projectiles.length + ' left, enemy hp ' + e.hp.toFixed(0);
          // 7 bomb kick
          put(5); G.spawnBomb(e, p.pos.clone().setY(0.4).add(p.forward().multiplyScalar(0.8)), p.pos.clone().add(p.forward().multiplyScalar(0.8)).setY(0.18), 3, 0.3); steps(25);
          const bomb = G.projectiles.find(q => q.type === 'bomb'); p.startAttack('front_kick'); steps(25); res.bombKick = bomb ? (bomb.owner === p) : 'nobomb';
          steps(200);
          res.mod = gm.mod; res.style = gm.style.toFixed(0) + ' rank ' + G.styleRank();
          return res; }""")
        for k,v in r.items(): print(k, v)
        # ambush + shrine + reaper + run over
        r2 = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player;
          const res = {};
          const ri = gm.ambushRooms[0]; if (ri !== undefined) { G.startAmbush(ri); res.ambush = G.fighters.filter(f => f.ambush).length + ' ambushers'; }
          gm.deal = gm.shrines[0] || { deal: 'spring', orb: { material: { color: { set(){} } } } }; res.deal = gm.deal.deal;
          return res; }""")
        print(r2)
        await pg.evaluate("() => window.__game.setRunning(true)")
        await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/h_deal.png')
        await pg.evaluate("() => window.__game.resolveDeal(true)")
        await pg.wait_for_timeout(400)
        await pg.evaluate("() => { const gm = window.__game.game; gm.floorT = 999; }")
        await pg.wait_for_timeout(800)
        r3 = await pg.evaluate("() => { const gm = window.__game.game; return { reaper: !!gm.reaper }; }")
        print(r3)
        await pg.screenshot(path='/tmp/h_play.png')
        # run over
        await pg.evaluate("() => { const G = window.__game, p = G.game.player; p.hp = 0.5; p.takeHit(G.fighters.find(f => f !== p), G.MOVES.straight, p.pos.clone().setY(1.4)); }")
        await pg.wait_for_timeout(4500)
        await pg.screenshot(path='/tmp/h_dojo.png')
        vis = await pg.evaluate("() => getComputedStyle(document.getElementById('intro')).display + ' shards ' + window.__game.meta.shards")
        print('dojo', vis)
        await pg.click('#go'); await pg.wait_for_timeout(800)
        print('after new run floor', await pg.evaluate("() => window.__game.game.floor + ' hp ' + window.__game.game.player.hp"))
        print(errs[:6])
        await b.close()
asyncio.run(main())
