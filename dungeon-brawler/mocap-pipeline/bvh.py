import numpy as np, re
from scipy.spatial.transform import Rotation as R
def load(path):
    txt = open(path).read().split('MOTION')
    hier, motion = txt[0], txt[1]
    joints = []; stack = []; chans = []
    toks = hier.replace('{',' { ').replace('}',' } ').split()
    i = 0; last = None; pending_end = False
    while i < len(toks):
        t = toks[i]
        if t in ('ROOT', 'JOINT'):
            name = toks[i+1]; parent = stack[-1] if stack else -1
            joints.append({'name': name, 'parent': parent, 'offset': None, 'channels': [], 'end': None})
            last = len(joints)-1; i += 2; continue
        if t == 'End':
            pending_end = True; i += 2; continue
        if t == '{':
            stack.append(last if not pending_end else ('end', last)); i += 1; continue
        if t == '}':
            stack.pop(); pending_end = False; i += 1; continue
        if t == 'OFFSET':
            v = [float(x) for x in toks[i+1:i+4]]
            if pending_end: joints[stack[-1][1]]['end'] = v
            else: joints[last]['offset'] = v
            i += 4; continue
        if t == 'CHANNELS':
            n = int(toks[i+1]); joints[last]['channels'] = toks[i+2:i+2+n]; i += 2+n; continue
        i += 1
    # fix parents (stack may hold tuples for End Site, but joints are only pushed as ints)
    lines = motion.strip().split('\n')
    nf = int(lines[0].split(':')[1]); ft = float(lines[1].split(':')[1])
    data = np.array([[float(x) for x in l.split()] for l in lines[2:2+nf]])
    return joints, data, ft
def local_transforms(joints, data):
    """returns per joint: pos (F,3), rot (Rotation of F)"""
    col = 0; out = []
    F = data.shape[0]
    for j in joints:
        pos = np.tile(np.array(j['offset']), (F,1)); rots = []
        order = ''; angles = []
        for c in j['channels']:
            if c.endswith('position'):
                pos[:, 'XYZ'.index(c[0])] = data[:, col]
            else:
                order += c[0]; angles.append(data[:, col])
            col += 1
        rot = R.from_euler(order, np.stack(angles, 1), degrees=True) if order else R.identity(F)
        out.append((pos, rot))
    return out
def fk(joints, loc):
    F = loc[0][0].shape[0]
    wp = []; wr = []
    for i, j in enumerate(joints):
        p, r = loc[i]
        if j['parent'] < 0: wp.append(p.copy()); wr.append(r)
        else:
            pp, pr = wp[j['parent']], wr[j['parent']]
            wp.append(pp + pr.apply(p)); wr.append(pr * r)
    return wp, wr
