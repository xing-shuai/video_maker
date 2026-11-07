"""Narration for one episode: one clip per cue, plus its measured duration.

  .venv/bin/python tools/tts.py episodes/<id>

Reads <ep>/episode.json (scenes[].cues[].say), writes <ep>/build/vo/*.mp3 and <ep>/build/cues.timed.json.
Clips are cached by (engine, voice, speed, text): re-running only regenerates lines whose text changed.
  .venv/bin/python tools/tts.py episodes/<id> --redo s1c2 [s2c0 ...]     voice these lines again although their text did not
                                                                          change (a dropped or garbled word: tools/listen.py)
Voice settings live in engine/series.json: "voice" is the default, "voices" the pool an episode can pick from with
"voice": "<key>" in its episode.json. When "fixedVoice" names the channel voice, an episode.json that pins a different
one stops the run (new episodes use only the fixed voice); TTS_VOICE=<key> overrides, e.g. to re-voice a historical
episode in its recorded voice. Each voice names its engine: "qwen" is Alibaba Bailian's Qwen-Audio-TTS
(DASHSCOPE_API_KEY, and optionally DASHSCOPE_WORKSPACE for the workspace's own endpoint), "minimax" is MiniMax
(MINIMAX_API_KEY). Keys are read from ./.env. Without the key for the picked voice it stops, so a film never goes out
in the wrong voice. "breeze" is Breeze-TTS-2 run on this machine (no key): its breeze-server at BREEZE_URL is used if it
is up, otherwise one is started from BREEZE_HOME for this run; "voice_id" names a saved voice (tools/breeze_voice.py).
Breeze speaks a whole scene per request and cuts it back into cues (see breeze_scene).
"""
import array
import asyncio
import base64
import hashlib
import json
import math
import os
import pathlib
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
API = "https://api.minimax.cn/v1"

env_file = ROOT / ".env"
if env_file.exists():
    for line in env_file.read_text().splitlines():
        if "=" in line and not line.lstrip().startswith("#"):
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip("'\""))

SERIES = json.loads((ROOT / "engine" / "series.json").read_text())
VOICE = dict(SERIES["voice"])
KEY = os.environ.get("MINIMAX_API_KEY", "")
ENGINE = os.environ.get("TTS_ENGINE", VOICE.get("engine", "minimax"))
EDGE_VOICE, EDGE_RATE = "zh-CN-XiaoxiaoNeural", "+8%"
BREEZE_HOME = pathlib.Path(os.environ.get("BREEZE_HOME", pathlib.Path.home() / "Code/python/Breeze-TTS-2"))
BREEZE_URL = os.environ.get("BREEZE_URL", "http://127.0.0.1:8137")


def duration(path):
    out = subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])
    return float(out.strip())


def mm_synth(text, path):
    body = {
        "model": VOICE["model"], "text": text, "stream": False, "language_boost": "auto", "output_format": "hex",
        "voice_setting": {"voice_id": VOICE["voice_id"], "speed": VOICE.get("speed", 1.0), "vol": 1.0, "pitch": 0},
        "audio_setting": {"sample_rate": 44100, "bitrate": 256000, "format": "mp3", "channel": 1},
    }
    req = urllib.request.Request(f"{API}/t2a_v2", data=json.dumps(body).encode(),
                                 headers={"Authorization": f"Bearer {KEY}", "Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=120) as r:
        res = json.loads(r.read())
    base = res.get("base_resp", {})
    if base.get("status_code", 0) != 0:
        raise RuntimeError(f"MiniMax t2a_v2: {base.get('status_code')} {base.get('status_msg')}")
    path.write_bytes(bytes.fromhex(res["data"]["audio"]))


def qwen_synth(text, path):
    """Qwen-Audio-TTS over HTTP, streamed: the audio arrives in the response itself, so nothing is fetched from a URL."""
    key = os.environ["DASHSCOPE_API_KEY"]
    ws = os.environ.get("DASHSCOPE_WORKSPACE", "")
    host = f"{ws}.cn-beijing.maas.aliyuncs.com" if ws else "dashscope.aliyuncs.com"
    inp = {"text": text, "voice": VOICE["voice_id"], "format": "mp3", "sample_rate": 44100, "rate": VOICE.get("speed", 1.0)}
    for k in ("instruction", "hot_fix", "seed"):
        if k in VOICE:
            inp[k] = VOICE[k]
    req = urllib.request.Request(f"https://{host}/api/v1/services/audio/tts/SpeechSynthesizer",
                                 data=json.dumps({"model": VOICE["model"], "input": inp}).encode(),
                                 headers={"Authorization": f"Bearer {key}", "Content-Type": "application/json",
                                          "X-DashScope-SSE": "enable"})
    audio = b""
    try:
        with urllib.request.urlopen(req, timeout=120) as r:
            for raw in r:
                line = raw.decode("utf-8", "replace").strip()
                if not line.startswith("data:"):
                    continue
                ev = json.loads(line[5:])
                if ev.get("code"):
                    raise RuntimeError(f"Qwen-Audio-TTS: {ev.get('code')} {ev.get('message')}")
                data = ((ev.get("output") or {}).get("audio") or {}).get("data")
                if data:
                    audio += base64.b64decode(data)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"Qwen-Audio-TTS: HTTP {exc.code} {exc.read().decode('utf-8', 'replace')[:300]}") from None
    if not audio:
        raise RuntimeError("Qwen-Audio-TTS: no audio in the response")
    path.write_bytes(audio)


def breeze_up():
    try:
        with urllib.request.urlopen(f"{BREEZE_URL}/health", timeout=2) as r:
            return r.status == 200
    except OSError:
        return False


def breeze_start(log_path):
    """Start a breeze-server for this run unless one is already listening; returns the process to stop afterwards."""
    if breeze_up():
        return None
    import time
    model = BREEZE_HOME / "models" / f"breeze-tts-2-{VOICE['model']}.gguf"
    if not model.exists():
        sys.exit(f"Breeze model not found: {model} (see BREEZE_HOME)")
    port = BREEZE_URL.rsplit(":", 1)[1].split("/")[0]
    log = open(log_path, "w")
    proc = subprocess.Popen([str(BREEZE_HOME / "src/build/breeze-server"), str(model), "--host", "127.0.0.1", "--port", port,
                             "--ws-port", "-1", "--voices-dir", str(BREEZE_HOME / "voices")], stdout=log, stderr=subprocess.STDOUT)
    for _ in range(240):
        if breeze_up():
            return proc
        if proc.poll() is not None:
            sys.exit(f"breeze-server exited ({proc.returncode}), see {log_path}")
        time.sleep(0.5)
    proc.kill()
    sys.exit(f"breeze-server did not come up in 120 s, see {log_path}")


def breeze_pcm(text):
    """Saved voice (voice_id) or, without one, a voice designed from the instruction; raw 24 kHz s16le PCM at VOICE speed."""
    form = {"text": text, "seed": VOICE.get("seed", 42), "cfg_scale": VOICE.get("cfg_scale", 1.0)}
    if VOICE.get("voice_id"):
        form["voice_id"] = VOICE["voice_id"]
    if VOICE.get("instruction"):
        form["instruction"] = VOICE["instruction"]
    req = urllib.request.Request(f"{BREEZE_URL}/v1/audio/speech", data=urllib.parse.urlencode(form).encode())
    try:
        with urllib.request.urlopen(req, timeout=600) as r:
            pcm = r.read()
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"Breeze: HTTP {exc.code} {exc.read().decode(errors='replace')[:200]}") from None
    if len(pcm) < 24000:                                       # under half a second: a truncated stream
        raise RuntimeError("Breeze: the stream ended without audio")
    speed = VOICE.get("speed", 1.0)                           # the model has no speed control
    if speed != 1.0:
        pcm = subprocess.run(["ffmpeg", "-v", "error", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-",
                              "-af", f"atempo={speed}", "-f", "s16le", "-"], input=pcm, capture_output=True, check=True).stdout
    return pcm


def pcm_mp3(pcm, path):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ar", "24000", "-ac", "1", "-i", "-",
                    "-ar", "44100", "-b:a", "192k", str(path)], input=pcm, check=True)


def breeze_synth(text, path):
    pcm_mp3(even_edges(breeze_pcm(text)), path)


def align(x, rate, lines):
    """[earliest, latest] seconds of each boundary between lines, from faster-whisper word times (tools/breeze_align.py,
    run in Breeze-TTS-2's own environment); [None, None] everywhere when that environment is missing."""
    py = BREEZE_HOME / ".conda" / "bin" / "python"
    if not py.exists() or len(lines) < 2:
        return [[None, None]] * (len(lines) - 1)
    import tempfile
    import wave
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        with wave.open(tmp.name, "wb") as w:
            w.setnchannels(1), w.setsampwidth(2), w.setframerate(rate), w.writeframes(x.tobytes())
        out = subprocess.run([str(py), str(ROOT / "tools" / "breeze_align.py"), tmp.name, json.dumps(lines, ensure_ascii=False)],
                             capture_output=True, text=True, env={**os.environ, "HF_HUB_OFFLINE": "1"})
    if out.returncode != 0:
        print("breeze_align failed, cutting by character count:", out.stderr.strip().splitlines()[-1:])
        return [[None, None]] * (len(lines) - 1)
    return json.loads(out.stdout.strip().splitlines()[-1])


def levels(x, win):
    return [sum(v * v for v in x[i:i + win]) / win for i in range(0, len(x) - win + 1, win)]


def breeze_scene(cues, paths):
    """Speak a whole scene in one request, so the lines carry on from each other the way read prose does (one request per
    line restarts the intonation every time and sounds mechanical), then cut it back into one clip per cue: speech
    recognition with word times says between which words each line ends (align), and the cut goes in the longest pause
    there. Returns False when the cuts cannot be placed in order."""
    text = "".join(c["say"] if c["say"].rstrip()[-1:] in "。！？；，…!?;," else c["say"] + "。" for c in cues)
    x = array.array("h", even_edges(breeze_pcm(text)))
    win, rate = 240, 24000                                    # 10 ms frames
    quiet = [e < (32768 * 10 ** (-45 / 20)) ** 2 for e in levels(x, win)]
    pauses, i = [], 0                                         # (centre in frames, length in frames), inside the speech only
    while i < len(quiet):
        j = i
        while j < len(quiet) and quiet[j] == quiet[i]:
            j += 1
        if quiet[i] and i > 0 and j < len(quiet) and j - i >= 12:
            pauses.append(((i + j) // 2, j - i))
        i = j
    windows = align(x, rate, [c["say"] for c in cues])
    weights = [len(c["say"]) for c in cues]
    picks = []
    for k, (lo, hi) in enumerate(windows):
        if lo is None or hi is None:                          # the recogniser lost the words here: guess from the character count
            guess = sum(weights[:k + 1]) / sum(weights) * len(x) / rate
            lo, hi = (lo if lo is not None else guess - 1.0), (hi if hi is not None else guess + 1.0)
        inside = [p for p in pauses if lo - 0.15 <= p[0] / 100 <= hi + 0.15]
        if inside:
            cut = max(inside, key=lambda p: p[1])[0] * win    # the longest pause between the two lines
        else:                                                 # no clear pause: the quietest 10 ms between them
            frames = range(max(0, int(lo * 100)), min(len(quiet), int(hi * 100) + 1))
            if not frames:
                return False
            lv = levels(x, win)
            cut = min(frames, key=lambda f: lv[f]) * win
        if picks and cut <= picks[-1]:
            return False
        picks.append(cut)
    bounds = [0, *picks, len(x)]
    for k, path in enumerate(paths):
        pcm_mp3(x[bounds[k]:bounds[k + 1]].tobytes(), path)
    return True


def even_edges(pcm, rate=24000, lead=0.12, trail=0.28, floor_db=-50, fade=0.03):
    """Breeze leaves 0–0.4 s of silence at either end, at random, so the pause between lines would wander (0.4–0.8 s).
    Keep the clip's own quiet (breath, decay, room tone) out to lead / trail seconds around the speech, fade where it is
    cut, and pad with digital silence only when the clip had less, so every engine gives the same edges and a cue's
    "gap" means the same."""
    x = array.array("h", pcm)
    win = rate // 100
    level = [sum(v * v for v in x[i:i + win]) / win for i in range(0, len(x) - win + 1, win)]
    loud = [i for i, e in enumerate(level) if e > (32768 * 10 ** (floor_db / 20)) ** 2]
    if not loud:
        return pcm
    a = max(0, loud[0] * win - int(lead * rate))
    b = min(len(x), (loud[-1] + 1) * win + int(trail * rate))
    y = x[a:b]
    n = int(fade * rate)
    for i in range(min(n, len(y))):
        g = 0.5 - 0.5 * math.cos(math.pi * i / n)              # raised-cosine ramp
        if a > 0:
            y[i] = int(y[i] * g)
        if b < len(x):
            y[-1 - i] = int(y[-1 - i] * g)
    pad_a = int(lead * rate) - (loud[0] * win - a)
    pad_b = int(trail * rate) - (b - (loud[-1] + 1) * win)
    return bytes(2 * max(pad_a, 0)) + y.tobytes() + bytes(2 * max(pad_b, 0))


def voice_tag():
    tag = (f"{ENGINE}|{VOICE['model']}|{VOICE['voice_id']}|{VOICE.get('speed', 1.0)}" + (f"|{VOICE['instruction']}" if VOICE.get("instruction") else "")
           if ENGINE != "edge" else f"{EDGE_VOICE}|{EDGE_RATE}")
    if ENGINE == "breeze":
        tag += f"|{VOICE.get('seed', 42)}|{VOICE.get('cfg_scale', 1.0)}|edges2"
    return tag


async def scene_synth(cues, vo, ep):
    """Breeze: one request per scene (see breeze_scene). Inside a scene the model's own pauses separate the lines, so a
    cue's gap is 0 there unless episode.json sets one; any change to the scene's text re-speaks the whole scene."""
    key = hashlib.sha1(f"{voice_tag()}|scene2|{'|'.join(c['say'] for c in cues)}".encode()).hexdigest()[:10]
    paths = [vo / f"{c['id']}.{key}.mp3" for c in cues]
    if any(c["id"] in REDO for c in cues):                    # --redo of one line re-speaks its whole scene
        for p in paths:
            p.unlink(missing_ok=True)
    if not all(p.exists() for p in paths):
        attempt, busy = 0, 0
        while True:
            try:
                ok = await asyncio.to_thread(breeze_scene, cues, paths)
                break
            except Exception as exc:
                if "HTTP 409" in str(exc) and busy < 360:      # the shared server is speaking for video_maker_bilibili: wait (up to an hour)
                    busy += 1
                    if busy % 6 == 1:
                        print(f"scene {cues[0]['scene']}: breeze-server is busy with another run, waiting")
                    await asyncio.sleep(10.0)
                    continue
                attempt += 1
                if attempt == 8 or "HTTP 404" in str(exc) or "HTTP 400" in str(exc):
                    raise
                print("retry scene", cues[0]["scene"], exc)
                await asyncio.sleep(2.0 * attempt)
        if not ok:
            print(f"scene {cues[0]['scene']}: pauses did not line up with the cues, spoke it line by line instead")
            return [await synth(c, vo, ep, asyncio.Semaphore(1)) for c in cues]
    return [{**c, "gap": c["gap"] if c["gap_set"] or k == len(cues) - 1 else 0.0, "file": str(p.relative_to(ep)), "dur": round(duration(p), 3)}
            for k, (c, p) in enumerate(zip(cues, paths))]


async def synth(cue, vo, ep, sem):
    key = hashlib.sha1(f"{voice_tag()}|{cue['say']}".encode()).hexdigest()[:10]
    mp3 = vo / f"{cue['id']}.{key}.mp3"
    if cue["id"] in REDO:
        mp3.unlink(missing_ok=True)
    if not mp3.exists():
        async with sem:
            for attempt in range(8):
                try:
                    if ENGINE == "minimax":
                        await asyncio.to_thread(mm_synth, cue["say"], mp3)
                    elif ENGINE == "qwen":
                        await asyncio.to_thread(qwen_synth, cue["say"], mp3)
                    elif ENGINE == "breeze":
                        await asyncio.to_thread(breeze_synth, cue["say"], mp3)
                    else:
                        import edge_tts
                        await edge_tts.Communicate(cue["say"], EDGE_VOICE, rate=EDGE_RATE).save(str(mp3))
                    break
                except Exception as exc:
                    if attempt == 7 or (ENGINE == "breeze" and ("HTTP 400" in str(exc) or "HTTP 404" in str(exc))):
                        raise
                    print("retry", cue["id"], exc)
                    await asyncio.sleep(20.0 if "1002" in str(exc) else 1.0 if "HTTP 409" in str(exc) else 2.0 * (attempt + 1))   # 1002 = per-minute rate limit
    return {**cue, "file": str(mp3.relative_to(ep)), "dur": round(duration(mp3), 3)}


REDO = set(sys.argv[3:]) if len(sys.argv) > 3 and sys.argv[2] == "--redo" else set()


async def main():
    ep = pathlib.Path(sys.argv[1]).resolve()
    episode = json.loads((ep / "episode.json").read_text())
    fixed = SERIES.get("fixedVoice")
    if fixed and "TTS_VOICE" not in os.environ and episode.get("voice") and episode["voice"] != fixed:
        sys.exit(f'episode.json pins voice "{episode["voice"]}", but the channel uses only the fixed voice "{fixed}" '
                 f'for new episodes: set "voice" to "{fixed}" or drop it. To voice a historical episode in its '
                 f'recorded voice: TTS_VOICE={episode["voice"]} tools/remote.sh tts {sys.argv[1]}')
    pick = os.environ.get("TTS_VOICE") or episode.get("voice") or fixed
    if pick:                                                 # a key of series.voices, or a raw MiniMax voice id
        VOICE.update(SERIES.get("voices", {}).get(pick) or {"voice_id": pick})
    global ENGINE
    if "TTS_ENGINE" not in os.environ:                       # the picked voice decides the engine; no key for it -> stop
        ENGINE = VOICE.get("engine", "minimax")
        need = "DASHSCOPE_API_KEY" if ENGINE == "qwen" else "MINIMAX_API_KEY"
        if ENGINE != "breeze" and not os.environ.get(need):
            sys.exit(f"voice {pick or VOICE['voice_id']} needs {need}: pick a breeze voice instead")
    vo = ep / "build" / "vo"
    vo.mkdir(parents=True, exist_ok=True)
    cues = []
    for si, sc in enumerate(episode["scenes"]):
        for ci, c in enumerate(sc["cues"]):
            cues.append({"id": f"s{si}c{ci}", "scene": si, "say": c["say"], "sub": c.get("sub", c["say"]),
                         "gap": c.get("gap", 0.8 if ci == len(sc["cues"]) - 1 else 0.35), "gap_set": "gap" in c})
    # phrasings the engine is known to garble (tools/listen.py history): fix the "say", keep the "sub"
    SPEAK_LINT = [
        (re.compile(r"^\s*(不是|没有|没人|别|不|没)"), "句首的否定词配音时容易被吞掉，意思会反——把否定往后挪或加个主语"),
        (re.compile(r"[“「『]"), "引号里的词有被整句吞掉的先例——say 里去掉引号，sub 保留原样"),
    ]
    lints = [f"  {c['id']} {c['say']}\n    → {m}" for c in cues for pat, m in SPEAK_LINT if pat.search(c["say"])]
    if lints:
        print("SPEAK-LINT（这些写法配音翻过车，改 say 就行，sub 不变）：\n" + "\n".join(lints))
    sem = asyncio.Semaphore(4 if ENGINE == "edge" else 1)   # MiniMax accounts have a low requests-per-minute cap; breeze-server takes one at a time
    server = breeze_start(ep / "build" / "breeze-server.log") if ENGINE == "breeze" else None
    try:
        if ENGINE == "breeze":
            timed = []
            for si in sorted({c["scene"] for c in cues}):
                timed += await scene_synth([c for c in cues if c["scene"] == si], vo, ep)
        else:
            timed = await asyncio.gather(*(synth(c, vo, ep, sem) for c in cues))
        timed = [{k: v for k, v in c.items() if k != "gap_set"} for c in timed]
    finally:
        if server:
            server.terminate()
    (ep / "build" / "cues.timed.json").write_text(json.dumps(timed, ensure_ascii=False, indent=1))
    keep = {pathlib.Path(c["file"]).name for c in timed}
    for f in vo.glob("*.mp3"):
        if f.name not in keep:
            f.unlink()                                       # clips for lines that were rewritten
    speech = sum(c["dur"] for c in timed)
    total = 0.7 + sum(c["dur"] + c["gap"] for c in timed) + 1.6
    guess = episode.get("guess")
    if guess:                                                # the guess card outlasts a short line (tools/timeline.mjs GUESS_MIN)
        at, hold = guess.get("at", [0, 1]), 3.05 + 0.4 * len(guess.get("options", []))
        total += sum(max(0.0, hold - c["dur"] - c["gap"]) for c in timed if c["id"] == f"s{at[0]}c{at[1] if len(at) > 1 else 0}")
    chars = sum(len(c["say"]) for c in timed)
    print(f"engine={ENGINE}  voice={VOICE['voice_id'] if ENGINE != 'edge' else EDGE_VOICE}  {len(timed)} cues  {chars} chars  speech {speech:.1f}s  film ≈ {total:.1f}s "
          f"(target {episode.get('targetSeconds', SERIES['targetSeconds'])}s)")


asyncio.run(main())
