'use strict';
// 洗衣机门胶条 —— 竖屏，cream + flat。红只画细菌，蓝只画水。
// 细菌的颗数都是示意，不是实测数量；片里的数字只有“100 多个”“约 3 万个”“上百万个”。
(() => {
  const TAU = Math.PI * 2, CX = W / 2;
  const BODY = '#FBFBFA', EDGE = '#C9C6C2', STEEL = '#AEB6BF', RUB = '#7B8590', RUBD = '#5C6570', GLASS = '#22343F', WATER = '#4C8DF0';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const fade = (a, f) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const circle = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, Math.max(0.1, r), 0, TAU); ctx.fill(); };
  const ring = (x, y, r, lw, c) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); };
  const tag = (s, x, y, c, k, size = 36) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size, weight: 800, bg: c, color: COL.on, align: 'center' }); ctx.restore(); };
  const label = (s, x, y, size = 36, color = COL.ink, align = 'center') => txt(s, x, y, { size, weight: 800, color, align, base: 'middle' });

  // ---------- 细菌：一粒胶囊，a 控制显隐 ----------
  function germ(x, y, r, t, i, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(h1(i * 4.1) * TAU + Math.sin(t * 1.5 + i) * 0.2);
    ctx.fillStyle = COL.hot; rr({ x: -r * 1.25, y: -r * 0.68, w: r * 2.5, h: r * 1.36 }, r * 0.68); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ell(-r * 0.45, -r * 0.2, r * 0.32, r * 0.16);
    ctx.restore();
  }
  function drop(x, y, r, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = WATER; ctx.beginPath(); ctx.moveTo(x, y - r * 1.5);
    ctx.bezierCurveTo(x + r * 0.5, y - r * 0.6, x + r, y - r * 0.1, x + r, y + r * 0.2); ctx.arc(x, y + r * 0.2, r, 0, Math.PI); ctx.bezierCurveTo(x - r, y - r * 0.1, x - r * 0.5, y - r * 0.6, x, y - r * 1.5); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)'; ell(x - r * 0.3, y + r * 0.1, r * 0.2, r * 0.3); ctx.restore();
  }

  // ---------- 门洞和门胶条（从正面看的一圈）：ox,oy 圆心，R 外径 ----------
  function seal(ox, oy, R, o = {}) {
    const rub = R * 0.2, t = o.t || 0;
    circle(ox, oy, R + 14, STEEL);
    circle(ox, oy, R, RUB);
    ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, R, 0, Math.PI); ctx.closePath(); ctx.clip(); circle(ox, oy, R, RUBD); ctx.restore();
    ring(ox, oy, R - rub * 0.48, 4, 'rgba(0,0,0,0.22)');         // 胶条中间的褶皱
    ring(ox, oy, R - rub * 0.56, 3, 'rgba(255,255,255,0.14)');
    circle(ox, oy, R - rub, '#3A4954');                          // 滚筒里
    ctx.save(); ctx.beginPath(); ctx.arc(ox, oy, R - rub, 0, TAU); ctx.clip();
    circle(ox, oy, R - rub * 1.5, STEEL);
    for (let i = 0; i < 26; i++) for (let j = 1; j < 5; j++) { const a = i / 26 * TAU + j * 0.12, d = (R - rub * 1.5) * j / 5; circle(ox + Math.cos(a) * d, oy + Math.sin(a) * d, 4, 'rgba(50,62,72,0.55)'); }
    ctx.restore();
    const wet = o.wet ?? 0;
    if (wet > 0) {                                                // 下半截褶皱里积的水
      ctx.save(); ctx.globalAlpha *= wet; ctx.strokeStyle = rgba(WATER, 0.9); ctx.lineWidth = rub * 0.3; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(ox, oy, R - rub * 0.48, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); ctx.restore();
    }
    const nb = o.germs || 0;
    for (let i = 0; i < 46; i++) {                                // 细菌挤在下半截的褶皱里
      const k = clamp(nb * 46 - i), a = Math.PI * (0.13 + h1(i * 2.3) * 0.74), d = R - rub * (0.2 + h1(i * 7.1) * 0.6);
      germ(ox + Math.cos(a) * d, oy + Math.sin(a) * d, R * 0.03, t, i, k);
    }
    if (o.top) for (let i = 0; i < 2; i++) germ(ox + (i ? 0.42 : -0.5) * R, oy - R * (i ? 0.77 : 0.74), R * 0.024, t, i + 60, o.top);
  }

  // ---------- 一台滚筒洗衣机（正面）：s 缩放，open 门打开 0..1，drawer 洗衣液盒拉出 0..1 ----------
  function washer(cx, cy, s, o = {}) {
    const open = o.open || 0, dr = o.drawer || 0, doorY = 70, R = 232;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    fillR({ x: -340, y: -430, w: 680, h: 860 }, BODY, 34); strokeR({ x: -340, y: -430, w: 680, h: 860 }, EDGE, 4, 34);
    line(-340, -290, 340, -290, EDGE, 4);
    fillR({ x: -300, y: -398, w: 230, h: 78 }, '#ECEBE8', 12); strokeR({ x: -300, y: -398, w: 230, h: 78 }, EDGE, 3, 12);   // 洗衣液盒
    line(-235, -372, -135, -372, EDGE, 6);
    fillR({ x: 40, y: -392, w: 150, h: 66 }, GLASS, 10); ctx.fillStyle = '#7FE0C6'; ctx.font = `700 34px ${F.mono}`; ctx.textAlign = 'center'; ctx.fillText('0:00', 115, -346);
    circle(262, -358, 42, '#E6E4E0'); ring(262, -358, 42, 4, EDGE); line(262, -358, 262, -392, RUBD, 6);
    if (dr > 0) {                                                 // 拉出来的洗衣液盒：往下多出一截
      const dh = 84 * dr;
      fillR({ x: -306, y: -326, w: 242, h: dh + 12 }, '#F4F3F0', 10); strokeR({ x: -306, y: -326, w: 242, h: dh + 12 }, EDGE, 3, 10);
      fillR({ x: -290, y: -316, w: 90, h: Math.max(4, dh - 12) }, '#DCE7F2', 6);
      fillR({ x: -180, y: -316, w: 100, h: Math.max(4, dh - 12) }, '#DCE7F2', 6);
    }
    seal(0, doorY, R, o);
    // 门：绕左边的铰链转开，转的时候横向按余弦变窄
    const c = Math.cos(open * 1.25), hx = -R - 22, ow = (R + 26);
    ctx.save(); ctx.translate(hx, doorY); ctx.scale(Math.max(0.1, c), 1); ctx.translate(ow, 0);
    if (open > 0.02) ctx.translate(-open * 8, 0);
    circle(0, 0, ow, '#E4E2DE'); ring(0, 0, ow - 3, 6, EDGE);
    circle(0, 0, ow - 44, GLASS);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, ow - 44, 0, TAU); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.beginPath(); ctx.moveTo(-160, -220); ctx.lineTo(-40, -220); ctx.lineTo(-180, 220); ctx.lineTo(-300, 220); ctx.fill(); ctx.restore();
    fillR({ x: ow - 54, y: -62, w: 40, h: 124 }, '#CFCCC7', 14);   // 门把手
    ctx.restore();
    ctx.restore();
  }

  // ---------- 生活里的那一刻：门开着，下半截胶条里有细菌；你伸手把门关上。结尾那次门一直开着，水慢慢干了 ----------
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 1120 }, '#FCE9DA', 0); fillR({ x: 0, y: 1120, w: W, h: 240 }, '#E9CDB6', 0);
    fillR({ x: 40, y: 300, w: 120, h: 300 }, '#FFFFFF', 12); fillR({ x: 56, y: 316, w: 88, h: 268 }, '#DCEBF7', 6);      // 窗
    if (close) {
      const k = E.out(clamp(u / 2.2));
      washer(CX, 790, 1.2, { open: 1, drawer: k, wet: 1 - k, germs: 0.1 * (1 - k), t: S.t });
    } else {
      // 先推近到胶条下半截，细菌一粒粒冒出来；第二句时镜头退回去，手伸进来把门关上
      const shut = E.io(S.F(1, 0.05, 0.75)), back = E.io(S.F(0, 0.72, 0.8)), near = E.io(clamp((u - 0.35) / 1.9)) * (1 - back), g = clamp((u - 0.35) / 2.1);
      const z = 1 + 1.15 * near, px = 800, py = 1090;
      ctx.save(); ctx.translate(px, py); ctx.scale(z, z); ctx.translate(-px, -py);
      washer(CX, 790, 1.2, { open: 1 - shut, wet: 1, germs: g, t: S.t });
      ctx.restore();
      const hy = lerp(1500, 860, E.out(S.F(1, 0, 0.45))), hx = lerp(40, 540, shut);
      fit({ x: hx, y: hy, w: 360, h: 540 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#4C8DF0' }), 'bottom');
    }
    ctx.restore();
  };

  // ---------- seal：同一圈胶条，上下差近 300 倍 ----------
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'seal');
  if (SC1) {
    HERO.seal = S => {
      const k0 = S.B(0, 0.5), k1 = S.B(1, 0.5), k2 = S.B(2, 0.7), k3 = S.B(3, 0.6), k4 = S.B(4, 0.7), k5 = S.B(5, 0.7);
      // ① 马桶那句：没有靠谱对比
      fade(1 - k1, () => {
        const a = pop(k0);
        ctx.save(); ctx.translate(310, 640); ctx.scale(a, a); washer(0, 0, 0.42, { t: S.t }); ctx.restore();
        ctx.save(); ctx.translate(770, 650); ctx.scale(a, a);
        fillR({ x: -130, y: -220, w: 150, h: 200 }, BODY, 18); strokeR({ x: -130, y: -220, w: 150, h: 200 }, EDGE, 4, 18);
        ctx.fillStyle = BODY; ctx.beginPath(); ctx.ellipse(40, 10, 150, 66, 0, 0, TAU); ctx.fill(); ring(0, 0, 0, 0, EDGE);
        ctx.strokeStyle = EDGE; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(40, 10, 150, 66, 0, 0, TAU); ctx.stroke();
        ctx.fillStyle = '#DCEBF7'; ctx.beginPath(); ctx.ellipse(46, 8, 104, 40, 0, 0, TAU); ctx.fill();
        fillR({ x: -40, y: 60, w: 120, h: 150 }, BODY, 18); strokeR({ x: -40, y: 60, w: 120, h: 150 }, EDGE, 4, 18);
        ctx.restore();
        label('？', CX, 650, 150, COL.dim);
        tag('没查到靠谱对比', CX, 1040, COL.accent, S.F(0, 0.45, 0.4), 46);
      });
      // ② 十台滚筒机
      fade(k1 * (1 - k2), () => {
        for (let i = 0; i < 10; i++) { const a = pop(S.B(1, 0.35, i * 0.1)), x = 200 + (i % 5) * 170, y = 520 + (i > 4 ? 300 : 0); ctx.save(); ctx.translate(x, y); ctx.scale(a, a); washer(0, 0, 0.21, { t: S.t }); ctx.restore(); }
        tag('德国 · 10 台滚筒机', CX, 1040, COL.accent, S.F(1, 0.4, 0.4), 46);
      });
      // ③ 起：一圈胶条，上下各开一个 1 平方厘米的窗
      if (k2 > 0) {
        const ox = CX, oy = 610, R = 340, wet = k4, drain = S.t;
        fade(k2, () => {
          seal(ox, oy, R, { wet, germs: k2 * (0.35 + 0.65 * k5), top: k2, t: S.t });
          // 水往下流：沿胶条两边滑下来
          if (k3 > 0) for (let i = 0; i < 6; i++) {
            const side = i % 2 ? 1 : -1, p = (S.t * 0.42 + i * 0.17) % 1, a = Math.PI * 0.5 - side * Math.PI * (0.88 - 0.78 * E.in(p));
            drop(ox + Math.cos(a) * (R - 40), oy + Math.sin(a) * (R - 40), 15, Math.sin(p * Math.PI) * k3);
          }
          if (k3 > 0) for (const side of [-1, 1]) {
            ctx.save(); ctx.globalAlpha *= k3; ctx.strokeStyle = WATER; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath();
            const r = R + 44, a0 = side < 0 ? Math.PI * 1.25 : Math.PI * 1.75 + 0, a1 = side < 0 ? Math.PI * 0.8 : Math.PI * 2.2;
            ctx.arc(ox, oy, r, a0, a1, side < 0); ctx.stroke();
            const ax = ox + Math.cos(a1) * r, ay = oy + Math.sin(a1) * r; ctx.translate(ax, ay); ctx.rotate(a1 + (side < 0 ? -Math.PI / 2 : Math.PI / 2)); ctx.fillStyle = WATER; tri(16, 0, -10, -14, -10, 14); ctx.restore();
          }
        });
        // 下面两张读数：同一个单位，1 平方厘米
        const yy = 1040, c1 = { x: 80, y: yy, w: 440, h: 270 }, c2 = { x: 560, y: yy, w: 440, h: 270 }, kc = S.F(2, 0.1, 0.5), kd = S.F(2, 0.55, 0.5);
        const reading = (c, k, title, big, color, n, tt) => fade(k, () => {
          card(c, {}); label(title, c.x + c.w / 2, c.y + 46, 34, COL.dim);
          ctx.save(); ctx.beginPath(); rr({ x: c.x + 20, y: c.y + 84, w: c.w - 40, h: 90 }, 12); ctx.clip(); fillR({ x: c.x + 20, y: c.y + 84, w: c.w - 40, h: 90 }, '#F3EDE7', 12);
          for (let i = 0; i < n; i++) germ(c.x + 34 + h1(i * 3.3) * (c.w - 68), c.y + 94 + h1(i * 5.9) * 70, 7, S.t, i + 90, clamp(k * 3 - i * 0.02));
          ctx.restore();
          label(big, c.x + c.w / 2, c.y + 222, 66, color);
        });
        reading(c1, kc, '上半截', '100 多个', COL.mint, 2);
        reading(c2, kd, '下半截', '约 3 万个', COL.hot, 150);
        fade(kc * (1 - k3), () => label('每平方厘米 · 10 台平均', CX, 1000, 32, COL.dim));
        // ④⑤ 褶皱剖面的结论
        tag('水流走了', CX, 310 + 0, COL.mint, k4 * 1, 40);
        tag('水存住了', CX, 925, WATER, k4, 40);
        // ⑥ 皮屑和污垢掉进褶皱
        if (k5 > 0) for (let i = 0; i < 12; i++) {
          const p = clamp((S.u - (S.beat(5) - S.t0) - i * 0.14) / 1.3), a = Math.PI * (0.2 + i * 0.05), d = R - 40;
          const tx = ox + Math.cos(a) * d, ty = oy + Math.sin(a) * d, sy = oy - 40;
          ctx.fillStyle = '#C9A77E'; ctx.globalAlpha = (1 - clamp((p - 0.85) * 6)) * clamp(p * 5); ell(lerp(ox + (i - 6) * 26, tx, p), lerp(sy, ty, E.in(p)), 9, 6); ctx.globalAlpha = 1;
        }
      }
    };
  }

  // ---------- cloth：无菌毛巾洗一遍 ----------
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'cloth');
  if (SC2) {
    HERO.cloth = S => {
      const k0 = S.B(0, 0.5), wash = S.F(0, 0.3, 1.6), dirty = S.F(0, 0.5, 1.4), num = S.F(0, 0.6, 0.5) , k1 = S.B(1, 0.6), safe = S.F(1, 0.4, 0.5), care = S.F(1, 0.68, 0.5);
      const ox = CX, oy = lerp(590, 460, k1), RD = lerp(310, 225, k1), sc = RD / 230, ny = lerp(1050, 760, k1);
      fade(k0, () => {
        seal(ox, oy, RD, { t: S.t });
        // 毛巾在滚筒里转
        ctx.save(); ctx.translate(ox, oy); ctx.rotate(wash * 7 + S.t * 0.6 * wash); ctx.scale(sc, sc);
        fillR({ x: -110, y: -82, w: 220, h: 164 }, '#FFFFFF', 22); strokeR({ x: -110, y: -82, w: 220, h: 164 }, COL.faint, 4, 22);
        line(-110, -50, 110, -50, '#DCEBF7', 10); line(-110, 50, 110, 50, '#DCEBF7', 10);
        for (let i = 0; i < 34; i++) germ(-96 + h1(i * 2.1) * 192, -68 + h1(i * 8.7) * 136, 7, S.t, i, clamp(dirty * 34 - i));
        ctx.restore();
      });
      tag('无菌测试毛巾', ox, oy - RD - 6, COL.mint, S.F(0, 0.28, 0.4), 40);
      fade(num, () => { label('每条上百万个', CX, ny, 76, COL.hot); label('美国 10 户的小研究', CX, ny + 82, 42, COL.ink); });
      const row = (s, y, c, k) => fade(k, () => { const r = { x: 110, y, w: 860, h: 104 }; card(r, {}); circle(r.x + 62, y + 52, 28, c); label(s, r.x + 120, y + 53, 42, COL.ink, 'left'); });
      row('没检出高致病种类', 900, COL.mint, S.F(1, 0.05, 0.5));
      row('健康的人风险很低', 1024, COL.mint, safe);
      row('免疫力很低要多上心', 1148, COL.sun, care);
    };
  }

  // ---------- 封面：一台洗衣机，下半截胶条里的细菌 ----------
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFD24A', '#FF9A3D', { x: cx, y: cy, rays: 0 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    washer(0, 0, 0.9, { open: 0.75, wet: 1, germs: 1, top: 1, t: 0.4 });
    ctx.restore();
  };
})();
