'use strict';
// 堵车时，为什么旁边车道总是更快 —— 竖屏。lanes：两条车道的模拟，数一数超车和被超；bias：只往前看、吃亏更扎眼、120 人的录像实验。
(() => {
  const CX = W / 2, BLUE = COL.accent, MINT = COL.accent2, HOT = COL.hot, GREY = '#8792A8';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  // 俯视的小车，车头朝上
  function car(x, y, c, o = {}) {
    const w = o.w || 78, h = o.h || 118;
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(x, y);
    if (o.glow) { ctx.shadowColor = c; ctx.shadowBlur = 30; }
    fillR({ x: -w / 2, y: -h / 2, w, h }, c, 18); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    fillR({ x: -w / 2 + 9, y: -h / 2 + 22, w: w - 18, h: 24 }, 'rgba(7,8,12,0.55)', 6);          // 前挡
    fillR({ x: -w / 2 + 11, y: h / 2 - 34, w: w - 22, h: 16 }, 'rgba(7,8,12,0.4)', 5);            // 后挡
    if (o.brake) { ctx.fillStyle = HOT; ctx.globalAlpha *= o.brake; fillR({ x: -w / 2 + 6, y: h / 2 - 9, w: 16, h: 7 }, HOT, 3); fillR({ x: w / 2 - 22, y: h / 2 - 9, w: 16, h: 7 }, HOT, 3); }
    ctx.restore();
  }

  // =====================================================================================
  // lanes：两条车道，流量相同、平均速度相同，慢区和快区沿路交替，两条道错开半个周期
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'lanes');
  if (SC1) {
    const VS = 105, VF = 330, L = 1150, P = 2 * L, HW = 1.5;                 // 慢 / 快车速（px/s），半周期长度，车头时距（秒）
    const slow = x => E.sm(clamp(0.5 + Math.sin(2 * Math.PI * x / P) * 1.6)), vel = x => VF - (VF - VS) * slow(x);      // slow(x)=1 是堵着的一段
    // 一条轨迹 X(t)，同一车道的车都是它的时间平移；另一条车道的轨迹是 X(t) - L
    const T0 = -80, DT = 0.02, NS = Math.ceil(240 / DT), XS = new Float32Array(NS);
    for (let i = 1; i < NS; i++) XS[i] = XS[i - 1] + vel(XS[i - 1]) * DT;
    const X = t => { const f = clamp((t - T0) / DT, 0, NS - 1.001), i = Math.floor(f); return XS[i] + (XS[i + 1] - XS[i]) * (f - i); };
    const cs = SC1.cues.map(id => TL.cues[id].t0 - SC1.t0), dur = SC1.t1 - SC1.t0;
    // 对齐：第 1 句开始后不久，蓝车正好开进畅通的一段。先找 X(t) 进入快区的时刻
    let tEnter = 0; for (let t = 0; t < 60; t += 0.02) if (slow(X(t)) > 0.5 && slow(X(t + 0.02)) <= 0.5) { tEnter = t; break; }
    const simT = u => u - ((cs[1] ?? 6) + 0.5) + tEnter, me = u => X(simT(u));
    const laneB = (u, j) => X(simT(u) + j * HW + 0.37) - L;                    // 邻道第 j 辆车的位置
    const laneA = (u, i) => X(simT(u) + i * HW);
    // 统计：从第 1 句起，每帧看一眼邻道的车有没有越过蓝车
    const F0 = Math.round((cs[1] ?? 6) * 30), NF = Math.ceil(dur * 30) + 2, st = { nPass: new Uint16Array(NF), nPassed: new Uint16Array(NF), tPass: new Float32Array(NF), tPassed: new Float32Array(NF) };
    for (let f = 1; f < NF; f++) {
      const u0 = (f - 1) / 30, u1 = f / 30; let a = 0, b = 0;
      if (f > F0) for (let j = -60; j <= 60; j++) { const d0 = laneB(u0, j) - me(u0), d1 = laneB(u1, j) - me(u1); if (d0 > 0 && d1 <= 0) a++; if (d0 < 0 && d1 >= 0) b++; }
      const dv = vel(me(u1)) - vel(me(u1) + L);
      st.nPass[f] = st.nPass[f - 1] + a; st.nPassed[f] = st.nPassed[f - 1] + b;
      st.tPass[f] = st.tPass[f - 1] + (f > F0 && dv > 25 ? 1 / 30 : 0); st.tPassed[f] = st.tPassed[f - 1] + (f > F0 && dv < -25 ? 1 / 30 : 0);
    }
    const XA = 250, XB = 440, YME = 870, RW = 180;

    HERO.lanes = S => {
      const u = S.u, xm = me(u), f = clamp(Math.round(u * 30), 0, NF - 1), a0 = E.out(S.B(0, 0.8));
      const top = S.cover ? -400 : SAFE.y, bot = S.cover ? H + 400 : 1330;
      ctx.save(); ctx.globalAlpha *= a0;
      ctx.beginPath(); ctx.rect(0, top, W, bot - top); ctx.clip();
      // 路面：堵着的一段染红
      fillR({ x: XA - RW / 2 - 14, y: top, w: RW * 2 + 28 + (XB - XA - RW), h: bot - top }, '#10141D', 0);
      for (let y = top; y < bot; y += 16) {
        const x = xm + (YME - y);
        ctx.fillStyle = rgba(HOT, 0.2 * slow(x)); ctx.fillRect(XA - RW / 2, y, RW, 16);
        ctx.fillStyle = rgba(HOT, 0.2 * slow(x + L)); ctx.fillRect(XB - RW / 2, y, RW, 16);
      }
      const mid = (XA + XB) / 2, off = ((xm % 90) + 90) % 90;
      for (let y = top - 90 + off; y < bot; y += 90) fillR({ x: mid - 3, y, w: 6, h: 44 }, 'rgba(241,238,230,0.35)', 3);
      line(XA - RW / 2 - 8, top, XA - RW / 2 - 8, bot, 'rgba(241,238,230,0.5)', 5); line(XB + RW / 2 + 8, top, XB + RW / 2 + 8, bot, 'rgba(241,238,230,0.5)', 5);
      // 车
      for (let j = -40; j <= 40; j++) {
        const yb = YME - (laneB(u, j) - xm); if (yb > top - 80 && yb < bot + 80) car(XB, yb, GREY, { brake: slow(laneB(u, j) + L) > 0.6 ? 0.9 : 0 });
        if (!j) continue;
        const ya = YME - (laneA(u, j) - xm); if (ya > top - 80 && ya < bot + 80) car(XA, ya, '#5A6478', { brake: slow(laneA(u, j)) > 0.6 ? 0.9 : 0 });
      }
      const k1 = S.B(1, 0.6);
      if (k1 > 0) { ctx.strokeStyle = rgba(BLUE, 0.5 + 0.3 * Math.sin(S.t * 5)); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(XA, YME, 66 + 10 * (1 - E.out(k1)), 84, 0, 0, 7); ctx.stroke(); }
      car(XA, YME, BLUE, { glow: true, brake: slow(xm) > 0.6 ? 1 : 0 });
      ctx.restore();
      if (S.cover) return;
      // 右侧：数一数
      const px = 610, pw = 400, kk = E.out(S.B(1, 0.6, 0.3));
      if (kk > 0) {
        const tp = st.tPass[f], td = st.tPassed[f], np = st.nPass[f], nd = st.nPassed[f], scale = 300 / Math.max(12, st.tPassed[NF - 1]);
        const block = (y, label, c, n, t, on) => {
          ctx.save(); ctx.globalAlpha *= kk;
          pill(label, px, y, { size: 36, weight: 800, bg: c, color: COL.bg, h: 62, rad: 12 });
          const wn = txt(String(n), px, y + 150, { size: 124, fam: F.disp, weight: 900, color: on ? c : COL.ink });
          txt('辆', px + wn + 12, y + 150, { size: 40, weight: 800, color: COL.dim });
          fillR({ x: px, y: y + 186, w: 300, h: 26 }, COL.line, 8); fillR({ x: px, y: y + 186, w: Math.max(4, t * scale), h: 26 }, c, 8);
          txt(t.toFixed(1) + ' 秒', px + 312, y + 210, { size: 34, fam: F.mono, weight: 700, color: c });
          ctx.restore();
        };
        const dv = vel(xm) - vel(xm + L);
        block(300, '它超别人', MINT, np, tp, dv > 25);
        block(640, '别人超它', HOT, nd, td, dv < -25);
        const k4 = S.B(4, 0.7);
        if (k4 > 0 && tp + td > 1) {
          const share = Math.round(td / (tp + td) * 100);
          ctx.save(); ctx.translate(px + 150, 1150); ctx.scale(pop(k4), pop(k4));
          const wn = tw(String(share), { size: 150, fam: F.disp, weight: 900 });
          txt(String(share), -wn / 2 - 30, 40, { size: 150, fam: F.disp, weight: 900, color: HOT }); txt('%', wn / 2 - 22, 40, { size: 64, weight: 900, color: HOT });
          txt('的时间在被超', 0, 104, { size: 38, weight: 700, align: 'center' });
          ctx.restore();
        }
      }
      // 路上的两个小标签：堵着 / 畅通
      const k0 = E.out(S.B(0, 0.6, 1.2)) * (1 - E.sm(S.B(3, 0.6)));
      if (k0 > 0) {
        const tag = (lane, x) => { const s = slow(x) > 0.5; pill(s ? '挤' : '散', lane, 300, { size: 34, weight: 900, bg: s ? HOT : MINT, color: COL.bg, align: 'center', h: 58, rad: 29, alpha: k0 }); };
        tag(XA, xm + YME - 300); tag(XB, xm + YME - 300 + L);
      }
    };
  }

  // =====================================================================================
  // bias：只往前看 → 吃亏更扎眼 → 120 人的录像实验
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'bias');
  if (SC2) {
    HERO.bias = S => {
      const pA = (1 - E.sm(S.B(1, 0.5, -0.2))), pB = E.sm(S.B(1, 0.5, 0.1)) * (1 - E.sm(S.B(2, 0.5, -0.2))), pC = E.sm(S.B(2, 0.5, 0.1));
      if (pA > 0.01) {                                         // ---- 只往前看 ----
        ctx.save(); ctx.globalAlpha *= pA * E.out(S.B(0, 0.6));
        const XA = 400, XB = 650, YM = 930, RW = 190;
        fillR({ x: XA - RW / 2 - 12, y: 250, w: XB - XA + RW + 24, h: 1070 }, '#10141D', 16);
        for (let y = 270; y < 1300; y += 90) fillR({ x: (XA + XB) / 2 - 3, y, w: 6, h: 44 }, 'rgba(241,238,230,0.3)', 3);
        // 视野：车头往前的一个扇面
        const g = ctx.createLinearGradient(0, YM, 0, 260); g.addColorStop(0, rgba(MINT, 0.3)); g.addColorStop(1, rgba(MINT, 0.04));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(XA, YM - 50); ctx.lineTo(XA - 330, 260); ctx.lineTo(XA + 560, 260); ctx.closePath(); ctx.fill();
        fillR({ x: XA - RW / 2 - 12, y: YM + 70, w: XB - XA + RW + 24, h: 1320 - YM - 70 }, 'rgba(7,8,12,0.62)', 0);          // 身后：看不见
        const c0 = S.cues[0], q = clamp((S.t - c0.t0) / c0.dur);
        // 超它的那辆：慢慢从身后挪到前面，一直在视野里
        const yo = lerp(1230, 400, E.sm(clamp(q * 1.15)));
        car(XB, yo, HOT, { glow: yo < YM });
        // 被它超的那辆：很快落到身后，变暗
        const yp = lerp(700, 1250, E.out(clamp(q * 3.2 - 0.9)));
        car(XB, yp + 0.001, GREY, { alpha: yp > YM + 60 ? 0.35 : 1 });
        car(XA, YM, BLUE, { glow: true });
        pill('超它的：一直在眼前', CX, 310, { size: 36, weight: 800, bg: HOT, color: COL.bg, align: 'center', h: 64, rad: 12, alpha: E.out(S.F(0, 0.5, 0.5)) });
        pill('被它超的：转眼不见', CX, 1262, { size: 36, weight: 800, bg: '#3A4050', color: COL.ink, align: 'center', h: 64, rad: 12, alpha: E.out(S.F(0, 0.28, 0.5)) });
        ctx.restore();
      }
      if (pB > 0.01) {                                         // ---- 吃亏更扎眼：一架跷跷板 ----
        ctx.save(); ctx.globalAlpha *= pB;
        const cy = 800, tilt = -0.24 * E.back(S.B(1, 0.9, 0.5)), wob = Math.sin(S.t * 2.2) * 0.012;
        ctx.fillStyle = COL.faint; tri(CX, cy + 16, CX - 70, cy + 170, CX + 70, cy + 170);
        ctx.save(); ctx.translate(CX, cy); ctx.rotate(tilt + wob);
        fillR({ x: -400, y: -12, w: 800, h: 24 }, COL.ink, 12);
        ctx.fillStyle = HOT; ctx.shadowColor = HOT; ctx.shadowBlur = 40; ell(-300, -128, 116, 116); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
        txt('被超', -300, -114, { size: 60, weight: 900, color: COL.bg, align: 'center' });
        ctx.fillStyle = MINT; ell(300, -76, 64, 64);
        txt('超车', 300, -62, { size: 36, weight: 900, color: COL.bg, align: 'center' });
        ctx.restore();
        txt('同样一次，分量不一样', CX, 1150, { size: 44, weight: 700, color: COL.dim, align: 'center', alpha: E.out(S.B(1, 0.6, 1.4)) });
        ctx.restore();
      }
      if (pC > 0.01) {                                         // ---- 120 人的录像实验 ----
        ctx.save(); ctx.globalAlpha *= pC;
        const cols = 12, cell = 70, x0 = CX - cols * cell / 2 + cell / 2, y0 = 330, lit = Math.round(84 * E.io(S.B(2, 2.2, 0.8)));
        for (let i = 0; i < 120; i++) {
          const x = x0 + (i % cols) * cell, y = y0 + Math.floor(i / cols) * cell, on = i < lit, a = E.back(clamp((S.t - S.beat(2)) * 3 - i * 0.012));
          ctx.fillStyle = on ? HOT : '#3A4050'; ell(x, y, 22 * clamp(a), 22 * clamp(a));
        }
        const pct = Math.round(lit / 120 * 100), wn = tw(String(pct), { size: 170, fam: F.disp, weight: 900 });
        txt(String(pct), 110, 1200, { size: 170, fam: F.disp, weight: 900, color: HOT }); txt('%', 110 + wn + 8, 1200, { size: 70, weight: 900, color: HOT });
        txt('觉得旁边更快', 110 + wn + 96, 1150, { size: 46, weight: 800 });
        txt('120 人看同一段录像', 110 + wn + 96, 1204, { size: 30, color: COL.dim });
        const k3 = S.B(3, 0.5, 0.2);
        if (k3 > 0) { ctx.save(); ctx.translate(CX, 1282); ctx.scale(pop(k3), pop(k3)); pill('实际：旁边那条略慢', 0, 0, { size: 40, weight: 900, bg: MINT, color: COL.bg, align: 'center', h: 72, rad: 14 }); ctx.restore(); }
        ctx.restore();
      }
    };
  }
})();
