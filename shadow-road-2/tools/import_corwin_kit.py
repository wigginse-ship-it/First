#!/usr/bin/env python3
"""Import Corwin's second kit (art/sheets/corwin-kit): two replacement ground attacks and twelve extra moves.

    python3 -I tools/import_corwin_kit.py

light.png / heavy.png   4x2 cells of 480x288, pivot (240,267): written as art/grid/corwin/sword_light.webp and sword_heavy.webp
Corwin-alpha.png        the twelve extra moves, each frame a rectangle from Corwin.json (pivot local to the rectangle): cut out and
                        packed into art/grid/corwin/extra.webp
art/grid/corwin/kit.js  every number the engine needs from Corwin.json (per-frame timings, rectangles, pivots, active frames),
                        so nothing is copied by hand. The originals in art/sheets/corwin-kit stay untouched.
Prints each frame's feet row so misaligned frames show up before they are played.
"""
import json, os
import numpy as np
from PIL import Image

root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src, out = f'{root}/art/sheets/corwin-kit', f'{root}/art/grid/corwin'
J = json.load(open(f'{src}/Corwin.json'))
rep = J['replacements']

for i, name in enumerate(['light', 'heavy']):
    im = Image.open(f'{src}/{name}.png').convert('RGBA')
    im.save(f'{out}/sword_{name}.webp', quality=90, method=6)
    a = np.asarray(im)[:, :, 3]; cw, ch = rep['cell']
    feet = [int(np.where((a[(k // 4) * ch:(k // 4 + 1) * ch, (k % 4) * cw:(k % 4 + 1) * cw] > 40).any(1))[0].max()) for k in range(8)]
    print(f'sword_{name}: feet rows {feet} (pivot y {rep["pivot"][1]})  timings {rep["timings"][i]}')

slug = {'air attack light': 'air_light', 'air attack combo finish': 'air_finish', 'diving thrust': 'dive', 'get up': 'getup', 'guard': 'guard', 'parry': 'parry',
        'riposte': 'riposte', 'charge': 'charge', 'lunge': 'lunge', 'spin flourish': 'flourish', 'rising moon': 'rising_moon', 'victory / level-clear pose': 'victory'}
sheet = Image.open(f'{src}/Corwin-alpha.png').convert('RGBA')
A = np.asarray(sheet)[:, :, 3]
W, H = J['actions']['lunge']['frames'][0][2:]
cols = 6; tiles = []
clips = {}
for name, act in J['actions'].items():
    lst = []
    for fi, (x, y, w, h) in enumerate(act['frames']):
        tiles.append(sheet.crop((x, y, x + w, y + h)))
        feet = int(np.where((A[y:y + h, x:x + w] > 40).any(1))[0].max())
        k = len(tiles) - 1
        lst.append({'x': (k % cols) * W, 'y': (k // cols) * H, 'w': w, 'h': h, 'pivot': J['pivot'], 'ms': act['durationsMs'][fi]})
        if abs(feet - J['pivot'][1]) > 4: print(f'  {slug[name]} frame {fi}: feet {feet} vs pivot {J["pivot"][1]} (lifted {J["pivot"][1] - feet}px)')
    clips[slug[name]] = lst
rows = (len(tiles) + cols - 1) // cols
pack = Image.new('RGBA', (cols * W, rows * H), (0, 0, 0, 0))
for k, t in enumerate(tiles): pack.paste(t, ((k % cols) * W, (k // cols) * H))
pack.save(f'{out}/extra.webp', quality=90, method=6)
kit = {'extra': {'image': 'extra.webp', 'clips': clips},
       'timings': {'sword_light': rep['timings'][0], 'sword_heavy': rep['timings'][1]},
       'active': {'sword_light': rep['activeZeroBased'][0], 'sword_heavy': rep['activeZeroBased'][1]}}
open(f'{out}/kit.js', 'w').write('window.KIT = ' + json.dumps(kit) + ';\n')
print('extra clips:', {k: len(v) for k, v in clips.items()}, f'-> extra.webp {pack.size}')
