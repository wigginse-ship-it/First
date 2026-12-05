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
- Launches into an empty grey workspace like the original; **File > New** makes a blank `<SONG1>` score
  you can start writing in at once. File > Open works from either state.
- Opens `.nwc` of every era: 2.7x (zlib + nwctxt) and the older binary format (`web/nwcbin.js`, an
  independent reader checked note-for-note against 2.75 text versions of the same songs), plus `.nwctxt`.
  Open via Open…, drag & drop or Finder double-click. Save writes `.nwctxt`.
- Editing: click the staff or type A-G to enter notes, 1-7 durations, `.` dot, R rest, `#` `-` `=` accidentals,
  `|` bar, arrows to move/transpose, Backspace/Delete, undo/redo, piano keys at the bottom, clef/key/time,
  dynamics, tempo, text, song info, add staff.
- Engraving with the NWC2STDA font and playback with a built-in synthesiser (repeats, tempo, ties, drums,
  note highlighting).

## Not done yet (honest list)
- Saving to binary `.nwc` (writes `.nwctxt`, which NWC opens).
- Editing is basic: no selection/copy-paste, lyrics entry, or per-note property dialogs yet.
- General-MIDI instrument sounds (simple synth), MIDI keyboard input, printing, Lua plugins, hairpins.
- The icon is upscaled from the installer's 48px icon.
- The Swift shell was written without a Swift compiler available; the engine in `web/` is tested.
  Send any compile error and it will be fixed.

## Tests (Node 20+; no Mac needed)
    SAMPLES_DIR=/path/to/SAMPLES node tests/parse.test.js     # parse + playback model for every sample
    SAMPLES_DIR=/path/to/SAMPLES node tests/render.test.js    # engrave every sample, check for bad output
    node tests/ui.js outdir [old.nwc]                         # UI smoke test (new score, typing, open)
    node tests/shot.js song.nwc out.png                       # screenshot via Playwright/Chromium

## Layout
- `web/nwc.js` — decoder, nwctxt parser, pitch/timing analysis, playback model
- `web/render.js` — engraver (SVG)   ·   `web/play.js` — synth   ·   `web/app.js`, `index.html` — UI
- `web/fonts/NWC2STDA.ttf` — the NoteWorthy music font
- `Shell/` — AppKit/WebKit host, Info.plist, icon   ·   `build.sh` — builds the universal .app
