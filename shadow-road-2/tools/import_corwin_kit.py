#!/usr/bin/env python3
"""Import Corwin's second kit (art/sheets/corwin-kit): two replacement ground attacks and twelve extra moves.

    python3 -I tools/import_corwin_kit.py

light.png / heavy.png   4x2 cells of 480x288, pivot (240,267): written as art/grid/corwin/sword_light.webp and sword_heavy.webp
idle.png / idle-unarmed.png   16 frames, 4x4 cells of 480x288, pivot (240,267): art/grid/corwin/idle_drawn.webp / idle_sheathed.webp (full size)
walk-sword.png / walk.png     8 frames, 4x2 cells of 640x512, pivot (320,466): halved to 320x256 cells (pivot 160,233) as walk_drawn.webp / walk_sheathed.webp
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

# the light combo (Corwin.json lightCombo): stage 1 is light.png itself, stages 2 and 3 are light-2.png and light-3.png, same 480x288 cells
combo = J['lightCombo']; combo_files = {'sword_light': combo[0], 'sword_light2': combo[1], 'sword_light3': combo[2]}
for dst, st in list(combo_files.items())[1:]:
    im = Image.open(f'{src}/{st["file"]}').convert('RGBA'); im.save(f'{out}/{dst}.webp', quality=90, method=6)
    a = np.asarray(im)[:, :, 3]; cw, ch = rep['cell']
    n = (im.height // ch) * 4
    feet = [int(np.where((a[(k // 4) * ch:(k // 4 + 1) * ch, (k % 4) * cw:(k % 4 + 1) * cw] > 40).any(1))[0].max()) for k in range(n)]
    print(f'{dst}: feet rows {feet} (pivot y {rep["pivot"][1]})  timings {st["durationsMs"]}  active {st["activeZeroBased"]}  chainAt {st["chainAtMs"]}')

# the spin flourish (Corwin.json actions['spin flourish']): Spin-flourish.png, 16 poses, 4x4 cells of 480x288, pivot (240,267): a grid set like the combo
SF = J['actions']['spin flourish']
im = Image.open(f'{src}/{SF["file"]}').convert('RGBA'); im.save(f'{out}/flourish.webp', quality=90, method=6)
print(f'flourish: {im.size}  timings {SF["durationsMs"]}  active {SF["activeZeroBased"]}')

# idle (armed / sheathed) and walk (sword drawn / sheathed): same scale as the sword attacks (idle) or half of it (walk, drawn twice as large)
for src_name, dst, cells, cell, half in [('idle', 'idle_drawn', 16, J['idle']['cell'], False), ('idle-unarmed', 'idle_sheathed', 16, J['idle']['cell'], False),
                                         ('walk-sword', 'walk_drawn', 8, J['walk']['cell'], True), ('walk', 'walk_sheathed', 8, J['walk']['cell'], True)]:
    im = Image.open(f'{src}/{src_name}.png').convert('RGBA'); a = np.asarray(im)[:, :, 3]; cw, ch = cell; cols = 4
    feet = [int(np.where((a[(k // cols) * ch:(k // cols + 1) * ch, (k % cols) * cw:(k % cols + 1) * cw] > 40).any(1))[0].max()) for k in range(cells)]
    piv = (J['idle'] if 'idle' in src_name else J['walk'])['pivot'][1]
    if half: im = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
    im.save(f'{out}/{dst}.webp', quality=90, method=6)
    print(f'{dst}: feet rows {feet} (pivot y {piv}){" - halved" if half else ""}')

# the Nightfall heavy (the overhead smash): kept as its own move. Halved like the other Nightfall sets; its 100 ms a frame and live frames 6-7 come from nightfall/atlas.json
im = Image.open(f'{root}/art/sheets/nightfall/heavy.png').convert('RGBA')
im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{out}/overhead_smash.webp', quality=88, method=6)

slug = {'air attack light': 'air_light', 'air attack combo finish': 'air_finish', 'diving thrust': 'dive', 'get up': 'getup', 'guard': 'guard', 'parry': 'parry',
        'riposte': 'riposte', 'charge': 'charge', 'lunge': 'lunge', 'spin flourish': 'flourish', 'rising moon': 'rising_moon', 'victory / level-clear pose': 'victory'}
sheet = Image.open(f'{src}/Corwin-alpha.png').convert('RGBA')
A = np.asarray(sheet)[:, :, 3]
W, H = J['actions']['lunge']['frames'][0][2:]
cols = 6; tiles = []
clips = {}
for name, act in J['actions'].items():
    if name == 'spin flourish': continue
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
       'timings': {'sword_light': rep['timings'][0], 'sword_heavy': rep['timings'][1], 'overhead_smash': [100] * 8, 'sword_light2': combo[1]['durationsMs'], 'sword_light3': combo[2]['durationsMs'], 'flourish': SF['durationsMs']},
       'active': {'sword_light': rep['activeZeroBased'][0], 'sword_heavy': rep['activeZeroBased'][1], 'overhead_smash': [5, 6], 'sword_light2': combo[1]['activeZeroBased'], 'sword_light3': combo[2]['activeZeroBased'], 'flourish': SF['activeZeroBased']},
       'damageByFrame': combo[2].get('damageByFrame', {}),
       'chain': {k: v['chainAtMs'] for k, v in combo_files.items() if v['chainAtMs']}}
open(f'{out}/kit.js', 'w').write('window.KIT = ' + json.dumps(kit) + ';\n')
print('extra clips:', {k: len(v) for k, v in clips.items()}, f'-> extra.webp {pack.size}')
