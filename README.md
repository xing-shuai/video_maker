# 每日一问 · video maker

每天自动产出一支 60–90 秒的中文科普短片：选题 → 查证 → 写分镜 → 写主场景动画 → 配音 → 渲染 → 写发布标题和文案。
**只生成，不发布**，成片由人看过后手动上传。
默认出竖屏 1080×1920（短视频平台）；对 agent 说“做一期横屏的”，或在 `episode.json` 里写 `"format": "landscape"`，就出 1920×1080 的横屏。
每期按题目的领域选一种风格（16 种：手绘笔记、手写白板、绘本、拼贴剪纸、晴空、极简白、深色霓虹、纸面、黑板、蓝图、撞色贴纸、奶油、牛皮纸、水墨、晚霞、复古终端）和一种画风（10 种：平涂、钢笔手绘、蜡笔、简笔线条、手绘、漫画描边、剪纸叠层、线稿、霓虹光管、像素）。
每期从观众自己生活里的一个瞬间开场（第一视角的生活画面，而不是原理图），讲完原理再回到那个瞬间。每期有一个有脸的主角（片子里那个看不见的东西，会慌、会得意、会说一两句话）、一个贯穿全片的比方和一处反转。片子里有几处直接和观众互动：开头弹一张“先猜一个”的选择卡、讲到答案时揭晓，中段有一条“试一下”的提示，最后一句固定是“看懂了，评论区打个 +1”（频道名“看完智商+1”写在 `engine/series.json` 的 `channel`）。评论区里观众想知道的问题贴进根目录的 `requests.md`，出片时优先从里面选题。
每期带一张封面：成片的第 0 帧就是封面图（大字封面标题 + 专门为封面画的一张海报，或一张实拍照片；竖屏另有十四种版式按题目选用——黑黄大字、聊天记录、放大镜、大卡片、漫画爆炸、极简、数字海报、杂志封面、左右对比、手机弹窗、试卷、号外报纸、拍立得、电影海报），同时另存为与成片同画幅的 `out/封面.png`；其他尺寸仅在用户另有要求时生成（见 `docs/more/cover.md`）。

整条流水线没有 npm 依赖，画面是浏览器里的 Canvas（可选 three.js 的 3D），逐帧截图后用 ffmpeg 合成：

```
episode.json + hero.js
   │  tools/tts.py        每句旁白一段配音（GPU 主机上的 Breeze-TTS-2，由 tools/remote.sh 调用）
   │  tools/listen.py     回听：GPU 主机上的语音识别把每句配音转写回来和稿子比，并记下每个字的时间（可选，没装就跳过）
   │  tools/timeline.mjs  校验、查重、画面预算，把旁白排成时间轴
   │  tools/audio.mjs     合成配乐（9 种情绪 × 20 种律动，每期换调、速度、乐器和旋律）和音效，和旁白混音
   │  tools/render.mjs    无头 Chrome 逐帧渲染 engine/film.html
   │  tools/blind.py      盲评用的图包：封面、前两秒、每句一帧，交给一个没看过稿子的子任务看
   ▼
episodes/<id>/out/<发布标题>.mp4  +  out/封面.png
   │  tools/remote.sh deliver  验收后把成片移到 192.168.200.112:/home/xingshuai/Videos，本地不留；publish.md 复制一份放在旁边
   ▼
/home/xingshuai/Videos/每日一问_<id>_<发布标题>.mp4  +  同名 .md
```

## 风格匹配表

每期的风格（`look`，整片画在什么上面）和画风（`art`，图形怎么画）按题目的领域选。下表是现在的候选，从左到右是优先顺序：

| 领域 | 风格候选 | 画风候选 |
|---|---|---|
| 数码 | 蓝图 `blueprint` → 复古终端 `crt` → 黑白线稿 `lineart` → 手绘笔记 `notebook` | 线稿 `line` → 像素 `pixel` → 黑白线稿 `lineart` → 钢笔手绘 `pen` |
| 网络通信 | 深色霓虹 `night` → 蓝图 `blueprint` → 黑白线稿 `lineart` → 手绘笔记 `notebook` | 霓虹光管 `neon` → 线稿 `line` → 黑白线稿 `lineart` → 钢笔手绘 `pen` |
| 数学 | 黑板 `chalk` → 纸面 `paper` → 手绘笔记 `notebook` | 手绘 `sketch` → 平涂 `flat` → 钢笔手绘 `pen` |
| 物理 | 黑板 `chalk` → 蓝图 `blueprint` → 手绘笔记 `notebook` | 手绘 `sketch` → 线稿 `line` → 钢笔手绘 `pen` |
| 天文历法 | 深色霓虹 `night` → 晚霞 `dusk` → 手绘笔记 `notebook` | 霓虹光管 `neon` → 平涂 `flat` → 钢笔手绘 `pen` |
| 自然 | 水墨 `ink` → 纸面 `paper` → 绘本 `storybook` → 手绘笔记 `notebook` | 手绘 `sketch` → 平涂 `flat` → 蜡笔 `crayon` → 钢笔手绘 `pen` |
| 生物 | 纸面 `paper` → 绘本 `storybook` → 奶油 `cream` → 手绘笔记 `notebook` | 手绘 `sketch` → 蜡笔 `crayon` → 剪纸叠层 `cutout` → 钢笔手绘 `pen` |
| 人体 | 手写白板 `memo` → 绘本 `storybook` → 奶油 `cream` → 纸面 `paper` → 手绘笔记 `notebook` | 简笔线条 `doodle` → 蜡笔 `crayon` → 剪纸叠层 `cutout` → 平涂 `flat` → 钢笔手绘 `pen` |
| 厨房 | 手写白板 `memo` → 拼贴剪纸 `collage` → 牛皮纸 `kraft` → 绘本 `storybook` → 奶油 `cream` → 手绘笔记 `notebook` | 简笔线条 `doodle` → 剪纸叠层 `cutout` → 手绘 `sketch` → 蜡笔 `crayon` → 钢笔手绘 `pen` |
| 交通 | 蓝图 `blueprint` → 撞色贴纸 `pop` → 手绘笔记 `notebook` | 线稿 `line` → 漫画描边 `comic` → 钢笔手绘 `pen` |
| 工程 | 蓝图 `blueprint` → 牛皮纸 `kraft` → 黑白线稿 `lineart` → 手绘笔记 `notebook` | 线稿 `line` → 剪纸叠层 `cutout` → 黑白线稿 `lineart` → 钢笔手绘 `pen` |
| 消费 | 手写白板 `memo` → 拼贴剪纸 `collage` → 撞色贴纸 `pop` → 奶油 `cream` → 手绘笔记 `notebook` | 简笔线条 `doodle` → 漫画描边 `comic` → 剪纸叠层 `cutout` → 钢笔手绘 `pen` |
| 心理 | 手写白板 `memo` → 绘本 `storybook` → 晚霞 `dusk` → 奶油 `cream` → 手绘笔记 `notebook` | 简笔线条 `doodle` → 蜡笔 `crayon` → 平涂 `flat` → 剪纸叠层 `cutout` → 钢笔手绘 `pen` |
| 声音 | 晚霞 `dusk` → 深色霓虹 `night` → 手绘笔记 `notebook` | 霓虹光管 `neon` → 平涂 `flat` → 钢笔手绘 `pen` |
| 材料 | 牛皮纸 `kraft` → 蓝图 `blueprint` → 手绘笔记 `notebook` | 剪纸叠层 `cutout` → 线稿 `line` → 钢笔手绘 `pen` |

怎么读这张表：

- **默认是每行的第一个**：除了天文历法（深色霓虹 + 霓虹光管），所有领域都是手绘笔记 `notebook` + 钢笔手绘 `pen`。连着很多期用它是正常的。
- **四种按题目类型选的风格**（不是轮换，题目合适才用）：

  | 风格 + 画风 | 在哪些领域 | 什么题目用 | 什么题目不用 |
  |---|---|---|---|
  | 手写白板 `memo` + 简笔线条 `doodle` | 人体、心理、消费、厨房 | “一个习惯 / 一个误区 / 该怎么做”，画个小人、一个圈、几个箭头就能讲清 | 要靠颜色区分几组数据、需要 3D、要画精确结构 |
  | 拼贴剪纸 `collage` + 剪纸叠层 `cutout` | 消费、厨房 | 主角是实物：商品、券、小票、食材、厨具 | 细线图表、数据密集、需要 3D |
  | 黑白线稿 `lineart` + 黑白线稿 `lineart` | 数码、网络通信、工程 | 讲一样东西、一套机制怎么运转：几个方框、箭头、一个小人就能画清 | 需要 3D、要靠颜色区分很多组数据 |
  | 绘本 `storybook` + 蜡笔 `crayon` | 人体、心理、生物、自然、厨房 | 母婴和孩子的题目首选；别的题目温和、东西能画得大而圆时也可以 | 需要 3D、要画精确结构或细密图表 |

  讲“人怎么做”用白板，讲“东西怎么回事”用拼贴；两个都不明显合适时用默认的手绘笔记。
  手写白板需要手写体文件 `engine/fonts/hand.ttf`（不入库），没有时改用手绘笔记。
- **再往后的候选**只在题目用米色纸讲不清时才取（对象在暗处、要靠发光才看得见，或者用户点名）；画风跟着换成候选里第一个和那种风格相配的。
- 不在表里的情况：节气、传统节日的题目可以用水墨 `ink`；AI 特别节目用深色霓虹 `night` 或复古终端 `crt`；晴空 `sky` 和极简白 `white` 不在任何领域的候选里，只在点名时用。

这张表的数据在 `engine/series.json` 的 `styleByField`，`node tools/topics.mjs` 会打印当前的版本；每种风格的样子和主场景的画法见 `docs/AUTHORING.md` 的“风格和画风”。改了候选要同步改这里。

## 目录

| 路径 | 内容 |
|---|---|
| `engine/` | 画面引擎：模板、开头 / 结尾样式、转场、风格和画风（`core.js` 的 `LOOKS`、`looks.js`）、3D 工具层、素材绘制；`series.json` 是音色池和“领域 → 风格 / 画风”的对照表，`calendar.json` 是节日节点和日常题目清单 |
| `tools/` | 配音、时间轴、配乐、渲染、素材检索、当天热榜（`hot.mjs`）、往期列表、存档脚本；`build.sh` 一条命令出片 |
| `requests.md` | 观众点题：把评论区里的问题贴在这里，出片时优先选；“用户排的题”下面写你自己想做的题，排在观众点题之后 |
| `docs/ROUTINE.md` | 每日流程（选题优先级、查证、预检、交付、标题和文案的写法） |
| `docs/AUTHORING.md` | `episode.json` 的写法、模板参数、风格、配乐、音效、画幅（第 3 步读） |
| `docs/more/hero.md` | 主场景 `hero.js` 的写法和绘图 API（第 4 步读） |
| `docs/more/check.md` | 预检看图清单（第 5 步读） |
| `docs/more/` | 按需读的部分（做到那一步、用到了才读）：自动选题、指定题目和观众点题、封面、趣味和互动、素材、盲评、交付和汇报、回听没对上怎么办、别的开头样式和结尾卡、风格和画风一览、各画风的画法、配乐一览、3D（G3 和 Blender） |
| `docs/WHY.md` | 各条规则的来由（出片时不读） |
| `docs/TASK_PROMPT.md` | 定时任务提示词的副本 |
| `.claude/skills/make-episode/` | 给 agent 用的入口技能；`AGENTS.md` 是给不支持技能的 agent 看的同一份指引 |
| `demo/` | 范例：`flask`（竖屏 + 封面）、`ghost-jam`（横屏 2D）、`showcase`（横屏 3D + 公开授权素材）、`gallery` / `gallery-portrait`（横屏 / 竖屏各种样式的静帧检查） |
| `episodes/<日期>-<slug>/` | 每一期。仓库里只有 `episode.json`（往期记录，查重用）；主场景、文案、成片只在出片的那台机器上 |

## 让 agent 做一期

在项目目录里打开 Claude Code（或其他支持 skill 的 agent）：

```
/make-episode                          自动选题（日常相关 > 热点和节日 > 自由发挥）
/make-episode 微波炉为什么不能放金属      做指定的题目
/make-episode 横屏，微波炉为什么不能放金属  同一个题目，出横屏（不说就是竖屏）
```

直接说“做一期视频”“做一期讲 X 的”也会触发。不支持 skill 的 agent 会读到 `AGENTS.md`，它指向同一个入口
（`.claude/skills/make-episode/SKILL.md`）。agent 需要能执行命令、读写文件、看图片、联网搜索，一期大约跑半小时。
规则只写在 `docs/ROUTINE.md`、`docs/AUTHORING.md` 和它们指到的 `docs/more/` 里，想改出片的要求就改这些文档。

## 在一台新机器上部署

按 Linux 写；Windows 请用 WSL。

### 1. 环境

- Node 22 或更新（不需要 `npm install`）
- ffmpeg（含 ffprobe）
- Google Chrome，命令名必须是 `google-chrome`
- Python 3：系统的 `python3` 要有 Pillow（拼预检图用）
- 字体：Noto Sans CJK SC、Noto Serif CJK SC、Noto Color Emoji、Montserrat、JetBrains Mono。缺了不会报错，但画面字体会变样
- 手写白板风格（`memo`）另外需要一个手写体文件 `engine/fonts/hand.ttf`（不入库；现在用的是小赖字体，OFL 许可，许可文本在 `engine/fonts/OFL.txt`）。没有它时 `tools/doctor.sh` 会提示，出片改用手绘笔记
- 3D 场景会用核显渲染（`--use-angle=gl-egl`），不可用时自动退回软件渲染，只是慢一些
- 实物的 3D（车、机器、零件）在有 Blender 4.5 的机器上用它建模渲染，没有时改用 `G3` 或精细 2D：默认找 `~/video_3d/tools/blender-4.5.3-linux-x64/blender`，别处的用环境变量 `BLENDER` 指定（`docs/more/blender.md`）

### 2. 取代码

```bash
git clone git@github.com:xing-shuai/video_maker.git make_video
cd make_video
```

配音和回听都在 GPU 主机上运行，本机不需要 `.venv`。下面的安装都在 GPU 主机的 `video_maker_opt` 目录里做。

**回听（可选，建议装）**：出片前把每句配音转写回来和稿子比对，拦下读错的数字、漏掉的词（`docs/ROUTINE.md` 第 5 步）。它在 GPU 主机上用 CPU 跑，装一次：

```bash
.venv/bin/pip install faster-whisper pypinyin      # 约 200 MB
.venv/bin/python tools/listen.py --fetch           # 下载识别模型 Systran/faster-whisper-small（约 0.5 GB，MIT），存在 ~/.cache/huggingface
```

从 huggingface.co 下载慢的话，可以先设 `HF_ENDPOINT` 指到你信得过的镜像再跑 `--fetch`。没装时 `tools/doctor.sh` 只给一条 WARN，片子照样能出，只是配音没人听过。
每天的自动流程不会自己去装或下载它。想换更准的模型，设环境变量 `LISTEN_MODEL`（比如 `large-v3-turbo`，1.6 GB）后再 `--fetch` 一次。

### 3. 配音

配音只用 GPU 主机上的 Breeze-TTS-2，不需要密钥，也不需要 `.env`。`tools/remote.sh` 把文字传过去、在那里合成，再把音频传回来。主机和目录用环境变量 `VOICE_HOST`、`VOICE_DIR` 指定，默认是 `192.168.200.112` 和 `/home/xingshuai/Code/python/video_maker_opt`。
音色配置在 `engine/series.json`：`fixedVoice` 指向固定音色，`voices` 保留引擎、模型、音色 ID 和语速。选了其他引擎的音色又没有密钥时，`tools/tts.py` 会报错停下，不会换声音。
频道音色规则见 `docs/AUTHORING.md` 的“音色”，Breeze 服务及许可见 `docs/more/breeze.md`。

### 4. 试跑

```bash
tools/doctor.sh                 # 环境自检，输出 READY 才算装好
tools/build.sh demo/showcase
```

看到 `BUILD OK demo/showcase/out/为什么会有四季？.mp4` 就说明环境没问题（会调用几次配音接口；四核小主机上约 3–4 分钟）。
不要拿 `demo/ghost-jam` 试：它和 `episodes/` 里的第一期是同一个题目，会被查重拦下。

### 5. 定时任务

定时任务存在 Claude 桌面应用里，不在仓库里。在新机器的 Claude 里打开这个项目目录，新建一个每天定时的任务（现在用的是 17:00），
提示词用 `docs/TASK_PROMPT.md` 分隔线之后的全部内容（它只是调用 `make-episode` 技能）。项目路径不是
`/home/xingshuai/Code/python/video_maker` 的话，改提示词里的路径。建好后先手动运行一次，把它需要的工具权限批准掉。

### 注意

- **克隆前先确认原机器已经推送**。每次存档（`tools/snapshot.sh`）会自动把 `main` 推到 GitHub；如果那次没网，提交会留在本机，在原机器上 `git status` 看一眼有没有 ahead。
- **不要两台机器同时跑**。两边互相不知道对方做过什么题目，会撞题。
- 往期的成片、主场景代码、文案不在仓库里，需要的话把原机器的 `episodes/` 整个拷过去。

## 手动做一期

```bash
node tools/topics.mjs                              # 往期、未来 10 天的节点、可选音色
tools/remote.sh tts episodes/<id>                   # 配音（只重新合成改过的句子）
tools/remote.sh listen episodes/<id>                # 回听：配音和稿子对不对得上（没装识别模型时跳过）
node tools/timeline.mjs episodes/<id>               # 校验 + 时间轴
node tools/render.mjs episodes/<id> --check         # 每句旁白一格的预检图 -> build/check/sheet-*.png，外加封面的缩略图对比 cover-wall.png
python3 tools/blind.py episodes/<id>                # 盲评用的图包（交给谁看、怎么看，见 docs/ROUTINE.md 第 5 步）
tools/build.sh episodes/<id>                        # 出片
```

写法见 `docs/AUTHORING.md`，完整流程见 `docs/ROUTINE.md`。

## 配乐和音效

配乐和音效都是 `tools/audio.mjs` 现场合成的，没有外部音乐文件，也就没有版权问题。想听听都有什么：

```bash
node tools/audio.mjs --sampler
```

会在 `demo/sound/` 生成每种律动（鼓型和节奏感觉）、每种情绪各一段和全部音效一条的 mp3，加一份对照表。某种律动、情绪或乐器不好听，从 `tools/audio.mjs` 的 `GROOVES` / `MOODS` 里删掉即可。
只想给已经出好的片子换声音：`tools/build.sh episodes/<id> --audio`。片子已移到 GPU 主机时它会自动取回，换完再跑一次 `tools/remote.sh deliver episodes/<id>`。

## 素材和授权

- `tools/assets.mjs` 只从 Pexels、Wikimedia Commons、NASA、Openverse（Flickr 和博物馆馆藏）、iNaturalist 取素材，只放行公有领域 / CC0 / CC BY 和 Pexels 许可，
  署名会显示在画面和发布文案里。用 Pexels 需要在 `.env` 里加一行 `PEXELS_API_KEY=…`（在 pexels.com/api 免费申请），不加也能跑，只是少一个来源。
- `engine/vendor/three.min.js` 是 three.js r159（MIT，许可证在同目录）。
- 旁白是 AI 合成语音，画面是代码绘制的示意动画；发布时请保留这句声明。
