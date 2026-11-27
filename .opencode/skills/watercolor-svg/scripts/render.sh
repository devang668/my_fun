#!/usr/bin/env bash
# SVG → PNG（headless Chromium 内核）。用法: render.sh in.svg out.png [size]
# 找不到浏览器时不算致命：SVG 本身已可用，直接在浏览器里打开即可查看。
set -euo pipefail
SVG=${1:-}; PNG=${2:-}; SIZE=${3:-1200}
[ -n "$SVG" ] && [ -n "$PNG" ] || { echo "用法: render.sh in.svg out.png [size]" >&2; exit 2; }
[ -f "$SVG" ] || { echo "找不到 $SVG" >&2; exit 1; }
SVGDIR=$(cd "$(dirname "$SVG")" && pwd); SVGBASE=$(basename "$SVG")
PNGDIR=$(cd "$(dirname "$PNG")" && pwd); PNGABS="$PNGDIR/$(basename "$PNG")"

CHROME=""
for c in \
  "${CHROME_BIN:-}" \
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Google Chrome Canary.app/Contents/MacOS/Google Chrome Canary" \
  "$HOME/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
  "/Applications/Chromium.app/Contents/MacOS/Chromium" \
  "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser" \
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
  "/Applications/Vivaldi.app/Contents/MacOS/Vivaldi" \
  "C:/Program Files/Google/Chrome/Application/chrome.exe" ; do
  if [ -n "$c" ] && [ -x "$c" ]; then CHROME="$c"; break; fi
done
if [ -z "$CHROME" ]; then
  for n in google-chrome google-chrome-stable chromium chromium-browser brave-browser microsoft-edge; do
    p=$(command -v "$n" 2>/dev/null || true)
    if [ -n "$p" ]; then CHROME="$p"; break; fi
  done
fi
if [ -z "$CHROME" ]; then
  cat >&2 <<MSG
找不到 Chrome / Chromium / Edge / Brave，无法导出 PNG。
SVG 已生成，可直接在浏览器打开查看：$SVG
装任一 Chromium 内核浏览器即可，例如：
  brew install --cask google-chrome     # 或 chromium
也可以指定路径：CHROME_BIN=/path/to/chrome render.sh ...
MSG
  exit 3
fi

TMP="$SVGDIR/.wc-shot-$$.html"
cat > "$TMP" <<HTML
<meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}
img{display:block;width:${SIZE}px;height:${SIZE}px}</style><img src="$SVGBASE">
HTML
trap 'rm -f "$TMP"' EXIT
rm -f "$PNGABS"
"$CHROME" --headless --disable-gpu --hide-scrollbars --force-color-profile=srgb \
  --virtual-time-budget=5000 --window-size="$SIZE,$SIZE" \
  --screenshot="$PNGABS" "file://$TMP" 2>/dev/null || true
[ -f "$PNGABS" ] || { echo "截图失败（浏览器: $CHROME）" >&2; exit 1; }
echo "$PNGABS  ${SIZE}x${SIZE}  $(du -h "$PNGABS" | cut -f1)"
