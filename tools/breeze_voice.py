"""Make voices for the local Breeze-TTS-2 engine (see docs/WORKFLOW.md, "音色").

  python3 tools/breeze_voice.py design "<音色描述>" [--seeds 1,2,3,4] [--text "<试读句>"]
      one take per seed into $BREEZE_HOME/voices/candidates/; listen and keep the one you like
  python3 tools/breeze_voice.py save <name> <wav> ["<逐字稿>"]
      encode a 5–15 s clip into $BREEZE_HOME/voices/<name>.breeze (a design take carries its transcript in <wav>.txt)
  python3 tools/breeze_voice.py list

Breeze has no named built-in speakers: a description alone gives a different voice on every line, so a series voice is
always a saved clip. Use it from engine/series.json with {"engine": "breeze", "model": "q4_k", "voice_id": "<name>"}.
"""
import os
import pathlib
import re
import subprocess
import sys

HOME = pathlib.Path(os.environ.get("BREEZE_HOME", pathlib.Path.home() / "Code/python/Breeze-TTS-2"))
CLI = HOME / "src/build/breeze-cli"
MODEL = HOME / "models" / f"breeze-tts-2-{os.environ.get('BREEZE_QUANT', 'q4_k')}.gguf"
VOICES = HOME / "voices"
SAMPLE = "扩散模型画图，是从一团噪声开始，一步步去噪。每一步，网络看着提示词，猜该往哪个方向改。"


def cli(*args):
    subprocess.run([str(CLI), str(MODEL), "--voices-dir", str(VOICES), *args], check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def design(instruction, seeds, text):
    out = VOICES / "candidates"
    out.mkdir(parents=True, exist_ok=True)
    slug = re.sub(r"\W+", "", instruction)[:12] or "voice"
    for seed in seeds:
        wav = out / f"{slug}-seed{seed}.wav"
        cli("--text", text, "--instruction", instruction, "--seed", str(seed), "--output", str(wav))
        wav.with_suffix(".wav.txt").write_text(text)
        print(wav)


def save(name, wav, text):
    wav = pathlib.Path(wav).resolve()
    if text is None:
        script = wav.with_suffix(".wav.txt")
        if not script.exists():
            sys.exit(f"no transcript: pass it as the third argument or put it in {script.name}")
        text = script.read_text().strip()
    if not re.fullmatch(r"[A-Za-z0-9_-]{1,64}", name):
        sys.exit("name: letters, digits, - and _ only")
    cli("--ref-audio", str(wav), "--ref-text", text, "--save-voice", name, "--text", "-")
    print(VOICES / f"{name}.breeze")


if __name__ == "__main__":
    a = sys.argv[1:]
    opt = lambda flag, default: a[a.index(flag) + 1] if flag in a else default
    if a[:1] == ["design"] and len(a) > 1:
        design(a[1], [int(s) for s in opt("--seeds", "1,2,3,4").split(",")], opt("--text", SAMPLE))
    elif a[:1] == ["save"] and len(a) > 2:
        save(a[1], a[2], a[3] if len(a) > 3 else None)
    elif a[:1] == ["list"]:
        subprocess.run([str(CLI), str(MODEL), "--list-voices", "--voices-dir", str(VOICES)], check=True)
    else:
        sys.exit(__doc__)
