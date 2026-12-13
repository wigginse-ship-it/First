# Rebuild the side kicks so the fighter's body turns and the kick goes forward (the source mocap kicks out to the side of its starting stance).
import json
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
MJ = '../mocap.json'; M = json.load(open(MJ))
def forward_side_kick(name, path, tip, peak, pre=0.0, post=0.0, win=0.6):
    P, ft = get(path, 'cmu'); F = P['hips'].shape[0]; w = int(win / ft)
    lo, hi = max(0, peak - w), min(F - 1, peak + w)
    r = np.array([reach(P, tip, f) for f in range(lo, hi + 1)])
    s_ = lo + int(np.argmin(r[:peak - lo + 1])); e_ = peak + int(np.argmin(r[peak - lo:]))
    s_ = max(0, s_ - int(pre / ft)); e_ = min(F - 1, e_ + int(post / ft))
    v = P[tip][peak] - P['hips'][peak]; face = float(np.degrees(np.arctan2(v[0], v[2])))   # yaw of the kick itself
    c = segment(name, path, 'cmu', s_, e_, impact=peak, impact_tip='tt_' + tip[-1], face=face)
    print(name, s_, peak, e_, 'face', round(face), 'kick travel', np.round(c['rm'][-2:], 2))
    return c
M['clips']['side_kick'] = forward_side_kick('side_kick', C + '135/135_11.bvh', 'tt_r', 348, pre=0.15, post=0.25)
M['clips']['e_side_kick'] = forward_side_kick('e_side_kick', C + '135/135_11.bvh', 'tt_l', 1356)
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
