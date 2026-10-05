# 配乐和音效试听

`node tools/audio.mjs --sampler` 生成。每种配乐两段（同一种情绪、两期不同的随机搭配），先安静的开头，4 秒后进入主场景的完整编配。

| 文件 | 情绪 | 这一段的搭配 |
|---|---|---|
| `curious-1.mp3` | 好奇，小调，轻快：大多数“为什么”类题目 | bpm=93 key=-2 lead=pluck pad=glass bass=sustain drums=shaker arp=updown |
| `curious-2.mp3` | 好奇，小调，轻快：大多数“为什么”类题目 | bpm=91 key=-1 lead=pluck pad=warm bass=pulse drums=rim arp=updown |
| `bright-1.mp3` | 明快，大调：生活小窍门、轻松的题目 | bpm=101 key=-2 lead=marimba pad=warm bass=sustain drums=shaker arp=weave |
| `bright-2.mp3` | 明快，大调：生活小窍门、轻松的题目 | bpm=104 key=+2 lead=bell pad=glass bass=sustain drums=backbeat arp=weave |
| `calm-1.mp3` | 安静，慢：自然、人体、夜晚 | bpm=79 key=+0 lead=pluck pad=strings bass=sustain drums=brush arp=slow |
| `calm-2.mp3` | 安静，慢：自然、人体、夜晚 | bpm=87 key=-2 lead=pluck pad=warm bass=sustain drums=none arp=slow |
| `warm-1.mp3` | 温暖：节日、家里的事、吃的 | bpm=103 key=-1 lead=epiano pad=strings bass=sustain drums=backbeat arp=weave |
| `warm-2.mp3` | 温暖：节日、家里的事、吃的 | bpm=107 key=+2 lead=pluck pad=strings bass=sustain drums=shaker arp=weave |
| `playful-1.mp3` | 俏皮，带摇摆：反常识的小实验、动物、好玩的题目 | bpm=109 key=+2 lead=pluck pad=warm bass=pulse drums=backbeat arp=updown swing |
| `playful-2.mp3` | 俏皮，带摇摆：反常识的小实验、动物、好玩的题目 | bpm=109 key=+0 lead=pluck pad=warm bass=octave drums=shaker arp=updown swing |
| `tech-1.mp3` | 科技感，脉冲低音：数码、网络、AI、工程 | bpm=108 key=-1 lead=square pad=glass bass=octave drums=soft arp=weave |
| `tech-2.mp3` | 科技感，脉冲低音：数码、网络、AI、工程 | bpm=106 key=+2 lead=pluck pad=glass bass=octave drums=soft arp=weave |
| `wonder-1.mp3` | 辽阔，慢，钟声：天文、地理、很大或很久的东西 | bpm=77 key=-1 lead=epiano pad=glass bass=sustain drums=none arp=slow |
| `wonder-2.mp3` | 辽阔，慢，钟声：天文、地理、很大或很久的东西 | bpm=75 key=+2 lead=epiano pad=glass bass=sustain drums=none arp=updown |
| `mystery-1.mp3` | 悬疑，稀疏：谜题、错觉、“其实不是你想的那样” | bpm=82 key=-1 lead=pluck pad=warm bass=sustain drums=rim arp=weave |
| `mystery-2.mp3` | 悬疑，稀疏：谜题、错觉、“其实不是你想的那样” | bpm=81 key=-2 lead=bell pad=warm bass=sustain drums=clock arp=slow |
| `lofi-1.mp3` | 松弛，慵懒的鼓和电钢：消费、心理、慢慢聊的题目 | bpm=86 key=-2 lead=epiano pad=warm bass=octave drums=lofi arp=slow swing |
| `lofi-2.mp3` | 松弛，慵懒的鼓和电钢：消费、心理、慢慢聊的题目 | bpm=79 key=+2 lead=epiano pad=warm bass=sustain drums=lofi arp=slow swing |

`sfx.mp3`：全部音效，每 1.5 秒一个，顺序是：

1. blip（0.6s）　2. pop（2.1s）　3. thud（3.6s）　4. whoosh（5.1s）　5. sweep（6.6s）　6. rise（8.1s）　7. swell（9.6s）　8. shutter（11.1s）　9. bloom（12.6s）　10. ding（14.1s）　11. chime（15.6s）　12. sparkle（17.1s）　13. tick（18.6s）　14. count（20.1s）　15. click（21.6s）　16. tap（23.1s）　17. brake（24.6s）　18. drop（26.1s）　19. up（27.6s）　20. zap（29.1s）　21. bubble（30.6s）　22. pour（32.1s）　23. wind（33.6s）　24. heartbeat（35.1s）　25. stamp（36.6s）　26. success（38.1s）　27. fail（39.6s）

听完后告诉 Claude 哪些情绪、乐器或音效不好听，就从池子里去掉（`tools/audio.mjs` 的 `MOODS`）。
