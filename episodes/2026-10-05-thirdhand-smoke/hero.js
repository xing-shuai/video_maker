'use strict';
// 二手烟、三手烟：burn（两股烟）/ room（3D：烟在屋里怎么走、落在哪）/ cling（表面上的残留）/ carry（跟着人走）
// 风格 blueprint + 画风 line：实心填充会变成“轮廓 + 淡底”，所以要强调的东西用描边和半透明的点来画。
(() => {
  const AIR = () => COL.ink, RES = () => COL.sun, BAD = () => COL.hot;
  // 带边框的标签（底色是半透明的，不会被线稿画风接管）
  const tag = (s, x, y, c, o = {}) => pill(s, x, y, { size: 32, weight: 800, border: c, color: c, bg: rgba(COL.bg, 0.82), lw: 2.5, h: 58, padX: 22, align: 'center', ...o });
  const dot = (x, y, r, c, a) => { ctx.save(); ctx.globalAlpha *= Math.min(0.58, a); ctx.fillStyle = c; ell(x, y, r, r); ctx.restore(); };
  const ring = (x, y, r, c, lw = 3, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.restore(); };
  // 一个简笔的人：头 + 肩
  function person(x, y, s, c, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.fillStyle = rgba(c, 0.12);
    ctx.beginPath(); ctx.arc(x, y, 46 * s, 0, 7); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - 92 * s, y + 210 * s); ctx.quadraticCurveTo(x - 92 * s, y + 70 * s, x, y + 66 * s); ctx.quadraticCurveTo(x + 92 * s, y + 70 * s, x + 92 * s, y + 210 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // 尼古丁分子的示意：一个六边形连一个五边形
  function mol(x, y, s, c, a = 1, rot = 0) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.fillStyle = rgba(c, 0.22);
    const poly = (n, r, cx) => { ctx.beginPath(); for (let i = 0; i < n; i++) { const t = i / n * Math.PI * 2 + Math.PI / n; ctx[i ? 'lineTo' : 'moveTo'](cx + r * Math.cos(t), r * Math.sin(t)); } ctx.closePath(); ctx.fill(); ctx.stroke(); };
    poly(6, 17 * s, -15 * s); poly(5, 14 * s, 19 * s);
    ctx.restore();
  }

  // ======================================================================================= burn：一支烟，两股烟
  HERO.burn = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = E.out(S.B(1, 0.8)), k1b = E.out(S.F(1, 0.5, 0.8)), k2 = E.sm(S.B(2, 1.2)), k3 = E.out(S.B(3, 0.7)), k4 = E.out(S.B(4, 0.6));
    const up = lerp(0, -40, k3);                 // 讲到数字时，上面的图整体往上让一点
    const mouth = [262, 760 + up], tip = [560, 742 + up], cloud = [600, 480 + up], nose = [838, 760 + up];
    // 两个人
    person(180, 740 + up, 1, COL.accent, k0);
    person(900, 740 + up, 1, COL.dim, k0 * (0.45 + 0.55 * k2));
    // 烟：滤嘴 + 烟身 + 火头
    ctx.save(); ctx.globalAlpha *= k0;
    ctx.lineCap = 'round'; ctx.strokeStyle = COL.sun; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(mouth[0] + 12, mouth[1]); ctx.lineTo(mouth[0] + 80, mouth[1] - 5); ctx.stroke();
    ctx.strokeStyle = COL.ink; ctx.beginPath(); ctx.lineCap = 'butt'; ctx.moveTo(mouth[0] + 80, mouth[1] - 5); ctx.lineTo(tip[0] - 14, tip[1]); ctx.stroke();
    const glow = 0.7 + 0.3 * Math.sin(S.t * 5);
    ctx.strokeStyle = BAD(); ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(tip[0] - 14, tip[1]); ctx.lineTo(tip[0] + 4, tip[1] - 1); ctx.stroke();
    ring(tip[0], tip[1], 26 + 8 * glow, BAD(), 3, 0.5 * glow);
    ctx.restore();
    // 烟头直接冒出的那一股（侧流烟）
    for (let i = 0; i < 110; i++) {
      const u = (S.t * 0.16 + h1(i * 3.3)) % 1, x = tip[0] + u * (cloud[0] - tip[0]) + Math.sin(u * 8 + i) * 26 * u + (h1(i) - 0.5) * 70 * u, y = tip[1] - 20 - u * (tip[1] - cloud[1] - 30);
      dot(x, y, 5 + 13 * u, AIR(), k0 * 0.5 * (1 - u * 0.5));
    }
    // 呼出来的那一股（主流烟）
    for (let i = 0; i < 90; i++) {
      const u = (S.t * 0.2 + h1(i * 5.1 + 2)) % 1, bx = lerp(mouth[0] - 6, cloud[0] - 90, u), by = mouth[1] - 20 - Math.pow(u, 0.8) * (mouth[1] - cloud[1] - 10);
      dot(bx + Math.sin(u * 7 + i) * 30 * u + (h1(i + 9) - 0.5) * 90 * u, by, 6 + 15 * u, COL.accent, k1 * 0.5 * (1 - u * 0.5));
    }
    // 两股混成一团
    for (let i = 0; i < 150; i++) {
      const a = h1(i * 1.7) * 6.283 + S.t * (0.12 + 0.1 * h1(i)), r = Math.sqrt(h1(i * 2.9)) * (150 + 70 * k2);
      dot(cloud[0] + Math.cos(a) * r * 1.25, cloud[1] + Math.sin(a) * r * 0.72 - 30, 9 + 16 * h1(i * 4.3), i % 3 ? AIR() : COL.accent, k0 * (0.16 + 0.3 * k2));
    }
    // ……飘向旁边的人
    for (let i = 0; i < 46; i++) {
      const u = (S.t * 0.22 + h1(i * 6.1)) % 1, x = lerp(cloud[0] + 120, nose[0], E.sm(u)), y = lerp(cloud[1] + 60, nose[1], u * u) + Math.sin(u * 6 + i) * 14;
      dot(x, y, 9 * (1 - u * 0.6) + 3, AIR(), k2 * 0.55 * Math.sin(u * 3.14));
    }
    tag('烟头冒出的烟', 760, 640 + up, AIR(), { alpha: k1b * (1 - k3 * 0.6), size: 30 });
    tag('呼出的烟', 250, 560 + up, COL.accent, { alpha: k1 * (1 - k3 * 0.6), size: 30 });
    if (k2 > 0) { ctx.save(); ctx.globalAlpha *= k2; ctx.translate(cloud[0], cloud[1] - 130 - 14 * (1 - k2)); ctx.fillStyle = rgba(COL.bg, 0.6); ctx.fillRect(-150, -78, 300, 100); txt('二手烟', 0, 0, { size: 84, weight: 900, align: 'center' }); ctx.restore(); }
    // 7000 多种 / 约 70 种：700 个点，每个点 = 10 种
    if (k3 > 0) {
      ctx.save(); ctx.globalAlpha *= k3;
      const n = Math.round(lerp(0, 7000, E.out(S.B(3, 1.1))));
      const w = txt(n >= 7000 ? '7000+' : String(n), 80, 1052, { size: 92, weight: 900, fam: F.disp });
      txt('种化学物质', 96 + w, 1048, { size: 36, weight: 700, color: COL.dim });
      const cols = 50, gap = 18.6, x0 = 84, y0 = 1090, bad = [63, 148, 211, 334, 402, 517, 655], kb = E.out(S.F(3, 0.55, 0.6));
      for (let i = 0; i < 700; i++) {
        const x = x0 + (i % cols) * gap, y = y0 + Math.floor(i / cols) * gap, on = clamp(S.B(3, 0.3, 0.2 + (i % cols) * 0.012));
        if (bad.includes(i) && kb > 0) { ctx.globalAlpha = k3 * kb; ctx.fillStyle = BAD(); ctx.fillRect(x - 7, y - 7, 14, 14); ring(x, y, 15 + 4 * Math.sin(S.t * 4 + i), BAD(), 3, 0.9); ctx.globalAlpha = k3; }
        else dot(x, y, 4.2, COL.ink, 0.5 * on);
      }
      tag('约 70 种能致癌', 818, 1034, BAD(), { alpha: kb, size: 30 });
      ctx.restore();
    }
    // 没有安全剂量
    if (k4 > 0) {
      ctx.save(); ctx.translate(540, 600 + up); ctx.rotate(-0.07); ctx.scale(1 + (1 - k4) * 0.5, 1 + (1 - k4) * 0.5); ctx.globalAlpha *= k4;
      const r = { x: -330, y: -66, w: 660, h: 132 };
      ctx.fillStyle = rgba(COL.bg, 0.9); ctx.fillRect(r.x, r.y, r.w, r.h); strokeR(r, BAD(), 7, 10);
      txt('没有安全剂量', 0, 24, { size: 76, weight: 900, color: BAD(), align: 'center' });
      ctx.restore();
    }
  };

  // ======================================================================================= room：3D，烟在屋里怎么走、落在哪
  const N = 440, SRC = [-2.85, 1.3, -1.0], DOOR = [0, 1.25, 1.35], WIN = [-1.6, 1.5, -3.4];
  const P = [];                                   // 每个微粒：出生时刻、去哪间屋、家的位置、会不会落到表面上、落点
  {
    const r = mulberry(77);
    const spots = [                               // 表面上的落点：沙发坐面、靠背、窗帘、地毯、隔墙
      () => [1.5 + r() * 2.2, 0.53, -2.7 + r() * 0.9], () => [1.5 + r() * 2.2, 0.6 + r() * 0.55, -2.58],
      () => [3.4 + r() * 1.2, 0.5 + r() * 1.8, -2.86], () => [1.2 + r() * 2.8, 0.06, -0.8 + r() * 2.0], () => [0.08, 0.3 + r() * 2.0, -2.8 + r() * 3.2],
    ];
    for (let i = 0; i < N; i++) {
      const roomB = i % 5 >= 3, dep = i % 4 === 0;
      P.push({
        born: r() * 0.62, roomB, dep, leave: r() < 0.78, lag: r(),
        home: roomB ? [0.4 + r() * 4.2, 0.3 + r() * 2.1, -2.6 + r() * 5.2] : [-4.6 + r() * 4.2, 0.3 + r() * 2.1, -2.6 + r() * 5.2],
        spot: spots[dep ? (i / 4) % 5 | 0 : 0](), ph: r() * 6.283,
      });
    }
  }
  let st3 = null;
  const stage3 = () => st3 || (st3 = G3.stage(({ scene }) => {
    const wall = (w, h, d, x, y, z) => { const m = G3.box(w, h, d, 'faint', { opacity: 0.3, shadow: false }); m.position.set(x, y, z); scene.add(m); return m; };
    const put = (m, x, y, z) => { m.position.set(x, y, z); scene.add(m); return m; };
    put(G3.box(10, 0.12, 6, 'line'), 0, -0.06, 0);
    wall(10, 2.6, 0.1, 0, 1.3, -3); wall(0.1, 2.6, 6, -5, 1.3, 0);
    wall(0.12, 2.6, 3.6, 0, 1.3, -1.2); wall(0.12, 2.6, 0.9, 0, 1.3, 2.55); wall(0.12, 0.5, 1.5, 0, 2.35, 1.35);
    // 吸烟的角落：一把椅子、一个人、一个火头
    put(G3.box(1.1, 0.5, 1.0, 'accent2'), -3.3, 0.25, -1.45); put(G3.box(1.1, 1.0, 0.2, 'accent2'), -3.3, 0.8, -1.9);
    put(G3.cyl(0.26, 0.3, 0.8, 'ink'), -3.3, 0.9, -1.35); const head = put(G3.sphere(0.24, 'ink'), -3.3, 1.52, -1.3);
    const ember = put(G3.sphere(0.09, 'hot', { glow: true }), SRC[0], SRC[1], SRC[2]);
    const win = put(G3.box(1.8, 1.2, 0.08, 'accent', { glow: true, opacity: 0.55 }), -1.6, 1.5, -2.96);
    // 隔壁：沙发、窗帘、地毯、小床
    const sofa = put(G3.box(2.4, 0.5, 1.0, 'accent'), 2.6, 0.25, -2.25); put(G3.box(2.4, 0.9, 0.25, 'accent'), 2.6, 0.7, -2.72);
    const curtain = put(G3.box(1.3, 2.0, 0.06, 'accent2'), 4.0, 1.4, -2.92);
    const carpet = put(G3.box(3.0, 0.04, 2.2, 'accent2', { opacity: 0.7 }), 2.6, 0.02, 0.2);
    put(G3.box(1.2, 0.55, 0.8, 'ink', { opacity: 0.85 }), 4.0, 0.28, 2.0);
    scene.add(G3.ground(30, -0.13, 0.3));
    const smoke = G3.points(P.map(() => [0, -50, 0]), 'ink', 0.2, { opacity: 0.8 }); scene.add(smoke);
    const deps = P.filter(p => p.dep), res = G3.points(deps.map(p => p.spot), 'sun', 0.26, { opacity: 0 }); scene.add(res);
    return { smoke, res, head, ember, win, sofa, curtain, carpet };
  }, { fill: 1.6, key: 2.2, rim: 1.0 }));

  HERO.room = S => {
    const st = stage3(), o = st.o, u = S.u;
    const b = i => S.beat(i) - S.t0, b1 = b(1), b2 = b(2), b3 = b(3), b4 = b(4);
    const fill = b2 - 0.4;                        // 烟在开窗之前一直在冒
    let air = 0, down = 0;
    P.forEach((p, i) => {
      const age = u - p.born * fill;
      let x = 0, y = -50, z = 0, a = age;
      if (a > 0) {
        const sw = [Math.sin(u * 0.7 + p.ph) * 0.28, Math.sin(u * 0.5 + p.ph * 2) * 0.2, Math.cos(u * 0.6 + p.ph * 3) * 0.28];
        const h = [p.home[0] + sw[0], p.home[1] + sw[1], p.home[2] + sw[2]];
        if (!p.roomB) { const k = E.out(clamp(a / 3.6)); x = lerp(SRC[0], h[0], k); y = lerp(SRC[1], h[1], k) + Math.sin(k * 3.14) * 0.5; z = lerp(SRC[2], h[2], k); }
        else {                                    // 去隔壁的要先到门口：讲“穿过门缝”那一句时正在过门
          const t0 = Math.max(0, b1 - 1.2 - p.born * fill) , k1 = E.sm(clamp((a - t0 * 0) / 3.2)), k2 = E.out(clamp((u - b1 + 0.6 - p.lag * 1.6) / 2.6));
          const dx = lerp(SRC[0], DOOR[0] - 0.5, k1), dy = lerp(SRC[1], DOOR[1] + sw[1], k1), dz = lerp(SRC[2], DOOR[2] + sw[2] * 1.2, k1);
          x = lerp(dx, h[0], k2); y = lerp(dy, h[1], k2); z = lerp(dz, h[2], k2);
        }
        let gone = false;
        if (p.dep) {                              // 落到表面上：从冒出来几秒后就开始了
          const k = E.sm(clamp((u - (p.born * fill + 5 + p.lag * (b3 - 6))) / 2.2));
          x = lerp(x, p.spot[0], k); y = lerp(y, p.spot[1], k); z = lerp(z, p.spot[2], k);
          if (k >= 1) down++;
        } else if (p.leave) {                     // 开窗之后，飘着的大部分被带走
          const k = E.in(clamp((u - b2 - 0.5 - p.lag * 3) / 2.6));
          x = lerp(x, WIN[0], k); y = lerp(y, WIN[1], k); z = lerp(z, WIN[2], k);
          if (k >= 1) { gone = true; y = -50; }
        }
        if (!gone && !p.dep) air++;
      }
      G3.setPoint(o.smoke, i, x, y, z);
    });
    const k3 = E.out(S.B(3, 1.0)), k4 = E.out(S.B(4, 0.7)), open = E.out(S.B(2, 0.6, 0.3));
    o.res.material.opacity = k3 * (0.8 + 0.2 * Math.sin(S.t * 3)); o.res.material.size = 0.26 + 0.06 * k3;
    o.smoke.material.opacity = 0.8 - 0.25 * k3;
    o.win.scale.set(1 - 0.85 * open, 1, 1); o.win.position.x = -1.6 - 0.76 * open;
    o.ember.scale.setScalar(0.8 + 0.4 * Math.sin(S.t * 6) ** 2);
    // 相机：先看全屋，讲到落点时推向隔壁
    const push = E.sm(S.B(3, 2.0));
    G3.orbit(st, lerp(24, 12, clamp(u / S.dur)), 33, lerp(17.5, 14.5, push), [lerp(0, 1.3, push), lerp(0.7, 0.6, push), lerp(0, -0.5, push)]);
    const R = { x: 0, y: 250, w: W, h: 880 };
    G3.draw(st, R);
    if (S.cover) return;
    // 2D 标签，贴在物体上
    const lab = (s, at, c, a, dy = -70) => { const q = G3.project(st, at); if (a > 0.01 && !q.behind) tag(s, clamp(q.x, 150, W - 150), q.y + dy, c, { alpha: a, size: 30 }); };
    lab('吸烟的角落', o.head, COL.ink, E.out(S.B(0, 0.6)) * (1 - S.B(2, 0.5)));
    lab('隔壁', [2.6, 2.6, -1], COL.accent, E.out(S.B(1, 0.6, 0.5)) * (1 - S.B(2, 0.5)), -30);
    lab('开窗', [-1.6, 2.3, -3], COL.accent, open * (1 - S.B(3, 0.5)), -40);
    lab('沙发', o.sofa, RES(), E.out(S.B(3, 0.5, 0.5)), -96);
    lab('窗帘', [4.0, 2.5, -2.9], RES(), E.out(S.B(3, 0.5, 1.1)), -40);
    lab('地毯', o.carpet, RES(), E.out(S.B(3, 0.5, 1.7)), 70);
    // 下面两条读数：飘在空气里的 / 留在表面上的（都是从上面的微粒里数出来的）
    const gy = 1170, gx = 300, gw = 640, tot = P.filter(p => !p.dep).length, dn = P.filter(p => p.dep).length;
    const bar = (y, name, v, c, a) => {
      ctx.save(); ctx.globalAlpha *= a;
      txt(name, gx - 24, y + 13, { size: 32, weight: 700, color: c, align: 'right' });
      strokeR({ x: gx, y: y - 16, w: gw, h: 36 }, COL.faint, 2, 6);
      ctx.fillStyle = rgba(c, 0.55); ctx.fillRect(gx + 4, y - 12, Math.max(0, (gw - 8) * v), 28);
      ctx.restore();
    };
    const ga = E.out(S.B(0, 0.6, 0.4));
    bar(gy, '空气里的烟', clamp(air / tot * 1.25), AIR(), ga);
    bar(gy + 74, '表面上的残留', clamp(down / dn), RES(), ga);
    // 结论：三样都清不干净
    if (k4 > 0) ['分区', '通风', '净化'].forEach((s, i) => {
      const a = E.back(S.B(4, 0.4, 0.5 + i * 0.35)); if (a <= 0) return;
      const x = 250 + i * 290, y = 330;
      ctx.save(); ctx.translate(x, y); ctx.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a); ctx.globalAlpha *= clamp(a);
      tag(s, 0, 0, COL.ink, { size: 40, h: 72, padX: 30 });
      ctx.strokeStyle = BAD(); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-84, 26); ctx.lineTo(84, -26); ctx.stroke();
      ctx.restore();
    });
  };

  // ======================================================================================= cling：表面上的残留（三手烟）
  const FIB = [0, 1, 2, 3, 4].map(i => ({ y: 560 + i * 92, ph: i * 1.7 }));
  const fy = (f, x) => f.y + Math.sin(x * 0.011 + f.ph) * 20;
  const MOLS = Array.from({ length: 15 }, (_, i) => { const f = FIB[i % 5], x = 130 + ((i * 197) % 830); return { x, y: fy(f, x) - 26, rot: (h1(i) - 0.5) * 1.2, fly: i % 4 === 1, hit: i % 4 === 3 }; });
  HERO.cling = S => {
    const k0 = E.out(S.B(0, 0.7)), k1 = E.out(S.B(1, 0.7)), k2 = S.B(2, 1), k3 = E.out(S.B(3, 0.7)), k4 = E.out(S.B(4, 0.6)), k5 = E.out(S.B(5, 0.7));
    const dim = 1 - 0.7 * k5;
    // 放大看一块布：横竖交织的纤维
    ctx.save(); ctx.globalAlpha *= k0 * dim; ctx.lineCap = 'round';
    for (let j = 0; j < 9; j++) { const x = 130 + j * 104; ctx.strokeStyle = rgba(COL.faint, 0.55); ctx.lineWidth = 30; ctx.beginPath(); ctx.moveTo(x, 500); ctx.lineTo(x + 18 * Math.sin(j), 990); ctx.stroke(); }
    for (const f of FIB) {
      ctx.strokeStyle = COL.dim; ctx.lineWidth = 34; ctx.beginPath(); for (let x = 40; x <= 1040; x += 20) ctx[x === 40 ? 'moveTo' : 'lineTo'](x, fy(f, x)); ctx.stroke();
      ctx.strokeStyle = COL.bg; ctx.lineWidth = 24; ctx.beginPath(); for (let x = 40; x <= 1040; x += 20) ctx[x === 40 ? 'moveTo' : 'lineTo'](x, fy(f, x)); ctx.stroke();
    }
    ctx.restore();
    // 粘在上面的尼古丁
    MOLS.forEach((m, i) => {
      const a = E.back(clamp(S.B(0, 0.4, 0.3 + i * 0.09))) * dim; if (a <= 0) return;
      let x = m.x, y = m.y, c = RES(), al = clamp(a);
      if (m.fly && k2 > 0) { const u = (S.t * 0.22 + i * 0.37) % 1; x += Math.sin(u * 7 + i) * 26; y -= u * 300; al *= (1 - u) * (S.B(3, 0.5) < 1 || true ? 1 : 1); }
      if (m.hit && k3 > 0) { const hk = E.out(S.F(3, 0.55, 0.5)); c = hk > 0.5 ? BAD() : RES(); if (hk > 0 && hk < 1) ring(x, y, 20 + 60 * hk, BAD(), 5, 1 - hk); if (hk >= 1) ring(x, y, 40 + 5 * Math.sin(S.t * 4 + i), BAD(), 3, 0.7 * dim); }
      mol(x, y, 1.15 * Math.min(1, a), c, al, m.rot);
    });
    // 标题
    ctx.save(); ctx.globalAlpha *= k0; txt('三手烟', 80, 372, { size: 110, weight: 900, color: RES() }); txt('留在表面上的残留', 84, 436, { size: 36, weight: 600, color: COL.dim }); ctx.restore();
    if (k2 > 0) tag('再飘回空气', 800, 470, AIR(), { alpha: E.out(k2) * (1 - S.B(3, 0.4)), size: 30 });
    // 亚硝酸从空气里来
    if (k3 > 0 && k5 < 1) {
      MOLS.filter(m => m.hit).forEach((m, i) => { const u = clamp(S.F(3, 0.15 + i * 0.03, 1.1)); if (u >= 1) return; const x = lerp(900 - i * 60, m.x, E.sm(u)), y = lerp(330, m.y, E.in(u)); ctx.save(); ctx.globalAlpha *= k3 * dim; ring(x, y, 15, COL.accent, 5); dot(x, y, 15, COL.accent, 0.4); ctx.restore(); });
      tag('亚硝酸', 860, 330, COL.accent, { alpha: k3 * (1 - S.F(3, 0.6, 0.5)) * dim, size: 30 });
      tag('新的致癌物', 760, 470, BAD(), { alpha: E.out(S.F(3, 0.6, 0.5)) * dim, size: 34 });
    }
    // 下面一条：时间轴 → 3 小时 10 倍 → 空了两个月
    const by = 1100;
    if (k1 > 0 && k4 < 1) {
      ctx.save(); ctx.globalAlpha *= k1 * (1 - k4);
      const x0 = 110, x1 = 970, p = E.sm(S.B(1, S.cues[1].dur * 0.95, 0.2));
      line(x0, by + 60, x1, by + 60, COL.faint, 6); line(x0, by + 60, lerp(x0, x1, p), by + 60, RES(), 10);
      ['几天', '几周', '几个月'].forEach((s, i) => { const x = lerp(x0, x1, [0.12, 0.45, 0.92][i]), on = p > [0.12, 0.45, 0.92][i] - 0.02; ring(x, by + 60, 15, on ? RES() : COL.faint, 6); dot(x, by + 60, 9, on ? RES() : COL.faint, 0.55); txt(s, x, by + 140, { size: i === 2 ? 52 : 40, weight: 800, color: on ? RES() : COL.dim, align: 'center' }); });
      ctx.restore();
    }
    if (k4 > 0 && k5 < 1) {
      ctx.save(); ctx.globalAlpha *= k4 * (1 - k5);
      const g = E.out(S.F(4, 0.3, 1.0)), base = by + 190, h1_ = 22, h2 = lerp(22, 220, g);
      line(160, base, 920, base, COL.faint, 4);
      strokeR({ x: 250, y: base - h1_, w: 130, h: h1_ }, BAD(), 5, 4); ctx.fillStyle = rgba(BAD(), 0.4); ctx.fillRect(250, base - h1_, 130, h1_);
      strokeR({ x: 520, y: base - h2, w: 130, h: h2 }, BAD(), 5, 4); ctx.fillStyle = rgba(BAD(), 0.4); ctx.fillRect(520, base - h2, 130, h2);
      txt('反应前', 315, base - h1_ - 18, { size: 32, weight: 700, color: COL.dim, align: 'center' });
      txt('3 小时后', 585, base - h2 - 18, { size: 32, weight: 700, color: COL.dim, align: 'center' });
      txt('×' + Math.round(lerp(1, 10, g)), 700, base - 40, { size: 150, weight: 900, fam: F.disp, color: BAD() });
      ctx.restore();
    }
    if (k5 > 0) {                                 // 一栋空了两个月的房子：里面还亮着
      ctx.save(); ctx.globalAlpha *= k5; ctx.translate(0, (1 - k5) * 30);
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(300, 760); ctx.lineTo(540, 560); ctx.lineTo(780, 760); ctx.moveTo(350, 720); ctx.lineTo(350, 1040); ctx.lineTo(730, 1040); ctx.lineTo(730, 720); ctx.stroke();
      strokeR({ x: 490, y: 880, w: 100, h: 160 }, COL.ink, 6, 4);
      for (let i = 0; i < 26; i++) { const x = 380 + h1(i * 3.7) * 320, y = 760 + h1(i * 5.9) * 260; dot(x, y, 11 + 3 * Math.sin(S.t * 3 + i), RES(), 0.58); ring(x, y, 16 + 5 * Math.sin(S.t * 2 + i * 1.3) ** 2, RES(), 2.5, 0.7); }
      tag('空了 2 个月 · 重新收拾过', 540, 1130, COL.ink, { size: 34 });
      tag('还测得出来', 540, 1218, RES(), { size: 44, h: 78, alpha: E.out(S.F(5, 0.6, 0.5)) });
      ctx.restore();
    }
  };

  // ======================================================================================= carry：跟着人走
  HERO.carry = S => {
    const k0 = E.out(S.B(0, 0.7)), k0b = E.out(S.F(0, 0.5, 0.6)), k1 = S.B(1, 1), k2 = E.out(S.B(2, 0.7)), k3 = E.sm(S.B(3, 0.9));
    const fade = 1 - k3;
    if (fade > 0.01) {
      ctx.save(); ctx.globalAlpha *= k0b * fade;
      // 银幕和座位
      strokeR({ x: 190, y: 300, w: 700, h: 150 }, COL.accent, 6, 8); ctx.fillStyle = rgba(COL.accent, 0.14 + 0.05 * Math.sin(S.t * 2)); ctx.fillRect(196, 306, 688, 138);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 7; c++) strokeR({ x: 150 + c * 114 + r * 6, y: 560 + r * 110, w: 92, h: 70 }, COL.faint, 4, 14);
      // 禁烟标志
      ring(905, 520, 46, BAD(), 7); line(873, 552, 937, 488, BAD(), 7); line(880, 520, 930, 520, COL.ink, 9);
      tag('禁烟 15 年', 800, 610 - 130, COL.ink, { size: 30, alpha: 1 });
      ctx.restore();
      // 观众进场：其中两位身上带着残留
      const seats = [[1, 0], [3, 1], [5, 0], [2, 2], [4, 1]];
      seats.forEach(([c, r], i) => {
        const t = E.out(clamp(S.B(1, 1.1, 0.15 + i * 0.3))); if (t <= 0 || k0b <= 0) return;
        const tx = 196 + c * 114 + r * 6, ty = 560 + r * 110 - 6, x = lerp(1120, tx, t), carrier = i === 1 || i === 3;
        person(x, ty, 0.42, carrier ? RES() : COL.dim, fade);
        if (carrier) for (let j = 0; j < 12; j++) { const u = (S.t * 0.3 + j / 12 + i * 0.2) % 1, a = j * 2.4 + i; dot(x + Math.cos(a) * (30 + 90 * u), ty + 20 - u * 110 + Math.sin(a) * 30, 6 + 6 * u, RES(), fade * 0.55 * (1 - u)); }
      });
      // 读数：有人进场就跳一下
      ctx.save(); ctx.globalAlpha *= k0b * fade;
      const gx = 120, gy = 1010, gw = 840, gh = 250, T = S.cues[1].dur + S.cues[2].dur, tt = clamp((S.t - S.beat(1)) / T);
      strokeR({ x: gx, y: gy, w: gw, h: gh }, COL.faint, 3, 8);
      txt('烟草成分读数', gx + 22, gy + 46, { size: 30, weight: 700, color: COL.dim });
      const f = x => { let v = 0.08 + 0.02 * Math.sin(x * 40); for (const [p, a] of [[0.2, 0.55], [0.42, 0.85]]) if (x > p) v += a * Math.exp(-(x - p) * 9) * clamp((x - p) * 40); return v; };
      ctx.strokeStyle = RES(); ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.beginPath();
      for (let i = 0; i <= 200; i++) { const x = i / 200; if (x > tt * 0.62 + 0.02) break; ctx[i ? 'lineTo' : 'moveTo'](gx + 20 + x * (gw - 40) / 0.64, gy + gh - 24 - f(x) * (gh - 90)); }
      ctx.stroke();
      ctx.restore();
      if (k2 > 0) { ctx.save(); ctx.globalAlpha *= E.out(S.F(2, 0.45, 0.6)) * fade; fillR({ x: 150, y: 872, w: 780, h: 112 }, rgba(COL.bg, 0.92), 14); strokeR({ x: 150, y: 872, w: 780, h: 112 }, BAD(), 5, 14); const w = txt('≈ 1–10 支', 190, 956, { size: 80, weight: 900, color: BAD() }); txt('烟的二手烟', 206 + w, 950, { size: 44, weight: 800 }); ctx.restore(); }
    }
    // 满地爬的小宝宝
    if (k3 > 0) {
      ctx.save(); ctx.globalAlpha *= k3;
      const gy = 800, bx = 400 + Math.sin(S.t * 1.2) * 26;
      line(90, gy, 990, gy, COL.accent2, 8);
      for (let i = 0; i < 40; i++) { const x = 110 + h1(i * 2.3) * 860; dot(x, gy - 14 - h1(i * 7.1) * 16, 7, RES(), 0.5); dot(x, gy - 14 - h1(i * 7.1) * 16 - ((S.t * 30 + i * 13) % 70), 4, RES(), 0.3); }
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.fillStyle = rgba(COL.ink, 0.12); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.ellipse(bx, gy - 130, 150, 78, -0.12, 0, 7); ctx.fill(); ctx.stroke();                 // 身体
      ctx.beginPath(); ctx.arc(bx + 190, gy - 210, 80, 0, 7); ctx.fill(); ctx.stroke();                          // 头
      const sw = Math.sin(S.t * 4) * 16;
      const hm = E.sm((Math.sin(S.t * 1.6) + 1) / 2);        // 一只手撑地，另一只往嘴里送
      ctx.beginPath(); ctx.moveTo(bx - 90, gy - 86); ctx.lineTo(bx - 120 - sw, gy - 14); ctx.moveTo(bx + 60, gy - 78); ctx.lineTo(bx + 50 + sw, gy - 14);
      ctx.moveTo(bx + 110, gy - 100); ctx.quadraticCurveTo(bx + 200, gy - 40, lerp(bx + 240, bx + 236, hm), lerp(gy - 18, gy - 176, hm)); ctx.stroke();
      dot(lerp(bx + 240, bx + 236, hm), lerp(gy - 18, gy - 176, hm), 10, RES(), 0.58);
      ring(bx + 214, gy - 224, 7, COL.ink, 5);
      tag('手往嘴里放', 780, 470, COL.ink, { size: 30, alpha: E.out(S.B(3, 0.5, 0.6)) });
      // 吃进去的灰尘：大人 1，宝宝 2
      const base = 1280, g = E.out(S.F(3, 0.5, 0.9));
      [['大人', 1, COL.dim, 230], ['宝宝', 2, RES(), 500]].forEach(([n, v, c, x]) => {
        const h = 110 * v * (n === '宝宝' ? g : 1);
        strokeR({ x, y: base - 60 - h, w: 150, h }, c, 5, 6); ctx.fillStyle = rgba(c, 0.4); ctx.fillRect(x, base - 60 - h, 150, h);
        txt(n, x + 75, base - 10, { size: 36, weight: 800, color: c, align: 'center' });
      });
      txt('吃进去的灰尘', 440, 930, { size: 38, weight: 700, color: COL.dim, align: 'center' });
      txt('2 倍', 840, base - 130, { size: 110, weight: 900, color: RES(), align: 'center', alpha: g });
      ctx.restore();
    }
  };

  // 结尾三格：飘着的一团 / 落在沙发上的一层 / 屋里不抽
  VIS.o_air = (r, S, k) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2; for (let i = 0; i < 50; i++) { const a = h1(i) * 6.283 + S.t * 0.25, d = Math.sqrt(h1(i * 3)) * r.h * 0.36; dot(cx + Math.cos(a) * d * 1.3, cy + Math.sin(a) * d, r.h * 0.07, AIR(), k * 0.45); } };
  VIS.o_res = (r, S, k) => {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, w = r.w * 0.62, h = r.h * 0.3;
    strokeR({ x: cx - w / 2, y: cy, w, h }, COL.accent, 5, 10, k); strokeR({ x: cx - w / 2, y: cy - h * 0.8, w, h: h * 0.8 }, COL.accent, 5, 10, k);
    for (let i = 0; i < 16; i++) { const x = cx - w / 2 + 14 + h1(i * 5) * (w - 28), y = cy - 6 - h1(i * 9) * h * 0.6; dot(x, y, 8, RES(), k * 0.58); ring(x, y, 12 + 3 * Math.sin(S.t * 3 + i), RES(), 2, k * 0.6); }
  };
  VIS.o_no = (r, S, k) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = r.h * 0.34; ring(cx, cy, R, BAD(), 8, k); line(cx - R * 0.7, cy + R * 0.7, cx + R * 0.7, cy - R * 0.7, BAD(), 8, k); line(cx - R * 0.5, cy, cx + R * 0.3, cy, COL.ink, 12, k); line(cx + R * 0.3, cy, cx + R * 0.5, cy, COL.sun, 12, k); };
})();
