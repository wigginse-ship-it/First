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
src = sys.argv[1]
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'art', 'grid', 'corwin')
M = json.load(open(os.path.join(src, 'moves.json')))
C = [round(M['cell'][0] * SHRINK), round(M['cell'][1] * SHRINK)]
PIV = [round(M['pivot'][0] * SHRINK), round(M['pivot'][1] * SHRINK)]
AIR = ('A', 'AA', 'AAA', 'JH', 'AH', 'DA', 'AL')
kit = {'cell': C, 'pivot': PIV, 'cols': M['columns'], 'clips': {}}
done = {}
for cid, c in M['clips'].items():
    wid, slot = cid.split('-', 1)
    f = c['file']
    if f not in done:
        im = Image.open(os.path.join(src, f)).convert('RGBA')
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
    if c.get('rootX'): k['reach'] = {'rootX': c['rootX'], 'drawX': c['drawX'], 'mult': c['damageMultiplier'], 'strikes': [[s['frame'], s['tipX'], s['tipY'], s['radius']] for s in c.get('strikes', [])]}   # the advance: the body travels rootX (original art px) while he swings; drawX nudges the sprite only; strikes are the weapon tip at each contact (reach.mjs in the pack)
    if c.get('loop'): k['loop'] = 1
    if c.get('holdLast'): k['holdLast'] = 1
    if c.get('loopFrames'): k['loopFrames'] = [c['loopFrames'][0] - 1, c['loopFrames'][1] - 1]   # zero-based, inclusive
    if c.get('holdFrame'): k['holdFrame'] = c['holdFrame'] - 1
    kit['clips'][cid.lower().replace('-', '_')] = k
    print(cid, c['name'], n, 'frames', k.get('airShift', ''))
open(os.path.join(root, 'weapons.js'), 'w').write('window.WEAPONS_KIT = ' + json.dumps(kit, separators=(',', ':')) + ';\n')
tot = sum(os.path.getsize(os.path.join(dp, f)) for dp, _, fs in os.walk(os.path.join(root, 'weapons')) for f in fs) // 1024
print('written', len(done), 'sheets', tot, 'KB')
