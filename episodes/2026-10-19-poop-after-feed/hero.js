'use strict';
// 宝宝一吃就拉，是白吃了吗 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 pop + 画风 comic（每个实心形状自带黑边）。
// 结构：家庭裁判。奶奶说“直肠子，白吃了”，妈妈说“正常的”，片子给两边各一回合再判。
// 角色：胃“小胃”——管进货的仓库管理员，奶一进门就朝肠子喊“新货到了”。比方：一头进货、一头出货的仓库，新货进门，最早的旧货从后门挪出去。
//   round1：要是一条直道，那确实白吃 → 可这口奶才刚到胃 → 尿布里的是前面几顿剩下的 → 胃一撑开就给肠子发信号（判）
//   round2：胃结肠反射，小宝宝的特别灵 → 头两个月可能每顿都拉 → 这一局妈妈赢，可也别大意 → 该看医生的几样（存一下）→ 吃得香、体重在长，没白吃
// moment：你正喂着奶，尿布“噗”一声，奶奶和妈妈一左一右各说一句（开场）；结尾是同一个画面，三个人都笑了。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', SKIN2 = '#F3C8A6', BLUSH = '#F2877C', HAIR = '#8A5A3C', GREY = '#C9CED6', MHAIR = '#4A3327', GUT = '#F2A39C', GUT_IN = '#FFE4DE', STOM = '#FFC56B', MILK = '#FFFFFF', POO = '#D9A441', RED = '#E5484D', OKC = '#1F9D63', TAB = '#4F8FE0', BGM = '#FFD98A', MAT = '#FFF6E0', SUIT = '#8FD3F4', PUFF = '#F4F1EA';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线、半透明的薄层不描黑边
  const pulse = k => (k <= 0 ? 0 : k < 0.2 ? k / 0.2 : Math.max(0, 1 - (k - 0.2) / 0.8));
  function burst(s, x, y, k, sc = 1, col = '#FFE23D') {
    popAt(x, y, k, () => {
      ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = (i % 2 ? 78 : 130) * sc; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
      txt(s, x, y + 36 * sc, { size: 104 * sc, weight: 900, color: RED, align: 'center' });
    });
  }
  // ---------- 三张脸：宝宝、奶奶、妈妈 ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    });
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  function granny(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = GREY; ell(0, -R * 1.02, R * 0.4, R * 0.34); ell(0, -R * 0.06, R * 1.04, R * 1.0);
    ctx.fillStyle = SKIN2; ell(0, R * 0.12, R * 0.88, R * 0.88);
    ctx.fillStyle = GREY; ctx.beginPath(); ctx.arc(0, -R * 0.02, R * 0.96, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); ctx.fill();
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 11 });
    noArt(() => { ctx.strokeStyle = '#7A4B2A'; ctx.lineWidth = R * 0.055; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * R * 0.27, R * 0.2, R * 0.21, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.06, R * 0.2); ctx.lineTo(R * 0.06, R * 0.2); ctx.stroke(); });
    ctx.restore();
  }
  function mom(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = MHAIR; ell(0, R * 0.16, R * 1.08, R * 1.2);
    ctx.fillStyle = SKIN; ell(0, R * 0.1, R * 0.86, R * 0.88);
    ctx.fillStyle = MHAIR; ctx.beginPath(); ctx.arc(0, 0, R * 0.96, Math.PI * 1.06, Math.PI * 1.94); ctx.closePath(); ctx.fill();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.45; ctx.fillStyle = BLUSH; ell(-R * 0.5, R * 0.46, R * 0.15, R * 0.1); ell(R * 0.5, R * 0.46, R * 0.15, R * 0.1); ctx.restore(); });
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 5 });
    ctx.restore();
  }
  const bottle = (x, y, rot, s = 1) => at(x, y, rot, s, () => { fillR({ x: -50, y: -70, w: 100, h: 160 }, MILK, 26); fillR({ x: -38, y: -100, w: 76, h: 36 }, TAB, 12); ctx.fillStyle = '#F2C29B'; ell(0, -124, 22, 28); });
  const diaper = (x, y, s = 1) => at(x, y, 0, s, () => { fillR({ x: -90, y: -44, w: 180, h: 88 }, '#FFFFFF', 34); fillR({ x: -94, y: -36, w: 34, h: 26 }, TAB, 8); fillR({ x: 60, y: -36, w: 34, h: 26 }, TAB, 8); });
  // 躺着的宝宝（从上往下看）：原点在肚脐，头朝上、腿朝你
  function lying(o = {}) {
    const kick = o.kick || 0;
    ctx.fillStyle = SKIN;
    at(-150, 200, 0.36 + kick * 0.08, 1, () => { ell(0, 90, 94, 170); ell(-12, 256, 72, 54); });
    at(150, 200, -0.36 + kick * 0.08, 1, () => { ctx.fillStyle = SKIN; ell(0, 90, 94, 170); ell(12, 256, 72, 54); });
    ctx.fillStyle = SUIT; ell(0, -110, 238, 190);
    ctx.fillStyle = SKIN; ell(0, 10, 216, 152);
    fillR({ x: -236, y: 56, w: 472, h: 172 }, '#FFFFFF', 76); fillR({ x: -240, y: 74, w: 76, h: 38 }, TAB, 12); fillR({ x: 164, y: 74, w: 76, h: 38 }, TAB, 12);
    ctx.fillStyle = SKIN;
    at(-262, -170, 0.6 + kick * 0.1, 1, () => ell(0, 0, 58, 122)); at(262, -170, -0.6 + kick * 0.1, 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 58, 122); });
    baby(0, -380, 172, o.mood || 'happy', { look: o.look || [0, 0.8] });
  }

  // ---------- 肚子里的路：胃在上面，肠子来回拐着往下，到右下的出口 ----------
  const HX = CX + 60, ST = [CX - 70, 690], PTS = [[CX + 80, 730], [880, 730], [880, 895], [240, 895], [240, 1060], [760, 1060]], SEG = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1])), LEN = SEG.reduce((a, b) => a + b, 0);
  function ptAt(s) {
    s = clamp(s, 0, LEN - 0.01);
    for (let i = 0; i < SEG.length; i++) { if (s <= SEG[i]) { const f = s / SEG[i], a = PTS[i], b = PTS[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; } s -= SEG[i]; }
    return PTS[PTS.length - 1];
  }
  const gutPath = () => { ctx.beginPath(); ctx.moveTo(ST[0], ST[1]); PTS.forEach(p => ctx.lineTo(p[0], p[1])); };
  const lump = (x, y, r) => { ctx.fillStyle = POO; ell(x, y, r, r * 0.8); ell(x - r * 0.7, y + r * 0.2, r * 0.6, r * 0.5); ell(x + r * 0.7, y + r * 0.2, r * 0.6, r * 0.5); };

  // ======================================================================================= round1：先听奶奶的
  // 0 要是奶从嘴到尿布是一条直道，那确实白吃了  1 可这口奶现在才刚到胃  2 尿布里那一泡是前面几顿剩下的  3 胃一撑开就给肠子发信号：新货到了，旧的往外挪（判）
  HERO.round1 = S => {
    const t = S.t, real = E.io(S.B(1, 0.5)), old = S.B(2, 0.4), sig = S.B(3, 0.3), d3 = S.cues[3].dur;
    granny(170, 430, 96, real > 0.5 ? (sig > 0.5 ? 'surprised' : 'neutral') : 'angry', { talk: real < 0.5 ? 0.6 : 0, look: [0.7, 0.3] });
    baby(HX, 380, 100, 'happy', { seed: 6 });
    // ---- 0：奶奶说的那条“直道”
    fade(1 - real, () => {
      const go = S.W(0, '直道', 1.3), y = lerp(500, 1150, E.in(clamp(go)));
      fillR({ x: HX - 62, y: 470, w: 124, h: 720 }, GUT, 40);
      noArt(() => fillR({ x: HX - 38, y: 480, w: 76, h: 700 }, GUT_IN, 30));
      ctx.fillStyle = MILK; ell(HX, y, 34, 44);
      diaper(HX, 1230, 1.1);
      bubble('*直肠子*！', 262, 352, { k: E.out(S.B(0, 0.4, 0.3)), side: 1, size: 46 });
      popAt(300, 760, S.W(0, '直道', 0.35), () => chip('嘴 → 尿布', 300, 760, COL.ink, 1, 46, COL.bg));
      popAt(300, 860, S.W(0, '直道', 0.35), () => chip('一条直道？', 300, 860, COL.hot, 1, 50));
      popAt(820, 1000, S.W(0, '白吃', 0.35), () => chip('那确实白吃', 820, 1000, RED, 1, 44, '#FFFFFF'));
    });
    // ---- 1–3：真的那条路——嗓子、胃、弯弯绕绕的肠子
    fade(real, () => {
      const swell = sig * (0.5 + 0.5 * Math.sin(t * 9)) * 0.06, land = E.io(S.W(1, '刚到胃', 0.6)), push = clamp((t - S.beat(3) - d3 * 0.55) / 0.9);
      fillR({ x: HX - 36, y: 460, w: 72, h: 190 }, GUT, 30);
      noArt(() => { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = GUT; ctx.lineWidth = 116; gutPath(); ctx.stroke(); ctx.strokeStyle = GUT_IN; ctx.lineWidth = 80; gutPath(); ctx.stroke(); });
      // 信号顺着肠子跑
      if (sig > 0.05 && push < 1) noArt(() => { for (let i = 0; i < 7; i++) { const f = ((t * 0.7 + i / 7) % 1), [x, y] = ptAt(f * LEN); ctx.fillStyle = '#FFE23D'; ctx.globalAlpha = 0.95 * sig; ell(x, y, 15, 15); } ctx.globalAlpha = 1; });
      // 前面几顿剩下的，等在出口
      const [lx, ly] = ptAt(LEN * (0.86 + 0.14 * push));
      if (old > 0.01 && push < 1) popAt(lx, ly, old, () => lump(lx + 60 * push, ly, 40));
      // 小胃
      at(ST[0], ST[1], 0, 1 + 0.18 * land + swell, () => { ctx.fillStyle = STOM; ell(0, 0, 170, 118); });
      if (land > 0.05) noArt(() => { ctx.save(); ctx.beginPath(); ctx.ellipse(ST[0], ST[1], 160 * (1 + 0.18 * land), 108 * (1 + 0.18 * land), 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = MILK; ctx.fillRect(ST[0] - 220, ST[1] + 130 - 86 * land, 440, 200); ctx.restore(); });
      face(ST[0], ST[1] - 26, 66, sig > 0.4 ? 'surprised' : land > 0.5 ? 'happy' : 'neutral', { seed: 3, look: sig > 0.4 ? [0.8, 0.4] : [0, 0], talk: sig > 0.4 && push < 0.2 ? 0.8 : 0 });
      const dy = lerp(470, 650, E.in(clamp(S.B(1, 0.7, 0.2))));
      if (dy < 640 && real > 0.6) { ctx.fillStyle = MILK; ell(HX, dy, 26, 34); }
      chip('胃', ST[0] - 190, ST[1] - 110, STOM, 1, 38, COL.ink);
      chip('出口', 900, 990, COL.ink, 1, 36, COL.bg);
      popAt(800, 600, S.W(1, '刚到胃', 0.35) * (1 - old), () => chip('这口奶 · 才到胃', 850, 560, COL.accent, 1, 42));
      popAt(520, 1200, old * (1 - sig), () => chip('等在出口的 · 是前几顿剩下的', 520, 1200, POO, 1, 44, COL.ink));
      noArt(() => arrow(700, 1150, 720, 1100, COL.ink, 10, old * (1 - sig), 24));
      bubble('*新货*到了！', ST[0] + 40, ST[1] - 130, { k: E.out(S.W(3, '新货', 0.35)) * (1 - clamp(push * 2)), side: -1, size: 46 });
      burst('噗', 900, 1150, push >= 1 ? 1 : clamp(push * 4) * (push > 0.5 ? 1 : 0), 0.8);
      popAt(430, 1210, S.W(3, '旧的', 0.35), () => chip('新的进门 · 旧的往外挪', 430, 1210, COL.hot, 1, 48));
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= round2：再听妈妈的
  // 0 这叫胃结肠反射，大人也有，小宝宝的特别灵  1 吃母乳的头两个月可能每顿都拉，稀稀的带点颗粒也算正常  2 这一局妈妈赢，可妈妈也别大意
  // 3 突然多好几次、更稀，带血、很多黏液，或不肯吃、发烧，去看医生（存一下）  4 他吃得香、体重在长，就没有白吃
  HERO.round2 = S => {
    const t = S.t, b = E.io(S.B(1, 0.5)), c = E.io(S.B(2, 0.5)), d = E.io(S.B(3, 0.5)), e = E.io(S.B(4, 0.5));
    // ---- 0：胃结肠反射——大人也有，小宝宝的特别灵
    fade(1 - b, () => {
      popAt(CX, 350, S.W(0, '胃结肠', 0.4), () => { fillR({ x: 150, y: 280, w: 780, h: 140 }, COL.ink, 34); txt('胃结肠反射', CX, 378, { size: 88, weight: 900, color: COL.bg, align: 'center' }); });
      const row = (y, k, who, label, sub, lvl, col) => popAt(CX, y, k, () => {
        card({ x: 100, y: y - 170, w: 880, h: 340 }, {});
        who(240, y - 10);
        txt(label, 380, y - 50, { size: 56, weight: 900, color: COL.ink }); txt(sub, 380, y + 16, { size: 42, weight: 800, color: col });
        fillR({ x: 380, y: y + 60, w: 540, h: 46 }, COL.panel, 23); fillR({ x: 380, y: y + 60, w: 540 * lvl, h: 46 }, col, 23);
      });
      row(640, S.W(0, '大人', 0.4), (x, y) => mom(x, y - 20, 96, 'neutral'), '大人 · 也有', '吃完想上厕所', 0.3, COL.accent);
      const k2 = S.W(0, '小宝宝', 0.4);
      row(1020, k2, (x, y) => baby(x, y, 104, 'joy', { seed: 4 }), '小宝宝 · 特别灵', '一吃就来', 0.86 + 0.1 * Math.sin(t * 8), COL.hot);
      if (!S.cover) emote('spark', 900, 900, k2, { size: 90 });
    });
    // ---- 1：头两个月，可能每顿都拉
    fade(b * (1 - c), () => {
      popAt(CX, 330, S.W(1, '头两个月', 0.4), () => chip('吃母乳的 · 头两个月', CX, 330, COL.ink, 1, 50, COL.bg));
      const n = clamp(S.F(1, 0.3, 0.62)) * 3;
      for (let i = 0; i < 3; i++) { const x = 240 + i * 300, y = 720; popAt(x, y, clamp(n - i), () => { card({ x: x - 135, y: y - 290, w: 270, h: 580 }, {}); bottle(x, y - 120, 0, 0.95); noArt(() => arrow(x, y + 10, x, y + 80, COL.hot, 12, 1, 28)); diaper(x, y + 170, 1.15); ctx.fillStyle = POO; ell(x, y + 172, 40, 26); txt('喂', x - 96, y - 220, { size: 44, weight: 900, color: COL.accent }); txt('拉', x - 96, y + 250, { size: 44, weight: 900, color: COL.hot }); }); }
      popAt(CX, 1130, S.W(1, '每顿都拉', 0.4), () => chip('吃一顿 · 拉一回', CX, 1130, COL.hot, 1, 58));
      popAt(CX, 1250, S.W(1, '也算正常', 0.4), () => chip('稀稀的 · 带点颗粒 · 也算正常', CX, 1250, OKC, 1, 44, '#FFFFFF'));
    });
    // ---- 2：这一局妈妈赢；可也别大意
    fade(c * (1 - d), () => {
      const win = S.W(2, '妈妈赢', 0.4), care = S.W(2, '别大意', 0.4);
      granny(260, 700, 130, 'neutral', { look: [0.8, 0] });
      mom(760, 660, 190, care > 0.5 ? 'surprised' : 'joy', { look: care > 0.5 ? [0, -0.4] : [-0.5, 0] });
      popAt(760, 380, win, () => { ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.moveTo(640, 430); ctx.lineTo(640, 330); ctx.lineTo(700, 390); ctx.lineTo(760, 310); ctx.lineTo(820, 390); ctx.lineTo(880, 330); ctx.lineTo(880, 430); ctx.closePath(); ctx.fill(); });
      popAt(CX, 1000, win, () => chip('这一局 · 妈妈赢', CX, 1000, COL.accent, 1, 64));
      if (!S.cover) emote('bang', 960, 470, care, { size: 130 });
      popAt(CX, 1150, care, () => chip('可妈妈也别大意', CX, 1150, COL.ink, 1, 54, COL.bg));
    });
    // ---- 3：该看医生的这几样
    fade(d * (1 - e), () => {
      popAt(CX, 320, S.B(3, 0.4, 0.1), () => chip('这几样 · 不算“正常”', CX, 320, COL.ink, 1, 50, COL.bg));
      [['突然多好几次', '多好几次'], ['更稀', '更稀'], ['带血', '带血'], ['很多黏液', '黏液'], ['不肯吃', '不肯吃'], ['发烧', '发烧']].forEach(([name, w], i) => {
        const x = 300 + (i % 2) * 480, y = 500 + Math.floor(i / 2) * 190;
        popAt(x, y, S.W(3, w, 0.3), () => { card({ x: x - 215, y: y - 76, w: 430, h: 152 }, {}); fillR({ x: x - 215, y: y - 76, w: 26, h: 152 }, RED, 10); txt(name, x + 10, y + 20, { size: name.length > 4 ? 52 : 62, weight: 900, color: RED, align: 'center' }); });
      });
      popAt(CX, 1130, S.W(3, '看医生', 0.35), () => chip('去看医生', CX, 1130, COL.hot, 1, 76));
    });
    // ---- 4：吃得香、体重在长，就没有白吃
    fade(e, () => {
      baby(CX, 600, 230, 'joy', { seed: 4 });
      if (!S.cover) emote('heart', CX + 300, 400, S.B(4, 0.4, 0.2), { size: 110 });
      popAt(280, 960, S.W(4, '吃得香', 0.35), () => chip('吃得香', 280, 960, OKC, 1, 60, '#FFFFFF'));
      popAt(770, 960, S.W(4, '体重', 0.35), () => chip('体重在长', 770, 960, OKC, 1, 60, '#FFFFFF'));
      popAt(CX, 1150, S.W(4, '没有白吃', 0.35), () => chip('就没有白吃', CX, 1150, COL.accent, 1, 72));
    });
  };

  // ======================================================================================= moment：喂着奶，尿布“噗”一声
  // 开场（'open'）：他躺着喝奶，尿布那儿“噗”地一响；奶奶从左下探出头说“白吃了”，妈妈从右下探出头说“正常的”。结尾（'close'）：同一个画面，三个人都笑了。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, k1 = close ? 0 : clamp((u - 0.55) / 0.9), P = pulse(k1 * 1.6), g = close ? 1 : clamp((u - 1.4) / 0.35), m = close ? 1 : clamp((u - 2.2) / 0.35);
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BGM, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 70, y: 250, w: 940, h: 1160 }, MAT, 80);
    at(CX, 760 - 24 * P, 0, 1, () => lying({ mood: close ? 'joy' : P > 0.2 ? 'surprised' : 'happy', kick: close ? Math.sin(S.t * 5) : -P * 5 + Math.sin(S.t * 6) * 0.5, look: [0.4, 0.6] }));
    bottle(CX + 150 + 40 * P, 540 + 30 * P, -1.0 - 0.3 * P, 1.15);
    if (!close) {
      if (k1 > 0 && k1 < 1) { fade(k1 < 0.7 ? 1 : 1 - (k1 - 0.7) * 3.3, () => { ctx.fillStyle = PUFF; const r = 50 + 110 * E.out(k1); ell(CX - 30, 960 + 60 * E.out(k1), r, r * 0.7); ell(CX - 30 - r * 0.8, 975 + 60 * E.out(k1), r * 0.6, r * 0.5); ell(CX - 30 + r * 0.8, 972 + 60 * E.out(k1), r * 0.6, r * 0.5); }); }
      burst('噗', CX + 270, 800, clamp(k1 * 6) * (u < 2.2 ? 1 : 1 - clamp((u - 2.2) * 3)), 0.95);
      emote('bang', CX + 320, 470, clamp(k1 * 5) * (1 - clamp((u - 1.3) * 3)), { size: 140 });
    } else emote('heart', CX + 330, 420, 1, { size: 120 });
    popAt(200, 1190, g, () => granny(200, 1190 + 40 * (1 - g), 150, close ? 'joy' : 'angry', { talk: close ? 0 : 0.6, look: [0.6, -0.5] }));
    popAt(880, 1190, m, () => mom(880, 1190 + 40 * (1 - m), 150, close ? 'joy' : 'neutral', { talk: close ? 0 : 0.5, look: [-0.6, -0.5] }));
    if (!close) {
      bubble('*白吃*了！', 250, 1010, { k: E.out(clamp((u - 1.7) / 0.3)), side: 1, size: 50 });
      bubble('正常的', 830, 1010, { k: E.out(clamp((u - 2.5) / 0.3)), side: -1, size: 50 });
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：叼着奶瓶、一脸得意的宝宝，身后冒出一团“噗”。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 900, b.h / 860);
    posterBg('#FFD98A', '#F2542D', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.fillStyle = PUFF; ell(250, 300, 170, 120); ell(120, 330, 110, 90); ell(370, 330, 110, 90); ell(250, 220, 110, 90);
    ctx.fillStyle = SUIT; ell(-40, 440, 320, 230);
    baby(-40, -40, 320, 'smug', { look: [0.6, 0.3] });
    bottle(150, 190, -1.0, 1.7);
    if (!S.layout) burst('噗', 330, -300, 1, 1.15);
    ctx.restore();
  };
})();
