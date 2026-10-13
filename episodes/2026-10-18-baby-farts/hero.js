'use strict';
// 宝宝的屁为什么又多又响 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 comic（每个实心形状自带黑边）。
// 角色：气泡“小气”——他吃奶时吞进肚子的一口空气，一心想出去。比方：肚子里的气进了一条只有两个出站口的地铁，上面出去是嗝，坐到终点是屁。
//   air ：气进了肚子只有两条路，往上是嗝 → 往下一路逛到出口就是屁 → 大半是他自己吞的：吃奶吞、哭也吞（揭晓）→ 还有一些是肠子里的细菌放的
//   loud：出口小、气又急，一冲就响 → 你会憋着慢慢放，他不会 → 要当心的是气出不来：肚子又硬又鼓、吐、发烧、哄不住（反转）→ 多拍嗝，蹬小自行车
// moment：晚上你把他放在腿上换尿布，他两腿一蹬，“噗”的一声（开场）；结尾是同一个画面，他蹬着腿笑。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', GUT = '#F2A39C', GUT_IN = '#FFE4DE', STOM = '#FFC56B', GAS = '#9FD8F5', RED = '#E5484D', OKC = '#1F9D63', BUG = '#9B7BE0', TAB = '#4F8FE0', SLEEVE = '#E8713A', BGM = '#8FE0C9', MAT = '#FFF3D6', SUIT = '#FFD36B', PUFF = '#F4F1EA';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线、半透明的薄层不描黑边
  const pulse = k => (k <= 0 ? 0 : k < 0.2 ? k / 0.2 : Math.max(0, 1 - (k - 0.2) / 0.8));
  // “噗 / 嗝”的爆炸贴纸
  function burst(s, x, y, k, sc = 1, col = '#FFE23D') {
    popAt(x, y, k, () => {
      ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = (i % 2 ? 78 : 130) * sc; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill();
      txt(s, x, y + 36 * sc, { size: 104 * sc, weight: 900, color: RED, align: 'center' });
    });
  }
  // 一团屁云
  function cloud(x, y, r, a = 1) { fade(a, () => { ctx.fillStyle = PUFF; ell(x, y, r, r * 0.72); ell(x - r * 0.8, y + r * 0.15, r * 0.6, r * 0.5); ell(x + r * 0.8, y + r * 0.12, r * 0.62, r * 0.52); ell(x - r * 0.2, y - r * 0.55, r * 0.56, r * 0.46); }); }
  // ---------- 宝宝的头（有脸） ----------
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
  // 小气：一个气泡
  function gas(x, y, r, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1);
    ctx.fillStyle = GAS; ell(0, 0, r, r);
    noArt(() => { ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha *= 0.55; ell(-r * 0.42, -r * 0.48, r * 0.22, r * 0.14); });
    ctx.restore();
    if (mood) face(x, y + r * 0.05, Math.max(52, r * 0.66), mood, { seed: 3, look: o.look });
  }
  const bub = (x, y, r) => { ctx.fillStyle = GAS; ell(x, y, r, r); };
  // 躺着的宝宝（从上往下看）：原点在肚脐，头朝上、腿朝你。o.cycle 有值时两条腿一前一后地蹬
  function lying(o = {}) {
    const kick = o.kick || 0, cyc = o.cycle == null ? null : o.cycle, ra = cyc == null ? kick * 0.08 : Math.sin(cyc) * 0.3, rb = cyc == null ? kick * 0.08 : -Math.sin(cyc) * 0.3;
    ctx.fillStyle = SKIN;
    at(-150, 200, 0.36 + ra, 1, () => { ell(0, 90, 94, 170); ell(-12, 256, 72, 54); });
    at(150, 200, -0.36 + rb, 1, () => { ctx.fillStyle = SKIN; ell(0, 90, 94, 170); ell(12, 256, 72, 54); });
    ctx.fillStyle = SUIT; ell(0, -110, 238, 190);
    ctx.fillStyle = SKIN; ell(0, 10, 216, 152);
    fillR({ x: -236, y: 56, w: 472, h: 172 }, '#FFFFFF', 76); fillR({ x: -240, y: 74, w: 76, h: 38 }, TAB, 12); fillR({ x: 164, y: 74, w: 76, h: 38 }, TAB, 12);
    ctx.fillStyle = SKIN;
    at(-262, -170, 0.6 + kick * 0.1, 1, () => ell(0, 0, 58, 122)); at(262, -170, -0.6 + kick * 0.1, 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 58, 122); });
    baby(0, -380, 172, o.mood || 'happy', { look: o.look || [0, 0.8] });
  }

  // ---------- 肚子里的路：胃在上面，肠子来回拐着往下，到右下的出口 ----------
  const ST = [CX - 120, 690], PTS = [[CX + 30, 730], [860, 730], [860, 905], [220, 905], [220, 1080], [730, 1080]], SEG = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1])), LEN = SEG.reduce((a, b) => a + b, 0);
  function ptAt(s) {
    s = clamp(s, 0, LEN - 0.01);
    for (let i = 0; i < SEG.length; i++) { if (s <= SEG[i]) { const f = s / SEG[i], a = PTS[i], b = PTS[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; } s -= SEG[i]; }
    return PTS[PTS.length - 1];
  }
  const gutPath = () => { ctx.beginPath(); ctx.moveTo(ST[0], ST[1]); PTS.forEach(p => ctx.lineTo(p[0], p[1])); };
  function bug(x, y, k) { const r = 34 * (1 + 0.25 * k); ctx.fillStyle = BUG; ell(x, y, r, r * 0.86); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; ell(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.82, r * 0.3, r * 0.3); } }

  // ======================================================================================= air：气从哪来
  // 0 气进了肚子只有两条路，往上走是嗝  1 往下走，一路逛到出口，就是屁  2 大半是他自己吞的：吃奶吞，哭也吞（揭晓）  3 还有一些是肠子里的细菌吃剩奶时放的
  HERO.air = S => {
    const t = S.t, d1 = S.cues[1].dur, p1 = clamp((t - S.beat(1) - 0.2) / Math.max(1, d1 - 0.7)), swal = S.B(2, 0.4), bugs = S.B(3, 0.4), cry = S.W(2, '哭', 0.3) * (1 - bugs);
    // 他的头、嗓子、胃、肠子
    fillR({ x: CX - 36, y: 440, w: 72, h: 200 }, GUT, 30);
    noArt(() => { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = GUT; ctx.lineWidth = 116; gutPath(); ctx.stroke(); ctx.strokeStyle = GUT_IN; ctx.lineWidth = 80; gutPath(); ctx.stroke(); });
    ctx.fillStyle = STOM; ell(ST[0], ST[1], 178, 122);
    baby(CX, 360, 108, cry > 0.5 ? 'sad' : swal > 0.5 ? 'surprised' : 'happy', { talk: swal > 0.5 ? 0.8 : 0, seed: 6 });
    chip('胃', ST[0] - 150, ST[1] - 120, STOM, 1, 38, COL.ink);
    chip('出口', 880, 1000, COL.ink, 1, 36, COL.bg);
    // 0：往上走的那个气泡 → 嗝
    const up = E.io(S.F(0, 0.5, 0.7)), bx = lerp(ST[0] + 40, CX, clamp(up * 2)), by = lerp(ST[1] - 40, 440, up);
    if (S.B(0, 0.01) > 0 && up < 1) bub(bx, by, 34);
    burst('嗝', CX + 250, 330, S.W(0, '嗝', 0.3) * (1 - S.B(1, 0.3, 0.3)), 0.8);
    popAt(230, 470, S.W(0, '往上', 0.35) * (1 - swal), () => { chip('往上 · 嗝', 230, 470, COL.accent, 1, 44); });
    noArt(() => arrow(CX - 90, 620, CX - 90, 500, COL.accent, 14, S.W(0, '往上', 0.35) * (1 - swal), 30));
    // 1：小气往下走 → 屁
    const done = p1 >= 1, [gx, gy] = t < S.beat(1) ? [ST[0], ST[1] + 6] : ptAt(p1 * LEN);
    if (!done) gas(gx, gy, 62, t < S.beat(1) ? (up > 0.5 ? 'sad' : 'neutral') : p1 > 0.7 ? 'joy' : 'happy', { look: [0.6, 0.3] });
    const out = clamp((t - S.beat(1) - 0.2 - (d1 - 0.7)) / 0.35);
    if (done && bugs < 0.5) { cloud(900, 1090, 70 + 30 * out, 1 - S.B(2, 0.4, 0.4)); if (out < 1 || S.B(2, 0.4, 0.4) < 1) gas(900 + 40 * out, 1085, 62, 'joy', { look: [0.7, -0.3] }); }
    burst('噗', 830, 1200, done ? out * (1 - S.B(2, 0.3, 0.2)) : 0, 0.8);
    popAt(360, 1215, S.W(1, '屁', 0.35) * (1 - swal), () => chip('往下 · 屁', 360, 1215, COL.hot, 1, 48));
    // 2：这些气是他吞的——吃奶吞，哭也吞
    fade(swal * (1 - bugs), () => {
      at(250, 380, -0.9, 1, () => { fillR({ x: -50, y: -70, w: 100, h: 150 }, '#FFFFFF', 26); fillR({ x: -38, y: -100, w: 76, h: 36 }, TAB, 12); ctx.fillStyle = '#F2C29B'; ell(0, -124, 22, 28); });
      for (let i = 0; i < 4; i++) { const f = ((t * 0.9 + i / 4) % 1); bub(CX + Math.sin(f * 8 + i) * 8, lerp(450, 640, f), 18); }
      if (cry > 0.5) noArt(() => { ctx.fillStyle = '#5FB6FF'; ctx.globalAlpha = 0.6; const d = (t * 1.6) % 1; ell(CX - 56, 380 + d * 50, 9, 13); ell(CX + 56, 380 + ((d + 0.5) % 1) * 50, 9, 13); ctx.globalAlpha = 1; });
    });
    popAt(230, 545, S.W(2, '吃奶', 0.35) * (1 - bugs), () => chip('吃奶 · 吞', 230, 545, COL.ink, 1, 42, COL.bg));
    popAt(850, 545, cry, () => chip('哭 · 也吞', 850, 545, COL.ink, 1, 42, COL.bg));
    popAt(CX, 1215, S.W(2, '吞的', 0.35) * (1 - bugs), () => chip('大半是吞进去的空气', CX, 1215, COL.hot, 1, 50));
    // 3：肠子里的细菌也放一些
    fade(bugs, () => {
      [[540, 818], [130, 992], [540, 992]].forEach(([x, y], i) => { const k = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); bug(x, y, k); for (let j = 0; j < 3; j++) { const f = ((t * 0.8 + j / 3 + i * 0.2) % 1); noArt(() => { ctx.fillStyle = GAS; ctx.globalAlpha = 0.9 * (1 - f); ell(x + (j - 1) * 30, y + (i === 0 ? 1 : 1) * (40 + f * 60), 14, 14); ctx.globalAlpha = 1; }); } });
      popAt(700, 818, S.W(3, '细菌', 0.35), () => chip('细菌', 700, 818, BUG, 1, 38, '#FFFFFF'));
      popAt(CX, 1215, S.W(3, '放出来', 0.35), () => chip('细菌吃剩奶 · 也放一些', CX, 1215, BUG, 1, 46, '#FFFFFF'));
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= loud：为什么响
  // 0 出口小，气又急，一冲就响  1 你会憋着慢慢放，他还不会  2 要当心的是气出不来：肚子又硬又鼓、吐、发烧、哄不住，去看医生（转给）  3 多拍嗝，蹬蹬小自行车
  HERO.loud = S => {
    const t = S.t, ctl = E.io(S.B(1, 0.5)), warn = E.io(S.B(2, 0.6)), tips = E.io(S.B(3, 0.6));
    // ---- 0：一根越收越窄的管子
    fade(1 - ctl, () => {
      const go = S.W(0, '一冲', 0.5), P = pulse(go);
      ctx.fillStyle = GUT; ctx.beginPath(); ctx.moveTo(70, 520); ctx.lineTo(560, 520); ctx.lineTo(800, 640); ctx.lineTo(800, 780); ctx.lineTo(560, 900); ctx.lineTo(70, 900); ctx.closePath(); ctx.fill();
      noArt(() => { ctx.fillStyle = GUT_IN; ctx.beginPath(); ctx.moveTo(70, 570); ctx.lineTo(550, 570); ctx.lineTo(800, 676); ctx.lineTo(800, 744); ctx.lineTo(550, 850); ctx.lineTo(70, 850); ctx.closePath(); ctx.fill(); });
      const x = lerp(260, 1000, E.in(clamp(go * 1.1))), sq = clamp(1 - Math.abs(x - 760) / 200);
      for (let i = 1; i <= 3; i++) { const bx2 = x - i * 120 - 40; if (bx2 > 130) bub(bx2, 710 + (i % 2 ? 30 : -30) * (1 - sq), 40 - i * 4); }
      chip('肠子的尽头', 290, 620, GUT, 1, 38, COL.ink);
      if (x < 990) gas(x, 710, 92, go > 0.05 ? 'joy' : 'neutral', { sx: 1 + 0.5 * sq, sy: 1 - 0.55 * sq, look: [0.8, 0] });
      noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.globalAlpha = P; ctx.beginPath(); ctx.arc(820, 710, 90 + i * 55, -0.7, 0.7); ctx.stroke(); } ctx.globalAlpha = 1; });
      burst('噗', 860, 420, clamp(go * 3), 1);
      popAt(700, 990, S.W(0, '出口小', 0.35), () => chip('出口小', 700, 990, COL.ink, 1, 52, COL.bg));
      popAt(300, 430, S.W(0, '气又急', 0.35), () => chip('气又急', 300, 430, COL.hot, 1, 52));
      popAt(CX, 1180, S.W(0, '就响', 0.35), () => chip('一冲 · 就响', CX, 1180, COL.accent, 1, 56));
    });
    // ---- 1：大人会憋着慢慢放，他不会
    fade(ctl * (1 - warn), () => {
      const k1 = S.W(1, '憋着', 0.35), k2 = S.W(1, '还不会', 0.35);
      popAt(CX, 520, k1, () => {
        card({ x: 100, y: 340, w: 880, h: 360 }, {});
        ctx.fillStyle = SKIN; ell(260, 530, 96, 96); ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(260, 510, 100, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill(); face(260, 545, 60, 'smug', { seed: 2 });
        txt('你 · 会憋着', 400, 500, { size: 56, weight: 900, color: COL.ink }); txt('慢慢放，没声', 400, 572, { size: 44, weight: 800, color: COL.dim });
        for (let i = 0; i < 3; i++) bub(790 + i * 56, 610 - i * 14, 16);
      });
      popAt(CX, 930, k2, () => {
        card({ x: 100, y: 750, w: 880, h: 360 }, {});
        baby(260, 930, 100, 'joy', { seed: 4 });
        txt('他 · 还不会憋', 400, 910, { size: 56, weight: 900, color: COL.ink }); txt('一下全放出来', 400, 982, { size: 44, weight: 800, color: COL.hot });
      });
      burst('噗', 870, 820, k2, 0.7);
    });
    // ---- 2：要当心的是气出不来
    fade(warn * (1 - tips), () => {
      popAt(CX, 310, S.B(2, 0.4, 0.2), () => chip('要当心的是：气出不来', CX, 310, COL.ink, 1, 48, COL.bg));
      const hard = S.W(2, '又硬又鼓', 0.4);
      ctx.fillStyle = SKIN; ell(CX, 620, 240 + 20 * hard, 210 + 16 * hard);
      noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.globalAlpha = hard; for (const sg of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(CX + sg * (300 + i * 26), 540 + i * 6); ctx.lineTo(CX + sg * (316 + i * 26), 620); ctx.lineTo(CX + sg * (300 + i * 26), 700 - i * 6); ctx.stroke(); } ctx.globalAlpha = 1; });
      gas(CX, 630, 110, 'scared', { look: [0, -0.5] });
      if (!S.cover) emote('sweat', CX + 150, 500, hard, { size: 80 });
      popAt(CX, 900, hard, () => chip('肚子又硬又鼓', CX, 900, RED, 1, 48, '#FFFFFF'));
      [['吐', '吐、'], ['发烧', '发烧'], ['哄不住', '哄不住']].forEach(([name, w], i) => { const x = [230, 500, 810][i]; popAt(x, 1030, S.W(2, w, 0.35), () => chip(name, x, 1030, COL.panel, 1, 48, RED)); });
      popAt(CX, 1180, S.W(2, '去看医生', 0.35), () => chip('去看医生', CX, 1180, COL.hot, 1, 66));
    });
    // ---- 3：平时多拍嗝、蹬小自行车
    fade(tips, () => {
      at(CX, 690, 0, 0.72, () => lying({ mood: 'joy', cycle: t * 6 }));
      cloud(CX + 250, 900, 50, 0.5 + 0.5 * Math.sin(t * 4));
      popAt(280, 1180, S.W(3, '拍嗝', 0.35), () => chip('多拍嗝', 280, 1180, OKC, 1, 54, '#FFFFFF'));
      popAt(740, 1180, S.W(3, '自行车', 0.35), () => chip('蹬小自行车', 740, 1180, OKC, 1, 54, '#FFFFFF'));
    });
  };

  // ======================================================================================= moment：他两腿一蹬，“噗”
  // 开场（'open'）：他躺在你腿上，两腿一蹬——尿布那儿冲出一团屁云，你的两只手往后一缩；过一秒又来一个。结尾（'close'）：同一个画面，他蹬着腿笑。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, k1 = close ? 0 : clamp((u - 0.75) / 0.9), k2 = close ? 0 : clamp((u - 2.0) / 0.9), P = Math.max(pulse(k1 * 2), pulse(k2 * 2));
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BGM, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 70, y: 250, w: 940, h: 1160 }, MAT, 80);
    at(CX, 780 - 30 * P, 0, 1, () => lying({ mood: close || P > 0.2 || k1 > 0.5 ? 'joy' : 'neutral', kick: close ? Math.sin(S.t * 6) : -P * 5 + Math.sin(S.t * 6) * 0.6, look: [0, 0.9] }));
    if (!close) {
      [k1, k2].forEach((k, j) => { if (k <= 0 || k >= 1) return; const r = 60 + 150 * E.out(k), y = 1010 + 120 * E.out(k), x = CX + (j ? 60 : -40); cloud(x, y, r, k < 0.75 ? 1 : 1 - (k - 0.75) * 4); burst('噗', x + 250, y - 250, clamp(k * 6) * (k < 0.75 ? 1 : 1 - (k - 0.75) * 4), 0.9);
        noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - k; for (let i = -2; i <= 2; i++) { const a = Math.PI / 2 + i * 0.4; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (r + 30), y - 60 + Math.sin(a) * (r * 0.7 + 30)); ctx.lineTo(x + Math.cos(a) * (r + 90), y - 60 + Math.sin(a) * (r * 0.7 + 90)); ctx.stroke(); } ctx.globalAlpha = 1; }); });
      emote('bang', CX + 330, 560, clamp(k1 * 5) * (1 - clamp((k1 - 0.7) * 4)) + clamp(k2 * 5), { size: 150 });
    } else emote('heart', CX + 330, 480, 1, { size: 120 });
    [-1, 1].forEach(sg => { ctx.save(); ctx.translate(CX + sg * (330 + 60 * P), 1345 + 50 * P); ctx.rotate(sg * (-0.2 - 0.25 * P)); fillR({ x: -78, y: -20, w: 156, h: 300 }, SLEEVE, 30); fit({ x: -125, y: -300, w: 250, h: 350 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore(); });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一脸得意的宝宝，屁股后面冲出一大团屁云。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#A6EB7A', '#2B8A3E', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    cloud(250, 250, 190);
    ctx.fillStyle = SUIT; ell(-60, 430, 330, 240);
    baby(-60, -40, 330, 'smug', { look: [0.6, 0.2] });
    if (!S.layout) burst('噗', 330, -290, 1, 1.2);
    ctx.restore();
  };
})();
