'use strict';
// 2026 诺贝尔生理学或医学奖 · 光遗传学：who（三位得主）/ blur（老难题）/ alga（衣藻和眼点）/ channel（通道视紫红质）/
// neuron（装进神经细胞、活体小鼠）/ found（清醒、记忆）/ eye（临床：视网膜）
// 风格 notebook + 画风 pen：实心色块自动得到马克笔填色和钢笔描边，这里只管填色。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, c, a = 1, size = 34) => pill(s, x, y, { size, weight: 800, bg: rgba(COL.sun, 0.55), border: COL.ink, lw: 2.5, color: c || COL.ink, align: 'center', h: size * 1.75, rad: 4, padX: size * 0.6, alpha: a });
  const pen = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const ring = (x, y, r, c, lw) => { pen(c, lw); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); };
  const path = (pts, c, lw) => { pen(c, lw); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const BLUE = '#2F7BE8', GREEN = '#6FB35A', GREY = '#B9B2A8', ORANGE = '#E8862A';
  // 一束光：从 (x0,y0) 照到 (x1,y1)，到达处宽 w
  const beam = (x0, y0, x1, y1, w, a, c = BLUE) => fade(a, () => {
    ctx.globalAlpha *= 0.42; const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
    fillPath(c, () => { ctx.moveTo(x0 + nx * 10, y0 + ny * 10); ctx.lineTo(x1 + nx * w, y1 + ny * w); ctx.lineTo(x1 - nx * w, y1 - ny * w); ctx.lineTo(x0 - nx * 10, y0 - ny * 10); });
  });
  const lamp = (x, y, r, c, a = 1) => fade(a, () => { circ(x, y, r, c); pen(c, 6); for (let i = 0; i < 8; i++) { const g = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(x + Math.cos(g) * r * 1.35, y + Math.sin(g) * r * 1.35); ctx.lineTo(x + Math.cos(g) * r * 1.8, y + Math.sin(g) * r * 1.8); ctx.stroke(); } });
  const check = (x, y, s, a) => fade(a, () => path([[x - 22 * s, y], [x - 6 * s, y + 18 * s], [x + 26 * s, y - 22 * s]], COL.mint, 10 * s));

  // 衣藻：原点在细胞中心，头朝右（鞭毛在右边）。t 用来摆鞭毛
  function alga(x, y, s, t, eye = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    pen(COL.ink, 5 / Math.max(s, 0.4));
    for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(92, sg * 14); for (let i = 1; i <= 8; i++) { const u = i / 8; ctx.lineTo(92 + u * 150, sg * (14 + u * 70) + Math.sin(t * 9 + u * 5 + sg) * 16 * u); } ctx.stroke(); }
    oval(0, 0, 100, 82, GREEN);
    if (s > 0.6) oval(-22, 0, 58, 54, '#4E9440');
    if (eye) circ(58, -46, 15, ORANGE);
    ctx.restore();
  }
  // 小鼠：原点在身体中心，头朝右。o: asleep / shake / whisk
  function mouse(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x + (o.shake || 0), y); ctx.scale(s, s);
    pen(GREY, 9); ctx.beginPath(); ctx.moveTo(-112, 14); ctx.bezierCurveTo(-170, 30, -190, -30, -240, -16); ctx.stroke();
    oval(-52, 60, 26, 12, GREY); oval(58, 60, 26, 12, GREY);
    oval(0, 0, 122, 70, GREY);
    circ(96, -58, 30, '#E3B9B0');
    oval(122, -4, 64, 50, GREY);
    circ(184, 2, 8, COL.hot);
    if (o.asleep) path([[130, -18], [150, -18]], COL.ink, 5); else circ(140, -18, 7, COL.ink);
    const w = o.whisk || 0; pen(COL.ink, 3);
    for (let i = -1; i <= 1; i++) { const g = i * 0.3 + w; ctx.beginPath(); ctx.moveTo(172, 8); ctx.lineTo(172 + Math.cos(g) * 70, 8 + Math.sin(g) * 70); ctx.stroke(); }
    ctx.restore();
    return { hx: x + 104 * s, hy: y - 50 * s };
  }
  // 神经细胞：原点在胞体中心。dots = 膜上出现的蓝色蛋白（0–1），lit = 被点亮
  function neuron(x, y, s, dots = 0, lit = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    pen(COL.ink, 9);
    const br = [[-80, -40, -210, -130, -250, -230], [-80, -40, -200, -40, -290, -90], [-70, 50, -180, 130, -260, 120], [-20, -85, -30, -200, -110, -270], [-20, -85, 10, -190, 90, -250], [-70, 50, -110, 170, -70, 250]];
    for (const b of br) { ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.quadraticCurveTo(b[2], b[3], b[4], b[5]); ctx.stroke(); }
    pen(COL.ink, 13); ctx.beginPath(); ctx.moveTo(80, 20); ctx.bezierCurveTo(200, 60, 240, -40, 380, 10); ctx.stroke();
    pen(COL.ink, 8); for (const d of [-40, 0, 44]) { ctx.beginPath(); ctx.moveTo(380, 10); ctx.lineTo(450, 10 + d); ctx.stroke(); }
    circ(0, 0, 92, lit > 0.05 ? mix(COL.sun, BLUE, lit * 0.75) : COL.sun);
    circ(-10, -6, 30, COL.panel);
    const n = Math.round(10 * dots);
    for (let i = 0; i < n; i++) { const g = i * 0.628 + 0.3; circ(Math.cos(g) * 92, Math.sin(g) * 92, 13, BLUE); }
    ctx.restore();
  }

  // ======================================================================================= who：三位得主
  const WHO = [
    { key: 'ph', opt: { zoom: 1.35, focus: [0.12, 0.2] }, cn: '彼得·黑格曼', en: 'Peter Hegemann', info: '1954 · 洪堡大学' },
    { key: 'gn', cn: '格奥尔格·纳格尔', en: 'Georg Nagel', info: '1953 · 维尔茨堡大学' },
    { key: 'kd', cn: '卡尔·戴瑟罗斯', en: 'Karl Deisseroth', info: '1971 · 斯坦福大学' }
  ];
  HERO.who = S => {
    const act = S.t >= S.beat(3) ? 2 : S.t >= S.beat(2) ? 1 : S.t >= S.beat(1) ? 0 : -1;
    fade(1 - S.B(1, 0.4), () => chip('平分 1200 万瑞典克朗', 540, 285, COL.ink, E.out(S.B(0, 0.5, 0.5)), 34));
    WHO.forEach((w, i) => {
      const k = E.out(S.B(0, 0.5, 0.25 + i * 0.25)), on = act < 0 || act === i, y = 330 + i * 330;
      fade(k * (on ? 1 : 0.4), () => {
        const r = { x: 100 - (1 - k) * 60, y, w: 236, h: 296 };
        if (w.key) { img(w.key, r, { fit: 'cover', rad: 12, focus: [0.5, 0.25], ...(w.opt || {}) }); if (on) credit(w.key, 1000, y + 292, { size: 16 }); }
        else {                                                    // 没有开放授权的照片：画一张剪影
          fillPath(COL.panel, () => { ctx.roundRect(r.x, r.y, r.w, r.h, 12); });
          circ(r.x + 118, r.y + 112, 52, GREY);
          fillPath(GREY, () => { ctx.moveTo(r.x + 30, r.y + 284); ctx.quadraticCurveTo(r.x + 118, r.y + 130, r.x + 206, r.y + 284); });
          txt('无授权照片', r.x + 118, r.y + 40, { size: 22, color: COL.dim, align: 'center' });
        }
        note(w.cn, 372, y + 96, COL.ink, 1, i === 1 ? 56 : 62, 'left');
        if (act === i) {
          const a = E.out(S.B(i + 1, 0.5));
          txt(w.en, 374, y + 156, { size: 34, weight: 700, fam: F.disp, color: COL.dim, alpha: a });
          note(w.info, 374, y + 232, COL.accent, a, 38, 'left');
        }
      });
    });
  };

  // ======================================================================================= blur：分不清谁在起作用
  const R1 = mulberry(26), CELLS = [], LINKS = [];
  while (CELLS.length < 78) { const x = (R1() * 2 - 1), y = (R1() * 2 - 1); if (x * x + y * y < 0.92 && CELLS.every(c => Math.hypot((c.x - x) * 380, (c.y - y) * 250) > 46)) CELLS.push({ x, y, k: CELLS.length % 3 }); }
  CELLS.forEach((a, i) => CELLS.forEach((b, j) => { if (j > i && Math.hypot((a.x - b.x) * 380, (a.y - b.y) * 250) < 92) LINKS.push([i, j]); }));
  HERO.blur = S => {
    const cx = 540, cy = 640, P = { x: 600, y: 590 }, RAD = 170;
    const k0 = E.out(S.B(0, 0.6)), k1 = S.B(1, 2.2), k2 = E.io(S.F(2, 0.6, 0.7)), k3 = E.out(S.B(3, 0.5)), k4 = E.io(S.B(4, 0.7)), k4b = E.out(S.F(4, 0.55, 0.6));
    const cols = [COL.accent, COL.sun, COL.mint], px = c => cx + c.x * 380, py = c => cy + c.y * 250;
    // 大脑的轮廓
    fade(k0, () => {
      ctx.globalAlpha *= 0.5; fillPath(rgba(COL.hot, 0.5), () => { ctx.ellipse(cx, cy, 420, 290, 0, 0, 7); }); });
    fade(k0, () => { pen(COL.ink, 6); ctx.beginPath(); ctx.ellipse(cx, cy, 420, 290, 0, 0, 7); ctx.stroke(); });
    // 连接
    pen(rgba(COL.ink, 0.45), 3);
    const nl = Math.floor(LINKS.length * k1);
    for (let i = 0; i < nl; i++) { const a = CELLS[LINKS[i][0]], b = CELLS[LINKS[i][1]]; ctx.beginPath(); ctx.moveTo(px(a), py(a)); ctx.lineTo(px(b), py(b)); ctx.stroke(); }
    // 光束（在细胞下面）
    beam(P.x + 40, 250, P.x, P.y, RAD * 0.9, k4b);
    CELLS.forEach((c, i) => {
      const a = E.out(clamp((S.t - S.t0) * 2.2 - i * 0.02)), near = Math.hypot(px(c) - P.x, py(c) - P.y) < RAD;
      const zap = near && k3 > 0 && k4 < 0.5, lit = near && c.k === 0 && k4b > 0.3;
      const pulse = zap ? 1 + 0.25 * Math.sin(S.t * 16 + i) : lit ? 1.25 + 0.15 * Math.sin(S.t * 8) : 1;
      fade(a, () => circ(px(c), py(c), 13 * pulse, zap ? COL.hot : lit ? BLUE : cols[c.k]));
    });
    // 电极
    const down = k2 * (1 - k4);
    fade(down, () => { fillPath(COL.ink, () => { ctx.moveTo(P.x - 9, 240); ctx.lineTo(P.x + 9, 240); ctx.lineTo(P.x + 3, 240 + (P.y - 240) * down); ctx.lineTo(P.x - 3, 240 + (P.y - 240) * down); }); });
    if (k3 > 0 && k4 < 0.5) ring(P.x, P.y, RAD * (0.6 + 0.4 * ((S.t * 1.4) % 1)), rgba(COL.hot, 0.8), 6);
    // 上面的大数字
    fade(k0 * (1 - E.io(S.B(2, 0.5))), () => { big('900 亿', 540, 330, COL.ink, 1, 104); });
    // 下半：两种办法各惊动了谁
    const row = (y, label, a, fn) => fade(a, () => { note(label, 110, y + 14, COL.ink, 1, 42, 'left'); for (let i = 0; i < 9; i++) fn(300 + i * 78, y, i % 3); });
    row(1060, '电极', k3, (x, y) => circ(x, y, 22, COL.hot));
    fade(k3 * (1 - k4), () => note('一片全响', 940, 990, COL.hot, 1, 36, 'right'));
    row(1200, '光', k4b, (x, y, k) => k === 0 ? circ(x, y, 26, BLUE) : ring(x, y, 20, rgba(COL.ink, 0.5), 3));
    fade(k4b, () => note('只响一种', 940, 1290, COL.accent, 1, 36, 'right'));
  };

  // ======================================================================================= alga：衣藻和它的眼点
  const R2 = mulberry(7), SWIM = Array.from({ length: 8 }, (_, i) => ({ x: 110 + R2() * 260, y: 900 + i * 48 + R2() * 20, d: R2() * 0.6, tx: 640 + R2() * 150 }));
  HERO.alga = S => {
    const kC = E.io(S.B(4, 0.7)), k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.F(1, 0.45, 0.5)), k2 = S.B(2, 3.2), k3 = E.io(S.B(3, 0.7));
    const k4 = E.out(S.F(4, 0.5, 0.4)), k5 = E.io(S.F(5, 0.5, 1.0)), k6 = E.out(S.B(6, 0.6)), k7 = E.out(S.B(7, 0.6));
    // 上半：电镜照片 → 画出来的大衣藻
    const R = { x: 70, y: 270, w: 940, h: 500 };
    fade(k0 * (1 - kC), () => {
      const fr = img('alga', R, { fit: 'cover', rad: 14, focus: [0.5, 0.42], zoom: 1 + 0.04 * clamp((S.t - S.t0) / 12) });
      chip('衣藻 · 电镜照片', R.x + 190, R.y + 44, COL.ink, 1, 30);
      credit('alga', R.x + R.w - 10, R.y + R.h - 10);
      fade(k1, () => { const p = { x: R.x + R.w * 0.5, y: R.y + R.h * 0.74 }; arrow(p.x - 130, p.y + 60, p.x - 12, p.y + 8, COL.sun, 7, 1, 22); chip('鞭毛', p.x - 190, p.y + 70, COL.ink, 1, 32); });
    });
    // 下半：往光那边游 → 一只放大的，指出眼点
    fade((1 - k3) * clamp(k2 * 6), () => {
      lamp(930, 1070, 44, COL.sun);
      SWIM.forEach((a, i) => { const u = E.io(clamp(k2 * 1.25 - a.d * 0.3)); alga(lerp(a.x, a.tx, u), a.y + Math.sin(S.t * 3 + i) * 8, 0.3, S.t + i); });
    });
    const bx = lerp(520, 470, kC), by = lerp(1070, 530, kC), bs = lerp(1.45, 1.75, kC);
    fade(k0 * (1 - E.io(S.B(2, 0.5))), () => { alga(480, 1070, 1.3, S.t, 0); note('一个细胞', 480, 1280, COL.dim, 1, 36); });
    fade(k3, () => {
      alga(bx, by, bs, S.t);
      const ex = bx + 58 * bs, ey = by - 46 * bs;
      fade(1 - kC, () => { arrow(ex + 150, ey - 120, ex + 22, ey - 18, COL.hot, 7, 1, 22); note('眼点', ex + 170, ey - 140, COL.hot, 1, 46, 'left'); });
      // 光照上眼点，电信号
      beam(1000, ey - 150, ex, ey, 26, kC * (0.6 + 0.4 * Math.sin(S.t * 7) ** 2));
      fade(kC, () => lamp(980, ey - 160, 34, BLUE));
      fade(k4, () => { path([[ex - 30, ey + 60], [ex - 8, ey + 60], [ex + 2, ey + 20], [ex + 16, ey + 96], [ex + 26, ey + 60], [ex + 60, ey + 60]], COL.hot, 7); });
    });
    // 下半：快慢两根条
    fade(kC * (1 - 0.65 * k6), () => {
      note('衣藻', 100, 960, COL.ink, 1, 40, 'left'); fillPath(COL.mint, () => { ctx.roundRect(240, 922, 32 * k4 + 4, 54, 6); });
      fade(k4, () => big('0.5 毫秒', 300, 968, COL.ink, 1, 50, 'left'));
      fade(E.out(S.B(5, 0.4)), () => { note('人眼', 100, 1090, COL.ink, 1, 40, 'left'); fillPath(COL.hot, () => { ctx.roundRect(240, 1052, 6 + 640 * k5, 54, 6); }); });
      fade(clamp(k5 * 2 - 1), () => { big('≥ 10 毫秒', 880, 1160, COL.ink, 1, 44, 'right'); });
    });
    fade(k6, () => chip('感光 + 通道 = 同一个蛋白？', 540, 1230, COL.ink, 1, 38));
    fade(k7, () => { for (let i = 0; i < 3; i++) big('?', 800 + i * 70, 900 + Math.sin(S.t * 2 + i) * 10 - i * 30, COL.hot, 1, 90); });
  };

  // ======================================================================================= channel：一照光就开的通道
  const R3 = mulberry(3), IONS = Array.from({ length: 16 }, (_, i) => ({ o: (R3() * 2 - 1) * 240, ph: i / 16, o2: (R3() * 2 - 1) * 300 }));
  HERO.channel = S => {
    const kB = E.io(S.B(2, 0.6)), k0 = E.out(S.B(0, 0.7)), k0b = E.out(S.F(0, 0.6, 0.6)), k1 = E.out(S.B(1, 0.6)), k1b = E.io(S.F(1, 0.3, 1.0)), k1c = S.F(1, 0.7, 1.0);
    // --- 前半：基因 + 蛙卵
    fade(1 - kB, () => {
      fade(k0, () => {
        fillPath(COL.panel, () => { ctx.roundRect(100, 330, 880 * k0, 60, 30); });
        pen(rgba(COL.ink, 0.45), 3); for (let i = 0; i < 28 * k0; i++) { ctx.beginPath(); ctx.moveTo(126 + i * 30, 338); ctx.lineTo(126 + i * 30, 382); ctx.stroke(); }
      });
      fade(k0b, () => {
        fillPath(COL.hot, () => { ctx.roundRect(300, 322, 120, 76, 10); }); fillPath(COL.accent, () => { ctx.roundRect(640, 322, 150, 76, 10); });
        note('两个可疑的基因', 540, 470, COL.ink, 1, 40);
      });
      fade(k0 * (1 - k1), () => { alga(470, 900, 1.5, S.t); arrow(470, 740, 470, 520, COL.ink, 6, 1, 20); });
      fade(k1, () => {
        const ex = 540, ey = 930, er = 250;
        circ(ex, ey, er, '#EADBA8');
        fillPath('#6B4A2E', () => { ctx.arc(ex, ey, er, Math.PI, 0); });
        note('蛙卵', ex - 330, ey + 200, COL.ink, 1, 44, 'left');
        // 针
        const nx = lerp(930, 700, k1b), ny = lerp(520, 780, k1b);
        fillPath(GREY, () => { ctx.moveTo(nx, ny); ctx.lineTo(nx + 190, ny - 220); ctx.lineTo(nx + 214, ny - 200); });
        fillPath(COL.panel, () => { ctx.moveTo(nx + 176, ny - 204); ctx.lineTo(nx + 250, ny - 290); ctx.lineTo(nx + 300, ny - 246); ctx.lineTo(nx + 226, ny - 160); });
        // 卵的表面长出蛋白
        const n = Math.floor(14 * clamp(k1c));
        for (let i = 0; i < n; i++) { const g = -0.3 + i * 0.47; circ(ex + Math.cos(g) * er, ey + Math.sin(g) * er, 16, BLUE); }
      });
    });
    if (kB <= 0.01) return;
    // --- 后半：细胞膜上的通道
    const k2 = E.out(S.F(2, 0.5, 0.5)), open = E.io(S.F(2, 0.62, 0.5)), k3 = E.out(S.B(3, 0.5)), k3b = S.F(3, 0.1, 1.6), k3c = E.out(S.F(3, 0.6, 0.5)), k4 = E.out(S.F(4, 0.45, 0.5)), k5 = E.out(S.B(5, 0.6)), k5b = E.out(S.F(5, 0.7, 0.4));
    fade(kB, () => {
      const my = 640, gap = 14 + 52 * open;
      beam(170, 270, 540, my - 90, 60, k2 * (0.7 + 0.3 * Math.sin(S.t * 6) ** 2));
      fade(k2, () => lamp(150, 290, 40, BLUE));
      for (const sg of [-1, 1]) for (let i = 0; i < 11; i++) {
        const x = sg > 0 ? 540 + gap / 2 + 84 + i * 40 : 540 - gap / 2 - 84 - i * 40; if (x < 60 || x > 1020) continue;
        circ(x, my - 34, 19, COL.sun); circ(x, my + 34, 19, COL.sun);
      }
      for (const sg of [-1, 1]) fillPath(COL.accent, () => { ctx.roundRect(540 + sg * gap / 2 + (sg > 0 ? 0 : -64), my - 104, 64, 208, 22); });
      note('细胞外', 960, my - 110, COL.dim, 1, 34, 'right'); note('细胞内', 960, my + 140, COL.dim, 1, 34, 'right');
      // 正离子
      fade(k3 * (1 - 0.6 * k5), () => IONS.forEach(n => {
        const u = ((S.t - S.beat(3)) * 0.42 + n.ph) % 1, y = lerp(400, 1010, u), sp = u < 0.4 ? (0.4 - u) / 0.4 : (u - 0.4) / 0.6;
        const x = 540 + (u < 0.4 ? n.o : n.o2) * sp, a = Math.min(1, u * 8, (1 - u) * 6);
        fade(a, () => { circ(x, y, 17, COL.hot); pen(COL.on, 4); ctx.beginPath(); ctx.moveTo(x - 8, y); ctx.lineTo(x + 8, y); ctx.moveTo(x, y - 8); ctx.lineTo(x, y + 8); ctx.stroke(); });
      }));
      fade(k3c * (1 - k5), () => chip('0.2 毫秒打开', 800, 420, COL.ink, 1, 36));
      // 电信号
      fade(k3 * (1 - k5), () => {
        const x0 = 130, x1 = 950, y0 = 1230, n = 80, pts = [];
        for (let i = 0; i <= n * clamp(k3b); i++) { const u = i / n; pts.push([lerp(x0, x1, u), y0 - 130 * Math.exp(-(((u - 0.45) / 0.09) ** 2))]); }
        if (pts.length > 1) path(pts, COL.hot, 8);
        note('电信号', 130, 1140, COL.ink, 1, 34, 'left');
      });
      fade(k4, () => { chip('通道视紫红质', 760, 330, COL.ink, 1, 42); });
      // 换三种细胞都行
      fade(k5, () => {
        ['蛙卵', '人的细胞', '仓鼠细胞'].forEach((s, i) => { const x = 230 + i * 310, a = E.out(S.B(5, 0.4, i * 0.35)); fade(a, () => { circ(x, 1090, 78, i ? COL.panel : '#EADBA8'); circ(x + 56, 1040, 14, BLUE); circ(x - 60, 1060, 14, BLUE); check(x, 1090, 1.2, a); note(s, x, 1232, COL.ink, 1, 36); }); });
      });
      fade(k5b, () => big('2003', 800, 900, COL.hot, 1, 96));
    });
  };

  // ======================================================================================= neuron：装进神经细胞，再进活的大脑
  HERO.neuron = S => {
    if (S.cover) {                                                      // 封面：一束蓝光打在一个神经细胞上
      beam(960, 620, 520, 1120, 120, 1); lamp(960, 600, 60, BLUE);
      neuron(480, 1140, 1.45, 1, 0.9);
      return;
    }
    const kB = E.io(S.B(4, 0.6)), k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.B(1, 1.0)), k1b = E.out(S.F(1, 0.5, 0.6)), k1c = S.F(1, 0.65, 1.0), k3 = E.out(S.F(3, 0.1, 0.4)), k3b = E.out(S.F(3, 0.6, 0.5));
    const c2 = S.cues[2], T = [c2.t0 + 0.08 * c2.dur, c2.t0 + 0.6 * c2.dur, c2.t0 + 0.6 * c2.dur + 0.32, c2.t0 + 0.6 * c2.dur + 0.64];
    const fl = Math.max(0, ...T.map(t => (S.t >= t && S.t < t + 0.28) ? 1 - (S.t - t) / 0.28 : 0));
    fade(1 - kB, () => {
      // 戴瑟罗斯和那封信
      fade(k0 * (1 - 0.0), () => { img('kd', { x: 90, y: 280, w: 170, h: 214 }, { fit: 'cover', rad: 10, focus: [0.5, 0.3] }); note('戴瑟罗斯', 284, 350, COL.ink, 1, 40, 'left'); note('斯坦福', 284, 410, COL.dim, 1, 32, 'left'); credit('kd', 284, 470, { size: 15, align: 'left' }); });
      fade(k0 * (1 - S.B(2, 0.4)), () => {
        const u = k1, ex = lerp(900, 620, u), ey = 420 - Math.sin(u * Math.PI) * 90 + (1 - k0) * 40;
        fillPath(COL.panel, () => { ctx.roundRect(ex - 60, ey - 40, 120, 80, 8); }); path([[ex - 60, ey - 40], [ex, ey + 6], [ex + 60, ey - 40]], COL.ink, 4);
        if (u < 0.2) note('纳格尔', ex, ey - 62, COL.dim, 1, 30);
      });
      // 培养皿里的神经细胞
      fade(k0, () => {
        pen(rgba(COL.ink, 0.55), 5); ctx.beginPath(); ctx.ellipse(520, 820, 440, 270, 0, 0, 7); ctx.stroke();
        beam(820, 270, 470, 820, 100, fl); fade(S.B(2, 0.3), () => lamp(840, 290, 38, BLUE));
        neuron(470, 820, 0.95, clamp(k1c), fl);
      });
      // 光和放电：上面一行是光，下面一行是信号
      fade(S.B(2, 0.3), () => {
        const x0 = 130, x1 = 950, tx = t => lerp(x0, x1, clamp((t - c2.t0) / (c2.dur + 0.6)));
        note('光', 80, 1158, COL.accent, 1, 32, 'left'); note('信号', 80, 1262, COL.hot, 1, 32, 'left');
        path([[x0 + 40, 1170], [x1, 1170]], rgba(COL.ink, 0.3), 3);
        const now = tx(S.t), pts = [[x0 + 40, 1270]];
        T.forEach(t => { if (S.t >= t) { const x = tx(t); fillPath(BLUE, () => { ctx.roundRect(x - 9, 1126, 18, 46, 4); }); pts.push([x - 6, 1270], [x, 1196], [x + 8, 1284], [x + 14, 1270]); } });
        pts.push([Math.max(now, x0 + 40), 1270]); path(pts.filter(p => p[0] >= x0 + 40), COL.hot, 7);
      });
      fade(k3, () => big('2005', 850, 620, COL.hot, 1, 84));
      fade(k3b, () => chip('光遗传学', 800, 720, COL.ink, 1, 48));
    });
    if (kB <= 0.01) return;
    // --- 活的小鼠
    const k4 = E.io(S.F(4, 0.45, 1.0)), k5 = E.out(S.B(5, 0.6)), k6 = S.B(6, 0.3), k6b = E.out(S.F(6, 0.3, 0.4));
    fade(kB, () => {
      const m = mouse(430, 930, 2.3, { whisk: k6 > 0 ? Math.sin(S.t * 24) * 0.22 : 0 });
      const fy = lerp(250, m.hy - 30, k4);
      path([[m.hx, 245], [m.hx, fy]], COL.ink, 9);
      const on = k5 * (0.65 + 0.35 * Math.sin(S.t * 9) ** 2);
      fade(on, () => { ctx.globalAlpha *= 0.55; circ(m.hx, m.hy + 6, 62, BLUE); });
      note('光纤', m.hx + 26, 330, COL.ink, 1, 40, 'left'); big('2007', 240, 360, COL.hot, k4, 84);
      // 放大看：只有装了蛋白的那一种亮
      fade(k5, () => {
        const zx = 820, zy = 520, zr = 150; circ(zx, zy, zr, COL.panel);
        for (let i = 0; i < 14; i++) { const g = i * 2.4, r = 30 + (i * 37) % 95, x = zx + Math.cos(g) * r, y = zy + Math.sin(g) * r; i % 3 === 0 ? circ(x, y, 17 + 3 * Math.sin(S.t * 9), BLUE) : circ(x, y, 14, GREY); }
        path([[m.hx + 30, m.hy - 10], [zx - zr * 0.8, zy + zr * 0.62]], rgba(COL.ink, 0.5), 3);
        note('只亮这一种', zx, zy + zr + 50, COL.accent, 1, 36);
      });
      fade(k6b, () => { for (let i = 0; i < 3; i++) path([[905 + i * 26, 900 - i * 40], [945 + i * 30, 880 - i * 46]], COL.hot, 7); chip('胡须动了', 800, 1180, COL.ink, 1, 44); });
    });
  };

  // ======================================================================================= found：清醒和记忆
  HERO.found = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.B(1, 0.6)), wake = E.out(S.F(1, 0.42, 0.3)), k2 = E.io(S.B(2, 0.6)), k2b = E.out(S.F(2, 0.55, 0.4)), k3 = E.out(S.B(3, 0.6)), k3b = E.out(S.F(3, 0.45, 0.3)), k4 = E.out(S.F(4, 0.3, 0.5)), k5 = E.io(S.B(5, 0.5));
    // 开关
    const sw = lerp(1, 0.5, k1), sx = lerp(540, 250, k1), sy = lerp(560, 330, k1), on = Math.sin(S.t * 2.6) > 0;
    fade(k0, () => {
      ctx.save(); ctx.translate(sx, sy); ctx.scale(sw, sw);
      fillPath(on ? BLUE : GREY, () => { ctx.roundRect(-190, -80, 380, 160, 80); });
      circ(on ? 110 : -110, 0, 62, COL.panel);
      ctx.restore();
      fade(1 - k1, () => { neuron(430, 960, 0.8, 1, on ? 0.9 : 0); note(on ? '开' : '关', 540, 760, on ? COL.accent : COL.dim, 1, 56); });
    });
    // 睡着的小鼠被照醒
    fade(k1 * (1 - k2), () => {
      const m = mouse(480, 800, 1.9, { asleep: wake < 0.5 });
      beam(m.hx + 160, 420, m.hx, m.hy, 46, wake); fade(wake, () => lamp(m.hx + 170, 400, 34, BLUE));
      fade(1 - wake, () => { ['z', 'z', 'Z'].forEach((z, i) => big(z, m.hx + 60 + i * 44, m.hy - 70 - i * 46 + Math.sin(S.t * 2 + i) * 6, COL.dim, 1, 44 + i * 16)); });
      fade(wake, () => chip('醒了', 480, 1080, COL.ink, 1, 48));
    });
    // 记忆：两个盒子
    fade(k2 * (1 - 0.8 * k5), () => {
      ctx.translate(0, 50);
      const box = (x, label, a, fn) => fade(a, () => { fillPath(COL.panel, () => { ctx.roundRect(x, 500, 440, 440, 16); }); note(label, x + 220, 480, COL.ink, 1, 38); fn(x + 220); });
      const brain = (x, y, mode) => { circ(x, y, 74, COL.panel); for (let i = 0; i < 9; i++) { const g = i * 0.7, r = i % 2 ? 46 : 24, px = x + Math.cos(g) * r, py = y + Math.sin(g) * r, hit = i % 3 === 0; circ(px, py, hit && mode ? 13 + 2 * Math.sin(S.t * 10) : 10, hit && mode === 1 ? COL.hot : hit && mode === 2 ? BLUE : GREY); } };
      box(80, '受惊时', 1, x => {
        mouse(x - 20, 820, 0.95, { shake: Math.sin(S.t * 30) * 4 });
        fillPath(COL.sun, () => { ctx.moveTo(x - 150, 540); ctx.lineTo(x - 186, 640); ctx.lineTo(x - 160, 640); ctx.lineTo(x - 176, 720); ctx.lineTo(x - 122, 610); ctx.lineTo(x - 148, 610); ctx.lineTo(x - 126, 540); });
        brain(x + 110, 620, k2b > 0.3 ? 1 : 0);
      });
      box(560, '安全的地方', 0.4 + 0.6 * k3, x => {
        mouse(x - 20, 820, 0.95, { shake: k3b > 0.5 ? Math.sin(S.t * 30) * 4 : 0 });
        beam(x + 190, 520, x + 110, 620, 60, k3b);
        brain(x + 110, 620, k3b > 0.3 ? 2 : 0);
        fade(k3b, () => big('!', x - 150, 660, COL.hot, 1, 110));
      });
      fade(k4 * (1 - k5), () => { arrow(390, 1010, 690, 1010, COL.ink, 6, 1, 20); chip('同一群细胞', 540, 1080, COL.ink, 1, 40); });
    });
    // 更多回路
    ['痛觉', '口渴', '进食', '奖赏', '注意力'].forEach((s, i) => {
      const a = E.back(clamp((S.t - S.beat(5) - 0.15 - i * 0.62) / 0.35)), x = [220, 540, 860, 370, 720][i], y = i < 3 ? 1150 : 1260;
      if (k5 > 0) fade(a, () => chip(s, x, y, COL.ink, 1, 42));
    });
  };

  // ======================================================================================= eye：走向临床
  const CUP = ['..####..', '..####.#', '..######', '..####.#', '..####..', '.######.'];
  HERO.eye = S => {
    const k0 = E.out(S.B(0, 0.6)), dead = E.io(S.F(0, 0.5, 1.0)), k1 = S.F(1, 0.35, 1.4), k2 = E.out(S.B(2, 0.6)), k2b = E.out(S.F(2, 0.55, 0.6)), k3 = E.out(S.B(3, 0.5)), k3b = E.out(S.F(3, 0.3, 0.5));
    const ex = 690, ey = 610, er = 250;
    fade(k0, () => {
      // 桌上的杯子
      fillPath(COL.sun, () => { ctx.roundRect(96, 560, 92, 120, 10); }); ring(196, 612, 26, COL.sun, 12); fillPath(GREY, () => { ctx.roundRect(70, 684, 200, 16, 6); });
      // 眼球：朝左看
      circ(ex, ey, er, COL.panel);
      oval(ex - er + 34, ey, 40, 86, rgba(COL.accent, 0.55));
      pen(COL.hot, 16); ctx.beginPath(); ctx.arc(ex, ey, er - 12, -1.05, 1.05); ctx.stroke();
      for (let i = 0; i < 11; i++) {
        const g = -0.95 + i * 0.19, c = Math.cos(g), s = Math.sin(g);
        fade(1 - 0.85 * dead, () => circ(ex + c * (er - 40), ey + s * (er - 40), 13, COL.mint));               // 感光细胞
        const got = clamp(k1 * 11 - i);
        circ(ex + c * (er - 86), ey + s * (er - 86), 13, got > 0.5 ? BLUE : GREY);                                // 还活着的细胞
      }
      fade(dead * (1 - k2), () => note('感光细胞没了', ex - 20, ey - er - 30, COL.hot, 1, 36));
      fade(clamp(k1) * (1 - k2), () => note('装上感光蛋白', ex - 60, ey + er + 56, COL.accent, 1, 36));
      // 眼镜和光
      fade(k2, () => {
        fillPath(COL.ink, () => { ctx.roundRect(330, ey - 110, 34, 220, 12); }); path([[346, ey - 110], [420, ey - 190], [700, ey - 300]], COL.ink, 8);
        beam(364, ey, ex + er - 96, ey, 150, 0.6 + 0.4 * Math.sin(S.t * 7) ** 2, ORANGE);
        note('发光的眼镜', 340, ey + 170, COL.ink, 1, 34);
      });
    });
    // 下面：他看到的
    const V = { x: 150, y: 960, w: 780, h: 330 };
    fade(k0, () => {
      fillPath(mix(COL.panel, COL.ink, 0.15 + 0.8 * dead), () => { ctx.roundRect(V.x, V.y, V.w, V.h, 16); });
      note('他看到的', V.x + 20, V.y - 18, COL.dim, 1, 32, 'left');
      fade(1 - dead, () => { fillPath(COL.sun, () => { ctx.roundRect(V.x + 300, V.y + 80, 130, 170, 12); }); ring(V.x + 446, V.y + 150, 36, COL.sun, 16); });
      fade(k2b, () => { ctx.globalAlpha *= 0.55; CUP.forEach((r, j) => [...r].forEach((ch, i) => { if (ch === '#') fillPath(COL.sun, () => { ctx.rect(V.x + 250 + i * 34, V.y + 64 + j * 34, 30, 30); }); })); });
      fade(k3, () => { ctx.globalAlpha *= 0.55; fillPath(COL.panel, () => { ctx.roundRect(V.x + V.w - 60 - 250 * k3, V.y + 150, 250, 70, 35); }); });
    });
    fade(k3b, () => chip('临床试验中 · 部分视力', 690, 925, COL.ink, 1, 34));
  };
})();
