import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1000,'height':560})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800)
        await pg.click('#go'); await pg.wait_for_timeout(300)
        r = await pg.evaluate("""() => { const G = window.__game, gm = G.game, p = gm.player, S = G.S; G.setRunning(false);
          const res = {};
          res.floorEnemies = G.fighters.filter(f => f.team === 1).map(f => f.name).join(', ');
          const names = G.fighters.filter(f => f.team === 1 && !f.boss).map(f => f.name); res.unique = new Set(names).size === names.length;
          for (const f of G.fighters.slice()) if (f !== p) f.remove();
          p.maxHp = p.hp = 1e4;
          const steps = n => { for (let i = 0; i < n; i++) gm.step(1/60); };
          const mk = (role, d = 1.1) => { const r = G.world.rooms[G.world.start]; const e = gm.spawnEnemy(r, role); const fw = p.forward(); e.place(new p.pos.constructor(p.pos.x + fw.x*d, 0, p.pos.z + fw.z*d)); e.rotY = e.prevRot = Math.atan2(fw.x, fw.z); e.maxHp = e.hp = 400; e.aggro = true; e.aiMode = 'recover'; e.aiTimer = 9999; e.target = p; p.target = e; p.setState(0); return e; };
          const kill = e => e.remove();
          let e, h, ph;
          e = mk('ironhide'); h = e.hp; p.startAttack('jab'); steps(30); const pd = h - e.hp; h = e.hp; p.startAttack('front_kick'); steps(35); res.ironhide = 'punch ' + pd.toFixed(1) + ' kick ' + (h - e.hp).toFixed(1); kill(e);
          e = mk('porcupine'); ph = p.hp; p.startAttack('jab'); steps(30); res.porcupine = 'player lost ' + (ph - p.hp).toFixed(1); kill(e);
          e = mk('counter'); e.counterT = 1.5; ph = p.hp; h = e.hp; p.startAttack('jab'); steps(40); res.counter = 'enemy lost ' + (h - e.hp).toFixed(1) + ', player lost ' + (ph - p.hp).toFixed(1); kill(e);
          e = mk('phantom'); h = e.hp; p.startAttack('jab'); steps(30); const g1 = h - e.hp; e.openT = 1.5; h = e.hp; p.startAttack('jab'); steps(30); res.phantom = 'idle hit ' + g1.toFixed(1) + ', open hit ' + (h - e.hp).toFixed(1); kill(e);
          e = mk('bull', 4); e.aiMode = 'stalk'; for (let i=0;i<120;i++){gm.step(1/60);} res.bulldbg = [e.chargeCd, e.state, e.chargeWind, Math.hypot(p.pos.x-e.pos.x,p.pos.z-e.pos.z).toFixed(2), e.aggro, e.aiMode].join(' '); let crashed = false, charged = false; for (let i = 0; i < 400; i++) { gm.step(1/60); if (e.chargeT > 0) charged = true; if (e.state === S.DIZZY) { crashed = true; break; } } res.bull = 'charged ' + charged + ', hit player or crashed: ' + crashed + ' playerHP ' + p.hp.toFixed(0); kill(e);
          e = mk('shaman', 5); const ally = mk(null, 2); ally.hp = 100; e.rangedT = 0; e.aiMode = 'stalk'; steps(5); res.shaman = 'ally hp 100 -> ' + ally.hp.toFixed(0); kill(e); kill(ally);
          e = mk('doppel', 1.6); e.aiMode = 'recover'; p.startAttack('front_kick'); res.dq = JSON.stringify(e.copyQueue) + ' mech ' + e.mech; let copied = ''; for (let i = 0; i < 80; i++) { gm.step(1/60); if (e.state === S.ATTACK) { copied = e.atkName; break; } } res.doppel = 'copied ' + copied; kill(e);
          e = mk('berserker', 1.3); e.aiMode = 'engage'; e.aiTimer = 90; let ex = false, atks = new Set(); for (let i = 0; i < 900; i++) { gm.step(1/60); if (e.state === S.ATTACK) atks.add(e.sf === 1 ? i : -1); if (e.exhaustT > 0) { ex = true; break; } if (e.aiMode !== 'engage' && e.state === S.FREE && !(e.rampN > 0)) { e.aiMode = 'engage'; e.aiTimer = 90; } } res.berserker = 'exhausted ' + ex; kill(e);
          e = mk('splitter', 1.0); e.hp = 0.5; p.startAttack('jab'); steps(30); res.splitter = 'splitters alive: ' + G.fighters.filter(f => f.name === 'Splitter' && f.state !== S.KO).length;
          return res; }""")
        for k,v in r.items(): print(k, '=>', v)
        print(errs[:6])
        await b.close()
asyncio.run(main())
