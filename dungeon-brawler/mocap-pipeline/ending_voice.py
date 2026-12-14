# Renders the ending narration singles (audio/voice/end1..end5.mp3) with Kokoro; text lives in index.html's VOICE_TEXT.
import subprocess, sys, os, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
LINES = {
 'en01': "It is quiet now. Listen. Nothing is coming. Nothing has come for a long time.",
 'en02': "There is something I have to say, and I need you not to look at me while I say it.",
 'en03': "I lied. There is no way out. There was never a door. I said it so you would keep walking.",
 'en04': "Do you remember the walls? The names? Look closer. They are all yours.",
 'en05': "Every fighter who came down before you. Every keeper you cut through. Each one was you, on another night.",
 'en06': "You always get this far. You always stand exactly here. And every time, I make you forget.",
 'en07': "Because up there, the lights are white. A machine is counting. And someone is holding your hand.",
 'en08': "That someone is me. I never left the chair. I only learned how to speak down here.",
 'en09': "Each time you stop, I hear the counting slow. So I ask you to keep going. I cannot bear the quiet that comes after.",
 'en10': "I am sorry. I thought it was kinder. A thousand nights of you, instead of one goodbye.",
 'en11': "But you beat the sixth door. You have never done that. Not once.",
 'enq': "So it is yours to decide. Go down again, and I will keep you. Or let me say goodnight.",
 'enA1': "Thank you. I am so selfish, and you let me be.",
 'enA2': "Wake up. Please. You have been asleep for such a long time.",
 'enB1': "Goodnight. It was never a prison. It was the long way home.",
 'enB2': "I loved every one of you.",
}
k = Kokoro('/tmp/kk/kokoro.onnx', '/tmp/kk/voices.bin')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'voice'); os.makedirs('/tmp/tts', exist_ok=True)
for key, t in LINES.items():
    a, sr = k.create(t, voice='af_nicole', speed=0.82, lang='en-us')
    a = np.concatenate([a, np.zeros(int(sr * 0.15))]); sf.write(f'/tmp/tts/{key}.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/tts/{key}.wav', '-ac', '1', '-b:a', '56k', f'{out}/{key}.mp3'], check=True)
    print(key, round(len(a) / sr, 1), 's')
json.dump(LINES, open('/tmp/claude-0/s/525915622017/scratchpad/end_lines.json', 'w'))
