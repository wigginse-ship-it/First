# Concatenates every audio/voice/*.mp3 into audio/voice/pack.bin with an offset index pack.json (one download instead of ~330 requests)
import os, json
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'voice'); idx = {}; off = 0
with open(f'{d}/pack.bin', 'wb') as out:
    for f in sorted(os.listdir(d)):
        if not f.endswith('.mp3'): continue
        b = open(f'{d}/{f}', 'rb').read(); out.write(b); idx[f[:-4]] = [off, len(b)]; off += len(b)
json.dump(idx, open(f'{d}/pack.json', 'w'), separators=(',', ':')); print(len(idx), off)
