"""Make the Japanese voice clips with the open Kokoro voice model.
   pip install kokoro-onnx soundfile "misaki[ja]"  (needs ffmpeg and node)
   python make_audio.py /path/to/folder-with-kokoro-model-files
"""
import json, subprocess, sys, tempfile, os
import soundfile as sf
from kokoro_onnx import Kokoro
from misaki import ja

root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
items = json.loads(subprocess.check_output(['node', '-e',
    "const D=require(process.argv[1]);const o={};for(const w of Object.values(D.WORDS))o[w.id]=w.kana;"
    "Object.assign(o,D.allSentences());console.log(JSON.stringify(o))", os.path.join(root, 'data.js')]))
model = sys.argv[1]
tts = Kokoro(os.path.join(model, 'kokoro-v1.0.onnx'), os.path.join(model, 'voices-v1.0.bin'))
g2p = ja.JAG2P()
os.makedirs(os.path.join(root, 'audio'), exist_ok=True)
for key, kana in items.items():
    # A closing full stop keeps single words from being clipped; particles are read as written.
    text = 'お' if key == 'o' else kana.rstrip('！')
    r = g2p(text + '。')
    ph = r[0] if isinstance(r, tuple) else r
    wav, rate = tts.create(ph, voice='jf_alpha', speed=0.85, is_phonemes=True)
    with tempfile.NamedTemporaryFile(suffix='.wav') as f:
        sf.write(f.name, wav, rate)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f.name, '-ac', '1', '-b:a', '40k',
                        os.path.join(root, 'audio', key + '.mp3')], check=True)
print(len(items), 'clips')
