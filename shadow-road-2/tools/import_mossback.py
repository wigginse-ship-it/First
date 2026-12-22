#!/usr/bin/env python3
"""Import the Old Mossback animation package (Mossback-Animations.zip, unzipped) into art/boss/.

usage: python3 -I tools/import_mossback.py <unzipped pack dir>

Reads alpha/ (RGBA sheets, effects included) and clips.json, writes webp sheets to art/boss/ and art/boss/meta.js
(window.BOSS_META: the sheets, every clip's file / start / count / fps / loop and every effect's cell grid). The game's
loader (js/art.js, 'bosssets') slices the cells itself: 4 columns, 640 x 512, pivot (320, 481).
"""
import json, os, sys
from PIL import Image, ImageFilter

def crisp(im):
    """Sharpen the character sheets: an unsharp mask on the colour (not the alpha), and a slightly firmer alpha edge. The art is shown upscaled (about 1.45x), so soft lines read as blur."""
    r, g, b, a = im.split()
    rgb = Image.merge('RGB', (r, g, b)).filter(ImageFilter.UnsharpMask(radius=1.6, percent=170, threshold=2))
    a = a.point(lambda v: 0 if v < 14 else min(255, int((v - 14) * 1.12)))
    rgb.putalpha(a); return rgb

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'boss')
os.makedirs(out, exist_ok=True)
J = json.load(open(os.path.join(src, 'clips.json')))
files = sorted({c['file'] for c in J['clips']} | {e['file'] for e in J['effects']})
sheets = {}
total = 0
for f in files:
    im = Image.open(os.path.join(src, 'alpha', f)).convert('RGBA')
    name = f.replace('.png', '.webp')
    if f.startswith('mossback_'): im = crisp(im)   # (the effect sheets stay soft)
    im.save(os.path.join(out, name), 'WEBP', quality=90 if f.startswith('mossback_') else 84, method=5, alpha_quality=95)
    sheets[f] = {'image': name, 'w': im.width, 'h': im.height}
    total += os.path.getsize(os.path.join(out, name))
meta = {'pivot': J['pivot'], 'fps': J['bossFps'], 'sheets': sheets,
        'clips': {c['name']: {'file': c['file'], 'start': c['start'], 'count': c['count'], 'cols': c['columns'], 'cell': c['cell'], 'fps': c['fps'], 'loop': c['loop']} for c in J['clips']},
        'effects': {e['name']: {'file': e['file'], 'start': e['start'], 'count': e['count'], 'cols': e['columns'], 'cell': e['cell'], 'fps': e['fps'], 'use': e['use']} for e in J['effects']}}
open(os.path.join(out, 'meta.js'), 'w').write('window.BOSS_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print(len(files), 'sheets,', total // 1024, 'KB')
