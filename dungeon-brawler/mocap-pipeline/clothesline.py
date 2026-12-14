# arm-drag finisher: Mixamo "Standing Melee Attack 360 High" (a spinning arm sweep), used as a clothesline.
import json, glob
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
from mixamo import canon_dae
MJ = '../mocap.json'; M = json.load(open(MJ))
f = glob.glob('/tmp/mx/line360/*.dae')[0]; cache[f] = canon_dae(f)
P, ft = cache[f]; imp = 30
v = np.array(P['hd_r'][imp]) - np.array(P['hips'][imp]); face = float(np.degrees(np.arctan2(v[0], v[2])))
M['clips']['clothesline'] = segment('clothesline', f, 'cmu', 8, 58, impact=imp, impact_tip='hd_r', face=face)
c = M['clips']['clothesline']; print(c['n'], c['impact'])
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
