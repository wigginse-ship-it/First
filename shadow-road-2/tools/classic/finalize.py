import json, re, os, glob, sys
from PIL import Image
R = '/home/user/First/shadow-road-2/art/classic'; os.makedirs(R + '/bg', exist_ok=True)
for js in glob.glob('cl/out/*.js'):
    t = os.path.basename(js)[:-3]; txt = open(js).read()
    Image.open(f'cl/out/{t}.png').save(f'{R}/{t}.webp', quality=90, method=6)
    open(f'{R}/{t}.js', 'w').write(txt.replace(f'"{t}.png"', f'"{t}.webp"'))
lens = {'bloom': 2200, 'bloom2': 1700, 'bloomBoss': 1000}
for th, ln in lens.items():
    for k in ['sky', 'far', 'mid']:
        Image.open(f'cl/bg/{th}_{k}.png').convert('RGBA').save(f'{R}/bg/{th}_{k}.webp', quality=88, method=6)
    strip = Image.new('RGB', (ln * 2, 244)); end = 0
    for f in sorted(glob.glob(f'cl/bg/{th}_floor_*.png'), key=lambda f: int(re.search(r'_(\d+)\.png', f).group(1))):
        cx = int(re.search(r'_(\d+)\.png', f).group(1)); im = Image.open(f).convert('RGB'); ov = end - cx * 2
        if ov > 8:
            ramp = Image.linear_gradient('L').rotate(90).resize((ov, im.height)); mask = Image.new('L', im.size, 255); mask.paste(ramp, (0, 0)); strip.paste(im, (cx * 2, 0), mask)
        else: strip.paste(im, (cx * 2, 0))
        end = cx * 2 + im.width
    strip.save(f'{R}/bg/{th}_floor.webp', quality=88, method=6)
print(os.popen(f'du -sh {R}').read())
