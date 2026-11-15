# 竖屏样式检查

每种模板各一场的竖屏（1080×2160）检查片，不是正式节目，不需要配音。改了 `engine/` 里的模板或排版后跑一遍，看 `build/check/sheet-*.png`：

```bash
mkdir -p demo/gallery-portrait/build
node -e 'const fs=require("fs"),d="demo/gallery-portrait/",ep=JSON.parse(fs.readFileSync(d+"episode.json","utf8")),out=[];ep.scenes.forEach((s,i)=>s.cues.forEach((c,k)=>out.push({id:`s${i}c${k}`,scene:i,say:c.say,sub:c.sub||"",gap:k+1===s.cues.length?0.8:0.35,file:"none.mp3",dur:2.6})));fs.writeFileSync(d+"build/cues.timed.json",JSON.stringify(out))'
node tools/timeline.mjs demo/gallery-portrait && node tools/render.mjs demo/gallery-portrait --check
```

`TEXT HEAVY` 在这里是预期的（检查片故意把文字写满）；`FILM ERRORS` 不应该出现。`assets` 是指向 `../gallery/assets` 的链接。
