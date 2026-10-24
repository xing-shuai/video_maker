'use strict';
// 转弯时两个轮子怎么转得不一样快（差速器）—— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 blueprint + 画风 line（line 只管 2D）。
// 3D 部分在 Blender 里建模渲染（blender.py → python3 tools/blender.py → build/blender/），这里用 render3d() 把帧画进来，
// 用 anchor() 取 Blender 导出的锚点屏幕坐标贴 2D 标签；锚点名见 blender.py 的 ANCH_MOMENT / ANCH_AXLE。
// 全片围着一组对比：掉头时内侧后轮走 8.8 米、外侧后轮走 13.6 米（普通轿车打满方向，按卡罗拉参数估算），而它们是同一台发动机带着转的。
// 开场 moment：俯拍白车在路口掉头，两个后轮各拖出一道弧（内侧蓝、外侧粉红），弧长弹出 8.8 米 / 13.6 米；第二句车身变透明，露出发动机、传动轴和后桥。
// axle：透视车身 → 两轮焊在一根整轴上，一掉头内侧轮搓着地打滑 → 镜头钻进后桥：整轴断开、长出齿轮箱 → 桥壳从上面切开：
//   主动小齿轮带齿圈，齿圈带着齿轮架转 → 架子里两个行星小齿轮，左右各咬一个半轴齿轮 → 直行：小齿轮不自转 → 拐弯：小齿轮自转，内侧慢、外侧快 → “差速器”。
// sum（2D）：开场那两道弧拉直成两根条：8.8 和 13.6，中线 11.2 是齿轮架；−2.4 / +2.4 → 8.8 + 13.6 = 2 × 11.2 → 后视：左轮踩在冰上空转、右轮不动。
// 颜色约定：内侧 / 左轮 = 蓝，外侧 / 右轮 = 粉红（COL.hot），齿圈 = 金，行星小齿轮 = 黄。
(() => {
  const INNER = COL.blue, OUTER = COL.hot, TIRE = '#1C1F26', STEEL = '#B9C3CF';
  const TRACK = 1.53, RM = (4.33 + 2.80) / 2, RIN = RM - TRACK / 2, ROUT = RM + TRACK / 2;
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 34, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; const s = clamp(E.back(clamp(k)), 0, 1.2); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (shot, key, S) => anchor(shot, key, S) || { x: -999, y: -999 };

  // =====================================================================================
  // 开场 / 结尾：路口掉头（Blender 镜头 moment / close）
  // =====================================================================================
  HERO.moment = S => {
    const close = S.moment === 'close', shot = close ? 'close' : 'moment';
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    render3d(shot, S);
    const la = close ? 1 : S.F(0, 0.6, 0.4), lb = close ? 1 : S.F(0, 0.72, 0.4);
    const pi = at(shot, 'inner_label', S), po = at(shot, 'outer_label', S), pc = at(shot, 'centre', S);
    popAt(pi.x, pi.y, la, () => chip('8.8 米', pi.x, pi.y, INNER, 1, 44));
    popAt(po.x, po.y, lb, () => chip('13.6 米', po.x, po.y, OUTER, 1, 52));
    const ld = close ? 0 : S.F(0, 0.8, 0.4) * (1 - S.B(1, 0.4));
    popAt(pc.x, pc.y, ld, () => chip('外侧多跑 4.8 米', pc.x, pc.y, COL.ink, 1, 44, COL.bg));
    if (!close) {
      const e = at(shot, 'engine', S), wl = at(shot, 'wheel_l', S), wr = at(shot, 'wheel_r', S);
      popAt(e.x, e.y + 90, E.out(S.W(1, '发动机', 0.4)), () => chip('同一台发动机', e.x, e.y + 90, COL.accent2, 1, 36));
      const q = S.W(1, '它们', 0.4);
      emote('what', wl.x - 40, wl.y - 70, q, { size: 80 }); emote('what', wr.x + 40, wr.y - 70, clamp(q * 1.3 - 0.3), { size: 80 });
    } else {
      const dc = at(shot, 'diff', S);
      ctx.save(); ctx.strokeStyle = COL.accent2; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(dc.x, dc.y, 58 + 10 * Math.sin(S.t * 5), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  };

  // =====================================================================================
  // axle（Blender 镜头 axle）：透视、整轴打滑、钻进齿轮箱、行星齿轮
  // =====================================================================================
  const WC = 2.6;
  function deltaAt(S, t) { const tA = S.beat(6) + 0.15, k = clamp((t - tA) / 0.9); return WC * 0.21 * E.sm(k); }   // 和 blender.py 的 delta_at 一致
  function meter(x, y, v, c, label, a) {                                      // 一根转速条：v 是相对齿轮架的倍数
    fade(a, () => {
      const H0 = 230, w = 64, h = H0 * v / 1.3;
      fillR({ x: x - w / 2 - 6, y: y - H0 - 6, w: w + 12, h: H0 + 12 }, COL.panel, 10, 0.85); strokeR({ x: x - w / 2 - 6, y: y - H0 - 6, w: w + 12, h: H0 + 12 }, COL.line, 2, 10);
      fillR({ x: x - w / 2, y: y - h, w, h }, c, 6, 0.55); strokeR({ x: x - w / 2, y: y - h, w, h }, c, 4, 6);
      line(x - w / 2 - 14, y - H0 / 1.3, x + w / 2 + 14, y - H0 / 1.3, COL.ink, 3, 0.7, [8, 6]);
      txt(label, x, y + 40, { size: 30, weight: 800, color: c, align: 'center' });
    });
  }

  HERO.axle = S => {
    render3d('axle', S);
    const A = k => at('axle', k, S);
    const zk = E.io(S.B(2, 1.5)), back = E.io(S.B(5, 1.4));
    // 第 0、1 句：整轴、两轮一样快 → 内侧打滑
    if (zk < 0.6) {
      const m = A('axle_mid');
      popAt(m.x, m.y - 40, E.out(S.F(0, 0.45, 0.4)) * (1 - zk * 2) * (1 - S.W(1, '搓着走', 0.4)), () => chip('一根整轴', m.x, m.y - 40, COL.accent2, 1, 36));
      const ma = E.out(S.W(0, '一样快', 0.5)) * (1 - E.out(S.B(2, 0.5)));
      meter(170, 1230, 1, INNER, '左轮', ma); meter(910, 1230, 1, OUTER, '右轮', ma);
      fade(ma, () => txt('一样快', 540, 1150, { size: 40, weight: 900, color: COL.ink, align: 'center' }));
      const sl = S.W(1, '搓着走', 0.4) * (1 - zk * 2), wl = A('wheel_l');
      if (sl > 0.01) {
        for (let i = 0; i < 7; i++) { const ph = (S.t * 1.6 + i / 7) % 1, x = wl.x + 20 + ph * 120 + Math.sin(i * 7) * 30, y = wl.y + 20 - ph * 60;
          ctx.fillStyle = rgba(COL.ink, 0.28 * sl * (1 - ph)); ell(x, y, 24 + ph * 40, 18 + ph * 26); }
        popAt(wl.x, wl.y - 120, sl, () => chip('打滑 · 搓着走', wl.x, wl.y - 120, COL.hot, 1, 36));
      }
    }
    // 第 2 句：断开、齿轮箱
    const dc = A('diff');
    popAt(dc.x, dc.y - 170, E.out(S.F(2, 0.25, 0.35)) * (1 - S.F(2, 0.55, 0.3)), () => chip('断开', dc.x, dc.y - 170, COL.ink, 1, 34, COL.bg));
    popAt(dc.x, dc.y - 230, E.out(S.F(2, 0.7, 0.4)) * (1 - E.out(S.B(3, 0.4))), () => chip('齿轮箱', dc.x, dc.y - 230, COL.ink, 1, 36, COL.bg));
    // 第 3 句：大齿轮、传动轴、齿轮架
    const k3 = 1 - E.out(S.B(4, 0.4)), rg = A('ring'), pn = A('pinion'), cl = A('carrier_low');
    popAt(rg.x, rg.y - 40, E.out(S.W(3, '大齿轮', 0.4)) * k3, () => chip('大齿轮', rg.x, rg.y - 40, COL.accent, 1, 36));
    popAt(pn.x, pn.y - 50, E.out(S.F(3, 0.12, 0.4)) * k3, () => chip('传动轴进来', pn.x, pn.y - 50, COL.ink, 1, 30, COL.bg));
    popAt(cl.x, cl.y + 60, E.out(S.W(3, '齿轮架', 0.4)) * k3, () => chip('齿轮架一起转', cl.x, cl.y + 60, COL.accent, 1, 30));
    // 第 4 句：两个小齿轮、左右半轴齿轮
    const k4 = 1 - E.out(S.B(5, 0.5)), st = A('spider_top'), sb = A('spider_bot'), sL = A('side_l'), sR = A('side_r');
    const a4 = E.out(S.W(4, '小齿轮', 0.4)) * k4;
    popAt(st.x + 110, st.y - 60, a4, () => chip('小齿轮', st.x + 110, st.y - 60, COL.accent2, 1, 34));
    popAt(sL.x - 90, sL.y + 110, E.out(S.W(4, '分别', 0.4)) * k4, () => chip('连左轮', sL.x - 90, sL.y + 110, INNER, 1, 30));
    popAt(sR.x + 90, sR.y + 110, E.out(S.W(4, '两边', 0.4)) * k4, () => chip('连右轮', sR.x + 90, sR.y + 110, OUTER, 1, 30));
    // 第 5–8 句：转速条、小齿轮自转、名字
    if (back > 0.05) {
      const rel = deltaAt(S, S.t) / WC, ma = E.out(S.F(5, 0.35, 0.5));
      meter(150, 1230, 1 - rel, INNER, '左轮', ma); meter(930, 1230, 1 + rel, OUTER, '右轮', ma);
      const same = E.out(S.F(5, 0.55, 0.4)) * (1 - E.out(S.B(6, 0.4)));
      popAt(W / 2, 330, same, () => chip('不自转 · 两边一样快', W / 2, 330, COL.ink, 1, 36, COL.bg));
      const turn = E.out(S.W(6, '自己转', 0.4)) * (1 - E.out(S.B(8, 0.4)));
      if (turn > 0.01) {                                                       // 小齿轮旁边一个转圈的箭头
        const sp = A('spider_top');
        ctx.save(); ctx.globalAlpha *= turn; ctx.strokeStyle = COL.accent2; ctx.lineWidth = 8; ctx.lineCap = 'round';
        const a0 = S.t * 2.2; ctx.beginPath(); ctx.arc(sp.x, sp.y, 70, a0, a0 + 4.4); ctx.stroke();
        const ex = sp.x + 70 * Math.cos(a0 + 4.4), ey = sp.y + 70 * Math.sin(a0 + 4.4), tg = a0 + 4.4 + Math.PI / 2;
        ctx.fillStyle = COL.accent2; ctx.beginPath(); ctx.moveTo(ex + Math.cos(tg) * 22, ey + Math.sin(tg) * 22); ctx.lineTo(ex + Math.cos(tg + 2.4) * 18, ey + Math.sin(tg + 2.4) * 18); ctx.lineTo(ex + Math.cos(tg - 2.4) * 18, ey + Math.sin(tg - 2.4) * 18); ctx.fill();
        ctx.restore();
        popAt(W / 2, 330, turn, () => chip('小齿轮自转了', W / 2, 330, COL.accent2, 1, 36));
      }
      const k7 = E.out(S.W(7, '外侧', 0.5)) * (1 - E.out(S.B(8, 0.3)));
      if (k7 > 0.01) {
        fade(k7, () => { arrow(220, 1120, 860, 1120, COL.ink, 6, 1, 22); });
        popAt(150, 940, k7, () => chip('少转', 150, 940, INNER, 1, 32)); popAt(930, 940, k7, () => chip('多转', 930, 940, OUTER, 1, 32));
      }
      const k8 = E.back(S.W(8, '差速器', 0.45));
      if (k8 > 0.01) popAt(dc.x, dc.y - 260, k8, () => chip('差速器', dc.x, dc.y - 260, COL.accent, 1, 64));
    }
  };

  // =====================================================================================
  // sum（2D）：两道弧拉直 → 加起来是两倍 → 冰上空转
  // =====================================================================================
  const PX = 66, X0 = 85;                                                      // 每米多少像素；条的左端
  HERO.sum = S => {
    const u = E.io(S.B(0, 1.8));                                               // 弧 → 直条
    const cx = 540, cy = 600, yIn = 540, yOut = 400, top = 1 - 0.7 * E.out(S.B(2, 0.6)), dy = 230 * (1 - E.io(S.B(2, 0.7)));
    ctx.save(); ctx.globalAlpha *= top; ctx.translate(0, dy);
    const strand = (r, y, c, lw) => {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
      const L = Math.PI * r;
      for (let i = 0; i <= 80; i++) { const s = i / 80, a = Math.PI * s, ax = cx - r * PX * Math.cos(a), ay = cy - r * PX * Math.sin(a), lx = X0 + L * PX * s, ly = y;
        const x = lerp(ax, lx, u), yy = lerp(ay, ly, u); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
      ctx.stroke(); ctx.restore();
    };
    fade(1 - u, () => { txt('掉头时后轮的两道弧', cx, cy + 60, { size: 30, weight: 700, color: COL.dim, align: 'center' }); });
    strand(RIN, yIn, INNER, 22); strand(ROUT, yOut, OUTER, 22);
    const ka = E.out(S.F(0, 0.35, 0.5));
    fade(ka, () => {
      txt('内侧 8.8 米', X0, yIn + 58, { size: 34, weight: 800, color: INNER });
      txt('外侧 13.6 米', X0, yOut - 34, { size: 34, weight: 800, color: OUTER });
    });
    // 中线：齿轮架 11.2
    const xm = X0 + 11.2 * PX, km = E.out(S.F(0, 0.5, 0.5));
    fade(km, () => {
      line(xm, yOut - 70, xm, yIn + 30, COL.accent, 5, 1, [14, 10]);
      chip('齿轮架 11.2', xm, yIn + 80, COL.accent, 1, 32);
    });
    const kd = E.out(S.W(0, '少走了', 0.5)), ke = E.out(S.W(0, '多走', 0.5));
    fade(kd, () => { const x1 = X0 + 8.8 * PX; line(x1, yIn, xm, yIn, INNER, 22, 0.3, [10, 8]); txt('−2.4', (x1 + xm) / 2, yIn - 28, { size: 36, weight: 900, color: INNER, align: 'center' }); });
    fade(ke, () => { const x1 = X0 + 13.6 * PX; fillR({ x: xm, y: yOut - 16, w: x1 - xm, h: 32 }, COL.ink, 6, 0.25); txt('+2.4', (x1 + xm) / 2, yOut + 64, { size: 36, weight: 900, color: OUTER, align: 'center' }); });
    ctx.restore();
    // 第 1 句：加起来是两倍
    const k1 = E.out(S.B(1, 0.5)) * (1 - E.out(S.B(2, 0.5)));
    ctx.save(); ctx.translate(0, dy);
    popAt(540, 740, k1, () => {
      const parts = [['8.8', INNER], [' + ', COL.ink], ['13.6', OUTER], [' = 2 × ', COL.ink], ['11.2', COL.accent]];
      segsA(parts, 540, 740, { size: 66, weight: 900, fam: F.disp, align: 'center' });
    });
    ctx.restore();
    // 第 2、3 句：后视，左轮在冰上空转
    const k2 = E.out(S.B(2, 0.6));
    if (k2 > 0.01) fade(k2, () => {
      const gy = 1250, lx = 330, rx = 750, ty = gy - 200;
      ctx.save(); ctx.translate(0, (1 - k2) * 60);
      // 车尾轮廓
      ctx.fillStyle = rgba(COL.ink, 0.12); ctx.strokeStyle = COL.ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(220, gy - 120); ctx.lineTo(220, gy - 300); ctx.quadraticCurveTo(230, gy - 350, 300, gy - 360); ctx.lineTo(400, gy - 470); ctx.lineTo(680, gy - 470); ctx.lineTo(780, gy - 360);
      ctx.quadraticCurveTo(850, gy - 350, 860, gy - 300); ctx.lineTo(860, gy - 120); ctx.closePath(); ctx.fill(); ctx.stroke();
      fillR({ x: 260, y: gy - 300, w: 100, h: 34 }, '#FF3B4E', 6); fillR({ x: 720, y: gy - 300, w: 100, h: 34 }, '#FF3B4E', 6);
      // 地面：左边一块冰
      line(90, gy, 990, gy, COL.ink, 4);
      ctx.fillStyle = 'rgba(190,235,255,0.55)'; ctx.beginPath(); ctx.ellipse(lx, gy + 8, 170, 22, 0, 0, Math.PI * 2); ctx.fill();
      // 后桥：中间的差速器
      line(lx, ty + 60, rx, ty + 60, STEEL, 16); ctx.fillStyle = '#7E8A9A'; ell(540, ty + 60, 62, 58); ctx.strokeStyle = COL.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(540, ty + 60, 62, 58, 0, 0, Math.PI * 2); ctx.stroke();
      const tireR = (x, spinv, c) => {                                       // 后视的轮胎：竖着的圆角条，胎纹往下走
        const r = { x: x - 52, y: gy - 230, w: 104, h: 230 };
        fillR(r, TIRE, 26); strokeR(r, c, 5, 26);
        ctx.save(); rr(r, 26); ctx.clip(); ctx.strokeStyle = rgba(COL.ink, 0.35); ctx.lineWidth = 6;
        for (let i = -1; i < 9; i++) { const y = r.y + ((i * 30 + spinv) % 270 + 270) % 270 - 20; ctx.beginPath(); ctx.moveTo(r.x + 10, y); ctx.lineTo(r.x + r.w - 10, y + 14); ctx.stroke(); }
        ctx.restore();
      };
      const spinL = S.t * 900 * E.out(S.F(2, 0.6, 0.4));
      tireR(lx, spinL, INNER); tireR(rx, 0, OUTER);
      const ks = E.out(S.F(2, 0.6, 0.4));
      if (ks > 0.01) {                                                         // 冰渣往后飞
        for (let i = 0; i < 10; i++) { const ph = (S.t * 2.2 + i / 10) % 1, x = lx + (h1(i) - 0.5) * 160 * ph, y = gy - 10 - Math.sin(ph * Math.PI) * 120 - h1(i + 3) * 40;
          ctx.fillStyle = rgba('#E6F7FF', ks * (1 - ph)); ell(x, y, 7, 7); }
        popAt(lx, gy - 300 - 30, ks, () => chip('空转', lx, gy - 330, INNER, 1, 36));
      }
      // 第 3 句：两边的劲一样小
      const k3 = E.out(S.B(3, 0.5));
      if (k3 > 0.01) {
        const small = (x, c) => { arrow(x, gy + 70, x, gy + 22, c, 7, 1, 18); };
        small(lx, INNER); small(rx, OUTER);
        popAt(rx, gy - 330, k3, () => chip('也只有一点点劲', rx, gy - 330, OUTER, 1, 32));
        const k4 = E.out(S.W(3, '走不动', 0.4));
        popAt(540, 720, k4, () => chip('车走不动', 540, 720, COL.hot, 1, 46));
      }
      ctx.restore();
    });
  };

  // =====================================================================================
  // 封面：Blender 渲的一张掉头到一半的白车（still "cover"），后面拖着两道弧
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box;
    posterBg('#FFC21A', '#E5482B', { x: b.x + b.w / 2, y: b.y + b.h / 2 });
    render3d('cover', null, b);
  };
})();
