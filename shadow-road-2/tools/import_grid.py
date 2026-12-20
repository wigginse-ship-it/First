#!/usr/bin/env python3
"""Import a grid-style action set (one PNG per action, 4 columns x 2 rows of equal cells, plus atlas.json).

    python3 -I tools/import_grid.py art/sheets/nightfall corwin

The originals stay untouched in art/sheets/<set>/. The game loads half-size WebP copies written to
art/grid/<id>/<action>.webp (cells halve, so ART scale doubles), with atlas.json copied alongside.
Also prints, per action, where each frame's feet land (the lowest opaque row) so jitter shows up before it is played.
"""
import json, os, sys, shutil
import numpy as np
from PIL import Image

def main(src, name):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    meta = json.load(open(f'{src}/atlas.json'))
    cw, ch, cols = meta['width'], meta['height'], meta['columns']
    out = f'{root}/art/grid/{name}'; os.makedirs(out, exist_ok=True)
    shutil.copy(f'{src}/atlas.json', f'{out}/atlas.json')
    for act in meta['actions']:
        im = Image.open(f'{src}/{act}.png').convert('RGBA')
        a = np.asarray(im)[:, :, 3]
        feet = []
        for i in range(meta['count']):
            x0, y0 = (i % cols) * cw, (i // cols) * ch
            rows = np.where((a[y0:y0 + ch, x0:x0 + cw] > 40).any(1))[0]
            feet.append(int(rows.max()) if len(rows) else -1)
        im.resize((im.width // 2, im.height // 2), Image.LANCZOS).save(f'{out}/{act}.webp', quality=88, method=6)
        print(f"{act:6s} feet rows {feet}  (pivot y {meta['pivot'][1]})  {os.path.getsize(f'{out}/{act}.webp')//1024} KB")

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
