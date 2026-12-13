# Item animations (CMU): pick up (26_09 bend, pick up), bat swings (124_07 baseball swing), throw (124_01 baseball pitch).
# Each is turned so the contact / release point is straight ahead of the fighter.
import json, sys
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
MJ = '../mocap.json'; M = json.load(open(MJ))
def facing(path, f, tip='hd_r'):
    P, ft = get(path, 'cmu'); v = P[tip][f] - P['hips'][f]; return float(np.degrees(np.arctan2(v[0], v[2])))
def add(name, path, a, b, imp, tip='hd_r', face=True, speed=1.0, **kw):
    M['clips'][name] = segment(name, path, 'cmu', a, b, impact=imp, impact_tip=tip, face=facing(path, imp, tip) if face else None, **kw)
    c = M['clips'][name]; print(name, 'n', c['n'], 'impact', c['impact'], 'travel', round(float(np.hypot(c['rm'][-2] - c['rm'][0], c['rm'][-1] - c['rm'][1])), 2))
add('item_pickup', C + '026/26_09.bvh', 130, 420, 272, face=False)
add('item_bat', C + '124/124_07.bvh', 290, 440, 336)
add('item_bat2', C + '124/124_07.bvh', 975, 1110, 1015)
add('item_bat3', C + '124/124_02.bvh', 350, 480, 404)
add('item_bat4', C + '124/124_02.bvh', 1010, 1130, 1062)
add('item_pitch', C + '124/124_01.bvh', 330, 530, 446)
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
