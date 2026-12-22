"""Level 1 environment importer.  python3 -I tools/import_environment.py <unzipped Level-1-environment dir>
Converts the supplied PNGs to WebP (opaque root files for sky and floor, the alpha/ files for every cut-out), writes
art/env/meta.js with each sheet's cell grid and the pixel bounds of the art in every cell (so the game can stand
things on their feet and centre effects), and puts Corwin's two run cycles in art/grid/corwin/."""
import sys, os, json
from PIL import Image
src = sys.argv[1]; SCENERY = '--scenery' in sys.argv   # --scenery: only the three stages' backgrounds (pack B layout: png/ with the cut-outs already carrying alpha); the shared props, fx, air and run sheets stay as they are
ALPHA = os.path.join(src, 'alpha') if os.path.isdir(os.path.join(src, 'alpha')) else src
out = os.path.join(os.path.dirname(__file__), '..', 'art', 'env'); os.makedirs(out, exist_ok=True)
corwin = os.path.join(os.path.dirname(__file__), '..', 'art', 'grid', 'corwin')
meta = {}
if SCENERY:
    import re
    old = open(os.path.join(out, 'meta.js')).read(); meta = json.loads(old[old.index('=') + 1:].strip().rstrip(';'))
def save(im, name, q=84):
    im.save(os.path.join(out, name + '.webp'), 'WEBP', quality=q, alpha_quality=92, method=6)
def cells(im, cw, ch):
    cols, rows = im.width // cw, im.height // ch; res = []
    a = im.split()[3]
    for r in range(rows):
        for c in range(cols):
            b = a.crop((c * cw, r * ch, (c + 1) * cw, (r + 1) * ch)).point(lambda v: 255 if v > 20 else 0).getbbox()
            res.append(list(b) if b else None)
    return cols, rows, res
def sheet(name, f, cw, ch, q=84):
    im = Image.open(os.path.join(ALPHA, f + '.png')).convert('RGBA')
    cols, rows, cs = cells(im, cw, ch); save(im, name, q)
    meta[name] = {'cw': cw, 'ch': ch, 'cols': cols, 'rows': rows, 'cells': cs}
for z in ('bloom', 'bloom2', 'bloomBoss'):
    for k in ('sky', 'floor'):
        save(Image.open(os.path.join(src, f'{z}_{k}.png')).convert('RGB'), f'{z}_{k}', 82)   # (opaque; the pack's floor is flattened too)
    for k in ('far', 'mid', 'front'):
        im = Image.open(os.path.join(ALPHA, f'{z}_{k}.png')).convert('RGBA'); save(im, f'{z}_{k}', 84)
    sheet(f'{z}_hide', f'{z}_hide', 768, 512); sheet(f'{z}_decals', f'{z}_decals', 384, 384)
for n in () if SCENERY else ('props_pod', 'props_toadstool', 'props_pickups', 'air', 'fx_1', 'fx_2', 'fx_3', 'fx_4', 'fx_5'):
    sheet(n, n, 256, 256, 90)
for f, n in () if SCENERY else (('run-sword', 'run_drawn'), ('run', 'run_sheathed')):
    Image.open(os.path.join(ALPHA, f + '.png')).convert('RGBA').save(os.path.join(corwin, n + '.webp'), 'WEBP', quality=88, alpha_quality=95, method=6)
open(os.path.join(out, 'meta.js'), 'w').write('window.ENV_META = ' + json.dumps(meta, separators=(',', ':')) + ';\n')
print('ok', len(meta), 'sheets')
