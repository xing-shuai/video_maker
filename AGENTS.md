# 给 agent 的说明

这个仓库是一条出片流水线：每次运行产出一支 60–90 秒的中文科普短片「每日一问」（分镜 → 代码绘制的动画 → AI 配音 → 渲染 → 封面、发布标题和文案）。
默认出竖屏（1080×1920），用户要求时出横屏（1920×1080）。
只生成，不发布。

## 要做一期视频

入口是 `.claude/skills/make-episode/SKILL.md`。支持 skill 的工具里直接调用 `make-episode`（可以带一个题目，不带就自动选题）；
不支持的话，把那份文件读一遍并照它做。它会让你：

1. 运行 `tools/doctor.sh` 确认环境可用；
2. 开工时读 `docs/ROUTINE.md`（流程和边界），其余文档按它开头的表在对应步骤才读；
3. 按 `docs/ROUTINE.md` 的第 0–7 步执行并汇报。

## 要改这个项目本身

- `engine/` 是画面引擎，`tools/` 是流水线脚本，`docs/` 是给出片的 agent 读的规则；改了行为要同步改文档。
- 规则只写在 `docs/` 里一份。每期都用得上的按步骤写：`docs/ROUTINE.md`（开工）、`docs/AUTHORING.md`（第 3 步）、`docs/more/hero.md`（第 4 步）、`docs/more/check.md`（第 5 步），都是全文必读，所以要短；只有某些题目用得上的放 `docs/more/`，在正文里留一句“先读 `docs/more/…`”；规则的来由（谁、哪天、看了什么数据定的）写进 `docs/WHY.md`，不写进正文。skill、`docs/TASK_PROMPT.md`（定时任务提示词的副本）都只是入口，不要在里面重复规则。
- 改完用一期范例验证：`node tools/timeline.mjs demo/showcase && node tools/render.mjs demo/showcase --check`，再看 `demo/showcase/build/check/` 里的图。
  动了风格或画风（`engine/core.js` 的 `LOOKS`、`engine/looks.js`）时，用 `--look <名> --art <名>` 把改到的那几种各看一遍，并确认 `night` + `flat` 的画面没变；`engine/series.json` 里的名单要和引擎里的一致；改了 `styleByField`（领域的候选）要同步改 `README.md` 的“风格匹配表”。
  动了模板或排版时，横屏和竖屏都要看：`demo/gallery` 和 `demo/gallery-portrait` 各有一份每种模板的检查片（`build/cues.timed.json` 不入库，
  按 `demo/gallery-portrait/README.md` 里的一行命令生成）。
- 提交用 `tools/snapshot.sh "<说明>"`，它提交后会自己把 `main` 推到 GitHub（`origin`）。不要另外运行 `git push`，不要推别的分支。
- `episodes/` 下每期入库的是文字部分：`episode.json`（往期记录）、`hero.js`（动画脚本）、`out/publish.md`（发布文案）、`assets/assets.json`（素材出处和授权），以及 `episodes/index.md`；
  成片、封面、音频、照片本身不入库。不要改动往期，除非用户点名要改。

## 任何情况下都不做

不上传或发布视频，不登录任何平台，不读取或打印 `.env`，不从 `tools/assets.mjs` 以外的途径下载文件。
