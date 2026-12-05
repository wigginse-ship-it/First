#!/usr/bin/env bash
# Builds "NoteWorthy Composer.app" (universal: Apple Silicon + Intel) with only Apple's tools.
# Needs Xcode or the Command Line Tools (xcode-select --install). No Homebrew, no Wine.
# Optional: ./build.sh /path/to/SAMPLES   (folder of .nwc files to bundle as examples)
set -euo pipefail
cd "$(dirname "$0")"
APP="build/NoteWorthy Composer.app"
rm -rf build && mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources" build/tmp

for arch in arm64 x86_64; do
  swiftc -O -target "$arch-apple-macos13.3" Shell/main.swift -o "build/tmp/nwc-$arch"
done
lipo -create build/tmp/nwc-arm64 build/tmp/nwc-x86_64 -output "$APP/Contents/MacOS/NoteWorthy"

cp Shell/Info.plist "$APP/Contents/Info.plist"
cp -R web "$APP/Contents/Resources/web"
[ -n "${1:-}" ] && [ -d "$1" ] && cp -R "$1" "$APP/Contents/Resources/web/samples"

# icon: AppIcon.png -> AppIcon.icns
ICONSET=build/tmp/AppIcon.iconset; mkdir -p "$ICONSET"
for s in 16 32 128 256 512; do
  sips -z $s $s Shell/AppIcon.png --out "$ICONSET/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) Shell/AppIcon.png --out "$ICONSET/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$ICONSET" -o "$APP/Contents/Resources/AppIcon.icns"

codesign --force --deep -s - "$APP"
rm -rf build/tmp
echo "Built: $(pwd)/$APP"
echo "Run:   open \"$(pwd)/$APP\""
