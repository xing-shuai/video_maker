'use strict';
// 防晒分子为什么吸收得了紫外线 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 blueprint + 画风 flat。
// 续集（上一期 2026-11-02-sunscreen-absorb 演了“紫外线被分子吸收、变成一点热”），这期只答：为什么偏偏是它吸收得了。
// 全片围着一组对比：同一束紫外线，水分子放它过去，防晒分子把它吸收。
// 开场：手背上一团防晒霜，放大镜里一个水分子、一个防晒分子；一束紫外线穿过水分子，下一束撞上防晒分子，一闪就没了，冒出一点热。
// level（能级差）：左列水、右列防晒分子，各自下面一架能级“台阶”。电子接住光子跳上去 → 光子能量要和能级差对得上
//   → 水的台阶太高，紫外线够不着，穿过去 → 防晒分子单双键交替（共轭）→ 电子在整段上跑开，台阶矮，正好是紫外线 → 落回、冒热、接下一个。
// chain（共轭链的长度）：上面一条锯齿链变长，下面一条光谱上的吸收标记往长波挪 → 11 个双键：胡萝卜素，吸收蓝光，实拍胡萝卜
//   → 缩回防晒剂的长度：只吸收紫外线，可见光全过去，几乎无色 → 阿伏苯宗吸收多了裂开；配上奥克立林，能量被接走，它稳住了。
// 拟人只留两处（“一口吞了”“空出手来”），画面不画脸。
(() => {
  const UV = '#B48CFF', UVD = '#7A4FE0', HEAT = '#FFB067', ORANGE = '#FF8A2A', SKIN = '#F2C29B', SKIN_DK = '#D99F74', SLEEVE = '#3E7C9C', CREAM = '#FBFBF7',
    O_COL = '#FF8E7A', H_COL = '#F3F0E6', BLUE = '#6FA8FF';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  let T = 0;

  // ---------- 光子：一段带箭头的波浪，从 (x0,y0) 飞向 (x1,y1)，p 是飞到了哪儿 ----------
  function photon(x0, y0, x1, y1, p, a = 1, lw = 8, len = 140, col = UV, wl = 0.11) {
    if (p <= 0 || a <= 0.01) return;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const hx = x0 + dx * p, hy = y0 + dy * p, l = Math.min(len, L * p);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) { const s = l * i / 30, amp = lw * 1.8 * Math.sin(Math.PI * i / 30), w = Math.sin(s * wl + T * 9) * amp;
      const x = hx - ux * (s + lw) + nx * w, y = hy - uy * (s + lw) + ny * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const hs = lw * 2.4; ctx.beginPath(); ctx.moveTo(hx + ux * hs * 0.6, hy + uy * hs * 0.6); ctx.lineTo(hx - ux * hs + nx * hs * 0.8, hy - uy * hs + ny * hs * 0.8); ctx.lineTo(hx - ux * hs - nx * hs * 0.8, hy - uy * hs - ny * hs * 0.8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  function heat(x, y, k, s = 1) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= Math.sin(k * Math.PI); ctx.strokeStyle = HEAT; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    for (let j = -1; j <= 1; j++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const yy = y - k * 90 * s - i * 7 * s; ctx.lineTo(x + j * 24 * s + Math.sin(i * 0.9 + k * 8 + j) * 9 * s, yy); } ctx.stroke(); }
    ctx.restore();
  }
  function flash(x, y, k, col, r = 46) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= (1 - k); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r0 = r * (0.3 + k * 0.6), r1 = r * (0.7 + k); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
  }
  function check(x, y, k, col = COL.mint, s = 1) {
    if (k <= 0.01) return;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 10 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); const p = clamp(k * 1.3); ctx.moveTo(x - 30 * s, y);
    if (p < 0.4) ctx.lineTo(x - 30 * s + 22 * s * p / 0.4, y + 22 * s * p / 0.4); else { ctx.lineTo(x - 8 * s, y + 22 * s); ctx.lineTo(x - 8 * s + 44 * s * (p - 0.4) / 0.6, y + 22 * s - 50 * s * (p - 0.4) / 0.6); }
    ctx.stroke(); ctx.restore();
  }

  // ---------- 分子 ----------
  // 水：一个氧（大圆）两个氢（小圆），V 形
  function water(x, y, s = 1, a = 1) {
    fade(a, () => {
      const hA = [[-0.85, 0.62], [0.85, 0.62]];
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
      hA.forEach(([dx, dy]) => line(x, y, x + dx * 62 * s, y + dy * 62 * s, COL.ink, 6 * s));
      hA.forEach(([dx, dy]) => { ctx.fillStyle = H_COL; ell(x + dx * 70 * s, y + dy * 70 * s, 24 * s, 24 * s); });
      ctx.fillStyle = O_COL; ell(x, y, 40 * s, 40 * s);
      txt('O', x, y + 2 * s, { size: 36 * s, weight: 900, color: COL.on, align: 'center', base: 'middle', fam: F.disp });
    });
  }
  // 一段共轭骨架：从 (x0, y0) 起向右的锯齿，n 根键，单双交替（偶数是双键）。hl 0..1：整段点亮；wave：一道亮光沿链跑到哪（0..1，<0 不画）
  // 返回每个原子的坐标
  function skeleton(x0, y0, n, L, col, o = {}) {
    const pts = []; for (let i = 0; i <= n; i++) pts.push({ x: x0 + i * L * 0.87, y: y0 + (i % 2 ? -L * 0.5 : 0) });
    const lw = o.lw || 7;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[i + 1], dbl = (i + (o.odd ? 1 : 0)) % 2 === 0;
      const lit = o.wave >= 0 ? Math.max(0, 1 - Math.abs(o.wave * n - (i + 0.5)) / 1.2) : 0, tt = clamp((o.hl || 0) * 0.6 + lit), c = tt > 0.001 ? mix(col, o.lit || COL.sun, tt) : col;
      line(a.x, a.y, b.x, b.y, c, lw);
      if (dbl) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), nx = -dy / d * 13, ny = dx / d * 13, sg = (i % 2 ? -1 : 1);
        line(a.x + dx * 0.16 + nx * sg, a.y + dy * 0.16 + ny * sg, b.x - dx * 0.16 + nx * sg, b.y - dy * 0.16 + ny * sg, c, lw * 0.8); }
    }
    return pts;
  }
  // 一个苯环（六边形，三根内侧双键），(x, y) 中心，r 半径
  function ring(x, y, r, col, hl = 0, lw = 7) {
    const c = hl > 0.001 ? mix(col, COL.sun, clamp(hl * 0.6)) : col;
    const P = []; for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3; P.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }); }
    for (let i = 0; i < 6; i++) { const a = P[i], b = P[(i + 1) % 6]; line(a.x, a.y, b.x, b.y, c, lw);
      if (i % 2 === 0) { const ix = x + (a.x - x) * 0.74, iy = y + (a.y - y) * 0.74, jx = x + (b.x - x) * 0.74, jy = y + (b.y - y) * 0.74; line(ix + (jx - ix) * 0.12, iy + (jy - iy) * 0.12, jx - (jx - ix) * 0.12, jy - (jy - iy) * 0.12, c, lw * 0.8); } }
    return P;
  }
  // 防晒分子（示意，像阿伏苯宗：两个苯环中间一段共轭链），中心 (cx, cy)，宽约 420*s。ex：被激发（发紫光晕）；hl：骨架点亮；cloud：电子云沿整段铺开 0..1
  function filterMol(cx, cy, s = 1, o = {}) {
    const r = 46 * s, L = 62 * s, n = 3, chainW = n * L * 0.87, x0 = cx - chainW / 2, y0 = cy + L * 0.25;
    if ((o.ex || 0) > 0.02) { ctx.save(); ctx.globalAlpha *= o.ex * 0.35; ctx.fillStyle = UV; ctx.beginPath(); ctx.ellipse(cx, cy, 230 * s, 110 * s, 0, 0, 7); ctx.fill(); ctx.restore(); }
    if ((o.cloud || 0) > 0.02) { ctx.save(); ctx.globalAlpha *= 0.28 * o.cloud; ctx.fillStyle = COL.sun;
      const w = lerp(40, 290, E.io(o.cloud)) * s; ctx.beginPath(); ctx.ellipse(cx + (o.cloudX || 0) * s, cy + 6 * s, w, 70 * s, 0, 0, 7); ctx.fill(); ctx.restore(); }
    const col = o.col || COL.ink, sk = o.broken || 0;
    ctx.save(); ctx.translate(-sk * 40 * s, sk * 18 * s); ctx.rotate(-sk * 0.12);
    ring(x0 - r * 0.87 - 4 * s, y0 - L * 0.2, r, col, o.hl, 7 * s);
    ctx.restore();
    const pts = skeleton(x0, y0, n, L, col, { hl: o.hl, wave: o.wave ?? -1, lw: 7 * s });
    ctx.save(); ctx.translate(sk * 50 * s, -sk * 10 * s); ctx.rotate(sk * 0.14);
    ring(pts[n].x + r * 0.87 + 4 * s, pts[n].y + L * 0.2 - L * 0.5, r, col, o.hl, 7 * s);
    ctx.restore();
    return { left: x0 - r * 1.9, right: pts[n].x + r * 1.9 };
  }

  // ---------- 能级台阶：两条横线（下面的是电子待的地方，上面的是它要跳上去的地方），gap 是能级差（像素）----------
  // e：电子在哪（0 下，1 上），bracket：标“能级差”的进度
  function ladder(cx, yLow, gap, w, o = {}) {
    const yHi = yLow - gap, col = o.col || COL.ink;
    line(cx - w / 2, yLow, cx + w / 2, yLow, col, 7); line(cx - w / 2, yHi, cx + w / 2, yHi, col, 7);
    if ((o.bracket || 0) > 0.01) fade(o.bracket, () => {
      const bx = cx - w / 2 - 34; line(bx, yLow, bx, yHi, o.bcol || COL.sun, 5); line(bx - 12, yLow, bx + 12, yLow, o.bcol || COL.sun, 5); line(bx - 12, yHi, bx + 12, yHi, o.bcol || COL.sun, 5);
    });
    const e = o.e || 0, ey = lerp(yLow, yHi, e) - 22;
    if (o.eAlpha !== 0) { ctx.save(); ctx.globalAlpha *= (o.eAlpha ?? 1); ctx.fillStyle = COL.sun; ell(cx + (o.ex || 0), ey, 20, 20); ctx.fillStyle = '#FFFFFF'; ell(cx + (o.ex || 0) - 6, ey - 6, 6, 6); ctx.restore(); }
    return { yHi, ey };
  }
  // 光子能量画成一根竖直的紫箭头：从 yLow 往上长 h（和台阶并排，用来比高低）
  function energyBar(x, yLow, h, k, col = UV) {
    if (k <= 0.01) return;
    const y1 = yLow - h * E.out(clamp(k));
    arrow(x, yLow, x, y1, col, 10, 1, 26);
  }

  // ======================================================================================= moment：手背上的一团防晒霜，放大镜里两个分子
  const HAND = { cx: 470, cy: 1020, s: 5.2, rot: 0.22 };
  const toS = (ax, ay, h = HAND) => { const x = (ax - 50) * h.s, y = (ay - 87) * h.s, c = Math.cos(h.rot), s = Math.sin(h.rot); return { x: h.cx + x * c - y * s, y: h.cy + x * s + y * c }; };
  function backdrop() {
    const g = ctx.createLinearGradient(0, 0, 0, 1340); g.addColorStop(0, '#8FC6E8'); g.addColorStop(1, '#E7F2F6'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 秋天的山和几棵黄了的树
    ctx.fillStyle = '#C9A15A'; ctx.beginPath(); ctx.moveTo(0, 980); ctx.lineTo(260, 840); ctx.lineTo(520, 960); ctx.lineTo(780, 820); ctx.lineTo(W, 940); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    [[150, 900, 70, '#E8A23A'], [330, 930, 56, '#D9762E'], [900, 890, 64, '#E8B23A']].forEach(([x, y, r, c]) => { ctx.fillStyle = '#6B4A2A'; ctx.fillRect(x - 7, y, 14, 90); ctx.fillStyle = c; ell(x, y, r, r * 1.1); });
    ctx.fillStyle = '#FFE08A'; ell(880, 380, 70, 70);
  }
  function tube(x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-66, -140); ctx.lineTo(66, -140); ctx.lineTo(52, 120); ctx.lineTo(-52, 120); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#B8C8D6'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = ORANGE; rr({ x: -38, y: 120, w: 76, h: 56 }, 12); ctx.fill();
    ctx.fillStyle = '#FFC233'; ell(0, -40, 32, 32);
    ctx.restore();
  }
  function carrot(x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    ctx.strokeStyle = '#4E9A3E'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    [[-0.5, -70], [0, -84], [0.5, -70]].forEach(([dx, h]) => { ctx.beginPath(); ctx.moveTo(0, -60); ctx.quadraticCurveTo(dx * 40, -60 + h * 0.5, dx * 60, -60 + h); ctx.stroke(); });
    ctx.fillStyle = ORANGE; ctx.beginPath(); ctx.moveTo(-36, -60); ctx.quadraticCurveTo(0, -78, 36, -60); ctx.lineTo(4, 190); ctx.lineTo(-4, 190); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#C8601C'; ctx.lineWidth = 4; [[-20, -10, 10, -12], [8, 40, 22, 38], [-14, 90, 0, 88]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); });
    ctx.restore();
  }
  function hand(h, spread) {
    ctx.save(); ctx.translate(h.cx, h.cy); ctx.rotate(h.rot); ctx.scale(h.s, h.s); ctx.translate(-50, -87);
    ctx.fillStyle = SLEEVE; rr({ x: 22, y: 112, w: 56, h: 300 }, 10); ctx.fill();
    ART.hand.draw({ skin: SKIN, skinDk: SKIN_DK, sleeve: SLEEVE });
    // 手背上一团防晒霜；spread 时抹开成一片薄薄的白
    if (spread > 0.01) { ctx.save(); ctx.globalAlpha *= 0.55 * spread; ctx.fillStyle = CREAM; rr({ x: 24, y: 60, w: 52, h: 54 }, 12); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.translate(50, 86); ctx.scale(1 + spread * 0.6, 1 - spread * 0.85);
    ctx.fillStyle = CREAM; ctx.beginPath(); ctx.moveTo(-14, 6); ctx.bezierCurveTo(-16, -6, -6, -12, 0, -17); ctx.bezierCurveTo(2, -12, 14, -8, 14, 5); ctx.bezierCurveTo(12, 11, -12, 11, -14, 6); ctx.fill();
    ctx.strokeStyle = '#D6E2EC'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  // 放大镜：圆心 L，里面是防晒霜里的样子（淡白底）；左边一个水分子，右边一个防晒分子
  const LENS = { x: 540, y: 580, r: 330 };
  function lensView(u, close) {
    const c = toS(50, 82);
    // 镜柄指向手背上那团霜
    ctx.save(); ctx.strokeStyle = '#3A3A3A'; ctx.lineWidth = 34; ctx.lineCap = 'round';
    const ang = Math.atan2(c.y - LENS.y, c.x - LENS.x), hx = LENS.x + Math.cos(ang) * (LENS.r + 10), hy = LENS.y + Math.sin(ang) * (LENS.r + 10);
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + Math.cos(ang) * 120, hy + Math.sin(ang) * 120); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.arc(LENS.x, LENS.y, LENS.r, 0, 7); ctx.clip();
    ctx.fillStyle = COL.bg; ctx.fillRect(LENS.x - LENS.r, LENS.y - LENS.r, LENS.r * 2, LENS.r * 2);
    const WX = LENS.x - 175, WY = LENS.y + 40, FX = LENS.x + 140, FY = LENS.y + 60;
    if (!close) {
      // 每 2.2 秒一轮：先一束穿过水分子（不停），再一束撞上防晒分子（一闪就没、冒热）
      const per = 3.3, k = Math.floor(u / per), v = u - k * per;
      const pa = clamp(v / 1.1), pb = clamp((v - 0.7) / 0.7), hit = clamp((v - 1.4) / 1.0);
      water(WX, WY, 1.55);
      filterMol(FX, FY, 0.98, { ex: hit > 0 ? 1 - hit : 0, hl: hit > 0 ? (1 - hit) : 0 });
      photon(WX - 40, LENS.y - LENS.r - 40, WX + 40, LENS.y + LENS.r + 60, pa, 1, 9, 150);   // 穿过水分子，不停
      if (pb > 0 && pb < 1) photon(FX - 30, LENS.y - LENS.r - 40, FX, FY - 20, E.sm(pb), 1, 9, 150);
      flash(FX, FY - 10, hit, UV, 110); heat(FX, FY - 60, hit, 1.4);
    } else {
      // 结尾：防晒分子吸收紫外线（紫），旁边一条长得多的链吸收蓝光（胡萝卜素）
      const per = 1.8, v = (u % per) / per;
      filterMol(LENS.x, LENS.y - 90, 0.62, { ex: v > 0.5 ? 1 - (v - 0.5) * 2 : 0 });
      skeleton(LENS.x - 250, LENS.y + 130, 11, 52, ORANGE, { lw: 7 });
      if (v < 0.5) { photon(LENS.x - 40, LENS.y - LENS.r - 30, LENS.x, LENS.y - 110, E.sm(v * 2), 1, 9, 130); photon(LENS.x + 140, LENS.y - LENS.r + 10, LENS.x + 120, LENS.y + 110, E.sm(v * 2), 1, 9, 130, BLUE, 0.07); }
      flash(LENS.x, LENS.y - 100, v > 0.5 ? (v - 0.5) * 2 : 0, UV, 60); flash(LENS.x + 120, LENS.y + 110, v > 0.5 ? (v - 0.5) * 2 : 0, BLUE, 60);
    }
    ctx.restore();
    ctx.save(); ctx.strokeStyle = '#3A3A3A'; ctx.lineWidth = 22; ctx.beginPath(); ctx.arc(LENS.x, LENS.y, LENS.r, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(LENS.x, LENS.y, LENS.r - 26, 3.6, 4.4); ctx.stroke(); ctx.restore();
  }
  HERO.moment = S => {
    T = S.t; const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    backdrop();
    tube(830, 1190, -1.2);
    if (close) carrot(250, 1180, 1.1, 1.25);
    hand(HAND, close ? 0.7 : 0);
    // 放大镜从手背那团霜上“长”出来：开场 0.3 秒内张开
    const open = close ? 1 : E.out(clamp(u / 0.35));
    ctx.save(); ctx.translate(LENS.x, LENS.y); ctx.scale(open, open); ctx.translate(-LENS.x, -LENS.y); lensView(close ? u : u, close); ctx.restore();
    ctx.restore();
  };

  // ======================================================================================= level：能级差
  // 左列：水分子 + 它的能级台阶（台阶高）；右列：防晒分子 + 它的台阶（台阶矮）。
  const LX = 270, RX = 760, MOLY = 420, YLOW = 1180, GW = 1100 - 1180;   // GW 没用
  const GAP_W = 560, GAP_F = 270, UVH = 270;   // 水的能级差、防晒分子的能级差、紫外线光子的能量（都画成像素高度）
  HERO.level = S => {
    T = S.t; const u = S.u;
    // 各句的进度
    const b0 = S.B(0, 0.6), jump0 = S.W(0, '跳到', 0.5), b1 = S.B(1, 0.5), b2 = S.B(2, 0.6), b3 = S.B(3, 0.5), b4 = S.B(4, 0.5), b5 = S.B(5, 0.4);
    const waterA = lerp(0.28, 1, E.out(b2));
    // 顶上的分子
    fade(waterA, () => water(LX, MOLY + 20, 1.3));
    const wave = b3 > 0 && b4 < 1 ? ((S.t - S.beat(3)) * 0.55) % 1 : -1;
    const cloud = E.io(S.W(4, '整段', 1.2));
    const exF = S.B(4, 0.3) > 0 ? 0 : 0;
    filterMol(RX, MOLY + 10, 0.86, { hl: b3 * (1 - b4) * 0.6, wave: b3 > 0 && b4 < 0.2 ? wave : -1, cloud: cloud * (1 - b5), ex: exF });
    popAt(LX, MOLY - 140, E.out(b0), () => txt('水', LX, MOLY - 140, { size: 44, weight: 900, color: COL.ink, align: 'center', base: 'middle' }));
    popAt(RX, MOLY - 140, E.out(b0), () => txt('防晒分子', RX, MOLY - 140, { size: 44, weight: 900, color: COL.ink, align: 'center', base: 'middle' }));
    popAt(RX, MOLY + 150, S.W(3, '共轭结构', 0.35) * (1 - S.B(5, 0.3)), () => chip('共轭结构：单双键交替', RX - 40, MOLY + 150, COL.sun, 1, 34));
    popAt(RX, MOLY + 150, S.B(5, 0.35), () => chip('能量 → 热', RX, MOLY + 150, HEAT, 1, 38));
    // 分隔线
    line(515, 300, 515, 1290, COL.faint, 3, 0.6, [12, 12]);

    // ---------- 右列台阶：c0 电子接住光子跳上去；c1 能级差 = 光子能量；c4 再演一次；c5 落回、冒热、接下一个
    const rl = YLOW;
    // 电子的位置：c0 跳上去（jump0），c1 开头落回；c4 末尾再跳上去；c5 落下
    let eR = jump0 * (1 - S.B(1, 0.6));
    const j4 = S.W(4, '正好', 0.45); eR = Math.max(eR, j4 * (1 - S.F(5, 0.02, 0.5)));
    // c5：每 1.6 秒一个光子进来，电子跳上、落回
    let heatK = 0;
    if (b5 > 0) { const per = 1.6, v = ((S.t - S.beat(5)) % per) / per; if (S.t - S.beat(5) > 0.5) { const up = clamp((v - 0.35) / 0.1) * (1 - clamp((v - 0.6) / 0.15)); eR = Math.max(eR, up); heatK = clamp((v - 0.6) / 0.4); }
      photon(RX + 60, 760, RX, YLOW - GAP_F - 10, E.sm(clamp(v / 0.35)), v < 0.4 ? 1 : 0, 8, 120); }
    const R = ladder(RX, rl, GAP_F, 250, { e: E.io(eR), bracket: Math.max(S.B(1, 0.5) * (1 - b2 * 0.5), S.B(4, 0.5)), bcol: COL.sun });
    // c0：一个光子从上面飞向电子
    const ph0 = clamp(S.F(0, 0.15, 1.4));
    if (ph0 > 0 && jump0 < 0.3) photon(RX + 120, 640, RX, rl - 30, E.sm(ph0), 1, 9, 140);
    flash(RX, rl - 30, jump0, UV, 50);
    popAt(RX + 190, rl - GAP_F - 50, S.W(0, '光子', 0.35) * (1 - b1), () => chip('光子', RX + 160, rl - GAP_F - 70, UV, 1, 34, '#1C1036'));
    popAt(RX - 20, rl + 46, S.W(0, '能级', 0.35), () => txt('两个能级', RX, rl + 46, { size: 32, weight: 800, color: COL.dim, align: 'center', base: 'middle' }));
    // c1：“能级差”标签 + 旁边一根紫箭头（光子能量），高度一样 → 对得上
    popAt(RX - 210, rl - GAP_F / 2, S.W(1, '差', 0.35), () => txt('能级差', RX - 182, rl - GAP_F / 2, { size: 34, weight: 900, color: COL.sun, align: 'right', base: 'middle' }));
    energyBar(RX + 175, rl, UVH, S.W(1, '对得上', 0.6) + S.W(4, '紫外线', 0.6) * 0);
    check(RX + 175, rl - UVH - 70, S.W(1, '对得上', 0.4) * (1 - S.B(2, 0.4)) + S.W(4, '紫外线', 0.4), COL.mint);
    popAt(RX + 175, rl - UVH - 40, S.W(1, '光子的能量', 0.35) * (1 - S.W(1, '对得上', 0.3)), () => txt('紫外线', RX + 175, rl - UVH - 40, { size: 30, weight: 800, color: UV, align: 'center', base: 'middle' }));

    // ---------- 左列台阶：c2 水的能级差太大，紫外线的箭头够不着，光子穿过去
    fade(waterA, () => {
      ladder(LX, YLOW, GAP_W, 250, { e: 0, bracket: b2, bcol: COL.hot });
      popAt(LX - 70, YLOW - GAP_W / 2, S.W(2, '能级差太大', 0.35), () => txt('太大', LX - 160, YLOW - GAP_W / 2, { size: 38, weight: 900, color: COL.hot, align: 'right', base: 'middle' }));
      // 紫外线的能量（箭头）：只到半截
      const kk = S.W(2, '紫外线', 0.6);
      energyBar(LX + 165, YLOW, UVH, kk);
      if (kk > 0.5) fade(clamp((kk - 0.5) * 2), () => { line(LX + 140, YLOW - GAP_W, LX + 190, YLOW - GAP_W, COL.hot, 5, 1, [8, 8]); txt('够不着', LX + 165, YLOW - UVH - 70, { size: 34, weight: 900, color: COL.hot, align: 'center', base: 'middle' }); });
      // 光子穿过水分子：从上方飞进，穿过去，从下方飞出
      const pt = clamp(S.F(2, 0.55, 1.6));
      if (pt > 0 && pt < 1) photon(LX + 160, 250, LX - 90, 860, E.io(pt), 1, 9, 150);
      popAt(LX, 800, S.W(2, '穿过去', 0.35), () => chip('穿过去', LX, 800, COL.panel, 1, 36, COL.ink));
    });
    // c5 冒热
    for (let j = 0; j < 3; j++) heat(RX - 40 + j * 40, MOLY + 90, clamp(heatK * 1.2 - j * 0.1), 1);
  };

  // ======================================================================================= chain：共轭链的长度
  // 光谱条：x 映射 250..700 nm；紫外线 250–400，可见光 400–700
  const SP = { x: 100, w: 880, y: 1110, h: 70 };
  const nmX = nm => SP.x + (nm - 250) / 450 * SP.w;
  const lamOf = n => 260 + 18 * n;          // 示意：双键越多，吸收的波长越长（n=4 约 330 nm，n=11 约 460 nm）
  function hue(nm) { const t = clamp((nm - 400) / 300); const stops = ['#8B5CF6', '#3B82F6', '#22C55E', '#EAB308', '#F97316', '#EF4444']; const f = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(f)); return mix(stops[i], stops[i + 1], f - i); }
  function spectrum(absNm, cut, a = 1) {
    fade(a, () => {
      // 紫外线段
      fillR({ x: nmX(250), y: SP.y, w: nmX(400) - nmX(250), h: SP.h }, UVD, 6, 0.55);
      for (let nm = 400; nm < 700; nm += 5) fillR({ x: nmX(nm), y: SP.y, w: nmX(nm + 5) - nmX(nm) + 1, h: SP.h }, hue(nm), 0);
      strokeR({ x: SP.x, y: SP.y, w: SP.w, h: SP.h }, COL.ink, 4, 6);
      txt('紫外线', (nmX(250) + nmX(400)) / 2, SP.y + SP.h + 42, { size: 32, weight: 800, color: UV, align: 'center', base: 'middle' });
      txt('可见光', (nmX(400) + nmX(700)) / 2, SP.y + SP.h + 42, { size: 32, weight: 800, color: COL.ink, align: 'center', base: 'middle' });
      line(nmX(400), SP.y - 16, nmX(400), SP.y + SP.h + 16, COL.ink, 4, 0.8, [8, 6]);
      // 吸收掉的那一段：压暗 + 上面一个三角标记
      if (cut > 0.01) { const x = nmX(absNm); ctx.save(); ctx.globalAlpha *= 0.8 * cut; ctx.fillStyle = COL.bg; ctx.fillRect(x - 46, SP.y + 4, 92, SP.h - 8); ctx.restore();
        ctx.fillStyle = COL.sun; ctx.beginPath(); ctx.moveTo(x, SP.y - 8); ctx.lineTo(x - 22, SP.y - 46); ctx.lineTo(x + 22, SP.y - 46); ctx.closePath(); ctx.fill();
        txt('吸收', x, SP.y - 76, { size: 32, weight: 900, color: COL.sun, align: 'center', base: 'middle' }); }
    });
  }
  // 剩下的光混在一起是什么颜色：一个小色块
  function swatch(x, y, col, label, a) { fade(a, () => { ctx.fillStyle = col; ell(x, y, 46, 46); ctx.strokeStyle = COL.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, 46, 0, 7); ctx.stroke(); txt(label, x + 70, y, { size: 34, weight: 800, color: COL.ink, base: 'middle' }); }); }
  HERO.chain = S => {
    T = S.t;
    const b0 = S.B(0, 0.5), b1 = S.B(1, 0.5), b2 = S.B(2, 0.6), b3 = S.B(3, 0.6);
    // 双键的个数：c0 从 3 长到 11；c2 缩回 4
    const grow = E.io(S.F(0, 0.05, 2.6)), shrink = E.io(S.W(2, '共轭长度', 1.0));
    const nF = lerp(lerp(3, 11, grow), 4, shrink), n = Math.round(nF);
    const top = 1 - E.out(b3);             // c3 时链、台阶和光谱让位给阿伏苯宗
    const photoK = E.out(S.W(1, '胡萝卜素', 0.5)) * (1 - E.out(S.B(2, 0.5)));
    fade(top, () => {
      // 上：一条锯齿链（2n-1 根键，n 个双键），越长越橙
      const bonds = 2 * n - 1, Lb = Math.min(80, 900 / (bonds * 0.87 + 0.3)), w = bonds * Lb * 0.87;
      const col = mix(COL.ink, ORANGE, clamp((nF - 4) / 7) * (1 - shrink));
      skeleton(540 - w / 2, 500, bonds, Lb, col, { lw: 9 });
      txt('共轭双键 × ' + n, 540, 330, { size: 56, weight: 900, color: COL.sun, align: 'center', base: 'middle' });
      // 中左：能级台阶，链越长台阶越矮
      const gap = lerp(320, 120, clamp((nF - 3) / 8)), yl = 900;
      ladder(250, yl, gap, 220, { e: 0, bracket: 1, bcol: COL.sun });
      txt('能级差', 250, yl + 46, { size: 32, weight: 800, color: COL.sun, align: 'center', base: 'middle' });
    });
    // 中右：实拍胡萝卜（c1），之后是“几乎无色”的色块（c2）
    if (photoK > 0.01) fade(photoK * top, () => {
      const r = { x: 560, y: 610, w: 420, h: 330 }; img('carrot', r, { fit: 'cover', rad: 14 }); strokeR(r, COL.ink, 5, 14);
      chip('胡萝卜 · 实拍', r.x + r.w / 2, r.y - 36, COL.panel, 1, 30, COL.ink); credit('carrot', r.x + r.w - 10, r.y + r.h - 14);
      popAt(r.x + r.w / 2, r.y + r.h + 40, E.out(S.W(1, '橙色', 0.4)), () => chip('β-胡萝卜素：吸收蓝光 → 橙色', r.x + r.w / 2 - 30, r.y + r.h + 40, ORANGE, 1, 28, '#2A1406'));
    });
    swatch(640, 800, '#F7F5EE', '几乎无色', E.out(S.W(2, '无色', 0.5)) * top);
    popAt(780, 680, E.out(S.W(2, '防晒剂', 0.4)) * top, () => chip('防晒剂的长度', 780, 680, COL.panel, 1, 36, COL.ink));
    // 下：光谱，吸收标记跟着 n 走
    spectrum(lamOf(nF), E.out(S.F(0, 0.1, 0.6)), top * E.out(b0));
    popAt(nmX(450), SP.y - 130, E.out(S.W(1, '蓝光', 0.35)) * (1 - b2) * top, () => chip('蓝光', nmX(450), SP.y - 130, BLUE, 1, 32, '#0A1A33'));

    // ---------- c3：阿伏苯宗吸收多了会分解；配上奥克立林，它稳住了
    if (b3 > 0.01) fade(E.out(b3), () => {
      const per = 0.7, t3 = S.t - S.beat(3), v = (t3 % per) / per, brk = E.out(S.W(3, '分解', 0.5)), fix = E.out(S.W(3, '奥克立林', 0.6));
      const ax = lerp(540, 320, fix), ay = 860, sc = lerp(1.35, 1.05, fix);
      const broken = brk * (1 - fix);
      filterMol(ax, ay, sc, { broken, ex: v < 0.4 && broken < 0.5 ? (0.4 - v) * 2 : 0 });
      if (broken < 0.5) photon(ax + 260, 430, ax + 20, ay - 50, E.sm(clamp(v / 0.6)), v < 0.62 ? 1 : 0, 9, 140);
      txt('阿伏苯宗', ax, ay - 230, { size: 52, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
      if (broken > 0.05) flash(ax, ay, clamp(brk * 1.2), COL.hot, 120);
      if (broken > 0.6) { popAt(ax, ay + 220, broken, () => chip('分解了', ax, ay + 220, COL.hot, 1, 44, '#2A0E08')); }
      if (fix > 0.01) fade(fix, () => {
        const ox = 800, oy = 870;
        ring(ox - 50, oy, 52, COL.mint, 0, 8); skeleton(ox + 2, oy + 12, 3, 62, COL.mint, { lw: 8 });
        txt('奥克立林', ox + 20, oy - 170, { size: 46, weight: 900, color: COL.mint, align: 'center', base: 'middle' });
        const e = (t3 * 0.8) % 1; arrow(ax + 230, ay, ox - 120, oy, COL.sun, 8, 0.4 + 0.6 * Math.sin(e * Math.PI), 22);
        txt('接走能量', (ax + 230 + ox - 120) / 2, ay + 70, { size: 34, weight: 800, color: COL.sun, align: 'center', base: 'middle' });
        popAt(540, 1170, clamp((fix - 0.4) * 2), () => chip('稳住了', 540, 1170, COL.mint, 1, 44));
      });
    });
  };

  // ======================================================================================= cover：封面海报
  // 一管防晒霜和一根胡萝卜并排交叉，上面各一束光：紫外线砸在防晒霜上、蓝光砸在胡萝卜上，都一闪被吸收。
  HERO.cover = S => {
    T = 0.4;
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#7B4FF0', '#2A1170', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); if (S.layout) { ctx.scale(1.35, 1.35); ctx.translate(30, -120); }
    ctx.save(); ctx.translate(-150, 40); ctx.scale(1.7, 1.7); tube(0, 0, -0.35); ctx.restore();
    carrot(190, -60, 1.9, 0.45);
    if (!S.layout) {
      photon(-420, -420, -170, -200, 1, 1, 18, 240); flash(-170, -190, 0.3, UV, 80);
      photon(420, -440, 160, -230, 1, 1, 18, 240, BLUE, 0.07); flash(160, -220, 0.3, BLUE, 80);
    }
    ctx.restore();
  };
})();
