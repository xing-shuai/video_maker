'use strict';
// 衣服不发热为什么穿上就暖：trap（空气会流动 → 纤维把它卡住）/ leak（风吹、打湿、压扁）/ onion（三层各管一件事）
// 画的都是同一张剖面：左边是皮肤，右边是外面的冷空气，中间是衣服那一层。风格 sky + 画风 comic，颜色用 COL。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, c, a = 1, size = 40) => pill(s, x, y, { size, weight: 800, bg: COL.panel, border: c || COL.accent, lw: 4, color: COL.ink, align: 'center', h: size * 1.8, padX: size * 0.7, alpha: a });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const path = (pts, c, lw, dash) => { if (pts.length < 2) return; pen(c, lw, dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const person = (x, y, s, c) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circ(0, -230, 52, c); fillPath(c, () => { ctx.roundRect(-70, -170, 140, 210, 40); }); fillPath(c, () => { ctx.roundRect(-58, 30, 46, 150, 20); }); fillPath(c, () => { ctx.roundRect(12, 30, 46, 150, 20); }); ctx.restore(); };

  const X0 = 70, XS = 230, XE = 800, X1 = 1010, Y0 = 300, Y1 = 830, SKIN = '#F2B291';
  const R = mulberry(11);
  // 一团团空气：先排成错开的格子再抖一抖
  const P = []; for (let r = 0; r < 7; r++) for (let c = 0; c < 6; c++) P.push({ x: XS + 52 + c * 92 + (r % 2) * 40 + (R() - 0.5) * 30, y: Y0 + 44 + r * 74 + (R() - 0.5) * 26, ph: R(), sp: 0.7 + R() * 0.6 });
  // 纤维：一根根弯弯的线
  const FIB = Array.from({ length: 20 }, () => { const x = XS + 20 + R() * (XE - XS - 40), y = Y0 + 20 + R() * (Y1 - Y0 - 40), a = R() * 6.283, l = 130 + R() * 120; return [x - Math.cos(a) * l / 2, y - Math.sin(a) * l / 2, x + (R() - 0.5) * 170, y + (R() - 0.5) * 170, x + Math.cos(a) * l / 2, y + Math.sin(a) * l / 2]; });
  const fibers = (xa, xb, c, lw, n = FIB.length) => { const f = (xb - xa) / (XE - XS), X = x => xa + (x - XS) * f; pen(c, lw); for (let i = 0; i < n; i++) { const q = FIB[i]; ctx.beginPath(); ctx.moveTo(X(q[0]), q[1]); ctx.quadraticCurveTo(X(q[2]), q[3], X(q[4]), q[5]); ctx.stroke(); } };
  // 风：从右往左掠过的几道线
  const gusts = (t, xa, xb, a, bendAt) => fade(a, () => { for (let i = 0; i < 7; i++) { const u = (t * 0.9 + h1(i * 3.3)) % 1, y = Y0 + 40 + i * 72, x = lerp(xb, xa, u), l = 130; const aa = Math.sin(u * Math.PI); if (bendAt && x < bendAt + 40) continue; path([[x + l, y + Math.sin(u * 9 + i) * 8], [x + l / 2, y - 8], [x, y + Math.sin(u * 9 + i + 1) * 8]], rgba(COL.blue, 0.9 * aa), 9); } });
  // 往外跑的热：右边的一排箭头，跑得越多越长
  const heat = (t, x, loss, a = 1) => fade(a, () => { for (let i = 0; i < 5; i++) { const y = Y0 + 58 + i * 96, ph = ((t * 0.9 + i * 0.23) % 1) * 26, L = 26 + 120 * loss; arrow(x + 14 + ph, y, x + 14 + ph + L, y, COL.hot, 12, 0.35 + 0.65 * loss, 26); } });
  const hbar = (x, y, w, h, v, label) => { if (label) note(label, x - 24, y + h / 2 + 14, COL.ink, 1, 40, 'right'); fillPath(COL.panel, () => { ctx.roundRect(x, y, w, h, 14); }); fillPath(COL.hot, () => { ctx.roundRect(x, y, Math.max(20, w * clamp(v)), h, 14); }); };

  // 剖面。o: trap 空气被卡住 0..1, wind 0..1, wet 0..1, squeeze 0..1, loss 0..1, bare 不画标签
  function section(t, o) {
    const k = o.trap ?? 1, w = o.wind ?? 0, m = o.wet ?? 0, q = o.squeeze ?? 0, loss = o.loss ?? 0.3;
    const xe = lerp(XE, XS + (XE - XS) * 0.36, q), f = (xe - XS) / (XE - XS), kk = clamp(k * (1 - w));
    fillPath(rgba(COL.blue, 0.18), () => { ctx.roundRect(XS - 20, Y0, X1 - XS + 20, Y1 - Y0, 26); });            // 外面的冷空气
    fade(k * 0.5, () => fillPath(rgba(COL.sun, 0.55), () => { ctx.rect(XS, Y0, xe - XS, Y1 - Y0); }));         // 衣服这一层
    fade(m * 0.5, () => fillPath(COL.blue, () => { ctx.rect(XS, Y0, xe - XS, Y1 - Y0); }));                     // 湿透了
    ctx.save(); ctx.beginPath(); ctx.rect(XS - 20, Y0, X1 - XS + 20, Y1 - Y0); ctx.clip();
    fade(k, () => fibers(XS, xe, rgba(COL.ink, 0.7), 6));
    P.forEach(p => {
      const hx = XS + (p.x - XS) * f + Math.sin(t * 2.3 + p.ph * 9) * 4, hy = p.y + Math.cos(t * 1.9 + p.ph * 7) * 4;
      const u = (t * 0.2 * p.sp + p.ph) % 1, fx = XS + 16 + u * (X1 - XS - 10), fy = p.y - Math.sin(u * Math.PI) * 70;
      const x = lerp(fx, hx, kk), y = lerp(fy, hy, kk), warm = lerp(1 - u * 1.1, 1 - (p.x - XS) / (XE - XS) * 0.9, kk);
      const edge = kk < 0.5 ? Math.sin(Math.min(1, u * 1.04) * Math.PI) ** 0.4 : 1;
      fade(lerp(edge, 1, kk) * 0.95, () => circ(x, y, lerp(15, 22, m), m > 0.5 ? COL.blue : mix(COL.blue, COL.hot, clamp(warm))));
    });
    ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(XS - 20, Y0, X1 - XS + 20, Y1 - Y0); ctx.clip(); gusts(t, XS, X1 + 100, w); ctx.restore();
    fillPath(SKIN, () => { ctx.roundRect(X0, Y0 - 12, XS - X0, Y1 - Y0 + 24, 26); });                             // 皮肤
    if (q > 0.02) fillPath(COL.ink, () => { ctx.roundRect(xe + 4, Y0 + 40, 54, Y1 - Y0 - 80, 20); });             // 勒着的带子
    heat(t, xe + (q > 0.02 ? 70 : 10), loss, o.heatA ?? 1);
    if (!o.bare) { note('皮肤', (X0 + XS) / 2, Y1 - 24, COL.ink, 1, 40); note('冷', X1 - 56, Y1 - 20, COL.blue, 1, 46); }
  }

  // ======================================================================================= trap：暖从哪来
  HERO.trap = S => {
    const t = S.t;
    if (S.cover) { section(t, { trap: 1, loss: 0.25, bare: true }); return; }
    const k0 = E.out(S.B(0, 0.6)), k3 = E.io(S.F(3, 0.45, 1.0)), k4 = E.io(S.B(4, 1.0)), k5 = E.io(S.B(5, 0.5));
    const loss = lerp(lerp(1, 0.32, k4 * k3), 0.16, E.io(S.F(5, 0.5, 1.0)));
    fade(k0 * (1 - k5), () => section(t, { trap: k3, loss, heatA: k0 }));
    // 实拍：蓬松的绒毛
    fade(k5, () => { const r = { x: 110, y: 300, w: 860, h: 530 }; img('down', r, { fit: 'cover', rad: 22, zoom: 1 + 0.05 * S.B(5, 5) }); credit('down', r.x + r.w - 10, r.y + r.h - 10, { size: 15 }); });
    // 中间一行：这一刻在说什么
    const c = (i, s, col, f0 = 0) => fade(E.out(S.F(i, f0, 0.4)) * (i < 5 ? 1 - S.B(i + 1, 0.3) : 1), () => chip(s, 540, 890, col));
    c(0, '热量一直往外跑', COL.hot); c(1, '空气：很不会传热', COL.accent); c(2, '可它一流动，热就被带走', COL.blue);
    c(3, '纤维把空气卡住', COL.ink, 0.4); c(4, '不动的空气 = 隔热层', COL.hot); c(5, '绒毛 · 实拍', COL.accent);
    // 下半：我们看的是哪儿 + 散了多少热
    fade(E.out(S.F(0, 0.3, 0.5)), () => {
      const px = 250, py = 1150;
      person(px, py, 0.8, k3 > 0.5 ? COL.accent : SKIN);
      pen(COL.ink, 5); ctx.strokeRect(px - 26, py - 96, 52, 52);
      fade(1 - k5, () => { path([[px - 26, py - 96], [X0 + 20, Y1 + 20]], rgba(COL.ink, 0.5), 4, [10, 10]); });
      hbar(560, 1040, 420, 64, loss, '');
      note('散掉的热', 770, 1010, COL.ink, 1, 40);
      big(loss > 0.7 ? '多' : loss > 0.25 ? '少了' : '更少', 770, 1230, loss > 0.7 ? COL.hot : COL.accent, 1, 90);
    });
  };

  // ======================================================================================= leak：怎么又冷了
  HERO.leak = S => {
    const t = S.t, k0 = E.out(S.B(0, 0.6));
    const on = i => E.io(S.B(i, 0.6)) * (i < 3 ? 1 - E.io(S.B(i + 1, 0.5)) : 1), w = on(1), m = on(2), q = on(3);
    const loss = clamp(0.28 + 0.55 * w + 0.72 * m + 0.42 * q);
    fade(k0, () => section(t, { trap: 1, wind: w, wet: m, squeeze: q, loss }));
    fade(on(0) * k0, () => chip('空气层出事 → 变冷', 540, 890, COL.ink));
    fade(w, () => chip('暖空气被换走', 540, 890, COL.blue));
    fade(m, () => chip('水传热 ≈ 空气的 20 多倍', 540, 890, COL.hot));
    fade(q, () => chip('压扁了，空气被挤走', 540, 890, COL.ink));
    // 三张小卡：风吹 / 打湿 / 压扁
    const tile = (i, label, fn) => { const x = 80 + i * 320, y = 950, a = [w, m, q][i], seen = S.t >= S.beat(i + 1) ? 1 : 0; fade(k0 * (0.4 + 0.6 * Math.max(a, seen * 0.5)), () => { card({ x, y: y - a * 14, w: 280, h: 210 }, {}); fn(x + 140, y + 78 - a * 14); note(label, x + 140, y + 186 - a * 14, COL.ink, 1, 42); }); };
    tile(0, '风吹', (x, y) => { for (let i = 0; i < 3; i++) path([[x - 80, y - 30 + i * 30], [x - 20, y - 44 + i * 30 + Math.sin(t * 5 + i) * 6], [x + 40, y - 30 + i * 30], [x + 84, y - 38 + i * 30]], COL.blue, 9); });
    tile(1, '打湿', (x, y) => { fillPath(COL.blue, () => { ctx.moveTo(x, y - 58); ctx.bezierCurveTo(x + 60, y + 4, x + 44, y + 52, x, y + 52); ctx.bezierCurveTo(x - 44, y + 52, x - 60, y + 4, x, y - 58); }); });
    tile(2, '压扁', (x, y) => { const d = 6 * Math.sin(t * 4); fillPath(COL.sun, () => { ctx.roundRect(x - 80, y - 14, 160, 28, 10); }); arrow(x, y - 62 - d, x, y - 22, COL.ink, 9, 1, 20); arrow(x, y + 62 + d, x, y + 22, COL.ink, 9, 1, 20); });
    fade(k0, () => hbar(300, 1210, 680, 64, loss, '散掉的热'));
  };

  // ======================================================================================= onion：三层各管一件事
  HERO.onion = S => {
    const t = S.t, k0 = E.out(S.B(0, 0.6)), a1 = E.out(S.B(1, 0.6)), a2 = E.out(S.B(2, 0.6)), a3 = E.out(S.B(3, 0.6)), a4 = E.io(S.B(4, 0.6));
    const B0 = 262, B1 = 322, M0 = 372, M1 = 662, H0 = 712, H1 = 756, HH = Y1 - Y0;
    fade(k0, () => {
      fillPath(rgba(COL.blue, 0.18), () => { ctx.roundRect(XS - 20, Y0, X1 - XS + 20, HH, 26); });
      // 还没穿上的层：虚线框
      const ghost = (x0, x1, a) => fade((1 - a) * 0.8, () => { pen(COL.dim, 4, [12, 10]); ctx.strokeRect(x0, Y0 + 8, x1 - x0, HH - 16); ctx.setLineDash([]); });
      ghost(B0, B1, a1); ghost(M0, M1, a2); ghost(H0, H1, a3);
      // 层间的空气
      fade(a4 * (0.45 + 0.2 * Math.sin(t * 5)), () => { for (const [x0, x1] of [[XS, B0], [B1, M0], [M1, H0]]) fillPath(COL.hot, () => { ctx.rect(x0, Y0, x1 - x0, HH); }); });
      // 贴身层：把汗带走
      fade(a1, () => { fillPath(COL.mint, () => { ctx.rect(B0, Y0 + (1 - a1) * 40, B1 - B0, HH); }); });
      fade(a1 * (1 - a2 * 0.6), () => { for (let i = 0; i < 6; i++) { const u = (t * 0.5 + i / 6) % 1; fade(Math.sin(u * Math.PI) * 0.95, () => circ(lerp(XS + 6, B1 + 36, u), Y0 + 60 + i * 84, 12, COL.blue)); } });
      // 中间层：蓬松，困住空气
      fade(a2, () => {
        fade(0.5, () => fillPath(rgba(COL.sun, 0.55), () => { ctx.rect(M0, Y0, M1 - M0, HH); }));
        ctx.save(); ctx.beginPath(); ctx.rect(M0, Y0, M1 - M0, HH); ctx.clip(); fibers(M0, M1, rgba(COL.ink, 0.7), 6, 14); ctx.restore();
        P.forEach((p, i) => { if (i % 2) return; const x = M0 + 24 + (p.x - XS) / (XE - XS) * (M1 - M0 - 48) + Math.sin(t * 2.3 + p.ph * 9) * 4, y = p.y + Math.cos(t * 1.9 + p.ph * 7) * 4; fade(0.95, () => circ(x, y, 15, mix(COL.blue, COL.hot, 1 - (p.x - XS) / (XE - XS) * 0.8))); });
      });
      // 外层：挡风
      ctx.save(); ctx.beginPath(); ctx.rect(XS - 20, Y0, X1 - XS + 20, HH); ctx.clip(); gusts(t, H1 + 10, X1 + 100, a3, a3 > 0.3 ? H1 : 0); ctx.restore();
      fade(a3, () => { fillPath(COL.accent, () => { ctx.rect(H0 + (1 - a3) * 60, Y0 - 8, H1 - H0, HH + 16); }); });
      fillPath(SKIN, () => { ctx.roundRect(X0, Y0 - 12, XS - X0, HH + 24, 26); });
      note('皮肤', (X0 + XS) / 2, Y1 - 24, COL.ink, 1, 40);
      fade(1 - a3, () => note('冷', X1 - 56, Y1 - 20, COL.blue, 1, 46));
    });
    fade(a1, () => chip('排汗', 292, 890, COL.mint)); fade(a2, () => chip('困空气', 517, 890, COL.sun)); fade(a3 * (1 - a4), () => chip('挡风', 780, 890, COL.accent));
    fade(a4, () => chip('层间：又是空气', 800, 890, COL.hot, 1, 34));
    // 下半：一层套一层
    fade(k0, () => {
      const px = 330, py = 1150;
      fade(a3, () => person(px, py, 0.62 * (1.34 - 0.06 * (1 - a3)), COL.accent));
      fade(a2, () => person(px, py, 0.62 * 1.17, COL.sun));
      fade(a1, () => person(px, py, 0.62, COL.mint));
      fade(1 - a1, () => person(px, py, 0.62, SKIN));
      const n = a3 > 0.5 ? 3 : a2 > 0.5 ? 2 : a1 > 0.5 ? 1 : 0;
      big(String(n), 690, 1200, COL.accent, 1, 190); note('层', 800, 1196, COL.ink, 1, 70);
      note('一层管一件事', 730, 1280, COL.dim, 1, 36);
    });
  };
})();
