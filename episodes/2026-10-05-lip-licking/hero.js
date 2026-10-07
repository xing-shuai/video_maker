'use strict';
// 嘴唇为什么越舔越干：wall（脸上的皮肤和嘴唇差在哪）/ loop（舔 → 蒸发 → 更干）/ seal（盖一层油膜）
// 风格 memo + 画风 doodle：像随手记在白板上的笔记。实心色块会变成“黑色轮廓 + 彩色斜线”，
// 所以图形用黑、红、蓝三支笔加一支黄的；说明写成手写的短句，重点词用 *星号* 让它被红笔圈出来。
(() => {
  const INK = () => COL.ink, RED = () => COL.hot, BLUE = () => COL.blue, OIL = () => COL.sun, FLESH = '#E99A9A';
  const pen = (c, lw = 5) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 44, align = 'left') => { if (a > 0.01) txt(s, x, y, { size, weight: 500, color: c, align, alpha: a }); };
  const big = (s, x, y, a, size = 72) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= a; segsA(rich(s), x, y, { size, weight: 500, align: 'center' }); ctx.restore(); } };
  // 一排排砖：角质层。rows 层，k 是砌出来多少（0..1），gaps 里的砖被“咬掉”
  function wall(x0, x1, y, rows, k = 1, c = INK(), gaps = 0) {
    const bw = 76, bh = 28; ctx.save(); pen(c, 4);
    for (let r = 0; r < rows; r++) {
      const kk = clamp(k * rows - (rows - 1 - r)); if (kk <= 0) continue;       // 从下往上砌
      const yy = y + r * bh, off = r % 2 ? bw / 2 : 0, n = Math.ceil((x1 - x0) / bw) + 1;
      for (let i = 0; i < n; i++) {
        const xa = Math.max(x0, x0 + i * bw - off), xb = Math.min(x1, x0 + (i + 1) * bw - off);
        if (xb - xa < 8 || (xa - x0) / (x1 - x0) > kk) continue;
        if (gaps > 0 && h1(i * 3.1 + r * 7.7) < gaps) { ctx.save(); pen(RED(), 3); ctx.setLineDash([6, 8]); ctx.strokeRect(xa + 3, yy + 3, xb - xa - 6, bh - 6); ctx.restore(); continue; }
        ctx.strokeRect(xa + 2, yy + 2, xb - xa - 4, bh - 4);
      }
    }
    ctx.restore();
  }
  const drop = (x, y, r, a = 1) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; pen(BLUE(), 4); ctx.fillStyle = rgba(BLUE(), 0.25); ctx.beginPath(); ctx.moveTo(x, y - r * 1.5); ctx.quadraticCurveTo(x + r * 1.2, y + r * 0.2, x, y + r); ctx.quadraticCurveTo(x - r * 1.2, y + r * 0.2, x, y - r * 1.5); ctx.fill(); ctx.stroke(); ctx.restore(); };
  const upArrow = (x, y, len, c, a = 1) => { if (a > 0.01) arrow(x, y, x + Math.sin(y * 0.1) * 6, y - len, c, 5, a, 18); };
  const wavy = (x0, x1, y, c, lw, k = 1, amp = 7) => { ctx.save(); pen(c, lw); ctx.beginPath(); const xe = lerp(x0, x1, k); for (let x = x0; x <= xe; x += 12) ctx[x === x0 ? 'moveTo' : 'lineTo'](x, y + Math.sin(x * 0.035) * amp); ctx.stroke(); ctx.restore(); };
  const cross = (x, y, r, a = 1) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); pen(RED(), 9); ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); ctx.restore(); };
  const flesh = (x0, x1, y, h, c = FLESH) => fillPath(c, () => { ctx.rect(x0, y, x1 - x0, h); });
  // 圈起来的小序号
  const num = (n, x, y, c, a = 1) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; pen(c, 4); ctx.beginPath(); ctx.arc(x, y, 26, 0.4, 6.8); ctx.stroke(); txt(String(n), x, y + 2, { size: 36, weight: 500, color: c, align: 'center', base: 'middle' }); ctx.restore(); };
  const X0 = 110, X1 = 970;

  // ======================================================================================= wall：脸上的皮肤 vs 嘴唇
  HERO.wall = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = S.B(1, S.cues[1].dur * 0.8, 0.3), k2 = E.out(S.B(2, 0.6)), k3 = E.io(S.B(3, 1.6, 0.3)), k4 = E.out(S.B(4, 0.7)), k4b = S.F(4, 0.2, 0.9), k5 = E.out(S.B(5, 0.7));
    // 上：脸上的皮肤
    const fy = 400;                                         // 角质层的上沿
    note('脸上的皮肤', X0, 330, INK(), k0, 50);
    ctx.save(); ctx.globalAlpha *= k0;
    flesh(X0, X1, fy + 140, 150);
    ctx.restore();
    wall(X0, X1, fy, 5, k1);
    // 水想往外跑，被墙挡住
    for (let i = 0; i < 6; i++) { const u = (S.t * 0.35 + i / 6) % 1, x = X0 + 90 + i * 140, y = fy + 270 - Math.sin(u * 3.14) * 90; drop(x, y, 13, k0 * 0.9); }
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2 * (1 - k4); pen(RED(), 5); ctx.beginPath(); ctx.moveTo(X1 + 26, fy + 4); ctx.lineTo(X1 + 44, fy + 4); ctx.lineTo(X1 + 44, fy + 136); ctx.lineTo(X1 + 26, fy + 136); ctx.stroke(); ctx.restore(); note('厚', X1 + 20, fy - 22, RED(), k2 * (1 - k4), 46, 'right'); }
    // 皮脂腺：出油，在表面盖一层膜
    if (k3 > 0) {
      ctx.save(); ctx.globalAlpha *= clamp(k3 * 3);
      fillPath(OIL(), () => { ctx.ellipse(700, fy + 216, 58, 44, 0, 0, 7); });
      pen(OIL(), 9); ctx.beginPath(); ctx.moveTo(700, fy + 172); ctx.lineTo(700, fy - 8); ctx.stroke();
      ctx.restore();
      wavy(X0, X1, fy - 14, OIL(), 12, k3, 5);
    }
    const line1 = k3 > 0.05 ? '皮脂腺出油，盖一层膜' : k2 > 0.05 ? '一层层叠起来' : '角质层：像一堵砖墙';
    note(line1, X0, fy + 356, k3 > 0.05 ? INK() : INK(), E.out(S.B(1, 0.5, 0.4)), 44);
    // 下：嘴唇
    const ly = 940;
    note('嘴唇', X0, ly - 60, INK(), k0, 50);
    ctx.save(); ctx.globalAlpha *= k0; flesh(X0, X1, ly + 56, 150); ctx.restore();
    wall(X0, X1, ly, 2, k0);
    if (k4 > 0) { ctx.save(); ctx.globalAlpha *= k4; pen(RED(), 5); ctx.beginPath(); ctx.moveTo(X1 + 26, ly + 4); ctx.lineTo(X1 + 44, ly + 4); ctx.lineTo(X1 + 44, ly + 52); ctx.lineTo(X1 + 26, ly + 52); ctx.stroke(); ctx.restore(); note('薄', X1 + 20, ly - 22, RED(), k4, 46, 'right'); }
    if (k4b > 0) { ctx.save(); ctx.globalAlpha *= clamp(k4b * 2); pen(INK(), 4); ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.ellipse(700, ly + 130, 58, 44, 0, 0, 7); ctx.stroke(); ctx.restore(); cross(700, ly + 130, 40, E.back(clamp(k4b))); note('没有皮脂腺', 300, ly + 268, RED(), k4b, 44); }
    // 水从薄墙里跑出去
    for (let i = 0; i < 6; i++) { const u = (S.t * (0.3 + 0.4 * k5) + i / 6) % 1, x = X0 + 90 + i * 140, esc = k5 > 0.3; drop(x, esc ? ly + 180 - u * 330 : ly + 180 - Math.sin(u * 3.14) * 70, 13, k0 * (esc ? 1 - u * 0.75 : 0.9)); if (esc) upArrow(x + 46, ly - 30 - u * 40, 70, BLUE(), k5 * Math.sin(u * 3.14) * 0.9); }
    big('*留不住水*', 760, ly + 280, k5, 64);
  };

  // ======================================================================================= loop：舔 → 蒸发 → 更干
  function face(x, y, r, lick, dry) {
    fillPath(COL.panel, () => { ctx.arc(x, y, r, 0, 7); });
    fillPath(INK(), () => { ctx.ellipse(x - r * 0.36, y - r * 0.22, 9, 13, 0, 0, 7); }); fillPath(INK(), () => { ctx.ellipse(x + r * 0.36, y - r * 0.22, 9, 13, 0, 0, 7); });
    fillPath(dry > 0.5 ? '#D97A7A' : FLESH, () => { ctx.ellipse(x, y + r * 0.42, r * 0.44, r * 0.15, 0, 0, 7); });
    ctx.save(); pen(INK(), 4); ctx.beginPath(); ctx.moveTo(x - r * 0.4, y + r * 0.42); ctx.quadraticCurveTo(x, y + r * 0.5, x + r * 0.4, y + r * 0.42); ctx.stroke();
    if (dry > 0) { pen(RED(), 3); for (let i = 0; i < 5; i++) { const cx = x - r * 0.3 + i * r * 0.15; ctx.globalAlpha = dry; ctx.beginPath(); ctx.moveTo(cx, y + r * 0.34); ctx.lineTo(cx + 5, y + r * 0.42); ctx.lineTo(cx - 3, y + r * 0.5); ctx.stroke(); } }
    ctx.restore();
    if (lick > 0) fillPath('#F0A6B0', () => { ctx.ellipse(x - r * 0.3 + lick * r * 0.6, y + r * 0.5, r * 0.14, r * 0.1, 0.2, 0, 7); });
  }
  HERO.loop = S => {
    const k0 = E.out(S.B(0, 0.6)), lick0 = clamp(S.B(0, 1.4, 0.3)), k1 = E.io(S.B(1, S.cues[1].dur * 0.75, 0.2)), k2 = E.out(S.B(2, 0.6)), lick2 = clamp(S.B(2, 1.2, 0.1)), k3 = E.io(S.B(3, 1.6)), k4 = E.io(S.B(4, 0.9));
    const wet = Math.max(clamp(lick0 * 2) * (1 - k1), clamp(lick2 * 2) * (1 - k4)), dry = Math.max(k1 * (1 - clamp(lick2 * 2)), k3);
    const fyy = lerp(500, 470, k4), fr = lerp(200, 150, k4);
    face(540, fyy, fr, lick0 > 0 && lick0 < 1 ? lick0 : lick2 > 0 && lick2 < 1 ? lick2 : -1, dry);
    if (S.cover) return;
    const P = { x: 90, y: 820, w: 900, h: 490 };
    if (k4 < 1) {
      ctx.save(); ctx.globalAlpha *= 1 - k4;
      ctx.save(); pen(INK(), 3); ctx.setLineDash([10, 10]); ctx.beginPath(); ctx.moveTo(480, fyy + 120); ctx.lineTo(P.x + 20, P.y); ctx.moveTo(600, fyy + 120); ctx.lineTo(P.x + P.w - 20, P.y); ctx.stroke(); ctx.restore();
      card(P, {});
      const sy = P.y + 190;                                  // 唇皮（薄墙）的上沿
      flesh(P.x + 30, P.x + P.w - 30, sy + 56, 150, dry > 0.5 ? '#D97A7A' : FLESH);
      wall(P.x + 30, P.x + P.w - 30, sy, 2, 1, INK(), 0.34 * k3);
      // 口水：一层蓝色的水膜，蒸发时变薄
      if (wet > 0.02) { ctx.save(); ctx.globalAlpha *= clamp(wet * 1.5); fillPath(BLUE(), () => { const h = 46 * wet; ctx.moveTo(P.x + 30, sy - 6); for (let x = P.x + 30; x <= P.x + P.w - 30; x += 20) ctx.lineTo(x, sy - 6 - h - Math.sin(x * 0.03 + S.t * 3) * 6); ctx.lineTo(P.x + P.w - 30, sy - 6); }); ctx.restore(); }
      if (k1 > 0 && k1 < 1) for (let i = 0; i < 5; i++) { const u = (S.t * 0.8 + i / 5) % 1; upArrow(P.x + 130 + i * 160, sy - 40 - u * 60, 60, BLUE(), Math.sin(u * 3.14) * (1 - k1 * 0.4)); }
      // 消化酶：在水膜里游，咬墙
      if (k2 > 0) for (let i = 0; i < 5; i++) {
        const x = P.x + 120 + i * 170 + Math.sin(S.t * 2 + i) * 30, y = sy - 24 + lerp(0, 22, k3) + Math.sin(S.t * 3 + i * 2) * 6, m = 0.25 + 0.25 * Math.sin(S.t * 9 + i);
        ctx.save(); ctx.globalAlpha *= k2 * (1 - k4);
        fillPath(OIL(), () => { ctx.moveTo(x, y); ctx.arc(x, y, 22, 1.57 - 1.57 + m + 1.57, 1.57 * 3 + 1.57 - m + 0 , false); });
        ctx.restore();
      }
      note('口水', P.x + 44, P.y + 70, BLUE(), clamp(lick0 * 3) * (1 - k1), 46);
      note('蒸发', P.x + P.w - 44, P.y + 70, BLUE(), k1 * (1 - k2), 46, 'right');
      note('更干了', P.x + 44, P.y + P.h - 30, RED(), E.out(S.F(1, 0.7, 0.5)) * (1 - k2), 46);
      note('口水里的酶', P.x + 44, P.y + 70, INK(), k2 * (1 - k4), 46);
      note('唇皮更薄了', P.x + 44, P.y + P.h - 30, RED(), E.out(S.F(3, 0.5, 0.5)), 46);
      ctx.restore();
    }
    // 一个圈：干 → 舔 → 更干
    if (k4 > 0) {
      const cx = 540, cy = 1010, R = 210, names = ['干', '舔', '更干'], cols = [INK(), BLUE(), RED()];
      ctx.save(); ctx.globalAlpha *= k4;
      for (let i = 0; i < 3; i++) {
        const a = -1.57 + i * 2.094, x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R * 0.86, on = clamp(S.B(4, 0.4, 0.3 + i * 0.5));
        note(names[i], x, y + 20, cols[i], on, 68, 'center');
        const a1 = a + 0.42, a2 = a + 2.094 - 0.42, sp = (S.t * 0.5) % 1;
        ctx.save(); ctx.globalAlpha *= on; pen(INK(), 5); ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.86, 0, a1, a2); ctx.stroke();
        const hx = cx + Math.cos(a2) * R, hy = cy + Math.sin(a2) * R * 0.86; arrow(hx - Math.cos(a2 + 1.57) * 20, hy - Math.sin(a2 + 1.57) * 17, hx, hy, INK(), 5, 1, 20);
        const da = lerp(a1, a2, sp); fillPath(RED(), () => { ctx.arc(cx + Math.cos(da) * R, cy + Math.sin(da) * R * 0.86, 9, 0, 7); });
        ctx.restore();
      }
      ctx.restore();
      big('*越舔越干*', cx, cy + 30, E.out(S.F(4, 0.55, 0.5)), 70);
    }
  };

  // ======================================================================================= seal：盖一层油膜，把水锁住
  HERO.seal = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = E.io(S.B(1, S.cues[1].dur * 0.55, 0.3)), k2 = E.out(S.B(2, 0.6)), k3 = E.out(S.B(3, 0.7)), k4 = E.out(S.B(4, 0.7));
    const sy = 470, lower = 1 - k4;
    note('嘴唇', X0, sy - 130, INK(), k0, 50);
    flesh(X0, X1, sy + 56, 150);
    wall(X0, X1, sy, 2, 1);
    // 缺的那层油：先是虚线，润唇膏划过之后变成实的
    ctx.save(); ctx.globalAlpha *= k0 * (1 - k1); pen(OIL(), 5); ctx.setLineDash([16, 12]); ctx.strokeRect(X0, sy - 34, X1 - X0, 26); ctx.restore();
    note('缺的这层油', X1, sy - 60, INK(), k0 * (1 - k1), 44, 'right');
    if (k1 > 0) {
      const xe = lerp(X0, X1, k1);
      fillPath(OIL(), () => { ctx.rect(X0, sy - 34, xe - X0, 26); });
      if (k1 < 1) { ctx.save(); ctx.translate(xe, sy - 40); ctx.rotate(0.5); fillPath(COL.panel, () => { ctx.roundRect(-30, -190, 60, 150, 10); }); fillPath(RED(), () => { ctx.roundRect(-24, -44, 48, 48, 12); }); ctx.restore(); }
    }
    // 水：没盖膜的地方往外跑，盖了膜的被挡回去
    for (let i = 0; i < 6; i++) { const x = X0 + 90 + i * 140, sealed = lerp(X0, X1, k1) > x, u = (S.t * 0.45 + i / 6) % 1; if (sealed) drop(x, sy + 180 - Math.sin(u * 3.14) * 80, 13, 0.9); else drop(x, sy + 180 - u * 300, 13, k0 * (1 - u)); }
    note('盖一层膜，把水留住', X0, sy + 280, INK(), E.out(S.F(1, 0.5, 0.5)) * (1 - k3), 46);
    if (k4 < 1) { ctx.save(); ctx.globalAlpha *= k0 * (1 - k4); face(300, 1060, 170, -1, Math.max(1 - k1, k3)); ctx.restore(); }
    if (k1 > 0 && k3 < 1) {                                   // 润唇膏：一支拧出来的膏体
      ctx.save(); ctx.globalAlpha *= clamp(k1 * 3) * (1 - k3); ctx.translate(640, 1060); ctx.rotate(0.12);
      fillPath(COL.panel, () => { ctx.roundRect(-44, -20, 88, 190, 12); }); fillPath(RED(), () => { ctx.roundRect(-34, -110, 68, 96, 16); });
      ctx.restore();
      note('润唇膏', 640, 1296, INK(), clamp(k1 * 3) * (1 - k3), 44, 'center');
    }
    if (k2 > 0 && k3 < 1) {                                   // 凡士林：一个小罐子
      ctx.save(); ctx.globalAlpha *= k2 * (1 - k3); ctx.translate(860, 1100);
      fillPath(COL.panel, () => { ctx.roundRect(-90, -70, 180, 150, 16); }); fillPath(BLUE(), () => { ctx.roundRect(-98, -112, 196, 50, 12); }); fillPath(OIL(), () => { ctx.ellipse(0, 10, 56, 36, 0, 0, 7); });
      ctx.restore();
      note('凡士林', 860, 1296, INK(), k2 * (1 - k3), 44, 'center');
    }
    if (k3 > 0 && lower > 0) {                                // 秋冬：又干又冷，风一吹
      ctx.save(); ctx.globalAlpha *= k3 * lower;
      for (let i = 0; i < 7; i++) { const u = (S.t * 0.5 + i / 7) % 1, y = 880 + i * 54, x = lerp(-200, W + 100, u); pen(BLUE(), 5); ctx.globalAlpha = k3 * lower * Math.sin(u * 3.14) * 0.9; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 90, y - 30, x + 160, y + 30, x + 260, y - 6); ctx.stroke(); }
      ctx.restore();
      for (let i = 0; i < 6; i++) { const u = (S.t * 0.9 + i / 6) % 1; drop(300 + i * 30 + u * 420, 1130 - u * 200 + i * 12, 12, k3 * lower * (1 - u)); }
      note('秋冬：又干又冷', 560, 880, INK(), k3 * lower, 46); big('*水跑得更快*', 740, 1270, E.out(S.F(3, 0.3, 0.5)) * lower, 58);
    }
    if (k4 > 0) {                                             // 别舔，别撕
      ctx.save(); ctx.globalAlpha *= k4;
      face(310, 1010, 150, 0.6, 0); cross(310, 1080, 60, E.back(clamp(S.B(4, 0.4, 0.5))));
      face(770, 1010, 150, -1, 1); ctx.save(); pen(INK(), 5); ctx.beginPath(); ctx.moveTo(800, 1076); ctx.lineTo(860, 1040); ctx.lineTo(880, 1090); ctx.stroke(); ctx.restore(); cross(790, 1080, 60, E.back(clamp(S.B(4, 0.4, 0.9))));
      note('别舔', 310, 1260, RED(), 1, 64, 'center'); note('别撕', 770, 1260, RED(), clamp(S.B(4, 0.4, 0.9)), 64, 'center');
      ctx.restore();
    }
  };

  VIS.o_lips = (r, S, k) => { ctx.save(); ctx.globalAlpha *= k; face(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.36, (S.t * 0.4) % 1.6 < 1 ? (S.t * 0.4) % 1.6 : -1, 0.6); ctx.restore(); };
})();
