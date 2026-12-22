#!/usr/bin/env python3
"""Import the Level 1 enemy sheets (Level-1-enemies.zip: clips.json + alpha/*.png) into art/atlas/<foe>.webp + .js.

usage: tools/import_enemies.py <dir with clips.json and alpha/>
Cells are 384 px (the boss 640), 4 per row, read row-major; the anchor is the cell's centre x and 93% y.
Each frame is trimmed, shrunk by SHRINK, and shelf-packed; its pivot is the anchor inside the trimmed rectangle.
The world scale per foe (units per atlas pixel) keeps the figure the height the original foe stood at, so hit boxes still fit.
"""
import json, sys, os
from PIL import Image

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'atlas')
os.makedirs(out, exist_ok=True)
J = json.load(open(os.path.join(src, 'clips.json')))
COLS, BASE = J['columns'], J['baseline']
# the standing height, in world units, each foe had before (so the new art replaces it at the same size); the boss is drawn larger
HEIGHT = {'bandit': 78, 'archer': 85, 'boar': 54, 'slime': 44, 'sentinel': 100, 'lantern': 55, 'wisp': 55, 'golem': 81, 'mossback': 190}
SHRINK = {'mossback': .6}
sheets = {}
def sheet(fn):
    if fn not in sheets: sheets[fn] = Image.open(os.path.join(src, 'alpha', fn)).convert('RGBA')
    return sheets[fn]

summary = {}
for foe, clips in J['clips'].items():
    cell = J['bossCell'] if foe == 'mossback' else J['cell']
    sh = SHRINK.get(foe, .75)
    frames = {}
    for cname, c in clips.items():
        S = sheet(c['file']); lst = []
        for k in range(c['count']):
            i = c['start'] + k; cx, cy = (i % COLS) * cell, (i // COLS) * cell
            im = S.crop((cx, cy, cx + cell, cy + cell))
            bb = im.getchannel('A').point(lambda a: 255 if a > 6 else 0).getbbox()
            if not bb: bb = (0, 0, 2, 2)
            px, py = cell / 2 - bb[0], cell * BASE - bb[1]
            t = im.crop(bb); w, h = max(1, round(t.width * sh)), max(1, round(t.height * sh))
            t = t.resize((w, h), Image.LANCZOS)
            lst.append((t, [round(px * sh), round(py * sh)]))
        frames[cname] = lst
    # standing height of the first idle frame in atlas pixels -> world scale
    t0, p0 = frames['idle'][0]; hpx = p0[1] + 0  # distance from the top of the figure to the anchor (the feet line)
    scale = round(HEIGHT[foe] / hpx, 4)
    # shelf pack
    W = 4096; x = y = rowh = 0; placed = {}
    for cname, lst in frames.items():
        placed[cname] = []
        for t, p in lst:
            if x + t.width + 2 > W: x = 0; y += rowh + 2; rowh = 0
            placed[cname].append((x, y, t, p)); x += t.width + 2; rowh = max(rowh, t.height)
    H = y + rowh
    A = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    meta = {}
    for cname, lst in placed.items():
        meta[cname] = []
        for x0, y0, t, p in lst:
            A.paste(t, (x0, y0)); meta[cname].append({'x': x0, 'y': y0, 'w': t.width, 'h': t.height, 'pivot': p})
    A.save(os.path.join(out, foe + '.webp'), quality=88, method=5)
    open(os.path.join(out, foe + '.js'), 'w').write(f'(window.ATLAS = window.ATLAS || {{}}).{foe} = ' + json.dumps({'image': foe + '.webp', 'size': [W, H], 'clips': meta}) + ';\n')
    summary[foe] = {'scale': scale, 'frames': sum(len(v) for v in meta.values()), 'atlas': [W, H], 'kb': os.path.getsize(os.path.join(out, foe + '.webp')) // 1024}
    print(foe, summary[foe])
json.dump({f: s['scale'] for f, s in summary.items()}, open(os.path.join(out, 'scales.json'), 'w'))
