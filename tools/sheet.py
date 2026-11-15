"""Contact sheets for visual review: python3 tools/sheet.py <dir> <png> <label> <png> <label> ...
Writes <dir>/sheet-1.png, sheet-2.png ... with four labelled tiles each: 960x540 in a 2x2 grid for landscape films,
540px wide, preserving aspect ratio, in one row for portrait films."""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont

out = pathlib.Path(sys.argv[1])
pairs = list(zip(sys.argv[2::2], sys.argv[3::2]))
FONTS = ["/usr/share/fonts/google-noto-sans-cjk-vf-fonts/NotoSansCJK-VF.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
         "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf"]
font = ImageFont.load_default()
for f in FONTS:
    try:
        font = ImageFont.truetype(f, 22)
        break
    except OSError:
        pass
portrait, ratio = False, 9 / 16
if pairs:
    with Image.open(pairs[0][0]) as first:
        portrait = first.height > first.width
        ratio = first.height / first.width
tw, th, cols = (540, round(540 * ratio), 4) if portrait else (960, round(960 * ratio), 2)
for n in range(0, len(pairs), 4):
    chunk = pairs[n:n + 4]
    sheet = Image.new("RGB", (tw * cols, th * ((len(chunk) + cols - 1) // cols)))
    d = ImageDraw.Draw(sheet)
    for i, (f, label) in enumerate(chunk):
        x, y = (i % cols) * tw, (i // cols) * th
        sheet.paste(Image.open(f).convert("RGB").resize((tw, th), Image.LANCZOS), (x, y))
        w = d.textlength(label, font=font)
        d.rectangle([x + tw - w - 24, y + 36, x + tw, y + 70], fill=(255, 210, 63))
        d.text((x + tw - w - 12, y + 38), label, fill=(0, 0, 0), font=font)
    name = out / f"sheet-{n // 4 + 1}.png"
    sheet.save(name)
    print(name)
