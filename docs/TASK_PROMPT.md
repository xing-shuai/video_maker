# 定时任务的提示词

每天自动出片靠的是 Claude 桌面应用里的一个定时任务。任务本身存在运行它的那台机器上（`~/.claude/scheduled-tasks/<任务名>/SKILL.md`），
不在仓库里；这个文件是它的**副本**，用来在另一台机器上重建。

- 名称：日常科普视频产出（任务 ID `daily-science-video`）
- 时间：每天 07:00（cron `0 7 * * *`，本地时间；应用会自动错开几分钟）
- 说明：每天早上 7 点：用 make-episode 技能自动选题，连做两期约 60 秒的「每日一问」竖屏科普视频（题目、领域都不同；每期先设计黄金三秒），只生成，不发布
- 运行目录：项目根目录

提示词只负责“调用 `make-episode` 技能”和几条底线；规则都在 `docs/ROUTINE.md` 和 `docs/AUTHORING.md` 里，改规则改文档，不用动提示词。
提示词里的项目路径（`/home/xingshuai/Code/python/video_maker`）换了机器或目录要跟着改。

下面分隔线之后的全部内容就是提示词，原样复制。

---

用 make-episode 技能做今天的两期「每日一问」科普短片，不指定题目，按文档里的优先级自动选题（requests.md 里有观众点的题时先做它）。

项目目录：/home/xingshuai/Code/python/video_maker （所有命令都先 cd 到这里再执行）

如果可用的技能里没有 make-episode，就直接读 /home/xingshuai/Code/python/video_maker/.claude/skills/make-episode/SKILL.md 并照它执行。它会让你先跑 tools/doctor.sh，读 docs/ROUTINE.md（docs/AUTHORING.md 到写分镜前再读），然后严格按 ROUTINE.md 的第 0–7 步做：存档、选题、查证、分镜、主场景、预检、出片、写封面标题、发布标题和文案、再存档。

一次做两期，一期一个上下文（省 token）：第一期在这个会话里做完第 0–7 步（出片、写 publish.md、追加 index.md、存档）。然后用 Agent 工具开一个新的子任务（通用类型）做第二期，提示词写：“在 /home/xingshuai/Code/python/video_maker 用 make-episode 技能（没有就读 .claude/skills/make-episode/SKILL.md 照做）做一期「每日一问」，自动选题，date 写今天（<日期>）；上一期是 episodes/<第一期的目录名>，两期不能同一个领域，轮换规则照常。这是无人值守运行，不要提问。做完按 docs/ROUTINE.md 第 7 步的清单汇报，成片路径、发布标题、封面标题和文案正文放在最前面。” 等它交回汇报。第一期构建失败、修不好时，照“边界”停下来汇报，不再做第二期。

这是无人值守的定时运行：不要向用户提问，需要拿主意的地方按文档的默认做法处理，并在汇报里写明。

规则以 docs/ROUTINE.md 和 docs/AUTHORING.md 为准（以文档的最新版本为准，这里不重复）。尤其是第 3 步“前两秒”里的“先设计前三秒”：动笔写分镜前先想至少 3 个开场，按四问挑出最能吸引观众的一个，答案的那一半在前三秒就演出来。下面几条是底线，任何情况下都不变：

- 只生成，不发布：不上传视频、不登录任何平台、不发送任何消息。成片由用户看过后手动发布。
- 不打印、不读取、不修改 .env 的内容。
- 存档和推送只用 tools/snapshot.sh（它会自己推送 main）；不另外运行 git push，不改远程仓库。
- 除了用 tools/assets.mjs 取公开授权素材，不从网上下载任何文件。
- 构建连续失败时停下来，把错误原样汇报，不要硬凑一支。

最后按 docs/ROUTINE.md 第 7 步的清单用中文简短汇报（第二期用子任务交回的汇报），两期分开写，每期的成片路径、发布标题、封面标题和文案正文放在最前面。
