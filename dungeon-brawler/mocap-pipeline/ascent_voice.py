# Renders the Ascent narration (audio/voice/as*, aq*, af*, ah*, su*, sx) with Kokoro. Text is merged into VOICE_TEXT in index.html.
import subprocess, os, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
SUN, AUREL, HUNGER = 'sun', 'aurel', 'hunger'
LINES = {
 'as1': (SUN, "Up! We go up! Oh, I have wanted to say that for ten thousand years. Up, up, up. Mind the dark. It is a little hungry, and so am I."),
 'as2': (SUN, "Do you feel that? That is me, warming the stones. Everything down here was folded in from somewhere. Look at the walls. Every brick still remembers a sky."),
 'as3': (SUN, "These things in the dark were not always like this. The Hunger found them first, on its long walk up the stairs, and learned their faces."),
 'as4': (SUN, "The six who loved you stood in those doors. The Hunger took their shapes after you drank the forgetting, and it has worn them ever since. Do not be gentle. They would not want you to be."),
 'as5': (SUN, "I can smell the surface. Moss, and rain, and faintly, teeth. Nearly there. Do not stop to be sad. You can be sad in the morning."),
 'as6': (SUN, "The last door. It still has your handprint on it. Aurel, the thing waiting behind it is going to sound like you. Please do not answer it."),
 'aq1': (SUN, "Hit them for me. I would, but I am mostly a ball of fire and feelings."),
 'aq2': (SUN, "I ate a comet once. It was fine. Slightly gritty."),
 'aq3': (SUN, "Do you know what happens when the sun sneezes? Neither do I. Let us not find out."),
 'aq4': (SUN, "You fight like a man who has forgotten he is the reason the world ended. It is very refreshing."),
 'aq5': (SUN, "I am proud of you. I do not say that. I say it now, quietly, so the monsters do not hear."),
 'aq6': (SUN, "Say my name. Go on. No, I do not have one. Pick one. Make it a good one."),
 'af1': (SUN, "Look away!"),
 'af2': (SUN, "Bright! Bright! Bright!"),
 'af3': (SUN, "Not today, darkness."),
 'ah1': (SUN, "Drink a little of me. Just a little. I will grow it back."),
 'ah_1': (HUNGER, "Come home, Aurel."),
 'ah_2': (HUNGER, "You cannot light what you left in the dark."),
 'ah_3': (HUNGER, "We were so very hungry. And you were so very far away."),
 'afb1': (HUNGER, "You put the sun in a cellar and called it saving. I put the sky in my mouth and called it hunger. We are the same thing, you and I."),
 'afb2': (SUN, "Do not listen to him. Well. Listen a little. He is right about the cellar."),
 'afd': (SUN, "Oh. Oh, no, no. Stop. Do not finish it. Look. Look at what it is."),
 'su01': (SUN, "The door is open. Oh. It is so big. I had forgotten how big it is."),
 'su02': (SUN, "That is the sky. Nobody has looked at it for ten thousand years. It is waiting for you to say something."),
 'su03': (HUNGER, "I did not want to eat the world. I wanted to be inside it. I did not know how to knock."),
 'su04': (SUN, "He is you, Aurel. The part you cut away when you could not bear how much you wanted everything back. You left him in the dark, and the dark answered."),
 'su05': (AUREL, "Then I am sorry. I am sorry I left you. Come here."),
 'su06': (HUNGER, "You came back."),
 'su07': (SUN, "Together, then. All of you. Hold still. This is going to be extremely bright."),
 'su08': (SUN, "And so the sun rose, for the first time in ten thousand years, on a man who was no longer afraid of the dark. Because the dark was his."),
 'su09': (SUN, "Everything he had folded away came pouring up the stairs. The knights. The mammoths. The forge kings. The whole lost world, running into the morning, mostly teeth."),
 'su10': (SUN, "And the sky, at last, was full of weather."),
 'mm1': (SUN, "That one was Mako. He used to hum when he thought you were not listening. Always the same four notes. He is humming now. Listen."),
 'mm2': (SUN, "Ysolde. She kept your coat warm by the fire, so it would be warm when you stood up. You always stood up. She kept it warm anyway."),
 'mm3': (SUN, "Varn never said he was afraid. He only stood a little closer to the door each night. He was the first to say yes."),
 'mm4': (SUN, "Aldric swore an oath, and could not remember to whom. It was you. It was always you."),
 'mm5': (SUN, "Brenn. He laughed at all your jokes, even the ones that were not jokes. Oh. I miss the laughing."),
 'mm6': (SUN, "Corvane. The last to go in. She held the door, and said, take your time. It has been ten thousand years, and I think she meant it."),
 'su11': (SUN, "Thank you for carrying me. I was so heavy, and so lonely. And you carried me anyway."),
 'tr0': (SUN, "Something is coming up the stairs behind us. Do not look back. Run, Aurel. Run."),
 'tr1': (SUN, "It is close. I can feel it breathing on the back of my light. Faster."),
 'tr2': (SUN, "No, no, no, do not let it touch you. Go. Go!"),
 'tr3': (SUN, "They are holding the door. Oh, you beautiful, stubborn fools. Go. Go, now!"),
 'sx': (HUNGER, "We were not the only one."),
}
k = Kokoro('/tmp/kk/kokoro.onnx', '/tmp/kk/voices.bin')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'voice'); os.makedirs('/tmp/tts', exist_ok=True)
VOICES = {SUN: ('af_nicole', 0.84, None), AUREL: ('am_adam', 0.86, None), HUNGER: ('am_onyx', 0.72, 'hunger')}
for key, (who, t) in LINES.items():
    v, sp, fx = VOICES[who]
    a, sr = k.create(t, voice=v, speed=sp, lang='en-us')
    a = np.concatenate([a, np.zeros(int(sr * 0.15))]); sf.write(f'/tmp/tts/{key}.wav', a, sr)
    flt = ['-af', 'asetrate=%d,aresample=%d,aecho=0.8:0.7:90|220:0.4|0.25' % (int(sr * 0.88), sr)] if fx else []
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/tts/{key}.wav'] + flt + ['-ac', '1', '-b:a', '56k', f'{out}/{key}.mp3'], check=True)
    print(key, round(len(a) / sr, 1), 's')
json.dump({k: v[1] for k, v in LINES.items()}, open('/tmp/claude-0/s/525915622017/scratchpad/asc_lines.json', 'w'))
