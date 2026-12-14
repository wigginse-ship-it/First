# Mixamo paired grapple clips (attacker + victim exported on the same stage): builds attacker clip, victim clip, and the victim's track relative to the attacker.
import json, glob, sys
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
from mixamo import canon_dae
MJ = '../mocap.json'; M = json.load(open(MJ))
def dae(folder):
    f = glob.glob(f'/tmp/mx/{folder}/*.dae')[0]; cache[f] = canon_dae(f); return f
def pair(key, af, vf, a=0, b=None, verbose=True):
    fa, fv = dae(af), dae(vf); PA, ft = cache[fa]; PV, _ = cache[fv]
    n = min(len(PA['hips']), len(PV['hips'])); b = (n - 1) if b is None else min(b, n - 1)
    ca = segment('pa_' + key, fa, 'cmu', a, b); cv = segment('pv_' + key, fv, 'cmu', a, b, hold=True)
    # victim's hips and heading relative to attacker's start frame, in the attacker's clip space (starts facing -Z)
    fw0 = np.mean([body_frame(PA, f)[0] for f in range(a, a + 3)], axis=0); fw0[1] = 0; fw0 /= np.linalg.norm(fw0)
    rot = R.from_euler('y', np.pi - np.arctan2(fw0[0], fw0[2])); scale = RIG_LEG / legl(PA, a); h0 = PA['hips'][a]
    out = []
    for f in range(a, b + 1):
        rel = rot.apply((PV['hips'][f] - h0) * scale); bf = rot.apply(body_frame(PV, f)[0])
        out += [round(float(rel[0]), 3), round(float(rel[2]), 3), round(float(np.arctan2(-bf[0], -bf[2])), 3)]
    ca['partner'] = out; M['clips']['pa_' + key] = ca; M['clips']['pv_' + key] = cv
    if verbose: print(key, 'frames', ca['n'], 'victim start rel', out[:3], 'end', out[-3:])
if __name__ == '__main__':
    for spec in sys.argv[1:]:
        k, af, vf = spec.split(':'); pair(k, af, vf)
    json.dump(M, open(MJ, 'w'), separators=(',', ':'))
