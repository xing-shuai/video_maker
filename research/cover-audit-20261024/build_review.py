"""Read-only audit helpers. Never modifies episodes or engine files."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import json, hashlib, math

ROOT = Path(__file__).resolve().parents[2]
OUT = Path(__file__).resolve().parent
TODAY = '2026-10-24'
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def font(n): return ImageFont.truetype(FONT, n)
rows = []
for p in sorted((ROOT / 'episodes').glob('*/episode.json')):
    d = json.loads(p.read_text())
    cover = d.get('cover', {})
    image = p.parent / 'out/封面.png'
    wide = p.parent / 'out/封面-横版.png'
    rows.append({'id': p.parent.name, 'date': d['date'], 'topic': d.get('title'),
                 'publishTitle': d.get('publishTitle'), 'cover': cover,
                 'group': 'dated-through-today' if d['date'] <= TODAY else 'future-dated',
                 'image': str(image.relative_to(ROOT)) if image.exists() else None,
                 'wide': str(wide.relative_to(ROOT)) if wide.exists() else None,
                 'sha256': hashlib.sha256(image.read_bytes()).hexdigest() if image.exists() else None})
(OUT/'inventory.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2))
with (OUT/'inventory.tsv').open('w') as f:
    f.write('id\tgroup\timage_exists\tlayout\tcover_title\ttopic\n')
    for r in rows:
        f.write('\t'.join([r['id'], r['group'], str(bool(r['image'])), r['cover'].get('layout', 'poster'),
                            r['cover'].get('title', '').replace('*','').replace('\n',' / '), r['topic']])+'\n')

def wall(rs, label, basename, per=12, wide=False):
    cols=3; iw=360; ih=203 if wide else 480; cellh=ih+78
    for j in range(0,len(rs),per):
        group=rs[j:j+per]; nr=math.ceil(len(group)/cols)
        out=Image.new('RGB',(cols*(iw+20)+20, nr*cellh+116),'#f4f3ef'); dr=ImageDraw.Draw(out)
        dr.text((20,12),label,fill='#171a20',font=font(28))
        dr.text((20,56), '原图等比缩小；竖版按主页3:4裁切。编号仅用于本次核对。',fill='#545a63',font=font(19))
        for k,r in enumerate(group):
            x=20+(k%cols)*(iw+20); y=105+(k//cols)*cellh
            source=ROOT/r['wide' if wide else 'image']
            im=Image.open(source).convert('RGB')
            if not wide: im=im.crop((0,240,1080,1680))
            im.thumbnail((iw,ih),Image.Resampling.LANCZOS)
            out.paste(im,(x+(iw-im.width)//2,y))
            dr.text((x,y+ih+4),f"{j+k+1:02d}  {r['date']}  {r['cover'].get('layout','poster')}",fill='#24262c',font=font(19))
            title=r['cover'].get('title','').replace('*','').replace('\n',' / ')
            dr.text((x,y+ih+33),title,fill='#24262c',font=font(17))
        out.save(OUT/f'{basename}-{j//per+1}.jpg', quality=93)

past=[r for r in rows if r['image'] and r['date']<=TODAY]
future=[r for r in rows if r['image'] and r['date']>TODAY]
wall(past,'截至10月24日：本机现存封面复核（不代表已发布）','past')
wall(future,'未来日期样张：另列，不计入截至今日封面','future')
wall(past,'截至10月24日：横版封面复核','wide',wide=True)
print(json.dumps({'records':len(rows),'with_cover_copy':sum(bool(r['cover'].get('title')) for r in rows),
                  'existing_png':len(past)+len(future),'through_today':len(past),'future':len(future)},ensure_ascii=False))
