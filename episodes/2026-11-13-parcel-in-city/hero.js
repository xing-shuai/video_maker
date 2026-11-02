'use strict';
// 快递已到本市为何还要等 —— 竖屏，blueprint + line（ice）。你的件=热色描边的纸箱。
// 环节位置、件量示意是布局，不是实测分布；片里数字只有“几万件/小时”“几百件”“七点七亿”。
(() => {
  const TAU = Math.PI * 2, CX = W / 2;
  const CARD = '#C8975F', CARDD = '#8A6639', TAPE = '#E4C79A';
  const EDGE = '#6E8FC4', BODY = '#DCE6F7', BLD = '#9FBBE8';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const fade = (a, f) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const circle = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
  const ring = (x, y, r, lw, c) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); };
  const tag = (s, x, y, c, k, size = 38) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size, weight: 800, bg: c, color: COL.on, align: 'center' }); ctx.restore(); };
  const label = (s, x, y, size = 36, color = COL.ink, align = 'center') => txt(s, x, y, { size, weight: 800, color, align, base: 'middle' });

  // ---------- 一只纸箱；mine 时画成“你的件”（热色描边） ----------
  function parcel(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillR({ x: -50, y: -38, w: 100, h: 76 }, o.c || CARD, 6);
    strokeR({ x: -50, y: -38, w: 100, h: 76 }, o.mine ? COL.hot : CARDD, o.mine ? 7 : 4, 6);
    line(0, -38, 0, 38, TAPE, 9);
    fillR({ x: -44, y: -33, w: 36, h: 24 }, '#F2EFE8', 3);
    line(-39, -27, -14, -27, '#9AA0A8', 2); line(-39, -21, -14, -21, '#9AA0A8', 2);
    ctx.restore();
  }

  // ---------- 货车（侧面）；parcels 件数，mine 指第几件是你的 ----------
  function truck(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
    fillR({ x: -170, y: -118, w: 245, h: 118 }, o.c || BODY, 8); strokeR({ x: -170, y: -118, w: 245, h: 118 }, EDGE, 5, 8);
    fillR({ x: 75, y: -78, w: 85, h: 78 }, BODY, 8); strokeR({ x: 75, y: -78, w: 85, h: 78 }, EDGE, 5, 8);
    fillR({ x: 86, y: -70, w: 58, h: 34 }, '#9FC4EE', 5);
    circle(-120, 10, 25, '#233350'); circle(-120, 10, 11, '#8FA8D0');
    circle(115, 10, 25, '#233350'); circle(115, 10, 11, '#8FA8D0');
    if (o.parcels) for (let i = 0; i < o.parcels; i++) parcel(-148 + (i % 4) * 58, -80 - Math.floor(i / 4) * 46, 0.4, { mine: o.mine === i });
    ctx.restore();
  }

  // ---------- 快递三轮车；boxes 件数 ----------
  function trike(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * (o.dir || 1), s);
    fillR({ x: -150, y: -104, w: 145, h: 104 }, BODY, 8); strokeR({ x: -150, y: -104, w: 145, h: 104 }, EDGE, 4, 8);
    for (let i = 0; i < (o.boxes ?? 6); i++) parcel(-132 + (i % 3) * 46, -76 - Math.floor(i / 3) * 46, 0.34, { mine: o.mine === i });
    line(-6, -66, 46, -92, EDGE, 7); line(46, -92, 72, -92, EDGE, 7);
    fillR({ x: -6, y: -50, w: 42, h: 50 }, BODY, 8); strokeR({ x: -6, y: -50, w: 42, h: 50 }, EDGE, 4, 8);
    circle(-76, 8, 23, '#233350'); circle(-76, 8, 10, '#8FA8D0');
    circle(58, 8, 23, '#233350'); circle(58, 8, 10, '#8FA8D0');
    ctx.restore();
  }

  // ---------- 转运中心：大库房 + 卸货口 ----------
  function hubB(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillR({ x: -390, y: -300, w: 780, h: 300 }, rgba(COL.panel, 0.9), 8); strokeR({ x: -390, y: -300, w: 780, h: 300 }, BLD, 6, 8);
    line(-410, -300, 0, -352, BLD, 8); line(0, -352, 410, -300, BLD, 8);
    for (let i = 0; i < 4; i++) {
      const dx = -292 + i * 196;
      fillR({ x: dx - 54, y: -150, w: 108, h: 150 }, '#081B42', 5); strokeR({ x: dx - 54, y: -150, w: 108, h: 150 }, BLD, 5, 5);
      for (let j = 0; j < 4; j++) line(dx - 54, -128 + j * 34, dx + 54, -128 + j * 34, '#41609E', 2);
    }
    label('转运中心', 0, -238, o.tsize || 64, COL.ink);
    ctx.restore();
  }

  // ---------- 图钉 ----------
  function pin(x, y, s, c) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, -34, 30, Math.PI * 0.82, Math.PI * 0.18); ctx.closePath(); ctx.fill();
    circle(0, -36, 13, COL.on);
    ctx.restore();
  }

  // ---------- 手持手机：屏幕是物流页 ----------
  function phoneUI(px, py, s, o = {}) {
    const t = G.t || 0;
    ctx.save(); ctx.translate(px, py); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    fillR({ x: -130, y: -250, w: 260, h: 500 }, '#141B33', 26); strokeR({ x: -130, y: -250, w: 260, h: 500 }, EDGE, 5, 26);
    ctx.save(); ctx.beginPath(); rr({ x: -114, y: -234, w: 228, h: 468 }, 18); ctx.clip();
    fillR({ x: -114, y: -234, w: 228, h: 468 }, '#EAF0FB', 0);
    fillR({ x: -114, y: -234, w: 228, h: 56 }, '#2E5DD8', 0); label('物流详情', 0, -206, 26, '#FFFFFF');
    fillR({ x: -114, y: -178, w: 228, h: 120 }, '#D6E2F7', 0);
    ctx.setLineDash([7, 7]); line(-90, -86, 66, -128, '#8AA7E0', 4); ctx.setLineDash([]);
    circle(-90, -86, 8, '#8AA7E0');
    ctx.save(); ctx.translate(66, -128); const pk = 1 + 0.15 * Math.sin(t * 6) * (o.pinPulse || 0);
    ctx.fillStyle = '#E05252'; ctx.beginPath(); ctx.moveTo(0, 10); ctx.arc(0, -10, 12 * pk, Math.PI * 0.8, Math.PI * 0.2); ctx.closePath(); ctx.fill();
    circle(0, -11, 5, '#FFFFFF'); ctx.restore();
    label('转运中心', 66, -162, 20, '#43598F');
    const dy = o.pull || 0;
    ctx.save(); ctx.translate(0, dy * 0.35);
    fillR({ x: -100, y: -46, w: 200, h: 66 }, '#FFFFFF', 10);
    ctx.fillStyle = '#E05252'; ctx.beginPath(); ctx.moveTo(-76, -4); ctx.arc(-76, -17, 8, Math.PI * 0.8, Math.PI * 0.2); ctx.closePath(); ctx.fill();
    label('已到 本市转运中心', 12, -23, 19, '#2B3550');
    label('昨天 23:48', 16, 3, 18, '#93A2C8');
    for (let i = 0; i < 3; i++) { fillR({ x: -100, y: 32 + i * 40, w: 200, h: 30 }, i ? '#EDF1F9' : '#F6F8FD', 8); line(-84, 47 + i * 40, 40 + i * 30, 47 + i * 40, '#C7D3EC', 8); }
    ctx.restore();
    if (dy > 0) { ctx.save(); ctx.globalAlpha = clamp(dy / 60); ctx.strokeStyle = '#2E5DD8'; ctx.lineWidth = 5; const sp = t * 9; ctx.beginPath(); ctx.arc(0, -70, 16, sp, sp + Math.PI * 1.3); ctx.stroke(); ctx.restore(); }
    ctx.restore();
    ctx.restore();
  }

  // ========== 生活里的那一刻：刷物流页 + 窗外过三轮车 ==========
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 760 }, '#0B2450', 0); fillR({ x: 0, y: 760, w: W, h: 580 }, '#123063', 0);
    fillR({ x: 60, y: 250, w: 960, h: 330 }, '#071735', 10); strokeR({ x: 60, y: 250, w: 960, h: 330 }, '#3D5C9C', 6, 10);
    ctx.save(); ctx.beginPath(); rr({ x: 60, y: 250, w: 960, h: 330 }, 10); ctx.clip();
    line(60, 480, 1020, 480, '#2C4B8C', 10);
    for (let i = 0; i < 8; i++) line(110 + i * 130, 470, 160 + i * 130, 470, '#46639E', 6);
    circle(900, 305, 30, '#F5D98A'); circle(900, 305, 46, rgba('#F5D98A', 0.14));
    for (let i = 0; i < 3; i++) {
      const span = 4.2, start = close ? -9 : 0.4 + i * 2.0, p = (u - start) / span;
      if (p > 0 && p < 1) trike(lerp(1140, -160, E.io(clamp(p))), 452 - i * 30, 0.66 - i * 0.07, { dir: -1, boxes: 5, mine: i === 0 ? 2 : -1 });
    }
    ctx.restore();
    const pull = close ? 0 : Math.sin(clamp(prog(u, 0.4, 1.5)) * Math.PI) * 70;
    ctx.save(); ctx.translate(CX + 30, 1030); ctx.rotate(-0.05);
    phoneUI(0, 0, 1.3, { pull, pinPulse: 0.6 });
    ctx.restore();
    fit({ x: 300, y: 1120, w: 370, h: 550 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#3D6FB6' }), 'bottom');
    if (!close && pull > 2) { ctx.save(); ctx.globalAlpha = clamp(pull / 30); fit({ x: 730, y: 790 + pull * 0.5, w: 160, h: 240 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: '#3D6FB6' }), 'bottom'); ctx.restore(); }
    ctx.restore();
  };

  // ========== map：物流页的“本市”其实是城郊转运中心 ==========
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'map');
  if (SC1) {
    const MAP = { x: 70, y: 272, w: 940, h: 636 };
    const blocks = []; for (let i = 0; i < 60; i++) blocks.push({ x: 110 + h1(i * 3.1) * 860, y: 300 + h1(i * 7.7) * 380, w: 26 + h1(i * 5.3) * 60, h: 20 + h1(i * 9.2) * 44 });
    function cityBase() {
      for (const b of blocks) strokeR({ x: b.x, y: b.y, w: b.w, h: b.h }, '#38579A', 2.5, 5);
      ctx.setLineDash([14, 10]); ctx.strokeStyle = '#4C6CA6'; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.ellipse(560, 600, 430, 190, -0.1, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      fillR({ x: 90, y: 792, w: 910, h: 44 }, '#102C63', 6);
      for (let i = 0; i < 10; i++) line(110 + i * 92, 814, 150 + i * 92, 814, '#F5D98A', 5);
      label('高速', 138, 780, 30, '#8FA8D0', 'left');
      fillR({ x: 712, y: 420, w: 76, h: 56 }, '#163B7E', 6); strokeR({ x: 712, y: 420, w: 76, h: 56 }, BLD, 4, 6);
      line(712, 420, 750, 392, BLD, 5); line(750, 392, 788, 420, BLD, 5);
      label('驿站', 750, 500, 30, COL.dim);
      fillR({ x: 830, y: 320, w: 92, h: 74 }, '#163B7E', 8); strokeR({ x: 830, y: 320, w: 92, h: 74 }, BLD, 4, 8);
      line(818, 322, 876, 268, BLD, 6); line(876, 268, 934, 322, BLD, 6);
      fillR({ x: 862, y: 348, w: 28, h: 46 }, '#9FC4EE', 4);
      label('你家', 876, 424, 32, COL.ink);
      hubB(280, 736, 0.34, { tsize: 92 });
      ctx.setLineDash([10, 9]); line(830, 370, 330, 690, COL.accent, 5); ctx.setLineDash([]);
    }
    HERO.map = S => {
      const k1 = S.B(1, 0.6), k2 = S.B(2, 0.6);
      const z = E.io(k1) * (1 - E.io(k2)), sc = 1 + 1.7 * z;
      const fx = lerp(MAP.x + MAP.w / 2, 300, z), fy = lerp(MAP.y + MAP.h / 2, 720, z);
      ctx.save(); ctx.beginPath(); rr(MAP, 14); ctx.clip(); fillR(MAP, '#0A2150', 14);
      ctx.save(); ctx.translate(fx, fy); ctx.scale(sc, sc); ctx.translate(-fx, -fy);
      cityBase();
      const kNo = S.W(0, '驿站', 0.35) * (1 - S.W(0, '转运中心', 0.3));
      if (kNo > 0) { circle(750, 392, 30 + Math.sin(S.t * 8) * 3, rgba(COL.dim, 0.25 * kNo)); label('不是这儿', 750, 552, 34, COL.dim); }
      const kPin = S.W(0, '转运中心', 0.5);
      if (kPin > 0) pin(280, 700 + lerp(-160, 0, E.out(kPin)), 1.15, COL.hot);
      tag('物流页的“到本市”', 700, 330, COL.accent, S.W(0, '本市', 0.4) * (1 - S.B(2, 0.5)), 40);
      const kQ = S.W(1, '排队', 0.6);
      if (kQ > 0) { truck(560, 640, 0.5, { dir: -1, parcels: 8, mine: 5 }); truck(830, 690, 0.44, { dir: -1 }); label('……', 180, 690, 60, COL.dim); }
      fade(S.W(1, '你的件', 0.4) * (1 - S.B(2, 0.5)), () => tag('你的件 · 整车里的一件', 580, 500, COL.hot, 1, 40));
      ctx.restore();
      tag('排队卸货', 830, 320, COL.accent2, S.W(1, '排队', 0.4) * (1 - k2), 38);
      ctx.restore();
      const y0 = 1000, xs = [210, 540, 870], names = ['分拣线', '派送网点', '快递员的车'], words = ['分拣线', '网点', '快递员'];
      for (let i = 0; i < 3; i++) fade(S.W(2, words[i], 0.45), () => {
        const c = { x: xs[i] - 140, y: y0, w: 280, h: 220 };
        card(c, {}); circle(c.x + 44, c.y + 44, 26, COL.accent); label(String(i + 1), c.x + 44, c.y + 44, 34, COL.on);
        ctx.save(); ctx.translate(xs[i], y0 + 110);
        if (i === 0) { ctx.strokeStyle = COL.dim; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 74, 34, 0, 0, TAU); ctx.stroke(); parcel(34, -16, 0.34); parcel(-40, 8, 0.34); }
        if (i === 1) { fillR({ x: -60, y: -30, w: 120, h: 74 }, '#163B7E', 8); strokeR({ x: -60, y: -30, w: 120, h: 74 }, BLD, 4, 8); line(-68, -30, 0, -64, BLD, 5); line(0, -64, 68, -30, BLD, 5); }
        if (i === 2) trike(4, 30, 0.42, { boxes: 4 });
        ctx.restore();
        label(names[i], xs[i], c.y + 186, 32, COL.ink);
        if (i < 2) arrow(c.x + c.w + 8, y0 + 110, c.x + c.w + 44, y0 + 110, COL.dim, 7);
      });
      fade(S.B(2, 0.4), () => label('还差三站', CX, 958, 40, COL.accent));
    };
  }

  // ========== hub：卸车 → 扫码 → 分拣线按网点分堆 ==========
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'hub');
  if (SC2) {
    const BELT_Y = 800, CHUTES = [{ x: 560, n: 'A 网点' }, { x: 730, n: 'B 网点' }, { x: 900, n: '你家这片' }];
    function beltRun(t, spd) {
      line(290, BELT_Y, 990, BELT_Y, EDGE, 10); line(290, BELT_Y + 26, 990, BELT_Y + 26, '#3D5C9C', 6);
      for (let i = 0; i < 12; i++) circle(310 + i * 62, BELT_Y + 13, 5, '#41609E');
      for (const c of CHUTES) {
        const mine = c.n.includes('你家');
        fillR({ x: c.x - 64, y: BELT_Y + 52, w: 128, h: 130 }, '#102C63', 8); strokeR({ x: c.x - 64, y: BELT_Y + 52, w: 128, h: 130 }, mine ? COL.accent : EDGE, mine ? 6 : 4, 8);
        label(c.n, c.x, BELT_Y + 214, 30, mine ? COL.accent : COL.dim);
        for (let j = 0; j < 2; j++) line(c.x - 46, BELT_Y + 90 + j * 44, c.x + 46, BELT_Y + 90 + j * 44, '#23457F', 3);
      }
      for (let i = 0; i < 6; i++) {
        const x = 300 + ((i * 170 + t * 90 * spd) % 720);
        fillR({ x: x - 26, y: BELT_Y - 34, w: 52, h: 34 }, '#163B7E', 5); strokeR({ x: x - 26, y: BELT_Y - 34, w: 52, h: 34 }, EDGE, 3, 5);
        if (i % 2) parcel(x, BELT_Y - 58, 0.3);
      }
    }
    HERO.hub = S => {
      const k0 = S.B(0, 0.5), scan = S.W(0, '条码', 0.4), k1 = S.B(1, 0.4), drop = S.W(1, '倒进去', 0.6), k2 = S.B(2, 0.5);
      const spd = 1 + 1.4 * k2;
      // ---- 卸货口（左）----
      fillR({ x: 70, y: 880, w: 200, h: 56 }, '#102C63', 8); strokeR({ x: 70, y: 880, w: 200, h: 56 }, EDGE, 5, 8);
      label('卸货口', 170, 912, 30, COL.dim);
      truck(170, 850, 0.42, { dir: -1, parcels: k0 > 0.4 ? 4 : 8 });
      for (let i = 0; i < 4; i++) { const p = (S.t * 0.45 * spd + i * 0.25) % 1; fade(k0 * (1 - p * 0.25), () => parcel(lerp(190, 330, E.io(p)), lerp(790, BELT_Y - 40, E.io(p)) - Math.sin(p * Math.PI) * 26, 0.3)); }
      // ---- 扫码门 ----
      ctx.save(); ctx.globalAlpha = k0;
      line(330, BELT_Y + 10, 330, BELT_Y - 150, '#8FA8D0', 8); line(330, BELT_Y - 150, 400, BELT_Y - 150, '#8FA8D0', 8); line(400, BELT_Y - 150, 400, BELT_Y - 60, '#8FA8D0', 8);
      if (scan > 0) { line(342, BELT_Y - 130, 394, BELT_Y - 130 - 26 * Math.sin(S.t * 10), rgba('#FF6B6B', 0.9), 5); circle(368, BELT_Y - 136, 8 + scan * 8, rgba('#FF6B6B', 0.4)); }
      ctx.restore();
      tag('条码一读', 368, BELT_Y - 196, COL.accent, scan * (1 - S.B(1, 0.4)), 34);
      beltRun(S.t, spd);
      // ---- 你的件：骑托盘 → 倒进“你家这片” ----
      const ride = E.io(S.F(1, 0.05, 2.6)), dx = lerp(430, 900, ride), dyp = E.in(drop);
      const py = lerp(BELT_Y - 66, BELT_Y + 122, dyp);
      ctx.save(); ctx.translate(dx, lerp(BELT_Y - 34, BELT_Y + 40, dyp)); ctx.rotate(-dyp * 0.7);
      fillR({ x: -26, y: -8, w: 52, h: 26 }, '#163B7E', 5); strokeR({ x: -26, y: -8, w: 52, h: 26 }, COL.accent, 3, 5); ctx.restore();
      ctx.save(); ctx.translate(dx, py - 22); ctx.rotate(dyp * 0.55); parcel(0, 0, 0.36, { mine: 1 }); ctx.restore();
      tag('你的件', Math.min(dx, 872), Math.max(py - 100, 700), COL.hot, k1 * (1 - drop * 0.5), 34);
      // ---- 上区：实拍（cue1 里停住）→ 读数与排队（cue2）----
      const photoK = S.B(1, 0.5) * (1 - clamp(k2 * 4));
      if (photoK > 0) {
        ctx.save(); ctx.globalAlpha = photoK;
        const r = { x: 150, y: 268, w: 780, h: 380 };
        fillR(r, COL.panel, 16); img('sorter', { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 66 }, { fit: 'cover', rad: 10, focus: [0.5, 0.42] });
        label('交叉带分拣机 · 实拍', r.x + r.w / 2 - 30, r.y + r.h - 30, 30, COL.ink);
        credit('sorter', r.x + r.w - 16, r.y + r.h - 26, { size: 24 });
        ctx.restore();
      }
      // 读数：cue1 下区先出小字（实拍那几秒下半屏不空），cue2 挪上区放大
      fade(S.B(1, 0.5) * (1 - k2), () => { label('几万件 / 小时', CX, 1120, 52, COL.accent); });
      fade(S.W(2, '几万件', 0.5), () => { label('几万件', 660, 470, 96, COL.accent); label('/ 小时', 830, 480, 38, COL.dim, 'left'); });
      fade(clamp((k2 - 0.35) * 2), () => {
        truck(150, 545, 0.38, {}); truck(150, 380, 0.34, {});
        for (const [ty, s] of [[545, '等卸'], [380, '等那趟车']]) {
          circle(300, ty - 34, 26, COL.panel); ring(300, ty - 34, 26, 4, COL.sun); line(300, ty - 34, 300, ty - 50, COL.sun, 4); line(300, ty - 34, 314, ty - 34, COL.sun, 4); tag(s, 390, ty - 34, COL.sun, 1, 32);
        }
        tag('机器不慢', 640, 340, COL.accent, S.W(2, '一小时', 0.4), 40);
        tag('慢在排队', 640, 600, COL.hot, S.W(2, '排队', 0.4), 40);
      });
    };
  }

  // ========== lastmile：网点装车，按路线挨家送 ==========
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'lastmile');
  if (SC3) {
    const PTS = [[150, 1180], [150, 1000], [420, 1000], [420, 1180], [660, 1180], [660, 940], [900, 940], [900, 1140]];
    const STOPS = [1, 3, 5, 7], SEGS = [];
    { let acc = 0; for (let i = 0; i < PTS.length - 1; i++) { const d = Math.hypot(PTS[i + 1][0] - PTS[i][0], PTS[i + 1][1] - PTS[i][1]); SEGS.push({ d, acc }); acc += d; } }
    const TOT = SEGS.reduce((a, s) => a + s.d, 0);
    const ptAt = p => { const dd = clamp(p) * TOT; for (let i = 0; i < SEGS.length; i++) if (dd <= SEGS[i].acc + SEGS[i].d) { const k = (dd - SEGS[i].acc) / SEGS[i].d; return [lerp(PTS[i][0], PTS[i + 1][0], k), lerp(PTS[i][1], PTS[i + 1][1], k)]; } return PTS.at(-1); };
    const stopAt = STOPS.map(i => SEGS.slice(0, i).reduce((a, s) => a + s.d, 0) / TOT);
    HERO.lastmile = S => {
      const k0 = S.B(0, 0.6), load = S.F(0, 0.3, 1.0), k1 = S.B(1, 0.5), trip = E.io(S.F(1, 0.08, 0.82));
      // ---- 上区：派送网点 + 装车 ----
      strokeR({ x: 110, y: 300, w: 330, h: 260 }, BLD, 6, 8); fillR({ x: 110, y: 300, w: 330, h: 260 }, rgba(COL.panel, 0.85), 8);
      for (let i = 0; i < 5; i++) line(120 + i * 64, 300, 152 + i * 64, 258, BLD, 5);
      label('派送网点', 275, 420, 42, COL.ink);
      truck(620, 500, 0.44, { dir: -1, parcels: 8 });
      fade(k0, () => {
        const n = Math.floor(load * 9.99);
        for (let i = 0; i < 9; i++) {
          const on = i < n, px = on ? 760 + (i % 3) * 52 : 560 + (i % 3) * 56, py = on ? 500 - Math.floor(i / 3) * 52 : 540 - Math.floor(i / 3) * 52;
          parcel(px, py, 0.4, { mine: i === 6 });
        }
        trike(880, 580, 0.5, { boxes: 0 });
        tag('全片区 · 几百件', 690, 336, COL.accent2, S.F(0, 0.5, 0.4), 36);
      });
      // ---- 下区：路线 ----
      ctx.save(); ctx.globalAlpha = k0;
      ctx.setLineDash([16, 12]); ctx.strokeStyle = COL.dim; ctx.lineWidth = 8; ctx.beginPath();
      ctx.moveTo(PTS[0][0], PTS[0][1]); for (let i = 1; i < PTS.length; i++) ctx.lineTo(PTS[i][0], PTS[i][1]); ctx.stroke(); ctx.setLineDash([]);
      circle(PTS[0][0], PTS[0][1], 12, COL.accent2); label('网点', PTS[0][0], PTS[0][1] - 36, 30, COL.accent2);
      const moveP = k1 > 0 ? trip : 0;
      for (const [i, si] of STOPS.entries()) {
        const [hx, hy] = PTS[si], last = i === STOPS.length - 1, reached = moveP >= stopAt[i] - 0.02 && moveP > 0;
        ctx.save(); ctx.translate(hx, hy);
        fillR({ x: -34, y: -30, w: 68, h: 56 }, reached ? COL.accent : '#163B7E', 8); strokeR({ x: -34, y: -30, w: 68, h: 56 }, reached ? COL.on : EDGE, 4, 8);
        line(-40, -28, 0, -56, reached ? COL.on : EDGE, 5); line(0, -56, 40, -28, reached ? COL.on : EDGE, 5);
        ctx.restore();
        label(last ? '你家' : `${i + 1} 栋`, hx, hy + 54, 30, last ? COL.accent : COL.dim);
      }
      if (moveP > 0) {
        const [tx, ty] = ptAt(Math.min(moveP, 0.999));
        trike(tx, ty - 30, 0.34, { boxes: 4, mine: 2 });
        tag('按路线挨家送', 540, 886, COL.accent2, S.B(1, 0.5) * (moveP > 0.9 ? 0 : 1), 36);
        if (moveP > 0.96) tag('当天送完', 900, 856, COL.accent, pop((moveP - 0.96) * 12), 40);
      }
      ctx.restore();
      tag('到这一站才算真近', 275, 600, COL.accent, S.W(1, '到网点', 0.4), 36);
    };
  }

  // ---------- 封面：传送带上的纸箱主角 ----------
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    line(-430, 190, 430, 190, '#8FA8D0', 26); line(-430, 214, 430, 214, '#3D5C9C', 10);
    for (let i = 0; i < 9; i++) circle(-380 + i * 95, 202, 12, '#41609E');
    ctx.save(); ctx.translate(-230, 96); ctx.rotate(0.06); parcel(0, 0, 0.62, {}); ctx.restore();
    ctx.save(); ctx.translate(30, 40); ctx.rotate(-0.04); parcel(0, 0, 1.5, { mine: 1 });
    fillR({ x: -34, y: -46, w: 74, h: 48 }, '#F6F3EA', 4);
    line(-26, -34, 30, -34, '#9AA0A8', 3); line(-26, -24, 30, -24, '#9AA0A8', 3);
    circle(-18, -10, 4, '#E05252'); ctx.setLineDash([3, 3]); line(-14, -10, 28, -10, '#C06767', 2.5); ctx.setLineDash([]); circle(30, -10, 4, '#E05252');
    ctx.restore();
    ctx.restore();
  };
})();
