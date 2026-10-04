"""Contact sheets for visual review: python3 tools/sheet.py <dir> <png> <label> <png> <label> ...
Writes <dir>/sheet-1.png, sheet-2.png ... with four labelled 960x540 tiles each."""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont

out = pathlib.Path(sys.argv[1])
pairs = list(zip(sys.argv[2::2], sys.argv[3::2]))
try:
    font = ImageFont.truetype("/usr/share/fonts/google-noto-sans-cjk-vf-fonts/NotoSansCJK-VF.ttc", 22)
except OSError:
    font = ImageFont.load_default()
for n in range(0, len(pairs), 4):
    chunk = pairs[n:n + 4]
    sheet = Image.new("RGB", (1920, 540 * ((len(chunk) + 1) // 2)))
    d = ImageDraw.Draw(sheet)
    for i, (f, label) in enumerate(chunk):
        x, y = (i % 2) * 960, (i // 2) * 540
        sheet.paste(Image.open(f).convert("RGB").resize((960, 540), Image.LANCZOS), (x, y))
        w = d.textlength(label, font=font)
        d.rectangle([x + 960 - w - 24, y + 36, x + 960, y + 70], fill=(255, 210, 63))
        d.text((x + 960 - w - 12, y + 38), label, fill=(0, 0, 0), font=font)
    name = out / f"sheet-{n // 4 + 1}.png"
    sheet.save(name)
    print(name)
