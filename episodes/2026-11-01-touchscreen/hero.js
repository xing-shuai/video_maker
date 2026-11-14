'use strict';
// 触摸屏是怎么知道你手指在哪的 —— 竖屏（1080×1920）。内容画在 SAFE 里：x 70..1010, y 240..1320。
// touchscreen：电极网；detect：检测和计算位置
(() => {
  const CX = W / 2, HOT = '#FF5A4D', WARM = '#FFC53D', COOL = '#4DA3FF', STEEL = '#A9B2C3', PURPLE = '#9F7AEA';

  // 绘制电极网：横线和竖线交叉
  function electrodeGrid(x, y, w, h, S, o = {}) {
    const rows = o.rows || 8, cols = o.cols || 5;
    const cellW = w / cols, cellH = h / rows;
    const k1 = S.B(0, 0.4), k2 = S.B(1, 0.4), k3 = S.B(2, 0.4), k4 = S.B(3, 0.4), k5 = S.B(4, 0.4), k6 = S.B(5, 0.4), k7 = S.B(6, 0.4);

    ctx.save();
    ctx.strokeStyle = COL.line;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    // 横线（Tx层）
    for (let i = 0; i <= rows; i++) {
      const ly = y + i * cellH;
      ctx.globalAlpha = 0.6 + 0.4 * Math.sin(S.t * 2 + i * 0.5);
      ctx.beginPath();
      ctx.moveTo(x, ly);
      ctx.lineTo(x + w, ly);
      ctx.stroke();
    }

    // 竖线（Rx层）
    for (let i = 0; i <= cols; i++) {
      const lx = x + i * cellW;
      ctx.globalAlpha = 0.6 + 0.4 * Math.cos(S.t * 2 + i * 0.5);
      ctx.beginPath();
      ctx.moveTo(lx, y);
      ctx.lineTo(lx, y + h);
      ctx.stroke();
    }

    // 交叉点的电容
    for (let i = 0; i <= rows; i++) {
      for (let j = 0; j <= cols; j++) {
        const cx = x + j * cellW, cy = y + i * cellH;
        const nearFinger = Math.abs(cx - o.fingerX) < 100 && Math.abs(cy - o.fingerY) < 100;
        const k = nearFinger ? 0.8 : 0.3;
        ctx.globalAlpha = k;
        ctx.fillStyle = nearFinger ? WARM : COL.dim;
        ell(cx, cy, 6, 6);
      }
    }

    ctx.restore();
  }

  // 手指电场：显示手指周围的电场变化
  function fingerField(x, y, S, k) {
    if (k <= 0.01) return;
    ctx.save();
    ctx.globalAlpha *= k;
    ctx.strokeStyle = WARM;
    ctx.lineWidth = 3;

    for (let i = 0; i < 8; i++) {
      const a = (S.t * 2 + i * 0.785) % 6.283, r = 40 + 10 * Math.sin(S.t * 3 + i);
      ctx.globalAlpha = k * (0.5 + 0.5 * Math.sin(S.t * 2 + i));
      ctx.beginPath();
      ctx.arc(x, y, r, a, a + 1.57);
      ctx.stroke();
    }

    ctx.restore();
  }

  // =====================================================================================
  // touchscreen：电极网
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'touchscreen');
  if (SC1) {
    HERO.touchscreen = S => {
      const bx = 120, by = 300, bw = 840, bh = 900;
      const k1 = S.B(0, 0.5), k2 = S.B(1, 0.5), k3 = S.B(2, 0.5), k4 = S.B(3, 0.5), k5 = S.B(4, 0.5), k6 = S.B(5, 0.5), k7 = S.B(6, 0.5);

      // 手机外框
      ctx.save();
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      rr({ x: bx, y: by, w: bw, h: bh }, 40);
      ctx.stroke();

      // 屏幕区域
      const screen = { x: bx + 20, y: by + 80, w: bw - 40, h: bh - 120 };
      fillR(screen, 'rgba(0,0,0,0.3)', 24);

      // 电极网
      const fingerX = screen.x + screen.w / 2 + Math.sin(S.t) * 50;
      const fingerY = screen.y + screen.h / 2 + Math.cos(S.t * 1.3) * 30;
      electrodeGrid(screen.x, screen.y, screen.w, screen.h, S, { rows: 8, cols: 5, fingerX, fingerY });

      // 标签
      if (k2 > 0) {
        ctx.save();
        ctx.globalAlpha *= k2;
        txt('横电极', screen.x + 40, screen.y - 30, { size: 32, weight: 700, color: COL.ink });
        arrow(screen.x + 40, screen.y - 10, screen.x + 100, screen.y + 30, COL.ink, 4, k2, 18);
        ctx.restore();
      }

      if (k3 > 0) {
        ctx.save();
        ctx.globalAlpha *= k3;
        txt('竖电极', screen.x + screen.w - 40, screen.y - 30, { size: 32, weight: 700, color: COL.ink, align: 'right' });
        arrow(screen.x + screen.w - 40, screen.y - 10, screen.x + screen.w - 100, screen.y + 30, COL.ink, 4, k3, 18);
        ctx.restore();
      }

      if (k4 > 0) {
        ctx.save();
        ctx.globalAlpha *= k4;
        const cx = screen.x + screen.w / 2, cy = screen.y + screen.h / 2;
        pill('交叉点', cx, cy, { size: 36, weight: 800, bg: COL.panel, color: COL.ink, align: 'center', h: 60, rad: 12 });
        ctx.restore();
      }

      // 手指
      if (k5 > 0) {
        ctx.save();
        ctx.globalAlpha *= k5;
        ctx.translate(fingerX, fingerY);
        emoji('👆', 0, 0, 120);
        ctx.restore();
        fingerField(fingerX, fingerY, S, k5);
      }

      // 电容变化示意
      if (k6 > 0) {
        ctx.save();
        ctx.globalAlpha *= k6;
        const cx = screen.x + screen.w / 2, cy = screen.y + screen.h + 60;
        pill('电容改变', cx, cy, { size: 38, weight: 800, bg: WARM, color: COL.bg, align: 'center', h: 68, rad: 14 });
        ctx.restore();
      }

      // 角色：被摸的电极
      if (!S.cover && k7 > 0) {
        const fx = screen.x + screen.w / 2, fy = screen.y + screen.h / 2;
        face(fx, fy, 80, k7 > 0.5 ? 'happy' : 'neutral', { look: [-0.3, 0.2] });
        if (k7 > 0.6) bubble('连上了！', fx + 60, fy - 80, { k: E.out(k7) * (1 - S.B(6, 0.5, 1.5)), side: 1 });
      }

      ctx.restore();
    };
  }

  // =====================================================================================
  // detect：检测和计算位置
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'detect');
  if (SC2) {
    HERO.detect = S => {
      const bx = 120, by = 300, bw = 840, bh = 900;
      const k1 = S.B(0, 0.5), k2 = S.B(1, 0.5), k3 = S.B(2, 0.5), k4 = S.B(3, 0.5), k5 = S.B(4, 0.5);

      // 手机外框
      ctx.save();
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      rr({ x: bx, y: by, w: bw, h: bh }, 40);
      ctx.stroke();

      const screen = { x: bx + 20, y: by + 80, w: bw - 40, h: bh - 120 };
      fillR(screen, 'rgba(0,0,0,0.3)', 24);

      // 简化的电极网（扫描线效果）
      const scanRow = Math.floor((S.t * 3) % 9), scanCol = Math.floor((S.t * 2) % 6);
      ctx.save();
      ctx.strokeStyle = COL.ink;
      ctx.lineWidth = 4;
      ctx.globalAlpha = 0.4;

      // 横线
      for (let i = 0; i <= 8; i++) {
        const ly = screen.y + i * (screen.h / 8);
        ctx.globalAlpha = i === scanRow ? 0.9 : 0.3;
        ctx.beginPath();
        ctx.moveTo(screen.x, ly);
        ctx.lineTo(screen.x + screen.w, ly);
        ctx.stroke();
      }

      // 竖线
      for (let i = 0; i <= 5; i++) {
        const lx = screen.x + i * (screen.w / 5);
        ctx.globalAlpha = i === scanCol ? 0.9 : 0.3;
        ctx.beginPath();
        ctx.moveTo(lx, screen.y);
        ctx.lineTo(lx, screen.y + screen.h);
        ctx.stroke();
      }

      ctx.restore();

      // 扫描指示
      if (k1 > 0) {
        ctx.save();
        ctx.globalAlpha *= k1;
        const scanX = screen.x + scanCol * (screen.w / 5), scanY = screen.y + scanRow * (screen.h / 8);
        ctx.fillStyle = WARM;
        ell(scanX, scanY, 12, 12);
        ctx.restore();
      }

      // 芯片
      if (k2 > 0) {
        ctx.save();
        ctx.globalAlpha *= k2;
        const cx = screen.x + screen.w / 2, cy = screen.y + screen.h + 120;
        fillR({ x: cx - 80, y: cy - 40, w: 160, h: 80 }, COL.panel, 12);
        strokeR({ x: cx - 80, y: cy - 40, w: 160, h: 80 }, COL.ink, 4, 12);
        txt('芯片', cx, cy, { size: 36, weight: 800, color: COL.ink, align: 'center', base: 'middle' });
        ctx.restore();
      }

      // 坐标计算
      if (k3 > 0) {
        ctx.save();
        ctx.globalAlpha *= k3;
        const cx = screen.x + screen.w / 2, cy = screen.y + screen.h + 220;
        txt('计算坐标', cx, cy, { size: 36, weight: 700, color: COL.ink, align: 'center' });
        ctx.restore();
      }

      // 多点触控示意
      if (k4 > 0) {
        ctx.save();
        ctx.globalAlpha *= k4;
        const f1x = screen.x + screen.w * 0.3, f1y = screen.y + screen.h * 0.4;
        const f2x = screen.x + screen.w * 0.7, f2y = screen.y + screen.h * 0.6;
        emoji('👆', f1x, f1y, 80);
        emoji('👆', f2x, f2y, 80);
        ctx.restore();
      }

      if (k5 > 0) {
        ctx.save();
        ctx.globalAlpha *= k5;
        const cx = screen.x + screen.w / 2, cy = screen.y + screen.h + 300;
        pill('多点触控', cx, cy, { size: 38, weight: 800, bg: PURPLE, color: COL.bg, align: 'center', h: 68, rad: 14 });
        ctx.restore();
      }

      ctx.restore();
    };
  }

  // =====================================================================================
  // moment：生活里的那一刻——拿起手机刷视频，手指还没碰到屏幕
  // =====================================================================================
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const reach = close ? 1 : E.out(clamp(u / 1.5));

    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();

    // 背景：简单的室内场景
    fillR({ x: 0, y: 0, w: W, h: 1000 }, '#2B3348');
    fillR({ x: 0, y: 1000, w: W, h: 400 }, '#1B2233');

    // 手机
    const mx = CX, my = 500, mw = 360, mh = 720;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-0.1);
    fillR({ x: -mw/2, y: -mh/2, w: mw, h: mh }, '#1B2233', 32);
    strokeR({ x: -mw/2, y: -mh/2, w: mw, h: mh }, '#56607A', 6, 32);
    // 屏幕
    fillR({ x: -mw/2 + 16, y: -mh/2 + 50, w: mw - 32, h: mh - 80 }, '#0B0E15', 16);
    ctx.restore();

    // 你的手：从画面下方伸进来
    if (reach > 0.01) {
      ctx.save();
      ctx.translate(CX + 100, 1340 + (1 - reach) * 600);
      ctx.rotate(-0.2);
      fit({ x: -200, y: -500, w: 400, h: 500 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#4DA3FF' }), 'bottom');
      ctx.restore();
    }

    ctx.restore();
  };

  // =====================================================================================
  // cover：封面海报
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);

    // 底色
    posterBg('#667EEA', '#764BA2', { x: cx, y: cy, rays: 12, rayAlpha: 0.6 });

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(k, k);

    // 手机
    const mx = 0, my = 0, mw = 400, mh = 760;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(-0.08);
    fillR({ x: -mw/2, y: -mh/2, w: mw, h: mh }, '#1B2233', 36);
    strokeR({ x: -mw/2, y: -mh/2, w: mw, h: mh }, '#56607A', 8, 36);
    // 屏幕
    fillR({ x: -mw/2 + 20, y: -mh/2 + 60, w: mw - 40, h: mh - 100 }, '#0B0E15', 20);
    // 电极网示意
    ctx.strokeStyle = 'rgba(111, 66, 193, 0.4)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 8; i++) {
      const ly = -mh/2 + 60 + i * (mh - 100) / 8;
      ctx.beginPath();
      ctx.moveTo(-mw/2 + 20, ly);
      ctx.lineTo(mw/2 - 20, ly);
      ctx.stroke();
    }
    for (let i = 0; i <= 5; i++) {
      const lx = -mw/2 + 20 + i * (mw - 40) / 5;
      ctx.beginPath();
      ctx.moveTo(lx, -mh/2 + 60);
      ctx.lineTo(lx, mh/2 - 40);
      ctx.stroke();
    }
    // 手指
    emoji('👆', 60, 80, 100);
    // 发光点
    ctx.fillStyle = '#FFD93D';
    ell(60, 80, 20, 20);
    ctx.restore();

    ctx.restore();
  };
})();
