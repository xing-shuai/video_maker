'use strict';
// 加湿器开一宿，桌上哪来的白粉 —— 竖屏（1080×1920）。内容画在 SAFE 里：x 70..1010，y 240..1320。
// atomize：剖开水箱，振子每秒一百多万次把水打碎成小水滴；leftover：自来水里的矿物质搭水滴飞出、水蒸发矿留下；
// dirtytank：白粉不算毒，脏水箱才该当心；pickwater：换纯净水或冷蒸发式躲开白粉。
(() => {
  const CX = W / 2;
  const WOOD = '#5A3E2C', WOOD_D = '#33241A', DUST = '#F2EFE6', DROP = '#7FC3E8', SPORE = '#7FB069', WICK = '#C9A86A', SHELL = '#EDF0F3', EDGE = '#9AA7B4';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 36, weight: 800, bg: c, color: COL.bg, align: 'center', h: 64, rad: 12, ...o }); ctx.restore(); };

  // ---------- 小零件 ----------
  // 矿物晶粒：带棱角的小块（白粉的一粒 / 水垢的碎渣）
  const speck = (x, y, r, rot, c = DUST, a = 1) => {
    if (a <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a;
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(-r, -r * 0.4); ctx.lineTo(-r * 0.3, -r); ctx.lineTo(r * 0.9, -r * 0.5); ctx.lineTo(r * 0.7, r * 0.7); ctx.lineTo(-r * 0.4, r);
    ctx.closePath(); ctx.fill(); ctx.restore();
  };
  // 一滴水：描边小圆 + 淡蓝底
  const droplet = (x, y, r, a = 1) => {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = rgba(DROP, 0.55); ctx.strokeStyle = '#4E93C4'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba('#FFFFFF', 0.85); ctx.beginPath(); ctx.arc(x - r * 0.32, y - r * 0.34, r * 0.2, 0, 7); ctx.fill();
    ctx.restore();
  };
  // 微生物：绿色小扭虫
  const germ = (x, y, s, t, a = 1) => {
    if (a <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.strokeStyle = SPORE; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
    ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -14 * s + i * 3.5 * s, yy = Math.sin(i * 1.2 + t * 6) * 5 * s; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    ctx.restore();
  };
  // 霉菌团：一圈小球
  const mold = (x, y, r, t, a = 1) => {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = SPORE;
    for (let i = 0; i < 7; i++) { const an = i * 2.7, rr2 = r * (0.4 + h1(i * 7.1) * 0.6), px = x + Math.cos(an + t * 0.5) * rr2, py = y + Math.sin(an + t * 0.5) * rr2; ctx.beginPath(); ctx.arc(px, py, r * 0.34, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, 7); ctx.fill(); ctx.restore();
  };
  // 白雾：从喷口升起、弯向一侧的一串小水滴 + 半透明气流线。pos(u) 给出沿雾的位置
  const mistPath = (x0, y0, x1, y1) => u => {
    if (u < 0.4) { const k = u / 0.4; return [x0 + Math.sin(k * 6) * 10 * k, y0 - 230 * E.io(k)]; }
    const k = (u - 0.4) / 0.6, peak = y0 - 230;
    return [lerp(x0, x1, E.io(k)) + Math.sin(k * 8) * 12 * (1 - k), lerp(peak, y1, k * k * 1.05)];
  };
  const mist = (x0, y0, x1, y1, S, a = 1, drift = 0) => {
    if (a <= 0.01) return;
    const pos = mistPath(x0, y0, x1, y1);
    ctx.save(); ctx.globalAlpha *= a;
    for (let j = 0; j < 3; j++) {                                        // 三条气流线
      ctx.strokeStyle = rgba('#FFFFFF', 0.3); ctx.lineWidth = 7 - j * 1.6; ctx.lineCap = 'round'; ctx.beginPath();
      for (let i = 0; i <= 16; i++) { const u = i / 16, [px, py] = pos(u), off = Math.sin(u * 9 + S.t * 2.2 + j * 2.1) * (5 + j * 5) + (j - 1) * 7 + drift * u; i ? ctx.lineTo(px + off, py) : ctx.moveTo(px + off, py); }
      ctx.stroke();
    }
    for (let i = 0; i < 14; i++) {                                       // 雾里的小水滴
      const u = (S.t * 0.24 + i / 14 + h1(i * 3.3)) % 1, [px, py] = pos(u);
      ctx.globalAlpha = a * 0.85 * Math.sin(Math.PI * u); droplet(px + Math.sin(i * 5) * 14, py, 6 + h1(i * 2.9) * 5);
    }
    ctx.restore();
  };
  // 迷你加湿器（整只，不剖开）：bx 中心 x、by 底座 y、s 缩放；返回喷口/水箱位置
  function humid(bx, by, s, o = {}) {
    const w = 210 * s, bh = 84 * s, th = 180 * s, tw2 = w * 0.44;
    const tr = { x: bx - tw2, y: by - bh - th, w: tw2 * 2, h: th };
    fillR({ x: bx - w / 2, y: by - bh, w, h: bh }, SHELL, 20 * s);
    strokeR({ x: bx - w / 2, y: by - bh, w, h: bh }, EDGE, 5 * s, 20 * s);
    fillR({ x: bx - w / 2 + 22 * s, y: by - bh + 16 * s, w: w - 44 * s, h: bh - 32 * s }, '#DFE4E9', 14 * s);
    ctx.fillStyle = o.on ? '#7BC98F' : '#B9C2CC'; ctx.beginPath(); ctx.arc(bx, by - bh / 2, 11 * s, 0, 7); ctx.fill();   // 开关灯
    ctx.save(); ctx.globalAlpha *= 0.55; fillR(tr, '#BFD9EA', 30 * s); ctx.restore(); strokeR(tr, '#8FB4CC', 5 * s, 30 * s);
    const wl = o.water ?? 0.7, wy = tr.y + tr.h - (tr.h - 16 * s) * wl - 8 * s;
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = DROP; ctx.fillRect(tr.x + 10 * s, wy, tr.w - 20 * s, tr.y + tr.h - wy - 8 * s); ctx.restore();
    strokeR({ x: tr.x + 10 * s, y: wy, w: tr.w - 20 * s, h: 1 }, '#4E93C4', 3 * s, 2 * s);
    fillR({ x: bx - w * 0.3, y: tr.y - 22 * s, w: w * 0.6, h: 24 * s }, '#D8DEE4', 12 * s);
    fillR({ x: bx - 24 * s, y: tr.y - 38 * s, w: 48 * s, h: 18 * s }, '#8FA3B8', 9 * s);                             // 出雾口
    return { outlet: { x: bx, y: tr.y - 38 * s }, tank: tr, baseY: by, w, s };
  }
  // 剖开的水箱（看振子）：cx 中心，w 宽，y0 顶 y1 底，wl 水位
  function tankSection(cx, y0, y1, w, wl, o = {}) {
    const x0 = cx - w / 2, x1 = cx + w / 2, wall = 14;
    ctx.save();
    ctx.strokeStyle = EDGE; ctx.lineWidth = wall; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1 - 40); ctx.quadraticCurveTo(x0, y1, x0 + 40, y1); ctx.lineTo(x1 - 40, y1); ctx.quadraticCurveTo(x1, y1, x1, y1 - 40); ctx.lineTo(x1, y0); ctx.stroke();
    const wy = y1 - (y1 - y0) * wl;
    ctx.save(); ctx.globalAlpha *= o.murk ? 0.55 : 0.42;
    ctx.fillStyle = o.murk ? mix(DROP, SPORE, o.murk) : DROP;
    ctx.fillRect(x0 + wall / 2, wy, w - wall, y1 - wy - wall / 2); ctx.restore();
    ctx.strokeStyle = '#4E93C4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x0 + wall / 2 + 4, wy); ctx.lineTo(x1 - wall / 2 - 4, wy); ctx.stroke();
    ctx.restore();
    return { x0, x1, y0, y1, wy, wall, cx };
  }

  // =====================================================================================
  // atomize：剖开水箱——振子把水面打碎成小水滴，风扇吹出去就是白雾
  // =====================================================================================
  const SC_A = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'atomize');
  if (SC_A) {
    const tank = { cx: 430, y0: 420, y1: 880, w: 560 };
    HERO.atomize = S => {
      const k0 = E.out(S.B(0, 0.9)), k1 = S.B(1, 0.8), k2 = S.B(2, 0.8);
      const vib = E.out(S.W(1, '一百多万', 0.8)), fanOn = E.out(S.W(2, '吹出去', 0.8)), dropTag = S.W(2, '水滴', 0.5, 1);
      const q = tankSection(tank.cx, tank.y0, tank.y1, tank.w, 0.62);
      ctx.save(); ctx.globalAlpha *= k0;
      // 水里的振子：底部中央一片圆片（压电陶瓷）
      const dx = tank.cx, dy = tank.y1 - 26;
      const shim = vib * Math.sin(S.t * 40) * 3;
      fillR({ x: dx - 95, y: dy - 26 + shim, w: 190, h: 34 }, '#C7CED6', 16); strokeR({ x: dx - 95, y: dy - 26 + shim, w: 190, h: 34 }, '#77848F', 5, 16);
      ctx.fillStyle = '#8A97A5'; ctx.beginPath(); ctx.arc(dx, dy - 9 + shim, 22, 0, 7); ctx.fill(); ctx.strokeStyle = '#5C6B78'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(dx, dy - 9 + shim, 22, 0, 7); ctx.stroke();
      ctx.fillStyle = '#B9C4CE'; ctx.beginPath(); ctx.arc(dx, dy - 9 + shim, 9, 0, 7); ctx.fill();
      tagP('振子', dx + 200, dy - 60, COL.accent, S.B(0, 0.6, 0.4), { size: 34, h: 58 });
      line(dx + 92, dy - 22, dx + 200 - 60, dy - 60, COL.accent, 3, S.B(0, 0.6, 0.4) * 0.8);
      // 振动：同心弧一波波冲上水面
      if (vib > 0) for (let i = 0; i < 5; i++) {
        const p = (S.t * 0.9 + i / 5) % 1, r = 30 + p * 150;
        ctx.strokeStyle = rgba('#4E93C4', vib * (1 - p) * 0.75); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(dx, dy - 30, r, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      }
      // 水面被打碎：振子上方溅起的小水滴
      if (vib > 0) for (let i = 0; i < 12; i++) {
        const p = (S.t * (0.5 + h1(i * 1.7) * 0.4) + h1(i * 9.3)) % 1, x = dx - 130 + h1(i * 4.1) * 260, y = q.wy - 20 - p * 110;
        ctx.globalAlpha = vib * Math.sin(Math.PI * p) * 0.9; droplet(x, y, 5 + h1(i * 3.7) * 5);
      }
      ctx.globalAlpha = 1;
      // 顶部风道 + 风扇：水滴被吹出去
      const chX = tank.cx + tank.w / 2 - 90, chY = tank.y0 - 20;
      ctx.save(); ctx.globalAlpha *= E.out(S.B(0, 0.8, 0.2));
      strokeR({ x: chX - 55, y: chY - 190, w: 110, h: 190 }, EDGE, 8, 18);
      const fcx = chX, fcy = chY - 90, fr = 34;
      ctx.strokeStyle = '#77848F'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(fcx, fcy, fr + 8, 0, 7); ctx.stroke();
      ctx.save(); ctx.translate(fcx, fcy); ctx.rotate(S.t * (2 + fanOn * 10));
      ctx.fillStyle = '#B9C4CE'; for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(30, -14, 34, 4); ctx.quadraticCurveTo(16, 14, 0, 8); ctx.fill(); }
      ctx.restore(); ctx.fillStyle = '#77848F'; ctx.beginPath(); ctx.arc(fcx, fcy, 8, 0, 7); ctx.fill();
      ctx.restore();
      // 水滴沿风道上去、从喷口出去 → 白雾
      if (fanOn > 0) {
        for (let i = 0; i < 10; i++) {
          const p = (S.t * 0.55 + i / 10) % 1, x = lerp(dx - 40, chX, E.io(clamp(p * 1.5))), y = p < 0.66 ? lerp(q.wy - 40, chY + 20, p / 0.66) : lerp(chY + 20, chY - 170, (p - 0.66) / 0.34);
          ctx.globalAlpha = fanOn * Math.sin(Math.PI * p); droplet(x, y, 6 + h1(i * 2.1) * 4);
        }
        ctx.globalAlpha = 1;
        mist(chX, chY - 190, 930, 320, S, fanOn * 0.95);
      }
      tagP('小水滴', 800, 300, DROP, dropTag, { size: 34, h: 58, color: COL.ink });
      ctx.restore();
      // 下半：大雾读数 + 水汽 vs 水滴 对照
      const read = E.out(S.W(1, '一百多万', 0.7));
      if (read > 0) {
        txt('每秒振动', 210, 1000, { size: 34, weight: 700, color: COL.dim, alpha: read });
        txt('170', 330, 1080, { size: 110, fam: F.disp, weight: 900, color: COL.accent, alpha: read });
        txt('万次', 475, 1050, { size: 44, weight: 800, color: COL.ink, alpha: read });
      }
      const cmp = E.out(S.W(2, '水滴', 0.7, 1));
      if (cmp > 0) {
        ctx.save(); ctx.globalAlpha *= cmp;
        const r1 = { x: 120, y: 1130, w: 400, h: 170 }, r2 = { x: 560, y: 1130, w: 400, h: 170 };
        card(r1, {}); card(r2, {});
        txt('水蒸气', r1.x + 24, r1.y + 42, { size: 34, weight: 800, color: COL.dim });
        txt('一个个分子', r1.x + 24, r1.y + 88, { size: 28, color: COL.dim });
        for (let i = 0; i < 5; i++) { ctx.fillStyle = COL.faint; ctx.beginPath(); ctx.arc(r1.x + 190 + h1(i * 7.7) * 190, r1.y + 45 + h1(i * 3.3) * 110, 4, 0, 7); ctx.fill(); }
        txt('白雾', r2.x + 24, r2.y + 42, { size: 34, weight: 800, color: COL.ink });
        txt('一团小水滴', r2.x + 24, r2.y + 88, { size: 28, color: COL.dim });
        for (let i = 0; i < 5; i++) droplet(r2.x + 190 + h1(i * 5.9) * 190, r2.y + 55 + h1(i * 8.3) * 100, 9 + h1(i * 4.7) * 6);
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // leftover：自来水里的矿搭水滴飞出，水蒸发矿留下
  // =====================================================================================
  const SC_L = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'leftover');
  if (SC_L) {
    const deskY = 1050, drop0 = { x: 470, y: 390 };
    // 水滴飞行路径（预计算）：从雾尾出来 → 落到桌面
    const fly = u => {
      const x = lerp(drop0.x, 620, u), y = drop0.y + (deskY - 110 - drop0.y) * u + Math.sin(u * 2.6) * 40 * (1 - u);
      return [x, y];
    };
    const grains = [];                                                    // 桌上积起来的矿粒
    for (let i = 0; i < 30; i++) grains.push({ x: 480 + h1(i * 3.1) * 420, y: deskY + 24 + h1(i * 7.3) * 56, r: 7 + h1(i * 1.7) * 9, rot: h1(i * 9.7) * 6.3, at: 0.15 + i * 0.024 });
    const specksIn = [ { dx: -32, dy: -16, n: '钙', r: 16 }, { dx: 22, dy: -30, n: '镁', r: 14 }, { dx: 30, dy: 28, n: '', r: 10 }, { dx: -16, dy: 32, n: '', r: 10 } ];
    HERO.leftover = S => {
      const k0 = E.out(S.B(0, 0.8)), k1 = S.B(1, 0.8), k2 = S.B(2, 0.8);
      const inWater = E.out(S.W(0, '矿物质', 0.7)), flying = E.sm(S.W(1, '飞了出来', 0.9)), dry = E.sm(S.W(2, '蒸发', 0.8));
      // 左上：加湿器还在喷（呼应上一场）
      ctx.save(); ctx.globalAlpha *= k0;
      const hm = humid(200, 540, 0.62, { on: true });
      mist(hm.outlet.x, hm.outlet.y, 520, 340, S, k0 * 0.85);
      // 水箱里的水也溶着矿（钙镁小点）
      for (const m of [ { x: 168, y: 462 }, { x: 212, y: 492 }, { x: 188, y: 508 } ]) speck(m.x, m.y, 5, m.x, DUST, inWater * 0.9);
      // cue 0：倒进去的是自来水——几股细流注进箱口，右上放大看这水：钙镁溶在里面
      const tapW = E.out(S.B(0, 0.7)) * (1 - E.out(S.B(1, 0.6)));
      if (tapW > 0) {
        ctx.save(); ctx.globalAlpha *= tapW;
        for (let i = 0; i < 3; i++) {
          const p = (S.t * 0.9 + i / 3) % 1;
          line(160 + i * 40, 336 + p * 22, 160 + i * 40, 352 + p * 22, rgba(DROP, 0.85 * (1 - p)), 7);
        }
        const zx = 790, zy = 560, zr = 110;
        line(258, 468, zx - zr - 14, zy - 40, EDGE, 3);
        ctx.fillStyle = '#5B8FB8'; ctx.beginPath(); ctx.arc(zx, zy, zr, 0, 7); ctx.fill();
        ctx.strokeStyle = EDGE; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(zx, zy, zr, 0, 7); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(zx, zy, zr - 8, 0, 7); ctx.clip();
        speck(zx - 42, zy - 32, 16, 0.4); speck(zx + 32, zy - 12, 13, 1.7); speck(zx - 8, zy + 46, 14, 2.8); speck(zx + 54, zy + 42, 10, 0.9); speck(zx - 58, zy + 30, 8, 2.1);
        txt('钙', zx - 42, zy - 23, { size: 24, weight: 800, color: '#6B5A42', align: 'center' });
        txt('镁', zx + 32, zy - 4, { size: 24, weight: 800, color: '#6B5A42', align: 'center' });
        ctx.restore();
        tagP('自来水里\n溶着矿', zx, zy + zr + 62, '#4E93C4', tapW, { size: 30, h: 56, color: COL.ink });
        ctx.restore();
      }
      // 深色桌面（矿粒才看得见）
      fillR({ x: 70, y: deskY, w: 940, h: 170 }, WOOD, 12);
      for (let i = 0; i < 6; i++) line(90, deskY + 30 + i * 27, 990, deskY + 30 + i * 27, rgba(WOOD_D, 0.5), 3);
      // 飞出来的那滴水：自带小晶粒
      const fpos = fly(clamp(flying)), land = flying >= 0.995;
      const dropR = land ? Math.max(0, 66 * (1 - dry)) : 66;
      if (!land || dry < 1) {
        for (const sp of specksIn) {
          const sx = fpos[0] + sp.dx * (dropR / 66), sy = fpos[1] + sp.dy * (dropR / 66) + (land ? (1 - dropR / 66) * 30 : 0);
          speck(sx, sy, sp.r, sp.dx, DUST, k1);
          if (sp.n) txt(sp.n, sx, sy + 7, { size: 20, weight: 800, color: '#6B5A42', align: 'center', alpha: k1 * (dropR / 66) });
        }
        if (dropR > 2) droplet(fpos[0], fpos[1], dropR, k1 * (1 - dry * 0.4));
        if (land && dry < 1) for (let i = 0; i < 6; i++) {                // 水分子蒸走：小点往上飘
          const p = (S.t * 0.5 + i / 6) % 1, ex = fpos[0] - 50 + h1(i * 6.1) * 100;
          ctx.globalAlpha = dry * (1 - p) * 0.6; ctx.fillStyle = DROP; ctx.beginPath(); ctx.arc(ex + Math.sin(p * 8 + i) * 10, fpos[1] - 20 - p * 130, 4, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      // 桌上越积越多的白粉
      for (const g of grains) speck(g.x, g.y, g.r, g.rot, DUST, E.out(prog(S.u, g.at + (flying > 0.2 ? 0.5 : 0), g.at + 0.5)) * k2);
      // 落下的那颗
      if (land) for (const sp of specksIn) speck(620 + sp.dx, deskY + 34 + sp.dy * 0.4, 12, sp.dx, DUST, E.out(dry));
      const pk = E.out(S.W(2, '粉', 0.7));
      tagP('白粉', 820, deskY - 110, DUST, pk, { size: 34, h: 58, color: COL.ink });
      line(800, deskY - 62, 760, deskY + 18, DUST, 3, pk * 0.8);
      // 中左：放大镜里的一粒 ≈ 水垢
      const mg = E.out(S.W(2, '水垢', 0.7));
      if (mg > 0) {
        ctx.save(); ctx.globalAlpha *= mg;
        const lx = 330, ly = 690, lr = 140;
        ctx.fillStyle = WOOD_D; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.fill();
        ctx.strokeStyle = '#8A97A5'; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.stroke();
        ctx.save(); ctx.translate(lx + lr * 0.72, ly + lr * 0.72); ctx.rotate(-0.78); fillR({ x: -16, y: 0, w: 32, h: 150 }, '#8A97A5', 14); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, lr - 8, 0, 7); ctx.clip();
        speck(lx, ly, 58, 0.5, DUST); speck(lx + 40, ly - 44, 22, 1.4, rgba(DUST, 0.7)); speck(lx - 46, ly + 38, 18, 2.6, rgba(DUST, 0.6));
        ctx.restore();
        tagP('跟水垢\n是一家', 700, 740, COL.accent, mg, { size: 34, h: 60, color: COL.ink });
        line(lx + 130, ly + 40, 700 - 80, 740, COL.accent, 3, mg * 0.8);
        txt('放大看一粒粉', lx, ly + lr + 52, { size: 30, color: COL.dim, align: 'center' });
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // dirtytank：粉不算毒，几天不换的脏水箱才该当心
  // =====================================================================================
  const SC_D = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'dirtytank');
  if (SC_D) {
    const head = { x: 840, y: 460 };                                    // 剪影胸口中心
    HERO.dirtytank = S => {
      const k0 = E.out(S.B(0, 0.8)), k1 = S.B(1, 0.8);
      const lung = E.out(S.W(0, '进肺', 0.8)), murk = E.sm(S.W(1, '霉菌', 0.9)), spray = E.sm(S.W(1, '喷', 0.9));
      // 左边：水箱剖面，水慢慢变浑
      ctx.save(); ctx.globalAlpha *= k0;
      const q = tankSection(300, 400, 860, 400, 0.55, { murk });
      fillR({ x: 300 - 60, y: 880, w: 120, h: 60 }, SHELL, 12); strokeR({ x: 300 - 60, y: 880, w: 120, h: 60 }, EDGE, 4, 12);
      // 水里的矿粒（一直都有）
      for (let i = 0; i < 8; i++) speck(q.x0 + 50 + h1(i * 4.3) * 300, q.wy + 30 + h1(i * 8.9) * 150, 7, h1(i * 2.2) * 6, rgba(DUST, 0.9), k0);
      // 水箱放久了：霉菌细菌一团团长出来
      for (let i = 0; i < 7; i++) {
        const gx = q.x0 + 60 + h1(i * 5.7) * 280, gy = q.wy + 40 + h1(i * 3.9) * 140, grow = E.out(clamp(murk * 1.4 - h1(i * 7.7) * 0.5));
        mold(gx, gy, 16 + h1(i * 1.3) * 14, S.t + i, grow);
      }
      tagP('霉菌细菌', 300, 330, SPORE, S.W(1, '霉菌', 0.6), { size: 32, h: 56 });
      ctx.restore();
      // 右边：一个躯干剪影（头+胸连成一体），气道在躯干里通到肺
      ctx.save(); ctx.globalAlpha *= k0;
      const hx = head.x, hy = head.y;
      ctx.fillStyle = COL.faint;
      ctx.beginPath(); ctx.arc(hx, hy, 85, 0, 7); ctx.fill();            // 头
      fillR({ x: hx - 80, y: hy + 60, w: 160, h: 420 }, COL.faint, 70);  // 躯干（接住头底）
      // 肺：躯干内的两片实心叶（小图也认得出）
      ctx.fillStyle = mix(COL.faint, COL.accent, lung * 0.5); ctx.strokeStyle = lung > 0.4 ? COL.accent : COL.dim; ctx.lineWidth = 6;
      for (const s of [-1, 1]) {
        ctx.save(); ctx.translate(hx + s * 40, hy + 425); ctx.scale(s, 1); ctx.rotate(0.14);
        ctx.beginPath(); ctx.moveTo(0, -55); ctx.quadraticCurveTo(44, -50, 46, 0); ctx.quadraticCurveTo(46, 48, 0, 58); ctx.quadraticCurveTo(10, 30, 8, -40); ctx.closePath();
        ctx.fill(); ctx.stroke(); ctx.restore();
      }
      // 气道：口鼻进、到胸腔Y形分叉进两叶
      const airway = () => {
        ctx.beginPath(); ctx.moveTo(hx - 78, hy + 12); ctx.quadraticCurveTo(hx - 88, hy + 150, hx - 50, hy + 240); ctx.quadraticCurveTo(hx - 20, hy + 300, hx - 4, hy + 350);
        ctx.moveTo(hx - 4, hy + 350); ctx.quadraticCurveTo(hx - 30, hy + 390, hx - 36, hy + 405);
        ctx.moveTo(hx - 4, hy + 350); ctx.quadraticCurveTo(hx + 30, hy + 390, hx + 36, hy + 405);
      };
      ctx.strokeStyle = COL.dim; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; airway(); ctx.stroke();
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 7; ctx.globalAlpha *= lung; airway(); ctx.stroke();
      ctx.globalAlpha = k0;
      ctx.restore();
      // 雾把东西带过去：矿粒先到，霉菌跟上
      const mst = mist(420, 380, hx - 110, hy - 10, S, k0 * 0.9);
      for (let i = 0; i < 5; i++) {
        const p = (S.t * 0.3 + i / 5 + 0.2) % 1, [px, py] = mistPath(420, 380, hx - 110, hy - 10)(p);
        speck(px, py, 7, i, DUST, lung * Math.sin(Math.PI * p));
        if (spray > 0) germ(px + 20, py + 16, 0.8, S.t + i, spray * Math.sin(Math.PI * p));
      }
      tagP('细到能进肺', 620, 320, COL.accent, lung, { size: 32, h: 56 });
      // 下半：水箱里的水放几天——菌落翻倍
      ctx.save(); ctx.globalAlpha *= E.out(S.W(1, '几天', 0.7));
      const days = [ { d: '当天换水', n: 4 }, { d: '放了 3 天', n: 16 }, { d: '放了一周', n: 44 } ];
      days.forEach((d, i) => {
        const bx0 = 120 + i * 310, by = 1070;
        card({ x: bx0, y: by, w: 280, h: 200 }, {});
        txt(d.d, bx0 + 140, by + 42, { size: 32, weight: 800, color: i === 0 ? COL.mint : i === 2 ? COL.hot : COL.ink, align: 'center' });
        for (let j = 0; j < d.n; j++) {
          const gx = bx0 + 34 + (j % 8) * 30, gy = by + 80 + Math.floor(j / 8) * 30;
          ctx.fillStyle = i === 0 ? '#BFD9EA' : SPORE; ctx.beginPath(); ctx.arc(gx, gy, 8, 0, 7); ctx.fill();
        }
      });
      ctx.restore();
      tagP('勤换水\n勤洗箱', 540, 960, COL.hot, S.W(1, '喷', 0.6), { size: 34, h: 60 });
    };
  }

  // =====================================================================================
  // pickwater：躲开白粉——换纯净水；想彻底没粉还有冷蒸发式
  // =====================================================================================
  const SC_P = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'pickwater');
  if (SC_P) {
    // 上半：超声波机 + 换水；下半：冷蒸发式
    const bars = [ { k: '软水', v: 0.35 }, { k: '硬水', v: 1 } ];
    HERO.pickwater = S => {
      const k0 = E.out(S.B(0, 0.8));
      const pure = E.out(S.W(0, '纯净水', 0.8)), tap = E.sm(S.W(1, '自来水', 0.9)), wick = E.sm(S.W(2, '帘子', 0.9)), wash = E.out(S.W(3, '常洗常换', 0.8));
      const ev = E.out(S.W(2, '冷蒸发', 0.8));
      // —— 上半：这台超声波机，换个水 ——
      ctx.save(); ctx.globalAlpha *= k0;
      const hm = humid(300, 640, 0.95, { on: true });
      const btX = 720, btY = 300, btW = 150, btH = 240;
      const swap = tap;
      const by = btY + swap * 40, bh = btH - swap * 30;
      fillR({ x: btX - btW / 2, y: by, w: btW, h: bh }, swap > 0.5 ? '#C9B8A0' : '#BFE0F5', 26);           // 瓶身：纯净水透亮 / 自来水发浊
      strokeR({ x: btX - btW / 2, y: by, w: btW, h: bh }, swap > 0.5 ? '#A08C6E' : '#7FAECB', 5, 26);
      fillR({ x: btX - btW / 2 + 18, y: by + 56, w: btW - 36, h: 60 }, '#FFFFFF', 10);
      txt(swap > 0.5 ? '自来水' : '纯净水', btX, by + 96, { size: 34, weight: 800, color: COL.ink, align: 'center' });
      fillR({ x: btX - 26, y: by - 26, w: 52, h: 28 }, swap > 0.5 ? '#A08C6E' : '#7FAECB', 8);
      // 倒进机器：一股水
      const pour = E.out(S.B(0, 0.6, 0.3)) * (1 - tap * 0.4);
      if (pour > 0) { ctx.strokeStyle = rgba(DROP, 0.75 * pour); ctx.lineWidth = 10; ctx.lineCap = 'round'; line(btX - 40, by + bh, 370, 470, rgba(DROP, 0.75 * pour), 10); }
      // 出来的雾：纯净水时干净，换回自来水又带上矿粒
      mist(hm.outlet.x, hm.outlet.y, 540, 240, S, k0 * 0.9);
      const dirty = tap;
      for (let i = 0; i < 6; i++) {
        const p = (S.t * 0.3 + i / 6) % 1, [px, py] = mistPath(hm.outlet.x, hm.outlet.y, 540, 240)(p);
        speck(px, py, 6, i, DUST, dirty * Math.sin(Math.PI * p));
      }
      tagP('只剩水', 180, 330, '#4E93C4', pure * (1 - tap), { size: 34, h: 58, color: COL.ink });
      tagP('又带矿', 180, 330, DUST, dirty, { size: 34, h: 58, color: COL.ink });
      // 中下：放大看倒进去的那口水——纯净水透亮没矿，自来水发浊带矿
      const wz = E.out(S.B(0, 0.7, 0.9)) * (1 - ev);
      if (wz > 0) {
        ctx.save(); ctx.globalAlpha *= wz;
        const zx = 500, zy = 1060, zr = 140;
        line(430, 930, 355, 660, EDGE, 3);
        ctx.fillStyle = mix('#BFE0F5', '#C9B8A0', tap); ctx.beginPath(); ctx.arc(zx, zy, zr, 0, 7); ctx.fill();
        ctx.strokeStyle = EDGE; ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(zx, zy, zr, 0, 7); ctx.stroke();
        ctx.save(); ctx.beginPath(); ctx.arc(zx, zy, zr - 8, 0, 7); ctx.clip();
        for (let i = 0; i < 8; i++) speck(zx - 80 + h1(i * 4.1) * 160, zy - 70 + h1(i * 7.3) * 150, 8 + h1(i * 2.7) * 6, i, DUST, tap);
        ctx.restore();
        tagP('水里\n没矿', zx + 210, zy - 40, '#4E93C4', wz * (1 - tap), { size: 30, h: 56, color: COL.ink });
        tagP('矿在\n里头', zx + 210, zy - 40, '#A08C6E', wz * tap, { size: 30, h: 56, color: COL.ink });
        ctx.restore();
      }
      // 水越硬粉越多：两根小柱
      const hb = E.out(S.W(1, '硬', 0.8));
      if (hb > 0) {
        ctx.save(); ctx.globalAlpha *= hb;
        bars.forEach((b, i) => {
          const bx0 = 610 + i * 160, bw2 = 90, bhMax = 130, bh2 = b.v * bhMax;
          fillR({ x: bx0, y: 640 - bh2, w: bw2, h: bh2 }, rgba(DUST, 0.95), 8);
          txt(b.k, bx0 + bw2 / 2, 692, { size: 32, weight: 800, color: COL.ink, align: 'center' });
        });
        txt('粉', 790, 560, { size: 32, weight: 800, color: COL.dim });
        ctx.restore();
      }
      ctx.restore();
      // —— 下半：冷蒸发式——风穿过湿帘，只有水分子出得去 ——
      if (ev > 0) {
        ctx.save(); ctx.globalAlpha *= ev; ctx.translate(0, (1 - ev) * 60);
        const bx0 = 200, bx1 = 880, by0 = 920, by1 = 1250;
        card({ x: bx0, y: by0, w: bx1 - bx0, h: by1 - by0 }, {});
        // 湿帘：折来折去的一张帘子
        const wx0 = bx0 + 120, wx1 = bx1 - 120, wy0 = by0 + 80, wy1 = by1 - 60;
        ctx.strokeStyle = WICK; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.beginPath();
        const folds = 12;
        for (let i = 0; i <= folds; i++) { const x = lerp(wx0, wx1, i / folds), y = i % 2 ? wy0 + 40 : wy1 - 40; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        // 帘子上挂着的水膜
        ctx.strokeStyle = rgba(DROP, 0.6); ctx.lineWidth = 6; ctx.beginPath();
        for (let i = 0; i <= folds; i++) { const x = lerp(wx0, wx1, i / folds), y = i % 2 ? wy0 + 40 : wy1 - 40; i ? ctx.lineTo(x + 4, y + 8) : ctx.moveTo(x + 4, y + 8); }
        ctx.stroke();
        // 风穿过去
        for (let i = 0; i < 4; i++) {
          const p = (S.t * 0.45 + i / 4) % 1, x = lerp(bx0 - 60, bx1 + 60, p), y = by0 + 140 + i * 60;
          arrow(x - 40, y, x + 40, y, COL.dim, 5, wick * Math.sin(Math.PI * p) * 0.8, 14);
        }
        // 只有水分子跑得出去：小蓝点向上飘出
        if (wick > 0) for (let i = 0; i < 10; i++) {
          const p = (S.t * 0.5 + i / 10) % 1, x = wx0 + h1(i * 4.7) * (wx1 - wx0), y = wy0 - 10 - p * 110;
          ctx.globalAlpha = ev * wick * Math.sin(Math.PI * p); ctx.fillStyle = DROP; ctx.beginPath(); ctx.arc(x + Math.sin(p * 9 + i) * 8, y, 5, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = ev;
        // 矿物质留在帘子上
        if (wick > 0) for (let i = 0; i < 9; i++) {
          const x = lerp(wx0, wx1, h1(i * 6.3)), y = (Math.round(h1(i * 6.3) * folds) % 2 ? wy0 + 40 : wy1 - 40) + 14;
          speck(x, y, 9, i * 1.3, DUST, wick);
        }
        tagP('风穿湿帘', bx0 + 130, by0 + 40, WICK, wick, { size: 32, h: 56, color: COL.ink });
        tagP('矿留在\n帘子上', bx1 - 120, by1 - 40, DUST, S.W(2, '留', 0.6, 0), { size: 30, h: 56, color: COL.ink });
        // 帘子要常洗常换：一把小刷子
        if (wash > 0) {
          ctx.save(); ctx.globalAlpha *= wash;
          const shx = 540 + Math.sin(S.t * 3) * 140, shy = wy0 - 6;
          ctx.translate(shx, shy); ctx.rotate(-0.5);
          fillR({ x: -14, y: -96, w: 28, h: 60 }, '#C77B4A', 8); fillR({ x: -30, y: -40, w: 60, h: 44 }, '#8A97A5', 8);
          for (let i = -2; i <= 2; i++) line(i * 10, 4, i * 10, 22, '#5C6B78', 4);
          ctx.restore();
          tagP('常洗\n常换', 880, 1000, COL.accent, wash, { size: 32, h: 58 });
        }
        ctx.restore();
      }
      tagP('勤快最管用', 540, 300, COL.accent, E.out(S.W(3, '勤快', 0.6)) * (1 - E.sm(S.B(3, 0.6, 1.6))), { size: 40, h: 68 });
    };
  }

  // =====================================================================================
  // moment：供暖夜的床头柜——加湿器喷着白雾，雾里的小白点落在深色桌面上积成粉，你的手抹出一道
  // =====================================================================================
  const dustPos = [];
  for (let i = 0; i < 34; i++) dustPos.push({ x: 610 + h1(i * 3.7) * 320, y: 1010 + h1(i * 8.9) * 120, r: 5 + h1(i * 1.3) * 9, rot: h1(i * 6.1) * 6.3, at: h1(i * 4.9) });
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const day = close ? 1 : E.io(clamp(u / 2.6));                            // 天从深夜亮到清晨
    const wipe = close ? 1 : E.io(clamp((u - 1.7) / 0.9));                   // 手指抹过
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 房间：深蓝的夜，窗外慢慢亮起来
    ctx.fillStyle = mix('#1B2740', '#31405E', day); ctx.fillRect(0, 0, W, 980);
    const win = { x: 640, y: 300, w: 360, h: 430 };
    fillR(win, mix('#0E1730', '#9DB8D8', day), 16);
    ctx.save(); rr(win, 16); ctx.clip();
    for (let i = 0; i < 12; i++) { ctx.globalAlpha = (1 - day) * (0.4 + h1(i * 3.1) * 0.5); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(win.x + 30 + h1(i * 7.3) * 300, win.y + 30 + h1(i * 5.7) * 200, 2.5, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = mix('#E8E2C9', '#F6D58A', day); ctx.beginPath(); ctx.arc(win.x + 290 - day * 180, win.y + 110 + day * 60, 42, 0, 7); ctx.fill();   // 月亮→晨光
    ctx.fillStyle = rgba('#F6E7B8', 0.35 * (1 - day * 0.5)); ctx.beginPath(); ctx.arc(win.x + 290 - day * 180, win.y + 110 + day * 60, 66, 0, 7); ctx.fill();
    ctx.restore();
    strokeR(win, '#4A5878', 8, 16); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#4A5878', 6); line(win.x, win.y + win.h / 2, win.x + win.w, win.y + win.h / 2, '#4A5878', 6);
    // 暖气片在窗下嗡嗡工作（呼应季节），床头灯一角
    const rad = { x: 690, y: 780, w: 260, h: 160 };
    fillR(rad, '#39445C', 12); for (let i = 1; i < 6; i++) line(rad.x + i * 40, rad.y + 10, rad.x + i * 40, rad.y + rad.h - 10, '#2C3650', 8);
    // 深色床头柜
    fillR({ x: 0, y: 980, w: W, h: 360 }, WOOD, 0);
    for (let i = 0; i < 10; i++) line(0, 1000 + i * 34, W, 1000 + i * 34, rgba(WOOD_D, 0.55), 3);
    fillR({ x: 0, y: 980, w: W, h: 14 }, '#7A573E');
    // 加湿器：正在喷
    const hm = humid(300, 980, 1.25, { on: true, water: 0.55 });
    mist(hm.outlet.x, hm.outlet.y, 660, 300, S, 0.95);
    // 雾里的小水滴一路飘向桌面右侧，落点积起白粉
    const pos = mistPath(hm.outlet.x, hm.outlet.y, 660, 300);
    for (let i = 0; i < 8; i++) {
      const p = (S.t * 0.22 + i / 8 + 0.35) % 1, [px, py] = pos(p), fy = lerp(py, 1010 + h1(i * 3.1) * 80, Math.max(0, (p - 0.7) / 0.3));
      droplet(px + Math.sin(i * 7) * 16, fy, 6 + h1(i * 2.1) * 5, 0.8);
    }
    // 白粉：一小片一小片积起来
    for (const d of dustPos) {
      const a = close ? 1 : E.out(clamp((u - 0.5 - d.at * 1.6) / 0.5));
      const fade = wipe * clamp((d.x - (560 + wipe * 420)) / 80 + 0.6);       // 抹过的地方没了
      speck(d.x, d.y, d.r, d.rot, DUST, a * clamp(1 - Math.max(0, fade)) );
    }
    // 抹出来的那道痕：粉尘被抹开的一条净道——上下两道细边，边上堆着被推开的粒
    if (wipe > 0.02) {
      ctx.save(); ctx.globalAlpha *= wipe * 0.8;
      ctx.strokeStyle = rgba(WOOD_D, 0.55); ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(600, 1062); ctx.quadraticCurveTo(700, 1024, 810 + wipe * 30, 1038); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(600, 1104); ctx.quadraticCurveTo(700, 1068, 810 + wipe * 30, 1080); ctx.stroke();
      for (let i = 0; i < 7; i++) speck(620 + i * (30 + wipe * 26), 1050 + h1(i * 4.7) * 10, 5 + h1(i * 2.3) * 4, i * 1.1, DUST);
      ctx.restore();
    }
    // 你的手：从画面下方伸进来，食指抹过那层粉
    if (!close) {
      const fx = lerp(1340 + 300, 640 + wipe * 420, E.out(clamp(u / 0.6)) * (wipe > 0 ? 1 : clamp(u / 0.6))), hx = 620 + wipe * 400, hy = 1130 + (1 - clamp(wipe + 0.001)) * 500;
      ctx.save(); ctx.globalAlpha *= clamp(u / 0.5);
      ctx.translate(hx, hy); ctx.rotate(-0.35);
      fillR({ x: -60, y: 60, w: 130, h: 420 }, '#3F5C8F', 26);
      fit({ x: -150, y: -360, w: 300, h: 460 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: '#3F5C8F' }), 'bottom');
      ctx.restore();
      // 指腹上的粉
      ctx.save(); ctx.globalAlpha *= wipe * 0.9; speck(hx - 40, hy - 330, 9, 0.4, DUST); speck(hx - 18, hy - 345, 7, 1.9, DUST); ctx.restore();
    }
    ctx.restore();
  };

  // =====================================================================================
  // cover：放大镜里看到的——深色桌面上，一层带棱角的白色晶粒，还有几粒正从雾里落下来
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    ctx.save();
    // 深色木桌面铺满
    ctx.fillStyle = WOOD; ctx.fillRect(b.x - 40, b.y - 60, b.w + 80, b.h + 120);
    const rr2 = mulberry(7);
    for (let i = 0; i < 16; i++) { const y = b.y - 40 + i * (b.h + 80) / 16; line(b.x - 40, y, b.x + b.w + 40, y, rgba(WOOD_D, 0.5), 4); }
    // 指抹过的那道弧（讲“被人抹过一下”）
    ctx.strokeStyle = rgba('#7A573E', 0.9); ctx.lineWidth = 64; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(cx - 300, cy + 130); ctx.quadraticCurveTo(cx - 60, cy + 60, cx + 210, cy + 105); ctx.stroke();
    // 一撮白粉：中间密、边上散
    for (let i = 0; i < 42; i++) {
      const an = h1(i * 3.3) * 6.283, rr3 = Math.pow(h1(i * 7.7), 0.6) * 210, x = cx + Math.cos(an) * rr3 * 1.15, y = cy + 40 + Math.sin(an) * rr3 * 0.72;
      speck(x, y, 10 + h1(i * 2.1) * 16 * (1 - rr3 / 260), h1(i * 9.1) * 6.3, DUST, 0.65 + 0.35 * (1 - rr3 / 230));
    }
    // 大粒的几颗：带棱面
    speck(cx - 70, cy + 30, 42, 0.5, '#FFFFFF'); speck(cx + 60, cy + 66, 34, 1.8, '#FBFAF5'); speck(cx + 8, cy - 30, 26, 2.9, '#F6F4EA');
    // 从雾里落下来的几粒（半空）
    speck(cx - 190, cy - 210, 14, 0.8, rgba(DUST, 0.8)); speck(cx - 60, cy - 260, 11, 2.2, rgba(DUST, 0.65)); speck(cx + 150, cy - 230, 13, 1.4, rgba(DUST, 0.75));
    // 细细一缕雾
    ctx.strokeStyle = rgba('#FFFFFF', 0.4); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= 14; i++) { const t2 = i / 14, x = cx - 260 + t2 * 320, y = cy - 320 + Math.sin(t2 * 5) * 26; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    ctx.restore();
  };
})();
