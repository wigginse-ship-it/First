# Notation Station (native Mac rewrite, preview)

A native macOS app (Swift/AppKit window + WKWebView, JS score engine). No Homebrew, no Wine.

## Build (Mac with Xcode Command Line Tools)
```
./build.sh
open "build/Notation Station.app"
```
`dist/Notation-Station.html` is the same app as one file for any browser (uses a WebAudio synth instead of Apple's GM sounds).

## What is in it
- Original menu bar (File Edit View Staff Insert Notes Tools Window Help), all three toolbar rows with the original bitmaps, original command IDs and keyboard accelerators, both right-click menus (no selection / selection, incl. Midi Control: Instrument Change, Multi-point Controller; Notation submenu; Notes submenu; Properties).
- Zoom in/out/dialog/fit, ⌘-wheel; show/hide toolbars, status bar, piano, edges, crosshair, labels, bar numbers, viewer mode.
- Selections can include bar lines, clefs, keys and every other object. The selection context menu (right-click, or long-press on a selected item on touch screens) has a Properties submenu with one entry per kind of object selected (Notes & Rests, Bar Line, Clef...); the dialog's changed fields are applied to every selected object of that kind.
- Object dialogs: Clef, Key, Time Sig, Bar, Tempo, Dynamic, Dynamic Variance, Tempo Variance, Flow, Performance Style, Ending, Sustain Pedal, Text, Instrument, MPC, Spacer, Boundary, Multi-bar rest; note properties; staff properties (General/Midi/Visual, GM patch list); page setup; song info; lyrics; find/goto; score review; mute list; layering; mixer; transpose; auto-beam; audits.
- Open 2.7x text and old binary `.nwc` (1.x and 2.x; in-line Instrument changes inside a staff are read in every version we know the layout of, e.g. `[#050]` = GM 50, shown above the staff and selectable), MIDI import; save `.nwctxt`; export MIDI type 0/1; templates from the original installer.
- Sound: the Mac app plays through Apple's built-in General MIDI bank (MIDISynth + `gs_instruments.dls`), one channel per staff, with patch/volume/pan/transposition.

## Not implemented / unverified (honest list)
- Swift shell and native audio are **not compiled or run in the dev sandbox** (no Swift toolchain there); first Mac build may need small fixes.
- Lua user tools / user objects, MIDI recording and MIDI-device input (WKWebView has no WebMIDI), Open Sample (samples not bundled), multiple windows (Cascade/Tile), Import Recording, Copy Special graphic fidelity, saving the old binary `.nwc` format (saves nwctxt), print layout fidelity, `window.print` in WKWebView may be limited.
- Some noteheads (only standard/X/blank), Marcato/Staccatissimo flag names and `|Marker` fields are unverified against NWC itself.
