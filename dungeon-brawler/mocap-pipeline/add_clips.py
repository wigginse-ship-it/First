# Add extra clips to the existing mocap.json without regenerating everything (exec's the helper part of export.py).
import sys, json
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
MJ = '../mocap.json'
M = json.load(open(MJ))
new = {}
for k, v in new.items(): M['clips'][k] = v; print(k, v['n'], v['src'], 'hips', v['hips'][::6])
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
