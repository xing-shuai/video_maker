'use strict';
// 保温杯是怎么保温的 —— 竖屏（1080×1920）。内容画在 SAFE 里：x 70..1010，y 240..1320。
// escape：普通杯子，热量的三条路；flask：保温杯剖面，把三条路堵上；check：国标的测法 + 自己摸杯身。
(() => {
  const CX = W / 2, HOT = '#FF5A4D', WARM = '#FFC53D', COOL = '#4DA3FF', STEEL = '#A9B2C3', WCOOL = '#2B6CB0';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);

  // ---------- 杯子的剖面 ----------
  const uPath = (x0, y0, x1, y1, r) => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1 - r); ctx.arcTo(x0, y1, x0 + r, y1, r); ctx.lineTo(x1 - r, y1); ctx.arcTo(x1, y1, x1, y1 - r, r); ctx.lineTo(x1, y0); };
  // g: { x 中心, y 杯口, w, h, t 夹层总厚（0 = 单层杯）, wall 壁厚, r 圆角 }
  // o: heat 水有多热 0..1, level 水位 0..1, outerHot 外壁发烫 0..1, mirror 镜面 0..1, lid 杯盖 0..1, rim 杯口连接处高亮 0..1, gapAir 夹层里的空气 0..1
  function geo(g) {
    const x0 = g.x - g.w / 2, x1 = g.x + g.w / 2, y0 = g.y, y1 = g.y + g.h, t = g.t || 0, r = g.r || 44;
    return { x0, x1, y0, y1, t, r, ix0: x0 + t, ix1: x1 - t, iy1: y1 - t, ir: Math.max(10, r - t * 0.7), wall: g.wall || 8 };
  }
  function cup(g, o = {}, S) {
    const q = geo(g), heat = o.heat ?? 1, level = o.level ?? 0.9, t = S ? S.t : 0;
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (q.t) {                                              // 夹层
      uPath(q.x0, q.y0, q.x1, q.y1, q.r); ctx.closePath(); ctx.fillStyle = mix('#04050A', '#27324A', (o.gapAir ?? 0) * 0.8); ctx.fill();
    }
    uPath(q.ix0, q.y0, q.ix1, q.iy1, q.ir); ctx.closePath(); ctx.fillStyle = '#0B0E15'; ctx.fill();
    // 水
    ctx.save(); uPath(q.ix0, q.y0, q.ix1, q.iy1, q.ir); ctx.closePath(); ctx.clip();
    const wy = q.iy1 - (q.iy1 - q.y0) * level;
    ctx.fillStyle = mix(WCOOL, HOT, heat); ctx.globalAlpha *= 0.82; ctx.fillRect(q.ix0, wy, q.ix1 - q.ix0, q.iy1 - wy);
    ctx.globalAlpha /= 0.82;
    ctx.fillStyle = mix('#7FB4F0', WARM, heat); ctx.globalAlpha *= 0.9; ctx.fillRect(q.ix0, wy, q.ix1 - q.ix0, 6); ctx.globalAlpha /= 0.9;
    for (let i = 0; i < 14; i++) {                          // 水里的热：往上飘的亮点，越凉越少越慢
      const k = (t * (0.12 + h1(i * 3.1) * 0.2) * (0.3 + heat) + h1(i * 7.7)) % 1, x = q.ix0 + 18 + h1(i * 1.9) * (q.ix1 - q.ix0 - 36) + Math.sin(t * 1.3 + i) * 8;
      ctx.globalAlpha = 0.5 * heat * Math.sin(Math.PI * k); ctx.fillStyle = WARM; ell(x, q.iy1 - 10 - k * (q.iy1 - wy - 20), 5, 5);
    }
    ctx.restore();
    // 壁
    const oh = o.outerHot ?? 0;
    if (q.t) {
      uPath(q.ix0, q.y0, q.ix1, q.iy1, q.ir); ctx.strokeStyle = mix(STEEL, HOT, heat * 0.75); ctx.lineWidth = q.wall; ctx.stroke();
      if (o.mirror > 0) {                                   // 朝着夹层的两个面：镜面
        ctx.save(); ctx.globalAlpha *= o.mirror; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
        uPath(q.ix0 - q.wall / 2 - 2, q.y0 + 8, q.ix1 + q.wall / 2 + 2, q.iy1 + q.wall / 2 + 2, q.ir + 4); ctx.stroke();
        uPath(q.x0 + q.wall / 2 + 2, q.y0 + 8, q.x1 - q.wall / 2 - 2, q.y1 - q.wall / 2 - 2, q.r - 4); ctx.stroke();
        const span = q.iy1 - q.ir - q.y0 - 90, gy = q.y0 + 20 + ((t * 0.3) % 1) * span;   // 一段沿着镜面走的高光
        ctx.fillStyle = '#FFFFFF'; ctx.shadowColor = '#FFFFFF'; ctx.shadowBlur = 14;
        for (const x of [q.ix0 - q.wall / 2 - 5, q.ix1 + q.wall / 2 - 1, q.x0 + q.wall / 2 - 1, q.x1 - q.wall / 2 - 5]) ctx.fillRect(x, gy, 6, 70);
        ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
        ctx.restore();
      }
      const rim = o.rim ?? 0;                                // 两层只在杯口相连
      ctx.strokeStyle = mix(STEEL, WARM, rim); ctx.lineWidth = q.wall + rim * 4;
      ctx.beginPath(); ctx.moveTo(q.x0, q.y0); ctx.lineTo(q.ix0, q.y0); ctx.moveTo(q.ix1, q.y0); ctx.lineTo(q.x1, q.y0); ctx.stroke();
    }
    if (oh > 0.02) { ctx.shadowColor = HOT; ctx.shadowBlur = 34 * oh; }
    uPath(q.x0, q.y0, q.x1, q.y1, q.r); ctx.strokeStyle = mix(STEEL, HOT, oh); ctx.lineWidth = q.wall; ctx.stroke();
    ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
    const lid = o.lid ?? 0;
    if (lid > 0) {
      const lh = g.lidH || q.t * 1.7 + 30, dy = (1 - E.out(lid)) * -90;
      ctx.globalAlpha *= clamp(lid * 2);
      fillR({ x: q.ix0 + 5, y: q.y0 + dy, w: q.ix1 - q.ix0 - 10, h: 30 }, '#39425A', 6);                 // 塞进杯口的那一截
      fillR({ x: q.x0 - 10, y: q.y0 - lh + dy, w: g.w + 20, h: lh }, mix('#2B3348', HOT, (o.lidHot ?? 0) * 0.55), 16);
      strokeR({ x: q.x0 - 10, y: q.y0 - lh + dy, w: g.w + 20, h: lh }, mix('#56607A', WARM, o.lidHot ?? 0), 3, 16);
      for (let i = 1; i < 4; i++) line(q.x0 + 6, q.y0 - lh + dy + i * lh / 4, q.x1 - 6, q.y0 - lh + dy + i * lh / 4, 'rgba(255,255,255,0.07)', 2);
    }
    ctx.restore();
    return q;
  }
  // 夹层里的空气分子；suck 0→1 时被从底部抽走
  function gapAir(g, S, density, suck = 0, n = 64) {
    const q = geo(g), gw = q.t - q.wall * 2;
    for (let i = 0; i < n; i++) {
      if (h1(i * 5.3) > density) continue;
      const side = i % 5, u = h1(i * 2.7), v = h1(i * 9.1);
      let x, y;
      if (side < 2) { x = q.x0 + q.wall + v * gw; y = q.y0 + 16 + u * (q.iy1 - q.y0 - 10); }
      else if (side < 4) { x = q.ix1 + q.wall + v * gw; y = q.y0 + 16 + u * (q.iy1 - q.y0 - 10); }
      else { x = q.ix0 + u * (q.ix1 - q.ix0); y = q.iy1 + q.wall + v * gw; }
      x += Math.sin(S.t * 5 + i * 1.7) * 3; y += Math.cos(S.t * 4.3 + i * 2.3) * 3;
      const k = E.in(clamp(suck * 1.7 - h1(i * 3.9) * 0.7)), ty = q.y1 + 70;
      ctx.globalAlpha = (1 - k) * 0.85; ctx.fillStyle = '#9FB6DA';
      ell(lerp(x, g.x, E.sm(clamp(k * 1.6))), lerp(y, ty, k), 4.5, 4.5);
    }
    ctx.globalAlpha = 1;
  }
  // 一道红外线：波纹沿着前进方向走，p 是画出的比例
  function ray(x1, y1, x2, y2, p, t, color, a = 1, amp = 9, head = true) {
    if (p <= 0.02 || a <= 0.01) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, L = len * clamp(p), n = Math.max(2, Math.floor(L / 4));
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const d = i * L / n, taper = clamp(Math.min(d / 18, (L - d) / 18)), s = Math.sin(d / 34 * 6.283 - t * 9) * amp * taper;
      const x = x1 + ux * d - uy * s, y = y1 + uy * d + ux * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    if (head) { ctx.translate(x1 + ux * L, y1 + uy * L); ctx.rotate(Math.atan2(uy, ux)); tri(10, 0, -8, -10, -8, 10); }
    ctx.restore();
  }
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 36, weight: 800, bg: c, color: COL.bg, align: 'center', h: 64, rad: 12, ...o }); ctx.restore(); };

  // =====================================================================================
  // escape：普通杯子，三条路
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'escape');
  if (SC1) {
    const G = { x: CX, y: 450, w: 400, h: 540, t: 0, wall: 12, r: 54 };
    // 水温：三条路各自打开后，降得越来越快（示意，不是实测）
    const cs = SC1.cues.map(id => TL.cues[id].t0 - SC1.t0), dur = SC1.t1 - SC1.t0, N = Math.ceil(dur * 10) + 1, raw = [0];
    const open = (u, i) => (cs[i] != null ? E.sm(clamp((u - cs[i]) / 1.2)) : 0);
    for (let i = 1; i < N; i++) { const u = i / 10; raw.push(raw[i - 1] + 0.02 + 0.07 * open(u, 1) + 0.1 * open(u, 2) + 0.1 * open(u, 3) + 0.25 * open(u, 4)); }
    const kT = Math.log(1 / 0.1) / raw[N - 1], temp = u => { const f = clamp(u * 10, 0, N - 1.001), i = Math.floor(f); return Math.exp(-kT * lerp(raw[i], raw[i + 1], f - i)); };

    HERO.escape = S => {
      const T = temp(S.u), q = geo(G), k1 = S.B(1, 0.8), k2 = S.B(2, 0.8), k3 = S.B(3, 0.8), k4 = S.B(4, 0.8);
      // 杯口的热气
      for (let i = 0; i < 4; i++) {
        const x = q.x0 + 70 + i * 86, ph = S.t * 1.4 + i * 1.3;
        ctx.strokeStyle = rgba('#FFFFFF', 0.28 * T * E.out(S.B(0, 1))); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
        for (let j = 0; j <= 20; j++) { const y = q.y0 - 14 - j * 7, xx = x + Math.sin(j * 0.45 + ph) * (6 + j * 0.9); j ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }
        ctx.stroke();
      }
      // ② 对流：贴着杯壁的热空气往上跑，冷空气从下面补进来
      if (k2 > 0) {
        for (const side of [-1, 1]) {
          const ex = side < 0 ? q.x0 - 118 : q.x1 + 118, ey = q.y0 + 250, rx = 92, ry = 290;
          ctx.strokeStyle = rgba('#FFFFFF', 0.1 * k2); ctx.lineWidth = 3; ctx.setLineDash([6, 12]); ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]);
          for (let i = 0; i < 16; i++) {
            const a = (S.t * 0.75 + i / 16) * 6.283 * -side, c = Math.cos(a), s = Math.sin(a);
            const near = clamp(0.5 - c * side * 0.5), x = ex + c * rx, y = ey + s * ry;         // near = 1 贴着杯壁
            ctx.globalAlpha = k2 * (0.35 + 0.6 * near) * (side > 0 ? 1 - 0.75 * k3 : 1); ctx.fillStyle = mix(COOL, HOT, near * (0.3 + 0.7 * T));
            ell(x, y, 7 + near * 4, 7 + near * 4);
          }
          ctx.globalAlpha = 1;
        }
        arrow(q.x0 - 30, q.y0 + 330, q.x0 - 30, q.y0 + 90, mix(COOL, HOT, T), 6, k2 * 0.9, 20);
        tagP('对流', 190, 340, COOL, k2);
      }
      // ③ 辐射：红外线直接飞出去
      if (k3 > 0) {
        for (let i = 0; i < 5; i++) {
          const y = q.y0 + 90 + i * 96, ang = (-0.42 + i * 0.2), p = (S.t * 0.55 + i * 0.23) % 1, len = 250;
          ray(q.x1 + 14, y, q.x1 + 14 + Math.cos(ang) * len, y + Math.sin(ang) * len, 0.25 + p * 0.75, S.t, WARM, k3 * Math.sin(Math.PI * p) * (0.4 + 0.6 * T));
        }
        tagP('辐射', 890, 340, WARM, k3);
      }
      [[CX, q.y1 + 62, k1], [190, 340, k2], [890, 340, k3]].forEach(([x, y, done], i) => {      // 三条路：先占位，轮到了换成名字
        const a = pop(S.B(0, 0.5, 1.0 + i * 0.45)) * (1 - clamp(done * 3)); if (a <= 0) return;
        ctx.save(); ctx.translate(x, y); ctx.scale(a, a); ctx.globalAlpha *= clamp(a);
        ctx.setLineDash([8, 8]); ctx.strokeStyle = COL.dim; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 38, 0, 7); ctx.stroke(); ctx.setLineDash([]);
        txt(String(i + 1), 0, 3, { size: 40, fam: F.disp, weight: 900, color: COL.dim, align: 'center', base: 'middle' });
        ctx.restore();
      });
      cup(G, { heat: T, level: 0.86, outerHot: k1 * (0.25 + 0.75 * T) }, S);
      // ① 传导：热穿过杯壁
      if (k1 > 0) {
        for (let i = 0; i < 4; i++) for (const side of [-1, 1]) {
          const y = q.y0 + 150 + i * 100, p = (S.t * 1.1 + i * 0.27 + (side > 0 ? 0.5 : 0)) % 1, x = (side < 0 ? q.x0 : q.x1) - side * 34 + side * p * 64;
          ctx.globalAlpha = k1 * Math.sin(Math.PI * p) * (0.35 + 0.65 * T); ctx.fillStyle = '#FFFFFF'; ell(x, y, 7, 7);
        }
        ctx.globalAlpha = 1;
        const lx = CX, ly = q.y1 + 62;
        line(CX - 120, q.y1 + 6, CX - 60, ly - 28, HOT, 3, k1 * 0.8);
        tagP('传导', lx, ly, HOT, k1);
      }
      // 底部：水温曲线
      const ch = { x: 120, y: 1150, w: 840, h: 150 }, a0 = E.out(S.B(0, 0.8, 0.3));
      ctx.save(); ctx.globalAlpha *= a0;
      line(ch.x, ch.y + ch.h, ch.x + ch.w, ch.y + ch.h, COL.line, 3); line(ch.x, ch.y - 10, ch.x, ch.y + ch.h, COL.line, 3);
      txt('水温', ch.x + 16, ch.y + 2, { size: 32, weight: 700, color: COL.dim });
      txt('时间 →', ch.x + ch.w, ch.y + 2, { size: 28, color: COL.dim, align: 'right' });
      ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const n = Math.max(1, Math.floor(S.u * 10)), X = u => ch.x + u / dur * ch.w, Y = v => ch.y + ch.h - 8 - v * (ch.h - 46);
      for (let i = 0; i < n; i++) { const u0 = i / 10, u1 = Math.min(S.u, (i + 1) / 10); ctx.strokeStyle = mix(COOL, HOT, temp(u0)); ctx.beginPath(); ctx.moveTo(X(u0), Y(temp(u0))); ctx.lineTo(X(u1), Y(temp(u1))); ctx.stroke(); }
      ctx.fillStyle = COL.bg; ell(X(S.u), Y(T), 15, 15); ctx.fillStyle = mix(COOL, HOT, T); ell(X(S.u), Y(T), 10, 10);
      if (k4 > 0) tagP('凉了', Math.min(X(S.u), 880), Y(T) - 62, COOL, S.B(4, 0.6, 0.5));
      ctx.restore();
    };
  }

  // =====================================================================================
  // flask：保温杯剖面，把三条路堵上
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'flask');
  const GF = { x: CX, y: 470, w: 420, h: 700, t: 54, wall: 9, r: 64, lidH: 104 };
  if (SC2) {
    const chip = (label, x, y, blocked, appear) => {
      if (appear <= 0) return;
      ctx.save(); ctx.globalAlpha *= appear;
      const w = pill(label, x, y, { size: 38, weight: 800, align: 'center', h: 72, rad: 14, padX: 34, bg: rgba(HOT, 0.16 * (1 - blocked)), border: mix('#3A4050', HOT, 1 - blocked), lw: 3, color: mix('#8A90A0', '#F1EEE6', 1 - blocked) });
      if (blocked > 0) line(x - w / 2 + 10, y, x - w / 2 + 10 + (w - 20) * E.out(blocked), y, COL.ink, 5);
      ctx.restore();
    };
    // 夹层的放大镜：左边是内胆壁，右边是外壳壁，中间是夹层
    function lens(cx, cy, r, S, o) {
      ctx.save(); ctx.globalAlpha *= o.a;
      const q = geo(GF);
      line(q.x1 - q.t / 2, cy, cx - r, cy, WARM, 3, 0.8, [6, 8]);
      ctx.strokeStyle = WARM; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(q.x1 - q.t / 2, cy, 30, 0, 7); ctx.stroke();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip();
      ctx.fillStyle = mix('#04050A', '#27324A', o.air * 0.8); ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
      const wl = r * 0.34, gx0 = cx - r + wl, gx1 = cx + r - wl;
      ctx.fillStyle = mix(STEEL, HOT, 0.75); ctx.fillRect(cx - r, cy - r, wl, r * 2);                  // 内胆（热）
      ctx.fillStyle = mix(STEEL, HOT, o.shellHot); ctx.fillRect(gx1, cy - r, wl, r * 2);                // 外壳
      if (o.mirror > 0) { ctx.fillStyle = rgba('#FFFFFF', 0.95 * o.mirror); ctx.fillRect(gx1 - 7, cy - r, 9, r * 2); ctx.fillRect(gx0 - 2, cy - r, 7, r * 2); }
      // 分子一个传一个：亮度从左到右接力
      if (o.air > 0) for (let row = 0; row < 4; row++) for (let col = 0; col < 3; col++) {
        const i = row * 3 + col, x = gx0 + (col + 0.5) * (gx1 - gx0) / 3 + Math.sin(S.t * 9 + i * 2.1) * 5, y = cy - r * 0.66 + row * r * 0.44 + Math.cos(S.t * 8 + i * 1.3) * 5;
        const wave = Math.pow(Math.max(0, Math.sin((S.t * 1.6 - col * 0.22 - row * 0.13) * 6.283)), 3);
        ctx.globalAlpha = o.a * o.air; ctx.fillStyle = mix('#9FB6DA', HOT, wave); ell(x, y, 11 + wave * 4, 11 + wave * 4);
      }
      ctx.globalAlpha = o.a;
      // 红外线：没有镜面时穿过去，有镜面时折回来
      if (o.ray > 0) {
        const p = (S.t * 0.8) % 1, y = cy - 10;
        if (o.mirror < 0.5) ray(gx0 + 6, y, gx1 + wl * 0.6, y - 18, clamp(p * 1.25), S.t, WARM, o.ray * Math.sin(Math.PI * p), 9);
        else { ray(gx0 + 6, y - 26, gx1 - 10, y - 4, clamp(p * 2), S.t, WARM, o.ray * (p < 0.5 ? 1 : 2 - p * 2), 9, false); ray(gx1 - 10, y - 4, gx0 + 8, y + 34, clamp(p * 2 - 1), S.t, WARM, o.ray * Math.sin(Math.PI * clamp(p * 2 - 1)), 9); }
      }
      ctx.restore();
      ctx.strokeStyle = WARM; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
      txt('夹层放大', cx, cy + r + 44, { size: 30, color: COL.dim, align: 'center', weight: 600 });
      ctx.restore();
    }

    HERO.flask = S => {
      const q = geo(GF), k0 = E.out(S.B(0, 0.9)), k1 = S.B(1, 0.7), k2 = S.B(2, 2.2, 0.2), k3 = S.B(3, 0.7), k4 = S.B(4, 0.8, 0.4), k5 = S.B(5, 0.7), k6 = S.B(6, 0.8, 0.5), k7 = S.B(7, 0.8);
      const mirror = E.out(k6), air = 1 - E.sm(k2), lensA = E.out(k3) * (1 - E.sm(k7));
      // 辐射：镜面装上之前，红外线穿过夹层飞出去（左侧）
      if (k5 > 0 && mirror < 1) for (let i = 0; i < 4; i++) {
        const y = q.y0 + 150 + i * 130, p = (S.t * 0.6 + i * 0.27) % 1;
        ray(q.ix0 - 4, y, q.x0 - 190, y - 30 + i * 18, 0.2 + p * 0.8, S.t, WARM, E.out(k5) * (1 - mirror) * Math.sin(Math.PI * p));
      }
      if (S.cover) {                                          // 封面取景：杯子后面一团热光
        const g = ctx.createRadialGradient(CX, q.y0 + 330, 40, CX, q.y0 + 330, 620);
        g.addColorStop(0, rgba(HOT, 0.42)); g.addColorStop(0.55, rgba(HOT, 0.12)); g.addColorStop(1, rgba(HOT, 0));
        ctx.fillStyle = g; ctx.fillRect(0, q.y0 - 400, W, 1500);
      }
      ctx.save(); ctx.globalAlpha *= k0;
      cup(GF, { heat: 0.97, level: 0.9, lid: S.B(0, 0.9, 0.2), mirror, rim: E.out(k1) * (0.6 + 0.4 * Math.sin(S.t * 5)) * (1 - E.sm(S.B(2, 0.6))) + E.out(k7), gapAir: air, lidHot: E.out(k7) * (0.6 + 0.4 * Math.sin(S.t * 3)) }, S);
      gapAir(GF, S, 1, E.sm(k2));
      ctx.restore();
      // 镜面装上之后：红外线在内胆里折回去
      if (mirror > 0) for (let i = 0; i < 4; i++) {
        const side = i % 2 ? 1 : -1, wx = side < 0 ? q.ix0 + 12 : q.ix1 - 12, y = q.y0 + 150 + i * 118, p = (S.t * 0.6 + i * 0.27) % 1, a = mirror * (1 - 0.55 * E.sm(k7));
        ray(CX + side * 10, y, wx, y + 40, clamp(p * 2), S.t, '#FFF1B8', a * (p < 0.5 ? 1 : 2 - p * 2), 8, false);
        ray(wx, y + 40, CX + side * 10, y + 96, clamp(p * 2 - 1), S.t, '#FFF1B8', a * Math.sin(Math.PI * clamp(p * 2 - 1)), 8);
        ctx.fillStyle = rgba('#FFFFFF', a * Math.pow(Math.sin(Math.PI * clamp(p * 2 - 0.5)), 4)); ell(wx + side * 4, y + 40, 16, 16);      // 撞上镜面的闪光
      }
      // 内胆 / 外壳 / 只在杯口相连
      if (k1 > 0 && k3 <= 0.99) {
        const a = E.out(k1) * (1 - E.sm(k3));
        ctx.save(); ctx.globalAlpha *= a;
        line(q.ix0, q.y0 + 300, 250, q.y0 + 300, COL.ink, 3, 0.8); tagP('内胆', 170, q.y0 + 300, COL.ink, k1);
        line(q.x1, q.y0 + 430, 830, q.y0 + 430, COL.ink, 3, 0.8); tagP('外壳', 910, q.y0 + 430, COL.ink, S.B(1, 0.7, 0.35));
        for (const x of [q.x0 + q.t / 2, q.x1 - q.t / 2]) { ctx.strokeStyle = WARM; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, q.y0, 34 + 6 * Math.sin(S.t * 5), 0, 7); ctx.stroke(); }
        ctx.restore();
      }
      if (k2 > 0) {                                           // 真空
        const a = E.out(S.B(2, 0.6, 1.2)) * (1 - E.sm(k5));
        ctx.save(); ctx.globalAlpha *= a;
        line(q.x0 + q.t / 2, q.y0 + 520, 250, q.y0 + 520, WARM, 3, 0.9); tagP('真空', 170, q.y0 + 520, WARM, S.B(2, 0.6, 1.2));
        ctx.restore();
        if (k2 < 1) arrow(CX, q.y1 + 12, CX, q.y1 + 70, '#9FB6DA', 6, Math.sin(Math.PI * k2), 20);
      }
      // 夹层放大镜
      if (lensA > 0.01) lens(878, q.y0 + 330, 122, S, { a: lensA, air: 1 - E.sm(k4), shellHot: 0.55 * (1 - E.sm(k4)) + 0.3 * E.out(k5) * (1 - mirror), ray: E.out(k5), mirror });
      // 杯口和杯盖：剩下的缺口
      if (k7 > 0) {
        for (let i = 0; i < 5; i++) {
          const x = q.x0 + 30 + i * 90, ph = S.t * 1.1 + i * 1.7, top = q.y0 - GF.lidH - 12;
          ctx.strokeStyle = rgba(HOT, 0.5 * E.out(k7)); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
          for (let j = 0; j <= 12; j++) { const y = top - j * 6, xx = x + Math.sin(j * 0.5 + ph) * (4 + j * 0.6); j ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }
          ctx.stroke();
        }
        tagP('只剩这里漏热', CX, 290, HOT, k7, { size: 38, h: 68 });
      }
      if (S.cover) return;                                    // 封面取景：不要底部那排小标签
      // 底部：三条路的状态
      const cy = 1262;
      chip('传导', 250, cy, E.sm(k4), E.out(S.B(0, 0.5, 0.5)));
      chip('对流', 540, cy, E.sm(S.B(4, 0.8, 0.7)), E.out(S.B(0, 0.5, 0.65)));
      chip('辐射', 830, cy, E.sm(S.B(6, 0.8, 1.0)), E.out(S.B(0, 0.5, 0.8)));
    };
  }

  // =====================================================================================
  // check：国标的测法，和自己摸杯身
  // =====================================================================================
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'check');
  if (SC3) {
    const GS = { x: 250, y: 470, w: 240, h: 380, t: 32, wall: 7, r: 38, lidH: 70 };
    const GA = { x: 300, y: 600, w: 270, h: 480, t: 36, wall: 8, r: 44, lidH: 78 }, GB = { ...GA, x: 780 };
    const KC = Math.log(75 / 43) / 6, curve = h => 20 + 75 * Math.exp(-KC * h);      // 示意：95℃ 起，6 小时落在达标线上方一点

    HERO.check = S => {
      const out = 1 - E.sm(S.B(2, 0.5, -0.1)), inn = E.out(S.B(2, 0.6, 0.25));
      if (out > 0.01) {                                       // ---- 国标的测法 ----
        ctx.save(); ctx.globalAlpha *= out; ctx.translate(0, (1 - out) * -40);
        const fill = E.out(S.B(0, 1.4, 0.3)), hrs = 6 * E.io(S.B(1, Math.max(2, S.cues[1].dur - 1.2), 0.2)), T = curve(hrs);
        cup(GS, { heat: (T - 20) / 75, level: 0.9 * fill, lid: S.B(0, 0.6, 1.6), mirror: 1 }, S);
        tagP('室温 20℃', GS.x, GS.y + GS.h + 70, '#27324A', S.B(0, 0.5, 0.2), { color: COL.ink, size: 34 });
        // 时钟
        const cx = 720, cy = 610, R = 150;
        ctx.strokeStyle = COL.line; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
        ctx.strokeStyle = WARM; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, hrs / 6 * 6.283)); ctx.stroke();
        const wn = tw(String(Math.floor(hrs + 1e-6)), { size: 150, fam: F.disp, weight: 900 });
        txt(String(Math.floor(hrs + 1e-6)), cx - 34, cy + 50, { size: 150, fam: F.disp, weight: 900, align: 'center' });
        txt('小时', cx - 34 + wn / 2 + 12, cy + 48, { size: 40, weight: 800, color: COL.dim });
        // 曲线：两个端点是标准里的数字，中间是示意
        const ch = { x: 210, y: 1000, w: 720, h: 270 }, X = h => ch.x + h / 6 * ch.w, Y = v => ch.y + ch.h - (v - 20) / 80 * ch.h;
        const ax = E.out(S.B(0, 0.7, 0.5));
        ctx.save(); ctx.globalAlpha *= ax;
        line(ch.x, Y(20), ch.x + ch.w, Y(20), COL.faint, 3, 1, [8, 8]); txt('20℃', ch.x - 16, Y(20) + 11, { size: 30, color: COL.dim, align: 'right', fam: F.mono, weight: 600 });
        line(ch.x, Y(60), ch.x + ch.w, Y(60), WARM, 4, 0.9, [12, 10]); txt('60℃', ch.x - 16, Y(60) + 11, { size: 30, color: WARM, align: 'right', fam: F.mono, weight: 700 });
        txt('95℃', ch.x - 16, Y(95) + 11, { size: 30, color: HOT, align: 'right', fam: F.mono, weight: 700 });
        for (let h = 0; h <= 6; h += 2) txt(h + 'h', X(h), Y(20) + 48, { size: 28, color: COL.dim, align: 'center', fam: F.mono });
        ctx.restore();
        ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = HOT; ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const h = hrs * i / 60; i ? ctx.lineTo(X(h), Y(curve(h))) : ctx.moveTo(X(h), Y(curve(h))); }
        ctx.globalAlpha *= ax; ctx.stroke();
        ctx.fillStyle = COL.bg; ell(X(hrs), Y(T), 17, 17); ctx.fillStyle = HOT; ell(X(hrs), Y(T), 11, 11);
        tagP('达标线', X(4.6), Y(60) + 50, WARM, S.B(1, 0.5, 0.4), { size: 32, h: 56 });
        ctx.restore();
      }
      if (inn > 0.01) {                                       // ---- 自己摸杯身 ----
        ctx.save(); ctx.globalAlpha *= inn;
        const fill = E.out(S.B(2, 1.3, 0.5)), wait = S.F(2, 0.5, Math.max(1.2, S.cues[2].dur * 0.45)), k3 = S.B(3, 0.9), bad = E.sm(S.B(3, 1.2, 0.2)), leakAt = S.cues[3].dur * 0.45;
        const kb = S.B(3, 0.9, leakAt);
        // 等两三分钟
        const tx = CX, ty = 360;
        ctx.strokeStyle = COL.line; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(tx - 170, ty, 34, 0, 7); ctx.stroke();
        ctx.strokeStyle = WARM; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(tx - 170, ty, 34, -Math.PI / 2, -Math.PI / 2 + Math.max(0.001, wait * 6.283)); ctx.stroke();
        txt('等 2–3 分钟', tx - 110, ty + 16, { size: 46, weight: 800 });
        const qa = cup(GA, { heat: 0.97, level: 0.9 * fill, lid: S.B(2, 0.6, 1.5), mirror: 1 }, S);
        const qb = cup(GB, { heat: 0.97 - 0.25 * E.sm(kb), level: 0.9 * fill, lid: S.B(2, 0.6, 1.5), mirror: 1 - E.sm(kb), outerHot: E.sm(kb), gapAir: E.sm(kb) }, S);
        gapAir(GB, S, E.sm(kb), 0, 48);
        if (kb > 0) for (let i = 0; i < 3; i++) {             // 漏气的那只：热又传出来了
          const p = (S.t * 0.9 + i * 0.33) % 1, y = qb.y0 + 130 + i * 120;
          ctx.globalAlpha = inn * E.sm(kb) * Math.sin(Math.PI * p); ctx.fillStyle = HOT; ell(qb.x1 + 10 + p * 60, y, 8, 8); ell(qb.x0 - 10 - p * 60, y + 50, 8, 8);
        }
        ctx.globalAlpha = inn;
        // 手摸杯身
        const hk = E.out(S.F(2, 0.72, 0.6));
        for (const g of [GA, GB]) { const hx = g.x + 150 - 60 * hk, hy = g.y + 300; ctx.save(); ctx.globalAlpha *= hk; ctx.translate(hx, hy); ctx.rotate(-0.5); emoji('🤚', 0, 0, 130); ctx.restore(); }
        const ly = GA.y + GA.h + 84;
        if (k3 > 0) {
          ctx.save(); ctx.translate(GA.x, ly); ctx.scale(pop(k3), pop(k3)); txt('不热', 0, 0, { size: 76, weight: 900, color: COL.mint, align: 'center' }); ctx.restore();
          txt('真空还在', GA.x, ly + 62, { size: 38, weight: 600, color: COL.dim, align: 'center', alpha: E.out(S.B(3, 0.5, 0.3)) });
        }
        if (kb > 0) {
          ctx.save(); ctx.translate(GB.x, ly); ctx.scale(pop(kb), pop(kb)); txt('发热', 0, 0, { size: 76, weight: 900, color: HOT, align: 'center' }); ctx.restore();
          txt('夹层漏气了', GB.x, ly + 62, { size: 38, weight: 600, color: COL.dim, align: 'center', alpha: E.out(S.B(3, 0.5, leakAt + 0.3)) });
        }
        ctx.restore();
      }
    };
  }

  // ---------- 小动画：热量在杯子里出不去 ----------
  VIS.sealed = (r, S, k) => {
    const g = { x: r.x + r.w / 2, y: r.y + r.h * 0.26, w: r.h * 0.42, h: r.h * 0.66, t: r.h * 0.05, wall: 5, r: r.h * 0.07, lidH: r.h * 0.11 };
    ctx.save(); ctx.globalAlpha *= k;
    const q = cup(g, { heat: 0.97, level: 0.9, lid: 1, mirror: 1 }, S);
    for (let i = 0; i < 6; i++) {                             // 热量撞到内壁就折回去
      const sp = 0.25 + h1(i * 3.3) * 0.25, u = (S.t * sp + h1(i * 5.1)) % 2, v = u < 1 ? u : 2 - u, y = q.y0 + 50 + i * (q.iy1 - q.y0 - 90) / 5;
      const x = lerp(q.ix0 + 16, q.ix1 - 16, v);
      ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha = k * 0.9; ell(x, y, 7, 7);
      ctx.globalAlpha = k * 0.35; ell(x + (u < 1 ? -14 : 14), y, 5, 5);
    }
    // 外面想进来的冷，也进不来
    for (let i = 0; i < 6; i++) { const side = i % 2 ? 1 : -1, p = (S.t * 0.5 + i * 0.17) % 1, y = q.y0 + 60 + Math.floor(i / 2) * (g.h - 120) / 2; arrow((side < 0 ? q.x0 : q.x1) + side * (150 - p * 90), y, (side < 0 ? q.x0 : q.x1) + side * (110 - p * 90), y, COOL, 5, k * Math.sin(Math.PI * p) * 0.8, 14); }
    ctx.restore();
  };
})();
