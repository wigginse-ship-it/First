"""Make the Japanese voice clips with the open Kokoro voice model.
   pip install kokoro-onnx soundfile "misaki[ja]"  (needs ffmpeg and node)
   python make_audio.py /path/to/folder-with-kokoro-model-files
"""
import base64, json, subprocess, sys, tempfile, os
import soundfile as sf
from kokoro_onnx import Kokoro
from misaki import ja

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
items = json.loads(subprocess.check_output(['node', '-e',
    "console.log(JSON.stringify(require(process.argv[1]).clips()))", os.path.join(root, 'data.js')]))
tts = Kokoro(os.path.join(sys.argv[1], 'kokoro-v1.0.onnx'), os.path.join(sys.argv[1], 'voices-v1.0.bin'))
g2p = ja.JAG2P()
pack = {}
for key, item in items.items():
    # A closing full stop keeps single words from being clipped.
    text = item['text'].rstrip('。') + '。'
    r = g2p(text)
    ph = r[0] if isinstance(r, tuple) else r
    if key.startswith(('p-', 'r-')):
        print(key, item['text'], ph)
    wav, rate = tts.create(ph, voice=item['voice'], speed=0.85, is_phonemes=True)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, wav, rate)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f.name, '-ac', '1', '-b:a', '40k',
                        f.name + '.mp3'], check=True)
    with open(f.name + '.mp3', 'rb') as mp3:
        pack[key] = base64.b64encode(mp3.read()).decode()
    os.remove(f.name + '.mp3')
with open(os.path.join(root, 'audio.json'), 'w') as out:
    json.dump(pack, out, indent=0)
print(len(items), 'clips')
