'use strict';
// 宝宝为什么总流口水 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 notebook + 画风 pen。
// 角色：口水腺“小龙头”——两三个月时被拧开，干劲十足地放水；可水池的下水口（吞咽）还没修通。比方：嘴是个小水池。
//   sink ：他的龙头开了 → 你的龙头开得更大，可下水口一直通着 → 他的下水口还不通，水漫出来（揭晓）→ 口水比牙先到一步
//   care ：什么时候别等（突然特别多 + 发烧 / 咽东西费劲）→ 轻轻蘸干、别来回擦 → 薄涂一层隔开 → 一岁半到两岁自己兜住
// moment：他下巴上挂着口水，一滴滴落在口水巾上，你拿着一块干的伸过来（开场）；结尾是同一个画面，你在轻轻蘸干。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', WATER = '#58B6F2', WATER_D = '#2C8AD0', LIPC = '#F29AA5', CAV = '#FFE7E2', STEEL = '#A9B6C8', RASH = '#E8505B', BIB = '#FFFDF4', WALL = '#FFD46B', SLEEVE = '#3D6FB6';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 半透明的薄层（红疹、一层膏、高光）不要被画风描边

  // ---------- 宝宝的头（有脸） ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore(); });
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    if (o.open) noArt(() => { ctx.fillStyle = '#5A1E2A'; ell(0, R * 0.39, R * 0.21, R * 0.13); ctx.fillStyle = '#F2707A'; ell(0, R * 0.45, R * 0.13, R * 0.06); });      // 张着的嘴，盖住 face 画的那道小嘴
    ctx.restore();
  }
  // 一滴口水：(x, y) 是圆肚子的中心，s 把尖拉长
  function drop(x, y, r, s = 1) {
    ctx.fillStyle = WATER; ctx.beginPath(); ctx.moveTo(x, y - r * 1.9 * s);
    ctx.bezierCurveTo(x + r * 0.3, y - r, x + r, y - r * 0.5, x + r, y); ctx.arc(x, y, r, 0, Math.PI);
    ctx.bezierCurveTo(x - r, y - r * 0.5, x - r * 0.3, y - r, x, y - r * 1.9 * s); ctx.fill();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.75; ctx.fillStyle = '#FFFFFF'; ell(x - r * 0.36, y - r * 0.1, r * 0.2, r * 0.32); ctx.restore(); });
  }
  // 口水巾：领口在上，wet 是湿了多大一片（0..1）
  function bib(cx, top, w, h, wet = 0) {
    const path = () => { ctx.beginPath(); ctx.moveTo(cx - w / 2, top); ctx.quadraticCurveTo(cx, top + h * 0.3, cx + w / 2, top); ctx.lineTo(cx + w / 2, top + h * 0.55); ctx.quadraticCurveTo(cx + w / 2, top + h, cx, top + h); ctx.quadraticCurveTo(cx - w / 2, top + h, cx - w / 2, top + h * 0.55); ctx.closePath(); };
    ctx.fillStyle = BIB; path(); ctx.fill();
    noArt(() => {
      ctx.save(); path(); ctx.clip();
      ctx.fillStyle = mix(BIB, WATER_D, 0.42); ell(cx + w * 0.04, top + h * 0.52, w * 0.56 * wet, h * 0.46 * wet);
      ctx.fillStyle = COL.sun; for (let i = 0; i < 9; i++) ell(cx - w * 0.36 + (i % 3) * w * 0.36 + (Math.floor(i / 3) % 2) * w * 0.12, top + h * 0.34 + Math.floor(i / 3) * h * 0.21, 9, 9);
      ctx.restore();
      ctx.strokeStyle = COL.blue; ctx.lineWidth = Math.max(8, w * 0.028); ctx.lineJoin = 'round'; path(); ctx.stroke();
    });
  }
  // 对勾 / 叉
  const mark = (ok, x, y, s = 1) => noArt(() => {
    ctx.strokeStyle = ok ? '#22A06B' : RASH; ctx.lineWidth = 16 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 6 * s, y + 24 * s); ctx.lineTo(x + 32 * s, y - 26 * s); }
    else { ctx.moveTo(x - 25 * s, y - 25 * s); ctx.lineTo(x + 25 * s, y + 25 * s); ctx.moveTo(x + 25 * s, y - 25 * s); ctx.lineTo(x - 25 * s, y + 25 * s); }
    ctx.stroke();
  });

  // ---------- 小龙头（角色）和水池（嘴） ----------
  const BX0 = 190, BX1 = 890, BY0 = 540, BY1 = 930, TH = 42, RO = 170, PY1 = 1100, VY = 1010, FX = 270, FY = 438;
  function tap(fx, fy, o = {}) {
    fillR({ x: fx + 60, y: fy - 38, w: 190, h: 46 }, STEEL, 20); fillR({ x: fx + 204, y: fy - 38, w: 46, h: 112 }, STEEL, 16);       // 出水的弯管
    at(fx, fy - 70, o.turn || 0, 1, () => { fillR({ x: -9, y: -26, w: 18, h: 40 }, STEEL, 6); fillR({ x: -46, y: -42, w: 92, h: 24 }, COL.hot, 12); });   // 把手
    fillR({ x: fx - 88, y: fy - 66, w: 176, h: 136 }, STEEL, 44);
    face(fx, fy + 4, 60, o.mood || 'happy', { look: o.look, seed: 3, talk: o.talk });
  }
  const uPath = d => { const x0 = BX0 + d, x1 = BX1 - d, y1 = BY1 - d, r = RO - d; ctx.beginPath(); ctx.moveTo(x0, BY0); ctx.lineTo(x0, y1 - r); ctx.quadraticCurveTo(x0, y1, x0 + r, y1); ctx.lineTo(x1 - r, y1); ctx.quadraticCurveTo(x1, y1, x1, y1 - r); ctx.lineTo(x1, BY0); ctx.closePath(); };
  // o: t 时间；lvl 水位 0..1（1 = 到池沿）；open 下水口开多大 0..1；flow 龙头的水量；over 漫出去多少 0..1；mood / look / turn 给龙头
  function sink(o) {
    const t = o.t, lvlY = lerp(BY1 - TH - 6, BY0 + 4, clamp(o.lvl)), open = clamp(o.open), sx = FX + 227, sy = FY + 76;
    ctx.fillStyle = LIPC; uPath(0); ctx.fill(); ctx.fillStyle = CAV; uPath(TH); ctx.fill();
    fillR({ x: CX - 62, y: BY1 - 6, w: 124, h: PY1 - BY1 + 6 }, LIPC, 0); fillR({ x: CX - 30, y: BY1 - TH - 8, w: 60, h: PY1 - BY1 + TH + 8 }, CAV, 0);      // 下水管：“咽”
    // 水：池子里的、管子里的
    noArt(() => {
      ctx.save(); uPath(TH); ctx.clip(); ctx.fillStyle = WATER; ctx.beginPath(); ctx.moveTo(BX0, lvlY);
      for (let x = BX0; x <= BX1; x += 20) ctx.lineTo(x, lvlY + Math.sin(x * 0.03 + t * 4) * 5);
      ctx.lineTo(BX1, BY1); ctx.lineTo(BX0, BY1); ctx.closePath(); ctx.fill(); ctx.restore();
      fillR({ x: CX - 30, y: BY1 - TH - 8, w: 60, h: (open > 0.25 ? PY1 : VY) - BY1 + TH + 8 }, WATER, 0);
    });
    at(CX, VY, open * 1.35, 1, () => fillR({ x: -34, y: -10, w: 68, h: 20 }, open > 0.5 ? '#22A06B' : RASH, 8));                       // 阀门
    if (open > 0.3) for (let i = 0; i < 2; i++) { const ph = (t * 1.7 + i * 0.5) % 1; ctx.save(); ctx.globalAlpha *= (1 - ph) * clamp(open * 2); drop(CX, PY1 + 22 + ph * 70, 12); ctx.restore(); }
    // 龙头放水
    tap(FX, FY, o);
    if (o.flow > 0.02) {
      if (o.flow > 0.9) noArt(() => fillR({ x: sx - 9, y: sy, w: 18, h: Math.max(0, lvlY - sy) }, WATER, 6, 0.9));
      for (let i = 0; i < 3; i++) { const ph = (t * (1.0 + o.flow) + i / 3) % 1; if (i / 3 < o.flow * 1.2) drop(sx, lerp(sy + 18, lvlY, ph * ph), 13); }
    }
    // 漫过池沿，顺着外壁往下淌
    if (o.over > 0.01) {
      const len = 250 * o.over;
      noArt(() => { fillR({ x: BX1 - TH - 6, y: BY0 - 12, w: TH + 30, h: 22 }, WATER, 11); fillR({ x: BX1 + 2, y: BY0 - 6, w: 22, h: len }, WATER, 11); });
      for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= clamp(o.over * 2) * (1 - ph * 0.5); drop(BX1 + 13, BY0 + len + ph * 150, 14); ctx.restore(); }
    }
  }
  const tooth = s => { fillR({ x: -30 * s, y: -36 * s, w: 60 * s, h: 52 * s }, '#FFFFFF', 20 * s); fillR({ x: -26 * s, y: 4 * s, w: 20 * s, h: 34 * s }, '#FFFFFF', 9 * s); fillR({ x: 6 * s, y: 4 * s, w: 20 * s, h: 34 * s }, '#FFFFFF', 9 * s); };

  // ======================================================================================= sink：口水去哪了
  // 0 他的口水腺开工了  1 你的更多，可你隔一会儿就咽一口  2 他来不及咽，漫出来了（揭晓）  3 那是要长牙了吗？口水先到一步
  HERO.sink = S => {
    const t = S.t, in2 = t >= S.beat(2), you = E.io(S.B(1, 0.5)) * (1 - E.io(S.B(2, 0.45))), tl = E.io(S.B(3, 0.6));
    const on = E.out(S.B(0, 0.5, 0.25)), rise = E.io(S.B(2, S.cues[2].dur * 0.4, 0.25)), over = (1 - you) * E.out(S.F(2, 0.44, 0.9));
    const sw = (((t - S.beat(1)) % 1.0) + 1.0) % 1.0, gulp = you * (sw < 0.42 ? Math.sin(sw / 0.42 * Math.PI) : 0);     // 你：隔一会儿咽一口（间隔为示意）
    const lvlHe = in2 ? lerp(0.32, 1, rise) : 0.32 * E.io(S.B(0, 2.6, 0.5)), lvl = lerp(lvlHe, 0.3 - 0.08 * gulp, you);
    fade(1 - tl, () => {
      [['他的嘴', 620, 1 - you], ['你的嘴', 860, you]].forEach(([s, x, a]) => chip(s, x, 300, a > 0.5 ? COL.ink : null, 0.4 + 0.6 * a, 40, a > 0.5 ? COL.bg : COL.ink));
      sink({ t, lvl, open: lerp(in2 ? 0.1 * Math.abs(Math.sin(t * 6)) : 0, gulp, you), flow: on * lerp(0.6, 1.3, you), over,
             mood: over > 0.2 ? 'surprised' : you > 0.5 ? 'smug' : on > 0.5 ? 'joy' : 'sleepy', look: over > 0.2 ? [0.9, 0.2] : [0.6, 0.7], turn: lerp(0, 0.9, on) });
      if (!S.cover) emote('sweat', FX + 110, FY - 90, over, { size: 80 });
      popAt(700, 430, S.B(0, 0.4, 0.6) * (1 - E.io(S.B(1, 0.3))), () => chip('2–3 个月 · 开工', 700, 430, COL.sun, 1, 44, COL.ink));
      // 你：一天快三瓶矿泉水
      fade(you, () => {
        for (let i = 0; i < 3; i++) {
          const x = 140 + i * 98, g = E.io(S.B(1, 0.7, 0.4 + i * 0.4));
          fillR({ x: x - 16, y: 1000, w: 32, h: 26 }, COL.blue, 6); fillR({ x: x - 38, y: 1022, w: 76, h: 188 }, COL.panel, 22);
          noArt(() => fillR({ x: x - 30, y: 1202 - 168 * g, w: 60, h: 168 * g }, WATER, 14));
        }
        txt('约 1.5 升 / 天', 238, 1278, { size: 44, weight: 800, color: COL.ink, align: 'center' });
        popAt(800, 1010, S.F(1, 0.56, 0.4), () => chip('隔一会儿咽一口', 800, 1010, '#22A06B', 1, 40, '#FFFFFF'));
      });
      // 他：下水口还在练，水漫出去，滴到口水巾上
      fade((1 - you) * (in2 ? 1 : 0), () => {
        popAt(800, 1010, S.B(2, 0.4, 0.3) * (1 - S.F(2, 0.46, 0.25)), () => chip('练习中', 800, 1010, COL.sun, 1, 42, COL.ink));
        popAt(800, 1010, S.F(2, 0.5, 0.4), () => chip('还不会及时咽', 800, 1010, COL.hot, 1, 44));
        fade(over, () => { const g = E.out(S.F(2, 0.6, 1.2)); noArt(() => { ctx.fillStyle = WATER; ell(900, 1150, 40 + 60 * g, 14 + 14 * g); }); });
      });
      txt('示意', 1000, 1300, { size: 28, color: COL.dim, align: 'right' });
    });
    // ---- 3：口水和牙，谁先到
    fade(tl, () => {
      const X = m => 150 + m * 97, ay = 960, g1 = E.io(S.B(3, 0.9, 0.25)), g2 = E.io(S.F(3, 0.5, 0.8)), x0 = X(2.5);
      tap(250, 520, { mood: g2 > 0.5 ? 'smug' : 'joy', look: [0.7, 0.6], turn: 0.9 });
      if (!S.cover) bubble('我*先到*的', 300, 420, { k: E.out(S.F(3, 0.62, 0.4)), side: 1, size: 46 });
      drop(250 + 227, 520 + 112, 13);
      line(150, ay, 930, ay, COL.ink, 6);
      [[0, '出生'], [2, '2'], [4, '4'], [6, '6'], [8, '8 个月']].forEach(([m, s]) => { line(X(m), ay, X(m), ay + 18, COL.ink, 6); txt(s, X(m), ay + 62, { size: 36, weight: 800, color: COL.ink, align: 'center' }); });
      // 口水：两三个月起
      noArt(() => fillR({ x: x0, y: ay - 150, w: (930 - x0) * g1, h: 84 }, WATER, 42));
      fade(g1, () => { drop(x0 + 46, ay - 100, 20); txt('口水 · 2–3 个月起', x0 + 84, ay - 93, { size: 42, weight: 900, color: COL.ink }); });
      // 出牙：四到七个月
      noArt(() => fillR({ x: X(4), y: ay + 96, w: (X(7) - X(4)) * g2, h: 84 }, COL.sun, 42));
      fade(g2, () => { at(X(4) + 56, ay + 136, 0, 0.8, () => tooth(1)); txt('出牙', X(4) + 100, ay + 153, { size: 42, weight: 900, color: COL.ink }); txt('一般 4–7 个月', (X(4) + X(7)) / 2, ay + 250, { size: 40, weight: 800, color: COL.ink, align: 'center' }); });
      // 中间差的那一段
      fade(g2, () => { line(x0, ay - 170, x0, ay + 190, COL.hot, 5, 1, [14, 12]); line(X(4), ay - 170, X(4), ay + 190, COL.hot, 5, 1, [14, 12]); });
      popAt((x0 + X(4)) / 2 + 10, ay - 228, S.F(3, 0.72, 0.4), () => chip('先到一步', (x0 + X(4)) / 2 + 10, ay - 228, COL.hot, 1, 46));
    });
  };

  // ======================================================================================= care：要管的是皮肤
  // 0 这种不用治；突然特别多 + 发烧 / 咽东西费劲 → 去看医生  1 轻轻蘸干，别来回擦  2 薄涂一层隔开（转给）  3 一岁半到两岁自己兜住
  HERO.care = S => {
    const t = S.t, flags = E.out(S.F(0, 0.24, 0.4)), chinK = E.io(S.B(1, 0.6)), bar = E.io(S.B(2, 0.8, 0.2)), later = E.io(S.B(3, 0.6));
    // ---- 0
    fade(1 - chinK, () => {
      baby(CX, 450, 150, flags > 0.5 ? 'sad' : 'happy', { open: flags > 0.5 ? 0 : 1 });
      const ph = (t * 0.9) % 1; fillR({ x: CX + 5, y: 450 + 72, w: 12, h: 70 }, WATER, 6); drop(CX + 11, 600 + ph * ph * 90, 13);
      popAt(CX, 710, S.B(0, 0.4, 0.2) * (1 - flags), () => chip('这种口水 · 不用治', CX, 710, '#22A06B', 1, 46, '#FFFFFF'));
      const ICON = [
        (x, y) => { drop(x - 62, y + 14, 22); drop(x, y + 6, 34); drop(x + 62, y + 14, 22); },
        (x, y) => at(x, y, 0.6, 1, () => { fillR({ x: -15, y: -78, w: 30, h: 120 }, '#FFFFFF', 15); fillR({ x: -7, y: -40, w: 14, h: 76 }, RASH, 7); ctx.fillStyle = RASH; ell(0, 52, 27, 27); }),
        (x, y) => { at(x - 12, y, -0.5, 1, () => { fillR({ x: -30, y: -30, w: 60, h: 92 }, '#FFFFFF', 16); fillR({ x: -22, y: -46, w: 44, h: 20 }, COL.blue, 6); ctx.fillStyle = '#F2C29B'; ell(0, -62, 15, 20); }); mark(false, x + 62, y + 30, 0.9); },
      ];
      ['突然特别多', '发烧', '咽东西费劲'].forEach((name, i) => {
        const x = 215 + i * 325;
        popAt(x, 900, S.F(0, 0.3 + i * 0.13, 0.4), () => { fillR({ x: x - 140, y: 770, w: 280, h: 270 }, COL.panel, 30); ICON[i](x, 868); txt(name, x, 1008, { size: 40, weight: 800, color: COL.ink, align: 'center' }); });
      });
      popAt(CX, 1170, S.F(0, 0.76, 0.4), () => chip('别等 · 去看医生', CX, 1170, COL.hot, 1, 56));
    });
    // ---- 1 / 2：下巴的特写
    fade(chinK * (1 - later), () => {
      const pat = S.F(1, 0.4, 1.0), rub = S.F(1, 0.76, 1.0), redder = E.out(S.F(1, 0.8, 0.5)), calm = E.io(S.B(2, 1.0, 1.4));
      ctx.save(); ctx.beginPath(); ctx.rect(0, 240, W, 1100); ctx.clip();
      fillR({ x: -20, y: 790, w: W + 40, h: 600 }, COL.mint, 0);
      bib(CX, 800, 760, 520, 0.3);
      ctx.fillStyle = SKIN; ell(CX, 290, 470, 540);
      noArt(() => {
        ctx.save(); ctx.globalAlpha *= 0.45; ctx.fillStyle = BLUSH; ell(CX - 300, 470, 90, 62); ell(CX + 300, 470, 90, 62); ctx.restore();
        ctx.strokeStyle = '#1B1E26'; ctx.lineWidth = 15; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(CX, 410, 150, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
        // 泡红的皮肤
        ctx.save(); ctx.globalAlpha *= clamp((0.42 + 0.3 * redder) * (1 - 0.65 * calm)); ctx.fillStyle = RASH;
        [[90, 650, 50], [170, 710, 36], [20, 720, 40], [120, 770, 32], [-60, 680, 30], [215, 640, 26], [-10, 780, 24]].forEach(([dx, y, r]) => ell(CX + dx, y, r, r * 0.8)); ctx.restore();
        // 嘴角淌下来的口水
        fillR({ x: CX + 112, y: 500, w: 20, h: 250 * (1 - bar) + 40 }, WATER, 10);
        // 薄薄一层：沿着下巴抹开
        if (bar > 0.01) {
          ctx.save(); ctx.globalAlpha *= 0.62; ctx.strokeStyle = '#FFFEF6'; ctx.lineWidth = 132; ctx.lineCap = 'round'; ctx.beginPath(); ctx.ellipse(CX, 290, 396, 440, 0, Math.PI * (0.5 - 0.27 * bar), Math.PI * (0.5 + 0.27 * bar)); ctx.stroke();
          ctx.globalAlpha *= 0.8; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(CX, 290, 430, 480, 0, Math.PI * (0.5 - 0.2 * bar), Math.PI * (0.5 + 0.05 * bar)); ctx.stroke(); ctx.restore();
        }
      });
      // 抹好以后，口水在那层上面滑走
      if (bar > 0.9) { const q = (t * 0.55) % 1; drop(CX + 122 + q * 60, 545 + q * q * 330, 16); }
      // 软布：先轻轻蘸三下（对），再来回擦（不对）
      const clothK = E.out(S.F(1, 0.34, 0.3)) * (1 - E.io(S.B(2, 0.4)));
      const cy = 700 - (pat > 0 && pat < 1 ? 80 * Math.abs(Math.sin(pat * Math.PI * 3)) : 0), cx = CX + 90 + (rub > 0 && rub < 1 ? Math.sin(rub * Math.PI * 7) * 120 : 0);
      fade(clothK, () => at(cx, cy, -0.1, 1, () => { fillR({ x: -130, y: -95, w: 260, h: 190 }, '#FFFFFF', 28); fillR({ x: -130, y: 40, w: 260, h: 24 }, COL.blue, 0); }));
      ctx.restore();
      const hide = 1 - E.io(S.B(2, 0.35));
      popAt(370, 1040, S.F(1, 0.5, 0.4) * hide, () => { chip('轻轻蘸干', 440, 1040, COL.ink, 1, 46, COL.bg); mark(true, 270, 1040, 1.2); });
      popAt(660, 1180, S.F(1, 0.84, 0.4) * hide, () => { chip('来回擦', 710, 1180, COL.hot, 1, 46); mark(false, 570, 1180, 1.1); });
      popAt(CX, 1060, S.F(2, 0.2, 0.4), () => chip('薄薄一层凡士林', CX, 1060, COL.sun, 1, 48, COL.ink));
    });
    // ---- 3：等下水口通了
    fade(later, () => {
      const g = E.io(S.B(3, 1.3, 0.3));
      ctx.save(); ctx.translate(CX, 760); ctx.scale(0.9, 0.9); ctx.translate(-CX, -700);
      sink({ t, lvl: lerp(0.96, 0.24, g), open: g, flow: 0.7, over: 0, mood: g > 0.55 ? 'joy' : 'surprised', look: [0.6, 0.8], turn: 0.9 });
      ctx.restore();
      baby(830, 400, 118, 'joy');
      if (!S.cover) emote('heart', 960, 300, E.out(S.F(3, 0.6, 0.4)), { size: 80 });
      popAt(790, 1010, S.F(3, 0.35, 0.4), () => chip('会咽了', 790, 1010, '#22A06B', 1, 44, '#FFFFFF'));
      popAt(CX, 1250, S.F(3, 0.5, 0.4), () => chip('1 岁半到 2 岁 · 自己兜住', CX, 1250, COL.ink, 1, 44, COL.bg));
    });
  };

  // ======================================================================================= moment：下巴上又挂着一串口水
  // 开场（'open'）：一大滴口水半秒内落到口水巾上，湿了一片，接着又一滴；1.5 秒起你拿着一块干的伸过来。结尾（'close'）：同一个画面，你在轻轻蘸他的下巴。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, R = 255, hx = CX - 10, hy = 590, mx = hx + 18, my = hy + R * 0.48, chinY = hy + R * 0.95;
    const fall = t0 => clamp((u - t0) / 0.55), land = t1 => E.out(clamp((u - t1) / 0.35));
    const wet = close ? 0.14 : clamp(0.3 + 0.28 * land(0.7) + 0.24 * land(1.9) + 0.18 * land(3.1)), reach = close ? 1 : E.out(clamp((u - 1.5) / 0.6));
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, WALL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.fillStyle = COL.mint; ell(hx, 1270, 410, 410);
    bib(hx, 800, 480, 440, wet);
    baby(hx, hy, R, close ? 'joy' : 'happy', { tilt: 0.03, look: close ? null : [0.2, 0.7], open: close ? 0 : 1 });
    if (!close) {
      fillR({ x: mx - 9, y: my, w: 18, h: chinY - my + 6 }, WATER, 9);
      [0.15, 1.35, 2.55, 3.75, 4.95].forEach(t0 => { const g = fall(t0); if (g <= 0 || g >= 1) return; const hang = clamp(g / 0.5), d = E.in(clamp((g - 0.5) / 0.5)); drop(mx, lerp(chinY + 10 + 14 * hang, 985, d), 13 + 21 * hang, 1 + 0.5 * d); });
      [0.7, 1.9, 3.1, 4.3].forEach(t1 => { const s = clamp((u - t1) / 0.3); if (s > 0 && s < 1) for (let i = 0; i < 5; i++) { const a = Math.PI * (1.15 + i * 0.175); ctx.save(); ctx.globalAlpha *= 1 - s; ctx.fillStyle = WATER; ell(mx + Math.cos(a) * 80 * s, 990 + Math.sin(a) * 66 * s, 10, 10); ctx.restore(); } });
      emote('bang', hx + 320, hy - 230, clamp((u - 0.75) * 4) * (1 - reach), { size: 120 });
    } else emote('heart', hx + 310, hy - 230, 1, { size: 110 });
    // 你的手：拿着一块干的软布，从右下伸过来
    if (reach > 0.01) {
      ctx.save(); ctx.translate((close ? 880 : 940) + (1 - reach) * 260, (close ? 1230 : 1350) + (1 - reach) * 420); ctx.rotate(-0.55);
      fillR({ x: -150, y: -590, w: 290, h: 220 }, '#FFFFFF', 30); fillR({ x: -150, y: -420, w: 290, h: 26 }, COL.blue, 0);
      fillR({ x: -84, y: -40, w: 168, h: 520 }, SLEEVE, 30); fit({ x: -170, y: -480, w: 340, h: 500 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom');
      ctx.restore();
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：下巴上挂着一大滴口水的宝宝，口水巾湿了一大片。主体画在 S.box 里（竖版在标题下面，横版在右半边）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFE27A', '#F0961A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.fillStyle = '#7FD8C4'; ell(0, 600, 440, 330);
    bib(0, 150, 560, 470, 0.8);
    baby(0, -110, 300, 'happy', { tilt: 0.03, look: [0.3, 0.7], open: 1 });
    const mx = 22, my = -110 + 300 * 0.48;
    fillR({ x: mx - 13, y: my, w: 26, h: 300 * 0.47 + 20 }, WATER, 13);
    drop(mx, 262, 66, 1.1); drop(mx - 170, 352, 24); drop(mx + 160, 400, 20);
    emote('what', 372, -320, 1, { size: 150, color: '#FFFFFF' });
    ctx.restore();
  };
})();
