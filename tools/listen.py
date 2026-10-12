"""Listen back to the narration: transcribe every clip and compare it with the line it was made from.

  .venv/bin/python tools/listen.py episodes/<id>      after tools/tts.py, before tools/timeline.mjs
  .venv/bin/python tools/listen.py --fetch            once per machine, run by a person: downloads the speech model

Nobody hears the narration before the film is built, so a misread number, a dropped word or a wrong reading of a
character goes out unnoticed. This transcribes each clip with a local Whisper model (faster-whisper, on the CPU) and
compares what it heard with the line's "say" by sound (toneless pinyin, so 蘸 / 沾 or 他 / 她 are the same thing).
It also notes when each character is spoken, which the engine uses for S.W (docs/AUTHORING.md).

Reads <ep>/build/cues.timed.json, writes <ep>/build/listen.json:
  { "model": "small", "cues": { "s1c2": { "file": "<clip>", "level": "ok" | "maybe" | "differs", "heard": "…",
                                          "diffs": [ { "say": "攒够", "heard": "窜够" } ], "ct": [seconds from the clip's start, one per character of say] } } }

  ok       what it heard is the line
  maybe    it heard something else on its own, but agrees with the line once shown it: probably the recogniser's mistake
  differs  it heard something else both times: probably the voice's mistake

The recogniser is a small model and makes mistakes of its own; what to do with each level is in docs/ROUTINE.md step 5
("回听"). It never downloads anything by itself: without the packages or the model it prints LISTEN SKIPPED and the
build goes on. Clips already listened to are not transcribed again.
"""
import difflib
import json
import os
import pathlib
import re
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL = os.environ.get("LISTEN_MODEL", "small")
HINT = "以下是普通话的句子。"
DIG = "零一二三四五六七八九"
PARTICLES = {"a", "ya", "ne", "ba", "o", "e", "en", "la", "ma"}     # one of these gained or lost is not worth a report
SETUP = "set it up once: .venv/bin/pip install faster-whisper pypinyin && .venv/bin/python tools/listen.py --fetch"


def read_int(n):
    """0 … 99999999 the way it is read aloud: 15 → 十五, 208 → 二百零八, 12000 → 一万二千."""
    def below(x, lead):
        out, zero = "", False
        for ch, unit in zip(f"{x:04d}", ["千", "百", "十", ""]):
            d = int(ch)
            if d == 0:
                zero = bool(out)
                continue
            out += ("零" if zero else "") + ("" if d == 1 and unit == "十" and not out and lead else DIG[d]) + unit
            zero = False
        return out
    hi, lo = divmod(int(n), 10000)
    if not hi:
        return below(lo, True) or "零"
    return below(hi, True) + "万" + (("零" if lo < 1000 else "") + below(lo, False) if lo else "")


def spell_numbers(s, by_digit=False):
    """Digits the recogniser wrote, as they would be said: 1.5 → 一点五, 30% → 百分之三十; by_digit: 2026 → 二零二六."""
    def one(m):
        whole, frac, pct = m.group(1), m.group(2), m.group(3)
        r = "".join(DIG[int(c)] for c in whole) if by_digit or len(whole) > 8 else read_int(whole)
        if frac:
            r += "点" + "".join(DIG[int(c)] for c in frac[1:])
        return ("百分之" if pct else "") + r
    return re.sub(r"(\d+)(\.\d+)?(%)?", one, s)


def sounds(s):
    """[(start, end, sound)] for everything in s that is spoken: one per Chinese character (toneless pinyin, read in
    context), one per run of Latin letters. A few pairs a recogniser cannot be trusted on are folded together."""
    from pypinyin import lazy_pinyin
    han = [m.start() for m in re.finditer(r"[一-鿿]", s)]
    py = dict(zip(han, lazy_pinyin("".join(s[i] for i in han))))
    out = []
    for m in re.finditer(r"[一-鿿]|[A-Za-z]+", s):
        p = py.get(m.start(), m.group(0).lower())
        if m.start() in py:
            p = "er" if p == "liang" else p                                  # 两 / 二
            p = re.sub(r"ng$", "n", re.sub(r"^([zcs])h(?!i$)", r"\1", p))   # zh/z, ch/c, sh/s, -ng/-n — but 十 (shi) stays apart from 四 (si)
        out.append((m.start(), m.end(), p))
    return out


def compare(say, heard):
    """What differs by sound between the line and what was heard. Returns (diffs, opcodes, sounds of say, sounds of heard)."""
    a = sounds(spell_numbers(say)) if re.search(r"\d", say) else sounds(say)
    best = None
    for by_digit in (False, True):
        h = spell_numbers(heard, by_digit)
        b = sounds(h)
        ops = difflib.SequenceMatcher(None, [x[2] for x in a], [x[2] for x in b], autojunk=False).get_opcodes()
        diffs = []
        for tag, i1, i2, j1, j2 in ops:
            if tag == "equal":
                continue
            snd = [x[2] for x in a[i1:i2]] + [x[2] for x in b[j1:j2]]
            if len(snd) == 1 and snd[0] in PARTICLES:
                continue
            if i2 > i1 and j2 > j1 and "".join(say[x[0]:x[1]] for x in a[i1:i2]) == "".join(h[x[0]:x[1]] for x in b[j1:j2]):
                continue                                      # the same characters, read differently only by the pinyin table
            diffs.append({"say": say[a[i1][0]:a[i2 - 1][1]] if i2 > i1 and not re.search(r"\d", say) else "".join(x[2] + " " for x in a[i1:i2]).strip(),
                          "heard": h[b[j1][0]:b[j2 - 1][1]] if j2 > j1 else ""})
        if best is None or len(diffs) < len(best[0]):
            best = (diffs, ops, a, b, h)
        if not re.search(r"\d", heard):
            break
    return best


def hear(model, path, prompt):
    """(text, [seconds at which each character of text starts]). The clip is decoded with ffmpeg, which the pipeline needs anyway."""
    import numpy as np
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "1", "-ar", "16000", "pipe:1"])
    segs, _ = model.transcribe(np.frombuffer(raw, dtype=np.float32), language="zh", beam_size=5, temperature=0.0, word_timestamps=True,
                               initial_prompt=prompt, condition_on_previous_text=False)
    text, times = "", []
    for seg in segs:
        for w in seg.words or []:
            word = w.word.strip()
            for k in range(len(word)):
                times.append(w.start + (w.end - w.start) * k / len(word))
            text += word
    return text, times


def char_times(say, cmp, times, heard_len, dur):
    """When each character of say starts: taken from the matching character that was heard, interpolated in between."""
    diffs, ops, a, b, h = cmp
    if len(h) != heard_len or re.search(r"\d", say):          # numbers were respelt: positions no longer line up
        return None
    known = {}
    for tag, i1, i2, j1, j2 in ops:
        if tag == "equal":
            for k in range(i2 - i1):
                known[a[i1 + k][0]] = times[b[j1 + k][0]]
    if len(known) < max(2, len(a) // 2):
        return None
    pts = [(-1, 0.0)] + sorted(known.items()) + [(len(say), dur)]
    ct, hi = [], 0.0
    for i in range(len(say)):
        (i0, t0), (i1, t1) = max(p for p in pts if p[0] <= i), min(p for p in pts if p[0] >= i)
        t = t0 if i1 == i0 else t0 + (t1 - t0) * (i - i0) / (i1 - i0)
        hi = max(hi, min(max(t, 0.0), dur))
        ct.append(round(hi, 2))
    return ct


def load(fetch=False):
    try:
        from faster_whisper import WhisperModel
        import pypinyin  # noqa: F401
    except ImportError as exc:
        print(f"LISTEN SKIPPED: {exc.name} is not installed in .venv — {SETUP}")
        return None
    try:
        return WhisperModel(MODEL, device="cpu", compute_type="int8", cpu_threads=min(8, os.cpu_count() or 4), local_files_only=not fetch)
    except Exception as exc:                                  # not in the local cache (and this never downloads on its own)
        if fetch:
            raise
        print(f"LISTEN SKIPPED: the speech model \"{MODEL}\" is not on this machine ({type(exc).__name__}) — {SETUP}")
        return None


def main():
    if len(sys.argv) == 2 and sys.argv[1] == "--fetch":
        load(fetch=True)
        print(f"LISTEN: speech model \"{MODEL}\" is ready")
        return 0
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    ep = pathlib.Path(sys.argv[1]).resolve()
    cues = json.loads((ep / "build" / "cues.timed.json").read_text())
    out_file = ep / "build" / "listen.json"
    old = {}
    if out_file.exists():
        prev = json.loads(out_file.read_text())
        old = prev.get("cues", {}) if prev.get("model") == MODEL else {}
    todo = [c for c in cues if (old.get(c["id"]) or {}).get("file") != c["file"]]
    model = load() if todo else None
    if todo and model is None:
        return 0
    t0, res = time.time(), {}
    for c in cues:
        if c not in todo:
            res[c["id"]] = old[c["id"]]
            continue
        clip = ep / c["file"]
        heard, times = hear(model, clip, HINT)
        cmp, level = compare(c["say"], heard), "ok"
        if cmp[0]:                                            # heard something else: listen again, this time knowing the line
            heard2, times2 = hear(model, clip, c["say"])
            cmp2 = compare(c["say"], heard2)
            level = "differs" if cmp2[0] else "maybe"
            if not cmp2[0] or len(cmp2[0]) < len(cmp[0]):     # the reading closer to the line gives the better timings
                times, cmp_t, heard_t = times2, cmp2, heard2
            else:
                cmp_t, heard_t = cmp, heard
            if level == "differs":
                cmp, heard = (cmp2, heard2) if len(cmp2[0]) <= len(cmp[0]) else (cmp, heard)
        else:
            cmp_t, heard_t = cmp, heard
        res[c["id"]] = {"file": c["file"], "level": level, "heard": heard, "diffs": cmp[0], "ct": char_times(c["say"], cmp_t, times, len(heard_t), c["dur"])}
    out_file.write_text(json.dumps({"model": MODEL, "cues": res}, ensure_ascii=False, indent=1))
    bad = [(c, res[c["id"]]) for c in cues if res[c["id"]]["level"] != "ok"]
    took = f"{len(todo)} clip(s) in {time.time() - t0:.0f}s" if todo else "nothing new to listen to"
    for c, r in bad:
        print(f"  {c['id']}  {r['level']:7}  稿: {c['say']}\n               听: {r['heard']}\n               差: " + "；".join(f"“{d['say']}”→“{d['heard']}”" for d in r["diffs"]))
    n_d, n_m = sum(r["level"] == "differs" for _, r in bad), sum(r["level"] == "maybe" for _, r in bad)
    if bad:
        print(f"LISTEN: {n_d} line(s) differ, {n_m} maybe, of {len(cues)} ({took}, model {MODEL}) — what to do: docs/ROUTINE.md step 5 \"回听\"")
    else:
        print(f"LISTEN OK: all {len(cues)} lines sound like their text ({took}, model {MODEL})")
    return 3 if n_d else 0


sys.exit(main())
