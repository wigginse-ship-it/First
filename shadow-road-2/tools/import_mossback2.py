#!/usr/bin/env python3
"""Import Old Mossback V2.5 (the three-phase package, unzipped) into art/boss2/.

usage: python3 -I tools/import_mossback2.py <unzipped Mossback-V2.5-Complete dir>

Reads sprites/phase-N/manifest.json and moss_pN_<clip>.png (640 x 512 cells, 4 columns, row-major, pivot (320, 481), 18 fps, facing left),
writes webp sheets to art/boss2/ and art/boss2/meta.js (window.BOSS2_META: per phase, every clip's file / frame count / loop).
The effect sheets (gale, seeds, roots, water, auras...) are not part of the package: they stay in art/boss/ and are shared with Mossback 1.0.
"""
import json, os, sys
from PIL import Image

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'boss2')
os.makedirs(out, exist_ok=True)
meta = {'pivot': [320, 481], 'fps': 18, 'cell': [640, 512], 'cols': 4, 'phases': {}}
total = 0
for ph in (1, 2, 3):
    d = os.path.join(src, 'sprites', 'phase-%d' % ph)
    J = json.load(open(os.path.join(d, 'manifest.json')))
    clips = {}
    for c in J['clips']:
        name = 'p%d_%s.webp' % (ph, c['name'])
        im = Image.open(os.path.join(d, c['file'])).convert('RGBA')
        im.save(os.path.join(out, name), 'WEBP', quality=84, method=5, alpha_quality=92)
        total += os.path.getsize(os.path.join(out, name))
        clips[c['name']] = {'file': name, 'count': c['frames'], 'loop': 1 if c['loop'] else 0, 'w': im.width, 'h': im.height}
    meta['phases'][str(ph)] = {'clips': clips, 'reuse': J.get('reuse', {})}
open(os.path.join(out, 'meta.js'), 'w').write('window.BOSS2_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print(sum(len(p['clips']) for p in meta['phases'].values()), 'sheets,', total // 1024, 'KB')
