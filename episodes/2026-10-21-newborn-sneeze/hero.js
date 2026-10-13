'use strict';
// 宝宝老打喷嚏，是感冒了吗 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 cutout（每个实心形状带投影）。
// 结构：角色自述。全片由一小团绒毛“毛毛”用第一人称讲：被吸进鼻子、卡住、被一个喷嚏轰出来，再看外面的大人慌成一团。
// 比方：他的鼻子是一条吸管那么窄的单行道，不会“倒车”擤出来，喷嚏是唯一的清障车。
//   ride ：大人的鼻子是马路，他的只有吸管细 → 我卡住了，旁边还有奶和鼻涕 → 他还不会擤，又只习惯用鼻子喘气 → 鼻子一痒，阿嚏，我被轰出来（结局）
//   after：外面的大人慌了，快加衣服 → 不是的，他在打扫鼻子，扫的就是我 → 要留意跟喷嚏一起来的：咳嗽、喘得快、不肯吃、没精神、发烧（转给）→ 吃得好睡得好，就让他打
// moment：小毯子上飘起一小团绒毛，被他一口气吸进鼻子，他小脸一皱（开场）；结尾是同一个画面，他“阿嚏”一声，绒毛飘走了。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', SKIN2 = '#F3C8A6', BLUSH = '#F2877C', HAIR = '#8A5A3C', GREY = '#C9CED6', MHAIR = '#4A3327', WALL = '#F2A39C', INNER = '#FFE4DE', FL = '#FFF3C4', MILK = '#FFFFFF', SNOT = '#CFE08A', RED = '#E5484D', OKC = '#1F9D63', BGM = '#BFE6F5', BLANKET = '#F6B6C8', SUIT = '#FFD36B', COAT = '#7FB2F0';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线、半透明的薄层不带投影
  function burst(s, x, y, k, sc = 1, col = '#FFE23D') {
    const wd = s.length > 1 ? 1.5 : 1;
    popAt(x, y, k, () => {
      ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = (i % 2 ? 78 : 130) * sc; ctx.lineTo(x + Math.cos(a) * r * wd, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
      txt(s, x, y + 34 * sc, { size: 96 * sc, weight: 900, color: RED, align: 'center' });
    });
  }
  // ---------- 宝宝的头：mood 'sneeze' 是眼睛挤成 > <、嘴张大；o.nose 画出小鼻子 ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    });
    if (mood === 'sneeze') noArt(() => {
      ctx.strokeStyle = '#4A3327'; ctx.lineWidth = R * 0.065; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * R * 0.48, -R * 0.12); ctx.lineTo(sg * R * 0.22, R * 0.0); ctx.lineTo(sg * R * 0.48, R * 0.12); ctx.stroke(); }
      ctx.fillStyle = '#8A3B3B'; ell(0, R * 0.54, R * 0.24, R * 0.2); ctx.fillStyle = '#F28A8A'; ell(0, R * 0.63, R * 0.13, R * 0.08);
    });
    else face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    if (o.nose) noArt(() => { ctx.fillStyle = '#EDB595'; ell(0, R * 0.2, R * 0.13, R * 0.09); ctx.fillStyle = '#B9785F'; ell(-R * 0.05, R * 0.22, R * 0.03, R * 0.024); ell(R * 0.05, R * 0.22, R * 0.03, R * 0.024); });
    ctx.restore();
  }
  function granny(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = GREY; ell(0, -R * 1.02, R * 0.4, R * 0.34); ell(0, -R * 0.06, R * 1.04, R * 1.0);
    ctx.fillStyle = SKIN2; ell(0, R * 0.12, R * 0.88, R * 0.88);
    ctx.fillStyle = GREY; ctx.beginPath(); ctx.arc(0, -R * 0.02, R * 0.96, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); ctx.fill();
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 11 });
    noArt(() => { ctx.strokeStyle = '#7A4B2A'; ctx.lineWidth = R * 0.055; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * R * 0.27, R * 0.2, R * 0.21, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.06, R * 0.2); ctx.lineTo(R * 0.06, R * 0.2); ctx.stroke(); });
    ctx.restore();
  }
  function mom(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = MHAIR; ell(0, R * 0.16, R * 1.08, R * 1.2);
    ctx.fillStyle = SKIN; ell(0, R * 0.1, R * 0.86, R * 0.88);
    ctx.fillStyle = MHAIR; ctx.beginPath(); ctx.arc(0, 0, R * 0.96, Math.PI * 1.06, Math.PI * 1.94); ctx.closePath(); ctx.fill();
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 5 });
    ctx.restore();
  }
  // 毛毛：一小团绒毛
  function fluff(x, y, r, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1); ctx.rotate(o.rot || 0);
    ctx.fillStyle = FL; for (let i = 0; i < 9; i++) { const a = i * Math.PI * 2 / 9 + 0.3; ell(Math.cos(a) * r * 0.78, Math.sin(a) * r * 0.78, r * 0.4, r * 0.4); } ell(0, 0, r * 0.92, r * 0.92);
    ctx.restore();
    if (mood) face(x, y + r * 0.05, Math.max(52, r * 0.7), mood, { seed: 3, look: o.look, talk: o.talk });
  }
  // 一段鼻道：上下两道壁，中间是通道
  function tunnel(yc, h, wall = 70) {
    fillR({ x: 40, y: yc - h / 2 - wall, w: W - 80, h: h + wall * 2 }, WALL, 50);
    noArt(() => fillR({ x: 40, y: yc - h / 2, w: W - 80, h }, INNER, 0));
  }

  // ======================================================================================= ride：卡在鼻子里
  // 0 这儿可真窄：大人的鼻子是条马路，他的只有吸管那么细  1 我卡住了，旁边还挤着一点奶、一点鼻涕  2 他还不会擤鼻涕，又只习惯用鼻子喘气，堵不得  3 他只有一招：鼻子一痒，阿嚏，我被轰出来（结局）
  HERO.ride = S => {
    const t = S.t, p = E.io(S.B(1, 0.6)), c2 = E.io(S.B(2, 0.4)), c3 = S.B(3, 0.3), d0 = S.cues[0].dur, d3 = S.cues[3].dur;
    const yc = lerp(930, 660, p), h = lerp(170, 230, p), r = lerp(74, 100, p);
    // ---- 0：大人的马路
    fade(1 - p, () => {
      tunnel(470, 290, 40);
      const f = ((t - S.beat(0)) * 0.45) % 1; fluff(lerp(-60, 1140, f), 470 + Math.sin(f * 12) * 40, 34);
      popAt(300, 300, S.W(0, '大人', 0.3), () => chip('大人的鼻子', 300, 300, COL.ink, 1, 44, COL.bg));
      popAt(800, 470, S.W(0, '马路', 0.3), () => chip('马路', 800, 470, COL.accent, 1, 60));
      popAt(300, 790, S.W(0, '他的', 0.3), () => chip('他的鼻子', 300, 790, COL.ink, 1, 44, COL.bg));
      popAt(760, 1130, S.W(0, '吸管', 0.3), () => chip('吸管那么细', 760, 1130, COL.hot, 1, 56));
    });
    // ---- 他的那条窄道
    const itch = clamp((t - S.beat(3) - d3 * 0.3) / 0.5) * (1 - clamp((t - S.beat(3) - d3 * 0.55) / 0.2)), go = clamp((t - S.beat(3) - d3 * 0.55) / 0.45);
    ctx.save(); ctx.translate(Math.sin(t * 40) * 7 * itch, 0);
    tunnel(yc, h);
    ctx.restore();
    // 奶和鼻涕
    popAt(CX + 190, yc + h / 2 - 34, S.W(1, '奶', 0.3) * (1 - go), () => { ctx.fillStyle = MILK; ell(CX + 190, yc + h / 2 - 34, 46, 34); });
    popAt(CX - 200, yc - h / 2 + 36, S.W(1, '鼻涕', 0.3) * (1 - go), () => { ctx.fillStyle = SNOT; ell(CX - 200, yc - h / 2 + 36, 52, 36); });
    // 堵住的气
    if (c2 > 0.05 && go <= 0) noArt(() => { for (let i = 0; i < 3; i++) { const f = (t * 0.9 + i / 3) % 1; arrow(90 + f * 200, yc - 40 + i * 40, 150 + f * 200, yc - 40 + i * 40, COL.accent, 9, c2 * (1 - f), 20); } });
    // 毛毛
    const enter = E.out(clamp((t - S.beat(0) - d0 * 0.45) / 1.0)), fx = go > 0 ? lerp(CX, W + 260, E.in(go)) : lerp(-120, CX, enter);
    if (fx < W + 200) fluff(fx, yc, r, go > 0 ? 'joy' : itch > 0.2 ? 'surprised' : p > 0.5 ? (c2 > 0.5 ? 'sad' : 'scared') : 'happy', { sx: go > 0 ? 1.3 : 1 + 0.12 * p, sy: go > 0 ? 0.8 : 1 - 0.1 * p, look: [0.6, 0] });
    if (go > 0 && go < 1) noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { ctx.globalAlpha = 1 - go; ctx.beginPath(); ctx.moveTo(fx - 160 - i * 70, yc - 60 + i * 40); ctx.lineTo(fx - 300 - i * 70, yc - 60 + i * 40); ctx.stroke(); } ctx.globalAlpha = 1; });
    // 1：卡住了
    fade(p * (1 - c2), () => {
      popAt(CX, 360, S.W(1, '卡住', 0.3), () => chip('卡住了', CX, 360, COL.hot, 1, 76));
      if (!S.cover) emote('sweat', CX + 130, yc - 150, S.W(1, '卡住', 0.3), { size: 90 });
      popAt(CX + 250, yc + h / 2 + 150, S.W(1, '奶', 0.3), () => chip('一点奶', CX + 250, yc + h / 2 + 150, COL.panel, 1, 44, COL.ink));
      popAt(CX - 250, yc + h / 2 + 150, S.W(1, '鼻涕', 0.3), () => chip('一点鼻涕', CX - 250, yc + h / 2 + 150, COL.panel, 1, 44, COL.ink));
    });
    // 2：不会擤，又只习惯用鼻子喘气
    fade(c2 * (1 - c3), () => {
      popAt(300, 1030, S.W(2, '清干净', 0.3), () => { card({ x: 90, y: 940, w: 420, h: 180 }, {}); txt('还不会', 300, 1010, { size: 44, weight: 800, color: COL.dim, align: 'center' }); txt('擤鼻涕', 300, 1078, { size: 62, weight: 900, color: RED, align: 'center' }); });
      popAt(780, 1030, S.W(2, '鼻子喘气', 0.3), () => { card({ x: 570, y: 940, w: 420, h: 180 }, {}); txt('只习惯用', 780, 1010, { size: 44, weight: 800, color: COL.dim, align: 'center' }); txt('鼻子喘气', 780, 1078, { size: 62, weight: 900, color: COL.accent, align: 'center' }); });
      popAt(CX, 360, S.W(2, '堵不得', 0.3), () => chip('堵不得', CX, 360, COL.hot, 1, 76));
    });
    // 3：鼻子一痒——阿嚏
    fade(c3, () => {
      popAt(CX, 360, S.W(3, '一招', 0.3) * (1 - clamp(go * 4)), () => chip('他只有一招', CX, 360, COL.ink, 1, 56, COL.bg));
      if (itch > 0.05) noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = itch; for (const [x0, y0] of [[CX - 200, yc - h / 2 - 22], [CX + 120, yc - h / 2 - 22], [CX - 60, yc + h / 2 + 22]]) { ctx.beginPath(); for (let i = 0; i < 6; i++) ctx.lineTo(x0 + i * 26, y0 + (i % 2 ? -14 : 14)); ctx.stroke(); } ctx.globalAlpha = 1; });
      popAt(CX, yc + h / 2 + 160, itch, () => chip('鼻子一痒', CX, yc + h / 2 + 160, COL.panel, 1, 50, RED));
      burst('阿嚏', CX, 430, go, 1.2);
      popAt(CX, 1100, clamp(go * 2), () => chip('一个喷嚏 · 把我轰了出来', CX, 1100, COL.accent, 1, 54));
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= after：外面的大人
  // 0 外面的大人慌了：是不是着凉了？快加衣服  1 不是的，他只是在打扫鼻子，扫的就是我  2 要留意跟喷嚏一起来的：咳嗽、喘得快、不肯吃、没精神、发烧，去看医生（转给）  3 他吃得好、睡得好，那就让他打
  HERO.after = S => {
    const t = S.t, b = E.io(S.B(1, 0.5)), c = E.io(S.B(2, 0.5)), d = E.io(S.B(3, 0.5));
    // ---- 0–1：大人慌了；毛毛在一边看
    fade(1 - c, () => {
      const coat = S.W(0, '加衣服', 0.4);
      ctx.fillStyle = SUIT; ell(CX, 900, 190, 200);
      if (coat > 0.05) popAt(CX, 900, coat, () => { ctx.fillStyle = COAT; ell(CX, 910, 240, 230); ctx.fillStyle = '#F2A0B5'; ell(CX, 930, 290, 200); });
      baby(CX, 650, 160, b > 0.5 ? 'happy' : 'surprised', { nose: true, seed: 6 });
      granny(190, 520, 120, b > 0.5 ? 'neutral' : 'scared', { look: [0.7, 0.3], talk: b > 0.5 ? 0 : 0.6 });
      mom(890, 520, 120, b > 0.5 ? 'neutral' : 'scared', { look: [-0.7, 0.3], talk: b > 0.5 ? 0 : 0.5 });
      bubble('着凉了？', 250, 380, { k: E.out(S.W(0, '着凉', 0.3)) * (1 - b), side: 1, size: 46 });
      bubble('快*加衣服*！', 830, 380, { k: E.out(coat) * (1 - b), side: -1, size: 46 });
      const fy = 1130 + Math.sin(t * 2.4) * 14;
      fluff(CX + 260, fy, 84, b > 0.5 ? 'joy' : 'smug', { look: [-0.6, -0.4], talk: b > 0.5 ? 0.5 : 0 });
      bubble('扫的是*我*', CX + 220, fy - 110, { k: E.out(S.W(1, '就是我', 0.3)), side: -1, size: 46 });
      popAt(CX - 120, 1210, S.W(1, '打扫', 0.3), () => chip('不是着凉 · 是在打扫鼻子', CX - 120, 1210, COL.accent, 1, 48));
    });
    // ---- 2：跟喷嚏一起来的
    fade(c * (1 - d), () => {
      popAt(CX, 320, S.B(2, 0.4, 0.1), () => chip('要留意 · 跟喷嚏一起来的', CX, 320, COL.ink, 1, 48, COL.bg));
      [['咳嗽', '咳嗽'], ['喘得比平时快', '喘得'], ['不肯吃', '不肯吃'], ['没精神', '没精神'], ['发烧', '发烧']].forEach(([name, w], i) => {
        const x = i === 4 ? CX : 300 + (i % 2) * 480, y = 490 + Math.floor(i / 2) * 180;
        popAt(x, y, S.W(2, w, 0.3), () => { card({ x: x - 215, y: y - 72, w: 430, h: 144 }, {}); fillR({ x: x - 215, y: y - 72, w: 26, h: 144 }, RED, 10); txt(name, x + 10, y + 20, { size: name.length > 4 ? 50 : 62, weight: 900, color: RED, align: 'center' }); });
      });
      popAt(CX, 1140, S.W(2, '看医生', 0.35), () => chip('去看医生', CX, 1140, COL.hot, 1, 76));
    });
    // ---- 3：吃得好、睡得好，就让他打
    fade(d, () => {
      baby(CX, 600, 230, 'joy', { nose: true, seed: 4 });
      burst('阿嚏', CX + 290, 360, S.W(3, '让他打', 0.3), 0.7);
      popAt(280, 960, S.W(3, '吃得好', 0.35), () => chip('吃得好', 280, 960, OKC, 1, 60, '#FFFFFF'));
      popAt(770, 960, S.W(3, '睡得好', 0.35), () => chip('睡得好', 770, 960, OKC, 1, 60, '#FFFFFF'));
      popAt(CX, 1150, S.W(3, '让他打', 0.35), () => chip('那就让他打', CX, 1150, COL.accent, 1, 72));
    });
  };

  // ======================================================================================= moment：一小团绒毛被他吸进了鼻子
  // 开场（'open'）：小毯子上飘起一小团绒毛，打着转被他一口气吸进鼻子；他鼻子一皱，小脸挤成一团。结尾（'close'）：同一个画面，他“阿嚏”一声，绒毛飘走了。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, R = 290, hx = CX, hy = 620, nx = hx, ny = hy + R * 0.2;
    const k = close ? 1 : clamp((u - 0.25) / 1.05), inn = close ? 1 : clamp((k - 0.75) / 0.25), scr = close ? 1 : clamp((u - 2.0) / 0.25);
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BGM, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.fillStyle = SUIT; ell(hx, 1010, 300, 240);
    fillR({ x: 40, y: 1010, w: 1000, h: 420 }, BLANKET, 90);
    noArt(() => { ctx.fillStyle = '#FBD4DF'; for (let i = 0; i < 14; i++) ell(120 + (i % 7) * 140, 1090 + Math.floor(i / 7) * 130 + (i % 2) * 40, 18, 18); });
    baby(hx, hy + (scr > 0 && !close ? Math.sin(S.t * 30) * 4 * scr : 0), R, close ? 'sneeze' : scr > 0.5 ? 'sneeze' : inn > 0.6 ? 'surprised' : 'happy', { nose: true, look: [0.3, 0.6], seed: 6 });
    if (!close) {
      // 吸气的线
      if (k > 0.3 && inn < 1) noArt(() => { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (let i = 0; i < 4; i++) { const f = (S.t * 1.6 + i / 4) % 1, a = Math.PI * 0.2 + i * 0.35; ctx.globalAlpha = 0.8 * f; ctx.beginPath(); ctx.moveTo(nx + Math.cos(a) * (260 - 200 * f), ny + Math.sin(a) * (260 - 200 * f)); ctx.lineTo(nx + Math.cos(a) * (200 - 180 * f), ny + Math.sin(a) * (200 - 180 * f)); ctx.stroke(); } ctx.globalAlpha = 1; });
      const fx = lerp(790, nx, E.io(k)) + Math.sin(k * 9) * 60 * (1 - k), fy = lerp(1070, ny, E.io(k)), s = 1 - 0.85 * inn;
      if (inn < 1) { ctx.save(); ctx.translate(fx, fy); ctx.scale(s, s); ctx.translate(-fx, -fy); fluff(fx, fy, 92, inn > 0.1 ? 'scared' : 'happy', { rot: k * 5, look: [-0.5, -0.5] }); ctx.restore(); }
      emote('what', hx + 330, 360, clamp((u - 1.4) / 0.2) * (1 - scr), { size: 150 });
      emote('bang', hx + 330, 360, scr, { size: 150 });
    } else {
      burst('阿嚏', hx + 240, 300, 1, 1.0);
      const f = (S.u * 0.25) % 1; fluff(hx + 150 + f * 420, ny + 120 - f * 300 + Math.sin(S.t * 3) * 14, 80, 'joy', { look: [0.5, -0.5] });
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：正打喷嚏的宝宝，小脸挤成一团。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 820, b.h / 860);
    posterBg('#FFE9A8', '#F27B35', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (!S.layout) { ctx.fillStyle = SUIT; ell(0, 430, 320, 260); }
    baby(0, S.layout ? 30 : -40, S.layout ? 380 : 340, 'sneeze', { nose: true, seed: 4 });
    fluff(350, 230, 76);
    if (!S.layout) burst('阿嚏', 300, -330, 1, 1.1);
    ctx.restore();
  };
})();
