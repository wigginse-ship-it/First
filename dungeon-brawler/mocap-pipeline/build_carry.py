# Carry poses (casual): only the RIGHT arm is posed, from Mixamo frames; the left arm keeps swinging with the walk, jog or run underneath.
# The game layers them over the locomotion loops (makeCarryClips in index.html).
#   long   (plank, pipe)    arm hanging at the side, item dangling (Mixamo "Standing W/Briefcase Idle")
#   small  (vase, bottle)   same easy hang, a little forward (Mixamo "Walking With Shopping Bag")
#   chair                   hanging a little forward ("Holding Idle")
#   heavy  (crate, barrel)  propped on the forearm against the hip ("Carrying")
import json, glob
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
from mixamo import canon_dae
MJ = '../mocap.json'; M = json.load(open(MJ))
def right(key, fr=8):
    f = glob.glob(f'/tmp/mx/{key}/*.dae')[0]; cache[f] = canon_dae(f)
    st = segment('st', f, 'cmu', fr, fr + 4)
    D = np.array(st['d']).reshape(st['n'], len(BONES), 3)[0]
    return [0.0] * 9 + [round(float(x), 3) for b in (10, 11, 12) for x in D[b]]
M['carry'] = {'long': right('briefcase'), 'small': right('bagwalk'), 'chair': right('holdidle'), 'heavy': right('carrying')}
for k in list(M['clips']):
    if k.startswith('carry_') or k.startswith('tmp_'): del M['clips'][k]
json.dump(M, open(MJ, 'w'), separators=(',', ':')); print('ok', {k: v[9:] for k, v in M['carry'].items()})
