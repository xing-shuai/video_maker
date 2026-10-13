'use strict';
// 宝宝的便便为什么是绿的 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 storybook + 画风 crayon（东西画大、画圆，不自己描边，不用黑）。
// 角色：一滴胆汁“小绿”——出门时一身黄绿，想在路上被细菌慢慢改成棕色。比方：肠子是一条改色的流水线，走得慢改完，走得快没改完就下线。
//   dye  ：肝脏送来一种汁 → 它叫胆汁，本来就是黄绿色（揭晓）→ 一路被细菌改色：绿、黄、棕 → 走快了没改完，出来是绿的 → 奶粉更常见（铁），母乳偶尔绿，都正常
//   flags：要当心的不是绿，是红、黑、发白（反转）→ 灰白像陶土，尽快看医生 → 胎便后又发黑、带红带血也要问
// moment：你一打开尿布，里面一摊绿的（开场）；结尾是同一个画面，他照样蹬腿笑，你的手放在他肚子上。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', GUT = '#F2A39C', GUT_IN = '#FFE4DE', GREEN = '#63B63F', YEL = '#F0BE2E', BROWN = '#A9713A', LIVER = '#B8563F', RED = '#E5484D', OKC = '#1F9D63', CLAY = '#EDE7D6', DARK = '#3B3350', SLEEVE = '#3D6FB6', BG = '#F59FBB', MAT = '#FFF3D6', TAB = '#4F8FE0', BUG = '#9B7BE0';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线和半透明的薄层不上蜡
  const mark = (ok, x, y, s = 1) => noArt(() => {
    ctx.strokeStyle = ok ? OKC : RED; ctx.lineWidth = 18 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 6 * s, y + 24 * s); ctx.lineTo(x + 32 * s, y - 26 * s); }
    else { ctx.moveTo(x - 25 * s, y - 25 * s); ctx.lineTo(x + 25 * s, y + 25 * s); ctx.moveTo(x + 25 * s, y - 25 * s); ctx.lineTo(x - 25 * s, y + 25 * s); }
    ctx.stroke();
  });
  const dyeCol = f => (f < 0.5 ? mix(GREEN, YEL, clamp(f * 2)) : mix(YEL, BROWN, clamp((f - 0.5) * 2)));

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
  // 一小堆软软的：r 是底的半宽；o.mood 有值就画脸
  function poo(x, y, r, color, o = {}) {
    ctx.fillStyle = color; ell(x, y + r * 0.42, r, r * 0.46); ell(x, y - r * 0.05, r * 0.74, r * 0.42); ell(x, y - r * 0.5, r * 0.44, r * 0.32);
    if (o.mood) face(x, y + r * 0.2, Math.max(50, r * 0.6), o.mood, { look: o.look, seed: 5, talk: o.talk });
  }
  // 小绿：一滴胆汁。r 是身子的半径；color 跟着它被改到哪一步走
  function drop(x, y, r, color, mood, o = {}) {
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.moveTo(x, y - r * 1.75); ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.75, x + r * 0.86, y - r * 0.2); ctx.lineTo(x - r * 0.86, y - r * 0.2); ctx.quadraticCurveTo(x - r * 0.95, y - r * 0.75, x, y - r * 1.75); ctx.fill();
    ell(x, y, r, r);
    if (mood) face(x, y - r * 0.02, Math.max(50, r * 0.68), mood, { look: o.look, seed: 3, talk: o.talk });
  }
  // 摊开的尿布（里面朝外）；green > 0 时中间有一摊绿的
  function diaperOpen(w, h, green = 0, mood) {
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, -h * 0.26); ctx.quadraticCurveTo(w * 0.27, -h * 0.12, w * 0.29, 0); ctx.quadraticCurveTo(w * 0.27, h * 0.12, w / 2, h * 0.26);
    ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.lineTo(-w / 2, h * 0.26); ctx.quadraticCurveTo(-w * 0.27, h * 0.12, -w * 0.29, 0); ctx.quadraticCurveTo(-w * 0.27, -h * 0.12, -w / 2, -h * 0.26); ctx.closePath(); ctx.fill();
    fillR({ x: -w / 2 - 14, y: -h / 2 + 18, w: 74, h: 40 }, TAB, 12); fillR({ x: w / 2 - 60, y: -h / 2 + 18, w: 74, h: 40 }, TAB, 12);
    if (green > 0) { ctx.save(); ctx.scale(green, green); ctx.fillStyle = GREEN; ell(-w * 0.03, h * 0.05, w * 0.2, h * 0.2); ell(w * 0.07, -h * 0.1, w * 0.13, h * 0.13); ell(-w * 0.1, -h * 0.13, w * 0.09, h * 0.09); if (mood) face(0, h * 0.02, Math.max(50, w * 0.115), mood, { seed: 3 }); ctx.restore(); }
  }
  // 躺着的宝宝（从上往下看）：原点在肚脐，头朝上、腿朝你
  function lying(o = {}) {
    const kick = o.kick || 0;
    ctx.fillStyle = SKIN;
    at(-150, 200, 0.36 + kick * 0.08, 1, () => { ell(0, 90, 94, 170); ell(-12, 256, 72, 54); });
    at(150, 200, -0.36 + kick * 0.08, 1, () => { ctx.fillStyle = SKIN; ell(0, 90, 94, 170); ell(12, 256, 72, 54); });
    ctx.fillStyle = COL.sun; ell(0, -110, 238, 190);
    ctx.fillStyle = SKIN; ell(0, 10, 216, 152);
    if (o.diaper !== false) { fillR({ x: -236, y: 56, w: 472, h: 172 }, '#FFFFFF', 76); fillR({ x: -240, y: 74, w: 76, h: 38 }, TAB, 12); fillR({ x: 164, y: 74, w: 76, h: 38 }, TAB, 12); }
    ctx.fillStyle = SKIN;
    at(-262, -170, 0.6 + kick * 0.1, 1, () => ell(0, 0, 58, 122)); at(262, -170, -0.6 + kick * 0.1, 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 58, 122); });
    baby(0, -380, 172, o.mood || 'happy', { look: o.look || [0, 0.8] });
  }

  // ---------- 肠子：一条来回拐的管子，从左上进，到右下出 ----------
  const PTS = [[230, 520], [850, 520], [850, 710], [230, 710], [230, 900], [850, 900], [850, 1070]], SEG = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1])), LEN = SEG.reduce((a, b) => a + b, 0);
  function ptAt(s) {
    s = clamp(s, 0, LEN - 0.01);
    for (let i = 0; i < SEG.length; i++) { if (s <= SEG[i]) { const f = s / SEG[i], a = PTS[i], b = PTS[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; } s -= SEG[i]; }
    return PTS[PTS.length - 1];
  }
  const gutPath = () => { ctx.beginPath(); PTS.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
  const BUGS = [[540, 615, 0.14], [960, 615, 0.3], [540, 805, 0.46], [120, 805, 0.62], [540, 995, 0.8]];       // 沿路的细菌：x, y, 小绿走到全程的几分之几时轮到它
  function bug(x, y, k) {      // 一只毛茸茸的细菌；k 是它正在干活的那一下
    const r = 36 * (1 + 0.25 * k);
    ctx.fillStyle = BUG; ell(x, y, r, r * 0.86); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + 0.4; ell(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.82, r * 0.3, r * 0.3); }
  }

  // ======================================================================================= dye：绿从哪来
  // 0 奶一进肠子，肝脏就送来一种汁  1 它叫胆汁，本来就是黄绿色的（揭晓）  2 细菌给它慢慢改色：绿变黄再变棕  3 走快了没改完，出来就是绿的  4 奶粉更常见（铁），母乳偶尔绿，一样正常
  HERO.dye = S => {
    const t = S.t, kinds = E.io(S.B(4, 0.6));
    fade(1 - kinds, () => {
      const squeeze = E.io(S.F(0, 0.5, 0.7)), d2 = S.cues[2].dur, p2 = clamp((t - S.beat(2) - 0.5) / Math.max(1, d2 - 1.0)), p3 = clamp((t - S.beat(3) - 0.15) / 0.95), in3 = t >= S.beat(3);
      // 管子
      noArt(() => { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = GUT; ctx.lineWidth = 124; gutPath(); ctx.stroke(); ctx.strokeStyle = GUT_IN; ctx.lineWidth = 86; gutPath(); ctx.stroke(); });
      // 奶：一粒粒白点顺着管子走
      noArt(() => { ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 12; i++) { const s = ((((t - S.t0) * 260 + i * LEN / 12) % LEN) + LEN) % LEN, [x, y] = ptAt(s); ell(x, y + (i % 2 ? 16 : -16), 13, 13); } });
      // 肝脏，在入口上面
      popAt(260, 360, S.F(0, 0.3, 0.4), () => {
        const sq = 1 - 0.1 * Math.sin(squeeze * Math.PI);
        at(260, 360, -0.08, 1, () => { ctx.fillStyle = LIVER; ell(0, 0, 165 * sq, 84 / sq); ell(96, 22, 96 * sq, 62 / sq); });
        txt('肝', 236, 380, { size: 64, weight: 900, color: '#FFFFFF', align: 'center' });
      });
      chip('肠子', 760, 420, GUT, E.out(S.B(0, 0.4, 0.2)), 36, COL.ink);
      // 沿路的细菌
      const fNow = in3 ? p3 : p2;
      fade(E.out(S.B(2, 0.5)), () => { BUGS.forEach(([x, y, f]) => bug(x, y, in3 ? 0 : clamp(1 - Math.abs(fNow - f) * 9))); chip('细菌', 660, 615, BUG, 1, 34, '#FFFFFF'); });
      // 颜色条：绿 → 黄 → 棕，走到哪亮到哪
      fade(E.out(S.B(2, 0.4, 0.2)), () => {
        [['绿', GREEN, 0], ['黄', YEL, 0.5], ['棕', BROWN, 1]].forEach(([s, c, f], i) => {
          const x = 600 + i * 165, on = !in3 && p2 >= f - 0.12 ? 1 : i === 0 ? 1 : in3 ? 0.35 : 0.35;
          fade(on, () => { ctx.fillStyle = c; ell(x, 330, 52, 52); txt(s, x, 348, { size: 50, weight: 900, color: i === 1 ? COL.ink : '#FFFFFF', align: 'center' }); });
          if (i < 2) noArt(() => arrow(x + 62, 330, x + 100, 330, COL.ink, 8, 0.7, 18));
        });
      });
      // 出口下面摊着的尿布
      fillR({ x: 560, y: 1150, w: 440, h: 150 }, '#FFFFFF', 62); fillR({ x: 548, y: 1168, w: 60, h: 36 }, TAB, 12); fillR({ x: 952, y: 1168, w: 60, h: 36 }, TAB, 12);
      if (p2 < 1 && !in3 && t >= S.beat(2)) txt('尿布', 780, 1240, { size: 40, weight: 800, color: COL.dim, align: 'center' });
      // 慢慢走的那一趟：到站是棕的
      if (p2 >= 1) poo(690, 1205, 62, BROWN, in3 ? {} : { mood: 'joy', look: [0, -0.6] });
      // 小绿
      if (t < S.beat(2) + 0.5) { const y = lerp(430, 520, squeeze); fade(S.F(0, 0.5, 0.2), () => drop(230, y, 58, GREEN, squeeze > 0.9 ? 'happy' : 'surprised', { look: [0.7, 0.3] })); }
      else if (!in3 && p2 < 1) { const [x, y] = ptAt(p2 * LEN); drop(x, y, 58, dyeCol(p2), p2 > 0.55 ? 'joy' : 'happy', { look: [0.6, 0.2] }); }
      else if (in3 && p3 < 1) {
        const [x, y] = ptAt(p3 * LEN);
        noArt(() => { ctx.strokeStyle = GREEN; ctx.lineCap = 'round'; ctx.lineWidth = 12; for (let i = 1; i <= 3; i++) { const [bx, by] = ptAt(Math.max(0, p3 * LEN - i * 70)); ctx.globalAlpha = 0.5 - i * 0.12; ctx.beginPath(); ctx.moveTo(bx, by - 26); ctx.lineTo(bx, by + 26); ctx.stroke(); } ctx.globalAlpha = 1; });
        drop(x, y, 58, GREEN, 'scared', { look: [0.8, 0.4] });
      } else if (in3) {
        poo(880, 1205, 62, GREEN, { mood: S.F(3, 0.75, 0.2) > 0 ? 'neutral' : 'surprised', look: [-0.7, 0] });
        if (!S.cover) { emote('what', 965, 1090, S.F(3, 0.4, 0.3), { size: 80 }); bubble('还没*改完*！', 870, 1120, { k: E.out(S.F(3, 0.42, 0.4)) * (1 - S.F(3, 0.42, 0.4, 2.0)), side: -1, size: 44 }); }
        popAt(300, 1215, S.F(3, 0.62, 0.4), () => chip('走得快 · 还是绿', 300, 1215, GREEN, 1, 44, '#FFFFFF'));
      }
      // 1：把它拎到眼前看——胆汁，本来就是黄绿色的
      const big = E.io(S.B(1, 0.45)) * (1 - E.io(S.B(2, 0.4)));
      if (big > 0.01) {
        noArt(() => fillR({ x: 0, y: 0, w: W, h: H }, veil(0.78 * big), 0));
        popAt(CX, 800, big, () => drop(CX, 800, 200, mix(GREEN, YEL, 0.25), S.F(1, 0.5, 0.2) > 0 ? 'joy' : 'happy', { look: [0, -0.3] }));
        popAt(CX, 400, S.B(1, 0.4, 0.15) * big, () => chip('胆汁', CX, 400, COL.ink, 1, 72, COL.bg));
        popAt(CX, 1150, S.F(1, 0.5, 0.4) * big, () => chip('本来就是黄绿色', CX, 1150, GREEN, 1, 56, '#FFFFFF'));
      }
      txt('示意', 100, 1300, { size: 28, color: COL.dim });
    });
    // ---- 4：吃奶粉的更常见，铁也添点绿；吃母乳的偶尔绿——一样正常
    fade(kinds, () => {
      const L = 300, R = 780;
      popAt(L, 620, S.B(4, 0.4, 0.2), () => {
        fillR({ x: 110, y: 330, w: 380, h: 640 }, COL.panel, 44);
        at(L, 480, 0, 1, () => { fillR({ x: -62, y: -56, w: 124, h: 170 }, '#FFFFFF', 30); fillR({ x: -46, y: -92, w: 92, h: 44 }, TAB, 14); ctx.fillStyle = '#F2C29B'; ell(0, -118, 28, 34); txt('奶粉', 0, 52, { size: 46, weight: 900, color: TAB, align: 'center' }); });
        poo(L, 800, 104, GREEN);
      });
      popAt(L + 110, 660, S.W(4, '铁', 0.4), () => chip('含铁', L + 110, 660, DARK, 1, 44, '#FFFFFF'));
      popAt(L, 1030, S.F(4, 0.18, 0.4), () => chip('更常见绿', L, 1030, GREEN, 1, 46, '#FFFFFF'));
      popAt(R, 620, S.W(4, '母乳', 0.4), () => {
        fillR({ x: 590, y: 330, w: 380, h: 640 }, COL.panel, 44);
        at(R, 470, 0, 1, () => { ctx.fillStyle = '#FF8FA8'; ctx.beginPath(); ctx.moveTo(0, -40); ctx.bezierCurveTo(-40, -110, -150, -70, -112, 20); ctx.quadraticCurveTo(-80, 80, 0, 130); ctx.quadraticCurveTo(80, 80, 112, 20); ctx.bezierCurveTo(150, -70, 40, -110, 0, -40); ctx.fill(); txt('母乳', 0, 26, { size: 46, weight: 900, color: '#FFFFFF', align: 'center' }); });
        poo(R - 70, 800, 96, YEL); poo(R + 100, 838, 58, GREEN);
      });
      popAt(R, 1030, S.W(4, '偶尔', 0.4), () => chip('偶尔绿', R, 1030, YEL, 1, 46, COL.ink));
      popAt(CX, 1200, S.W(4, '一样', 0.4), () => { chip('两种都可以正常', CX, 1200, OKC, 1, 54, '#FFFFFF'); mark(true, CX + 300, 1196, 1.3); });
    });
  };

  // ======================================================================================= flags：该怕哪种色
  // 0 真要当心的不是绿，是红、黑、发白（反转）  1 灰白像陶土，尽快让医生看（转给）  2 胎便排完后又发黑、带红带血也要问
  HERO.flags = S => {
    const white = E.io(S.B(1, 0.6)), rest = E.io(S.B(2, 0.6));
    // ---- 0
    fade(1 - white, () => {
      const freed = S.W(0, '不是绿', 0.35);
      // 小绿：先心虚，听到“不是绿”松了口气
      drop(CX, 500, 130, GREEN, freed > 0.5 ? 'smug' : 'scared', { look: [0, 0.6] });
      if (!S.cover) emote('sweat', CX + 170, 380, 1 - freed, { size: 84 });
      popAt(CX + 200, 470, freed, () => mark(true, CX + 210, 470, 1.9));
      popAt(CX - 250, 470, freed, () => chip('不用怕', CX - 250, 470, OKC, 1, 46, '#FFFFFF'));
      [['红', RED, '红的'], ['黑', DARK, '黑的'], ['发白', CLAY, '发白']].forEach(([name, c, w], i) => {
        const x = 210 + i * 330, k = S.W(0, w, 0.35);
        popAt(x, 920, k, () => { fillR({ x: x - 145, y: 720, w: 290, h: 420 }, i === 2 ? COL.blue : COL.panel, 40); poo(x, 880, 96, c); txt(name, x, 1100, { size: 64, weight: 900, color: i === 2 ? '#FFFFFF' : COL.ink, align: 'center' }); });
        if (!S.cover) emote('bang', x + 100, 740, k, { size: 86 });
      });
      popAt(CX, 1240, S.W(0, '发白', 0.4, 0) * S.F(0, 0.9, 0.3), () => chip('要当心的是这三种', CX, 1240, COL.hot, 1, 48));
    });
    // ---- 1：灰白
    fade(white * (1 - rest), () => {
      fillR({ x: 170, y: 340, w: 740, h: 560 }, COL.blue, 60);
      poo(CX, 640, 210, CLAY);
      popAt(CX, 980, S.B(1, 0.4, 0.3), () => chip('灰白 · 像陶土', CX, 980, COL.ink, 1, 56, COL.bg));
      popAt(CX, 1130, S.W(1, '尽快', 0.4), () => chip('尽快让医生看', CX, 1130, COL.hot, 1, 64));
      drop(170, 1210, 74, GREEN, 'surprised', { look: [0.7, -0.8] });
    });
    // ---- 2：黑、红
    fade(rest, () => {
      popAt(300, 620, S.B(2, 0.4, 0.2), () => { fillR({ x: 110, y: 340, w: 380, h: 560 }, COL.panel, 44); poo(300, 570, 120, DARK); txt('又发黑', 300, 830, { size: 60, weight: 900, color: COL.ink, align: 'center' }); });
      popAt(300, 960, S.B(2, 0.4, 0.5), () => chip('胎便排完以后', 300, 960, COL.ink, 1, 40, COL.bg));
      popAt(780, 620, S.W(2, '带红', 0.4), () => {
        fillR({ x: 590, y: 340, w: 380, h: 560 }, COL.panel, 44); poo(780, 570, 120, YEL);
        ctx.fillStyle = RED; ell(740, 600, 44, 24); ell(826, 540, 32, 20);
        txt('带红带血', 780, 830, { size: 60, weight: 900, color: COL.ink, align: 'center' });
      });
      popAt(CX, 1120, S.W(2, '也要', 0.4), () => chip('也要去问医生', CX, 1120, COL.hot, 1, 60));
      drop(CX, 1250, 60, GREEN, 'neutral', { look: [0, -0.8] });
    });
  };

  // ======================================================================================= moment：一打开尿布，绿的
  // 开场（'open'）：半秒内你把尿布摊开举到眼前——里面一摊绿的；他躺在那儿蹬着腿。结尾（'close'）：同一个画面，你的手放在他肚子上，他在笑。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, up = close ? 0 : E.out(clamp((u - 0.45) / 0.45)), near = close ? 0 : E.io(clamp((u - 1.7) / 1.1));
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BG, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 70, y: 250, w: 940, h: 1160 }, MAT, 80);
    const shake = close || u < 1.2 ? 0 : Math.sin((u - 1.2) * 22) * 14 * Math.max(0, 1 - (u - 1.2) * 1.6);
    at(CX, 800, 0, 1, () => lying({ mood: close ? 'joy' : u > 1.9 ? 'joy' : 'happy', kick: Math.sin(S.t * 7) * (u > 1.9 ? 2.6 : 1.2), look: close ? null : [0, 0.9], diaper: close }));
    if (!close) {
      ctx.save(); ctx.translate(shake, (1 - up) * 600 - near * 150);
      at(CX, 1120, -0.03 + near * 0.05, 1 + near * 0.22, () => diaperOpen(700, 470, clamp(E.back(clamp((u - 0.8) / 0.4)), 0, 1.15)));
      [-1, 1].forEach(sg => { ctx.save(); ctx.translate(CX + sg * 300, 1335); ctx.rotate(sg * -0.18); fit({ x: -125, y: -260, w: 250, h: 375 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore(); });
      ctx.restore();
      emote('bang', CX + 300, 860 - near * 150, clamp((u - 1.2) * 5), { size: 150 });
      emote('what', CX - 320, 900 - near * 150, clamp((u - 2.0) * 4), { size: 120 });
    } else {
      ctx.save(); ctx.translate(790, 1330); ctx.rotate(-0.5); fillR({ x: -84, y: -40, w: 168, h: 520 }, SLEEVE, 30); fit({ x: -170, y: -480, w: 340, h: 500 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore();
      emote('heart', CX + 320, 430, 1, { size: 110 });
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：摊开的尿布，里面一摊绿的（它有一张不慌不忙的脸）。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#B99BFF', '#5A2FB8', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (S.layout) {      // 版式封面给的框小：只画那一摊绿的（有脸），垫着一角尿布
      fillR({ x: -400, y: 60, w: 800, h: 330 }, '#FFFFFF', 120); fillR({ x: -420, y: 100, w: 90, h: 50 }, TAB, 14); fillR({ x: 330, y: 100, w: 90, h: 50 }, TAB, 14);
      poo(0, -20, 300, GREEN, { mood: 'smug', look: [-0.6, -0.3] });
      ctx.restore(); return;
    }
    at(0, 10, -0.05, 1, () => diaperOpen(900, 640, 1, 'smug'));
    if (!S.layout) { emote('bang', 360, -300, 1, { size: 170, color: '#FFE23D' }); emote('what', -380, -280, 1, { size: 140, color: '#FFE23D' }); }
    ctx.restore();
  };
})();
