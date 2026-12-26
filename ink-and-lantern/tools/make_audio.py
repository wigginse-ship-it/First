"""Generate every spoken clip from data.js with the Kokoro Japanese voice.

Setup:  pip install kokoro-onnx soundfile "misaki[ja]"   (and ffmpeg)
Model:  kokoro-v1.0.onnx and voices-v1.0.bin from
        https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
Run:    python tools/make_audio.py MODEL_DIR
"""
import json, os, subprocess, sys, tempfile

import soundfile as sf
from kokoro_onnx import Kokoro
from misaki import ja

GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VOICE = "jf_alpha"

LIST = """
const D=require('./data.js'), E=require('./engine.js');
const out={};
for (const c of D.CARDS) out[c.id]=c.kana;
for (const p of D.PROMPTS) out[p.id]=p.kana;
for (const c of D.CARDS.filter(c=>c.type==='noun')) out['q_'+c.id]=c.kana+'ですか';
for (const g of E.GOALS) for (const ids of E.orders(g.ids)) out['s_'+ids.join('-')]=ids.map(i=>E.BY[i].kana).join('');
console.log(JSON.stringify(out));
"""


def main(model_dir):
    lines = json.loads(subprocess.check_output(["node", "-e", LIST], cwd=GAME))
    g2p = ja.JAG2P()
    tts = Kokoro(os.path.join(model_dir, "kokoro-v1.0.onnx"), os.path.join(model_dir, "voices-v1.0.bin"))
    out = os.path.join(GAME, "audio")
    os.makedirs(out, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for key, kana in lines.items():
            end = "" if kana.endswith("ですか") or key == "p_genki" else "。"
            if not end:
                end = "？"
            phonemes = g2p(kana + end)
            phonemes = phonemes[0] if isinstance(phonemes, tuple) else phonemes
            samples, rate = tts.create(phonemes, voice=VOICE, speed=0.9, is_phonemes=True)
            wav = os.path.join(tmp, "a.wav")
            sf.write(wav, samples, rate)
            subprocess.check_call(["ffmpeg", "-loglevel", "error", "-y", "-i", wav,
                                   "-af", "apad=pad_dur=0.1", "-ac", "1", "-b:a", "48k",
                                   os.path.join(out, key + ".mp3")])
    print(len(lines), "clips")


if __name__ == "__main__":
    main(sys.argv[1])
