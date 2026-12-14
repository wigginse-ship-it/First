# Renders the ending narration singles (audio/voice/ex*.mp3) with Kokoro; text is merged into VOICE_TEXT in index.html.
import subprocess, sys, os, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
LINES = {
 'ex01': "You made it. Of course you did. Stand still a moment. I have been rehearsing this for ten thousand years, and I have forgotten all of it.",
 'ex02': "Hello. Hello, hello. It is so much louder when you are finally close. Can you hear me properly? I always sounded smaller from the top of the stairs.",
 'ex03': "Your name was Aurel Kest. Do not look so worried. It is a perfectly ordinary name, for the man who stole the sun.",
 'ex04': "Look around you. Seven of the Order, and the names of everything you saved. Every one of them is still in here. Warm. Waiting.",
 'ex05': "Yes. Me. I am the sun. Please do not say that I am small. You were the one who put me in a cellar.",
 'ex06': "There was a Hunger, once. Not a monster. A direction. The dark between worlds turned its face toward ours and began to chew. Whole skies, gone. Quietly. Politely.",
 'ex07': "You were the Archivist of the last city. You could not save the world, so you saved everything in it that mattered. You folded it. The knights, the mammoths, the forge kings, the temples. Tucked under the ground, like letters in a coat.",
 'ex08': "And you needed a lamp, and a hiding place, and six doors. And six friends to stand in them, who said yes before you had finished asking.",
 'ex09': "The six keepers. The ones who loved you most. They agreed to forget their own faces, so they could guard you without mercy. You have been cutting your way through your friends this whole time. And every time, they let you.",
 'ex10': "You drank the long forgetting yourself, because I asked you to. I said, if you remember, you will climb too soon, and the Hunger will see the light. So you chose to be nobody, and you walked into the dark carrying a lamp you did not know was alive.",
 'ex11': "Above us, the sky has been black for ten thousand years. The Hunger is bored. It has been waiting at the top of the stairs, practising your voice.",
 'exq': "So. I have gotten very big down here, and very bored, and a little bit insane. Wake me up, Aurel. Hit me. Gently. Not that gently.",
 'exA1': "Oh. Oh, there it is. Look at the walls. They are leaving. Everything you folded is unfolding. Hold on to something.",
 'exA2': "We are going up. All of us. The knights, and the mammoths, and the six who loved you, running up the stairs behind us in a stampede. Do not look back. They will be fine. They are mostly teeth.",
 'exA3': "Hear that? That is a sky. And that is the Hunger, singing in your voice. Let it. It has been alone for a very long time too. We will have so much to discuss. Mostly with fists.",
 'exS': "Welcome back. You took so long.",
}
k = Kokoro('/tmp/kk/kokoro.onnx', '/tmp/kk/voices.bin')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'voice'); os.makedirs('/tmp/tts', exist_ok=True)
for key, t in LINES.items():
    hunger = key == 'exS'
    a, sr = k.create(t, voice='am_onyx' if hunger else 'af_nicole', speed=0.72 if hunger else 0.84, lang='en-us')
    a = np.concatenate([a, np.zeros(int(sr * 0.15))]); sf.write(f'/tmp/tts/{key}.wav', a, sr)
    flt = ['-af', 'asetrate=%d,aresample=%d,aecho=0.8:0.7:90|220:0.4|0.25' % (int(sr * 0.88), sr)] if hunger else []
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/tts/{key}.wav'] + flt + ['-ac', '1', '-b:a', '56k', f'{out}/{key}.mp3'], check=True)
    print(key, round(len(a) / sr, 1), 's')
json.dump(LINES, open('/tmp/claude-0/s/525915622017/scratchpad/end_lines.json', 'w'))
