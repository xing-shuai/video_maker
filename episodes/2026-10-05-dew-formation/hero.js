'use strict';
// 露水是从哪儿来的 —— 竖屏（1080×1920），风格 ink / 画风 sketch。内容画在 SAFE 里：x 70..1010，y 240..1320。
// vapor：一立方米空气里的水汽，和“能装多少”的曲线；night：夜里的草叶散热、降到露点、结露，云和风来了又怎样。
(() => {
  const CX = W / 2, LEAF = '#4E7A3A', LEAF2 = '#7FA35E';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 36, weight: 800, bg: c, color: COL.on, align: 'center', h: 64, rad: 10, ...o }); ctx.restore(); };
  // 饱和水汽密度（克 / 立方米）：Magnus 公式
  const sat = T => 216.7 * 6.112 * Math.exp(17.62 * T / (243.12 + T)) / (T + 273.15);

  // 一滴水：r 半径
  function drop(x, y, r, a = 1) {
    if (r < 1.5 || a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = mix(COL.bg, COL.accent, 0.3); ell(x, y, r, r * 0.92);
    ctx.strokeStyle = COL.accent; ctx.lineWidth = Math.max(2.5, r * 0.16); ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.92, 0, 0, 7); ctx.stroke();
    if (r > 7) { ctx.strokeStyle = COL.panel; ctx.lineWidth = Math.max(2.5, r * 0.18); ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r * 0.55, Math.PI * 1.1, Math.PI * 1.5); ctx.stroke(); }
    ctx.restore();
  }
  // 一片草叶：二次贝塞尔 P0→P2，根部宽 w0，尖上收成 0。返回取点函数 s → {x, y, nx, ny}（法线朝上）
  function blade(P0, P1, P2, w0, color = LEAF, a = 1) {
    const at = s => {
      const u = 1 - s, x = u * u * P0[0] + 2 * u * s * P1[0] + s * s * P2[0], y = u * u * P0[1] + 2 * u * s * P1[1] + s * s * P2[1];
      let tx = 2 * u * (P1[0] - P0[0]) + 2 * s * (P2[0] - P1[0]), ty = 2 * u * (P1[1] - P0[1]) + 2 * s * (P2[1] - P1[1]);
      const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
      let nx = ty, ny = -tx; if (ny > 0) { nx = -nx; ny = -ny; }
      return { x, y, nx, ny, w: w0 * (1 - s * s) * (0.55 + 0.45 * Math.sin(Math.PI * Math.min(1, s + 0.35))) };
    };
    ctx.save(); ctx.globalAlpha *= a; ctx.lineJoin = 'round';
    const N = 28; ctx.beginPath();
    for (let i = 0; i <= N; i++) { const p = at(i / N); i ? ctx.lineTo(p.x + p.nx * p.w / 2, p.y + p.ny * p.w / 2) : ctx.moveTo(p.x + p.nx * p.w / 2, p.y + p.ny * p.w / 2); }
    for (let i = N; i >= 0; i--) { const p = at(i / N); ctx.lineTo(p.x - p.nx * p.w / 2, p.y - p.ny * p.w / 2); }
    ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 3.5; ctx.stroke();
    ctx.strokeStyle = rgba(COL.ink, 0.35); ctx.lineWidth = 2.5; ctx.beginPath();          // 叶脉
    for (let i = 1; i <= N - 2; i++) { const p = at(i / N); i > 1 ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }
    ctx.stroke(); ctx.restore();
    return at;
  }
  // 一道红外线：波纹沿着前进方向走，p 是画出的比例
  function ray(x1, y1, x2, y2, p, t, color, a = 1, amp = 10, head = true) {
    if (p <= 0.02 || a <= 0.01) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, L = len * clamp(p), n = Math.max(2, Math.floor(L / 5));
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const d = i * L / n, taper = clamp(Math.min(d / 18, (L - d) / 18)), s = Math.sin(d / 40 * 6.283 - t * 8) * amp * taper;
      const x = x1 + ux * d - uy * s, y = y1 + uy * d + ux * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    if (head) { ctx.translate(x1 + ux * L, y1 + uy * L); ctx.rotate(Math.atan2(uy, ux)); tri(13, 0, -9, -12, -9, 12); }
    ctx.restore();
  }

  // =====================================================================================
  // vapor：空气里的水汽，和能装多少
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'vapor');
  if (SC1) {
    const BOX = { x: 220, y: 330, w: 640, h: 440 }, CONTENT = sat(10), ND = 40;
    const CH = { x: 180, y: 990, w: 760, h: 280 }, X = T => CH.x + T / 25 * CH.w, Y = g => CH.y + CH.h - g / 24 * CH.h;

    HERO.vapor = S => {
      const k0 = S.B(0, 0.8), k1 = S.B(1, 1.4, 0.2), d2 = Math.max(1.5, S.cues[2].dur - 1.0), d4 = Math.max(1.2, S.cues[4].dur - 0.6);
      const T = 20 - 10 * E.io(S.B(2, d2, 0.4)) - 5 * E.io(S.B(4, d4, 0.2)), cap = sat(T), over = Math.max(0, (CONTENT - cap) / CONTENT);
      // ---- 一立方米空气 ----
      ctx.save(); ctx.globalAlpha *= E.out(k0);
      fillR(BOX, COL.panel, 0, 0.5); strokeR(BOX, COL.ink, 4, 0);
      for (const [cx, cy, sx, sy] of [[BOX.x, BOX.y, 1, 1], [BOX.x + BOX.w, BOX.y, -1, 1], [BOX.x, BOX.y + BOX.h, 1, -1], [BOX.x + BOX.w, BOX.y + BOX.h, -1, -1]]) { line(cx, cy, cx + sx * 34, cy, COL.ink, 8); line(cx, cy, cx, cy + sy * 34, COL.ink, 8); }
      txt('1 立方米空气', BOX.x, BOX.y - 24, { size: 36, weight: 700, color: COL.dim });
      ctx.restore();
      let nd = 0;
      for (let i = 0; i < ND; i++) {
        const show = E.out(S.F(0, 0.35, 0.5) > 0 ? clamp((S.t - (S.cues[0].t0 + S.cues[0].dur * 0.35) - i * 0.05) / 0.4) : 0); if (show <= 0) continue;
        const fx = BOX.x + 40 + h1(i * 2.3) * (BOX.w - 80) + Math.sin(S.t * (0.5 + h1(i * 4.1)) + i) * 22, fy = BOX.y + 40 + h1(i * 7.9) * (BOX.h - 110) + Math.cos(S.t * (0.4 + h1(i * 5.7)) + i * 2) * 22;
        const rank = (i + 0.5) / ND, k = E.sm(clamp((over - rank * 0.36) * 14));          // 装不下的那部分：最多约三分之一的点凝成水
        if (k > 0) nd++;
        const gx = BOX.x + 60 + (i * 97 % ND) / ND * (BOX.w - 120), gy = BOX.y + BOX.h - 22;
        const x = lerp(fx, gx, k), y = lerp(fy, gy, k * k);
        if (k < 1) { ctx.globalAlpha = show * (1 - k) * 0.55; ctx.fillStyle = COL.accent; ell(x, y, 10, 10); ctx.globalAlpha = 1; }
        if (k > 0) drop(x, y, 8 + 12 * k, show * k);
      }
      if (k0 > 0) { const a = S.B(0, 0.5, S.cues[0].dur * 0.55) * (1 - E.sm(S.B(2, 0.5))); if (a > 0) { ctx.save(); ctx.globalAlpha *= clamp(a); tagP('水汽', BOX.x + BOX.w - 90, BOX.y + 60, COL.accent, a); ctx.restore(); } }
      if (nd > 0) tagP('变回水', CX, BOX.y + BOX.h - 96, COL.accent, S.B(4, 0.5, d4 * 0.55));
      // ---- 读数 ----
      const ry = 890, ka = E.out(S.B(1, 0.6, 0.3));
      ctx.save(); ctx.globalAlpha *= ka;
      const tc = mix(COL.accent, COL.hot, clamp((T - 5) / 15)), ws = String(Math.round(T));
      const w1 = txt(ws, BOX.x, ry, { size: 110, fam: F.disp, weight: 900, color: tc }); txt('℃', BOX.x + w1 + 8, ry, { size: 56, weight: 800, color: tc });
      const cs = String(Math.round(cap)), wr = tw(' 克', { size: 44, weight: 800 }), wn = tw(cs, { size: 110, fam: F.disp, weight: 900 });
      txt(' 克', BOX.x + BOX.w - wr, ry, { size: 44, weight: 800 }); txt(cs, BOX.x + BOX.w - wr - wn, ry, { size: 110, fam: F.disp, weight: 900 });
      txt('最多装', BOX.x + BOX.w - wr - wn - 14, ry, { size: 40, weight: 700, color: COL.dim, align: 'right' });
      ctx.restore();
      // ---- 曲线：温度 → 能装多少 ----
      const a0 = E.out(S.B(0, 0.7, 0.4));
      ctx.save(); ctx.globalAlpha *= a0;
      line(CH.x, CH.y + CH.h, CH.x + CH.w + 20, CH.y + CH.h, COL.ink, 4); line(CH.x, CH.y - 10, CH.x, CH.y + CH.h, COL.ink, 4);
      for (const t of [0, 10, 20]) { line(X(t), CH.y + CH.h, X(t), CH.y + CH.h + 12, COL.ink, 4); txt(t + '℃', X(t), CH.y + CH.h + 48, { size: 30, color: COL.dim, align: 'center', weight: 600 }); }
      const kc = E.out(S.B(0, 0.8, S.cues[0].dur * 0.6));                               // 现有的水汽：一条横线
      line(CH.x, Y(CONTENT), CH.x + CH.w * kc, Y(CONTENT), COL.accent, 5, 1, [16, 12]);
      txt('现有的水汽', CH.x + CH.w, Y(CONTENT) + 44, { size: 32, weight: 700, color: COL.accent, align: 'right', alpha: clamp(kc * 2 - 1) });
      ctx.restore();
      if (k1 > 0) {
        ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
        const Tm = 25 * E.io(k1);
        for (let i = 0; i <= 50; i++) { const t = Tm * i / 50; i ? ctx.lineTo(X(t), Y(sat(t))) : ctx.moveTo(X(t), Y(sat(t))); }
        ctx.stroke(); ctx.restore();
        txt('最多能装', X(19.5), Y(sat(23)) + 6, { size: 32, weight: 700, align: 'right', alpha: clamp(k1 * 3 - 2) });
        if (over > 0) {                                                                  // 装不下的那一段
          ctx.save(); ctx.globalAlpha *= 0.4; ctx.fillStyle = COL.accent; ctx.beginPath(); ctx.moveTo(X(10), Y(CONTENT));
          for (let i = 0; i <= 12; i++) { const t = 10 - (10 - T) * i / 12; ctx.lineTo(X(t), Y(sat(t))); }
          ctx.lineTo(X(T), Y(CONTENT)); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        const kd = S.F(3, 0.7, 0.5);                                                     // 露点
        if (kd > 0) {
          line(X(10), Y(CONTENT), X(10), CH.y + CH.h, COL.hot, 4, clamp(kd), [10, 9]);
          ctx.strokeStyle = COL.hot; ctx.lineWidth = 5; ctx.globalAlpha = clamp(kd); ctx.beginPath(); ctx.arc(X(10), Y(CONTENT), 26 + 5 * Math.sin(S.t * 5), 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
          tagP('露点', X(10) - 92, Y(CONTENT) - 62, COL.hot, kd);
        }
        if (k1 >= 0.8) { const a = clamp((k1 - 0.8) * 5); ctx.fillStyle = COL.bg; ctx.globalAlpha = a; ell(X(T), Y(cap), 20, 20); ctx.fillStyle = tc; ell(X(T), Y(cap), 14, 14); ctx.globalAlpha = 1; }
      }
    };
  }

  // =====================================================================================
  // night：草叶的一夜
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'night');
  if (SC2) {
    const GY = 880, XD = 430, AX0 = 140, AX1 = 940, AY = 1150;
    const P0 = [150, GY + 10], P1 = [300, 380], P2 = [860, 600];
    const DROPS = [0.30, 0.38, 0.46, 0.53, 0.60, 0.67, 0.74, 0.81, 0.88, 0.95].map((s, i) => ({ s, r: [20, 30, 17, 34, 22, 28, 16, 25, 18, 13][i], d: h1(i * 3.7) * 0.45 }));
    const BACK = [[[90, GY], [60, 640], [10, 560], 20], [[430, GY], [470, 700], [600, 640], 20], [[640, GY], [650, 720], [560, 660], 18], [[800, GY], [860, 700], [990, 690], 20], [[950, GY], [960, 760], [900, 700], 16]];

    HERO.night = S => {
      const cv = !!S.cover, k0 = cv ? 1 : E.out(S.B(0, 0.9));
      const cloud = cv ? 0 : E.sm(S.B(4, 1.0)) * (1 - E.sm(S.B(5, 0.7))), wind = cv ? 0 : E.sm(S.B(5, 0.9)) * (1 - E.sm(S.B(6, 0.7))), block = Math.max(cloud, wind);
      const rad = cv ? 1 : E.sm(S.B(1, 2.0, 0.4)) * (1 - 0.82 * block);
      const xa = cv ? 560 : lerp(lerp(860, 700, E.io(S.p(S.t0 + 0.3, Math.max(2, S.beat(2) - S.t0)))), 560, E.io(S.B(3, 1.6, 0.2)));
      const xl = xa - 230 * rad, dew = cv ? 1 : clamp((XD - xl) / 90);
      // ---- 夜空：月亮、几颗星 ----
      ctx.save(); ctx.globalAlpha *= k0 * (1 - 0.7 * cloud);
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(860, 350, 62, 0, 7); ctx.stroke();
      ctx.fillStyle = rgba(COL.sun, 0.35); ell(860, 350, 58, 58);
      for (let i = 0; i < 9; i++) { const x = 110 + h1(i * 5.1) * 640, y = 280 + h1(i * 8.3) * 220, s = 7 + h1(i * 2.2) * 6, tw_ = 0.5 + 0.5 * Math.sin(S.t * (1 + h1(i)) * 2 + i * 3); line(x - s, y, x + s, y, COL.ink, 3, 0.35 + 0.5 * tw_); line(x, y - s, x, y + s, COL.ink, 3, 0.35 + 0.5 * tw_); }
      ctx.restore();
      // ---- 地面和远处的草 ----
      ctx.save(); ctx.globalAlpha *= k0;
      line(40, GY + 10, W - 40, GY + 10, COL.ink, 5);
      for (const [a, b, c, w] of BACK) { const at = blade(a, b, c, w, LEAF2, 0.85); if (dew > 0) for (const s of [0.55, 0.8]) { const p = at(s); drop(p.x + p.nx * (p.w / 2 + 6), p.y + p.ny * (p.w / 2 + 6), 9 * dew, dew); } }
      ctx.restore();
      // ---- 向夜空散热的红外线（云来了被挡回来）----
      const rk = cv ? 0.9 : E.out(S.B(1, 0.8, 0.2));
      const big = t => { const u = 1 - t; return [u * u * P0[0] + 2 * u * t * P1[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * P1[1] + t * t * P2[1]]; };
      if (rk > 0) for (let i = 0; i < 4; i++) {
        const [bx0, by0] = big(0.36 + i * 0.17), p = (S.t * 0.5 + i * 0.27) % 1, top = lerp(270, 470, cloud), x1 = bx0 + (i - 1.5) * 26;
        const a = rk * (cv ? 0.55 : 1) * (1 - 0.75 * wind);
        ray(bx0 + 6, by0 - 40, x1, top, 0.2 + 0.8 * p, S.t, COL.hot, a * Math.sin(Math.PI * p));
        if (cloud > 0.05) { const p2 = (p + 0.5) % 1; ray(x1 + 50, top + 10, bx0 + 70, by0 - 30, 0.2 + 0.8 * p2, S.t, COL.hot, cloud * 0.8 * Math.sin(Math.PI * p2)); }
      }
      // ---- 主角：一片大草叶 ----
      ctx.save(); ctx.globalAlpha *= k0;
      const cold = clamp(rad), at = blade(P0, P1, P2, 60, mix(LEAF, '#3E7C8A', cold * 0.45));
      for (const d of DROPS) {
        const g = E.out(clamp((dew - d.d) / (1 - d.d + 0.001) * 1.3)), p = at(d.s), r = d.r * g * (1 + 0.04 * Math.sin(S.t * 3 + d.s * 20));
        drop(p.x + p.nx * (p.w / 2 + r * 0.72), p.y + p.ny * (p.w / 2 + r * 0.72), r, clamp(g * 3));
      }
      if (dew > 0.9) for (let i = 0; i < 3; i++) {                                         // 水珠上的闪光
        const d = DROPS[1 + i * 3], p = at(d.s), k = Math.pow(Math.max(0, Math.sin(S.t * 2.2 + i * 2.1)), 6), x = p.x + p.nx * (p.w / 2 + d.r * 1.3) - d.r * 0.5, y = p.y + p.ny * (p.w / 2 + d.r * 1.3);
        line(x - 16 * k, y, x + 16 * k, y, COL.ink, 3, k); line(x, y - 16 * k, x, y + 16 * k, COL.ink, 3, k);
      }
      ctx.restore();
      // ---- 云 ----
      if (cloud > 0.01) {
        ctx.save(); ctx.globalAlpha *= cloud; ctx.translate((1 - cloud) * -420, 0);
        ctx.fillStyle = rgba(COL.ink, 0.5);
        for (const [x, y, rx, ry] of [[250, 400, 190, 62], [470, 370, 220, 84], [720, 400, 210, 66], [890, 385, 130, 52], [120, 395, 110, 46]]) ell(x, y, rx, ry);
        ctx.restore();
      }
      // ---- 风：把上面暖一些的空气搅下来 ----
      if (wind > 0.01) {
        ctx.save(); ctx.globalAlpha *= wind; ctx.lineCap = 'round';
        for (let i = 0; i < 5; i++) {
          const y = 440 + i * 76, ph = (S.t * 0.55 + i * 0.21) % 1, x0 = -200 + ph * (W + 300);
          ctx.strokeStyle = rgba(COL.ink, 0.55); ctx.lineWidth = 5; ctx.beginPath();
          for (let j = 0; j <= 20; j++) { const x = x0 + j * 13, yy = y + Math.sin(j * 0.45 + i) * 14; j ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
          ctx.stroke();
        }
        for (let i = 0; i < 10; i++) {                                                     // 暖空气的小团：从上面斜着落到叶子旁边
          const p = (S.t * 0.4 + h1(i * 3.3)) % 1, x = 120 + h1(i * 6.1) * 620 + p * 220, y = 300 + p * 330;
          ctx.globalAlpha = wind * 0.55 * Math.sin(Math.PI * p); ctx.fillStyle = COL.hot; ell(x, y, 12, 12);
        }
        ctx.restore();
      }
      if (cv) return;                                                                     // 封面：只要草叶和露珠
      // ---- 这一刻在说什么 ----
      const cap = (s, i, c, hold) => { const a = S.B(i, 0.5, 0.3) * (hold ? 1 : 1 - E.sm(S.B(i + 1, 0.4))); if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); tagP(s, CX, 950, c, clamp(S.B(i, 0.5, 0.3)), { size: 40, h: 72 }); ctx.restore(); } };
      cap('向夜空散热', 1, COL.hot); cap('比空气还凉', 2, COL.accent); cap('凝成水珠', 3, COL.accent);
      cap('有云：热被挡回来', 4, COL.ink); cap('有风：搅下暖空气', 5, COL.ink); cap('晴朗无风，露最重', 6, COL.accent, true);
      // ---- 下半：温度的位置（左冷右暖）----
      ctx.save(); ctx.globalAlpha *= E.out(S.B(0, 0.7, 0.4));
      line(AX0, AY, AX1, AY, COL.ink, 5); tri(AX1 + 22, AY, AX1, AY - 13, AX1, AY + 13);
      ctx.fillStyle = COL.ink; tri(AX1 + 22, AY, AX1, AY - 13, AX1, AY + 13);
      txt('冷', AX0 - 48, AY + 14, { size: 38, weight: 800, color: COL.accent }); txt('暖', AX1 + 34, AY + 14, { size: 38, weight: 800, color: COL.hot });
      const kd = S.F(0, 0.5, 0.5);
      if (kd > 0) { line(XD, AY - 110 * clamp(kd), XD, AY + 110 * clamp(kd), COL.hot, 5, 1, [12, 10]); tagP('露点', XD, AY - 142, COL.hot, kd, { size: 34, h: 58 }); }
      if (xl < XD) line(xl, AY, XD, AY, COL.accent, 13, 0.85);
      // 气温（轴上方）
      ctx.fillStyle = COL.ink; tri(xa, AY - 8, xa - 16, AY - 36, xa + 16, AY - 36);
      pill('气温', xa, AY - 68, { size: 34, weight: 800, bg: COL.ink, color: COL.on, align: 'center', h: 58, rad: 10 });
      // 草叶（轴下方）
      const lc = xl < XD ? COL.accent : LEAF, la = E.out(S.F(0, 0.75, 0.5));
      ctx.globalAlpha *= la; ctx.fillStyle = lc; tri(xl, AY + 8, xl - 16, AY + 36, xl + 16, AY + 36);
      pill('草叶', xl, AY + 68, { size: 34, weight: 800, bg: lc, color: COL.on, align: 'center', h: 58, rad: 10 });
      ctx.restore();
    };
  }

  // ---------- 小动画 ----------
  const mini = (r, S, k, kind) => {
    ctx.save(); ctx.globalAlpha *= k;
    const P0 = [r.x + r.w * 0.08, r.y + r.h * 0.92], P1 = [r.x + r.w * 0.3, r.y + r.h * 0.2], P2 = [r.x + r.w * 0.94, r.y + r.h * 0.5], m = Math.min(r.w, r.h);
    const at = blade(P0, P1, P2, m * 0.13, kind === 'frost' ? mix(LEAF, '#8FB3BF', 0.5) : LEAF), u = (S.t % 4) / 4, g = E.out(clamp(u * 1.6)) * (1 - E.sm(clamp((u - 0.9) * 10)));
    [0.4, 0.55, 0.7, 0.85].forEach((s, i) => {
      const p = at(s), gi = clamp(g * 1.4 - i * 0.12);
      if (kind === 'frost') {                                                             // 冰晶：六角的小枝
        const R = m * 0.085 * gi, x = p.x + p.nx * (p.w / 2 + R * 0.9), y = p.y + p.ny * (p.w / 2 + R * 0.9);
        for (let j = 0; j < 3; j++) { const a = j * Math.PI / 3 + i; line(x - Math.cos(a) * R, y - Math.sin(a) * R, x + Math.cos(a) * R, y + Math.sin(a) * R, COL.accent, Math.max(3, m * 0.014), gi); }
      } else { const R = m * (0.05 + 0.02 * (i % 2)) * gi; drop(p.x + p.nx * (p.w / 2 + R * 0.72), p.y + p.ny * (p.w / 2 + R * 0.72), R, clamp(gi * 3)); }
    });
    ctx.restore();
  };
  VIS.dew = (r, S, k) => mini(r, S, k, 'dew');
  VIS.frost = (r, S, k) => mini(r, S, k, 'frost');
  // 空气里看不见的水汽，在草叶上聚成一滴
  VIS.appear = (r, S, k) => {
    ctx.save(); ctx.globalAlpha *= k;
    const m = Math.min(r.w, r.h), P0 = [r.x + r.w * 0.16, r.y + r.h * 0.96], P1 = [r.x + r.w * 0.32, r.y + r.h * 0.34], P2 = [r.x + r.w * 0.88, r.y + r.h * 0.6];
    const at = blade(P0, P1, P2, m * 0.11), p = at(0.6), u = (S.t % 4.5) / 4.5, g = E.sm(clamp((u - 0.15) / 0.55)), R = m * 0.11 * g;
    const tx = p.x + p.nx * (p.w / 2 + m * 0.08), ty = p.y + p.ny * (p.w / 2 + m * 0.08);
    for (let i = 0; i < 16; i++) {
      const sx = r.x + r.w * (0.08 + h1(i * 2.9) * 0.84), sy = r.y + r.h * (0.04 + h1(i * 6.3) * 0.5), ki = E.sm(clamp((u - 0.1 - h1(i * 4.7) * 0.3) / 0.35));
      ctx.globalAlpha = k * 0.55 * (1 - ki) * clamp(u * 8); ctx.fillStyle = COL.accent; ell(lerp(sx, tx, ki) + Math.sin(S.t * 2 + i) * 6 * (1 - ki), lerp(sy, ty, ki), m * 0.022, m * 0.022);
    }
    ctx.globalAlpha = k * (1 - E.sm(clamp((u - 0.92) * 12)));
    drop(tx, ty, R, 1);
    ctx.restore();
  };
})();
