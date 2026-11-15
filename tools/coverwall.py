"""The cover at the size people actually meet it: python3 tools/coverwall.py <out.png> <cover.png> <label> <cover.png> <label> ...
One row of thumbnails, the first pair being this episode's cover and the rest recent ones. A portrait cover is cropped
to 3:4 (what a profile grid shows: a centered 1440px slice of a 1080px-wide cover) and shrunk to 270x360; a landscape one is shrunk to fit."""
import sys, pathlib
from PIL import Image, ImageDraw, ImageFont

out = pathlib.Path(sys.argv[1])
pairs = list(zip(sys.argv[2::2], sys.argv[3::2]))
FONTS = ["/usr/share/fonts/google-noto-sans-cjk-vf-fonts/NotoSansCJK-VF.ttc", "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
         "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", "/usr/share/fonts/truetype/droid/DroidSansFallbackFull.ttf"]
font = ImageFont.load_default()
for f in FONTS:
    try:
        font = ImageFont.truetype(f, 18)
        break
    except OSError:
        pass
TW, TH, GAP, BAR = 270, 360, 14, 34
sheet = Image.new("RGB", (GAP + (TW + GAP) * len(pairs), GAP + TH + BAR), (24, 24, 28))
d = ImageDraw.Draw(sheet)
for i, (f, label) in enumerate(pairs):
    im = Image.open(f).convert("RGB")
    if im.height > im.width:
        crop_h = round(im.width * 4 / 3)
        top = (im.height - crop_h) // 2
        im = im.crop((0, top, im.width, top + crop_h)).resize((TW, TH), Image.LANCZOS)
    else:
        im = im.resize((TW, round(TW * im.height / im.width)), Image.LANCZOS)
    x = GAP + i * (TW + GAP)
    sheet.paste(im, (x, GAP + (TH - im.height) // 2))
    if i == 0:
        d.rectangle([x - 4, GAP - 4, x + TW + 3, GAP + TH + 3], outline=(255, 210, 63), width=4)
    d.text((x, GAP + TH + 6), label[:16], fill=(255, 210, 63) if i == 0 else (170, 170, 178), font=font)
out.parent.mkdir(parents=True, exist_ok=True)
sheet.save(out)
print(out)
