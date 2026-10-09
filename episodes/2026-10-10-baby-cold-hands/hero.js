'use strict';
// 宝宝小手冰凉，是冷了吗 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 paper + 画风 sketch（整幅画轻微抖动，不接管填色）。
// 角色：一滴暖血“小暖”（drop）。宝宝（baby）的脸只是几笔线，不抢戏。比方：身体是一套带暖气的小房子，胸口肚子是客厅，手脚是阳台。
//   house ：心脏是锅炉、血送热；天一凉，通往手脚的阀门关小，热留给客厅；小暖被挡在手腕外面
//   leak  ：个头小、散热接近大人的四倍；不太会打哆嗦，靠肩背上的棕色脂肪
//   bundle：手凉就加一件 → 反了：手露在外面照样凉，里面热出汗；摸后颈分三种；自己试一下；该看医生的情况
// moment：入秋的早上，你伸手去摸婴儿床里宝宝的小手，冰凉（开场）；结尾回到同一个画面，这次手指探的是后颈。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F8D6BE', SKIN2 = '#EDB695', RED = '#E5484D', DEEP = '#C22F3C', ICE = '#A9CFF2', BLUE = '#3F7FCC', BROWN = '#B5713B', EDGE = '#8C6B57', COAT = '#F08A3C', COAT2 = '#D2661F', SUIT = '#FFF1CF', HAIR = '#6B4A33', LINE = '#3A2A22', SLEEVE = '#4DA3FF', WOOD = '#D9A46C';
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, Math.max(0, r), 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg && bg !== COL.panel ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const limb = (x1, y1, x2, y2, w, c) => { pen(c, w); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  const flake = (x, y, r, a = 1, c = BLUE) => fade(a, () => { pen(c, r * 0.26); for (let i = 0; i < 3; i++) { const g = i * 1.047; ctx.beginPath(); ctx.moveTo(x - Math.cos(g) * r, y - Math.sin(g) * r); ctx.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); ctx.stroke(); } });
  const heart = (x, y, r, c) => fillPath(c, () => { ctx.moveTo(x, y + r * 0.9); ctx.bezierCurveTo(x - r * 1.5, y - r * 0.1, x - r * 0.8, y - r * 1.1, x, y - r * 0.35); ctx.bezierCurveTo(x + r * 0.8, y - r * 1.1, x + r * 1.5, y - r * 0.1, x, y + r * 0.9); });
  const tear = (x, y, r, c, a = 1) => fade(a, () => fillPath(c, () => { ctx.moveTo(x, y - r * 1.7); ctx.quadraticCurveTo(x + r * 1.1, y - r * 0.1, x + r, y + r * 0.2); ctx.arc(x, y + r * 0.2, r, 0, Math.PI); ctx.quadraticCurveTo(x - r * 1.1, y - r * 0.1, x, y - r * 1.7); }));
  const wave = (x, y, len, ph, a, c = RED, lw = 7) => fade(a, () => { pen(c, lw); ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = y - len * i / 12, xx = x + Math.sin(i * 0.9 + ph) * 10; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); });
  const rise = (x, y, i, t, a, sp = 0.6, c) => { const f = (t * sp + h1(i * 3.7)) % 1; wave(x, y - f * 70, 56, t * 3 + i, a * Math.sin(Math.PI * f), c); };
  const pat = (pts, u) => {                                    // 折线上走到比例 u 处的点
    let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    let d = L * clamp(u);
    for (let i = 1; i < pts.length; i++) { const s = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); if (d <= s || i === pts.length - 1) { const f = s ? clamp(d / s) : 0; return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]; } d -= s; }
    return pts[0];
  };
  const poly = (pts, c, lw) => { pen(c, lw); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };

  // ---------- 宝宝：正面摊开手脚躺着。原点在胸口偏下，占 x ±446、y -430..408（s = 1 时） ----------
  // o: hands / feet 手脚的颜色, suit 连体衣的颜色, coat 厚外套 0..1, hat / scarf（封面用）, face: 'sleep' | 'calm' | 'cry' | 'hot' | null, back 背面, head 脸的颜色, blush 0..1, sx 横向压扁（转身用）
  function baby(cx, cy, s, o = {}) {
    const skin = SKIN, hc = o.hands || skin, fc = o.feet || hc, suit = o.suit || skin, c = clamp(o.coat || 0), cc = o.coatColor || COAT, cc2 = o.coatColor2 || COAT2;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s * (o.sx == null ? 1 : o.sx), s);
    for (const d of [-1, 1]) { limb(d * 80, 130, d * 150, 320, 112, EDGE); circ(d * 160, 350, 64, EDGE); limb(d * 140, -130, d * 360, -44, 100, EDGE); circ(d * 390, -30, 62, EDGE); }      // 先描一圈边，浅色的身子在纸上才看得清
    fillPath(EDGE, () => { ctx.roundRect(-156, -196, 312, 352, 114); });
    for (const d of [-1, 1]) {
      limb(d * 80, 130, d * 150, 320, 100, suit); circ(d * 160, 350, 58, fc);
      limb(d * 140, -130, d * 360, -44, 88, suit); circ(d * 390, -30, 56, hc);
    }
    fillPath(suit, () => { ctx.roundRect(-150, -190, 300, 340, 110); });
    if (o.suit) oval(0, -186, 62, 24, skin);
    if (c > 0.01) {                                            // 厚外套：盖住身子和胳膊，手露在外面
      ctx.save(); ctx.translate(0, -20); ctx.scale(pop(c), pop(c)); ctx.translate(0, 20); ctx.globalAlpha *= clamp(c * 3);
      for (const d of [-1, 1]) { limb(d * 150, -135, d * 316, -68, 158, EDGE); limb(d * 84, 140, d * 138, 276, 154, EDGE); }
      fillPath(EDGE, () => { ctx.roundRect(-204, -230, 408, 416, 144); });
      for (const d of [-1, 1]) { limb(d * 150, -135, d * 316, -68, 146, cc); limb(d * 84, 140, d * 138, 276, 142, cc2); }
      fillPath(cc, () => { ctx.roundRect(-198, -224, 396, 404, 140); });
      pen(cc2, 8); for (const y of [-124, -34, 58]) { ctx.beginPath(); ctx.moveTo(-182, y); ctx.quadraticCurveTo(0, y + 28, 182, y); ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(0, -214); ctx.lineTo(0, 172); ctx.stroke();
      ctx.restore();
    }
    for (const d of [-1, 1]) circ(d * 128, -292, 34, EDGE);
    circ(0, -300, 136, EDGE);
    for (const d of [-1, 1]) circ(d * 128, -292, 28, o.head || skin);
    circ(0, -300, 130, o.head || skin);
    if (o.scarf) { fillPath('#2F6FC4', () => { ctx.roundRect(52, -196, 58, 140, 20); }); fillPath('#4D8FE0', () => { ctx.roundRect(-132, -214, 264, 62, 31); }); }
    if (o.hat) { fillPath(EDGE, () => { ctx.ellipse(0, -338, 144, 118, 0, Math.PI, 0); }); circ(0, -462, 40, EDGE); fillPath('#12A27A', () => { ctx.ellipse(0, -338, 138, 112, 0, Math.PI, 0); }); fillPath('#FFFFFF', () => { ctx.roundRect(-146, -362, 292, 48, 24); }); circ(0, -462, 34, '#FFFFFF'); }
    else if (o.back) { pen(HAIR, 9); ctx.beginPath(); ctx.arc(0, -338, 22, 0.6, 5.4); ctx.stroke(); }
    else { pen(HAIR, 9); ctx.beginPath(); ctx.arc(10, -424, 20, 0.6, 5.0); ctx.stroke(); }
    if (o.face && !o.back) {
      fade(0.55 + 0.35 * (o.blush || 0), () => { for (const d of [-1, 1]) circ(d * 78, -258, 26, '#F59C94'); });
      pen(LINE, 7);
      for (const d of [-1, 1]) {
        ctx.beginPath();
        if (o.face === 'sleep') ctx.arc(d * 52, -306, 20, 0.2 * Math.PI, 0.8 * Math.PI);
        else if (o.face === 'cry' || o.face === 'hot') { ctx.moveTo(d * 30, -304); ctx.lineTo(d * 62, -318); ctx.moveTo(d * 30, -304); ctx.lineTo(d * 62, -290); }
        else ctx.arc(d * 52, -304, 5, 0, 7);
        ctx.stroke();
      }
      if (o.face === 'cry') oval(0, -248, 24, 18 + 4 * Math.sin(G.t * 11), DEEP);
      else if (o.face === 'hot') oval(0, -250, 14, 10, DEEP);
      else { ctx.beginPath(); ctx.arc(0, -262, 16, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
    }
    ctx.restore();
  }
  // ---------- 主角“小暖”：一滴暖血。原点在身体中心，半宽 64，脸的半宽 52 ----------
  function drop(x, y, s, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    fillPath(o.color || RED, () => { ctx.moveTo(0, -98); ctx.bezierCurveTo(26, -62, 64, -28, 64, 14); ctx.arc(0, 14, 64, 0, Math.PI); ctx.bezierCurveTo(-64, -28, -26, -62, 0, -98); });
    fade(0.45, () => oval(-22, -52, 8, 16, '#FFFFFF', 0.5));
    face(0, 18, 52, mood, { look: o.look, talk: o.talk, seed: 3, ink: '#3A1014' });
    ctx.restore();
  }
  // ---------- 暖气管：从心脏到四个“阳台”，手腕和脚踝各一个阀门。v 是阀门关了多少（0..1） ----------
  const ROUTES = [-1, 1].flatMap(d => [
    { core: [[-35, -80], [d * 120, -128], [d * 300, -65]], far: [[d * 300, -65], [d * 388, -32]] },
    { core: [[-35, -80], [0, 70], [d * 84, 140], [d * 130, 290]], far: [[d * 130, 290], [d * 158, 345]] },
  ]);
  function plumbing(cx, cy, s, v, t, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha *= clamp(a);
    ROUTES.forEach((r, i) => {
      poly(r.core, RED, 16); poly(r.far, mix(RED, BLUE, v), lerp(16, 7, v));
      for (let j = 0; j < 4; j++) { const p = pat(r.core, (t * 0.32 + j / 4 + i * 0.13) % 1); circ(p[0], p[1], 6, '#FFE1D6'); }
      fade(1 - v, () => { const p = pat(r.far, (t * 0.9 + i * 0.3) % 1); circ(p[0], p[1], 6, '#FFE1D6'); });
      const [vx, vy] = r.far[0], ang = Math.atan2(r.far[1][1] - vy, r.far[1][0] - vx) + v * Math.PI / 2;
      circ(vx, vy, 27, LINE); circ(vx, vy, 20, COL.panel);
      pen(LINE, 10); ctx.beginPath(); ctx.moveTo(vx - Math.cos(ang) * 30, vy - Math.sin(ang) * 30); ctx.lineTo(vx + Math.cos(ang) * 30, vy + Math.sin(ang) * 30); ctx.stroke();
    });
    ctx.restore();
  }
  // ---------- 一个大人（示意）：脚站在 (x, fy)，身高 h ----------
  function adult(x, fy, h, a = 1) {
    fade(a, () => {
      const r = h * 0.09, ty = fy - h + r * 2 + 8, th = h * 0.4;
      for (const d of [-1, 1]) { limb(x + d * h * 0.07, ty + th - 10, x + d * h * 0.08, fy - 20, h * 0.11, '#46546E'); limb(x + d * h * 0.16, ty + 30, x + d * h * 0.2, ty + th * 0.92, h * 0.085, '#5C86B8'); circ(x + d * h * 0.2, ty + th * 0.98, h * 0.045, SKIN2); }
      fillPath('#5C86B8', () => { ctx.roundRect(x - h * 0.15, ty, h * 0.3, th, h * 0.07); });
      circ(x, fy - h + r, r, SKIN2);
      fillPath(HAIR, () => { ctx.ellipse(x, fy - h + r * 0.8, r * 1.04, r * 0.9, 0, Math.PI, 0); });
    });
  }

  // ======================================================================================= house：身体是一套带暖气的小房子
  HERO.house = S => {
    const cx = CX, cy = 770, s = 0.9, L = (x, y) => [cx + x * s, cy + y * s];
    const ph = E.out(S.B(0, 0.4)) * (1 - S.F(0, 0.42, 0.5)), body = E.out(S.F(0, 0.42, 0.7)), boil = E.out(S.F(0, 0.6, 0.5));
    const rooms = E.out(S.B(1, 0.5)), balc = S.F(1, 0.55, 0.4), walk = E.io(S.F(1, 0.5, 1.8));
    const cool = E.io(S.B(2, 1.3, 0.25)), mag = E.out(S.F(2, 0.18, 0.5)) * (1 - S.B(3, 0.4)), nb = S.B(3, 0.5), back = E.io(S.B(3, 0.9, 0.1));
    const flick = nb * (0.5 + 0.5 * Math.sin(S.t * 4.2)), v = cool * (1 - 0.45 * flick), hc = mix('#F6C3A6', ICE, cool * (1 - 0.18 * flick));
    // 先看一眼实拍；下半屏是一座“带暖气的小房子”
    fade(ph, () => {
      const r = { x: 130, y: 270, w: 820, h: 500 };
      img('hand', r, { fit: 'cover', rad: 22, focus: [0.5, 0.5], zoom: 1.04 + 0.06 * S.B(0, 3) }); credit('hand', r.x + r.w - 10, r.y + r.h - 10, { size: 16 });
      chip('宝宝的小手 · 实拍', CX, 812, COL.panel, 1, 42);
      const hx = CX, hy = 1090;
      fillPath(COL.panel, () => { ctx.roundRect(hx - 170, hy - 90, 340, 220, 16); }); pen(LINE, 8); ctx.strokeRect(hx - 170, hy - 90, 340, 220);
      fillPath(COL.hot, () => { ctx.moveTo(hx - 220, hy - 86); ctx.lineTo(hx, hy - 230); ctx.lineTo(hx + 220, hy - 86); });
      heart(hx, hy + 14, 52 * (1 + 0.1 * Math.max(0, Math.sin(S.t * 7))), RED);
      for (let i = 0; i < 3; i++) rise(hx + 250 + i * 34, hy - 60, i, S.t, 0.9, 0.5);
    });
    fade(body, () => {
      baby(cx, cy, s, { hands: hc, face: 'sleep' });
      ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
      fade(0.22 + 0.1 * rooms, () => fillPath(RED, () => { ctx.roundRect(-122, -168, 244, 292, 90); }));    // 客厅：暖的一团
      fade(rooms, () => { oval(-88, -84, 40, 60, '#F6AFA6'); oval(52, -84, 40, 60, '#F6AFA6'); });               // 肺
      ctx.restore();
      plumbing(cx, cy, s, v, S.t, boil);
      const [hx, hy] = L(-35, -80); heart(hx, hy, 38 * boil * (1 + 0.1 * Math.max(0, Math.sin(S.t * 7))), DEEP);
      for (const d of [-1, 1]) { const [fx, fy] = L(d * 390, -118); flake(fx, fy, 24, cool * (0.6 + 0.4 * Math.sin(S.t * 3 + d))); const [gx, gy] = L(d * 250, 370); flake(gx, gy, 20, cool * 0.8); }
      // 小暖：从锅炉出来，往手那边送热；阀门一关被挡住，只好回客厅
      const home = [cx + 66, cy - 6], gate = [746, 662];
      const px = lerp(lerp(home[0], gate[0], walk), home[0], back), py = lerp(lerp(home[1], gate[1], walk), home[1], back) + Math.sin(S.t * 5) * 4;
      const mood = back > 0.6 ? 'smug' : cool > 0.92 ? 'sad' : cool > 0.3 ? 'surprised' : walk > 0.05 ? 'joy' : 'happy';
      popAt(px, py, boil, () => drop(px, py, 1, mood, { look: back > 0.3 ? [-0.4, 0.2] : [0.8, 0.1], talk: S.F(2, 0.5, 0.3) > 0 && S.B(3) <= 0 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 }));
      emote('bang', px + 96, py - 104, S.F(2, 0.34, 0.3) * (1 - S.F(2, 0.5, 0.3)), { size: 72 });
      bubble('阳台*限行*', px + 20, py - 104, { k: E.out(S.F(2, 0.5, 0.4)) * (1 - S.B(3, 0.4)), side: 1, size: 46 });
      // 标签
      chip('锅炉', hx + 128, hy - 4, COL.hot, boil * (1 - rooms), 36);
      popAt(cx, cy + 118, rooms, () => chip('客厅', cx, cy + 118, COL.hot, 1, 44));
      for (const d of [-1, 1]) { const [bx, by] = L(d * 390, 84); popAt(bx, by, balc, () => chip('阳台', bx, by, COL.blue, 1, 40)); }
      popAt(CX, 300, S.B(2, 0.4), () => chip('天凉了', CX, 300, COL.blue, 1 - nb, 46));
      // 放大镜：手腕里的小血管收紧了
      fade(mag, () => {
        const mx = 205, my = 440, mr = 112, gap = lerp(104, 30, cool), [wx, wy] = L(-300, -65);
        line(mx + 70, my + 86, wx - 8, wy - 26, LINE, 6);
        circ(mx, my, mr + 9, LINE); circ(mx, my, mr, COL.panel);
        ctx.save(); ctx.beginPath(); ctx.arc(mx, my, mr, 0, 7); ctx.clip();
        fillR({ x: mx - mr, y: my - gap / 2, w: mr * 2, h: gap }, '#F9C6BD');
        fillR({ x: mx - mr, y: my - gap / 2 - 26, w: mr * 2, h: 26 }, DEEP); fillR({ x: mx - mr, y: my + gap / 2, w: mr * 2, h: 26 }, DEEP);
        for (let i = 0; i < 5; i++) fade(i < 2 ? 1 : 1 - cool, () => circ(mx - mr + ((S.t * lerp(160, 60, cool) + i * 52) % (mr * 2)), my + (i % 2 ? 1 : -1) * gap * 0.16, 11, RED));
        ctx.restore();
        chip('小血管收紧', 215, 598, COL.panel, clamp(cool * 2), 34);
      });
      // 下面的读数：客厅和阳台各有多暖
      fade(E.out(S.F(1, 0.75, 0.5)), () => {
        [['胸口', 0.84, RED, '暖'], ['小手', lerp(0.8, 0.28, cool * (1 - 0.2 * flick)), mix(RED, BLUE, cool), cool > 0.5 ? '凉' : '暖']].forEach(([name, val, c, word], i) => {
          const y = 1196 + i * 72, tr = { x: 250, y: y - 20, w: 580, h: 40 };
          txt(name, 110, y + 14, { size: 42, weight: 800, color: COL.ink });
          fillR(tr, COL.panel, 20); strokeR(tr, COL.line, 3, 20); fillR({ x: tr.x, y: tr.y, w: tr.w * val, h: tr.h }, c, 20);
          txt(word, 870, y + 17, { size: 48, weight: 900, color: c });
        });
      });
      popAt(850, 340, S.F(3, 0.66, 0.35), () => { ctx.save(); ctx.translate(850, 340); ctx.rotate(-0.1); strokeR({ x: -130, y: -50, w: 260, h: 100 }, COL.hot, 8, 16); txt('很常见', 0, 20, { size: 58, weight: 900, color: COL.hot, align: 'center' }); ctx.restore(); });
    });
  };

  // ======================================================================================= leak：它为什么这么省
  HERO.leak = S => {
    const k0 = E.out(S.B(0, 0.6)), grow = E.io(S.F(0, 0.6, 1.1)), sh = S.B(1, 0.25) * (1 - S.F(1, 0.26, 0.3)), no = S.F(1, 0.26, 0.3);
    const turn = E.io(S.F(1, 0.42, 0.8)), fat = E.out(S.F(1, 0.62, 0.6)), gy = 960;
    const bs = lerp(0.5, 0.88, turn), bx = lerp(725, CX, turn), by = lerp(gy - 204, 740, turn), sx = Math.abs(Math.cos(turn * Math.PI));
    fade(k0, () => {
      fade(1 - turn, () => fillR({ x: 90, y: gy, w: 900, h: 10 }, COL.line, 5));
      // 大人：冷了会打哆嗦
      const ax = 250 + Math.sin(S.t * 55) * 6 * sh;
      adult(ax, gy, 620, 1 - turn);
      fade((1 - turn) * 0.7, () => { for (let i = 0; i < 3; i++) rise(ax - 110 + i * 110, 380 + (i % 2) * 60, i, S.t, 1, 0.35); });
      fade(sh, () => { pen(COL.blue, 7); for (const d of [-1, 1]) for (let j = 0; j < 2; j++) { ctx.beginPath(); for (let i = 0; i < 5; i++) { const x = ax + d * (130 + j * 34) + (i % 2 ? 12 : -12), y = 520 + i * 40; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); } });
      popAt(250, 284, sh, () => chip('打哆嗦', 250, 284, COL.blue, 1, 40));
      // 宝宝：小小一个，热往外跑得快；后来转过身，露出肩背上的棕色脂肪
      baby(bx, by, bs, { suit: SUIT, face: turn < 0.5 ? 'calm' : null, back: turn >= 0.5, sx });
      fade(1 - turn, () => { [[0, -440], [-150, -250], [150, -250], [-390, -100], [390, -100], [-250, 60], [250, 60], [0, -470]].forEach(([x, y], i) => rise(bx + x * bs, by + y * bs, i + 5, S.t, 1, 0.9)); });
      popAt(725, 1024, S.F(0, 0.22, 0.4), () => chip('个头小 · 表面积相对大', 725, 1024, COL.panel, (1 - S.B(1, 0.3)), 34));
      popAt(725, 500, no, () => chip('还不太会', 725, 500, COL.blue, 1 - turn, 44));
      // 散热有多快
      fade(1 - S.F(1, 0.4, 0.4), () => {
        txt('散热速度', 110, 1128, { size: 34, weight: 700, color: COL.dim });
        txt('大人', 110, 1196, { size: 42, weight: 800, color: COL.ink }); fillR({ x: 250, y: 1162, w: 165, h: 44 }, COL.dim, 22);
        txt('宝宝', 110, 1278, { size: 42, weight: 800, color: COL.ink }); fillR({ x: 250, y: 1244, w: 165 * lerp(1, 3.9, grow), h: 44 }, RED, 22);
        txt('≈ 4 倍', 1000, 1212, { size: 92, weight: 900, color: COL.hot, align: 'right', alpha: clamp(grow * 2 - 0.6) });
      });
      // 棕色脂肪：肩胛骨之间和后颈
      fade(fat * (sx > 0.5 ? 1 : 0), () => {
        const g = 0.5 + 0.5 * Math.sin(S.t * 5);
        ctx.save(); ctx.translate(bx, by); ctx.scale(bs, bs);
        fade(0.3 + 0.2 * g, () => { oval(0, -150, 168, 100, COAT); });
        oval(0, -146, 118, 60, BROWN); oval(0, -198, 50, 32, BROWN);
        ctx.restore();
        for (let i = 0; i < 4; i++) rise(bx + [-236, -176, 176, 236][i] * bs, by - 170 * bs, i + 20, S.t, 0.9, 0.7, COAT);
        line(318, 520, bx - 96 * bs, by - 150 * bs, LINE, 5);
      });
      popAt(215, 470, fat, () => chip('棕色脂肪', 215, 470, BROWN, 1, 44));
      popAt(215, 556, S.F(1, 0.78, 0.4), () => chip('贴身小暖炉', 215, 556, COL.panel, 1, 38));
      [['大人', '打哆嗦', COL.blue], ['宝宝', '烧棕色脂肪', BROWN]].forEach(([a, b, c], i) => {
        const r = { x: 80 + i * 474, y: 1136, w: 446, h: 172 };
        popAt(r.x + r.w / 2, r.y + r.h / 2, S.F(1, 0.66 + i * 0.1, 0.35), () => { card(r, {}); fillR({ x: r.x, y: r.y, w: r.w, h: 18 }, c, 9); txt(a, r.x + r.w / 2, r.y + 76, { size: 38, weight: 700, color: COL.dim, align: 'center' }); txt(b, r.x + r.w / 2, r.y + 142, { size: 54, weight: 900, color: c, align: 'center' }); });
      });
      // 小暖：热漏得快，它慌；有了小暖炉，它高兴了
      const dx = lerp(872, 800, turn), dy = lerp(480, 470, turn) + Math.sin(S.t * 5) * 4;
      drop(dx, dy, 1, fat > 0.5 ? 'joy' : grow > 0.4 ? 'scared' : 'surprised', { look: fat > 0.5 ? [-0.8, 0.5] : [-0.6, 0.6], talk: S.F(0, 0.4, 0.3) > 0 && S.B(1) <= 0 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 });
      emote('sweat', dx + 96, dy - 84, clamp(grow * 2) * (1 - turn), { size: 64 });
      emote('heart', dx + 92, dy - 96, fat, { size: 64 });
      bubble('热*漏得快*', dx - 10, dy - 104, { k: E.out(S.F(0, 0.4, 0.4)) * (1 - S.B(1, 0.4)), side: -1, size: 46 });
    });
  };

  // ======================================================================================= bundle：手凉就再加一件？
  const TILES = [['温热干爽', '刚好', 'mint'], ['潮潮有汗', '穿多了', 'hot'], ['后颈也凉', '加一层', 'blue']];
  HERO.bundle = S => {
    const cx = CX, cy = 720, s = 0.85, L = (x, y) => [cx + x * s, cy + y * s];
    const k0 = E.out(S.B(0, 0.5)), coatOn = E.out(S.F(0, 0.36, 0.45)), think = S.F(0, 0.8, 0.35);
    const tw = S.B(1, 0.3), heat = E.io(S.B(1, 1.6, 0.2)), cry = S.B(2, 0.4);
    const touch = E.io(S.B(3, 0.7, 0.1)) * (1 - S.B(5, 0.4)), t2 = S.F(4, 0.3, 0.35), off = E.io(S.F(4, 0.34, 0.7)), t3 = S.F(4, 0.62, 0.35);
    const self = E.io(S.B(5, 0.6)) * (1 - S.B(6, 0.5)), doc = E.out(S.B(6, 0.5, 0.2)), hot = heat * (1 - off);
    fade(k0 * (1 - self), () => {
      const crying = cry > 0.3 && off < 0.5;
      baby(cx, cy, s, { suit: SUIT, hands: ICE, coat: coatOn * (1 - off), face: crying ? 'cry' : hot > 0.5 ? 'hot' : 'calm', blush: hot, head: mix(SKIN, '#F6A990', hot * 0.8) });
      for (const d of [-1, 1]) { const [fx, fy] = L(d * 392, -122); flake(fx, fy, 24, 0.7 + 0.3 * Math.sin(S.t * 3 + d)); }
      // 胸口开一扇小窗，看得见里面的小暖
      const [wx, wy] = L(0, -22), wr = 104;
      circ(wx, wy, wr + 9, LINE); circ(wx, wy, wr, mix('#FFE9DC', '#F5694F', hot));
      const mood = S.B(6) > 0 ? 'neutral' : off > 0.6 ? 'happy' : hot > 0.75 ? 'dizzy' : hot > 0.2 ? 'surprised' : 'happy';
      drop(wx, wy + 12 + Math.sin(S.t * 5) * 3, 1, mood, { look: [0, -0.2], talk: cry > 0 && S.B(3) <= 0 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0, color: mix(RED, DEEP, hot) });
      emote('sweat', wx + 104, wy - 96, clamp(hot * 2 - 0.6), { size: 64 });
      [[-150, -262], [152, -250], [-104, -190], [108, -186]].forEach(([x, y], i) => { const f = (S.t * 0.6 + i * 0.27) % 1, [tx, ty] = L(x, y + f * 40); tear(tx, ty, 13, '#6FB6F0', clamp(hot * 2 - 0.5) * (1 - f)); });
      for (let i = 0; i < 3; i++) { const [rx, ry] = L(-110 + i * 110, -440); rise(rx, ry, i + 9, S.t, clamp(hot * 2 - 0.8), 0.8); }
      emote('anger', 700, 392, cry * (1 - S.B(3, 0.3)), { size: 84 });
      bubble('热！*开窗*', 652, 628, { k: E.out(S.B(2, 0.4, 0.15)) * (1 - S.B(3, 0.3)), side: 1, size: 46 });
      // 你的想法，和它被打的那个叉
      popAt(CX, 296, k0, () => chip('手凉 → 再加一件', CX, 296, COL.panel, 1 - S.B(1, 0.4, 1.2), 42));
      popAt(848, 420, think, () => chip('暖和了？', 848, 420, COL.mint, 1 - S.B(1, 0.4, 1.6), 42));
      fade(tw * (1 - S.B(1, 0.4, 1.6)), () => { pen(COL.hot, 14); const r = 62 * pop(tw); ctx.beginPath(); ctx.moveTo(848 - r, 420 - r * 0.6); ctx.lineTo(848 + r, 420 + r * 0.6); ctx.moveTo(848 + r, 420 - r * 0.6); ctx.lineTo(848 - r, 420 + r * 0.6); ctx.stroke(); });
      popAt(208, 800, S.F(1, 0.16, 0.35), () => chip('照样凉', 208, 800, COL.blue, 1 - S.B(4, 0.4), 42));
      popAt(800, 800, S.F(1, 0.62, 0.35), () => chip('里面热出汗', 800, 800, COL.hot, 1 - S.B(3, 0.4), 40));
      // 你的手：探到后颈
      const [nx, ny] = L(92, -196);
      fade(clamp(touch * 3), () => {
        ctx.save(); ctx.translate(nx + (1 - touch) * 520, ny); ctx.rotate(-Math.PI / 2); ctx.scale(2.5, 2.5); ctx.translate(-37.5, -4);
        ctx.fillStyle = SLEEVE; ctx.fillRect(30, 140, 48, 300); ART.point.draw({ sleeve: SLEEVE });
        ctx.restore();
      });
      const ring = S.B(3, 0.4, 0.7) * (1 - S.B(5, 0.3));
      fade(ring * (0.5 + 0.5 * Math.sin(S.t * 6)), () => { pen(COL.hot, 8); ctx.beginPath(); ctx.arc(nx - 6, ny, 40 + 10 * Math.sin(S.t * 6), 0, 7); ctx.stroke(); });
      popAt(820, 388, S.B(3, 0.4, 0.6), () => chip('后颈', 820, 388, COL.hot, 1 - S.B(5, 0.3), 52));
      // 摸后颈，分三种
      const cur = t3 > 0.5 ? 2 : t2 > 0.5 ? 1 : 0;
      TILES.forEach(([a, b, c], i) => {
        const k = [S.B(4, 0.35), t2, t3][i], r = { x: 80 + i * 314, y: 1112, w: 292, h: 196 };
        popAt(r.x + r.w / 2, r.y + r.h / 2, k * (1 - S.B(6, 0.3)), () => fade(i === cur ? 1 : 0.5, () => {
          card(r, {}); fillR({ x: r.x, y: r.y, w: r.w, h: 18 }, COL[c], 9);
          txt(a, r.x + r.w / 2, r.y + 92, { size: 44, weight: 800, color: COL.ink, align: 'center' });
          txt(b, r.x + r.w / 2, r.y + 162, { size: 54, weight: 900, color: COL[c], align: 'center' });
        }));
      });
      // 这几样不是衣服的事
      fade(doc, () => {
        const r = { x: 80, y: 1112, w: 920, h: 196 }; card(r, {});
        chip('没精神', 222, 1210, COL.panel, 1, 42); chip('嘴唇发紫', 468, 1210, COL.panel, 1, 42);
        arrow(606, 1210, 680, 1210, COL.ink, 8, 1, 22);
        circ(752, 1210, 50, COL.mint); fillR({ x: 742, y: 1180, w: 20, h: 60 }, COL.on, 4); fillR({ x: 722, y: 1200, w: 60, h: 20 }, COL.on, 4);
        txt('看医生', 822, 1228, { size: 52, weight: 900, color: COL.mint });
      });
    });
    // 你自己试一下：手背和后颈，哪个暖
    fade(self, () => {
      const g = 0.5 + 0.5 * Math.sin(S.t * 5);
      fillPath(SLEEVE, () => { ctx.roundRect(210, 800, 660, 620, 150); });
      fillR({ x: 482, y: 660, w: 116, h: 170 }, SKIN2, 40);
      for (const d of [-1, 1]) circ(CX + d * 150, 560, 30, SKIN2);
      circ(CX, 545, 152, HAIR);
      fade(0.35 + 0.25 * g, () => circ(CX, 752, 62 + 8 * g, RED)); circ(CX, 752, 20, RED);
      const hr = { x: 40, y: 820, w: 330, h: 495 };
      fit(hr, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom');
      fade(0.3 + 0.2 * g, () => circ(212, 1100, 60, BLUE)); flake(212, 1100, 30, 1, '#FFFFFF');
      popAt(800, 700, S.F(5, 0.45, 0.35), () => chip('后颈 · 暖', 800, 700, COL.hot, 1, 48));
      popAt(250, 760, S.F(5, 0.2, 0.35), () => chip('手背 · 凉一点', 250, 760, COL.blue, 1, 44));
    });
  };

  // ======================================================================================= moment：入秋的早上，摸到小手冰凉
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const reach = close ? 1 : E.out(clamp((u - 0.55) / 0.6)), cold = close ? 1 : E.out(clamp((u - 1.15) / 0.35)), coat = close ? 0 : E.out(clamp((u - 2.5) / 0.6));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#F3E2C7');
    // 窗：入秋的早上，枝上的叶子黄了，正一片片落
    const win = { x: 560, y: 262, w: 420, h: 250 };
    fillR(win, '#BFE1F5', 18);
    ctx.save(); rr(win, 18); ctx.clip();
    ctx.fillStyle = '#FFE48A'; ell(win.x + 330, win.y + 70, 52, 52);
    pen(HAIR, 11); ctx.beginPath(); ctx.moveTo(win.x - 10, win.y + 120); ctx.quadraticCurveTo(win.x + 150, win.y + 100, win.x + 300, win.y + 30); ctx.stroke();
    for (const [x, y, r] of [[50, 112, 0.4], [120, 96, -0.3], [200, 86, 0.9], [262, 52, 0.2]]) oval(win.x + x, win.y + y, 20, 11, '#F5B041', r);
    for (let i = 0; i < 5; i++) { const yy = win.y + ((S.t * (50 + h1(i) * 40) + h1(i * 3.3) * 250) % 250), xx = win.x + 30 + h1(i * 7.1) * 360 + Math.sin(S.t * 2 + i) * 18; oval(xx, yy, 16, 9, i % 2 ? '#E8743B' : '#F5B041', S.t * 2 + i); }
    ctx.restore();
    strokeR(win, '#FFFFFF', 14, 18); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#FFFFFF', 10);
    // 婴儿床：一排栏杆，下面是床垫
    fillR({ x: 0, y: 590, w: W, h: 760 }, '#FFF8EA');
    for (let i = 0; i < 40; i++) circ(60 + (i % 8) * 138 + (Math.floor(i / 8) % 2) * 69, 680 + Math.floor(i / 8) * 150, 9, '#F3DDB6');
    for (let i = 0; i < 12; i++) fillR({ x: 36 + i * 92, y: 520, w: 24, h: 84 }, WOOD, 10);
    fillR({ x: 0, y: 500, w: W, h: 36 }, WOOD, 12); fillR({ x: 0, y: 590, w: W, h: 22 }, mix(WOOD, '#FFFFFF', 0.35));
    // 宝宝：穿着薄薄的连体衣，睡着
    const bx = 470, by = 968, bs = 0.74;
    baby(bx, by, bs, { suit: '#FFE08A', hands: mix(SKIN, ICE, cold), face: 'sleep' });
    const hx = bx + 390 * bs, hy = by - 30 * bs;
    for (let i = 0; i < 3; i++) flake(hx + [-70, 10, 78][i], hy - [62, 96, 50][i], 20, clamp(cold * 1.4 - i * 0.2) * (close ? 0.7 : 1));
    // 想去拿的那件厚外套（开场）
    fade(coat, () => {
      ctx.save(); ctx.translate(lerp(-260, 150, coat), 1150); ctx.rotate(-0.25);
      for (const d of [-1, 1]) limb(d * 96, -84, d * 168, 20, 78, COAT2);
      fillPath(COAT, () => { ctx.roundRect(-118, -128, 236, 268, 60); });
      pen(COAT2, 8); for (const y of [-60, 10, 80]) { ctx.beginPath(); ctx.moveTo(-108, y); ctx.quadraticCurveTo(0, y + 18, 108, y); ctx.stroke(); }
      ctx.restore();
    });
    // 你的手：从下面伸进来。开场碰的是小手，结尾探的是后颈
    const tx = close ? bx + 96 * bs : hx + 14, ty = close ? by - 196 * bs : hy + 30;
    ctx.save(); ctx.translate(tx, ty + (1 - reach) * 560); ctx.rotate(close ? -0.42 : -0.3); ctx.scale(2.4, 2.4); ctx.translate(-37.5, -4);
    ctx.fillStyle = SLEEVE; ctx.fillRect(30, 140, 48, 320); ART.point.draw({ sleeve: SLEEVE });
    ctx.restore();
    if (close) emote('spark', tx + 150, ty - 110, 1, { size: 84 });
    else {
      emote('bang', hx + 96, hy - 150, clamp((u - 1.2) * 4) * (1 - clamp((u - 2.4) * 2)), { size: 120 });
      emote('what', 300, 1010, clamp((u - 2.7) * 3), { size: 96 });
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：裹成球的宝宝，脸热得通红冒汗，露在外面的两只小手却是冰蓝的。主体画在 S.box 里（竖版在标题下面，横版在右半边）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFE98A', '#F0890F', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    const by = S.wide ? 130 : 118, bs = S.wide ? 0.86 : 1.05;
    if (S.wide) ctx.translate(70, 0);
    baby(0, by, bs, { suit: '#B5303A', coat: 1, coatColor: RED, coatColor2: '#B5303A', hat: 1, scarf: 1, hands: '#BFE3FF', feet: '#7A4A2B', head: '#F8A48E' });
    for (const d of [-1, 1]) { circ(d * 396 * bs, by - 28 * bs, 76 * bs, EDGE); circ(d * 396 * bs, by - 28 * bs, 69 * bs, '#9AD2FF'); fade(0.8, () => oval(d * 396 * bs - 20 * bs, by - 50 * bs, 16 * bs, 26 * bs, '#FFFFFF', 0.6)); }      // 两只冰蓝的小手，画大一号
    face(0, by - 262 * bs, 86, 'sad', { seed: 2, talk: 0.55 });
    for (const [x, y, r] of [[-170, -296, 22], [178, -318, 18], [152, -232, 15], [-152, -222, 14]]) tear(x * bs, by + y * bs, r, '#4DA3FF');
    for (const d of [-1, 1]) { flake(d * 400 * bs, by - 146 * bs, 36, 1, '#FFFFFF'); flake(d * 296 * bs, by - 204 * bs, 22, 1, '#FFFFFF'); flake(d * 436 * bs, by + 62 * bs, 24, 1, '#FFFFFF'); }
    ctx.restore();
  };
})();
