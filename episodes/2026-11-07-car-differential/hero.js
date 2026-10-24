'use strict';
// 转弯时两个轮子怎么转得不一样快（差速器）—— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 blueprint + 画风 line（line 只管 2D）。
// 全片围着一组对比：掉头时内侧后轮走 8.8 米、外侧后轮走 13.6 米（普通轿车打满方向，按卡罗拉参数估算），而它们是同一台发动机带着转的。
// 开场 moment（3D）：俯拍一辆白色轿车在路口掉头，两个后轮各拖出一道弧（内侧蓝、外侧粉红），弧长弹出 8.8 米 / 13.6 米；
//   第二句车身变透明，发动机 → 传动轴 → 后桥亮起来，两个后轮上各冒一个问号。
// axle（3D）：同一辆车透视 → 两轮焊在一根整轴上，一掉头内侧轮搓着地打滑 → 镜头钻进后桥中间：整轴断开，塞进齿轮箱
//   → 壳子变透明：小齿轮带大齿轮（齿圈），齿圈带着齿轮架转 → 架子里两个行星小齿轮，左右各咬一个半轴齿轮
//   → 直行：小齿轮不自转，两边转速条一样高 → 拐弯：小齿轮自转，内侧条矮下去、外侧条高上来 → “差速器”。
// sum（2D）：开场那两道弧拉直成两根条：8.8 和 13.6，中线 11.2 是齿轮架；−2.4 / +2.4 → 8.8 + 13.6 = 2 × 11.2
//   → 后视：左轮踩在冰上空转、右轮不动，两边的劲一样小 → 车走不动。
// 颜色约定：内侧 / 左轮 = 蓝，外侧 / 右轮 = 粉红（COL.hot），齿圈和齿轮架 = 主题色，行星小齿轮 = 黄（COL.accent2）。
(() => {
  const INNER = COL.blue, OUTER = COL.hot, PAINT = '#E9EEF5', GLASS = '#1A2740', TIRE = '#1C1F26', STEEL = '#B9C3CF', DARK = '#3A4250';
  const WB = 2.7, TRACK = 1.53, WR = 0.32, RM = (4.33 + 2.80) / 2;            // 轴距、轮距、车轮半径；掉头时后轴中点的转弯半径
  const RIN = RM - TRACK / 2, ROUT = RM + TRACK / 2;                           // 内侧、外侧后轮的转弯半径（约 2.80 / 4.33 米）
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 34, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; const s = clamp(E.back(clamp(k)), 0, 1.2); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const R3 = { x: 0, y: 240, w: W, h: 1100 };                                  // 3D 画在内容区，到字幕上沿为止

  // ---------- 几何：锥齿轮（沿 z 轴放样：z=0 处半径 R0，z=h 处半径 R1；齿形是梯形，齿深 depth；中间可留孔） ----------
  function gearGeo(n, R0, R1, h, depth, rin = 0) {
    const F = [0, 0.18, 0.32, 0.52, 0.66], T = [0, 0, 1, 1, 0], M = n * F.length, pos = [];
    const ang = [], up = [];
    for (let i = 0; i < n; i++) F.forEach((f, j) => { ang.push((i + f) / n * Math.PI * 2); up.push(T[j]); });
    const P = (i, z) => { const k = i % M, rb = lerp(R0, R1, z / h), r = rb - depth * (rb / R0) * (1 - up[k]); return [r * Math.cos(ang[k]), r * Math.sin(ang[k]), z]; };
    const Q = (i, z) => { const k = i % M, r = rin * lerp(1, R1 / R0, z / h); return [r * Math.cos(ang[k]), r * Math.sin(ang[k]), z]; };
    const tri = (a, b, c) => pos.push(...a, ...b, ...c);
    for (let i = 0; i < M; i++) {
      const a0 = P(i, 0), b0 = P(i + 1, 0), a1 = P(i, h), b1 = P(i + 1, h), c0 = Q(i, 0), d0 = Q(i + 1, 0), c1 = Q(i, h), d1 = Q(i + 1, h);
      tri(a0, b0, b1); tri(a0, b1, a1);                                        // 外面一圈齿
      tri(a0, c0, d0); tri(a0, d0, b0);                                        // 底面
      tri(a1, b1, d1); tri(a1, d1, c1);                                        // 顶面
      if (rin > 0) { tri(c0, c1, d1); tri(c0, d1, d0); }                       // 中间的孔
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    return g;
  }
  const metal = (c, o = {}) => G3.mat(c, { metal: o.metal ?? 0.55, rough: o.rough ?? 0.32, flat: !!o.flat, side: 'double', emissive: o.emissive ?? 0.06 });
  const gear = (n, R0, R1, h, depth, c, rin = 0) => { const m = new THREE.Mesh(gearGeo(n, R0, R1, h, depth, rin), metal(c, { flat: true })); m.castShadow = m.receiveShadow = true; return m; };
  // 一个物体沿着 axis（'x' / 'y' / 'z' 或反向 '-x' ...）放，转动时改 spin.rotation.z
  function along(obj, axis) {
    const pivot = new THREE.Group(), spin = new THREE.Group(); spin.add(obj); pivot.add(spin);
    const q = { x: [0, Math.PI / 2, 0], '-x': [0, -Math.PI / 2, 0], y: [-Math.PI / 2, 0, 0], '-y': [Math.PI / 2, 0, 0], z: [0, 0, 0], '-z': [0, Math.PI, 0] }[axis];
    pivot.rotation.set(q[0], q[1], q[2]); pivot.userData.spin = spin; return pivot;
  }
  const rod = (r, len, c, o) => { const m = G3.cyl(r, r, len, c, o); m.rotation.x = Math.PI / 2; const g = new THREE.Group(); g.add(m); return g; };   // 沿 z 的一根杆

  // ---------- 车：后轴中点在原点，车头朝 +z，左侧是 +x ----------
  function carBody() {
    const s = new THREE.Shape();                                               // 侧面轮廓（shape 的 x 是车身前后方向，y 是高度），后轴在 z=0、前轴在 z=WB
    s.moveTo(3.55, 0.30);
    s.bezierCurveTo(3.66, 0.34, 3.68, 0.62, 3.6, 0.72);                        // 前保险杠
    s.bezierCurveTo(3.45, 0.86, 3.1, 0.9, 2.3, 0.96);                          // 引擎盖
    s.lineTo(-0.55, 0.99);                                                     // 腰线
    s.bezierCurveTo(-0.8, 0.99, -0.98, 0.96, -1.02, 0.86);                     // 后备箱尾
    s.bezierCurveTo(-1.06, 0.7, -1.06, 0.42, -0.98, 0.30);
    const arch = zc => { for (let i = 0; i <= 14; i++) { const a = Math.PI - Math.PI * i / 14; s.lineTo(zc + 0.43 * Math.cos(a), 0.31 + 0.43 * Math.sin(a)); } };
    s.lineTo(-0.48, 0.27); arch(0); s.lineTo(WB - 0.45, 0.24); arch(WB); s.lineTo(3.55, 0.30);
    const geo = new THREE.ExtrudeGeometry(s, { depth: 1.62, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.06, bevelSegments: 5, curveSegments: 24 });
    geo.translate(0, 0, -0.81); geo.rotateY(-Math.PI / 2);
    taper(geo, y => 1 - 0.1 * E.sm(clamp((y - 0.55) / 0.45)) - 0.05 * E.sm(clamp((0.4 - y) / 0.2)));   // 侧面上收、下摆内收，不是一块平板
    return geo;
  }
  function taper(geo, f) { const a = geo.attributes.position; for (let i = 0; i < a.count; i++) a.setX(i, a.getX(i) * f(a.getY(i))); a.needsUpdate = true; geo.computeVertexNormals(); }
  function cabinGeo(w, inset = 0) {                                            // 车窗那一截（inset > 0 时是压在上面的车顶）
    const s = new THREE.Shape(), a = inset, top = 1.42 - inset * 0.06;
    s.moveTo(-0.42 + a * 1.4, 0.96 + a * 0.9);
    s.bezierCurveTo(-0.25 + a, 1.16 + a * 0.4, 0.0 + a * 0.5, 1.38, 0.35 + a * 0.3, top);
    s.lineTo(1.25 - a * 0.3, top + 0.02);
    s.bezierCurveTo(1.5 - a * 0.5, top, 1.8 - a, 1.15 + a * 0.4, 2.0 - a * 1.6, 0.96 + a * 0.9);
    s.lineTo(-0.42 + a * 1.4, 0.96 + a * 0.9);
    const geo = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.05, bevelSegments: 4, curveSegments: 20 });
    geo.translate(0, 0, -w / 2); geo.rotateY(-Math.PI / 2);
    taper(geo, y => 1 - 0.2 * clamp((y - 0.96) / 0.47)); return geo;
  }
  function wheel() {
    const g = new THREE.Group(), pts = [];                                     // 轮胎：圆角截面绕轴旋转（Lathe 绕 y 轴，之后转到 x 轴）
    for (let i = 0; i <= 16; i++) { const a = -Math.PI / 2 + Math.PI * i / 16; pts.push(new THREE.Vector2(WR - 0.07 + 0.07 * Math.cos(a), 0.1 * Math.sin(a))); }
    pts.unshift(new THREE.Vector2(0.2, -0.1)); pts.push(new THREE.Vector2(0.2, 0.1));
    const tire = new THREE.Mesh(new THREE.LatheGeometry(pts, 48), G3.mat(TIRE, { rough: 0.9 })); tire.castShadow = true;
    const rim = G3.cyl(0.2, 0.2, 0.17, STEEL, { metal: 0.8, rough: 0.25, seg: 40 });
    const spin = new THREE.Group(); spin.add(tire, rim);
    for (let i = 0; i < 5; i++) {                                              // 五根轮辐：看得出轮子在转
      const sp = G3.box(0.05, 0.18, 0.035, '#DDE3EA', { metal: 0.8, rough: 0.2 }); sp.position.set(0, 0.1, 0.095);
      const arm = new THREE.Group(); arm.add(sp); arm.rotation.z = i * Math.PI * 2 / 5; spin.add(arm);
      const sp2 = sp.clone(); sp2.position.z = -0.095; arm.add(sp2);
    }
    const hub = G3.cyl(0.05, 0.05, 0.2, '#8A94A0', { metal: 0.8 }); spin.add(hub);
    tire.rotation.x = Math.PI / 2; rim.rotation.x = Math.PI / 2; hub.rotation.x = Math.PI / 2;
    // spin 里的东西轴向沿 z；整体转到 x 轴（车轮的轴）
    const pivot = new THREE.Group(); spin.rotation.order = 'XYZ'; pivot.add(spin); pivot.rotation.y = Math.PI / 2;
    g.add(pivot); g.userData.spin = spin; return g;
  }
  function buildCar(scene, o = {}) {
    const rig = new THREE.Group(), mats = [];
    const paint = G3.mat(PAINT, { metal: 0.35, rough: 0.3 }); mats.push(paint);
    const body = new THREE.Mesh(carBody(), paint); body.castShadow = true; body.receiveShadow = true;
    const glass = G3.mat(GLASS, { metal: 0.6, rough: 0.15 }); mats.push(glass);
    const cabin = new THREE.Mesh(cabinGeo(1.36), glass); cabin.castShadow = true;
    const roofM = G3.mat(PAINT, { metal: 0.35, rough: 0.3 }); mats.push(roofM);
    const roof = new THREE.Mesh(cabinGeo(1.4, 0.12), roofM); roof.position.y = 0.05;
    const lights = [];
    [-1, 1].forEach(sx => {
      const hl = G3.box(0.34, 0.08, 0.06, '#FFF6D8', { glow: true }); hl.position.set(sx * 0.58, 0.76, 3.56); hl.rotation.x = -0.5;
      const tl = G3.box(0.38, 0.09, 0.05, '#FF3B4E', { glow: true }); tl.position.set(sx * 0.56, 0.84, -1.03);
      lights.push(hl, tl);
    });
    const grille = G3.box(0.9, 0.12, 0.04, '#2A303A', { metal: 0.5, rough: 0.4 }); grille.position.set(0, 0.6, 3.66); grille.rotation.x = -0.15;
    const plateR = G3.box(0.5, 0.13, 0.03, '#2A303A', { rough: 0.6 }); plateR.position.set(0, 0.6, -1.07);
    lights.push(); mats.push(grille.material, plateR.material);
    const mirrorL = G3.box(0.16, 0.1, 0.12, PAINT, { metal: 0.35 }), mirrorR = mirrorL.clone(); mirrorL.position.set(0.9, 1.04, 1.78); mirrorR.position.set(-0.9, 1.04, 1.78); mats.push(mirrorL.material);
    const shell = new THREE.Group(); shell.add(body, cabin, roof, grille, plateR, mirrorL, mirrorR, ...lights);
    rig.add(shell);
    const wheels = {};
    [['rl', 1, 0], ['rr', -1, 0], ['fl', 1, WB], ['fr', -1, WB]].forEach(([k, sx, z]) => { const w = wheel(); w.position.set(sx * TRACK / 2, WR, z); rig.add(w); wheels[k] = w; });
    // 透视时露出来的：发动机、变速箱、传动轴
    const inner = new THREE.Group();
    const engine = G3.box(0.62, 0.42, 0.55, '#9AA6B4', { metal: 0.6, rough: 0.35 }); engine.position.set(0, 0.62, WB + 0.12);
    const box = G3.cyl(0.13, 0.17, 0.6, '#8A96A6', { metal: 0.6 }); box.rotation.x = Math.PI / 2; box.position.set(0, 0.45, WB - 0.45);
    const shaft = rod(0.045, WB - 0.75 - 0.42, STEEL, { metal: 0.8, rough: 0.25 }); shaft.position.set(0, 0.36, (WB - 0.75 + 0.42) / 2);
    inner.add(engine, box, shaft); rig.add(inner);
    scene.add(rig);
    return { rig, shell, wheels, inner, engine, shaft, mats, lights };
  }
  function setOp(m, op, cap = 1) {                                            // 改透明度；transparent 切换时材质要重新编译
    const want = op < 0.99; if (m.transparent !== want) { m.transparent = want; m.needsUpdate = true; }
    m.opacity = Math.min(op, cap); m.depthWrite = !want;
  }
  function xray(car, op) {                                                     // 车身透明度：1 实心，0 完全不见
    car.shell.visible = op > 0.01;
    car.mats.forEach(m => setOp(m, op, m === car.mats[1] ? 0.92 : 1));
    car.lights.forEach(l => setOp(l.material, op));
  }
  const spinWheel = (w, a) => { w.userData.spin.rotation.z = a; };          // 往前滚为正

  // ---------- 后桥和差速器（坐标原点在后轴中点，差速器中心在 (0, WR, 0)；放大约两倍画，好看清） ----------
  function buildDiff(parent) {
    const d = new THREE.Group(); d.position.set(0, WR, 0); parent.add(d);
    const ring = along(gear(37, 0.27, 0.22, 0.06, 0.03, COL.accent, 0.13), 'x'); ring.position.x = -0.22;     // 齿圈：齿面朝 +x
    const carrier = new THREE.Group();                                         // 齿轮架：随齿圈绕 x 轴转
    const flange = G3.torus(0.16, 0.025, COL.accent, { metal: 0.6, rough: 0.3 }); flange.rotation.y = Math.PI / 2; flange.position.x = -0.15;
    const hubR = G3.cyl(0.075, 0.075, 0.08, COL.accent, { metal: 0.6 }); hubR.rotation.z = Math.PI / 2; hubR.position.x = 0.23;
    const arms = [1, -1].map(s => { const a = G3.cyl(0.016, 0.016, 0.4, COL.accent, { metal: 0.6, rough: 0.3 }); a.rotation.z = Math.PI / 2; a.position.set(0.0, s * 0.215, 0); return a; });
    const pin = G3.cyl(0.022, 0.022, 0.44, '#E4E9F0', { metal: 0.8, rough: 0.2 });           // 十字轴：沿 y
    carrier.add(flange, hubR, ...arms, pin);
    const spiders = [1, -1].map(s => { const g = along(gear(12, 0.11, 0.07, 0.075, 0.024, COL.accent2, 0.022), s > 0 ? '-y' : 'y'); g.position.set(0, s * 0.19, 0);
      const mark = G3.box(0.035, 0.035, 0.08, '#FFFFFF', { glow: true }); mark.position.set(0.085, 0, 0.035); g.userData.spin.add(mark); carrier.add(g); return g; });
    const sides = [1, -1].map(s => { const g = along(gear(16, 0.13, 0.085, 0.07, 0.026, s > 0 ? INNER : OUTER, 0.03), s > 0 ? '-x' : 'x'); g.position.x = s * 0.2; d.add(g); return g; });
    // 半轴：从半轴齿轮伸到车轮，各带一道亮色的条纹（看得出它在转）
    const halves = [1, -1].map(s => { const len = TRACK / 2 - 0.2; const h = along(G3.cyl(0.032, 0.032, len, STEEL, { metal: 0.8, rough: 0.25 }), 'x');
      h.userData.spin.children[0].rotation.x = Math.PI / 2; h.userData.spin.children[0].position.z = 0; h.position.x = s * (0.2 + len / 2);
      const stripe = G3.box(0.012, 0.07, len * 0.9, s > 0 ? INNER : OUTER, { glow: true }); stripe.position.set(0, 0.03, 0); h.userData.spin.add(stripe); d.add(h); return h; });
    const pinion = along(gear(11, 0.1, 0.065, 0.09, 0.025, COL.accent, 0.03), '-z'); pinion.position.set(-0.04, 0, 0.37);
    d.add(ring, carrier, pinion);
    // 壳：中间一个“南瓜”加两边的桥管
    const hm = G3.mat('#7E8A9A', { metal: 0.65, rough: 0.35, side: 'double' });
    const pumpkin = new THREE.Mesh(new THREE.SphereGeometry(0.42, 48, 32), hm); pumpkin.scale.set(0.85, 0.92, 1); pumpkin.castShadow = true;
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.3, 32), hm); nose.rotation.x = Math.PI / 2; nose.position.z = 0.42;
    const tubes = [1, -1].map(s => { const t = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, TRACK / 2 - 0.42, 32), hm); t.rotation.z = Math.PI / 2; t.position.x = s * (0.33 + (TRACK / 2 - 0.42) / 2); return t; });
    const housing = new THREE.Group(); housing.add(pumpkin, nose, ...tubes); d.add(housing);
    // 整轴（开头那根“焊死”的轴）：左右两半，断开时各自往外退
    const solid = [1, -1].map(s => { const h = G3.cyl(0.05, 0.05, TRACK / 2, COL.accent2, { metal: 0.5, emissive: 0.25 }); h.rotation.z = Math.PI / 2; h.position.x = s * TRACK / 4; d.add(h); return h; });
    return { d, ring, carrier, spiders, sides, halves, pinion, housing, hm, solid, nose };
  }

  // ---------- 运动学：齿轮架角度 φc，差速角 D（内侧 −D、外侧 +D），行星齿轮自转 ψ ----------
  const WC = 2.6;                                                             // 齿轮架角速度（rad/s，画面上看得清的速度）
  function poseDiff(D, phic, delta) {
    D.ring.userData.spin.rotation.z = phic;
    D.carrier.rotation.x = phic;
    D.pinion.userData.spin.rotation.z = -phic * 3.4;
    D.sides[0].userData.spin.rotation.z = -(phic - delta);                    // 左（+x，掉头时的内侧）
    D.sides[1].userData.spin.rotation.z = phic + delta;
    D.halves[0].userData.spin.rotation.z = phic - delta;
    D.halves[1].userData.spin.rotation.z = phic + delta;
    D.spiders.forEach(g => { g.userData.spin.rotation.z = delta * 1.25; });
  }

  // =====================================================================================
  // 开场：路口掉头（3D 俯拍）
  // =====================================================================================
  const MO = G3.stage(({ scene }) => {
    const road = G3.plane(60, 60, '#2C3443', { rough: 0.95 }); road.rotation.x = -Math.PI / 2; road.receiveShadow = true; road.castShadow = false;
    const marks = new THREE.Group(), white = G3.mat('#E8ECF2', { rough: 0.8 }), yellow = G3.mat('#F2C230', { rough: 0.8 });
    const strip = (x, z, w, d, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.012, d), m); b.position.set(x, 0.006, z); b.receiveShadow = true; marks.add(b); };
    for (let z = -20; z < 20; z += 3) { strip(-2.2, z, 0.14, 1.6, white); strip(9.3, z, 0.14, 1.6, white); }   // 车道虚线
    [RM - 0.13, RM + 0.13].forEach(x => { strip(x, -12, 0.1, 18, yellow); });                                  // 双黄线，掉头口处断开
    for (let i = 0; i < 12; i++) strip(-4.6 + i * 1.2, 8.2, 0.55, 2.6, white);                                    // 人行横道
    const curbL = G3.box(0.3, 0.16, 60, '#8D97A8', { rough: 0.8 }); curbL.position.set(-5.4, 0.08, 0);
    const curbR = curbL.clone(); curbR.position.x = 12.6;
    scene.add(road, marks, curbL, curbR);
    const car = buildCar(scene);
    const diff = buildDiff(car.rig); diff.solid.forEach(s => (s.visible = false)); diff.d.visible = false;
    const glowAxle = G3.cyl(0.06, 0.06, TRACK, COL.accent, { glow: true }); glowAxle.rotation.z = Math.PI / 2; glowAxle.position.set(0, WR, 0); car.rig.add(glowAxle);
    const arc = (r, c) => { const pts = []; for (let i = 0; i <= 64; i++) { const a = Math.PI * i / 64; pts.push([RM - r * Math.cos(a), 0.03, r * Math.sin(a)]); } return G3.tube(pts, 0.09, c, { seg: 256 }); };
    const tin = arc(RIN, INNER), tout = arc(ROUT, OUTER);
    scene.add(tin, tout);
    return { car, diff, tin, tout, road, marks, curbL, curbR, glowAxle };
  }, { key: 2.3, fill: 1.25, rim: 1.2, keyPos: [-6, 14, 4], shadowExtent: 14 });

  function poseMoment(s) {                                                    // s：掉头进度 0..1（半圈）
    const th = Math.PI * s, o = MO.o;
    o.car.rig.position.set(RM - RM * Math.cos(th), 0, RM * Math.sin(th));
    o.car.rig.rotation.y = th;
    // 车轮：外侧轮转得比内侧快（真实情况，有差速器）
    const aIn = RIN * th / WR, aOut = ROUT * th / WR;
    spinWheel(o.car.wheels.rl, aIn); spinWheel(o.car.wheels.rr, aOut); spinWheel(o.car.wheels.fl, aIn * 1.1); spinWheel(o.car.wheels.fr, aOut * 1.05);
    G3.reveal(o.tin, s); G3.reveal(o.tout, s);
    return { th };
  }

  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, o = MO.o;
    const s = close ? 1 : E.io(clamp((u + 0.55) / 3.1));                       // 第 0 帧车已经在拐弯
    poseMoment(s);
    const xr = close ? 0.85 : E.io(S.B(1, 0.9));                               // 第二句：车身透明，露出传动
    xray(o.car, 1 - 0.78 * xr);
    o.glowAxle.visible = xr > 0.02; setOp(o.glowAxle.material, xr);
    o.diff.d.visible = close; if (close) { o.diff.housing.visible = true; setOp(o.diff.hm, 0.35); poseDiff(o.diff, S.u * WC, S.u * 0.9); }
    // 镜头：先贴着车（特写），再拉高看全两道弧
    const k = close ? 1 : E.io(clamp((u - 0.5) / 2.4));
    const p = o.car.rig.position, fwd = [Math.sin(o.car.rig.rotation.y), Math.cos(o.car.rig.rotation.y)];
    const tgt = [lerp(p.x + fwd[0] * 1.3, RM, k), 0, lerp(p.z + fwd[1] * 1.3, 0.7, k)];
    G3.orbit(MO, 180, lerp(62, 86, k), lerp(10, 19.5, k), tgt);
    G3.draw(MO, R3);
    if (close) momentRing(S);
    // 2D：弧长
    const la = close ? 1 : S.F(0, 0.6, 0.4), lb = close ? 1 : S.F(0, 0.72, 0.4);
    const pi = G3.project(MO, [RM, 0, RIN - 1.15]), po = G3.project(MO, [RM, 0, ROUT + 1.1]);
    popAt(pi.x, pi.y, la, () => chip('8.8 米', pi.x, pi.y, INNER, 1, 44));
    popAt(po.x, po.y, lb, () => chip('13.6 米', po.x, po.y, OUTER, 1, 52));
    const ld = close ? 0 : S.F(0, 0.8, 0.4) * (1 - S.B(1, 0.4));
    const pc = G3.project(MO, [RM, 0, 0.2]);
    popAt(pc.x, pc.y, ld, () => chip('外侧多跑 4.8 米', pc.x, pc.y, COL.ink, 1, 44, COL.bg));
    // 第二句：动力从发动机流到两个后轮
    if (xr > 0.05 && !close) {
      const e = G3.project(MO, o.car.engine), dc = G3.project(MO, o.car.rig.localToWorld(G3.v(0, WR, 0))),
        wl = G3.project(MO, o.car.wheels.rl), wr = G3.project(MO, o.car.wheels.rr);
      popAt(e.x, e.y + 90, E.out(S.W(1, '发动机', 0.4)), () => chip('同一台发动机', e.x, e.y + 90, COL.accent2, 1, 36));
      const q = S.W(1, '它们', 0.4);
      emote('what', wl.x - 40, wl.y - 70, q, { size: 80 }); emote('what', wr.x + 40, wr.y - 70, clamp(q * 1.3 - 0.3), { size: 80 });
    }
  };

  // 结尾那次：车底下的差速器处一圈亮环
  const momentRing = S => {
    const o = MO.o, dc = G3.project(MO, o.car.rig.localToWorld(G3.v(0, WR, 0))), k = E.out(clamp(S.u / 0.6));
    ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = COL.accent2; ctx.lineWidth = 7;
    const r = 58 + 10 * Math.sin(S.t * 5); ctx.beginPath(); ctx.arc(dc.x, dc.y, r, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  };
  HERO.momentClose = momentRing;

  // =====================================================================================
  // axle：透视、整轴打滑、钻进齿轮箱、行星齿轮
  // =====================================================================================
  const SCA = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'axle');
  const AX = G3.stage(({ scene }) => {
    const car = buildCar(scene);
    const diff = buildDiff(car.rig);
    const ground = G3.ground(40, 0, 0.32);
    const arc = (r, c) => { const pts = []; for (let i = 0; i <= 48; i++) { const a = Math.PI * 0.5 * i / 48; pts.push([RM - r * Math.cos(a), 0.02, r * Math.sin(a)]); } return G3.tube(pts, 0.07, c, { seg: 192 }); };
    const tin = arc(RIN, INNER), tout = arc(ROUT, OUTER);
    scene.add(ground, tin, tout);
    return { car, diff, tin, tout };
  }, { key: 2.2, fill: 1.3, rim: 1.0, keyPos: [5, 12, 6], shadowExtent: 8 });

  // 差速角 D(t)：从“一拐弯”开始转弯，内外差 ±21%（掉头时 8.8 : 13.6）
  function deltaAt(S, t) {
    if (!SCA) return 0;
    const tA = S.beat(6) + 0.15, k = clamp((t - tA) / 0.9);
    return WC * 0.21 * E.sm(k);
  }
  function Dint(S, t) { const n = 60, t0 = S.beat(5); if (t <= t0) return 0; let acc = 0; const h = (t - t0) / n; for (let i = 0; i < n; i++) acc += deltaAt(S, t0 + (i + 0.5) * h) * h; return acc; }

  function meter(x, y, v, c, label, a) {                                      // 一根转速条：v 是相对齿轮架的倍数
    fade(a, () => {
      const H0 = 230, w = 64, h = H0 * v / 1.3;
      fillR({ x: x - w / 2 - 6, y: y - H0 - 6, w: w + 12, h: H0 + 12 }, COL.panel, 10, 0.85); strokeR({ x: x - w / 2 - 6, y: y - H0 - 6, w: w + 12, h: H0 + 12 }, COL.line, 2, 10);
      fillR({ x: x - w / 2, y: y - h, w, h }, c, 6, 0.55); strokeR({ x: x - w / 2, y: y - h, w, h }, c, 4, 6);
      line(x - w / 2 - 14, y - H0 / 1.3, x + w / 2 + 14, y - H0 / 1.3, COL.ink, 3, 0.7, [8, 6]);
      txt(label, x, y + 40, { size: 30, weight: 800, color: c, align: 'center' });
    });
  }

  if (SCA) HERO.axle = S => {
    const o = AX.o, car = o.car, D = o.diff, t = S.t;
    const xr = E.io(S.B(0, 0.9));                                              // 车身变透明
    const tk = E.io(clamp((t - S.beat(1) + 0.2) / (S.cues[1].dur + 0.4)));     // 整轴掉头
    const zk = E.io(S.B(2, 1.5));                                              // 钻进后桥
    const sk = E.out(S.F(2, 0.3, 0.7)), hk = E.back(S.F(2, 0.5, 0.6));       // 整轴断开、齿轮箱出现
    const open = E.io(S.B(3, 0.9));                                            // 壳子透明
    const back = E.io(S.B(5, 1.4));                                            // 拉远看两个轮子
    // 车的姿态：转弯 → 回正
    const th = Math.PI * 0.5 * tk * (1 - zk);
    car.rig.position.set(RM - RM * Math.cos(th), 0, RM * Math.sin(th)); car.rig.rotation.y = th;
    G3.reveal(o.tin, tk); G3.reveal(o.tout, tk); o.tin.visible = o.tout.visible = zk < 0.98;
    setOp(o.tin.material, 1 - zk); setOp(o.tout.material, 1 - zk);
    xray(car, (1 - 0.82 * xr) * (1 - zk));
    car.inner.visible = zk < 0.9; car.wheels.fl.visible = car.wheels.fr.visible = zk < 0.9;
    // 转速
    const delta = deltaAt(S, t), Dd = Dint(S, t), phic = WC * S.u;
    const solidPhase = zk < 0.5;
    if (solidPhase) { spinWheel(car.wheels.rl, phic); spinWheel(car.wheels.rr, phic); }       // 整轴：两轮一样快
    else { spinWheel(car.wheels.rl, phic - Dd); spinWheel(car.wheels.rr, phic + Dd); }
    spinWheel(car.wheels.fl, phic); spinWheel(car.wheels.fr, phic);
    poseDiff(D, phic, Dd);
    // 整轴 / 齿轮箱
    D.solid.forEach((h, i) => { const s = i ? -1 : 1; h.visible = sk < 0.98; h.position.x = s * (TRACK / 4 + sk * 0.5); setOp(h.material, 1 - sk); });
    const showBox = hk > 0.01;
    [D.ring, D.carrier, D.pinion, ...D.sides, ...D.halves].forEach(m => (m.visible = showBox));
    D.housing.visible = showBox; D.housing.scale.setScalar(Math.max(0.01, clamp(hk, 0, 1.15)));
    setOp(D.hm, 1 - 0.95 * open);
    // 镜头
    const cr = car.rig.position, cf = [Math.sin(car.rig.rotation.y), Math.cos(car.rig.rotation.y)];
    const cam0 = [lerp(35, 180, tk), lerp(30, 66, tk), lerp(8.5, 10.5, tk), [cr.x + cf[0] * 1.35, 0.5, cr.z + cf[1] * 1.35 - 0.3 * tk]];
    const focus = [lerp(150, 58, open), lerp(28, 22, open), lerp(2.6, 1.45, open), [0, WR, 0.02]];
    const c4 = E.io(S.B(4, 1.2)), wide = [200, 24, 2.35, [0, WR + 0.02, 0]];
    let cam = zk < 1 ? cam0.map((v, i) => i < 3 ? lerp(v, focus[i], zk) : v.map((x, j) => lerp(x, focus[3][j], zk))) : focus;
    if (c4 > 0) cam = [lerp(cam[0], 200, c4), lerp(cam[1], 24, c4), lerp(cam[2], 1.25, c4), cam[3]];
    if (back > 0) cam = cam.map((v, i) => i < 3 ? lerp(v, wide[i], back) : v.map((x, j) => lerp(x, wide[3][j], back)));
    G3.orbit(AX, cam[0] + Math.sin(S.u * 0.4) * 2, cam[1], cam[2], cam[3]);
    G3.draw(AX, R3);

    // ---------- 2D 标签 ----------
    const L = (p, s, c, a, size = 34, dy = 0) => { if (a <= 0.01) return; const q = G3.project(AX, p); popAt(q.x, q.y + dy, a, () => chip(s, q.x, q.y + dy, c, 1, size)); };
    const wpos = w => w.getWorldPosition(G3.v(0, 0, 0));
    // 第 0、1 句：整轴、两轮一样快 → 内侧打滑
    if (zk < 0.6) {
      L(car.rig.localToWorld(G3.v(0, WR + 0.3, 0)), '一根整轴', COL.accent2, E.out(S.F(0, 0.45, 0.4)) * (1 - zk * 2), 36, -40);
      const wl = G3.project(AX, wpos(car.wheels.rl)), wr = G3.project(AX, wpos(car.wheels.rr));
      const ma = E.out(S.W(0, '一样快', 0.5)) * (1 - E.out(S.B(2, 0.5)));
      meter(170, 1230, 1, INNER, '左轮', ma); meter(910, 1230, 1, OUTER, '右轮', ma);
      fade(ma, () => txt('一样快', 540, 1150, { size: 40, weight: 900, color: COL.ink, align: 'center' }));
      // 打滑：内侧轮后面一串蹭出来的灰
      const sl = S.W(1, '搓着走', 0.4) * (1 - zk * 2);
      if (sl > 0.01) {
        for (let i = 0; i < 7; i++) { const ph = (S.t * 1.6 + i / 7) % 1, x = wl.x - 20 - ph * 120 + Math.sin(i * 7) * 30, y = wl.y + 20 - ph * 60;
          ctx.fillStyle = rgba(COL.ink, 0.28 * sl * (1 - ph)); ell(x, y, 24 + ph * 40, 18 + ph * 26); }
        popAt(wl.x, wl.y - 120, sl, () => chip('打滑 · 搓着走', wl.x, wl.y - 120, COL.hot, 1, 36));
      }
    }
    // 第 2 句：断开、齿轮箱
    const dc = D.d.getWorldPosition(G3.v(0, 0, 0));
    L(dc, '断开', COL.ink, E.out(S.F(2, 0.25, 0.35)) * (1 - S.F(2, 0.55, 0.3)), 34, -170);
    L(dc, '齿轮箱', COL.ink, E.out(S.F(2, 0.7, 0.4)) * (1 - E.out(S.B(3, 0.4))), 36, -230);
    // 第 3 句：大齿轮、传动轴
    const a3 = E.out(S.W(3, '大齿轮', 0.4)) * (1 - E.out(S.B(4, 0.4)));
    L(D.ring.localToWorld(G3.v(0, 0.3, 0)), '大齿轮', COL.accent, a3, 36, -30);
    L(D.pinion.localToWorld(G3.v(0, 0, -0.2)), '传动轴进来', COL.ink, E.out(S.F(3, 0.12, 0.4)) * (1 - E.out(S.B(4, 0.4))), 30, 60);
    L(D.d.localToWorld(G3.v(0.05, -0.32, 0)), '齿轮架一起转', COL.accent, E.out(S.W(3, '齿轮架', 0.4)) * (1 - E.out(S.B(4, 0.4))), 30, 30);
    // 第 4 句：两个小齿轮、左右半轴齿轮
    const a4 = E.out(S.W(4, '小齿轮', 0.4)) * (1 - E.out(S.B(5, 0.5)));
    L(D.spiders[0].getWorldPosition(G3.v()), '小齿轮', COL.accent2, a4, 34, -70);
    L(D.spiders[1].getWorldPosition(G3.v()), '小齿轮', COL.accent2, a4, 34, 70);
    L(D.sides[0].getWorldPosition(G3.v()).add(G3.v(0.12, 0, 0)), '连左轮', INNER, E.out(S.W(4, '分别', 0.4)) * (1 - E.out(S.B(5, 0.5))), 30, 120);
    L(D.sides[1].getWorldPosition(G3.v()).add(G3.v(-0.12, 0, 0)), '连右轮', OUTER, E.out(S.W(4, '两边', 0.4)) * (1 - E.out(S.B(5, 0.5))), 30, 120);
    // 第 5–8 句：转速条
    if (back > 0.05) {
      const wl = { x: 150 }, wr = { x: 930 };
      const rel = delta / WC, ma = E.out(S.F(5, 0.35, 0.5));
      meter(wl.x, 1230, 1 - rel, INNER, '左轮', ma); meter(wr.x, 1230, 1 + rel, OUTER, '右轮', ma);
      const sp = G3.project(AX, D.spiders[0].getWorldPosition(G3.v()));
      const same = E.out(S.F(5, 0.55, 0.4)) * (1 - E.out(S.B(6, 0.4)));
      popAt(W / 2, 330, same, () => chip('不自转 · 两边一样快', W / 2, 330, COL.ink, 1, 36, COL.bg));
      const turn = E.out(S.W(6, '自己转', 0.4)) * (1 - E.out(S.B(8, 0.4)));
      if (turn > 0.01) {                                                       // 小齿轮旁边一个转圈的箭头
        ctx.save(); ctx.globalAlpha *= turn; ctx.strokeStyle = COL.accent2; ctx.lineWidth = 8; ctx.lineCap = 'round';
        const a0 = S.t * 2.2; ctx.beginPath(); ctx.arc(sp.x, sp.y - 40, 70, a0, a0 + 4.4); ctx.stroke();
        const ex = sp.x + 70 * Math.cos(a0 + 4.4), ey = sp.y - 40 + 70 * Math.sin(a0 + 4.4), tg = a0 + 4.4 + Math.PI / 2;
        ctx.fillStyle = COL.accent2; ctx.beginPath(); ctx.moveTo(ex + Math.cos(tg) * 22, ey + Math.sin(tg) * 22); ctx.lineTo(ex + Math.cos(tg + 2.4) * 18, ey + Math.sin(tg + 2.4) * 18); ctx.lineTo(ex + Math.cos(tg - 2.4) * 18, ey + Math.sin(tg - 2.4) * 18); ctx.fill();
        ctx.restore();
        popAt(W / 2, 330, turn, () => chip('小齿轮自转了', W / 2, 330, COL.accent2, 1, 36));
      }
      const k7 = E.out(S.W(7, '外侧', 0.5)) * (1 - E.out(S.B(8, 0.3)));
      if (k7 > 0.01) {
        fade(k7, () => { arrow(wl.x + 70, 1120, wr.x - 70, 1120, COL.ink, 6, 1, 22); });
        popAt(wl.x, 940, k7, () => chip('少转', wl.x, 940, INNER, 1, 32)); popAt(wr.x, 940, k7, () => chip('多转', wr.x, 940, OUTER, 1, 32));
      }
      const k8 = E.back(S.W(8, '差速器', 0.45));
      const dp = G3.project(AX, dc);
      if (k8 > 0.01) popAt(dp.x, dp.y - 260, k8, () => chip('差速器', dp.x, dp.y - 260, COL.accent, 1, 64));
    }
  };

  // =====================================================================================
  // sum（2D）：两道弧拉直 → 加起来是两倍 → 冰上空转
  // =====================================================================================
  const PX = 66, X0 = 85;                                                      // 每米多少像素；条的左端
  HERO.sum = S => {
    const u = E.io(S.B(0, 1.8));                                               // 弧 → 直条
    const cx = 540, cy = 600, yIn = 540, yOut = 400, top = 1 - 0.7 * E.out(S.B(2, 0.6)), dy = 230 * (1 - E.io(S.B(2, 0.7)));
    ctx.save(); ctx.globalAlpha *= top; ctx.translate(0, dy);
    const strand = (r, y, c, lw) => {
      ctx.save(); ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
      const L = Math.PI * r;
      for (let i = 0; i <= 80; i++) { const s = i / 80, a = Math.PI * s, ax = cx - r * PX * Math.cos(a), ay = cy - r * PX * Math.sin(a), lx = X0 + L * PX * s, ly = y;
        const x = lerp(ax, lx, u), yy = lerp(ay, ly, u); i ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
      ctx.stroke(); ctx.restore();
    };
    fade(1 - u, () => { txt('掉头时后轮的两道弧', cx, cy + 60, { size: 30, weight: 700, color: COL.dim, align: 'center' }); });
    strand(RIN, yIn, INNER, 22); strand(ROUT, yOut, OUTER, 22);
    const ka = E.out(S.F(0, 0.35, 0.5));
    fade(ka, () => {
      txt('内侧 8.8 米', X0, yIn + 58, { size: 34, weight: 800, color: INNER });
      txt('外侧 13.6 米', X0, yOut - 34, { size: 34, weight: 800, color: OUTER });
    });
    // 中线：齿轮架 11.2
    const xm = X0 + 11.2 * PX, km = E.out(S.F(0, 0.5, 0.5));
    fade(km, () => {
      line(xm, yOut - 70, xm, yIn + 30, COL.accent, 5, 1, [14, 10]);
      chip('齿轮架 11.2', xm, yIn + 80, COL.accent, 1, 32);
    });
    const kd = E.out(S.W(0, '少走了', 0.5)), ke = E.out(S.W(0, '多走', 0.5));
    fade(kd, () => { const x1 = X0 + 8.8 * PX; line(x1, yIn, xm, yIn, INNER, 22, 0.3, [10, 8]); txt('−2.4', (x1 + xm) / 2, yIn - 28, { size: 36, weight: 900, color: INNER, align: 'center' }); });
    fade(ke, () => { const x1 = X0 + 13.6 * PX; fillR({ x: xm, y: yOut - 16, w: x1 - xm, h: 32 }, COL.ink, 6, 0.25); txt('+2.4', (x1 + xm) / 2, yOut + 64, { size: 36, weight: 900, color: OUTER, align: 'center' }); });
    ctx.restore();
    // 第 1 句：加起来是两倍
    const k1 = E.out(S.B(1, 0.5)) * (1 - E.out(S.B(2, 0.5)));
    ctx.save(); ctx.translate(0, dy);
    popAt(540, 740, k1, () => {
      const parts = [['8.8', INNER], [' + ', COL.ink], ['13.6', OUTER], [' = 2 × ', COL.ink], ['11.2', COL.accent]];
      segsA(parts, 540, 740, { size: 66, weight: 900, fam: F.disp, align: 'center' });
    });
    ctx.restore();
    // 第 2、3 句：后视，左轮在冰上空转
    const k2 = E.out(S.B(2, 0.6));
    if (k2 > 0.01) fade(k2, () => {
      const gy = 1250, lx = 330, rx = 750, ty = gy - 200;
      ctx.save(); ctx.translate(0, (1 - k2) * 60);
      // 车尾轮廓
      ctx.fillStyle = rgba(COL.ink, 0.12); ctx.strokeStyle = COL.ink; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(220, gy - 120); ctx.lineTo(220, gy - 300); ctx.quadraticCurveTo(230, gy - 350, 300, gy - 360); ctx.lineTo(400, gy - 470); ctx.lineTo(680, gy - 470); ctx.lineTo(780, gy - 360);
      ctx.quadraticCurveTo(850, gy - 350, 860, gy - 300); ctx.lineTo(860, gy - 120); ctx.closePath(); ctx.fill(); ctx.stroke();
      fillR({ x: 260, y: gy - 300, w: 100, h: 34 }, '#FF3B4E', 6); fillR({ x: 720, y: gy - 300, w: 100, h: 34 }, '#FF3B4E', 6);
      // 地面：左边一块冰
      line(90, gy, 990, gy, COL.ink, 4);
      ctx.fillStyle = 'rgba(190,235,255,0.55)'; ctx.beginPath(); ctx.ellipse(lx, gy + 8, 170, 22, 0, 0, Math.PI * 2); ctx.fill();
      // 后桥：中间的差速器
      line(lx, ty + 60, rx, ty + 60, STEEL, 16); ctx.fillStyle = '#7E8A9A'; ell(540, ty + 60, 62, 58); ctx.strokeStyle = COL.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(540, ty + 60, 62, 58, 0, 0, Math.PI * 2); ctx.stroke();
      const tireR = (x, spinv, c) => {                                       // 后视的轮胎：竖着的圆角条，胎纹往下走
        const r = { x: x - 52, y: gy - 230, w: 104, h: 230 };
        fillR(r, TIRE, 26); strokeR(r, c, 5, 26);
        ctx.save(); rr(r, 26); ctx.clip(); ctx.strokeStyle = rgba(COL.ink, 0.35); ctx.lineWidth = 6;
        for (let i = -1; i < 9; i++) { const y = r.y + ((i * 30 + spinv) % 270 + 270) % 270 - 20; ctx.beginPath(); ctx.moveTo(r.x + 10, y); ctx.lineTo(r.x + r.w - 10, y + 14); ctx.stroke(); }
        ctx.restore();
      };
      const spinL = S.t * 900 * E.out(S.F(2, 0.6, 0.4));
      tireR(lx, spinL, INNER); tireR(rx, 0, OUTER);
      const ks = E.out(S.F(2, 0.6, 0.4));
      if (ks > 0.01) {                                                         // 冰渣往后飞
        for (let i = 0; i < 10; i++) { const ph = (S.t * 2.2 + i / 10) % 1, x = lx + (h1(i) - 0.5) * 160 * ph, y = gy - 10 - Math.sin(ph * Math.PI) * 120 - h1(i + 3) * 40;
          ctx.fillStyle = rgba('#E6F7FF', ks * (1 - ph)); ell(x, y, 7, 7); }
        popAt(lx, gy - 300 - 30, ks, () => chip('空转', lx, gy - 330, INNER, 1, 36));
      }
      // 第 3 句：两边的劲一样小
      const k3 = E.out(S.B(3, 0.5));
      if (k3 > 0.01) {
        const small = (x, c) => { arrow(x, gy + 70, x, gy + 22, c, 7, 1, 18); };
        small(lx, INNER); small(rx, OUTER);
        popAt(rx, gy - 330, k3, () => chip('也只有一点点劲', rx, gy - 330, OUTER, 1, 32));
        const k4 = E.out(S.W(3, '走不动', 0.4));
        popAt(540, 720, k4, () => chip('车走不动', 540, 720, COL.hot, 1, 46));
      }
      ctx.restore();
    });
  };

  // =====================================================================================
  // 封面：路口掉头到一半的白车，后面拖着两道弧（不画路面，被抠成贴纸）
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, o = MO.o;
    posterBg('#FFC21A', '#E5482B', { x: b.x + b.w / 2, y: b.y + b.h / 2 });
    poseMoment(0.62); xray(o.car, 1); o.glowAxle.visible = false; o.diff.d.visible = false;
    o.road.visible = o.marks.visible = o.curbL.visible = o.curbR.visible = false;
    const p = o.car.rig.position, th = o.car.rig.rotation.y, c = [p.x + Math.sin(th) * 1.0, 0.55, p.z + Math.cos(th) * 1.0];
    G3.orbit(MO, th * 180 / Math.PI + 38, 28, S.wide ? 11.5 : 9.6, [c[0] - Math.sin(th) * 1.4, c[1], c[2] - Math.cos(th) * 1.4]);
    G3.draw(MO, b);
    o.road.visible = o.marks.visible = o.curbL.visible = o.curbR.visible = true;
  };
})();
