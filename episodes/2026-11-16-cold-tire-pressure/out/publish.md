# 一降温胎压灯就亮，多半不是轮胎漏气了

成片：`out/一降温胎压灯就亮，多半不是轮胎漏气了.mp4`（竖屏 1080×2160，80.47 秒，H.264/AAC，30fps）
封面：`out/封面.png`（竖屏自绘海报，outline 样式，「一降温就报警 / *胎压为啥低了*？」）

## 文案

昨晚停车还好好的，早上降温刚打火，胎压灯突然亮了，其实多半不是扎了钉子。轮胎容积几乎固定，气温每降 10℃，胎内空气分子运动变慢，胎压就会跟着掉大约 0.1 bar；叠加平时从橡胶缓慢渗掉的一点气，刚好踩过报警线。先看四轮读数：四条接近一起掉多半只是冷缩；开几公里灯灭也只是滚热暂时膨胀，等车停凉再照驾驶位门框贴纸补气才准。你这几天车上的胎压灯亮过吗？

00:00 一打火胎压灯怎么亮了？
00:08 空气变冷，胎压怎么掉的
00:37 先看四轮是不是一起掉
00:43 单轮低、灭灯了、怎么补气
01:12 凉透了照门框补足气

旁白为 AI 合成语音；画面为代码绘制的示意动画与公开授权素材。

## 标签

#每日一问 #科普 #胎压报警 #降温 #汽车保养 #冷胎压 #热胀冷缩 #冬季用车 #交通安全 #生活物理

## 备选标题

1. 降温后胎压灯亮了，先看四条胎是不是一起掉
2. 开几公里胎压灯自己灭了，为什么第二天还亮？

## 资料来源

- GB 26149-2017《乘用车轮胎气压监测系统的性能要求和试验方法》（3.2 冷胎压标注于驾驶室车门 B 柱/油箱盖/手册；3.3 欠压定义为 ≤ 推荐冷胎压 Prec 的 75%；5.2.6 黄色报警灯）：https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D820DAD3A7E05397BE0A0AB82A
- Tire Rack: How Does Temperature Change Affect Tire Air Pressure?（每 10°F ≈ 5.6°C 胎压变化约 1 psi，即每 10°C 约 0.12 bar；每月自然渗透约 1 psi；按门框冷胎压充气）：https://www.tirerack.com/upgrade-garage/how-does-temperature-change-affect-tire-air-pressure
- Consumer Reports: Tire Pressure Warning Light Came On — What to Do（行驶升温灭灯不等于胎压正常，须冷车按门框铭牌补气）：https://www.consumerreports.org/cars/car-safety/tire-pressure-warning-light-just-came-on-what-to-do-a4533815120/
- 中央气象台 2026-11-16：中东部将有大范围大风降温和雨雪天气（大部降温 6–10℃，局地 12℃ 以上）：https://www.cma.gov.cn/2011xwzx/2011xqxxw/2011xzytq/202611/t20261116_8143263.html

## 素材来源

- `tpms`：Chevy Cruze TPMS display.jpg — WillisMoon · CC BY 4.0 · Wikimedia Commons · https://commons.wikimedia.org/wiki/File:Chevy_Cruze_TPMS_display.jpg
- `check_tire`：Ensure that your tires have proper pressure (52945591556).jpg — Oregon Department of Transportation · CC BY 2.0 · Wikimedia Commons · https://commons.wikimedia.org/wiki/File:Ensure_that_your_tires_have_proper_pressure_(52945591556).jpg

## 片里没讲完的

- 什么是“冷胎”：停车至少 3 小时以上，或只低速行驶了不到 1–2 公里、还没在太阳暴晒下升温时的状态；跑热后胎压一般会比冷态高出约 0.2–0.3 bar，不能按热胎读数去放气（[Tire Rack](https://www.tirerack.com/upgrade-garage/how-does-temperature-change-affect-tire-air-pressure) / [Consumer Reports](https://www.consumerreports.org/cars/car-safety/tire-pressure-warning-light-just-came-on-what-to-do-a4533815120/)）。
- 充氮气能不能避免冬天亮灯：不能。氮气同样遵循气体热胀冷缩规律，降温照样约每 10°F 掉 1 psi；它主要优点是干燥、透过橡胶渗漏速度比空气慢大约三分之一（[Tire Rack](https://www.tirerack.com/upgrade-garage/should-i-use-nitrogen-in-tires)）。
- 为什么有的车只亮灯不显示四个数字：直接式 TPMS 轮内有气压传感器能报各轮数值（I 类），部分间接式系统只靠轮速差监测单轮半径变小，四轮同步冷缩时反而可能不报警，所以入冬仍建议每月手动测一次冷胎压（[GB 26149-2017](https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D820DAD3A7E05397BE0A0AB82A) / [Consumer Reports](https://www.consumerreports.org/cars/car-safety/tire-pressure-warning-light-just-came-on-what-to-do-a4533815120/)）。
- 找不到门框贴纸还能看哪：部分车型贴在油箱盖内侧、副驾手套箱或直接印在用户手册里；一般家用轿车常见推荐冷胎压在 2.2–2.5 bar 之间，以自己车上铭牌为准（[GB 26149-2017 3.2 注](https://std.samr.gov.cn/gb/search/gbDetailed?id=71F772D820DAD3A7E05397BE0A0AB82A)）。

## 置顶评论

昨晚我家车也是一早亮了胎压黄灯，四条胎全掉到 2.1 左右。你们降温后胎压一般掉多少，最后发现是冷缩还是扎钉？

## 制作验收

- 选题：2026-11-16 中央气象台发布中东部大范围强降温（6–17℃），早起开车亮胎压灯为当季高频日常困惑；127 期往期查重无轮胎/胎压/气体压强选题。候选“窗户结水”（与 10-05 露水期重合）、“凉土豆热量”（与 10-20 面包淀粉回生重合且 11-26 刚做土豆）、“茶叶蛋不剥皮”（物理过程较薄）、“机洗羽绒服”（11-25 刚做绒子且边界易分叉）均已淘汰。独立选题复核（`0142a6ac`）收窄通过。
- 核心问答与首次兑现：第 3 句（9.0s，`scene 1 hero cue 0`）直接点出“四条胎一起微降，多半是胎里的空气冷缩了，算不上漏气”，随后第 4–8 句在密封轮胎剖面中用分子撞击变轻变少 + 温度计/压力表联动 + 橡胶慢渗越线兑现完整因果。
- 参数：`look: blueprint`、`art: line`、`theme: ocean`（蓝图纸白线配琥珀黄报警灯与冰蓝冷缩对比最清晰）；`mood: curious`、`music.groove: breakbeat`、`score: mood=curious groove=breakbeat bpm=101 key=+1 lead=marimba pad=glass arp=bounce comp=guitar`；固定音色 `breeze-casual-f2-b-experimental`；`format: portrait`（1080×2160）；`transition: mix`、`structure: line`、`signoff: false`。
- 骨架与比例：`title(cold/moment, showTitle: false)` → `hero(molecules)` → `photo(tpms, framed)` → `hero(coldcheck)` → `statement(moment)`。`timeline.mjs`：总长 80.47s（目标 75s，+7.3%），`hero 71% / visual 90% / text-only 0%`，无 `fallback`，无 `TEXT HEAVY`，最大单帧 43 字。
- 3D 与素材：未用 3D（二维轮胎剖面与仪表读数即可清晰表达空气分子撞壁与四轮数值对照）。使用 2 张 Wikimedia Commons 公开授权素材（`tpms` CC BY 4.0、`check_tire` CC BY 2.0），Pexels 因无 key 跳过。
- 回听（`tools/remote.sh listen`，small 模型）：`LISTEN: 0 line(s) differ, 1 maybe, of 15 (6 clip(s) in 11s, model small)`。仅 `s4c0` 出现同音近字 `maybe`（“亮胎”→“让它”，原句“一降温就亮胎压灯，多半是冷缩在提醒：凉透了照门框补足气就行。”）。**请重点听**：`s4c0` 末尾“亮胎压灯”发音及全片“0.1 bar（零点一巴）”“七成五/四分之一”数字与停顿。
- 独立文案审稿与盲评：
  - 文案两轮独立复述审稿（`c7029843`、`bf9b2b7b`）：第 1 轮砍掉多余数字“0.15 bar”、拆开慢渗与报警阈值过渡、删去“变稀”省主语并调整第 10–13 句衔接；第 2 轮理顺“平时慢渗→降温叠加→低约四分之一报警”与“弯折→发热→费油伤胎”，消除“底数”指代模糊。
  - 图包盲评（`subagent_general` 多模态 `27cf9d78`；`subagent_explore` 无读图能力已弃用）：封面 a–d 全部正确认读且无误导；按 e–k 意见实改 5 处——① `HERO.moment` 拉开 1.5s 自检与 2.5s 报警亮灯节奏并重绘自然人手轮廓；② 将“单轮偏低”从 `tpms` 实拍拆入 `coldcheck` 开场重画 1.3 bar 红灯扎钉图，解决 32/30/31/32 画面与旁白不符；③ 调整 `tpms` 唯一注记至暗隙，不挡 31/32；④ `lightOff` 提前至“开几公里”触发，使第 11 格呈现“暂时灭灯”；⑤ 放大 `check_tire` 实拍至 840px 宽、`credit` 增至 17px，并在结尾背景隐去 `HERO.moment` 小数字避免与落点大字重叠。改后已重出 `--check` 与 `--stills` 自检全部解决；未做真人正常速度试片。
- 正式渲染与核对：`BUILD OK`；`ffprobe` 80.466667s、1080×2160、30fps H.264/AAC、10,633,860 字节；抽帧 2.5s / 39s / 69s 及 `out/封面.png` 已看，无黑屏或错位。未改 `engine/`、`tools/`、`docs/`。
- 时效：冬季强降温用车窗口（发布当周 2026-11-16 至整个寒潮降温周最佳）。

## 验证记录（不属于发布正文）

- 制作假设：针对“大降温早起突亮胎压灯”的单一困惑，前 10 秒先给“四轮微降多是冷缩”定心丸，再用“微观分子撞壁变弱→四轮 vs 单轮安全排查→跑热灭灯误区与门框冷胎压”一条线收拢，减少观众对“是不是漏气、灯灭了管不管”的反复犹豫。
- 真人试片状态：无人值守/直接生成，尚未经过真人正常速度试听试看；请用户发布前复看并重点核对 `s4c0` 咬字与画面节奏。
- 平台播放、开头留存、平均观看秒数、完播率及互动数据均未提供；效果待验证。
