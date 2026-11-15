"""Blind-review pack: what a stranger sees of this film, with nothing that names the topic.

  python3 tools/blind.py episodes/<id>

Run it after `node tools/render.mjs <ep> --check`. It renders the first two seconds (0.5 / 1.5 / 2.5 s), then copies
the cover (at the size it has in a feed), those three frames and one frame per narration line into a fresh folder
(build/blind/<random>/ at the project root: not in git, and neither its path nor its file names say which episode
this is), and prints that folder. Packs older than two days are removed.
Hand the folder and the prompt in docs/BLIND_REVIEW.md to a reviewer with a fresh context: docs/ROUTINE.md step 5 "盲评".
"""
import json
import pathlib
import shutil
import subprocess
import sys
import tempfile
import time

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = ["/usr/share/fonts/google-noto-sans-cjk-vf-fonts/NotoSansCJK-VF.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
         "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf"]
BG, FG, GAP, BAR = (24, 24, 28), (235, 235, 240), 16, 44


def font(size):
    for f in FONTS:
        try:
            return ImageFont.truetype(f, size)
        except OSError:
            pass
    return ImageFont.load_default()


def row(images, labels, out):
    """One row of same-sized tiles, a label under each."""
    w, h = images[0].size
    sheet = Image.new("RGB", (GAP + (w + GAP) * len(images), GAP + h + BAR), BG)
    d, f = ImageDraw.Draw(sheet), font(24)
    for i, (im, label) in enumerate(zip(images, labels)):
        x = GAP + i * (w + GAP)
        sheet.paste(im, (x, GAP))
        d.text((x + 4, GAP + h + 6), label, fill=FG, font=f)
    sheet.save(out)


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    ep = pathlib.Path(sys.argv[1]).resolve()
    check = ep / "build" / "check"
    frames = sorted(check.glob("t*.png"))
    if len(frames) < 3:
        sys.exit(f"BLIND: no check frames in {check}: run  node tools/render.mjs {sys.argv[1]} --check  first")
    newest_src = max((ep / n).stat().st_mtime for n in ("episode.json", "hero.js") if (ep / n).exists())
    if newest_src > min(f.stat().st_mtime for f in frames):
        print("BLIND: episode.json or hero.js changed after the last --check: these frames are stale, run --check again")
    tl = json.loads((ep / "build" / "timeline.json").read_text())
    with Image.open(frames[0]) as first:
        portrait = first.height > first.width
        tile_w = 405 if portrait else 640
        tile = (tile_w, round(tile_w * first.height / first.width))

    r = subprocess.run(["node", str(ROOT / "tools" / "render.mjs"), str(ep), "--stills", "0.5,1.5,2.5"], cwd=ROOT, capture_output=True, text=True)
    stills = sorted((ep / "build" / "stills").glob("t*.png"))
    if r.returncode not in (0,) or len(stills) != 3:
        sys.exit("BLIND: could not render the first two seconds\n" + r.stdout[-600:] + r.stderr[-600:])

    base = ROOT / "build" / "blind"
    base.mkdir(parents=True, exist_ok=True)
    for old in base.iterdir():                               # yesterday's packs
        if old.is_dir() and time.time() - old.stat().st_mtime > 2 * 86400:
            shutil.rmtree(old, ignore_errors=True)
    out = pathlib.Path(tempfile.mkdtemp(prefix="", dir=base))
    has_cover = bool((tl.get("meta") or {}).get("cover")) and frames[0].name == "t0000.00.png"
    if has_cover:                                            # the cover the way a feed shows it: cropped to 3:4, small
        im = Image.open(frames[0]).convert("RGB")
        if portrait:
            crop_h = round(im.width * 4 / 3)
            top = (im.height - crop_h) // 2
            im = im.crop((0, top, im.width, top + crop_h)).resize((405, 540), Image.LANCZOS)
        else:
            im = im.resize((540, round(540 * im.height / im.width)), Image.LANCZOS)
        card = Image.new("RGB", (im.width + GAP * 2, im.height + GAP * 2), BG)
        card.paste(im, (GAP, GAP))
        card.save(out / "1-封面.png")
        frames = frames[1:]
    row([Image.open(f).convert("RGB").resize(tile, Image.LANCZOS) for f in stills], ["0.5 秒", "1.5 秒", "2.5 秒"], out / "2-前两秒.png")
    per = 4 if portrait else 3
    for n in range(0, len(frames), per):
        part = frames[n:n + per]
        row([Image.open(f).convert("RGB").resize(tile, Image.LANCZOS) for f in part], [f"第 {n + i + 1} 格" for i in range(len(part))], out / f"3-全片-{n // per + 1}.png")
    print(f"BLIND PACK {out}")
    for f in sorted(out.iterdir()):
        print(f"  {f.name}")
    # the reviewer may not be able to list a folder: hand it the paths themselves
    print("put this in place of <目录> in docs/BLIND_REVIEW.md:")
    print(str(out) + "\n（里面的图：" + "、".join(f.name for f in sorted(out.iterdir())) + "）")
    print("next: give this folder and the prompt in docs/BLIND_REVIEW.md to a reviewer with a fresh context (docs/ROUTINE.md step 5)")


main()
