import sys, json, os, re, numpy as np
from PIL import Image
from matte import matte
src, dst = sys.argv[1], sys.argv[2]; PPU = float(sys.argv[3]) if len(sys.argv) > 3 else 3.0
meta = json.load(open(f'{src}/meta.json')); K = meta.pop('_K')
s = PPU / (K * 2)
types = {}
for key in meta:
    t, c, i = key.split('__'); types.setdefault(t, {}).setdefault(c, {})[int(i)] = key
os.makedirs(dst, exist_ok=True)
for t, clips in types.items():
    frames = []
    for c, d in clips.items():
        for i in sorted(d):
            key = d[i]; m = meta[key]
            a = matte(f'{src}/{key}_b.png', f'{src}/{key}_w.png')
            al = a[..., 3].astype(float); al[al < 40] = 0
            import scipy.ndimage as nd
            lab, n = nd.label(al > 0, structure=np.ones((3,3)))
            if n > 1:
                sizes = nd.sum(al > 0, lab, range(1, n + 1)); big = int(np.argmax(sizes)) + 1
                ys, xs = np.where(lab == big); bx0, bx1, by0, by1 = xs.min(), xs.max(), ys.min(), ys.max()
                mw, mh = (bx1 - bx0) * .25 + 20, (by1 - by0) * .25 + 20
                keep = []
                for j, sl in enumerate(nd.find_objects(lab)):
                    if sl is None: continue
                    y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
                    near = x1 >= bx0 - mw and x0 <= bx1 + mw and y1 >= by0 - mh and y0 <= by1 + mh
                    if near and sizes[j] >= 40: keep.append(j + 1)
                al[~np.isin(lab, keep)] = 0
            a[..., 3] = al.astype(np.uint8); a[al == 0] = 0
            if m.get('cg'):
                gy = int(round((m['ground'][1] - m['clip'][1]) * 2)); a[max(0, gy):, :, 3] = 0
            im = Image.fromarray(a, 'RGBA')
            fx, fy = (m['foot'][0] - m['clip'][0]) * 2, (m['foot'][1] - m['clip'][1]) * 2
            im = im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS); fx, fy = fx * s, fy * s
            frames.append([c, i, im, fx, fy])
    # one shared box per clip name is not needed: trim each frame to its own bbox, pivot kept relative
    placed = []; W = 4096; x = y = rh = 0; out = []
    for c, i, im, fx, fy in frames:
        bb = im.getchannel('A').getbbox()
        if not bb: print('EMPTY', t, c, i); bb = (0, 0, 2, 2)
        bb = (max(0, bb[0] - 1), max(0, bb[1] - 1), min(im.width, bb[2] + 1), min(im.height, bb[3] + 1))
        im = im.crop(bb); fx -= bb[0]; fy -= bb[1]
        if x + im.width + 2 > W: x, y, rh = 0, y + rh + 2, 0
        out.append((c, i, im, fx, fy, x, y)); x += im.width + 2; rh = max(rh, im.height)
    H = y + rh + 2; atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cm = {}
    for c, i, im, fx, fy, px, py in out:
        atlas.paste(im, (px, py)); cm.setdefault(c, []).append({'x': px, 'y': py, 'w': im.width, 'h': im.height, 'pivot': [round(fx), round(fy)]})
    atlas.save(f'{dst}/{t}.png', optimize=True)
    open(f'{dst}/{t}.js', 'w').write(f"(window.ATLAS = window.ATLAS || {{}}).classic_{t} = " + json.dumps({'image': f'{t}.png', 'size': [W, H], 'clips': cm}) + ";\n")
    # contact sheet
    cs = Image.new('RGBA', (1400, 40 + sum(1 for _ in cm) * 220), (90, 130, 100, 255)); yy = 4
    for c, L in cm.items():
        xx = 4
        for r in L:
            fr = atlas.crop((r['x'], r['y'], r['x'] + r['w'], r['y'] + r['h'])); cs.alpha_composite(fr, (xx, yy + 200 - r['pivot'][1] if r['pivot'][1] < 200 else yy)); xx += fr.width + 6
        yy += 220
    cs.save(f'{dst}/_{t}_contact.png')
    print(t, len(out), 'frames', atlas.size)
