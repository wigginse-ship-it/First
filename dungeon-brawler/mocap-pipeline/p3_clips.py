# candidates for the third punch of the P P P combo (Mixamo punches, auto-cut around the strike)
import sys
sys.argv = ['x'] + sys.argv[1:]
exec(open('enemy_clips.py').read().split("which = sys.argv")[0])
for n, k, tips, pre, post in [('p3_quad', 'quad', ('hd_l', 'hd_r'), 30, 24), ('p3_rifle', 'rifle', ('hd_l', 'hd_r'), 22, 20), ('p3_upper', 'upper', ('hd_l', 'hd_r'), 22, 22)]:
    attack(n, k, tips=tips, pre=pre, post=post)
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
