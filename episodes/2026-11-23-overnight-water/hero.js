'use strict';
// 隔夜水能不能喝 —— 竖屏（1080×1920），kraft + cutout（纸板上的剪纸，每个实心色块自带软投影）。
// boil：实拍水壶 → 壶里细菌死绝 → 倒杯盖盖 → 转化机器开不了工；night：盖好 vs 敞口两杯水守一夜 + 亚硝酸盐读数；
// moment：清晨厨房，拿起昨晚倒好的水往水槽倾、停住（close：端起来喝）；cover：vs 版式两种下场。
(() => {
  const INK = () => COL.ink, RED = () => COL.hot, SUN = () => COL.sun, BLUE = () => COL.blue, PAPER = () => COL.panel, GERM = () => COL.violet;
  const pen = (c, lw = 5) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'left', weight = 700) => { if (a > 0.01) txt(s, x, y, { size, weight, color: c, align, alpha: clamp(a) }); };
  const big = (s, x, y, a, size = 72) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a); segsA(rich(s), x, y, { size, weight: 800, align: 'center' }); ctx.restore(); } };
  const tape = (s, x, y, c, a = 1, size = 36, align = 'center') => { if (a > 0.01) pill(s, x, y, { bg: c, size, align, alpha: clamp(a) }); };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);

  // 细菌：一块紫纸加一圈小突起，会轻轻地扭
  function germ(x, y, s, t = 0, c = null) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.2) * 0.12);
    const cc = c || GERM();
    fillPath(cc, () => ctx.arc(0, 0, 15 * s, 0, 7));
    for (let i = 0; i < 7; i++) { const a = i / 7 * 6.283; fillPath(cc, () => ctx.arc(Math.cos(a) * 19 * s, Math.sin(a) * 19 * s, 5.5 * s, 0, 7)); }
    ctx.restore();
  }
  const ion = (x, y, r, c) => fillPath(c, () => ctx.arc(x, y, r, 0, 7));
  // 玻璃杯：g={x 杯口中心, y 杯口, w, h}；o={level, lid, dirty}
  function glass(g, o = {}) {
    const { x, y, w, h } = g, bw = w * 0.84, x0 = x - w / 2, x1 = x + w / 2, y1 = y + h;
    const body = () => { ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1 - (w - bw) / 2, y1); ctx.lineTo(x0 + (w - bw) / 2, y1); };
    ctx.save();
    const lvl = o.level ?? 0.78, wy = y1 - (y1 - y) * lvl;
    ctx.save(); ctx.beginPath(); body(); ctx.clip();
    fillPath(o.dirty ? mix(BLUE(), '#7A5A28', o.dirty) : BLUE(), () => ctx.rect(x0 - 6, wy, w + 12, y1 - wy + 6));
    ctx.restore();
    ctx.save(); ctx.globalAlpha *= 0.34; fillPath(PAPER(), body); ctx.restore();
    pen(PAPER(), 7); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + (w - bw) / 2, y1); ctx.moveTo(x1, y); ctx.lineTo(x1 - (w - bw) / 2, y1); ctx.stroke();
    pen(PAPER(), 7); ctx.beginPath(); ctx.moveTo(x0 + (w - bw) / 2, y1); ctx.lineTo(x1 - (w - bw) / 2, y1); ctx.stroke();
    ctx.globalAlpha *= 0.5; fillPath('#FFFFFF', () => ctx.rect(x0 + w * 0.14, wy + 14, w * 0.12, Math.max(10, y1 - wy - 30))); ctx.globalAlpha /= 0.5;
    const lid = o.lid ?? 0;
    if (lid > 0.01) {
      const dy = (1 - E.out(lid)) * -90;
      ctx.globalAlpha *= clamp(lid * 3);
      fillPath(SUN(), () => ctx.roundRect(x0 - 14, y - 24 + dy, w + 28, 30, 8));
      fillPath(SUN(), () => ctx.roundRect(x - 26, y - 44 + dy, 52, 24, 8));
      ctx.globalAlpha /= clamp(lid * 3);
    }
    ctx.restore();
    return { x0, x1, y0: y, y1, wy };
  }
  // 电热水壶（剪纸）：(x,y) 壶底中心
  function kettle(x, y, s = 1, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(o.flip ? -s : s, s); ctx.rotate((o.flip ? -1 : 1) * (o.tilt || 0));
    fillPath(INK(), () => ctx.roundRect(-130, -18, 260, 26, 8));
    fillPath(PAPER(), () => { ctx.moveTo(-92, -190); ctx.lineTo(92, -190); ctx.lineTo(118, -22); ctx.lineTo(-118, -22); });
    fillPath(BLUE(), () => ctx.roundRect(62, -160, 22, 116, 6));
    fillPath(INK(), () => ctx.roundRect(-96, -206, 192, 24, 8));
    fillPath(INK(), () => ctx.roundRect(-16, -222, 32, 20, 8));
    fillPath(PAPER(), () => { ctx.moveTo(-92, -186); ctx.lineTo(-168, -186); ctx.lineTo(-168, -128); ctx.lineTo(-96, -136); });
    pen(INK(), 16); ctx.beginPath(); ctx.moveTo(92, -180); ctx.quadraticCurveTo(158, -160, 152, -80); ctx.lineTo(118, -34); ctx.stroke();
    ctx.restore();
  }
  // 蒸汽
  function steam(x, y, n, a, t, scale = 1) {
    if (a <= 0.01) return;
    ctx.save(); pen('#FFFFFF', 9 * scale);
    for (let i = 0; i < n; i++) {
      const p = (t * 0.4 + i / n) % 1, aa = a * Math.sin(Math.PI * p) * 0.8;
      if (aa <= 0.01) continue;
      ctx.globalAlpha = aa; const xx = x + i * 34 - n * 17;
      ctx.beginPath();
      for (let j = 0; j <= 12; j++) { const yy = y - p * 130 * scale - j * 9 * scale, xxx = xx + Math.sin(j * 0.5 + t * 2 + i) * 11 * scale; j ? ctx.lineTo(xxx, yy) : ctx.moveTo(xxx, yy); }
      ctx.stroke();
    }
    ctx.restore();
  }
  // 灰尘/毛絮往下落
  function dust(x0, x1, y0, y1, t, a, n = 14) {
    if (a <= 0.01) return;
    ctx.save();
    for (let i = 0; i < n; i++) {
      const p = (t * (0.10 + h1(i * 3.7) * 0.16) + h1(i * 8.3)) % 1, aa = a * (0.5 + h1(i) * 0.5) * Math.sin(Math.PI * p);
      if (aa <= 0.01) continue;
      ctx.globalAlpha = aa;
      const x = lerp(x0, x1, h1(i * 5.1)) + Math.sin(t * 1.4 + i) * 14, y = lerp(y0, y1, p);
      if (i % 4 === 0) { pen(COL.dim, 3); ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x, y + 7, x + 6, y); ctx.stroke(); }
      else { ctx.fillStyle = i % 3 ? COL.dim : COL.faint; ell(x, y, 4 + h1(i * 2) * 4, 4 + h1(i * 2) * 4); }
    }
    ctx.restore();
  }
  // 挂钟
  function clock(x, y, r, hrs) {
    fillPath(PAPER(), () => ctx.arc(x, y, r, 0, 7));
    for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283; pen(INK(), i % 3 ? 3 : 6); ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * (r - 20), y - Math.cos(a) * (r - 20)); ctx.lineTo(x + Math.sin(a) * (r - 8), y - Math.cos(a) * (r - 8)); ctx.stroke(); }
    const ah = hrs / 12 * 6.283, am = (hrs % 1) * 6.283;
    pen(INK(), 9); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ah) * r * 0.5, y - Math.cos(ah) * r * 0.5); ctx.stroke();
    pen(INK(), 6); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(am) * r * 0.74, y - Math.cos(am) * r * 0.74); ctx.stroke();
    fillPath(RED(), () => ctx.arc(x, y, 9, 0, 7));
  }
  // 四瓣小闪光
  function sparkle(x, y, s, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = '#FFF6D8';
    ctx.beginPath(); ctx.moveTo(x, y - 14 * s); ctx.lineTo(x + 5 * s, y - 5 * s); ctx.lineTo(x + 14 * s, y); ctx.lineTo(x + 5 * s, y + 5 * s); ctx.lineTo(x, y + 14 * s); ctx.lineTo(x - 5 * s, y + 5 * s); ctx.lineTo(x - 14 * s, y); ctx.lineTo(x - 5 * s, y - 5 * s); ctx.fill();
    ctx.restore();
  }

  // =====================================================================================
  // boil：实拍水壶 → 烧开灭菌 → 倒杯盖盖；下半屏是“硝酸盐→亚硝酸盐”这台机器
  HERO.boil = S => {
    const kPhoto = E.out(S.B(0, 0.5)), gone = E.sm(S.B(1, 0.7)), kDraw = E.sm(S.B(1, 0.9));
    const k2 = S.B(1, 0.7), dead = E.sm(S.B(2, 1.0)), pourK = E.io(clamp(S.B(2, 1.2, 0.8) - 0.3, 0, 1) * 2), lidK = S.B(2, 0.9, 1.6), k3 = S.B(2, 0.8);
    // ---- 上半屏 ----
    const ph = { x: 90, y: 268, w: 900, h: 560 };
    if (gone < 0.98) {
      ctx.save(); ctx.globalAlpha *= kPhoto * (1 - gone);
      media('kettle', ph, S, { rad: 26, zoom: [1, 1.08] });
      tape('电热水壶 *实拍*', ph.x + 160, ph.y + 62, COL.accent, 1, 36);
      credit('kettle', ph.x + ph.w - 12, ph.y + ph.h - 12);
      ctx.restore();
    }
    const kw = { x: 290, y: 820, s: 1.05 }, gl = { x: 740, y: 360, w: 230, h: 420 };
    const boil = kDraw * (1 - pourK * 0.7);
    // 水壶：沸腾时微微摇，倒水时倾过去
    ctx.save(); ctx.globalAlpha *= kDraw;
    ctx.save(); ctx.translate(kw.x, kw.y); ctx.rotate(boil * Math.sin(S.t * 26) * 0.006 + pourK * 0.4); ctx.translate(-kw.x, -kw.y);
    kettle(kw.x, kw.y, kw.s, { flip: true });
    ctx.restore();
    steam(kw.x + 90, kw.y - 220 * kw.s, 3, kDraw * (0.4 + boil * 0.6), S.t, 1.1);
    // 壶里水位窗中的硝酸盐（cue0 起就在）
    const nz = E.out(S.B(0, 0.9, 0.6));
    ctx.save(); ctx.globalAlpha *= kDraw * nz;
    for (let i = 0; i < 3; i++) ion(kw.x - 62 * kw.s + 8, kw.y - 90 - i * 34 + Math.sin(S.t + i) * 5, 6, '#FFFFFF');
    ctx.restore();
    // 壶里活的细菌：烧开几分钟就死绝（缩没）
    for (let i = 0; i < 3; i++) {
      const a = (1 - dead) * kDraw; if (a <= 0.02) continue;
      ctx.save(); ctx.globalAlpha *= a;
      const sh = 1 - dead * 0.9;
      germ(kw.x - 60 + i * 55, kw.y - 80 - (i % 2) * 50, 0.9 * sh, S.t + i * 2);
      ctx.restore();
    }
    // 外面的细菌：飘向杯口，盖子上了就停在外面
    for (let i = 0; i < 3; i++) {
      const p = (S.t * 0.15 + i / 3) % 1;
      const stop = gl.x - gl.w / 2 - 30;
      const gx = lerp(70, k3 > 0.4 ? stop : gl.x - 10, p), gy = gl.y - 20 + (i - 1) * 130 + Math.sin(S.t * 2 + i * 1.7) * 8;
      ctx.save(); ctx.globalAlpha *= kDraw * (0.4 + 0.6 * p); germ(gx, gy, 0.85, S.t + i * 3); ctx.restore();
    }
    // 倒水的一线
    if (pourK > 0.02 && pourK < 0.98) {
      ctx.save(); ctx.globalAlpha *= kDraw * Math.sin(Math.PI * clamp(pourK));
      pen(BLUE(), 16); ctx.beginPath(); ctx.moveTo(kw.x + 168, kw.y - 200); ctx.quadraticCurveTo(kw.x + 300, kw.y - 60, gl.x - 10, gl.y - 70); ctx.stroke();
      ctx.restore();
    }
    // 玻璃杯：倒水之后满上，然后落盖
    const fillL = clamp(0.12 + pourK * 0.66), q = glass(gl, { level: fillL, lid: lidK });
    ctx.save(); ctx.globalAlpha *= kDraw * nz * clamp(fillL * 2);
    const deep = Math.max(18, q.y1 - q.wy - 44);
    for (let i = 0; i < 5; i++) {
      const x = gl.x - 70 + (i % 3) * 70 + Math.sin(S.t * 1.3 + i * 2.4) * 9, y = q.y1 - 26 - ((i * 53) % deep) + Math.cos(S.t + i) * 4;
      ion(x, y, 11, BLUE()); ion(x + 13, y - 9, 5.5, BLUE()); ion(x - 12, y - 6, 5.5, BLUE()); ion(x + 3, y + 13, 5.5, BLUE());
    }
    ctx.restore();
    tape('硝酸盐', gl.x + 40, gl.y + gl.h + 62, BLUE(), kDraw * nz, 34);
    // ---- 下半屏：转化这台机器 ----
    const eq = { x: 70, y: 890, w: 940, h: 410 };
    card(eq, {});
    const kEq = Math.max(E.out(S.B(0, 0.6, 1.4)) * (1 - gone), E.out(S.B(1, 0.6)));
    ctx.save(); ctx.globalAlpha *= kEq;
    tape('硝酸盐', 230, eq.y + 70, BLUE(), 1, 36);
    for (let i = 0; i < 6; i++) ion(160 + (i % 3) * 66, eq.y + 160 + Math.floor(i / 3) * 66, 17, BLUE());
    // 两个工人在箭头上
    germ(390, eq.y + 105, 0.8, S.t); note('细菌', 390, eq.y + 162, INK(), 1, 32, 'center');
    kettle(600, eq.y + 128, 0.32); note('反复烧几十次', 600, eq.y + 162, INK(), 1, 32, 'center');
    arrow(340, eq.y + 210, 660, eq.y + 210, COL.ink, 9, 1 - E.sm(S.B(2, 0.7)) * 0.62, 22);
    if (k3 > 0) {
      ctx.save(); ctx.globalAlpha *= E.out(k3); pen(RED(), 12);
      ctx.beginPath(); ctx.moveTo(352, eq.y + 62); ctx.lineTo(428, eq.y + 140); ctx.moveTo(428, eq.y + 62); ctx.lineTo(352, eq.y + 140); ctx.stroke();
      pen(RED(), 9); ctx.beginPath(); ctx.moveTo(555, eq.y + 62); ctx.lineTo(645, eq.y + 140); ctx.stroke();
      ctx.restore();
    }
    tape('亚硝酸盐', 790, eq.y + 70, RED(), 1, 36);
    const trickle = E.out(S.B(1, 1.2, 0.4));
    for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha = kEq * trickle * (i === 0 ? 1 : 0.13); ion(730 + (i % 3) * 66, eq.y + 160 + Math.floor(i / 3) * 66, 17, RED()); ctx.restore(); }
    big('*机器开不了工*', eq.x + eq.w / 2, eq.y + eq.h - 72, E.out(S.B(2, 0.7, 1.2)), 60);
    ctx.restore();
  };

  // =====================================================================================
  // night：守了一夜 —— 盖好 vs 敞口 + 亚硝酸盐读数对限值
  HERO.night = S => {
    const k0 = E.out(S.B(0, 0.8)), kB = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.9));
    // 夜窗 + 月亮
    const win = { x: 700, y: 268, w: 290, h: 320 };
    fillPath('#24344F', () => ctx.roundRect(win.x, win.y, win.w, win.h, 14));
    ctx.save(); ctx.beginPath(); ctx.roundRect(win.x, win.y, win.w, win.h, 14); ctx.clip();
    const mp = clamp(S.u / Math.max(1, S.dur) * 1.15);
    fillPath('#F4E9C8', () => ctx.arc(win.x + 55 + mp * 190, win.y + 220 - Math.sin(mp * Math.PI) * 130, 34, 0, 7));
    ctx.fillStyle = '#F4E9C8';
    for (let i = 0; i < 7; i++) { ctx.globalAlpha = 0.5 * Math.sin(Math.PI * ((S.t * 0.2 + i / 7) % 1)); ell(win.x + h1(i * 7) * win.w, win.y + h1(i * 11) * win.h * 0.6, 3, 3); }
    ctx.restore();
    pen(PAPER(), 8); ctx.beginPath(); ctx.roundRect(win.x, win.y, win.w, win.h, 14); ctx.stroke();
    line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, PAPER(), 5);
    line(win.x, win.y + win.h / 2, win.x + win.w, win.y + win.h / 2, PAPER(), 5);
    // 挂钟 23 点 → 早 7 点
    const hrs = lerp(23, 31, clamp(S.u / Math.max(1, S.dur * 0.85))) % 24;
    clock(190, 400, 105, hrs);
    // 台面
    fillPath(INK(), () => ctx.rect(70, 800, 940, 14));
    // 盖好的一杯（一直在）
    const gA = { x: 320, y: 400, w: 200, h: 390 }, gB = { x: 700, y: 400, w: 200, h: 390 };
    ctx.save(); ctx.globalAlpha *= k0;
    glass(gA, { level: 0.8, lid: 1 });
    for (let i = 0; i < 3; i++) ion(gA.x - 40 + i * 40, gA.y + 250 + Math.sin(S.t + i * 2) * 8, 8, '#F8F1E2');
    tape('盖好盖的', gA.x, gA.y + gA.h + 58, COL.accent, k0, 36);
    ctx.restore();
    // 敞口的一杯：灰、毛絮、细菌掉进去，水变浊
    if (kB > 0.01) {
      ctx.save(); ctx.globalAlpha *= kB;
      const dirty = E.sm(S.B(1, Math.max(1, S.cues[1].dur - 0.8), 0.4)) * 0.75;
      glass(gB, { level: 0.8, dirty });
      dust(gB.x - 150, gB.x + 150, gB.y - 120, gB.y + 40, S.t, kB, 16);
      for (let i = 0; i < 2; i++) { const p = (S.t * 0.2 + i / 2) % 1; germ(lerp(gB.x - 130, gB.x, p), lerp(gB.y - 170, gB.y + 80, p * p), 0.8, S.t + i * 5); }
      tape('敞着口的', gB.x, gB.y + gB.h + 58, RED(), kB, 36);
      big('是*脏*，不是毒', 500, gB.y - 78, E.out(S.B(1, 0.7, 0.9)), 56);
      ctx.restore();
    }
    // ---- 下半屏：亚硝酸盐读数 ----
    const rd = { x: 70, y: 880, w: 940, h: 420 };
    card(rd, {});
    ctx.save(); ctx.globalAlpha *= k0;
    tape('亚硝酸盐读数', rd.x + 180, rd.y + 66, COL.accent, 1, 34);
    const bar = { x: rd.x + 60, y: rd.y + 150, w: rd.w - 120, h: 60 };
    const val = lerp(0.002, 0.014, E.io(k2));
    fillPath(PAPER(), () => ctx.rect(bar.x, bar.y, bar.w, bar.h));
    fillPath(RED(), () => ctx.rect(bar.x, bar.y, Math.max(4, bar.w * val * k0), bar.h));
    pen(INK(), 8); ctx.beginPath(); ctx.moveTo(bar.x + bar.w - 4, bar.y - 26); ctx.lineTo(bar.x + bar.w - 4, bar.y + bar.h + 26); ctx.stroke();
    note('限值 1', bar.x + bar.w - 10, bar.y + bar.h + 60, INK(), k0, 32, 'right');
    note('中毒剂量 200 →', bar.x + bar.w - 10, bar.y - 38, COL.dim, k2, 30, 'right');
    const num = val.toFixed(3);
    txt(num, bar.x + 20, rd.y + rd.h - 60, { size: 120, fam: F.disp, weight: 900, color: RED() });
    const nw = tw(num, { size: 120, fam: F.disp, weight: 900 });
    note('毫克/升', bar.x + 20 + nw + 20, rd.y + rd.h - 60, INK(), k0, 40);
    note('放足两天的最高实测', bar.x + 20, rd.y + rd.h - 8, COL.dim, k2, 32);
    ctx.restore();
  };

  // =====================================================================================
  // moment：清晨厨房——拿起昨晚那杯水往水槽倾、停住（close：端起来喝走）
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, t = S.t;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.fillStyle = '#E9D8B8'; ctx.fillRect(0, 0, W, 1340);
    const win = { x: 600, y: 250, w: 380, h: 470 };
    ctx.fillStyle = '#F6D992'; rr(win, 14); ctx.fill();
    ctx.save(); rr(win, 14); ctx.clip();
    ctx.fillStyle = '#FFF0C2'; ell(win.x + 90, win.y + 390, 210, 210);
    ctx.fillStyle = '#F2C979'; ell(win.x + 310, win.y + 110, 130, 55);
    ctx.restore();
    pen('#B98D4F', 12); ctx.beginPath(); ctx.roundRect(win.x, win.y, win.w, win.h, 14); ctx.stroke();
    line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#B98D4F', 7); line(win.x, win.y + win.h / 2, win.x + win.w, win.y + win.h / 2, '#B98D4F', 7);
    clock(240, 420, 96, 7.0);
    ctx.fillStyle = '#8A5A30'; ctx.fillRect(0, 1120, W, 220);
    ctx.fillStyle = '#6B4322'; ctx.fillRect(0, 1120, W, 14);
    fillPath('#5A7086', () => ctx.roundRect(760, 1140, 300, 90, 20));
    fillPath('#31404F', () => ctx.roundRect(784, 1154, 252, 62, 14));
    pen('#8FA8BC', 16); ctx.beginPath(); ctx.moveTo(920, 1150); ctx.lineTo(920, 1050); ctx.quadraticCurveTo(920, 1010, 880, 1010); ctx.lineTo(856, 1010); ctx.stroke();
    fillPath('#8FA8BC', () => ctx.roundRect(848, 1010, 16, 46, 6));
    kettle(310, 1120, 1.0);
    const g = { x: 590, y: 750, w: 210, h: 380 };
    const reach = close ? 1 : E.out(clamp((u - 0.15) / 0.8));
    const lift = close ? 1 : E.io(clamp((u - 1.0) / 0.9));
    const tilt = close ? 0 : E.io(clamp((u - 1.9) / 0.8)) * (1 - E.sm(clamp((u - 2.9) / 0.5)) * 0.9);
    const gx = lerp(g.x, close ? 560 : 700, lift), gy = lerp(g.y, close ? 560 : 760, lift);
    if (tilt > 0.25) { ctx.save(); ctx.globalAlpha *= (tilt - 0.25) * 2; pen(BLUE(), 12); ctx.beginPath(); ctx.moveTo(gx + 96, gy + 60); ctx.quadraticCurveTo(gx + 150, gy + 190, 860, 1150); ctx.stroke(); ctx.restore(); }
    ctx.save(); ctx.translate(gx - g.x, gy - g.y); ctx.translate(g.x + g.w / 2, g.y); ctx.rotate(tilt * 0.5); ctx.translate(-(g.x + g.w / 2), -g.y);
    glass(g, { level: 0.8, lid: close ? 0 : 1 - E.out(clamp((u - 0.9) / 0.5)) });
    for (let i = 0; i < 3; i++) ion(g.x - 40 + i * 40, g.y + 250 + Math.sin(t + i * 2) * 8, 8, '#F8F1E2');
    ctx.restore();
    if (reach > 0.01) {
      ctx.save(); ctx.translate(gx + 170, 1340 - reach * 480); ctx.rotate(-0.18);
      fillPath('#3F6FA8', () => ctx.roundRect(-80, -40, 160, 430, 26));
      fit({ x: -165, y: -480, w: 330, h: 490 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#3F6FA8' }), 'bottom');
      ctx.restore();
    }
    if (close) for (let i = 0; i < 3; i++) sparkle(g.x + 150 - i * 130, 640 - i * 80, 1, Math.sin(Math.PI * ((t * 0.5 + i / 3) % 1)) * 0.9);
    ctx.restore();
  };

  // =====================================================================================
  // 封面：vs 版式，同一杯水两种下场。S.side 0 盖好 / 1 敞口
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 700, b.h / 620);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (S.side === 0) {
      glass({ x: 0, y: -240, w: 300, h: 520 }, { level: 0.82, lid: 1 });
      for (let i = 0; i < 3; i++) ion(-60 + i * 60, 90 + Math.sin(i * 2) * 10, 10, '#F8F1E2');
      sparkle(-190, -160, 1.4, 0.9); sparkle(200, -60, 1.1, 0.9); sparkle(120, -300, 1.2, 0.9);
    } else {
      glass({ x: 0, y: -240, w: 300, h: 520 }, { level: 0.82, dirty: 0.65 });
      dust(-160, 160, -420, -180, 0.6, 1, 12);
      germ(-120, -330, 1.0, 1); germ(90, -270, 0.8, 3);
      pen(INK(), 7); ctx.beginPath(); ctx.moveTo(-60, -190); ctx.quadraticCurveTo(0, -170, 60, -195); ctx.stroke();
    }
    ctx.restore();
  };

  // ---------- stat 下面的图：三个浓度对限值（cue 对时） ----------
  VIS.scalebars = (r, S, k) => {
    ctx.save(); ctx.globalAlpha *= k;
    const bx = r.x + 250, bw = r.w - 310, rh = 104, y0 = r.y + 26;
    const rows = [
      { label: '限值', v: 1, c: COL.dim, at: S.B(0, 0.5), disp: '1' },
      { label: '烧开60次', v: 0.2, c: BLUE(), at: S.B(2, 0.5), disp: '0.2' },
      { label: '隔夜水', v: 0.014, c: COL.accent, at: S.B(0, 1.0), disp: '' },
    ];
    rows.forEach((b, i) => {
      const g = E.out(b.at); if (g <= 0) return;
      ctx.save(); ctx.globalAlpha *= g;
      const y = y0 + i * rh;
      note(b.label, bx - 20, y + 34, INK(), 1, 34, 'right');
      fillPath(PAPER(), () => ctx.rect(bx, y, bw, 42));
      fillPath(b.c, () => ctx.rect(bx, y, Math.max(5, bw * b.v * g), 42));
      txt(b.disp, bx + Math.max(30, bw * b.v * g) + 16, y + 36, { size: 36, fam: F.mono, weight: 700, color: INK() });
      ctx.restore();
    });
    // 中毒剂量：在这条尺子的 200 倍远，画不下
    const g1 = E.out(S.B(1, 0.5));
    if (g1 > 0.01) {
      ctx.save(); ctx.globalAlpha *= g1;
      const y = y0 + 3 * rh + 10;
      pen(RED(), 7); ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + bw - 30, y); ctx.stroke(); ctx.setLineDash([]);
      arrow(bx + bw - 200, y, bx + bw + 40, y, RED(), 7, 1, 18);
      note('中毒量 200→', bx + bw * 0.55, y - 18, RED(), 1, 34, 'center');
      ctx.restore();
    }
    // 致癌那条路：水里没有胺，撞不上
    const g3 = E.out(S.B(3, 0.5));
    if (g3 > 0.01) {
      ctx.save(); ctx.globalAlpha *= g3;
      const y = y0 + 3 * rh + 84;
      ion(r.x + 320, y - 10, 18, COL.dim);
      note('胺（肉菜里）', r.x + 320, y + 46, INK(), 1, 28, 'center');
      pen(RED(), 12); ctx.beginPath(); ctx.moveTo(r.x + 270, y - 50); ctx.lineTo(r.x + 370, y + 28); ctx.moveTo(r.x + 370, y - 50); ctx.lineTo(r.x + 270, y + 28); ctx.stroke();
      note('水里没有胺', r.x + 430, y, INK(), 1, 34, 'left');
      ctx.restore();
    }
    ctx.restore();
  };

  // ---------- compare 的两侧 ----------
  VIS.okwater = (r, S, k) => {
    ctx.save(); ctx.globalAlpha *= k;
    const g = { x: r.x + r.w / 2, y: r.y + r.h * 0.14, w: r.w * 0.5, h: r.h * 0.74 };
    glass(g, { level: 0.8, lid: 1 });
    for (let i = 0; i < 3; i++) sparkle(g.x - g.w * 0.8 + i * g.w * 0.8, g.y - 30 - i * 40, 1, k * Math.sin(Math.PI * ((S.t * 0.4 + i / 3) % 1)));
    ctx.restore();
  };
  VIS.badwater = (r, S, k) => {
    ctx.save(); ctx.globalAlpha *= k;
    const g = { x: r.x + r.w / 2, y: r.y + r.h * 0.14, w: r.w * 0.5, h: r.h * 0.74 };
    glass(g, { level: 0.8, dirty: 0.6 });
    dust(g.x - g.w * 0.8, g.x + g.w * 0.8, g.y - 60, g.y + 20, S.t, k, 10);
    germ(g.x + g.w * 0.6, g.y - 70 + Math.sin(S.t * 2) * 6, 0.7, S.t);
    ctx.restore();
  };
})();
