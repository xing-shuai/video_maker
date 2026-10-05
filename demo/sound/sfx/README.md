# 音效试听（没有配乐）

`node tools/audio.mjs --sfx-demo` 生成。

## 一、按类别听单个音效（`fx-*.mp3`）

每个音效连响两次（间隔 0.9 秒），每 2.4 秒换下一个。表里是它第一次响的时间。

**`fx-1-tonal.mp3`** — 现在用得最多的那一类：有音高、清脆（“叮叮当当”）

0:00 `blip`　0:02 `pop`　0:05 `bloom`　0:07 `ding`　0:10 `chime`　0:12 `sparkle`　0:14 `count`　0:17 `success`　0:19 `fail`　0:22 `bubble`　0:24 `drop`　0:26 `up`

**`fx-2-air-paper.mp3`** — 气流和纸张：没有音高

0:00 `swish`　0:02 `swoosh`　0:05 `puff`　0:07 `suck`　0:10 `hiss`　0:12 `whoosh`　0:14 `sweep`　0:17 `swell`　0:19 `wind`　0:22 `flip`　0:24 `swipe`

**`fx-3-wood-mech.mp3`** — 木头、按键和机械

0:00 `knock`　0:02 `tok`　0:05 `clack`　0:07 `snap`　0:10 `tap`　0:12 `click`　0:14 `switch`　0:17 `key`　0:19 `ratchet`　0:22 `zip`　0:24 `camera`　0:26 `shutter`　0:29 `tick`

**`fx-4-impact.mp3`** — 撞击：从轻到重

0:00 `thump`　0:02 `punch`　0:05 `thud`　0:07 `stamp`　0:10 `slam`　0:12 `boom`　0:14 `heartbeat`

**`fx-5-water-electric.mp3`** — 水和电

0:00 `drip`　0:02 `splash`　0:05 `fizz`　0:07 `pour`　0:10 `spark`　0:12 `zap`　0:14 `glitch`　0:17 `static`　0:19 `buzz`　0:22 `servo`

**`fx-6-soft.mp3`** — 闷而软：有一点音高，但不清脆

0:00 `thock`　0:02 `bloop`　0:05 `hum`　0:07 `swellpad`　0:10 `brake`

## 二、音效包：同一小段，换不同的包（`pack-*.mp3`）

片子里自动出现的音效（列表项一条条出现、选项弹出、标题或结论落定、对 / 错）由“音效包”决定。
下面每个文件都是同一段 12 秒：**0:01 起四个列表项依次出现 → 0:05 结论落定 → 0:06 三个选项弹出 → 0:08 对 → 0:09 错 → 0:11 再落定一次**。

| 文件 | 音效包 | 出现 | 选项 | 落定 | 对 / 错 |
|---|---|---|---|---|---|
| `pack-chime.mp3` | 提示音：有音高、清脆，跟着和弦走（原来的“叮叮当当”） | blip | pop | bloom | success · fail |
| `pack-air.mp3` | 气流：嗖、噗，没有音高 | swish / puff | puff | swoosh+thump | swish+puff · suck |
| `pack-wood.mp3` | 木头：笃、嗒、敲桌子 | tok / knock | knock | thump+tok | clack · thump |
| `pack-paper.mp3` | 纸张：翻页、划过 | flip / swipe | swipe | flip+thump | flip · swipe+thump |
| `pack-click.mp3` | 机械：按键、开关、咔哒 | key / click | switch | clack+thump | switch · buzz |
| `pack-water.mp3` | 水：滴、冒泡、溅 | drip / bubble | drip | splash | bubble · bloop |
| `pack-soft.mp3` | 闷而软：低低的“咚”“噗”，和弦慢慢涨起来 | thock / bloop | bloop | swellpad+thump | thock · hum |
| `pack-glitch.mp3` | 电子：毛刺、电火花、静电 | glitch / spark | key | static+boom | zap · buzz |

听完可以这样告诉 Claude：哪些音效留、哪些删；哪几个包可以用、默认用哪个（现在默认还是 `chime`，成片没有任何变化）；
或者“落定的声音用 A 包的、出现的声音用 B 包的”这样自己拼一个包。
