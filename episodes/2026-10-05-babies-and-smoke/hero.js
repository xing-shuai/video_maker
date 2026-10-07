'use strict';
// 二手烟、三手烟为什么最伤小宝宝：dose（同一间屋子，宝宝吸进去的更多）/ harm（二手烟伤在哪）/ floor（三手烟：贴着地爬、往嘴里放、被抱着）
// 风格 memo + 画风 doodle：白板笔记。实心色块会变成“黑色轮廓 + 彩色斜线”，所以只用黑、红、蓝三支笔加一支黄的；
// 烟和残留用线画（线不会被改成斜线）：烟是灰色的小螺旋，残留是红色的小点。
(() => {
  const INK = () => COL.ink, RED = () => COL.hot, BLUE = () => COL.blue, SUN = () => COL.sun, GREY = () => COL.dim, LUNG = '#E99A9A';
  const TAU = Math.PI * 2, FA = 16 / 60, FB = 45 / 60;      // 真实的呼吸节奏：大人每分钟 16 次，宝宝 45 次（都在正常范围中间）
  const pen = (c, lw = 5) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 44, align = 'left') => { if (a > 0.01) txt(s, x, y, { size, weight: 500, color: c, align, alpha: clamp(a) }); };
  const big = (s, x, y, a, size = 72) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a); segsA(rich(s), x, y, { size, weight: 500, align: 'center' }); ctx.restore(); } };
  const cross = (x, y, r, a = 1, lw = 9) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); pen(RED(), lw); ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); ctx.restore(); };
  const ring = (x, y, rx, ry, c, a = 1, lw = 6) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); pen(c, lw); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -0.08, 0.5, 0.5 + TAU * 1.04 * clamp(a * 1.5)); ctx.stroke(); ctx.restore(); };
  // 一缕烟：手画的小螺旋
  const puff = (x, y, r, a = 1, c) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); pen(c || GREY(), 4); ctx.beginPath(); for (let i = 0; i <= 26; i++) { const th = i / 26 * 9.4 + x * 0.01, rr = r * (0.15 + 0.85 * i / 26); ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(th) * rr, y + Math.sin(th) * rr); } ctx.stroke(); ctx.restore(); };
  // 一个实心小点（用圆头的短线画，不会被画风改成斜线）
  const dot = (x, y, c, a = 1, r = 6) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); pen(c, r * 2); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke(); ctx.restore(); };
  const cig = (x, y, rot = 0, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fillPath(COL.panel, () => ctx.rect(-60, -13, 110, 26)); fillPath(SUN(), () => ctx.rect(-104, -13, 44, 26)); fillPath(RED(), () => ctx.rect(50, -13, 16, 26)); ctx.restore(); };
  // 一对肺：br 是 -1..1 的呼吸相位
  function lungs(x, y, s, br = 0, c = LUNG) {
    const k = 1 + 0.13 * br;
    ctx.save(); pen(INK(), Math.max(3, s * 0.1)); ctx.beginPath(); ctx.moveTo(x, y - s * 1.45); ctx.lineTo(x, y - s * 0.55); ctx.moveTo(x - s * 0.5, y - s * 0.2); ctx.lineTo(x, y - s * 0.55); ctx.lineTo(x + s * 0.5, y - s * 0.2); ctx.stroke(); ctx.restore();
    fillPath(c, () => ctx.ellipse(x - s * 0.62, y, s * 0.5 * k, s * 0.9 * k, 0.12, 0, 7));
    fillPath(c, () => ctx.ellipse(x + s * 0.62, y, s * 0.5 * k, s * 0.9 * k, -0.12, 0, 7));
  }
  // 正面坐着的小宝宝：(x, y) 是头的中心，r 是头的半径。返回左手的位置
  function baby(x, y, r, o = {}) {
    const by = y + r * 0.86, hand = o.hand || 0, lw = Math.max(4, r * 0.075);
    fillPath(COL.panel, () => ctx.ellipse(x - r * 0.62, by + r * 1.2, r * 0.44, r * 0.25, -0.3, 0, 7));
    fillPath(COL.panel, () => ctx.ellipse(x + r * 0.62, by + r * 1.2, r * 0.44, r * 0.25, 0.3, 0, 7));
    fillPath(COL.panel, () => ctx.roundRect(x - r * 0.74, by, r * 1.48, r * 1.25, r * 0.5));
    if (o.lungs != null) lungs(x, by + r * 0.66, r * 0.34, o.lungs);
    fillPath(COL.panel, () => ctx.ellipse(x - r * 0.98, y + r * 0.08, r * 0.16, r * 0.24, 0, 0, 7));
    fillPath(COL.panel, () => ctx.ellipse(x + r * 0.98, y + r * 0.08, r * 0.16, r * 0.24, 0, 0, 7));
    fillPath(COL.panel, () => ctx.arc(x, y, r, 0, 7));
    ctx.save(); pen(INK(), lw);
    ctx.beginPath(); for (let i = 0; i <= 16; i++) { const th = i / 16 * 7.2 - 1.2, rr = r * 0.16 * i / 16; ctx[i ? 'lineTo' : 'moveTo'](x + r * 0.05 + Math.cos(th) * rr, y - r * 1.0 + Math.sin(th) * rr); } ctx.stroke();      // 一撮头发
    ctx.beginPath(); ctx.arc(x, y + r * 0.42, r * 0.13, 0.2, 2.94); ctx.stroke();                                    // 嘴
    const hx = lerp(x - r * 1.12, x - r * 0.2, hand), hy = lerp(by + r * 1.0, y + r * 0.5, hand);
    ctx.beginPath(); ctx.moveTo(x - r * 0.7, by + r * 0.3); ctx.quadraticCurveTo(x - r * (1.25 + 0.2 * hand), by + r * (0.6 - 0.3 * hand), hx, hy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + r * 0.7, by + r * 0.3); ctx.quadraticCurveTo(x + r * 1.25, by + r * 0.6, x + r * 1.12, by + r * 1.0); ctx.stroke();
    ctx.restore();
    fillPath(INK(), () => ctx.ellipse(x - r * 0.36, y + r * 0.02, r * 0.07, r * 0.1, 0, 0, 7));
    fillPath(INK(), () => ctx.ellipse(x + r * 0.36, y + r * 0.02, r * 0.07, r * 0.1, 0, 0, 7));
    return { hx, hy, by };
  }
  // 侧面爬着的小宝宝：(x, fy) 是它身子下面的地面，ph 是手脚的摆动相位
  function crawler(x, fy, s, ph) {
    const sw = Math.sin(ph) * 20 * s;
    ctx.save(); pen(INK(), 9 * s);
    ctx.beginPath(); ctx.moveTo(x + 30 * s, fy - 62 * s); ctx.lineTo(x + 36 * s + sw, fy - 4); ctx.moveTo(x - 50 * s, fy - 60 * s); ctx.lineTo(x - 66 * s - sw, fy - 30 * s); ctx.lineTo(x - 120 * s - sw, fy - 4); ctx.stroke();
    ctx.restore();
    fillPath(COL.panel, () => ctx.ellipse(x, fy - 78 * s, 84 * s, 44 * s, -0.08, 0, 7));
    fillPath(COL.panel, () => ctx.arc(x + 104 * s, fy - 118 * s, 54 * s, 0, 7));
    ctx.save(); pen(INK(), 5 * s); ctx.beginPath(); ctx.arc(x + 132 * s, fy - 100 * s, 9 * s, 0.3, 2.6); ctx.stroke(); ctx.beginPath(); for (let i = 0; i <= 12; i++) { const th = i / 12 * 6.6 - 1.2, rr = 10 * s * i / 12; ctx[i ? 'lineTo' : 'moveTo'](x + 100 * s + Math.cos(th) * rr, fy - 174 * s + Math.sin(th) * rr); } ctx.stroke(); ctx.restore();
    fillPath(INK(), () => ctx.ellipse(x + 124 * s, fy - 128 * s, 5 * s, 7 * s, 0, 0, 7));
    ctx.save(); pen(INK(), 9 * s); ctx.beginPath(); ctx.moveTo(x + 62 * s, fy - 60 * s); ctx.lineTo(x + 80 * s - sw, fy - 4); ctx.stroke(); ctx.restore();
    return { hx: x + 80 * s - sw, hy: fy - 4 };
  }
  // 正面站着的大人：x 是中线，fy 是脚下，h 是身高
  function adult(x, fy, h, o = {}) {
    const r = h * 0.105, hy = fy - h + r, ty = hy + r * 1.02, tw = h * 0.3, th = h * 0.4;
    ctx.save(); pen(INK(), 7); ctx.beginPath(); ctx.moveTo(x - tw * 0.2, ty + th - 8); ctx.lineTo(x - tw * 0.24, fy); ctx.moveTo(x + tw * 0.2, ty + th - 8); ctx.lineTo(x + tw * 0.24, fy); ctx.stroke(); ctx.restore();
    fillPath(COL.panel, () => ctx.roundRect(x - tw / 2, ty, tw, th, tw * 0.28));
    if (o.lungs != null) lungs(x, ty + th * 0.45, tw * 0.27, o.lungs);
    ctx.save(); pen(INK(), 7); const hold = o.hold || 0;
    ctx.beginPath(); ctx.moveTo(x - tw * 0.48, ty + th * 0.12); ctx.quadraticCurveTo(x - tw * (0.78 + 0.5 * hold), ty + th * 0.5, x - tw * (0.62 + 0.5 * hold), ty + th * (0.92 - 0.22 * hold)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + tw * 0.48, ty + th * 0.12); ctx.quadraticCurveTo(x + tw * 0.78, ty + th * 0.5, x + tw * (0.62 - 0.9 * hold), ty + th * (0.92 - 0.2 * hold)); ctx.stroke();
    ctx.restore();
    fillPath(COL.panel, () => ctx.arc(x, hy, r, 0, 7));
    ctx.save(); pen(INK(), 5); ctx.beginPath(); ctx.arc(x, hy + r * 0.3, r * 0.3, 0.3, 2.84); ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 5; i++) { const a = -2.5 + i * 0.45; ctx.moveTo(x + Math.cos(a) * r * 0.98, hy + Math.sin(a) * r * 0.98); ctx.lineTo(x + Math.cos(a) * r * 1.3, hy + Math.sin(a) * r * 1.3); } ctx.stroke(); ctx.restore();
    fillPath(INK(), () => ctx.ellipse(x - r * 0.36, hy - r * 0.08, 5, 7, 0, 0, 7)); fillPath(INK(), () => ctx.ellipse(x + r * 0.36, hy - r * 0.08, 5, 7, 0, 0, 7));
    return { hy, r, ty, tw, th };
  }
  // 飘着的烟：n 缕，从 (x0, y) 往右飘到 x1
  const drift = (x0, x1, y, n, t, a, amp = 22) => { for (let i = 0; i < n; i++) { const u = (t * 0.11 + i / n) % 1; puff(lerp(x0, x1, u), y + Math.sin(u * 9 + i * 2.1) * amp, 20 + 12 * h1(i * 5.3), a * Math.sin(u * 3.14)); } };

  // ======================================================================================= dose：同一间屋子，宝宝吸进去的更多
  HERO.dose = S => {
    if (S.cover) {                                           // 封面：一个大大的宝宝，烟正往他那儿飘
      const b = baby(560, 900, 250, { lungs: 0.6 });
      cig(190, 700, -0.5, 1.5);
      for (let i = 0; i < 9; i++) { const u = i / 9; puff(lerp(250, 520, u) + Math.sin(i * 2.3) * 60, lerp(640, 960, u * u) - 160 * Math.sin(u * 3.14) + Math.cos(i * 1.7) * 40, 26 + 22 * h1(i * 3.3), 0.95); }
      for (let i = 0; i < 5; i++) puff(760 + Math.cos(i * 2.2) * 150, 640 + i * 130, 30 + 10 * h1(i), 0.9);
      return b;
    }
    const k0 = E.out(S.B(0, 0.7)), k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.6)), k3 = E.out(S.B(3, 0.6)), k4 = E.out(S.B(4, 0.6)), away = E.io(S.B(4, 1.3, 0.2));
    const FY = 800, ba = Math.sin(S.t * TAU * FA), bb = Math.sin(S.t * TAU * FB);
    // 屋子、烟
    ctx.save(); ctx.globalAlpha *= k0; pen(INK(), 5); ctx.strokeRect(80, 276, 920, FY - 276); ctx.restore();
    ctx.save(); ctx.globalAlpha *= k0; cig(176, 350, 0, 1); ctx.restore();
    drift(270, 960, 352, 7, S.t, k0);
    // 大人（能走开）和宝宝
    const ax = lerp(330, 150, away);
    ctx.save(); ctx.globalAlpha *= k0 * (1 - away * 0.75);
    const A = adult(ax, FY - 4, 400, { lungs: ba });
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= k0;
    const bx = 740, byy = 600, br = 78; baby(bx, byy, br, { lungs: bb });
    ctx.restore();
    note(away > 0.3 ? '能走开' : '大人', away > 0.3 ? 300 : 110, 560, away > 0.3 ? BLUE() : INK(), k0, 46);
    note('宝宝', lerp(886, 906, k4), lerp(560, 500, k4), INK(), k0, 46);
    if (away > 0.05) arrow(280, 600, 110, 600, BLUE(), 6, away * (1 - away * 0.3), 22);
    // 每吸一口气，一缕烟进去：宝宝吸得勤得多
    const inhale = (f, x, y) => { const u = (S.t * f) % 1; if (u < 0.55) { const p = E.io(u / 0.55); puff(x + Math.sin(p * 3.14) * 26, lerp(374, y, p), 17, k0 * Math.sin(p * 3.14) * 1.3, RED()); } };
    if (away < 0.5) inhale(FA, ax, A.hy + A.r * 0.2); inhale(FB, bx, byy + br * 0.2);
    // 小床的围栏：躲不开
    if (k4 > 0) { ctx.save(); ctx.globalAlpha *= clamp(S.F(4, 0.45, 0.5)); pen(INK(), 6); ctx.beginPath(); for (let x = 610; x <= 870; x += 52) { ctx.moveTo(x, 530); ctx.lineTo(x, FY - 4); } ctx.moveTo(596, 530); ctx.lineTo(884, 530); ctx.stroke(); ctx.restore(); }
    big('同样的烟，*不一样的量*', 540, 1070, E.out(S.F(0, 0.45, 0.5)) * (1 - k1), 64);
    // 下半屏 ①：两条呼吸的波形，照真实的节奏走
    const low = 1 - k3;
    if (k1 > 0 && low > 0.01) {
      ctx.save(); ctx.globalAlpha *= low;
      const wave = (y, f, c, k) => { ctx.save(); pen(c, 6); ctx.beginPath(); const xe = lerp(110, 970, k); for (let x = 110; x <= xe; x += 6) ctx[x === 110 ? 'moveTo' : 'lineTo'](x, y - Math.sin((S.t - (970 - x) / 90) * TAU * f) * 26); ctx.stroke(); ctx.restore(); };
      note('大人  每分钟 12–20 次', 110, 898, INK(), k1, 42); wave(950, FA, INK(), E.io(S.B(1, 1.0, 0.1)));
      note('宝宝  每分钟 30–60 次', 110, 1042, RED(), E.out(S.F(1, 0.5, 0.5)), 42); wave(1094, FB, RED(), E.io(S.F(1, 0.5, 1.0)));
      // 按体重算：吸进去的空气（示意）
      if (k2 > 0) {
        const g = E.io(S.B(2, 1.0, 0.5));
        note('按体重算，吸进去的', 110, 1196, INK(), k2, 42);
        ctx.save(); ctx.globalAlpha *= k2; fillPath(COL.panel, () => ctx.rect(110, 1222, 250 * g + 4, 34)); fillPath(RED(), () => ctx.rect(110, 1272, 560 * g + 4, 34)); ctx.restore();
        note('大人', 380, 1254, INK(), g, 38); note('宝宝', 690, 1304, RED(), g, 38);
        big('*更多*', 870, 1300, E.out(S.F(2, 0.7, 0.5)), 60);
        note('（示意）', 1000, 1196, GREY(), k2, 30, 'right');
      }
      ctx.restore();
    }
    // 下半屏 ②：肺还在长
    if (k3 > 0 && k4 < 1) {
      ctx.save(); ctx.globalAlpha *= k3 * (1 - k4);
      const grow = 0.5 + 0.5 * Math.sin(S.t * 1.6);
      ctx.save(); pen(INK(), 4); ctx.setLineDash([12, 12]); ctx.beginPath(); ctx.ellipse(232, 1090, 96, 168, 0.12, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.ellipse(428, 1090, 96, 168, -0.12, 0, 7); ctx.stroke(); ctx.restore();
      lungs(330, 1090, 112 + 14 * grow, bb);
      for (let i = 0; i < 4; i++) { const u = (S.t * 0.3 + i / 4) % 1; puff(lerp(620, 420, u), 930 + i * 34 + Math.sin(u * 6) * 14, 18, Math.sin(u * 3.14)); }
      ctx.restore();
      note('肺还在长', 600, 1010, INK(), k3 * (1 - k4), 52);
      big('*拖慢发育*', 770, 1180, E.out(S.F(3, 0.55, 0.5)) * (1 - k4), 68);
    }
    // 下半屏 ③：躲不开
    if (k4 > 0) { big('*躲不开*', 540, 1060, E.out(S.F(4, 0.3, 0.5)), 104); note('不会走，也不会说', 540, 1200, INK(), E.out(S.F(4, 0.55, 0.5)), 50, 'center'); }
  };

  // ======================================================================================= harm：二手烟伤在哪
  HERO.harm = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.6)), k2b = E.out(S.F(2, 0.5, 0.6)), k3 = E.out(S.B(3, 0.7)), k4 = E.out(S.B(4, 0.7)), jam = E.io(S.F(4, 0.5, 1.0));
    const hx = 540, hy = 640, R = 205, ly = 1030;
    const bb = Math.sin(S.t * TAU * FB) * (1 - 0.55 * jam * (0.5 + 0.5 * Math.sin(S.t * 1.3)));
    ctx.save(); ctx.globalAlpha *= k0;
    fillPath(COL.panel, () => ctx.roundRect(hx - 220, hy + R - 34, 440, 400, 130));                                   // 身子
    lungs(hx, ly, 124, bb);
    fillPath(COL.panel, () => ctx.ellipse(hx - R - 6, hy + 14, 34, 52, 0, 0, 7));                                     // 耳朵
    fillPath(COL.panel, () => ctx.ellipse(hx + R + 6, hy + 14, 34, 52, 0, 0, 7));
    fillPath(COL.panel, () => ctx.arc(hx, hy, R, 0, 7));                                                              // 头
    ctx.save(); pen(INK(), 7);
    ctx.beginPath(); for (let i = 0; i <= 18; i++) { const th = i / 18 * 7.2 - 1.2, rr = 34 * i / 18; ctx[i ? 'lineTo' : 'moveTo'](hx + 10 + Math.cos(th) * rr, hy - R + Math.sin(th) * rr); } ctx.stroke();
    ctx.beginPath(); if (k3 > 0.5) { ctx.moveTo(hx - 20, hy + 116); ctx.lineTo(hx + 20, hy + 116); } else ctx.arc(hx, hy + 106, 24, 0.2, 2.94); ctx.stroke();
    ctx.beginPath(); ctx.arc(hx + R + 6, hy + 14, 14, -1.2, 1.4); ctx.stroke(); ctx.beginPath(); ctx.arc(hx - R - 6, hy + 14, 14, 1.75, 4.35); ctx.stroke();
    ctx.restore();
    fillPath(INK(), () => ctx.ellipse(hx - 76, hy + 34, 14, 20, 0, 0, 7)); fillPath(INK(), () => ctx.ellipse(hx + 76, hy + 34, 14, 20, 0, 0, 7));
    ctx.restore();
    // 二手烟：从左上角飘进鼻子
    ctx.save(); ctx.globalAlpha *= k0; cig(180, 420, -0.25, 1); ctx.restore();
    note('二手烟', 96, 506, INK(), k0, 46);
    for (let i = 0; i < 6; i++) { const u = (S.t * 0.22 + i / 6) % 1, p = E.io(u); puff(lerp(250, hx - 10, p), lerp(400, hy + 70, p) - Math.sin(p * 3.14) * (40 + i * 16), 22 - 8 * p, k0 * Math.sin(u * 3.14) * 1.2); }
    note('来源：美国疾控中心', 1004, 1306, GREY(), k0, 30, 'right');
    // ① 支气管炎、肺炎  ② 中耳炎、哮喘
    const soft = 1 - 0.7 * k3, gone = 1 - k4;
    ring(hx, ly, 206, 150, RED(), k1 * soft);
    note('支气管炎、肺炎', 84, 1262, RED(), k1 * soft * gone, 46);
    ring(hx + R + 6, hy + 14, 62, 78, RED(), k2 * soft);
    note('中耳炎', 846, 470, RED(), k2 * soft * gone, 50);
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2 * soft * gone; pen(RED(), 4); ctx.beginPath(); ctx.moveTo(880, 486); ctx.lineTo(808, 590); ctx.stroke(); ctx.restore(); }
    if (k2b > 0) { ctx.save(); ctx.globalAlpha *= k2b * soft; pen(RED(), 6); ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx[i ? 'lineTo' : 'moveTo'](hx + (i % 2 ? 16 : -16), ly - 180 + i * 19); ctx.stroke(); ctx.restore(); }
    note('哮喘更勤、更重', 996, 1262, RED(), k2b * soft * gone, 46, 'right');
    // ③ 婴儿猝死综合征
    big('*婴儿猝死综合征*', 420, 330, k3, 56); note('风险升高', 676, 330, INK(), E.out(S.F(3, 0.7, 0.4)), 56);
    // ④ 大脑管着呼吸的节奏
    if (k4 > 0) {
      ctx.save(); ctx.globalAlpha *= k4; pen(BLUE(), 6);
      ctx.beginPath(); for (let i = 0; i < 5; i++) { const a0 = 3.3 + i * 0.55; ctx.arc(hx - 96 + i * 48, hy - 104 - Math.sin(i * 0.8) * 16, 34, 3.5, 6.0); } ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx - 128, hy - 110); ctx.quadraticCurveTo(hx, hy - 40, hx + 128, hy - 112); ctx.stroke();
      ctx.restore();
      for (let i = 0; i < 5; i++) {                           // 一下一下往肺送的信号：被烟搅乱之后，有的丢了、有的走歪
        const u = (S.t * 0.7 + i / 5) % 1, bad = jam > 0.2 && i % 2 === 1, y = lerp(hy - 50, ly - 150, u);
        dot(hx + (bad ? Math.sin(u * 14 + i) * 30 * jam : 0), y, bad ? RED() : BLUE(), k4 * Math.sin(u * 3.14) * (bad ? 1 - 0.6 * jam * u : 1), 9);
      }
      big('大脑管着呼吸，*可能被干扰*', 540, 1262, E.out(S.F(4, 0.35, 0.5)), 50);
    }
  };

  // ======================================================================================= floor：三手烟——贴着地爬、往嘴里放、被抱着
  const RES = [];                                            // 落下来的残留：[起点 x, y, 终点 x, y, 先后]，前 10 个在沙发上，中间 12 个在地毯上，最后 9 个在大人的衣服和头发上
  for (let i = 0; i < 10; i++) RES.push([120 + h1(i * 3.7) * 320, 300 + h1(i * 1.9) * 260, 130 + h1(i * 7.1) * 300, 930 + h1(i * 2.3) * 160, h1(i * 9.1)]);
  for (let i = 0; i < 12; i++) RES.push([440 + h1(i * 4.3 + 1) * 380, 300 + h1(i * 2.7 + 2) * 260, 440 + i * 31 + h1(i * 5.9) * 12, 1182 + h1(i * 3.1) * 8, h1(i * 6.7 + 3)]);
  for (let i = 0; i < 9; i++) RES.push([820 + h1(i * 2.9 + 5) * 160, 300 + h1(i * 8.3) * 240, i < 6 ? 856 + h1(i * 4.1 + 2) * 96 : 868 + (i - 6) * 34, i < 6 ? 880 + h1(i * 6.3 + 1) * 130 : 748 + Math.abs(i - 7) * 8, h1(i * 5.1 + 7)]);
  HERO.floor = S => {
    const k0 = E.out(S.B(0, 0.7)), fall = E.io(S.F(0, 0.28, 1.8)), k1 = E.out(S.B(1, 0.6)), sit = E.io(S.F(1, 0.42, 0.5)), k2 = E.out(S.B(2, 0.6)), k3 = E.io(S.B(3, 1.1, 0.2)), k4 = E.out(S.B(4, 0.6)), k5 = E.out(S.B(5, 0.6));
    const FY = 1200;
    // 地面、沙发、地毯
    ctx.save(); ctx.globalAlpha *= k0;
    pen(INK(), 5); ctx.beginPath(); ctx.moveTo(70, FY); ctx.lineTo(1010, FY); ctx.stroke();
    fillPath(BLUE(), () => ctx.roundRect(120, FY - 300, 320, 200, 34));
    fillPath(BLUE(), () => ctx.roundRect(96, FY - 150, 368, 110, 26));
    fillPath(COL.panel, () => ctx.roundRect(82, FY - 210, 64, 176, 26)); fillPath(COL.panel, () => ctx.roundRect(414, FY - 210, 64, 176, 26));
    pen(INK(), 7); ctx.beginPath(); ctx.moveTo(120, FY - 36); ctx.lineTo(120, FY); ctx.moveTo(440, FY - 36); ctx.lineTo(440, FY); ctx.stroke();
    pen(SUN(), 12); ctx.beginPath(); ctx.moveTo(430, FY - 8); ctx.lineTo(820, FY - 8); ctx.stroke();
    ctx.restore();
    // 大人，和先爬后坐、最后被抱起来的宝宝；pair() 之后还要在放大镜里再画一遍
    const cx = 560 + Math.sin(S.u * 0.7) * 70, hand = sit > 0.9 ? 0.5 - 0.5 * Math.cos((S.t - S.beat(1)) * 3.2) : 0;
    let H = null;
    const pair = () => {
      ctx.save(); ctx.globalAlpha *= k0; adult(904, FY - 4, 440, { hold: k3 }); ctx.restore();
      if (sit < 1) { ctx.save(); ctx.globalAlpha *= k0 * (1 - sit); H = crawler(cx, FY - 10, 1, S.u * 7); ctx.restore(); }
      if (sit > 0) { ctx.save(); ctx.globalAlpha *= sit; const r = lerp(72, 58, k3); H = baby(lerp(620, 800, k3), lerp(FY - 2.36 * 72, 930, k3), r, { hand: hand * (1 - k3) }); ctx.restore(); }
    };
    pair();
    // 残留：烟散了，红点落在沙发、地毯、衣服和头发上
    for (let i = 0; i < RES.length; i++) { const q = RES[i], f = E.out(clamp(fall * 1.5 - q[4] * 0.5)); dot(lerp(q[0], q[2], f), lerp(q[1], q[3], f), RED(), k0 * clamp(S.F(0, 0.2, 0.6)), i >= 22 && k3 > 0.3 ? 6 + 2 * Math.sin(S.t * 5 + i) : 6); }
    if (fall < 1) drift(120, 960, 420, 8, S.t, k0 * (1 - fall), 110);
    const lab = 1 - k2;
    big('*三手烟*', 540, 470, E.out(S.F(0, 0.72, 0.5)) * lab, 100); note('落下来的残留', 540, 580, INK(), E.out(S.F(0, 0.8, 0.5)) * lab, 46, 'center');
    // 贴着地爬、往嘴里放
    note('贴着地爬', 500, 990, INK(), k1 * (1 - sit), 46);
    if (sit > 0.9 && k3 < 0.2 && H) dot(H.hx, H.hy, RED(), 1, 8);
    big('*往嘴里放*', 640, 900, E.out(S.F(1, 0.5, 0.5)) * (1 - k2), 56);
    // 一天吃进去的灰尘：大人一份，宝宝两份
    if (k2 > 0 && k3 < 1) {
      const a = k2 * (1 - k3), heap = (x, g) => fillPath(SUN(), () => { ctx.moveTo(x - 90, 620); ctx.quadraticCurveTo(x - 40, 620 - 150 * g, x, 620 - 96 * g); ctx.quadraticCurveTo(x + 50, 620 - 130 * g, x + 90, 620); });
      ctx.save(); ctx.globalAlpha *= a;
      heap(250, E.back(clamp(S.B(2, 0.5, 0.2)))); heap(640, E.back(clamp(S.B(2, 0.5, 0.5)))); heap(840, E.back(clamp(S.F(2, 0.55, 0.5))));
      pen(INK(), 5); ctx.beginPath(); ctx.moveTo(120, 624); ctx.lineTo(380, 624); ctx.moveTo(520, 624); ctx.lineTo(960, 624); ctx.stroke();
      ctx.restore();
      note('一天吃进去的灰尘', 540, 330, INK(), a, 46, 'center'); note('大人', 250, 690, INK(), a, 44, 'center'); note('宝宝', 740, 690, INK(), a, 44, 'center');
      big('*2 倍*', 740, 440, E.out(S.F(2, 0.6, 0.5)) * (1 - k3), 84);
    }
    // 被抱着：衣服、头发上的也蹭过去
    if (k3 > 0.3 && k4 < 1) {
      const a = clamp((k3 - 0.3) * 2) * (1 - k4);
      for (let i = 0; i < 4; i++) { const u = (S.t * 0.6 + i / 4) % 1; dot(lerp(900 - i * 8, 812, u), lerp(800 + i * 46, 900 + i * 22, u), RED(), a * Math.sin(u * 3.14), 6); }
      const mx = 400, my = 520, mr = 236;                   // 放大镜：凑近看衣服和头发
      ctx.save(); ctx.globalAlpha *= a; pen(INK(), 4); ctx.setLineDash([12, 12]); ctx.beginPath(); ctx.moveTo(mx + 190, my + 150); ctx.lineTo(790, 860); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.clip();
      ctx.fillStyle = COL.bg; ctx.globalAlpha = a * 0.55; ctx.fillRect(mx - mr, my - mr, mr * 2, mr * 2); ctx.globalAlpha = a;
      ctx.translate(mx, my); ctx.scale(1.9, 1.9); ctx.translate(-862, -846);
      pair();
      for (let i = 22; i < RES.length; i++) dot(RES[i][2], RES[i][3], RED(), 1, 6);
      for (let i = 0; i < 4; i++) { const u = (S.t * 0.6 + i / 4) % 1; dot(lerp(900 - i * 8, 812, u), lerp(800 + i * 46, 900 + i * 22, u), RED(), Math.sin(u * 3.14), 4); }
      ctx.restore();
      ctx.save(); ctx.globalAlpha *= a; pen(INK(), 7); ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.stroke(); ctx.restore();
      note('衣服、头发上也有', 1000, 420, RED(), a, 44, 'right');
    }
    // 换房间、开窗、风扇：都挡不住
    if (k4 > 0 && k5 < 1) {
      const a = k4 * (1 - k5), y0 = 330;
      ctx.save(); ctx.globalAlpha *= a;
      fillPath(COL.panel, () => ctx.rect(150, y0, 140, 220)); dot(266, y0 + 116, INK(), 1, 7);                         // 门
      fillPath(COL.panel, () => ctx.rect(456, y0 + 20, 168, 190)); pen(INK(), 5); ctx.beginPath(); ctx.moveTo(540, y0 + 20); ctx.lineTo(540, y0 + 210); ctx.moveTo(456, y0 + 115); ctx.lineTo(624, y0 + 115); ctx.stroke();   // 窗
      fillPath(COL.panel, () => ctx.arc(860, y0 + 110, 100, 0, 7));                                                    // 风扇
      for (let i = 0; i < 3; i++) { const an = S.t * 5 + i * 2.094; fillPath(BLUE(), () => ctx.ellipse(860 + Math.cos(an) * 46, y0 + 110 + Math.sin(an) * 46, 44, 20, an, 0, 7)); }
      ctx.restore();
      note('换房间', 220, y0 + 290, INK(), a, 44, 'center'); note('开窗', 540, y0 + 290, INK(), a, 44, 'center'); note('开风扇', 860, y0 + 290, INK(), a, 44, 'center');
      cross(220, y0 + 110, 62, E.back(clamp(S.F(4, 0.2, 0.3))) * (1 - k5)); cross(540, y0 + 115, 62, E.back(clamp(S.F(4, 0.42, 0.3))) * (1 - k5)); cross(860, y0 + 110, 62, E.back(clamp(S.F(4, 0.62, 0.3))) * (1 - k5));
      big('*都挡不住*', 470, 760, E.out(S.F(4, 0.78, 0.4)) * (1 - k5), 72);
    }
    // 长期影响还在研究；接触最多的是宝宝
    if (k5 > 0) { note('长期影响：还在研究', 540, 400, INK(), k5, 46, 'center'); big('*接触最多的是宝宝*', 540, 560, E.out(S.F(5, 0.5, 0.5)), 68); }
  };

  // 片头右边的画框：烟往宝宝那儿飘
  VIS.t_baby = (r, S, k) => {
    const R = Math.min(r.w, r.h) * 0.2, x = r.x + r.w * 0.58, y = r.y + r.h * 0.46;
    ctx.save(); ctx.globalAlpha *= k;
    baby(x, y, R, { lungs: Math.sin(S.t * TAU * FB) });
    cig(r.x + r.w * 0.17, r.y + r.h * 0.2, -0.3, R / 95);
    for (let i = 0; i < 5; i++) { const u = (S.t * 0.25 + i / 5) % 1, p = E.io(u); puff(lerp(r.x + r.w * 0.24, x, p), lerp(r.y + r.h * 0.2, y + R * 0.2, p) - Math.sin(p * 3.14) * R * (0.3 + i * 0.12), R * 0.2, Math.sin(u * 3.14) * 1.2); }
    ctx.restore();
  };
  // 片尾：屋里不抽
  VIS.o_home = (r, S, k) => {
    const s = Math.min(r.w, r.h) / 400, x = r.x + r.w / 2, y = r.y + r.h / 2;
    ctx.save(); ctx.globalAlpha *= k; pen(INK(), Math.max(4, 7 * s));
    ctx.beginPath(); ctx.moveTo(x - 170 * s, y - 20 * s); ctx.lineTo(x, y - 170 * s); ctx.lineTo(x + 170 * s, y - 20 * s); ctx.moveTo(x - 130 * s, y - 52 * s); ctx.lineTo(x - 130 * s, y + 170 * s); ctx.lineTo(x + 130 * s, y + 170 * s); ctx.lineTo(x + 130 * s, y - 52 * s); ctx.stroke();
    baby(x - 44 * s, y + 46 * s, 44 * s, { lungs: Math.sin(S.t * TAU * FB) });
    cig(x + 70 * s, y + 20 * s, -0.4, 0.5 * s);
    cross(x + 70 * s, y + 20 * s, 34 * s, E.back(clamp(k)), Math.max(5, 9 * s));
    ctx.restore();
  };
})();
