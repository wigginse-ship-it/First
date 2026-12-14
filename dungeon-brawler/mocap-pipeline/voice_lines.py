# Narration for the mysterious voice: rendered with Piper (free, open-source neural TTS, voice "lessac medium") into audio/voice/<id>.mp3.
# The game adds the ghostly echo at playback time. Run: python3 voice_lines.py <path to en-us-lessac-medium.onnx>
import subprocess, sys, json, os
LINES = {
 'intro1': "Wake up. Please. You have been asleep for such a long time.",
 'intro2': "You do not remember your name. That is alright. I remember it.",
 'intro3': "There is a way out of this place. Six gates, and six keepers. Climb, and I will tell you who you are.",
 'f1': "The Keep of Echoes. You have walked these halls before. Your hands remember, even if you do not.",
 'f2': "Do not be afraid of the ones who rise. They were fighters once. So were you.",
 'f3': "Something burns here, to melt down old belts and old names. Mind the heat.",
 'f4': "So cold. You used to say the cold helped you think. You said many things.",
 'f5': "The gilded ones are watching. Some of them are still listening. Be careful what you say aloud.",
 'f6': "The last gate. Look at the walls. Names. Do you see yours? Not yet. Soon.",
 'fx': "Deeper again. The halls change, but they never forget you.",
 'b1': "Goro. He kept the first gate. He did not know he was dead, either.",
 'b2': "Kade the Warden. He asked me once to let him sleep. I could not.",
 'b3': "The Crimson Monk taught you that kick. Do you feel it? That is not a memory. It is a debt.",
 'b4': "Bruno Bonebreaker. You and he fought for a title once. You lost. Or perhaps he did.",
 'b5': "Jin. He is the shadow of someone you were. Do not look too closely.",
 'b6': "Mako, the Dungeon King. Whatever he tells you, he is lying. Or I am. You will have to choose.",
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
 'name': "I wonder what you will do, when you remember. I wonder if you will forgive me.",
}
model = sys.argv[1]; out = os.path.join(os.path.dirname(__file__), '..', 'audio', 'voice')
os.makedirs(out, exist_ok=True)
for k, t in LINES.items():
    wav = f'/tmp/tts/{k}.wav'
    subprocess.run([sys.executable, '-m', 'piper', '-m', model, '-f', wav, '--length-scale', '1.15', '--sentence-silence', '0.35'], input=t.encode(), check=True, capture_output=True)
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', wav, '-ac', '1', '-b:a', '48k', f'{out}/{k}.mp3'], check=True)
json.dump(LINES, open(f'{out}/lines.json', 'w'), indent=0)
print(len(LINES), 'lines')
