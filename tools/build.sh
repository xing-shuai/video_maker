#!/usr/bin/env bash
# Build one episode end to end:  tools/build.sh episodes/<id> [--video | --audio]
#   narration -> timeline -> soundtrack -> frames (parallel workers) -> <ep>/out/<publish title>.mp4
# The film is named after the episode's publishTitle (or title), so it can be uploaded as it is.
#   --video   skip narration/soundtrack (picture changed only)
#   --audio   new soundtrack on the finished film, without rendering the picture again (music, sound effects or narration changed)
# Runs at low priority so the desktop stays usable while it renders.
set -euo pipefail
cd "$(dirname "$0")/.."
EP=${1:?usage: tools/build.sh episodes/<id> [--video]}
EP=${EP%/}
WORKERS=${WORKERS:-2}
mkdir -p "$EP/build" "$EP/out"
renice -n 15 -p $$ >/dev/null 2>&1 || true

if [[ "${2:-}" == "--audio" ]]; then
  NAME=$(node tools/topics.mjs --filename "$EP")
  [[ -n "$(ls "$EP"/out/*.mp4 2>/dev/null)" || ! -f "$EP/out/delivered.txt" ]] || tools/remote.sh fetch "$EP"
  FILM=$(ls "$EP"/out/*.mp4 2>/dev/null | head -1)
  [[ -n "$FILM" ]] || { echo "no finished film in $EP/out: run a full build first"; exit 1; }
  tools/remote.sh tts "$EP"
  cp "$EP/build/timeline.json" "$EP/build/timeline.before.json" 2>/dev/null || true
  node tools/timeline.mjs "$EP"
  # the picture is only reusable if the narration timing did not move
  node -e 'const a=require(process.argv[1]),b=require(process.argv[2]);if(a.total!==b.total||JSON.stringify(Object.values(a.cues).map(c=>c.t0))!==JSON.stringify(Object.values(b.cues).map(c=>c.t0))){console.error("the narration timing changed: the picture has to be rendered again (run without --audio)");process.exit(1)}' "$PWD/$EP/build/timeline.before.json" "$PWD/$EP/build/timeline.json"
  node tools/audio.mjs "$EP"
  ffmpeg -y -loglevel error -i "$FILM" -i "$EP/build/mix.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 192k -movflags +faststart -shortest "$EP/build/film.mp4"
  rm -f "$EP"/out/*.mp4
  mv "$EP/build/film.mp4" "$EP/out/$NAME.mp4"
  ffprobe -v error -show_entries format=duration,size -of default=nw=1 "$EP/out/$NAME.mp4"
  echo "BUILD OK $EP/out/$NAME.mp4 (soundtrack only)"
  exit 0
fi
if [[ "${2:-}" != "--video" ]]; then
  tools/remote.sh tts "$EP"
  node tools/timeline.mjs "$EP"
  node tools/audio.mjs "$EP"
fi

# Blender shots (episodes with a blender.py): render whatever changed since last time, then hand the frames to the timeline
if [[ -f "$EP/blender.py" ]]; then
  [[ -f "$EP/build/timeline.json" ]] || node tools/timeline.mjs "$EP"
  python3 tools/blender.py "$EP"
  node tools/timeline.mjs "$EP" > /dev/null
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
