# K+G kick candidates from Mixamo (Collada exports); turned so the kick itself goes straight ahead.
import json, glob, sys
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
from mixamo import canon_dae
MJ = '../mocap.json'; M = json.load(open(MJ))
def build(name, folder, a, b, imp, tip):
    f = glob.glob(f'/tmp/mx/{folder}/*.dae')[0]; cache[f] = canon_dae(f)
    P, ft = cache[f]; v = np.array(P[tip][imp]) - np.array(P['hips'][imp]); face = float(np.degrees(np.arctan2(v[0], v[2])))
    M['clips'][name] = segment(name, f, 'cmu', a, b, impact=imp, impact_tip=tip, face=face)
    c = M['clips'][name]; print(name, c['n'], 'impact', c['impact'])
which = sys.argv[1:]
if 'crescent' in which: build('kick_fancy_a', 'crescent', 8, 76, 42, 'tt_r')
if 'butterfly' in which: build('kick_fancy_b', 'butterfly', 14, 100, 56, 'tt_r')
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
