# faceplant fall: the tail of CMU 90_16's forward dive (body already pitched forward, the last drop onto the chest), cut so it starts upright and slams down
import json, sys
src = open('export.py').read().split('\nclips = {}')[0]
exec(src)
MJ = '../mocap.json'; M = json.load(open(MJ))
a, b = int(sys.argv[1]), int(sys.argv[2])
P, ft = get(C + '090/90_16.bvh', 'cmu')
fw0 = np.mean([body_frame(P, f)[0] for f in range(250, 255)], axis=0); fw0[1] = 0; fw0 /= np.linalg.norm(fw0)
face = float(np.degrees(np.arctan2(fw0[0], fw0[2])))
M['clips']['ko_plant'] = segment('ko_plant', C + '090/90_16.bvh', 'cmu', a, b, hold=True, face=face)
c = M['clips']['ko_plant']; c['hips'] = [round(h + 0.11, 3) for h in c['hips']];  # the cut's floor reference was mid-dive; lift so the chest rests on the floor
c = M['clips']['ko_plant']; print(c['n'], [round(h, 2) for h in c['hips']])
json.dump(M, open(MJ, 'w'), separators=(',', ':'))
