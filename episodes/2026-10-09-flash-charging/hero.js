'use strict';
// 闪充凭什么这么快（5 分钟版）：gun（对手是加油枪）/ gens（两代）/ wire（第一关：线）/ pile（这根桩）/ cell（第二关：电池）/ avg（峰值不是全程）/
// tank（第三关：电网）/ cars（实拍照片：汉 L、唐 L、腾势 Z9GT）/ lineup（首批十款）
// 风格 notebook + 画风 pen：实心色块自动得到马克笔填色和钢笔描边，这里只管填色。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, c, a = 1, size = 34) => pill(s, x, y, { size, weight: 800, bg: rgba(COL.sun, 0.55), border: COL.ink, lw: 2.5, color: c || COL.ink, align: 'center', h: size * 1.75, rad: 4, padX: size * 0.6, alpha: a });
  const GRAPH = '#4B5058', SILVER = '#A9B1BB';
  const pen = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const cross = (x, y, r, a) => { ctx.save(); ctx.globalAlpha *= a; pen(COL.hot, 10); ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); ctx.restore(); };
  const bolt = (x, y, s, c, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s); fillPath(c, () => { ctx.moveTo(8, -50); ctx.lineTo(-26, 6); ctx.lineTo(-4, 6); ctx.lineTo(-12, 50); ctx.lineTo(26, -10); ctx.lineTo(4, -10); }); ctx.restore(); };

  // 侧面的小车：原点在地面中点。soc ≥ 0 时车身上画一格电量
  function car(x, gy, s, c, soc = -1) {
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
    fillPath(c, () => { ctx.moveTo(-232, -40); ctx.lineTo(-232, -96); ctx.quadraticCurveTo(-226, -122, -190, -126); ctx.lineTo(-122, -136); ctx.quadraticCurveTo(-72, -198, -10, -200); ctx.lineTo(70, -200); ctx.quadraticCurveTo(132, -194, 172, -136); ctx.quadraticCurveTo(228, -126, 234, -90); ctx.lineTo(234, -40); });
    fillPath(COL.panel, () => { ctx.moveTo(-98, -138); ctx.quadraticCurveTo(-58, -182, -8, -184); ctx.lineTo(22, -184); ctx.lineTo(22, -138); });
    fillPath(COL.panel, () => { ctx.moveTo(40, -184); ctx.lineTo(66, -184); ctx.quadraticCurveTo(114, -178, 144, -138); ctx.lineTo(40, -138); });
    if (soc >= 0) {
      fillPath(COL.panel, () => { ctx.roundRect(-150, -118, 300, 54, 10); });
      if (soc > 0.02) fillPath(COL.mint, () => { ctx.roundRect(-142, -110, 284 * clamp(soc), 38, 6); });
    }
    for (const sg of [-1, 1]) { fillPath(COL.ink, () => { ctx.arc(sg * 142, -40, 46, 0, 7); }); fillPath(COL.panel, () => { ctx.arc(sg * 142, -40, 18, 0, 7); }); }
    ctx.restore();
  }
  // 闪充桩：T 字形，青绿色横梁，枪线从横梁两端垂下来。原点在地面中点；返回横梁两端的挂点
  const TEAL = '#1E9E97', DARK = '#2A3038';
  function post(x, gy, s) {
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
    fillPath(DARK, () => { ctx.roundRect(-38, -440, 76, 440, 8); });
    fillPath(TEAL, () => { ctx.roundRect(-22, -400, 44, 250, 8); });
    fillPath(TEAL, () => { ctx.roundRect(-250, -490, 500, 66, 33); });
    fillPath(COL.panel, () => { ctx.roundRect(-150, -468, 300, 14, 7); });
    ctx.restore();
    return { l: x - 222 * s, r: x + 222 * s, y: gy - 426 * s };
  }
  // 垂着没用的那把枪
  function hang(x, y0, y1, s) { pen(DARK, 12 * s); ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke(); fillPath(DARK, () => { ctx.roundRect(x - 15 * s, y1, 30 * s, 64 * s, 8 * s); }); }
  // 插在车上的那根：从挂点垂下来，拐进车尾
  function plugged(x0, y0, x1, y1, c, lw) { pen(c, lw); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.bezierCurveTo(x0, y1 + 40, x1 - 30, y1 + 50, x1, y1); ctx.stroke(); }
  // 加油枪：原点在握把中心，枪嘴尖在 (236, 52)
  function nozzle(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    pen(COL.ink, 26); ctx.beginPath(); ctx.moveTo(-96, 6); ctx.bezierCurveTo(-200, 10, -210, 150, -300, 170); ctx.stroke();
    fillPath(COL.ink, () => { ctx.moveTo(70, -34); ctx.lineTo(186, -34); ctx.lineTo(250, 44); ctx.lineTo(222, 62); ctx.lineTo(166, 4); ctx.lineTo(70, 4); });
    fillPath(COL.hot, () => { ctx.roundRect(-100, -54, 190, 104, 26); });
    fillPath(COL.ink, () => { ctx.roundRect(-64, 58, 120, 22, 10); });
    ctx.restore();
  }
  const bar = (x, y, w, h, c) => fillPath(c, () => { ctx.roundRect(x, y, Math.max(w, 6), h, 6); });

  // ======================================================================================= gun：对手是一把加油枪
  HERO.gun = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = E.out(S.B(1, 0.6)), k2 = E.io(S.F(2, 0.25, 1.0)), k3 = E.io(S.B(3, 0.7)), k4 = E.out(S.B(4, 0.7)), k4b = E.io(S.F(4, 0.62, 0.9));
    if (S.cover) {                              // 封面：大一号的桩和车，下面两根横条
      const a = post(340, 1310, 1.2); hang(a.l, a.y, 1100, 1.2);
      car(760, 1310, 1.25, COL.accent, 0.7); plugged(a.r, a.y, 612, 1175, DARK, 16);
      for (let i = 0; i < 3; i++) bolt(730 + i * 56, 1010 - i * 30, 1.2, COL.sun);
      note('加油枪', 100, 1400, COL.ink, 1, 44, 'left'); bar(100, 1420, 860, 64, COL.sun);
      note('闪充', 100, 1540, COL.ink, 1, 44, 'left'); bar(100, 1560, 258, 64, COL.accent);
      return;
    }
    // 上半：加油枪往桶里打油 → 换成充电桩和车
    if (k3 < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - k3;
      const lvl = clamp((S.t - S.t0) / (S.beat(3) - S.t0)), bx = 560, by = 470, bw = 300, bh = 250, top = by + bh - 14 - (bh - 28) * lvl;
      fillPath(COL.panel, () => { ctx.roundRect(bx, by, bw, bh, 18); });
      fillPath(COL.sun, () => { ctx.roundRect(bx + 12, top, bw - 24, by + bh - 12 - top, 8); });
      const wob = Math.sin(S.t * 14) * 3;
      fillPath(COL.sun, () => { ctx.moveTo(596, 440); ctx.lineTo(618, 440); ctx.lineTo(622 + wob, top + 6); ctx.lineTo(600 + wob, top + 6); });
      nozzle(330, 380, 1.15);
      chip('38 升 / 分', 760, 400, COL.ink, k0, 38);
      ctx.restore();
    }
    if (k3 > 0) {
      ctx.save(); ctx.globalAlpha *= k3;
      const a = post(270, 700, 0.9); hang(a.l, a.y, 560, 0.9);
      car(720, 700, 1, k4 > 0 ? COL.accent : COL.faint, k4 > 0 ? (S.t * 0.35) % 1 : 0.12); plugged(a.r, a.y, 494, 600, DARK, 13);
      if (k4 > 0) for (let i = 0; i < 3; i++) bolt(640 + i * 44, 420 - i * 34, 0.7 + 0.25 * Math.sin(S.t * 8 + i), COL.sun, k4 * (0.6 + 0.4 * Math.sin(S.t * 8 + i * 2)));
      ctx.restore();
    }
    if (S.cover) return;
    // 中间：一个大数字
    const cap = k3 > 0.5 ? (k4 > 0.5 ? '闪充' : '家用充电桩') : k2 > 0.5 ? '真正推车的（粗算）' : '油里的能量';
    const val = k4 > 0.5 ? Math.round(lerp(1000, 1500, k4b) / 10) * 10 : k3 > 0.5 ? 7 : Math.round(lerp(20000, 5000, k2) / 100) * 100;
    const col = k4 > 0.5 ? COL.accent : k3 > 0.5 ? COL.hot : COL.ink;
    const na = k1 * (k3 > 0 && k3 < 1 ? Math.abs(2 * k3 - 1) : 1) * (k4 > 0 && k4 < 1 ? Math.abs(2 * k4 - 1) : 1);
    note(cap, 540, 790, COL.dim, na, 38);
    big((val >= 5000 ? '≈ ' : '') + val, 500, 910, col, na, 124, 'center');
    note('千瓦', 500 + tw((val >= 5000 ? '≈ ' : '') + val, { size: 124, weight: 900, fam: F.disp }) / 2 + 20, 906, col, na, 48, 'left');
    // 下半：三根横条，按同一把尺子画
    const X = 100, MAXW = 860, rows = [[1000, '加油枪', 5000, COL.sun, k2, '≈ 5000'], [1118, '家用桩', 7, COL.hot, k3, '7'], [1236, '闪充', lerp(1000, 1500, k4b), COL.accent, k4, k4b > 0.5 ? '1500（第二代）' : '1000']];
    for (const [y, name, v, c, k, disp] of rows) {
      if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha *= k;
      const w = MAXW * v / 5000 * k;
      note(name, X, y - 14, COL.ink, 1, 34, 'left');
      bar(X, y, w, 56, c);
      if (v < 5000) note(disp, X + Math.max(w, 6) + 18, y + 42, c, 1, 38, 'left');
      ctx.restore();
    }
  };

  // ======================================================================================= wire：第一关，那根线
  HERO.wire = S => {
    const k0 = E.out(S.B(0, 0.7)), k0b = E.out(S.F(0, 0.5, 0.6)), k1 = E.out(S.B(1, 0.6)), k2 = E.io(S.B(2, 0.7)), k3 = E.io(S.B(3, 0.7));
    const heat = clamp(0.35 + 0.65 * k1 - 0.45 * k2 - 0.4 * S.F(3, 0.45, 0.8));
    // 上半：桩、线、车
    const pa = post(260, 650, 0.8); hang(pa.l, pa.y, 520, 0.8); car(770, 650, 0.92, COL.accent2, 0.3);
    const P = u => { const a = 1 - u, x = a * a * a * pa.r + 3 * a * a * u * pa.r + 3 * a * u * u * 520 + u * u * u * 560, y = a * a * a * pa.y + 3 * a * a * u * 610 + 3 * a * u * u * 640 + u * u * u * 560; return [x, y]; };
    pen(mix(COL.ink, COL.hot, heat), 22); ctx.beginPath(); for (let i = 0; i <= 30; i++) { const [x, y] = P(i / 30); ctx[i ? 'lineTo' : 'moveTo'](x, y); } ctx.stroke();
    for (let i = 0; i < 6; i++) { const [x, y] = P((S.t * 0.6 + i / 6) % 1); pen(COL.sun, 12); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke(); }
    for (let i = 0; i < 5; i++) {              // 线上冒的热气
      const [x, y] = P(0.12 + i * 0.16), u = (S.t * 0.7 + i * 0.37) % 1;
      ctx.save(); ctx.globalAlpha *= heat * (1 - u); pen(COL.hot, 6); ctx.beginPath(); const sx = x + 34 + u * 40, sy = y; ctx.moveTo(sx, sy + 24); ctx.bezierCurveTo(sx - 14, sy + 8, sx + 14, sy - 8, sx, sy - 24); ctx.stroke(); ctx.restore();
    }
    note('功率 = 电压 × 电流', 540, 760, COL.ink, k0b, 58);
    if (k1 < 1) {                               // 下半 0：把数字代进去
      const a = E.out(S.F(0, 0.55, 0.6)) * (1 - k1);
      big('1000', 540, 950, COL.accent, a, 130); note('千瓦', 540, 1020, COL.accent, a, 48);
      note('=', 540, 1100, COL.ink, a, 64);
      big('1000', 300, 1210, COL.ink, a, 100); note('伏', 300, 1280, COL.ink, a, 46);
      note('×', 540, 1200, COL.ink, a, 70);
      big('1000', 780, 1210, COL.hot, a, 100); note('安', 780, 1280, COL.hot, a, 46);
    }
    // 下半 1：电流翻倍，发热四倍
    if (k1 > 0 && k2 < 1) {
      ctx.save(); ctx.globalAlpha *= k1 * (1 - k2);
      const Q = 120, y0 = 900;
      note('电流 ×1', 280, y0 - 40, COL.ink, 1, 42); note('电流 ×2', 760, y0 - 40, COL.ink, E.out(S.F(1, 0.55, 0.4)), 42);
      fillPath(COL.hot, () => { ctx.roundRect(280 - Q / 2, y0 + 65, Q, Q, 8); });
      for (let i = 0; i < 4; i++) { const a = E.back(clamp(S.F(1, 0.68 + i * 0.07, 0.3))); if (a > 0) { ctx.save(); ctx.translate(760 + (i % 2 ? 1 : -1) * (Q / 2 + 5), y0 + 65 + (i > 1 ? Q + 10 : 0) + Q / 2 - (Q + 10) / 2 + 5); ctx.scale(a, a); fillPath(COL.hot, () => { ctx.roundRect(-Q / 2, -Q / 2, Q, Q, 8); }); ctx.restore(); } }
      note('发热 ×1', 280, y0 + 330, COL.hot, 1, 46); note('发热 ×4', 760, y0 + 330, COL.hot, E.out(S.F(1, 0.9, 0.4)), 46);
      ctx.restore();
    }
    // 下半 2：同样 1000 千瓦，两种电压要的电流
    if (k2 > 0 && k3 < 1) {
      ctx.save(); ctx.globalAlpha *= k2 * (1 - k3);
      note('同样 1000 千瓦', 540, 850, COL.dim, 1, 40);
      const g = E.io(S.F(2, 0.1, 0.9)), g2 = E.io(S.F(2, 0.5, 0.9));
      note('400 伏', 100, 940, COL.ink, 1, 44, 'left'); bar(100, 960, 800 * g, 66, COL.hot); note('2500 安', 890, 1010, COL.on, g, 42, 'right');
      note('1000 伏', 100, 1120, COL.ink, g2, 44, 'left');
      if (g2 > 0) { bar(100, 1145, 320 * g2, 70, COL.accent); note('1000 安', 440, 1198, COL.accent, g2, 44, 'left'); }
      note('同一根线，发热差约 6 倍', 540, 1290, COL.hot, E.out(S.F(2, 0.8, 0.5)), 38);
      ctx.restore();
    }
    // 下半 3：把枪线切开看
    const k4w = E.io(S.B(4, 0.6)), k5w = E.io(S.B(5, 0.6));
    if (k3 > 0 && k4w < 1) {
      ctx.save(); ctx.globalAlpha *= k3 * (1 - k4w);
      const cx = 540, cy = 1070, R = 200;
      fillPath(COL.ink, () => { ctx.arc(cx, cy, R, 0, 7); });
      fillPath(COL.panel, () => { ctx.arc(cx, cy, R - 24, 0, 7); });
      for (const sg of [-1, 1]) {
        const x = cx + sg * 84;
        fillPath(COL.blue, () => { ctx.arc(x, cy, 78, 0, 7); });
        fillPath(COL.sun, () => { ctx.arc(x, cy, 52, 0, 7); });
        ctx.save(); pen(COL.panel, 8); for (let i = 0; i < 4; i++) { const a = S.t * 2.2 * sg + i * 1.571; ctx.beginPath(); ctx.arc(x, cy, 65, a, a + 0.5); ctx.stroke(); } ctx.restore();
      }
      const la = E.out(S.F(3, 0.4, 0.5));
      line(cx - 84, cy - 30, 200, 880, COL.ink, 3, k3); note('铜芯', 180, 870, COL.ink, k3, 42);
      line(cx + 150, cy + 34, 900, 1250, COL.ink, 3, la); note('冷却液', 900, 1300, COL.blue, la, 44);
      chip('1000 安', 860, 870, COL.ink, k3, 40);
      ctx.restore();
    }
    // 下半 4：车上的碳化硅芯片
    if (k4w > 0 && k5w < 1) {
      ctx.save(); ctx.globalAlpha *= k4w * (1 - k5w);
      const cx = 330, cy = 1070, Q = 230;
      pen(COL.ink, 9); for (let i = 0; i < 5; i++) { const o = -Q / 2 + 30 + i * (Q - 60) / 4; ctx.beginPath(); ctx.moveTo(cx + o, cy - Q / 2 - 34); ctx.lineTo(cx + o, cy + Q / 2 + 34); ctx.moveTo(cx - Q / 2 - 34, cy + o); ctx.lineTo(cx + Q / 2 + 34, cy + o); ctx.stroke(); }
      fillPath(DARK, () => { ctx.roundRect(cx - Q / 2, cy - Q / 2, Q, Q, 16); });
      fillPath(COL.sun, () => { ctx.roundRect(cx - 62, cy - 62, 124, 124, 10); });
      bolt(cx, cy, 0.9 + 0.1 * Math.sin(S.t * 6), DARK);
      note('碳化硅芯片', cx, 880, COL.ink, 1, 42);
      big('1500', 760, 1080, COL.accent, E.out(S.F(4, 0.45, 0.5)), 130); note('伏 · 耐压', 760, 1160, COL.accent, E.out(S.F(4, 0.45, 0.5)), 46);
      ctx.restore();
    }
    // 下半 5：同样的电流，400 伏的车功率只有四成
    if (k5w > 0) {
      ctx.save(); ctx.globalAlpha *= k5w;
      note('同样的电流', 540, 850, COL.dim, 1, 40);
      const g = E.io(S.F(5, 0.1, 0.8)), g2 = E.io(S.F(5, 0.4, 0.8));
      note('1000 伏的车', 100, 940, COL.ink, 1, 44, 'left'); bar(100, 960, 800 * g, 66, COL.accent);
      note('400 伏的车', 100, 1120, COL.ink, g2, 44, 'left');
      if (g2 > 0) { bar(100, 1145, 320 * g2, 70, COL.hot); note('功率只有四成', 440, 1198, COL.hot, g2, 44, 'left'); }
      ctx.restore();
    }
  };

  // ======================================================================================= cell：第二关，电池里
  const NS = 24, slotOf = i => ({ g: i % 4, j: 5 - Math.floor(i / 4) });
  HERO.cell = S => {
    const D = i => S.cues[i].dur, k0 = E.out(S.B(0, 0.7)), wide = E.io(S.B(2, 0.9)), k4 = E.io(S.B(4, 0.6));
    const jam = clamp(S.B(1, 0.6)) * (1 - clamp(S.B(2, 0.6))), crust = clamp(S.F(1, 0.5, 0.7)) * (1 - clamp(S.B(2, 0.7)));
    const n = 6 * S.F(0, 0.4, D(0) * 0.6) + 1 * S.B(1, D(1)) + 10 * S.F(2, 0.25, D(2) * 0.7) + 5 * S.B(3, D(3)) + 1.5 * S.B(4, D(4));
    const CELL = { x: 80, y: 270, w: 920, h: 610 };
    card(CELL, {});
    const y0 = 380, HH = 470, hs = lerp(66, 46, wide), gap = (HH - 5 * hs) / 4, gy = g => y0 + hs + g * (hs + gap) + gap / 2;
    fillPath(COL.accent2, () => { ctx.roundRect(112, y0, 160, HH, 10); });
    for (let i = 0; i < 5; i++) fillPath(GRAPH, () => { ctx.roundRect(640, y0 + i * (hs + gap), 330, hs, 8); });
    note('正极', 192, 348, COL.ink, 1, 38); note('负极 · 石墨', 805, 348, COL.ink, 1, 38);
    // 电解液里漂着的离子（背景）
    for (let i = 0; i < 10; i++) { const u = (S.t * (0.12 + 0.3 * wide + 0.08 * h1(i)) + h1(i * 7)) % 1; ctx.save(); ctx.globalAlpha *= 0.45 * Math.sin(u * 3.14) * (1 - jam * 0.6); fillPath(COL.hot, () => { ctx.arc(lerp(290, 600, u), y0 + 20 + h1(i * 3) * (HH - 40) + Math.sin(u * 6 + i) * 12, 9, 0, 7); }); ctx.restore(); }
    // 一个个进夹层的离子
    const R = 14;
    for (let i = 0; i < NS; i++) {
      const u = clamp(n - i); if (u <= 0) continue;
      const { g, j } = slotOf(i), tx = 672 + j * 53, ty = gy(g), sy = y0 + 30 + h1(i * 11) * (HH - 60);
      const x = u < 0.6 ? lerp(280, 618, E.io(u / 0.6)) : lerp(618, tx, E.out((u - 0.6) / 0.4)), y = u < 0.6 ? lerp(sy, ty, E.io(u / 0.6)) : ty;
      fillPath(COL.hot, () => { ctx.arc(x, y, R, 0, 7); });
    }
    // 充得太猛：挤在门口，表面结出金属锂
    if (jam > 0) {
      for (let m = 0; m < 10; m++) { const a = E.out(clamp(S.B(1, 0.5, m * 0.1))); if (a <= 0) continue; const x = lerp(280, 588 - (m % 2) * 36, a) + Math.sin(S.t * 13 + m) * 3, y = y0 + 26 + m * (HH - 52) / 9 + Math.cos(S.t * 11 + m * 2) * 3; ctx.save(); ctx.globalAlpha *= jam; fillPath(COL.hot, () => { ctx.arc(x, y, R, 0, 7); }); ctx.restore(); }
      if (crust > 0) { ctx.save(); ctx.globalAlpha *= crust; for (let m = 0; m < 12; m++) fillPath(SILVER, () => { ctx.arc(628 + (m % 2) * 8, y0 + 18 + m * (HH - 36) / 11, 15 + 5 * h1(m), 0, 7); }); ctx.restore(); chip('金属锂', 440, 620, COL.hot, crust, 40); arrow(520, 620, 596, 620, COL.hot, 5, crust, 16); }
    }
    chip('内阻 −50%（官方）', 456, 344, COL.ink, E.out(S.F(2, 0.35, 0.5)) * (1 - clamp(S.B(3, 0.5))), 30);
    chip('能量密度 +5%（官方）', 456, 344, COL.ink, E.out(S.B(5, 0.5)), 30);
    note('越满', 456, 600, COL.hot, E.out(S.B(3, 0.5)) * (1 - k4), 50); note('越慢', 456, 668, COL.hot, E.out(S.B(3, 0.5)) * (1 - k4), 50);
    // 下半：电量 → 充电曲线
    if (k4 < 1) {
      ctx.save(); ctx.globalAlpha *= k0 * (1 - k4);
      const soc = n / NS;
      note('电量', 150, 990, COL.dim, 1, 38, 'left');
      fillPath(COL.panel, () => { ctx.roundRect(150, 1020, 760, 170, 22); }); fillPath(COL.ink, () => { ctx.roundRect(914, 1070, 26, 70, 8); });
      if (soc > 0.01) fillPath(COL.mint, () => { ctx.roundRect(166, 1036, 728 * soc, 138, 12); });
      ctx.restore();
    }
    if (k4 > 0) {
      ctx.save(); ctx.globalAlpha *= k4;
      const ox = 190, oy = 1210, cw = 720, ch = 240, X = m => ox + m / 9.6 * cw, Y = s => oy - s / 100 * ch;
      line(ox, oy, ox + cw + 20, oy, COL.ink, 4); line(ox, oy, ox, oy - ch - 20, COL.ink, 4);
      note('电量', ox + 18, oy - ch + 6, COL.dim, 1, 32, 'left');
      const c1 = E.io(S.F(4, 0.18, 1.1)), c2 = E.io(S.F(4, 0.62, 1.1));
      pen(COL.accent, 10); ctx.beginPath(); ctx.moveTo(X(0), Y(10)); ctx.lineTo(X(5 * c1), Y(10 + 60 * c1)); ctx.stroke();
      if (c2 > 0) { pen(COL.hot, 10); ctx.beginPath(); ctx.moveTo(X(5), Y(70)); ctx.quadraticCurveTo(X(5 + 1.6 * c2), Y(70 + 19 * c2), X(5 + 4 * c2), Y(70 + 27 * c2)); ctx.stroke(); }
      fillPath(COL.ink, () => { ctx.arc(X(0), Y(10), 11, 0, 7); }); note('10%', X(0) + 40, Y(10) + 4, COL.ink, 1, 34, 'left');
      if (c1 >= 1) { fillPath(COL.accent, () => { ctx.arc(X(5), Y(70), 13, 0, 7); }); note('70%', X(5) - 20, Y(70) - 20, COL.accent, 1, 44, 'right'); }
      if (c2 >= 1) { fillPath(COL.hot, () => { ctx.arc(X(9), Y(97), 13, 0, 7); }); note('97%', X(9), Y(97) - 26, COL.hot, 1, 44); }
      const b1 = E.out(S.F(4, 0.4, 0.4)), b2 = E.out(S.F(4, 0.85, 0.4));
      bar(X(0), oy + 16, (X(5) - X(0) - 8) * b1, 16, COL.accent); note('5 分钟', (X(0) + X(5)) / 2, oy + 84, COL.accent, b1, 44);
      if (b2 > 0) { bar(X(5), oy + 16, (X(9) - X(5)) * b2, 16, COL.hot); note('+ 4 分钟', (X(5) + X(9)) / 2, oy + 84, COL.hot, b2, 44); }
      ctx.restore();
    }
  };

  // ======================================================================================= tank：第三关，电从哪来
  function pylon(x, gy, h) {
    pen(COL.ink, 7); ctx.beginPath();
    ctx.moveTo(x - 60, gy); ctx.lineTo(x - 14, gy - h); ctx.moveTo(x + 60, gy); ctx.lineTo(x + 14, gy - h);
    for (let i = 0; i < 4; i++) { const u0 = i / 4, u1 = (i + 1) / 4, w0 = lerp(60, 14, u0), w1 = lerp(60, 14, u1); ctx.moveTo(x - w0, gy - h * u0); ctx.lineTo(x + w1, gy - h * u1); ctx.moveTo(x + w0, gy - h * u0); ctx.lineTo(x - w1, gy - h * u1); }
    ctx.moveTo(x - 86, gy - h * 0.72); ctx.lineTo(x + 86, gy - h * 0.72); ctx.moveTo(x - 64, gy - h); ctx.lineTo(x + 64, gy - h);
    ctx.stroke();
  }
  HERO.tank = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = clamp(S.B(1, 0.5)), k2 = E.io(S.B(2, 0.8)), kt = k1 * (1 - k2), d = E.io(S.F(3, 0.1, 2.0)), k3 = E.out(S.B(3, 0.4));
    const GY = 1300, TX = 380, TY = 500, TW = 320, TH = 400;
    pylon(180, 640, 330); note('电网', 180, 700, COL.ink, 1, 40);
    // 细线：从电网出来
    const thin = k2 > 0 ? [[194, 330], [540, 330], [540, TY]] : [[194, 330], [540, 330], [540, 962]];
    pen(k2 > 0 ? COL.ink : mix(COL.ink, COL.hot, kt), 9); ctx.beginPath(); thin.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](x, y)); ctx.stroke();
    for (let i = 0; i < 4; i++) { const u = (S.t * 0.22 + i / 4) % 1, L = 346 + (thin[2][1] - 330), s = u * L, x = s < 346 ? 194 + s : 540, y = s < 346 ? 330 : 330 + s - 346; pen(COL.accent, 16); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke(); }
    // 一兆瓦 = 五百多只电水壶
    if (kt > 0) {
      ctx.save(); ctx.globalAlpha *= kt;
      for (let i = 0; i < 552; i++) { const c = i % 24, r = Math.floor(i / 24), a = clamp(S.B(1, 0.25, 0.25 + (c + r) * 0.035)); if (a <= 0) continue; const x = 316 + c * 28.6, y = 392 + r * 22.5, hot = 0.5 + 0.5 * Math.sin(S.t * 5 + i * 1.7); ctx.globalAlpha = kt * a * (0.32 + 0.24 * hot); ctx.fillStyle = COL.hot; ctx.fillRect(x, y, 18, 20); }
      ctx.restore();
      chip('≈ 550 只电水壶', 790, 1075, COL.hot, kt * E.out(S.F(1, 0.3, 0.5)), 40);
      cross(540, 330, 30, kt * E.back(clamp(S.F(1, 0.65, 0.4))));
    }
    note('要 1000 千瓦？', 800, 1090, COL.ink, k0 * (1 - k1), 44);
    // 储能电池：慢慢攒，一口气放
    if (k2 > 0) {
      ctx.save(); ctx.globalAlpha *= k2;
      const lvl = clamp(0.12 + 0.83 * S.B(2, S.cues[2].dur + 0.4) - 0.75 * d + 0.7 * S.B(4, S.cues[4].dur + S.cues[5].dur));
      fillPath(COL.ink, () => { ctx.roundRect(TX + TW / 2 - 50, TY - 22, 100, 30, 8); });
      fillPath(COL.panel, () => { ctx.roundRect(TX, TY, TW, TH, 24); });
      const lh = (TH - 32) * lvl; fillPath(COL.accent, () => { ctx.roundRect(TX + 16, TY + TH - 16 - lh, TW - 32, Math.max(lh, 8), 12); });
      bolt(TX + TW / 2, TY + TH / 2, 1.5, COL.sun);
      note('储能电池', 860, 660, COL.ink, 1, 44); note('慢慢攒', 770, 318, COL.dim, 1 - k3, 40);
      // 粗管：一口气放
      const py0 = TY + TH + 6, py1 = 962;
      fillPath(d > 0 && d < 1 ? COL.accent : COL.panel, () => { ctx.rect(505, py0, 70, py1 - py0); });
      if (d > 0 && d < 1) for (let i = 0; i < 4; i++) { const u = (S.t * 2.2 + i / 4) % 1, y = lerp(py0 + 4, py1 - 22, u); pen(COL.panel, 7); ctx.beginPath(); ctx.moveTo(520, y); ctx.lineTo(540, y + 14); ctx.lineTo(560, y); ctx.stroke(); }
      note('细水管进', 770, 318, COL.accent, E.out(S.F(3, 0.62, 0.4)), 44); note('大口子出', 840, 940, COL.accent, E.out(S.F(3, 0.78, 0.4)) * (1 - clamp(S.B(4, 0.4))), 44);
      chip('功率放大器（官方说法）', 800, 940, COL.ink, E.out(S.B(4, 0.5)) * (1 - clamp(S.B(5, 0.4))), 34); chip('建站更快更省（官方）', 800, 940, COL.ink, E.out(S.B(5, 0.5)), 34);
      ctx.restore();
    }
    // 车
    const pp = post(450, GY, 0.7); hang(pp.l, pp.y, 1160, 0.7);
    const arrive = k2 > 0 ? E.out(S.B(3, 0.5)) : 1, cx = k2 > 0 ? lerp(1400, 800, arrive) : 800, live = d > 0 && d < 1;
    if (k2 > 0 && arrive < 1) hang(pp.r, pp.y, 1160, 0.7); else plugged(pp.r, pp.y, 626, 1210, live ? COL.accent : DARK, live ? 16 : 10);
    ctx.save(); if (k2 > 0 && S.B(3, 0.01) <= 0) ctx.globalAlpha = 0; else ctx.globalAlpha *= k2 > 0 ? 1 : (1 - k1 * 0.75);
    car(cx, GY, 0.8, COL.accent2, k2 > 0 ? 0.1 + 0.6 * d : 0.1);
    ctx.restore();
    line(70, GY + 2, 1010, GY + 2, COL.ink, 5, 1);
  };

  // ======================================================================================= gens：两代闪充
  const flake = (x, y, r, c, a) => { ctx.save(); ctx.globalAlpha *= a; pen(c, 7); for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * r, y - Math.sin(an) * r); ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.stroke(); } ctx.restore(); };
  HERO.gens = S => {
    const k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.6)), k3 = E.io(S.B(3, 0.9)), k4 = E.out(S.B(4, 0.6)), k5 = E.out(S.B(5, 0.6)), k6 = E.io(S.B(6, 0.6));
    // 时间轴
    line(120, 330, 120 + 840 * E.io(S.B(0, 1.2)), 330, COL.ink, 6, 1);
    for (const [x, k, c, a, b] of [[290, k1, COL.accent2, '2025 年 3 月', '第一代'], [790, k3, COL.accent, '2026 年 3 月', '第二代']]) {
      if (k <= 0) continue;
      ctx.save(); ctx.globalAlpha *= k; fillPath(c, () => { ctx.arc(x, 330, 22 * E.back(clamp(k)), 0, 7); }); ctx.restore();
      note(a, x, 290, COL.dim, k, 34); note(b, x, 400, c, k, 46);
    }
    // 中间：桩和功率
    const a = post(250, 900, 0.78); hang(a.l, a.y, 780, 0.78); hang(a.r, a.y, 780, 0.78);
    const val = Math.round(lerp(1000, 1500, k3) / 10) * 10, col = k3 > 0.5 ? COL.accent : COL.accent2;
    big(String(val), 720, 660, col, k2, 150); note('千瓦', 720, 740, col, k2, 50);
    chip('单枪', 720, 830, COL.ink, E.out(S.B(3, 0.5, 0.3)) * (1 - k4), 36);
    if (k2 > 0) for (let i = 0; i < 3; i++) bolt(470 + i * 40, 560 - i * 30, 0.6 + 0.2 * Math.sin(S.t * 8 + i), COL.sun, k2 * (0.6 + 0.4 * Math.sin(S.t * 8 + i * 2)));
    line(70, 902, 1010, 902, COL.ink, 5, 1);
    // 下半先放一只里程表：1 秒 2 公里
    if (k2 > 0 && k4 < 1) {
      ctx.save(); ctx.globalAlpha *= k2 * (1 - k4);
      const sec = Math.max(0, S.t - S.beat(2)), km = Math.floor(sec * 2 * 10) / 10;
      car(300, 1240, 0.8, COL.accent2, clamp(0.1 + sec / 40));
      big('+ ' + km.toFixed(0), 720, 1120, COL.hot, 1, 130); note('公里', 720, 1200, COL.hot, 1, 48); note('每秒 + 2（官方峰值）', 720, 1270, COL.dim, 1, 32);
      ctx.restore();
    }
    // 下半：5 分钟 / 9 分钟
    if (k4 > 0 && k6 < 1) {
      ctx.save(); ctx.globalAlpha *= k4 * (1 - k6);
      const f1 = E.io(S.F(4, 0.1, 1.0)), f2 = E.io(S.F(4, 0.55, 1.0)), X = 150, Wd = 760;
      fillPath(COL.panel, () => { ctx.roundRect(X, 980, Wd, 130, 20); }); fillPath(COL.ink, () => { ctx.roundRect(X + Wd + 4, 1015, 24, 60, 8); });
      fillPath(COL.accent, () => { ctx.roundRect(X + 14, 994, (Wd - 28) * lerp(0.1, 0.7, f1), 102, 10); });
      if (f2 > 0) fillPath(COL.hot, () => { ctx.roundRect(X + 14 + (Wd - 28) * 0.7, 994, (Wd - 28) * 0.27 * f2, 102, 10); });
      note('5 分钟', X + Wd * 0.38, 1175, COL.accent, f1, 46); note('9 分钟', X + Wd * 0.82, 1175, COL.hot, f2, 46);
      flake(250, 1260, 26, COL.blue, k5); note('零下 30 度：+ 3 分钟', 300, 1274, COL.blue, k5, 42, 'left');
      ctx.restore();
    }
    if (k6 > 0) ['① 线', '② 电池', '③ 电网'].forEach((s, i) => chip(s, 240 + i * 300, 1100, COL.ink, E.back(clamp(S.B(6, 0.4, 0.25 + i * 0.3))), 50));
  };

  // ======================================================================================= pile：这根桩
  HERO.pile = S => {
    const k0 = E.out(S.B(0, 0.8)), k1 = E.io(S.B(1, 0.7)), k2 = E.out(S.B(2, 0.5)), k3 = E.out(S.B(3, 0.5)), k4 = E.out(S.B(4, 0.7)), k5 = clamp(S.B(5, 0.5)), k6 = E.out(S.B(6, 0.6));
    const GY = 1180, sl = k1 * Math.sin(S.t * 1.6) * 46;
    ctx.save(); ctx.globalAlpha *= k0;
    const a = post(540, GY, 1.5);                       // 横梁 x 165–915，顶 y 445
    const lx = a.l + 30 + sl, rx = a.r - 30 - sl * 0.6;
    // 两辆车
    if (k4 > 0) {
      const lsoc = k5 > 0 ? (S.t * 0.5) % 1 : 0.2, rsoc = k5 > 0 ? (S.t * 0.2) % 1 : 0.2;
      car(lerp(-200, 250, k4), GY, 0.6, COL.accent, lsoc); car(lerp(1280, 850, k4), GY, 0.6, COL.violet, rsoc);
    }
    if (k4 >= 1) { plugged(lx, a.y, 250 + 120, GY - 62, TEAL, 14); plugged(rx, a.y, 850 - 120, GY - 62, DARK, 12); }
    else { hang(lx, a.y, 830, 1.3); hang(rx, a.y, 830, 1.3); }
    ctx.restore();
    line(70, GY + 2, 1010, GY + 2, COL.ink, 5, 1);
    chip('T 字形', 540, 330, COL.ink, k0 * (1 - k1), 44);
    if (k1 > 0 && k6 < 1) { ctx.save(); ctx.globalAlpha *= k1 * (1 - k6); arrow(380, 400, 220, 400, COL.ink, 5, 1, 18); arrow(700, 400, 860, 400, COL.ink, 5, 1, 18); note('头顶滑轨', 540, 414, COL.ink, 1, 44); ctx.restore(); }
    chip('≈ 2 公斤（官方）', 300, 1010, COL.ink, k2 * (1 - k3), 36);
    if (k3 > 0 && k4 < 1) { note('A 枪 · 闪充', 250, 1010, TEAL, k3 * (1 - k4), 44); note('B 枪 · 通用', 830, 1010, COL.ink, k3 * (1 - k4), 44); }
    if (k4 > 0) { note('自家的车', 250, 1250, COL.accent, k4, 38); note('别的品牌 · 800 伏以上', 790, 1250, COL.violet, k4, 38); }
    if (k5 > 0 && k4 >= 1) for (let i = 0; i < 3; i++) bolt(180 + i * 50, 960 - (i % 2) * 20, 0.55, COL.sun, k5 * (0.5 + 0.5 * Math.sin(S.t * 9 + i * 2)));
    if (k6 > 0) { big('≈ 1.3', 470, 372, COL.hot, k6, 110); note('元 / 度', 700, 350, COL.hot, k6, 46, 'left'); note('走访报道的均价', 700, 400, COL.dim, k6, 30, 'left'); }
  };

  // ======================================================================================= avg：峰值不是全程
  HERO.avg = S => {
    const k0 = E.io(S.B(0, 1.4)), k1 = E.out(S.B(1, 0.6)), k2 = E.io(S.B(2, 0.8)), k3 = E.io(S.B(3, 0.8)), k4 = E.out(S.B(4, 0.5)), k5 = E.out(S.B(5, 0.6));
    const ox = 170, oy = 1160, cw = 760, ch = 560, X = m => ox + m / 9 * cw, Y = p => oy - p / 1500 * ch;
    const P = m => m < 0.15 ? 1500 * m / 0.15 : m < 0.6 ? 1500 : m < 5 ? 360 + 1140 * Math.exp(-(m - 0.6) / 0.5) : lerp(360, 290, (m - 5) / 4);
    // 上面：一块 80 度电的电池
    if (k1 > 0) {
      ctx.save(); ctx.globalAlpha *= k1;
      const f = E.io(S.F(1, 0.3, 1.2)), f2 = k3;
      fillPath(COL.panel, () => { ctx.roundRect(110, 290, 520, 130, 18); }); fillPath(COL.ink, () => { ctx.roundRect(634, 325, 22, 60, 8); });
      fillPath(COL.accent, () => { ctx.roundRect(124, 304, 492 * lerp(0.1, 0.7, f), 102, 10); });
      if (f2 > 0) fillPath(COL.hot, () => { ctx.roundRect(124 + 492 * 0.7, 304, 492 * 0.27 * f2, 102, 10); });
      note('80 度 · 粗算', 370, 470, COL.dim, 1, 34);
      note(k3 > 0.5 ? '+ 21.6 度' : '+ 48 度', 700, 350, k3 > 0.5 ? COL.hot : COL.accent, f, 60, 'left'); note(k3 > 0.5 ? '后 4 分钟' : '前 5 分钟', 700, 410, COL.dim, f * (1 - k4), 36, 'left');
      ctx.restore();
    }
    // 坐标
    line(ox, oy, ox + cw + 20, oy, COL.ink, 4); line(ox, oy, ox, oy - ch - 30, COL.ink, 4);
    note('千瓦', ox - 6, oy - ch - 44, COL.dim, 1, 32); note('5 分钟', X(5), oy + 48, COL.dim, 1, 34); note('9 分钟', X(9), oy + 48, COL.dim, 1, 34);
    // 平均值的两块
    if (k2 > 0) { ctx.fillStyle = rgba(COL.accent, 0.3); ctx.fillRect(X(0), Y(576), (X(5) - X(0)) * k2, oy - Y(576)); line(X(0), Y(576), X(0) + (X(5) - X(0)) * k2, Y(576), COL.accent, 6, 1, [14, 10]); note('平均 ≈ 576', X(2.9), Y(576) - 22, COL.accent, k2, 46); }
    if (k3 > 0) { ctx.fillStyle = rgba(COL.hot, 0.3); ctx.fillRect(X(5), Y(324), (X(9) - X(5)) * k3, oy - Y(324)); line(X(5), Y(324), X(5) + (X(9) - X(5)) * k3, Y(324), COL.hot, 6, 1, [14, 10]); note('≈ 324', X(7), Y(324) - 22, COL.hot, k3, 46); }
    // 功率曲线（示意）
    pen(COL.ink, 9); ctx.beginPath(); const mEnd = 9 * k0; for (let i = 0; i <= 120; i++) { const m = mEnd * i / 120; ctx[i ? 'lineTo' : 'moveTo'](X(m), Y(P(m))); } ctx.stroke();
    note('峰值 1500', X(0.6) + 24, Y(1500) + 6, COL.ink, E.out(S.F(0, 0.3, 0.5)), 44, 'left'); note('示意', ox + cw, oy - ch - 44, COL.dim, k0, 30, 'right');
    if (k4 > 0) { ctx.save(); ctx.globalAlpha *= k4 * (0.6 + 0.4 * Math.sin(S.t * 5)); pen(COL.hot, 8); ctx.beginPath(); ctx.ellipse(X(0.4), Y(1380), 62, 110, 0, 0, 7); ctx.stroke(); ctx.restore(); chip('只在开头', X(3.4), Y(1180), COL.hot, k4 * (1 - k5), 40); }
    if (k5 > 0) { chip('看这个点', X(5), Y(1180), COL.ink, k5, 40); arrow(X(5), Y(1080), X(5), oy - 30, COL.ink, 5, k5, 16); fillPath(COL.accent, () => { ctx.arc(X(5), oy, 14 + 4 * Math.sin(S.t * 6), 0, 7); }); }
  };

  // ======================================================================================= cars：用得上闪充的车（实拍照片）
  // plate：照片上要盖住的车牌（按 1920 宽的原图坐标）；tag：名签的位置
  const SHOTS = [
    { key: 'hanl', h: 1440, name: '汉 L · 2025 年上市', plate: [128, 886, 240, 122], ty: 312 },
    { key: 'tangl', h: 1204, name: '唐 L · 同平台的 SUV', plate: [1634, 754, 148, 86], ty: 312 },
    { key: 'z9gt', h: 1440, name: '腾势 Z9GT（图为早期款）', plate: null, ty: 452 },
  ];
  function shot(i, a, S) {
    if (a <= 0) return;
    const sh = SHOTS[i], r = { x: 70, y: 270, w: 940, h: Math.round(940 * sh.h / 1920) };
    ctx.save(); ctx.globalAlpha *= a;
    const full = img(sh.key, r, { fit: 'cover', rad: 14 }) || r, q = full.w / 1920;
    if (sh.plate) fillPath(COL.panel, () => { ctx.roundRect(full.x + sh.plate[0] * q, full.y + sh.plate[1] * q, sh.plate[2] * q, sh.plate[3] * q, 6); });
    const w = tw(sh.name, { size: 38, weight: 800 }) + 44;
    fillPath(COL.sun, () => { ctx.roundRect(r.x + 14, sh.ty - 34, w, 68, 6); }); note(sh.name, r.x + 14 + w / 2, sh.ty + 14, COL.ink, 1, 38);
    credit(sh.key, r.x + r.w - 12, r.y + r.h - 14, { align: 'right', size: 22 });
    ctx.restore();
  }
  HERO.cars = S => {
    const k = i => E.io(S.B(i, 0.6)), x5 = k(5), x6 = k(6);
    shot(0, E.out(S.B(0, 0.7)) * (1 - x5), S); shot(1, x5 * (1 - x6), S); shot(2, x6, S);
    const LY = 1150;
    // 汉 L 的几个数字
    const a2 = k(2) * (1 - k(3)), a3 = k(3) * (1 - k(4)), a4 = k(4) * (1 - x5);
    if (a2 > 0) { big('80+', 300, LY, COL.accent, a2, 120); note('度电', 300, LY + 70, COL.accent, a2, 44); big('1000', 760, LY, COL.ink, a2, 120); note('伏级高压', 760, LY + 70, COL.ink, a2, 44); }
    if (a3 > 0) {
      ctx.save(); ctx.globalAlpha *= a3; ctx.translate(250, LY - 20); ctx.rotate(S.t * 9);
      fillPath(DARK, () => { ctx.arc(0, 0, 100, 0, 7); }); for (let i = 0; i < 6; i++) { ctx.rotate(Math.PI / 3); fillPath(COL.sun, () => { ctx.roundRect(44, -16, 44, 32, 6); }); } fillPath(COL.panel, () => { ctx.arc(0, 0, 26, 0, 7); });
      ctx.restore();
      big('580', 640, LY - 30, COL.hot, a3, 110); note('千瓦 · 后电机', 640, LY + 40, COL.hot, a3, 42); note('最高 3 万转', 640, LY + 100, COL.dim, a3, 38);
    }
    if (a4 > 0) {
      ctx.save(); ctx.globalAlpha *= a4;
      car(540, LY + 110, 0.9, COL.accent2, (S.t * 0.4) % 1);
      for (const sg of [-1, 1]) { const px = 540 + sg * 190, u = E.out(S.F(4, 0.35 + (sg > 0 ? 0.15 : 0), 0.4)); pen(DARK, 12); ctx.beginPath(); ctx.moveTo(px + sg * 170, LY - 120); ctx.bezierCurveTo(px + sg * 170, LY - 40, px + sg * 60, LY + 30, lerp(px + sg * 120, px, u), LY + 10); ctx.stroke(); }
      note('两个充电口', 540, LY - 110, COL.ink, 1, 44);
      ctx.restore();
    }
    // 唐 L：同一个平台
    const a5 = x5 * (1 - x6);
    if (a5 > 0) {
      ctx.save(); ctx.globalAlpha *= a5;
      const py = LY + 60, bob = Math.sin(S.t * 2.2) * 6;
      fillPath(DARK, () => { ctx.roundRect(250, py, 580, 40, 12); }); fillPath(COL.accent, () => { ctx.roundRect(330, py - 46, 420, 46, 8); });
      for (const sx of [330, 750]) { fillPath(COL.ink, () => { ctx.arc(sx, py + 40, 52, 0, 7); }); fillPath(COL.panel, () => { ctx.arc(sx, py + 40, 20, 0, 7); }); }
      bolt(540, py - 23, 0.4, COL.sun);
      note('同一个平台', 540, py - 80 + bob, COL.ink, 1, 46); note('轿车', 170, py + 20, COL.dim, 1, 40); note('SUV', 920, py + 20, COL.dim, 1, 40);
      ctx.restore();
    }
    // 腾势 Z9GT
    const a6 = x6 * (1 - k(7)), a7 = k(7);
    if (a6 > 0) { big('1036', 470, LY, COL.accent, a6, 130); note('公里', 700, LY - 10, COL.accent, a6, 50, 'left'); note('CLTC 标称续航', 540, LY + 80, COL.dim, a6, 38); }
    if (a7 > 0) {
      ctx.save(); ctx.globalAlpha *= a7;
      const g = E.io(S.F(7, 0.15, 0.9));
      for (const [x, wd, c] of [[250, 240, COL.accent2], [760, lerp(240, 400, g), COL.accent]]) { fillPath(COL.panel, () => { ctx.roundRect(x - wd / 2, LY - 90, wd, 120, 16); }); fillPath(c, () => { ctx.roundRect(x - wd / 2 + 12, LY - 78, wd - 24, 96, 8); }); }
      note('电池更大', 760, LY - 120, COL.ink, 1, 40); arrow(420, LY - 30, 520, LY - 30, COL.ink, 6, 1, 18);
      note('充电时间', 400, LY + 110, COL.dim, 1, 38, 'right'); note('没有变长', 430, LY + 110, COL.hot, E.out(S.F(7, 0.5, 0.4)), 46, 'left');
      ctx.restore();
    }
  };

  // ======================================================================================= lineup：首批十款
  HERO.lineup = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.5)), k2 = E.io(S.B(2, 0.8)), k3 = clamp(S.B(3, 0.5));
    big('10', 440, 400, COL.accent, k0, 170); note('款车', 560, 392, COL.accent, k0, 60, 'left');
    const cols = [COL.accent, COL.accent2, COL.violet, COL.hot, COL.mint], rows = [[4, 520], [3, 650], [3, 780]];
    let n = 0;
    for (const [cnt, y] of rows) for (let j = 0; j < cnt; j++, n++) {
      const a = E.back(clamp(S.B(0, 0.35, 0.3 + n * 0.12))); if (a <= 0) continue;
      const x = 540 + (j - (cnt - 1) / 2) * 220;
      ctx.save(); ctx.translate(x, y); ctx.scale(a, a); car(0, 0, 0.38, cols[n % 5], k3 > 0 ? (S.t * 0.4 + n * 0.17) % 1 : -1); ctx.restore();
    }
    ['王朝', '海洋', '腾势', '方程豹', '仰望'].forEach((s, i) => chip(s, 150 + i * 195, 880, COL.ink, E.back(clamp(S.B(1, 0.35, i * 0.28))), 38));
    if (k2 > 0) {
      ctx.save(); ctx.globalAlpha *= k2;
      const x0 = 150, x1 = 930, y = 1090;
      line(x0, y, x0 + (x1 - x0) * k2, y, COL.ink, 7, 1);
      fillPath(COL.accent, () => { ctx.arc(x0, y, 18, 0, 7); }); if (k2 >= 1) fillPath(COL.hot, () => { ctx.arc(x1, y, 18, 0, 7); });
      big('15.5 万起', x0 - 20, y - 50, COL.accent, 1, 60, 'left'); note('宋 Ultra EV（预售）', x0 - 20, y + 70, COL.dim, 1, 34, 'left');
      big('130 万', x1 + 20, y - 50, COL.hot, k2 >= 1 ? 1 : 0, 60, 'right'); note('仰望 U8L', x1 + 20, y + 70, COL.dim, k2 >= 1 ? 1 : 0, 34, 'right');
      ctx.restore();
    }
  };

  // ======================================================================================= net：建站的速度
  HERO.net = S => {
    const GY = 1100, SC = 700 / 20000, BW = 150, xs = [200, 420, 640, 880], vals = [4239, 7018, 11586, 20000], labs = ['3 月', '6 月底', '9 月', '年底目标'], at = [1, 2, 4, 5];
    note('建成的闪充站（座）', 100, 310, COL.ink, E.out(S.B(0, 0.6)), 46, 'left');
    line(70, GY + 2, 1010, GY + 2, COL.ink, 5, 1);
    for (let i = 0; i < 4; i++) {
      const g = E.io(S.B(at[i], 0.9)); if (g <= 0) continue;
      const h = vals[i] * SC * g, x = xs[i] - BW / 2;
      if (i < 3) bar(x, GY - h, BW, h, i === 2 ? COL.accent : COL.accent2);
      else { ctx.save(); ctx.setLineDash([18, 14]); pen(COL.hot, 7); ctx.strokeRect(x, GY - h, BW, h); ctx.restore(); }
      big(String(Math.round(vals[i] * g)), xs[i], GY - h - 24, i === 3 ? COL.hot : COL.ink, g, 54); note(labs[i], xs[i], GY + 56, COL.dim, g, 36);
    }
    const k3 = E.out(S.B(3, 0.5)) * (1 - clamp(S.B(4, 0.4)));
    if (k3 > 0) { arrow(250, 700, 380, 610, COL.hot, 6, k3, 18); chip('≈ 50 座 / 天', 330, 540, COL.hot, k3, 42); }
    chip('341 城', 640, 560, COL.ink, E.out(S.B(4, 0.5, 0.6)) * (1 - clamp(S.B(5, 0.4))), 40);
    const k5 = E.out(S.B(5, 0.5));
    if (k5 > 0) { chip('高速 2000 座 · 已建完', 420, 1250, COL.ink, k5, 40); for (let i = 0; i < 3; i++) bolt(760 + i * 44, 1250, 0.45, COL.sun, k5 * (0.5 + 0.5 * Math.sin(S.t * 7 + i * 2))); }
  };

  VIS.o_plug = (r, S, k) => { const s = Math.min(r.w / 560, r.h / 300); ctx.save(); ctx.globalAlpha *= k; car(r.x + r.w / 2, r.y + r.h / 2 + 100 * s, s, COL.accent2, (S.t * 0.3) % 1); ctx.restore(); };
})();
