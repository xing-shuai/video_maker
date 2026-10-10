'use strict';
// 柿子为什么会涩 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 sky + 画风 cutout（每块实心色带一圈软投影，不描边；成群的小点不透明度压到 0.6 以下）。
// 角色：一个单宁“小涩”（tannin，紫色的小圆球，伸着几只小抓手，脸画在身上）。别的单宁都没有脸。比方：口水里的蛋白是嘴里的润滑油，单宁是一群小抓手。
//   grab：涩不是味道，是摸出来的；嘴里靠润滑油才滑；单宁见蛋白就抓，润滑油成了小疙瘩，舌头和上颚干蹭；柿子的实拍
//   lock：放软了不涩 ≠ 单宁没了（反转）；乙醛把它们连成不溶于水的大团，手都牵着，腾不出来；温水 / 白酒 / 苹果都在催这一步
// moment：秋天咬了一口还硬着的柿子，满嘴发涩（开场）；结尾回到同一个画面，咬口里多了几个牵着手的小抓手。cover：封面海报。
(() => {
  const CX = W / 2, ORG = '#F58A1F', RAW = '#F2B33D', FLESH = '#FFD9A0', LEAF = '#5E8C3A', STEM = '#7A5230', TAN = '#7B4FD6', TAN2 = '#B9A1F0', OIL = '#FFC928', PINK = '#F58BA0', PAL = '#D9567A', GLUE = '#3DBE6E', WHITE = '#FFFDF5';
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || COL.ink, align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const cross = (x, y, d, k, c, lw = 18) => { if (k <= 0.01) return; pen(c, lw); const e = d * pop(k); ctx.beginPath(); ctx.moveTo(x - e, y - e); ctx.lineTo(x + e, y + e); ctx.moveTo(x + e, y - e); ctx.lineTo(x - e, y + e); ctx.stroke(); };

  // ---------- 单宁：紫色小圆球 + 几只小抓手。mood 不写就没有脸。o: angles 每只手伸向哪, reach 伸多长, look / talk 传给 face ----------
  function tannin(x, y, s, mood, o = {}) {
    const ang = o.angles || [-2.5, -0.64, 0.64, 2.5], reach = (o.reach || 96) * s;
    pen(TAN, 16 * s);
    for (const a of ang) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * reach, y + Math.sin(a) * reach); ctx.stroke(); }
    for (const a of ang) circ(x + Math.cos(a) * reach, y + Math.sin(a) * reach, 17 * s, TAN2);
    circ(x, y, 62 * s, TAN);
    if (mood) face(x, y + 2, 52 * s, mood, { look: o.look, talk: o.talk, seed: 5, ink: '#1D1147' });
  }
  const wave = (t, k = 1) => [-2.5, -0.64, 0.64, 2.5].map((a, i) => a + Math.sin(t * 5 + i * 1.7) * 0.35 * k);

  // ---------- 柿子（从外面看）：原点在中心，半宽 150、半高 128。o: color, bite 咬口 0..1 ----------
  function kaki(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const body = () => { ctx.moveTo(-150, -10); ctx.bezierCurveTo(-150, -120, -70, -128, 0, -118); ctx.bezierCurveTo(70, -128, 150, -120, 150, -10); ctx.bezierCurveTo(150, 90, 70, 128, 0, 128); ctx.bezierCurveTo(-70, 128, -150, 90, -150, -10); };
    fillPath(o.color || ORG, body);
    fade(0.4, () => oval(-70, -40, 34, 54, WHITE, 0.5));
    if (o.bite > 0.01) { const b = pop(o.bite); ctx.save(); ctx.beginPath(); body(); ctx.clip(); for (const [bx, by] of [[84, -112], [128, -66], [150, -14]]) circ(bx, by, 50 * b, FLESH); ctx.restore(); }
    for (let i = 0; i < 4; i++) oval(Math.cos(i * 1.571 + 0.5) * 44, -116 + Math.sin(i * 1.571 + 0.5) * 12, 50, 20, o.leaf || LEAF, i * 1.571 + 0.5);
    fillPath(STEM, () => { ctx.roundRect(-10, -152, 20, 40, 6); });
    ctx.restore();
  }

  // ---------- 嘴里：上面是上颚，下面是来回滑的舌头，中间一层润滑油（口水里的蛋白）。
  // o: grip 被抓走多少 0..1, lift 舌头往上舔 0..1, drop 单宁进来 0..1, mood 主角的表情, talk ----------
  const ARM = [-1.57, 0.45, 2.69];
  function mouth(r, t, o = {}) {
    const grip = clamp(o.grip || 0), drop = clamp(o.drop || 0), ly = r.y + 160, top = r.y + 250 - (o.lift || 0) * 66;
    const slide = Math.sin(t * 2.2) * 100 * (1 - grip) + grip * Math.sin(t * 31) * 5, tw = r.w * 0.66, tx = r.x + r.w / 2 + slide;
    fillPath(PAL, () => { ctx.roundRect(r.x, r.y, r.w, 70, 30); });
    fillPath(PINK, () => { ctx.roundRect(tx - tw / 2, top, tw, r.y + r.h - top, [90, 90, 24, 24]); });
    txt('上颚', r.x + 34, r.y + 50, { size: 38, weight: 900, color: WHITE });
    txt('舌头', tx, r.y + r.h - 40, { size: 44, weight: 900, color: WHITE, align: 'center' });
    const cs = [0.2, 0.5, 0.8].map(f => r.x + r.w * f), main = { x: cs[1], y: ly };
    const oil = () => { for (let i = 0; i < 9; i++) {
      const j = Math.floor(i / 3), m = i % 3, bx = r.x + 70 + i * (r.w - 140) / 8 + slide * 0.3, by = ly + Math.sin(t * 2 + i) * 12 + (i % 2 ? 26 : -26);
      const gx = cs[j] + Math.cos(ARM[m]) * 88, gy = ly + Math.sin(ARM[m]) * 88;
      circ(lerp(bx, gx, grip), lerp(by, gy, grip), lerp(24, 19, grip), OIL);
    } };
    if (grip < 0.5) oil();
    for (let j = 0; j < 3; j++) {
      const k = E.out(clamp(drop * 1.5 - (2 - j) * 0.22)); if (k <= 0.01) continue;
      const x = lerp(r.x - 160, cs[j], k), y = ly + Math.sin(t * 3 + j) * 6 * (1 - grip);
      const ang = ARM.map((a, m) => a + (1 - grip) * Math.sin(t * 6 + m * 2 + j) * 0.5);
      if (j === 1) { main.x = x; main.y = y; }
      tannin(x, y, j === 1 ? 1.05 : 0.8, j === 1 ? o.mood : null, { angles: ang, reach: j === 1 ? 84 : 100, look: o.look, talk: o.talk });
    }
    if (grip >= 0.5) oil();
    if (grip > 0.6) fade((grip - 0.6) * 2.5, () => { pen(COL.ink, 7); for (const sx of [-1, 1]) for (let i = 0; i < 2; i++) { const x0 = tx + sx * (tw / 2 + 26 + i * 26); ctx.beginPath(); ctx.moveTo(x0, top + 16); ctx.lineTo(x0 + sx * 14, top + 40); ctx.lineTo(x0, top + 64); ctx.stroke(); } });
    return main;
  }
  // 手感的刻度：左边滑，右边涩
  function meter(v, a) {
    fade(a, () => {
      fillPath(COL.mint, () => { ctx.roundRect(240, 1184, 300, 36, [18, 0, 0, 18]); });
      fillPath(COL.hot, () => { ctx.roundRect(540, 1184, 300, 36, [0, 18, 18, 0]); });
      circ(lerp(262, 818, clamp(v)), 1202, 36, COL.ink);
      txt('滑', 170, 1224, { size: 60, weight: 900, color: COL.ink, align: 'center' });
      txt('涩', 912, 1224, { size: 60, weight: 900, color: COL.ink, align: 'center' });
    });
  }
  const MR = { x: 110, y: 650, w: 860, h: 440 };

  // ======================================================================================= grab：涩不是味道
  HERO.grab = S => {
    const k0 = E.out(S.B(0, 0.6)), tasteOut = 1 - S.B(1, 0.4), mIn = E.out(S.F(0, 0.5, 0.6));
    const lift = Math.sin(clamp(S.B(2, 2.4, 0.9)) * Math.PI), ph = E.out(S.B(3, 0.4)) * (1 - E.io(S.F(3, 0.58, 0.5)));
    const drop = E.io(S.B(3, 2.0, 0.3)), grip = E.io(S.F(4, 0.22, 1.5));
    fade(k0, () => {
      // 上面：酸甜苦咸是味道，涩不在里面
      fade(tasteOut, () => {
        ['酸', '甜', '苦', '咸'].forEach((s, i) => popAt(170 + i * 150, 320, S.B(0, 0.3, i * 0.12), () => chip(s, 170 + i * 150, 320, COL.panel, 1, 50)));
        popAt(860, 320, S.F(0, 0.08, 0.3), () => chip('涩', 860, 320, COL.sun, 1, 56));
        cross(860, 320, 44, S.F(0, 0.3, 0.3), COL.hot, 11);
        popAt(CX, 480, S.F(0, 0.5, 0.4), () => chip('是舌头摸出来的', CX, 480, COL.hot, 1, 52, COL.on));
      });
      // 中间：嘴里
      fade(mIn, () => {
        const mood = grip > 0.5 ? 'joy' : 'smug';
        const m = mouth(MR, S.t, { grip, lift, drop, mood, look: grip < 0.5 ? [0.8, 0] : null, talk: S.F(3, 0.62, 0.3) >= 1 && S.F(3, 0.62, 0.3, 2.2) < 1 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 });
        popAt(CX, 440, S.F(1, 0.55, 0.4) * (1 - S.B(3, 0.3)), () => { chip('润滑油 = 口水里的蛋白', CX, 440, OIL, 1, 44); arrow(CX, 486, CX, MR.y + 110, COL.ink, 8, 1, 24); });
        popAt(830, 560, S.B(2, 0.4, 1.0) * (1 - S.B(3, 0.3)), () => chip('滑～', 830, 560, COL.mint, 1, 54));
        bubble('见啥*抓*啥', m.x + 20, m.y - 78, { k: E.out(S.F(3, 0.62, 0.35)) * (1 - S.F(3, 0.62, 0.35, 2.2)), side: 1, size: 46 });
        emote('spark', m.x + 110, m.y - 90, grip * (1 - S.F(4, 0.9, 0.4)), { size: 70 });
        popAt(300, 560, S.F(4, 0.4, 0.4), () => chip('成了小疙瘩', 300, 560, COL.panel, 1, 42));
      });
      // 实拍：水果摊上的柿子
      fade(ph, () => {
        const r = { x: 150, y: 262, w: 780, h: 368 };
        img('kaki', r, { fit: 'cover', rad: 24, focus: [0.5, 0.45], zoom: 1.0 + 0.06 * S.B(3, 3) });
        credit('kaki', r.x + r.w - 12, r.y + r.h - 12, { size: 16 });
        chip('柿子 · 实拍', 300, 318, COL.sun, 1, 38);
      });
      popAt(CX, 400, S.F(3, 0.62, 0.4) * (1 - S.F(4, 0.7, 0.3)), () => chip('单宁：浑身小抓手', CX, 400, TAN, 1, 48, WHITE));
      popAt(CX, 400, S.F(4, 0.78, 0.4), () => chip('这就是涩', CX, 400, COL.hot, 1, 66, COL.on));
      meter(grip, mIn);
    });
  };

  // ======================================================================================= lock：放软了，它们去哪了
  const FREE = [[-250, -120], [240, -150], [-290, 60], [280, 50], [-120, 170], [130, 180], [-60, -200], [60, -210]];
  HERO.lock = S => {
    const k0 = E.out(S.B(0, 0.6)), ripe = E.io(S.B(0, 1.6, 0.2)), ghost = E.io(S.F(0, 0.6, 0.6)) * (1 - clamp(S.B(1, 0.2) * 1)), back = S.B(1, 0.35);
    const link = E.io(S.F(2, 0.38, 1.6)), free = E.io(S.B(3, 0.6)), k4 = E.io(S.B(4, 0.6));
    const cx = CX, cy = 756;
    fade(k0, () => {
      // 切开的柿子
      fillPath(mix(RAW, '#E8551C', ripe), () => { ctx.ellipse(cx, cy, 440, 316, 0, 0, 7); });
      fillPath(mix('#FFE2A0', '#FFA94D', ripe), () => { ctx.ellipse(cx, cy, 404, 282, 0, 0, 7); });
      for (let i = 0; i < 4; i++) oval(cx + Math.cos(i * 1.571 + 0.5) * 70, cy - 316 + Math.sin(i * 1.571 + 0.5) * 16, 78, 28, LEAF, i * 1.571 + 0.5);
      // 里面的单宁：先散着，后来被乙醛连成一团
      const a = 1 - ghost * 0.78, R = 168;
      const pos = FREE.map(([dx, dy], i) => { const an = i * 0.785 + 0.39, fx = cx + dx + Math.sin(S.t * 1.6 + i) * 14, fy = cy + dy + Math.cos(S.t * 1.3 + i * 2) * 12; return [lerp(fx, cx + Math.cos(an) * R, link), lerp(fy, cy + 10 + Math.sin(an) * R * 0.86, link), an]; });
      fade(a, () => {
        fade(link, () => { pen(GLUE, 14); ctx.beginPath(); pos.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke(); });
        pos.forEach(([x, y, an], i) => tannin(x, y, 0.6, null, { angles: link > 0.5 ? [an + 1.9, an - 1.9, an + Math.PI] : wave(S.t + i, 1 - link), reach: lerp(96, 110, link) }));
        fade(link, () => pos.forEach(([x, y], i) => { const [nx, ny] = pos[(i + 1) % 8]; fade(0.58, () => circ((x + nx) / 2, (y + ny) / 2, 15, GLUE)); }));
        const mood = free > 0.5 ? 'joy' : link > 0.85 ? 'happy' : link > 0.05 ? 'surprised' : back > 0.3 ? 'smug' : ghost > 0.3 ? 'sad' : 'neutral';
        tannin(cx, cy + 10, 1.25, mood, { angles: link > 0.5 ? [-2.36, -0.79, 0.79, 2.36] : wave(S.t, 1 - link), reach: lerp(96, 92, link), look: link > 0.05 && link < 0.85 ? [0.7, -0.5] : null, talk: S.B(3, 0.35, 0.4) >= 1 && S.B(3, 0.35, 2.6) < 1 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 });
      });
      emote('spark', cx + 150, cy - 110, clamp(back * 2) * (1 - link), { size: 80 });
      emote('what', cx + 150, cy - 110, clamp(link * 4) * (1 - clamp(link * 2 - 1)), { size: 80 });
      bubble('牵上*手*了', cx + 20, cy - 80, { k: E.out(S.B(3, 0.35, 0.4)) * (1 - S.B(3, 0.35, 2.6)), side: 1, size: 46 });
      // 顶上：你以为 → 并没有
      popAt(CX, 286, S.F(0, 0.6, 0.4) * (1 - S.B(1, 0.3, 0.5)), () => chip('被分解掉了？', CX, 286, COL.panel, 1, 52));
      cross(CX, 286, 56, back * (1 - S.B(1, 0.3, 0.5)), COL.hot, 20);
      popAt(CX, 286, S.B(1, 0.4, 0.6) * (1 - S.B(2, 0.3)), () => chip('一个都没少', CX, 286, COL.hot, 1, 60, COL.on));
      popAt(250, 286, S.F(2, 0.38, 0.4) * (1 - free), () => { chip('乙醛', 250, 286, GLUE, 1, 50, WHITE); arrow(300, 330, cx - 150, cy - 170, COL.ink, 8, 1, 24); });
      popAt(780, 286, S.F(2, 0.8, 0.4) * (1 - free), () => chip('抱成大团', 780, 286, COL.sun, 1, 50));
      popAt(CX, 286, S.F(3, 0.3, 0.4) * (1 - k4), () => chip('腾不出手了', CX, 286, COL.sun, 1, 56));
      // 下面：手感回到“滑”；最后换成三个老办法
      meter(1 - free, clamp(S.F(2, 0.5, 0.5)) * (1 - k4));
      fade(free * (1 - k4), () => { for (let i = 0; i < 5; i++) { const u = (S.t * 0.25 + i / 5) % 1; fade(Math.sin(u * Math.PI), () => circ(lerp(120, 960, u), 1126 + Math.sin(S.t * 2 + i) * 10, 22, OIL)); } });
      popAt(CX, 286, S.B(4, 0.4, 0.2), () => chip('都在催它们牵手', CX, 286, COL.sun, 1, 54));
      [['♨️', '温水泡', 0.3], ['🍶', '喷点白酒', 0.5], ['🍎', '挨着苹果', 0.72]].forEach(([e, s, f], i) => popAt(220 + i * 320, 1190, S.F(4, f, 0.4), () => { emoji(e, 220 + i * 320, 1150, 96); chip(s, 220 + i * 320, 1262, COL.panel, 1, 40); }));
    });
  };

  // ======================================================================================= moment：咬了一口还硬着的柿子
  // 开场（'open'）：手举着一个柿子送上来，咔地缺了一口，接着整个画面一抖。结尾（'close'）：同一个画面，咬口里是几个牵着手的小抓手。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, up = close ? 1 : E.out(clamp(u / 0.7)), bite = close ? 1 : clamp((u - 0.95) / 0.25), shock = close ? 0 : clamp((u - 1.25) / 0.3) * (1 - clamp((u - 2.6) / 0.6));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#BFE4FF');
    // 窗外的柿子树
    pen(STEM, 26); ctx.beginPath(); ctx.moveTo(1100, 250); ctx.quadraticCurveTo(820, 330, 560, 300); ctx.moveTo(840, 318); ctx.quadraticCurveTo(800, 420, 700, 470); ctx.stroke();
    [[600, 372, 0.5], [820, 420, 0.46], [700, 540, 0.52], [960, 350, 0.42]].forEach(([x, y, s]) => kaki(x, y, s));
    [[520, 290, 0.3], [680, 280, -0.4], [900, 290, 0.2]].forEach(([x, y, r]) => oval(x, y, 62, 24, LEAF, r));
    // 桌面和一盘柿子
    fillR({ x: -20, y: 1090, w: W + 40, h: 300 }, '#B8743C');
    oval(210, 1120, 200, 46, WHITE); kaki(150, 1050, 0.6); kaki(290, 1060, 0.56, { color: '#EE7A1A' });
    // 你手里的那个
    const dy = (1 - up) * 420 + shock * Math.sin(u * 42) * 9, dx = shock * Math.sin(u * 37) * 7;
    ctx.save(); ctx.translate(dx, dy);
    kaki(CX, 760, 1.9, { bite });
    if (close) { tannin(CX + 150, 640, 0.5, null, { angles: [0, Math.PI] }); tannin(CX + 250, 700, 0.5, null, { angles: [0.6, Math.PI + 0.55] }); }
    const hr = { x: 290, y: 900, w: 500, h: 600 };
    fillR({ x: hr.x + 150, y: 1330, w: 200, h: 80 }, '#E2573F');
    fit(hr, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#E2573F' }), 'bottom');
    ctx.restore();
    if (!close) {
      fade(shock, () => { pen(COL.hot, 12); for (let i = 0; i < 7; i++) { const a = -2.7 + i * 0.4, r0 = 360, r1 = 430 + (i % 2) * 40; ctx.beginPath(); ctx.moveTo(CX + Math.cos(a) * r0, 760 + Math.sin(a) * r0 * 0.9); ctx.lineTo(CX + Math.cos(a) * r1, 760 + Math.sin(a) * r1 * 0.9); ctx.stroke(); } });
      emote('sweat', CX + 330, 470, clamp((u - 1.4) * 3), { size: 130 });
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一个被咬了一口的柿子，咬口里探出一个得意的小抓手。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#1E9E57', '#053A20', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    oval(0, 372, 360, 40, '#064427');
    ctx.save(); ctx.rotate(-0.1); kaki(-30, 30, 2.55, { bite: 1, leaf: '#2C5A1C' }); ctx.restore();
    tannin(250, -170, 1.75, 'smug', { angles: [-2.3, -0.7, 0.5, 2.7], look: [-0.6, 0.5] });
    emote('bang', -330, -300, 1, { size: 160 });
    ctx.restore();
  };

  // ---------- 片尾三格小图 ----------
  const vis = (r, k, fn) => { const s = Math.min(r.w / 520, r.h / 400); ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(s, s); ctx.globalAlpha *= clamp(k); fn(); ctx.restore(); };
  VIS.v_grab = (r, S, k) => vis(r, k, () => { const g = 0.5 + 0.5 * Math.sin(S.t * 2); tannin(0, 0, 1.2, 'joy', { angles: ARM, reach: 96 }); ARM.forEach(a => circ(Math.cos(a) * lerp(190, 115, g), Math.sin(a) * lerp(190, 115, g), 26, OIL)); });
  VIS.v_lock = (r, S, k) => vis(r, k, () => { pen(GLUE, 14); ctx.beginPath(); ctx.moveTo(-170, 20); ctx.lineTo(170, 20); ctx.stroke(); tannin(-170, 20 + Math.sin(S.t * 2) * 6, 0.7, null, { angles: [0, 3.14] }); tannin(170, 20 - Math.sin(S.t * 2) * 6, 0.7, null, { angles: [0, 3.14] }); tannin(0, 20, 1.1, 'happy', { angles: [0, 3.14], reach: 110 }); });
  VIS.v_wait = (r, S, k) => vis(r, k, () => { kaki(0, 20, 1.15, { color: mix(RAW, '#E8551C', 0.5 + 0.5 * Math.sin(S.t * 1.2)) }); emote('zzz', 170, -120, 1, { size: 90 }); });
})();
