'use strict';
// 手机放枕头边睡觉，有辐射吗？—— 竖屏（1080×1920），night / flat。内容画在 SAFE 里：x 70..1010，y 240..1320。
// energy：同一段基因链，X 光一份能量撞上去断了，手机电波撞上去只晃一晃；下面是“每一份的能量”刻度。
// night：床的侧面，手机这一整晚在干什么（大多在听）、越远越弱、枕头下充电热散不出去、63 项研究。
(() => {
  const CX = W / 2, HOT = '#FF6A4D', WARM = '#FFC53D', XR = '#B98CFF', WAVE = COL.accent, SKIN = '#F2C29B';
  const PIL = '#B9C4DA', PILDK = '#8592AE', BLANKET = '#3A4C7A', WOOD = '#6B4E3A', WOODDK = '#4A3527';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.globalAlpha *= clamp(k * 2); pill(s, 0, 0, { size: 34, weight: 800, bg: c, color: '#14161F', align: 'center', h: 62, rad: 14, ...o }); ctx.restore(); };

  // ---------- 一部手机（正面朝上），中心 (x, y)，宽 w ----------
  // o: lit 屏幕亮度 0..1, note 通知条 0..1, bars 信号格 0..4, rot 旋转, dark 机身颜色
  function phone(x, y, w, o = {}) {
    const h = w * 2.05, r = w * 0.16, lit = o.lit ?? 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr({ x: -w / 2 + w * 0.05, y: -h / 2 + w * 0.07, w, h }, r); ctx.fill();        // 落在枕头上的影子
    fillR({ x: w / 2 - 2, y: -h * 0.28, w: w * 0.035, h: h * 0.12 }, '#3A4258', 3);                                 // 侧键
    fillR({ x: -w / 2 - w * 0.03 + 2, y: -h * 0.3, w: w * 0.035, h: h * 0.08 }, '#3A4258', 3);
    const gb = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); gb.addColorStop(0, '#2A3142'); gb.addColorStop(0.5, '#3B4458'); gb.addColorStop(1, '#232A39');
    ctx.fillStyle = gb; rr({ x: -w / 2, y: -h / 2, w, h }, r); ctx.fill();
    strokeR({ x: -w / 2, y: -h / 2, w, h }, '#566079', Math.max(2, w * 0.012), r);
    const sx = -w / 2 + w * 0.05, sy = -h / 2 + w * 0.05, sw = w * 0.9, sh = h - w * 0.1, sr = r * 0.78;
    ctx.save(); rr({ x: sx, y: sy, w: sw, h: sh }, sr); ctx.clip();
    ctx.fillStyle = '#0B0F1A'; ctx.fillRect(sx, sy, sw, sh);
    if (lit > 0.01) {                                        // 亮起来的锁屏：晚霞壁纸 + 时间 + 一条通知
      ctx.globalAlpha *= lit;
      const g = ctx.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#1E2A5A'); g.addColorStop(0.55, '#5A3E7A'); g.addColorStop(1, '#E0805A');
      ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh);
      ctx.fillStyle = 'rgba(255,255,255,0.9)'; rr({ x: -w * 0.24, y: sy + sh * 0.16, w: w * 0.48, h: w * 0.15 }, w * 0.03); ctx.fill();      // 大号时间（只是一块）
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; rr({ x: -w * 0.16, y: sy + sh * 0.25, w: w * 0.32, h: w * 0.04 }, w * 0.02); ctx.fill();
      const nk = E.out(clamp(o.note ?? 0));
      if (nk > 0) {
        ctx.save(); ctx.globalAlpha *= nk; ctx.translate(0, (1 - nk) * -w * 0.2);
        ctx.fillStyle = 'rgba(245,245,250,0.92)'; rr({ x: sx + sw * 0.06, y: sy + sh * 0.38, w: sw * 0.88, h: w * 0.3 }, w * 0.06); ctx.fill();
        ctx.fillStyle = '#3BC46B'; rr({ x: sx + sw * 0.11, y: sy + sh * 0.38 + w * 0.06, w: w * 0.17, h: w * 0.17 }, w * 0.04); ctx.fill();
        ctx.fillStyle = '#9AA3B5'; rr({ x: sx + sw * 0.34, y: sy + sh * 0.38 + w * 0.08, w: sw * 0.42, h: w * 0.045 }, 3); ctx.fill();
        ctx.fillStyle = '#C3C9D6'; rr({ x: sx + sw * 0.34, y: sy + sh * 0.38 + w * 0.17, w: sw * 0.52, h: w * 0.04 }, 3); ctx.fill();
        ctx.restore();
      }
      if (o.bars != null) for (let i = 0; i < 4; i++) {        // 右上角的信号格
        const bh = w * (0.025 + i * 0.016), bx = sx + sw - w * 0.24 + i * w * 0.045;
        ctx.fillStyle = i < o.bars ? '#FFFFFF' : 'rgba(255,255,255,0.28)'; ctx.fillRect(bx, sy + w * 0.11 - bh, w * 0.03, bh);
      }
    }
    ctx.restore();
    ctx.fillStyle = '#0B0F1A'; rr({ x: -w * 0.12, y: sy + w * 0.035, w: w * 0.24, h: w * 0.07 }, w * 0.035); ctx.fill();      // 摄像头那条
    ctx.restore();
  }
  // 从 (x, y) 往外扩的一圈圈电波；k 整体强度，speed 每秒几圈，maxR 最远多远
  function rings(x, y, k, t, o = {}) {
    if (k <= 0.01) return;
    const n = o.n || 3, maxR = o.maxR || 420, sp = o.speed || 0.7, c = o.color || WAVE;
    const base = ctx.globalAlpha;
    ctx.save(); ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const p = ((t * sp + i / n) % 1), R = (o.r0 || 60) + p * maxR;
      ctx.globalAlpha = base * k * (1 - p) * 0.8; ctx.strokeStyle = c; ctx.lineWidth = (o.lw || 8) * (1 - p * 0.6);
      ctx.beginPath(); if (o.arc) ctx.arc(x, y, R, o.arc[0], o.arc[1]); else ctx.arc(x, y, R, 0, 7); ctx.stroke();
    }
    ctx.restore();
  }
  // 一圈只发一次：在 p (0..1) 处扩到哪
  function pulse(x, y, p, k, o = {}) {
    if (p <= 0 || p >= 1 || k <= 0) return;
    const base = ctx.globalAlpha; ctx.save(); ctx.globalAlpha = base * k * (1 - p) * 0.9; ctx.strokeStyle = o.color || WAVE; ctx.lineWidth = (o.lw || 7) * (1 - p * 0.5);
    ctx.beginPath(); if (o.arc) ctx.arc(x, y, (o.r0 || 30) + p * (o.maxR || 300), o.arc[0], o.arc[1]); else ctx.arc(x, y, (o.r0 || 30) + p * (o.maxR || 300), 0, 7); ctx.stroke(); ctx.restore();
  }

  // ---------- 一段基因链（双螺旋的侧面），竖着放，中心 (x, y)，高 h ----------
  // brk 断开 0..1, wob 晃动 0..1
  function dna(x, y, h, t, o = {}) {
    const brk = o.brk || 0, wob = o.wob || 0, amp = 62, n = 13, cut = 6.5, base = ctx.globalAlpha;
    ctx.save(); ctx.lineCap = 'round';
    const pos = (i, side) => {                               // 第 i 级、哪一条链的坐标
      const v = i / (n - 1), yy = y - h / 2 + v * h, ph = v * Math.PI * 2.2 + (side ? Math.PI : 0);
      const shake = wob * Math.sin(t * 22 + i * 1.7) * 7;
      const away = brk * (i < cut ? -1 : 1) * 46, tilt = brk * (i < cut ? -1 : 1) * (Math.abs(i - cut) * 1.5);
      return [x + Math.sin(ph) * amp + shake + tilt, yy + away, Math.cos(ph)];
    };
    for (let i = 0; i < n; i++) {                            // 横档（碱基对）
      const a = pos(i, 0), b = pos(i, 1);
      ctx.globalAlpha = base * 0.85; line(a[0], a[1], b[0], b[1], i % 2 ? '#5BC8A8' : WARM, 7);
    }
    for (const side of [0, 1]) for (const back of [true, false]) {        // 两条骨架：先画后面的，再画前面的
      ctx.strokeStyle = side ? '#7FB0FF' : '#FF8FB0'; ctx.lineWidth = 12;
      for (let i = 0; i < n - 1; i++) {
        if (brk > 0.02 && i === Math.floor(cut)) continue;
        const a = pos(i, side), b = pos(i + 1, side), z = (a[2] + b[2]) / 2;
        if ((z < 0) !== back) continue;
        ctx.globalAlpha = base * (back ? 0.5 : 1); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 侧面看的一部手机：扁扁一片，朝上的屏幕亮着时有一道光
  function slab(x, y, lit, note) {
    ctx.save();
    fillR({ x: x - 80, y: y - 12, w: 160, h: 24 }, '#3B4458', 10); strokeR({ x: x - 80, y: y - 12, w: 160, h: 24 }, '#6A7590', 3, 10);
    fillR({ x: x - 72, y: y - 14, w: 144, h: 6 }, mix('#0B0F1A', '#FFD7A8', lit), 3);
    if (lit > 0.05) { const g = ctx.createRadialGradient(x, y - 14, 4, x, y - 14, 150); g.addColorStop(0, rgba('#FFD7A8', 0.5 * lit)); g.addColorStop(1, rgba('#FFD7A8', 0)); ctx.fillStyle = g; ctx.fillRect(x - 160, y - 170, 320, 170); }
    ctx.restore();
  }
  // ---------- 床：侧面看（night 场景用） ----------
  function bedSide(S, o = {}) {
    const top = 720, win = { x: 640, y: 270, w: 300, h: 280 };
    fillR(win, '#24305A', 14); ctx.save(); rr(win, 14); ctx.clip(); ctx.fillStyle = '#F4E9C8'; ell(win.x + 200, win.y + 90, 40, 40); ctx.fillStyle = '#24305A'; ell(win.x + 218, win.y + 78, 36, 36); ctx.restore();
    strokeR(win, '#3C4870', 10, 14); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#3C4870', 6);
    fillR({ x: -20, y: top + 60, w: 860, h: 300 }, '#2A3350', 18);                 // 床垫
    fillR({ x: -20, y: top + 60, w: 860, h: 16 }, '#3C4870', 8);
    // 枕头
    ctx.save(); ctx.fillStyle = PIL; ctx.beginPath(); ctx.ellipse(250, top + 20, 220, 62, 0, 0, 7); ctx.fill();
    ctx.fillStyle = PILDK; ctx.globalAlpha *= 0.5; ctx.beginPath(); ctx.ellipse(250, top + 50, 200, 26, 0, 0, Math.PI); ctx.fill(); ctx.restore();
    // 睡着的人：头和被子
    ctx.save();
    ctx.fillStyle = '#2B2230'; ell(250, top - 52, 92, 86);                         // 后脑勺的头发
    ctx.fillStyle = SKIN; ell(310, top - 40, 70, 74);                              // 脸（侧面）
    ctx.fillStyle = '#2B2230'; ctx.beginPath(); ctx.ellipse(262, top - 88, 96, 56, -0.3, Math.PI * 0.9, Math.PI * 2.05); ctx.fill();
    ctx.strokeStyle = '#5A3F3A'; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(338, top - 44, 14, 0.2, Math.PI - 0.2); ctx.stroke();   // 闭着的眼
    ctx.fillStyle = '#E8AE86'; ell(268, top - 32, 16, 20);                         // 耳朵
    ctx.restore();
    ctx.fillStyle = BLANKET; ctx.beginPath(); ctx.moveTo(380, top + 70); ctx.bezierCurveTo(420, top - 30, 560, top - 10, 860, top + 10); ctx.lineTo(860, top + 120); ctx.lineTo(380, top + 120); ctx.fill();
    // 床头柜
    const nx = 860, ny = top - 10;
    fillR({ x: nx, y: ny, w: 230, h: 380 }, WOOD, 10); fillR({ x: nx, y: ny, w: 230, h: 22 }, '#86644B', 8);
    fillR({ x: nx + 24, y: ny + 70, w: 182, h: 110 }, WOODDK, 8); fillR({ x: nx + 100, y: ny + 118, w: 30, h: 12 }, '#C9A57E', 4);
    return { top, headX: 330, headY: top - 40, pillowY: top - 10, standX: nx + 115, standY: ny - 4 };
  }

  // =====================================================================================
  // energy：每一份的能量
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'energy');
  if (SC1) {
    // 刻度：每一份（一个光子）的能量，单位电子伏，对数刻度 1e-6 .. 1e5
    const LO = -6, HI = 5, AX = { x: 140, y: 1000, w: 820 }, LX = v => AX.x + (v - LO) / (HI - LO) * AX.w;
    const E_PHONE = Math.log10(8e-6), E_BOND = Math.log10(4), E_XRAY = Math.log10(3e4);   // 约 2 GHz；常见化学键几电子伏；诊断 X 光几十 keV
    HERO.energy = S => {
      const k0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.6), k2 = S.B(2, 0.6), k3 = S.B(3, 0.6), k4 = S.B(4, 0.6);
      const xHit = S.W(2, '打断', 0.4), pHit = S.W(3, '晃一晃', 0.4), heat = S.W(4, '热', 0.8), name = S.W(4, '非电离辐射', 0.4);
      const intro = 1 - E.sm(S.B(1, 0.8, 0.6));                     // 开头一句：手机 ↔ 基站
      const lanes = E.out(S.B(1, 0.8, 0.5));
      // ---- 开头：手机和基站之间的电波 ----
      if (intro > 0.01) {
        ctx.save(); ctx.globalAlpha *= intro * k0;
        phone(240, 720, 250, { lit: 0.8, bars: 4 });
        // 基站：铁塔 + 三块天线
        const tx = 840, ty = 380;
        ctx.strokeStyle = '#8A93AA'; ctx.lineWidth = 8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(tx - 110, 1180); ctx.lineTo(tx, ty + 40); ctx.lineTo(tx + 110, 1180); ctx.stroke();
        for (let i = 1; i < 10; i++) { const yy = ty + 40 + i * 82, hw = 110 * (yy - ty - 40) / (1180 - ty - 40); line(tx - hw, yy, tx + hw, yy, '#8A93AA', 5); }
        for (const dx of [-38, 0, 38]) fillR({ x: tx + dx - 12, y: ty, w: 24, h: 92 }, '#C9D0E0', 6);
        rings(tx, ty + 40, 0.6, S.t, { arc: [Math.PI * 0.65, Math.PI * 1.35], maxR: 260, r0: 50, lw: 6, n: 3 });
        // 两边之间：一条一直往前走的波
        ctx.strokeStyle = WAVE; ctx.lineWidth = 6; ctx.beginPath();
        for (let i = 0; i <= 120; i++) { const v = i / 120, xx = lerp(380, 760, v), yy = lerp(640, 470, v) + Math.sin(v * 18 - S.t * 6) * 22; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.globalAlpha *= E.out(S.B(0, 0.8, 0.4)); ctx.stroke();
        ctx.restore();
        tagP('无线电波', 560, 720, WAVE, E.out(S.W(0, '无线电波', 0.4)) * intro);
      }
      // ---- 两条跑道：上面 X 光，下面手机电波，终点是同一种基因链 ----
      if (lanes > 0.01) {
        ctx.save(); ctx.globalAlpha *= lanes;
        const yX = 430, yP = 700, dx0 = 220, dx1 = 690;
        // 左边的来源
        ctx.save(); ctx.globalAlpha *= E.out(k2);
        fillR({ x: 90, y: yX - 60, w: 120, h: 120 }, '#3A3F58', 18); strokeR({ x: 90, y: yX - 60, w: 120, h: 120 }, XR, 4, 18);
        ctx.fillStyle = XR; ell(150, yX, 26, 26);
        txt('X 光', 150, yX + 104, { size: 34, weight: 800, color: XR, align: 'center' });
        ctx.restore();
        phone(150, yP, 92, { lit: 0.8, bars: 3 });
        txt('手机电波', 150, yP + 140, { size: 34, weight: 800, color: WAVE, align: 'center', alpha: 1 });
        // 每一小份：沿着跑道飞的一颗颗能量包（X 光：短波、粗；手机：长波、细）
        const packet = (y, len, wl, amp, col, lw, p) => {    // p: 0..1 这一份走到哪
          const hx = lerp(dx0, dx1 + 40, p);
          ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
          for (let i = 0; i <= 60; i++) { const d = i / 60 * len, xx = hx - d, env = Math.sin(Math.PI * i / 60); i ? ctx.lineTo(xx, y + Math.sin(d / wl * 6.283 - S.t * 10) * amp * env) : ctx.moveTo(xx, y); }
          ctx.stroke(); ctx.restore();
        };
        // 第二句：电波切成一份一份
        const split = E.out(k1);
        if (split > 0.01) {
          for (let j = 0; j < 3; j++) {
            const p = ((S.t * 0.45 + j / 3) % 1) * 0.9;
            ctx.save(); ctx.globalAlpha *= split * (pHit > 0 ? 1 : 1); packet(yP, 150, 75, 22, WAVE, 6, p); ctx.restore();
          }
          if (k2 > 0) for (let j = 0; j < 2; j++) {
            const p = ((S.t * 0.45 + j / 2) % 1) * 0.9;
            ctx.save(); ctx.globalAlpha *= E.out(k2); packet(yX, 130, 16, 30, XR, 9, p); ctx.restore();
          }
        }
        // 基因链（两条跑道尽头各一段）
        const dX = clamp(xHit * 1.2), shakeP = clamp(pHit) * (1 - 0.0);
        ctx.save(); ctx.globalAlpha *= E.out(S.B(1, 0.7, 0.6));
        dna(860, yX, 220, S.t, { brk: E.out(dX) });
        dna(860, yP, 220, S.t, { wob: shakeP * (0.6 + 0.4 * Math.sin(S.t * 3)) });
        ctx.restore();
        if (dX > 0) {                                         // 断开的那一下：一团闪光
          ctx.save(); ctx.globalAlpha *= Math.sin(Math.PI * clamp(xHit * 1.6)) * 0.9; ctx.fillStyle = '#FFFFFF';
          ctx.shadowColor = XR; ctx.shadowBlur = 40; ell(860, yX, 46, 46); ctx.restore();
          tagP('断了', 680, yX - 90, HOT, xHit);
        }
        if (pHit > 0) tagP('只晃一晃', 660, yP - 100, WAVE, pHit);
        // 晃出来的一点热：链旁边几颗水分子在抖
        if (pHit > 0) for (let i = 0; i < 6; i++) {
          const ax = 760 + (i % 3) * 90 + Math.sin(S.t * 26 + i) * 5 * pHit, ay = yP + 145 + Math.floor(i / 3) * 46 + Math.cos(S.t * 23 + i * 2) * 5 * pHit;
          ctx.save(); ctx.globalAlpha *= E.out(pHit) * 0.9; ctx.fillStyle = mix('#7FB0FF', HOT, heat * 0.7); ell(ax, ay, 15, 15);
          ctx.fillStyle = '#E6ECF7'; ell(ax - 15, ay - 9, 8, 8); ell(ax + 15, ay - 9, 8, 8); ctx.restore();
        }
        if (heat > 0) tagP('一点热', 600, yP + 168, HOT, heat, { size: 30, h: 54 });
        ctx.restore();
      }
      // ---- 下半屏：每一份的能量（对数刻度） ----
      const ak = E.out(S.B(1, 0.8, 0.8));
      if (ak > 0.01) {
        ctx.save(); ctx.globalAlpha *= ak;
        txt('每一份的能量', AX.x - 40, 950, { size: 34, weight: 800, color: COL.dim });
        line(AX.x, AX.y + 190, AX.x + AX.w, AX.y + 190, COL.line, 3);
        for (let v = LO; v <= HI; v++) line(LX(v), AX.y + 180, LX(v), AX.y + 200, COL.line, 3);
        // 门槛：打断化学键要的那一份
        const bx = LX(E_BOND), thk = E.out(S.B(2, 0.6, 0.6));
        line(bx, AX.y - 10, bx, AX.y + 200, WARM, 5, 0.95 * thk, [14, 10]);
        txt('打断化学键', bx, AX.y + 236, { size: 32, weight: 800, color: WARM, align: 'center', alpha: thk });
        // 两根柱子
        const bar = (y, v, col, k, label) => {
          if (k <= 0) return;
          const w = (LX(v) - AX.x) * E.out(k);
          fillR({ x: AX.x, y: y - 26, w: Math.max(w, 10), h: 52 }, col, 12);
          txt(label, AX.x + Math.max(w, 10) + 18, y + 12, { size: 32, weight: 800, color: col, alpha: clamp(k * 2) });
        };
        bar(AX.y + 40, E_XRAY, XR, S.B(2, 0.9, 0.3), '');
        txt('X 光', AX.x + 16, AX.y + 52, { size: 30, weight: 800, color: '#14161F', alpha: clamp(S.B(2, 0.5, 0.9)) });
        bar(AX.y + 120, E_PHONE, WAVE, S.B(3, 0.7, 0.2), '手机电波');
        // 相差一百万倍还不止
        const gk = E.out(S.W(3, '一百万倍', 0.5));
        if (gk > 0) {
          const x0 = LX(E_PHONE) + 4, x1 = lerp(x0, LX(E_XRAY), gk), y = AX.y - 40;
          ctx.save(); ctx.strokeStyle = HOT; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x0, y + 14); ctx.lineTo(x0, y); ctx.lineTo(x1, y); ctx.lineTo(x1, y + 14); ctx.stroke(); ctx.restore();
          tagP('小一百万倍以上', (x0 + LX(E_XRAY)) / 2, y - 44, HOT, S.W(3, '一百万倍', 0.4, 0) * (1 - E.sm(S.B(4, 0.4))), { size: 30, h: 54 });
        }
        // 门槛左右：起名字
        if (name > 0) {
          ctx.save(); ctx.globalAlpha *= E.out(name);
          fillR({ x: AX.x - 10, y: AX.y - 6, w: bx - AX.x + 10, h: 170 }, rgba(WAVE, 0.12), 14);
          fillR({ x: bx, y: AX.y - 6, w: AX.x + AX.w - bx + 10, h: 170 }, rgba(XR, 0.12), 14);
          ctx.restore();
          tagP('非电离辐射', (AX.x + bx) / 2 - 20, AX.y + 296, WAVE, name, { size: 36, h: 66 });
          tagP('电离辐射', (bx + AX.x + AX.w) / 2 + 40, AX.y + 296, XR, S.W(4, '非电离辐射', 0.4) * 0.999, { size: 36, h: 66 });
        }
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // night：它这一整晚
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'night');
  if (SC2) {
    // 一整晚的发射：大多为零，隔一阵一个小尖（和基站打招呼），来消息 / 下载时一串高的（示意，不是实测）
    const NB = 160, act = [];
    for (let i = 0; i < NB; i++) {
      let v = 0;
      if (i % 23 === 7) v = 0.22 + h1(i) * 0.06;                // 定期“报个到”
      if (i >= 92 && i <= 99) v = 0.55 + 0.35 * h1(i * 3.1);     // 来了一串消息 / 后台下载
      if (i >= 131 && i <= 133) v = 0.4 + 0.3 * h1(i * 1.7);
      act.push(v);
    }
    HERO.night = S => {
      const k0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.6), k2 = S.B(2, 0.6), k3 = S.B(3, 0.6), k4 = S.B(4, 0.6), k5 = S.B(5, 0.6);
      const move = E.io(S.W(2, '床头柜', 1.2)), under = E.io(S.B(3, 0.9, 0.2)), study = E.out(S.B(4, 0.8));
      const bedA = 1 - study;
      // ---- 上半：床的侧面 ----
      ctx.save(); ctx.globalAlpha *= bedA;
      ctx.save(); ctx.translate(-10, 0);
      const B = bedSide(S);
      // 手机：枕头上 → 床头柜上 → 塞进枕头底下充电
      const onPillow = [560, B.pillowY - 10], onStand = [B.standX + 10, B.standY - 16];
      let px = lerp(onPillow[0], onStand[0], move), py = lerp(onPillow[1], onStand[1], move) - Math.sin(Math.PI * move) * 120;
      const ux = 230, uy = B.top + 58;
      px = lerp(px, ux, under); py = lerp(py, uy, under);
      const busy = E.out(k1) * (1 - E.sm(k2)), sig = k1 > 0 && k2 <= 0 ? 1 : 4;
      // 一整晚：每隔一阵发一圈小的；来消息时连发大的
      const beat = (S.t * 0.6) % 1;
      const ringK = (1 - under) * (0.35 + 0.65 * busy);
      if (under < 0.5) {
        pulse(px, py, beat, ringK * (1 - busy), { maxR: 260, lw: 6 });
        rings(px, py, busy * (1 - under), S.t, { maxR: 520, speed: 1.2, n: 4, lw: 9 });
      }
      if (move > 0 && under < 0.5) rings(px, py, (E.out(k2) * (1 - under)) * 0.9, S.t, { maxR: 640, speed: 0.6, n: 3, lw: 7 });
      slab(px, py, busy > 0.1 ? busy : 0.25 * Math.max(0, Math.sin(Math.PI * beat)), busy);
      // 枕头底下：充电线 + 热散不出去
      if (under > 0.01) {
        ctx.save(); ctx.globalAlpha *= under;
        ctx.strokeStyle = '#E6E8EE'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(ux - 50, uy); ctx.bezierCurveTo(ux - 160, uy + 30, ux - 120, uy + 120, ux - 230, uy + 140); ctx.stroke();
        const hk = E.out(S.B(3, 1.6, 0.6));
        const g = ctx.createRadialGradient(ux, uy, 10, ux, uy, 190); g.addColorStop(0, rgba(HOT, 0.75 * hk)); g.addColorStop(1, rgba(HOT, 0));
        ctx.fillStyle = g; ctx.fillRect(ux - 200, uy - 200, 400, 400);
        for (let i = 0; i < 7; i++) {                          // 热往上走，撞到枕头又被压回来
          const p = (S.t * 0.7 + i / 7) % 1, x = ux - 150 + i * 50, y = uy - 10 - Math.sin(Math.PI * p) * 50;
          ctx.globalAlpha = bedA * under * hk * 0.8 * Math.sin(Math.PI * p); ctx.fillStyle = WARM; ell(x, y, 8, 8);
        }
        ctx.restore();
        // 温度计
        const tx = 520, ty = 920, lvl = 0.25 + 0.65 * E.io(S.B(3, Math.max(1.5, S.cues[3].dur - 0.5), 0.5));
        fillR({ x: tx - 20, y: ty, w: 40, h: 240 }, '#2A3350', 20); strokeR({ x: tx - 20, y: ty, w: 40, h: 240 }, '#C9D0E0', 4, 20);
        ctx.fillStyle = HOT; ell(tx, ty + 262, 34, 34);
        fillR({ x: tx - 10, y: ty + 240 - 220 * lvl, w: 20, h: 220 * lvl + 20 }, HOT, 10);
        tagP('热散不出去', tx + 230, ty + 150, HOT, S.W(3, '散不出去', 0.4));
        ctx.restore();
      }
      ctx.restore();
      // 头上收到的强度：离得远就小（手机挪到床头柜上）
      if (k2 > 0 && under < 0.99) {
        const a = E.out(k2) * (1 - E.sm(under * 1.5));
        ctx.save(); ctx.globalAlpha *= a;
        const mx = 110, my = 1180, mw = 860, lv = lerp(0.85, 0.12, move);
        txt('到你头上的电波', mx, my - 30, { size: 34, weight: 800, color: COL.dim });
        fillR({ x: mx, y: my, w: mw, h: 56 }, '#2A3350', 28); fillR({ x: mx, y: my, w: mw * lv, h: 56 }, WAVE, 28);
        if (move > 0.6) tagP('弱了一大截', mx + mw * 0.55, my + 28, WAVE, S.W(2, '一大截', 0.4), { size: 30, h: 54 });
        ctx.restore();
      }
      ctx.restore();
      // ---- 下半：这一整晚的发射记录 ----
      const tl = E.out(S.B(0, 0.8, 0.3)) * (1 - E.sm(S.B(2, 0.6)));
      if (tl > 0.01) {
        ctx.save(); ctx.globalAlpha *= tl;
        const gx = 110, gy = 1250, gw = 860, gh = 200, bw = gw / NB;
        txt('它一整晚往外发', gx, gy - gh - 30, { size: 32, weight: 800, color: COL.dim });
        line(gx, gy, gx + gw, gy, COL.line, 3);
        txt('入睡', gx, gy + 42, { size: 28, color: COL.dim }); txt('天亮', gx + gw, gy + 42, { size: 28, color: COL.dim, align: 'right' });
        const shown = clamp(S.B(0, Math.max(1.5, S.cues[0].dur), 0.2) * 0.55 + k1 * 0.45) * NB;
        for (let i = 0; i < shown; i++) {
          const v = act[i], hi = i >= 92 ? 1 : 0;
          if (v <= 0) { fillR({ x: gx + i * bw, y: gy - 4, w: bw * 0.8, h: 4 }, COL.faint); continue; }
          fillR({ x: gx + i * bw, y: gy - v * gh, w: Math.max(3, bw * 0.8), h: v * gh }, hi && k1 > 0 ? HOT : WAVE, 2);
        }
        if (S.W(0, '只在听', 0.5) > 0) tagP('大多在听', gx + 200, gy - gh + 40, COL.panel, S.W(0, '只在听', 0.4), { color: COL.ink, size: 30, h: 54 });
        if (k1 > 0) tagP('来消息', gx + 96 * bw, gy - gh - 30 + 0, HOT, S.W(1, '来了消息', 0.4), { size: 30, h: 54 });
        ctx.restore();
      }
      // ---- 63 项研究 ----
      if (study > 0.01) {
        const cols = 9, rows = 7, cw = 92, ch = 100, gx = CX - cols * cw / 2, gy = 370;
        ctx.save(); ctx.globalAlpha *= study;
        txt('63 项研究', CX, 330, { size: 64, weight: 900, fam: F.disp, color: COL.ink, align: 'center' });
        for (let i = 0; i < 63; i++) {
          const c = i % cols, r = Math.floor(i / cols), x = gx + c * cw + 10, y = gy + r * ch;
          const ak = E.out(clamp(S.B(4, 0.4, 0.1 + i * 0.03)));
          if (ak <= 0) continue;
          ctx.save(); ctx.globalAlpha *= ak; ctx.translate(x + 36, y + 46); ctx.scale(0.6 + 0.4 * ak, 0.6 + 0.4 * ak);
          fillR({ x: -34, y: -44, w: 68, h: 88 }, '#DCE2EE', 8);
          for (let j = 0; j < 4; j++) fillR({ x: -24, y: -32 + j * 16, w: j === 3 ? 30 : 48, h: 6 }, '#9AA3B5', 3);
          const ok = E.out(S.W(4, '没发现', 0.3, 0) > 0 ? clamp(S.W(4, '没发现', 1.0) * 1.3 - i * 0.005) : 0);
          if (ok > 0) { ctx.strokeStyle = '#3BC46B'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-14, 20); ctx.lineTo(-2, 32 * 1); ctx.lineTo(20, 4); ctx.globalAlpha *= ok; ctx.stroke(); }
          ctx.restore();
        }
        tagP('没发现和脑瘤有关', CX, gy + rows * ch + 50, '#3BC46B', S.W(4, '没发现', 0.4), { size: 38, h: 70 });
        // 限定：早年列为“可能致癌”——证据有限，还在研究
        if (k5 > 0) {
          const y = gy + rows * ch + 160;
          tagP('早年：可能致癌', CX - 190, y, WARM, S.W(5, '可能致癌', 0.4), { size: 32, h: 58 });
          tagP('证据还不够', CX + 200, y, COL.panel, S.W(5, '证据还不够', 0.4), { size: 32, h: 58, color: COL.ink });
        }
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // moment：深夜关了灯，手机往枕头边一放，屏幕亮了一下。
  // 开场（'open'）：手从下面把手机放到枕头上，亮屏、一圈电波扩出去；结尾（'close'）：手机挪到床头柜上充电，屏幕黑着。
  // =====================================================================================
  function pillowScene() {
    // 墙和窗（右上角一扇窗，外面是月亮）
    const wg = ctx.createLinearGradient(0, 240, 0, 700); wg.addColorStop(0, '#141A2E'); wg.addColorStop(1, '#1C2440');
    ctx.fillStyle = wg; ctx.fillRect(0, 0, W, 760);
    const win = { x: 720, y: 270, w: 300, h: 300 };
    fillR(win, '#24305A', 14); ctx.save(); rr(win, 14); ctx.clip(); ctx.fillStyle = '#F4E9C8'; ell(win.x + 200, win.y + 90, 40, 40); ctx.fillStyle = '#24305A'; ell(win.x + 218, win.y + 78, 36, 36);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = 'rgba(255,255,255,0.7)'; ell(win.x + 30 + h1(i * 3) * 240, win.y + 30 + h1(i * 7) * 220, 3, 3); }
    ctx.restore(); strokeR(win, '#3C4870', 10, 14); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#3C4870', 6);
    // 床单
    ctx.fillStyle = '#2A3350'; ctx.fillRect(0, 640, W, 760);
    // 枕头：一大只，鼓鼓的，四角收进去
    ctx.save();
    const P = { x: 40, y: 600, w: 780, h: 600 };
    const pg = ctx.createLinearGradient(0, P.y, 0, P.y + P.h); pg.addColorStop(0, '#C9D2E6'); pg.addColorStop(1, '#9AA6C2');
    ctx.fillStyle = pg; ctx.beginPath();
    ctx.moveTo(P.x + 40, P.y + 30); ctx.quadraticCurveTo(P.x + P.w / 2, P.y - 30, P.x + P.w - 40, P.y + 30);
    ctx.quadraticCurveTo(P.x + P.w + 30, P.y + P.h / 2, P.x + P.w - 40, P.y + P.h - 30);
    ctx.quadraticCurveTo(P.x + P.w / 2, P.y + P.h + 30, P.x + 40, P.y + P.h - 30);
    ctx.quadraticCurveTo(P.x - 30, P.y + P.h / 2, P.x + 40, P.y + 30); ctx.fill();
    ctx.strokeStyle = 'rgba(70,82,112,0.5)'; ctx.lineWidth = 4; ctx.setLineDash([10, 10]); ctx.beginPath();
    ctx.moveTo(P.x + 70, P.y + 50); ctx.quadraticCurveTo(P.x + P.w / 2, P.y + 6, P.x + P.w - 70, P.y + 50); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(70,82,112,0.22)'; ctx.beginPath(); ctx.ellipse(P.x + 200, P.y + 260, 170, 130, -0.2, 0, 7); ctx.fill();   // 头压过的凹
    ctx.restore();
    // 床头柜（右边）
    fillR({ x: 840, y: 860, w: 260, h: 480 }, WOOD, 12); fillR({ x: 840, y: 860, w: 260, h: 26 }, '#86644B', 10);
    fillR({ x: 868, y: 940, w: 210, h: 130 }, WOODDK, 8); fillR({ x: 950, y: 996, w: 46, h: 14 }, '#C9A57E', 5);
    // 被子从下面盖上来
    ctx.fillStyle = BLANKET; ctx.beginPath(); ctx.moveTo(0, 1170); ctx.bezierCurveTo(250, 1120, 560, 1190, 860, 1150); ctx.lineTo(860, 1400); ctx.lineTo(0, 1400); ctx.fill();
    ctx.strokeStyle = '#4C619A'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 1170); ctx.bezierCurveTo(250, 1120, 560, 1190, 860, 1150); ctx.stroke();
  }
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    pillowScene();
    if (close) {
      // 手机挪到床头柜上，插着线，屏幕黑着，只有一个小小的充电灯
      ctx.save(); ctx.translate(970, 846); ctx.scale(1, 0.34); phone(0, 0, 150, { lit: 0 }); ctx.restore();
      ctx.strokeStyle = '#E6E8EE'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(900, 852); ctx.bezierCurveTo(870, 900, 880, 980, 850, 1060); ctx.stroke();
      pulse(970, 830, (S.t * 0.25) % 1, 0.35, { maxR: 160, lw: 4 });
    } else {
      const land = E.out(clamp(u / 0.9)), away = E.in(clamp((u - 1.0) / 0.7)), litK = E.out(clamp((u - 1.25) / 0.3)), buzz = clamp((u - 1.25) / 0.5);
      const px = 470, py = 900 + (1 - land) * 700, shake = buzz > 0 && buzz < 1 ? Math.sin(u * 90) * 6 * (1 - buzz) : 0;
      // 屏幕的光照在枕头上
      if (litK > 0) { const g = ctx.createRadialGradient(px, py, 60, px, py, 520); g.addColorStop(0, rgba('#9DB4FF', 0.35 * litK)); g.addColorStop(1, rgba('#9DB4FF', 0)); ctx.fillStyle = g; ctx.fillRect(0, 300, W, 1100); }
      phone(px + shake, py, 330, { lit: litK, note: clamp((u - 1.4) / 0.4), rot: -0.08 });
      // 亮屏的同时一圈圈电波扩出去
      for (let j = 0; j < 3; j++) pulse(px, py, clamp((u - 1.35 - j * 0.45) / 1.6), 1, { maxR: 560, lw: 10, r0: 120 });
      if (u > 3.0) rings(px, py, 0.55, S.t, { maxR: 520, speed: 0.5, n: 2, r0: 120, lw: 7 });
      // 你的手：把手机放下，再缩回去
      const hy = 1340 + (1 - land) * 700 + away * 700;
      if (hy < 1700) {
        ctx.save(); ctx.translate(px + 40, hy - 40); ctx.rotate(-0.1);
        fillR({ x: -82, y: 40, w: 164, h: 460 }, '#5F7FD1', 30);
        fit({ x: -170, y: -380, w: 340, h: 470 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#5F7FD1' }), 'bottom');
        ctx.restore();
      }
    }
    ctx.restore();
  };

  // ---------- 封面：枕头上一部亮着屏的手机，电波往外扩 ----------
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#3E5BD8', '#121A44', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    // 枕头
    const pg = ctx.createLinearGradient(0, -260, 0, 300); pg.addColorStop(0, '#E3E9F5'); pg.addColorStop(1, '#AAB6D0');
    const pillowPath = () => { ctx.beginPath();
      ctx.moveTo(-470, -250); ctx.quadraticCurveTo(0, -170, 470, -250); ctx.quadraticCurveTo(400, 30, 470, 310);
      ctx.quadraticCurveTo(0, 230, -470, 310); ctx.quadraticCurveTo(-400, 30, -470, -250); ctx.closePath(); };
    ctx.fillStyle = pg; pillowPath(); ctx.fill();
    ctx.strokeStyle = '#8D9AB8'; ctx.lineWidth = 6; pillowPath(); ctx.stroke();
    ctx.save(); pillowPath(); ctx.clip();
    const sh = ctx.createRadialGradient(0, 30, 60, 0, 30, 480); sh.addColorStop(0, 'rgba(120,135,170,0.35)'); sh.addColorStop(0.6, 'rgba(120,135,170,0)'); sh.addColorStop(1, 'rgba(90,100,135,0.35)');
    ctx.fillStyle = sh; ctx.fillRect(-520, -300, 1040, 660);
    ctx.strokeStyle = 'rgba(110,122,155,0.6)'; ctx.lineWidth = 4; ctx.setLineDash([12, 12]);
    ctx.beginPath(); ctx.moveTo(-420, -205); ctx.quadraticCurveTo(0, -130, 420, -205); ctx.moveTo(-420, 268); ctx.quadraticCurveTo(0, 190, 420, 268); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    pillowPath();
    ctx.save(); ctx.clip();                                   // 电波只画在枕头上，不伸出去
    for (let j = 0; j < 3; j++) { ctx.globalAlpha = 0.9 - j * 0.22; ctx.strokeStyle = '#F08A3C'; ctx.lineWidth = 14 - j * 3; ctx.beginPath(); ctx.arc(30, 30, 270 + j * 85, 0, 7); ctx.stroke(); }
    ctx.restore(); ctx.globalAlpha = 1;
    phone(30, 30, 230, { lit: 1, note: 1, rot: -0.1 });
    ctx.restore();
  };
})();
