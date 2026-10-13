'use strict';
// 哄睡着了，为什么一放就醒 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 storybook + 画风 crayon。
// 结构：对号入座。不考观众对错，给三种睡的样子，让他看一眼怀里的娃是第几种。
// 角色：他脑袋里的“小哨兵”——戴小帽子的黄色圆球，他刚睡着时还睁着眼站岗，睡沉了自己也打呼噜。比方：睡觉像下水，刚睡着浮在水面，沉到水底才放得下。
//   types：第 1 种眼珠在转、手脚抽、哼 → 活动睡眠，浮在水面，一碰就醒 → 呼吸忽快忽慢、停几秒也常见（就医界线）→ 第 2 种一动不动、气匀，沉到水底 → 第 3 种眼半睁，还没睡着
//   put  ：一放就醒不是手重，是放在了第 1 种上 → 小实验：刚睡着就放，三个里一个多 20 秒内醒 → 坐下再抱 5–8 分钟，不抽了、气匀了再放
// moment：半夜你把睡着的他往小床上一放，他眼睛睁开了（开场）；结尾是同一个画面，他睡得很沉。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', LID = '#EDBE9C', BLUSH = '#F2877C', HAIR = '#8A5A3C', WATER = '#BFE3FF', RED = '#E5484D', OKC = '#1F9D63', SENT = '#FFD23F', CAP = '#E5484D', MAT = '#FFF6E0', BGM = '#3A3470', SUIT = '#C9B8F5', SLEEVE = '#F2A0B5', TAB = '#7FB2F0', MOON = '#FFE79A';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线、半透明的薄层不走画风
  // ---------- 宝宝的头：mood 'asleep' 时闭着眼（o.rem：眼珠在眼皮底下转） ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    });
    if (mood === 'asleep') noArt(() => {
      const tt = o.t || 0;
      for (const sg of [-1, 1]) {
        const ex = sg * R * 0.33, ey = R * 0.02;
        if (o.rem) { ctx.fillStyle = LID; ell(ex + Math.sin(tt * 7 + (sg > 0 ? 0.5 : 0)) * R * 0.08, ey, R * 0.115, R * 0.1); }
        ctx.strokeStyle = '#4A3327'; ctx.lineWidth = R * 0.06; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ex, ey - R * 0.03, R * 0.17, Math.PI * 0.12, Math.PI * 0.88); ctx.stroke();
      }
      ctx.fillStyle = '#C96A5A'; ell(0, R * 0.44, R * 0.075, R * (o.rem ? 0.05 + 0.03 * Math.abs(Math.sin(tt * 3)) : 0.045));
    });
    else face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  // 小哨兵：戴红帽子的黄色圆球
  function sentinel(x, y, mood, o = {}) {
    const r = o.r || 58;
    ctx.fillStyle = CAP; ctx.beginPath(); ctx.moveTo(x - r * 0.7, y - r * 0.6); ctx.lineTo(x, y - r * 1.55); ctx.lineTo(x + r * 0.7, y - r * 0.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SENT; ell(x, y, r, r);
    face(x, y + r * 0.08, Math.max(52, r * 0.82), mood, { seed: 9, look: o.look });
  }
  // 躺着的宝宝（从上往下看）：原点在肚脐，头朝上、腿朝你
  function lying(o = {}) {
    ctx.fillStyle = SKIN;
    at(-150, 200, 0.36, 1, () => { ell(0, 90, 94, 170); ell(-12, 256, 72, 54); });
    at(150, 200, -0.36, 1, () => { ctx.fillStyle = SKIN; ell(0, 90, 94, 170); ell(12, 256, 72, 54); });
    ctx.fillStyle = SUIT; ell(0, -90, 240, 220);
    ctx.fillStyle = SKIN;
    at(-262, -170, 0.6 + (o.arm || 0), 1, () => ell(0, 0, 58, 122)); at(262, -170, -0.6 - (o.arm || 0), 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 58, 122); });
    baby(0, -380, 172, o.mood || 'asleep', { look: o.look || [0, 0.4], rem: o.rem, t: o.t, talk: o.talk });
  }
  const badge = (n, x, y, k = 1) => popAt(x, y, k, () => { ctx.fillStyle = COL.ink; ell(x, y, 74, 74); txt(String(n), x, y + 36, { size: 104, weight: 900, fam: F.disp, color: COL.bg, align: 'center' }); });

  // ======================================================================================= types：三种睡
  // 0 第一种：眼珠在转，手脚一抽一抽，还哼两声  1 这叫活动睡眠，像浮在水面，一碰就醒，刚睡着先进的就是它  2 呼吸忽快忽慢、停几秒也常见；脸色没变不用慌，嘴唇发青马上就医
  // 3 第二种：一动不动，呼吸又慢又匀，沉到水底了，不容易醒  4 第三种：眼睛半睁半闭，还没睡着
  HERO.types = S => {
    const t = S.t, c1 = S.B(1, 0.4), c2 = E.io(S.B(2, 0.4)), p2 = E.io(S.B(3, 0.9)), p3 = E.io(S.B(4, 0.7)), YS = 650, R = 172;
    const by = lerp(lerp(YS - 6 + Math.sin(t * 2.2) * 10, 1000, p2), 450, p3), one = (1 - p2) * (1 - p3);
    // 水
    const wet = E.io(S.B(1, 0.6));
    ctx.save(); ctx.globalAlpha *= wet; ctx.fillStyle = WATER; ctx.beginPath(); ctx.moveTo(70, YS); for (let x = 70; x <= 1010; x += 20) ctx.lineTo(x, YS + Math.sin(x * 0.03 + t * 2) * 7); ctx.lineTo(1010, 1300); ctx.lineTo(70, 1300); ctx.closePath(); ctx.fill(); ctx.restore();
    // 一碰就醒：水面的涟漪
    if (c1 > 0.05 && one > 0.5) noArt(() => { ctx.strokeStyle = '#5FA8E8'; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const f = (t * 0.6 + i / 3) % 1; ctx.globalAlpha = (1 - f) * c1 * (1 - c2); ctx.beginPath(); ctx.ellipse(CX, YS + 6, 220 + f * 240, 30 + f * 40, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.globalAlpha = 1; });
    // 一抽一抽的手和脚
    if (one > 0.5) { const j = Math.sin(t * 9) > 0.75 ? 16 : 0, j2 = Math.sin(t * 9 + 2) > 0.8 ? 14 : 0; ctx.fillStyle = SKIN; at(CX + 250, by + 110 - j, -0.5, 1, () => ell(0, 0, 44, 62)); at(CX - 240, by + 130 - j2, 0.5, 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 44, 62); }); }
    baby(CX, by, R, p3 > 0.5 ? 'sleepy' : 'asleep', { rem: p2 < 0.5 && p3 < 0.5, t, seed: 4 });
    // 泡在水下的那一截，罩一层水色
    noArt(() => { ctx.save(); ctx.beginPath(); ctx.rect(70, YS + 4, 940, 660); ctx.clip(); ctx.globalAlpha = 0.16 * wet; ctx.fillStyle = '#9FD2FA'; ell(CX, by, R * 1.25, R * 1.1); ctx.restore(); });
    sentinel(CX + 190, by - 170, p3 > 0.5 ? 'happy' : p2 > 0.5 ? 'sleepy' : 'neutral', { look: p2 > 0.5 ? [0, 0] : [Math.sin(t * 2.5), -0.2] });
    if (!S.cover) { emote('zzz', CX + 290, by - 250, p2 * (1 - p3), { size: 90 }); }
    // 第几种
    const n = p3 > 0.5 ? 3 : p2 > 0.5 ? 2 : 1;
    badge(n, 160, 340, n === 1 ? S.B(0, 0.3, 0.05) : 1);
    if (n < 3) popAt(CX + 80, 340, n === 1 ? c1 : S.W(3, '一动不动', 0.3), () => chip(n === 1 ? '活动睡眠 · 浅' : '安静睡眠 · 沉', CX + 80, 340, n === 1 ? COL.hot : COL.accent, 1, 52));
    // 0：第一种的三个样子
    fade(one * (1 - c2), () => {
      popAt(250, 470, S.W(0, '眼珠', 0.3), () => chip('眼珠在转', 250, 470, COL.ink, 1, 44, COL.bg));
      noArt(() => arrow(320, 520, 455, 630, COL.ink, 8, S.W(0, '眼珠', 0.3), 22));
      popAt(850, 900, S.W(0, '手脚', 0.3), () => chip('手脚一抽', 850, 900, COL.ink, 1, 44, COL.bg));
      const hum = S.W(0, '哼', 0.3) * (1 - c1); if (hum > 0.01) bubble('哼…', CX - 190, by - 20, { k: E.out(hum), side: -1, size: 44 });
      popAt(CX, 1190, S.W(1, '水面', 0.3), () => chip('浮在水面 · 一碰就醒', CX, 1190, COL.hot, 1, 52));
    });
    // 2：呼吸忽快忽慢，停几秒也常见
    fade(c2 * (1 - p2), () => {
      card({ x: 110, y: 930, w: 860, h: 170 }, {});
      txt('呼吸', 140, 985, { size: 34, weight: 800, color: COL.dim });
      noArt(() => { ctx.strokeStyle = COL.accent; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); const head = clamp(S.F(2, 0.02, 0.45)) * 800; for (let i = 0; i <= head; i += 6) { const f = i / 800, amp = f > 0.52 && f < 0.72 ? 0 : (f < 0.3 ? 46 : f < 0.52 ? 22 : 38), fr = f < 0.3 ? 0.11 : f < 0.52 ? 0.2 : 0.07, yy = 1040 - Math.sin(i * fr) * amp; i ? ctx.lineTo(140 + i, yy) : ctx.moveTo(140 + i, yy); } ctx.stroke(); });
      popAt(700, 925, S.W(2, '停几秒', 0.3), () => chip('停几秒', 700, 925, COL.ink, 1, 38, COL.bg));
      popAt(290, 1180, S.W(2, '常见', 0.3), () => chip('脸色没变 · 不用慌', 290, 1180, OKC, 1, 42, '#FFFFFF'));
      popAt(770, 1180, S.W(2, '嘴唇', 0.3), () => chip('嘴唇发青 · 马上就医', 770, 1180, RED, 1, 42, '#FFFFFF'));
    });
    // 3：第二种
    fade(p2 * (1 - p3), () => {
      popAt(215, 1000, S.W(3, '一动不动', 0.3), () => chip('一动不动', 215, 1000, COL.ink, 1, 44, COL.bg));
      popAt(CX - 150, 745, S.W(3, '又慢又匀', 0.3), () => chip('呼吸又慢又匀', CX - 150, 745, COL.ink, 1, 46, COL.bg));
      popAt(CX, 1250, S.W(3, '水底', 0.3), () => chip('沉到水底 · 不容易醒', CX, 1250, COL.accent, 1, 52));
    });
    // 4：第三种
    fade(p3, () => {
      popAt(CX, 760, S.W(4, '半睁', 0.3), () => chip('眼睛半睁半闭', CX, 760, COL.ink, 1, 50, COL.bg));
      popAt(CX, 900, S.W(4, '还没睡着', 0.3), () => chip('还没睡着', CX, 900, COL.hot, 1, 72));
    });
    txt('示意', 100, 1310, { size: 26, color: COL.dim });
  };

  // ======================================================================================= put：什么时候放
  // 0 一放就醒，多半不是你手重，是放在了第一种上  1 小实验：刚睡着就放，三个里有一个多，二十秒内就醒  2 坐下再抱五到八分钟，等他不抽了、呼吸匀了，再放
  HERO.put = S => {
    const t = S.t, b = E.io(S.B(1, 0.5)), c = E.io(S.B(2, 0.5));
    const swaddled = (x, y, R, mood, o) => { ctx.fillStyle = SUIT; ell(x, y + R * 1.55, R * 0.92, R * 1.15); baby(x, y, R, mood, o); };
    // ---- 0：放在了第一种上
    fade(1 - b, () => {
      const k = clamp((t - S.beat(0) - 0.2) / Math.max(0.8, S.cues[0].dur * 0.45)), y = lerp(430, 800, E.io(k)), woke = clamp((t - S.beat(0) - 0.2 - Math.max(0.8, S.cues[0].dur * 0.45) - 0.25) / 0.2);
      fillR({ x: 110, y: 900, w: 860, h: 330 }, MAT, 60);
      noArt(() => arrow(CX + 300, 420, CX + 300, 620, COL.ink, 12, (1 - k) * S.B(0, 0.3), 30));
      swaddled(CX, y, 150, woke > 0.5 ? 'surprised' : 'asleep', { rem: true, t, seed: 4 });
      sentinel(CX + 200, y - 150, woke > 0.5 ? 'scared' : 'neutral', { look: [Math.sin(t * 2.5), 0] });
      if (!S.cover) emote('bang', CX - 230, y - 150, woke, { size: 130 });
      badge(1, 160, 340, S.W(0, '第一种', 0.3));
      popAt(CX + 90, 340, S.W(0, '手重', 0.3), () => chip('不是你手重', CX + 90, 340, COL.ink, 1, 50, COL.bg));
      popAt(CX, 1275, S.W(0, '第一种', 0.3), () => chip('是放在了第 1 种上', CX, 1275, COL.hot, 1, 54));
    });
    // ---- 1：小实验
    fade(b * (1 - c), () => {
      popAt(CX, 330, S.B(1, 0.3, 0.1), () => chip('刚睡着 · 就放下', CX, 330, COL.ink, 1, 52, COL.bg));
      const w = S.W(1, '一个多', 0.3);
      [230, 540, 850].forEach((x, i) => { popAt(x, 600, S.B(1, 0.3, 0.15 + i * 0.12), () => baby(x, 600, 125, i === 0 && w > 0.5 ? 'surprised' : i === 1 && w > 0.5 ? 'sleepy' : 'asleep', { rem: true, t: t + i, seed: 3 + i })); });
      if (!S.cover) emote('bang', 350, 470, w, { size: 110 });
      const k = S.W(1, '二十秒', 0.4);
      popAt(CX, 980, k, () => { ctx.fillStyle = COL.panel; ell(CX, 980, 150, 150); noArt(() => { ctx.strokeStyle = COL.hot; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(CX, 980, 128, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(k) * 0.33); ctx.stroke(); }); txt('20', CX, 1000, { size: 120, weight: 900, fam: F.disp, color: COL.ink, align: 'center' }); txt('秒', CX, 1066, { size: 44, weight: 800, color: COL.dim, align: 'center' }); });
      popAt(CX, 1200, k, () => chip('3 个里 1 个多 · 20 秒内就醒', CX, 1200, COL.hot, 1, 48));
      txt('21 个宝宝的小实验', CX, 1290, { size: 30, color: COL.dim, align: 'center' });
    });
    // ---- 2：再抱五到八分钟
    fade(c, () => {
      const still = S.W(2, '不抽了', 0.3), kk = clamp(S.F(2, 0.05, 0.5));
      popAt(290, 330, S.W(2, '坐下', 0.3), () => chip('坐下 · 再抱', 290, 330, COL.ink, 1, 52, COL.bg));
      ctx.fillStyle = COL.panel; ell(290, 600, 170, 170);
      noArt(() => { ctx.strokeStyle = COL.accent; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(290, 600, 142, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * kk); ctx.stroke(); });
      txt('5–8', 290, 620, { size: 104, weight: 900, fam: F.disp, color: COL.ink, align: 'center' }); txt('分钟', 290, 690, { size: 44, weight: 800, color: COL.dim, align: 'center' });
      swaddled(760, 520, 150, 'asleep', { rem: still < 0.5, t, seed: 4 });
      sentinel(760 + 190, 520 - 150, still > 0.5 ? 'sleepy' : 'neutral', { look: still > 0.5 ? [0, 0] : [Math.sin(t * 2.5), 0] });
      if (!S.cover) emote('zzz', 1000, 300, still, { size: 80 });
      popAt(290, 900, still, () => chip('不抽了', 290, 900, OKC, 1, 58, '#FFFFFF'));
      popAt(760, 900, S.W(2, '呼吸匀了', 0.3), () => chip('呼吸匀了', 760, 900, OKC, 1, 58, '#FFFFFF'));
      popAt(CX, 1110, S.W(2, '再放', 0.35), () => chip('再放', CX, 1110, COL.accent, 1, 104));
    });
  };

  // ======================================================================================= moment：往小床上一放，他眼睛睁开了
  // 开场（'open'）：夜里，你托着睡着的他往小床上放；刚挨到床，他眼睛睁开，嘴一张。结尾（'close'）：同一个画面，他睡得很沉，头顶飘着 zzz。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, k = close ? 1 : clamp(u / 1.0), woke = close ? 0 : clamp((u - 1.15) / 0.15), cry = close ? 0 : clamp((u - 2.1) / 0.3), away = close ? 1 : clamp((u - 1.2) / 0.5);
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BGM, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.fillStyle = MOON; ell(890, 330, 70, 70); noArt(() => { ctx.fillStyle = BGM; ell(925, 305, 62, 62); });
    fillR({ x: 70, y: 420, w: 940, h: 1000 }, MAT, 80);
    noArt(() => { ctx.fillStyle = 'rgba(40,30,90,0.16)'; ell(CX, 900, 300 - 40 * (1 - k), 330 - 40 * (1 - k)); });
    at(CX, lerp(790, 860, E.io(k)), 0, lerp(1.08, 1, E.io(k)), () => lying({ mood: cry > 0.5 ? 'sad' : woke > 0.5 ? 'surprised' : 'asleep', rem: !close, t: S.t, talk: cry > 0.5 ? 0.9 : 0, arm: woke * 0.25 }));
    if (!close) emote('bang', CX + 320, 400, woke * (1 - cry), { size: 150 }); else emote('zzz', CX + 300, 360, 1, { size: 130 });
    [-1, 1].forEach(sg => { ctx.save(); ctx.translate(CX + sg * (300 + 150 * away), 1290 + 260 * away); ctx.rotate(sg * (-0.25 - 0.2 * away)); fillR({ x: -78, y: -20, w: 156, h: 300 }, SLEEVE, 30); fit({ x: -125, y: -300, w: 250, h: 350 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore(); });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：裹着小被子、眼睛瞪得溜圆的宝宝。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 820, b.h / 900);
    posterBg('#F7B6CF', '#3A2A8C', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.fillStyle = SUIT; ell(0, 420, 330, 300);
    baby(0, -70, 340, 'surprised', { seed: 4 });
    ctx.restore();
  };
})();
