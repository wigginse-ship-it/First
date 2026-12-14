# Renders the Ascent narration (audio/voice/as*, aq*, af*, ah*, su*, sx) with Kokoro. Text is merged into VOICE_TEXT in index.html.
import subprocess, os, json
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
SUN, AUREL, HUNGER = 'sun', 'aurel', 'hunger'
LINES = {
 'as1': (SUN, "Up! We go up! Oh, I have wanted to say that for ten thousand years. Up, up, up. Mind the dark. It is a little hungry, and so am I."),
 'as2': (SUN, "Do you feel that? That is me, warming the stones. Do not get used to it. I am only showing off."),
 'as3': (SUN, "Ice. I hate ice. No offence to ice. It is only that every time I look at it, I remember being small and cold and forgotten. Let us break some."),
 'as4': (SUN, "Forge kings! Hello, my darlings, it is me, your sunshine. They do not recognise me. That is fine. We will introduce ourselves with violence."),
 'as5': (SUN, "I can smell the surface. Moss, and rain, and faintly, teeth. The Hunger has been leaking down the stairs. Everything wearing a familiar face up here is lying."),
 'as6': (SUN, "The last floor. The first door. It still has your handprint on it. Aurel, the thing waiting behind it is going to sound like you. Please do not answer it."),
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
 'sx': (HUNGER, "We were not the only one."),
}
k = Kokoro('/tmp/kk/kokoro.onnx', '/tmp/kk/voices.bin')
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio', 'voice'); os.makedirs('/tmp/tts', exist_ok=True)
VOICES = {SUN: ('af_nicole', 0.9, None), AUREL: ('am_adam', 0.86, None), HUNGER: ('am_onyx', 0.72, 'hunger')}
for key, (who, t) in LINES.items():
    v, sp, fx = VOICES[who]
    a, sr = k.create(t, voice=v, speed=sp, lang='en-us')
    a = np.concatenate([a, np.zeros(int(sr * 0.15))]); sf.write(f'/tmp/tts/{key}.wav', a, sr)
    flt = ['-af', 'asetrate=%d,aresample=%d,aecho=0.8:0.7:90|220:0.4|0.25' % (int(sr * 0.88), sr)] if fx else []
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', f'/tmp/tts/{key}.wav'] + flt + ['-ac', '1', '-b:a', '56k', f'{out}/{key}.mp3'], check=True)
    print(key, round(len(a) / sr, 1), 's')
json.dump({k: v[1] for k, v in LINES.items()}, open('/tmp/claude-0/s/525915622017/scratchpad/asc_lines.json', 'w'))
