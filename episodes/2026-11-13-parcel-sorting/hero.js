'use strict';
// 快递自动分拣 —— 竖屏，blueprint + line。
// 橙色（COL.accent）只画“我们的这件包裹”和它被派定的袋口；片里的数字只有 7 万件/小时、千分之一。
(() => {
  const TAU = Math.PI * 2, CX = W / 2;
  const KRAFT = '#C99B62', KRAFTD = '#9C7440', TAPE = '#84653C', PAPER = '#F2EDE0', DARKC = '#22384F', BELT = '#1C3454', STEEL = '#7A8DA6';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const fade = (a, f) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const circle = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
  const ring = (x, y, r, lw, c) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); };
  const tag = (s, x, y, c, k, size = 36) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size, weight: 800, bg: c, color: COL.on, align: 'center' }); ctx.restore(); };
  const label = (s, x, y, size = 36, color = COL.ink, align = 'center', fam) => txt(s, x, y, { size, weight: 800, color, align, base: 'middle', fam });

  // ---------- 一只快递纸箱：s 缩放，o.ang 倾斜 ----------
  function parcel(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.ang || 0); ctx.scale(s, s);
    fillR({ x: -56, y: -40, w: 112, h: 80 }, KRAFT, 7);
    strokeR({ x: -56, y: -40, w: 112, h: 80 }, KRAFTD, 4, 7);
    line(0, -40, 0, 40, TAPE, 13);                                   // 中缝胶带
    fillR({ x: -52, y: -40, w: 104, h: 14 }, rgba(TAPE, 0.5), 6);     // 顶边
    fillR({ x: 16, y: -32, w: 32, h: 24 }, PAPER, 2);                  // 小面单
    ctx.fillStyle = '#33445C';
    for (let i = 0; i < 4; i++) fillR({ x: 20 + i * 6, y: -29, w: 3, h: 11 }, '#33445C', 0);
    fillR({ x: 20, y: -15, w: 24, h: 8 }, '#33445C', 0);
    ctx.restore();
  }

  // ---------- 大面单：地址、条码、三段码 ----------
  function waybill(x, y, w, o = {}) {
    const h = w * 0.56;
    ctx.save(); ctx.translate(x, y);
    fillR({ x: -w / 2, y: -h / 2, w, h }, PAPER, 16);
    strokeR({ x: -w / 2, y: -h / 2, w, h }, rgba('#33445C', 0.28), 4, 16);
    // 条码（顶部一横排）
    ctx.fillStyle = '#33445C';
    let bx = -w / 2 + 30;
    const rng = mulberry(7);
    while (bx < w / 2 - 200) { const bw = 2 + rng() * 7; fillR({ x: bx, y: -h / 2 + 22, w: bw, h: 44 }, '#33445C', 0); bx += bw + 3 + rng() * 5; }
    // 地址行：随着 cue1 被“划掉”
    const adr = '浙江省 杭州市 文三路 108 号', adim = o.addrDim || 0;
    ctx.save(); ctx.globalAlpha = 1 - 0.55 * adim;
    txt(adr, 0, -h / 2 + 96, { size: 34, weight: 700, color: '#33445C', align: 'center', base: 'middle' });
    ctx.restore();
    if (adim > 0) line(-w / 2 + 60, -h / 2 + 96, w / 2 - 60, -h / 2 + 96, COL.hot, 5, adim);
    // 三段码：010 025 003
    const segs3 = ['010', '025', '003'], segW = w * 0.24, cw = size => size * 0.62;
    const codeK = o.code || 0;
    segs3.forEach((sg, i) => {
      const sx = (i - 1) * segW, hl = o['hl' + i] || 0;
      if (hl > 0) fillR({ x: sx - segW * 0.44, y: -4, w: segW * 0.88, h: 74 }, mix(COL.accent, '#FFFFFF', i ? 0.65 : 0), 10, hl);
      const n = Math.ceil(3 * clamp(codeK * 1.6 - i * 0.25));
      txt(sg.slice(0, Math.max(0, n)), sx, 34, { size: 86, weight: 800, fam: F.mono, color: '#22344E', align: 'center', base: 'middle' });
      if (i < 2) txt('-', sx + segW / 2, 34, { size: 60, weight: 800, fam: F.mono, color: rgba('#22344E', 0.4), align: 'center', base: 'middle' });
    });
    ctx.restore();
  }

  // ---------- 传送带 + 扫描门 ----------
  function belt(y, u, on) {
    fillR({ x: 40, y, w: 1000, h: 74 }, BELT, 10);
    strokeR({ x: 40, y, w: 1000, h: 74 }, rgba(STEEL, 0.5), 3, 10);
    ctx.save(); ctx.strokeStyle = rgba(STEEL, 0.45); ctx.lineWidth = 4;
    for (let i = 0; i < 22; i++) { const rx = 60 + ((i * 52 + u * 90) % 980); line(rx, y + 8, rx, y + 66, rgba(STEEL, 0.45), 4); }
    ctx.restore();
    if (on) { ctx.save(); ctx.globalAlpha = on; fillR({ x: 40, y: y - 4, w: 1000, h: 6 }, COL.accent, 3); ctx.restore(); }
  }
  function gate(x, y, o = {}) {
    const on = o.on || 0;
    ctx.save();
    // 门柱和顶梁
    [[-105, 0], [105, 0]].forEach(([dx]) => { fillR({ x: x + dx - 16, y: y - 190, w: 32, h: 196 }, '#2C4670', 6); strokeR({ x: x + dx - 16, y: y - 190, w: 32, h: 196 }, rgba(STEEL, 0.6), 3, 6); });
    fillR({ x: x - 137, y: y - 226, w: 274, h: 40 }, '#2C4670', 8); strokeR({ x: x - 137, y: y - 226, w: 274, h: 40 }, rgba(STEEL, 0.6), 3, 8);
    for (let i = -1; i <= 1; i++) {                                 // 顶梁下的三个摄像头
      fillR({ x: x + i * 74 - 14, y: y - 186, w: 28, h: 22 }, '#3E5E8E', 5);
      ctx.fillStyle = '#16263E'; ctx.beginPath(); ctx.moveTo(x + i * 74 - 10, y - 164); ctx.lineTo(x + i * 74 + 10, y - 164); ctx.lineTo(x + i * 74, y - 154); ctx.closePath(); ctx.fill();
    }
    if (on > 0) {                                                    // 门里的光幕
      const g = ctx.createLinearGradient(x - 92, y - 150, x + 92, y);
      g.addColorStop(0, rgba(COL.accent, 0)); g.addColorStop(0.5, rgba(COL.accent, 0.22 * on)); g.addColorStop(1, rgba(COL.accent, 0));
      ctx.fillStyle = g; ctx.fillRect(x - 92, y - 150, 184, 146);
      for (let i = 0; i < 5; i++) line(x - 88, y - 146 + i * 30, x + 88, y - 146 + i * 30, rgba(COL.accent, 0.35 * on), 2);
    }
    ctx.restore();
  }

  // ---------- 集包袋（张口的编织袋） ----------
  function sack(x, y, s, o = {}) {
    const fl = o.fill || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.beginPath(); ctx.moveTo(-52, -60); ctx.lineTo(-38, 46); ctx.lineTo(38, 46); ctx.lineTo(52, -60); ctx.closePath();
    ctx.fillStyle = '#5B7A4F'; ctx.fill(); ctx.strokeStyle = '#3F5A38'; ctx.lineWidth = 4; ctx.stroke();
    if (fl > 0) {                                                    // 袋里装的包裹顶
      ctx.save(); ctx.beginPath(); ctx.moveTo(-52, -60); ctx.lineTo(-38, 46); ctx.lineTo(38, 46); ctx.lineTo(52, -60); ctx.closePath(); ctx.clip();
      fillR({ x: -46, y: lerp(34, -52, fl), w: 92, h: 60 }, KRAFT, 6);
      ctx.restore();
    }
    ctx.fillStyle = '#48663F'; ctx.beginPath(); ctx.ellipse(0, -60, 52, 15, 0, 0, TAU); ctx.fill();   // 袋口
    ctx.strokeStyle = '#3F5A38'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, -60, 52, 15, 0, 0, TAU); ctx.stroke();
    ctx.restore();
  }

  // ---------- 小托盘车（俯视）：底台、滚轮线、托着的包裹 ----------
  function cart(x, y, ang, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    fillR({ x: -34, y: -24, w: 68, h: 48 }, '#31527F', 9);
    strokeR({ x: -34, y: -24, w: 68, h: 48 }, rgba(STEEL, 0.8), 3, 9);
    line(-22, -24, -22, 24, rgba(STEEL, 0.75), 3); line(22, -24, 22, 24, rgba(STEEL, 0.75), 3);
    fillR({ x: -38, y: -30, w: 16, h: 10 }, '#16263E', 3); fillR({ x: -38, y: 20, w: 16, h: 10 }, '#16263E', 3);
    fillR({ x: 22, y: -30, w: 16, h: 10 }, '#16263E', 3); fillR({ x: 22, y: 20, w: 16, h: 10 }, '#16263E', 3);
    ctx.restore();
  }

  // ---------- 厢式货车 ----------
  function truck(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillR({ x: -120, y: -78, w: 190, h: 104 }, '#3E5E8E', 8); strokeR({ x: -120, y: -78, w: 190, h: 104 }, rgba(STEEL, 0.7), 4, 8);   // 货厢
    fillR({ x: 70, y: -50, w: 62, h: 76 }, '#2C4670', 6); strokeR({ x: 70, y: -50, w: 62, h: 76 }, rgba(STEEL, 0.7), 4, 6);          // 车头
    fillR({ x: 96, y: -40, w: 30, h: 30 }, '#9FC2E8', 4);
    [-84, -34, 58, 106].forEach(dx => { circle(dx, 34, 17, '#16263E'); ring(dx, 34, 8, 4, STEEL); });
    ctx.restore();
  }

  // ---------- HERO.moment：桌上一只快递箱，旁边手机亮着物流记录 ----------
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 桌面
    fillR({ x: 0, y: 1060, w: W, h: 400 }, mix(COL.panel, '#000000', 0.25), 0);
    ctx.save(); ctx.globalAlpha = 0.5; line(0, 1060, W, 1060, rgba(STEEL, 0.5), 3); ctx.restore();
    // 快递箱：胶带先被撕开一截
    const peel = close ? 1 : E.io(clamp(u / 1.5));
    ctx.save(); ctx.translate(330 - (close ? 0 : (1 - E.out(clamp(u / 0.9))) * 340), 1000); ctx.scale(1.8, 1.8);
    parcel(0, 0, 1, {});
    ctx.save(); ctx.translate(-52 + 104 * peel, -40); ctx.rotate(-0.9 * peel); fillR({ x: 0, y: -2, w: 14, h: 18 }, TAPE, 3); ctx.restore();
    ctx.restore();
    // 手机：屏上是物流记录，手指往上刷
    const sw = close ? 0.4 : E.io(clamp((u - 0.7) / 1.5)) * 0.4 + E.io(clamp((u - 2.6) / 1.6)) * 0.32;
    ctx.save(); ctx.translate(650, 690); ctx.rotate(lerp(-0.16, -0.06, close ? 1 : E.out(clamp(u / 0.9)))); ctx.scale(1.18, 1.18);
    fillR({ x: -150, y: -330, w: 300, h: 640 }, '#0D1B30', 34); strokeR({ x: -150, y: -330, w: 300, h: 640 }, rgba(STEEL, 0.7), 5, 34);
    fillR({ x: -132, y: -306, w: 264, h: 590 }, '#10233C', 22);
    txt('物流跟踪', 0, -272, { size: 30, weight: 800, color: COL.ink, align: 'center', base: 'middle' });
    ctx.save(); ctx.beginPath(); ctx.rect(-132, -248, 264, 532); ctx.clip();
    const rows = [
      ['已签收', false], ['派送中 · 小张', false], ['已到达杭州转运中心', true], ['发往杭州转运中心', false],
      ['运输中', false], ['已到达金华转运中心', false], ['已揽收 · 金华', false], ['已下单', false],
    ];
    const rh = 118, top = -232 - sw * rh * 2;
    rows.forEach(([t, hi], i) => {
      const y = top + (rows.length - 1 - i) * rh;
      if (y < -250 || y > 280) return;
      circle(-116, y + 8, hi ? 11 : 7, hi ? COL.accent : rgba(STEEL, 0.7));
      if (i > 0) line(-116, y - rh + 34, -116, y - 16, rgba(STEEL, 0.45), 3);
      if (hi) { fillR({ x: -122, y: y - 28, w: 246, h: 70 }, rgba(COL.accent, 0.14), 12); }
      txt(t, -100, y + 8, { size: 25, weight: hi ? 800 : 600, color: hi ? COL.accent : COL.dim, align: 'left', base: 'middle' });
    });
    ctx.restore();
    ctx.restore();
    // 手指（只在开场按一下屏幕向上带）
    if (!close) {
      const fk = clamp((u - 0.9) / 0.5) * clamp((3.0 - u) / 0.5);
      if (fk > 0) {
        const fy = 940 - E.io(clamp((u - 0.9) / 1.8)) * 300;
        ctx.save(); ctx.globalAlpha = fk;
        fit({ x: 560, y: fy, w: 210, h: 300 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: COL.accent }), 'bottom');
        ctx.restore();
      }
    }
    ctx.restore();
  };

  // ---------- label：地址被翻成三段码，包裹过扫描门 ----------
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'label');
  if (SC1) {
    HERO.label = S => {
      const u = S.u, codeK = E.out(S.B(0, 1.0)), adrDim = E.out(S.B(1, 0.7));
      const h0 = S.W(2, '转运中心', 0.5), h1 = S.W(2, '网点', 0.5), h2 = S.W(2, '派件员', 0.5);
      const gateOn = E.out(S.W(3, '一道门', 0.6)), beep = S.W(3, '嘀', 1.0), assign = E.out(S.W(3, '大袋口', 0.5));
      // 面单大卡片（上半）
      const shrink = E.io(S.B(3, 0.9));
      ctx.save(); ctx.translate(CX, lerp(500, 350, shrink)); const ws = lerp(1, 0.52, shrink); ctx.scale(ws, ws);
      waybill(0, 0, 720, { code: codeK, addrDim: adrDim, hl0: h0, hl1: h1, hl2: h2 });
      ctx.restore();
      // 三段对应的层级签
      const chips = [['转运中心', h0, 250], ['网点', h1, 540], ['派件员', h2, 830]];
      fade(1 - shrink, () => chips.forEach(([t, k, x], i) => {
        ctx.save(); ctx.translate(x, 735); const pk = pop(Math.max(k, 0.75)); ctx.scale(pk, pk); ctx.globalAlpha *= Math.max(k, 0.28);
        pill(t, 0, 0, { size: 40, weight: 800, bg: i === 0 ? COL.accent : COL.accent2, color: COL.on, align: 'center' });
        ctx.restore();
        if (i < 2) arrow(x + 92, 735, x + 198, 735, rgba(COL.ink, 0.6), 5, Math.max(k, 0.3));
      }));
      // 传送带（下半）：我们的件慢慢向扫描门爬
      const arrive = (S.beat(3) - S.t0) + 1.35;
      const px = lerp(80, 610, clamp(u / Math.max(1, arrive)));
      belt(1010, u, gateOn);
      gate(610, 1006, { on: gateOn });
      tag('扫描门', 610, 768, STEEL, gateOn * 0.9, 32);
      const rd = E.out(S.W(3, '那串码', 0.5));
      if (rd > 0) pill('010 · 025 · 003', 610, 698, { size: 40, fam: F.mono, weight: 800, bg: COL.bg, border: COL.accent, color: COL.accent, align: 'center', h: 64, rad: 10, alpha: rd });
      const py = 962;
      parcel(px, py, 0.9, { ang: 0 });
      // 嘀一声：光束扫过包裹
      if (beep > 0 && beep < 1) {
        const sp = E.io(beep);
        for (let i = 0; i < 3; i++) {
          const yy = 816 + i * 46 + sp * 30;
          line(px - 66 + i * 8, yy, px + 66 - i * 8, yy + 34, COL.accent, 4, 0.85 * (1 - Math.abs(sp - 0.5)));
        }
        ring(px, py, 60 + sp * 30, 4, rgba(COL.accent, 0.5 * (1 - sp)));
      }
      // 袋口指派：右侧的集包袋亮起来
      const bx = 908, by = 1076;
      sack(bx, by, 0.9, { fill: 0.15 + 0.4 * assign });
      fade(assign, () => {
        arrow(px + 78, py - 40, bx - 40, by - 86, COL.accent, 6);
        tag('大袋口 36', 830, 930, COL.accent, 1, 38);
      });
    };
  }

  // ---------- loop：交叉带环线，小车把件拨进袋 ----------
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'loop');
  if (SC2) {
    const RRX = 380, RRY = 268, RCY = 566, NC = 12, SPEED = TAU / 11;
    const GATES = [0.24 * Math.PI, 0.5 * Math.PI, 0.76 * Math.PI];    // 三个袋口都在下半环
    const MYGATE = 0.5 * Math.PI;                                     // 我们的件去中间这个
    const pos = th => [CX + RRX * Math.cos(th), RCY + RRY * Math.sin(th)];
    HERO.loop = S => {
      const u = S.u, k0 = S.B(0, 0.8);
      const dropT = S.beat(1) - S.t0 + 1.15;                          // 小车到我们袋口上方的时刻（u）
      const drop = clamp((u - dropT) / 1.1);                          // 拨件进度
      const numK = E.out(S.W(2, '七万件', 0.6)), accK = E.out(S.W(2, '千分之一', 0.6));
      const truckK = E.io(S.W(3, '装车', 0.9));
      // 环线轨道
      ctx.save(); ctx.globalAlpha = 0.95;
      ctx.strokeStyle = rgba(STEEL, 0.55); ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(CX, RCY, RRX, RRY, 0, 0, TAU); ctx.stroke();
      ctx.strokeStyle = rgba(STEEL, 0.28); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(CX, RCY, RRX - 34, RRY - 34, 0, 0, TAU); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(CX, RCY, RRX + 34, RRY + 34, 0, 0, TAU); ctx.stroke();
      ctx.restore();
      // 中心岛：调度牌
      fade(k0, () => {
        ctx.save(); ctx.globalAlpha = 0.5; ring(CX, RCY, 120, 3, rgba(STEEL, 0.5)); ctx.restore();
        label('交叉带', CX, RCY - 14, 34, COL.dim); label('环线', CX, RCY + 26, 34, COL.dim);
      });
      // 袋口：三个集包袋挂在下半环外侧
      const sackAt = th => [CX + (RRX + 96) * Math.cos(th), RCY + (RRY + 96) * Math.sin(th)];
      GATES.forEach((g, gi) => {
        const [gx, gy] = sackAt(g);
        const isMine = Math.abs(g - MYGATE) < 0.01;
        sack(gx, gy + 30, 0.86, { fill: isMine ? 0.2 + 0.55 * Math.max(drop, truckK * 0.5) : 0.2 });
        label(['北方件', '杭州方向', '省内件'][gi], gx, gy + 108, 28, isMine ? COL.accent : COL.dim);
      });
      // 小车阵：我们的件是橙箱，其余是灰箱；起点对齐成 dropT 时正好到 MYGATE
      const base = MYGATE - SPEED * dropT + u * SPEED;
      for (let i = 1; i < NC; i++) {
        const th = base + i * TAU / NC, [x, y] = pos(th);
        const ang = Math.atan2(RRY * Math.cos(th), -RRX * Math.sin(th));
        cart(x, y, ang, 0.8);
        parcel(x, y - 4, 0.42, { ang: ang * 0.15 });
      }
      // 我们的件：骑着小车到袋口，被横皮带拨下去；小车空了继续跑
      const myTh = base, [mx0, my0] = pos(Math.min(myTh, MYGATE));
      const [gx, gy] = sackAt(MYGATE);
      const still = u < dropT;
      {
        const [cx0, cy0] = pos(myTh);
        cart(cx0, cy0, Math.atan2(RRY * Math.cos(myTh), -RRX * Math.sin(myTh)), 0.95);
      }
      if (still || drop < 1) {
        const mx = still ? mx0 : lerp(mx0, gx, E.in(drop)), my = still ? my0 : lerp(my0, gy - 20, E.io(drop));
        const ang = Math.atan2(RRY * Math.cos(MYGATE), -RRX * Math.sin(MYGATE));
        ctx.save(); ctx.shadowColor = rgba(COL.accent, 0.8); ctx.shadowBlur = 22;
        parcel(mx, my - 8 - 26 * E.out(drop), 0.62, { ang: still ? ang * 0.15 : drop * 0.5 });
        ctx.restore();
      }
      // 放大镜：小车皮带的横转（cue1 弹出，cue2 收起）
      const magK = pop(S.W(1, '皮带', 0.4)) * (1 - E.io(S.B(2, 0.6)));
      if (magK > 0.02) {
        ctx.save(); ctx.translate(828, 330); ctx.scale(magK, magK);
        circle(0, 0, 128, mix(COL.panel, '#000000', 0.2)); ring(0, 0, 128, 5, COL.accent);
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 122, 0, TAU); ctx.clip();
        cart(0, 14, 0, 1.7);
        const sw = E.io(clamp(drop * 1.4));
        ctx.save(); ctx.rotate(sw * 1.2); arrow(0, -66, 0, -6, COL.accent, 8); ctx.restore();
        parcel(lerp(0, 62, E.in(drop)), -40 + 30 * drop, 0.5, { ang: drop * 0.6 });
        label('皮带横转', 0, 92, 30, COL.accent);
        ctx.restore(); ctx.restore();
      }
      // 读数：本环线已分 N 件 → 一小时七万件
      const cnt = 5200 + Math.floor(u * 19);
      fade(k0 * (1 - numK * 0.15), () => {
        card({ x: 90, y: 1055, w: 500, h: 120 }, {});
        label('本环线已分', 140, 1114, 32, COL.dim, 'left');
        txt(String(cnt), 400, 1110, { size: 58, weight: 800, fam: F.mono, color: COL.accent, align: 'center', base: 'middle' });
        label('件', 486, 1118, 30, COL.dim, 'left');
      });
      fade(numK, () => {
        card({ x: 90, y: 1195, w: 500, h: 110 }, { bg: mix(COL.accent, '#000000', 0.12) });
        txt('7万', 235, 1250, { size: 64, weight: 800, fam: F.disp, color: COL.on, align: 'center', base: 'middle' });
        label('件/小时', 340, 1256, 32, COL.on, 'left');
      });
      fade(accK, () => tag('分错不到 0.1%', 800, 1090, COL.accent2, 1, 34));
      // 装满一袋 → 装车发往下一站
      const tx = lerp(1250, 760, truckK);
      if (truckK > 0) truck(tx, 1212, 0.86);
      if (truckK > 0 && truckK < 1) {                                 // 袋子被抬上车
        const k = E.io(clamp(truckK * 1.5));
        sack(lerp(gx, tx - 40, k), lerp(gy + 30, 1160, k), 0.86 * (1 - k * 0.3), { fill: 0.75 });
      }
      const drive = E.io(clamp((u - (S.dur - 1.2)) / 0.9));
      if (drive > 0) truck(lerp(760, 1300, drive), 1212, 0.86);        // 收尾：整车开走
    };
  }

  // ---------- 封面：一只纸箱骑着托盘小车冲上环线 ----------
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#123E77', '#0A2149', { x: cx, y: cy, rays: 14, rayAlpha: 0.12 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-0.08);
    // 一段弧形的环线轨道
    ctx.strokeStyle = 'rgba(220,232,250,0.85)'; ctx.lineWidth = 16; ctx.beginPath(); ctx.ellipse(0, 90, 420, 190, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.strokeStyle = 'rgba(220,232,250,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 90, 452, 222, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, 90, 388, 158, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    // 三辆小车驮着纸箱，领头的是我们的件
    [[-255, 26, 0.5, 0.52], [-98, -58, 0.25, 0.58]].forEach(([px, py, ro, ps]) => { cart(px, py + 40, ro, 1.1); parcel(px, py + 20, ps, { ang: ro * 0.4 }); });
    ctx.save(); ctx.shadowColor = 'rgba(255,190,80,0.9)'; ctx.shadowBlur = 40;
    cart(95, -72, 0.1, 1.35); parcel(95, -105, 0.95, { ang: -0.08 });
    ctx.restore();
    ctx.restore();
  };
})();
