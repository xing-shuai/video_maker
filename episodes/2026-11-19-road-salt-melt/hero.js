'use strict';
// 雪后路上撒盐图什么 —— 竖屏 1080×1920，chalk + sketch（黑板白粉笔）。
// brine：撒盐车实拍 → 盐化进冰面水膜 → 纯水排格子结冰 → 钠氯离子卡住格子 → 盐水零下十度才冻
// clear：冰化回水、焊层断开 → 碾碎推走 → 雪前预撒不粘底 → 零下十度往下换料 → 咬车伤树要克制
// moment：雪后清晨第一视角的撒盐路面；cover：polaroid 照片里的撒盐车
(() => {
  const CX = W / 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const ASPH = '#101712', SNOW = '#EEF3F4', ORANGE = '#E07B39', RUST = '#C87B4A';

  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 34, weight: 800, bg: c, color: COL.bg, align: 'center', h: 60, rad: 10, ...o }); ctx.restore(); };
  const lab = (s, x, y, o = {}) => txt(s, x, y, { size: 32, weight: 700, color: COL.ink, ...o });

  // 一粒盐：带棱角的小块
  function saltGrain(x, y, r, a, color) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(h1(x * 3.1 + y * 7.7) * 2.4 - 1.2);
    ctx.fillStyle = color || SNOW; ctx.beginPath(); ctx.moveTo(-r, -r * 0.7); ctx.lineTo(r * 0.8, -r); ctx.lineTo(r, r * 0.6); ctx.lineTo(-r * 0.7, r); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = rgba(COL.ink, 0.5); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
  // 水分子：一个氧两个氢（米老鼠轮廓）
  function mol(x, y, r, a, color) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.strokeStyle = color || COL.ink; ctx.lineWidth = 3; ctx.fillStyle = color || COL.ink;
    ctx.beginPath(); ctx.arc(x, y + r * 0.16, r, 0, 7); ctx.stroke();
    ell(x - r * 0.75, y - r * 0.55, r * 0.36, r * 0.36); ell(x + r * 0.75, y - r * 0.55, r * 0.36, r * 0.36);
    ctx.restore();
  }
  // 离子：标着 Na⁺ / Cl⁻ 的大圆
  function ion(x, y, r, s, color, a) {
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = rgba(color, 0.22); ctx.strokeStyle = color; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    txt(s, x, y + r * 0.36, { size: r * 0.9, weight: 900, fam: F.disp, color, align: 'center' });
    ctx.restore();
  }
  // 撒盐车（侧面剪影 + 撒盐扇面）。x,y = 车尾撒布盘的位置，s = 尺寸
  function truck(x, y, s, S, o = {}) {
    const col = o.col || '#16211C', body = o.body || '#22332B';
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = body;
    fillR({ x: -300, y: -150, w: 240, h: 120 }, body, 12);                       // 货斗
    fillR({ x: -58, y: -140, w: 82, h: 110 }, body, 10);                         // 驾驶室
    fillR({ x: -296, y: -30, w: 310, h: 26 }, col, 6);                           // 底盘
    ctx.fillStyle = col; ell(-240, 0, 34, 34); ell(-60, 0, 34, 34);              // 轮
    ctx.fillStyle = '#0A0F0C'; ell(-240, 0, 16, 16); ell(-60, 0, 16, 16);
    ctx.save(); ctx.rotate(0.5); fillR({ x: -46, y: -40, w: 34, h: 46 }, '#31473C', 8); ctx.restore(); // 尾部撒布器
    // 警示灯
    const bl = 0.5 + 0.5 * Math.sin(S.t * 7);
    ctx.fillStyle = rgba(COL.sun, 0.9); ell(-92, -160, 14, 10);
    ctx.fillStyle = rgba(COL.sun, 0.28 * bl); ell(-92, -160, 30 + bl * 12, 22 + bl * 8);
    // 撒出去的盐：从撒布盘往后甩的扇面
    if (o.fan !== false) for (let i = 0; i < 26; i++) {
      const p = (S.t * 0.8 + h1(i * 3.7)) % 1, ang = Math.PI + (h1(i * 9.1) - 0.25) * 0.9;
      const d = p * 130, gx = -20 + Math.cos(ang) * d, gy = -26 + Math.abs(Math.sin(ang)) * d * 0.36 + p * p * 60;
      ctx.globalAlpha = (1 - p) * 0.85 * (o.fanA ?? 1); ctx.fillStyle = SNOW; ell(gx, gy, 4.5, 4.5);
    }
    ctx.globalAlpha = 1; ctx.restore();
  }
  // 横向温度尺：0℃ 到 -20℃，标记水的凝固点和盐水的
  function thermo(r, S, o = {}) {
    const a = o.a ?? 1; if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    const X = v => r.x + (0 - v) / 20 * r.w, y = r.y + r.h / 2;
    line(r.x, y, r.x + r.w, y, COL.faint, 5, 1);
    for (let v = 0; v >= -20; v -= 5) { const x = X(v); line(x, y - 8, x, y + 8, COL.faint, 3); if (o.ticks !== false && (v === 0 || v === -10 || v === -20)) txt(v === 0 ? '0℃' : String(v), x, y + 42, { size: 32, weight: 700, color: COL.ink, fam: F.disp, align: 'center' }); }
    // 0℃：纯水结冰线
    line(X(0), y - 56, X(0), y - 12, COL.ink, 5, 0.9);
    if ((o.l0 ?? 0) > 0) tagP('水结冰', X(0), y - 92, COL.ink, o.l0, { size: 30, h: 52 });
    // -10℃：盐水结冰线
    const l10 = o.l10 ?? 0;
    if (l10 > 0) { line(X(-10), y - 56, X(-10), y - 12, COL.accent, 6, l10); tagP('盐水也冻', X(-10), y - 92, COL.accent, l10, { size: 30, h: 52 }); }
    // 指针：路面温度，从 0℃ 滑到指定值
    const p = o.p ?? 0, pv = lerp(o.from ?? 0, o.to ?? -12, E.io(clamp(p)));
    ctx.fillStyle = COL.sun; ctx.save(); ctx.translate(X(pv), y + 66); tri(0, -12, -10, 6, 10, 6); ctx.restore();
    const pl = o.pLabel === undefined ? '路面' : o.pLabel; if (pl) txt(pl, X(pv), y + 106, { size: 26, weight: 700, color: COL.sun, align: 'center' });
    ctx.restore();
  }

  // =====================================================================================
  // brine：盐溶进水膜 → 离子卡晶格 → 零下十度
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'brine');
  if (SC1) {
    // 分子格子：6×3 交错六方格 + 散开位 + 4 个离子落点（都在加载时算好）
    const rnd = mulberry(11), mols = [], ions = [], bonds = [];
    const gx0 = 190, gy0 = 420, dx = 128, dy = 112;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c, gx = gx0 + c * dx + (r % 2 ? dx / 2 : 0), gy = gy0 + r * dy;
      mols.push({ gx, gy, sx: gx + (rnd() - 0.5) * 260, sy: gy + (rnd() - 0.5) * 220, ph: rnd() * 6.28 });
    }
    for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) {
      const i = r * 6 + c;
      if (c < 5) bonds.push([i, i + 1]);                                    // 横向键
      if (r < 2 && (r % 2 ? c < 5 : c > 0)) bonds.push([i, i + 5]);           // 斜向键
      if (r < 2 && (r % 2 ? true : c < 5)) bonds.push([i, i + 6]);
    }
    [[1, 0], [3, 1], [4, 0], [2, 1]].forEach(([c, r], i) => {
      ions.push({ x: gx0 + (c + 0.5) * dx + (r % 2 ? dx / 2 : 0), y: gy0 + r * dy + dy / 2, na: i % 2 === 0 });
    });
    HERO.brine = S => {
      const k1 = E.sm(S.B(1, 0.9, 0.2)), k2 = E.sm(S.B(2, 0.7)), k3 = E.sm(S.B(3, 0.7)), k4 = E.sm(S.B(4, 0.6));
      const st = { x: 96, y: 292, w: 888, h: 610 };                            // 主舞台
      // ---- A：撒盐车实拍 + 工业盐颗粒（cue 0，cue 1 起淡出）----
      const aA = 1 - k1;
      if (aA > 0.01) {
        ctx.save(); ctx.globalAlpha *= aA; ctx.translate(0, (1 - aA) * -36);
        const pr = { x: 150, y: 300, w: 780, h: 430 };
        img('spreadtruck', pr, { fit: 'cover', rad: 18 });
        strokeR(pr, COL.faint, 3, 18);
        tagP('实拍', pr.x + 66, pr.y + 44, COL.sun, 1, { size: 30, h: 54 });
        credit('spreadtruck', pr.x + pr.w - 14, pr.y + pr.h - 14);
        // 颗粒样品
        const gy = 808;
        for (let i = 0; i < 7; i++) saltGrain(200 + i * 52, gy + (i % 2 ? 10 : -6), 13 + h1(i * 4.4) * 7, 0.95);
        tagP('融雪剂', 540, gy, COL.accent, S.W(0, '融雪剂', 0.5), { size: 32 });
        tagP('≈ 工业盐·氯化钠', 742, gy, COL.ink, S.W(0, '氯化钠', 0.5), { size: 30 });
        ctx.restore();
      }
      // ---- B：冰面水膜，盐化进去（cue 1，cue 2 起淡出）----
      const aB = k1 * (1 - k2);
      if (aB > 0.01) {
        ctx.save(); ctx.globalAlpha *= aB;
        // 断面：沥青底、冰层、顶上那层发亮的水膜
        fillR({ x: st.x + 40, y: 660, w: st.w - 80, h: 140 }, ASPH, 10);
        for (let i = 0; i < 26; i++) { ctx.fillStyle = rgba(COL.ink, 0.10 + h1(i) * 0.1); ell(st.x + 60 + h1(i * 2.2) * (st.w - 120), 690 + h1(i * 5.5) * 100, 3, 3); }
        lab('沥青', st.x + 80, 760, { color: COL.dim, size: 30 });
        const ice = { x: st.x + 40, y: 560, w: st.w - 80, h: 100 };
        ctx.save(); ctx.globalAlpha *= 0.85; ctx.fillStyle = mix(COL.accent, '#FFFFFF', 0.55);
        ctx.beginPath(); ctx.moveTo(ice.x, ice.y + 14);
        for (let i = 1; i <= 8; i++) ctx.lineTo(ice.x + i * ice.w / 8, ice.y + 8 + Math.sin(i * 2.3) * 9);
        ctx.lineTo(ice.x + ice.w, ice.y + ice.h); ctx.lineTo(ice.x, ice.y + ice.h); ctx.closePath(); ctx.fill(); ctx.restore();
        lab('冰', st.x + 80, 626, { color: COL.dim, size: 30 });
        // 水膜：冰面上一条会动的亮线
        const filmK = E.out(S.W(1, '水膜', 0.7));
        ctx.strokeStyle = rgba(COL.accent, 0.85 * filmK); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.setLineDash([18, 26]);
        ctx.lineDashOffset = -S.t * 46; ctx.beginPath(); ctx.moveTo(ice.x + 14, ice.y + 6); ctx.lineTo(ice.x + ice.w - 14, ice.y + 6); ctx.stroke(); ctx.setLineDash([]);
        if (filmK > 0) { line(ice.x + ice.w - 190, ice.y + 4, 800, 500, COL.accent, 3, filmK * 0.8); tagP('看不见的水膜', 730, 484, COL.accent, filmK); }
        // 盐粒落进膜里化开：两粒一前一后
        for (const [j, ph] of [[0, 0], [1, 0.45]]) {
          const cyc = (S.t * 0.4 + ph) % 1, gx = 400 + j * 160, fall = E.in(clamp(cyc * 2.2));
          const gyy = lerp(ice.y - 160, ice.y + 2, fall), melt = E.sm(clamp(cyc * 2.2 - 1.0));
          if (melt < 1) saltGrain(gx, gyy, 16, (1 - melt) * aB);
          const br = melt * 90;
          ctx.fillStyle = rgba(COL.accent, 0.30 * melt); ctx.beginPath(); ctx.ellipse(gx, ice.y + 10, br, 16, 0, 0, 7); ctx.fill();
        }
        tagP('化进膜里 → 盐水', 430, 470, COL.accent, S.W(1, '盐水', 0.6), { size: 32 });
        ctx.restore();
      }
      // ---- C：分子格子和离子（cue 2–3，cue 4 起压暗）----
      const aC = k2, dimC = 1 - k4 * 0.72;
      if (aC > 0.01) {
        ctx.save(); ctx.globalAlpha *= aC * dimC;
        const labC = 1 - k4;                                                 // cue 4 只剩温度计，分子区标签全部退场
        const snap = E.sm(S.W(2, '排成', 1.0)), salt = E.sm(S.B(3, 0.6, 0.2)), jig = lerp(14, 1.5, snap);
        // 键：snap 时连成格子；sal 时断开——每根键间歇地试着连上又断
        for (let i = 0; i < bonds.length; i++) {
          const [a, b] = bonds[i], A = mols[a], B = mols[b];
          const ax = lerp(A.sx, A.gx, snap) + Math.sin(S.t * 3 + A.ph) * jig, ay = lerp(A.sy, A.gy, snap) + Math.cos(S.t * 2.6 + A.ph) * jig;
          const bx = lerp(B.sx, B.gx, snap) + Math.sin(S.t * 3 + B.ph) * jig, by = lerp(B.sy, B.gy, snap) + Math.cos(S.t * 2.6 + B.ph) * jig;
          const flick = salt > 0.4 ? (h1(i * 7.3 + Math.floor(S.t * 3)) < 0.3 ? 0.5 : 0) : 0;
          const ba = snap * (1 - salt) * 0.75 + flick * 0.5;
          if (ba > 0.02) line(ax, ay, bx, by, COL.accent, 3, ba);
        }
        for (const m of mols) {
          const x = lerp(m.sx, m.gx, snap) + Math.sin(S.t * 3 + m.ph) * jig, y = lerp(m.sy, m.gy, snap) + Math.cos(S.t * 2.6 + m.ph) * jig;
          mol(x, y, 19, 1);
        }
        // 离子从上面挤进来
        ions.forEach((io, i) => {
          const k = E.out(S.B(3, 0.7, 0.15 + i * 0.22));
          if (k <= 0) return;
          ion(lerp(io.x, io.x + (i % 2 ? 60 : -60), 1 - k), lerp(300, io.y, E.out(k)), io.na ? 26 : 31, io.na ? 'Na⁺' : 'Cl⁻', io.na ? COL.accent : COL.accent2, k);
        });
        tagP('水分子', 232, 352, COL.ink, S.W(2, '水分子', 0.6) * labC, { size: 30 });
        tagP('纯水：排成格子', 800, 352, COL.ink, snap * labC, { size: 30 });
        tagP('钠离子', 330, 916, COL.accent, S.W(3, '钠离子', 0.6) * labC, { size: 30 });
        tagP('氯离子', 720, 916, COL.accent2, S.W(3, '氯离子', 0.6) * labC, { size: 30 });
        tagP('格子排不成', CX, 352, COL.hot, S.W(3, '排不成', 0.6) * labC, { size: 32 });
        ctx.restore();
      }
      // ---- 底部温度尺：全程在，cue 4 点亮 ----
      thermo({ x: 150, y: 1020, w: 780, h: 120 }, S, { a: 0.3 + 0.7 * k4, l0: E.out(S.B(2, 0.5, 0.5)), l10: E.out(S.W(4, '零下十度', 0.8)), p: S.B(4, 1.4, 0.4), to: -11 });
      ctx.restore();
    };
  }

  // =====================================================================================
  // clear：冰化水、断焊 → 碾碎推走 → 预撒 → 低温换料 → 代价
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'clear');
  if (SC2) {
    const rnd = mulberry(23), slabs = [];
    for (let i = 0; i < 5; i++) {
      const x0 = 116 + i * 176;
      slabs.push({ x0, x1: x0 + 168, crack: rnd() * 30, tips: [rnd(), rnd(), rnd()] });
    }
    const roadY = 700, iceH = 96;
    function iceSheet(kMelt, kBreak, S) {
      // 冰层：kBreak 后裂成板、kMelt 后边角融化变矮
      for (let i = 0; i < slabs.length; i++) {
        const s = slabs[i], lift = kBreak * (4 + s.tips[0] * 8), hh = iceH * (1 - kMelt * (0.35 + s.tips[1] * 0.4));
        ctx.save(); ctx.globalAlpha *= 1 - kMelt * s.tips[2] * 0.5;
        ctx.fillStyle = mix(COL.accent, '#FFFFFF', 0.5); ctx.strokeStyle = COL.ink; ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(s.x0, roadY - lift);
        ctx.lineTo(s.x0 + 8, roadY - hh - lift);
        ctx.quadraticCurveTo((s.x0 + s.x1) / 2, roadY - hh - 12 - lift, s.x1 - 8, roadY - hh - lift);
        ctx.lineTo(s.x1, roadY - lift); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.restore();
      }
    }
    HERO.clear = S => {
      const k0 = S.B(0, 0.7), k1 = S.B(1, 0.7), k2 = S.B(2, 0.7), k3 = S.B(3, 0.7), k4 = S.B(4, 0.7);
      const cold = E.sm(S.W(3, '零下十度', 0.9));                             // 降温：盐水重新冻住
      const st = { x: 96, y: 292, w: 888, h: 600 };
      ctx.save();
      // 沥青路面
      fillR({ x: st.x, y: roadY, w: st.w, h: 130 }, ASPH, 8);
      for (let i = 0; i < 30; i++) { ctx.fillStyle = rgba(COL.ink, 0.08 + h1(i) * 0.12); ell(st.x + 14 + h1(i * 2.2) * (st.w - 28), roadY + 18 + h1(i * 5.5) * 100, 3, 3); }
      lab('路面', st.x + 26, roadY + 96, { color: COL.dim, size: 28 });
      // 盐水层：冰与路面之间那一层，冷了就变回白色冰
      const brA = E.out(k0), brineC = mix(COL.accent, SNOW, cold);
      ctx.fillStyle = rgba(brineC, 0.5 * brA + 0.5 * cold * (1 - brA));
      ctx.save(); ctx.beginPath(); ctx.rect(st.x + 6, roadY - 14, (st.w - 12) * Math.max(brA, cold), 16); ctx.clip();
      ctx.fillRect(st.x + 6, roadY - 14, st.w - 12, 16); ctx.restore();
      if (cold > 0.02) { ctx.strokeStyle = rgba(SNOW, cold * 0.8); ctx.lineWidth = 2; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(st.x + 6, roadY - 6); ctx.lineTo(st.x + st.w - 6, roadY - 6); ctx.stroke(); ctx.setLineDash([]); }
      // “焊”层：冰底粘在路面上的虚线，断开后散掉
      const weldK = 1 - E.sm(S.W(0, '断', 0.7));
      for (let i = 0; i < 14; i++) {
        const x = st.x + 40 + i * (st.w - 80) / 13, fall = (1 - weldK) * (8 + h1(i * 3.1) * 34);
        ctx.globalAlpha = weldK * 0.8 + (1 - weldK) * 0.3;
        ctx.strokeStyle = rgba(COL.ink, 1); ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x, roadY - 16 + fall); ctx.lineTo(x + 26, roadY - 16 + fall * 0.6); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      iceSheet(E.sm(k0), E.sm(S.W(0, '断', 0.9)), S);
      const act1 = 1 - E.sm(S.B(1, 0.5, 0.3));
      tagP('冰化成水', 330, 500, COL.accent, S.W(0, '化成水', 0.6) * act1, { size: 32 });
      tagP('焊层断开', 700, 500, COL.hot, S.W(0, '断', 0.7) * act1, { size: 32 });
      // cue 1：轮子碾 + 铲车推
      const roll = E.sm(S.W(1, '碾', 1.6)), push = E.sm(S.W(1, '铲车', 1.0)), act2 = 1 - E.sm(S.B(2, 0.6));
      if ((roll > 0.01 || push > 0.01) && act2 > 0.01) {
        ctx.save(); ctx.globalAlpha *= Math.max(roll, push) * act2;
        // 碎块：随碾压和推挤往右聚成一堆雪泥
        for (let i = 0; i < 26; i++) {
          const drift = push * (st.w - 120 - h1(i * 3.3) * 160);
          const x = lerp(st.x + 40 + h1(i * 7.7) * (st.w - 80), st.x + drift, push), y = roadY - 22 - h1(i * 9.1) * (40 + push * 60 * h1(i * 4.4));
          ctx.fillStyle = mix(SNOW, COL.accent, 0.4); ctx.globalAlpha = (0.5 + h1(i) * 0.4) * Math.max(roll, push);
          ell(x + Math.sin(S.t * 2 + i) * 2, y, 9 + h1(i * 2.9) * 9, 8 + h1(i * 6.3) * 7);
        }
        ctx.globalAlpha = 1;
        // 大轮子从右往左碾过，铲车进场时继续滚出左缘
        const wx = lerp(lerp(st.x + st.w + 60, st.x + st.w * 0.35, roll), st.x - 180, push);
        if (push < 0.98) {
          ctx.save(); ctx.translate(wx, roadY - 46); ctx.rotate(-roll * 2.4 - push * 2.2);
          ctx.fillStyle = '#0C120E'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.arc(0, 0, 78, 0, 7); ctx.fill(); ctx.stroke();
          for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283; line(Math.cos(a) * 58, Math.sin(a) * 58, Math.cos(a) * 76, Math.sin(a) * 76, COL.ink, 5); }
          ell(0, 0, 20, 20); ctx.restore();
          tagP('一碾就碎', wx, roadY - 170, COL.ink, roll * act2 * (1 - push), { size: 30 });
        }
        // 铲车从左推：实拍铲雪车把雪泥推过右缘
        if (push > 0.01) {
          const px = lerp(st.x - 360, st.x + st.w * 0.42, push);
          const pr = { x: px, y: roadY - 214, w: 330, h: 210 };
          img('plow', pr, { fit: 'cover', rad: 14 });
          strokeR(pr, COL.faint, 3, 14);
          tagP('实拍', pr.x + pr.w - 52, pr.y + 34, COL.sun, 1, { size: 24, h: 44 });
          credit('plow', pr.x + pr.w - 12, pr.y + pr.h - 10);
          tagP('一推就走', Math.min(px + 200, st.x + st.w - 90), roadY - 260, COL.sun, push * act2, { size: 30 });
        }
        ctx.restore();
      }
      // cue 2：预撒三连卡（cue 3 前退完）
      const pre = E.sm(S.B(2, 0.6)) * (1 - E.sm(S.B(3, 0.35, 0.1)));
      if (pre > 0.01) {
        const cw = 266, ch = 196, cy = 960, xs = [120, 408, 696];
        const kc1 = S.W(2, '撒一层', 0.5), kc2 = S.W(2, '雪下来', 0.5), kc3 = S.W(2, '粘底', 0.6);
        const cards = [
          { t: '雪前撒一层', k: kc1, fn: (r) => { truck(r.x + r.w - 40, r.y + 120, 0.5, S, { fanA: 1 }); for (let i = 0; i < 9; i++) saltGrain(r.x + 30 + i * 26, r.y + 150 + (i % 2) * 8, 8, 0.9); } },
          { t: '雪落在上头', k: kc2, fn: (r) => { fillR({ x: r.x + 16, y: r.y + 150, w: r.w - 32, h: 12 }, rgba(COL.accent, 0.5), 6); for (let i = 0; i < 8; i++) { const p = (S.t * 0.5 + i / 8) % 1; ctx.fillStyle = SNOW; ctx.globalAlpha = 0.9; ell(r.x + 30 + i * 28, r.y + 30 + p * 100, 5, 5); } ctx.globalAlpha = 1; } },
          { t: '不焊底', k: kc3, fn: (r) => { fillR({ x: r.x + 16, y: r.y + 150, w: r.w - 32, h: 12 }, rgba(COL.accent, 0.5), 6); ctx.fillStyle = SNOW; for (let i = 0; i < 6; i++) ell(r.x + 44 + i * 36, r.y + 128 - Math.abs(Math.sin(S.t * 2 + i)) * 8, 10, 8); txt('✓', r.x + r.w - 46, r.y + 76, { size: 64, weight: 900, color: COL.mint, align: 'center' }); } },
        ];
        cards.forEach((c, i) => {
          const k = E.out(clamp(c.k)); if (k <= 0) return;
          const r = { x: xs[i], y: cy + (1 - k) * 30, w: cw, h: ch };
          ctx.save(); ctx.globalAlpha *= pre * k;
          card(r, {}); ctx.save(); rr({ x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 }, 10); ctx.clip(); c.fn(r); ctx.restore();
          txt(c.t, r.x + r.w / 2, r.y + r.h + 34, { size: 30, weight: 800, align: 'center' });
          ctx.restore();
        });
      }
      // cue 3：低温换料（cue 4 起退场）
      const swap = E.sm(S.B(3, 0.6, 0.6)) * (1 - E.sm(S.B(4, 0.5, 0.3)));
      if (swap > 0.01) {
        const cy = 960, r1 = { x: 120, y: cy, w: 400, h: 210 }, r2 = { x: 580, y: cy, w: 400, h: 210 };
        const kCa = E.out(S.W(3, '氯化钙', 0.5)), kSand = E.out(S.W(3, '砂子', 0.5));
        ctx.save(); ctx.globalAlpha *= kCa; card(r1, {});
        for (let i = 0; i < 8; i++) saltGrain(r1.x + 70 + (i % 4) * 80, r1.y + 80 + Math.floor(i / 4) * 60, 20, 0.9, COL.accent2);
        txt('氯化钙', r1.x + r1.w / 2, r1.y + r1.h + 34, { size: 32, weight: 800, align: 'center', color: COL.accent2 });
        ctx.restore();
        ctx.save(); ctx.globalAlpha *= kSand; card(r2, {});
        ctx.fillStyle = RUST; ctx.beginPath(); ctx.moveTo(r2.x + 100, r2.y + 160); ctx.quadraticCurveTo(r2.x + 200, r2.y + 60, r2.x + 300, r2.y + 160); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 18; i++) { ctx.fillStyle = rgba('#8A5A34', 0.9); ell(r2.x + 120 + h1(i * 3.3) * 160, r2.y + 90 + h1(i * 7.1) * 60, 4, 4); }
        txt('砂子', r2.x + r2.w / 2, r2.y + r2.h + 34, { size: 32, weight: 800, align: 'center', color: RUST });
        txt('防滑归它', r2.x + r2.w / 2, r2.y + 40, { size: 26, color: COL.dim, align: 'center' });
        ctx.restore();
      }
      // cue 4：代价两枚小图 + 一句规矩
      if (k4 > 0.01) {
        const k4a = E.out(k4), cy = 1240;
        ctx.save(); ctx.globalAlpha *= k4a;
        // 车底锈斑
        const cx = 240;
        ctx.save(); ctx.translate(cx, cy - 90);
        ctx.fillStyle = '#31473C'; ctx.beginPath(); ctx.moveTo(-110, -40); ctx.lineTo(-70, -78); ctx.lineTo(50, -78); ctx.lineTo(90, -40); ctx.lineTo(110, -40); ctx.lineTo(110, -8); ctx.lineTo(-110, -8); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#0C120E'; ell(-60, -4, 22, 22); ell(64, -4, 22, 22);
        for (let i = 0; i < 8; i++) { ctx.fillStyle = rgba(COL.hot, 0.55 + h1(i) * 0.4); ell(-80 + h1(i * 4.1) * 170, 16 + h1(i * 8.3) * 16, 5 + h1(i) * 4, 4); }
        ctx.restore();
        lab('咬车底盘', cx, cy + 60, { color: COL.hot, align: 'center' });
        // 树根盐渍
        const tx0 = 780;
        ctx.save(); ctx.translate(tx0, cy - 100);
        ctx.strokeStyle = '#6B4E33'; ctx.lineWidth = 12; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(0, 60); ctx.lineTo(0, -40); ctx.stroke();
        ctx.fillStyle = '#3E6B4F'; ell(0, -80, 70, 56);
        ctx.strokeStyle = '#6B4E33'; ctx.lineWidth = 6;
        for (const d of [-30, 0, 30]) { ctx.beginPath(); ctx.moveTo(0, 58); ctx.lineTo(d, 78); ctx.stroke(); }
        for (let i = 0; i < 10; i++) saltGrain(-60 + h1(i * 5.1) * 120, 82 + h1(i * 9.7) * 10, 7, 0.85);
        ctx.restore();
        lab('伤树根', tx0, cy + 60, { color: COL.hot, align: 'center' });
        tagP('先铲后撒', CX, cy - 40, COL.sun, S.W(4, '克制', 0.7), { size: 36, h: 66 });
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // =====================================================================================
  // moment：雪后清晨，你一脚踩上撒过盐的路
  // =====================================================================================
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const drive = close ? 1 : E.io(clamp(u / 3.2)), step = close ? 1 : E.out(clamp((u - 0.9) / 0.8));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 天刚亮：青灰的天、楼影、还没灭的路灯
    const sky = ctx.createLinearGradient(0, 0, 0, 620);
    sky.addColorStop(0, '#0E1B22'); sky.addColorStop(1, '#2C4450');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, 640);
    ctx.fillStyle = '#0A1410';
    for (let i = 0; i < 7; i++) { const bx = i * 170 + h1(i * 3.1) * 60, bh = 90 + h1(i * 7.7) * 170; ctx.fillRect(bx, 640 - bh - 150, 120, bh + 150); }
    ctx.strokeStyle = '#1B2B33'; ctx.lineWidth = 8;
    line(150, 640, 150, 380, '#1B2B33', 8); ctx.fillStyle = rgba(COL.sun, 0.85); ell(150, 366, 22, 14);
    ctx.fillStyle = rgba(COL.sun, 0.16); ctx.beginPath(); ctx.ellipse(150, 520, 120, 190, 0, 0, 7); ctx.fill();
    // 路面：撒过盐的沥青（实拍底）
    media('saltroad', { x: 0, y: 500, w: W, h: 840 }, S, { zoom: [1.12, 1.22], focus: [0.5, 0.55] });
    credit('saltroad', W - 16, 1326);
    // 路缘的残雪
    ctx.fillStyle = rgba(SNOW, 0.92);
    ctx.beginPath(); ctx.moveTo(0, 500);
    for (let i = 0; i <= 10; i++) ctx.lineTo(i * 108, 500 - 14 - Math.sin(i * 2.1) * 16);
    ctx.lineTo(W, 560); ctx.lineTo(0, 560); ctx.closePath(); ctx.fill();
    // 撒盐车正从左边开过去
    truck(lerp(-380, 620, drive), 500, 0.62, S, { col: '#0E1713', body: ORANGE });
    // 你的一只鞋：俯视，鞋头朝里，从画面下方踩进来
    if (step > 0.01) {
      ctx.save(); ctx.translate(770 - (1 - step) * 60, 1350 + (1 - step) * 320); ctx.rotate(-0.12);
      // 裤脚一截（往画面下沿走）
      ctx.fillStyle = '#3A4A63'; rr({ x: -78, y: -30, w: 160, h: 170 }, 24); ctx.fill();
      // 鞋面：上宽下窄的圆头
      ctx.fillStyle = '#2E3A4C'; ctx.beginPath();
      ctx.moveTo(-105, -250); ctx.quadraticCurveTo(-150, -242, -150, -172);
      ctx.lineTo(-150, -50); ctx.quadraticCurveTo(-150, 34, -66, 34);
      ctx.lineTo(70, 34); ctx.quadraticCurveTo(150, 34, 150, -50);
      ctx.lineTo(150, -172); ctx.quadraticCurveTo(150, -242, 105, -250);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = rgba('#0E141B', 0.9); ctx.lineWidth = 7; ctx.stroke();
      // 鞋带四横 + 鞋头盖缝线
      for (let i = 0; i < 4; i++) line(-46, -72 - i * 32, 46, -72 - i * 32, '#171F2A', 8);
      ctx.beginPath(); ctx.arc(0, -178, 92, Math.PI * 0.14, Math.PI * 0.86); ctx.strokeStyle = '#171F2A'; ctx.lineWidth = 5; ctx.stroke();
      // 鞋头粘上的盐粒
      for (let i = 0; i < 8; i++) saltGrain(-110 + h1(i * 4.7) * 220, -40 - h1(i * 6.3) * 150, 6, 0.85 * step);
      ctx.restore();
    }
    // 飘点碎雪
    for (let i = 0; i < 26; i++) {
      const p = (S.t * 0.08 + h1(i * 3.3)) % 1, x = h1(i * 7.7) * W + Math.sin(S.t * 0.7 + i) * 30;
      ctx.globalAlpha = 0.5 * Math.sin(Math.PI * p); ctx.fillStyle = SNOW; ell(x, p * 620, 4, 4);
    }
    ctx.globalAlpha = 1; ctx.restore();
  };

  // =====================================================================================
  // cover：polaroid 照片里——撒盐车尾部正撒出一片盐（S.box 是照片框）
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, k = Math.min(b.w / 700, b.h / 660);
    ctx.save(); ctx.translate(b.x + b.w / 2, b.y + b.h / 2); ctx.scale(k, k);
    // 照片的底：深青的凌晨路面
    const g = ctx.createLinearGradient(0, -330, 0, 330);
    g.addColorStop(0, '#0E1D26'); g.addColorStop(0.62, '#16313E'); g.addColorStop(1, '#0A1410');
    ctx.fillStyle = g; ctx.fillRect(-350, -330, 700, 660);
    ctx.fillStyle = '#0B100D'; ctx.fillRect(-350, 110, 700, 220);                 // 沥青
    for (let i = 0; i < 60; i++) { ctx.fillStyle = rgba(SNOW, 0.5 + h1(i) * 0.5); ell(-330 + h1(i * 3.1) * 660, 130 + h1(i * 7.9) * 190, 3 + h1(i * 5.3) * 6, 3 + h1(i * 2.2) * 5); }
    // 大撒盐扇面
    ctx.fillStyle = rgba(SNOW, 0.9);
    for (let i = 0; i < 90; i++) {
      const p = h1(i * 3.3), ang = Math.PI + (h1(i * 9.1) - 0.3) * 0.85;
      const d = 30 + p * 300, gx = 40 + Math.cos(ang) * d, gy = 20 + Math.abs(Math.sin(ang)) * d * 0.4 + p * p * 150;
      ctx.globalAlpha = (1 - p * 0.6) * 0.9; ell(gx, gy, 4 + h1(i * 6.1) * 6, 4 + h1(i * 4.7) * 6);
    }
    ctx.globalAlpha = 1;
    truck(150, 70, 1.05, { t: 0.4 }, { col: '#0E1713', body: ORANGE });
    ctx.restore();
  };
})();
