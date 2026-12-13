import numpy as np, sys
sys.path.insert(0, '/home/claude/mocap')
from bvh import load, local_transforms, fk
from scipy.spatial.transform import Rotation as R

MAPS = {
 'bandai': {'hips':'Hips','spine':'Spine','chest':'Chest','neck':'Neck','head':'Head',
   'sh_l':'UpperArm_L','el_l':'LowerArm_L','wr_l':'Hand_L','sh_r':'UpperArm_R','el_r':'LowerArm_R','wr_r':'Hand_R',
   'hip_l':'UpperLeg_L','kn_l':'LowerLeg_L','an_l':'Foot_L','toe_l':'Toes_L','hip_r':'UpperLeg_R','kn_r':'LowerLeg_R','an_r':'Foot_R','toe_r':'Toes_R'},
 'cmu': {'hips':'Hips','spine':'Spine','chest':'Spine1','neck':'Neck1','head':'Head',
   'sh_l':'LeftArm','el_l':'LeftForeArm','wr_l':'LeftHand','sh_r':'RightArm','el_r':'RightForeArm','wr_r':'RightHand',
   'hip_l':'LeftUpLeg','kn_l':'LeftLeg','an_l':'LeftFoot','toe_l':'LeftToeBase','hip_r':'RightUpLeg','kn_r':'RightLeg','an_r':'RightFoot','toe_r':'RightToeBase'},
}
END = {'bandai': {'headtop':'Head','hd_l':'Hand_L','hd_r':'Hand_R','tt_l':'Toes_L','tt_r':'Toes_R'},
       'cmu': {'headtop':'Head','hd_l':'LeftHandIndex1','hd_r':'RightHandIndex1','tt_l':'LeftToeBase','tt_r':'RightToeBase'}}
BONES = [('hips','spine'),('spine','chest'),('chest','neck'),('neck','head'),('head','headtop'),
 ('chest','sh_l'),('sh_l','el_l'),('el_l','wr_l'),('wr_l','hd_l'),
 ('chest','sh_r'),('sh_r','el_r'),('el_r','wr_r'),('wr_r','hd_r'),
 ('hips','hip_l'),('hip_l','kn_l'),('kn_l','an_l'),('an_l','toe_l'),('toe_l','tt_l'),
 ('hips','hip_r'),('hip_r','kn_r'),('kn_r','an_r'),('an_r','toe_r'),('toe_r','tt_r')]

def canon(path, src):
    J, d, ft = load(path)
    loc = local_transforms(J, d); wp, wr = fk(J, loc)
    names = [j['name'] for j in J]
    P = {}
    for k, n in MAPS[src].items(): P[k] = wp[names.index(n)]
    for k, n in END[src].items():
        i = names.index(n); j = J[i]
        if j['end'] is not None: P[k] = wp[i] + wr[i].apply(np.array(j['end']))
        else:  # no end site: take first child
            ch = [c for c, jj in enumerate(J) if jj['parent'] == i]
            P[k] = wp[ch[0]] if ch else wp[i]
    # head forward from head rotation, calibrated so frame 0 head looks along body forward
    hi = names.index(MAPS[src]['head'])
    P['_headrot'] = wr[hi]
    return P, ft

def body_frame(P, f):
    right = (P['sh_r'][f] - P['sh_l'][f]) + (P['hip_r'][f] - P['hip_l'][f])
    right[1] = 0; right /= np.linalg.norm(right)
    up = np.array([0., 1, 0]); fwd = np.cross(up, right)
    return fwd, right
