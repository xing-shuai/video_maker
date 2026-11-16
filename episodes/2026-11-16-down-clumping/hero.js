'use strict';
// 羽绒服一洗，怎么结成一坨一坨 —— 竖屏 1080×2160，chalk + sketch（深石板粉笔风，SAFE: x 70..1010, y 240..1320）。
// moment：寒潮窗前挂晾着的羽绒服，第一视角伸手按压硬疙瘩（结尾轻拍蓬松回弹）
// clump：格子剖面 + 显微放大单朵绒子（抱团没断 → 干时蒲公英兜空气 → 水膜裹羽小枝 → 表面张力拉粘成实心湿团）
// revive：外干内湿硬拍又粘/强拧断丝 → 全干仍钩结卡住 → 彻底干透轻拍或配网球翻滚抖散，空气回弹
// cover：lens 版式主体，皱瘪结坨的羽绒服 + 胸前一格剖开看湿水粘连的绒朵
(() => {
  const CX = W / 2;
  const DOWN = '#F5EFE0', DOWN_DIM = '#CFC6B2', WATER = '#4CC3FF', WATER_DEEP = '#1C78C0';
  const AIR = '#9BE6FF', FABRIC = '#2D5B7A', FABRIC_HL = '#4682A9', BALL = '#D4F038', SKIN = '#E8C4A6';
  const SLEEVE = '#C99D6B';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);

  const tagP = (s, x, y, c, k, o = {}) => {
    if (k <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(pop(k), pop(k));
    pill(s, 0, 0, { size: 32, weight: 800, bg: c, color: COL.bg, align: 'center', h: 56, rad: 12, ...o });
    ctx.restore();
  };

  const lab = (s, x, y, o = {}) => txt(s, x, y, { size: 32, weight: 700, color: COL.ink, ...o });

  // 绘制一朵可连续形变（蓬松 ↔ 湿水坍缩 ↔ 干硬钩死）的绒朵
  function drawDownCluster(cx, cy, R, o = {}) {
    const wet = o.wet ?? 0;
    const clump = o.clump ?? 0;
    const barbules = o.barbules ?? true;
    const hooks = o.hooks ?? 0;
    const shake = o.shake ?? 0;
    const t = o.t ?? 0;
    const n = o.n ?? 14;
    const baseAngle = -Math.PI * 0.5;
    const spread = lerp(Math.PI * 1.86, 0.46, E.io(clump));
    const lenScale = lerp(1.0, 0.78, clump);
    const colBarb = mix(DOWN, '#A5C7DE', wet * 0.55);

    ctx.save();
    ctx.translate(cx, cy);

    // 湿水时外圈/核心包了一层半透明水膜
    if (wet > 0.05) {
      ctx.save();
      const wrx = lerp(R * 0.85, R * 0.38, clump);
      const wry = lerp(R * 0.72, R * 0.62, clump);
      ctx.fillStyle = rgba(WATER, 0.25 * wet);
      ctx.strokeStyle = rgba(WATER, 0.82 * wet);
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.ellipse(0, -R * 0.1 * clump, wrx, wry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    for (let i = 0; i < n; i++) {
      const f = n === 1 ? 0 : (i / (n - 1) - 0.5);
      const jitter = (h1(i * 5.7) - 0.5) * 0.14 * (1 - clump * 0.8);
      const vib = shake * Math.sin(t * 28 + i * 2.3) * 0.11;
      const ang = baseAngle + f * spread + jitter + vib;
      const len = R * (0.82 + 0.18 * h1(i * 3.1)) * lenScale;
      const bend = (0.14 + 0.16 * clump) * (f >= 0 ? 1 : -1) * Math.sin(ang);

      const x1 = Math.cos(ang) * len;
      const y1 = Math.sin(ang) * len;
      const mx = Math.cos(ang + bend) * len * 0.55;
      const my = Math.sin(ang + bend) * len * 0.55;

      ctx.strokeStyle = colBarb;
      ctx.lineWidth = Math.max(2.8, R * 0.026);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(mx, my, x1, y1);
      ctx.stroke();

      if (barbules) {
        const subN = 5;
        const subLen = R * lerp(0.16, 0.08, clump);
        const subSpread = lerp(0.68, 0.22, clump);
        for (let j = 1; j <= subN; j++) {
          const u = j / (subN + 1);
          const px = (1 - u) * (1 - u) * 0 + 2 * (1 - u) * u * mx + u * u * x1;
          const py = (1 - u) * (1 - u) * 0 + 2 * (1 - u) * u * my + u * u * y1;
          for (const side of [-1, 1]) {
            const sa = ang + side * subSpread;
            const sx = px + Math.cos(sa) * subLen * (1 - u * 0.35);
            const sy = py + Math.sin(sa) * subLen * (1 - u * 0.35);
            ctx.strokeStyle = rgba(colBarb, 0.86);
            ctx.lineWidth = Math.max(1.7, R * 0.013);
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(sx, sy);
            ctx.stroke();

            if (hooks > 0.05 && j >= 2 && j <= 4 && i % 2 === 0) {
              ctx.fillStyle = rgba(COL.sun, hooks * 0.95);
              ell(sx, sy, 3.6, 3.6);
            }
          }
        }
      }

      if (wet > 0.08 && i % 2 === 0) {
        const dropR = R * 0.04 * wet;
        ctx.fillStyle = rgba(WATER, 0.92 * wet);
        ell(lerp(mx, x1, 0.65), lerp(my, y1, 0.65), dropR, dropR);
      }
    }

    // 抱团时顶端戳出几缕散丝，读作“一束绒丝”而不是一串珠子
    if (clump > 0.55) {
      const flyN = 4;
      for (let i = 0; i < flyN; i++) {
        const fa = baseAngle + ((i / (flyN - 1)) - 0.5) * 1.1 + (h1(i * 7.3) - 0.5) * 0.3;
        const fl = R * (0.55 + 0.25 * h1(i * 3.7));
        const sx0 = Math.cos(baseAngle + ((i / (flyN - 1)) - 0.5) * spread * 0.5) * R * 0.5;
        const sy0 = Math.sin(baseAngle + ((i / (flyN - 1)) - 0.5) * spread * 0.5) * R * 0.5;
        const ex = sx0 + Math.cos(fa) * fl * 0.5;
        const ey = sy0 + Math.sin(fa) * fl * 0.5;
        const mx2 = sx0 + Math.cos(fa + 0.5) * fl * 0.35;
        const my2 = sy0 + Math.sin(fa + 0.5) * fl * 0.35;
        ctx.strokeStyle = rgba(colBarb, 0.8);
        ctx.lineWidth = Math.max(1.8, R * 0.015);
        ctx.beginPath();
        ctx.moveTo(sx0, sy0);
        ctx.quadraticCurveTo(mx2, my2, ex, ey);
        ctx.stroke();
      }
    }

    ctx.fillStyle = colBarb;
    ell(0, 0, R * 0.08, R * 0.08);
    ctx.restore();
  }

  // 一格羽绒服绗缝格：蓬松散开 vs 湿水缩坨
  function drawBaffleCell(rect, o = {}) {
    const { x, y, w, h } = rect;
    const clump = o.clump ?? 0;
    const wet = o.wet ?? 0;
    const dampCore = o.dampCore ?? 0;
    const hh = h * lerp(1.0, 0.5, clump);
    const cy = y + h - hh;

    ctx.save();
    fillR({ x, y: cy, w, h: hh }, rgba(FABRIC, 0.62), 26, 0.92);
    strokeR({ x, y: cy, w, h: hh }, COL.ink, 5, 26);

    ctx.save();
    rr({ x: x + 6, y: cy + 6, w: w - 12, h: hh - 12 }, 20);
    ctx.clip();

    if (clump < 0.35) {
      const k = 1 - clump / 0.35;
      for (let i = 0; i < 6; i++) {
        const px = x + w * (0.14 + 0.145 * i);
        const py = cy + hh * (0.45 + (h1(i * 4.3) - 0.5) * 0.24);
        drawDownCluster(px, py, hh * 0.32, { wet: wet * 0.4, clump: clump * 0.8, barbules: false, n: 10, t: o.t || 0 });
      }
      if (o.air > 0.05) {
        ctx.fillStyle = rgba(AIR, 0.8 * o.air * k);
        for (let i = 0; i < 14; i++) {
          const ax = x + 36 + h1(i * 3.7) * (w - 72);
          const ay = cy + 28 + h1(i * 7.1) * (hh - 56) + Math.sin((o.t || 0) * 1.6 + i) * 3;
          ell(ax, ay, 4.5, 4.5);
        }
      }
    } else {
      const lumps = [0.27, 0.55, 0.79];
      for (let i = 0; i < lumps.length; i++) {
        const lx = x + w * lumps[i];
        const ly = cy + hh * 0.62;
        const lr = Math.min(w * 0.11, hh * 0.44);
        ctx.fillStyle = mix(DOWN_DIM, WATER_DEEP, wet * 0.65);
        ctx.strokeStyle = COL.ink;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(lx, ly, lr * 1.15, lr * 0.82, (i - 1) * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        if (dampCore > 0.05) {
          ctx.fillStyle = rgba(WATER, 0.78 * dampCore);
          ell(lx, ly + 2, lr * 0.56, lr * 0.42);
        }
      }
    }
    ctx.restore();
    line(x + 14, cy + 2, x + w - 14, cy + 2, COL.faint, 3, 0.7, [10, 8]);
    ctx.restore();
    return cy;
  }

  // 一件完整的羽绒服（用于开场/结尾 moment 和封面）
  function drawPufferJacket(cx, cy, s, o = {}) {
    const clump = o.clump ?? 1;
    const pressBaffle = o.pressBaffle ?? -1;
    const pressAmt = o.pressAmt ?? 0;
    const bounce = o.bounce ?? 0;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    const bodyFill = mix(FABRIC, FABRIC_HL, 1 - clump * 0.55);

    // 左右袖子
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(side * 145, -180);
      ctx.quadraticCurveTo(side * 225, -170, side * 245, -90);
      ctx.lineTo(side * 270, 145);
      ctx.quadraticCurveTo(side * 235, 165, side * 195, 145);
      ctx.lineTo(side * 155, -35);
      ctx.closePath();
      ctx.fillStyle = bodyFill;
      ctx.fill();
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 7;
      ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const sy = -70 + k * 68;
        const sx0 = side * (162 + k * 14);
        const sx1 = side * (242 + k * 8);
        line(sx0, sy, sx1, sy + 12, COL.ink, 4, 0.8);
      }
      ctx.restore();
    }

    // 领口与立领轮廓
    ctx.beginPath();
    ctx.moveTo(-74, -225);
    ctx.quadraticCurveTo(0, -290, 74, -225);
    ctx.lineTo(62, -185);
    ctx.quadraticCurveTo(0, -210, -62, -185);
    ctx.closePath();
    ctx.fillStyle = FABRIC;
    ctx.fill();
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 7;
    ctx.stroke();

    // 衣服躯干主体
    const puff = lerp(18, 0, clump) + bounce * 6;
    ctx.beginPath();
    ctx.moveTo(-150, -185);
    ctx.quadraticCurveTo(-80, -220, 0, -205);
    ctx.quadraticCurveTo(80, -220, 150, -185);
    ctx.lineTo(170 + puff * 0.5, 215);
    ctx.quadraticCurveTo(0, 232 + puff * 0.3, -170 - puff * 0.5, 215);
    ctx.closePath();
    ctx.fillStyle = bodyFill;
    ctx.fill();
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 8;
    ctx.stroke();

    // 5 条横绗缝格 + 不规则垂坠结坨阴影与空瘪褶皱（蓬松时消失，现出高光鼓起）
    const rows = 5;
    for (let r = 0; r < rows; r++) {
      const y0 = -165 + r * 74;
      const y1 = y0 + 74;
      const wHalf = 152 + r * 4 + puff * 0.4;
      if (r > 0) {
        ctx.beginPath();
        ctx.moveTo(-wHalf, y0);
        ctx.quadraticCurveTo(0, y0 + (clump > 0.5 ? 4 : 16), wHalf, y0);
        ctx.strokeStyle = COL.ink;
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      for (const side of [-1, 1]) {
        const bx = side * (wHalf * 0.5);
        const by = (y0 + y1) / 2 + 8;
        const isPressed = r === pressBaffle && side === 1;
        if (clump > 0.35) {
          // 垂坠感的不规则结坨（紧贴格子下方偏一角）+ 空瘪处的斜褶皱线
          const ox = side * (r % 2 ? -24 : 20);
          const lx = bx + ox;
          const squash = isPressed ? pressAmt : 0;
          const ly = by + 6 + squash * 14;
          const ry = 1 - squash * 0.3;
          ctx.save();
          ctx.globalAlpha *= clump;
          ctx.translate(lx, ly);
          ctx.scale(1 + squash * 0.12, ry);
          // 垂坠硬块不规则多瓣轮廓
          ctx.fillStyle = rgba('#18364D', 0.68);
          ctx.strokeStyle = rgba(COL.ink, 0.72);
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(-38, 8);
          ctx.quadraticCurveTo(-44, -16, -12, -20);
          ctx.quadraticCurveTo(16, -24, 36, -8);
          ctx.quadraticCurveTo(42, 18, 8, 22);
          ctx.quadraticCurveTo(-26, 22, -38, 8);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
          // 空瘪半边布料的细褶皱
          ctx.save();
          ctx.globalAlpha *= clump;
          const flatX = bx - ox * 0.9;
          line(flatX - 20, by - 14, flatX + 12, by + 2, COL.faint, 2.2, 0.65);
          line(flatX - 10, by - 2, flatX + 20, by + 12, COL.faint, 2.2, 0.65);
          ctx.restore();
        } else {
          ctx.strokeStyle = rgba('#FFFFFF', 0.28 * (1 - clump));
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.arc(bx, by - 4, 34, Math.PI * 1.15, Math.PI * 1.85);
          ctx.stroke();
        }
      }
    }

    // 中间拉链
    line(0, -198, 0, 224, COL.ink, 6);
    line(0, -198, 0, 224, COL.faint, 2, 0.8, [6, 6]);
    fillR({ x: -7, y: -182, w: 14, h: 24 }, COL.accent, 4);
    ctx.restore();
  }

  // ======================================================================
  // 1. HERO.moment：寒潮阳台窗前晾着的羽绒服，第一视角伸手按压硬疙瘩（结尾轻拍蓬起）
  // ======================================================================
  HERO.moment = S => {
    const close = S.moment === 'close';
    const u = S.u;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, 1340);
    ctx.clip();

    // 冬日窗景（淡淡的冷冬蓝窗格 + 窗台线 + 室外寒风飘点）
    fillR({ x: 80, y: 245, w: 410, h: 590 }, rgba('#34699A', 0.35), 14);
    strokeR({ x: 80, y: 245, w: 410, h: 590 }, COL.dim, 5, 14);
    line(285, 245, 285, 835, COL.dim, 4);
    line(80, 535, 490, 535, COL.dim, 4);
    fillR({ x: 64, y: 830, w: 442, h: 20 }, COL.faint, 6, 0.7);
    for (let i = 0; i < 7; i++) {
      const sx = 120 + (i % 3) * 125;
      const sy = 290 + Math.floor(i / 3) * 190 + ((u * 30 + i * 35) % 90);
      ctx.fillStyle = rgba(AIR, 0.5);
      ell(sx, sy, 4.5, 4.5);
    }

    // 晾衣杆与木衣架（横杆置于衣领之上，木衣架肩线自然托住领肩）
    line(40, 272, W - 40, 272, COL.dim, 9);
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(570, 256, 17, Math.PI * 0.9, Math.PI * 2.15);
    ctx.stroke();
    line(570, 272, 570, 312, COL.ink, 6);
    ctx.beginPath();
    ctx.moveTo(435, 385);
    ctx.lineTo(570, 312);
    ctx.lineTo(705, 385);
    ctx.strokeStyle = '#C99B6B';
    ctx.lineWidth = 11;
    ctx.stroke();

    const pressAmt = close
      ? 0
      : Math.sin(clamp((u - 0.28) / 1.3) * Math.PI) * 0.95;
    const patHit = close && u < 0.9 ? Math.abs(Math.sin(u * Math.PI * 3.2)) : 0;
    const clumpState = close ? clamp(1 - E.out(clamp((u - 0.25) / 0.75))) : 1;

    const jx = 570, jy = 665;
    drawPufferJacket(jx, jy, 1.32, {
      clump: clumpState,
      pressBaffle: 2,
      pressAmt,
      bounce: close ? E.back(clamp((u - 0.3) / 0.7)) : 0
    });

    // 第一视角右手从底边（y = 1350 以下）完整伸上来，不悬空截断
    const handIn = close ? 1 : E.out(clamp(u / 0.55));
    const touchX = jx + 95 + (close ? patHit * 26 : 0);
    const touchY = jy + 20 - pressAmt * 16 + (close ? patHit * -18 : 0);
    const hy = lerp(1360, touchY, handIn);

    ctx.save();
    ctx.globalAlpha = handIn;
    // 暖驼色毛衣袖子一直铺到 y = 1420（由顶部 clip 切在 y = 1340，绝不悬空）
    const sleeveH = Math.max(260, 1440 - (hy + 115));
    fillR({ x: touchX - 42, y: hy + 115, w: 118, h: sleeveH }, SLEEVE, 26, 1);
    strokeR({ x: touchX - 42, y: hy + 115, w: 118, h: sleeveH }, COL.ink, 5, 26);
    // 手腕针织罗纹细节
    line(touchX - 38, hy + 145, touchX + 72, hy + 145, COL.ink, 3, 0.5);

    ctx.fillStyle = SKIN;
    ctx.strokeStyle = COL.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(touchX + 10, hy + 72, 46, 58, -0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // 四根分得开的细手指 + 侧边拇指，读作人的手
    for (const [ox, oy, wF, hF] of [[-30, -22, 17, 66], [-9, -30, 17, 76], [12, -28, 17, 72], [33, -16, 16, 58]]) {
      fillR({ x: touchX + ox, y: hy + oy, w: wF, h: hF }, SKIN, 9, 1);
      strokeR({ x: touchX + ox, y: hy + oy, w: wF, h: hF }, COL.ink, 3.5, 9);
    }
    ctx.save();
    ctx.translate(touchX - 42, hy + 62);
    ctx.rotate(0.7);
    fillR({ x: -10, y: -34, w: 18, h: 44 }, SKIN, 9, 1);
    strokeR({ x: -10, y: -34, w: 18, h: 44 }, COL.ink, 3.5, 9);
    ctx.restore();

    if ((!close && pressAmt > 0.35) || (close && patHit > 0.3)) {
      const pulse = close ? patHit : pressAmt;
      ctx.strokeStyle = rgba(close ? COL.mint : COL.hot, 0.78 * pulse);
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(touchX, touchY, 38 + (1 - pulse) * 38, Math.PI * 0.9, Math.PI * 1.9);
      ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
  };

  // ======================================================================
  // 2. HERO.clump：格子剖面 + 显微放大单朵绒子（全 4 句都满画面）
  // ======================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'clump');
  if (SC1) {
    HERO.clump = S => {
      const k0 = E.out(S.B(0, 0.6));
      const k1 = S.B(1, 0.7);
      const k2 = S.B(2, 0.9);
      const k3 = S.B(3, 0.8);

      const waterIn = E.io(S.W(2, '水一渗进来', 0.9));
      const dryPhase = E.io(clamp(k1)) * (1 - E.io(waterIn));
      const clumpProg = clamp(1 - dryPhase);
      const wetLevel = k1 < 0.05 ? 0.85 : waterIn;
      const tensionK = S.W(3, '表面张力', 0.5);

      // 上半部分：羽绒服一格剖面
      const cellRect = { x: 130, y: 295, w: 820, h: 250 };
      ctx.save();
      ctx.globalAlpha = k0;
      drawBaffleCell(cellRect, {
        clump: clumpProg,
        wet: wetLevel,
        air: dryPhase,
        t: S.t
      });
      lab('羽绒服一格剖面', CX, 268, { size: 28, color: COL.dim, align: 'center' });
      ctx.restore();

      // 下方显微放大镜从 cue 0 就亮起：
      // cue 0 先看清抱成团的绒丝并没有断 → cue 1 切回干时蒲公英散开 → cue 2 渗水塌缩成实心湿团 → cue 3 表面张力向内拉
      const lensY = 935, lensR = 295;
      ctx.save();
      ctx.globalAlpha = k0;
      line(CX - 90, 520, CX - lensR * 0.78, lensY - lensR * 0.55, COL.accent, 3, 0.7, [8, 8]);
      line(CX + 90, 520, CX + lensR * 0.78, lensY - lensR * 0.55, COL.accent, 3, 0.7, [8, 8]);
      ctx.strokeStyle = COL.accent;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(CX, 455, 36, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = COL.panel;
      ctx.beginPath();
      ctx.arc(CX, lensY, lensR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, lensY, lensR - 6, 0, Math.PI * 2);
      ctx.clip();

      // 干绒状态下的静止空气粒子
      const airVis = E.out(S.W(1, '兜住空气', 0.5)) * dryPhase;
      if (airVis > 0.02) {
        ctx.fillStyle = rgba(AIR, 0.85 * airVis);
        for (let i = 0; i < 24; i++) {
          const ang = h1(i * 6.3) * Math.PI * 2;
          const dist = lensR * (0.28 + 0.6 * h1(i * 2.9));
          const wx = CX + Math.cos(ang) * dist + Math.sin(S.t * 1.4 + i) * 5;
          const wy = lensY + Math.sin(ang) * dist * 0.85 + Math.cos(S.t * 1.2 + i) * 5;
          ell(wx, wy, 6, 6);
        }
      }

      if (wetLevel > 0.05) {
        ctx.fillStyle = rgba(WATER, 0.14 * wetLevel);
        ctx.fillRect(CX - lensR, lensY - lensR, lensR * 2, lensR * 2);
      }

      drawDownCluster(CX, lensY + 60 * clumpProg * 0.65, lensR * 0.76, {
        wet: wetLevel,
        clump: clumpProg,
        barbules: true,
        n: 14,
        t: S.t
      });

      // cue 3 表面张力向内收紧箭头
      if (tensionK > 0.03) {
        const pull = 0.5 + 0.5 * Math.sin(S.t * 4.5);
        for (const side of [-1, 1]) {
          const ax0 = CX + side * (185 - pull * 24);
          const ax1 = CX + side * 82;
          const ay = lensY - 10;
          arrow(ax0, ay, ax1, ay, COL.hot, 7, tensionK, 18);
          arrow(ax0 - side * 14, ay - 78, ax1 - side * 8, ay - 62, COL.hot, 6, tensionK * 0.9, 16);
        }
      }
      ctx.restore();

      ctx.strokeStyle = COL.accent;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(CX, lensY, lensR, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // 分句精准贴标
      if (k1 < 0.15) {
        tagP('绒丝没断·只是抱团', CX, lensY + 235, COL.mint, S.W(0, '抱成了团', 0.4) * (1 - k1 * 6));
      }
      if (dryPhase > 0.4) {
        tagP('干绒朵·像蒲公英', CX - 190, lensY - 255, COL.mint, S.W(1, '蒲公英', 0.4) * dryPhase);
        tagP('兜住空气', CX + 225, lensY - 220, COL.blue, S.W(1, '兜住空气', 0.4) * dryPhase, { color: COL.on });
      }
      if (waterIn > 0.15 && tensionK < 0.2) {
        tagP('水膜裹住羽小枝', CX - 195, lensY - 255, WATER_DEEP, waterIn, { color: COL.on });
      }
      if (waterIn > 0.55) {
        tagP('实心湿团', CX, lensY + 235, COL.hot, S.W(2, '实心湿团', 0.4), { color: COL.on });
      }
      if (tensionK > 0.05) {
        tagP('表面张力向内拉', CX, 610, COL.hot, tensionK, { color: COL.on });
      }
    };
  }

  // ======================================================================
  // 3. HERO.revive：外干内湿硬拍又粘/强拧断丝 → 全干仍钩结卡住 → 干透轻拍或网球抖散回弹
  // ======================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'revive');
  if (SC2) {
    HERO.revive = S => {
      const k0 = E.out(S.B(0, 0.7));
      const k1 = S.B(1, 0.8);
      const k2 = S.B(2, 0.8);
      const k3 = S.B(3, 0.9);

      const slapK = S.W(1, '硬拍', 0.5);
      const wringK = S.W(1, '用力拧', 0.5);
      const dryOut = E.io(S.W(2, '全干了', 0.7));
      const hookK = S.W(2, '微小钩结', 0.5);
      const drumIn = E.out(S.W(3, '干净网球', 0.6));
      // 关键同步修改：撞击一开始就开始逐级抖散，在“空气钻回来”处完全弹成大蒲公英！
      const hitK = S.W(4, '撞击', 0.5);
      const loosenK = E.io(S.W(4, '抖散', 0.8));
      const puffOut = E.out(S.W(4, '空气钻回来', 0.65));
      const openAmt = clamp(loosenK * 0.42 + puffOut * 0.58);

      if (drumIn < 0.85) {
        ctx.save();
        ctx.globalAlpha = k0 * (1 - drumIn);
        const cell = { x: 150, y: 310, w: 780, h: 270 };
        const dampCenter = 1 - dryOut;
        const squash = slapK > 0.05 && wringK < 0.1
          ? Math.abs(Math.sin(S.t * 8)) * 0.12
          : 0;
        drawBaffleCell(cell, {
          clump: 0.92 + squash,
          wet: dampCenter * 0.8,
          dampCore: dampCenter,
          t: S.t
        });
        if (k1 < 0.2) {
          tagP('外层摸着干', 280, 305, COL.sun, S.W(0, '摸着干了', 0.4));
          tagP('团心还潮着', 650, 620, WATER_DEEP, S.W(0, '中心往往还潮着', 0.4), { color: COL.on });
        }
        if (dryOut > 0.05 && dryOut < 0.98) {
          for (let i = 0; i < 5; i++) {
            const vx = 280 + i * 130;
            const vy = 420 - ((S.t * 50 + i * 24) % 90);
            ctx.strokeStyle = rgba(AIR, 0.65 * Math.sin(dryOut * Math.PI));
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(vx, vy);
            ctx.quadraticCurveTo(vx + 10, vy - 18, vx, vy - 36);
            ctx.stroke();
          }
        }
        ctx.restore();
      }

      // 滚筒 + 3 个网球翻滚
      if (drumIn > 0.02) {
        const drX = CX, drY = 475, drR = 195;
        ctx.save();
        ctx.globalAlpha = drumIn;
        fillR({ x: drX - drR - 20, y: drY - drR - 20, w: (drR + 20) * 2, h: (drR + 20) * 2 }, rgba(FABRIC, 0.28), 32);
        ctx.strokeStyle = COL.ink;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(drX, drY, drR, 0, Math.PI * 2);
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(drX, drY, drR - 6, 0, Math.PI * 2);
        ctx.clip();
        for (let i = 0; i < 3; i++) {
          const a = S.t * 1.4 + (i * Math.PI * 2) / 3;
          line(
            drX + Math.cos(a) * (drR - 28),
            drY + Math.sin(a) * (drR - 28),
            drX + Math.cos(a) * drR,
            drY + Math.sin(a) * drR,
            COL.dim,
            8
          );
        }
        drawBaffleCell({ x: drX - 130, y: drY - 82, w: 260, h: 165 }, {
          clump: lerp(0.9, 0.04, openAmt),
          wet: 0,
          air: puffOut,
          t: S.t
        });
        const balls = [
          { bx: drX - 115 + Math.sin(S.t * 3.8) * 65, by: drY - 95 + Math.abs(Math.cos(S.t * 5.2)) * 120 },
          { bx: drX + 105 + Math.cos(S.t * 4.3) * 55, by: drY - 70 + Math.abs(Math.sin(S.t * 4.9)) * 115 },
          { bx: drX + Math.sin(S.t * 3.1 + 1.5) * 90, by: drY + 75 - Math.abs(Math.sin(S.t * 5.6)) * 110 }
        ];
        for (const b of balls) {
          ctx.fillStyle = BALL;
          ctx.strokeStyle = COL.ink;
          ctx.lineWidth = 4;
          ell(b.bx, b.by, 28, 28);
          ctx.beginPath();
          ctx.arc(b.bx, b.by, 28, 0, Math.PI * 2);
          ctx.stroke();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(b.bx - 14, b.by, 18, -0.85, 0.85);
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(b.bx + 14, b.by, 18, Math.PI - 0.85, Math.PI + 0.85);
          ctx.stroke();
        }
        ctx.restore();
        tagP('低温+网球翻滚', drX, 260, COL.mint, drumIn);
        ctx.restore();
      }

      // 下半部分显微观察窗
      const microY = 980, microR = 260;
      ctx.save();
      ctx.globalAlpha = k0;
      ctx.fillStyle = COL.panel;
      ctx.beginPath();
      ctx.arc(CX, microY, microR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      ctx.arc(CX, microY, microR - 6, 0, Math.PI * 2);
      ctx.clip();

      const wetM = 1 - dryOut;
      const shakeAmt = hitK * (1 - puffOut);
      const clumpM = lerp(0.95, 0.04, E.back(clamp(openAmt)));

      if (puffOut > 0.05) {
        ctx.fillStyle = rgba(AIR, 0.88 * puffOut);
        for (let i = 0; i < 24; i++) {
          const ang = h1(i * 4.9) * Math.PI * 2;
          const dist = microR * (0.25 + 0.6 * h1(i * 8.1));
          const ax = CX + Math.cos(ang) * dist + Math.sin(S.t * 1.6 + i) * 5;
          const ay = microY + Math.sin(ang) * dist * 0.85 + Math.cos(S.t * 1.4 + i) * 5;
          ell(ax, ay, 5.5, 5.5);
        }
      }

      drawDownCluster(CX, microY + 65 * clumpM, microR * 0.74, {
        wet: wetM,
        clump: clumpM,
        barbules: true,
        hooks: hookK * (1 - openAmt),
        shake: shakeAmt,
        n: 14,
        t: S.t
      });

      // cue 1：硬拍下去粘回 + 用力拧扭弯折断丝
      if (k1 > 0.02 && k2 < 0.25) {
        const fadeOut = 1 - clamp(k2 * 4);
        if (slapK > 0.05 && wringK < 0.5) {
          const hitY = microY - 175 + Math.abs(Math.sin(S.t * 7)) * 70;
          arrow(CX, hitY - 75, CX, hitY, COL.hot, 8, fadeOut * slapK, 20);
        }
        if (wringK > 0.05) {
          const breakP = E.out(S.W(1, '扯断绒丝', 0.4));
          ctx.save();
          ctx.globalAlpha = fadeOut * wringK;
          // 两侧拧绞旋转箭头
          arrow(CX - 170, microY - 15, CX - 110, microY - 85, COL.hot, 6, 1, 16);
          arrow(CX + 170, microY - 85, CX + 110, microY - 15, COL.hot, 6, 1, 16);
          if (breakP > 0.1) {
            line(CX - 55, microY - 118, CX - 10 - breakP * 16, microY - 138, DOWN, 5);
            line(CX + 10 + breakP * 16, microY - 142, CX + 55, microY - 122, DOWN, 5);
            ctx.strokeStyle = COL.hot;
            ctx.lineWidth = 4;
            line(CX - 10, microY - 152, CX + 10, microY - 126, COL.hot, 4);
            line(CX + 10, microY - 152, CX - 10, microY - 126, COL.hot, 4);
          }
          ctx.restore();
        }
      }

      if (hitK > 0.05 && puffOut < 0.85) {
        const rWave = 60 + ((S.t * 2.5) % 1) * 160;
        ctx.strokeStyle = rgba(BALL, 0.85 * (1 - puffOut));
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(CX, microY, rWave, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      ctx.strokeStyle = mix(WATER_DEEP, COL.mint, openAmt);
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(CX, microY, microR, 0, Math.PI * 2);
      ctx.stroke();

      // cue 2：右侧放大圈出两根羽枝微小钩结卡住的示意图
      if (hookK > 0.05 && k3 < 0.22) {
        const ha = hookK * (1 - clamp(k3 * 4.5));
        const hx = CX + 268, hy = microY - 105;
        ctx.save();
        ctx.globalAlpha = ha;
        line(CX + 28, microY - 55, hx - 92, hy, COL.sun, 3, 0.85, [6, 6]);
        ctx.fillStyle = COL.bg;
        ctx.strokeStyle = COL.sun;
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(hx, hy, 96, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // 两根相互钩卡的微细钩枝（像两枚相扣的链环）
        ctx.lineCap = 'round';
        line(hx - 66, hy - 38, hx + 14, hy - 12, DOWN, 7);
        line(hx + 66, hy + 38, hx - 14, hy + 12, DOWN, 7);
        ctx.strokeStyle = COL.sun;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(hx + 10, hy - 4, 20, -0.35, Math.PI * 1.15);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(hx - 10, hy + 4, 20, Math.PI - 0.35, Math.PI * 2.15);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();

      // 贴边标签
      if (slapK > 0.05 && k2 < 0.2) {
        tagP('未干硬拍·又粘回', CX - 205, microY + 230, COL.hot, slapK * (1 - k2 * 4), { color: COL.on });
      }
      if (wringK > 0.05 && k2 < 0.2) {
        tagP('用力拧·易断绒', CX + 205, microY + 230, COL.hot, wringK * (1 - k2 * 4), { color: COL.on });
      }
      if (hookK > 0.05 && k3 < 0.2) {
        tagP('全干仍钩结卡住', CX, microY + 245, COL.sun, hookK * (1 - k3 * 4));
      }
      if (openAmt > 0.25) {
        tagP('空气钻回·弹回原样', CX, microY + 245, COL.mint, E.out(clamp((openAmt - 0.25) / 0.5)));
      }
    };
  }

  // ======================================================================
  // 4. HERO.cover：lens 版式主体（皱瘪结坨羽绒服 + 大圆剖口看湿团）
  // ======================================================================
  HERO.cover = S => {
    const b = S.box;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h / 2;
    posterBg('#1A5276', '#0D2B42', { x: cx, y: cy });
    ctx.save();
    ctx.translate(cx, cy);
    const k = Math.min(b.w / 800, b.h / 740);
    ctx.scale(k, k);

    drawPufferJacket(-15, 15, 1.38, { clump: 0.94, bounce: 0 });

    ctx.save();
    ctx.translate(105, 38);
    ctx.fillStyle = '#0D2235';
    ctx.strokeStyle = WATER;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.fill();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 138, 0, Math.PI * 2);
    ctx.clip();
    drawDownCluster(0, 62, 148, { wet: 1, clump: 0.9, barbules: true, n: 14, t: 0 });
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, 145, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  };
})();
