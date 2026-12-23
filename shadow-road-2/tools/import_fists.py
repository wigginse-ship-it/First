#!/usr/bin/env python3
"""Import the Fists pack (Corwin-Fists.zip, unzipped: moves.json + alpha/*.png) into art/grid/corwin/fists/*.webp + art/grid/corwin/fists.js.

usage: tools/import_fists.py <dir with moves.json and alpha/>
Cells are 384 px, 4 columns, read row-major; the anchor is (192,357). Every sheet is shrunk to SHRINK (.75 -> 288 px cells, pivot (144,268)),
which at the game's Corwin scale (.5 world units per pixel) is his standing height (about 89 units) from the pack's 238 px figure.
The kit file carries per-frame times, the live (active) poses, the hit windows and, for airborne clips, how far the art already lifts him
(airShift: the mean clearance under his feet, in shrunk pixels), so the game can sit him on the jump's own trajectory instead of lifting him twice.
"""
import json, os, sys
from PIL import Image

SHRINK = .75
src = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'grid', 'corwin')
out = os.path.join(root, 'fists'); os.makedirs(out, exist_ok=True)
M = json.load(open(os.path.join(src, 'moves.json')))
C = round(384 * SHRINK); PIV = [round(192 * SHRINK), round(357 * SHRINK)]
kit = {'cell': C, 'pivot': PIV, 'cols': 4, 'clips': {}}
kitfile = os.path.join(root, 'fists.js')
if os.path.exists(kitfile):   # a later pack (the reactions) merges into the clips already there, by id
    kit = json.loads(open(kitfile).read().split('=', 1)[1].strip().rstrip(';'))
adir = os.path.join(src, 'alpha') if os.path.isdir(os.path.join(src, 'alpha')) else src   # sheets may sit beside moves.json
done = {}
for cid, c in M['clips'].items():
    f = c['file']
    if f not in done:
        im = Image.open(os.path.join(adir, f)).convert('RGBA')
        im = im.resize((round(im.width * SHRINK), round(im.height * SHRINK)), Image.LANCZOS)
        name = os.path.splitext(f)[0] + '.webp'
        im.save(os.path.join(out, name), quality=86, alpha_quality=92, method=5)
        done[f] = (name, im)
    name, im = done[f]
    n = len(c['ms']); clear = []
    for i in range(n):
        x, y = (i % 4) * C, (i // 4) * C
        bb = im.crop((x, y, x + C, y + C)).getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        clear.append(PIV[1] - bb[3] if bb else 0)
    air = [v for v in clear if v > 4]
    shift = round(sum(air) / len(air)) if (len(air) >= n * .6 and cid.startswith('UA')) else 0     # an airborne clip: most frames have clearance under the feet
    kit['clips'][cid] = {'name': c['name'], 'file': 'fists/' + name, 'count': n, 'ms': c['ms'], 'active': c['activeZeroBased'], 'hits': c['hits'], 'airShift': shift}
    if cid in ('UHURT','UDOWN','UGETUP','UKO','UJUMP','UDODGE','UVICTORY','URUN','RRUN'): kit['clips'][cid]['k'] = .7 if cid == 'UDODGE' else .82 if cid in ('URUN', 'RRUN') else .74   # (the dodge's crouch reads bigger, so .7); the reactions pack draws the figure about 28% larger than the idle art (113 px against 88), so they play at .8
    if cid in ('UJUMP', 'UDOWN'): kit['clips'][cid]['lifts'] = clear   # the lift baked into each frame (the clearance under his feet), so the game can seat him on the jump's own height
    if c.get('loop'): kit['clips'][cid]['loop'] = 1
    if c.get('holdLast'): kit['clips'][cid]['holdLast'] = 1
    print(cid, c['name'], n, 'frames', 'airShift', shift)
open(os.path.join(root, 'fists.js'), 'w').write('window.FISTS_KIT = ' + json.dumps(kit) + ';\n')
tot = sum(os.path.getsize(os.path.join(out, f)) for f in os.listdir(out)) // 1024
print('written', len(done), 'sheets', tot, 'KB')
