'use strict';
// 按电梯来的为什么不是最近的 —— 竖屏，cream + cutout。
// 颜色分工全片不变：黄 = 近的那部（A），蓝 = 远的那部（B），红 = “停靠”耽误的时间，黑 = 楼和线。
// 楼层、停靠次数是示意场景里设定的；下方色块长短只是示意“行驶 + 停靠”怎么加起来，不代表实测秒数。
(() => {
  const TAU = Math.PI * 2;
  const L = (s, x, y, size = 36, color = COL.ink, align = 'center') => txt(s, x, y, { size, weight: 800, color, align, base: 'middle' });
  const fade = (a, f) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const oval = (x, y, rx, ry, c) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); ctx.fillStyle = c; ctx.fill(); };
  const stroke = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };
  const SLEEVE = '#3D6FB6';

  // 电梯厅里的人：一个圆头加圆身，站在 (x, y 脚下)
  function person(x, y, s = 1, c = COL.ink) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    oval(0, -112, 20, 20, c);
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(-22, -78); ctx.quadraticCurveTo(0, -92, 22, -78); ctx.lineTo(26, 0); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
    ctx.restore();
  }
  // 小车厢（侧剖）：底色 col，门开合 open 0..1，rise 向上 / down 向下的小箭头动画，pax 车里几个人
  function car(cx, cy, w, h, col, open = 0, t = 0, dir = 0, pax = 0, tag = '') {
    ctx.save();
    fillR({ x: cx - w / 2, y: cy - h / 2, w, h }, col, 8);
    strokeR({ x: cx - w / 2, y: cy - h / 2, w, h }, COL.ink, 4, 8);
    const g = (w - 20) / 2 * open;                                   // 门缝
    if (open > 0.02) fillR({ x: cx - g / 2 * 1, y: cy - h / 2 + 6, w: g, h: h - 12 }, COL.panel, 4);
    for (let i = 0; i < pax; i++) oval(cx - 26 + i * 52, cy + 6, 11, 11, COL.ink);
    if (dir) for (let i = 0; i < 2; i++) {
      const p = (t * 1.2 + i * 0.5) % 1, yy = cy + (dir > 0 ? 1 : -1) * (-p * 18 + 9) * (dir > 0 ? 1 : -1);
      ctx.save(); ctx.globalAlpha *= Math.sin(p * Math.PI);
      ctx.beginPath(); ctx.moveTo(cx - 12, yy + 7 * dir * -1 * -1 * 0 + (dir > 0 ? 5 : -5)); ctx.lineTo(cx, yy + (dir > 0 ? -7 : 7)); ctx.lineTo(cx + 12, yy + (dir > 0 ? 5 : -5)); stroke(COL.ink, 4);
      ctx.restore();
    }
    if (tag) L(tag, cx, cy - h / 2 - 2, 26, COL.ink);
    ctx.restore();
  }

  // ===================================================================
  // 生活里的那一刻：电梯厅，两扇电梯门，中间是呼叫按钮，一只手从下面伸进来按“向下”
  // ===================================================================
  function door(x, open) {
    const w = 360, y = 580, h = 600, half = w / 2;
    fillR({ x: x - 12, y: y - 12, w: w + 24, h: h + 12 }, COL.ink, 10);
    fillR({ x, y, w, h }, open > 0.02 ? COL.sun : COL.panel, 4);           // 门开后里面是亮着的轿厢
    if (open > 0.02) {
      fillR({ x: x + 40, y: y + 60, w: w - 80, h: h - 60 }, COL.bg, 4);
      person(x + w / 2 - 50, y + h, 1.5, COL.dim);
      person(x + w / 2 + 60, y + h, 1.3, COL.dim);
    }
    const g = half * open;
    const mc = mix(COL.dim, COL.panel, 0.55);
    fillR({ x, y, w: half - g, h }, mc, 4); fillR({ x: x + half + g, y, w: half - g, h }, mc, 4);
    line(x + half - g, y, x + half - g, y + h, COL.ink, 4); line(x + half + g, y, x + half + g, y + h, COL.ink, 4);
  }
  function indicator(cx, text, dir, on = 1) {
    fillR({ x: cx - 130, y: 410, w: 260, h: 120 }, COL.ink, 14);
    const c = '#FFC83D';
    txt(text, cx + 24, 472, { size: 84, weight: 800, fam: F.disp, color: c, align: 'center', base: 'middle' });
    ctx.save(); ctx.translate(cx - 78, 472);
    ctx.beginPath(); if (dir > 0) { ctx.moveTo(-26, 18); ctx.lineTo(0, -22); ctx.lineTo(26, 18); } else { ctx.moveTo(-26, -18); ctx.lineTo(0, 22); ctx.lineTo(26, -18); }
    ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.restore();
  }
  HERO.moment = S => {
    const close = S.moment === 'close', u = close ? 9 : S.u;
    const reach = E.out(clamp(u / 0.8)), press = E.io(clamp((u - 0.75) / 0.12)), pressed = u > 0.85;
    const arrive = E.io(clamp((u - 1.0) / 1.3));                            // 右边那部（远的）从 12 降到 8 并开门
    const nearT = clamp((u - 0.2) / 2.4);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 240, W, 1100); ctx.clip();
    fillR({ x: 0, y: 240, w: W, h: 1100 }, COL.panel, 0, 0.35);
    fillR({ x: 0, y: 1180, w: W, h: 160 }, COL.sun, 0, 0.45); line(0, 1180, W, 1180, COL.ink, 4, 0.5);
    // 左门：近的那部，数字 6→7→（经过 8）→9 往上走，门一直关着
    const nearN = Math.round(lerp(6, 9, nearT));
    door(110, 0);
    indicator(290, String(close ? 9 : nearN), 1);
    // 右门：远的那部，数字 12→8，到了门打开
    const farN = Math.round(lerp(12, 8, arrive));
    const farOpen = close ? 1 : E.out(clamp((u - 2.3) / 0.6));
    door(610, farOpen);
    indicator(790, String(close ? 8 : farN), -1);
    // 呼叫按钮板
    fillR({ x: 500, y: 770, w: 80, h: 180 }, COL.ink, 14);
    for (let i = 0; i < 2; i++) {
      const by = 825 + i * 70, lit = i === 1 && pressed;
      oval(540, by, 28, 28, lit ? '#FFC83D' : COL.panel); if (lit) { ctx.beginPath(); ctx.arc(540, by, 38, 0, TAU); stroke('#FFC83D', 5); }
      ctx.beginPath(); if (i === 0) { ctx.moveTo(528, by + 7); ctx.lineTo(540, by - 9); ctx.lineTo(552, by + 7); } else { ctx.moveTo(528, by - 7); ctx.lineTo(540, by + 9); ctx.lineTo(552, by - 7); }
      stroke(COL.ink, 5);
    }
    // 手：从画面下方伸进来，食指按在“向下”上
    const hy = lerp(1500, 912, reach) + press * 18;
    fillR({ x: 540 - 80, y: hy + 250, w: 160, h: 400 }, SLEEVE);
    fit({ x: 540 - 75, y: hy - 6, w: 200, h: 300 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: SLEEVE }), 'bottom');
    ctx.restore();
  };

  // ===================================================================
  // 主场景：楼的剖面（上），“谁先到”的估算条（下）
  // ===================================================================
  const FL0 = 6, FL1 = 12, FH = 96;
  const yc = f => 338 + (FL1 - f) * FH;                             // 第 f 层的中心 y
  const AX = 450, BX = 690, CW = 210, CH = 64;                       // 两个井道的中心 x，车厢宽高
  const YOU = 8;
  // 车的位置（楼层，可为小数）
  function posA(S) {
    const t0 = S.beat(5) + 0.2, t = S.t - t0;
    if (t < 0) return 6;
    if (t < 0.6) return lerp(6, 7, E.io(t / 0.6));
    if (t < 1.5) return 7;
    if (t < 2.3) return lerp(7, 9, E.io((t - 1.5) / 0.8));
    return 9;
  }
  function posB(S) { const t = S.t - (S.beat(5) + 0.2); return t < 0 ? 12 : lerp(12, 8, E.io(clamp(t / 2.6))); }
  const stopA = S => { const t = S.t - (S.beat(5) + 0.2); return (t > 0.6 && t < 1.5) || t > 2.3; };

  // 下面的估算条
  const LANE = { x: 190, fl: 70, stop: 150 };
  function lane(y, col, segs, k, label, lc) {
    L(label, 120, y, 40, lc);
    let x = LANE.x, total = 0; for (const s of segs) total += s.w;
    const reach = total * clamp(k);
    for (const s of segs) {
      const w = Math.max(0, Math.min(s.w, reach - (x - LANE.x)));
      if (w > 0.5) {
        fillR({ x, y: y - 26, w, h: 52 }, s.stop ? COL.hot : col, 6);
        if (s.stop && w > s.w - 1) L('停', x + s.w / 2, y, 30, COL.on);
      }
      x += s.w;
    }
    return LANE.x + reach;
  }
  const SEG_A = [{ w: LANE.fl }, { w: LANE.stop, stop: 1 }, { w: LANE.fl * 2 }, { w: LANE.stop, stop: 1 }, { w: LANE.fl }];
  const SEG_B = [{ w: LANE.fl * 4 }];

  HERO.dispatch = S => {
    const t = S.t;
    // ---- 楼 ----
    fillR({ x: 150, y: 290, w: 860, h: FH * 7 }, COL.panel, 10, 0.55);
    for (let f = FL0; f <= FL1; f++) {
      const y = yc(f);
      if (f > FL0) line(150, y + FH / 2, 1010, y + FH / 2, COL.dim, 2, 0.5);
      L(String(f), 110, y, 40, f === YOU ? COL.ink : COL.dim);
    }
    // 你在八楼：整层一条黄带 + 人 + 点亮的“向下”
    const you = E.out(S.B(0, 0.5));
    fade(you, () => {
      fillR({ x: 150, y: yc(YOU) - FH / 2, w: 860, h: FH }, COL.sun, 0, 0.28);
      person(220, yc(YOU) + 40, 0.72);
      L('你', 262, yc(YOU) - 4, 36, COL.ink, 'left');
      oval(320, yc(YOU), 18, 18, COL.hot);
      ctx.beginPath(); ctx.moveTo(311, yc(YOU) - 5); ctx.lineTo(320, yc(YOU) + 7); ctx.lineTo(329, yc(YOU) - 5); stroke(COL.on, 4);
    });
    // 井道
    for (const x of [AX, BX]) { fillR({ x: x - CW / 2 - 12, y: 290, w: CW + 24, h: FH * 7 }, COL.bg, 6, 0.0); strokeR({ x: x - CW / 2 - 12, y: 290, w: CW + 24, h: FH * 7 }, COL.ink, 4, 6); }

    // ---- 路线（虚线随时间流动）----
    const flow = (t * 40) % 24;
    const dash = (x1, y1, x2, y2, c) => { ctx.save(); ctx.setLineDash([12, 12]); ctx.lineDashOffset = -flow; line(x1, y1, x2, y2, c, 5); ctx.restore(); };
    const showA = S.B(1, 0.5), showBr = S.B(2, 0.5), back = S.B(4, 0.6);
    const fA = posA(S), fB = posB(S);
    fade(showA * (S.t < S.beat(5) + 0.2 ? 1 : 0.0), () => {
      dash(AX, yc(6) - 28, AX, yc(9) + 4 + (1 - E.out(showA)) * 100, COL.ink);
      for (const f of [7, 9]) { ctx.save(); ctx.translate(AX + 66, yc(f)); oval(0, 0, 0.1, 0.1, COL.hot); ctx.restore(); pill('停', AX + 66, yc(f), { size: 30, bg: COL.hot, color: COL.on, h: 42, align: 'center' }); }
    });
    fade(back * (S.t < S.beat(5) + 0.2 ? 1 : 0), () => {                 // 到了九楼还得掉头回八楼
      ctx.save(); ctx.setLineDash([10, 10]); ctx.lineDashOffset = -flow;
      ctx.beginPath(); ctx.moveTo(AX + 30, yc(9) + 34); ctx.bezierCurveTo(AX + 112, yc(9) + 34, AX + 112, yc(8) - 6, AX + 40, yc(8) - 6); stroke(COL.hot, 5); ctx.restore();
      pill('掉头', AX + 160, yc(8) + 10, { size: 30, bg: COL.hot, color: COL.on, h: 42, align: 'center' });
    });
    fade(showBr * (S.t < S.beat(5) + 0.2 ? 1 : 0), () => {
      dash(BX, yc(12) + 30, BX, yc(8) - 30 + (1 - E.out(showBr)) * -100, COL.ink);
      ctx.beginPath(); ctx.moveTo(BX - 14, yc(8) - 36); ctx.lineTo(BX, yc(8) - 20); ctx.lineTo(BX + 14, yc(8) - 36); stroke(COL.ink, 5);
    });

    // ---- 两部车 ----
    const aOpen = stopA(S) ? 0.55 : 0;
    const rideA = S.t < S.beat(5) + 0.2 ? 1 : (stopA(S) ? 0 : 1);
    car(AX, yc(fA) , CW, CH, COL.sun, aOpen, t, rideA ? 1 : 0, 2);
    const bMoving = S.t > S.beat(5) + 0.2 && S.t < S.beat(5) + 2.8;
    const bOpen = S.t > S.beat(5) + 2.8 ? E.out(clamp((S.t - S.beat(5) - 2.8) / 0.4)) * 0.6 : 0;
    car(BX, yc(fB), CW, CH, COL.blue, bOpen, t, bMoving ? -1 : 0, 0);

    // ---- 贴在车旁的标签（右侧留白处）----
    const preOk = S.t < S.beat(5) + 0.2;
    fade(S.B(0, 0.4, 0.5) * (preOk ? 1 : 0), () => {
      line(AX + CW / 2 + 12, yc(6), 800, yc(6), COL.dim, 2, 0.9, [6, 6]);
      pill('最近·差2层', 912, yc(6), { size: 30, bg: COL.sun, color: COL.ink, h: 44, align: 'center' });
    });
    fade(S.B(2, 0.4, 0.3) * (preOk ? 1 : 0), () => {
      pill('空车·差4层', 912, yc(12), { size: 30, bg: COL.blue, color: COL.on, h: 44, align: 'center' });
    });

    // ---- 下半屏：估算条（近的那条第 2 句出现，远的那条第 3 句，标题和图例第 4 句）----
    const ka = E.out(S.B(1, 0.5)), kb = E.out(S.B(2, 0.5)), kt = E.out(S.B(3, 0.5));
    fade(Math.max(ka, kb), () => fillR({ x: 70, y: 985, w: 940, h: 320 }, COL.panel, 14, 0.5));
    fade(kt, () => {
      L('估一估：谁先到你这层', 410, 1030, 42, COL.ink);
      pill('行驶', 800, 1030, { size: 28, bg: COL.panel, color: COL.ink, h: 40, align: 'left' });
      pill('停靠', 905, 1030, { size: 28, bg: COL.hot, color: COL.on, h: 40, align: 'left' });
    });
    const kA = clamp(S.W(4, '每停一次', 1.0) * 0.55 + S.W(4, '掉头', 0.6) * 0.45);
    const kB = E.out(S.B(5, 0.9));
    fade(ka, () => { fillR({ x: LANE.x, y: 1100 - 30, w: 700, h: 60 }, COL.dim, 8, 0.18); });
    fade(kb, () => { fillR({ x: LANE.x, y: 1200 - 30, w: 700, h: 60 }, COL.dim, 8, 0.18); });
    fade(ka, () => lane(1100, COL.sun, SEG_A, kA, '近', COL.ink));
    fade(kb, () => lane(1200, COL.blue, SEG_B, kB, '远', COL.ink));
    const endB = LANE.x + 4 * LANE.fl;
    fade(kB > 0.98 ? E.out(S.W(5, '先到', 0.4)) : 0, () => {
      line(endB + 4, 1160, endB + 4, 1240, COL.ink, 4);
      pill('先到', endB + 70, 1200, { size: 32, bg: COL.mint, color: COL.ink, h: 46, align: 'center' });
    });
    fade(E.out(S.W(5, '派给了它', 0.4)), () => { pill('呼叫 → 远的一部', 540, 1275, { size: 34, bg: COL.mint, color: COL.ink, h: 50, align: 'center' }); });
    // 第 7 句：车里的人也要等
    const wait = E.out(S.B(6, 0.5)) * (1 - E.out(S.B(7, 0.4)));
    fade(wait, () => {
      pill('车里的人也多等', AX - 10, yc(10) + 50, { size: 30, bg: COL.hot, color: COL.on, h: 44, align: 'center' });
    });
  };

  // ===================================================================
  // 封面：一扇电梯门。side 0：门关着，楼层灯往上走；side 1：门开了，里面亮着
  // ===================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    const side = S.side === undefined ? -1 : S.side;
    posterBg('#FFD04A', '#F28A1E', { x: cx, y: cy, rays: 0 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    const open = side === 1 ? 1 : (side === 0 ? 0 : 0.5);
    // 显示屏
    fillR({ x: -170, y: -400, w: 340, h: 150 }, COL.ink, 20);
    txt(side === 1 ? '8' : '7', 40, -325, { size: 120, weight: 800, fam: F.disp, color: '#FFC83D', align: 'center', base: 'middle' });
    ctx.beginPath();
    if (side === 1) { ctx.moveTo(-110, -345); ctx.lineTo(-80, -305); ctx.lineTo(-50, -345); } else { ctx.moveTo(-110, -305); ctx.lineTo(-80, -345); ctx.lineTo(-50, -305); }
    ctx.closePath(); ctx.fillStyle = '#FFC83D'; ctx.fill();
    // 门
    const x = -240, y = -210, w = 480, h = 600, half = w / 2;
    fillR({ x: x - 16, y: y - 16, w: w + 32, h: h + 16 }, COL.ink, 12);
    fillR({ x, y, w, h }, open > 0 ? '#FFF1B8' : COL.panel, 4);
    if (open > 0) { person(-50, y + h, 1.9, COL.dim); person(80, y + h, 1.6, COL.dim); }
    const g = half * open * 0.92, mc = mix(COL.dim, COL.panel, 0.55);
    fillR({ x, y, w: half - g, h }, mc, 4); fillR({ x: x + half + g, y, w: half - g, h }, mc, 4);
    line(x + half - g, y, x + half - g, y + h, COL.ink, 5); line(x + half + g, y, x + half + g, y + h, COL.ink, 5);
    ctx.restore();
  };
})();
