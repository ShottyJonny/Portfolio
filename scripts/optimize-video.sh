#!/usr/bin/env bash
# Re-encode the looping screen captures. Run from the repo root: npm run video
#
# These are screen recordings — flat UI, large static regions — which H.264
# compresses far harder than live action, so the capture bitrates coming out of
# the recorder are wildly generous for what ends up on screen:
#
#   ledger-capture.mp4   5932 kbps, 1280x720, shown in a 512px browser frame
#   welcome-mobile.mp4   2677 kbps,  720x1446, shown in a 272px phone frame
#
# Both play muted+looping, so audio is dropped (-an). ledger-capture ships an
# AAC track today that nothing can ever hear.
#
# -tune stillimage suits mostly-static UI. +faststart puts the moov atom first
# so the browser can start playing before the file finishes arriving.
#
# Needs ffmpeg:  winget install Gyan.FFmpeg   (then restart the shell)

set -euo pipefail
cd "$(dirname "$0")/.."

if ! command -v ffmpeg > /dev/null 2>&1; then
  echo "ffmpeg not found on PATH."
  echo "  Windows:  winget install Gyan.FFmpeg"
  echo "  macOS:    brew install ffmpeg"
  exit 1
fi

encode() {
  local file="$1" crf="$2" maxw="$3"
  [ -f "$file" ] || { echo "skip (missing): $file"; return; }

  local before after tmp
  before=$(wc -c < "$file")
  tmp="${file%.mp4}.tmp.mp4"

  ffmpeg -nostdin -loglevel error -y -i "$file" \
    -c:v libx264 -crf "$crf" -preset slow -tune stillimage \
    -vf "scale='min($maxw,iw)':-2:flags=lanczos" \
    -pix_fmt yuv420p -movflags +faststart -an \
    "$tmp"

  after=$(wc -c < "$tmp")
  if [ "$after" -ge "$before" ]; then
    echo "$file: re-encode was not smaller ($after >= $before) — keeping original"
    rm -f "$tmp"
    return
  fi

  mv -f "$tmp" "$file"
  awk -v b="$before" -v a="$after" -v f="$file" \
    'BEGIN { printf "%s\n  %.2f MB -> %.2f MB  (%.1f%% smaller)\n", f, b/1048576, a/1048576, 100*(1-a/b) }'
}

# Browser frame is max-width 32rem (512px); 1280 is already ~2.5x, so hold the
# resolution and let CRF do the work.
encode public/assets/ledger/screens/ledger-capture.mp4 28 1280

# Phone frame renders at 272 CSS px, so 816 is a full 3x.
encode public/assets/concierge/screens/welcome-mobile.mp4 30 816

echo
echo "Check them in the browser before committing — CRF is a quality knob, not a guarantee."
