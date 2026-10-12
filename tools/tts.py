"""Narration for one episode: one clip per cue, plus its measured duration.

  .venv/bin/python tools/tts.py episodes/<id>

Reads <ep>/episode.json (scenes[].cues[].say), writes <ep>/build/vo/*.mp3 and <ep>/build/cues.timed.json.
Clips are cached by (engine, voice, speed, text): re-running only regenerates lines whose text changed.
  .venv/bin/python tools/tts.py episodes/<id> --redo s1c2 [s2c0 ...]     voice these lines again although their text did not
                                                                          change (a dropped or garbled word: tools/listen.py)
Voice settings live in engine/series.json: "voice" is the default, "voices" the pool an episode can pick from with
"voice": "<key>" in its episode.json. Each voice names its engine: "qwen" is Alibaba Bailian's Qwen-Audio-TTS
(DASHSCOPE_API_KEY, and optionally DASHSCOPE_WORKSPACE for the workspace's own endpoint), "minimax" is MiniMax
(MINIMAX_API_KEY). Keys are read from ./.env. Without the key for the picked voice it falls back to Edge TTS so the
pipeline still runs.
"""
import asyncio
import base64
import hashlib
import json
import os
import pathlib
import subprocess
import sys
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
ENGINE = os.environ.get("TTS_ENGINE", VOICE.get("engine", "minimax") if KEY else "edge")
EDGE_VOICE, EDGE_RATE = "zh-CN-XiaoxiaoNeural", "+8%"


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


async def synth(cue, vo, ep, sem):
    tag = (f"{ENGINE}|{VOICE['model']}|{VOICE['voice_id']}|{VOICE.get('speed', 1.0)}" + (f"|{VOICE['instruction']}" if VOICE.get("instruction") else "")
           if ENGINE != "edge" else f"{EDGE_VOICE}|{EDGE_RATE}")
    key = hashlib.sha1(f"{tag}|{cue['say']}".encode()).hexdigest()[:10]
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
                    else:
                        import edge_tts
                        await edge_tts.Communicate(cue["say"], EDGE_VOICE, rate=EDGE_RATE).save(str(mp3))
                    break
                except Exception as exc:
                    if attempt == 7:
                        raise
                    print("retry", cue["id"], exc)
                    await asyncio.sleep(20.0 if "1002" in str(exc) else 2.0 * (attempt + 1))   # 1002 = per-minute rate limit
    return {**cue, "file": str(mp3.relative_to(ep)), "dur": round(duration(mp3), 3)}


REDO = set(sys.argv[3:]) if len(sys.argv) > 3 and sys.argv[2] == "--redo" else set()


async def main():
    ep = pathlib.Path(sys.argv[1]).resolve()
    episode = json.loads((ep / "episode.json").read_text())
    pick = episode.get("voice")
    if pick:                                                 # a key of series.voices, or a raw MiniMax voice id
        VOICE.update(SERIES.get("voices", {}).get(pick) or {"voice_id": pick})
    global ENGINE
    if "TTS_ENGINE" not in os.environ:                       # the picked voice decides the engine; no key for it -> Edge
        ENGINE = VOICE.get("engine", "minimax")
        if not os.environ.get("DASHSCOPE_API_KEY" if ENGINE == "qwen" else "MINIMAX_API_KEY"):
            ENGINE = "edge"
    vo = ep / "build" / "vo"
    vo.mkdir(parents=True, exist_ok=True)
    cues = []
    for si, sc in enumerate(episode["scenes"]):
        for ci, c in enumerate(sc["cues"]):
            cues.append({"id": f"s{si}c{ci}", "scene": si, "say": c["say"], "sub": c.get("sub", c["say"]),
                         "gap": c.get("gap", 0.8 if ci == len(sc["cues"]) - 1 else 0.35)})
    sem = asyncio.Semaphore(4 if ENGINE == "edge" else 1)   # MiniMax accounts have a low requests-per-minute cap
    timed = await asyncio.gather(*(synth(c, vo, ep, sem) for c in cues))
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
