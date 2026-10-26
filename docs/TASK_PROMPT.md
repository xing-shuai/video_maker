# 定时任务的提示词

当前使用 OpenMausBot 自动化；本文件是重建用的副本，不会自行修改实际自动化。

- 名称：每日大众科普选题
- 自动化 ID：`dbc2aa9a-71d0-47f0-a8a0-c277200539c3`
- 时间：每天 07:00，`Asia/Shanghai`
- 安全上限：120 分钟；上次未结束时跳过，不排队重叠制作
- 运行目录：`/home/xingshuai/Code/python/video_maker`

提示词只是入口。制作、独立评审、续做和完成门槛统一在 `docs/ROUTINE.md`；写法在 `docs/AUTHORING.md`。不再使用旧的 Claude 桌面任务配置来代表当前自动化。

下面分隔线之后的全部内容就是提示词，原样复制。

---

在 /home/xingshuai/Code/python/video_maker 用 make-episode 技能做今天的两期「每日一问」中文科普短片，自动选题，默认竖屏，只生成不发布。没有这个技能时先读 .claude/skills/make-episode/SKILL.md。

先确认没有其他出片任务占用项目，运行 tools/doctor.sh，完整阅读 docs/ROUTINE.md；写分镜前完整阅读 docs/AUTHORING.md，其余按步骤读关联文档。按 ROUTINE 的第 0–7 步执行，多期调度、独立选题复核、盲评、自动回传后的续做、进度记录和全部完成门槛均以该文档开头“多期顺序制作与续做”为准。两期 date 都写今天、目录 slug 不同、领域不同，第二期把第一期当上一期执行轮换。

这是无人值守运行：不向用户提问，常规选择按文档自行决定；已完成的一期不重做，未完工作按进度记录和实际文件继续。无法继续时如实汇报阻断，不把草稿或已派发写成完成。最后按 docs/ROUTINE.md 第 7 步用中文分别交付两期，成片、封面、文案可访问且已实际验收后才报全部完成。

不读取、打印或修改 .env；素材下载只走 tools/assets.mjs；提交推送只走 tools/snapshot.sh。不修改引擎、工具或往期，不上传视频、不登录发布平台、不代用户发布或发送消息；制作所需的原生内部评审按流程执行。
