# contact sheet: side-view stick figures every k frames + extension curves, to pick clip segments
import sys, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, '/home/claude/mocap'); from canon import *
path, src, out = sys.argv[1], sys.argv[2], sys.argv[3]
step = int(sys.argv[4]) if len(sys.argv) > 4 else 10
P, ft = canon(path, src); F = P['hips'].shape[0]
fwd0, right0 = body_frame(P, 0)
legl = np.linalg.norm(P['hip_l'][0]-P['kn_l'][0]) + np.linalg.norm(P['kn_l'][0]-P['an_l'][0])
fig = plt.figure(figsize=(18, 9))
ax = fig.add_subplot(2, 1, 1)
t = np.arange(F) * ft
for k, c in [('hd_l','r'),('hd_r','m'),('tt_l','b'),('tt_r','c')]:
    rel = P[k] - P['hips']
    # forward reach in each frame's own body frame
    reach = []
    for f in range(F):
        fw, _ = body_frame(P, f); reach.append(rel[f] @ fw / legl)
    ax.plot(np.arange(F), reach, c, label=k)
ax.plot(np.arange(F), (P['hips'][:,1]-P['hips'][0,1])/legl, 'k', label='hipY')
ax.legend(); ax.set_xlabel('frame (fps %.0f)' % (1/ft)); ax.grid(True)
ax.set_xticks(np.arange(0, F, max(1, F//40)))
ax2 = fig.add_subplot(2, 1, 2); ax2.set_aspect('equal'); ax2.axis('off')
frames = list(range(0, F, step))[:40]
for i, f in enumerate(frames):
    fw, rt = body_frame(P, f)
    ox = i * legl * 1.6
    for a, b in BONES:
        pa, pb = P[a][f] - P['hips'][f], P[b][f] - P['hips'][f]
        # side view: x = forward, y = up
        ax2.plot([ox + pa @ fw, ox + pb @ fw], [pa[1], pb[1]], 'r-' if a.endswith('_r') or b.endswith('_r') else 'k-', lw=1)
    ax2.text(ox, -legl * 1.3, str(f), fontsize=7)
plt.tight_layout(); plt.savefig(out, dpi=70)
print(F, 'frames', 1/ft, 'fps')
