#!/usr/bin/env bash
# Build one episode end to end:  tools/build.sh episodes/<id> [--video]
#   narration -> timeline -> soundtrack -> frames (parallel workers) -> <ep>/out/<publish title>.mp4
# The film is named after the episode's publishTitle (or title), so it can be uploaded as it is.
#   --video   skip narration/soundtrack (picture changed only)
# Runs at low priority so the desktop stays usable while it renders.
set -euo pipefail
cd "$(dirname "$0")/.."
EP=${1:?usage: tools/build.sh episodes/<id> [--video]}
EP=${EP%/}
WORKERS=${WORKERS:-3}
mkdir -p "$EP/build" "$EP/out"
renice -n 15 -p $$ >/dev/null 2>&1 || true

if [[ "${2:-}" != "--video" ]]; then
  .venv/bin/python tools/tts.py "$EP"
  node tools/timeline.mjs "$EP"
  node tools/audio.mjs "$EP"
fi

TOTAL=$(node -p "require('./$EP/build/timeline.json').total")
pids=()
: > "$EP/build/segments.txt"
for i in $(seq 0 $((WORKERS - 1))); do
  FROM=$(node -p "Math.round($TOTAL * $i / $WORKERS)")
  TO=$(node -p "$i + 1 === $WORKERS ? $TOTAL : Math.round($TOTAL * ($i + 1) / $WORKERS)")
  node tools/render.mjs "$EP" --from "$FROM" --to "$TO" --out "build/seg$i.mp4" &
  pids+=($!)
  echo "file 'seg$i.mp4'" >> "$EP/build/segments.txt"
done
for p in "${pids[@]}"; do wait "$p"; done

ffmpeg -y -loglevel error -f concat -safe 0 -i "$EP/build/segments.txt" -i "$EP/build/mix.wav" \
  -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$EP/build/film.mp4"
rm -f "$EP"/build/seg*.mp4
# one film per episode: a rebuild under a new title replaces the old file
NAME=$(node tools/topics.mjs --filename "$EP")
rm -f "$EP"/out/*.mp4
mv "$EP/build/film.mp4" "$EP/out/$NAME.mp4"
# the cover is the film's first frame; a copy as a picture, for platforms where the cover is uploaded separately
rm -f "$EP/out/封面.png"
node tools/render.mjs "$EP" --cover
ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$EP/out/$NAME.mp4"
echo "BUILD OK $EP/out/$NAME.mp4"
