# 本地音色（Breeze-TTS-2）

`engine/series.json` 里 `"engine": "breeze"` 的音色（`breeze-casual-f2-b-experimental` 是频道固定的沉稳中低女声，`breeze-wan`、`breeze-ruorou` 克隆自同名的 Qwen 音色，`breeze-casual-m`、`breeze-casual-f` 是口语化的男声、女声）在本机生成（这台机器就是跑 Breeze 的 GPU 主机），由 `tools/remote.sh` 调用，不调接口、不花额度：
Breeze-TTS-2 的 4bit 量化版（Q4_K，约 3.3 GB 显存），运行时和模型在 `~/Code/python/Breeze-TTS-2`（`BREEZE_HOME`，部署和评测记录见那里的 `README.md`）。
频道固定音色及历史音色的使用规则见 `docs/AUTHORING.md` 的“音色”。

- **权重许可只允许研究和非商用**（BreezeBlue Research & Non-Commercial License，自部署的输出也算）。用户 2026-10-16 确认频道目前是非商业用途，选定用它们出片；用户说开了创作激励、带货或接广告时，要停用并提醒许可。
- `tts.py` 需要时自己起停 `breeze-server`（端口 8137）；它和 `video_maker_bilibili` 共用这一个服务，一次只接一个请求。对方正在配音时服务回 `HTTP 409 busy`，`tts.py` 会每 10 秒重试、最多等一小时，
  不用手动等。显卡被别的程序占满时会报 `could not allocate inference graph`。
- **按场景生成**：一个场景的所有 cue 连成一段、一次合成，句间的语气和停顿由模型自己接；再用 faster-whisper 的逐字时间（`tools/breeze_align.py`，在 Breeze 自己的环境里跑）
  在每两句之间最长的停顿处切回逐句片段，字幕和画面照常按 cue 对时间。
  - 同一场景内 cue 之间不再插 `gap`（停顿已在音频里），`episode.json` 里**写明了** `gap` 的 cue 才额外停；场景末尾的 gap 照旧。
  - 改了场景里任何一句（或 `--redo` 其中一句），整个场景重新合成。切不开时会打印一行，并把这个场景退回逐句合成。
- 首尾静音会整理成和 Qwen 一样（前 0.12 秒、后 0.28 秒）。`speed` 用 ffmpeg 变速，模型本身不能调语速。
- 做新音色：`python3 tools/breeze_voice.py design "<音色描述>" --seeds 1,2,3,4` 出几版试听 → 用户挑一版 → `python3 tools/breeze_voice.py save <name> <那一版.wav>`
  → 在 `series.json` 的 `voices` 里加 `{"engine": "breeze", "model": "q4_k", "voice_id": "<name>", "chars": [...]}`（`"rotate": false` 可隐藏旧音色；频道固定键由 `fixedVoice` 指定）。
  只给描述不存片段，每句都会是另一个人。也可以从 5–15 秒的干净录音克隆：`save <name> <wav> "<逐字稿>"`（逐字稿要和录音完全一致）。
