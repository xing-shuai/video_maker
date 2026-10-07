'use strict';
// 等半天的公交为什么一来来两辆：loop（环线上的仿真：一辆晚点 → 滚雪球 → 两车贴在一起）/ fix（加车没用；让快车多停；上后面那辆）
// 风格 pop + 画风 comic：亮底、粗黑边。实心色块会自动得到黑边，这里只管填色。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 900, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, bg, a = 1, size = 38) => pill(s, x, y, { size, weight: 900, bg: bg || COL.panel, border: COL.ink, lw: 4, color: COL.ink, align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const mod1 = x => ((x % 1) + 1) % 1;

  // ---------- 仿真：环线，M 个站，n 辆车。乘客匀速到站，上车要花时间；不许超车。
  const M = 10, V = 1 / 60, LAM = 0.45, BETA = 0.28, DT = 0.05, STEP = 4;
  function sim({ n, T, delayAt = 20, delay = 6, ctrlFrom = Infinity }) {
    const pos = Array.from({ length: n }, (_, i) => i / n + 0.031), stop = new Array(n).fill(-1), wait = new Array(M).fill(LAM * 10), hold = new Array(n).fill(0), out = [];
    const H0 = 1 / n;
    for (let k = 0, t = 0; t < T; k++, t += DT) {
      for (let j = 0; j < M; j++) wait[j] += LAM * DT;
      for (let i = 0; i < n; i++) {
        const gap = mod1(pos[(i + 1) % n] - pos[i]) || 1;
        hold[i] = 0;
        if (i === 1 && t >= delayAt && t < delayAt + delay) continue;                 // 多等了一个红灯
        if (stop[i] >= 0) {
          const j = stop[i]; wait[j] = Math.max(0, wait[j] - DT / BETA);
          if (wait[j] > 0.05) continue;
          if (t >= ctrlFrom && gap < H0 * 0.92) { hold[i] = 1; continue; }             // 离前车太近：多停一会儿
          stop[i] = -1;
        }
        if (gap < 0.014) continue;                                                    // 不超车
        const np = pos[i] + V * DT, j0 = Math.floor(pos[i] * M + 1e-9), j1 = Math.floor(np * M + 1e-9);
        if (j1 !== j0) { pos[i] = mod1(j1 / M); stop[i] = j1 % M; } else pos[i] = mod1(np);
      }
      if (k % STEP === 0) out.push({ pos: pos.slice(), wait: wait.slice(), hold: hold.slice() });
    }
    return out;
  }
  const at = (frames, t) => frames[clamp(Math.round(t / (DT * STEP)), 0, frames.length - 1)];
  const gapOf = (f, i) => mod1(f.pos[(i + 1) % f.pos.length] - f.pos[i]);
  const bunchTime = frames => { for (let k = 200; k < frames.length; k++) if (gapOf(frames[k], 0) < 0.03) return k * DT * STEP; return frames.length * DT * STEP * 0.8; };
  const A = sim({ n: 4, T: 520 }), TB = bunchTime(A);
  const B6 = sim({ n: 6, T: 520 }), TB6 = (() => { for (let k = 200; k < B6.length; k++) for (let i = 0; i < 6; i++) if (gapOf(B6[k], i) < 0.03) return k * DT * STEP; return 400; })();
  const TON = TB * 0.72, C = sim({ n: 4, T: TON + 440, ctrlFrom: TON });

  // ---------- 画环线
  const CX = 540, CY = 610, RX = 370, RY = 290;
  const pt = (u, k = 1) => { const g = u * Math.PI * 2 - Math.PI / 2; return { x: CX + Math.cos(g) * RX * k, y: CY + Math.sin(g) * RY * k, g }; };
  const busCol = (i, n) => i === 1 ? COL.hot : i === 0 ? COL.sun : n > 4 && i > 3 ? COL.violet : COL.accent;
  function drawLoop(f, o = {}) {
    const n = f.pos.length;
    pen(COL.ink, 62); ctx.beginPath(); ctx.ellipse(CX, CY, RX, RY, 0, 0, 7); ctx.stroke();
    pen(COL.panel, 50); ctx.beginPath(); ctx.ellipse(CX, CY, RX, RY, 0, 0, 7); ctx.stroke();
    if (o.arc) { pen(COL.hot, 16, [22, 18]); ctx.beginPath(); const a0 = o.arc[0] * Math.PI * 2 - Math.PI / 2, a1 = a0 + o.arc[1] * Math.PI * 2; ctx.ellipse(CX, CY, RX, RY, 0, a0, a1); ctx.stroke(); ctx.setLineDash([]); }
    for (let j = 0; j < M; j++) {                                   // 站和等车的人
      const p = pt(j / M, 1.19), w = Math.min(12, Math.round(f.wait[j] / 2.2));
      fillPath(COL.ink, () => { ctx.roundRect(p.x - 9, p.y - 9, 18, 18, 4); });
      for (let q = 0; q < w; q++) { const r = pt(j / M + ((q % 3) - 1) * 0.013, 1.3 + Math.floor(q / 3) * 0.075); circ(r.x, r.y, 9, COL.mint); }
    }
    for (let i = 0; i < n; i++) {                                   // 车
      const p = pt(f.pos[i]);
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(Math.atan2(Math.cos(p.g) * RY, -Math.sin(p.g) * RX));
      fillPath(busCol(i, n), () => { ctx.roundRect(-46, -25, 92, 50, 12); });
      fillPath(COL.panel, () => { ctx.roundRect(-34, -15, 26, 30, 5); }); fillPath(COL.panel, () => { ctx.roundRect(0, -15, 26, 30, 5); });
      ctx.restore();
      if (f.hold[i]) { const q = pt(f.pos[i], 0.74); fillPath(COL.ink, () => { ctx.roundRect(q.x - 16, q.y - 18, 11, 36, 3); }); fillPath(COL.ink, () => { ctx.roundRect(q.x + 5, q.y - 18, 11, 36, 3); }); }
    }
  }
  // 下面：每辆车前面的空档
  function gaps(f, a = 1) {
    const n = f.pos.length, y0 = 1040, h = Math.min(54, 250 / n), top = 1290 - n * (h + 12);
    fade(a, () => {
      note('每辆车前面的空档', 90, top - 22, COL.ink, 1, 36, 'left');
      for (let i = 0; i < n; i++) { const g = gapOf(f, i), y = top + i * (h + 12); circ(112, y + h / 2, h * 0.42, busCol(i, n)); fillPath(busCol(i, n), () => { ctx.roundRect(160, y, Math.max(10, g * n * 300), h, 8); }); }
      pen(COL.ink, 4, [10, 10]); ctx.beginPath(); ctx.moveTo(460, top - 4); ctx.lineTo(460, 1290); ctx.stroke(); ctx.setLineDash([]);
    });
  }

  // ======================================================================================= loop
  HERO.loop = S => {
    if (S.cover) { const f = at(A, TB + 4); drawLoop(f, { arc: [f.pos[1], gapOf(f, 1)] }); return; }
    const b = i => S.beat(i), e6 = S.t1;
    const knots = [[S.t0, 0], [b(1), 18], [b(2), 30], [b(6), TB + 2], [e6, TB + 14]];
    let ts = TB; for (let i = 0; i < knots.length - 1; i++) if (S.t >= knots[i][0] && S.t <= knots[i + 1][0]) ts = lerp(knots[i][1], knots[i + 1][1], (S.t - knots[i][0]) / Math.max(0.01, knots[i + 1][0] - knots[i][0]));
    if (S.t < S.t0) ts = 0;
    const f = at(A, ts), k6 = E.out(S.B(6, 0.5));
    drawLoop(f, k6 > 0.3 ? { arc: [f.pos[1], gapOf(f, 1)] } : {});
    gaps(f, E.out(S.B(0, 0.6, 0.6)));
    const p1 = pt(f.pos[1], 0.66), p0 = pt(f.pos[0], 0.66);
    const tag = (i, s, bg, p) => fade(E.out(S.B(i, 0.4)) * (1 - S.B(i + 1, 0.4)), () => chip(s, clamp(p.x, 330, 750), clamp(p.y, 470, 810), bg, 1, 36));
    tag(1, '晚了一点点', COL.hot, p1); tag(2, '人多，上车久', COL.hot, p1); tag(3, '越来越晚', COL.hot, p1); tag(4, '人少，跑得快', COL.sun, p0);
    fade(E.out(S.F(5, 0.7, 0.4)) * (1 - k6), () => chip('贴到一起了', CX, CY, COL.panel, 1, 44));
    fade(k6, () => { const m = pt(f.pos[1] + gapOf(f, 1) / 2, 1.0), w = pt(f.pos[1] + gapOf(f, 1) / 2, 0.6); circ(m.x, m.y, 20, COL.ink); chip('你在这儿', clamp(w.x, 300, 780), clamp(w.y, 480, 800), COL.sun, 1, 44); });
  };

  // ======================================================================================= fix
  HERO.fix = S => {
    const k1 = E.io(S.B(1, 0.6)), k3 = E.io(S.B(3, 0.6));
    fade((1 - k1) * (1 - k3), () => {                                // 加到 6 辆：照样扎堆
      const f = at(B6, lerp(TB6 * 0.35, TB6 + 3, clamp((S.t - S.t0) / Math.max(0.5, S.beat(1) - S.t0 - 0.6))));
      drawLoop(f); gaps(f);
      chip('加到 6 辆', CX, CY - 44, COL.panel, E.out(S.B(0, 0.4)), 40); chip('照样扎堆', CX, CY + 44, COL.hot, E.out(S.F(0, 0.55, 0.4)), 44);
    });
    fade(k1 * (1 - k3), () => {                                      // 让快车多停一会儿
      const f = at(C, lerp(TON - 4, TON + 410, clamp((S.t - S.beat(1)) / Math.max(0.5, S.beat(3) - S.beat(1)))));
      drawLoop(f); gaps(f);
      chip('太近了：多停一会儿', CX, CY - 44, COL.sun, 1, 38); chip('间隔拉匀', CX, CY + 48, COL.mint, E.out(S.F(2, 0.5, 0.4)), 42);
    });
    fade(k3, () => {                                                 // 两辆一起来：上后面那辆
      const side = (x, y, c, heads) => { fillPath(c, () => { ctx.roundRect(x, y, 420, 230, 30); }); for (let i = 0; i < 3; i++) fillPath(COL.panel, () => { ctx.roundRect(x + 26 + i * 130, y + 30, 106, 96, 12); }); for (let i = 0; i < heads; i++) circ(x + 48 + (i % 9) * 40, y + 62 + Math.floor(i / 9) * 44, 15, COL.ink); circ(x + 90, y + 232, 34, COL.ink); circ(x + 330, y + 232, 34, COL.ink); };
      side(560, 420, COL.hot, 18); side(100, 420, COL.sun, 3);
      note('前车：挤', 770, 380, COL.ink, 1, 42); note('后车：空', 310, 380, COL.ink, 1, 42);
      arrow(310, 900, 310, 740, COL.ink, 12, 1, 34); chip('上这辆', 310, 960, COL.sun, E.back(clamp(S.B(3, 0.4, 0.5))), 56);
    });
  };
})();
