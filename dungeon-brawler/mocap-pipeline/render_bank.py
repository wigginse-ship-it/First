# Renders every fragment in voice_bank.BANK with Kokoro-82M (voice af_nicole) to audio/voice/<id>.mp3 and writes audio/voice/bank.json
# Run: python3 render_bank.py <kokoro.onnx> <voices.bin> [voice]
import sys, os, json, subprocess, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'voice_bank.py')).read())
k = Kokoro(sys.argv[1], sys.argv[2]); voice = sys.argv[3] if len(sys.argv) > 3 else 'af_nicole'
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'voice'); os.makedirs(out, exist_ok=True); os.makedirs('/tmp/tts', exist_ok=True)
for key, t in BANK.items():
    dst = f'{out}/{key}.mp3'
    if os.path.exists(dst) and '--force' not in sys.argv: continue
    a, sr = k.create(t, voice=voice, speed=0.88, lang='en-us')
    a = np.concatenate([a, np.zeros(int(sr * 0.05))]); sf.write(f'/tmp/tts/{key}.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/tts/{key}.wav', '-ac', '1', '-b:a', '48k', dst], check=True)
json.dump(BANK, open(f'{out}/bank.json', 'w'), indent=0)
print('done', len(BANK))
