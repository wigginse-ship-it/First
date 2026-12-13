# (Knockdown clips are the original CMU 90_18 / 90_16 ones again; the settle helpers below are unused.) Add extra clips in the existing mocap.json without regenerating everything (exec's the helper part of export.py).
# Each knockdown clip gets extra "settle" frames baked on the end: gravity pulls every limb down until all body parts rest on the floor.
import sys, json
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
MJ = '../mocap.json'
M = json.load(open(MJ))
NB = len(BONES); IDX = {b: i for i, b in enumerate(BONES)}
LIMB = [('neck', 'head'), ('head', 'headtop'), ('sh_l', 'el_l'), ('el_l', 'wr_l'), ('wr_l', 'hd_l'), ('sh_r', 'el_r'), ('el_r', 'wr_r'), ('wr_r', 'hd_r'),
        ('hip_l', 'kn_l'), ('kn_l', 'an_l'), ('an_l', 'toe_l'), ('toe_l', 'tt_l'), ('hip_r', 'kn_r'), ('kn_r', 'an_r'), ('an_r', 'toe_r'), ('toe_r', 'tt_r')]
RAD = 0.05   # a joint rests this high off the floor
def fk(hy, D):
    P = {'hips': np.array([0, hy, 0.])}
    for i, (a, b) in enumerate(BONES): P[b] = P[a] + D[i] * RIG[a + '>' + b]
    return P
def settle(c, cut, N=14):
    # the mocap runs to the end of the fall; gravity then lays any limb that is still in the air flat on the floor
    n = min(c['n'], cut + 1)   # stop where the fall is over but the limbs are still in the air; gravity takes it from there
    c['hips'] = c['hips'][:n]; c['d'] = c['d'][:n * NB * 3]; c['rm'] = c['rm'][:n * 2]; c['hf'] = c['hf'][:n * 3]; c['n'] = n
    D = np.array(c['d']).reshape(n, NB, 3)[-1].copy(); hy = c['hips'][-1]
    out_d, out_h = [], []
    HEAD = {}
    for k in range(1, N + 1):
        HEAD.clear()
        s = (k / N) ** 1.1
        P = fk(hy, D)
        for (a, b) in LIMB:                       # parents first, so a limb drapes from where its parent has already fallen to
            i = IDX[(a, b)]; L = RIG[a + '>' + b]; d = D[i]
            P[b] = P[a] + d * L
            hz = np.array([d[0], 0, d[2]]); hl = np.linalg.norm(hz)
            hz = hz / hl if hl > 1e-4 else np.array([1.0, 0, 0])
            if a in HEAD:                         # a limb's lower part sprawls out along its upper part, not folded back under it
                hz = hz * 0.4 + HEAD[a] * 0.6; hz /= np.linalg.norm(hz)
            HEAD[b] = hz
            yr = np.clip((RAD - P[a][1]) / L, -1, d[1])      # flat on the floor, or as low as the joint above allows
            rest = np.array([hz[0] * np.sqrt(1 - yr * yr), yr, hz[2] * np.sqrt(1 - yr * yr)])
            st = min(1, s * 1.5)                  # every bone moves toward rest at its own pace
            nd = d * (1 - st) + rest * st; D[i] = nd / np.linalg.norm(nd)
            P[b] = P[a] + D[i] * L
        low = min(P[k2][1] for k2 in P)
        hy_t = hy - max(low - RAD, -0.04) * min(1, s * 1.5)  # lower or raise the body so its lowest part rests on the floor
        out_d.append(D.copy()); out_h.append(hy_t)
        if k == N: hy = hy_t
    n2 = n + N
    c['d'] += [round(float(x), 3) for D2 in out_d for v in D2 for x in v]
    c['hips'] += [round(float(h), 3) for h in out_h]
    c['rm'] += [c['rm'][-2], c['rm'][-1]] * N
    c['hf'] += c['hf'][-3:] * N
    c['n'] = n2
    return c
def squash(c, start, k=2):
    # play the slow tail of a fall k times faster: keep every k-th frame after `start`
    n = c['n']; keep = [i for i in range(n) if i <= start or (i - start) % k == 0]
    D = np.array(c['d']).reshape(n, NB, 3); rm = np.array(c['rm']).reshape(n, 2); hf = np.array(c['hf']).reshape(n, 3)
    c['d'] = [round(float(x), 3) for x in D[keep].reshape(-1)]; c['rm'] = [round(float(x), 3) for x in rm[keep].reshape(-1)]
    c['hf'] = [round(float(x), 3) for x in hf[keep].reshape(-1)]; c['hips'] = [c['hips'][i] for i in keep]; c['n'] = len(keep)
new = {}
#new['ko'] = segment('ko', C + '090/90_17.bvh', 'cmu', 335, 600, hold=True); squash(new['ko'], 30)   # banana-peel slip: feet go out, lands on the back
#new['ko_rug'] = segment('ko_rug', C + '090/90_18.bvh', 'cmu', 50, 250, hold=True)   # legs yanked out, flat on the back, fast
#new['ko_fwd'] = segment('ko_fwd', C + '090/90_16.bvh', 'cmu', 250, 520, hold=True)  # face fall
CUT = {'ko': 24, 'ko_rug': 28, 'ko_fwd': 66}
for k, v in new.items():
    settle(v, CUT[k]); M['clips'][k] = v
    n = v['n']; D = np.array(v['d']).reshape(n, NB, 3)[-1]; P = fk(v['hips'][-1], D)
    print(k, n, 'rest heights', {j: round(float(P[j][1]), 2) for j in ('head', 'hd_l', 'hd_r', 'kn_l', 'kn_r', 'an_l', 'an_r', 'chest', 'hips')})
# flying punch: one long stretching step into a leap (CMU 75_03, the last stride of a run-up and the jump), and the arm comes over the top in an arc
# (the haymaker mocap) and then shoots out fully extended (the lunge punch mocap) at the top of the leap. Per-bone layering of mocap clips.
base = segment('jump_punch', C + '075/75_03.bvh', 'cmu', 19 * 4, 34 * 4, impact=0)
nb = base['n']; APEX = 7
Db = np.array(base['d']).reshape(nb, NB, 3)
hay = M['clips']['e_haymaker']; lun = M['clips']['lunge_punch']
Dh = np.array(hay['d']).reshape(hay['n'], NB, 3); Dl = np.array(lun['d']).reshape(lun['n'], NB, 3)
ARM = list(range(5, 13))
def smooth(x): x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def samp(D, n, t):
    t = min(n - 1, max(0, t)); i0 = int(t); i1 = min(n - 1, i0 + 1); fr = t - i0; return D[i0] * (1 - fr) + D[i1] * fr
for i in range(nb):
    w = smooth((i - 0.5) / 3) * (1 - smooth((i - (APEX + 3)) / 4))                      # arms follow the punch from just before the leap to just after the landing starts
    arc = samp(Dh, hay['n'], hay['impact'] + (i - APEX) * 0.8 - 1.5)                    # over-the-top arc on the way up...
    ext = samp(Dl, lun['n'], lun['impact'] + (i - APEX))                                # ...to a fully outstretched punch at the top
    k = smooth((i - (APEX - 3)) / 3)
    pa = arc * (1 - k) + ext * k
    for b in ARM:
        v = Db[i, b] * (1 - w) + pa[b] * w; Db[i, b] = v / np.linalg.norm(v)
base['d'] = [round(float(x), 3) for x in Db.reshape(-1)]
base['impact'] = APEX; base['tip'] = 'hd_r'; base['src'] += ' + arms from e_haymaker, lunge_punch'
# (reverted to the original 56_06 clip in export.py) M['clips']['jump_punch'] = base
rm = np.array(base['rm']).reshape(-1, 2); print('jump_punch', nb, 'impact', APEX, 'travel', round(float(np.linalg.norm(rm[-1] - rm[0])), 2), 'to impact', round(float(np.linalg.norm(rm[APEX] - rm[0])), 2))
# dodge counter: spinning back kick (Mixamo "Mma Spinning Back Kick", exported as Collada, no skin). The fighter spins a half turn and the heel goes back into the target.
from mixamo import canon_dae
MX = '/tmp/mx/kick/Mma Kick.dae'; cache[MX] = canon_dae(MX)
M['clips']['spin_back_kick'] = segment('spin_back_kick', MX, 'cmu', 9, 46, impact=30, impact_tip='tt_r')
print('spin_back_kick', M['clips']['spin_back_kick']['n'], M['clips']['spin_back_kick']['impact'])
M['clips'].pop('ko_drop', None)
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
