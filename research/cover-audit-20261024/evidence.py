from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent
FONT='/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'
def f(n): return ImageFont.truetype(FONT,n)
cases=[
 ('2026-10-13-osmanthus-cool',False,'缺对象','什么长好了？什么憋到现在？','桂花只在小贴纸里'),
 ('2026-10-20-bread-fridge-staling',False,'缺条件','冷藏，是这期不能省的条件','主标题和画面都没交代冰箱'),
 ('2026-10-24-chestnut-pop',False,'缺对象＋条件','不是没人碰，是加热未划口','“自己炸了”容易丢失场景'),
 ('2026-10-10-persimmon-astringent',False,'比喻替代现象','先认出柿子，再翻译“砂纸”','不如直接让人知道在问涩味'),
 ('2026-10-21-newborn-sneeze',True,'误区像结论 · 横版','感冒了','“不一定”在角标，主句无问号'),
 ('2026-10-19-poop-after-feed',True,'误区像结论 · 横版','刚吃就拉 / 白吃了','竖版有?!，横版疑问标点丢失'),
 ('2026-10-23-sleep-smile',False,'场面清楚，问题偏弱','知道宝宝笑了，不知道问什么','“是在做梦吗”藏在小贴纸'),
 ('2026-10-22-recorded-voice',False,'较清楚的对照','对象：自己的录音','反常：听起来像别人'),
 ('2026-10-23-dish-oil',False,'较清楚的对照','对象：盘子和油','疑问：洗净以后油去了哪里'),
]
iw=360; ih=480; step=638; cols=3
im=Image.new('RGB',(1160,3*step+142),'#f4f3ef'); dr=ImageDraw.Draw(im)
dr.text((20,12),'往期封面：字读得清，不等于意思讲得清',font=f(33),fill='#171a20')
dr.text((20,62),'9个实际样例 · 图片未改字 · 两张注明横版 · 编辑判断，非点击数据',font=f(21),fill='#565c66')
for i,(id,wide,kind,a,b) in enumerate(cases):
 x=20+(i%3)*380;y=120+(i//3)*step
 dr.text((x,y),kind,font=f(23),fill='#202731')
 source=ROOT/'episodes'/id/'out'/('封面-横版.png' if wide else '封面.png')
 pic=Image.open(source).convert('RGB')
 if wide:
  pic.thumbnail((iw,203),Image.Resampling.LANCZOS);im.paste(pic,(x,y+52))
  dr.text((x+6,y+308),'横版大字实际为：',font=f(23),fill='#606773')
  dr.text((x+6,y+353),a,font=f(27),fill='#202731')
 else:
  pic=pic.crop((0,240,1080,1680)).resize((iw,ih),Image.Resampling.LANCZOS);im.paste(pic,(x,y+40))
 dr.text((x,y+531),a if not wide else '提问被排成了陈述',font=f(21),fill='#202731')
 dr.text((x,y+566),b,font=f(19),fill='#505760')
 dr.text((x,y+600),id[:10],font=f(17),fill='#626971')
im.save(OUT/'往期封面-问题实例.jpg',quality=94)
