'use strict';
// 抱着走就不哭，一坐下就哭 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 night + 画风 flat（深色底，半夜的事）。
// 角色：宝宝身上的“小警报”（bell，一只长着脸的黄色小闹铃）。大人（parent）只有一只闭着的眼，宝宝的脸是几笔线。比方：搬运模式 = 手机的飞行模式。
//   mode  ：站着抱它哭 → 一迈步，模式打开：少哭、少动、心跳变慢 → 坐下，模式关掉（下面一条心电）
//   carry ：猫妈妈叼小猫（实拍）；小老鼠：安静蜷着的好带，又叫又蹬的难带；所以你一停，它的模式就关了
//   recipe：第一步抱着走 5 分钟（在哭的都不哭了，近一半睡着）→ 赶紧放下？→ 三个里有一个多 20 秒内醒 → 第二步坐着再抱 5–8 分钟 → 放下
// moment：半夜两点，你抱着它转圈，刚一坐下它就哭（开场）；结尾是坐着多抱一会儿，它睡着了。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F8D6BE', PJ = '#7C9BE6', PJ2 = '#5F7FD0', PANTS = '#4A5A99', PANTS2 = '#3B4880', HAIR = '#8A5A3C', SWAD = '#FFE3A3', WOOD = '#B98556', BELL = '#FFC83D', BELL2 = '#E09A1A', LINE = '#3A2A22', RED = '#FF6B6B', GREY = '#9AA3B5';
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, Math.max(0, r), 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg && bg !== COL.panel ? COL.on : COL.ink), border: bg && bg !== COL.panel ? null : COL.faint, align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const path = (pts, c, lw) => { pen(c, lw); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
  const heart = (x, y, r, c) => fillPath(c, () => { ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.1, x, y - r * 0.35); ctx.bezierCurveTo(x + r * 0.8, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); });
  const cryArcs = (x, y, r, a) => fade(a, () => { pen(RED, 7); for (let i = 0; i < 2; i++) { const rr2 = r + i * 26 + (G.t * 60 % 26); ctx.beginPath(); ctx.arc(x, y, rr2, -1.1, -0.2); ctx.stroke(); } });
  const tick = (x, y, r, c) => { circ(x, y, r, c); pen(COL.on, r * 0.26); ctx.beginPath(); ctx.moveTo(x - r * 0.45, y); ctx.lineTo(x - r * 0.1, y + r * 0.35); ctx.lineTo(x + r * 0.5, y - r * 0.35); ctx.stroke(); };
  const cross = (x, y, r, c) => { circ(x, y, r, c); pen(COL.on, r * 0.26); ctx.beginPath(); ctx.moveTo(x - r * 0.4, y - r * 0.4); ctx.lineTo(x + r * 0.4, y + r * 0.4); ctx.moveTo(x + r * 0.4, y - r * 0.4); ctx.lineTo(x - r * 0.4, y + r * 0.4); ctx.stroke(); };

  // ---------- 椅子、婴儿床（侧面）----------
  function chair(x, gy, s, a = 1) { fade(a, () => { ctx.save(); ctx.translate(x, gy); ctx.scale(s, s); fillR({ x: -112, y: -420, w: 28, h: 420 }, WOOD, 10); fillR({ x: -112, y: -176, w: 232, h: 30 }, WOOD, 10); fillR({ x: 94, y: -150, w: 24, h: 150 }, WOOD, 8); ctx.restore(); }); }
  function crib(x, gy, a = 1) { fade(a, () => { for (let i = 0; i < 6; i++) fillR({ x: x - 140 + i * 54, y: gy - 330, w: 14, h: 170 }, WOOD, 6); fillR({ x: x - 156, y: gy - 344, w: 312, h: 22 }, WOOD, 10); fillR({ x: x - 156, y: gy - 176, w: 312, h: 30 }, '#E9EEF8', 10); fillR({ x: x - 156, y: gy - 150, w: 20, h: 150 }, WOOD, 6); fillR({ x: x + 136, y: gy - 150, w: 20, h: 150 }, WOOD, 6); }); }
  // ---------- 大人：侧面朝右，抱着宝宝。脚站在 (x, gy)。返回宝宝头的位置（屏幕坐标）----------
  // o: walk 走路的幅度 0..1, sit 坐下 0..1, baby: 'cry' | 'calm' | 'sleep', lay 把宝宝放到 babyAt（屏幕坐标）的进度 0..1, big 宝宝的头放大（封面用）, droop 低头
  function parent(x, gy, s, o = {}) {
    const sit = clamp(o.sit || 0), walk = (o.walk || 0) * (1 - sit), ph = G.t * 6.2, bob = Math.abs(Math.sin(ph)) * 9 * walk, lay = clamp(o.lay || 0);
    const hipY = lerp(-300 - bob, -160, sit), shY = hipY - 250;
    ctx.save(); ctx.translate(x, gy); ctx.scale(s, s);
    const leg = (j, c) => {
      const a = Math.sin(ph + j * Math.PI) * 0.45 * walk, b = a - Math.max(0, Math.sin(ph + j * Math.PI + 1.2)) * 0.6 * walk;
      const kx = lerp(Math.sin(a) * 150, 150, sit), ky = lerp(hipY + Math.cos(a) * 150, -154, sit);
      const fx = lerp(Math.sin(a) * 150 + Math.sin(b) * 150, 158, sit), fy = lerp(hipY + Math.cos(a) * 150 + Math.cos(b) * 150, 0, sit);
      path([[0, hipY], [kx, ky], [fx, fy - 26]], c, 62); oval(fx + 20, fy - 16, 44, 20, c === PANTS ? '#E9EEF8' : '#C9CEDA');
    };
    leg(1, PANTS2);
    fillPath(PJ, () => { ctx.roundRect(-78, shY, 156, 276, 62); });
    leg(0, PANTS);
    const hy = shY - 72 + (o.droop || 0) * 16;
    circ(8, hy, 64, SKIN);
    fillPath(HAIR, () => { ctx.ellipse(0, hy - 12, 72, 62, 0, Math.PI * 0.92, Math.PI * 1.96); }); circ(-66, hy - 34, 30, HAIR);
    pen(LINE, 5); ctx.beginPath(); ctx.arc(40, hy - 2, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    if (o.droop) { pen(LINE, 5); ctx.beginPath(); ctx.moveTo(24, hy - 26); ctx.lineTo(54, hy - 18); ctx.stroke(); }
    // 宝宝：襁褓和一个小脑袋。在怀里，或者被放到 babyAt
    const big = o.big || 1, ax = 96, ay = shY + 122, tx = o.babyAt ? (o.babyAt[0] - x) / s : ax, ty = o.babyAt ? (o.babyAt[1] - gy) / s : ay;
    const bx = lerp(ax, tx, lay), by = lerp(ay, ty, lay), hx = bx + lerp(66, 96, lay) * big, hyb = by - lerp(40, 8, lay) * big, hr = 48 * big;
    path([[10, shY + 56], [44, shY + 176], [bx + 20, by + 40]], PJ2, 46);
    oval(bx, by, 96, 58, SWAD, lerp(-0.32, 0, lay));
    circ(hx, hyb, hr, SKIN);
    if (!o.noFace) {
      fade(0.6, () => circ(hx + hr * 0.42, hyb + hr * 0.3, hr * 0.24, '#F59C94'));
      pen(LINE, 5);
      for (const d of [-1, 1]) {
        const ex = hx + hr * 0.12 + d * hr * 0.34, ey = hyb - hr * 0.08; ctx.beginPath();
        if (o.baby === 'cry') { ctx.moveTo(ex - d * 9, ey); ctx.lineTo(ex + d * 9, ey - 8); ctx.moveTo(ex - d * 9, ey); ctx.lineTo(ex + d * 9, ey + 8); }
        else if (o.baby === 'sleep') ctx.arc(ex, ey - 4, 9, 0.2 * Math.PI, 0.8 * Math.PI);
        else ctx.arc(ex, ey, 3, 0, 7);
        ctx.stroke();
      }
      if (o.baby === 'cry') oval(hx + hr * 0.12, hyb + hr * 0.42, hr * 0.26, hr * (0.2 + 0.06 * Math.sin(G.t * 12)), '#B5303A');
      else { ctx.beginPath(); ctx.arc(hx + hr * 0.12, hyb + hr * 0.28, 8, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke(); }
    }
    ctx.restore();
    return { x: x + hx * s, y: gy + hyb * s, r: hr * s };
  }
  // ---------- 主角“小警报”：黄色小闹铃。半宽 72，脸的半宽 54。o: ring 响 0..1, mute 静音标 0..1 ----------
  function bell(x, y, s, mood, o = {}) {
    const ring = clamp(o.ring || 0), rot = Math.sin(G.t * 38) * 0.11 * ring;
    fade(ring, () => { pen(BELL, 7); for (const d of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x, y, (104 + i * 26 + (G.t * 50 % 26)) * s, d > 0 ? -0.5 : Math.PI - 0.5, d > 0 ? 0.5 : Math.PI + 0.5); ctx.stroke(); } });
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
    pen(BELL2, 12); for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 36, 56); ctx.lineTo(d * 54, 88); ctx.stroke(); }
    for (const d of [-1, 1]) fillPath(BELL2, () => { ctx.ellipse(d * 50, -60, 36, 28, d * 0.55, Math.PI, 0); });
    pen('#C9CEDA', 8); ctx.beginPath(); ctx.moveTo(0, -70); ctx.lineTo(Math.sin(G.t * 38) * 22 * ring, -100); ctx.stroke();
    circ(0, 0, 72, BELL2); circ(0, 0, 64, BELL);
    face(0, 6, 54, mood, { look: o.look, talk: o.talk, seed: 7 });
    ctx.restore();
    popAt(x + 64 * s, y + 60 * s, o.mute || 0, () => { circ(x + 64 * s, y + 60 * s, 30 * s, '#1E2540'); pen('#FFFFFF', 5 * s); ctx.beginPath(); ctx.arc(x + 64 * s, y + 60 * s, 14 * s, Math.PI, 0); ctx.lineTo(x + 46 * s, y + 68 * s); ctx.lineTo(x + 82 * s, y + 68 * s); ctx.stroke(); pen(RED, 7 * s); ctx.beginPath(); ctx.moveTo(x + 44 * s, y + 80 * s); ctx.lineTo(x + 84 * s, y + 40 * s); ctx.stroke(); });
  }
  // ---------- “搬运模式”的开关 ----------
  function toggle(y, k, a = 1) {
    fade(a, () => {
      const r = { x: 230, y, w: 620, h: 100 }; card(r, {});
      txt('搬运模式', r.x + 44, y + 68, { size: 50, weight: 800, color: COL.ink });
      const tr = { x: r.x + r.w - 190, y: y + 22, w: 140, h: 56 }; fillR(tr, mix(COL.faint, COL.mint, k), 28); circ(tr.x + 28 + 84 * k, tr.y + 28, 22, '#FFFFFF');
      txt(k > 0.5 ? '开' : '关', tr.x - 26, y + 66, { size: 40, weight: 900, color: k > 0.5 ? COL.mint : COL.dim, align: 'right' });
    });
  }
  // ---------- 心电：最近 6 秒，hrAt(全片时刻) 给出每秒几跳 ----------
  const beat = p => p < 0.07 ? p / 0.07 : p < 0.14 ? 1 - (p - 0.07) / 0.07 * 1.4 : p < 0.19 ? -0.4 + (p - 0.14) / 0.05 * 0.4 : p > 0.34 && p < 0.52 ? 0.18 * Math.sin((p - 0.34) / 0.18 * Math.PI) : 0;
  function ecg(r, S, hrAt, a = 1) {
    fade(a, () => {
      card(r, {});
      const o = S.t0 - 6, N = Math.round((S.t - o) * 120), M = 720, pts = []; let phs = 0;
      for (let i = 0; i <= N; i++) { phs += hrAt(o + i / 120) / 120; if (i > N - M) pts.push([r.x + 150 + (r.w - 320) * (1 - (N - i) / M), r.y + r.h * 0.62 - beat(phs % 1) * r.h * 0.42]); }
      const fast = clamp((hrAt(S.t) - 1.5) / 1.0), c = mix(COL.mint, RED, fast);
      path(pts, c, 6);
      txt('心跳', r.x + 34, r.y + r.h / 2 + 16, { size: 42, weight: 800, color: COL.ink });
      txt(fast > 0.5 ? '快' : '慢', r.x + r.w - 36, r.y + r.h / 2 + 32, { size: 92, weight: 900, color: c, align: 'right' });
    });
  }
  // 抱着它的人、小警报、它们之间的一条虚线
  function duo(px, gy, s, bx, by, st) {
    const b = parent(px, gy, s, st);
    pen(COL.faint, 5, [6, 14]); ctx.beginPath(); ctx.moveTo(b.x + 20, b.y - b.r); ctx.lineTo(bx - 60, by + 70); ctx.stroke(); ctx.setLineDash([]);
    cryArcs(b.x + 10, b.y - 10, b.r + 14, st.baby === 'cry' ? 1 : 0);
    bell(bx, by, 1, st.mood, { ring: st.ring, mute: st.mute, look: [-0.7, 0.5], talk: st.talk });
    return b;
  }

  // ======================================================================================= mode：搬运模式
  HERO.mode = S => {
    const c = S.cues, gy = 1040, px = 290;
    const on = E.io(S.F(0, 0.35, 0.5)), sit = E.io(S.B(2, 0.7, 0.1)), mode = on * (1 - S.B(2, 0.35, 0.5));
    const hrAt = t => lerp(lerp(2.5, 1.5, E.io(clamp((t - c[0].t0 - c[0].dur * 0.35) / 4))), 2.6, E.io(clamp((t - c[2].t0 - 0.6) / 1.5)));
    fade(E.out(S.B(0, 0.5)), () => {
      fillR({ x: 70, y: gy, w: 940, h: 8 }, COL.faint, 4);
      chair(px, gy, 0.9, sit);
      duo(px, gy, 0.9, 700, 500, { walk: on, sit, baby: mode > 0.6 ? (S.B(1, 0.5, 1.5) > 0.5 ? 'sleep' : 'calm') : 'cry', ring: 1 - mode, mute: mode, mood: mode > 0.7 ? 'sleepy' : mode > 0.3 ? 'surprised' : 'angry' });
      emote('zzz', 790, 400, clamp(mode * 2 - 1) * S.B(1, 0.4, 1.5), { size: 64 });
      toggle(258, mode);
      popAt(905, 500, S.F(1, 0.3, 0.3), () => chip('30 秒内', 905, 500, COL.sun, 1 - S.B(2, 0.4), 40));
      ['少哭', '少动', '心跳变慢'].forEach((s, i) => {
        const r = { x: 590, y: 650 + i * 110, w: 410, h: 92 }, k = S.F(1, 0.4 + i * 0.18, 0.3);
        popAt(r.x + r.w / 2, r.y + r.h / 2, k, () => { card(r, {}); (mode > 0.5 ? tick : cross)(r.x + 54, r.y + 46, 26, mode > 0.5 ? COL.mint : RED); txt(s, r.x + 104, r.y + 62, { size: 46, weight: 800, color: mode > 0.5 ? COL.ink : COL.dim }); });
      });
      popAt(150, 400, sit, () => chip('坐着抱', 150, 400, RED, 1, 44));
      ecg({ x: 80, y: 1100, w: 920, h: 200 }, S, hrAt);
    });
  };

  // ======================================================================================= carry：老祖宗的规矩
  function mouse(x, y, s, o = {}) {
    const ph = G.t * 9, wob = o.wiggle ? Math.sin(G.t * 23) * 7 : 0;
    ctx.save(); ctx.translate(x, y + (o.wiggle ? Math.sin(G.t * 11) * 6 : Math.abs(Math.sin(ph)) * 4)); ctx.scale(s, s);
    pen('#C9A0A8', 8); ctx.beginPath(); ctx.moveTo(-110, 6); ctx.quadraticCurveTo(-170, -10, -196, -50); ctx.stroke();
    pen(GREY, 12); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-70 + i * 44, 30); ctx.lineTo(-70 + i * 44 + Math.sin(ph + i * 1.6) * 14, 58); ctx.stroke(); }
    oval(-36, 0, 86, 50, GREY); circ(52, -10, 38, GREY); circ(38, -50, 22, '#C9A0A8'); circ(64, -16, 6, LINE); circ(90, -2, 7, '#F4A6B0');
    // 幼崽：被叼着后颈
    ctx.translate(104, 26 + wob);
    if (o.wiggle) { pen('#F4A6B0', 8); for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-6 + i * 10, 14); ctx.lineTo(-18 + i * 14 + Math.sin(G.t * 26 + i * 2) * 12, 40); ctx.stroke(); } oval(6, 4, 34, 20, '#F4A6B0', 0.3 + Math.sin(G.t * 20) * 0.3); }
    else oval(6, 6, 27, 23, '#F4A6B0');
    ctx.restore();
    if (o.wiggle) cryArcs(x + 120 * s, y + 20 * s, 34, 1);
  }
  HERO.carry = S => {
    const c = S.cues, gy = 1040, px = 290;
    const ph = E.out(S.B(0, 0.4)) * (1 - S.B(1, 0.5)), k1 = E.out(S.B(1, 0.6)) * (1 - S.B(2, 0.5)), k2 = E.out(S.B(2, 0.6));
    // 猫妈妈叼小猫
    fade(ph, () => {
      const r = { x: 190, y: 270, w: 700, h: 560 };
      img('cat', r, { fit: 'cover', rad: 24, focus: [0.5, 0.45], zoom: 1.03 + 0.05 * S.B(0, 4) }); credit('cat', r.x + r.w - 10, r.y + r.h - 10, { size: 16 });
      chip('猫妈妈叼小猫 · 实拍', CX, 876, COL.panel, 1, 40);
      ['蜷成一团', '不叫', '不动'].forEach((s, i) => popAt([230, 540, 820][i], 990, S.F(0, 0.5 + i * 0.14, 0.3), () => chip(s, [230, 540, 820][i], 990, COL.mint, 1, 46)));
      bell(CX, 1180, 1, 'sleepy', { mute: S.F(0, 0.5, 0.4) }); emote('zzz', CX + 96, 1090, S.F(0, 0.6, 0.4), { size: 60 });
    });
    // 小老鼠：安静蜷着的，妈妈带得走
    fade(k1, () => {
      chip('研究者的解释', CX, 290, COL.panel, 1, 38);
      const pa = E.io(S.F(1, 0.08, 2.6)), pb = E.io(S.F(1, 0.08, 4.5)) * 0.42;
      for (const [y, lab, col] of [[610, '安静蜷着', COL.mint], [930, '又叫又蹬', RED]]) { fillR({ x: 90, y: y + 62, w: 900, h: 8 }, COL.faint, 4); chip(lab, 210, y - 150, col, 1, 44); fillPath(WOOD, () => { ctx.ellipse(900, y + 44, 86, 40, 0, 0, Math.PI); }); }
      mouse(lerp(250, 760, pa), 610, 1.05);
      mouse(lerp(250, 760, pb), 930, 1.05, { wiggle: 1 });
      popAt(900, 500, S.F(1, 0.72, 0.3), () => { tick(840, 470, 30, COL.mint); txt('带得走', 884, 488, { size: 46, weight: 900, color: COL.mint }); });
      popAt(900, 820, S.F(1, 0.8, 0.3), () => txt('难带', 884, 810, { size: 46, weight: 900, color: RED }));
      bell(CX, 1200, 0.95, pa > 0.9 ? 'happy' : 'neutral', { look: [0.3, -0.8] });
    });
    // 回到你：一停，模式就关了；再走起来，又开了
    fade(k2, () => {
      const sit = 1 - E.io(S.F(2, 0.62, 0.6)), mode = E.io(S.F(2, 0.7, 0.5));
      const hrAt = t => lerp(2.6, 1.5, E.io(clamp((t - c[2].t0 - c[2].dur * 0.7) / 3)));
      fillR({ x: 70, y: gy, w: 940, h: 8 }, COL.faint, 4);
      chair(px, gy, 0.9, 1);
      duo(px, gy, 0.9, 700, 520, { walk: 1 - sit, sit, baby: mode > 0.6 ? 'calm' : 'cry', ring: 1 - mode, mute: mode, mood: mode > 0.7 ? 'sleepy' : mode > 0.3 ? 'surprised' : 'angry' });
      toggle(258, mode);
      popAt(800, 740, S.F(2, 0.2, 0.3), () => chip('你停了 → 它关了', 800, 740, RED, 1 - mode, 40));
      popAt(800, 740, mode, () => chip('再走起来 → 又开了', 800, 740, COL.mint, 1, 40));
      ecg({ x: 80, y: 1100, w: 920, h: 200 }, S, hrAt);
    });
  };

  // ======================================================================================= recipe：哄睡分两步
  HERO.recipe = S => {
    const c = S.cues, gy = 1000, s = 0.85, cribX = 850;
    const t1 = clamp((S.t - c[0].t0 - c[0].dur * 0.5) / (c[1].t0 + 0.3 - c[0].t0 - c[0].dur * 0.5)), calm = E.io(clamp(t1 * 1.6)), asleep = S.B(1, 0.5, 0.4);
    const toCrib = E.io(S.B(2, 0.9)), lay1 = E.io(S.F(2, 0.55, 0.7)), wake = S.B(3, 0.25, 0.1);
    const back = E.io(S.B(5, 0.6)), sit = back * (1 - E.io(S.F(5, 0.6, 0.45))), t2 = clamp((S.t - c[5].t0 - 0.6) / (c[5].dur * 0.6 - 0.6)), lay2 = E.io(S.F(5, 0.72, 0.6));
    const lay = Math.max(lay1 * (1 - back), lay2), px = lerp(280, 560, toCrib), cav = E.out(S.B(6, 0.5));
    const awake = wake * (1 - back), crying = calm < 0.5 || awake > 0.3;
    fade(E.out(S.B(0, 0.5)), () => {
      fillR({ x: 70, y: gy, w: 940, h: 8 }, COL.faint, 4);
      crib(cribX, gy, E.out(S.B(2, 0.5)));
      chair(px, gy, s, sit);
      const b = parent(px, gy, s, { walk: (1 - toCrib) * 1, sit, baby: crying ? 'cry' : asleep > 0.5 ? 'sleep' : 'calm', lay, babyAt: [cribX - 30, gy - 214] });
      cryArcs(b.x + 10, b.y - 10, b.r + 14, crying ? 1 : 0);
      // 身体一离开你：中间那条线断了，心跳变了
      const brk = S.B(4, 0.4) * (1 - back);
      fade(brk, () => { pen(RED, 6, [10, 12]); ctx.beginPath(); ctx.moveTo(px + 70, gy - 330); ctx.lineTo(px + 150, gy - 300); ctx.moveTo(px + 196, gy - 284); ctx.lineTo(cribX - 70, gy - 250); ctx.stroke(); ctx.setLineDash([]); heart(718, 600, 34 * (1 + 0.2 * Math.max(0, Math.sin(S.t * 16))), RED); });
      // 小警报
      const ring = Math.max(1 - calm, awake), mood = S.B(6) > 0 ? 'neutral' : awake > 0.6 ? 'angry' : awake > 0.05 ? 'surprised' : asleep > 0.5 ? 'sleepy' : calm > 0.5 ? 'happy' : 'angry';
      fade(1 - cav, () => bell(860, 470, 1, mood, { ring, mute: (1 - ring) * clamp(calm * 2 - 1), look: [-0.6, 0.6] }));
      emote('zzz', 950, 372, (asleep * (1 - S.B(3, 0.2)) + lay2) * (1 - cav), { size: 60 });
      emote('bang', 760, 372, S.B(3, 0.25) * (1 - S.B(3, 0.3, 1.4)), { size: 84 });
      emote('spark', 720, 560, S.F(5, 0.86, 0.3) * (1 - cav), { size: 80 });
      bubble('赶紧*放下*？', px + 50, gy - 560, { k: E.out(S.B(2, 0.4)) * (1 - S.B(3, 0.3)), side: 1, size: 46 });
      // 第一步的结果：在哭的都不哭了，近一半睡着
      const res = (1 - S.B(2, 0.4));
      chip('2022 · 日本 · 21 个宝宝', CX, 270, COL.panel, E.out(S.F(0, 0.2, 0.4)) * (1 - S.B(1, 0.3)), 34);      // 答案条出来时让开
      fade(res * E.out(S.F(0, 0.5, 0.4)), () => { for (let i = 0; i < 10; i++) { const x = 150 + i * 87, z = i % 2 === 1 ? asleep : 0; circ(x, 346, 30, z > 0.5 ? COL.blue : mix(RED, COL.mint, E.io(S.B(1, 0.6)))); if (z > 0.5) txt('z', x, 358, { size: 34, weight: 900, color: COL.on, align: 'center' }); } });
      popAt(560, 426, S.B(1, 0.3, 0.2), () => chip('都不哭了', 560, 426, COL.mint, res, 42));
      popAt(560, 510, S.F(1, 0.55, 0.3), () => chip('近一半睡着', 560, 510, COL.blue, res, 42));
      // 中间一行：这一步的要点
      popAt(CX, 1056, S.F(3, 0.3, 0.3), () => chip('超过 1/3 · 20 秒内又醒', CX, 1056, RED, 1 - S.B(4, 0.3), 40));
      popAt(CX, 1056, S.B(4, 0.3, 0.2), () => chip('一离开你 · 心跳就变', CX, 1056, RED, 1 - S.B(5, 0.3), 40));
      popAt(CX, 1056, S.B(5, 0.3, 0.4), () => chip('5–8 分钟 ≈ 两首歌', CX, 1056, COL.sun, 1 - cav, 40));
      // 下面：两步一条轨道
      [[80, 330, '① 抱着走', '5 分钟', t1], [430, 380, '② 坐着抱', '5–8 分钟', t2], [830, 170, '放下', '', lay2]].forEach(([x, w, a, bt, k], i) => {
        const r = { x, y: 1120, w, h: 180 }, act = k > 0.01; card(r, {});
        ctx.save(); rr(r, 16); ctx.clip(); fillR({ x, y: 1120, w: w * clamp(k), h: 180 }, rgba(i === 2 ? COL.mint : COL.accent, 0.42)); ctx.restore();
        txt(a, x + w / 2, bt ? 1196 : 1228, { size: bt ? 46 : 52, weight: 900, color: act ? COL.ink : COL.dim, align: 'center' });
        if (bt) txt(bt, x + w / 2, 1264, { size: 50, weight: 900, fam: F.disp, color: act ? COL.sun : COL.dim, align: 'center' });
      });
      // 限定：小实验；饿了、不舒服不管用
      fade(cav, () => {
        ctx.fillStyle = veil(0.88); ctx.fillRect(0, 232, W, 860);
        popAt(CX, 420, cav, () => chip('只是 21 个宝宝的小实验', CX, 420, COL.panel, 1, 46));
        popAt(CX, 540, S.F(6, 0.5, 0.3), () => chip('饿了 · 不舒服：走也没用', CX, 540, RED, 1, 46));
        bell(CX, 800, 1.4, 'neutral', { look: [0, -0.3] });
      });
    });
  };

  // ======================================================================================= moment：半夜两点，刚一坐下它就哭
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, gy = 1200, cx0 = 640;
    const go = close ? 1 : E.io(clamp((u - 0.2) / 2.3)), sit = close ? 1 : E.io(clamp((u - 2.5) / 0.45)), cry = close ? 0 : clamp((u - 3.05) / 0.2);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#171D42'); fillR({ x: 0, y: gy - 6, w: W, h: 160 }, '#262D5A');
    // 窗外的月亮
    const win = { x: 90, y: 300, w: 330, h: 360 };
    fillR(win, '#0A0F2C', 16); circ(win.x + 230, win.y + 110, 54, '#FFE9A8'); circ(win.x + 208, win.y + 96, 48, '#0A0F2C');
    for (let i = 0; i < 7; i++) circ(win.x + 30 + h1(i * 3.1) * 270, win.y + 30 + h1(i * 5.7) * 300, 3 + 2 * Math.sin(S.t * 2 + i), '#FFFFFF');
    strokeR(win, '#C9CEDA', 12, 16); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#C9CEDA', 8);
    // 墙上的钟：两点（结尾是两点一刻）
    const kx = 860, ky = 420; circ(kx, ky, 92, '#C9CEDA'); circ(kx, ky, 80, '#F4F1E8');
    for (let i = 0; i < 12; i++) circ(kx + Math.sin(i * Math.PI / 6) * 66, ky - Math.cos(i * Math.PI / 6) * 66, 5, '#8A90A0');
    const ha = (2 + (close ? 0.25 : 0)) * Math.PI / 6, ma = close ? Math.PI / 2 : 0;
    line(kx, ky, kx + Math.sin(ha) * 40, ky - Math.cos(ha) * 40, LINE, 10); line(kx, ky, kx + Math.sin(ma) * 60, ky - Math.cos(ma) * 60, LINE, 7); circ(kx, ky, 8, RED);
    // 小夜灯
    fade(0.22 + 0.04 * Math.sin(S.t * 2), () => circ(140, gy - 150, 240, '#FFD27A')); fillR({ x: 100, y: gy - 120, w: 80, h: 120 }, '#3A4270', 12); circ(140, gy - 150, 46, '#FFD27A');
    chair(cx0, gy, 0.95, 1);
    const px = lerp(250, cx0, go), b = parent(px, gy, 0.95, { walk: 1 - sit, sit, baby: cry > 0.5 ? 'cry' : 'sleep', droop: cry });
    cryArcs(b.x + 10, b.y - 10, b.r + 14, cry);
    if (close) emote('zzz', b.x + 80, b.y - 90, 1, { size: 72 });
    else { emote('zzz', b.x + 80, b.y - 90, clamp(u * 3) * (1 - cry), { size: 72 }); emote('bang', b.x + 170, b.y - 150, cry * (1 - clamp((u - 4.3) * 2)), { size: 130 }); emote('sweat', px - 90, b.y - 210, clamp((u - 3.5) * 3), { size: 72 }); }
    ctx.restore();
  };

  // 片尾右边的小画：抱着走，小警报睡着了
  VIS.walk = (r, S, k) => {
    const s = Math.min(r.h / 720, r.w / 560), gy = r.y + r.h - 12, px = r.x + r.w * 0.34;
    fade(k, () => { fillR({ x: r.x + 10, y: gy, w: r.w - 20, h: 6 }, COL.faint, 3); parent(px, gy, s, { walk: 1, baby: 'sleep' }); bell(r.x + r.w * 0.78, r.y + r.h * 0.34, Math.max(1, s * 1.5), 'sleepy', { mute: 1 }); emote('zzz', r.x + r.w * 0.78 + 90, r.y + r.h * 0.34 - 96, 1, { size: 60 }); });
  };

  // ======================================================================================= cover：封面海报
  // 一个场面：半夜，屁股刚挨到椅子，怀里的娃张嘴就哭。主体画在 S.box 里（竖版在标题下面，横版在右半边）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FF9CC2', '#B3154F', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    
    const px = -110, gy = 470, s = 1.34;
    chair(px, gy, s);
    const h = parent(px, gy, s, { sit: 0.7, baby: 'cry', big: 1.75, droop: 1, noFace: 1 });
    face(h.x + 6, h.y + 4, h.r * 0.8, 'sad', { talk: 1, seed: 4 });
    for (const [dx, dy, r] of [[-70, -10, 20], [96, 24, 17]]) fillPath('#8FD0FF', () => { ctx.ellipse(h.x + dx, h.y + dy, r * 0.8, r * 1.2, 0, 0, 7); });
    pen('#FFE23D', 12); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(h.x + 10, h.y, h.r + 34 + i * 34, -1.15, -0.25); ctx.stroke(); }
    emote('bang', h.x + 190, h.y - 210, 1, { size: 190 });
    ctx.restore();
  };
})();
