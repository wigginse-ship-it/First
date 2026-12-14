# Extra enemy animations from Mixamo (Collada exports in /tmp/mx/<key>): attacks are cut around the strike with the impact found automatically
# (the tip that reaches furthest from the hips), turned so it goes straight ahead. Walk/run/idle loops give zombies, mutants, orcs and dwarves their own gait.
import json, glob, sys
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
from mixamo import canon_dae
MJ = '../mocap.json'; M = json.load(open(MJ)); clips = M['clips']
def load(key):
    f = glob.glob(f'/tmp/mx/{key}/*.dae')
    if not f: print('missing', key); return None
    cache[f[0]] = canon_dae(f[0]); return f[0]
def attack(name, key, tips=('hd_l', 'hd_r', 'tt_l', 'tt_r'), pre=22, post=20, speed=1.0):
    f = load(key)
    if not f: return
    P, ft = cache[f]; h = np.array(P['hips']); F = len(h)
    best = None
    for t in tips:
        a = np.array(P[t]); d = np.linalg.norm((a - h)[:, [0, 2]], axis=1); rest = np.median(d[:6])
        i = int(np.argmax(d - rest)); sc = d[i] - rest
        if best is None or sc > best[0]: best = (sc, t, i)
    sc, tip, imp = best
    a0, b0 = max(0, imp - pre), min(F - 1, imp + post)
    v = np.array(P[tip][imp]) - h[imp]; face = float(np.degrees(np.arctan2(v[0], v[2])))
    clips[name] = segment(name, f, 'cmu', a0, b0, impact=imp, impact_tip=tip, face=face)
    print(name, key, 'tip', tip, 'impact', clips[name]['impact'], 'n', clips[name]['n'])
def cycle(name, path, src, start):
    P, ft = cache[path]
    sig = P['an_l'][:, 1] - P['an_r'][:, 1]; sig = sig - sig.mean()
    seg = sig[start:]; ac = np.correlate(seg, seg, 'full')[len(seg)-1:]
    lo = int((0.5 if name.endswith('run') else 0.8) / ft); per = lo + int(np.argmax(ac[lo:min(len(ac) - 1, int(1.6 / ft))]))
    clips[name] = segment(name, path, src, start, min(len(sig) - 1, start + per), loop=True)
    print(name, 'period %.2fs' % (per * ft))
def loopclip(name, key, kind, start=0):
    f = load(key)
    if not f: return
    if kind == 'cycle': cycle(name, f, 'cmu', start)
    else:
        P, ft = cache[f]; n = len(P['hips']); clips[name] = segment(name, f, 'cmu', 0, n - 1, loop=True)
    print(name, clips[name]['n'])
which = sys.argv[1:]
if 'attacks' in which:
    for n, k in [('e_zattack', 'zattack'), ('e_zpunch', 'zpunch'), ('e_zhead', 'zhead'), ('e_zkick', 'zkick'), ('e_mpunch', 'mpunch'), ('e_mswipe', 'mswipe'), ('e_mjump', 'mjump'),
                 ('e_mhoriz', 'mhoriz'), ('e_mdown', 'mdown'), ('e_mback', 'mback'), ('e_mkick', 'mkick'), ('e_mrunjump', 'mrunjump'), ('e_stomp', 'stomp'), ('e_headbutt', 'headbutt'),
                 ('e_cast1', 'cast1'), ('e_cast2', 'cast2'), ('e_arrow', 'arrow'), ('e_m360', 'm360')]:
        attack(n, k)
if 'loco' in which:
    for pre, key in [('z', 'zidle'), ('m', 'midle'), ('o', 'orcidle')]: loopclip(f'{pre}_idle', key, 'loop')
    for pre, key in [('z', 'zwalk'), ('m', 'mwalk'), ('d', 'dwalk')]: loopclip(f'{pre}_walk', key, 'cycle', 0)
    for pre, key in [('z', 'zrun'), ('m', 'mrun')]: loopclip(f'{pre}_run', key, 'cycle', 0)
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
