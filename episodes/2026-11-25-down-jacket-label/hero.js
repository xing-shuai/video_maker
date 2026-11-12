'use strict';
// 羽绒服的"绒子含量"是个啥 —— 竖屏 1080×1920，blueprint + line（蓝图纸上白线稿）。
// inside：两件同标 300 克的衣服，捏下去一鼓一瘪 → 剖面看绒朵锁空气 → 剪开一撮绒：绒子像小伞，绒丝往外钻
// tag：大吊牌——旧"含绒量"绒丝也算数、敢标 90 → 新国标只认"绒子含量" → 再看充绒量、蓬松度
// moment：店里捏着吊牌看；cover：lens 版式主体，一张大吊牌
(() => {
  const CX = W / 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const DOWN = '#F3EDDC', FILA = '#E8A08C', AIR = '#8FD8FF', FABRIC = '#33526E';
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 34, weight: 800, bg: c, color: COL.bg, align: 'center', h: 58, rad: 10, ...o }); ctx.restore(); };
  const lab = (s, x, y, o = {}) => txt(s, x, y, { size: 34, weight: 700, color: COL.ink, ...o });

  // ---------- 小零件 ----------
  // 一朵绒子：小结 + 放射的小伞丝（蒲公英小伞）
  const cluster = (x, y, r, a = 1, lit = 1) => {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y);
    const rr = r * (0.82 + 0.18 * lit);
    ctx.strokeStyle = DOWN; ctx.lineWidth = Math.max(2.5, r * 0.09); ctx.lineCap = 'round';
    const n = 13;
    for (let i = 0; i < n; i++) {
      const an = -Math.PI / 2 + (i - (n - 1) / 2) * (Math.PI * 1.5 / n);
      const bx = Math.cos(an) * rr, by = Math.sin(an) * rr;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(Math.cos(an) * rr * 0.55, Math.sin(an) * rr * 0.55 - r * 0.06, bx, by);
      ctx.stroke();
      ctx.fillStyle = DOWN; ell(bx, by, r * 0.07, r * 0.07);
    }
    ctx.fillStyle = DOWN; ell(0, 0, r * 0.14, r * 0.14);
    ctx.restore();
  };
  // 一根绒丝：细单丝带小芒
  const fila = (x, y, len, rot, a = 1) => {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = FILA; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-len / 2, 0);
    ctx.quadraticCurveTo(0, -len * 0.14, len / 2, 0); ctx.stroke();
    for (let i = -2; i <= 2; i++) {
      const px = i * len * 0.16;
      line(px, 0, px + len * 0.06, -len * 0.1, FILA, 2);
      line(px, 0, px - len * 0.06, len * 0.1, FILA, 2);
    }
    ctx.restore();
  };
  // 静止空气的小点
  const airDots = (x, y, r, a, S, n = 9, sd = 0) => {
    ctx.save(); ctx.fillStyle = AIR; ctx.globalAlpha = a * 0.9;
    for (let i = 0; i < n; i++) {
      const an = h1(i * 7.1 + sd) * Math.PI * 2, d = r * (0.35 + 0.6 * h1(i * 3.3 + sd));
      const wob = Math.sin(S.t * 1.2 + i * 2.1) * 2;
      ell(x + Math.cos(an) * d, y + Math.sin(an) * d * 0.8 + wob, 4, 4);
    }
    ctx.restore();
  };
  // 绗缝格（一格"枕头"剖面）：织物包边 + 里面的绒
  const baffle = (rect, sq, kind, S) => {
    // sq: 0..1 压扁量；kind: 'down' 绒朵 / 'mix' 绒丝多
    const { x, y, w, h } = rect;
    const hh = h * (1 - 0.62 * sq);
    const cy = y + h - hh;                                     // 底部对齐，顶往下塌
    ctx.save();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
    fillR({ x, y: cy, w, h: hh }, rgba(FABRIC, 0.55), 26, 0.9);
    strokeR({ x, y: cy, w, h: hh }, COL.ink, 6, 26);
    ctx.save(); rr({ x: x + 8, y: cy + 8, w: w - 16, h: hh - 16 }, 20); ctx.clip();
    const m = sq;
    if (kind === 'down') {
      const k = Math.max(0.5, 1 - m * 0.55);
      for (let i = 0; i < 4; i++) {
        const px = x + w * (0.2 + 0.2 * i + (h1(i) - 0.5) * 0.05), py = cy + hh * (0.42 + (h1(i * 5) - 0.5) * 0.2);
        cluster(px, py, w * 0.13 * k, 0.95);
      }
      airDots(x + w / 2, cy + hh * 0.42, w * 0.42, 0.8 * (1 - m), S, 10, 3);
    } else {
      for (let i = 0; i < 8; i++) {
        fila(x + w * (0.14 + h1(i * 2.7) * 0.72), cy + hh * (0.25 + h1(i * 6.1) * 0.5), w * 0.2 * (1 - m * 0.4), h1(i * 9.4) * 3 - 1.5, 0.9);
      }
      for (let i = 0; i < 2; i++) cluster(x + w * (0.3 + 0.4 * i), cy + hh * 0.45, w * 0.1 * (1 - m * 0.6), 0.8);
    }
    ctx.restore();
    line(x, cy, x + w, cy, COL.ink, 5);
    ctx.restore();
    return cy;
  };
  const tagLine = (s, x, y, o = {}) => txt(s, x, y, { size: 40, weight: 800, fam: F.sans, color: COL.ink, ...o });

  // ======================================================================
  // inside：捏一把，剪开看（5 句）
  HERO.inside = S => {
    // 上方：两件绗缝格剖面（同标 300 克）
    const bw = 400, bh = 330, gapX = 60;
    const ax = CX - bw - gapX / 2, bx = CX + gapX / 2, by = 330;
    const lab0 = S.B(0, 0.5);
    ctx.save(); ctx.globalAlpha = lab0;
    lab('同标', ax + bw / 2, by - 34, { align: 'center', size: 30, color: COL.dim });
    lab('300 克', CX, by - 34, { align: 'center', size: 38, weight: 900, fam: F.disp, color: COL.accent });
    lab('同标', bx + bw / 2, by - 34, { align: 'center', size: 30, color: COL.dim });
    ctx.restore();
    // 捏下：两件都压扁；松开：鼓的那件弹回，瘪的那件只回一点
    const press = E.io(S.W(0, '捏', 0.7));
    const rel = S.F(0, 0.45, 0.9);
    const relA = E.out(S.W(0, '弹得回来', 0.55));
    const sqA = clamp(press * (1 - relA));
    const sqB = clamp(press * (1 - rel * 0.3));
    baffle({ x: ax, y: by, w: bw, h: bh }, sqA, 'down', S);
    baffle({ x: bx, y: by, w: bw, h: bh }, sqB, 'mix', S);
    if (press > 0.05 && rel < 0.9) {
      ctx.save(); ctx.globalAlpha = press * (1 - rel); ctx.strokeStyle = COL.ink; ctx.lineWidth = 10; ctx.lineCap = 'round';
      for (const xx of [ax + bw / 2, bx + bw / 2]) {
        line(xx - 26, by - 40, xx - 26, by + 18, COL.ink, 10);
        line(xx + 26, by - 40, xx + 26, by + 18, COL.ink, 10);
      }
      ctx.restore();
    }
    tagP('鼓', ax + bw / 2, by - 12, COL.mint, S.W(0, '鼓', 0.4), { color: COL.bg });
    tagP('瘪', bx + bw / 2, by - 12, COL.hot, S.W(0, '瘪', 0.4), { color: COL.on });
    // 句2：鼓那件里空气层亮起来
    const airK = S.W(1, '不动的空气', 0.5);
    if (airK > 0) {
      const cy = by + bh - bh * (1 - 0.62 * sqA);
      ctx.save(); ctx.globalAlpha = airK;
      ctx.strokeStyle = AIR; ctx.lineWidth = 4; ctx.setLineDash([8, 8]);
      ctx.beginPath(); ctx.ellipse(ax + bw / 2, cy + bh * 0.42, bw * 0.42, bh * 0.3, 0, 0, 7); ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
      tagP('不动的空气', ax + bw / 2, cy + bh * 0.42 - 8, COL.blue, airK, { color: COL.on });
    }
    // 下方：剪开一撮绒（句3 起）
    const cutK = E.back(clamp(S.B(2, 0.7)));
    if (cutK > 0.04) {
      const cy = 1020, R = 300 * cutK;
      ctx.save(); ctx.globalAlpha = Math.min(1, cutK);
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(CX, cy, R, 0, 7); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(CX, cy, Math.max(1, R - 6), 0, 7); ctx.clip();
      ctx.fillStyle = rgba(FABRIC, 0.4); ctx.fillRect(CX - R, cy - R, R * 2, R * 2);
      const mixA = clamp(1 - S.B(3, 0.6) * 0.55);
      for (let i = 0; i < 6; i++) {
        const an = h1(i * 5.7) * 6.28, d = R * (0.3 + 0.5 * h1(i * 1.9));
        cluster(CX + Math.cos(an) * d, cy + Math.sin(an) * d * 0.75, R * 0.13, mixA * 0.85);
      }
      for (let i = 0; i < 9; i++) {
        const an = h1(i * 3.1) * 6.28, d = R * (0.25 + 0.55 * h1(i * 8.3));
        fila(CX + Math.cos(an) * d, cy + Math.sin(an) * d * 0.75, R * 0.22, h1(i * 4.4) * 3.14, mixA * 0.85);
      }
      ctx.restore();
      // 剪口
      const snip = S.W(2, '剪开', 0.5);
      if (snip > 0) {
        ctx.save(); ctx.globalAlpha = snip; ctx.strokeStyle = COL.hot; ctx.lineWidth = 6; ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.moveTo(CX - R - 30, cy - R * 0.55); ctx.lineTo(CX + R + 30, cy - R * 0.55); ctx.stroke();
        ctx.setLineDash([]); ctx.restore();
      }
      // 句4：一朵绒子放大出列，伞下虚线圈=锁住的空气
      const zi = S.W(3, '绒子', 0.5);
      if (zi > 0) {
        const zx = CX - R * 0.42, zy = cy - R * 0.15;
        ctx.save(); ctx.globalAlpha = zi;
        airDots(zx, zy, R * 0.42, zi, S, 12, 7);
        ctx.strokeStyle = AIR; ctx.lineWidth = 4; ctx.setLineDash([8, 8]);
        ctx.beginPath(); ctx.ellipse(zx, zy + R * 0.12, R * 0.44, R * 0.3, 0, 0, 7); ctx.stroke();
        ctx.setLineDash([]);
        ctx.restore();
        cluster(zx, zy, R * 0.3, zi, 1);
        tagP('绒子', zx, zy + R * 0.52, COL.mint, zi, { color: COL.bg });
      }
      // 句5：绒丝顺着针眼往外钻（右上破口，几根丝爬出去）
      const si = S.W(4, '绒丝', 0.5);
      if (si > 0) {
        ctx.save(); ctx.globalAlpha = si;
        const hx = CX + R * 0.52, hy = cy - R * 0.62;
        for (let i = 0; i < 5; i++) {
          const p = clamp(S.W(4, '往外钻', 0.8) * 1.3 - i * 0.16);
          const fx = hx + (i - 2) * 34, fy = hy - p * (120 + i * 14);
          fila(lerp(CX + R * 0.25, fx, 0.4 + p * 0.6), lerp(cy + R * 0.15, fy, 0.35 + p * 0.65), 58, -1.2 + h1(i) * 0.5, si);
        }
        ctx.fillStyle = COL.hot; ell(hx, hy, 8, 8); ell(hx + 60, hy + 8, 8, 8);
        ctx.restore();
        tagP('绒丝·往外钻', hx - 40, hy - 170, COL.hot, S.W(4, '往外钻', 0.4), { color: COL.on });
      }
      lab('剪开看里面', 224, cy, { align: 'right', size: 32, color: COL.dim, alpha: clamp(cutK - S.B(3, 0.5)) });
    }
  };

  // ======================================================================
  // tag：吊牌这一行（7 句）
  HERO.tag = S => {
    // 大吊牌（上）
    const tgx = 300, tgy = 330, tgw = 480, tgh = 480;
    ctx.save();
    line(tgx + tgw / 2, tgy - 80, tgx + tgw / 2, tgy + 10, COL.faint, 4);
    ctx.translate(tgx + tgw / 2, tgy + tgh / 2); ctx.rotate(-0.03); ctx.translate(-tgw / 2, -tgh / 2);
    fillR({ x: 0, y: 0, w: tgw, h: tgh }, COL.panel, 18, 0.97);
    strokeR({ x: 0, y: 0, w: tgw, h: tgh }, COL.ink, 6, 18);
    ctx.strokeStyle = COL.faint; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(tgw / 2, 26, 10, 0, 7); ctx.stroke();
    ctx.restore();
    const rows = { x: tgx + 56, w: tgw - 112 };
    const ry = i => tgy + 108 + i * 96;
    // 固定行
    tagLine('白鸭绒', rows.x, ry(0), { color: COL.dim });
    // 第 1 行：旧写法 → 新写法（句1 亮"含绒量"，句3 换成"绒子含量"）
    const oldK = S.W(0, '含绒量', 0.4), newK = S.W(2, '绒子含量', 0.5);
    const showOld = oldK * (1 - E.io(S.F(2, 0.25, 0.6)));
    if (showOld > 0) tagLine('含绒量 90%', rows.x, ry(1), { color: COL.hot, alpha: showOld });
    if (newK > 0) {
      const k = pop(newK);
      ctx.save(); ctx.translate(rows.x, ry(1)); ctx.scale(k, k);
      tagLine('绒子含量 90%', 0, 0, { color: COL.accent });
      ctx.restore();
      strokeR({ x: rows.x - 18, y: ry(1) - 54, w: rows.w + 30, h: 74 }, COL.accent, 6, 12, newK);
    }
    // GB 标准号只在新行出现时亮一阵，句 5 前收掉（不占字数）
    const gbK = newK * (1 - E.io(S.B(4, 0.8)));
    if (gbK > 0) txt('GB/T 14272-2021', tgx + tgw / 2, tgy + tgh - 30, { size: 26, fam: F.mono, color: COL.dim, align: 'center', alpha: gbK });
    // 第 2、3 行随旁白逐行出现（句5、句7）
    const fillK = S.W(4, '充绒量', 0.4), loftK = S.W(6, '蓬松度', 0.4);
    if (fillK > 0) {
      tagLine('充绒量 150g', rows.x, ry(2), { color: COL.accent, alpha: fillK });
      strokeR({ x: rows.x - 18, y: ry(2) - 54, w: rows.w + 30, h: 74 }, COL.accent, 6, 12, fillK);
    }
    if (loftK > 0) {
      tagLine('蓬松度 600', rows.x, ry(3), { color: COL.accent, alpha: loftK });
      strokeR({ x: rows.x - 18, y: ry(3) - 54, w: rows.w + 30, h: 74 }, COL.accent, 6, 12, loftK);
    }

    // 下方：一撮绒的成分条（句1-4），之后换成充绒量温度尺（句5-6）
    const by = 920;
    const barK = clamp(1 - S.B(4, 0.7));
    if (barK > 0) {
      ctx.save(); ctx.globalAlpha = barK;
      const g = { x: 90, y: by, w: 900, h: 120 };
      const sx = [g.x, g.x + g.w * 0.55, g.x + g.w * 0.9, g.x + g.w];
      fillR({ x: sx[0], y: g.y, w: sx[1] - sx[0], h: g.h }, rgba(COL.mint, 0.85), 14, 0.9);
      fillR({ x: sx[1], y: g.y, w: sx[2] - sx[1], h: g.h }, rgba(FILA, 0.8), 14, 0.9);
      fillR({ x: sx[2], y: g.y, w: sx[3] - sx[2], h: g.h }, rgba(COL.faint, 0.5), 14, 0.9);
      lab('绒子', (sx[0] + sx[1]) / 2, g.y + g.h / 2 + 12, { align: 'center', size: 34, weight: 900, color: COL.bg });
      lab('绒丝', (sx[1] + sx[2]) / 2, g.y + g.h / 2 + 12, { align: 'center', size: 30, weight: 900, color: COL.bg });
      lab('毛片', (sx[2] + sx[3]) / 2, g.y + g.h / 2 + 10, { align: 'center', size: 22, color: COL.ink });
      // 句1-2：旧算法把前两段一起算
      const braceK = S.W(0, '都算数', 0.5);
      if (braceK > 0 && newK <= 0) {
        ctx.save(); ctx.globalAlpha = braceK; ctx.strokeStyle = COL.hot; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(sx[0] + 6, g.y + g.h + 16); ctx.lineTo(sx[2] - 6, g.y + g.h + 16); ctx.stroke();
        line(sx[0] + 6, g.y + g.h + 16, sx[0] + 6, g.y + g.h + 34, COL.hot, 6);
        line(sx[2] - 6, g.y + g.h + 16, sx[2] - 6, g.y + g.h + 34, COL.hot, 6);
        ctx.restore();
        tagP('都算进 90', (sx[0] + sx[2]) / 2, g.y + g.h + 84, COL.hot, S.W(1, '九十', 0.4), { color: COL.on });
      }
      // 句3：新算法只算绒子；绒丝段打叉
      if (newK > 0) {
        ctx.save(); ctx.globalAlpha = newK;
        ctx.strokeStyle = COL.accent; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.moveTo(sx[0] + 6, g.y + g.h + 16); ctx.lineTo(sx[1] - 6, g.y + g.h + 16); ctx.stroke();
        line(sx[0] + 6, g.y + g.h + 16, sx[0] + 6, g.y + g.h + 34, COL.accent, 6);
        line(sx[1] - 6, g.y + g.h + 16, sx[1] - 6, g.y + g.h + 34, COL.accent, 6);
        line(sx[1] + 18, g.y + 18, sx[2] - 18, g.y + g.h - 18, COL.on, 7);
        line(sx[2] - 18, g.y + 18, sx[1] + 18, g.y + g.h - 18, COL.on, 7);
        ctx.restore();
        tagP('只算成朵的', (sx[0] + sx[1]) / 2, g.y + g.h + 84, COL.accent, newK, { color: COL.on });
      }
      // 句4：50% 门槛线 + "低于就不许叫"的判定条
      const halfK = S.W(3, '一半', 0.5);
      if (halfK > 0) {
        const mid = (sx[0] + sx[1]) / 2;
        ctx.save(); ctx.globalAlpha = halfK;
        line(mid, g.y - 14, mid, g.y + g.h + 14, COL.on, 5, 1, [10, 8]);
        lab('一半', mid, g.y - 30, { align: 'center', size: 28, color: COL.on });
        ctx.restore();
        tagP('✗ 不许叫羽绒服', mid, g.y + g.h + 156, COL.hot, S.W(3, '羽绒服', 0.4), { color: COL.on });
      }
      lab('一撮绒', g.x + g.w - 30, g.y - 30, { align: 'right', size: 28, color: COL.dim });
      ctx.restore();
    }
    // 句5-6：充绒量温度尺（横尺 + 两个克数刻度）
    const rulerK = S.B(4, 0.7);
    if (rulerK > 0) {
      ctx.save(); ctx.globalAlpha = rulerK;
      const g = { x: 90, y: by + 60, w: 900, h: 200 };
      card(g, {});
      // 温度横尺：充绒量 → 0℃ ~ -20℃ 的经验对应
      const tx0 = g.x + 110, tx1 = g.x + g.w - 110, ty = g.y + 100;
      lab('充绒量', tx0 - 16, ty + 10, { align: 'right', size: 30, color: COL.dim });
      line(tx0, ty, tx1, ty, COL.ink, 6);
      for (const [fx, t] of [[0, '0℃'], [1, '-20℃']]) {
        const xx = lerp(tx0, tx1, fx);
        line(xx, ty - 14, xx, ty + 14, COL.ink, 5);
        lab(t, xx, ty + 62, { align: 'center', size: 32, fam: F.disp, color: COL.ink });
      }
      // 两个克数气泡压在尺上
      const g100 = pop(S.W(5, '一百克', 0.4)), g200 = pop(S.W(5, '两百克', 0.4));
      tagP('≈100g', tx0 + 30, ty - 60, COL.accent, g100, { color: COL.on });
      tagP('≈200g', tx1 - 30, ty - 60, COL.accent, g200, { color: COL.on });
      txt('经验数', g.x + g.w / 2, g.y + g.h - 24, { size: 26, color: COL.dim, align: 'center', alpha: S.W(5, '经验数', 0.4) });
      ctx.restore();
    }
  };

  // ======================================================================
  // 生活里的那一刻：店里捏着吊牌看
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 店里：衣架杆 + 挂着的衣服剪影
    line(0, 300, W, 290, COL.faint, 8);
    for (let i = 0; i < 3; i++) {
      const hx = 190 + i * 330;
      ctx.strokeStyle = COL.faint; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(hx, 282, 18, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
      line(hx, 300, hx, 312, COL.faint, 5);
      line(hx - 90, 330, hx + 90, 330, COL.faint, 5);
    }
    // 近处这件羽绒服
    const jx = 300, jy = 330;
    ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.fillStyle = rgba(FABRIC, 0.65);
    ctx.beginPath();
    ctx.moveTo(jx - 150, jy + 30); ctx.quadraticCurveTo(jx - 170, jy - 10, jx - 70, jy - 20);
    ctx.quadraticCurveTo(jx, jy - 70, jx + 70, jy - 20);
    ctx.quadraticCurveTo(jx + 170, jy - 10, jx + 150, jy + 30);
    ctx.lineTo(jx + 165, jy + 560); ctx.lineTo(jx - 165, jy + 560); ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (let i = 1; i < 6; i++) { const yy = jy + 40 + i * 86; ctx.beginPath(); ctx.moveTo(jx - 162, yy); ctx.quadraticCurveTo(jx, yy + 16, jx + 162, yy); ctx.stroke(); }
    line(jx, jy - 20, jx, jy + 560, COL.faint, 4);
    ctx.restore();
    // 吊牌：拴在拉链边，被手挑起来对着镜头，举定后带着一点晃
    const lift = close ? 1 : E.io(clamp(u / 1.6));
    const sway = close ? 0 : Math.sin(u * 2.6) * lift;
    const tagC = { x: lerp(jx + 130, 620, lift), y: lerp(jy + 300, 620, lift) + sway * 8, s: lerp(0.55, 1.0, lift), r: lerp(0.25, -0.06, lift) + sway * 0.03 };
    ctx.save(); ctx.translate(tagC.x, tagC.y); ctx.rotate(tagC.r); ctx.scale(tagC.s, tagC.s);
    line(-140 * (1 - lift), -160 * (1 - lift) - 20, -12, -150, COL.faint, 4);
    fillR({ x: -190, y: -150, w: 380, h: 300 }, COL.panel, 16, 0.98);
    strokeR({ x: -190, y: -150, w: 380, h: 300 }, COL.ink, 5, 16);
    tagLine('白鸭绒', -150, -78, { size: 30, color: COL.dim });
    tagLine('绒子含量 90%', -150, -10, { size: 40, color: COL.accent });
    tagLine('充绒量 150g', -150, 56, { size: 30, color: COL.dim });
    if (close) strokeR({ x: -162, y: -46, w: 330, h: 60 }, COL.accent, 6, 12);
    ctx.restore();
    // 手：两根指头捏住吊牌下沿
    const handK = close ? 1 : E.out(clamp((u - 0.4) / 1.0));
    ctx.save(); ctx.globalAlpha = handK;
    const hx = tagC.x - 60 * (1 - handK), hy = 1360 - handK * 180;
    ctx.strokeStyle = '#E8C4A6'; ctx.lineCap = 'round';
    line(hx - 40, hy + 160, hx - 30, tagC.y + 110, '#E8C4A6', 46);
    line(hx + 60, hy + 160, hx + 20, tagC.y + 118, '#E8C4A6', 42);
    ctx.fillStyle = '#2F4A66'; fillR({ x: hx - 120, y: hy + 130, w: 240, h: 240 }, '#2F4A66', 30, 1);
    ctx.restore();
    ctx.restore();
  };

  // ======================================================================
  // 封面主体（lens 版式：大吊牌塞进放大镜框）
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    posterBg('#1D5C8F', '#123850', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy);
    const k = Math.min(b.w / 920, b.h / 920); ctx.scale(k, k);
    // 左上一件挂着的羽绒服（和吊牌一起把对象点明）
    ctx.save(); ctx.translate(-140, -240); ctx.rotate(-0.05);
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 9; ctx.fillStyle = rgba(FABRIC, 0.85);
    ctx.beginPath();
    ctx.moveTo(-105, -60); ctx.quadraticCurveTo(-130, -105, -50, -110);
    ctx.quadraticCurveTo(0, -152, 50, -110);
    ctx.quadraticCurveTo(130, -105, 105, -60);
    ctx.lineTo(115, 220); ctx.lineTo(-115, 220); ctx.closePath();
    ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) { const yy = -20 + i * 60; ctx.beginPath(); ctx.moveTo(-110, yy); ctx.quadraticCurveTo(0, yy + 12, 110, yy); ctx.stroke(); }
    line(0, -110, 0, 220, COL.faint, 5);
    ctx.beginPath(); ctx.arc(0, -156, 16, Math.PI * 1.1, Math.PI * 2.05); ctx.stroke();
    ctx.restore();
    // 吊牌挂在衣服前
    ctx.save(); ctx.translate(130, 80); ctx.rotate(-0.07);
    fillR({ x: -220, y: -250, w: 440, h: 500 }, COL.panel, 22, 0.98);
    strokeR({ x: -220, y: -250, w: 440, h: 500 }, COL.ink, 8, 22);
    ctx.strokeStyle = COL.faint; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, -215, 14, 0, 7); ctx.stroke();
    tagLine('吊牌', -180, -150, { size: 32, color: COL.faint });
    tagLine('填充物  白鸭绒', -180, -70, { size: 38, color: COL.dim });
    tagLine('绒子含量  90%', -180, 10, { size: 50, weight: 900, color: COL.accent });
    tagLine('充绒量  150g', -180, 100, { size: 38, color: COL.dim });
    tagLine('GB/T 14272-2021', -180, 195, { size: 27, fam: F.mono, color: COL.faint });
    cluster(150, 170, 52, 1);
    ctx.restore();
    line(130, -135, -30, -300, COL.faint, 5);
    ctx.restore();
  };
})();
