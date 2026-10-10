'use strict';
// 宝宝头顶那块软的 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 flat。
// 角色：头顶那扇“小天窗”（前囟：一块菱形的小窗，脸画在它上面）。比方：头骨不是焊死的头盔，是几块拼板，头顶留着一扇天窗。
//   skull（3D）：头骨是几块骨板拼的，头顶空着一个菱形；出生时骨板能叠起来；头一年大脑约长大一倍；所以是故意留的
//   window（2D 剖面）：你以为一碰就坏 → 上面绷着一层很韧的膜（反转）；一跳一跳是心跳；平的正常，明显鼓 / 凹才问医生；大人的早关了；7–19 个月长合
// moment：给宝宝洗头，手指摸到头顶那块软的（开场）；结尾回到同一个画面，那里多了一扇看得见的小天窗。cover：封面海报。
(() => {
  const CX = W / 2, BONE = '#FFF1D6', BONE2 = '#D9B98A', BRAIN = '#F6B3BD', MEM = '#E0607E', SKIN = '#F7C9A8', SKIN2 = '#E9A982', HAIR = '#7A5230', WHITE = '#FFFDF5';
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const ring = (x, y, r, c, lw) => { pen(c, lw); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || COL.ink, align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const cross = (x, y, d, k, c, lw = 18) => { if (k <= 0.01) return; pen(c, lw); const e = d * pop(k); ctx.beginPath(); ctx.moveTo(x - e, y - e); ctx.lineTo(x + e, y + e); ctx.moveTo(x + e, y - e); ctx.lineTo(x - e, y + e); ctx.stroke(); };
  const diamond = (x, y, w, h, c) => fillPath(c, () => { ctx.moveTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.lineTo(x - w, y); });
  const pulse = (x, y, t, r0, r1, c, a = 1) => { for (let i = 0; i < 2; i++) { const u = (t * 0.8 + i / 2) % 1; fade(a * (1 - u), () => ring(x, y, lerp(r0, r1, u), c, 8)); } };

  // ======================================================================================= skull：3D 的头骨
  // 头的中心在原点，Y 朝上，Z 朝前（脸）。骨板是椭球面上的几块：φ 绕左右轴转（0 = 头顶，正 = 往前），θ 从右耳（0）到左耳（π）。
  const A = 1.0, B = 1.05, C = 1.25, PB = 0.5, PL = -1.0, N = 20, HP = Math.PI / 2, GAP = 0.075;
  const SPEC = [
    { p: [PB, 1.62], t: [0.2, 0.5], side: 1 }, { p: [PB, 1.62], t: [0.5, 0.8], side: -1 },      // 额骨 右 / 左
    { p: [PL, PB], t: [0.2, 0.5], side: 1 }, { p: [PL, PB], t: [0.5, 0.8], side: -1 },           // 顶骨 右 / 左
    { p: [-2.2, PL], t: [0.2, 0.8], side: 0 },                                                  // 枕骨
    { p: [-1.9, 1.3], t: [0.05, 0.2], side: 0 }, { p: [-1.9, 1.3], t: [0.8, 0.95], side: 0 },    // 两侧
  ];
  // 骨板的形状只在加载时算一次（每帧只改整块的旋转和缩放）：椭球面上的一块，四边各让出半条骨缝，靠近前囟、后囟的顶点被推到菱形的边上
  const push = (p, t, pc, wp, wt, side) => { let dp = (p - pc) / wp, dt = (t - HP) / wt; const n = Math.abs(dp) + Math.abs(dt); if (n >= 1) return [p, t]; if (n < 1e-4) { dp = side; dt = 0; } else { dp /= n; dt /= n; } return [pc + dp * wp, HP + dt * wt]; };
  function plateGeo(sp) {
    const geo = new THREE.BufferGeometry(), pos = [], nor = [], idx = [], p0 = sp.p[0] + GAP / 2, p1 = sp.p[1] - GAP / 2, t0 = sp.t[0] * Math.PI + GAP / 2, t1 = sp.t[1] * Math.PI - GAP / 2;
    for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) {
      let p = lerp(p0, p1, i / N), t = lerp(t0, t1, j / N);
      [p, t] = push(p, t, PB, 0.44, 0.36, (p0 + p1) / 2 > PB ? 1 : -1);
      [p, t] = push(p, t, PL, 0.16, 0.14, (p0 + p1) / 2 > PL ? 1 : -1);
      const x = Math.cos(t), y = Math.sin(t) * Math.cos(p), z = Math.sin(t) * Math.sin(p), nx = x / A, ny = y / B, nz = z / C, nl = Math.hypot(nx, ny, nz) || 1;
      pos.push(A * x, B * y, C * z); nor.push(nx / nl, ny / nl, nz / nl);
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const a = i * (N + 1) + j, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
    return geo;
  }
  let st = null;
  try {
    st = G3.stage(({ scene }) => {
      const head = new THREE.Group(), bone = G3.mat('#F2DDB0', { side: 'double', rough: 0.8 });
      const plates = SPEC.map(sp => { const m = new THREE.Mesh(plateGeo(sp), bone); m.frustumCulled = false; head.add(m); return m; });
      const inner = G3.sphere(1, '#F29CAC', { rough: 0.9, shadow: false }); inner.scale.set(A * 0.95, B * 0.95, C * 0.95);
      const helmet = G3.sphere(1, '#F2DDB0', { rough: 0.8, shadow: false, opacity: 0.99 }); helmet.scale.set(A * 1.012, B * 1.012, C * 1.012);
      // 宝宝的脸：下半个头、耳朵、闭着的眼睛、鼻子、腮红、肩膀——让人一眼认出这是一颗宝宝的头
      const FC = new THREE.Vector3(0, -0.5, 0.3), FR = 0.98, on = (x, y, z, k = 1) => new THREE.Vector3(x, y, z).normalize().multiplyScalar(FR * k).add(FC);
      const faceBall = G3.sphere(FR, SKIN, { rough: 0.9, shadow: false }); faceBall.position.copy(FC); faceBall.scale.set(1, 0.92, 1);
      const feat = new THREE.Group();
      for (const sx of [-1, 1]) {
        const ear = G3.sphere(0.24, SKIN2, { rough: 0.9, shadow: false }); ear.scale.set(0.45, 1, 0.75); ear.position.set(sx * 0.99, -0.42, 0.05); feat.add(ear);
        const eye = G3.torus(0.105, 0.022, '#5A3B26', { glow: true, arc: Math.PI, seg: 24 }); eye.position.copy(on(sx * 0.36, 0.05, 1, 1.0)); eye.position.y = FC.y + 0.05 * 0.92; eye.lookAt(eye.position.clone().multiplyScalar(2).sub(FC)); eye.rotateZ(Math.PI); feat.add(eye);
        const blush = G3.sphere(0.17, '#F59A8E', { rough: 1, shadow: false }); blush.position.copy(on(sx * 0.62, -0.3, 0.8, 0.9)); blush.scale.set(1, 0.8, 0.5); feat.add(blush);
      }
      const nose = G3.sphere(0.1, SKIN2, { rough: 0.9, shadow: false }); nose.position.copy(on(0, -0.22, 1, 1.0)); nose.position.y = FC.y - 0.2;
      const mouth = G3.torus(0.09, 0.02, '#C8553D', { glow: true, arc: Math.PI, seg: 20 }); mouth.position.copy(on(0, -0.52, 0.9, 0.94)); mouth.lookAt(mouth.position.clone().multiplyScalar(2).sub(FC)); mouth.rotateZ(Math.PI);
      const body = G3.sphere(1, '#FFD666', { rough: 0.95, shadow: false }); body.scale.set(1.5, 0.8, 1.05); body.position.set(0, -2.15, 0.05);
      const neck = G3.cyl(0.42, 0.5, 0.5, SKIN2, { shadow: false }); neck.position.set(0, -1.45, 0.1);
      feat.add(nose, mouth);
      head.add(inner, helmet, faceBall, feat); scene.add(head, body, neck);
      return { head, plates, helmet };
    }, { fill: 1.25, key: 1.7, rim: 0.4 });
  } catch (e) { st = null; }
  HERO.skull = S => {
    if (!st) throw new Error('3D stage unavailable');
    const k0 = E.out(S.B(0, 0.6)), open = E.io(S.F(0, 0.5, 0.9)), top1 = E.io(S.B(1, 1.0)) * (1 - E.io(S.B(2, 0.8))), sq = E.io(S.F(2, 0.42, 0.9)) * (1 - E.io(S.B(3, 0.6)));
    const grow = E.io(S.F(3, 0.3, 2.2)), fin = E.io(S.B(4, 0.8)), top = Math.max(top1, fin), s = 1 + 0.16 * grow;
    // 出生时左右的骨板往中间叠；长大时整体变大、骨缝略微张开
    st.o.helmet.visible = false;
    SPEC.forEach((sp, i) => { const m = st.o.plates[i]; m.rotation.z = sp.side * (0.1 * sq - 0.02 * grow); const k = sp.side < 0 ? 1 + 0.04 * sq : 1; m.scale.set(k, k, k); });
    st.o.head.scale.set(s * (1 - 0.06 * sq), s, s * (1 + 0.04 * sq));
    G3.orbit(st, lerp(-22 + 24 * Math.sin(S.u * 0.22), 0, top), lerp(20, 56, top), lerp(7.3, 6.7, top), [0, -0.55, 0]);
    const r = { x: 0, y: 250, w: W, h: 880 };
    fade(k0, () => {
      fade(0.5, () => circ(CX, 650, 440, COL.mint));
      G3.draw(st, r);
      const bp = G3.project(st, [0, B * Math.cos(PB) * s, C * Math.sin(PB) * s]);
      // 小天窗：俯视的时候露脸
      fade(clamp(top * 3 - 2), () => {
        pulse(bp.x, bp.y, S.t, 90, 170, COL.hot, 0.7);
        face(bp.x, bp.y, 56, fin > 0.5 ? 'smug' : 'happy', { seed: 4, talk: S.B(4, 0.35, 0.4) >= 1 && S.B(4, 0.35, 2.4) < 1 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 });
      });
      bubble('*故意*留的', bp.x + 20, bp.y - 70, { k: E.out(S.B(4, 0.35, 0.4)) * (1 - S.B(4, 0.35, 2.4)), side: 1, size: 48 });
      popAt(CX, 300, S.F(0, 0.55, 0.4) * (1 - S.B(1, 0.3)), () => chip('几块骨板拼成的', CX, 300, COL.sun, 1, 52));
      popAt(790, 330, S.F(1, 0.3, 0.4) * (1 - S.B(2, 0.3)), () => { chip('囟门', 790, 330, COL.hot, 1, 58, COL.on); arrow(740, 380, bp.x + 70, bp.y - 60, COL.ink, 8, 1, 24); });
      popAt(CX, 300, S.F(2, 0.3, 0.4) * (1 - S.B(3, 0.3)), () => chip('① 出生时能叠一叠', CX, 300, COL.sun, 1, 50));
      fade(sq, () => { arrow(90, 640, 250, 640, COL.hot, 16, 1, 40); arrow(990, 640, 830, 640, COL.hot, 16, 1, 40); });
      popAt(CX, 300, S.F(3, 0.05, 0.4) * (1 - S.B(4, 0.3)), () => chip('② 给大脑留地方长', CX, 300, COL.sun, 1, 50));
      popAt(CX, 300, S.B(4, 0.4, 0.2), () => chip('不是没长好', CX, 300, COL.hot, 1, 56, COL.on));
      // 下面一条：第二个画面
      const by = 1210;
      fade(E.out(S.F(1, 0.55, 0.5)) * (1 - S.B(2, 0.3)), () => {            // 菱形和一元硬币一般大
        diamond(330, by, 62, 78, MEM); circ(560, by, 70, '#C9CED6'); ring(560, by, 58, '#9AA3AF', 4); txt('1', 548, by + 22, { size: 64, weight: 900, fam: F.disp, color: '#6B7480', align: 'center' }); txt('元', 588, by + 16, { size: 30, weight: 900, color: '#6B7480', align: 'center' });
        txt('≈', 445, by + 22, { size: 64, weight: 900, color: COL.ink, align: 'center' }); chip('通常 1–3 厘米', 820, by, COL.panel, 1, 40);
      });
      fade(E.out(S.F(3, 0.3, 0.5)) * (1 - S.B(4, 0.3)), () => {            // 大脑：出生 → 一岁，体积约翻一倍（半径约 1.26 倍）
        circ(300, by, 56, BRAIN); circ(640, by, 56 * lerp(1, 1.26, grow), BRAIN);
        txt('出生', 300, by + 16, { size: 36, weight: 900, color: COL.ink, align: 'center' }); txt('1 岁', 640, by + 16, { size: 36, weight: 900, color: COL.ink, align: 'center' });
        arrow(380, by, 540, by, COL.ink, 8, 1, 24); chip('约 2 倍', 860, by, COL.sun, clamp(grow * 2 - 1), 46);
      });
      txt('示意图，囟门画大了', CX, 1306, { size: 22, color: COL.dim, align: 'center', alpha: 0.9 });
    });
  };

  // ======================================================================================= window：头顶的剖面
  const DX = CX, DY = 1010, R = 430;
  // gh 天窗开一半的角度, dip 膜往下凹（负数 = 往上鼓）
  function dome(gh, dip, mood, o = {}) {
    fillPath(BRAIN, () => { ctx.arc(DX, DY, R - 44, Math.PI, 0); });
    pen(mix(BRAIN, MEM, 0.5), 8); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(DX - 210 + i * 140, DY - 150 - (i % 2) * 50, 60, 0.4, 2.6); ctx.stroke(); }
    pen(SKIN, 22); ctx.beginPath(); ctx.arc(DX, DY, R + 46, Math.PI + 0.12, -0.12); ctx.stroke();
    const arc = (a0, a1) => { pen(BONE2, 66); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(DX, DY, R, a0, a1); ctx.stroke(); pen(BONE, 52); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(DX, DY, R, a0 + 0.012, a1 - 0.012); ctx.stroke(); };
    arc(Math.PI + 0.1, 1.5 * Math.PI - gh); arc(1.5 * Math.PI + gh, -0.1);
    if (gh > 0.03) { const ex = R * Math.sin(gh + 0.02), ey = DY - R * Math.cos(gh + 0.02); pen(MEM, 22); ctx.beginPath(); ctx.moveTo(DX - ex, ey); ctx.quadraticCurveTo(DX, 2 * (DY - R) - ey + dip * 2, DX + ex, ey); ctx.stroke(); }
    if (mood) face(DX, DY - R + 120 + dip * 0.6, 58, mood, { seed: 4, look: o.look, talk: o.talk, alpha: o.fa });
  }
  const mini = (x, y, dip, c) => { fillPath(BONE2, () => { ctx.roundRect(x - 120, y - 14, 70, 28, 10); }); fillPath(BONE2, () => { ctx.roundRect(x + 50, y - 14, 70, 28, 10); }); pen(c, 14); ctx.beginPath(); ctx.moveTo(x - 50, y); ctx.quadraticCurveTo(x, y + dip * 2, x + 50, y); ctx.stroke(); };
  HERO.window = S => {
    const k0 = E.out(S.B(0, 0.6)), ph = E.out(S.B(0, 0.4)) * (1 - E.io(S.F(0, 0.5, 0.5))), hov = E.out(S.F(0, 0.55, 0.5)), no = S.B(1, 0.3);
    const press = Math.sin(clamp(S.F(1, 0.08, 0.9)) * Math.PI) + 0.7 * Math.sin(clamp(S.F(1, 0.5, 0.8)) * Math.PI), fgo = 1 - E.io(S.B(2, 0.5));
    const beatOn = E.out(S.B(2, 0.4)) * (1 - S.B(3, 0.4)), beat = Math.pow(Math.max(0, Math.sin(S.t * 9)), 6);
    const k3 = E.out(S.B(3, 0.4)) * (1 - S.B(4, 0.4)), bulge = Math.sin(clamp(S.F(3, 0.38, 1.1)) * Math.PI), sunk = Math.sin(clamp(S.F(3, 0.62, 1.1)) * Math.PI);
    const k4 = E.out(S.B(4, 0.4)) * (1 - S.B(5, 0.4)), close = E.io(S.F(5, 0.25, 2.4)), k5 = E.out(S.B(5, 0.5));
    const dip = 22 * press - 9 * beat * beatOn - 26 * bulge + 26 * sunk;
    const mood = close > 0.6 ? 'sleepy' : k5 > 0.5 ? 'happy' : k3 > 0.5 && (bulge > 0.3 || sunk > 0.3) ? 'surprised' : beatOn > 0.5 ? 'joy' : no > 0.3 ? 'smug' : 'scared';
    fade(k0, () => {
      fade(1 - ph * 0.9, () => dome(lerp(0.36, 0.0, close), dip, mood, { look: fgo > 0.5 && hov > 0.2 ? [0, -0.9] : null, fa: 1 - clamp(close * 4 - 3) }));
      // 手指：先悬着不敢碰，再按下去
      fade(hov * fgo * (1 - ph), () => { const fy = DY - R - 64 - (1 - clamp(no * 2)) * (70 + Math.sin(S.t * 5) * 12) + 22 * press; fillPath(SKIN2, () => { ctx.roundRect(DX - 38, fy - 330, 76, 330, 38); }); fillPath(WHITE, () => { ctx.roundRect(DX - 22, fy - 44, 44, 26, 12); }); });
      if (!S.cover) {
        emote('sweat', DX + 130, DY - R + 60, hov * (1 - clamp(no * 2)), { size: 70 });
        emote('spark', DX + 130, DY - R + 60, clamp(no * 2) * fgo, { size: 76 });
        emote('zzz', DX + 120, DY - R + 50, clamp(close * 3 - 1.6), { size: 80 });
      }
      // 实拍：宝宝的头顶
      fade(ph, () => { const r = { x: 150, y: 262, w: 780, h: 460 }; img('head', r, { fit: 'cover', rad: 24, focus: [0.45, 0.4], zoom: 1.0 + 0.06 * S.B(0, 3) }); credit('head', r.x + r.w - 12, r.y + r.h - 12, { size: 16 }); chip('宝宝的头顶 · 实拍', 350, 318, COL.sun, 1, 38); });
      popAt(250, 300, S.F(0, 0.6, 0.4) * (1 - S.B(1, 0.3, 0.6)), () => chip('一碰就坏？', 250, 300, COL.panel, 1, 52));
      cross(250, 300, 50, no * (1 - S.B(1, 0.3, 0.6)), COL.hot, 16);
      popAt(CX, 300, S.B(1, 0.4, 0.7) * (1 - S.B(2, 0.3)), () => chip('一层很韧的膜', CX, 300, COL.hot, 1, 58, COL.on));
      popAt(CX, 300, S.F(2, 0.3, 0.4) * (1 - S.B(3, 0.3)), () => chip('是心跳传上来了', CX, 300, COL.sun, 1, 54));
      fade(beatOn, () => { emoji('❤️', DX, 1190, 110 * (1 + 0.16 * beat)); for (let i = 0; i < 4; i++) { const u = (S.t * 0.9 + i / 4) % 1; fade(0.55 * Math.sin(u * Math.PI), () => circ(DX, lerp(1090, DY - R + 40, u), 14, COL.hot)); } });
      fade(E.out(S.F(0, 0.6, 0.5)) * (1 - S.B(2, 0.4)), () => [['头皮', SKIN], ['膜', MEM], ['骨板', BONE2], ['大脑', BRAIN]].forEach(([n, c], i) => { circ(170 + i * 225, 1170, 26, c); txt(n, 210 + i * 225, 1186, { size: 44, weight: 900, color: COL.ink }); }));
      // 平 / 鼓 / 凹
      fade(k3, () => {
        mini(230, 1150, 0, COL.mint); mini(540, 1150, -16, COL.hot); mini(850, 1150, 16, COL.hot);
        chip('平的：正常', 230, 1250, COL.mint, 1, 38, COL.on); popAt(540, 1250, S.F(3, 0.38, 0.4), () => chip('明显鼓起', 540, 1250, COL.panel, 1, 38)); popAt(850, 1250, S.F(3, 0.62, 0.4), () => chip('明显凹下', 850, 1250, COL.panel, 1, 38));
        popAt(CX, 300, S.F(3, 0.7, 0.4), () => chip('这两种才问医生', CX, 300, COL.sun, 1, 50));
      });
      // 大人的：早关上了
      fade(k4, () => { pen(BONE2, 40); ctx.beginPath(); ctx.arc(DX, 1330, 170, Math.PI + 0.25, -0.25); ctx.stroke(); pen(BONE, 28); ctx.beginPath(); ctx.arc(DX, 1330, 170, Math.PI + 0.27, -0.27); ctx.stroke(); popAt(CX, 300, S.F(4, 0.35, 0.4), () => chip('你的：早就关上了', CX, 300, COL.sun, 1, 52)); });
      // 时间线：0–24 个月，7–19 个月之间长合
      fade(k5, () => {
        const x0 = 150, x1 = 930, y = 1170, mx = m => lerp(x0, x1, m / 24);
        fillR({ x: x0, y: y - 16, w: x1 - x0, h: 32 }, COL.panel, 16); fillR({ x: mx(7), y: y - 16, w: mx(19) - mx(7), h: 32 }, COL.sun, 16);
        [0, 12, 24].forEach(m => txt(m ? m + '' : '出生', mx(m), y + 74, { size: 34, weight: 800, color: COL.ink, align: 'center' })); txt('个月', x1 + 40, y + 74, { size: 26, color: COL.dim, align: 'center' });
        circ(mx(13 * close), y, 26, COL.ink);
        popAt(CX, 300, S.F(5, 0.3, 0.4), () => { txt('7–19', CX - 30, 404, { size: 110, weight: 900, fam: F.disp, color: COL.hot, align: 'right' }); txt('个月之间长合', CX - 10, 392, { size: 50, weight: 900, color: COL.ink }); });
      });
    });
  };

  // ---------- 宝宝的后脑勺（从后上方看）：原点在头的中心，半径 300。spot：头顶那扇小天窗显出来多少 ----------
  function babyHead(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    oval(0, 420, 420, 200, o.cloth || '#FFE08A'); oval(0, 300, 120, 90, SKIN2);
    oval(-296, 30, 50, 74, SKIN2); oval(296, 30, 50, 74, SKIN2);
    circ(0, 0, 300, SKIN);
    pen(HAIR, 9); for (let i = 0; i < 11; i++) { const a = -2.5 + i * 0.19, r0 = 150 + (i % 3) * 22; ctx.beginPath(); ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 - 30); ctx.quadraticCurveTo(Math.cos(a) * (r0 + 60) + 24, Math.sin(a) * (r0 + 60) - 20, Math.cos(a) * (r0 + 100), Math.sin(a) * (r0 + 100)); ctx.stroke(); }
    if (o.spot > 0.01) fade(o.spot, () => { diamond(0, -150, 84, 104, MEM); if (o.mood) face(0, -150, 54, o.mood, { seed: 4, look: o.look }); });
    ctx.restore();
  }
  const HXY = [CX - 40, 760], SP = [CX - 40, 760 - 150 * 1.15];

  // ======================================================================================= moment：给宝宝洗头，摸到头顶那块软的
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, up = close ? 1 : E.out(clamp(u / 0.8)), touch = close ? 1 : clamp((u - 0.9) / 0.3);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#CDEFF3');
    for (let i = 0; i < 5; i++) line(0, 300 + i * 150, W, 300 + i * 150, WHITE, 6, 0.7); for (let i = 0; i < 6; i++) line(90 + i * 200, 0, 90 + i * 200, 900, WHITE, 6, 0.7);
    fillR({ x: -20, y: 1010, w: W + 40, h: 400 }, '#8FD3E8'); fillR({ x: -20, y: 980, w: W + 40, h: 46 }, WHITE);
    babyHead(HXY[0], HXY[1], 1.15, { spot: close ? 1 : 0, mood: 'happy' });
    [[230, 560, 44], [300, 500, 30], [820, 620, 38], [760, 540, 24], [180, 660, 26]].forEach(([x, y, r], i) => fade(0.55, () => circ(x, y + Math.sin(u * 2 + i) * 8, r, WHITE)));
    if (!close) { pulse(SP[0], SP[1], u, 60, 150, COL.hot, touch); emote('what', SP[0] - 230, SP[1] - 150, clamp((u - 1.5) * 3), { size: 130 }); }
    // 你的手：从右下伸过来，食指点在头顶
    ctx.save(); ctx.translate(SP[0] + 62 + (1 - up) * 240, SP[1] - 6 + (1 - up) * 390 + (close ? 0 : Math.sin(clamp((u - 0.9) / 0.5) * Math.PI) * 10)); ctx.rotate(-0.55);
    fillR({ x: -60, y: 440, w: 144, h: 900 }, '#F28B6B');
    fit({ x: -150, y: -60, w: 300, h: 520 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: '#F28B6B' }), 'bottom');
    ctx.restore();
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：宝宝的后脑勺，头顶一扇亮着的小天窗在一跳一跳，一根手指正要碰上去。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#5CC8FF', '#0B4FA8', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    babyHead(-40, 130, 1.25, { spot: 1, mood: 'surprised', look: [0.6, -0.7], cloth: '#FFE08A' });
    for (let i = 0; i < 2; i++) ring(-40, 130 - 150 * 1.25, 150 + i * 70, '#FFE23D', 12 - i * 4);
    ctx.save(); ctx.translate(250, -330); ctx.rotate(2.5); fillR({ x: -60, y: 300, w: 144, h: 600 }, '#F28B6B'); fit({ x: -150, y: -200, w: 300, h: 520 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: '#F28B6B' }), 'bottom'); ctx.restore();
    emote('what', -400, -280, 1, { size: 150 });
    ctx.restore();
  };
})();
