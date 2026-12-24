#!/usr/bin/env python3
"""Import the weapon pack (Corwin-Weapons.zip, unzipped) into art/grid/corwin/weapons/<skin>/*.webp + art/grid/corwin/weapons.js (window.WEAPONS_KIT).

usage: tools/import_weapons.py <dir with moves.json and skins/>  [--skin gsword=gsword_forge-dark ...]   (a reskin: run it again on the new pack, same ids)
Cells are 512 x 384, four columns, row-major, pivot (256,357). Every sheet is shrunk to SHRINK (.75 -> 384 x 288 cells, pivot (192,268)) and nothing else is touched
(no trimming, no per-pose resize). Clip ids are lower-cased with '-' -> '_' (GS-L -> gs_l). The kit carries per-frame times, the contact poses (active, zero-based),
the held / looped poses and, for airborne clips, how far the art already lifts him (airShift) and each frame's own clearance (lifts), as the Fists importer does.
"""
import json, os, sys
from PIL import Image

SHRINK = .75


def solidify(im, cell, cols):
    """Some painted sheets have half-transparent patches inside the figure (knees, arms, torso: he looks see-through in play).
    Inside each cell, any partly transparent pixel that is enclosed by the silhouette is made fully opaque (colour kept)."""
    import numpy as np
    from scipy import ndimage as ndi
    a = np.array(im); cw, ch = cell
    for y0 in range(0, a.shape[0], ch):
        for x0 in range(0, a.shape[1], cw):
            c = a[y0:y0 + ch, x0:x0 + cw]; al = c[:, :, 3]
            solid = ndi.binary_fill_holes(ndi.binary_closing(al > 200, iterations=3))
            core = al > 200
            fix = ndi.binary_erosion(solid, iterations=2) & ~core   # inside the figure but not solid: the colour of a half-transparent pixel is junk, so take the nearest solid one
            if fix.any():
                idx = ndi.distance_transform_edt(~core, return_distances=False, return_indices=True)
                c[fix, :3] = c[idx[0][fix], idx[1][fix], :3]; al[fix] = 255
            edge = solid & (al > 0) & (al < 255); al[edge] = 255
            # small windows cut clean through the figure (a knee plate, a sleeve): fill with the colour of their surroundings
            hole = ndi.binary_fill_holes(ndi.binary_closing(al > 60, iterations=2)) & (al <= 60)
            lab, n = ndi.label(hole)
            if n:
                sizes = ndi.sum(hole, lab, range(1, n + 1)); small = np.isin(lab, [i + 1 for i, z in enumerate(sizes) if z <= 700])
                if small.any():
                    idx = ndi.distance_transform_edt(~(al > 200), return_distances=False, return_indices=True)
                    c[small, :3] = c[idx[0][small], idx[1][small], :3]; al[small] = 255
    return Image.fromarray(a, 'RGBA')

src = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'grid', 'corwin')
M = json.load(open(os.path.join(src, 'moves.json')))
C = [round(M['cell'][0] * SHRINK), round(M['cell'][1] * SHRINK)]
PIV = [round(M['pivot'][0] * SHRINK), round(M['pivot'][1] * SHRINK)]
AIR = ('A', 'AA', 'AAA', 'JH', 'AH', 'DA', 'AL')
kit = {'cell': C, 'pivot': PIV, 'cols': M['columns'], 'clips': {}}
OLD = os.path.join(root, 'weapons.js'); old = None
if os.path.exists(OLD):   # a pack for one weapon replaces only that weapon's clips; the others stay
    t = open(OLD).read(); old = json.loads(t[t.index('=') + 1:].strip().rstrip(';'))
MULT = {'gs': 1.5, 'hm': 1.7, 'bs': 1.2}   # a pack with no damageMultiplier of its own keeps the weapon's usual one
done = {}
for cid, c in M['clips'].items():
    wid, slot = cid.split('-', 1)
    f = c['file']
    if f not in done:
        im = Image.open(os.path.join(src, f)).convert('RGBA')
        im = solidify(im, M['cell'], M['columns'])
        im = im.resize((round(im.width * SHRINK), round(im.height * SHRINK)), Image.LANCZOS)
        out = os.path.join(root, 'weapons', os.path.dirname(f).split('/')[-1]); os.makedirs(out, exist_ok=True)
        name = os.path.splitext(os.path.basename(f))[0] + '.webp'
        im.save(os.path.join(out, name), quality=84, alpha_quality=90, method=5)
        done[f] = ('weapons/' + os.path.dirname(f).split('/')[-1] + '/' + name, im)
    path, im = done[f]
    n = c['count']; clear = []
    for i in range(n):
        x, y = (i % 4) * C[0], (i // 4) * C[1]
        bb = im.crop((x, y, x + C[0], y + C[1])).getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        clear.append(max(0, PIV[1] - bb[3]) if bb else 0)
    air = [v for v in clear if v > 4]
    k = {'name': c['name'], 'file': path, 'count': n, 'ms': c['ms'], 'active': c['activeZeroBased'], 'hits': c['hits']}
    if slot in AIR and len(air) >= n * .5: k['airShift'] = round(sum(air) / len(air))
    if slot in ('JUMP', 'DOWN', 'GETUP', 'KO', 'DODGE'): k['lifts'] = clear   # the lift baked into each frame, so the game can seat him
    if c.get('rootX'): k['reach'] = {'sub': c.get('sub', 1), 'rootX': c['rootX'], 'drawX': c['drawX'], 'mult': c.get('damageMultiplier', MULT.get(wid.lower(), 1)), 'drawY': c.get('drawY', []), 'strikes': [[s['frame'], s['tipX'], s['tipY'], s['radius']] for s in c.get('strikes', [])]}   # the advance: the body travels rootX (original art px) while he swings; drawX nudges the sprite only; strikes are the weapon tip at each contact (reach.mjs in the pack)
    if c.get('loop'): k['loop'] = 1
    if c.get('holdLast'): k['holdLast'] = 1
    if c.get('loopFrames'): k['loopFrames'] = [c['loopFrames'][0] - 1, c['loopFrames'][1] - 1]   # zero-based, inclusive
    if c.get('holdFrame'): k['holdFrame'] = c['holdFrame'] - 1
    kit['clips'][cid.lower().replace('-', '_')] = k
    print(cid, c['name'], n, 'frames', k.get('airShift', ''))
if old:
    mine = {k.split('_')[0] for k in kit['clips']}
    kit['clips'] = {**{k: v for k, v in old['clips'].items() if k.split('_')[0] not in mine}, **kit['clips']}
open(OLD, 'w').write('window.WEAPONS_KIT = ' + json.dumps(kit, separators=(',', ':')) + ';\n')
tot = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(os.path.join(root, 'weapons')) for f in fs) // 1024
print('written', len(done), 'sheets', tot, 'KB')
