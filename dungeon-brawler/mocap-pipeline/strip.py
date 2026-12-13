import sys, numpy as np, matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
sys.path.insert(0, '/home/claude/mocap'); from canon import *
out = sys.argv[1]; items = sys.argv[2:]  # path:src:start:end
fig, axes = plt.subplots(len(items), 1, figsize=(18, 2.3 * len(items)))
for ax, it in zip(np.atleast_1d(axes), items):
    path, src, a, b = it.split(':'); P, ft = canon(path, src); F = P['hips'].shape[0]
    a = int(a); b = min(int(b), F - 1) if int(b) > 0 else F - 1
    fw, rt = body_frame(P, a)
    frames = np.linspace(a, b, 18).astype(int)
    for i, f in enumerate(frames):
        ox = i * 1.4 * 40
        for p, q in BONES:
            pa, pb = P[p][f] - P['hips'][a] * [1, 0, 1], P[q][f] - P['hips'][a] * [1, 0, 1]
            ax.plot([ox + pa @ fw * 0 + pa @ rt * 0 + (pa @ fw), ox + (pb @ fw)], [pa[1], pb[1]], 'r-' if p.endswith('_r') or q.endswith('_r') else 'k-', lw=1.2)
        ax.text(ox, -5, str(f), fontsize=7)
    ax.set_aspect('equal'); ax.axis('off'); ax.set_title(f'{path.split("/")[-1]}  {F} frames @ {1/ft:.0f}fps', fontsize=9, loc='left')
plt.tight_layout(); plt.savefig(out, dpi=60)
