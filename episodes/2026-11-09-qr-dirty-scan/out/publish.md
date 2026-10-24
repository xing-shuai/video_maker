# 同样大一块油渍，落在二维码中间能扫，落在角上常常就不行

成片：`同样大一块油渍，落在二维码中间能扫，落在角上常常就不行.mp4`（竖屏 1080×1920，约 70 秒）
封面：放大镜版式（lens），红字“二维码脏了一块”，黑条大字“为啥还能扫？”，红标签“沾了红油”，放大镜里是一张中间沾了一滴红油的二维码。封面图：`封面.png`

## 文案

火锅吃到一半想加菜，桌角的码溅上了一滴红油，你拿纸巾擦了两下还是糊的，结果手机一对，照样点开了菜单。可隔壁桌那张，油点明明一样大，怎么对都没反应。差别不在油多油少，在油落在哪儿。片里把一张真的二维码按字节拆开：有一大半格子根本不装内容，是专门留着“补洞”的。片里没说的一点：二维码是 1994 年日本电装公司（DENSO WAVE）发布的，名字里的 QR 是 Quick Response，“快速响应”，最早大量用在汽车厂的生产看板上。你扫码时遇到过最离谱的“这也能扫出来”是什么样的？

00:00 一样大的油点
00:09 格子里存了啥
00:40 坏在角上
01:04 下次先擦三个角

旁白为 AI 合成语音；画面为代码绘制的示意动画（片中的二维码是真码：2 版、H 级纠错）。

## 标签

#二维码 #扫码 #纠错码 #扫码点餐 #火锅 #数码科普 #冷知识 #动画科普 #看完智商加一

## 备选标题

- 二维码里有一大半格子不装内容，专门留着补洞
- 扫不出来的二维码，先擦三个角上的方块

## 资料来源

- DENSO WAVE（二维码发明方）QRcode.com：Error correction feature — https://www.qrcode.com/en/about/error_correction.html
- DENSO WAVE QRcode.com：History of QR Code — https://www.qrcode.com/en/history/
- Wikipedia：QR code — https://en.wikipedia.org/wiki/QR_code
- Wikipedia：Reed–Solomon error correction — https://en.wikipedia.org/wiki/Reed%E2%80%93Solomon_error_correction
- ISO/IEC 18004:2015 QR Code bar code symbology specification — https://www.iso.org/standard/62021.html

## 片里没讲完的

- 片里的“一大半是纠错码”只对 H 级的码成立。四档纠错等级 L / M / Q / H 大约能恢复 7% / 15% / 25% / 30% 的字节；日常最常用的是 M 级（QRcode.com）。纠错码多了，同样大小的码能装的内容就少。
- 纠错码叫里德-所罗门码（Reed–Solomon），把数据看成一条多项式曲线上的点再多存几个点；同一种码也用在 CD、卫星通信里（QRcode.com）。
- 大一点的码会把字节分成好几组、交错着铺开，一块集中的污渍分摊到每一组里只坏几个，更容易补回来（Wikipedia：QR code）。
- 中间印着 logo 的码，是故意让 logo 盖住一部分格子、靠纠错码补回来，所以它们留给真污渍的余量就少了（Wikipedia：QR code）。
- “盖住一个定位方块就扫不出”是常见情况，不是绝对：有的扫码软件能靠剩下两个方块去猜，能不能扫出来因软件而异（Wikipedia：QR code）。
- 片里数的“沾到几个字节”是污渍盖到的字节数；油下面原本就是黑格的那几格不会读错，所以实际坏掉的只会更少。

## 置顶评论

我见过最离谱的：一个码被撕掉了将近四分之一，居然一扫就出。你们遇到过吗？
