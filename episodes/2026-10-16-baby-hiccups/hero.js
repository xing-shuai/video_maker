'use strict';
// 宝宝为什么老打嗝 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 pop + 画风 cutout（每个实心形状自带投影）。
// 角色：膈肌“小膈”——胸口和肚子之间那层会一上一下的肌肉，想稳稳地帮他喘气；胃一鼓起来顶到它，它吓得一抽。比方：膈肌是楼上楼下之间的弹力楼板，胃是楼下的气球。
//   jump：膈肌一上一下他才喘得了气 → 奶喝急了吞了气，胃鼓起来顶到它 → 它猛地一抽，嗓子关上：嗝 → 确切原因没弄清，吃得急、吃得撑最常见
//   calm：他多半不难受，烦到的是大人（反转）→ 老打嗝还总吐、咳、哭闹：问医生 → 娘胎里 9 周就会打嗝 → 停一停、换姿势拍拍嗝，5–10 分钟不停再喂几口
// moment：刚喂完奶，你把他竖起来抱着，他一抖、又一抖（开场）；结尾是同一个画面，他不打了，冲你笑。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', BODY = '#FDE7D3', LUNG = '#F59AA5', MUSCLE = '#D95B43', STOM = '#F7B24A', THROAT = '#F3B3A6', RED = '#E5484D', OKC = '#1F9D63', SLEEVE = '#7A4FD0', SUIT = '#58B7F0', BGY = '#FFD44D', WOMB = '#F58FA8', WOMB_IN = '#FBD3DB', TAB = '#4F8FE0';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线、半透明的薄层不要投影
  const pulse = k => (k <= 0 ? 0 : k < 0.2 ? k / 0.2 : Math.max(0, 1 - (k - 0.2) / 0.8));               // 一个嗝：很快抽上去，慢一点回来
  const every = (t, t0, period) => (t < t0 ? 0 : pulse(((t - t0) % period) / 0.45));
  // “嗝！”的爆炸贴纸
  function hic(x, y, k, s = 1) {
    popAt(x, y, k, () => {
      ctx.fillStyle = '#FFE23D'; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = (i % 2 ? 78 : 130) * s; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
      txt('嗝', x, y + 36 * s, { size: 104 * s, weight: 900, color: RED, align: 'center' });
    });
  }
  // ---------- 宝宝的头（有脸） ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    });
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  // 小膈：一块拱起来的肌肉。yb 是两头搭着的高度，apex 是中间拱起多高
  function dome(yb, apex, mood, o = {}) {
    const x0 = o.x0 ?? 215, x1 = o.x1 ?? 865, xm = (x0 + x1) / 2;
    ctx.fillStyle = MUSCLE; ctx.beginPath(); ctx.moveTo(x0, yb); ctx.quadraticCurveTo(xm, yb - 2 * apex, x1, yb); ctx.lineTo(x1, yb + 84); ctx.quadraticCurveTo(xm, yb + 150 - 2 * apex, x0, yb + 84); ctx.closePath(); ctx.fill();
    if (mood) face(xm, yb - apex + 70, o.fr || 68, mood, { seed: 5, look: o.look, ink: '#3A1410' });
  }

  // ======================================================================================= jump：嗝从哪来
  // 0 胸口和肚子中间隔着膈肌，它一上一下他才喘得了气  1 奶喝急了吞了空气，胃鼓起来顶到它  2 它猛地一抽，嗓子啪地关上——嗝  3 确切原因没弄清，吃得急、吃得撑最常见
  HERO.jump = S => {
    const t = S.t, fill = E.io(S.F(1, 0.1, Math.max(0.8, S.cues[1].dur * 0.6))), hit = S.W(1, '顶到', 0.3);
    const P = Math.max(pulse(S.W(2, '一抽', 0.45)), pulse(S.F(2, 0.86, 0.45)), every(t, S.beat(3) + 0.5, 1.25));
    const breathe = t < S.beat(2) ? 0.5 + 0.5 * Math.sin((t - S.t0) * 2.6) : 0.3, apex = 120 - 26 * breathe * (1 - fill * 0.6) + 22 * hit - 78 * P, yb = 850;
    // 身子的剖面
    fillR({ x: 170, y: 400, w: 740, h: 900 }, BODY, 230);
    // 嗓子：一根管子，里面两片小门（声带）
    fillR({ x: 496, y: 270, w: 88, h: 220 }, THROAT, 30);
    const shut = clamp(P * 3);
    [-1, 1].forEach(sg => at(540 + sg * 44, 350, sg * (0.9 - 0.9 * shut), 1, () => fillR({ x: sg > 0 ? -46 : 0, y: -12, w: 46, h: 24 }, shut > 0.5 ? RED : COL.ink, 8)));
    // 肺：吸气时鼓一点，抽的那一下猛地一鼓
    const ls = 1 + 0.07 * breathe + 0.1 * P;
    ctx.fillStyle = LUNG; ell(385, 610, 128 * ls, 170 * ls); ell(695, 610, 128 * ls, 170 * ls);
    // 胃：楼下的气球
    const s = 1 + 0.36 * fill, sx = 440, sy = 1075 - 30 * fill;
    ctx.fillStyle = STOM; ell(sx, sy, 150 * s, 112 * s);
    noArt(() => { ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = 0.55 * fill; for (let i = 0; i < 6; i++) { const a = i * 1.05 + t * 0.9; ell(sx + Math.cos(a) * 80 * s, sy + Math.sin(a * 1.3) * 50 * s, 16 + (i % 3) * 5, 16 + (i % 3) * 5); } ctx.globalAlpha = 1; });
    // 小膈
    dome(yb, apex, P > 0.3 ? 'scared' : hit > 0.5 ? 'surprised' : fill > 0.5 ? 'neutral' : 'happy', { look: [0, fill > 0.3 ? 0.8 : -0.2] });
    if (!S.cover) { emote('sweat', 690, yb - apex - 20, hit * (1 - S.B(3, 0.4)), { size: 80 }); bubble('别*顶*我！', 600, yb - apex - 40, { k: E.out(hit) * (1 - S.B(2, 0.3)), side: 1, size: 44 }); }
    // 奶瓶：从嗓子口倒进去，一串白点落进胃里
    fade(S.B(1, 0.3) * (1 - S.B(2, 0.3)), () => {
      at(390, 300, 0.95, 1, () => { fillR({ x: -50, y: -70, w: 100, h: 150 }, '#FFFFFF', 26); fillR({ x: -38, y: -100, w: 76, h: 36 }, TAB, 12); ctx.fillStyle = '#F2C29B'; ell(0, -124, 22, 28); });
      noArt(() => { ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 5; i++) { const f = ((t * 1.3 + i / 5) % 1); ell(540 + Math.sin(f * 9) * 8, lerp(330, 700, f), 14, 14); } });
    });
    // 标签
    popAt(250, 470, S.B(0, 0.4, 0.2), () => chip('肺', 250, 470, LUNG, 1, 44, COL.ink));
    popAt(820, yb - 140, S.W(0, '膈肌', 0.35), () => chip('膈肌', 820, yb - 140, MUSCLE, 1, 50, '#FFFFFF'));
    if (S.W(0, '一上一下', 0.3) > 0 && fill < 0.1) noArt(() => { arrow(170, yb - 40, 170, yb - 150, COL.ink, 14, 1, 30); arrow(170, yb - 40, 170, yb + 70, COL.ink, 14, 1, 30); });
    popAt(700, 1120, S.W(1, '胃', 0.35), () => chip('胃 · 鼓起来了', 700, 1120, STOM, 1, 46, COL.ink));
    popAt(300, 345, S.W(2, '嗓子', 0.3) * (1 - S.B(3, 0.3)), () => chip('嗓子关上', 300, 345, RED, 1, 42, '#FFFFFF'));
    hic(820, 380, t < S.beat(3) ? Math.max(S.W(2, '关上', 0.25) * (1 - S.F(2, 0.8, 0.2)), S.F(2, 0.9, 0.25)) * (1 - S.B(3, 0.3)) : clamp(P * 4));
    popAt(300, 1255, S.W(3, '吃得急', 0.35), () => chip('吃得急', 300, 1255, COL.hot, 1, 50));
    popAt(620, 1255, S.W(3, '吃得撑', 0.35), () => chip('吃得撑', 620, 1255, COL.hot, 1, 50));
    popAt(290, 262, S.B(3, 0.4, 0.2), () => chip('确切原因还没完全弄清', 290, 262, COL.ink, 1, 34, COL.bg));
    txt('身体里面 · 示意', 90, 1305, { size: 28, color: COL.dim });
    // 倒带：一开口先喊“停”，再“倒回去”（这一期的结构是先讲错的再推翻）
    if (!S.cover) {
      const st = S.B(0, 0.2, 0), rw = clamp((t - S.beat(0) - 0.7) / 0.9);
      popAt(CX, 700, st * (1 - clamp(rw * 3)), () => { noArt(() => { ctx.fillStyle = RED; ell(CX, 700, 180, 180); }); txt('停', CX, 764, { size: 200, weight: 900, color: '#FFFFFF', align: 'center' }); });
      if (rw > 0 && rw < 1) noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; for (let i = 0; i < 9; i++) { const yy = 300 + i * 118 + (i % 2) * 30, f = (t * 3 + i * 0.17) % 1; ctx.globalAlpha = 0.45 * (1 - Math.abs(f - 0.5) * 2); ctx.beginPath(); ctx.moveTo(60 + f * 300, yy); ctx.lineTo(560 + f * 300, yy); ctx.stroke(); } ctx.globalAlpha = 1; });
      popAt(CX, 330, clamp(rw * 4) * (1 - clamp((rw - 0.8) * 5)), () => chip('◀◀ 倒回去 · 不是着凉', CX, 330, COL.ink, 1, 56, COL.bg));
    }
  };

  // ======================================================================================= calm：他难受吗
  // 0 他多半不难受，烦到的是大人（揭晓）  1 老打嗝还总吐、咳、哭闹：问医生（转给）  2 娘胎里九周就会打嗝，可能是大脑在练习管呼吸  3 停一停，换姿势拍拍嗝；5–10 分钟还不停再喂几口
  HERO.calm = S => {
    const t = S.t, doc = E.io(S.B(1, 0.6)), womb = E.io(S.B(2, 0.6)), tips = E.io(S.B(3, 0.6));
    // ---- 0
    fade(1 - doc, () => {
      const P = every(t, S.t0 + 0.4, 1.1);
      baby(CX - 60, 640 - 34 * P, 250, P > 0.4 ? 'surprised' : 'happy', { look: [0.3, 0] });
      hic(840, 400, clamp(P * 4), 0.8);
      popAt(CX - 60, 980, S.W(0, '不难受', 0.35), () => chip('他 · 多半不难受', CX - 60, 980, OKC, 1, 54, '#FFFFFF'));
      popAt(790, 1170, S.W(0, '大人', 0.35), () => {
        ctx.fillStyle = SKIN; ell(790, 1150, 112, 112); ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(790, 1126, 116, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
        face(790, 1170, 70, 'scared', { seed: 2, look: [-0.7, -0.5] });
      });
      if (!S.cover) emote('sweat', 920, 1060, S.W(0, '大人', 0.35), { size: 80 });
      popAt(400, 1180, S.W(0, '大人', 0.35, 0), () => chip('烦到的是大人', 400, 1180, COL.ink, 1, 46, COL.bg));
    });
    // ---- 1：什么时候问医生
    fade(doc * (1 - womb), () => {
      baby(CX, 500, 170, 'sad', { seed: 3 });
      popAt(CX, 740, S.B(1, 0.4, 0.2), () => chip('老打嗝，还……', CX, 740, COL.ink, 1, 46, COL.bg));
      [['总吐', '总吐'], ['咳', '咳'], ['哭闹', '哭闹']].forEach(([name, w], i) => { const x = 240 + i * 300; popAt(x, 890, S.W(1, w, 0.35), () => { card({ x: x - 125, y: 815, w: 250, h: 150 }, {}); txt(name, x, 912, { size: 60, weight: 900, color: RED, align: 'center' }); }); });
      noArt(() => arrow(CX, 990, CX, 1050, COL.ink, 14, S.W(1, '去问', 0.3), 30));
      popAt(CX, 1140, S.W(1, '去问', 0.35), () => chip('去问医生', CX, 1140, COL.hot, 1, 70));
    });
    // ---- 2：娘胎里就会
    fade(womb * (1 - tips), () => {
      const P = every(t, S.beat(2) + 0.3, 1.0);
      ctx.fillStyle = WOMB; ell(CX, 650, 330, 330);
      noArt(() => { ctx.fillStyle = WOMB_IN; ell(CX, 650, 276, 276); });
      at(CX, 660 - 26 * P, 0.25, 1, () => { ctx.fillStyle = SKIN; ell(50, 80, 110, 130); ell(118, 180, 60, 44); baby(-40, -80, 110, P > 0.4 ? 'surprised' : 'sleepy', { seed: 8, tilt: -0.2 }); });
      hic(830, 380, clamp(P * 4), 0.7);
      popAt(CX, 1060, S.W(2, '九周', 0.35), () => chip('怀孕 9 周 · 就会打嗝', CX, 1060, COL.ink, 1, 52, COL.bg));
      popAt(CX, 1180, S.W(2, '练习', 0.35), () => chip('大脑在练习管呼吸？', CX, 1180, COL.accent, 1, 48));
      fade(S.W(2, '练习', 0.35), () => txt('研究者的推测', CX, 1270, { size: 32, weight: 700, color: COL.dim, align: 'center' }));
    });
    // ---- 3：打起来怎么办
    fade(tips, () => {
      const K = [S.W(3, '停一停', 0.35), S.W(3, '换个姿势', 0.35), S.W(3, '再喂', 0.35)], NAME = ['先停一停', '换姿势 · 拍拍嗝', '还不停 · 再喂几口'], NOTE = ['等他不打了再喂', '让他放松', '过了 5–10 分钟'];
      NAME.forEach((name, i) => {
        const y = 400 + i * 250;
        popAt(CX, y, K[i], () => { card({ x: 110, y: y - 105, w: 860, h: 210 }, {}); ctx.fillStyle = [COL.accent, OKC, COL.hot][i]; ell(215, y, 62, 62); txt(String(i + 1), 215, y + 26, { size: 72, weight: 900, fam: F.disp, color: '#FFFFFF', align: 'center' }); txt(name, 310, y - 4, { size: 56, weight: 900, color: COL.ink }); txt(NOTE[i], 310, y + 58, { size: 38, weight: 700, color: COL.dim }); });
      });
    });
  };

  // ======================================================================================= moment：刚喂完奶，他一抖一抖
  // 开场（'open'）：你把他竖起来抱在眼前，他“嗝”地一抖、又一抖，奶瓶还在你手里。结尾（'close'）：同一个画面，他不打了，冲你笑。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, P = close ? 0 : every(u, 0.55, 0.65);
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BGY, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    noArt(() => { ctx.fillStyle = '#FFE58A'; for (let i = 0; i < 6; i++) fillR({ x: -40 + i * 200, y: 240, w: 100, h: 1100 }, '#FFE58A', 0); });
    const jy = -46 * P;
    ctx.save(); ctx.translate(0, jy);
    ctx.fillStyle = SUIT; ell(CX, 1260, 350, 330);
    ctx.fillStyle = SKIN; at(CX - 330, 1010, 0.5, 1, () => ell(0, 0, 70, 130)); at(CX + 330, 1010, -0.5, 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 70, 130); });
    baby(CX, 680, 290, close ? 'joy' : P > 0.35 ? 'surprised' : 'neutral', { look: [0, 0.3] });
    ctx.restore();
    // 你的两只手扶着他的腰，右手边还夹着刚喝完的奶瓶
    [-1, 1].forEach(sg => { ctx.save(); ctx.translate(CX + sg * 300, 1340 + jy * 0.5); ctx.rotate(sg * -0.3); fillR({ x: -78, y: -20, w: 156, h: 300 }, SLEEVE, 30); fit({ x: -130, y: -330, w: 260, h: 380 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore(); });
    if (!close) {
      at(905, 1150, 0.5, 1, () => { fillR({ x: -58, y: -90, w: 116, h: 190 }, '#FFFFFF', 30); fillR({ x: -44, y: -126, w: 88, h: 42 }, TAB, 12); ctx.fillStyle = '#F2C29B'; ell(0, -154, 26, 32); });
      emote('bang', CX + 330, 420, clamp(P * 4), { size: 160 }); emote('puff', CX - 340, 520, clamp(P * 4), { size: 120 });
      bubble('*着凉*了吧？', 290, 430, { k: E.out(clamp((u - 2.2) / 0.3)), side: -1, size: 54 });
    } else emote('heart', CX + 330, 420, 1, { size: 120 });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：正打着嗝、一脸懵的宝宝（嘴张着，头顶冒着一个“嗝”）。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#7FD0FF', '#1E5BD0', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.fillStyle = SUIT; ell(0, 520, 420, 300);
    baby(0, 40, 360, 'surprised', { look: [0.4, -0.5] });
    if (!S.layout) hic(330, -300, 1, 1.25);
    if (!S.layout) emote('puff', -380, -200, 1, { size: 150 });
    ctx.restore();
  };
})();
