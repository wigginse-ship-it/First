# Ink & Lantern

A beginner Japanese card battle: hear words, build sentences with particle cards, fight up a mountain.

- Play: serve this folder over HTTP and open `index.html`.
- Test: `node test.js`
- Content lives in `data.js`. After changing it, rebuild the voice clips with `tools/make_audio.py` (setup notes inside).

Voice clips were generated with [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) (Apache 2.0), voice `jf_alpha`.
They are synthetic speech and have not been checked by a native speaker.

Recording your own voice for comparison works only where the browser allows the microphone.
