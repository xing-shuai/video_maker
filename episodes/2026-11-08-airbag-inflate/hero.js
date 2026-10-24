'use strict';
// 安全气囊怎么一眨眼就鼓满 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 dusk + 画风 flat。
// 全片围着一组对比：气囊从撞上到鼓满一般不到十分之一秒（60–80 毫秒），眨一次眼要 0.1–0.4 秒。
// 开场 moment（3D，第一视角）：坐在驾驶座上看方向盘，第 0.4 秒盖板裂开、气袋冲着你鼓出来；右上角一只眼睛才眨到一半。
//   第二句：气袋倒放缩回方向盘里，盖板合上 —— 平时它就折在这里。
// inflate（3D + 下面一条毫秒时间轴）：传感器 → 电流顺着线到方向盘中间 → 气体发生器被拉出来放大、剖开：点火器、一圈药片
//   → 药片烧起来、气体从四周小孔喷出 → 放回去：盖板沿缝两开、气袋鼓满 → 时间轴上“鼓满”落在眨眼之前
//   → 转到背面看排气孔 → 碰撞假人的头压上来，气从孔里排出，袋子边瘪边接住。
// safe（2D 侧视）：贴得太近会被它撞 → 系安全带、胸口离方向盘 ≥25 厘米（一根筷子）→ 孩子坐后排。
(() => {
  const BAG = '#F3F1EC', LEATHER = '#2A2D35', TRIM = '#3A3F49', STEEL = '#B8C1CC', PELLET = '#D9C48C', GAS = '#CFF6FF', DUMMY = '#F2C230';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 34, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; const s = clamp(E.back(clamp(k)), 0, 1.2); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  function setOp(m, op) { const want = op < 0.99; if (m.transparent !== want) { m.transparent = want; m.needsUpdate = true; } m.opacity = op; m.depthWrite = !want; }

  // ---------- 小工具：圆角块（挤出一个圆角矩形，带倒角） ----------
  function rbox(w, h, d, r, c, o = {}) {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const bv = Math.min(d * 0.35, r * 0.6);
    const g = new THREE.ExtrudeGeometry(s, { depth: d - 2 * bv, bevelEnabled: true, bevelThickness: bv, bevelSize: bv, bevelSegments: 4, curveSegments: 12 });
    g.translate(0, 0, -(d - 2 * bv) / 2);
    const m = new THREE.Mesh(g, G3.mat(c, { rough: o.rough ?? 0.55, metal: o.metal ?? 0.1 })); m.castShadow = m.receiveShadow = true; return m;
  }

  // ---------- 方向盘 + 气囊模块：盘面朝 +z（司机那边），中心在原点 ----------
  function buildWheel() {
    const g = new THREE.Group(), tilt = new THREE.Group(); g.add(tilt); tilt.rotation.x = -0.3;
    const rimGeo = new THREE.TorusGeometry(0.19, 0.019, 28, 120);
    const rim = new THREE.Mesh(rimGeo, G3.mat(LEATHER, { rough: 0.7 })); rim.castShadow = true;
    const spokes = [[-0.115, -0.005, 0.1, 0.045], [0.115, -0.005, 0.1, 0.045], [0, -0.12, 0.05, 0.1]].map(([x, y, w, h]) => { const b = rbox(w, h, 0.022, 0.012, TRIM, { metal: 0.3 }); b.position.set(x, y, -0.005); return b; });
    const cup = G3.cyl(0.085, 0.07, 0.07, '#1E2127', { rough: 0.6 }); cup.rotation.x = Math.PI / 2; cup.position.z = -0.035;
    const column = G3.cyl(0.035, 0.045, 0.32, '#1E2127', { rough: 0.6 }); column.rotation.x = Math.PI / 2; column.position.z = -0.22;
    // 盖板：沿一道横缝分成上下两片，各自绕外边翻开
    const flapM = G3.mat(TRIM, { rough: 0.5, metal: 0.15 });
    const mkFlap = (h, up) => {
      const piv = new THREE.Group(), b = rbox(0.17, h, 0.03, 0.02, TRIM, { metal: 0.15 }); b.material = flapM;
      b.position.y = up ? -h / 2 : h / 2; piv.add(b); piv.position.set(0, up ? 0.065 : -0.055, 0.02); return piv;
    };
    const flapU = mkFlap(0.068, true), flapD = mkFlap(0.052, false);
    const seam = G3.box(0.16, 0.003, 0.002, '#11131A', { glow: true }); seam.position.set(0, -0.003, 0.0365);
    // 折好的气袋（盖板后面一块叠着褶子的布）
    const folded = new THREE.Group();
    for (let i = 0; i < 5; i++) { const p = rbox(0.13 - i * 0.008, 0.09, 0.009, 0.01, BAG, { rough: 0.9 }); p.position.z = -0.002 - i * 0.009; folded.add(p); }
    // 气体发生器：一只扁圆金属罐，四周一圈出气小孔（装在盖板和折叠气袋后面）
    const inflator = new THREE.Group(); inflator.position.z = -0.05;
    const can = G3.cyl(0.035, 0.035, 0.026, STEEL, { metal: 0.85, rough: 0.25 }); can.rotation.x = Math.PI / 2; inflator.add(can);
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, h = G3.cyl(0.004, 0.004, 0.006, '#22252B'); h.rotation.z = Math.PI / 2; h.rotation.y = -a; h.position.set(0.035 * Math.cos(a), 0.035 * Math.sin(a), 0); inflator.add(h); }
    // 鼓起来的气袋：一个扁的布枕头，腰上一圈缝线，背面两个排气孔
    const bag = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.3, 64, 40), G3.mat(BAG, { rough: 0.85 })); body.scale.set(1, 0.9, 0.5); body.castShadow = true;
    const seamRing = new THREE.Mesh(new THREE.TorusGeometry(0.298, 0.004, 8, 120), G3.mat('#D8D4CB', { rough: 0.9 })); seamRing.scale.set(1, 0.9, 1);
    const vents = [-1, 1].map(s => { const v = new THREE.Mesh(new THREE.CircleGeometry(0.024, 32), G3.mat('#1C1E24', { side: 'double' }));
      const p = new THREE.Vector3(s * 0.15, 0.1, 0); p.z = -0.5 * 0.3 * Math.sqrt(Math.max(0, 1 - (p.x / 0.3) ** 2 - (p.y / 0.27) ** 2)) - 0.002;
      v.position.copy(p); v.lookAt(p.x * 1.6, p.y * 1.6, p.z * 3); bag.add(v); return v; });
    // 正面一圈缝线：一眼看得出是缝起来的布袋，不是一个球
    const zf = r => 0.5 * 0.3 * Math.sqrt(Math.max(0, 1 - (r / 0.3) ** 2)) + 0.002;
    const front = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.0035, 8, 96), G3.mat('#CFCAC0', { rough: 0.9 })); front.scale.set(1, 0.9, 1); front.position.z = zf(0.16);
    bag.add(body, seamRing, front); bag.visible = false;
    tilt.add(rim, ...spokes, cup, column, flapU, flapD, seam, folded, inflator, bag);
    return { g, tilt, flapU, flapD, seam, folded, inflator, bag, body, vents, flapM };
  }
  // 气袋：k = 鼓起的程度 0..1，squash = 被压扁的程度 0..1
  function poseBag(w, k, squash = 0) {
    const s = Math.max(0.001, k);
    w.bag.visible = k > 0.01; w.folded.visible = k < 0.25;
    w.bag.scale.set(s * (1 - 0.06 * squash), s * (1 - 0.04 * squash), s * (1 - 0.42 * squash));
    w.bag.position.z = 0.02 + 0.15 * s * (1 - 0.42 * squash);
    const open = clamp(k * 3);
    w.flapU.rotation.x = -1.9 * E.out(open); w.flapD.rotation.x = 1.7 * E.out(open);
    w.seam.visible = open < 0.05;
  }

  // ---------- 碰撞假人（只要头、脖子和上身；头侧面贴着黑黄相间的标记） ----------
  function dummyDecal() {
    const c = new OffscreenCanvas(128, 128), x = c.getContext('2d');
    x.fillStyle = DUMMY; x.fillRect(0, 0, 128, 128);
    x.fillStyle = '#16161A'; x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, 60, 0, Math.PI / 2); x.fill(); x.beginPath(); x.moveTo(64, 64); x.arc(64, 64, 60, Math.PI, Math.PI * 1.5); x.fill();
    x.strokeStyle = '#16161A'; x.lineWidth = 6; x.beginPath(); x.arc(64, 64, 60, 0, Math.PI * 2); x.stroke();
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
  }
  function buildDummy() {
    const g = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.1, 48, 32), G3.mat(DUMMY, { rough: 0.45, metal: 0.1 })); head.scale.set(0.9, 1.08, 1); head.castShadow = true;
    const dec = new THREE.Mesh(new THREE.CircleGeometry(0.045, 40), new THREE.MeshStandardMaterial({ map: dummyDecal(), roughness: 0.5 }));
    dec.position.set(0.091, 0.01, 0); dec.rotation.y = Math.PI / 2;
    const neck = G3.cyl(0.035, 0.04, 0.09, '#2A2D35', { rough: 0.6 }); neck.position.y = -0.13;
    const torso = rbox(0.3, 0.36, 0.15, 0.07, DUMMY, { rough: 0.5 }); torso.position.set(0, -0.36, 0.05);
    const shoulders = G3.cyl(0.05, 0.05, 0.34, DUMMY, { rough: 0.5 }); shoulders.rotation.z = Math.PI / 2; shoulders.position.set(0, -0.2, 0.05);
    const belt = G3.box(0.05, 0.44, 0.012, COL.accent2, { rough: 0.6 }); belt.rotation.z = 0.75; belt.position.set(0, -0.34, -0.03);
    const hg = new THREE.Group(); hg.add(head, dec); g.add(hg, neck, torso, shoulders, belt);
    return { g, hg };
  }

  // =====================================================================================
  // 开场：第一视角，坐在驾驶座上
  // =====================================================================================
  const MO = G3.stage(({ scene }) => {
    const w = buildWheel();
    const dash = rbox(1.9, 0.3, 0.5, 0.08, '#262A33', { rough: 0.7 }); dash.position.set(0, -0.02, -0.45);
    const hood = rbox(1.3, 0.06, 0.14, 0.03, '#1E2229', { rough: 0.7 }); hood.position.set(0, 0.12, -0.25);   // 仪表罩
    const gauges = [-0.16, 0.16].map(x => { const d = G3.disc(0.0, 0.07, '#0E1016'); d.position.set(x, 0.07, -0.19); d.rotation.x = -0.25; return d; });
    scene.add(w.g, dash, hood, ...gauges);
    return { w, cab: [dash, hood, ...gauges] };
  }, { key: 1.7, fill: 1.5, rim: 0.8, keyPos: [1.5, 3, 2.5], shadowExtent: 2 });
  const RM = { x: 0, y: 240, w: W, h: 1100 };

  function windshield(S) {                                                    // 挡风玻璃外面：傍晚的路（2D，画在 3D 下面）
    const g = ctx.createLinearGradient(0, 240, 0, 760); g.addColorStop(0, '#5E4A9A'); g.addColorStop(0.6, '#F09A7A'); g.addColorStop(1, '#FFC98A');
    ctx.fillStyle = g; ctx.fillRect(0, 240, W, 560);
    ctx.fillStyle = '#3B3550'; ctx.beginPath(); ctx.moveTo(0, 800); ctx.lineTo(500, 640); ctx.lineTo(580, 640); ctx.lineTo(W, 800); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,210,0.8)'; ctx.lineWidth = 6;
    for (let i = 0; i < 4; i++) { const t = ((S.t * 0.6 + i / 4) % 1), y = lerp(650, 800, t * t), x = 540 + (y - 640) * 0.05; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 2, y + 10 + 30 * t); ctx.stroke(); }
    ctx.fillStyle = '#1A1726'; ctx.beginPath(); ctx.moveTo(0, 240); ctx.lineTo(120, 240); ctx.lineTo(0, 700); ctx.fill();          // 左右 A 柱
    ctx.beginPath(); ctx.moveTo(W, 240); ctx.lineTo(W - 120, 240); ctx.lineTo(W, 700); ctx.fill();
  }
  function beltStrap(a) {                                                     // 第一视角里，从左肩斜过胸前的安全带
    fade(a, () => { ctx.save(); ctx.beginPath(); ctx.rect(0, 240, W, 1100); ctx.clip();
      ctx.fillStyle = '#3B3F4A'; ctx.beginPath(); ctx.moveTo(-40, 1080); ctx.lineTo(80, 1060); ctx.lineTo(460, 1400); ctx.lineTo(300, 1400); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = COL.accent2; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(10, 1072); ctx.lineTo(380, 1400); ctx.stroke(); ctx.restore(); });
  }
  function eye(x, y, r, closed, a = 1) {                                      // 一只眼睛：closed 0 睁开，1 闭上
    fade(a, () => {
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2B2140'; ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#E9B48F'; ctx.beginPath(); ctx.rect(-r * 1.1, -r * 0.7, r * 2.2, r * 1.3 * closed); ctx.fill();   // 眼皮往下盖
      ctx.strokeStyle = '#2B2140'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.6, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-r, -r * 0.7 + r * 1.3 * closed); ctx.lineTo(r, -r * 0.7 + r * 1.3 * closed); ctx.stroke();
      ctx.restore();
    });
  }

  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, w = MO.o.w;
    // 第 0.35 秒撞上，0.45–1.05 秒鼓满（慢放）；第二句开头倒放缩回去
    const k = close ? 0 : clamp((u - 0.7) / 1.1) * (1 - E.io(S.B(1, 1.1)));
    poseBag(w, 0.62 * E.out(k));
    const hit = close ? 0 : Math.exp(-Math.max(0, u - 0.65) * 6) * (u > 0.65 ? 1 : 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 240, W, 1100); ctx.clip();
    ctx.translate(Math.sin(u * 60) * 14 * hit, Math.cos(u * 47) * 10 * hit);
    windshield(S);
    G3.orbit(MO, close ? 0 : lerp(14, 42, E.io(clamp((u - 0.4) / 1.6))), close ? 20 : 17, close ? 1.3 : 1.25, [0, 0.04, 0.0]);
    G3.draw(MO, { x: -40, y: 240, w: W + 80, h: 1100 });
    // 展开时喷出的一阵白粉（叠袋时撒的粉）
    const puff = clamp((u - 0.75) / 1.4);
    if (!close && puff > 0 && puff < 1) {
      const hub = G3.project(MO, w.tilt.localToWorld(G3.v(0, 0, 0.05)));
      for (let i = 0; i < 26; i++) { const a = h1(i * 3.1) * Math.PI * 2, r = 120 + 420 * puff * (0.5 + h1(i + 7)), x = hub.x + Math.cos(a) * r, y = hub.y + Math.sin(a) * r * 0.7;
        ctx.fillStyle = `rgba(255,255,255,${0.35 * (1 - puff)})`; ctx.beginPath(); ctx.arc(x, y, 18 + 50 * puff * h1(i + 2), 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
    if (close) {
      beltStrap(1);
      const hub = G3.project(MO, w.tilt.localToWorld(G3.v(0, 0, 0.03)));
      ctx.save(); ctx.strokeStyle = COL.accent2; ctx.lineWidth = 8; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -S.t * 40;
      ctx.beginPath(); ctx.ellipse(hub.x, hub.y, 190, 130, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      return;
    }
    // 右上：一只眼睛正在眨，才眨到一半，气袋已经鼓满
    const blink = clamp((u - 0.75) / 3.2);                                    // 慢放成同样的倍数：眨一次 ≈ 气袋的两三倍长
    const kb = E.out(clamp((u - 0.25) / 0.3)) * (1 - E.out(S.B(1, 0.6)));
    eye(880, 330, 62, Math.sin(Math.PI * blink) * 0.95, kb);
    popAt(880, 420, kb * clamp((u - 1.8) * 4), () => chip('才眨到一半', 860, 425, COL.ink, 1, 38, COL.bg));
    popAt(540, 1260, E.out(clamp((u - 1.8) * 4)) * (1 - E.out(S.B(1, 0.6))), () => chip('慢放 · 实际不到 0.1 秒', 540, 1260, COL.panel, 1, 30));
    // 第二句：缩回去以后，指出它平时藏在哪
    const kh = E.out(S.F(1, 0.25, 0.4));
    if (kh > 0.01) {
      const hub = G3.project(MO, w.tilt.localToWorld(G3.v(0, 0, 0.03)));
      ctx.save(); ctx.globalAlpha *= kh; ctx.strokeStyle = COL.accent2; ctx.lineWidth = 7; ctx.setLineDash([16, 10]); ctx.beginPath(); ctx.ellipse(hub.x, hub.y, 190, 130, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      popAt(hub.x, hub.y - 190, kh, () => chip('平时折在这里', hub.x, hub.y - 190, COL.accent2, 1, 36));
      emote('what', hub.x + 230, hub.y - 140, S.W(1, '凭什么', 0.4), { size: 90 });
    }
  };

  // =====================================================================================
  // inflate：传感器 → 气体发生器 → 鼓满 → 排气孔
  // =====================================================================================
  const SCI = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'inflate');
  const PORTS = 8, NP = 160;
  const IN = G3.stage(({ scene }) => {
    const w = buildWheel(); w.g.position.set(0, 0.35, 0);
    const d = buildDummy(); d.g.position.set(0, 0.52, 0.62);
    const ecu = rbox(0.14, 0.04, 0.1, 0.01, '#3C4250', { metal: 0.4 }); ecu.position.set(0.0, -0.1, -0.15);
    const led = G3.sphere(0.008, COL.hot, { glow: true }); led.position.set(0.05, -0.078, -0.12);
    const wire = G3.tube([[0, -0.08, -0.15], [0, -0.02, -0.26], [0, 0.12, -0.34], [0, 0.3, -0.18], [0, 0.35, -0.06]], 0.006, COL.hot, { seg: 120 });
    // 放大剖开的气体发生器：开口的罐、中间的点火器、两圈药片、出气孔
    const big = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.026, 48, 1, true, 0, Math.PI * 1.45), G3.mat(STEEL, { metal: 0.85, rough: 0.25, side: 'double' }));
    const floor = G3.cyl(0.035, 0.035, 0.003, STEEL, { metal: 0.85, rough: 0.3 }); floor.position.y = -0.0115;
    const igniter = G3.cyl(0.007, 0.007, 0.018, '#C9563F', { metal: 0.3, rough: 0.4 });
    const pellets = [];
    [[0.016, 9], [0.026, 14]].forEach(([r, n], ring) => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ring * 0.2, p = G3.cyl(0.0042, 0.0042, 0.003, PELLET, { rough: 0.7 }); p.position.set(r * Math.cos(a), -0.008 + ring * 0.004, r * Math.sin(a)); big.add(p); pellets.push({ m: p, r, a }); } });
    const ports = []; for (let i = 0; i < PORTS; i++) { const a = i / PORTS * Math.PI * 2, h = G3.cyl(0.0035, 0.0035, 0.005, '#14161B'); h.rotation.z = Math.PI / 2; h.rotation.y = -a; h.position.set(0.0352 * Math.cos(a), 0.004, 0.0352 * Math.sin(a)); big.add(h); ports.push(a); }
    big.add(shell, floor, igniter); big.rotation.x = 0.55; big.visible = false;
    const gas = G3.points(Array.from({ length: NP }, () => [0, 0, 0]), GAS, 0.055, { opacity: 0.9 }); gas.frustumCulled = false;   // 点是逐帧挪的，别按建模时的包围球剔掉
    const ground = G3.ground(6, -0.4, 0.25);
    scene.add(w.g, d.g, ecu, led, wire, big, gas, ground);
    return { w, d, ecu, led, wire, big, pellets, ports, gas, igniter };
  }, { key: 1.9, fill: 1.4, rim: 1.2, keyPos: [2, 3, 3], shadowExtent: 2 });

  const rnd = mulberry(11), GP = Array.from({ length: NP }, (_, i) => ({ port: i % PORTS, d: rnd(), sp: 0.6 + rnd() * 0.6, up: (rnd() - 0.5) * 0.6 }));
  // 毫秒时间轴：每句旁白对应的“真实时间”区间（毫秒），画面是慢放，下面这条轴告诉你实际是几毫秒
  const MS = [[0, 25], [25, 30], [30, 38], [38, 65], [65, 75], [75, 85], [85, 120]];
  function msAt(S) { if (!SCI) return 0; for (let i = MS.length - 1; i >= 0; i--) if (S.t >= S.beat(i)) return lerp(MS[i][0], MS[i][1], E.io(clamp((S.t - S.beat(i)) / S.cues[i].dur))); return 0; }

  function timeline(S, a) {
    fade(a, () => {
      const x0 = 110, x1 = 970, y = 1150, ms = msAt(S), X = v => lerp(x0, x1, v / 120);
      card({ x: 80, y: 1030, w: 920, h: 280 }, {});
      txt('实际时间（毫秒）', x0, 1072, { size: 26, weight: 700, color: COL.dim });
      line(x0, y, x1, y, COL.faint, 6);
      for (let v = 0; v <= 120; v += 20) { line(X(v), y - 10, X(v), y + 10, COL.faint, 3); txt(String(v), X(v), y + 40, { size: 22, color: COL.dim, align: 'center', fam: F.disp }); }
      fillR({ x: x0, y: y - 8, w: X(ms) - x0, h: 16 }, COL.accent, 8);
      ctx.fillStyle = COL.accent; ell(X(ms), y, 14, 14);
      txt(Math.round(ms) + ' 毫秒', x1, 1076, { size: 40, weight: 900, color: COL.accent, align: 'right', fam: F.disp });
      // 鼓满的区间（60–80）
      const kf = E.out(S.W(4, '鼓满', 0.4));
      if (kf > 0.01) { fillR({ x: X(60), y: y - 34, w: X(80) - X(60), h: 68 }, COL.accent2, 8, 0.28 * kf); popAt(X(70), y - 56, kf, () => chip('鼓满', X(70), y - 56, COL.accent2, 1, 28)); }
      // 眨一次眼：从 0 开始，至少 100 毫秒，一直伸到画面外（最长 400）
      const kb = E.out(S.W(4, '眨', 0.5));
      if (kb > 0.01) {
        const by = y + 80, bw = (x1 + 60 - x0) * kb;
        ctx.save(); ctx.beginPath(); ctx.rect(x0, by - 24, x1 - x0 + 30, 48); ctx.clip();
        fillR({ x: x0, y: by - 18, w: bw, h: 36 }, COL.hot, 18, 0.55); ctx.restore();
        txt('眨一次眼 0.1–0.4 秒 →', x0 + 12, by + 11, { size: 30, weight: 900, color: COL.ink });
      }
    });
  }

  if (SCI) HERO.inflate = S => {
    const o = IN.o, w = o.w, t = S.t;
    // ----- 进度 -----
    const zoom = E.io(S.B(1, 1.0)) * (1 - E.io(S.B(3, 0.9)));                // 拉近看气体发生器
    const pull = E.back(S.W(1, '气体发生器', 0.6)) * (1 - E.io(S.B(3, 0.7)));  // 放大的发生器拉出来
    const burn = clamp((t - S.beat(2) - S.cues[2].dur * 0.2) / (S.cues[2].dur * 0.6));   // 药片烧起来
    const inflateK = E.out(clamp((t - S.beat(3) - 0.5) / Math.max(0.8, S.cues[3].dur - 0.8)));
    const toBack = E.io(S.B(5, 1.2));                                          // 转到背面看排气孔
    const press = E.io(clamp((t - S.beat(6) - 0.2) / (S.cues[6].dur * 0.7)));    // 头压上来
    // ----- 3D 姿态 -----
    poseBag(w, inflateK, press);
    w.flapM.opacity = 1;
    setOp(w.flapM, 1 - 0.75 * zoom * (1 - inflateK));                          // 盖板变透明，露出后面的发生器
    o.big.visible = pull > 0.01; o.big.scale.setScalar(Math.max(0.01, pull) * 4.2);
    o.big.position.set(0.0, 0.35 + 0.1 * pull, 0.18 + 0.12 * pull);
    o.big.rotation.y = S.u * 0.25;
    o.pellets.forEach((p, i) => { const k = clamp(burn * 1.4 - (p.r > 0.02 ? 0.35 : 0) - h1(i) * 0.2); p.m.material.emissive = new THREE.Color(COL.hot); p.m.material.emissiveIntensity = 1.4 * Math.sin(Math.PI * clamp(k)) ; p.m.scale.setScalar(Math.max(0.05, 1 - 0.85 * clamp(k))); });
    o.igniter.material.emissive = new THREE.Color(COL.hot); o.igniter.material.emissiveIntensity = 2 * E.out(S.W(2, '点着', 0.3)) * (1 - burn);
    // 气体粒子：发生器拉出来时从它的小孔喷出；放回去以后从方向盘中心冲进气袋；压扁时从排气孔往外排
    const gasK = pull > 0.3 ? clamp(burn * 2) * clamp(1.2 - burn) : 0, fill = inflateK > 0 && inflateK < 0.98 ? 1 : 0, out = press > 0.02 && press < 0.98 ? 1 : 0;
    o.gas.visible = gasK > 0.01 || fill || out;
    GP.forEach((p, i) => {
      const age = ((S.t * p.sp + p.d) % 1);
      let x = 0, y = -50, z = 0;
      if (gasK > 0.01) { const a = o.ports[p.port] + S.u * 0.25, r = 0.035 * 4.2 * pull * (1 + age * 1.6); x = r * Math.cos(a); z = -r * Math.sin(a); y = 0.35 + 0.1 * pull + p.up * 0.05 * age; z += 0.18 + 0.12 * pull;
        const v = G3.v(x, y - (0.35 + 0.1 * pull), z - (0.18 + 0.12 * pull)).applyAxisAngle(G3.v(1, 0, 0), 0.55); x = v.x; y = v.y + 0.35 + 0.1 * pull; z = v.z + 0.18 + 0.12 * pull; }
      else if (fill) { const a = (p.port / PORTS) * Math.PI * 2 + p.up, r = 0.25 * inflateK * age; const v = w.tilt.localToWorld(G3.v(r * Math.cos(a), r * Math.sin(a) * 0.9, 0.03 + 0.12 * inflateK * age)); x = v.x; y = v.y; z = v.z; }
      else if (out) { const vn = w.vents[i % 2]; const v = vn.localToWorld(G3.v((p.up) * 0.03, 0, -0.02 - age * 0.25)); x = v.x; y = v.y; z = v.z; }
      G3.setPoint(o.gas, i, x, y, z);
    });
    o.gas.material.opacity = 0.85;
    // 假人：第 6 句往前冲进气袋
    o.d.g.position.z = lerp(0.72, 0.44, press); o.d.hg.rotation.x = -0.25 * press; o.d.g.visible = zoom < 0.5;
    o.d.g.position.y = 0.52 - 0.04 * press;
    // 传感器的灯和通向方向盘的电线
    o.led.material.color = new THREE.Color(Math.floor(S.t * 6) % 2 && S.t > S.beat(0) + S.cues[0].dur * 0.3 ? '#FFFFFF' : COL.hot);
    G3.reveal(o.wire, E.io(S.F(0, 0.55, 0.9)));
    o.wire.visible = S.t < S.beat(3);
    // 相机
    const side = [96, 12, 1.55, [0, 0.3, 0.28]], close = [22, 12, 0.95, [0, 0.4, 0.22]], back = [132, 16, 1.8, [0, 0.3, 0.22]];
    let cam = side.map((v, i) => i < 3 ? lerp(v, close[i], zoom) : v.map((x, j) => lerp(x, close[3][j], zoom)));
    if (toBack > 0) cam = cam.map((v, i) => i < 3 ? lerp(v, back[i], toBack) : v.map((x, j) => lerp(x, back[3][j], toBack)));
    G3.orbit(IN, cam[0] + Math.sin(S.u * 0.35) * 3, cam[1], cam[2], cam[3]);
    const R = { x: 0, y: 240, w: W, h: 780 };
    G3.draw(IN, R);
    // ----- 2D 标签 -----
    const L = (p, s, c, a, size = 34, dx = 0, dy = 0) => { if (a <= 0.01) return; const q = G3.project(IN, p); popAt(q.x + dx, q.y + dy, a, () => chip(s, q.x + dx, q.y + dy, c, 1, size)); };
    const k0 = E.out(S.W(0, '传感器', 0.4)) * (1 - E.out(S.B(1, 0.4)));
    L(o.ecu, '传感器 · 电脑', COL.hot, k0, 32, -230, 0);
    const kd = E.back(S.W(0, '骤降', 0.4)) * (1 - E.out(S.B(1, 0.4)));
    popAt(250, 330, kd, () => { chip('车速骤降', 250, 330, COL.panel, 1, 34); });
    L(o.wire.userData.curve.getPointAt(0.55), '点火电流', COL.hot, E.out(S.W(0, '点火', 0.4)) * (1 - E.out(S.B(1, 0.5))), 30, 90, 0);
    L(o.big, '气体发生器', COL.accent, E.out(S.W(1, '气体发生器', 0.4)) * (1 - E.out(S.B(3, 0.4))), 38, 0, -200);
    const kp = E.out(S.W(2, '药片', 0.4)) * (1 - E.out(S.B(3, 0.4)));
    if (kp > 0.01 && pull > 0.3) { const q = G3.project(IN, o.big.localToWorld(G3.v(0.026, -0.006, 0))); popAt(q.x + 150, q.y + 150, kp, () => { line(q.x, q.y, q.x + 150, q.y + 150, COL.ink, 3); chip('药片', q.x + 150, q.y + 150, COL.ink, 1, 32, COL.bg); }); }
    L(o.big, '一大团气体', COL.accent2, E.out(S.W(2, '气体', 0.4)) * (1 - E.out(S.B(3, 0.4))), 32, 230, 40);
    const kc = E.out(S.W(3, '缝', 0.4)) * (1 - E.out(S.B(4, 0.5)));
    L(w.tilt.localToWorld(G3.v(0, 0.13, 0.04)), '盖板沿缝两开', COL.ink, kc, 30, -160, -40);
    const kv = E.out(S.W(5, '排气孔', 0.4));
    if (kv > 0.01) w.vents.forEach((v, i) => { const q = G3.project(IN, v); ctx.save(); ctx.globalAlpha *= kv; ctx.strokeStyle = COL.accent2; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(q.x, q.y, 34 + 4 * Math.sin(S.t * 6), 0, Math.PI * 2); ctx.stroke(); ctx.restore(); if (i === 0) popAt(q.x, q.y - 80, kv, () => chip('排气孔', q.x, q.y - 80, COL.accent2, 1, 34)); });
    const ks = E.out(S.W(6, '接住', 0.4));
    if (ks > 0.01) { const q = G3.project(IN, w.bag); popAt(q.x, 330, ks, () => chip('边瘪边接住', q.x, 330, COL.accent, 1, 38)); }
    // 毫秒时间轴
    timeline(S, E.out(S.B(0, 0.6)));
  };

  // =====================================================================================
  // safe（2D 侧视）：贴太近 → 安全带 + 25 厘米 → 孩子坐后排
  // =====================================================================================
  function person(x, y, s, c, o = {}) {                                       // 坐着的人（侧面，脸朝左）：头、身子、大腿
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = c; ctx.strokeStyle = COL.ink; ctx.lineWidth = 4 / s;
    ctx.beginPath(); ctx.ellipse(0, -250, 46, 52, 0, 0, Math.PI * 2); ctx.fill();                     // 头
    rr({ x: -50, y: -190, w: 100, h: 190 }, 40); ctx.fill();                                        // 身子
    rr({ x: -150, y: -40, w: 170, h: 70 }, 30); ctx.fill();                                         // 大腿
    ctx.beginPath(); ctx.moveTo(-10, -160); ctx.quadraticCurveTo(-90, -110, -150, -150); ctx.lineWidth = 34; ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.stroke();   // 手臂伸向方向盘
    if (o.belt) { ctx.strokeStyle = COL.accent2; ctx.lineWidth = 20; ctx.lineCap = 'butt'; ctx.beginPath(); ctx.moveTo(30, -190); ctx.lineTo(-40, -30); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(50, 0); ctx.stroke(); }
    ctx.restore();
  }
  function seat(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = rgba(COL.ink, 0.16); ctx.strokeStyle = rgba(COL.ink, 0.5); ctx.lineWidth = 3 / s;
    rr({ x: 40, y: -330, w: 70, h: 340 }, 30); ctx.fill(); ctx.stroke(); rr({ x: -160, y: 10, w: 270, h: 60 }, 24); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function steering(x, y, bagK) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.35);
    ctx.fillStyle = LEATHER; rr({ x: -20, y: -120, w: 40, h: 240 }, 20); ctx.fill();
    ctx.strokeStyle = '#1E2127'; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(-20, 0); ctx.lineTo(-180, 60); ctx.stroke();       // 转向柱
    if (bagK > 0) { ctx.fillStyle = BAG; ctx.beginPath(); ctx.ellipse(70 * bagK + 20, 0, 90 * bagK, 150 * bagK, 0, 0, Math.PI * 2); ctx.fill(); }
    ctx.restore();
  }
  HERO.safe = S => {
    ctx.save(); ctx.translate(0, 170);
    const gy = 960;
    const k0 = E.out(S.B(0, 0.6));
    // 车内的侧面：仪表台、风挡
    ctx.save();
    ctx.fillStyle = rgba(COL.ink, 0.1); ctx.beginPath(); ctx.moveTo(70, 520); ctx.lineTo(330, 520); ctx.lineTo(260, 680); ctx.lineTo(70, 680); ctx.closePath(); ctx.fill();
    line(330, 520, 520, 300, rgba(COL.ink, 0.4), 6);
    line(70, gy + 90, 1010, gy + 90, rgba(COL.ink, 0.35), 4);
    ctx.restore();
    const wx = 330, wy = 640;
    // 第 0 句：贴太近的人（红色虚影）被冲出来的气袋撞到
    const close = E.out(S.B(0, 0.5)) * (1 - E.out(S.B(1, 0.5)));
    const burst = E.out(clamp((S.t - S.beat(0) - S.cues[0].dur * 0.35) / 0.35)) * (1 - E.out(S.B(1, 0.5)));
    const sitBack = E.io(S.B(1, 1.0));
    const px = lerp(470, 640, sitBack);
    seat(px + 120, gy, 1);
    steering(wx, wy, burst);
    person(px, gy, 1, close > 0.01 ? mix(COL.blue, COL.hot, close) : COL.blue, { belt: sitBack > 0.5 });
    if (close > 0.01) {
      popAt(560, 360, close, () => chip('每小时 300 多公里', 560, 360, COL.hot, 1, 38));
      popAt(px - 40, gy - 360, E.out(S.W(0, '撞伤', 0.4)) * close, () => chip('贴太近会被撞伤', px - 40, gy - 360, COL.hot, 1, 32));
    }
    // 第 1 句：安全带 + 胸口到方向盘 25 厘米（一根筷子）
    const k1 = E.out(S.W(1, '二十五厘米', 0.5));
    if (k1 > 0.01) fade(k1, () => {
      const xa = wx + 50, xb = px - 52, y = 780;
      arrow(xa + 20, y, xb, y, COL.accent2, 6, 1, 18); arrow(xb - 20, y, xa, y, COL.accent2, 6, 1, 18);
      txt('≥ 25 厘米', (xa + xb) / 2, y - 26, { size: 40, weight: 900, color: COL.accent2, align: 'center' });
      const ck = E.out(S.W(1, '筷子', 0.4));                                  // 一根筷子（约 24–25 厘米）
      ctx.save(); ctx.globalAlpha *= ck; ctx.translate((xa + xb) / 2, y + 50); ctx.fillStyle = '#C98F55';
      ctx.beginPath(); ctx.moveTo(-(xb - xa) / 2, -6); ctx.lineTo((xb - xa) / 2, -3); ctx.lineTo((xb - xa) / 2, 3); ctx.lineTo(-(xb - xa) / 2, 6); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#B5482F'; ctx.fillRect(-(xb - xa) / 2, -6, 40, 12); ctx.restore();
      fade(ck, () => txt('一根筷子长', (xa + xb) / 2, y + 100, { size: 30, weight: 800, color: COL.ink, align: 'center' }));
    });
    popAt(px + 10, gy - 380, E.out(S.W(1, '安全带', 0.4)) * (1 - E.out(S.B(2, 0.4))), () => chip('系好安全带', px + 10, gy - 380, COL.accent2, 1, 34));
    // 第 2 句：后排的孩子
    const k2 = E.out(S.B(2, 0.6));
    if (k2 > 0.01) fade(k2, () => {
      const cx = 880, cy = gy;
      ctx.save(); ctx.fillStyle = rgba(COL.ink, 0.12); rr({ x: 790, y: 560, w: 200, h: 440 }, 30); ctx.fill(); ctx.restore();
      seat(cx + 60, cy, 0.62); person(cx - 10, cy, 0.62, COL.mint, { belt: true });
      popAt(cx - 10, 500, k2, () => chip('12 岁以下 · 后排', cx - 30, 500, COL.mint, 1, 32));
    });
    ctx.restore();
  };

  // =====================================================================================
  // 封面：正面偏一点看方向盘，气袋正从中间冲出来
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, w = MO.o.w;
    posterBg('#5B8BFF', '#22145A', { x: b.x + b.w / 2, y: b.y + b.h / 2 });
    poseBag(w, 0.9); MO.o.cab.forEach(m => (m.visible = false));
    G3.orbit(MO, 68, 10, S.wide ? 1.25 : 1.0, [0, -0.02, 0.0]);
    G3.draw(MO, b);
    poseBag(w, 0); MO.o.cab.forEach(m => (m.visible = true));
  };
})();
