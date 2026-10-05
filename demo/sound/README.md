# 配乐和音效试听

`node tools/audio.mjs --sampler` 生成。

## 律动（`groove-*.mp3`，每段约 16 秒）

律动决定一段配乐的“感觉”：鼓型、鼓组音色、低音怎么走、和弦怎么切、几拍子、摇不摇摆。每段都放在一个用得到它的情绪里。

| 文件 | 律动 | 这一段的搭配 |
|---|---|---|
| `groove-straight.mp3` | 流行直拍：军鼓在二、四拍 | mood=curious bpm=102 key=+2 lead=marimba pad=warm arp=updown |
| `groove-four.mp3` | 四拍踩底鼓，反拍开镲（House） | mood=bright bpm=119 key=+2 lead=pluck pad=glass arp=slow |
| `groove-disco.mp3` | 迪斯科：十六分镲，八度跳的低音 | mood=bright bpm=115 key=+2 lead=pluck pad=warm arp=off |
| `groove-halftime.mp3` | 半拍：军鼓只落在第三拍，又慢又沉 | mood=calm bpm=73 key=+0 lead=pluck pad=strings arp=weave |
| `groove-boombap.mp3` | Boom-bap：摇摆的十六分，松弛的嘻哈鼓 | mood=lofi bpm=88 key=+1 lead=pluck pad=warm arp=off |
| `groove-bossa.mp3` | 波萨诺瓦：边击打出 3-2 克拉维，沙锤不停 | mood=curious bpm=128 key=+0 lead=epiano pad=warm arp=slow |
| `groove-tresillo.mp3` | 3-3-2：拉丁味的切分底鼓和康加鼓 | mood=curious bpm=105 key=-2 lead=marimba pad=warm arp=bounce |
| `groove-dembow.mp3` | Dembow：“咚—嚓 咚—嚓”的雷鬼顿鼓型 | mood=bright bpm=97 key=-2 lead=marimba pad=warm arp=bounce |
| `groove-shuffle.mp3` | 三连音摇摆（Shuffle）：一跳一跳的布鲁斯感 | mood=warm bpm=103 key=-2 lead=marimba pad=warm arp=bounce |
| `groove-swing.mp3` | 爵士摇摆：鼓刷、叮叮镲和走动的低音 | mood=calm bpm=114 key=+0 lead=pluck pad=warm arp=slow |
| `groove-waltz.mp3` | 华尔兹：三拍子，“嘭—嚓—嚓” | mood=calm bpm=104 key=+1 lead=pluck pad=warm arp=slow |
| `groove-sixeight.mp3` | 6/8：每小节两个大拍，摇篮一样地摆 | mood=curious bpm=114 key=+1 lead=epiano pad=warm arp=updown |
| `groove-breakbeat.mp3` | 碎拍：切分的底鼓加军鼓鬼音，放克味 | mood=curious bpm=96 key=-1 lead=marimba pad=glass arp=bounce |
| `groove-twostep.mp3` | 2-step：跳着走的底鼓，摇摆的碎镲 | mood=tech bpm=126 key=+2 lead=pluck pad=glass arp=off |
| `groove-trap.mp3` | Trap：半拍军鼓、滚动的碎镲、长长的 808 低音 | mood=tech bpm=73 key=+2 lead=square pad=glass arp=off |
| `groove-reggae.mp3` | 雷鬼 one-drop：重音落在第三拍，和弦切在反拍 | mood=curious bpm=77 key=+2 lead=epiano pad=glass arp=off |
| `groove-clave.mp3` | 非洲—古巴：木鱼打 3-2 克拉维，康加鼓对话 | mood=bright bpm=107 key=+2 lead=marimba pad=glass arp=off |
| `groove-cinema.mp3` | 电影感：低沉的大鼓和镲的渐强，没有军鼓 | mood=wonder bpm=74 key=-1 lead=bell pad=strings arp=updown |
| `groove-ambient.mp3` | 几乎没有鼓：只有一下很轻的脉搏 | mood=calm bpm=68 key=+2 lead=epiano pad=warm arp=weave |
| `groove-clock.mp3` | 钟摆：滴答声打拍子，偶尔一下闷鼓 | mood=mystery bpm=82 key=-1 lead=bell pad=warm arp=slow |

## 情绪（`mood-*.mp3`，每段 20 秒）

情绪决定和声、乐器，以及从哪几种律动里挑。先是安静的开头，4 秒后进入完整编配。

| 文件 | 情绪 | 可用的律动 | 这一段的搭配 |
|---|---|---|---|
| `mood-curious.mp3` | 好奇，小调，轻快：大多数“为什么”类题目 | straight、bossa、breakbeat、tresillo、sixeight、reggae、shuffle | groove=reggae bpm=79 key=-2 lead=epiano pad=glass arp=slow |
| `mood-bright.mp3` | 明快，大调：生活小窍门、轻松的题目 | four、disco、straight、tresillo、clave、shuffle、dembow | groove=shuffle bpm=112 key=-2 lead=bell pad=warm arp=off |
| `mood-calm.mp3` | 安静，慢：自然、人体、夜晚 | ambient、sixeight、bossa、waltz、halftime、swing | groove=waltz bpm=99 key=+0 lead=epiano pad=warm arp=slow |
| `mood-warm.mp3` | 温暖：节日、家里的事、吃的 | shuffle、bossa、straight、waltz、reggae、clave、sixeight | groove=bossa bpm=129 key=+0 lead=marimba pad=strings arp=slow |
| `mood-playful.mp3` | 俏皮：反常识的小实验、动物、好玩的题目 | shuffle、swing、tresillo、dembow、disco、clave、reggae | groove=dembow bpm=97 key=+2 lead=marimba pad=warm arp=bounce |
| `mood-tech.mp3` | 科技感：数码、网络、AI、工程 | four、twostep、trap、breakbeat、halftime、disco | groove=four bpm=118 key=-2 lead=square pad=strings arp=bounce |
| `mood-wonder.mp3` | 辽阔，钟声：天文、地理、很大或很久的东西 | cinema、sixeight、halftime、ambient、waltz | groove=ambient bpm=74 key=+0 lead=bell pad=strings arp=weave |
| `mood-mystery.mp3` | 悬疑，稀疏：谜题、错觉、“其实不是你想的那样” | clock、trap、halftime、swing、tresillo、cinema | groove=halftime bpm=77 key=+2 lead=pluck pad=warm arp=weave |
| `mood-lofi.mp3` | 松弛，电钢：消费、心理、慢慢聊的题目 | boombap、reggae、halftime、swing、bossa、shuffle | groove=bossa bpm=126 key=-2 lead=pluck pad=warm arp=slow |

## 音效

`sfx.mp3`：全部音效，每 1.5 秒一个，顺序是：

1. blip（0.6s）　2. pop（2.1s）　3. thud（3.6s）　4. whoosh（5.1s）　5. sweep（6.6s）　6. rise（8.1s）　7. swell（9.6s）　8. shutter（11.1s）　9. bloom（12.6s）　10. ding（14.1s）　11. chime（15.6s）　12. sparkle（17.1s）　13. tick（18.6s）　14. count（20.1s）　15. click（21.6s）　16. tap（23.1s）　17. brake（24.6s）　18. drop（26.1s）　19. up（27.6s）　20. zap（29.1s）　21. bubble（30.6s）　22. pour（32.1s）　23. wind（33.6s）　24. heartbeat（35.1s）　25. stamp（36.6s）　26. success（38.1s）　27. fail（39.6s）

听完后告诉 Claude 哪些律动、情绪、乐器或音效不好听，就从池子里去掉（`tools/audio.mjs` 的 `GROOVES` / `MOODS`）。
