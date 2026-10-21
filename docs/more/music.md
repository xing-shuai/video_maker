# 配乐：情绪和律动一览、其余可选项

`node tools/topics.mjs` 每次都会列出每种情绪、律动的一句话说明；这里是带速度的完整表，和 `music` 里其余的可选项。怎么选见 `docs/AUTHORING.md` 的“配乐”。

| mood | 气质和适合的题目 | 常用的律动 |
|---|---|---|
| `curious` | 好奇，小调，轻快：大多数“为什么”类题目 | `straight`、`bossa`、`breakbeat`、`tresillo`、`sixeight`、`reggae`、`shuffle`、`drift` |
| `bright` | 明快，大调：生活小窍门、轻松的题目 | `four`、`disco`、`straight`、`tresillo`、`clave`、`shuffle`、`dembow`、`drift` |
| `calm` | 安静，慢：自然、人体、夜晚 | `ambient`、`sixeight`、`bossa`、`waltz`、`halftime`、`swing`、`drift`、`cradle` |
| `warm` | 温暖：节日、家里的事、吃的 | `shuffle`、`bossa`、`straight`、`waltz`、`reggae`、`clave`、`sixeight`、`drift`、`cradle` |
| `playful` | 俏皮：反常识的小实验、动物、好玩的题目 | `shuffle`、`swing`、`tresillo`、`dembow`、`disco`、`clave`、`reggae` |
| `tech` | 科技感：数码、网络、AI、工程 | `four`、`twostep`、`trap`、`breakbeat`、`halftime`、`disco` |
| `wonder` | 辽阔，钟声：天文、地理、很大或很久的东西 | `cinema`、`sixeight`、`halftime`、`ambient`、`waltz` |
| `mystery` | 悬疑，稀疏：谜题、错觉、“其实不是你想的那样” | `clock`、`trap`、`halftime`、`swing`、`tresillo`、`cinema` |
| `lofi` | 松弛，电钢：消费、心理、慢慢聊的题目 | `boombap`、`reggae`、`halftime`、`swing`、`bossa`、`shuffle`、`drift`、`ambient` |

| groove | 感觉 | 速度（每分钟拍数） |
|---|---|---|
| `straight` | 流行直拍：军鼓在二、四拍 | 92–108 |
| `four` | 四拍踩底鼓，反拍开镲（House） | 112–124 |
| `disco` | 迪斯科：十六分镲，八度跳的低音 | 108–120 |
| `halftime` | 半拍：军鼓只落在第三拍，又慢又沉 | 70–84 |
| `boombap` | Boom-bap：摇摆的十六分，松弛的嘻哈鼓 | 82–94 |
| `bossa` | 波萨诺瓦：边击打出 3-2 克拉维，沙锤不停 | 120–138 |
| `tresillo` | 3-3-2：拉丁味的切分底鼓和康加鼓 | 96–108 |
| `dembow` | Dembow：“咚—嚓 咚—嚓”的雷鬼顿鼓型 | 90–100 |
| `shuffle` | 三连音摇摆（Shuffle）：一跳一跳的布鲁斯感 | 96–116 |
| `swing` | 爵士摇摆：鼓刷、叮叮镲和走动的低音 | 104–128 |
| `waltz` | 华尔兹：三拍子，“嘭—嚓—嚓” | 96–120 |
| `sixeight` | 6/8：每小节两个大拍，摇篮一样地摆 | 100–126 |
| `breakbeat` | 碎拍：切分的底鼓加军鼓鬼音，放克味 | 92–104 |
| `twostep` | 2-step：跳着走的底鼓，摇摆的碎镲 | 118–128 |
| `trap` | Trap：半拍军鼓、滚动的碎镲、长长的 808 低音 | 66–76 |
| `reggae` | 雷鬼 one-drop：重音落在第三拍，和弦切在反拍 | 72–84 |
| `clave` | 非洲—古巴：木鱼打 3-2 克拉维，康加鼓对话 | 98–110 |
| `cinema` | 电影感：低沉的大鼓和镲的渐强，没有军鼓 | 70–84 |
| `ambient` | 几乎没有鼓：只有一下很轻的脉搏 | 66–84 |
| `drift` | 轻摆：只有很轻的底鼓和沙锤，尼龙弦吉他伴奏，没有军鼓 | 84–98 |
| `cradle` | 摇篮 6/8：只有很轻的底鼓和沙锤，没有军鼓 | 96–116 |
| `clock` | 钟摆：滴答声打拍子，偶尔一下闷鼓 | 76–90 |

`music` 里还可以指定（都可省略）：`lead`（主奏：`pluck` 拨弦 | `marimba` 马林巴 | `bell` 钟 | `epiano` 电钢 | `square` 芯片音 | `guitar` 木吉他 | `piano` 钢琴）、
`comp`（伴奏的和弦乐器，只在本来有伴奏的律动里起作用：`stab` | `skank` | `guitar` | `organ` | `nylon` | `pluck`）、
`pad`（铺底：`warm` | `glass` | `strings`）、`arp`（琶音：`weave` | `updown` | `bounce` | `slow` | `sixteen` | `off`）、
`bpm`、`key`（移调的半音数，-6…6）、`melody`（旋律音量 0–1，0 是不要旋律）、`seed`（换一个数字 = 重新摇一次其余的搭配）。
用户说某一期的音乐不好听时：先换 `groove`，再不行换 `mood` 或改 `seed`，然后 `tools/build.sh episodes/<id> --audio`（只换声音，不重渲画面，几十秒）。

`node tools/audio.mjs --sampler` 会在 `demo/sound/` 生成每种律动、每种情绪各一段和全部音效一条的试听文件，给用户听了之后再决定去掉哪些。
