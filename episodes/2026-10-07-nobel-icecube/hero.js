'use strict';
// 2026 诺贝尔物理学奖 · 冰立方：who（得主和地面实验室）/ ghost（中微子为什么是好信使）/ flash（撞出一道蓝光）/
// cube（3D：一立方千米冰里的 86 串传感器）/ sift（从上亿个本底里筛）/ sources（NGC 1068、银河系、下一步）
// 风格 night + 画风 neon：深色底，线条自带辉光；颜色只用 COL 和几种冰蓝。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, c, a = 1, size = 34) => pill(s, x, y, { size, weight: 800, bg: rgba(COL.bg, 0.86), border: c || COL.accent, lw: 2.5, color: COL.ink, align: 'center', h: size * 1.75, rad: size * 0.9, padX: size * 0.7, alpha: a });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const ring = (x, y, r, c, lw) => { pen(c, lw); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); };
  const path = (pts, c, lw, dash) => { if (pts.length < 2) return; pen(c, lw, dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const seg = (x0, y0, x1, y1, k, c, lw, dash) => path([[x0, y0], [lerp(x0, x1, k), lerp(y0, y1, k)]], c, lw, dash);
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const ICE = '#8FD8FF', DEEP = '#2B6CB0', WHITE = '#FFFFFF', SKIN = '#E8B796';
  const burst = (x, y, r, c, a = 1) => fade(a, () => { circ(x, y, r * 0.45, c); pen(c, 5); for (let i = 0; i < 10; i++) { const g = i * 0.628; ctx.beginPath(); ctx.moveTo(x + Math.cos(g) * r * 0.6, y + Math.sin(g) * r * 0.6); ctx.lineTo(x + Math.cos(g) * r * (i % 2 ? 1 : 1.35), y + Math.sin(g) * r * (i % 2 ? 1 : 1.35)); ctx.stroke(); } });
  const earth = (x, y, r) => { circ(x, y, r, DEEP); pen(rgba(ICE, 0.6), 3); for (const f of [0.45, 0.8]) { ctx.beginPath(); ctx.ellipse(x, y, r * f, r, 0, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.35, 0, 0, 7); ctx.stroke(); };

  // ======================================================================================= who：得主和地面上的实验室
  HERO.who = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.5)), k2 = E.out(S.B(2, 0.5)), k3 = E.out(S.B(3, 0.5)), k3b = E.io(S.F(3, 0.2, 1.2));
    fade(k0, () => {
      const r = { x: 90, y: 290, w: 216, h: 262 };
      img('fh', r, { fit: 'cover', rad: 12, zoom: 1.3, focus: [0.86, 0.12] });
      credit('fh', 346, 600, { size: 15, align: 'left' });
      note('弗朗西斯·哈尔岑', 346, 372, COL.ink, 1, 60, 'left');
      txt('Francis Halzen', 348, 432, { size: 34, weight: 700, fam: F.disp, color: COL.dim, alpha: 1 - 0.9 * k2 });
    });
    fade(k0 * (1 - k1), () => chip('独得 1200 万瑞典克朗', 610, 510, COL.sun, 1, 34));
    fade(k1 * (1 - 0.9 * k2), () => { note('1944 · 生于比利时', 348, 492, COL.accent, 1, 36, 'left'); note('威斯康星大学麦迪逊分校', 348, 548, COL.accent, 1, 36, 'left'); });
    // 实拍：冰立方实验室
    const R = { x: 70, y: 630, w: 940, h: 568 };
    fade(k0, () => {
      img('icl', R, { fit: 'cover', rad: 14, zoom: 1 + 0.05 * clamp((S.t - S.t0) / 20) });
      credit('icl', R.x + R.w - 10, R.y + R.h - 10);
      fade(k2, () => chip('冰立方实验室 · 南极点', R.x + 230, R.y + 46, COL.accent, 1, 32));
      fade(k3, () => {
        const bx = R.x + R.w * 0.77, by = R.y + R.h * 0.86;
        seg(bx, by, bx, 1310, k3b, ICE, 6, [14, 12]);
        fade(k3b, () => { circ(bx, 1310, 12, ICE); note('探测器在脚下', bx - 30, 1290, ICE, 1, 40, 'right'); });
      });
    });
  };

  // ======================================================================================= ghost：谁也不理的信使
  const R1 = mulberry(11), NU = Array.from({ length: 26 }, () => ({ y: R1(), ph: R1(), sp: 0.5 + R1() * 0.5 }));
  const PROT = (() => { const p = []; for (let i = 0; i <= 60; i++) { const u = i / 60; p.push([lerp(200, 880, u) + Math.sin(u * 9.5) * 150 * Math.sin(u * Math.PI) - 190 * Math.sin(u * Math.PI) ** 2, lerp(400, 1180, u) + Math.cos(u * 8) * 90 * Math.sin(u * Math.PI) + 120 * Math.sin(u * Math.PI)]); } return p; })();
  HERO.ghost = S => {
    const kB = E.io(S.B(4, 0.6)), k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.B(1, 0.6)), k1b = E.out(S.F(1, 0.2, 0.5)), k2 = E.io(S.B(2, 0.7)), k3 = E.out(S.F(3, 0.4, 0.5));
    fade(1 - kB, () => {
      // 一个中微子穿墙而过
      fade(k0 * (1 - k1), () => {
        for (let i = 0; i < 3; i++) fillPath(rgba(COL.dim, 0.55), () => { ctx.roundRect(300 + i * 220, 560, 70, 420, 10); });
        const u = ((S.t - S.t0) * 0.32) % 1, x = lerp(90, 990, u);
        seg(90, 770, x, 770, 1, rgba(ICE, 0.6), 4, [6, 14]); circ(x, 770, 16, WHITE); ring(x, 770, 28, ICE, 5);
        chip('不带电', 300, 400, COL.accent, E.out(S.F(0, 0.1, 0.4)), 40); chip('质量 ≈ 0', 740, 400, COL.accent, E.out(S.F(0, 0.3, 0.4)), 40);
        note('什么也挡不住它', 540, 1120, COL.dim, E.out(S.F(0, 0.6, 0.4)), 40);
      });
      // 指甲盖
      fade(k1 * (1 - k2), () => {
        fillPath(SKIN, () => { ctx.roundRect(410, 640, 260, 700, 120); });
        fillPath('#F6DCC8', () => { ctx.roundRect(446, 670, 188, 230, 80); });
        NU.forEach((n, i) => { const u = ((S.t * n.sp * 0.9) + n.ph) % 1, x = lerp(140, 940, u), y = 660 + n.y * 250 + (u - 0.5) * 120; circ(x, y, 7, ICE); seg(x - 46, y - 7, x, y, 1, rgba(ICE, 0.5), 3); });
        fade(k1b, () => { big('650 亿', 540, 440, COL.ink, 1, 130); note('每秒 · 穿过指甲盖', 540, 530, COL.accent, 1, 40); });
      });
      // 整个地球
      fade(k2, () => {
        earth(540, 800, 250);
        NU.forEach((n, i) => { const u = ((S.t * n.sp * 0.7) + n.ph) % 1, x = lerp(60, 1020, u), y = 500 + n.y * 600; seg(x - 70, y, x, y, 1, rgba(ICE, 0.75), 4); circ(x, y, 6, WHITE); });
        fade(k3, () => chip('最好的信使', 540, 380, COL.sun, 1, 46));
      });
    });
    if (kB <= 0.01) return;
    // --- 质子拐弯，中微子走直线
    const k4 = E.out(S.B(4, 0.6)), k5 = E.io(S.F(5, 0.15, 2.4)), k6 = E.io(S.F(6, 0.1, 1.2)), k6b = E.io(S.F(6, 0.55, 1.0));
    fade(kB, () => {
      for (const m of [[420, 560, 120], [700, 860, 150], [360, 980, 110]]) { pen(rgba(COL.violet, 0.5), 3, [10, 12]); for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.arc(m[0], m[1], m[2] - j * 34, 0.4 + j, 4.2 + j); ctx.stroke(); } ctx.setLineDash([]); }
      burst(200, 400, 70 + 8 * Math.sin(S.t * 5), COL.hot, k4); note('宇宙加速器', 300, 300, COL.hot, k4, 40, 'left');
      earth(880, 1180, 64); note('地球', 880, 1290, COL.dim, 1, 34);
      const n5 = Math.floor(PROT.length * k5);
      path(PROT.slice(0, n5 + 1), COL.hot, 7);
      if (n5 > 0 && k5 < 1) circ(PROT[n5][0], PROT[n5][1], 13, COL.hot);
      fade(clamp(k5 * 3), () => note('质子：被磁场拐弯', 130, 900, COL.hot, 1, 38, 'left'));
      seg(200, 400, 880, 1180, k6, ICE, 7);
      if (k6 > 0 && k6 < 1) circ(lerp(200, 880, k6), lerp(400, 1180, k6), 13, WHITE);
      fade(clamp(k6 * 3), () => note('中微子：走直线', 600, 700, ICE, 1, 38, 'left'));
      fade(k6b, () => { arrow(880 - 70, 1180 - 110, lerp(810, 300, k6b), lerp(1070, 545, k6b), COL.sun, 6, 1, 22); });
      fade(clamp(k6b * 2 - 1), () => chip('顺着它找源头', 700, 480, COL.sun, 1, 38));
    });
  };

  // ======================================================================================= flash：撞出一道蓝光
  const STR = [300, 580, 860], SEN = []; STR.forEach(x => { for (let j = 0; j < 6; j++) SEN.push({ x, y: 400 + j * 160 }); });
  HERO.flash = S => {
    const kB = E.io(S.B(3, 0.6)), H = { x: 430, y: 900 }, A = { x: 110, y: 1250 }, Z = { x: 960, y: 322 };
    const k0 = E.io(S.F(0, 0.35, 1.2)), hit = S.F(0, 0.75, 0.3), k1 = E.io(S.F(1, 0.3, 2.2)), k2 = E.io(S.F(2, 0.5, 1.2));
    const dx = Z.x - H.x, dy = Z.y - H.y, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L;
    fade(1 - kB, () => {
      fillPath(rgba(DEEP, 0.22), () => { ctx.roundRect(80, 290, 920, 1010, 20); });
      note('透明的冰', 120, 350, COL.dim, 1, 34, 'left');
      STR.forEach(x => seg(x, 300, x, 1290, 1, rgba(COL.ink, 0.25), 3));
      // 进来的中微子（看不见，用虚线表示）
      seg(A.x, A.y, H.x, H.y, k0, rgba(ICE, 0.7), 4, [6, 14]);
      // 原子核
      for (let i = 0; i < 7; i++) { const g = i * 0.9; circ(H.x + (i ? Math.cos(g) * 20 : 0), H.y + (i ? Math.sin(g) * 20 : 0), 13, i % 2 ? COL.hot : COL.dim); }
      burst(H.x, H.y, 60 + 60 * hit, WHITE, hit * (1 - S.B(1, 0.8)));
      fade(E.out(S.B(0, 0.5)) * (1 - S.B(1, 0.4)), () => note('原子核', H.x + 50, H.y + 70, COL.dim, 1, 34, 'left'));
      // 带电粒子和它拖出的光锥
      const hx = H.x + ux * L * k1, hy = H.y + uy * L * k1;
      if (k1 > 0) {
        fade(0.33, () => { ctx.beginPath(); ctx.roundRect(80, 290, 920, 1010, 20); ctx.clip(); fillPath(ICE, () => { const w = 0.5 * L * k1; ctx.moveTo(hx, hy); ctx.lineTo(H.x - uy * w * 0.9, H.y + ux * w * 0.9); ctx.lineTo(H.x + uy * w * 0.9, H.y - ux * w * 0.9); }); });
        seg(H.x, H.y, hx, hy, 1, WHITE, 7); circ(hx, hy, 12, WHITE);
        fade(clamp(k1 * 3), () => note('一道蓝光', 760, 700, ICE, 1, 42));
      }
      SEN.forEach(s => {
        const px = s.x - H.x, py = s.y - H.y, al = px * ux + py * uy, d = Math.abs(px * uy - py * ux), tHit = (al + d * 0.9) / L;
        const on = k1 > 0 && al > -40 && tHit < k1 * 1.9 && d < 330 ? clamp(1.25 - d / 330) : 0;
        circ(s.x, s.y, 17 + 9 * on, on > 0 ? mix(DEEP, WHITE, 0.3 + 0.7 * on) : rgba(COL.dim, 0.9));
      });
      // 反推方向
      fade(k2, () => { arrow(H.x, H.y, lerp(H.x, A.x + 40, k2), lerp(H.y, A.y - 44, k2), COL.sun, 7, 1, 24); });
      fade(clamp(k2 * 2 - 1), () => chip('它从这边来', 330, 1180, COL.sun, 1, 38));
    });
    if (kB <= 0.01) return;
    // --- 要多大？
    const k3 = E.io(S.F(3, 0.45, 1.2)), k4 = E.out(S.B(4, 0.6)), k4b = E.io(S.F(4, 0.6, 0.8));
    fade(kB, () => {
      fillPath(rgba(ICE, 0.75), () => { ctx.roundRect(120, 1130, 110, 110, 8); }); note('水池', 175, 1290, COL.dim, 1, 34);
      const sz = lerp(110, 640, k3), x0 = 300, y1 = 1240;
      if (k4b > 0) fade(k4b * 0.4, () => fillPath(ICE, () => { ctx.rect(x0, y1 - sz, sz, sz); }));
      pen(ICE, 6, [18, 14]); ctx.strokeRect(x0, y1 - sz, sz, sz); ctx.setLineDash([]);
      fade(clamp(k3 * 2 - 1) * (1 - k4b), () => note('得这么大', x0 + sz / 2, y1 - sz / 2 + 14, ICE, 1, 52));
      fade(k4b, () => note('南极的冰', x0 + sz / 2, y1 - sz / 2 + 14, WHITE, 1, 60));
      fade(k4, () => big('1988', 540, 450, COL.sun, 1, 150));
    });
  };

  // ======================================================================================= cube：冰里的阵列（3D，单位：千米）
  const HEX = []; for (let q = -7; q <= 7; q++) for (let r = -7; r <= 7; r++) { const x = (q + r / 2) * 0.125, z = r * 0.108; HEX.push([x, z, Math.hypot(x, z)]); }
  HEX.sort((a, b) => a[2] - b[2]); const POS = HEX.slice(0, 86), NA = 7;
  const sens = from => { const p = []; for (let i = from[0]; i < from[1]; i++) for (let j = 0; j < 60; j++) p.push([POS[i][0], -1.45 - j / 59, POS[i][1]]); return p; };
  const T0 = [-0.62, -1.5, -0.42], T1 = [0.62, -2.42, 0.4], TD = T1.map((v, i) => v - T0[i]), TL2 = TD.reduce((s, v) => s + v * v, 0);
  const LIT = sens([0, 86]).map(p => { const w = p.map((v, i) => v - T0[i]), u = (w[0] * TD[0] + w[1] * TD[1] + w[2] * TD[2]) / TL2, d = Math.hypot(...w.map((v, i) => v - TD[i] * u)); return { p, u, d }; }).filter(o => o.u > 0 && o.u < 1 && o.d < 0.085).sort((a, b) => a.u - b.u).slice(0, 110);
  let st = null;
  const stage = () => st || (st = G3.stage(({ scene }) => {
    const top = G3.disc(0, 1.35, ICE, { glow: true, opacity: 0.2 }); top.rotation.x = -Math.PI / 2;
    const rim = G3.ring(1.35, ICE, 0.008), rock = G3.ring(1.35, 'faint', 0.006); rock.position.y = -2.82;
    const lab = G3.box(0.09, 0.06, 0.06, WHITE, { glow: true }); lab.position.y = 0.035;
    const vol = G3.box(1.05, 1.0, 1.0, ICE, { glow: true, opacity: 0.09 }); vol.position.y = -1.95;
    const grp = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
    POS.forEach((p, i) => { const c = G3.cyl(0.004, 0.004, 2.45, ICE, { glow: true, opacity: 0.35, seg: 6 }); c.position.set(p[0], -1.225, p[1]); if (i === 0) c.scale.set(2.5, 1, 2.5); grp[i === 0 ? 0 : i < NA ? 1 : 2].add(c); });
    grp[0].add(G3.points(sens([0, 1]), WHITE, 0.055)); grp[1].add(G3.points(sens([1, NA]), ICE, 0.03)); grp[2].add(G3.points(sens([NA, 86]), ICE, 0.028, { opacity: 0.85 }));
    const drill = G3.tube([[0, 0, 0], [0, -1.2, 0], [0, -2.45, 0]], 0.022, COL.hot);
    const track = G3.tube([T0, T0.map((v, i) => v + TD[i] / 2), T1], 0.009, WHITE);
    const lit = G3.points(LIT.map(() => [0, 99, 0]), WHITE, 0.12, { add: true });
    scene.add(top, rim, rock, lab, vol, ...grp, drill, track, lit);
    return { grp, drill, track, lit, vol };
  }, { fov: 34 }));
  HERO.cube = S => {
    const s3 = stage(), o = s3.o, n = S.cues.length;
    const at = i => S.t >= S.beat(Math.min(i, n - 1));
    const cold = S.t < S.t0 - 0.01;                                   // 冷开场的预览：直接放完整的阵列
    if (cold || S.cover) S = Object.assign(Object.create(S), { cover: true });
    const k2 = E.io(S.F(2, 0.3, 1.8)), k3 = E.io(S.B(3, 1.6)), k6b = S.F(6, 0.62, 0.4), k7 = E.io(S.B(7, 1.2)), full = S.cover || at(7);
    o.drill.visible = at(2) && !at(3); G3.reveal(o.drill, k2);
    o.grp[0].visible = !!(at(3) || S.cover); o.grp[0].position.y = S.cover ? 0 : lerp(1.2, 0, k3);
    o.grp[1].visible = !!(at(6) || S.cover); o.grp[2].visible = !!(k6b > 0 || S.cover); o.vol.visible = !!(S.cover || at(8));
    // 一次事例：从阵列里穿过去的一道光
    const ev = full ? ((S.t * 0.3) % 1) : -1, head = ev * 1.5;
    o.track.visible = ev >= 0; if (ev >= 0) G3.reveal(o.track, clamp(head));
    LIT.forEach((l, i) => { const on = ev >= 0 && l.u < head && ev < 0.86; G3.setPoint(o.lit, i, on ? l.p[0] : 0, on ? l.p[1] : 99, on ? l.p[2] : 0); });
    const zoom = S.cover ? 1 : k7;
    G3.orbit(s3, 28 + S.u * 2.2, lerp(9, 14, zoom), lerp(5.9, 4.3, zoom), [0, lerp(-1.35, -1.9, zoom), 0]);
    const rect = { x: 0, y: SAFE.y, w: W, h: SAFE.h };
    G3.draw(s3, rect);
    if (S.cover) return;
    const P = (x, y, z) => G3.project(s3, [x, y, z]);
    const surf = P(-1.3, 0, 0), bot = P(-1.3, -2.45, 0), d14 = P(-1.3, -1.4, 0);
    fade(1 - E.io(S.B(6, 0.5)), () => { note('冰面', surf.x + 10, surf.y - 26, ICE, E.out(S.B(0, 0.5)), 34, 'left'); note('实验室', P(0, 0, 0).x, P(0, 0.1, 0).y - 30, COL.dim, E.out(S.B(0, 0.5)), 30); });
    // 冰的好处
    const good = ['永远黑暗', '没有生物', '杂质很少', '没有地震'];
    fade(1 - E.io(S.B(2, 0.5)), () => good.forEach((g, i) => chip(g, i % 2 ? 790 : 290, 700 + (i >> 1) * 300 + (i % 2) * 90, COL.accent, E.out(i < 2 ? S.F(0, 0.45 + i * 0.3, 0.4) : S.F(1, (i - 2) * 0.45, 0.4)), 42)));
    fade(E.out(S.F(2, 0.25, 0.4)) * (1 - E.io(S.B(4, 0.4))), () => { const p = P(0, -0.5, 0); note(at(3) ? '放下传感器' : '热水钻', p.x + 40, p.y, at(3) ? ICE : COL.hot, 1, 44, 'left'); });
    // 气泡层和 1400 米线
    fade(E.out(S.B(4, 0.5)) * (1 - E.io(S.B(6, 0.5))), () => {
      const rb = mulberry(5); for (let i = 0; i < 46; i++) { const x = lerp(170, 910, rb()), y = lerp(surf.y + 30, d14.y - 16, rb()); ring(x + Math.sin(S.t * 1.5 + i) * 5, y, 5 + rb() * 9, rgba(WHITE, 0.6), 2.5); }
      note('气泡多，光被散开', 540, lerp(surf.y, d14.y, 0.42), COL.ink, 1 - 0.6 * E.out(S.B(5, 0.4)), 42);
      fade(E.out(S.B(5, 0.5)), () => { seg(110, d14.y, 970, d14.y, 1, COL.sun, 4, [16, 12]); note('1400 米', 120, d14.y - 18, COL.sun, 1, 40, 'left'); chip('往下：闪光能传 300 米', 560, d14.y + 150, COL.sun, E.out(S.F(5, 0.5, 0.4)), 38); });
    });
    fade(E.out(S.B(6, 0.5)) * (1 - k7), () => { const p = P(0, -1.45, 0); note('阿曼达', p.x, p.y - 30, ICE, 1 - k6b, 42); fade(k6b, () => { big('2011', 540, 420, COL.sun, 1, 130); note('冰立方完工', 540, 500, COL.ink, 1, 44); }); });
    fade(k7, () => {
      big('86', 150, 400, COL.ink, 1, 110, 'left'); note('根缆线', 156, 460, COL.dim, 1, 38, 'left');
      fade(E.out(S.F(7, 0.45, 0.4)), () => { big('5160', 930, 400, COL.accent, 1, 110, 'right'); note('个传感器', 930, 460, COL.dim, 1, 38, 'right'); });
      fade(E.out(S.B(8, 0.5)), () => {
        const a = P(-0.72, -1.45, 0), b = P(-0.72, -2.45, 0);
        note('1450 米', a.x - 20, a.y + 14, COL.sun, 1, 36, 'right'); note('2450 米', b.x - 20, b.y + 14, COL.sun, 1, 36, 'right');
        chip('1 立方千米', 540, 1270, COL.sun, E.out(S.F(8, 0.55, 0.4)), 46);
      });
    });
  };

  // ======================================================================================= sift：从本底里筛
  const R2 = mulberry(9), RAIN = Array.from({ length: 18 }, () => ({ x: R2(), ph: R2(), sp: 0.7 + R2() * 0.6, sl: (R2() - 0.5) * 0.3 }));
  HERO.sift = S => {
    const D = { x: 290, y: 520, w: 500, h: 500 }, k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.5)), k2 = E.out(S.B(2, 0.5)), ev = S.F(2, 0.3, 1.0), k3 = E.out(S.B(3, 0.5)), k4 = E.out(S.F(4, 0.45, 0.5));
    seg(70, 430, 1010, 430, k0, rgba(ICE, 0.7), 4); note('冰面', 90, 410, COL.dim, k0, 30, 'left');
    fade(k0, () => { fillPath(rgba(DEEP, 0.25), () => { ctx.roundRect(D.x, D.y, D.w, D.h, 16); }); });
    const tx0 = D.x + 20, ty0 = D.y + D.h - 30, tx1 = D.x + D.w - 10, ty1 = D.y + 40;
    for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) {
      const x = D.x + 40 + i * 70, y = D.y + 40 + j * 70, u = ((x - tx0) * (tx1 - tx0) + (y - ty0) * (ty1 - ty0)) / ((tx1 - tx0) ** 2 + (ty1 - ty0) ** 2), d = Math.abs((x - tx0) * (ty1 - ty0) - (y - ty0) * (tx1 - tx0)) / Math.hypot(tx1 - tx0, ty1 - ty0);
      const on = ev > 0 && u < ev * 1.1 && d < 120 ? clamp(1.2 - d / 120) : 0;
      fade(k0, () => circ(x, y, 9 + 9 * on, on ? mix(ICE, WHITE, on) : rgba(COL.dim, 0.8)));
    }
    // 从上面砸下来的大气粒子
    fade(k0 * (1 - 0.55 * k2), () => RAIN.forEach(r => { const u = (S.t * r.sp + r.ph) % 1, x = 130 + r.x * 820, y = lerp(250, 1040, u); seg(x - r.sl * 90, y - 90, x, y, 1, rgba(COL.ink, 0.55), 4); }));
    fade(k0, () => { note('大气粒子', 80, 300, COL.ink, 1, 38, 'left'); note('每天 1 亿+', 80, 352, COL.dim, 1, 34, 'left'); });
    // 从地球另一头穿上来的大气中微子
    fade(k1 * (1 - 0.55 * k2), () => RAIN.slice(0, 4).forEach(r => { const u = (S.t * r.sp * 0.6 + r.ph) % 1, x = 330 + r.x * 420, y = lerp(1300, 560, u); seg(x, y + 80, x, y, 1, COL.mint, 5, [8, 10]); circ(x, y, 8, COL.mint); }));
    fade(k1, () => { note('大气中微子', 80, 1150, COL.mint, 1, 38, 'left'); note('每天几百个', 80, 1202, COL.dim, 1, 34, 'left'); });
    // 深空来的
    if (ev > 0) { seg(tx0 - 50, ty0 + 56, lerp(tx0 - 50, tx1 + 60, ev), lerp(ty0 + 56, ty1 - 80, ev), 1, WHITE, 8); }
    fade(k2, () => { note('深空中微子', 1000, 1150, COL.sun, 1, 38, 'right'); note('能量高 · 极少', 1000, 1202, COL.dim, 1, 34, 'right'); });
    fade(k3, () => big('2013', 1000, 360, COL.sun, 1, 110, 'right'));
    fade(k4, () => chip('确认：来自太阳系外', 540, 1290, COL.sun, 1, 40));
  };

  // ======================================================================================= sources：线索
  const R3 = mulberry(21), MW = Array.from({ length: 90 }, () => { const a = R3() * 6.283, r = Math.sqrt(R3()); return [Math.cos(a) * r, Math.sin(a) * r, R3()]; });
  HERO.sources = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.out(S.B(1, 0.5)), k1b = S.F(1, 0.35, 0.8), k2 = E.out(S.F(2, 0.45, 0.5)), kB = E.io(S.B(3, 0.6)), k4 = E.io(S.B(4, 0.7));
    const R = { x: 70, y: 270, w: 940, h: 600 };
    fade(k0, () => {
      const fr = img('m77', R, { fit: 'cover', rad: 14, focus: [0.5, 0.5], zoom: 1 + 0.05 * clamp((S.t - S.t0) / 20) });
      chip('NGC 1068 · 哈勃', R.x + 180, R.y + 46, COL.accent, 1, 32);
      txt('圆圈里是想象图', R.x + R.w - 24, R.y + 48, { size: 24, color: '#E6E9F0', align: 'right' });
      credit('m77', R.x + R.w - 10, R.y + R.h - 10);
      const cx = fr.x + fr.w * 0.5, cy = fr.y + fr.h * 0.545;
      fade(k1, () => ring(cx, cy, 44 + 10 * Math.sin(S.t * 4), COL.sun, 6));
    });
    fade(1 - kB, () => {
      fade(k1, () => { big(String(Math.round(79 * clamp(k1b))), 330, 1090, COL.sun, 1, 210, 'right'); note('个中微子', 370, 1010, COL.ink, 1, 48, 'left'); note('像是从这里来', 370, 1080, COL.dim, 1, 40, 'left'); });
      fade(k2, () => chip('证据还不足以定论', 540, 1240, COL.hot, 1, 40));
    });
    if (kB <= 0.01) return;
    // 银河系
    fade(kB * (1 - k4), () => {
      MW.forEach((m, i) => circ(540 + m[0] * 430, 1080 + m[1] * 70, 3 + m[2] * 5, i % 5 ? rgba(COL.ink, 0.7) : ICE));
      circ(540, 1080, 46, rgba(COL.sun, 0.55));
      NUgo(S.t);
      note('银河系也在发高能中微子', 540, 1270, COL.ink, 1, 38);
    });
    // 下一步
    fade(k4, () => {
      fillPath(rgba(ICE, 0.75), () => { ctx.rect(190, 1130, 130, 130); }); note('现在', 255, 1100, COL.dim, 1, 34);
      const s = lerp(130, 260, k4); pen(COL.sun, 6, [16, 12]); ctx.strokeRect(520, 1260 - s, s, s); ctx.setLineDash([]);
      big('8', 520 + s / 2, 1260 - s / 2 + 40, COL.sun, 1, 120); note('立方千米 · 计划中', 520 + s / 2, 1306, COL.sun, 1, 34);
    });
  };
  function NUgo(t) { for (let i = 0; i < 6; i++) { const u = (t * 0.5 + i / 6) % 1, x = 540 + (i - 2.5) * 150, y = lerp(1080, 930, u); circ(x, y, 7, WHITE); seg(x, y + 40, x, y, 1, rgba(ICE, 0.6), 3); } }
})();
