'use strict';
// 坚果一半都是油，为啥还推荐吃 —— 竖屏（1080×1920），notebook + pen：只填实心色块，描边交给画风。
// moment：工位上撕每日坚果倒手心；fats：实拍 + 每100克成分条 → 肥肉油 vs 坚果油两种占比；
// vessel：血管剖面，坏胆固醇挂壁 vs 肝上回收口抓走；cells：果仁细胞格子锁油，整格穿肠。
(() => {
  const CX = W / 2, TAU = 6.283;
  const SKIN = '#EDBE94', SKIN_D = '#DDA87B', MEAT = '#B85450', FATCAP = '#F1E4D0';
  const NUT_A = '#C98A5B', NUT_C = '#E4C98F', NUT_W = '#8A5A38', NUT_H = '#A9713F', NUT_P = '#9C5F38';
  const OIL = '#E8B23E', BLOOD = '#E89A8E', WALL = '#B06A5E', LDL = '#C0392B', LIVER = '#A0522D';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const tag = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 36, weight: 800, bg: c, color: COL.bg, align: 'center', h: 62, rad: 10, ...o }); ctx.restore(); };
  const note = (s, x, y, c, a, size = 38, o = {}) => txt(s, x, y, { size, weight: 800, color: c, align: 'center', alpha: a, ...o });

  // ---------- 五种果仁 ----------
  function almond(x, y, s, rot, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    fillPath(NUT_A, () => { ctx.moveTo(0, -52); ctx.bezierCurveTo(34, -38, 40, 8, 24, 36); ctx.bezierCurveTo(11, 55, -11, 55, -24, 36); ctx.bezierCurveTo(-40, 8, -34, -38, 0, -52); });
    ctx.save(); ctx.globalAlpha *= 0.45; ctx.strokeStyle = '#8F5E35'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath();
    for (const dx of [-11, 0, 11]) { ctx.moveTo(dx - 4, -32); ctx.quadraticCurveTo(dx + 7, 0, dx - 2, 34); } ctx.stroke(); ctx.restore(); ctx.restore();
  }
  function cashew(x, y, s, rot, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    fillPath(NUT_C, () => { ctx.moveTo(-40, -14); ctx.bezierCurveTo(-30, -52, 26, -60, 48, -30); ctx.bezierCurveTo(62, -10, 54, 26, 30, 38); ctx.bezierCurveTo(6, 50, -28, 42, -40, 16); ctx.bezierCurveTo(-46, 4, -46, -4, -40, -14); });
    ctx.save(); ctx.globalAlpha *= 0.4; ctx.strokeStyle = '#A98748'; ctx.lineWidth = 3.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-22, -8); ctx.quadraticCurveTo(8, 20, 34, 8); ctx.stroke(); ctx.restore(); ctx.restore();
  }
  function walnut(x, y, s, rot, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    for (const sg of [-1, 1]) fillPath(NUT_W, () => { ctx.ellipse(sg * 16, 0, 24, 34, sg * 0.18, 0, TAU); });
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = '#5D3A22'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
    ctx.moveTo(0, -30); ctx.quadraticCurveTo(-6, -10, 0, 6); ctx.quadraticCurveTo(6, 20, 0, 30); ctx.stroke();
    ctx.globalAlpha *= 0.5; ctx.lineWidth = 3; ctx.beginPath();
    ctx.moveTo(-22, -14); ctx.quadraticCurveTo(-30, 0, -22, 16); ctx.moveTo(22, -14); ctx.quadraticCurveTo(30, 0, 22, 16); ctx.stroke(); ctx.restore(); ctx.restore();
  }
  function hazel(x, y, s, rot, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    fillPath(NUT_H, () => { ctx.arc(0, 4, 34, 0, TAU); });
    fillPath('#D9B98C', () => { ctx.moveTo(-34, -6); ctx.quadraticCurveTo(0, -34, 34, -6); ctx.quadraticCurveTo(16, -14, 0, -14); ctx.quadraticCurveTo(-16, -14, -34, -6); });
    ctx.restore();
  }
  function pecan(x, y, s, rot, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    fillPath(NUT_P, () => { ctx.ellipse(0, 0, 26, 44, 0, 0, TAU); });
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = '#63381F'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, -36); ctx.quadraticCurveTo(8, 0, 0, 36); ctx.stroke(); ctx.restore(); ctx.restore();
  }
  const NUTS = [almond, cashew, walnut, hazel, pecan];
  const nut = (i, x, y, s, rot, a = 1) => NUTS[i % NUTS.length](x, y, s, rot, a);
  // 一把果仁：pos 里预排好的落点，k 颗已出现
  function pile(cx, cy, n, k, s = 1) {
    for (let i = 0; i < n; i++) {
      const dx = (h1(i * 3.1) - 0.5) * 200 * s, dy = (h1(i * 7.7) - 0.5) * 70 * s - Math.abs(dx) * 0.16;
      const a = pop(clamp(k * n - i * 0.4));
      if (a <= 0) continue;
      nut(i * 2 + 1, cx + dx, cy + dy - (1 - a) * 120, s * (0.72 + h1(i * 5.3) * 0.5), (h1(i * 11) - 0.5) * 1.6, a);
    }
  }
  // 小袋每日坚果：tilt 倾倒角，label 翻到成分表那面
  function pouch(x, y, s, tilt, label = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); ctx.scale(s, s);
    const w = 170, h = 210;
    fillR({ x: -w / 2, y: -h / 2, w, h }, '#F4EFE6', 10);
    ctx.save(); ctx.beginPath(); rr({ x: -w / 2, y: -h / 2, w, h }, 10); ctx.clip();
    for (const yy of [-h / 2, h / 2 - 22]) { ctx.fillStyle = '#D8CCBA'; ctx.fillRect(-w / 2, yy, w, 22); for (let i = 0; i < 12; i++) line(-w / 2 + i * 15, yy, -w / 2 + i * 15 + 8, yy + 22, '#C4B6A2', 3); }
    if (label < 0.5) {                                                   // 正面：坚果图案 + 色带
      fillR({ x: -w / 2, y: -h / 2 + 22, w, h: 56 }, mix('#7FA65C', '#5C8A44', 0.4), 0);
      ctx.save(); ctx.translate(0, 26); ctx.scale(0.62, 0.62); almond(-26, 0, 1, -0.3); cashew(30, 8, 1, 0.4); ctx.restore();
      ctx.save(); ctx.globalAlpha *= 0.75; ctx.strokeStyle = '#C9BBA6'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 3; i++) { ctx.moveTo(-44, 62 + i * 16); ctx.lineTo(44, 62 + i * 16); } ctx.stroke(); ctx.restore();
    } else {                                                             // 背面：成分表
      fillR({ x: -w / 2 + 18, y: -h / 2 + 30, w: w - 36, h: h - 60 }, '#FFFFFF', 6);
      ctx.strokeStyle = '#9A8F80'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 1; i < 5; i++) { ctx.moveTo(-w / 2 + 26, -h / 2 + 30 + i * (h - 60) / 5); ctx.lineTo(w / 2 - 26, -h / 2 + 30 + i * (h - 60) / 5); } ctx.stroke();
      fillR({ x: -w / 2 + 26, y: -h / 2 + 30 + (h - 60) / 5, w: w - 52, h: (h - 60) / 5 }, COL.accent, 3, 0.5);   // 脂肪那一行
    }
    ctx.restore();
    // 撕开的缺口
    ctx.fillStyle = COL.bg; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 - 2); ctx.lineTo(-w / 2 + 30, -h / 2 + 14); ctx.lineTo(-w / 2 + 8, -h / 2 - 2); ctx.fill();
    ctx.restore();
  }
  // 从旁侧看、窝成小碗的手
  function palm(x, y, s, flip = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s * flip, s);
    fillPath(SKIN, () => {
      ctx.moveTo(-150, 60); ctx.lineTo(-150, 10); ctx.quadraticCurveTo(-150, -30, -110, -36);
      ctx.quadraticCurveTo(-60, -46, -30, -30); ctx.quadraticCurveTo(0, -46, 40, -40);
      ctx.quadraticCurveTo(130, -30, 140, 8); ctx.lineTo(140, 60); ctx.quadraticCurveTo(140, 96, 90, 96); ctx.lineTo(-100, 96); ctx.quadraticCurveTo(-150, 96, -150, 60);
    });
    // 拇指和指节
    fillPath(SKIN_D, () => { ctx.ellipse(96, -6, 40, 22, 0.5, 0, TAU); });
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = SKIN_D; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
    for (const dx of [-88, -38, 12]) { ctx.moveTo(dx, -34); ctx.quadraticCurveTo(dx + 14, -8, dx + 10, 40); } ctx.stroke(); ctx.restore(); ctx.restore();
  }
  // 一块五花肉
  function belly(x, y, s, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    fillR({ x: -170, y: -90, w: 340, h: 190 }, MEAT, 26);
    for (const [yy, hh] of [[-64, 44], [12, 36]]) fillR({ x: -170, y: yy, w: 340, h: hh }, FATCAP, 8);
    fillR({ x: -170, y: -90, w: 340, h: 26 }, '#E8CDBF', 14);                        // 皮
    ctx.save(); ctx.globalAlpha *= 0.35; ctx.strokeStyle = '#8E3A36'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath();
    for (let i = 0; i < 3; i++) { ctx.moveTo(-150, -22 + i * 3); ctx.bezierCurveTo(-60, -34 + i * 8, 60, -12 + i * 5, 150, -24 + i * 4); } ctx.stroke(); ctx.restore(); ctx.restore();
  }
  // 一滴油
  function drop(x, y, s, c, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    fillPath(c, () => { ctx.moveTo(0, -40); ctx.bezierCurveTo(26, -6, 34, 14, 34, 26); ctx.bezierCurveTo(34, 54, 18, 68, 0, 68); ctx.bezierCurveTo(-18, 68, -34, 54, -34, 26); ctx.bezierCurveTo(-34, 14, -26, -6, 0, -40); });
    fillPath(rgba('#FFFFFF', 0.5), () => { ctx.ellipse(-10, 16, 8, 14, -0.5, 0, TAU); });
    ctx.restore();
  }
  // ---------- 生活里的那一刻 ----------
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 900 }, '#F0E7DA', 0);                                   // 墙
    fillR({ x: 0, y: 900, w: W, h: 460 }, '#C9A37C', 0);                                 // 桌面
    fillR({ x: 0, y: 900, w: W, h: 10 }, '#A87F57', 0);
    fillR({ x: 90, y: 330, w: 190, h: 210 }, '#E4D9C8', 12); fillR({ x: 106, y: 348, w: 158, h: 174 }, '#9DB8CC', 6);   // 窗一角
    fillR({ x: 700, y: 1010, w: 330, h: 190 }, '#4A5A6E', 18); fillR({ x: 716, y: 1026, w: 298, h: 158 }, '#2E3A48', 10); // 电脑屏幕（暗）
    if (close) {
      pouch(230, 1080, 0.8, 0.12, 1);
      palm(640, 1030, 0.85);
      nut(0, 560, 1000, 0.8, -0.4); nut(1, 660, 990, 0.8, 0.5); nut(2, 620, 1050, 0.8, 0.2);
      nut(4, 880, 940, 1.05, 0.9, 0.98);                                                 // 被举起来那一颗
      ctx.restore(); return;
    }
    const pour = E.io(clamp((u - 0.5) / 1.1)), lift = E.out(clamp(u / 0.7)), down = E.io(S.W(1, '天天吃', 0.9));
    const tilt = lerp(0.06, 0.62, pour) * (1 - down * 0.9), py = lerp(420, 500, pour);
    // 手托袋倒果仁
    ctx.save(); ctx.translate(0, lift * -0); pouch(500, py, 1.0, -tilt, down); ctx.restore();
    // 捏着袋口的手
    ctx.save(); ctx.translate(560, py - 128); ctx.rotate(-tilt * 0.5); ctx.globalAlpha *= 1 - down;
    fillPath(SKIN_D, () => { ctx.ellipse(0, 0, 58, 42, 0.25, 0, TAU); });
    for (let i = 0; i < 3; i++) fillPath(SKIN, () => { ctx.ellipse(-34 + i * 28, 34, 15, 24, 0.1, 0, TAU); });
    fillPath(SKIN, () => { ctx.ellipse(52, 18, 24, 18, -0.5, 0, TAU); });
    ctx.restore();
    if (pour > 0.15) for (let i = 0; i < 9; i++) {                                        // 落下的果仁
      const p = clamp((u - (0.9 + i * 0.16)) / 0.85), rest = i < 7;
      if (p <= 0 || (down > 0.8 && rest)) continue;
      const fx = lerp(368, 430 + h1(i * 3.3) * 150, E.in(p)), fy = lerp(py + 90, 960 - h1(i * 5.1) * 46, E.in(p * (1 + h1(i) * 0.1)));
      nut(i, fx, fy, 0.62 + h1(i * 2) * 0.3, h1(i * 9) * 2 - 1);
    }
    palm(430, 985, 1.15);
    pile(430, 940, 7, clamp((u - 1.6) / 1.6) * (1 - down), 0.62);
    if (down > 0.02) { ctx.save(); ctx.globalAlpha *= down; pouch(230, 1080, 0.8, 0.12, 1); ctx.restore(); }
    ctx.restore();
  };

  // ---------- fats：实拍 + 每100克成分条 → 两种油 ----------
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'fats');
  if (SC1) {
    const BAR = { x: 120, y: 912, w: 840, h: 74 };
    function compBar(r, parts, k) {
      let x = r.x;
      for (const [frac, c, lab] of parts) {
        const w = r.w * frac * E.out(k);
        fillR({ x, y: r.y, w, h: r.h }, c, 6, k);
        if (w > 120) note(lab, x + w / 2, r.y + r.h / 2 + 2, COL.on, k, 34);
        x += w;
      }
      strokeR({ x: r.x, y: r.y, w: r.w * E.out(k), h: r.h }, COL.line, 3, 8, k);
    }
    // 占比条：name + 小条 + 百分数
    function ratioBar(x, y, w, label, frac, c, k, big) {
      note(label, x, y - 30, COL.ink, k, 36, { align: 'left' });
      fillR({ x, y, w: w * frac * E.out(k), h: 44 }, c, 8, k);
      strokeR({ x, y, w, h: 44 }, COL.line, 3, 8, k * 0.8);
      txt(big, x + w + 26, y + 24, { size: 54, weight: 900, fam: F.disp, color: c, alpha: k, base: 'middle' });
    }
    HERO.fats = S => {
      const k0 = E.out(S.B(0, 0.6)), bar = E.io(S.W(0, '四十几克', 1.0)), swap = E.io(S.B(1, 0.9)), k2 = S.B(2, 0.5);
      const sat = E.io(S.W(2, '饱和脂肪', 0.8)), unsat = E.io(S.W(2, '不饱和脂肪', 0.8)), two = E.io(S.W(2, '两条路', 0.7));
      // ① 实拍照片（上半）+ 成分条（下半）
      if (swap < 1) {
        ctx.save(); ctx.globalAlpha *= k0 * (1 - swap);
        const pr = { x: 120, y: 290, w: 840, h: 500 };
        img('nuts', pr, { fit: 'cover', rad: 20 });
        tag('混合坚果 · 实拍', pr.x + 130, pr.y + 60, COL.ink, k0);
        credit('nuts', pr.x + pr.w - 14, pr.y + pr.h - 16, { align: 'right', size: 22 });
        note('每 100 克里——', BAR.x + BAR.w / 2, BAR.y - 96, COL.dim, bar * (1 - swap), 36);
        compBar(BAR, [[0.46, COL.hot, '脂肪 46'], [0.2, COL.mint, '蛋白 20'], [0.2, COL.dim, '碳水'], [0.14, COL.faint, '']], bar);
        if (bar > 0.5) note('≈46 克是油', CX, 1090, COL.hot, pop(bar), 76);
        ctx.restore();
      }
      // ② 一边肥肉一边果仁
      if (swap > 0) {
        belly(268, 560, 0.88, E.out(swap));
        pile(792, 560, 6, E.out(swap), 0.95);
        note('肥肉', 268, 720, COL.ink, swap, 44); note('坚果', 792, 720, COL.ink, swap, 44);
        const nz = pop(swap);
        txt('≠', CX, 600, { size: 130, fam: F.disp, weight: 900, color: COL.hot, align: 'center', alpha: swap });
        // ③ 占比条
        ratioBar(110, 830, 330, '肥肉 · 饱和脂肪', 0.44, COL.hot, sat, '四成');
        ratioBar(110, 970, 330, '坚果 · 不饱和脂肪', 0.9, COL.mint, unsat, '九成');
        // ④ 两条路
        if (two > 0) {
          const bx = 700, by = 1140;
          arrow(700, 1090, 700, 1180, COL.ink, 8, two, 26);
          for (const [dx, c, s2] of [[-120, COL.hot, '添'], [120, COL.mint, '清']]) {
            ctx.save(); ctx.globalAlpha *= two;
            line(bx, 1180, bx + dx, 1180, c, 7); arrow(bx + dx, 1180, bx + dx, 1270, c, 7, two, 22);
            pill(s2, bx + dx, 1300, { size: 40, weight: 900, bg: c, color: COL.on, align: 'center', h: 64, rad: 12 });
            ctx.restore();
          }
          tag('进身体·走两条路', 700, 1040, COL.ink, two);
        }
      }
    };
  }

  // ---------- vessel：血管剖面，坏胆固醇挂壁 vs 回收口 ----------
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'vessel');
  if (SC2) {
    const CH = { x: 80, y: 400, w: 920, h: 230 };                                   // 血管腔
    // 颗粒位置预计算：i → 相位、层、是否挂壁
    const ldlAt = (i, t, stick, capture) => {
      const ph = h1(i * 3.7), lane = h1(i * 9.2), sp = 0.05 + h1(i * 5.1) * 0.05;
      let x = CH.x + ((ph + t * sp) % 1) * CH.w, y = CH.y + 34 + lane * (CH.h - 68);
      if (stick > 0 && i % 3 === 0) {                                               // 一部分沉下去挂上壁
        const k = E.in(stick), wall = CH.y + CH.h - 26 - h1(i * 4.4) * 26;
        y = lerp(y, wall, k); x = lerp(x, CH.x + 380 + h1(i * 6.6) * 300, k * 0.7);
      }
      if (capture > 0 && i % 3 === 1) {                                             // 一部分被收走：穿过门飞向肝
        const k = E.in(capture), gx = CH.x + 620 + (i % 4) * 76;
        x = lerp(lerp(x, gx, Math.min(1, k * 1.3)), 838, k * k); y = lerp(y, CH.y + CH.h + 150, k);
      }
      return [x, y];
    };
    function vessel(t, o) {
      // 壁和腔
      fillR({ x: CH.x, y: CH.y - 30, w: CH.w, h: 34 }, WALL, 12); fillR({ x: CH.x, y: CH.y + CH.h - 4, w: CH.w, h: 34 }, WALL, 12);
      fillR(CH, mix('#F6E3DF', '#F0CDC6', 0.6), 0);
      for (let i = 0; i < 6; i++) {                                                  // 血流纹
        const ph = (t * 0.14 + i / 6) % 1;
        ctx.save(); ctx.globalAlpha *= 0.3; line(CH.x + ph * CH.w, CH.y + 40 + h1(i * 7) * (CH.h - 80), CH.x + ph * CH.w + 60, CH.y + 40 + h1(i * 7) * (CH.h - 80), WALL, 4); ctx.restore();
      }
      // 挂壁的斑块
      if (o.plaque > 0) {
        const n = Math.floor(o.plaque * 7);
        for (let i = 0; i < n; i++) fillPath(OIL, () => { ctx.ellipse(CH.x + 400 + i * 78, CH.y + CH.h - 6 - h1(i * 3) * 14, 46, 20 + h1(i * 5) * 12, 0, Math.PI, 0); });
      }
      // 颗粒
      for (let i = 0; i < 24; i++) {
        const gone = o.capture > 0.9 && i % 3 === 1;
        if (gone) continue;
        const [x, y] = ldlAt(i, t, o.stick, o.capture);
        const a = i % 3 === 1 ? 1 - o.capture * 0.9 : 1;
        ctx.save(); ctx.globalAlpha *= a;
        fillPath(LDL, () => { ctx.arc(x, y, 13, 0, TAU); });
        fillPath('#8E2A20', () => { ctx.arc(x - 3, y - 3, 5, 0, TAU); });
        ctx.restore();
      }
      // 回收口：右半壁上的小门，越开越大
      for (let i = 0; i < 4; i++) {
        const gx = CH.x + 620 + i * 76, open = clamp(o.gates * 1.4 - i * 0.1);
        ctx.save(); ctx.translate(gx, CH.y + CH.h - 4);
        fillR({ x: -26, y: -6, w: 52, h: 10 }, WALL, 4);
        ctx.save(); ctx.rotate(-open * 1.2); fillR({ x: -24, y: -52, w: 48, h: 48 }, COL.mint, 8); ctx.restore();
        ctx.restore();
      }
    }
    function liver(x, y, s, k, t) {
      ctx.save(); ctx.globalAlpha *= k; ctx.translate(x, y); ctx.scale(s, s);
      fillPath(LIVER, () => { ctx.moveTo(-110, 10); ctx.bezierCurveTo(-120, -60, -40, -92, 30, -78); ctx.bezierCurveTo(96, -66, 124, -20, 108, 24); ctx.bezierCurveTo(94, 62, 20, 72, -40, 62); ctx.bezierCurveTo(-92, 54, -102, 46, -110, 10); });
      fillPath('#7E3E22', () => { ctx.moveTo(30, -76); ctx.quadraticCurveTo(66, -40, 56, 30); ctx.quadraticCurveTo(30, 8, 14, -50); });
      for (const dx of [-40, 10, 58]) {                                              // 回收的颗粒被收进来
        const p = (t * 0.5 + dx) % 1;
        ctx.save(); ctx.globalAlpha *= Math.sin(p * Math.PI) * k; fillPath(LDL, () => { ctx.arc(dx + 10, 90 - p * 130, 9, 0, TAU); }); ctx.restore();
      }
      ctx.restore();
    }
    HERO.vessel = S => {
      const k0 = E.out(S.B(0, 0.5)), stick = E.io(S.W(0, '血管壁', 1.4)), open = E.io(S.W(1, '回收口', 1.0)), grab = E.io(S.W(1, '抓回去', 1.2)), concl = S.B(2, 0.4), rancid = E.out(S.W(2, '怕放', 0.5));
      const rise = Math.max(stick, E.io(S.W(0, '攒起来', 1.2)));
      const level = 0.3 + rise * 0.6 - (open * 0.45 + grab * 0.5);                     // 攒→偏高，开回收口→回落
      // 吃进来的饱和脂肪 → 变成血里的颗粒
      const drip = E.out(S.B(0, 0.5, 0.3)) * (1 - stick * 0.6) * (1 - concl);
      if (drip > 0.02) { drop(lerp(-30, 170, drip), CH.y + 60, 0.85, OIL, drip); tag('饱和脂肪', 220, CH.y - 46, COL.dim, drip); }
      // 肝在右下，回收口开时它亮
      liver(855, 860, 0.85, open, S.t);
      if (open > 0.3) tag('肝·回收口', 855, 712, COL.mint, open);
      vessel(S.t, { stick, capture: grab, gates: open, plaque: stick });
      if (stick > 0.2) tag('挂上去·斑块', 430, 700, COL.hot, stick);
      if (k0 > 0) tag('坏胆固醇', 200, 700, LDL, E.out(k0));
      if (concl > 0) {
        tag('添堵', 260, 330, COL.hot, concl, { size: 44, h: 72 });
        tag('帮着清', 760, 330, COL.mint, concl, { size: 44, h: 72 });
      }
      // 底部读数：血里的坏胆固醇
      const M = { x: 130, y: 1060, w: 820, h: 150 }, a = E.out(S.B(0, 0.6, 0.4));
      ctx.save(); ctx.globalAlpha *= a;
      card(M, {});
      note('血里的坏胆固醇', M.x + 30, M.y + 44, COL.dim, 1, 34, { align: 'left' });
      const bw = M.w - 200, lv = clamp(level);
      fillR({ x: M.x + 30, y: M.y + 76, w: bw, h: 44 }, COL.panel, 8);
      fillR({ x: M.x + 30, y: M.y + 76, w: bw * lv, h: 44 }, mix(COL.mint, COL.hot, lv), 8);
      txt(lv > 0.6 ? '偏高' : '回落', M.x + 40 + bw * lv, M.y + 98, { size: 38, weight: 900, color: mix(COL.mint, COL.hot, lv), base: 'middle' });
      ctx.restore();
      // 安全提醒：好油怕放
      if (rancid > 0) {
        ctx.save(); ctx.globalAlpha *= rancid;
        drop(180, 850, 0.9, mix(OIL, '#7A5A20', 0.65), rancid);
        tag('哈喇·霉苦 → 吐掉', 470, 900, COL.hot, rancid, { size: 40 });
        ctx.restore();
      }
    };
  }

  // ---------- cells：果仁细胞格子锁油 ----------
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'cells');
  if (SC3) {
    const P = { x: 90, y: 300, w: 900, h: 560 };
    const ROWS = 4, COLS = 6, CW = 118, CHH = 118;
    const gx = c => P.x + 90 + c * (CW + 16), gy = r => P.y + 54 + r * 128;
    function cellWall(x, y, broken) {
      if (broken) {                                                                  // 破开的格子：缺口朝左
        ctx.save(); ctx.strokeStyle = '#7E6A4F'; ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
        ctx.moveTo(x, y); ctx.lineTo(x + CW - 20, y); ctx.lineTo(x + CW, y + 20); ctx.lineTo(x + CW, y + CHH); ctx.lineTo(x, y + CHH); ctx.lineTo(x - 14, y + CHH * 0.72); ctx.lineTo(x - 4, y + CHH * 0.5); ctx.lineTo(x - 16, y + CHH * 0.28); ctx.stroke(); ctx.restore();
      } else fillR({ x, y, w: CW, h: CHH }, 'rgba(126,106,79,0.16)', 18), strokeR({ x, y, w: CW, h: CHH }, '#7E6A4F', 8, 18);
    }
    function oilDrop(x, y, s, a = 1) {
      ctx.save(); ctx.globalAlpha *= a; fillPath(OIL, () => { ctx.ellipse(x, y, 30 * s, 36 * s, 0, 0, TAU); });
      fillPath(rgba('#FFFFFF', 0.55 * a), () => { ctx.ellipse(x - 10 * s, y - 12 * s, 8 * s, 12 * s, -0.4, 0, TAU); }); ctx.restore();
    }
    HERO.cells = S => {
      const k0 = E.out(S.B(0, 0.6)), grid = E.out(S.W(1, '小格子', 0.7)), chew = E.io(S.W(1, '嚼不碎', 1.2)), pass = E.io(S.W(1, '穿肠', 1.4)), num = E.out(S.W(2, '三成', 0.6));
      // 标题卡 + 放大框
      ctx.save(); ctx.globalAlpha *= k0; card(P, {}); ctx.restore();
      tag('果仁·放大看', P.x + 200, P.y + 6, COL.ink, grid, { size: 46 });
      // 放大镜角标：这是果仁里面
      ctx.save(); ctx.globalAlpha *= grid; ctx.translate(P.x + P.w - 54, P.y + 6);
      fillPath('#FFFFFF', () => { ctx.arc(0, 0, 34, 0, TAU); });
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, 34, 0, TAU); ctx.stroke();
      line(25, 25, 52, 52, COL.ink, 9);
      almond(0, -2, 0.55, 0.3);
      ctx.restore();
      if (grid > 0.5) note('一格锁一颗油珠', P.x + 60, P.y + P.h + 42, COL.dim, 1, 30, { align: 'left' });
      // 咬过的一边（左列格子破口）随 chew 碎开（裁剪在面板内，穿肠的格子滑出边缘）
      ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip();
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const x = gx(c), y = gy(r), broken = c === 0 && chew > 0.15;
        // 整格穿肠：右边的格子连油往右滑出
        let dx = 0, gone = 0;
        if (pass > 0 && c >= 3) { const p = clamp(pass * 1.4 - (c - 3) * 0.3 - r * 0.08); dx = E.in(p) * 300; gone = p > 0.95 ? 1 : 0; }
        if (gone) continue;
        ctx.save(); ctx.globalAlpha *= k0 * (1 - dx / 320);
        ctx.translate(dx, Math.sin(pass * 3 + c + r) * 4 * pass);
        cellWall(x, y, broken);
        const held = broken ? 0 : 1;
        oilDrop(x + CW / 2, y + CHH / 2 + 6, 0.9 + 0.1 * Math.sin(S.t * 3 + c * 2 + r), held);
        ctx.restore();
      }
      ctx.restore();
      // 破口里跑出来的油：往上飘 = 被拿走
      if (chew > 0.3) for (let i = 0; i < 6; i++) {
        const p = clamp((S.t * 0.4 + i * 0.18) % 1);
        ctx.save(); ctx.globalAlpha *= chew * Math.sin(p * Math.PI) * 0.9;
        oilDrop(gx(0) + h1(i * 3) * 120, gy(1) + 40 - p * 170, 0.5, 1); ctx.restore();
      }
      const fade2 = 1 - E.out(S.B(2, 0.4));
      if (chew > 0.3) tag('嚼碎的 → 油出来', 300, P.y + P.h - 40, COL.mint, chew * fade2);
      if (pass > 0.15) { tag('没嚼碎的 → 整格穿肠', 690, P.y + P.h - 40, COL.hot, pass * fade2); arrow(gx(3) + 60, P.y + 250, P.x + P.w - 30, P.y + 250, COL.hot, 6, pass * fade2, 20); }
      // 底部：一份杏仁的热量账
      const M = { x: 110, y: 960, w: 860, h: 240 }, a = E.out(S.B(1, 0.6, 0.3));
      ctx.save(); ctx.globalAlpha *= a;
      card(M, {});
      note('一整份杏仁的热量', M.x + M.w / 2, M.y + 52, COL.ink, 1, 40);
      const bw = M.w - 140, bx = M.x + 70, by = M.y + 92;
      fillR({ x: bx, y: by, w: bw * 0.7, h: 56 }, COL.mint, 8, num > 0 ? 1 : a);
      fillR({ x: bx + bw * 0.7, y: by, w: bw * 0.3 * E.out(num), h: 56 }, COL.hot, 8);
      strokeR({ x: bx, y: by, w: bw, h: 56 }, COL.line, 3, 8);
      if (num > 0) {
        note('≈70% 拿到', bx + bw * 0.35, by + 96, COL.on, num, 34);
        note('≈30% 没进身体', bx + bw * 0.85, by + 96, COL.on, num, 30);
        tag('实验实测', bx + bw * 0.85, by - 42, COL.hot, num, { size: 30 });
      } else note('吃进去的', bx + 60, by + 96, COL.dim, a, 32, { align: 'left' });
      ctx.restore();
    };
  }

  // ---------- VIS：stat 里的“一小把” ----------
  VIS.handful = (r, S, k) => {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= k;
    const cx = r.x + r.w / 2, cy = r.y + r.h * 0.72, s = Math.min(r.w / 520, r.h / 300);
    palm(cx, cy - 30 * s, s * 1.7);
    const n = Math.floor(8 * E.out(S.B(0, Math.max(0.6, (S.cues[0] ? S.cues[0].dur : 4)))));
    for (let i = 0; i < n; i++) {
      const a = pop(S.B(0, 0.4, 0.4 + i * 0.42));
      nut(i, cx + (h1(i * 3.3) - 0.5) * 300 * s, cy - 96 * s + (h1(i * 7.1) - 0.5) * 60 * s - (1 - a) * 90, s * (0.85 + h1(i * 5) * 0.4), (h1(i * 9) - 0.5) * 1.4, a);
    }
    if (S.B(1, 0.5) > 0) tag('坏胆固醇 ↓', cx, r.y + 26, COL.mint, S.B(1, 0.5), { size: 36 });
    ctx.restore();
  };

  // ---------- 封面：一堆散落的果仁 ----------
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#F4B840', '#D97E2B', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    fillPath('rgba(0,0,0,0.13)', () => { ctx.ellipse(10, 290, 330, 52, 0, 0, TAU); });
    const heap = [                                                                   // [画法, x, y, 大小, 转角]
      [walnut, 10, 190, 2.5, 0.08], [almond, -200, 170, 1.9, -0.55], [cashew, 205, 185, 1.9, 0.45],
      [hazel, -115, 115, 1.7, 0.2], [pecan, 130, 105, 1.8, -0.3], [cashew, -255, 55, 1.5, 0.95],
      [almond, 268, 45, 1.55, -0.75], [hazel, 40, 30, 1.5, 0.55], [pecan, -55, -70, 1.55, 0.85]];
    for (const [f, dx, dy, s, r] of heap) f(dx, dy, s, r);
    drop(330, -80, 1.15, OIL);
    ctx.restore();
  };
})();
