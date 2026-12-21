import sys, numpy as np
from PIL import Image
def matte(bp, wp):
    B = np.asarray(Image.open(bp).convert('RGB'), float); W = np.asarray(Image.open(wp).convert('RGB'), float)
    a = 1 - (W - B).mean(2) / 255.0
    a = a.clip(0, 1)
    rgb = np.where(a[..., None] > .02, B / np.maximum(a[..., None], .02), 0).clip(0, 255)
    return np.dstack([rgb, a * 255]).astype(np.uint8)
if __name__ == '__main__':
    out = matte(sys.argv[1], sys.argv[2]); Image.fromarray(out, 'RGBA').save(sys.argv[3])
