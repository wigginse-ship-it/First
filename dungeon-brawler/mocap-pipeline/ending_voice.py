# Renders the ending narration singles (audio/voice/end1..end5.mp3) with Kokoro; text lives in index.html's VOICE_TEXT.
import subprocess, sys, os, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
LINES = {
 'end1': "That was the last door. I counted six. I was never sure I could count.",
 'end2': "You are standing so still. Is it quiet, or have you stopped listening?",
 'end3': "There is a light under the stairs. I did not put it there. I think.",
 'end4': "I said I would tell you who you are. It is not a name. It is a direction.",
 'end5': "Go down. Or do not. Either way, you are still here, and so am I.",
}
k = Kokoro('/tmp/kk/kokoro.onnx', '/tmp/kk/voices.bin')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'voice'); os.makedirs('/tmp/tts', exist_ok=True)
for key, t in LINES.items():
    a, sr = k.create(t, voice='af_nicole', speed=0.86, lang='en-us')
    a = np.concatenate([a, np.zeros(int(sr * 0.15))]); sf.write(f'/tmp/tts/{key}.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/tts/{key}.wav', '-ac', '1', '-b:a', '56k', f'{out}/{key}.mp3'], check=True)
    print(key, round(len(a) / sr, 1), 's')
json.dump(LINES, open('/tmp/claude-0/s/525915622017/scratchpad/end_lines.json', 'w'))
