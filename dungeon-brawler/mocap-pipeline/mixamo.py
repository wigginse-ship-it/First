# Read a Mixamo Collada (.dae, "without skin") animation into the same canonical joint-position dict that canon.canon() returns for CMU BVH files.
import re, numpy as np
import xml.etree.ElementTree as ET
from scipy.spatial.transform import Rotation as R

MAP = {'hips': 'Hips', 'spine': 'Spine', 'chest': 'Spine2', 'neck': 'Neck', 'head': 'Head',
       'sh_l': 'LeftArm', 'el_l': 'LeftForeArm', 'wr_l': 'LeftHand', 'sh_r': 'RightArm', 'el_r': 'RightForeArm', 'wr_r': 'RightHand',
       'hip_l': 'LeftUpLeg', 'kn_l': 'LeftLeg', 'an_l': 'LeftFoot', 'toe_l': 'LeftToeBase', 'hip_r': 'RightUpLeg', 'kn_r': 'RightLeg', 'an_r': 'RightFoot', 'toe_r': 'RightToeBase',
       'headtop': 'HeadTop_End', 'hd_l': 'LeftHandMiddle1', 'hd_r': 'RightHandMiddle1', 'tt_l': 'LeftToe_End', 'tt_r': 'RightToe_End'}

def canon_dae(path):
    ns = {'c': 'http://www.collada.org/2005/11/COLLADASchema'}
    root = ET.parse(path).getroot()
    nodes = {}; order = []
    def walk(el, parent):
        for n in el.findall('c:node', ns):
            name = n.get('name').replace('mixamorig_', '').replace('mixamorig:', '')
            m = np.array(n.find('c:matrix', ns).text.split(), float).reshape(4, 4)
            nodes[name] = {'parent': parent, 'bind': m}; order.append(name)
            walk(n, name)
    walk(root.find('c:library_visual_scenes/c:visual_scene', ns), None)
    anims = {}; times = None
    for a in root.findall('c:library_animations/c:animation', ns):
        tgt = a.find('c:channel', ns).get('target').split('/')[0].replace('mixamorig_', '')
        srcs = {s.get('id'): s for s in a.findall('c:source', ns)}
        for s in srcs.values():
            fa = s.find('c:float_array', ns)
            if fa is None: continue
            v = np.array(fa.text.split(), float)
            if s.get('id').endswith('input-array') or 'animation-input' in s.get('id'): times = v
            elif 'output' in s.get('id'): anims[tgt] = v.reshape(-1, 4, 4)
    N = len(times); ft = float(times[1] - times[0])
    W = {}
    for name in order:
        loc = anims.get(name); L = loc if loc is not None else np.repeat(nodes[name]['bind'][None], N, 0)
        p = nodes[name]['parent']; W[name] = L if p is None else np.einsum('fij,fjk->fik', W[p], L)
    P = {}
    for k, n in MAP.items():
        if n not in W: raise KeyError(n)
        P[k] = W[n][:, :3, 3].copy()
    P['_headrot'] = R.from_matrix(np.array([w[:3, :3] / np.cbrt(abs(np.linalg.det(w[:3, :3]))) for w in W['Head']]))
    return P, ft
