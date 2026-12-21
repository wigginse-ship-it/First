# Classic art bake

How `art/classic/` was made from the original Shadow Road (`/shadow-road`, served on :8766). The scripts are kept as they were run, with scratch paths (`cl/...`) in them; adjust before reuse.

1. `build_job.js` / `build_boss.js` write a job file: for every foe and clip, the SR1 enemy state to freeze it in (state, plan, timer, walk phase, height, squash).
2. `capture_foes.js job.json` drives SR1 headless (Playwright). It stubs the world and player, draws one enemy at a fixed time, and screenshots it on black and on white.
3. `bake.py src dst [px-per-unit]` mattes each pair into a transparent frame (`matte.py`), drops stray specks, trims, and packs an atlas `dst/<foe>.png` + `.js` (the format `art/atlas` uses). Foes 3 px per world unit, the boss 1.5.
4. `capture_backgrounds.js` grabs each place's far / mid layers and sky, and its street in 640-unit slices; `finalize.py` stitches the street, converts everything to webp and copies it into `art/classic/`.

`js/classic.js` loads the result (`?art=classic`, or the toggle on the title screen). Without it the game is the plain build: grey boxes and flat bands.
