'use strict';
// 2026 诺贝尔化学奖：who（两位得主）/ mirror（3D：互为镜像的两个分子）/ puzzle（一半对一半 vs 清一色）/
// kagan（非线性效应：曲线鼓在直线上方，少数派被结对拖住）/ soai（自催化：三轮滚成清一色）/ seed（引子：石英、同位素）
// 风格 kraft + 画风 cutout：牛皮纸上叠彩纸。左手 = 蓝，右手 = 红，全片不变。
(() => {
  const LC = () => COL.blue, RC = () => COL.hot;
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => { if (a > 0.01) txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: clamp(a) }); };
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => { if (a > 0.01) txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: clamp(a) }); };
  const chip = (s, x, y, c, a = 1, size = 36) => pill(s, x, y, { size, weight: 800, bg: COL.panel, border: c || COL.accent, lw: 4, color: COL.ink, align: 'center', h: size * 1.8, padX: size * 0.7, alpha: clamp(a) });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const path = (pts, c, lw, dash) => { if (pts.length < 2) return; pen(c, lw, dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const arr = (x1, y1, x2, y2, c, lw = 7) => { const an = Math.atan2(y2 - y1, x2 - x1); path([[x1, y1], [x2, y2]], c, lw); path([[x2 - 26 * Math.cos(an - 0.5), y2 - 26 * Math.sin(an - 0.5)], [x2, y2], [x2 - 26 * Math.cos(an + 0.5), y2 - 26 * Math.sin(an + 0.5)]], c, lw); };
  const hand = (x, y, size, flip, a = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -1 : 1, 1); emoji('🤚', 0, 0, size, a); ctx.restore(); };
  // 一格点阵：前 nL 个（按 ORD 的次序）是左手（蓝），其余右手（红）
  const mkOrd = (n, seed) => { const R = mulberry(seed), a = Array.from({ length: n }, (_, i) => [R(), i]).sort((p, q) => p[0] - q[0]).map(p => p[1]), rank = []; a.forEach((v, i) => { rank[v] = i; }); return rank; };
  const dots = (r, cols, rows, nL, rank, rad) => { const dx = r.w / cols, dy = r.h / rows; for (let i = 0; i < cols * rows; i++) circ(r.x + (i % cols + 0.5) * dx, r.y + (Math.floor(i / cols) + 0.5) * dy, rad, rank[i] < nL ? LC() : RC()); };

  // ======================================================================================= who：两位得主
  const bust = (x, y, s) => { circ(x, y - 60 * s, 46 * s, COL.dim); fillPath(COL.dim, () => { ctx.roundRect(x - 84 * s, y, 168 * s, 110 * s, [70 * s, 70 * s, 8, 8]); }); };
  HERO.who = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.5)), k2 = E.out(S.B(2, 0.5)), k3 = E.out(S.B(3, 0.5)), k4 = E.io(S.B(4, 0.6));
    const A = { x: 70, y: 290, w: 940, h: 310 }, B = { x: 70, y: 630, w: 940, h: 310 };
    const one = (r, a, name, key, k, l1, l2) => fade(a, () => {
      card(r, { rad: 20 });
      img(key, { x: r.x + 36, y: r.y + 24, w: 216, h: 262 }, { fit: 'cover', rad: 12, focus: [0.5, 0.25] });
      note(name, r.x + 300, r.y + 104, COL.ink, 1, 62, 'left');
      note(l1, r.x + 302, r.y + 186, COL.accent, k, 40, 'left'); note(l2, r.x + 302, r.y + 250, COL.accent, k, 40, 'left');
    });
    one(A, k0, '亨利·卡根', 'hk', k1, '1930 · 法国 · 95 岁', '巴黎南大学');
    fade(k0, () => credit('hk', 1000, 962, { size: 15 }));
    one(B, E.out(S.B(0, 0.6, 0.25)), '硤合宪三', 'ks', k2, '1950 · 日本广岛', '东京理科大学');
    fade(k0 * (1 - k1), () => chip('平分 1200 万瑞典克朗', 540, 1240, COL.sun, 1, 40));
    fade(k0 * (1 - k3), () => {      // 一枚奖章，掰成两半
      const g = 46 * k1;
      fillPath(COL.sun, () => { ctx.arc(540 - g, 1090, 110, Math.PI / 2, Math.PI * 1.5); }); fillPath(COL.sun, () => { ctx.arc(540 + g, 1090, 110, -Math.PI / 2, Math.PI / 2); });
      fillPath(COL.accent2, () => { ctx.arc(540 - g, 1090, 70, Math.PI / 2, Math.PI * 1.5); }); fillPath(COL.accent2, () => { ctx.arc(540 + g, 1090, 70, -Math.PI / 2, Math.PI / 2); });
    });
    fade(k3 * (1 - k4), () => { chip('非线性效应', 300, 1060, LC(), 1, 44); chip('自催化', 790, 1060, RC(), 1, 44); });
    fade(k4, () => { hand(330, 1130, 230, false); hand(750, 1130, 230, true); path([[540, 990], [540, 1280]], COL.ink, 5, [14, 12]); });
  };

  // ======================================================================================= mirror：镜子里的分子（3D）
  const DIRS = [[0, 1, 0], [0.943, -0.333, 0], [-0.471, -0.333, 0.816], [-0.471, -0.333, -0.816]], CC = ['hot', 'blue', '#E8A21A', 'mint'];
  const st = G3.stage(({ scene }) => {
    const mol = mir => {
      const g = new THREE.Group(); g.add(G3.sphere(0.5, '#3A3A3A', { rough: 0.5 }));
      DIRS.forEach((d, i) => { const p = [d[0] * 1.5 * (mir ? -1 : 1), d[1] * 1.5, d[2] * 1.5]; const s = G3.sphere(0.4, CC[i], { rough: 0.45 }); s.position.set(p[0], p[1], p[2]); g.add(s, G3.tube([[0, 0, 0], p], 0.09, '#6A5237')); });
      return g;
    };
    const L = mol(false), R = mol(true), plane = G3.box(0.05, 4.4, 4.4, '#FFFFFF', { opacity: 0.35 });
    scene.add(L, R, plane);
    return { L, R, plane };
  }, { fov: 30 });
  HERO.mirror = S => {
    if (S.cover) {      // 只给横版封面用：两个镜像分子、一双手、两位得主的名字和那组数字
      st.o.L.position.set(-2.3, 0, 0); st.o.R.position.set(2.3, 0, 0); st.o.L.rotation.y = 0.7; st.o.R.rotation.y = -0.7;
      st.o.plane.visible = true; st.o.plane.scale.set(1, 1, 1);
      G3.orbit(st, 14, 14, 10.8); G3.draw(st, { x: 0, y: 340, w: W, h: 540 });
      pill('卡根 × 硤合宪三', 540, 300, { size: 50, weight: 900, bg: COL.ink, color: COL.on, align: 'center', h: 96, padX: 36 });
      img('hk', { x: 150, y: 890, w: 250, h: 320 }, { fit: 'cover', rad: 16, focus: [0.5, 0.25] }); img('ks', { x: 700, y: 890, w: 250, h: 320 }, { fit: 'cover', rad: 16, focus: [0.5, 0.25] });
      credit('hk', 950, 1240, { size: 15 });
      big('0.00005%', 550, 975, RC(), 1, 46); arr(550, 1000, 550, 1060, COL.ink, 8); big('99.5%', 550, 1160, LC(), 1, 82);
      return;
    }
    const k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.B(1, 0.8)), k2 = E.io(S.B(2, 1.2)), k3 = E.out(S.B(3, 0.5)), k3p = E.out(S.F(3, 0.55, 0.5)), k4 = E.out(S.B(4, 0.5)), k4b = E.out(S.F(4, 0.55, 0.5));
    const a = (S.t - S.t0) * 0.7, back = k3;      // 第 3 句起两个分子回到镜子两边
    const cmp = k2 * (1 - back);
    st.o.L.position.set(lerp(-2.6, -2.0, cmp), 0, 0); st.o.R.position.set(lerp(2.6, 2.0, cmp), 0, 0);
    st.o.L.rotation.y = a; st.o.R.rotation.y = lerp(-a, a, cmp);
    st.o.plane.visible = !!(cmp < 0.5); st.o.plane.scale.set(1, 1 - cmp, 1 - cmp);
    G3.orbit(st, 12 + Math.sin(S.t * 0.3) * 6, 14, 11.5);
    const R3 = { x: 0, y: 290, w: W, h: 560 };
    if (k1 > 0.01) {
      G3.draw(st, R3, { alpha: k1 });
      const pl = G3.project(st, st.o.L), pr = G3.project(st, st.o.R);
      fade(k1, () => { chip('左手', pl.x, 860, LC(), 1, 38); chip('右手', pr.x, 860, RC(), 1, 38); });
      fade(E.out(S.F(2, 0.7, 0.4)) * (1 - back), () => big('对不上', 540, 360, RC(), 1, 76));
      fade(E.out(S.F(1, 0.4, 0.5)) * (1 - k2), () => note('一个碳 + 四样不同的东西', 540, 340, COL.ink, 1, 40));
    }
    // 一双手：先在中间，再让到下面
    const hy = lerp(700, 1110, k1), hs = lerp(300, 210, k1);
    fade(k0 * (1 - k3p), () => { hand(540 - hs * 0.75, hy, hs, false); hand(540 + hs * 0.75, hy, hs, true); path([[540, hy - hs * 0.6], [540, hy + hs * 0.6]], COL.ink, 5, [14, 12]); });
    // 香芹酮的两个版本
    const PA = { x: 70, y: 930, w: 455, h: 340 }, PB = { x: 555, y: 930, w: 455, h: 340 };
    fade(k3p, () => { img('mint', PA, { fit: 'cover', rad: 16 }); credit('mint', PA.x + PA.w - 8, PA.y + PA.h - 8, { size: 13 }); chip('留兰香 · 实拍', PA.x + PA.w / 2, PA.y + 44, LC(), 1, 34); });
    fade(k4, () => { img('caraway', PB, { fit: 'cover', rad: 16, focus: [0.5, 0.3] }); credit('caraway', PB.x + PB.w - 8, PB.y + PB.h - 8, { size: 13 }); chip('葛缕子 · 图谱', PB.x + PB.w / 2, PB.y + 44, RC(), 1, 34); });
    fade(k4b, () => chip('受体也分左右手', 540, 1296, COL.sun, 1, 36));
  };

  // ======================================================================================= puzzle：一百年的谜
  const flask = (x, y, s) => { fillPath(COL.panel, () => { ctx.moveTo(x - 34 * s, y - 150 * s); ctx.lineTo(x + 34 * s, y - 150 * s); ctx.lineTo(x + 34 * s, y - 40 * s); ctx.lineTo(x + 120 * s, y + 110 * s); ctx.lineTo(x - 120 * s, y + 110 * s); ctx.lineTo(x - 34 * s, y - 40 * s); }); fillPath(COL.mint, () => { ctx.moveTo(x - 76 * s, y + 34 * s); ctx.lineTo(x + 76 * s, y + 34 * s); ctx.lineTo(x + 108 * s, y + 96 * s); ctx.lineTo(x - 108 * s, y + 96 * s); }); };
  HERO.puzzle = S => {
    const u = S.t - S.t0, k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.6));
    fade(k0, () => {
      flask(540, 430, 1);
      const n = Math.min(12, Math.floor(Math.max(0, u - 0.8) / 0.28));
      for (let i = 0; i < 24; i++) { const side = i % 2, j = Math.floor(i / 2); if (j >= n) continue; circ((side ? 800 : 280) + (j % 4 - 1.5) * 52, 860 - Math.floor(j / 4) * 52, 22, side ? RC() : LC()); }
      path([[170, 890], [390, 890]], COL.ink, 6); path([[690, 890], [910, 890]], COL.ink, 6);
      arr(450, 500, 330, 640, COL.ink); arr(630, 500, 750, 640, COL.ink);
      note('左手', 280, 690, LC(), 1, 40); note('右手', 800, 690, RC(), 1, 40);
      fade(E.out(S.F(0, 0.65, 0.5)), () => big('50 : 50', 540, 800, COL.ink, 1, 84));
    });
    const row = (y, name, c, lab, a) => fade(a, () => { card({ x: 70, y: y - 62, w: 940, h: 124 }, { rad: 18 }); note(name, 110, y + 14, COL.ink, 1, 42, 'left'); for (let i = 0; i < 8; i++) circ(370 + i * 62, y, 23, c); note(lab, 970, y + 14, c, 1, 40, 'right'); });
    row(1040, '氨基酸', LC(), '左手', E.out(S.F(1, 0.3, 0.5)));
    row(1190, '糖', RC(), '右手', E.out(S.F(1, 0.62, 0.5)));
    fade(k2, () => at2(540, 940, 1 + 0.06 * Math.sin(S.t * 5), () => pill('怎么迈出去的？', 0, 0, { size: 44, weight: 900, bg: COL.sun, color: COL.ink, align: 'center', h: 84, padX: 34 })));
  };
  const at2 = (x, y, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); fn(); ctx.restore(); };

  // ======================================================================================= kagan：小偏差被放大
  const NLE = x => 1 - Math.pow(1 - x, 2.4), KR = [2, 5, 8], KP = [3, 6, 9];
  HERO.kagan = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.F(1, 0.55, 1.2)), k2 = E.io(S.B(2, 1.6)), k3 = E.io(S.F(3, 0.45, 0.9)), k4 = E.out(S.F(4, 0.5, 0.5)), k5 = E.out(S.B(5, 0.5));
    const OX = 200, OY = 790, GW = 720, GH = 440;
    fade(k0, () => {
      card({ x: 70, y: 280, w: 940, h: 600 }, { rad: 20 });
      path([[OX, OY - GH - 20], [OX, OY], [OX + GW + 20, OY]], COL.ink, 6);
      note('催化剂有多纯 →', OX + GW, OY + 60, COL.ink, 1, 34, 'right'); note('产物有多纯', OX + 24, OY - GH + 6, COL.ink, 1, 34, 'left');
      if (k1 > 0) { path([[OX, OY], [OX + GW * k1, OY - GH * k1]], COL.dim, 6, [16, 14]); fade(k1, () => note('按常理', OX + GW * 0.78, OY - GH * 0.62, COL.dim, 1, 34)); }
      if (k2 > 0) {
        const pts = []; for (let i = 0; i <= 40 * k2; i++) { const x = i / 40; pts.push([OX + GW * x, OY - GH * NLE(x)]); }
        path(pts, RC(), 10);
        [0.15, 0.3, 0.5, 0.7, 0.9].forEach(x => { if (x <= k2) circ(OX + GW * x, OY - GH * NLE(x), 15, RC()); });
        fade(E.out(S.F(2, 0.6, 0.5)), () => { const x = 0.2, xa = OX + GW * x; arr(xa, OY - GH * x - 14, xa, OY - GH * NLE(x) + 22, COL.ink, 6); note('实测', OX + GW * 0.3, OY - GH * 0.82, RC(), 1, 38); });
      }
    });
    // 下半：十个催化剂分子，7 左 3 右
    fade(E.out(S.F(1, 0.1, 0.5)), () => {
      for (let i = 0; i < 10; i++) {
        const isR = KR.includes(i), pi = isR ? KR.indexOf(i) : KP.indexOf(i), paired = pi >= 0;
        let x = 122 + i * 93, y = 1010, c = isR ? RC() : LC();
        if (paired) { const tx = 260 + pi * 280 + (isR ? -30 : 30); x = lerp(x, tx, k3); y = lerp(y, 1180, k3); if (k3 > 0.8) c = mix(c, COL.dim, 0.55); }
        circ(x, y, 34, c);
        if (!paired && k4 > 0.01) { pen(COL.sun, 8); ctx.globalAlpha *= k4; ctx.beginPath(); ctx.arc(x, y, 46 + 4 * Math.sin(S.t * 6 + i), 0, 7); ctx.stroke(); ctx.globalAlpha /= k4; }
      }
      fade(1 - k3, () => note('催化剂：7 个左手，3 个右手（示意）', 540, 1130, COL.ink, 1, 36));
      fade(k3 * (1 - k5), () => note('抱成一团 · 不干活', 540, 1280, COL.ink, 1, 38));
      fade(k4 * (1 - k5), () => chip('还在干活的：全是左手', 540, 920, LC(), 1, 36));
      fade(k5, () => chip('非线性效应：小偏差被放大', 540, 920, RC(), 1, 40));
    });
  };

  // ======================================================================================= soai：自己复制自己
  const GC = 16, GR = 9, GN = GC * GR, RANK = mkOrd(GN, 26);
  HERO.soai = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.5)), k2 = E.out(S.B(2, 0.5)), k3 = E.out(S.B(3, 0.5)), k4 = E.out(S.B(4, 0.4)), k5 = E.out(S.B(5, 0.5));
    const r1 = E.io(S.F(4, 0.08, 0.9)), r2 = E.io(S.F(4, 0.36, 0.9)), r3 = E.io(S.F(4, 0.64, 0.9));
    let frac = 0.5 + 0.12 * r1 + 0.26 * r2 + 0.115 * r3, flip = 0;
    if (S.t >= S.beat(5) + 1.2) flip = Math.floor((S.t - S.beat(5) - 1.2) / 1.5) % 2;
    const G = { x: 100, y: 310, w: 880, h: 500 };
    fade(k0, () => {
      card({ x: 70, y: 280, w: 940, h: 560 }, { rad: 20 });
      const nL = Math.round(GN * frac);
      if (flip) { const dx = G.w / GC, dy = G.h / GR; for (let i = 0; i < GN; i++) circ(G.x + (i % GC + 0.5) * dx, G.y + (Math.floor(i / GC) + 0.5) * dy, 21, RANK[i] < nL ? RC() : LC()); }
      else dots(G, GC, GR, nL, RANK, 21);
      // 多出来的那一点点
      const hi = RANK.indexOf(GN / 2 - 1), hx = G.x + (hi % GC + 0.5) * G.w / GC, hy = G.y + (Math.floor(hi / GC) + 0.5) * G.h / GR;
      fade(k3 * (1 - k4), () => { pen(COL.sun, 9); ctx.beginPath(); ctx.arc(hx, hy, 34 + 5 * Math.sin(S.t * 6), 0, 7); ctx.stroke(); pen(COL.ink, 4); ctx.beginPath(); ctx.arc(hx, hy, 40 + 5 * Math.sin(S.t * 6), 0, 7); ctx.stroke(); });
    });
    if (S.cover) { big('> 99.5%', 540, 1040, LC(), 1, 170); return; }
    if (G.counting === false) return;      // 冷开场预览里不画下半（会压在标题上）
    // 下半
    fade(k0 * (1 - k1), () => { big('1995', 540, 1090, COL.ink, 1, 150); note('硤合宪三的反应', 540, 1180, COL.ink, 1, 42); });
    fade(k1 * (1 - k3), () => {
      const w = (S.t * 0.5) % 1, m = E.io(clamp(w * 2.2));
      circ(190, 1010, 36, LC()); circ(lerp(330, 280, m), 1010, 36, mix(COL.dim, LC(), clamp(w * 2.2 - 0.6))); note('原料', 330, 1090, COL.dim, 1 - m, 32);
      arr(420, 1010, 540, 1010, COL.ink); circ(640, 1010, 36, LC()); circ(730, 1010, 36, LC()); circ(820, 1010, 36, LC());
      note('左手催生左手', 540, 1100, LC(), 1, 40);
      fade(k2, () => { circ(360, 1220, 36, mix(LC(), COL.dim, 0.55)); circ(424, 1220, 36, mix(RC(), COL.dim, 0.55)); note('左右相遇：互相拖住', 720, 1234, COL.ink, 1, 38); });
    });
    fade(k3 * (1 - k4), () => { note('一方只领先约', 540, 960, COL.ink, 1, 42); big('0.00005%', 540, 1110, RC(), 1, 150); note('（上图只是示意，真实差距小得画不出来）', 540, 1200, COL.dim, 1, 32); });
    fade(k4 * (1 - k5), () => {
      const n = r3 > 0.02 ? 3 : r2 > 0.02 ? 2 : r1 > 0.02 ? 1 : 0;
      for (let i = 0; i < 3; i++) chip('第 ' + (i + 1) + ' 轮', 250 + i * 290, 950, i < n ? LC() : COL.dim, i < n ? 1 : 0.5, 38);
      fade(E.out(S.F(4, 0.8, 0.5)), () => big('> 99.5%', 540, 1150, LC(), 1, 170));
    });
    fade(k5, () => { note('不加引子，也会自己倒向一边', 540, 980, COL.ink, 1, 42); const c = Math.abs(Math.cos((S.t - S.beat(5)) * Math.PI / 1.5)); fillPath(COL.sun, () => { ctx.ellipse(540, 1130, 80 * Math.max(0.08, c), 80, 0, 0, 7); }); note('倒向哪边：像掷硬币', 540, 1280, flip ? RC() : LC(), 1, 42); });
  };

  // ======================================================================================= seed：一粒石英就够了
  const RK2 = mkOrd(20, 5);
  const seesaw = (x, y, s, tilt) => { fillPath(COL.ink, () => { ctx.moveTo(x, y); ctx.lineTo(x - 44 * s, y + 80 * s); ctx.lineTo(x + 44 * s, y + 80 * s); }); ctx.save(); ctx.translate(x, y); ctx.rotate(tilt); fillPath(COL.panel, () => { ctx.roundRect(-330 * s, -16 * s, 660 * s, 30 * s, 10); }); for (let i = 0; i < 3; i++) { circ((-270 + i * 62) * s, -44 * s, 28 * s, LC()); circ((270 - i * 62) * s, -44 * s, 28 * s, RC()); } ctx.restore(); };
  HERO.seed = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.B(1, 0.7)), k2 = E.io(S.B(2, 0.7)), k3 = E.io(S.B(3, 0.7)), k4 = E.out(S.B(4, 0.5));
    // 上半：跷跷板 → 石英 → 同位素 → 早期地球
    fade(k0 * (1 - k1), () => {
      const drop = E.in(S.F(0, 0.35, 0.6)), tilt = -0.16 * E.back(S.F(0, 0.62, 0.7));
      seesaw(540, 620, 1, tilt);
      if (drop < 1) circ(250, lerp(300, 540, drop), 12, COL.sun); else { ctx.save(); ctx.translate(540, 620); ctx.rotate(tilt); circ(-290, -84, 12, COL.sun); ctx.restore(); }
      note('一点点不对称', 540, 360, COL.ink, 1, 44);
    });
    const Q = { x: 250, y: 290, w: 580, h: 520 };
    fade(k1 * (1 - k2), () => { img('quartz', Q, { fit: 'cover', rad: 18 }); credit('quartz', Q.x + Q.w - 8, Q.y + Q.h - 8, { size: 13 }); chip('石英晶体 · 电镜实拍', 540, Q.y + 46, COL.sun, 1, 34); });
    fade(k2 * (1 - k3), () => {
      circ(350, 540, 120, COL.panel); circ(730, 540, 120, COL.panel); circ(820, 450, 22, COL.sun);
      big('¹²C', 350, 572, COL.ink, 1, 92); big('¹³C', 730, 572, COL.ink, 1, 92);
      note('只差一个中子', 540, 760, COL.ink, 1, 44);
    });
    fade(k3, () => {
      circ(540, 520, 190, COL.blue); fillPath(COL.mint, () => { ctx.ellipse(480, 470, 90, 60, 0.4, 0, 7); }); fillPath(COL.mint, () => { ctx.ellipse(620, 590, 70, 44, -0.3, 0, 7); });
      note('早期地球：极微小的偏差', 540, 790, COL.ink, 1, 42);
    });
    // 下半：两瓶产物
    const CA = { x: 70, y: 900, w: 455, h: 390 }, CB = { x: 555, y: 900, w: 455, h: 390 };
    const jar = (r, lab, col, on, rev) => { card(r, { rad: 20 }); note(lab, r.x + r.w / 2, r.y + 62, COL.ink, 1, 38); const g = { x: r.x + 40, y: r.y + 100, w: r.w - 80, h: r.h - 130 }, nL = Math.round(lerp(10, rev ? 0 : 20, on)); dots(g, 5, 4, nL, RK2, 30); };
    const on1 = E.io(S.F(1, 0.6, 1.4));
    fade(k1 * (1 - k3), () => { jar(CA, '加左旋石英', LC(), on1, false); jar(CB, '加右旋石英', RC(), on1, true); });
    fade(k3, () => {
      const g = E.io(S.F(3, 0.45, 2.2)); card({ x: 70, y: 900, w: 940, h: 390 }, { rad: 20 });
      dots({ x: 110, y: 930, w: 860, h: 330 }, 10, 4, Math.round(lerp(21, 40, g)), mkOrd40, 30);
      fade(k4, () => { ctx.fillStyle = veil(0.72); ctx.fillRect(70, 900, 940, 390); pill('是不是这么来的：还没有定论', 540, 1095, { size: 44, weight: 900, bg: COL.sun, color: COL.ink, align: 'center', h: 92, padX: 30 }); });
    });
    if (k3 > 0.01 && k4 < 0.5) fade(k3, () => arr(540, 820, 540, 880, COL.ink));
  };
  const mkOrd40 = mkOrd(40, 9);

  // 片尾右侧：跷跷板自己倒向一边
  VIS.tip = (r, S, k) => { const w = (S.t % 4) / 4, tilt = -0.2 * E.io(clamp(w * 2.5)) * (1 - E.io(clamp((w - 0.85) / 0.15))); fade(k, () => seesaw(r.x + r.w / 2, r.y + r.h * 0.55, Math.min(r.w / 760, 1), tilt)); };
})();
