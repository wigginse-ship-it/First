# Noteworthier

A score editor that reads and writes NoteWorthy Composer files (.nwc, .nwctxt), imports and exports MIDI, plays back with real instrument recordings, and prints parts.

One codebase, three ways to run it:

| | How |
|---|---|
| **Web / phone / tablet** | Open `index.html` over https (GitHub Pages: `/First/noteworthier/`). On iPhone/iPad: Share → Add to Home Screen. On Android/Chrome: Install app. Works offline after the first load. |
| **Mac app** | `mac/` is an Electron wrapper. Build it with the **Noteworthier Mac app** GitHub Action (Actions tab → Run workflow → download the `Noteworthier-mac` artifact: a universal `.dmg` and `.zip`), or locally: `cd mac && npm install && npm run dist`. |
| **Run the Mac app from source** | `cd mac && npm install && npm start` |

The Mac app is unsigned. First launch: right-click the app → Open (or `xattr -cr /Applications/Noteworthier.app`). It registers as an editor for `.nwc`, `.nwctxt`, `.mid` and `.midi`, so double-clicking a score in Finder opens it.

## Mobile

On touch screens an on-screen key pad appears under the score (toggle with **Keys pad**): note letters A–G, Chord (adds pitch to the current chord), Rest, Bar, cursor arrows (hold to repeat), octave, bar and staff jumps, Backspace/Del, Undo/Redo, Copy/Cut/Paste, Select (arrows extend the selection) and Play. Everything the keyboard does is reachable. Tap the staff to enter a note at that pitch (a swipe scrolls instead), pinch to zoom, and the toolbars scroll sideways.

## Sound

Instrument recordings load from the jsDelivr CDN the first time an instrument is used and are then cached (service worker on the web, Chromium's cache in the Mac app), so a piece you have played once plays offline.
