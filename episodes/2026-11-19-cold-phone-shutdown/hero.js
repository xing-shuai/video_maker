'use strict';
// 冷天手机明明还有电，为什么会突然关机？ —— 竖屏（1080×2160），blueprint + flat + ice。
// 安全区 SAFE: x 70..1010, y 240..1320；字幕 y 1350..1490。
(() => {
  const CX = W / 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.18);
  const badge = (s, x, y, bg, color, k = 1, size = 34) => {
    if (k <= 0.02) return;
    ctx.save();
    ctx.translate(x, y);
    const sc = pop(k);
    ctx.scale(sc, sc);
    pill(s, 0, 0, { size, weight: 800, bg, color, align: 'center', h: size + 24, rad: 8 });
    ctx.restore();
  };

  // ---------- 辅助：雪花 / 冰晶 & 冷风流线 ----------
  function snowflake(x, y, r, color, alpha = 0.85, rot = 0) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha *= alpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(dx, dy);
      const bx = Math.cos(a) * r * 0.56, by = Math.sin(a) * r * 0.56;
      const a1 = a + 0.55, a2 = a - 0.55, s = r * 0.28;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a1) * s, by + Math.sin(a1) * s);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a2) * s, by + Math.sin(a2) * s);
      ctx.stroke();
    }
    ctx.restore();
  }

  function windStreaks(rect, t, color, alpha = 0.35, n = 7) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const p = (t * (0.45 + h1(i * 2.3) * 0.3) + h1(i * 7.1)) % 1;
      const x0 = lerp(rect.x - 160, rect.x + rect.w + 80, p);
      const y0 = rect.y + 40 + h1(i * 4.7) * (rect.h - 80);
      const len = 110 + h1(i * 9.3) * 140;
      ctx.globalAlpha = alpha * Math.sin(Math.PI * p);
      ctx.lineWidth = 3 + h1(i * 5.9) * 3;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + len, y0 + 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- 辅助：电池图标 ----------
  function batteryIcon(x, y, w, h, pct, fillCol, frameCol, alpha = 1) {
    ctx.save();
    ctx.globalAlpha *= alpha;
    const rad = Math.max(4, h * 0.16);
    strokeR({ x, y, w, h }, frameCol, 4, rad);
    fillR({ x: x + w + 2, y: y + h * 0.26, w: Math.max(4, w * 0.09), h: h * 0.48 }, frameCol, 2);
    const pad = 5, fw = Math.max(0, (w - pad * 2) * clamp(pct));
    if (fw > 1) fillR({ x: x + pad, y: y + pad, w: fw, h: h - pad * 2 }, fillCol, Math.max(2, rad - 3));
    ctx.restore();
  }

  // ---------- 辅助：逼真智能手机壳与屏幕 ----------
  function drawPhone(cx, cy, w, h, o = {}) {
    const x = cx - w / 2, y = cy - h / 2, rad = w * 0.12;
    const frost = clamp(o.frost ?? 0);
    ctx.save();
    // 机身外框与厚度阴影
    fillR({ x: x + 6, y: y + 10, w, h }, '#061229', rad, 0.55);
    fillR({ x, y, w, h }, '#1A2B4C', rad);
    strokeR({ x, y, w, h }, mix('#6E8EC4', '#D7F3FF', frost), 5, rad);
    // 屏幕内框
    const pad = w * 0.055;
    const sc = { x: x + pad, y: y + pad, w: w - pad * 2, h: h - pad * 2 };
    const srad = rad * 0.78;
    const scrBg = o.off ? '#070B14' : (o.scrBg || '#102447');
    fillR(sc, scrBg, srad);
    // 顶部听筒/灵动岛
    fillR({ x: cx - w * 0.14, y: sc.y + 12, w: w * 0.28, h: Math.max(12, w * 0.042) }, '#09111E', 9);
    // 结霜边缘
    if (frost > 0.04) {
      ctx.save();
      rr({ x, y, w, h }, rad);
      ctx.clip();
      ctx.strokeStyle = rgba('#D7F3FF', frost * 0.65);
      ctx.lineWidth = 10 * frost;
      strokeR({ x: x + 4, y: y + 4, w: w - 8, h: h - 8 }, rgba('#E8FAFF', frost * 0.55), 8 * frost, rad - 3);
      snowflake(x + 28, y + 34, 18, '#E6FAFF', frost * 0.8, 0.2);
      snowflake(x + w - 30, y + 48, 15, '#E6FAFF', frost * 0.7, 0.6);
      snowflake(x + 24, y + h - 40, 14, '#E6FAFF', frost * 0.65, 0.4);
      ctx.restore();
    }
    ctx.restore();
    return { x, y, w, h, sc, srad };
  }

  // =====================================================================================
  // COVER：alert 版式背景主体（S.box 约为 {x:170, y:520, w:740, h:600}，弹窗在 y 1090 以下）
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box;
    const cx = b.x + b.w / 2;
    const cy = b.y + b.h * 0.62;
    const k = Math.min(b.w / 740, b.h / 600);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);

    // 背后冷风环绕圆晕与雪花
    ctx.fillStyle = 'rgba(125, 227, 244, 0.12)';
    ell(0, -40, 260, 260);
    snowflake(-230, -140, 34, '#9BEAF8', 0.85, 0.15);
    snowflake(240, -110, 28, '#9BEAF8', 0.8, 0.5);
    snowflake(-255, 45, 22, '#D7F3FF', 0.65, 0.3);
    snowflake(250, 75, 26, '#D7F3FF', 0.7, 0.1);
    line(-290, -45, -185, -35, '#9BEAF8', 5, 0.65);
    line(-265, 10, -175, 18, '#9BEAF8', 4, 0.5);
    line(185, -60, 295, -50, '#9BEAF8', 5, 0.65);

    // 中央冻住的手机（上半屏清晰在弹窗之上：显示 20% 电量红警与电源熄灭标志）
    ctx.rotate(-0.04);
    const p = drawPhone(0, 60, 320, 560, { frost: 1, scrBg: '#091326' });
    // 顶部大号 20% 电池（醒目红橙，图标与数字清晰拉开间距）
    batteryIcon(-106, p.sc.y + 74, 102, 46, 0.22, '#FF6B6B', '#EEF4FF', 1);
    txt('20%', 66, p.sc.y + 112, { size: 42, weight: 900, fam: F.disp, color: '#FF8E8E', align: 'center' });
    // 屏幕中央：断电环标（放在弹窗 y=1090 上方的可见区域内）
    const py = p.sc.y + 188;
    ctx.strokeStyle = '#FF6B6B';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, py, 44, -0.95, Math.PI * 2 - 2.2);
    ctx.stroke();
    line(0, py - 52, 0, py - 10, '#FF6B6B', 10, 1);

    ctx.restore();
  };

  // =====================================================================================
  // MOMENT：生活里的那一刻 —— 寒潮户外抬手拍照突然黑屏，进屋暖和一会儿电量又回来
  // =====================================================================================
  HERO.moment = S => {
    const close = S.moment === 'close';
    const u = S.u;
    // 开场节拍：0..1.3s 户外取景(20%) -> 1.3..1.7s 按快门闪白 -> 1.8..4s 突然黑屏关机 -> Cue 1 进屋回暖复亮
    const press = close ? 0 : E.out(clamp((u - 1.25) / 0.28)) * (1 - E.in(clamp((u - 1.65) / 0.25)));
    const flash = close ? 0 : Math.sin(clamp((u - 1.45) / 0.28) * Math.PI);
    const blackOut = close ? 0 : E.out(clamp((u - 1.72) / 0.22));
    const warm = close ? 1 : (S.B ? E.io(S.B(1, 0.9, 0.1)) : E.io(clamp((u - 4.4) / 1.0)));

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, W, 1340);
    ctx.clip();

    // 天空/环境底色：户外冬晨蓝灰 -> 进屋暖琥珀
    const sky = ctx.createLinearGradient(0, 0, 0, 1340);
    sky.addColorStop(0, mix('#0F264A', '#2B2330', warm));
    sky.addColorStop(1, mix('#244775', '#523B2E', warm));
    fillR({ x: 0, y: 0, w: W, h: 1340 }, sky);

    // 户外远景树影与街灯 / 室内窗框暖光
    const outA = 1 - warm;
    if (outA > 0.02) {
      ctx.save();
      ctx.globalAlpha *= outA;
      // 远景雪地、带雪檐与暖黄小窗的冬日街景建筑（清楚辨认户外街景）
      fillR({ x: 0, y: 980, w: W, h: 360 }, '#163055');
      fillR({ x: 0, y: 980, w: W, h: 16 }, '#CBE6FF', 0, 0.35);
      for (const [bx, by, bw, bh] of [[40, 760, 150, 230], [875, 710, 165, 280]]) {
        fillR({ x: bx, y: by, w: bw, h: bh }, '#13284A', 6);
        fillR({ x: bx - 6, y: by - 8, w: bw + 12, h: 16 }, '#CBE6FF', 6, 0.45);
        for (let r = 0; r < 3; r++) {
          for (let c = 0; c < 2; c++) {
            const lit = (r + c + bx) % 3 === 0;
            fillR({ x: bx + 26 + c * 56, y: by + 34 + r * 54, w: 34, h: 32 }, lit ? '#FFD95A' : '#1E3C6B', 4, lit ? 0.42 : 0.7);
          }
        }
      }
      // 飘雪与冷风
      windStreaks({ x: 0, y: 200, w: W, h: 980 }, S.t, '#BBE8FF', 0.35, 8);
      for (let i = 0; i < 12; i++) {
        const sx = (h1(i * 3.1) * W + S.t * (60 + h1(i * 2.1) * 50)) % W;
        const sy = (h1(i * 5.7) * 1100 + S.t * (45 + h1(i * 4.3) * 40)) % 1150;
        snowflake(sx, sy, 10 + h1(i * 6.9) * 10, '#E3F7FF', 0.55, S.t * 0.5 + i);
      }
      ctx.restore();
    }
    if (warm > 0.02) {
      ctx.save();
      ctx.globalAlpha *= warm;
      // 室内温暖光源与窗框
      const wg = ctx.createRadialGradient(CX, 640, 40, CX, 640, 620);
      wg.addColorStop(0, 'rgba(255, 206, 120, 0.36)');
      wg.addColorStop(1, 'rgba(255, 206, 120, 0)');
      ctx.fillStyle = wg;
      ctx.fillRect(0, 0, W, 1340);
      fillR({ x: 0, y: 1030, w: W, h: 310 }, '#3B2922');
      ctx.restore();
    }

    // 中央第一视角拿起的手机
    const lift = close ? 0 : (1 - E.out(clamp(u / 0.85))) * 140;
    const phoneY = 760 + lift;
    const isOff = !close && blackOut > 0.5 && warm < 0.45;
    const p = drawPhone(CX, phoneY, 410, 740, {
      frost: clamp(1 - warm * 1.2),
      off: isOff,
      scrBg: '#15345E',
    });

    // 手机屏幕内容（裁剪到屏幕内）
    ctx.save();
    rr(p.sc, p.srad);
    ctx.clip();
    if (!isOff) {
      // 取景画面（冬日雪松街景取景框 / 暖色恢复界面）
      const viewBg = mix('#234E82', '#3B5C85', warm);
      fillR(p.sc, viewBg);
      // 远景雪坡与松树轮廓
      fillR({ x: p.sc.x, y: p.sc.y + p.sc.h * 0.58, w: p.sc.w, h: p.sc.h * 0.42 }, mix('#1A3A63', '#2B4468', warm));
      ctx.fillStyle = mix('#142D4F', '#233856', warm);
      tri(CX - 95, p.sc.y + 390, CX - 135, p.sc.y + 470, CX - 55, p.sc.y + 470);
      tri(CX - 95, p.sc.y + 345, CX - 125, p.sc.y + 410, CX - 65, p.sc.y + 410);
      tri(CX + 70, p.sc.y + 370, CX + 34, p.sc.y + 465, CX + 106, p.sc.y + 465);
      // 相机取景框四角标线
      const vx0 = p.sc.x + 28, vx1 = p.sc.x + p.sc.w - 28, vy0 = p.sc.y + 82, vy1 = p.sc.y + p.sc.h - 140;
      ctx.strokeStyle = 'rgba(238, 244, 255, 0.55)';
      ctx.lineWidth = 3;
      for (const [cx0, sx] of [[vx0, 1], [vx1, -1]]) {
        for (const [cy0, sy] of [[vy0, 1], [vy1, -1]]) {
          ctx.beginPath();
          ctx.moveTo(cx0, cy0 + sy * 24);
          ctx.lineTo(cx0, cy0);
          ctx.lineTo(cx0 + sx * 24, cy0);
          ctx.stroke();
        }
      }
      // 右上角电量条（20% -> 暖后回弹到 18% 亮起）
      const batCol = warm > 0.45 ? '#7FF0D0' : '#FF8E8E';
      const pct = warm > 0.45 ? 0.18 : 0.2;
      batteryIcon(p.sc.x + p.sc.w - 92, p.sc.y + 24, 62, 26, pct, batCol, '#EEF4FF', 1);
      // 底部快门按钮
      const shy = p.sc.y + p.sc.h - 76;
      ctx.strokeStyle = '#EEF4FF';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(CX, shy, 34, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = mix('#EEF4FF', '#FFD95A', press);
      ell(CX, shy, 26 - press * 4, 26 - press * 4);
      // 按下快门瞬间的白闪
      if (flash > 0.02) fillR(p.sc, '#FFFFFF', 0, flash * 0.65);
      // 结尾时展示手机背面电池恢复供能的光晕
      if (close) {
        fillR({ x: CX - 110, y: p.sc.y + 160, w: 220, h: 340 }, 'rgba(127, 240, 208, 0.18)', 22);
        strokeR({ x: CX - 110, y: p.sc.y + 160, w: 220, h: 340 }, '#7FF0D0', 4, 22, 0.7);
      }
    } else {
      // 黑屏关机画面：仅中间暗红断电图标
      const py = p.sc.y + p.sc.h * 0.48;
      const pulse = 0.6 + 0.4 * Math.sin(S.t * 5);
      ctx.strokeStyle = rgba('#FF6B6B', pulse);
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(CX, py, 38, -0.95, Math.PI * 2 - 2.2);
      ctx.stroke();
      line(CX, py - 46, CX, py - 10, rgba('#FF6B6B', pulse), 8);
    }
    ctx.restore();

    // 右下方伸上来的手（第一视角按快门，裁到 y=1340，指尖精准点到快门圆心 y≈1030）
    const thumbX = CX + 92 - press * 40;
    const thumbY = 1385 - press * 40 + lift;
    ctx.save();
    ctx.translate(thumbX, thumbY);
    ctx.rotate(-0.2);
    fillR({ x: -72, y: -20, w: 144, h: 360 }, mix('#2E4E80', '#C47A53', warm), 24);
    fit({ x: -140, y: -380, w: 280, h: 400 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: mix('#2E4E80', '#C47A53', warm) }), 'bottom');
    ctx.restore();

    ctx.restore();
  };

  // =====================================================================================
  // HERO.battery (Scene 1): 从手机外壳切进锂电池内部：常温清亮顺畅 -> 零度变稠像糖浆 -> 内阻涨两三倍
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'battery');
  if (SC1) {
    // 预计算 22 个锂离子在正负极之间的往返相位（纯函数）
    const IONS = Array.from({ length: 22 }, (_, i) => ({
      row: (i + 0.5) / 22,
      phase: h1(i * 3.7),
      speed: 0.78 + h1(i * 5.3) * 0.44,
      jitter: (h1(i * 8.1) - 0.5) * 14,
    }));

    HERO.battery = S => {
      const k0 = E.out(S.B(0, 0.7));
      const zoomIn = E.io(S.B(1, 0.9));
      const flowOn = E.out(S.W(2, '来回跑', 0.45));
      const cold = E.io(S.W(3, '零度', 0.9));
      const thick = E.io(S.W(3, '变稠', 0.9));
      const resist = E.out(S.B(4, 0.5));

      // 主体区域（SAFE: x 70..1010, y 240..1320，顶部留出 chapter 条高度）
      const box = { x: 120, y: 340, w: 840, h: 660 };
      const inB = { x: box.x + 112, y: box.y + 84, w: box.w - 224, h: box.h - 140 };

      // 1. Cue 0：先看到完整手机与内部电池包（电量仍在），Cue 1 平滑放大展开为电池解剖室
      const shellA = (1 - zoomIn) * k0;
      if (shellA > 0.02) {
        ctx.save();
        ctx.globalAlpha *= shellA;
        drawPhone(CX, 730, 420, 740, { frost: 0.4, scrBg: '#0E264E' });
        const bat = { x: CX - 130, y: 540, w: 260, h: 420 };
        fillR(bat, mix(COL.panel, '#1B5A7A', 0.5), 18);
        strokeR(bat, COL.accent, 4, 18);
        fillR({ x: bat.x + 14, y: bat.y + 300, w: bat.w - 28, h: 104 }, COL.mint, 10, 0.85);
        txt('电量仍在', CX, bat.y + 364, { size: 34, weight: 800, color: COL.on, align: 'center' });
        ctx.restore();
      }

      // 2. Cue 1..4：锂电池内部结构（正极 / 电解液 / 负极）
      if (zoomIn > 0.02) {
        ctx.save();
        ctx.globalAlpha *= zoomIn;
        const sc = lerp(0.76, 1, zoomIn);
        ctx.translate(CX, box.y + box.h / 2);
        ctx.scale(sc, sc);
        ctx.translate(-CX, -(box.y + box.h / 2));

        // 外壳框与工程刻度
        card(box, { bg: COL.panel, border: mix(COL.dim, COL.accent, cold * 0.6), lw: 3, rad: 16 });
        // 顶部温度计胶囊（25℃ -> 0℃）
        const tempVal = Math.round(lerp(25, 0, cold));
        const tempCol = mix(COL.sun, COL.accent, cold);
        badge(`${tempVal}℃ ${cold > 0.5 ? '低温' : '常温'}`, box.x + box.w - 135, box.y + 42, tempCol, COL.on, 1, 30);
        txt('锂电池内部', box.x + 32, box.y + 54, { size: 34, weight: 800, color: COL.ink, align: 'left' });

        // 电解液槽背景（清亮青蓝 -> 发稠深冷靛蓝）
        const liqCol = mix('#18558F', '#1E2C5E', thick);
        fillR(inB, liqCol, 10);

        // 变稠时的糖浆黏滞条带（稳重平行剪切层，不扭曲轮廓）
        if (thick > 0.03) {
          ctx.save();
          rr(inB, 10);
          ctx.clip();
          for (let i = 0; i < 6; i++) {
            const bandY = inB.y + 32 + i * ((inB.h - 64) / 5);
            const drift = Math.sin(S.t * 0.8 + i) * 14;
            fillR({ x: inB.x + 18 + drift, y: bandY - 12, w: inB.w - 36, h: 24 }, rgba(COL.accent2, 0.16 * thick), 12);
          }
          ctx.restore();
        }
        strokeR(inB, rgba(COL.accent, 0.45), 2, 10);

        // 左右两极板（正极 / 负极）
        const catRect = { x: box.x + 28, y: inB.y, w: 72, h: inB.h };
        const anoRect = { x: box.x + box.w - 100, y: inB.y, w: 72, h: inB.h };
        fillR(catRect, mix(COL.mint, COL.blue, cold * 0.5), 10);
        fillR(anoRect, '#2A4478', 10);
        strokeR(anoRect, COL.dim, 3, 10);
        // 电极内部层状纹理
        for (let i = 1; i < 6; i++) {
          const ly = inB.y + i * (inB.h / 6);
          line(catRect.x + 10, ly, catRect.x + catRect.w - 10, ly, rgba(COL.on, 0.3), 2);
          line(anoRect.x + 10, ly, anoRect.x + anoRect.w - 10, ly, rgba(COL.dim, 0.35), 2);
        }
        txt('正极', catRect.x + catRect.w / 2, box.y + box.h - 14, { size: 30, weight: 700, color: COL.mint, align: 'center' });
        txt('负极', anoRect.x + anoRect.w / 2, box.y + box.h - 14, { size: 30, weight: 700, color: COL.dim, align: 'center' });

        // 中央电解液标签（居正中，不遮挡离子）
        pill(thick > 0.5 ? '电解液变稠' : '清亮电解液', CX, inB.y + 42, {
          size: 30,
          weight: 800,
          bg: mix(COL.blue, COL.accent2, thick),
          color: COL.on,
          align: 'center',
          h: 48,
          rad: 8,
        });

        // 阻力涨大时的阻塞箭头（纯矢量折线关卡，位于 Cue 4）
        if (resist > 0.02) {
          ctx.save();
          ctx.globalAlpha *= resist * 0.85;
          ctx.strokeStyle = COL.hot;
          ctx.lineWidth = 4;
          for (let c = 0; c < 3; c++) {
            const rx = inB.x + (c + 1) * (inB.w / 4);
            ctx.beginPath();
            for (let y = inB.y + 85; y <= inB.y + inB.h - 24; y += 36) {
              const zig = ((Math.floor(y / 36) % 2) ? 12 : -12);
              if (y === inB.y + 85) ctx.moveTo(rx + zig, y);
              else ctx.lineTo(rx + zig, y);
            }
            ctx.stroke();
          }
          ctx.restore();
        }

        // 锂离子运动（平滑积分速度感：常温快 1.0，变稠后慢 0.22，不跳跃）
        // 使用分段近似位移函数保证纯函数且速度连续
        const ionSpeed = lerp(0.55, 0.13, thick);
        const effT = S.u < 11 ? S.u * 0.55 : (11 * 0.55 + (S.u - 11) * ionSpeed);
        const xMin = inB.x + 26, xMax = inB.x + inB.w - 26;
        const yMin = inB.y + 92, yMax = inB.y + inB.h - 26;

        for (let i = 0; i < IONS.length; i++) {
          const ion = IONS[i];
          const cyc = (effT * ion.speed + ion.phase) % 2;
          const dir = cyc < 1 ? 1 : -1;
          const pos = cyc < 1 ? cyc : 2 - cyc;
          const ix = lerp(xMin, xMax, pos);
          const iy = lerp(yMin, yMax, ion.row) + Math.sin(S.t * (1.8 - thick * 1.1) + i) * (5 - thick * 3);
          const ionCol = mix(COL.sun, COL.accent, thick * 0.7);
          // 拖尾（常温明显，变稠后缩短）
          const tailLen = lerp(26, 6, thick) * (0.4 + 0.6 * flowOn);
          line(ix, iy, ix - dir * tailLen, iy, rgba(ionCol, 0.45), 5);
          ctx.fillStyle = ionCol;
          ell(ix, iy, 13, 13);
          ctx.strokeStyle = COL.on;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(ix, iy, 13, 0, Math.PI * 2);
          ctx.stroke();
        }

        // 底部指示条（y 1040..1280）：常温稳稳撑住 -> 变稠受阻 -> 内阻 ×2~×3
        const mRect = { x: 120, y: 1050, w: 840, h: 205 };
        card(mRect, { bg: COL.panel, border: resist > 0.3 ? COL.hot : COL.dim, lw: 3, rad: 14 });
        const barX = mRect.x + 36, barW = mRect.w - 72, barY = mRect.y + 114, barH = 44;
        fillR({ x: barX, y: barY, w: barW, h: barH }, '#091836', 8);
        const resRatio = lerp(0.24, 0.78, thick * 0.6 + resist * 0.4);
        fillR({ x: barX, y: barY, w: barW * resRatio, h: barH }, mix(COL.mint, COL.hot, clamp(thick + resist * 0.5)), 8);

        if (resist > 0.1) {
          txt('内部阻力', barX, mRect.y + 74, { size: 34, weight: 800, color: COL.ink, align: 'left' });
          txt('×2 ~ ×3', barX + barW, mRect.y + 78, { size: 54, weight: 900, fam: F.disp, color: COL.hot, align: 'right', alpha: resist });
        } else if (thick > 0.2) {
          txt('流动受阻', barX, mRect.y + 74, { size: 34, weight: 800, color: COL.accent, align: 'left' });
          txt('变稠变慢', barX + barW, mRect.y + 74, { size: 34, weight: 800, color: COL.accent2, align: 'right' });
        } else {
          txt('运电通道', barX, mRect.y + 74, { size: 34, weight: 800, color: COL.mint, align: 'left' });
          txt('顺畅供电', barX + barW, mRect.y + 74, { size: 34, weight: 800, color: COL.mint, align: 'right', alpha: 0.4 + 0.6 * flowOn });
        }

        // 外部冷风圈提示（Cue 3）
        if (cold > 0.05) {
          windStreaks(box, S.t, COL.accent, 0.35 * cold, 5);
        }
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // HERO.voltage (Scene 2): 分压模型 + 实时端电压曲线与保护红线 + 进屋回暖 & 内兜保暖
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'voltage');
  if (SC2) {
    HERO.voltage = S => {
      const k1 = E.out(S.B(1, 0.7));                          // 内阻耗掉一截电压
      const k2 = E.out(S.B(2, 0.7));                          // 电流越大损耗越多
      const idle = E.out(S.W(3, '亮屏', 0.45));               // 亮屏小电流
      const shutter = E.out(S.W(4, '快门', 0.4));             // 按快门大电流
      const cutoff = E.out(S.W(5, '保护线', 0.45));           // 跌破保护线断电
      const warmBack = E.io(S.W(6, '回暖', 0.9));             // 进屋回暖
      const pocket = E.out(S.W(7, '内兜', 0.5));              // 贴身放内兜
      const safeCharge = E.out(S.W(8, '再充', 0.5));          // 回暖后再充

      // 物理状态参数：内阻 R (0.28..0.85)，电流 I (0.20..0.95)
      // Cue 2 时展示电流增大推高压降，Cue 3 回到小电流亮屏，Cue 4 冲向大电流
      const k2Only = clamp(k2 * (1 - idle));
      const ramp2 = k2Only > 0.05 ? E.io(k2Only) : 0;
      const R = clamp(0.78 - warmBack * 0.52);
      const I = clamp(
        0.22
        + 0.46 * ramp2
        + 0.72 * shutter * (1 - warmBack * 0.85)
        + 0.08 * warmBack
      );
      const vDrop = clamp(I * R * 0.92, 0.08, 0.86);
      const vOut = clamp(1.0 - vDrop, 0.08, 0.92);
      // 保护线位置：0.36（当 vOut < 0.36 即跌破断电）
      const cutNorm = 0.36;
      const isDead = (cutoff > 0.4 || shutter > 0.72) && warmBack < 0.45 && vOut < cutNorm;

      // 如果进入 Cue 7..8 实用建议阶段，平滑切到下半区或双格演示；上半始终清晰保留因果结果
      const tipMode = E.io(clamp(pocket));

      // ---------- 上半区（y 330..750）：分压模型 / 实用保暖与回暖充电 ----------
      const topBox = { x: 90, y: 330, w: 900, h: 410 };
      card(topBox, { bg: COL.panel, border: isDead ? COL.hot : COL.dim, lw: 3, rad: 16 });

      if (tipMode < 0.98) {
        ctx.save();
        ctx.globalAlpha *= (1 - tipMode);
        txt(warmBack > 0.4 ? '回暖后：内阻回落' : '内部消耗 vs 实际输出', topBox.x + 32, topBox.y + 50, {
          size: 32, weight: 800, color: COL.ink, align: 'left',
        });

        // 左侧：电池总电势块
        const src = { x: topBox.x + 36, y: topBox.y + 100, w: 170, h: 250 };
        fillR(src, '#184A7A', 12);
        strokeR(src, COL.accent, 3, 12);
        txt('总电压', src.x + src.w / 2, src.y + 115, { size: 32, weight: 800, color: COL.ink, align: 'center' });
        txt('充足', src.x + src.w / 2, src.y + 165, { size: 32, weight: 800, color: COL.mint, align: 'center' });

        // 中间：内阻关卡（宽度随 R 变，红色耗散随 vDrop 变）
        const midX = src.x + src.w + 46, midW = 240, midY = src.y + 30;
        const barH = 90;
        // 电流箭头在关卡上方流动（小电流 1 根细箭，中/大电流 2~3 根粗箭）
        const nArr = (shutter > 0.3 && warmBack < 0.5) || ramp2 > 0.5 ? 3 : (idle > 0.3 || k1 < 0.3 ? 1 : 2);
        for (let a = 0; a < nArr; a++) {
          const ay = midY - 12 + (a - (nArr - 1) / 2) * 20;
          const phase = (S.t * (1.2 + nArr * 0.4) + a * 0.3) % 1;
          const ax1 = midX - 24 + phase * 30;
          arrow(ax1, ay, ax1 + 65, ay, nArr === 3 ? COL.sun : COL.accent, nArr === 3 ? 6 : 4, 0.85, 12);
        }
        txt(nArr === 3 ? (ramp2 > 0.5 ? '电流越大' : '大电流') : '小电流', midX + midW / 2, midY - 46, {
          size: 30, weight: 800, color: nArr === 3 ? COL.sun : COL.accent, align: 'center',
        });

        // 分压条（Cue 1 开始显出红段消耗，Cue 0 先呈中性待拆解）
        const splitY = src.y + 125;
        fillR({ x: midX, y: splitY, w: midW, h: barH }, '#091733', 10);
        const lostW = midW * vDrop * k1;
        if (lostW > 2) fillR({ x: midX, y: splitY, w: lostW, h: barH }, COL.hot, [10, 0, 0, 10]);
        fillR({ x: midX + lostW, y: splitY, w: Math.max(0, midW - lostW), h: barH }, isDead ? COL.hot : COL.mint, [lostW > 2 ? 0 : 10, 10, 10, lostW > 2 ? 0 : 10], 0.85);
        strokeR({ x: midX, y: splitY, w: midW, h: barH }, COL.dim, 2, 10);
        txt(k1 > 0.3 ? '内阻耗掉' : '经过内阻', midX + midW / 2, splitY + barH + 46, { size: 30, weight: 800, color: k1 > 0.3 ? COL.hot : COL.dim, align: 'center' });

        // 右侧：送到手机芯片的剩余电压
        const dst = { x: midX + midW + 46, y: src.y, w: 310, h: 250 };
        fillR(dst, isDead ? '#281523' : '#123A5A', 12);
        strokeR(dst, isDead ? COL.hot : COL.mint, 3, 12);
        const outBarH = (dst.h - 80) * vOut;
        fillR({ x: dst.x + 28, y: dst.y + dst.h - 24 - outBarH, w: 58, h: outBarH }, isDead ? COL.hot : COL.mint, 8);
        strokeR({ x: dst.x + 28, y: dst.y + 56, w: 58, h: dst.h - 80 }, COL.dim, 2, 8);
        txt('输出电压', dst.x + 195, dst.y + 100, { size: 32, weight: 800, color: COL.ink, align: 'center' });
        txt(isDead ? '拉垮断电' : (warmBack > 0.5 ? '恢复可用' : '还能撑住'), dst.x + 195, dst.y + 168, {
          size: 36, weight: 900, color: isDead ? COL.hot : COL.mint, align: 'center',
        });
        ctx.restore();
      }

      if (tipMode > 0.02) {
        ctx.save();
        ctx.globalAlpha *= tipMode;
        // 实用建议两格：左=贴身放内兜，右=回暖后再充
        const cW = 408, cH = 330, cY = topBox.y + 42;
        const leftC = { x: topBox.x + 28, y: cY, w: cW, h: cH };
        const rightC = { x: topBox.x + topBox.w - 28 - cW, y: cY, w: cW, h: cH };

        // 左格：外套翻领轮廓 + 内兜暖色口袋放手机
        fillR(leftC, '#143B6E', 14);
        strokeR(leftC, COL.mint, 3, 14);
        const jx = leftC.x + cW / 2, jy = leftC.y + 42;
        ctx.save();
        ctx.fillStyle = '#24477C';
        ctx.beginPath();
        ctx.moveTo(jx - 64, jy);
        ctx.lineTo(jx + 64, jy);
        ctx.lineTo(jx + 110, jy + 50);
        ctx.lineTo(jx + 98, jy + 188);
        ctx.lineTo(jx - 98, jy + 188);
        ctx.lineTo(jx - 110, jy + 50);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = COL.dim;
        ctx.lineWidth = 3;
        ctx.stroke();
        // V 型衣领与门襟中线
        line(jx - 32, jy, jx, jy + 54, COL.ink, 3, 0.7);
        line(jx + 32, jy, jx, jy + 54, COL.ink, 3, 0.7);
        line(jx, jy + 54, jx, jy + 188, COL.dim, 2, 0.5);
        // 左侧内兜（暖金色虚线口袋 + 手机）
        fillR({ x: jx + 18, y: jy + 72, w: 58, h: 90 }, '#0E2448', 10);
        strokeR({ x: jx + 18, y: jy + 72, w: 58, h: 90 }, COL.sun, 3, 10);
        ctx.strokeStyle = COL.sun;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(jx + 47, jy + 117, 54, -0.7, 0.7);
        ctx.stroke();
        ctx.restore();
        txt('贴身放内兜', leftC.x + cW / 2, leftC.y + 278, { size: 36, weight: 900, color: COL.mint, align: 'center' });

        // 右格：温度计回升 + 再插电充电
        fillR(rightC, '#143B6E', 14);
        strokeR(rightC, safeCharge > 0.3 ? COL.accent : COL.dim, 3, 14, 0.3 + 0.7 * safeCharge);
        ctx.globalAlpha *= (0.35 + 0.65 * safeCharge);
        // 温度计（左侧）
        const tx = rightC.x + 86, ty = rightC.y + 62;
        fillR({ x: tx - 9, y: ty, w: 18, h: 98 }, '#091836', 9);
        strokeR({ x: tx - 9, y: ty, w: 18, h: 98 }, COL.ink, 3, 9);
        fillR({ x: tx - 5, y: ty + 24, w: 10, h: 72 }, COL.sun, 5);
        ctx.fillStyle = COL.sun;
        ell(tx, ty + 108, 18, 18);
        arrow(tx + 30, ty + 90, tx + 30, ty + 20, COL.sun, 5, 0.9, 12);
        // 右侧充电电池与闪电插头符号
        batteryIcon(rightC.x + 154, rightC.y + 82, 134, 64, 0.68, COL.mint, '#EEF4FF', 1);
        line(rightC.x + 304, rightC.y + 114, rightC.x + 344, rightC.y + 114, COL.accent, 5, 0.9);
        txt('回暖再充电', rightC.x + cW / 2, rightC.y + 278, { size: 36, weight: 900, color: COL.accent, align: 'center' });
        ctx.restore();
      }

      // ---------- 下半区（y 775..1285）：实时电压走势与红色关机保护线 ----------
      const botBox = { x: 90, y: 775, w: 900, h: 500 };
      card(botBox, { bg: COL.panel, border: isDead ? COL.hot : COL.dim, lw: 3, rad: 16 });
      txt('端电压变化', botBox.x + 32, botBox.y + 52, { size: 32, weight: 800, color: COL.ink, align: 'left' });

      // 左上醒目余电徽章（体现“余电还在”）
      batteryIcon(botBox.x + botBox.w - 250, botBox.y + 22, 68, 30, 0.22, COL.sun, COL.ink, 1);
      txt('余电 20%', botBox.x + botBox.w - 32, botBox.y + 50, { size: 30, weight: 800, color: COL.sun, align: 'right' });

      // 坐标区
      const gx = botBox.x + 48, gy = botBox.y + 100, gw = botBox.w - 96, gh = 330;
      fillR({ x: gx, y: gy, w: gw, h: gh }, '#091733', 10);

      // 保护红线（cutNorm = 0.36 from bottom）
      const cutY = gy + gh * (1 - cutNorm);
      line(gx + 14, cutY, gx + gw - 14, cutY, COL.hot, 4, 0.9, [14, 10]);
      txt('关机保护线', gx + 28, cutY - 14, { size: 30, weight: 800, color: COL.hot, align: 'left' });

      // 根据当前场景进度绘制平滑电压波形（4 段：待机稳住 -> 拍照骤降破线 -> 黑屏停留 -> 回暖回升）
      const pIdle = clamp(0.15 + idle * 0.25);
      const pDrop = clamp(pIdle + shutter * 0.25);
      const pWarm = clamp(pDrop + warmBack * 0.35);
      const vAt = tNorm => {
        if (tNorm < 0.26) return 0.72;                                                 // 初始
        if (tNorm < 0.44) return lerp(0.72, 0.56, E.io((tNorm - 0.26) / 0.18));        // 亮屏小电流
        if (tNorm < 0.62) return lerp(0.56, 0.20, E.out((tNorm - 0.44) / 0.18));       // 按快门骤降破线
        if (tNorm < 0.74) return 0.20;                                                 // 低温断电
        return lerp(0.20, 0.70, E.io((tNorm - 0.74) / 0.26));                          // 进屋回暖回升
      };
      const curSpan = warmBack > 0.05 ? lerp(0.66, 0.96, warmBack) : (shutter > 0.05 ? lerp(0.42, 0.64, shutter) : lerp(0.18, 0.42, idle));

      ctx.save();
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      const steps = 80;
      for (let i = 0; i <= steps; i++) {
        const tn = (i / steps) * curSpan;
        const px = gx + 24 + tn * (gw - 48);
        const py = gy + gh * (1 - vAt(tn));
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = isDead ? COL.hot : (warmBack > 0.5 ? COL.mint : COL.accent);
      ctx.stroke();

      // 末端亮点
      const endX = gx + 24 + curSpan * (gw - 48);
      const endY = gy + gh * (1 - vAt(curSpan));
      ctx.fillStyle = isDead ? COL.hot : (warmBack > 0.5 ? COL.mint : COL.accent);
      ell(endX, endY, 12, 12);
      ctx.restore();

      // 关键节点胶囊
      if (shutter > 0.3 && warmBack < 0.4) {
        badge('按快门断电', gx + gw * 0.58, gy + 54, COL.hot, COL.on, cutoff > 0.1 ? cutoff : shutter, 32);
      } else if (warmBack > 0.55) {
        badge('回暖抬回电压', gx + gw * 0.72, gy + 54, COL.mint, COL.on, warmBack, 32);
      }
    };
  }
})();
