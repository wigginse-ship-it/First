#!/usr/bin/env bash
# Runs NWC2.exe under the bundled Wine. Wine prefix lives in ~/Library/Application Support.
RES="$(cd "$(dirname "$0")/../Resources" && pwd)"
export WINEPREFIX="$HOME/Library/Application Support/NoteWorthy Composer/prefix"
export WINEDEBUG=-all
export PATH="$RES/wine/bin:$PATH"
DATA="$HOME/Library/Application Support/NoteWorthy Composer"
if [ ! -d "$WINEPREFIX" ]; then
  mkdir -p "$DATA"
  wine wineboot -i >/dev/null 2>&1
  mkdir -p "$WINEPREFIX/drive_c/Program Files/NoteWorthy Composer 2"
  cp -R "$RES/payload/." "$WINEPREFIX/drive_c/Program Files/NoteWorthy Composer 2/"
  cp "$RES/payload/NWC2STDA.TTF" "$WINEPREFIX/drive_c/windows/Fonts/" 2>/dev/null
fi
cd "$WINEPREFIX/drive_c/Program Files/NoteWorthy Composer 2"
ARG=""; [ -n "$1" ] && ARG="$(wine winepath -w "$1" 2>/dev/null)"
exec wine NWC2.exe $ARG
