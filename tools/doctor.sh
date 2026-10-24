#!/usr/bin/env bash
# Check that this machine can build an episode:  tools/doctor.sh
# Exits 1 if something required is missing; warnings do not stop a build.
cd "$(dirname "$0")/.."
bad=0
ok()   { echo "  ok    $1"; }
warn() { echo "  WARN  $1"; }
fail() { echo "  FAIL  $1"; bad=1; }

command -v node >/dev/null && [[ "$(node -p 'parseInt(process.versions.node)')" -ge 22 ]] && ok "node $(node --version)" || fail "Node 22 or newer is required"
command -v ffmpeg >/dev/null && command -v ffprobe >/dev/null && ok "ffmpeg / ffprobe" || fail "ffmpeg (with ffprobe) is required"
command -v google-chrome >/dev/null && ok "$(google-chrome --version 2>/dev/null | head -1)" || fail "Google Chrome is required, on PATH as google-chrome"
python3 -c 'import PIL' 2>/dev/null && ok "python3 with Pillow (check sheets)" || fail "system python3 needs Pillow (pip install pillow, or your distribution's python3-pillow)"
[[ -x .venv/bin/python ]] && ok ".venv" || fail "no .venv: run  python3 -m venv .venv && .venv/bin/pip install edge-tts"
if [[ -f .env ]]; then ok ".env exists (narration key)"; else
  .venv/bin/python -c 'import edge_tts' 2>/dev/null && warn "no .env: narration falls back to Edge TTS (the voice pool in engine/series.json is not used)" || fail "no .env and no edge-tts in .venv: there is no way to make narration"
fi
B="${BREEZE_HOME:-$HOME/Code/python/Breeze-TTS-2}"
[[ -x "$B/src/build/breeze-server" && -f "$B/models/breeze-tts-2-q4_k.gguf" ]] && ok "Breeze-TTS-2 at $B (the breeze-* voices in rotation)" || fail "Breeze-TTS-2 not found at $B (BREEZE_HOME): the voices in rotation are all breeze-*"
if command -v fc-list >/dev/null; then
  for f in "Noto Sans CJK SC" "Noto Serif CJK SC" "Noto Color Emoji" "Montserrat" "JetBrains Mono"; do
    fc-list : family | grep -qi "$f" && ok "font: $f" || warn "font missing: $f (the film still builds, but its typography changes)"
  done
else warn "fc-list not found: cannot check fonts"; fi
[[ -f engine/fonts/hand.ttf || -f engine/fonts/hand.otf || -f engine/fonts/hand.woff2 ]] && ok "handwriting font (look memo)" || warn "no engine/fonts/hand.ttf (it is not in git): do not choose the look memo on this machine, use notebook + pen"
if .venv/bin/python -c 'import faster_whisper, pypinyin' 2>/dev/null; then
  .venv/bin/python -c 'from faster_whisper import WhisperModel as M; M("small", device="cpu", compute_type="int8", local_files_only=True)' 2>/dev/null \
    && ok "listen-back (faster-whisper + its speech model)" || warn "listen-back: the speech model is not on this machine (the film still builds; a person can run  .venv/bin/python tools/listen.py --fetch  once)"
else warn "listen-back: faster-whisper / pypinyin are not in .venv (the film still builds, the narration is just not checked; see README.md)"; fi
BL=${BLENDER:-$HOME/video_3d/tools/blender-4.5.3-linux-x64/blender}
[[ -x "$BL" ]] && ok "Blender at $BL (3D shots, docs/more/blender.md)" || warn "Blender not found at $BL (set BLENDER): episodes that need 3D models cannot be made on this machine"
git rev-parse --git-dir >/dev/null 2>&1 && ok "git repository (snapshots)" || warn "not a git repository: tools/snapshot.sh will skip"
[[ $bad -eq 0 ]] && echo "READY" || { echo "NOT READY: fix the FAIL lines above (see README.md)"; exit 1; }
