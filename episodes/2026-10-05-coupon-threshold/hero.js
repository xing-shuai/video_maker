'use strict';
// 满 300 减 50 为什么反而多花钱：gap（差 44 元，凑一件 59 的）/ pull（离线越近越想凑：集章卡、便利店的券）/ rate（折扣率的锯齿：门槛处最厚）
// 风格 collage + 画风 cutout：纸板上的剪贴。每个实心色块会带一圈软投影，像一张剪下来的纸，所以东西都画成几块平涂的彩纸叠在一起；
// 标签用 pill()（它在这种风格里是一条和纸胶带），大字里的 *强调* 会变成一字一块的彩纸。
(() => {
  const INK = () => COL.ink, RED = () => COL.hot, SUN = () => COL.sun, TEAL = () => COL.mint, BLUE = () => COL.blue, PAPER = () => COL.panel;
  const pen = (c, lw = 5) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'left', weight = 700) => { if (a > 0.01) txt(s, x, y, { size, weight, color: c, align, alpha: clamp(a) }); };
  const big = (s, x, y, a, size = 72) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a); segsA(rich(s), x, y, { size, weight: 800, align: 'center' }); ctx.restore(); } };
  const tape = (s, x, y, c, a = 1, size = 36, align = 'center') => { if (a > 0.01) pill(s, x, y, { bg: c, size, align, alpha: clamp(a) }); };
  // 购物车：(x, y) 是篮子的中心
  function cart(x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    pen(INK(), 16); ctx.beginPath(); ctx.moveTo(-236, -150); ctx.lineTo(-186, -150); ctx.lineTo(-152, -86); ctx.stroke();
    fillPath(INK(), () => { ctx.moveTo(-164, -90); ctx.lineTo(176, -90); ctx.lineTo(134, 72); ctx.lineTo(-122, 72); });
    pen(COL.bg, 5); ctx.beginPath(); for (let i = -1; i <= 1; i++) { ctx.moveTo(i * 80 + 8, -78); ctx.lineTo(i * 64 + 6, 60); } ctx.moveTo(-150, -34); ctx.lineTo(160, -34); ctx.moveTo(-136, 18); ctx.lineTo(146, 18); ctx.stroke();
    fillPath(INK(), () => ctx.arc(-80, 120, 27, 0, 7)); fillPath(INK(), () => ctx.arc(100, 120, 27, 0, 7));
    ctx.restore();
  }
  // 车里原来的三样东西（先画它们，再画车，篮子会挡住下半截）
  function goods(x, y, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillPath(TEAL(), () => ctx.rect(-116, -268, 36, 40)); fillPath(TEAL(), () => ctx.roundRect(-136, -236, 76, 180, 12));
    fillPath(BLUE(), () => ctx.rect(-46, -206, 116, 150));
    fillPath(SUN(), () => ctx.arc(118, -128, 56, 0, 7));
    ctx.restore();
  }
  // 一张券：两边各有一个半圆缺口；inner 在券自己的坐标里画字
  function ticket(x, y, w, h, c, rot, inner) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    fillPath(c, () => { const r = h * 0.17; ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, -r); ctx.arc(w / 2, 0, r, -1.5708, 1.5708, true); ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.lineTo(-w / 2, r); ctx.arc(-w / 2, 0, r, 1.5708, -1.5708, true); });
    pen(COL.on, 3); ctx.setLineDash([8, 9]); ctx.beginPath(); ctx.moveTo(-w * 0.22, -h / 2 + 10); ctx.lineTo(-w * 0.22, h / 2 - 10); ctx.stroke(); ctx.setLineDash([]);
    if (inner) inner();
    ctx.restore();
  }
  const coupon = (x, y, s, rot, a = 1) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); ticket(x, y, 340 * s, 128 * s, RED(), rot, () => { txt('券', -124 * s, 4, { size: 54 * s, weight: 800, color: COL.on, align: 'center', base: 'middle' }); txt('满300 减50', 40 * s, 4, { size: 40 * s, weight: 800, color: COL.on, align: 'center', base: 'middle' }); }); ctx.restore(); };
  // 小票：下边是锯齿
  const receipt = (x, y, w, h) => fillPath(PAPER(), () => { ctx.moveTo(x, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w, y + h); for (let i = 13; i >= 0; i--) ctx.lineTo(x + w * i / 13, y + h + (i % 2 ? 18 : 0)); });
  const giftBox = (x, y, s, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); fillPath(RED(), () => ctx.rect(-58 * s, -58 * s, 116 * s, 116 * s)); fillPath(SUN(), () => ctx.rect(-10 * s, -58 * s, 20 * s, 116 * s)); ctx.restore(); };

  // ======================================================================================= gap：差 44 元，凑一件 59 的
  HERO.gap = S => {
    const k0 = E.out(S.B(0, 0.6)), warn = E.back(clamp(S.F(0, 0.5, 0.4))), drop = E.io(S.F(1, 0.5, 0.7)), k2 = E.out(S.B(2, 0.5)), paid = E.back(clamp(S.F(2, 0.55, 0.4))), k3 = E.out(S.B(3, 0.5)), more = E.out(S.F(3, 0.5, 0.5)), k4 = E.out(S.B(4, 0.6));
    const X = v => 110 + v / 350 * 860, v = lerp(256, 315, drop), CX = 316, CY = 800;
    // 进度条：一条纸带，够到 300 那条线才变红
    ctx.save(); ctx.globalAlpha *= S.cover ? 0 : k0;
    fillPath(PAPER(), () => ctx.rect(110, 336, 860, 50));
    fillPath(v >= 300 ? RED() : TEAL(), () => ctx.rect(110, 336, (X(v) - 110) * E.out(S.B(0, 0.9, 0.1)), 50));
    pen(INK(), 7); ctx.beginPath(); ctx.moveTo(X(300), 300); ctx.lineTo(X(300), 410); ctx.stroke();
    ctx.restore();
    if (!S.cover) tape('满 300', X(300), 280, RED(), k0, 34);
    if (!S.cover) tape('还差 44 元', X(256) - 30, 446, SUN(), warn * (1 - drop), 40);
    // 购物车和里面的东西；凑上去的那一件从上面掉进来
    ctx.save(); ctx.globalAlpha *= k0;
    goods(CX, CY, 1);
    if (drop > 0 || S.F(1, 0.2, 0.3) > 0) { const f = E.io(S.F(1, 0.3, 0.9)), wig = k4 * Math.sin(S.t * 7) * 0.08; ctx.save(); ctx.globalAlpha *= clamp(S.F(1, 0.2, 0.3) * 2); giftBox(lerp(520, CX + 20, f), lerp(470, CY - 216, f * f), 1, lerp(0.5, -0.12, f) + wig); ctx.restore(); }
    cart(CX, CY, 1);
    ctx.restore();
    note(`${Math.round(v)} 元`, CX, 1020, INK(), k0, 84, 'center', 800);
    if (!S.cover) tape('59 元', 560, 520, SUN(), clamp(S.F(1, 0.2, 0.3) * 2) * (1 - clamp(S.F(1, 0.3, 0.9) * 1.6)), 38);
    if (!S.cover) tape('本来没打算买', CX + 30, 492, SUN(), k4, 40);
    // 券
    coupon(300, 1150, 1, -0.05, k0 * (S.cover ? 1 : 1));
    // 小票：一行一行打出来
    const RX = 600, RW = 380, RY = 560;
    ctx.save(); ctx.globalAlpha *= k0; receipt(RX, RY, RW, lerp(150, 470, Math.max(drop * 0.45, k2))); ctx.restore();
    const row = (i, l, r, c, a, sz = 44) => { note(l, RX + 30, RY + 96 + i * 96, INK(), a, 36, 'left', 600); note(r, RX + RW - 30, RY + 96 + i * 96, c, a, sz, 'right', 800); };
    row(0, '购物车', '256', INK(), k0);
    row(1, '凑一件', '+59', INK(), drop);
    row(2, '满减', '−50', RED(), k2);
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; pen(INK(), 3); ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(RX + 26, RY + 320); ctx.lineTo(RX + RW - 26, RY + 320); ctx.stroke(); ctx.restore(); }
    note('实付', RX + 30, RY + 420, INK(), paid, 36, 'left', 600); note('265', RX + RW - 30, RY + 428, INK(), paid, 76, 'right', 800);
    // 和原计划比：多花 9 元
    if (!S.cover) { tape('原计划 256', RX + RW / 2, 1140, PAPER(), k3 * (1 - k4), 38); big('*多花 9 元*', 700, 1272, more, 76); }
  };

  // ======================================================================================= pull：离线越近，越想凑
  HERO.pull = S => {
    const k0 = E.out(S.B(0, 0.6)), line = E.io(S.F(0, 0.6, 0.6)), k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.6)), k3 = E.out(S.B(3, 0.6)), k4 = E.out(S.B(4, 0.6));
    // 上半屏：一条跑道，尽头是那条线；小车越靠近跑得越快
    const TY = 560, GX = 900;
    ctx.save(); ctx.globalAlpha *= k0; fillPath(PAPER(), () => ctx.rect(90, TY, 900, 34)); ctx.restore();
    ctx.save(); ctx.globalAlpha *= line; fillPath(RED(), () => ctx.rect(GX - 9, TY - 250 * line, 18, 250 * line + 34)); ctx.restore();
    tape('满 300', GX - 10, TY - 280, RED(), line, 36);
    const u = (S.t * 0.3) % 1, pu = k1 > 0 ? Math.pow(u, 2.3) : u * 0.55, cxx = lerp(170, GX - 110, pu), sp = k1 > 0 ? 2.3 * Math.pow(u, 1.3) : 0.4;
    ctx.save(); ctx.globalAlpha *= k0 * Math.min(1, u * 8, (1 - u) * 8);
    for (let i = 0; i < 3; i++) { pen(INK(), 6); ctx.beginPath(); ctx.moveTo(cxx - 130 - i * 8, TY - 120 + i * 34); ctx.lineTo(cxx - 130 - i * 8 - 30 - sp * 70, TY - 120 + i * 34); ctx.stroke(); }
    goods(cxx, TY - 70, 0.42); cart(cxx, TY - 70, 0.42);
    ctx.restore();
    tape('目标梯度', 210, 310, SUN(), k1, 40);
    if (k2 < 1) {                                             // 页面上的那句提醒
      const a = E.out(S.B(0, 0.6, 0.3)) * (1 - k2);
      ctx.save(); ctx.globalAlpha *= a; card({ x: 150, y: 730, w: 780, h: 310 }, {});
      fillPath(PAPER(), () => ctx.rect(220, 968, 640, 30)); fillPath(TEAL(), () => ctx.rect(220, 968, 640 * 256 / 350 * E.out(S.B(0, 1.0, 0.5)), 30)); fillPath(RED(), () => ctx.rect(220 + 640 * 300 / 350 - 5, 950, 10, 66));
      ctx.restore();
      big('再买 *44 元*', 540, 850, a, 72); note('就能减 50', 540, 936, INK(), a, 46, 'center');
      big('离得越近 *越想凑*', 540, 1200, E.out(S.F(1, 0.55, 0.5)) * (1 - k2), 68);
    }
    // 下半屏 ①：集章卡，章盖得越来越勤
    const P = { x: 120, y: 720, w: 840, h: 400 };
    if (k2 > 0 && k3 < 1) {
      const a = k2 * (1 - k3), p = clamp(S.B(2, S.cues[2].dur * 0.8, 0.3)), T = i => 0.96 * Math.pow(i / 9, 0.55);
      ctx.save(); ctx.globalAlpha *= a;
      card(P, {});
      for (let i = 0; i < 10; i++) {
        const x = P.x + 110 + (i % 5) * 155, y = P.y + 130 + Math.floor(i / 5) * 150, on = i < 9 && p >= T(i);
        if (i === 9) { fillPath(SUN(), () => ctx.arc(x, y, 56, 0, 7)); txt('免费', x, y + 2, { size: 34, weight: 800, color: INK(), align: 'center', base: 'middle' }); }
        else if (on) { const b = E.back(clamp((p - T(i)) * 14)); fillPath(RED(), () => ctx.arc(x, y, 50 * b, 0, 7)); fillPath(PAPER(), () => { ctx.moveTo(x - 24, y - 12); ctx.lineTo(x + 20, y - 12); ctx.lineTo(x + 12, y + 22); ctx.lineTo(x - 16, y + 22); }); }
        else { pen(INK(), 4); ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.arc(x, y, 50, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
      }
      // 每盖一个章，在下面的时间线上落一个点：越往后越密
      pen(INK(), 5); ctx.beginPath(); ctx.moveTo(150, 1210); ctx.lineTo(930, 1210); ctx.stroke();
      for (let i = 0; i < 9; i++) if (p >= T(i)) fillPath(RED(), () => ctx.arc(150 + 780 * T(i) / 0.96, 1210, 15, 0, 7));
      ctx.restore();
      note('集章卡', P.x + 40, P.y - 22, INK(), a, 40);
      note('来得越来越勤', 930, 1282, INK(), a * clamp((p - 0.6) * 4), 40, 'right');
      note('Kivetz 等，2006', 150, 1282, COL.dim, a, 28, 'left', 500);
    }
    // 下半屏 ②：便利店门口发一张有门槛的券
    if (k3 > 0) {
      const grow = E.io(S.B(4, 1.2, 0.3)), BX = 470, th = BX + 330;
      ctx.save(); ctx.globalAlpha *= k3;
      fillPath(PAPER(), () => ctx.rect(120, 800, 290, 330));                                                          // 店面
      for (let i = 0; i < 5; i++) fillPath(i % 2 ? PAPER() : RED(), () => { ctx.moveTo(110 + i * 62, 760); ctx.lineTo(172 + i * 62, 760); ctx.lineTo(172 + i * 62, 836); ctx.lineTo(110 + i * 62, 836); });
      fillPath(INK(), () => ctx.rect(214, 940, 104, 190));
      ctx.restore();
      ctx.save(); ctx.globalAlpha *= clamp(S.F(3, 0.5, 0.4)); ticket(300, 1010 + Math.sin(S.t * 3) * 6, 220, 96, RED(), -0.12, () => { txt('券', -76, 3, { size: 42, weight: 800, color: COL.on, align: 'center', base: 'middle' }); txt('有门槛', 30, 3, { size: 32, weight: 800, color: COL.on, align: 'center', base: 'middle' }); }); ctx.restore();
      note('进门时发', 265, 1196, INK(), k3, 38, 'center');
      // 两根纸条：平时花的 / 拿到券之后花的
      ctx.save(); ctx.globalAlpha *= k3;
      fillPath(PAPER(), () => ctx.rect(BX, 850, 250, 64));
      fillPath(RED(), () => ctx.rect(BX, 1000, lerp(250, 400, grow), 64));
      pen(INK(), 5); ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(th, 780); ctx.lineTo(th, 1110); ctx.stroke();
      ctx.restore();
      note('平时花的', BX, 836, INK(), k3, 34); note('拿到券之后', BX, 986, INK(), k3, 34);
      tape('门槛', th, 760, SUN(), k3, 34);
      big('*花得更多*', 730, 1200, E.out(S.F(4, 0.55, 0.5)), 62);
      note('示意 · Lee & Ariely，2006', 1000, 1296, COL.dim, k3, 26, 'right', 500);
    }
  };

  // ======================================================================================= rate：折扣率的锯齿
  HERO.rate = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(2, 0.6)), k2 = E.out(S.B(3, 0.6)), k3 = E.out(S.B(4, 0.6));
    const X = v => 120 + v / 700 * 860, Y = r => 1120 - r / 0.2 * 520, off = v => 50 * Math.floor(v / 300), rate = v => v > 0 ? off(v) / v : 0;
    // 逛到多少钱了：四句旁白各走一段
    const vr = lerp(lerp(lerp(lerp(120, 300, E.io(S.B(0, S.cues[0].dur + 0.6, 0.5))), 520, E.io(S.B(2, S.cues[2].dur, 0.1))), 599, E.io(S.B(3, 1.0, 0.2))), 700, E.io(S.B(4, 1.4, 0.2)));
    ctx.save(); ctx.globalAlpha *= k0;
    // 剪出来的锯齿：折扣率 = 减掉的 ÷ 买的
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, X(vr) + 1, H); ctx.clip();
    fillPath(TEAL(), () => { ctx.moveTo(X(300), Y(0)); for (let v = 300; v <= 599; v += 13) ctx.lineTo(X(v), Y(50 / v)); ctx.lineTo(X(599.9), Y(50 / 599.9)); ctx.lineTo(X(599.9), Y(0)); });
    fillPath(BLUE(), () => { ctx.moveTo(X(600), Y(0)); for (let v = 600; v <= 700; v += 10) ctx.lineTo(X(v), Y(100 / v)); ctx.lineTo(X(700), Y(0)); });
    ctx.restore();
    fillPath(INK(), () => ctx.rect(110, Y(0), 880, 12));
    pen(INK(), 6); ctx.beginPath(); ctx.moveTo(X(300), Y(0) + 12); ctx.lineTo(X(300), Y(0) + 34); ctx.moveTo(X(600), Y(0) + 12); ctx.lineTo(X(600), Y(0) + 34); ctx.stroke();
    ctx.restore();
    note('300', X(300), Y(0) + 84, INK(), k0, 40, 'center', 800); note('600', X(600), Y(0) + 84, INK(), k0, 40, 'center', 800);
    note('元', 1000, Y(0) + 84, COL.dim, k0, 32, 'right', 500); note('折扣有多厚', 120, 560, COL.dim, k0, 30, 'left', 500);
    // 逛到哪儿了：一个红点，上面的读数跟着变
    const r = rate(vr), zhe = (1 - r) * 10;
    ctx.save(); ctx.globalAlpha *= k0; pen(INK(), 4); ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.moveTo(X(vr), Y(r) - 24); ctx.lineTo(X(vr), 470); ctx.stroke(); ctx.setLineDash([]);
    fillPath(RED(), () => ctx.arc(X(vr), Y(r), 22, 0, 7)); ctx.restore();
    ctx.save(); ctx.globalAlpha *= k0; card({ x: 250, y: 280, w: 580, h: 170 }, {}); ctx.restore();
    note(`买 ${Math.round(vr)} 元`, 290, 386, INK(), k0, 46, 'left', 700);
    note(r > 0 ? `${zhe.toFixed(1)} 折` : '不打折', 790, 394, r > 0 ? RED() : INK(), k0, r > 0 ? 84 : 60, 'right', 800);
    // 标签
    tape('刚好 300：八三折', X(300) + 70, Y(1 / 6) - 58, SUN(), E.back(clamp(S.F(1, 0.55, 0.4))), 38);
    if (k1 > 0) { const a = k1 * (1 - k3); arrow(X(350), Y(0.15) - 20, X(520), Y(0.1) - 26, INK(), 7, a * E.out(S.B(2, 0.8, 0.2)), 26); note('越凑越薄', X(470), Y(0.14) - 30, INK(), a, 44, 'left', 800); }
    tape('599：九二折', X(599) - 40, Y(50 / 599) - 62, SUN(), E.back(clamp(S.F(3, 0.5, 0.4))), 38);
    if (k3 > 0) {
      const pk = (v, a) => { ctx.save(); ctx.globalAlpha *= clamp(a); pen(RED(), 8); ctx.beginPath(); ctx.arc(X(v), Y(1 / 6), 40, 0, 7); ctx.stroke(); ctx.restore(); };
      pk(300, E.out(S.F(4, 0.3, 0.4))); pk(600, E.out(S.F(4, 0.6, 0.4)));
      big('最厚的一点 = *门槛*', 540, 1290, E.out(S.F(4, 0.5, 0.5)), 62);
    }
  };

  // 片头：一张晃着的券，下面是购物车
  VIS.t_tag = (r, S, k) => {
    const s = Math.min(r.w / 900, r.h / 700), x = r.x + r.w / 2, y = r.y + r.h / 2;
    ctx.save(); ctx.globalAlpha *= k;
    goods(x, r.y + r.h * 0.9, 0.62 * s); cart(x, r.y + r.h * 0.9, 0.62 * s);
    coupon(x + 150 * s, r.y + r.h * 0.2, 1.1 * s, -0.16 + Math.sin(S.t * 2) * 0.06);
    ctx.restore();
  };
})();
