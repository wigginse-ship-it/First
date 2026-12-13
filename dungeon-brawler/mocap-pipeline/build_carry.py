# Carry poses: the arms holding an object ready, taken from mocap frames, one pose per kind of object. The game layers them over the locomotion loops (see makeCarryClips in index.html).
#   long   (plank, pipe)    baseball stance, bat at the shoulder (CMU 124_07)
#   heavy  (crate, barrel)  carrying a box in front (CMU 69_69)
#   chair                   stool held up at the chest (CMU 22_20)
#   small  (vase, bottle)   suitcase carry, arm low at the side (CMU 70_03)
import json
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
MJ = '../mocap.json'; M = json.load(open(MJ))
ARM = [6, 7, 8, 10, 11, 12]
def pose(path, f):
    st = segment('st', C + path + '.bvh', 'cmu', f, f + 4)
    D = np.array(st['d']).reshape(st['n'], len(BONES), 3)[0]
    return [round(float(x), 3) for b in ARM for x in D[b]]
M['carry'] = {'long': pose('124/124_07', 270), 'heavy': pose('069/69_69', 150), 'chair': pose('022/22_20', 200), 'small': pose('070/70_03', 420)}
for k in list(M['clips']):
    if k.startswith('carry_') or k.startswith('tmp_'): del M['clips'][k]
json.dump(M, open(MJ, 'w'), separators=(',', ':')); print('ok', len(json.dumps(M)))
