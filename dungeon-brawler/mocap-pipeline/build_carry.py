# Carry loops: the walk / run / idle / strafe loops with the arms holding an object ready at the shoulder (arm pose from the baseball-stance in CMU 124_07; the loop's own arm motion is kept at a fraction as sway).
import json, sys
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
MJ = '../mocap.json'; M = json.load(open(MJ))
NBn = len(BONES)
READY_FRAME = int(sys.argv[1]) if len(sys.argv) > 1 else 330
if len(sys.argv) > 2 and sys.argv[2] == 'preview':
    M['clips']['tmp_ready'] = segment('tmp_ready', C + '124/124_07.bvh', 'cmu', 240, 340); json.dump(M, open(MJ, 'w'), separators=(',', ':')); sys.exit()
st = segment('st', C + '124/124_07.bvh', 'cmu', READY_FRAME, READY_FRAME + 4)
R = np.array(st['d']).reshape(st['n'], NBn, 3)[0]
ARM = [6, 7, 8, 10, 11, 12]
for name in ['idle', 'run', 'jog', 'walk_back', 'walk_fwd', 'strafe_l', 'strafe_r', 'stalk', 'circle_l', 'circle_r']:
    c = json.loads(json.dumps(M['clips'][name])); n = c['n']
    D = np.array(c['d']).reshape(n, NBn, 3)
    for b in ARM:
        mean = D[:, b].mean(axis=0)
        for f in range(n):
            v = R[b] + 0.35 * (D[f, b] - mean); D[f, b] = v / np.linalg.norm(v)
    c['d'] = [round(float(x), 3) for x in D.reshape(-1)]; c['src'] += ' +carry arms 124_07'
    M['clips']['carry_' + name] = c
M['clips'].pop('tmp_ready', None)
json.dump(M, open(MJ, 'w'), separators=(',', ':')); print('ok')
