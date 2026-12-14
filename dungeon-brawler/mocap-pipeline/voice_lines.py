# Narration for the mysterious voice: rendered with Kokoro-82M (free, Apache-2.0 neural TTS, via kokoro-onnx; voice af_nicole, a soft intimate voice) into audio/voice/<id>.mp3.
# The game adds the ghostly echo at playback time. Run: python3 voice_lines.py <kokoro.onnx> <voices.bin> [voice] (model files: github.com/thewh1teagle/kokoro-onnx releases model-files-v1.0)
import subprocess, sys, json, os
LINES = {
 'intro1': "Wake up. Please. You have been asleep for such a long time.",
 'intro2': "You do not remember your name. That is alright. I remember it.",
 'intro3': "There is a way out of this place. Six gates, and six keepers. Go down, and I will tell you who you are.",
 'f1': "The Keep of Echoes. You have walked these halls before. Your hands remember, even if you do not.",
 'f2': "Do not be afraid of the ones who rise. They were fighters once. So were you.",
 'f3': "Something burns here, to melt down old belts and old names.",
 'f4': "So cold. You used to say the cold helped you think. You said many things.",
 'f5': "The gilded ones are watching. Some of them are still listening. Be careful what you say aloud.",
 'f6': "The last gate. Look at the walls. Names. Do you see yours? Not yet. Soon.",
 'fx': "Deeper again. The halls change, but they never forget you.",
 'b1': "Goro. He kept the first gate. He did not know he was dead, either.",
 'b2': "Kade the Warden. He asked me once to let him sleep. I could not.",
 'b3': "The Crimson Monk taught you that kick. Do you feel it? That is not a memory. It is a debt.",
 'b4': "Bruno Bonebreaker. You and he fought for a title once. You lost. Or perhaps he did.",
 'b5': "Jin. He is the shadow of someone you were. Do not look too closely.",
 'b6': "Mako. The sixth door. He is not what he seems, and neither am I. You will have to choose which of us to believe.",
 'seal': "The seal is broken. Go on. I will be right behind you. I am always right behind you.",
 'spirit1': "Spirits. The ones who fell here. They lend you strength for a while. Do not ask what they want in return.",
 'spirit2': "A restless one. It wants to fight again. Let it.",
 'spirit3': "They remember battles, even when they cannot remember why. Borrow it.",
 'spirit4': "Take it. It was yours, once. Everything here was.",
 'low1': "Get up. Please get up. I cannot do this part for you.",
 'low2': "You are fading. Not yet. There is so much you have not seen.",
 'dead1': "Again. It is always again. You will remember a little more each time.",
 'dead2': "Do not be sad. You always come back. That is the cruel part.",
 'dead3': "Rest. Then we try again. I will not leave.",
 'rise': "The dead do not stay down here. You should know that better than anyone.",
 'a1': "Left. Right. Left. You never needed to think about it.",
 'a2': "Listen. Do you hear that? Something is breathing, below us.",
 'a3': "You are better than you were. Or perhaps you only remember being worse.",
 'a4': "I have counted every step you have taken here. Do not ask me the number.",
 'a5': "Do not look back. It only follows when you look.",
 'a6': "Strange. That one knew your name. Did you notice?",
 'a7': "Keep moving. The walls are patient. I am not.",
 'a8': "There was a time you wanted to forget all of this. I granted your wish.",
 'a9': "Good. Just like that. Your hands are remembering.",
 'a10': "Someone is waiting at the bottom. I will not say who.",
 'name': "I wonder what you will do, when you remember. I wonder if you will forgive me.",
}
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro(sys.argv[1], sys.argv[2]); voice = sys.argv[3] if len(sys.argv) > 3 else 'af_nicole'
out = os.path.join(os.path.dirname(__file__), '..', 'audio', 'voice'); os.makedirs(out, exist_ok=True); os.makedirs('/tmp/tts', exist_ok=True)
for key, t in LINES.items():
    a, sr = k.create(t, voice=voice, speed=0.88, lang='en-us')
    a = np.concatenate([a, np.zeros(int(sr * 0.15))]); sf.write(f'/tmp/tts/{key}.wav', a, sr)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/tts/{key}.wav', '-ac', '1', '-b:a', '56k', f'{out}/{key}.mp3'], check=True)
json.dump(LINES, open(f'{out}/lines.json', 'w'), indent=0)
