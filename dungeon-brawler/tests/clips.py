import asyncio, sys, json
from playwright.async_api import async_playwright
THREE = open('/tmp/package/build/three.min.js','rb').read()
CLIPS = sys.argv[1].split(',')
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        pg = await b.new_page(viewport={'width':1500,'height':300})
        errs=[]; pg.on('pageerror', lambda e: errs.append(str(e))); pg.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await pg.route('https://cdn.jsdelivr.net/**', lambda r: r.fulfill(body=THREE, content_type='application/javascript'))
        await pg.route('**/mocap.json', lambda r: r.fulfill(body=open('/home/claude/web/mocap.json','rb').read(), content_type='application/json'))
        await pg.goto('file:///home/claude/web/index.html'); await pg.wait_for_timeout(1500)
        await pg.click('#go'); await pg.wait_for_timeout(300)
        for name in CLIPS:
            info = await pg.evaluate("""(name) => { const G = window.__game, p = G.game.player; G.setRunning(false);
              for (const f of G.fighters.slice()) if (f !== p) f.remove();
              G.cam.update = () => {};
              p.visible = false; p.obj.visible = false; G.level.visible = false;
              if (window.__strip) for (const f of window.__strip) f.remove();
              window.__strip = [];
              const V = p.pos.constructor, base = p.pos.clone(), clip = window.__game.MOCAP.clips[name], K = 10, out = [];
              for (let i = 0; i < K; i++) {
                const f = new p.constructor(); f.rotY = f.prevRot = Math.PI / 2; // face +X... side view
                f.place(new V(base.x + (i - K/2 + 0.5) * 0.9, 0, base.z));
                f.play(name, 1, 0, true); f.anim.t = (clip.n - 1) / 30 * i / (K - 1);
                f.prevSample = f.prevSample; f.advanceAnim(0); f.updateMeshes(); f.syncObj(1);
                if (clip.tip) { const t = f.tipWorld(clip.tip, new V()); out.push(+(-(t.x - f.pos.x)).toFixed(2) + '/' + t.y.toFixed(2)); }
                window.__strip.push(f);
              }
              G.camera.position.set(base.x, 1.0, base.z + 9.5); G.camera.fov = 38; G.camera.updateProjectionMatrix(); G.camera.lookAt(base.x, 0.9, base.z);
              return out; }""", name)
            await pg.wait_for_timeout(300)
            await pg.screenshot(path=f'/tmp/clip_{name}.png')
            print(name, info)
        print(errs[:5])
        await b.close()
asyncio.run(main())
