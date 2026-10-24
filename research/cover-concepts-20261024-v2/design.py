"""Six isolated cover concepts. Pillow + Cairo only; no engine/episode/browser writes."""
from pathlib import Path
from io import BytesIO
import json, math, random
import cairo
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

OUT = Path(__file__).resolve().parent
W, H = 1080, 1920
FONT = '/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'
FONT_REG = '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
INK = '#12263b'
WHITE = '#fffbea'
YELLOW = '#ffec37'
RNG = random.Random(324)

def f(size, bold=True):
    return ImageFont.truetype(FONT if bold else FONT_REG, int(size), index=2)

def text(im, s, x, y, size=100, color=WHITE, anchor='lt', stroke=0, stroke_color=INK, max_width=None, bold=True):
    size = int(size)
    while max_width and ImageDraw.Draw(im).textlength(s, font=f(size, bold)) > max_width:
        size -= 1
    ImageDraw.Draw(im).text((x,y), s, font=f(size,bold), fill=color, anchor=anchor,
                            stroke_width=stroke, stroke_fill=stroke_color)
    return size

def pill(im, label, xy, size=36, bg=INK, fg=WHITE, pad=(28,15), radius=15):
    d = ImageDraw.Draw(im)
    width = d.textlength(label, font=f(size))+pad[0]*2
    height = size+pad[1]*2+6
    x,y=xy
    d.rounded_rectangle((x,y,x+width,y+height), radius, fill=bg)
    text(im,label,x+pad[0],y+pad[1],size,fg)

def base(color, accent=None, center=(.7,.6)):
    if accent is None:
        return Image.new('RGBA',(W,H),color)
    def rgb(h): return np.array(ImageColor_getrgb(h),dtype=float)
    c0,c1=rgb(color),rgb(accent)
    yy,xx=np.mgrid[0:H,0:W]
    t=np.clip(np.sqrt(((xx-W*center[0])/W)**2+((yy-H*center[1])/H)**2)*1.45,0,1)[...,None]
    ar=np.uint8(c1*(1-t)+c0*t)
    return Image.fromarray(ar,'RGB').convert('RGBA')

def ImageColor_getrgb(s):
    from PIL import ImageColor
    return ImageColor.getrgb(s)

def brand(im, fg=WHITE):
    text(im,'看完智商+1',70,132,35,fg)
    d=ImageDraw.Draw(im)
    d.line((72,194,260,194),fill=fg,width=3)

def footer(im, num, fg=WHITE):
    text(im,f'DESIGN STUDY / {num:02d}',70,1774,24,fg,bold=False)
    text(im,'构图概念 · 非实测',1010,1780,23,fg,anchor='rt',bold=False)

def cairopng(fn, width=1000, height=1200, scale=1.6):
    surf=cairo.ImageSurface(cairo.FORMAT_ARGB32,int(width*scale),int(height*scale))
    c=cairo.Context(surf); c.scale(scale,scale); fn(c)
    bio=BytesIO();surf.write_to_png(bio);bio.seek(0)
    return Image.open(bio).convert('RGBA')

def source(c,col):
    if isinstance(col,str):
        h=col.lstrip('#');vals=tuple(int(h[i:i+2],16)/255 for i in (0,2,4))
        c.set_source_rgb(*vals)
    else:c.set_source_rgba(*col)

def path(c,cmd):
    c.new_path()
    for a in cmd:
        op,*p=a
        if op=='M':c.move_to(*p)
        elif op=='L':c.line_to(*p)
        elif op=='C':c.curve_to(*p)
        elif op=='Z':c.close_path()

def ellipse(c,x,y,rx,ry,fill,edge=None,sw=5):
    c.save();c.translate(x,y);c.scale(rx,ry);c.arc(0,0,1,0,math.tau);c.restore()
    source(c,fill)
    if edge:c.fill_preserve();source(c,edge);c.set_line_width(sw);c.stroke()
    else:c.fill()

def rounded(c,x,y,w,h,r,fill,edge=None,sw=5):
    c.new_path()
    c.arc(x+w-r,y+r,r,-math.pi/2,0);c.arc(x+w-r,y+h-r,r,0,math.pi/2)
    c.arc(x+r,y+h-r,r,math.pi/2,math.pi);c.arc(x+r,y+r,r,math.pi,math.pi*1.5);c.close_path()
    source(c,fill)
    if edge:c.fill_preserve();source(c,edge);c.set_line_width(sw);c.stroke()
    else:c.fill()

BODY=[('M',382,405),('L',382,498),('C',382,550,286,572,281,645),('L',255,1030),
      ('C',252,1090,280,1115,340,1115),('L',636,1115),('C',698,1115,723,1087,718,1030),
      ('L',692,645),('C',688,572,590,548,590,498),('L',590,405),('Z',)]
FOAM=[('M',405,416),('C',411,323,359,279,324,250),('C',281,219,284,157,331,151),
      ('C',315,100,383,69,416,112),('C',437,48,512,52,531,112),
      ('C',573,73,629,104,618,155),('C',682,145,714,203,672,247),
      ('C',627,274,568,319,565,416),('Z',)]

def bottle(opened=True):
    def paint(c):
        c.set_line_join(cairo.LINE_JOIN_ROUND);c.set_line_cap(cairo.LINE_CAP_ROUND)
        path(c,BODY);c.save();c.clip()
        g=cairo.LinearGradient(255,0,720,0)
        for t,co in [(0,'#4fae9d'),(.18,'#d5ffef'),(.46,'#9be4c8'),(.78,'#58c2aa'),(1,'#2b9988')]:
            r,gc,b=ImageColor_getrgb(co);g.add_color_stop_rgb(t,r/255,gc/255,b/255)
        c.set_source(g);c.paint()
        l=cairo.LinearGradient(255,0,720,0)
        for t,co in [(0,'#e75d12'),(.28,'#ffaf32'),(.58,'#ffc258'),(1,'#d85114')]:
            r,gc,b=ImageColor_getrgb(co);l.add_color_stop_rgb(t,r/255,gc/255,b/255)
        c.rectangle(240,688,500,470);c.set_source(l);c.fill()
        ellipse(c,486,689,215,32,'#ffe1a1')
        for i in range(34):
            x=300+(i*73%360);y=730+(i*67%335);r=3+i%4*2
            ellipse(c,x,y,r,r,(1,.97,.76,.65))
        rounded(c,306,586,32,453,16,(1,1,1,.55))
        rounded(c,346,590,9,150,4,(1,1,1,.6))
        c.restore();path(c,BODY);source(c,INK);c.set_line_width(10);c.stroke()
        # One real-world object word, not a scientific explanation.
        rounded(c,276,794,427,190,25,'#073c59',INK,7)
        for y in (402,421,440):rounded(c,374,y,224,15,6,'#d8ffea',INK,3)
        if opened:
            path(c,FOAM);source(c,'#fff7d9');c.fill_preserve();source(c,INK);c.set_line_width(9);c.stroke()
            for x,y,r in [(352,183,29),(410,150,33),(482,133,38),(558,165,33),(630,207,31),(408,245,27),(476,280,24),(529,229,30)]:
                ellipse(c,x,y,r,r,'#ffffff')
            for x,y,r in [(383,225,9),(446,354,13),(550,199,10),(489,188,8),(433,297,9)]:
                ellipse(c,x,y,r,r,'#c9eada')
            c.save();c.translate(778,298);c.rotate(.45)
            rounded(c,-80,-32,160,65,14,'#168c72',INK,8)
            ellipse(c,0,-32,80,25,'#88f1bf',INK,7);c.restore()
            for x,y,r in [(238,287,16),(203,418,12),(782,474,21),(702,120,13),(277,85,10)]:
                ellipse(c,x,y,r,r*1.5,'#ebfff6',INK,5)
        else:
            rounded(c,372,360,228,69,15,'#168c72',INK,8)
            ellipse(c,486,361,112,27,'#88f1bf',INK,7)
            for x in range(393,589,24):
                c.move_to(x,375);c.line_to(x,413);source(c,'#08785b');c.set_line_width(4);c.stroke()
    im=cairopng(paint)
    text(im,'汽水',int(488*1.6),int(879*1.6),124*1.6,'#ffffff',anchor='mm')
    return im.crop(im.getbbox())

SPRITE=bottle(True)
CLOSED=bottle(False)
SPRITE.save(OUT/'asset-bottle-open.png')
CLOSED.save(OUT/'asset-bottle-closed.png')

def place(im, sprite, center, height, angle=0, shadow=True, outline=0):
    s=sprite.resize((int(sprite.width*height/sprite.height),int(height)),Image.Resampling.LANCZOS)
    if outline:
        alpha=s.getchannel('A')
        alpha=alpha.filter(ImageFilter.MaxFilter(int(outline)*2+1))
        under=Image.new('RGBA',s.size,'#fffbea');under.putalpha(alpha)
        under.alpha_composite(s);s=under
    if angle:s=s.rotate(angle,Image.Resampling.BICUBIC,expand=True)
    x=int(center[0]-s.width/2);y=int(center[1]-s.height/2)
    if shadow:
        sh=Image.new('RGBA',s.size,(0,0,0,0));sh.putalpha(s.getchannel('A').point(lambda v:int(v*.23)))
        bg=Image.new('RGBA',im.size);bg.alpha_composite(sh,(x+8,y+18))
        im.alpha_composite(bg.filter(ImageFilter.GaussianBlur(13)))
    im.alpha_composite(s,(x,y))


def concept10():
    im=base('#142e69');d=ImageDraw.Draw(im)
    d.polygon([(1080,600),(1080,1920),(0,1920),(0,1390)],fill='#ff6537')
    d.line([(0,1390),(1080,600)],fill='#fffbea',width=14)
    brand(im)
    text(im,'同样开盖',70,290,175,WHITE,max_width=940)
    pill(im,'这瓶喷了',(68,502),170,YELLOW,INK,pad=(26,10),radius=3)
    # Two states of the same everyday object, presented as a schematic contrast.
    place(im,CLOSED,(260,1240),750,angle=6,shadow=True)
    place(im,SPRITE,(750,1180),930,angle=-5,shadow=True)
    pill(im,'平静',(116,1577),46,'#142e69',WHITE)
    pill(im,'喷涌',(695,1577),46,WHITE,INK)
    footer(im,10)
    return im


def concept11():
    im=base('#d7f72a');d=ImageDraw.Draw(im)
    brand(im,INK)
    text(im,'一开盖',70,287,185,INK)
    text(im,'冲出来了',70,492,155,INK,max_width=945)
    frame=Image.new('RGBA',im.size)
    fd=ImageDraw.Draw(frame)
    fd.rounded_rectangle((180,812,951,1649),22,fill='#75920b')
    fd.rounded_rectangle((144,778,915,1615),22,fill='#12263b')
    fd.rounded_rectangle((167,801,892,1592),6,fill='#f9fbeb')
    fd.polygon([(167,1200),(892,943),(892,1592),(167,1592)],fill='#e2ebdd')
    im.alpha_composite(frame)
    place(im,SPRITE,(550,1160),970,angle=-6,shadow=True)
    # A foreground rail separates the interior picture from the escaped foam.
    d=ImageDraw.Draw(im)
    d.line((167,1592,444,1592),fill=INK,width=23)
    d.line((822,1592,892,1592),fill=INK,width=23)
    footer(im,11,INK)
    return im


def concept12():
    im=base('#6520d5','#a31ae0',center=(.8,.6));d=ImageDraw.Draw(im)
    d.polygon([(0,0),(1080,0),(1080,647),(945,699),(1005,715),(870,764),(929,789),(789,824),(842,848),
               (711,886),(757,911),(618,960),(658,985),(510,1028),(558,1057),(414,1093),(455,1119),
               (318,1159),(357,1188),(209,1239),(246,1262),(103,1313),(148,1337),(0,1399)],fill='#ffed3d')
    # The bright tooth edge is an intentionally graphic torn-paper treatment.
    edge=[(1080,648),(945,699),(1005,715),(870,764),(929,789),(789,824),(842,848),(711,886),(757,911),
          (618,960),(658,985),(510,1028),(558,1057),(414,1093),(455,1119),(318,1159),(357,1188),
          (209,1239),(246,1262),(103,1313),(148,1337),(0,1399)]
    d.line(edge,fill='#fffbea',width=14,joint='curve')
    brand(im,INK)
    text(im,'同样开盖',70,294,176,INK,max_width=940)
    text(im,'这瓶',70,535,205,INK)
    text(im,'喷了',70,757,235,INK)
    place(im,SPRITE,(727,1195),950,angle=-10,shadow=True)
    footer(im,12)
    return im


def concept13():
    im=base('#0032b9','#087fff',center=(.45,.65));brand(im)
    text(im,'刚拧开',70,285,175,WHITE)
    text(im,'就喷了',70,484,222,YELLOW)
    # Purpose-built macro view; still a bottle, not a microscopic mechanism.
    def macro(c):
        # Broad shoulders continue below the frame.
        body=[('M',373,1200),('L',373,1353),('C',371,1450,179,1479,128,1620),('L',85,1920),
              ('L',1012,1920),('L',970,1620),('C',918,1477,707,1450,707,1353),('L',707,1200),('Z',)]
        path(c,body);c.save();c.clip()
        g=cairo.LinearGradient(90,0,1010,0)
        for t,co in [(0,'#52af96'),(.18,'#d9fff1'),(.47,'#93e2bb'),(.8,'#52b98d'),(1,'#268d7d')]:
            r,gc,b=ImageColor_getrgb(co);g.add_color_stop_rgb(t,r/255,gc/255,b/255)
        c.set_source(g);c.paint();source(c,'#ffb034');c.rectangle(80,1560,940,400);c.fill()
        ellipse(c,545,1560,440,35,'#ffe2a7')
        rounded(c,213,1490,41,400,20,(1,1,1,.4))
        c.restore();path(c,body);source(c,INK);c.set_line_width(12);c.stroke()
        rounded(c,173,1680,745,230,35,'#073c59',INK,7)
        # Neck rim, enlarged enough to show the opening action.
        for y in (1210,1240,1270):rounded(c,358,y,363,22,8,'#dbffec',INK,5)
        plume=[('M',397,1230),('C',412,1096,324,1037,281,971),('C',229,913,248,835,316,830),
               ('C',305,749,400,718,445,785),('C',474,699,578,720,587,789),
               ('C',649,740,731,789,707,853),('C',806,836,836,930,773,981),
               ('C',697,1023,663,1099,681,1230),('Z',)]
        path(c,plume);source(c,'#fff6d9');c.fill_preserve();source(c,INK);c.set_line_width(11);c.stroke()
        for x,y,r in [(323,871,42),(410,821,44),(514,801,48),(622,849,43),(713,923,45),(401,969,38),(530,1016,34),(584,928,39)]:
            ellipse(c,x,y,r,r,'#fffefa')
        for x,y,r in [(430,1045,12),(555,1119,18),(488,918,14),(637,963,12)]:ellipse(c,x,y,r,r,'#c9eada')
        c.save();c.translate(890,1031);c.rotate(.5)
        rounded(c,-132,-42,264,94,20,'#168c72',INK,10)
        ellipse(c,0,-42,132,40,'#88f1bf',INK,9);c.restore()
        for x,y,r in [(177,1082,22),(162,838,14),(887,762,15),(842,1280,19)]:
            ellipse(c,x,y,r,r*1.5,'#e9fff3',INK,7)
    im.alpha_composite(cairopng(macro,1080,1920,1))
    # A label remains visible in the tall poster, while crop tests retain the neck.
    text(im,'汽水',540,1753,146,WHITE,anchor='mm')
    footer(im,13)
    return im


def concept14():
    im=base('#007b79','#0ab4a0',center=(.52,.63));d=ImageDraw.Draw(im)
    # A restrained countertop cue places the viewer in a scene, not a studio.
    d.polygon([(0,1480),(1080,1370),(1080,1920),(0,1920)],fill='#004d58')
    d.line([(0,1480),(1080,1370)],fill='#51c3ab',width=6)
    for x in (-240,300,840):d.line([(x,1480),(x+180,1920)],fill='#096773',width=3)
    brand(im)
    text(im,'刚拧开',70,290,174,WHITE)
    text(im,'喷我一手',70,500,190,YELLOW,max_width=940)
    def backhand(c):
        # Forearm and palm behind the bottle, anatomically schematic.
        p=[('M',1080,1920),('L',695,1920),('L',627,1716),('C',553,1670,421,1598,404,1496),
           ('C',382,1399,414,1299,455,1244),('C',505,1176,582,1193,650,1215),
           ('C',740,1171,836,1194,870,1265),('C',918,1353,891,1457,901,1554),('L',1080,1780),('Z',)]
        path(c,p);source(c,'#ed936c');c.fill_preserve();source(c,INK);c.set_line_width(8);c.stroke()
        p2=[('M',853,1576),('C',862,1700,899,1805,984,1920),('L',1080,1920),('L',1080,1780),('Z',)]
        path(c,p2);source(c,'#d77359');c.fill()
    im.alpha_composite(cairopng(backhand,1080,1920,1))
    place(im,SPRITE,(545,1170),1050,angle=10,shadow=True)
    def frontfingers(c):
        # Thumb hugs the near edge, fingers curl around the other side.
        thumb=[('M',458,1567),('C',407,1523,376,1458,368,1384),('L',353,1270),
               ('C',348,1223,384,1207,407,1246),('C',434,1291,441,1352,472,1402),
               ('C',502,1455,508,1522,458,1567),('Z',)]
        path(c,thumb);source(c,'#ffc09a');c.fill_preserve();source(c,INK);c.set_line_width(7);c.stroke()
        for j,(x,y,ww) in enumerate([(699,1305,125),(702,1377,135),(701,1449,123)]):
            c.save();c.translate(x,y);c.rotate(-.16)
            rounded(c,0,0,ww,65,29,'#ffc09a',INK,6)
            rounded(c,14,11,28,38,13,'#f8d5bc',None);c.restore()
    im.alpha_composite(cairopng(frontfingers,1080,1920,1))
    # Small splashes complete the implied first-person moment.
    d=ImageDraw.Draw(im)
    for x,y,rx in [(842,1198,15),(909,1310,9),(469,1167,12)]:
        d.ellipse((x-rx,y-rx*1.5,x+rx,y+rx*1.5),fill='#e5fff3',outline=INK,width=4)
    footer(im,14)
    return im


def concept15():
    im=base('#381076','#6c19b9',center=(.7,.55));brand(im)
    d=ImageDraw.Draw(im)
    d.ellipse((273,691,1294,1712),fill='#ff6239')
    text(im,'一开盖',64,340,270,WHITE,max_width=950)
    # The foam overlaps only the tail of the last glyph, leaving its shape readable.
    place(im,SPRITE,(690,1090),1130,angle=-10,shadow=True)
    # The larger hook is in front, while the large subject stays behind it.
    layer=Image.new('RGBA',im.size)
    text(layer,'就喷了',64,1375,290,YELLOW,stroke=9,stroke_color='#381076',max_width=950)
    im.alpha_composite(layer)
    footer(im,15)
    return im

CONCEPTS=[
    (10,'斜切对照','两种状态放一起，反差不用解释','适合：同物不同条件、前后状态',concept10),
    (11,'冲出画框','主体越过边界，让动作有冲击','适合：喷涌、弹出、飞溅、破裂',concept11),
    (12,'撕纸揭幕','斜向撕口，把观众带进现场','适合：拆开、揭开、藏着的异常',concept12),
    (13,'瓶口特写','把“出事的位置”放到眼前','适合：肉眼可辨的关键局部',concept13),
    (14,'第一视角','手进入画面，这事发生在我身上','适合：伸手操作、日常亲历',concept14),
    (15,'字物交错','字在后、主体居中、钩子在前','适合：轮廓清楚、动作鲜明的主角',concept15),
]

def save_contact(items):
    # 3:4 is the profile-grid crop (y=240..1680), not a squashed portrait.
    cw,ch=540,720
    margin,gap,top,cellh=58,40,245,880
    out=Image.new('RGB',(1816,2145),'#f1f3f7')
    text(out,'再加 6 种，不只是换颜色',58,56,62,INK)
    text(out,'同一汽水主题 · 新构图概念 · 主页 3:4 裁切预览',60,143,31,'#42566e',bold=False)
    text(out,'编号接续前一组 01—09；均为绘制示意，不是实物实验。',60,191,25,'#556a82',bold=False)
    for i,(meta,im) in enumerate(items):
        num,name,tag,use,_=meta
        x=margin+(i%3)*(cw+gap);y=top+(i//3)*cellh
        crop=im.crop((0,240,1080,1680)).convert('RGB').resize((cw,ch),Image.Resampling.LANCZOS)
        out.paste(crop,(x,y))
        text(out,f'{num:02d}  {name}',x,y+741,37,INK)
        text(out,tag,x,y+796,25,'#42566e',bold=False,max_width=cw)
        text(out,use,x,y+838,23,'#556a82',bold=False,max_width=cw)
    d=ImageDraw.Draw(out);d.line((60,2026,1754,2026),fill='#bcc8d5',width=2)
    text(out,'这是待挑选的设计稿，尚未加入 engine/cover.js，也没有修改任何一期内容。',60,2051,28,INK,bold=False)
    out.save(OUT/'新增6种封面-构图对照.png',optimize=True)


def save_pdf(items):
    pages=[]
    for meta,im in items:
        num,name,tag,use,_=meta
        page=Image.new('RGB',(1400,2180),'#f1f3f7')
        text(page,f'{num:02d}  {name}',80,50,61,INK)
        text(page,tag,80,130,32,'#42566e',bold=False)
        page.paste(im.convert('RGB'),(160,215))
        text(page,'概念样张 / 非实测 / 未加入生产模板',80,2144,26,'#42566e',bold=False)
        pages.append(page)
    pages[0].save(OUT/'新增6种封面-完整竖版.pdf','PDF',save_all=True,append_images=pages[1:],resolution=130)


def main():
    items=[];manifest=[]
    for meta in CONCEPTS:
        n,name,tag,use,fn=meta
        im=fn()
        filename=f'{n:02d}-{name}.png'
        im.save(OUT/filename,optimize=True)
        items.append((meta,im))
        manifest.append({'number':n,'name':name,'concept':tag,'use':use,'file':filename,'size':[W,H],
                         'safe_crop':[0,240,1080,1680],'status':'concept-only'})
        print('saved',filename,flush=True)
    save_contact(items);save_pdf(items)
    # Small filmstrip is deliberately tested at thumbnail size.
    thumb=Image.new('RGB',(1128,402),'#f1f3f7')
    for i,(meta,im) in enumerate(items):
        tile=im.crop((0,240,1080,1680)).convert('RGB').resize((168,224),Image.Resampling.LANCZOS)
        thumb.paste(tile,(20+i*185,80))
        text(thumb,str(meta[0]),20+i*185,322,26,INK)
    text(thumb,'信息流大小检查 · 168×224 px',20,20,28,INK)
    thumb.save(OUT/'缩略图检查.png')
    (OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
    print('DONE',OUT,flush=True)

if __name__=='__main__':main()
