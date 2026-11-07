'use strict';
// 一场大雪撒下去的盐，最后流到哪儿去了 —— 竖屏 1080×1920，blueprint + line（蓝图纸上白线稿）。
// drain：路面盐水 → 雨水篦子 → 雨水管（雨污两套管）→ 河边排口 → 进河；底部旅程条同步点亮
// stay：渗进土里的那股；氯离子不分解、年年积；树叶尖枯、钢筋锈；含盐雪禁堆树坑绿地
// moment：雪后清晨，雪堆边的雨水篦子和一圈盐水渍；结尾盐渍还在
(() => {
  const CX = W / 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const BRINE = '#7FD4F0', SNOW = '#EAF2F8', SOIL = '#6E5638', RUST = '#D4713B', GRASS = '#79B56B';
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 34, weight: 800, bg: c, color: COL.bg, align: 'center', h: 58, rad: 10, ...o }); ctx.restore(); };
  const lab = (s, x, y, o = {}) => txt(s, x, y, { size: 34, weight: 700, color: COL.ink, ...o });

  // ---------- 小零件 ----------
  // 流动线：沿路径走的短划（p 处画若干段）
  const flowSegs = (pts, p, S, col = BRINE, lw = 7, n = 9) => {
    if (p <= 0) return;
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.globalAlpha = 0.95;
    // 路径折线取 t∈[0,1] 的点
    const lens = []; let L = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); lens.push(d); L += d; }
    const at = t => {
      let dd = t * L;
      for (let i = 0; i < lens.length; i++) {
        if (dd <= lens[i] || i === lens.length - 1) { const k = lens[i] ? dd / lens[i] : 0; return [lerp(pts[i][0], pts[i + 1][0], k), lerp(pts[i][1], pts[i + 1][1], k)]; }
        dd -= lens[i];
      }
    };
    for (let i = 0; i < n; i++) {
      const t = (S.t * 0.55 + i / n) % 1;
      if (t > p) continue;
      const [x1, y1] = at(t), [x2, y2] = at(Math.min(t + 0.035, 1));
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    }
    ctx.restore();
  };
  // 雪堆：一座鼓包雪丘（平底坐地，不是一串圆）
  const snowbank = (x, y, w, a = 1) => {
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = SNOW;
    ctx.beginPath();
    ctx.moveTo(x - w / 2, y);
    ctx.quadraticCurveTo(x - w * 0.4, y - w * 0.2, x - w * 0.24, y - w * 0.24);
    ctx.quadraticCurveTo(x - w * 0.1, y - w * 0.46, x + w * 0.1, y - w * 0.38);
    ctx.quadraticCurveTo(x + w * 0.32, y - w * 0.32, x + w * 0.5, y);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  };
  // 雨水篦子：立口小箱 + 栅条
  const grate = (x, y, w, h, o = {}) => {
    ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
    strokeR({ x, y, w, h }, COL.ink, 5, 8);
    for (let i = 1; i < 4; i++) line(x + (w / 4) * i, y + 6, x + (w / 4) * i, y + h - 6, COL.ink, 4);
    ctx.restore();
  };
  // 氯离子芯片
  const cl = (x, y, r, a = 1) => {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = COL.accent; ctx.lineWidth = 3.5; ctx.fillStyle = rgba(COL.accent, 0.25);
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    txt('Cl⁻', x, y + r * 0.34, { size: r * 0.95, weight: 900, fam: F.disp, color: COL.accent, align: 'center' });
    ctx.restore();
  };
  // 箭头
  const ar = (x1, y1, x2, y2, c, k = 1, lw = 6) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha = k; arrow(x1, y1, x2, y2, c, lw, 1, 14); ctx.restore(); };

  // ======================================================================
  // drain：跟着盐水走（5 句）
  HERO.drain = S => {
    const gy = 620;                                   // 地平线
    // 地面与人行道
    line(80, gy, 1010, gy, COL.ink, 7);
    line(80, gy, 80, gy - 150, COL.faint, 3, 1, [8, 8]);
    // 马路（右高左低的坡，向篦子倾）
    const roadY = x => gy - 10 - (x - 300) * 0.06;    // 路面微坡向右下
    // 篦子在路缘
    grate(640, gy - 66, 100, 56);
    tagP('雨水篦子', 690, gy - 110, COL.panel, S.W(1, '雨水篦子', 0.5), { color: COL.ink });
    // 雪堆在路边
    snowbank(240, gy - 40, 260, 0.95);
    tagP('路边雪堆', 240, gy - 150, COL.panel, S.B(0, 0.4), { color: COL.ink });
    // 句1：盐水顺路面往低处流
    flowSegs([[280, roadY(280) - 6], [480, roadY(480) - 6], [638, gy - 40]], E.io(S.B(0, 1.0)), S);
    // 句2：钻进篦子
    flowSegs([[638, gy - 30], [690, gy - 8], [690, gy + 40]], E.io(S.B(1, 0.8)), S);
    // 句3：雨污两套管——雨水管向右通排口，污水管向下（虚线通污水厂）
    const pipeY = gy + 130;
    const pk2 = E.io(S.B(2, 0.8));
    line(690, gy + 40, 690, pipeY, COL.ink, 6);
    // 岔口
    if (pk2 > 0) {
      ctx.save(); ctx.globalAlpha = pk2;
      line(690, pipeY, 940, pipeY + 30, COL.accent, 9);                     // 雨水管（亮）
      line(690, pipeY, 560, pipeY + 120, COL.faint, 6, 0.9, [14, 12]);      // 污水管（虚）
      ctx.restore();
      tagP('雨水管', 830, pipeY - 24, COL.accent, pk2, { color: COL.on });
      tagP('污水管→污水厂', 470, pipeY + 150, COL.panel, S.W(3, '污水厂', 0.4), { color: COL.ink });
    }
    flowSegs([[690, gy + 44], [690, pipeY], [940, pipeY + 30]], E.io(S.B(3, 1.0)), S);
    // 句4-5：排口 → 河
    const outK = E.io(S.B(4, 0.8));
    line(940, pipeY + 30, 985, pipeY + 30, COL.accent, 9, outK);            // 排口管口
    // 河：右下角水面波纹（句5排口才出现，免得先认成别的）
    const wvK = E.io(S.B(4, 0.7));
    if (wvK > 0) {
      ctx.save(); ctx.strokeStyle = BRINE; ctx.lineWidth = 5; ctx.globalAlpha = 0.8 * wvK;
      for (let i = 0; i < 3; i++) { const yy = pipeY + 90 + i * 46; ctx.beginPath(); for (let x = 820; x <= 1020; x += 10) { const y = yy + Math.sin(x * 0.05 + S.t * 2 + i) * 8; x === 820 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
      ctx.restore();
    }
    tagP('河', 950, pipeY + 220, COL.blue, S.W(4, '河', 0.4), { color: COL.on });
    flowSegs([[988, pipeY + 30], [1010, pipeY + 70], [980, pipeY + 110]], outK, S);
    // 底部旅程条：马路 → 篦子 → 雨水管 → 排口 → 河
    const g = { x: 110, y: 1030, w: 860, h: 150 };
    card(g, {});
    const nodes = ['马路', '篦子', '雨水管', '排口', '河'];
    const lit = [S.B(0), S.B(1), S.B(2), S.B(3), S.B(4)];
    const nx = i => g.x + 90 + (g.w - 180) * (i / 4);
    line(nx(0), g.y + 60, nx(4), g.y + 60, COL.faint, 5);
    nodes.forEach((n, i) => {
      const k = pop(lit[i]);
      ctx.save(); ctx.translate(nx(i), g.y + 60); ctx.scale(k, k);
      ctx.fillStyle = i === 0 ? COL.panel : COL.accent; ell(0, 0, 16, 16);
      ctx.restore();
      lab(n, nx(i), g.y + 118, { align: 'center', size: 32, color: lit[i] > 0 ? COL.ink : COL.dim });
    });
  };

  // ======================================================================
  // stay：它赖着不走（5 句）
  HERO.stay = S => {
    const gy = 560;                                    // 地面
    line(80, gy, 1010, gy, COL.ink, 7);
    // 草 + 树
    ctx.save(); ctx.strokeStyle = GRASS; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let i = 0; i < 9; i++) { const x = 120 + i * 42; line(x, gy, x + 6, gy - 26 - h1(i) * 14, GRASS, 4); }
    ctx.restore();
    // 树：干 + 冠 + 根
    const tx = 800;
    line(tx, gy, tx, gy - 190, '#8A6242', 16);
    ctx.save(); ctx.fillStyle = rgba(GRASS, 0.5); ell(tx, gy - 260, 150, 110); ctx.restore();
    ctx.strokeStyle = GRASS; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(tx, gy - 260, 150, 0, 7); ctx.stroke();
    line(tx, gy, tx - 70, gy + 90, '#8A6242', 9); line(tx, gy, tx + 60, gy + 80, '#8A6242', 9); line(tx, gy, tx - 10, gy + 110, '#8A6242', 9); // 根
    // 土层
    ctx.save(); ctx.globalAlpha = 0.5; ctx.fillStyle = SOIL; ctx.fillRect(80, gy + 8, 930, 420); ctx.restore();
    line(80, gy + 8, 1010, gy + 8, COL.ink, 4);
    // 句1：雪水渗进土里（下渗箭头 + 水痕）
    const k0 = S.B(0, 0.9);
    flowSegs([[240, gy - 60], [300, gy + 40], [330, gy + 200]], k0, S, BRINE, 6, 6);
    flowSegs([[430, gy - 40], [430, gy + 80], [400, gy + 240]], k0 * 0.9, S, BRINE, 6, 6);
    ctx.save(); ctx.globalAlpha = 1 - S.B(3, 0.8);                   // 句4起收掉前面讲过的签
    tagP('渗进土里', 330, gy + 260, COL.blue, S.W(0, '土里', 0.4), { color: COL.on });
    ctx.restore();
    // 句2：氯离子不分解——Cl⁻ 芯片出现且不走；旁边一片叶子淡去（对照）
    const k1 = S.B(1, 0.8);
    for (let i = 0; i < 6; i++) { const x = 180 + h1(i * 3.3) * 480, y = gy + 60 + h1(i * 7.7) * 300; cl(x, y, 34, k1); }
    // 对照：果皮烂掉消失（下一句开始攒，这句的签就收）
    const fadeK = S.B(1, 0.8);
    if (fadeK > 0) {
      ctx.save(); ctx.globalAlpha = (1 - E.io(S.F(1, 0.7, 1.2))) * fadeK * (1 - S.B(2, 0.6));
      ctx.translate(150, gy - 130); ctx.rotate(-0.4);
      ctx.fillStyle = '#9CC86E'; ell(0, 0, 42, 26);
      line(30, -10, 52, -34, '#7A9A52', 5);
      ctx.restore();
      if (S.W(1, '消失', 0.3) > 0) { ctx.save(); ctx.globalAlpha = 1 - S.B(2, 0.6); tagP('果皮：分解', 150, gy - 60, COL.panel, fadeK, { color: COL.ink }); ctx.restore(); }
    }
    tagP('Cl⁻ 不分解', 400, gy + 400, COL.accent, S.W(1, '不分解', 0.4), { color: COL.on });
    // 句3：年年积——三根增高柱
    const g = { x: 120, y: 990, w: 560, h: 240 };
    card(g, {});
    const yrs = ['今年', '明年', '再一年'];
    yrs.forEach((n, i) => {
      const p = E.io(clamp(S.B(2, 0.6) - i * 0.25));
      const bh = 150 * (0.3 + 0.7 * i / 2) * p;
      const bx = g.x + 90 + i * 160;
      ctx.fillStyle = rgba(COL.accent, 0.8); fillR({ x: bx, y: g.y + 190 - bh, w: 70, h: bh }, COL.accent, 8, p);
      lab(n, bx + 35, g.y + 226, { align: 'center', size: 28, color: COL.dim });
    });
    ctx.save(); ctx.globalAlpha = 1 - S.B(4, 0.6);
    tagP('越攒越多', g.x + 300, g.y - 30, COL.accent, S.W(2, '越攒越多', 0.4), { color: COL.on });
    ctx.restore();
    // 句4：叶尖枯 + 钢筋锈
    const k3 = S.B(3, 0.7);
    if (k3 > 0) {
      ctx.save(); ctx.globalAlpha = k3;
      for (let i = 0; i < 7; i++) { const an = i * 0.9, x = tx + Math.cos(an) * (120 + h1(i) * 40), y = gy - 260 + Math.sin(an) * (86 + h1(i * 5) * 30); ctx.fillStyle = RUST; ell(x, y, 10, 6); }
      ctx.restore();
      tagP('叶尖先枯', tx - 260, gy - 300, COL.hot, S.W(3, '叶尖', 0.4), { color: COL.on });
      // 一根斜放的螺纹钢筋：深色杆身 + 横肋 + 锈斑（放土层右下，躲开底部卡片）
      const rx = 640, ry = gy + 300;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(-0.16); ctx.globalAlpha = k3;
      line(-100, 0, 100, 0, '#9AA7B8', 15);
      ctx.strokeStyle = '#9AA7B8'; ctx.lineWidth = 4;
      for (let i = -4; i <= 4; i++) line(i * 22, -11, i * 22, 11, '#9AA7B8', 4);
      for (let i = 0; i < 8; i++) { ctx.fillStyle = RUST; ell(-82 + h1(i * 13) * 164, -9 + h1(i * 7) * 18, 7, 5); }
      ctx.restore();
      tagP('咬锈钢筋', rx - 40, ry + 92, COL.hot, S.W(3, '钢筋', 0.4), { color: COL.on });
    }
    // 句5：规定——树坑边的红章
    const k4 = S.W(4, '不许', 0.5);
    if (k4 > 0) {
      ctx.save(); ctx.translate(tx + 20, gy - 40); ctx.rotate(0.03); ctx.globalAlpha = pop(k4);
      strokeR({ x: -190, y: -68, w: 380, h: 136 }, COL.hot, 8, 16);
      txt('含盐雪', 0, -8, { size: 52, weight: 900, color: COL.hot, align: 'center' });
      txt('✗ 树坑绿地', 0, 44, { size: 46, weight: 900, color: COL.hot, align: 'center' });
      ctx.restore();
    }
  };

  // ======================================================================
  // 生活里的那一刻：雪后清晨，雪堆旁的雨水篦子和盐水渍
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.translate(CX, 820); ctx.scale(1.32, 1.32); ctx.translate(-CX, -820);   // 场面撑大一点
    // 路面与路缘（蓝图线稿：白线为主）
    line(0, 780, W, 760, COL.ink, 6);                                // 路缘线（微斜）
    line(0, 980, W, 960, COL.faint, 4);
    line(0, 1240, W, 1230, COL.faint, 3, 1, [30, 24]);               // 远处的车道虚线
    // 路灯杆剪影
    line(110, 760, 110, 380, COL.faint, 8);
    line(110, 380, 190, 400, COL.faint, 6);
    ctx.fillStyle = rgba(COL.sun, 0.5); ell(196, 404, 22, 12);
    // 雪堆：沿人行道一排（雪丘坐在路缘线上）
    snowbank(220, 782, 340); snowbank(620, 777, 300, 0.9); snowbank(920, 782, 240, 0.85);
    // 雨水篦子：路缘石带里切开的进水口（不是悬着的格子）
    ctx.save(); ctx.fillStyle = rgba(COL.panel, 0.22); fillR({ x: -40, y: 762, w: 1160, h: 28 }, COL.panel, 6, 0.22); ctx.restore();
    strokeR({ x: -40, y: 762, w: 1160, h: 28 }, COL.ink, 4, 6);
    ctx.save(); ctx.fillStyle = rgba('#0E2233', 0.9); fillR({ x: 516, y: 764, w: 130, h: 24 }, '#0E2233', 6, 0.9); ctx.restore();
    for (let i = 0; i < 4; i++) line(534 + i * 30, 766, 534 + i * 30, 786, COL.ink, 4);
    // 盐水渍：篦子周围一圈转动的虚线白痕
    ctx.save(); ctx.strokeStyle = rgba(SNOW, 0.85); ctx.lineWidth = 5; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -(S.u || 0) * 22;
    ctx.beginPath(); ctx.ellipse(580, 900, 210, 70, -0.02, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(580, 910, 300, 96, -0.02, 0, 7); ctx.stroke();
    ctx.restore();
    // 盐水痕：几道粗些的线流进篦子，篦子下还有滴答（前两秒有明显动作）
    flowSegs([[430, 880], [500, 838], [550, 790]], close ? 0 : E.io(clamp((u - 0.3) / 1.4)), S, BRINE, 9, 12);
    flowSegs([[760, 860], [680, 836], [630, 790]], close ? 0 : E.io(clamp((u - 0.5) / 1.4)), S, BRINE, 9, 12);
    if (!close && u > 1.2) for (let i = 0; i < 4; i++) { const p = (u * 0.9 + i * 0.27) % 1; ctx.globalAlpha = (1 - p) * 0.9; ctx.fillStyle = BRINE; ell(548 + i * 14, 792 + p * 40, 5, 8); }
    ctx.globalAlpha = 1;
    // 残雪颗粒在化（虚线小点往下走）
    if (!close) for (let i = 0; i < 8; i++) { const p = (u * 0.5 + h1(i * 3)) % 1; ctx.globalAlpha = (1 - p) * 0.7; ctx.fillStyle = SNOW; ell(200 + h1(i * 9) * 700, 700 + p * 60, 5, 5); }
    ctx.globalAlpha = 1;
    // 结尾那次：盐水渍的高亮圈亮一下
    if (close) { ctx.save(); ctx.strokeStyle = rgba(COL.accent, 0.9); ctx.lineWidth = 7; ctx.setLineDash([12, 14]); ctx.beginPath(); ctx.ellipse(580, 900, 210, 70, -0.02, 0, 7); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  };

  // ======================================================================
  // 封面主体（newspaper 头版照片位）：雪堆边的篦子 + 白渍圈
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    posterBg('#2E6E96', '#16354A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy);
    const k = Math.min(b.w / 960, b.h / 780); ctx.scale(k, k);
    snowbank(-240, 44, 320); snowbank(180, 40, 280, 0.9);
    line(-480, 40, 480, 30, COL.ink, 7);
    ctx.fillStyle = rgba('#0E2233', 0.9); fillR({ x: -40, y: 56, w: 150, h: 60 }, '#0E2233', 8, 0.9);
    for (let i = 0; i < 4; i++) line(-18 + i * 34, 60, -18 + i * 34, 112, COL.ink, 5);
    ctx.strokeStyle = rgba(SNOW, 0.9); ctx.lineWidth = 6; ctx.setLineDash([12, 14]);
    ctx.beginPath(); ctx.ellipse(35, 170, 260, 86, -0.02, 0, 7); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(35, 180, 350, 110, -0.02, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
    flowSegs([[-140, 150], [-50, 130], [-10, 100]], 1, S, BRINE, 8, 10);
    ctx.restore();
  };
})();
