#!/usr/bin/env bash
# Narration runs on the GPU machine, everything else here:
#   tools/remote.sh tts episodes/<id> [--redo s1c2 ...]    voice the lines there, bring the clips back
#   tools/remote.sh listen episodes/<id>                   listen back there, bring listen.json back
#   tools/remote.sh check                                  can narration run? (tools/doctor.sh)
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
[[ "$TOOL" == tts || "$TOOL" == listen ]] || { echo "unknown tool $TOOL: use tts, listen or check"; exit 1; }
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
