# NoteWorthy Composer for macOS (native rewrite, preview)

A native Mac app that opens, engraves and plays NoteWorthy Composer songs. No Wine, no Homebrew.
Built against the documented `.nwctxt` format; `.nwc` files from NWC 2.7x are that text inside a short
header + zlib, so they load directly.

## Build (on a Mac)
Needs only Xcode or the Command Line Tools (`xcode-select --install`), macOS 13.3+.

    cd noteworthy-native
    ./build.sh                      # or: ./build.sh /path/to/SAMPLES to bundle example songs
    open "build/NoteWorthy Composer.app"

The app is ad-hoc signed; because you built it locally Gatekeeper will not block it.

## What works now
- Open `.nwc` / `.nwctxt` (Open…, drag & drop, double-click in Finder). Save As `.nwctxt`.
- Engraving in your own NWC2STDA music font: clefs, key/time signatures, notes, chords, two voices,
  rests, accidentals, dots, ties/slurs, beams, flags, triplets, articulations, dynamics, tempo,
  text, lyrics, chord names, repeats and endings, braces/brackets, bar styles.
- Playback with a built-in synthesiser: repeats and endings, tempo changes, ties, per-staff volume/pan,
  muted staves, drums on channel 10, tempo slider, note highlighting.

## Not done yet (honest list)
- **Editing** — this preview is a viewer/player. Entering and changing notes is the next milestone.
- **Pre-2.7 binary `.nwc`** (5 of the 26 sample songs: 1812, Carmen, Consecration, GriegPiano,
  Meistersinger). Re-save them once in the Windows version, or give me the old binary format spec.
- Saving back to binary `.nwc` (writes `.nwctxt`, which NWC opens).
- General-MIDI instrument sounds (uses a simple synth; next step is Apple's built-in GM sound bank),
  MIDI keyboard input, printing, Lua user-tool plugins, page layout options, hairpins, grace-note slurs.
- The icon is upscaled from the installer's 48px icon; replace `Shell/AppIcon.png` with a 1024px one.
- The Swift shell (`Shell/main.swift`) was written without a Swift compiler available; the engine in
  `web/` is tested (below). Send any compile error and it will be fixed.

## Tests (Node 20+; no Mac needed)
    SAMPLES_DIR=/path/to/SAMPLES node tests/parse.test.js     # parse + playback model for every sample
    SAMPLES_DIR=/path/to/SAMPLES node tests/render.test.js    # engrave every sample, check for bad output
    node tests/shot.js song.nwc out.png                       # screenshot via Playwright/Chromium

## Layout
- `web/nwc.js` — decoder, nwctxt parser, pitch/timing analysis, playback model
- `web/render.js` — engraver (SVG)   ·   `web/play.js` — synth   ·   `web/app.js`, `index.html` — UI
- `web/fonts/NWC2STDA.ttf` — the NoteWorthy music font
- `Shell/` — AppKit/WebKit host, Info.plist, icon   ·   `build.sh` — builds the universal .app
