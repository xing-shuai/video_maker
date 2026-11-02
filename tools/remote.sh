#!/usr/bin/env bash
# Narration, listen-back and delivery all run on this machine (the repo lives on the GPU host, no ssh):
#   tools/remote.sh tts episodes/<id> [--redo s1c2 ...]    voice the lines -> build/vo, build/cues.timed.json
#   tools/remote.sh listen episodes/<id>                   transcribe each clip back -> build/listen.json
#   tools/remote.sh check                                  can narration run? (tools/doctor.sh)
#   tools/remote.sh deliver episodes/<id>                  move the finished film to $VIDEO_DIR and copy publish.md beside it, last step of a run
#   tools/remote.sh fetch episodes/<id>                    bring a delivered film back to out/ (build.sh --audio)
# tts.py and listen.py run in this repo with .venv/bin/python when it exists, else python3 (tts.py needs only the
# standard library for breeze; listen.py reports LISTEN SKIPPED without faster-whisper). deliver removes the film
# here only after its checksum matches in $VIDEO_DIR, and leaves out/delivered.txt with where it went.
set -euo pipefail
cd "$(dirname "$0")/.."
PY=.venv/bin/python; [[ -x "$PY" ]] || PY=python3
VIDEOS=${VIDEO_DIR:-/home/xingshuai/Videos}
TOOL=${1:?usage: tools/remote.sh tts|listen episodes/<id> [--redo ...], or tools/remote.sh check|deliver|fetch episodes/<id>}

if [[ "$TOOL" == check ]]; then
  B="${BREEZE_HOME:-$HOME/Code/python/Breeze-TTS-2}"
  [[ -x "$B/src/build/breeze-server" && -f "$B/models/breeze-tts-2-q4_k.gguf" ]] && echo breeze
  "$PY" -c "from faster_whisper import WhisperModel as M; import pypinyin; M(\"${LISTEN_MODEL:-small}\", device=\"cpu\", compute_type=\"int8\", local_files_only=True)" 2>/dev/null && echo listen || true
  exit 0
fi
EP=${2:?usage: tools/remote.sh $TOOL episodes/<id> [--redo ...]}
EP=${EP%/}

if [[ "$TOOL" == deliver || "$TOOL" == fetch ]]; then
  MARK=$EP/out/delivered.txt
  if [[ "$TOOL" == fetch ]]; then
    [[ -f "$MARK" ]] || { echo "not delivered: no $MARK"; exit 1; }
    FAR=$(cat "$MARK")
    cp -a "$FAR" "$EP/out/$(basename "$FAR")"
    echo "FETCHED $EP/out/$(basename "$FAR")"
    exit 0
  fi
  mkdir -p "$VIDEOS"
  send() {                                                       # copy one file there and compare checksums
    cp -a "$1" "$2"
    [[ "$(sha256sum < "$1")" == "$(sha256sum < "$2")" ]] || { echo "DELIVER FAILED: checksums differ for $1, it stays here"; exit 1; }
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
  for f in "$VIDEOS/$PREFIX"*.mp4 "$VIDEOS/$PREFIX"*.md; do
    [[ -e "$f" ]] || continue
    [[ "$f" == "$FAR" || "$f" == "${FAR%.mp4}.md" ]] || rm -- "$f"
  done
  rm -f "$EP"/out/*.mp4
  printf '%s\n' "$FAR" > "$MARK"
  echo "DELIVERED $FAR"
  exit 0
fi
[[ "$TOOL" == tts || "$TOOL" == listen ]] || { echo "unknown tool $TOOL: use tts, listen, check, deliver or fetch"; exit 1; }
shift 2
"$PY" "tools/$TOOL.py" "$EP" "$@"
