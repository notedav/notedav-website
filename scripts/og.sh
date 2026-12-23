#!/usr/bin/env bash
# Renders src/assets/og.png (home page) and og-hosting.png from scripts/og.html. Needs Brave, or another Chromium in CHROME_PATH.
set -euo pipefail
cd "$(dirname "$0")/.."
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp src/assets/fonts/bricolage.woff2 scripts/og.html "$tmp/"; cp src/assets/app/desktop-living.webp "$tmp/window.webp"
for v in og og-hosting; do
  q=; [ $v = og ] || q='?hosting'
  # Into tmp first: if the browser fails, mv stops here instead of silently keeping the old picture
  ${CHROME_PATH:-brave} --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 --window-size=1200,630 \
    --user-data-dir="$tmp/profile" --virtual-time-budget=4000 --screenshot="$tmp/$v.png" "file://$tmp/og.html$q" 2>/dev/null
  mv "$tmp/$v.png" src/assets/
done
file src/assets/og*.png
