# Convert selected mocap segments (Bandai Namco + CMU) into one canonical-direction clip file for the game.
import sys, json, numpy as np
sys.path.insert(0, '/home/claude/mocap'); from canon import *
from scipy.signal import find_peaks
B = '/tmp/bnm/dataset/Bandai-Namco-Research-Motiondataset-1/data/dataset-1_'
C = '/tmp/cmu/data/'
cache = {}
def get(path, src):
    if path not in cache: cache[path] = canon(path, src)
    return cache[path]
def legl(P, f=0): return np.linalg.norm(P['hip_l'][f]-P['kn_l'][f]) + np.linalg.norm(P['kn_l'][f]-P['an_l'][f])

# rig proportions from the Bandai actor (meters)
# rig proportions from the CMU boxer (subject 14), scaled to a ~1.8 m man with broad shoulders and narrow hips
Pb, _ = get(C + '014/14_01.bvh', 'cmu')
_k = 0.92 / legl(Pb, 400)
RIG = {f'{a}>{b}': float(np.linalg.norm(Pb[b][400] - Pb[a][400]) * _k) for a, b in BONES}
for s_ in 'lr':
    RIG[f'chest>sh_{s_}'] *= 1.12; RIG[f'hips>hip_{s_}'] *= 0.9
RIG_LEG = legl(Pb, 400) * _k

def reach(P, k, f):
    fw, _ = body_frame(P, f); return (P[k][f] - P['hips'][f]) @ fw

def segment(name, path, src, a, b, loop=False, mirror=False, speed=1.0, impact=None, impact_tip=None, hold=False, detrend=None, face=None):
    P, ft = get(path, src)
    step = max(1, int(round((1/30) / ft)))  # resample to 30 fps
    frames = list(range(a, b + 1, step))
    fw0 = np.mean([body_frame(P, f)[0] for f in range(a, min(a + step * 3, b) + 1)], axis=0); fw0[1] = 0; fw0 /= np.linalg.norm(fw0)
    if face is not None: fw0 = np.array([np.sin(np.radians(face)), 0, np.cos(np.radians(face))])   # forward = this source yaw (e.g. the direction of the kick)
    # rotation taking actor forward -> -Z
    ang = np.arctan2(fw0[0], fw0[2])  # yaw of fw0 measured from +Z
    target = np.pi  # -Z
    rot = R.from_euler('y', target - ang)
    scale = RIG_LEG / legl(P, a)
    floor = min(P[k][a:b+1, 1].min() for k in ('tt_l', 'tt_r', 'an_l', 'an_r', 'toe_l', 'toe_r'))
    # head forward calibration: head faces body forward at segment start
    v_local = P['_headrot'][a].inv().apply(fw0)
    out = {'fps': 30 / speed if False else 30, 'loop': loop, 'hold': hold, 'n': len(frames), 'hips': [], 'rm': [], 'd': [], 'hf': []}
    h0 = P['hips'][a].copy()
    for f in frames:
        hy = (P['hips'][f, 1] - floor) * scale
        rm = rot.apply((P['hips'][f] - h0) * scale); 
        dirs = []
        for x, y in BONES:
            v = rot.apply(P[y][f] - P[x][f]); n = np.linalg.norm(v); v = v / n if n > 1e-6 else np.array([0, 1, 0.])
            dirs.append(v)
        hf = rot.apply(P['_headrot'][f].apply(v_local))
        if mirror:
            rm = rm * [-1, 1, 1]; hf = hf * [-1, 1, 1]
            idx = {bn: i for i, bn in enumerate(BONES)}
            sw = lambda s: s.replace('_l', '_X').replace('_r', '_l').replace('_X', '_r')
            nd = [None] * len(BONES)
            for i, (x, y) in enumerate(BONES): nd[idx[(sw(x), sw(y))]] = dirs[i] * [-1, 1, 1]
            dirs = nd
        out['hips'].append(round(float(hy), 3)); out['rm'] += [round(float(rm[0]), 3), round(float(rm[2]), 3)]
        out['d'] += [round(float(c), 3) for v in dirs for c in v]
        out['hf'] += [round(float(c), 3) for c in hf]
    # remove single-frame tracking pops, and cross-blend loop seams
    nb = len(BONES); Dd = np.array(out['d']).reshape(len(frames), nb, 3)
    for f in range(1, len(frames) - 1):
        for bi in range(nb):
            if np.linalg.norm(Dd[f, bi] - Dd[f - 1, bi]) > 0.8 and np.linalg.norm(Dd[f + 1, bi] - Dd[f - 1, bi]) < 0.5:
                v = Dd[f - 1, bi] + Dd[f + 1, bi]; Dd[f, bi] = v / np.linalg.norm(v)
    if loop:
        k = min(6, len(frames) // 4)
        for i in range(k):
            w = (i + 1) / (k + 1); f = len(frames) - k + i
            v = Dd[f] * (1 - w) + Dd[0] * w; Dd[f] = v / np.linalg.norm(v, axis=1, keepdims=True)
        hh = np.array(out['hips'])
        for i in range(k):
            w = (i + 1) / (k + 1); hh[len(frames) - k + i] = hh[len(frames) - k + i] * (1 - w) + hh[0] * w
        out['hips'] = [round(float(v), 3) for v in hh]
    out['d'] = [round(float(c), 3) for c in Dd.reshape(-1)]
    rmx, rmz = np.array(out['rm'][0::2]), np.array(out['rm'][1::2])
    if loop:
        # clip speed (m/s) and remove straight-line drift so the loop is in place
        n = len(frames); dur = (n - 1) / 30
        out['vel'] = [round(float((rmx[-1] - rmx[0]) / dur), 3), round(float((rmz[-1] - rmz[0]) / dur), 3)]
        t = np.linspace(0, 1, n); rmx -= rmx[0] + (rmx[-1] - rmx[0]) * t; rmz -= rmz[0] + (rmz[-1] - rmz[0]) * t
        out['rm'] = [round(float(v), 3) for p in zip(rmx, rmz) for v in p]
    if impact is not None:
        out['impact'] = int(round((impact - a) / step)); out['tip'] = impact_tip
    out['src'] = f'{src}:{path.split("/")[-1]}:{a}-{b}' + (':mirror' if mirror else '')
    return out

def peak_seg(P, ft, tip, center, window_s=0.25):
    """find reach peak of tip near center frame and the reach minima around it"""
    F = P['hips'].shape[0]; w = int(window_s / ft)
    lo, hi = max(0, center - w), min(F - 1, center + w)
    r = np.array([reach(P, tip, f) for f in range(lo, hi + 1)])
    pk = lo + int(np.argmax(r))
    left = r[:pk - lo + 1]; right = r[pk - lo:]
    s = lo + int(np.argmin(left)); e = pk + int(np.argmin(right))
    return s, pk, e

clips = {}
def cycle(name, path, src, start):
    P, ft = get(path, src)
    sig = P['an_l'][:, 1] - P['an_r'][:, 1]; sig = sig - sig.mean()
    seg = sig[start:]; ac = np.correlate(seg, seg, 'full')[len(seg)-1:]
    lo = int(0.5 / ft); per = lo + int(np.argmax(ac[lo:int(1.6 / ft)]))
    clips[name] = segment(name, path, src, start, start + per, loop=True)
    print(name, 'period %.2fs' % (per * ft))
def strike_up(name, path, src, tip, center):
    """uppercut: segment around the hand's highest point"""
    P, ft = get(path, src); F = P['hips'].shape[0]; w = int(0.3 / ft)
    lo, hi = max(0, center - w), min(F - 1, center + w)
    up = np.array([P[tip][f][1] - P['neck'][f][1] for f in range(lo, hi + 1)])
    pk = lo + int(np.argmax(up)); s = lo + int(np.argmin(up[:pk - lo + 1])); e = pk + int(np.argmin(up[pk - lo:]))
    clips[name] = segment(name, path, src, s, e, impact=pk, impact_tip='hd_' + tip[-1])
    print(name, 'frames', s, pk, e, 'dur %.2fs' % ((e - s) * ft), 'impact %.2fs' % ((pk - s) * ft))
def strike(name, path, src, tip, center, mirror=False, pre=0, post=0):
    P, ft = get(path, src)
    s, pk, e = peak_seg(P, ft, tip, center)
    s = max(0, s - int(pre / ft)); e = min(P['hips'].shape[0] - 1, e + int(post / ft))
    clips[name] = segment(name, path, src, s, e, mirror=mirror, impact=pk, impact_tip=('hd_' if tip.startswith('hd') else 'tt_') + (('r' if tip.endswith('l') else 'l') if mirror else tip[-1]))
    print(name, 'frames', s, pk, e, 'dur %.2fs' % ((e - s) * ft), 'impact %.2fs' % ((pk - s) * ft))

strike('jab', C + '014/14_01.bvh', 'cmu', 'hd_l', 289)
strike('straight', C + '014/14_01.bvh', 'cmu', 'hd_r', 334)
strike_up('power', C + '013/13_17.bvh', 'cmu', 'hd_r', 1328)
strike('front_kick', C + '135/135_04.bvh', 'cmu', 'tt_r', 370, pre=0.05, post=0.05)
strike('roundhouse', C + '135/135_07.bvh', 'cmu', 'tt_r', 110, pre=0.1, post=0.1)
def strike_at(name, path, tip, peak, pre=0.0, post=0.0, mirror=False, win=0.35):
    P, ft = get(path, 'cmu'); F = P['hips'].shape[0]; w = int(win / ft)
    lo, hi = max(0, peak - w), min(F - 1, peak + w)
    r = np.array([reach(P, tip, f) for f in range(lo, hi + 1)])
    s_ = lo + int(np.argmin(r[:peak - lo + 1])); e_ = peak + int(np.argmin(r[peak - lo:]))
    s_ = max(0, s_ - int(pre / ft)); e_ = min(F - 1, e_ + int(post / ft))
    t = ('hd_' if tip.startswith('hd') else 'tt_') + ((('r' if tip.endswith('l') else 'l')) if mirror else tip[-1])
    clips[name] = segment(name, path, 'cmu', s_, e_, mirror=mirror, impact=peak, impact_tip=t)
    print(name, s_, peak, e_, '%.2fs' % ((e_ - s_) * ft))
# player: jumping attacks and unlockable moves
strike_at('jump_kick', C + '075/75_16.bvh', 'tt_r', 241, pre=0.25, win=0.6)
# superman-style lunging punch (76_01 'walk backwards then attack with a punch'): big forward step, long arm
# running hop into a haymaker (CMU 56_06: hop at ~22.2s, right hand swings through on the landing)
clips['jump_punch'] = segment('jump_punch', C + '056/56_06.bvh', 'cmu', 667 * 4, 710 * 4, impact=705 * 4, impact_tip='hd_r')
strike_at('lunge_punch', C + '135/135_09.bvh', 'hd_r', 508, win=0.4)
strike_at('side_kick', C + '135/135_11.bvh', 'tt_r', 348, pre=0.15, post=0.25, win=0.6)
# spinning jump kick: impact where a foot reaches furthest along the starting direction while airborne
P, ft = get(C + '087/87_01.bvh', 'cmu'); fw0 = body_frame(P, 180)[0]
imp, tipk = max(((P[k][f] - P['hips'][f]) @ fw0, f, k) for f in range(234, 287) for k in ('tt_l', 'tt_r'))[1:]
clips['spin_kick'] = segment('spin_kick', C + '087/87_01.bvh', 'cmu', 175, 330, impact=imp, impact_tip=tipk); print('spin_kick impact', imp, tipk)
# enemies: their own strikes from other sessions
strike_at('e_jab', C + '144/144_13.bvh', 'hd_l', 303)
strike_at('e_haymaker', C + '144/144_20.bvh', 'hd_r', 264)
strike_at('e_front_kick', C + '144/144_05.bvh', 'tt_r', 138, win=0.6)
strike_at('e_high_kick', C + '144/144_09.bvh', 'tt_l', 385, win=0.6)
strike_at('e_lunge', C + '135/135_09.bvh', 'hd_l', 733, win=0.4)
strike_at('e_side_kick', C + '135/135_11.bvh', 'tt_l', 1356, win=0.6)
# mirrored strikes so repeated buttons alternate sides (right kick, left kick, ...)
strike('front_kick_l', C + '135/135_04.bvh', 'cmu', 'tt_r', 370, mirror=True, pre=0.05, post=0.05)
strike('roundhouse_l', C + '135/135_07.bvh', 'cmu', 'tt_r', 110, mirror=True, pre=0.1, post=0.1)
strike('straight_l', C + '014/14_01.bvh', 'cmu', 'hd_r', 334, mirror=True)
strike_at('power_l', C + '013/13_17.bvh', 'hd_r', 1328, mirror=True) if False else None
# throw: two-handed collar grab, lift and slam (CMU 56_02 "angrily grab, smash")
clips['throw'] = segment('throw', C + '056/56_02.bvh', 'cmu', 395, 720, impact=437, impact_tip='hd_r')
clips['throw']['release'] = int(round((650 - 395) / 4))
# cinematic throw (all CMU): clinch knees, scoop-and-heave; victim resists, doubles over, gets flipped through the air
clips['cin_knees'] = segment('cin_knees', C + '086/86_06.bvh', 'cmu', 6180, 6600)
clips['cin_heave'] = segment('cin_heave', C + '002/02_06.bvh', 'cmu', 400, 660)
clips['v_struggle'] = segment('v_struggle', C + '019/19_05.bvh', 'cmu', 176, 300)
clips['v_bent'] = segment('v_bent', C + '026/26_10.bvh', 'cmu', 120, 260, hold=True)
clips['v_flip'] = segment('v_flip', C + '090/90_12.bvh', 'cmu', 440, 700, hold=True)
# more cinematic throws
clips['cin_drag'] = segment('cin_drag', C + '018/18_05.bvh', 'cmu', 120, 420)
clips['v_drag'] = segment('v_drag', C + '019/19_05.bvh', 'cmu', 120, 420)
def partner_track(a_path, b_path, a, b):
    # B's hips relative to A's, in A's clip space (A starts facing -Z), plus B's heading relative to A's start
    PA, ft = get(a_path, 'cmu'); PB, _ = get(b_path, 'cmu'); step = max(1, int(round((1/30) / ft)))
    fw0 = np.mean([body_frame(PA, f)[0] for f in range(a, a + step * 3 + 1)], axis=0); fw0[1] = 0; fw0 /= np.linalg.norm(fw0)
    rot = R.from_euler('y', np.pi - np.arctan2(fw0[0], fw0[2])); scale = RIG_LEG / legl(PA, a); h0 = PA['hips'][a]
    out = []
    for f in range(a, b + 1, step):
        rel = rot.apply((PB['hips'][f] - h0) * scale); bf = rot.apply(body_frame(PB, f)[0])
        out += [round(float(rel[0]), 3), round(float(rel[2]), 3), round(float(np.arctan2(-bf[0], -bf[2])), 3)]
    return out
clips['cin_drag']['partner'] = partner_track(C + '018/18_05.bvh', C + '019/19_05.bvh', 120, 420)
clips['cin_spin'] = segment('cin_spin', C + '005/05_11.bvh', 'cmu', 120, 290)
clips['v_side'] = segment('v_side', C + '090/90_08.bvh', 'cmu', 190, 330, hold=True)
# dodges (CMU): big sidesteps, cartwheel, backward roll
clips['sidestep_r'] = segment('sidestep_r', C + '083/83_01.bvh', 'cmu', 300, 450)
clips['sidestep_l'] = segment('sidestep_l', C + '083/83_19.bvh', 'cmu', 210, 360)
clips['cartwheel'] = segment('cartwheel', C + '049/49_06.bvh', 'cmu', 180, 420)
clips['backroll'] = segment('backroll', C + '090/90_01.bvh', 'cmu', 300, 620)
# special kick: tornado (jumping spin kick, CMU 88_06)
clips['tornado'] = segment('tornado', C + '088/88_06.bvh', 'cmu', 30, 160, impact=82, impact_tip='tt_l')
# block: raise right block to its peak, then hold while blocking
P, ft = get(C + '144/144_26.bvh', 'cmu'); s, pk, e = peak_seg(P, ft, 'hd_r', 166)
clips['block'] = segment('block', C + '144/144_26.bvh', 'cmu', s, pk, hold=True); print('block', s, pk)
# boxing stance: pick the loop (1.2-2.2 s) whose end pose and motion best match its start
P, ft = get(C + '014/14_01.bvh', 'cmu')
def pose_vec(f): return np.concatenate([P[k][f] - P['hips'][f] for k in ('wr_l','wr_r','an_l','an_r','head','el_l','el_r','kn_l','kn_r')] + [[P['hips'][f][1]]])
best = None
for a0 in range(380, 470, 6):
    for e0 in range(a0 + int(1.2 / ft), a0 + int(2.2 / ft), 3):
        c = np.linalg.norm(pose_vec(e0) - pose_vec(a0)) + 2 * np.linalg.norm((pose_vec(e0 + 4) - pose_vec(e0)) - (pose_vec(a0 + 4) - pose_vec(a0)))
        if best is None or c < best[0]: best = (c, a0, e0)
clips['idle'] = segment('idle', C + '014/14_01.bvh', 'cmu', best[1], best[2], loop=True); print('idle loop', best)
cycle('run', C + '009/09_01.bvh', 'cmu', 14)
cycle('jog', C + '009/09_02.bvh', 'cmu', 14)
cycle('walk_back', C + '009/09_12.bvh', 'cmu', 1530)
clips['hit'] = segment('hit', C + '090/90_18.bvh', 'cmu', 50, 88)
clips['ko'] = segment('ko', C + '090/90_18.bvh', 'cmu', 50, 200, hold=True)
clips['ko_fwd'] = segment('ko_fwd', C + '090/90_16.bvh', 'cmu', 250, 470, hold=True)
clips['getup'] = segment('getup', C + '111/111_06.bvh', 'cmu', 89, 1255)
clips['jump'] = segment('jump', C + '016/16_01.bvh', 'cmu', 70, 225)
clips['duck'] = segment('duck', C + '077/77_09.bvh', 'cmu', 232, 470)
cycle('walk_fwd', C + '016/16_15.bvh', 'cmu', 60)
cycle('strafe_l', C + '113/113_17.bvh', 'cmu', 1000)
cycle('strafe_r', C + '113/113_17.bvh', 'cmu', 300)
# enemy stalking: boxer advancing and circling with the guard up
def cycle_range(name, path, start, lo_s=0.35, hi_s=1.0):
    P, ft = get(path, 'cmu')
    sig = P['an_l'][:, 1] - P['an_r'][:, 1] + (P['an_l'][:, 0] - P['an_r'][:, 0]) * 0.3; sig = sig - sig.mean()
    seg = sig[start:start + int(1.5 / ft)]; ac = np.correlate(seg, seg, 'full')[len(seg)-1:]
    lo = int(lo_s / ft); per = lo + int(np.argmax(ac[lo:int(hi_s / ft)]))
    clips[name] = segment(name, path, 'cmu', start, start + per, loop=True)
    print(name, 'period %.2fs' % (per * ft), clips[name]['vel'])
cycle_range('stalk', C + '014/14_01.bvh', 1215)
cycle_range('circle_l', C + '014/14_01.bvh', 350)
c_ = clips['circle_l']; a_, b_ = [int(x) for x in c_['src'].split(':')[2].split('-')]
clips['circle_r'] = segment('circle_r', C + '014/14_01.bvh', 'cmu', a_, b_, loop=True, mirror=True)
json.dump({'rig': RIG, 'clips': clips}, open('/tmp/clips_draft.json', 'w'))
for k, v in clips.items(): print(k, v['n'], 'frames', v.get('vel', ''), v['src'])
