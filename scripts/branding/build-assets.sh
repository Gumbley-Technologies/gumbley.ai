#!/usr/bin/env bash
# Regenerate branding/static/*.png|ico|svg from the logo in design/logo/.
#
# The outputs ARE committed — deploying must not need these tools. Run this only
# when the logo changes, then commit what it produces and run apply.sh.
#
# Requires: rsvg-convert (librsvg2-bin) and ImageMagick (`magick` or `convert`).
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
logo="$here/design/logo"
out="$here/branding/static"

command -v rsvg-convert >/dev/null || { echo "rsvg-convert (librsvg2-bin) not found" >&2; exit 1; }
im="$(command -v magick || command -v convert)" || { echo "ImageMagick not found" >&2; exit 1; }
mkdir -p "$out"

# draw <svg> <width> <height> <png>
draw() { rsvg-convert -w "$2" -h "$3" "$logo/$1.svg" -o "$out/$4"; }

echo "→ browser tab"
# icon.svg is the mark with a bigger face, so his eyes and smile survive at 16px.
# Browsers prefer the SVG over every PNG hint in <head>, so it has to be ours too.
# favicon.png is also the picture next to every answer in the chat.
cp "$logo/icon.svg" "$out/favicon.svg"
draw icon 64 64 favicon.png
draw icon 96 96 favicon-96x96.png
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
for s in 16 32 48; do rsvg-convert -w "$s" -h "$s" "$logo/icon.svg" -o "$tmp/$s.png"; done
"$im" "$tmp/48.png" "$tmp/32.png" "$tmp/16.png" "$out/favicon.ico"

echo "→ app icons"
# logo.png is used inside the app; the two manifest icons are the `any` ones. All
# three keep their transparent corners, because the surface behind them shows.
draw mark 500 500 logo.png
draw mark 192 192 web-app-manifest-192x192.png
draw mark 512 512 web-app-manifest-512x512.png

echo "→ install icons (opaque — these two MUST NOT be transparent)"
# iOS puts a transparent home-screen icon on BLACK and rounds the corners itself.
# Android crops a maskable icon to any shape it likes, so the picture runs to the
# edges and the face stays inside the safe circle, 80% of the width.
draw app-square 180 180 apple-touch-icon.png
draw app-maskable 512 512 web-app-manifest-maskable-512x512.png

echo "→ splash and sign-in"
# app.html shows splash-dark.png on dark and splash.png on light. The sign-in page
# is dark in both themes, so it only needs the version with white letters.
draw logo-stacked 600 400 splash.png
draw logo-stacked-on-dark 600 400 splash-dark.png
draw logo-stacked-on-dark 1000 667 gumbleyai-logo.png

echo "→ 'brought to you by' wordmark"
# Gumbley Technologies' own logo, the same file gumbleytechnologies.com serves.
"$im" "$here/design/assets/gumbley-wordmark.png" -resize 330x -strip -colors 255 \
	-define png:compression-level=9 "$out/gumbley-wordmark.png"
