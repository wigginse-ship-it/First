import asyncio
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':900,'height':500})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1800)
        await pg.click('#go'); await pg.wait_for_timeout(300)
        for mv in ['jab','straight','power','front_kick','roundhouse']:
            ok = await pg.evaluate("""(mv) => { const G = window.__game, p = G.game.player;
              const e = G.fighters.find(f => f !== p && f.constructor.name === 'Enemy' && f.state !== G.S.KO);
              if (!e) return false;
              for (const f of G.fighters) if (f !== p && f !== e) f.aggroRange = 0;
              const fw = p.forward(); e.place(new p.pos.constructor(p.pos.x + fw.x*1.0, 0, p.pos.z + fw.z*1.0));
              e.hp = 0.5; e.aggroRange = 0; e.state = 0; p.target = e; p.state = 0;
              window.__e = e; window.__trace = []; window.__start = e.pos.clone(); window.__rot0 = e.rotY;
              p.startAttack(mv);
              window.__iv = setInterval(() => window.__trace.push([e.pos.x, e.pos.y, e.pos.z, e.rotY, e.state]), 30);
              return true; }""", mv)
            if not ok: print(mv, 'no enemy'); continue
            await pg.wait_for_timeout(4500)
            r = await pg.evaluate("""() => { clearInterval(window.__iv); const t = window.__trace, s = window.__start;
              const maxY = Math.max(...t.map(a => a[1])), last = t[t.length-1];
              const ko = t.findIndex(a => a[4] === 6);
              return {ko: ko >= 0, maxY: +maxY.toFixed(2), dist: +Math.hypot(last[0]-s.x, last[2]-s.z).toFixed(2), spin: +(last[3]-window.__rot0).toFixed(2)}; }""")
            print(mv, r)
            await pg.wait_for_timeout(200)
        print(errs[:3])
        await b.close()
asyncio.run(main())
