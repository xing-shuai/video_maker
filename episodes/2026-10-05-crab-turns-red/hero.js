'use strict';
// 螃蟹煮熟了为什么变红：shell（色素被蛋白质抱住）/ boil（一加热就松手）/ stay（为什么变不回去）
// 风格 notebook + 画风 pen：实心色块会自动得到马克笔填色和两遍钢笔描边，所以这里只管填色，不自己描边。
(() => {
  const RAW = '#5F8296', RED = () => COL.accent, PROT = () => COL.sun;
  const hexMix = (a, b, t) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = sh => Math.round(lerp((x >> sh) & 255, (y >> sh) & 255, t)); return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1); };
  const shade = k => hexMix(RAW, RED(), clamp(k));
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  // 一条腿 / 一截钳臂：有粗细的一段
  function limb(x1, y1, x2, y2, w, c) {
    const a = Math.atan2(y2 - y1, x2 - x1), nx = Math.sin(a) * w / 2, ny = -Math.cos(a) * w / 2;
    fillPath(c, () => { ctx.moveTo(x1 + nx, y1 + ny); ctx.lineTo(x2 + nx * 0.6, y2 + ny * 0.6); ctx.lineTo(x2 - nx * 0.6, y2 - ny * 0.6); ctx.lineTo(x1 - nx, y1 - ny); });
  }
  // 俯视的螃蟹：k = 0 青灰，1 橙红；wave 让腿和钳子轻轻动
  function crab(x, y, s, k, wave = 0) {
    const c = shade(k), c2 = hexMix(c, '#000000', 0.18);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (const sg of [-1, 1]) {
      for (let i = 0; i < 4; i++) {           // 八条腿
        const a = 0.25 + i * 0.36 + Math.sin(wave + i * 1.3 + sg) * 0.05, kx = sg * (150 + 46 * Math.cos(a)), ky = 6 + i * 26;
        limb(sg * 118, -4 + i * 20, kx + sg * 40, ky - 26, 20, c2); limb(kx + sg * 40, ky - 26, kx + sg * (72 - i * 8), ky + 46 + i * 8, 14, c2);
      }
      const w = Math.sin(wave * 1.3 + sg) * 0.08;   // 钳子
      limb(sg * 96, -66, sg * 178, -128 - w * 60, 30, c2);
      ctx.save(); ctx.translate(sg * 190, -150 - w * 60); ctx.rotate(sg * (-0.5 + w));
      fillPath(c, () => { ctx.ellipse(0, 0, 54, 34, 0, 0, 7); });
      fillPath(c2, () => { ctx.moveTo(sg * 20, -14); ctx.lineTo(sg * 92, -30); ctx.lineTo(sg * 40, 4); });
      ctx.restore();
      fillPath('#23262D', () => { ctx.arc(sg * 34, -98, 9, 0, 7); });   // 眼睛
    }
    fillPath(c, () => { ctx.moveTo(-150, -30); ctx.quadraticCurveTo(-120, -100, 0, -96); ctx.quadraticCurveTo(120, -100, 150, -30); ctx.quadraticCurveTo(140, 70, 0, 84); ctx.quadraticCurveTo(-140, 70, -150, -30); });
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = c2; ctx.lineWidth = 6; ctx.lineCap = 'round';      // 壳上的纹路
    ctx.beginPath(); ctx.moveTo(-60, -20); ctx.quadraticCurveTo(0, 10, 60, -20); ctx.moveTo(-40, 30); ctx.quadraticCurveTo(0, 46, 40, 30); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  // 虾青素：一条长链，两头各一个环。flat = 1 时被压平；k = 0 橙红，1 青蓝
  function pigment(x, y, len, flat, k, rot = 0, a = 1) {
    const c = mix(COL.accent, '#3E78A8', clamp(k)), n = 9, amp = 22 * (1 - flat);
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = c; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i <= n; i++) { const px = -len / 2 + 36 + (len - 72) * i / n, py = (i % 2 ? -1 : 1) * amp; ctx[i ? 'lineTo' : 'moveTo'](px, py); }
    ctx.stroke();
    for (const sg of [-1, 1]) fillPath(c, () => { for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; ctx[i ? 'lineTo' : 'moveTo'](sg * (len / 2 - 6) + 34 * Math.cos(t), 34 * Math.sin(t) * (1 - 0.35 * flat)); } });
    ctx.restore();
  }
  // 蛋白质：上下两瓣把色素夹在中间。grip 1 = 抱紧，0 = 张开；melt 0→1 = 受热散成一团乱线
  function protein(x, y, w, grip, melt = 0, a = 1) {
    const d = lerp(140, 58, grip);
    ctx.save(); ctx.translate(x, y);
    if (melt < 1) {
      ctx.save(); ctx.globalAlpha *= a * (1 - melt);
      for (const sg of [-1, 1]) fillPath(PROT(), () => { ctx.ellipse(0, sg * d, w / 2, 46, sg * 0.04 * (1 - grip), 0, 7); });
      for (const sg of [-1, 1]) for (const e of [-1, 1]) fillPath(PROT(), () => { ctx.ellipse(e * w * 0.36, sg * (d - 34 * grip), 36, 30, 0, 0, 7); });      // 四个“手指”
      ctx.restore();
    }
    if (melt > 0) {                           // 散开的肽链
      ctx.save(); ctx.globalAlpha *= a * melt; ctx.strokeStyle = PROT(); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const sg of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 26; i++) { const u = i / 26, px = (u - 0.5) * w * (1 + 0.25 * melt), py = sg * (d + 30 * melt) + Math.sin(u * 17 + sg) * 30 * melt + Math.sin(u * 7 + G.t * 2 + sg) * 10; ctx[i ? 'lineTo' : 'moveTo'](px, py); } ctx.stroke(); }
      ctx.restore();
    }
    ctx.restore();
  }
  const chip = (s, x, y, c, a = 1, size = 34) => pill(s, x, y, { size, weight: 800, bg: rgba(COL.sun, 0.55), border: COL.ink, lw: 2.5, color: c || COL.ink, align: 'center', h: size * 1.75, rad: 4, padX: size * 0.6, alpha: a });
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c, align, alpha: a });
  const PANEL = { x: 80, y: 770, w: 920, h: 520 };
  const zoomLines = (cx, cy, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = COL.ink; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.beginPath(); ctx.moveTo(cx - 30, cy + 26); ctx.lineTo(PANEL.x + 8, PANEL.y); ctx.moveTo(cx + 30, cy + 26); ctx.lineTo(PANEL.x + PANEL.w - 8, PANEL.y); ctx.stroke(); ctx.setLineDash([]); ctx.beginPath(); ctx.arc(cx, cy, 40, 0, 7); ctx.stroke(); ctx.restore(); };

  // ======================================================================================= shell：红色被藏起来了
  HERO.shell = S => {
    const k0 = E.out(S.B(0, 0.7)), k0b = E.out(S.F(0, 0.5, 0.6)), k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.7)), k3 = E.io(S.B(3, 1.1)), k4 = E.io(S.B(4, 1.3)), k5 = E.out(S.B(5, 0.7));
    crab(540, 520, 1.1, 0, S.t * 2);
    zoomLines(560, 520, k0b);
    // 吃进去的：藻类和小生物
    if (k2 > 0 && k3 < 1) {
      ctx.save(); ctx.globalAlpha *= k2 * (1 - k3);
      for (let i = 0; i < 9; i++) { const u = (S.t * 0.22 + i / 9) % 1, x = lerp(1000, 640, u), y = lerp(300, 440, u) + Math.sin(u * 5 + i) * 22 + i % 3 * 14; ctx.save(); ctx.globalAlpha *= Math.sin(u * 3.14); fillPath(i % 2 ? COL.mint : COL.accent, () => { ctx.arc(x, y, 12, 0, 7); }); ctx.restore(); }
      note('吃进去的', 900, 262, COL.dim, 1, 32);
      ctx.restore();
    }
    // 放大看
    ctx.save(); ctx.globalAlpha *= k0b; card(PANEL, {}); ctx.restore();
    if (k0b > 0) {
      const cx = PANEL.x + PANEL.w / 2, cy = PANEL.y + PANEL.h / 2 + 10;
      if (k5 < 1 || true) {
        const many = k5;                         // 最后一句：满屏都是被抱住的
        if (many > 0) for (let i = 0; i < 6; i++) { const x = PANEL.x + 170 + (i % 3) * 290, y = PANEL.y + 150 + Math.floor(i / 3) * 230; ctx.save(); ctx.translate(x, y); ctx.scale(0.5, 0.5); ctx.globalAlpha *= many; protein(0, 0, 420, 1); pigment(0, 0, 420, 1, 1); ctx.restore(); }
        ctx.save(); ctx.globalAlpha *= k0b * (1 - many);
        if (k3 > 0) protein(cx, cy, 460, k3);
        pigment(cx, cy, 460, k4, k4, 0);
        ctx.restore();
      }
      note('虾青素', cx, PANEL.y + 78, COL.ink, k0b * (1 - k3), 46);
      if (k1 > 0) { ctx.save(); ctx.globalAlpha *= k1 * (1 - k3); fillPath(COL.accent, () => { ctx.arc(cx + 190, PANEL.y + PANEL.h - 76, 30, 0, 7); }); note('本色：橙红', cx + 150, PANEL.y + PANEL.h - 62, COL.accent, 1, 40, 'right'); ctx.restore(); }
      if (k3 > 0 && k5 < 1) chip('蛋白质', PANEL.x + 160, PANEL.y + 70, COL.ink, k3 * (1 - k5));
      if (k4 > 0 && k5 < 1) { ctx.save(); ctx.globalAlpha *= k4 * (1 - k5); fillPath('#3E78A8', () => { ctx.arc(cx + 190, PANEL.y + PANEL.h - 76, 30, 0, 7); }); note('看上去：青蓝', cx + 150, PANEL.y + PANEL.h - 62, '#2F6690', 1, 40, 'right'); note('被压平了', cx, PANEL.y + 78, COL.ink, 1, 40); ctx.restore(); }
      if (k5 > 0) note('红色被藏起来了', cx, PANEL.y - 44, COL.hot, k5, 50);
    }
  };

  // ======================================================================================= boil：一加热，蛋白质松手
  function pot(S, heat, k) {
    const x = 540, y = 520;
    for (let i = 0; i < 5; i++) { const f = 0.75 + 0.25 * Math.sin(S.t * 9 + i * 2), fx = x - 200 + i * 100; ctx.save(); ctx.globalAlpha *= heat; fillPath(i % 2 ? COL.sun : COL.accent, () => { ctx.moveTo(fx - 34, y + 250); ctx.quadraticCurveTo(fx - 10, y + 210 - 40 * f, fx, y + 170 - 50 * f); ctx.quadraticCurveTo(fx + 14, y + 214 - 30 * f, fx + 34, y + 250); }); ctx.restore(); }
    fillPath('#C9CED6', () => { ctx.roundRect(x - 330, y - 150, 660, 330, 40); });                // 锅
    fillPath('#DCEBF2', () => { ctx.roundRect(x - 296, y - 116, 592, 262, 26); });                // 水
    for (const sg of [-1, 1]) fillPath('#8E96A3', () => { ctx.roundRect(x + sg * 330 - (sg < 0 ? 70 : 0), y - 60, 70, 40, 12); });
    crab(x, y + 26, 0.9, k, S.t * 2 * (1 - heat));
    for (let i = 0; i < 16; i++) { const u = (S.t * (0.3 + 0.2 * h1(i)) + h1(i * 3)) % 1, bx = x - 270 + h1(i * 7) * 540; ctx.save(); ctx.globalAlpha *= heat * (1 - u) * 0.55; ctx.strokeStyle = '#7FA6B8'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(bx, y + 130 - u * 230, 6 + 8 * h1(i * 5), 0, 7); ctx.stroke(); ctx.restore(); }
    for (let i = 0; i < 3; i++) { const u = (S.t * 0.35 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= heat * (1 - u) * 0.55; ctx.strokeStyle = COL.dim; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); const sx = x - 120 + i * 120, sy = y - 170 - u * 80; ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx - 26, sy - 30, sx + 26, sy - 60, sx, sy - 90); ctx.stroke(); ctx.restore(); }
  }
  HERO.boil = S => {
    const heat = E.out(S.B(0, 1.0)), shake = S.B(0, 0.6, 0.6) * (1 - S.B(1, 0.6)), k1 = E.io(S.B(1, 1.6, 0.2)), k2 = E.io(S.B(2, 1.4)), k3 = E.io(S.B(3, 2.2)), red = clamp(0.1 * heat + 0.3 * k1 + 0.6 * k2);
    pot(S, heat, S.cover ? 1 : red);
    if (S.cover) return;
    zoomLines(560, 540, 1);
    card(PANEL, {});
    const cx = PANEL.x + PANEL.w / 2, cy = PANEL.y + PANEL.h / 2 + 10, jx = Math.sin(S.t * 31) * 7 * shake, jy = Math.cos(S.t * 27) * 5 * shake;
    if (k3 < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - k3;
      protein(cx + jx, cy + jy, 460, 1 - k1, k1);
      pigment(cx - jx, cy + lerp(0, -4, k1) - jy, 460, 1 - k2, 1 - k2);
      ctx.restore();
      chip('怕热', PANEL.x + 150, PANEL.y + 70, COL.ink, E.out(S.F(0, 0.5, 0.5)) * (1 - k2));
      note('松手', cx, cy + 108, COL.ink, E.out(S.F(1, 0.4, 0.5)) * (1 - S.B(2, 0.3)), 46);
      if (S.B(2, 0.5, 0.4) > 0) { ctx.save(); ctx.globalAlpha *= E.out(S.B(2, 0.5, 0.4)) * (1 - k3); fillPath(COL.accent, () => { ctx.arc(cx + 130, cy + 94, 26, 0, 7); }); note('变回橙红', cx + 90, cy + 108, COL.accent, 1, 44, 'right'); ctx.restore(); }
    }
    if (k3 > 0) for (let i = 0; i < 12; i++) {       // 无数个小变化同时发生
      const x = PANEL.x + 130 + (i % 4) * 220, y = PANEL.y + 180 + Math.floor(i / 4) * 130, f = E.io(clamp(S.B(3, 0.7, 0.3 + ((i * 5) % 12) * 0.14)));
      ctx.save(); ctx.translate(x, y); ctx.scale(0.34, 0.34); ctx.globalAlpha *= k3; protein(0, 0, 420, 1 - f, f); pigment(0, 0, 420, 1 - f, 1 - f); ctx.restore();
    }
    if (k3 > 0) note('整只蟹就红了', 540, PANEL.y + 82, COL.accent, E.out(S.F(3, 0.6, 0.6)), 52);
  };

  // ======================================================================================= stay：凉了也变不回去
  function egg(x, y, s, cooked) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillPath(mix('#EFE9D8', '#FFFFFF', cooked), () => { ctx.moveTo(-150, 10); ctx.bezierCurveTo(-170, -90, -40, -120, 30, -96); ctx.bezierCurveTo(150, -110, 180, -10, 140, 60); ctx.bezierCurveTo(100, 120, -90, 120, -150, 10); });
    if (cooked < 0.5) { ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = COL.faint; ctx.lineWidth = 5; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.ellipse(0, 4, 120, 80, 0, 0, 7); ctx.stroke(); ctx.restore(); }
    fillPath(COL.sun, () => { ctx.arc(10, 0, 50, 0, 7); });
    ctx.restore();
  }
  function shrimp(x, y, s, k) {
    const c = shade(k);
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    for (let i = 0; i < 6; i++) { const a = -2.5 + i * 0.5, r = 110; ctx.save(); ctx.translate(Math.cos(a) * r, Math.sin(a) * r); ctx.rotate(a + 1.57); fillPath(c, () => { ctx.ellipse(0, 0, 46 - i * 3, 40 - i * 4, 0, 0, 7); }); ctx.restore(); }
    fillPath(c, () => { ctx.moveTo(100, 62); ctx.lineTo(164, 40); ctx.lineTo(150, 96); ctx.lineTo(176, 120); ctx.lineTo(108, 104); });       // 尾巴
    fillPath('#23262D', () => { ctx.arc(-96, -74, 8, 0, 7); });
    ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-116, -86); ctx.quadraticCurveTo(-190, -150, -230, -80); ctx.moveTo(-112, -70); ctx.quadraticCurveTo(-200, -90, -220, -20); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  const cross = (x, y, r, a) => { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = COL.hot; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); ctx.restore(); };
  HERO.stay = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = E.io(S.B(1, 0.8)), k1b = E.out(S.F(1, 0.5, 0.7)), k2 = E.out(S.B(2, 0.8));
    // 凉了的红蟹，想变回去：讲到原因时让到上面
    const cy = lerp(720, 470, k1), cs = lerp(0.95, 0.72, k1), dx = lerp(270, 230, k1);
    ctx.save(); ctx.globalAlpha *= 1 - k2;
    crab(540 - dx, cy, cs, 1, 0); crab(540 + dx, cy, cs, 0, 0);
    arrow(490, cy, 590, cy, COL.ink, 6, k0, 22); cross(540, cy, 34, E.back(clamp(S.F(0, 0.5, 0.4))));
    note('凉了', 540 - dx, cy + 170 * cs / 0.72, COL.dim, k0, 38); note('变回去？', 540 + dx, cy + 170 * cs / 0.72, COL.dim, k0, 38);
    ctx.restore();
    // 中间：散开的蛋白质叠不回去；下面：蛋清
    if (k1 > 0 && k2 < 1) {
      ctx.save(); ctx.globalAlpha *= k1 * (1 - k2);
      ctx.save(); ctx.translate(300, 860); ctx.scale(0.5, 0.5); protein(0, 0, 420, 0, 1); ctx.restore();
      ctx.save(); ctx.translate(790, 860); ctx.scale(0.5, 0.5); ctx.globalAlpha *= 0.5; protein(0, 0, 420, 1, 0); ctx.restore();
      arrow(470, 860, 640, 860, COL.ink, 6, 1, 22); cross(555, 860, 30, 1);
      note('散开了', 300, 1024, COL.ink, 1, 36); note('原来的形状', 790, 1024, COL.dim, 1, 36);
      ctx.restore();
      ctx.save(); ctx.globalAlpha *= k1b * (1 - k2);
      egg(300, 1170, 0.6, 1); egg(790, 1170, 0.6, 0);
      arrow(470, 1170, 640, 1170, COL.ink, 6, 1, 22); cross(555, 1170, 30, 1);
      note('煮熟的蛋清', 300, 1292, COL.dim, 1, 34); note('透明', 790, 1292, COL.dim, 1, 34);
      ctx.restore();
    }
    // 虾和龙虾：同一招
    if (k2 > 0) {
      ctx.save(); ctx.globalAlpha *= k2;
      const f = E.io(S.F(2, 0.3, 1.3)), c = shade(f);
      shrimp(330, 620, 0.9, f);
      ctx.save(); ctx.translate(840, 620); ctx.scale(0.9, 0.9);   // 龙虾：多一对大钳子
      for (const sg of [-1, 1]) { const ey = -70 + sg * 62; limb(-100, -66 + sg * 8, -200, ey, 22, c); ctx.save(); ctx.translate(-246, ey + sg * 6); ctx.rotate(sg * 0.22); fillPath(c, () => { ctx.ellipse(0, 0, 62, 30, 0, 0, 7); }); ctx.restore(); }
      ctx.restore();
      shrimp(840, 620, 0.9, f);
      note('虾', 310, 880, COL.ink, 1, 46); note('龙虾', 820, 880, COL.ink, 1, 46);
      note(f < 0.5 ? '生' : '熟', 540, 890, f < 0.5 ? COL.dim : COL.accent, 1, 64);
      note('同一招', 540, 1120, COL.ink, E.out(S.F(2, 0.6, 0.5)), 96);
      ctx.restore();
    }
  };

  VIS.o_crab = (r, S, k) => { const f = E.io(clamp((Math.sin(S.t * 1.1) + 1) / 2)); ctx.save(); ctx.globalAlpha *= k; crab(r.x + r.w / 2, r.y + r.h / 2 + 30, Math.min(r.w / 560, r.h / 360), f, S.t * 2); ctx.restore(); };
})();
