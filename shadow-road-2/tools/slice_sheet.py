#!/usr/bin/env python3
"""Cut a character sheet into transparent frames and pack them into an atlas.

    python3 -I tools/slice_sheet.py art/sheets/corwin_sheet_01.webp corwin

Writes   art/atlas/<name>.png   (all frames packed)
         art/atlas/<name>.json  (frame rects, pivots, clip -> frame lists)
         art/atlas/<name>.js    (the same, as a script the game loads)
         art/debug/<name>_cuts.png (the sheet with every cut drawn on it, to eyeball)

The row rectangles below are specific to corwin_sheet_01. A new sheet with a new
layout just needs its own ROWS table (clip name, x0, y0, x1, y1, frame count).
Nothing here paints or invents pixels: frames are cut from the art as given, the
sheet's paper colour is made transparent, and that is all.
"""
import json, sys, os
import numpy as np
from PIL import Image, ImageDraw

# clip, x0, y0, x1, y1, frames[, cuts]   (pixel rectangles on the sheet, below each row's label line;
# cuts = optional absolute x positions between frames, for rows where swooshes/dust bridge two frames)
ROWS = {
    'corwin': [
        ('turn_front',     690,  40,  840, 240, 1),
        ('turn_34front',   850,  40, 1030, 240, 1),
        ('turn_side',     1030,  40, 1180, 240, 1),
        ('turn_34back',   1180,  40, 1370, 240, 1),
        ('turn_back',     1370,  40, 1530, 240, 1),
        ('idle',           695, 272, 1100, 395, 6),
        ('walk',          1100, 272, 1530, 395, 5),
        ('attack_light',   725, 432, 1530, 550, 7),
        ('attack_heavy',   752, 572, 1530, 705, 5, [862, 992, 1182, 1387]),
        ('jump',           700, 698, 1050, 860, 4),
        ('dash',          1060, 735, 1530, 860, 3),
        ('hurt',           695, 885, 1055, 1012, 3),
        ('ko',            1060, 885, 1530, 1012, 2),
    ],
}

# printed labels and their underlines that a row's rectangle would otherwise catch (x0, y0, x1, y1), per clip
IGNORE = {
    'jump': [(705, 706, 812, 742), (905, 722, 1058, 742), (688, 690, 722, 714), (754, 740, 774, 746), (909, 740, 918, 746)],
}
# pixels that belong to one frame even though they sit in another's columns: (clip, frame index) -> rects.
# (jump frame 1's raised sword reaches over frame 2's head)
OWN = {
    ('jump', 1): [(830, 698, 930, 745)],
}

def fg_alpha(rgb, bg, lo=28.0, hi=62.0):
    """0..1 alpha: how far each pixel is from the paper colour."""
    d = np.sqrt(((rgb - bg) ** 2).sum(2))
    return np.clip((d - lo) / (hi - lo), 0, 1)

def split_cols(dens, n, minw):
    """Cut a row's column-density profile into n frames at its quietest valleys."""
    if n == 1:
        return [(0, len(dens))]
    k = np.ones(9) / 9
    sm = np.convolve(dens, k, mode='same')
    w = len(dens)
    cuts = []
    for i in range(1, n):
        ideal = int(w * i / n)
        lo, hi = max(int(ideal - w / n * .45), 1), min(int(ideal + w / n * .45), w - 1)
        cuts.append(lo + int(np.argmin(sm[lo:hi])))
    cuts = sorted(cuts)
    edges = [0] + cuts + [w]
    return [(edges[i], edges[i + 1]) for i in range(n)]

def main(src, name):
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    im = Image.open(src).convert('RGB')
    rgb = np.asarray(im).astype(float)
    bg = np.median(rgb[5:30, 1000:1500].reshape(-1, 3), axis=0)   # an empty patch of paper
    alpha_full = fg_alpha(rgb, bg)
    for rects in IGNORE.values():
        for ax0, ay0, ax1, ay1 in rects:
            alpha_full[ay0:ay1, ax0:ax1] = 0

    dbg = im.copy(); dd = ImageDraw.Draw(dbg)
    frames = []   # (clip, index, RGBA image, pivot)
    for row in ROWS[name]:
        clip, x0, y0, x1, y1, n = row[:6]
        a = alpha_full[y0:y1, x0:x1]
        dens = (a > .5).sum(0).astype(float)
        if len(row) > 6:
            e = [0] + [c - x0 for c in row[6]] + [x1 - x0]
            segs = [(e[j], e[j + 1]) for j in range(n)]
        else:
            segs = split_cols(dens, n, 30)
        owned = {i: [(rx0 - x0, ry0 - y0, rx1 - x0, ry1 - y0) for rx0, ry0, rx1, ry1 in OWN.get((clip, i), [])] for i in range(n)}
        for i, (c0, c1) in enumerate(segs):
            sub = np.zeros_like(a)
            sub[:, c0:c1] = a[:, c0:c1]
            for j, rs in owned.items():                      # other frames' pulled-in pixels leave this one; ours come in
                for rx0, ry0, rx1, ry1 in rs:
                    sub[ry0:ry1, rx0:rx1] = a[ry0:ry1, rx0:rx1] if j == i else 0
            ys, xs = np.where(sub > .5)
            if len(xs) < 40:
                continue
            bx0, bx1, by0, by1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
            pad = 2
            bx0, by0 = max(bx0 - pad, 0), max(by0 - pad, 0)
            bx1, by1 = min(bx1 + pad, sub.shape[1]), min(by1 + pad, sub.shape[0])
            c0 = 0   # (the crop now measures from the row's left edge)
            crop = rgb[y0 + by0:y0 + by1, x0 + bx0:x0 + bx1]
            al = sub[by0:by1, bx0:bx1]
            out = np.dstack([crop, al * 255]).clip(0, 255).astype(np.uint8)
            h = out.shape[0]
            # pivot = centre of the feet (lowest band of solid pixels), on the bottom edge of the cut
            band = (al[int(h * .88):, :] > .5)
            fx = np.where(band.any(0))[0]
            px = int((fx.min() + fx.max()) / 2) if len(fx) else out.shape[1] // 2
            frames.append((clip, i, Image.fromarray(out, 'RGBA'), (px, h - 1)))
            dd.rectangle([x0 + bx0, y0 + by0, x0 + bx1, y0 + by1], outline=(255, 0, 80), width=1)
        dd.rectangle([x0, y0, x1, y1], outline=(0, 120, 255), width=1)
        dd.text((x0 + 3, y0 + 2), clip, fill=(0, 90, 255))

    # shelf-pack into a 2048-wide atlas
    W, pad = 2048, 2
    x = y = rowh = 0
    placed = []
    for clip, i, img, piv in frames:
        if x + img.width + pad > W:
            x, y, rowh = 0, y + rowh + pad, 0
        placed.append((clip, i, img, piv, x, y)); x += img.width + pad; rowh = max(rowh, img.height)
    H = y + rowh + pad
    atlas = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    meta = {'image': f'{name}.png', 'size': [W, H], 'clips': {}}
    for clip, i, img, piv, px, py in placed:
        atlas.paste(img, (px, py))
        meta['clips'].setdefault(clip, []).append({'x': px, 'y': py, 'w': img.width, 'h': img.height, 'pivot': list(piv)})
    os.makedirs(f'{root}/art/atlas', exist_ok=True); os.makedirs(f'{root}/art/debug', exist_ok=True)
    atlas.save(f'{root}/art/atlas/{name}.png', optimize=True)
    json.dump(meta, open(f'{root}/art/atlas/{name}.json', 'w'), indent=1)
    # the same data as a script, so the game loads it from any static host (or file://) with no fetch
    open(f'{root}/art/atlas/{name}.js', 'w').write(f"(window.ATLAS = window.ATLAS || {{}}).{name} = " + json.dumps(meta) + ";\n")
    dbg.save(f'{root}/art/debug/{name}_cuts.png')
    for c, fr in meta['clips'].items():
        print(f'{c:14s} {len(fr)} frames  ' + ' '.join(f"{f['w']}x{f['h']}" for f in fr))

if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
