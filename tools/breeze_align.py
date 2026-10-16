"""Where do the lines of a scene start in one recording of the whole scene? (used by tts.py for Breeze, see breeze_scene)

  <python with faster-whisper> tools/breeze_align.py <scene.wav> '<json list of the lines>'
prints a json list, one [earliest, latest] window in seconds per boundary between consecutive lines: the end of the last
recognised character of one line and the start of the first recognised character of the next.
Runs in Breeze-TTS-2's own environment ($BREEZE_HOME/.conda), which has faster-whisper and the cached "small" model.
"""
import difflib
import json
import re
import sys

import soundfile
from faster_whisper import WhisperModel
from scipy.signal import resample_poly

wav, lines = sys.argv[1], json.loads(sys.argv[2])
norm = lambda s: re.sub(r"[^\w]", "", s).lower()

model = WhisperModel("small", device="cpu", compute_type="int8")
audio, rate = soundfile.read(wav, dtype="float32")             # faster-whisper's own decoder needs a newer PyAV than this env has
audio = resample_poly(audio, 16000, rate).astype("float32")
segs, _ = model.transcribe(audio, language="zh", word_timestamps=True, initial_prompt="以下是普通话的句子。")
hyp, times = [], []                                            # one entry per recognised character, with its time span
for seg in segs:
    for w in seg.words:
        chars = norm(w.word)
        for k, ch in enumerate(chars):
            span = (w.end - w.start) / len(chars)
            hyp.append(ch)
            times.append((w.start + k * span, w.start + (k + 1) * span))

ref, starts = [], []
for line in lines:
    starts.append(len(ref))
    ref += list(norm(line))
to_hyp = {}
for a, b, n in difflib.SequenceMatcher(None, ref, hyp, autojunk=False).get_matching_blocks():
    for k in range(n):
        to_hyp[a + k] = b + k

windows = []
for b in starts[1:]:
    before = [to_hyp[i] for i in range(b - 1, max(b - 15, -1), -1) if i in to_hyp][:1]
    after = [to_hyp[i] for i in range(b, min(b + 15, len(ref))) if i in to_hyp][:1]
    lo = times[before[0]][1] if before else None
    hi = times[after[0]][0] if after else None
    windows.append([lo, hi])
print(json.dumps(windows))
