#!/usr/bin/env bash
# Builds "NoteWorthy Composer.app" for macOS from the Windows installer.
# Run on a Mac:  ./build.sh /path/to/setup_nwc25_1.exe
# Needs: Homebrew (installs sevenzip + the Wine runtime if missing). Apple Silicon needs Rosetta.
set -euo pipefail
INSTALLER="${1:?usage: build.sh setup_nwc25_1.exe}"
HERE="$(cd "$(dirname "$0")" && pwd)"
APP="$HERE/NoteWorthy Composer.app"
RES="$APP/Contents/Resources"

command -v 7zz >/dev/null || command -v 7z >/dev/null || brew install sevenzip
SEVENZ="$(command -v 7zz || command -v 7z)"
brew list --cask wine-stable >/dev/null 2>&1 || brew install --cask gcenx/wine/wine-stable
WINE_APP="$(ls -d /Applications/Wine*.app | head -1)"

rm -rf "$APP"; mkdir -p "$APP/Contents/MacOS" "$RES/payload"
# 1. unpack the NSIS installer (the same files the Windows installer would copy)
"$SEVENZ" x -y -o"$RES/payload" "$INSTALLER" >/dev/null
rm -rf "$RES/payload/\$PLUGINSDIR" "$RES/payload/\$WINDIR" "$RES/payload/Uninstall.exe.nsis"
# 2. bundle the Wine runtime so the app is self-contained
cp -R "$WINE_APP/Contents/Resources/wine" "$RES/wine"
# 3. metadata + launcher
cp "$HERE/Info.plist" "$APP/Contents/Info.plist"
cp "$HERE/launcher.sh" "$APP/Contents/MacOS/nwc"
chmod +x "$APP/Contents/MacOS/nwc"
echo "Built: $APP"
