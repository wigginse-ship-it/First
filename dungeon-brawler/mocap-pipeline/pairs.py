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
    fw0 = np.mean([body_frame(PA, f)[0] for f in range(a, a + 3)], axis=0); fw0[1] = 0; fw0 /= np.linalg.norm(fw0)
    rot = R.from_euler('y', np.pi - np.arctan2(fw0[0], fw0[2])); scale = RIG_LEG / legl(PA, a); h0 = PA['hips'][a]
    fr = list(range(a, b + 1))
    T = lambda P, k: rot.apply((P[k][a:b + 1] - h0) * scale)
    hand = np.stack([T(PA, 'wr_l'), T(PA, 'wr_r'), T(PA, 'hd_l'), T(PA, 'hd_r')], 1)      # F,4,3
    body = np.stack([T(PV, k) for k in ('chest', 'spine', 'hips', 'neck', 'sh_l', 'sh_r', 'hip_l', 'hip_r')], 1)   # F,8,3
    q0 = body[0, 2].copy(); best = None
    for th in np.radians(np.arange(0, 360, 15)):
        c, sn = np.cos(th), np.sin(th)
        Rm = np.array([[c, 0, sn], [0, 1, 0], [-sn, 0, c]])
        bt = (body - q0) @ Rm.T
        for dx in np.arange(-1.6, 1.61, 0.1):
            for dz in np.arange(-1.6, 1.61, 0.1):
                bb = bt + np.array([dx, 0, dz])
                d = np.linalg.norm(hand[:, :, None, :] - bb[:, None, :, :], axis=3).min(axis=(1, 2))
                cost = np.sort(d)[:max(8, len(d) // 3)].mean()
                # the victim should begin in front of the attacker (attacker faces -Z)
                if bb[0, 2, 2] > 0.2 or np.hypot(bb[0, 2, 0], bb[0, 2, 2]) > 1.3: cost += 5
                if best is None or cost < best[0]: best = (cost, th, dx, dz)
    cost, th, dx, dz = best; c, sn = np.cos(th), np.sin(th); Rm = np.array([[c, 0, sn], [0, 1, 0], [-sn, 0, c]])
    out = []
    for i, f in enumerate(fr):
        hv = (rot.apply((PV['hips'][f] - h0) * scale) - q0) @ Rm.T + np.array([dx, 0, dz]); bf = rot.apply(body_frame(PV, f)[0]); bf = Rm @ bf
        out += [round(float(hv[0]), 3), round(float(hv[2]), 3), round(float(np.arctan2(-bf[0], -bf[2])), 3)]
    if verbose: print(key, 'fit cost', round(float(cost), 2), 'yaw', int(np.degrees(th)), 'off', round(dx, 1), round(dz, 1))
    ca['partner'] = out; M['clips']['pa_' + key] = ca; M['clips']['pv_' + key] = cv
    if verbose: print(key, 'frames', ca['n'], 'victim start rel', out[:3], 'end', out[-3:])
if __name__ == '__main__':
    for spec in sys.argv[1:]:
        k, af, vf = spec.split(':'); pair(k, af, vf)
    json.dump(M, open(MJ, 'w'), separators=(',', ':'))
