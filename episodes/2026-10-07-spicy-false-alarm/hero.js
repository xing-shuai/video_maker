'use strict';
// 吃辣为什么上瘾：alarm（舌头上测烫的开关被辣椒素撬开）/ bird（辣椒在挑谁来吃它）/ hooked（良性自虐：警报是真的，伤害是零）
// 风格 dusk + 画风 flat：晚霞底，颜色只用 COL。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, c, a = 1, size = 36) => pill(s, x, y, { size, weight: 800, bg: rgba(COL.bg, 0.88), border: c || COL.accent, lw: 3, color: COL.ink, align: 'center', h: size * 1.8, padX: size * 0.7, alpha: a });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const path = (pts, c, lw, dash) => { if (pts.length < 2) return; pen(c, lw, dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const at = (x, y, s, rot, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s, s); fn(); ctx.restore(); };

  // 一只辣椒：尖在 (6, 62)，蒂在上
  const chili = (x, y, s, rot, c) => at(x, y, s, rot, () => {
    fillPath(c || '#F0413A', () => { ctx.moveTo(-22, -38); ctx.bezierCurveTo(-36, 0, -18, 44, 6, 62); ctx.bezierCurveTo(16, 40, 28, 0, 22, -38); });
    fillPath(COL.mint, () => { ctx.roundRect(-26, -48, 52, 16, 8); });
    fillPath(COL.mint, () => { ctx.roundRect(-6, -70, 12, 26, 6); });
  });
  // 一道闸门：两扇门往两边滑开；左门顶上是“锁孔”——cup 卡得进辣椒尖，flat 是一块实心的挡板
  const gate = (cx, cy, s, open, c, socket) => {
    const dw = 100 * s, dh = 116 * s, sl = open * 62 * s;
    fillPath(c, () => { ctx.roundRect(cx - dw - sl, cy - dh / 2, dw, dh, 14 * s); });
    fillPath(c, () => { ctx.roundRect(cx + sl, cy - dh / 2, dw, dh, 14 * s); });
    const sx = cx - dw / 2 - sl, sy = cy - dh / 2;
    if (socket === 'cup') {
      fillPath(c, () => { ctx.roundRect(sx - 34 * s, sy - 40 * s, 16 * s, 46 * s, 6 * s); });
      fillPath(c, () => { ctx.roundRect(sx + 18 * s, sy - 40 * s, 16 * s, 46 * s, 6 * s); });
    } else if (socket === 'flat') {
      fillPath(c, () => { ctx.roundRect(sx - 34 * s, sy - 30 * s, 68 * s, 36 * s, 8 * s); });
    }
    return { sx, sy };
  };
  // 一张脸：heat 0–1 越来越红；alarm 时张嘴
  const face = (x, y, r, heat, alarm, t, sweat) => {
    circ(x, y, r, mix(COL.sun, COL.hot, clamp(heat) * 0.8));
    const ey = y - r * 0.18, ex = r * 0.36;
    if (alarm > 0.5) { path([[x - ex - r * 0.1, ey - r * 0.08], [x - ex + r * 0.1, ey + r * 0.04]], COL.bg, r * 0.07); path([[x + ex + r * 0.1, ey - r * 0.08], [x + ex - r * 0.1, ey + r * 0.04]], COL.bg, r * 0.07); }
    else { circ(x - ex, ey, r * 0.085, COL.bg); circ(x + ex, ey, r * 0.085, COL.bg); }
    if (alarm > 0.5) { ctx.fillStyle = COL.bg; ell(x, y + r * 0.38, r * 0.2, r * (0.18 + 0.05 * Math.sin(t * 14))); }
    else { pen(COL.bg, r * 0.07); ctx.beginPath(); ctx.arc(x, y + r * 0.18, r * 0.36, 0.5, Math.PI - 0.5); ctx.stroke(); }
    if (sweat > 0.01) fade(sweat, () => {
      for (let i = 0; i < 6; i++) {
        const w = (t * 0.8 + i / 6) % 1, side = i % 2 ? 1 : -1, dx = side * r * (0.72 + 0.16 * h1(i + 3)), dy = lerp(-r * 0.5, r * 0.75, w);
        fade(Math.sin(w * Math.PI), () => at(x + dx, y + dy, r / 170, 0, () => fillPath(COL.blue, () => { ctx.moveTo(0, -22); ctx.bezierCurveTo(16, 2, 14, 20, 0, 20); ctx.bezierCurveTo(-14, 20, -16, 2, 0, -22); })));
      }
      // 眼泪
      for (let i = 0; i < 2; i++) { const w = (t * 1.1 + i * 0.5) % 1, sx = i ? ex : -ex; fade(1 - w, () => circ(x + sx, ey + r * 0.14 + w * r * 0.5, r * 0.05, COL.blue)); }
    });
  };

  // ======================================================================================= alarm：舌头上的警报
  const R1 = mulberry(7), ION = Array.from({ length: 16 }, () => ({ x: 400 + R1() * 520, y: 330 + R1() * 170, ph: R1() }));
  HERO.alarm = S => {
    const cv = !!S.cover, GX = 640, GY = 600;
    const k0 = E.out(S.B(0, 0.6)), heatUp = E.io(S.F(1, 0.05, 1.3)) * (1 - E.io(S.B(2, 0.7)));
    const o1 = E.io(S.F(1, 0.45, 0.5)) * (1 - E.io(S.B(2, 0.5))), fly = E.io(S.F(2, 0.12, 0.9)), o2 = E.back(S.F(2, 0.55, 0.45));
    const open = clamp(Math.max(o1, o2), 0, 1.08), alarm = clamp(open), k3 = E.out(S.B(3, 0.5)), k4 = E.out(S.B(4, 0.6));
    const T = 37 + 6.4 * heatUp;
    fade(k0, () => {
      // 膜：上面是嘴里，下面是神经里
      fillPath(rgba(COL.accent2, 0.5), () => { ctx.roundRect(250, GY - 44, GX - 100 - 250, 88, 30); });
      fillPath(rgba(COL.accent2, 0.5), () => { ctx.roundRect(GX + 100, GY - 44, 1010 - GX - 100, 88, 30); });
      if (!cv) { note('嘴里', 1000, GY - 84, COL.dim, 1, 34, 'right'); note('神经里', 1000, GY + 104, COL.dim, 1, 34, 'right'); }
      // 进不去 / 涌进去的带电粒子
      ION.forEach((p, i) => {
        const w = (S.t * 0.9 + p.ph) % 1, bx = p.x + Math.sin(S.t * 2 + i) * 8, by = p.y + Math.cos(S.t * 2.4 + i * 2) * 8;
        const fx = lerp(bx, GX, clamp(w * 1.6)), fy = lerp(by, GY + 190, w), a = alarm > 0.5 ? (1 - w * 0.9) : 1;
        fade(a, () => circ(lerp(bx, fx, alarm), lerp(by, fy, alarm), 13, COL.sun));
      });
      const g = gate(GX, GY, 1, open, alarm > 0.5 ? COL.hot : COL.accent, 'cup');
      if (!cv) fade(1 - E.out(S.B(1, 0.4)), () => chip('测烫的开关', GX, GY - 190, COL.accent, 1, 38));
      // 辣椒素飞来，尖卡进锁孔
      if (fly > 0.01) {
        const cx = lerp(1010, g.sx - 6, fly), cy = lerp(290, g.sy - 76, fly) - Math.sin(fly * Math.PI) * 60;
        chili(cx, cy, 1.15, lerp(0.9, 0, fly) + (o2 > 0.2 && o2 < 1 ? Math.sin(S.t * 30) * 0.05 : 0));
        if (!cv) fade(fly * (1 - k4), () => chip('辣椒素', cx + 150, cy - 30, COL.hot, 1, 36));
      }
      // 温度计（封面上不画）
      if (!cv) {
      const tx = 150, ty = 320, th = 420, lvl = clamp((T - 30) / 16);
        fillPath(rgba(COL.ink, 0.22), () => { ctx.roundRect(tx - 24, ty, 48, th, 24); });
        fillPath(heatUp > 0.5 ? COL.hot : COL.mint, () => { ctx.roundRect(tx - 12, ty + th - 14 - (th - 40) * lvl, 24, (th - 40) * lvl + 14, 12); });
        circ(tx, ty + th + 26, 44, heatUp > 0.5 ? COL.hot : COL.mint);
        const pulse = k3 * (1 - k4) * (0.5 + 0.5 * Math.sin(S.t * 6));
        if (pulse > 0.02) { pen(rgba(COL.mint, 0.9), 6); ctx.beginPath(); ctx.arc(tx + 6, ty + th + 150, 96 + pulse * 10, 0, 7); ctx.stroke(); }
        big(Math.round(T) + '℃', tx + 6, ty + th + 176, heatUp > 0.5 ? COL.hot : COL.ink, 1, 70);
      }
      // 神经：从开关通到大脑（脸）
      const FX = 600, FY = 1090, FR = 165;
      path([[GX, GY + 70], [GX, GY + 230], [FX + 30, FY - FR + 6]], rgba(COL.ink, 0.5), 8);
      if (alarm > 0.5) for (let i = 0; i < 4; i++) {
        const w = (S.t * 1.5 + i / 4) % 1, yy = lerp(GY + 80, FY - FR, w);
        circ(lerp(GX, FX + 30, clamp((w - 0.55) / 0.45)), yy, 15, COL.hot);
      }
      face(FX, FY, FR, alarm, alarm, S.t, k4);
      if (alarm > 0.5) at(FX + 250, FY - 150, 1 + 0.08 * Math.sin(S.t * 12), 0.12, () => pill('烫！', 0, 0, { size: 64, weight: 900, bg: COL.hot, color: COL.on, align: 'center', h: 110, padX: 34 }));
      if (!cv) {
        fade(k3 * (1 - k4), () => chip('嘴里没变热', 250, 1010, COL.mint, 1, 36));
        fade(k4, () => chip('出汗 · 脸红 · 流泪', 270, 1010, COL.blue, 1, 36));
      }
    });
  };

  // ======================================================================================= bird：辣椒的算盘
  const mouse = (x, y, s, dir, red) => at(x, y, s, 0, () => {
    ctx.scale(dir, 1);
    const c = mix(COL.dim, COL.hot, red);
    path([[-78, 4], [-130, -6], [-160, 14]], c, 9);
    ctx.fillStyle = c; ell(0, 0, 84, 50); ell(70, -18, 44, 36);
    circ(58, -58, 24, c); circ(104, -10, 9, COL.hot); circ(80, -26, 7, COL.bg);
  });
  const bird = (x, y, s, dir, flap, peck) => at(x, y, s, 0, () => {
    ctx.scale(dir, 1);
    fillPath(COL.blue, () => { ctx.moveTo(-60, -6); ctx.lineTo(-128, -30); ctx.lineTo(-118, 16); });
    ctx.fillStyle = COL.blue; ell(0, 0, 72, 50);
    ctx.save(); ctx.translate(52, -40); ctx.rotate(peck * 0.7);
    circ(0, 0, 36, COL.blue); fillPath(COL.sun, () => { ctx.moveTo(30, -10); ctx.lineTo(72, 4); ctx.lineTo(30, 16); }); circ(10, -8, 7, COL.bg);
    ctx.restore();
    fillPath(COL.accent2, () => { ctx.moveTo(-34, -8); ctx.lineTo(30, -8); ctx.lineTo(-10, -8 - 84 * flap); });
  });
  HERO.bird = S => {
    const GR = 850, PX = 400, t = S.t;
    const k0 = E.out(S.B(0, 0.7)), k1 = E.out(S.B(1, 0.5)), k2 = E.out(S.B(2, 0.5)), k3 = E.io(S.B(3, 2.6));
    // 地面和辣椒
    path([[70, GR], [1010, GR]], rgba(COL.ink, 0.55), 6);
    fade(k0, () => {
      const top = lerp(GR, 470, k0);
      path([[PX, GR], [PX - 10, (GR + top) / 2], [PX, top]], COL.mint, 14);
      [[-1, 0.3], [1, 0.45], [-1, 0.7], [1, 0.85]].forEach(([sd, f]) => { const yy = lerp(GR, top, f); fillPath(COL.mint, () => { ctx.ellipse(PX + sd * 62, yy - 12, 60, 22, sd * -0.5, 0, 7); }); });
      [[-96, 0.52, 0.3], [84, 0.62, -0.25], [-30, 0.98, 0.1]].forEach(([dx, f, r], i) => chili(PX + dx, lerp(GR, top, f) + 70 + Math.sin(t * 2 + i) * 3, 1.05 * k0, r));
    });
    fade(E.out(S.F(0, 0.45, 0.5)) * (1 - k1), () => chip('它在挑：谁来吃？', 740, 520, COL.hot, 1, 40));
    // 老鼠：过来咬一口，被辣跑
    const bite = S.F(1, 0.5, 0.25), run = E.in(S.F(1, 0.62, 1.1)), inn = E.out(S.B(1, 0.9));
    if (S.t >= S.beat(1) && run < 1) {
      const mx = lerp(-140, 215, inn) - run * 520, hop = bite > 0 && run < 0.15 ? Math.abs(Math.sin(t * 16)) * 26 : Math.abs(Math.sin(t * 12)) * 8 * (inn < 1 || run > 0 ? 1 : 0);
      mouse(mx, GR - 52 - hop, 1, run > 0.02 ? -1 : 1, clamp(bite));
      fade(clamp(bite) * (1 - run), () => at(mx + 40, GR - 210, 1 + 0.08 * Math.sin(t * 14), -0.1, () => pill('辣！', 0, 0, { size: 54, weight: 900, bg: COL.hot, color: COL.on, align: 'center', h: 92, padX: 28 })));
    }
    // 鸟：飞来啄，再带着种子飞走
    if (S.t >= S.beat(2)) {
      const land = E.out(S.B(2, 1.0)), bx0 = lerp(1160, 560, land), by0 = lerp(300, 560, land) - Math.sin(land * Math.PI) * 60;
      const bx = lerp(bx0, 1180, k3), by = by0 - Math.sin(k3 * Math.PI) * 190 - k3 * 120;
      const flying = land < 1 || k3 > 0.01, peck = flying ? 0 : Math.max(0, Math.sin(t * 7));
      bird(bx, by, 1.05, k3 > 0.01 ? 1 : -1, flying ? Math.abs(Math.sin(t * 13)) : 0.15, peck);
      // 落下的种子，落地发芽
      [0.34, 0.52, 0.7].forEach((f, i) => {
        if (k3 < f) return;
        const sx = lerp(bx0, 1180, f), sy0 = by0 - Math.sin(f * Math.PI) * 190 - f * 120, d = clamp((k3 - f) / 0.2), sy = lerp(sy0, GR - 8, E.in(d));
        circ(sx, sy, 10, COL.sun);
        const g = E.out(clamp((k3 - f - 0.2) / 0.12));
        if (g > 0) { path([[sx, GR - 8], [sx, GR - 8 - 64 * g]], COL.mint, 9); fillPath(COL.mint, () => { ctx.ellipse(sx + 20 * g, GR - 66 * g, 24 * g, 11 * g, -0.5, 0, 7); }); }
      });
      fade(E.out(S.F(3, 0.7, 0.5)), () => chip('整粒带到远处', 800, GR - 170, COL.mint, 1, 36));
    }
    // 下半：两种动物的开关
    const card1 = { x: 70, y: 905, w: 455, h: 400 }, card2 = { x: 555, y: 905, w: 455, h: 400 };
    const panelOf = (r, name, on, fits, col, verdict) => {
      card(r, { rad: 28 });
      note(name, r.x + r.w / 2, r.y + 58, COL.ink, 1, 40);
      const cx = r.x + r.w / 2 + 20, cy = r.y + 265;
      if (on <= 0.01) { big('?', cx - 20, cy + 30, COL.dim, 1, 130); return; }
      const dock = E.io(clamp(on * 2)), op = fits ? E.back(clamp(on * 2 - 1)) : 0;
      fillPath(rgba(COL.accent2, 0.5), () => { ctx.roundRect(r.x + 24, cy - 26, cx - 80 - r.x - 24, 52, 20); });
      fillPath(rgba(COL.accent2, 0.5), () => { ctx.roundRect(cx + 80, cy - 26, r.x + r.w - 24 - cx - 80, 52, 20); });
      const g = gate(cx, cy, 0.8, op, fits && op > 0.5 ? COL.hot : col, fits ? 'cup' : 'flat');
      const bounce = fits ? 0 : Math.abs(Math.sin(t * 5)) * 26 * (dock >= 1 ? 1 : 0);
      chili(g.sx - 4, lerp(r.y + 60, g.sy - (fits ? 58 : 84), dock) - bounce, 0.86, fits ? 0 : 0.25);
      fade(clamp(on * 2 - 1), () => chip(verdict, r.x + r.w / 2, r.y + r.h - 46, fits ? COL.hot : COL.mint, 1, 34));
    };
    fade(k0, () => {
      panelOf(card1, '老鼠的开关', S.t >= S.beat(1) ? clamp((S.t - S.beat(1) - 0.4) / 2) : 0, true, COL.accent, '卡得进：辣');
      panelOf(card2, '鸟的开关', S.t >= S.beat(2) ? clamp((S.t - S.beat(2) - 0.6) / 2) : 0, false, COL.blue, '卡不进：不辣');
    });
  };

  // ======================================================================================= hooked：只有人反着来
  const TRK = u => { const x = lerp(60, 1020, u); return [x, 600 - 150 * Math.sin(u * Math.PI * 3 - 0.4) - 70 * Math.sin(u * Math.PI)]; };
  const dial = (x, y, r, v, c, label, a) => fade(a, () => {
    pen(rgba(COL.ink, 0.3), 26); ctx.beginPath(); ctx.arc(x, y, r, Math.PI, 0); ctx.stroke();
    if (v > 0.01) { pen(c, 26); ctx.beginPath(); ctx.arc(x, y, r, Math.PI, Math.PI + Math.PI * clamp(v)); ctx.stroke(); }
    const an = Math.PI + Math.PI * clamp(v);
    path([[x, y], [x + Math.cos(an) * (r - 34), y + Math.sin(an) * (r - 34)]], COL.ink, 10); circ(x, y, 18, COL.ink);
    note(label, x, y + 74, COL.ink, 1, 38);
  });
  HERO.hooked = S => {
    const t = S.t, k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.6)), k2 = E.io(S.B(2, 0.8));
    // 上半：一个人越辣越吃 → 过山车
    fade(k0 * (1 - k2), () => {
      const FX = 480, FY = 560;
      face(FX, FY, 190, 0.75, 0, t, 1);
      for (let i = 0; i < 3; i++) {
        const w = (t * 0.55 + i / 3) % 1, x = lerp(1040, FX + 90, E.in(w)), y = lerp(330, FY + 60, w) - Math.sin(w * Math.PI) * 120;
        fade(1 - clamp((w - 0.85) / 0.15), () => chili(x, y, 1.1 * (1 - 0.4 * w), 1.1 + w * 3));
      }
      fade(E.out(S.F(0, 0.6, 0.5)), () => chip('只有人，越辣越吃', 540, 850, COL.hot, 1, 40));
    });
    fade(k2, () => {
      const pts = []; for (let i = 0; i <= 60; i++) pts.push(TRK(i / 60));
      for (let i = 0; i <= 60; i += 6) path([pts[i], [pts[i][0], 860]], rgba(COL.ink, 0.25), 5);
      path(pts, COL.accent, 12);
      path([[70, 860], [1010, 860]], rgba(COL.ink, 0.5), 6);
      const u = (t * 0.16 + 0.2) % 1, p = TRK(u), q = TRK(Math.min(1, u + 0.01)), an = Math.atan2(q[1] - p[1], q[0] - p[0]);
      at(p[0], p[1], 1, an, () => { fillPath(COL.hot, () => { ctx.roundRect(-64, -52, 128, 46, 14); }); face(0, -92, 48, 0.5, an > 0.15 ? 1 : 0, t, 0); });
    });
    // 下半：两块表
    const u2 = (t * 0.16 + 0.2) % 1, sw = S.t >= S.beat(2) ? 0.78 + 0.2 * Math.sin(u2 * Math.PI * 6) : 0.9 + 0.06 * Math.sin(t * 9);
    dial(300, 1150, 150, k1 * sw, COL.hot, '身体的警报', k1);
    dial(780, 1150, 150, 0.02, COL.mint, '真正的伤害', E.out(S.F(1, 0.6, 0.6)));
    fade(E.out(S.F(1, 0.75, 0.5)), () => big('0', 780, 965, COL.mint, 1, 100));
  };
})();
