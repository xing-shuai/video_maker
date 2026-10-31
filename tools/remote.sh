#!/usr/bin/env bash
# Narration runs on the GPU machine, everything else here:
#   tools/remote.sh tts episodes/<id> [--redo s1c2 ...]    voice the lines there, bring the clips back
#   tools/remote.sh listen episodes/<id>                   listen back there, bring listen.json back
#   tools/remote.sh check                                  can narration run? (tools/doctor.sh)
#   tools/remote.sh deliver episodes/<id>                  move the finished film to $VIDEO_DIR there and copy publish.md beside it, last step of a run
#   tools/remote.sh fetch episodes/<id>                    bring a delivered film back to out/ (build.sh --audio)
# deliver removes the film here only after its checksum matches there, and leaves out/delivered.txt with where it went.
# tts.py and listen.py run unchanged in $VOICE_DIR on $VOICE_HOST, in build/voice/<id> (not tracked), with the tools
# and voices sent from here first, so both machines always run the same code. Only text goes up, only audio comes back.
set -euo pipefail
cd "$(dirname "$0")/.."
HOST=${VOICE_HOST:-192.168.200.112}
DIR=${VOICE_DIR:-/home/xingshuai/Code/python/video_maker_opt}
ON() { ssh -o BatchMode=yes -o ConnectTimeout=8 "$HOST" "$@"; }
TOOL=${1:?usage: tools/remote.sh tts|listen episodes/<id> [--redo ...], or tools/remote.sh check}

if [[ "$TOOL" == check ]]; then
  ON 'B="${BREEZE_HOME:-$HOME/Code/python/Breeze-TTS-2}"
    cd '"$DIR"' && [[ -x .venv/bin/python && -x "$B/src/build/breeze-server" && -f "$B/models/breeze-tts-2-q4_k.gguf" ]] && echo breeze
    .venv/bin/python -c "from faster_whisper import WhisperModel as M; import pypinyin; M(\"small\", device=\"cpu\", compute_type=\"int8\", local_files_only=True)" 2>/dev/null && echo listen || true'
  exit 0
fi
if [[ "$TOOL" == deliver || "$TOOL" == fetch ]]; then
  EP=${2:?usage: tools/remote.sh $TOOL episodes/<id>}
  EP=${EP%/}
  VIDEOS=${VIDEO_DIR:-/home/xingshuai/Videos}
  MARK=$EP/out/delivered.txt
  if [[ "$TOOL" == fetch ]]; then
    [[ -f "$MARK" ]] || { echo "not delivered: no $MARK"; exit 1; }
    FAR=$(cat "$MARK")
    rsync -as "$HOST:$FAR" "$EP/out/$(basename "$FAR")"
    echo "FETCHED $EP/out/$(basename "$FAR")"
    exit 0
  fi
  send() {                                                       # copy one file there and compare checksums
    rsync -as "$1" "$HOST:$2"
    [[ "$(sha256sum < "$1")" == "$(ON "sha256sum < $(printf %q "$2")")" ]] || { echo "DELIVER FAILED: checksums differ for $1, it stays here"; exit 1; }
  }
  DOC=$EP/out/publish.md
  [[ -f "$DOC" ]] || { echo "no $DOC: write it first"; exit 1; }
  PREFIX=每日一问_$(basename "$EP")_
  FILM=$(ls "$EP"/out/*.mp4 2>/dev/null | head -1 || true)
  if [[ -n "$FILM" ]]; then
    NAME=$(basename "$FILM")
    [[ "$NAME" == "$PREFIX"* ]] || NAME=$PREFIX$NAME           # a fetched film already carries it
    FAR=$VIDEOS/$NAME
    send "$FILM" "$FAR"
  elif [[ -f "$MARK" ]]; then
    FAR=$(cat "$MARK")                                          # the film is already there: only the copy changed
  else
    echo "no finished film in $EP/out"; exit 1
  fi
  send "$DOC" "${FAR%.mp4}.md"
  # a rebuild replaces this episode's older film and copy
  ON "for f in $(printf %q "$VIDEOS/$PREFIX")*.mp4 $(printf %q "$VIDEOS/$PREFIX")*.md; do [[ \"\$f\" == $(printf %q "$FAR") || \"\$f\" == $(printf %q "${FAR%.mp4}.md") ]] || rm -- \"\$f\"; done"
  rm -f "$EP"/out/*.mp4
  printf '%s\n' "$FAR" > "$MARK"
  echo "DELIVERED $HOST:$FAR"
  exit 0
fi
[[ "$TOOL" == tts || "$TOOL" == listen ]] || { echo "unknown tool $TOOL: use tts, listen, check, deliver or fetch"; exit 1; }
EP=${2:?usage: tools/remote.sh tts|listen episodes/<id> [--redo ...]}
EP=${EP%/}
shift 2
FAR=build/voice/$(basename "$EP")

ON "mkdir -p $DIR/$FAR"
rsync -a tools/tts.py tools/listen.py tools/breeze_align.py "$HOST:$DIR/tools/"
rsync -a engine/series.json "$HOST:$DIR/engine/"
rsync -a "$EP/episode.json" "$HOST:$DIR/$FAR/"
ON "cd $DIR && .venv/bin/python tools/$TOOL.py $FAR $*"

mkdir -p "$EP/build"
rsync -a --delete "$HOST:$DIR/$FAR/build/vo" "$EP/build/"
rsync -a --ignore-missing-args "$HOST:$DIR/$FAR/build/cues.timed.json" "$HOST:$DIR/$FAR/build/listen.json" "$EP/build/"
