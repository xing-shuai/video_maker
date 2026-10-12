'use strict';
// 宝宝两天没拉，正常吗 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 cutout。
// 角色：一粒奶渣“小渣”——奶被肠子收走以后剩下的那一点点，想出门，可一个人凑不成一趟车。比方：肠子的尽头是一趟班车，坐满才发车。
//   absorb：奶几乎全被肠子收走，只剩一点渣 → 渣少就得攒，坐满才发车 → 满月后的母乳宝宝一周一次也可能正常（揭晓）→ 憋得脸通红：还没学会边使劲边放松
//   check ：哪几种别等（干硬、带血、肚子胀还吐）→ 未满月一天没拉就该问 → 平时不数天数，看软不软
// moment：你把刚换下来的尿布摊开一看，干干净净，他躺在那儿一点不急（开场）；结尾是同一个画面，你的手放在他肚子上。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', GUT = '#F2A39C', GUT_IN = '#FFE4DE', POO = '#E6AE3C', HARD = '#7A5230', RED = '#E8505B', OKC = '#22A06B', SLEEVE = '#3D6FB6', BG = '#FFB56B', MAT = '#FFF4DA', BUS = '#4F8FE0';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线、半透明的薄层不要投影
  const mark = (ok, x, y, s = 1) => noArt(() => {
    ctx.strokeStyle = ok ? OKC : RED; ctx.lineWidth = 16 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 6 * s, y + 24 * s); ctx.lineTo(x + 32 * s, y - 26 * s); }
    else { ctx.moveTo(x - 25 * s, y - 25 * s); ctx.lineTo(x + 25 * s, y + 25 * s); ctx.moveTo(x + 25 * s, y - 25 * s); ctx.lineTo(x - 25 * s, y + 25 * s); }
    ctx.stroke();
  });

  // ---------- 宝宝的头（有脸）；flush 是憋红了多少 ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = o.flush ? mix(SKIN, RED, 0.5 * o.flush) : SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    });
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  // 小渣 / 一小堆软软的：r 是底的半宽；o.mood 有值就画脸
  function poo(x, y, r, o = {}) {
    ctx.fillStyle = o.color || POO; ell(x, y + r * 0.42, r, r * 0.46); ell(x, y - r * 0.05, r * 0.74, r * 0.42); ell(x, y - r * 0.5, r * 0.44, r * 0.32);
    if (o.mood) face(x, y + r * 0.2, Math.max(50, r * 0.6), o.mood, { look: o.look, seed: 5, talk: o.talk });
  }
  const pellets = (x, y, s = 1) => { ctx.fillStyle = HARD; [[-46, 10, 26], [0, -14, 30], [44, 14, 24], [-6, 34, 22]].forEach(([dx, dy, r]) => ell(x + dx * s, y + dy * s, r * s, r * s * 0.92)); };
  // 摊开的尿布（里面朝外）：干干净净
  function diaperOpen(w, h) {
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(w / 2, -h / 2); ctx.lineTo(w / 2, -h * 0.26); ctx.quadraticCurveTo(w * 0.27, -h * 0.12, w * 0.29, 0); ctx.quadraticCurveTo(w * 0.27, h * 0.12, w / 2, h * 0.26);
    ctx.lineTo(w / 2, h / 2); ctx.lineTo(-w / 2, h / 2); ctx.lineTo(-w / 2, h * 0.26); ctx.quadraticCurveTo(-w * 0.27, h * 0.12, -w * 0.29, 0); ctx.quadraticCurveTo(-w * 0.27, -h * 0.12, -w / 2, -h * 0.26); ctx.closePath(); ctx.fill();
    noArt(() => fillR({ x: -w * 0.19, y: -h * 0.42, w: w * 0.38, h: h * 0.84 }, '#E4F3FF', w * 0.12));
    fillR({ x: -w / 2 - 14, y: -h / 2 + 18, w: 74, h: 40 }, BUS, 12); fillR({ x: w / 2 - 60, y: -h / 2 + 18, w: 74, h: 40 }, BUS, 12);
  }
  // 躺着的宝宝（从上往下看）：原点在肚脐，头朝上、腿朝你。o: mood / kick / arms（1 = 双手枕在脑后）
  function lying(o = {}) {
    const kick = o.kick || 0;
    ctx.fillStyle = SKIN;
    at(-150, 200, 0.36 + kick * 0.08, 1, () => { ell(0, 90, 94, 170); ell(-12, 256, 72, 54); });
    at(150, 200, -0.36 + kick * 0.08, 1, () => { ctx.fillStyle = SKIN; ell(0, 90, 94, 170); ell(12, 256, 72, 54); });
    ctx.fillStyle = COL.mint; ell(0, -110, 238, 190);
    ctx.fillStyle = SKIN; ell(0, 10, 216, 152);
    noArt(() => { ctx.strokeStyle = '#D99F74'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 4, 14, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); });
    fillR({ x: -236, y: 56, w: 472, h: 172 }, '#FFFFFF', 76); fillR({ x: -240, y: 74, w: 76, h: 38 }, BUS, 12); fillR({ x: 164, y: 74, w: 76, h: 38 }, BUS, 12);
    ctx.fillStyle = SKIN;
    if (o.arms) { at(-222, -330, -0.75, 1, () => ell(0, 0, 62, 140)); at(222, -330, 0.75, 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 62, 140); }); }
    else { at(-262, -170, 0.6 + kick * 0.1, 1, () => ell(0, 0, 58, 122)); at(262, -170, -0.6 + kick * 0.1, 1, () => { ctx.fillStyle = SKIN; ell(0, 0, 58, 122); }); }
    baby(0, -380, 172, o.mood || 'happy', { look: o.look || [0, 0.8] });
  }

  // ---------- 肠子：一条来回拐的管子，从左上进，到右下的车站 ----------
  const PTS = [[190, 360], [890, 360], [890, 550], [190, 550], [190, 740], [890, 740], [890, 950]], SEG = PTS.slice(1).map((p, i) => Math.hypot(p[0] - PTS[i][0], p[1] - PTS[i][1])), LEN = SEG.reduce((a, b) => a + b, 0);
  function ptAt(s) {
    s = clamp(s, 0, LEN - 0.01);
    for (let i = 0; i < SEG.length; i++) { if (s <= SEG[i]) { const f = s / SEG[i], a = PTS[i], b = PTS[i + 1]; return [lerp(a[0], b[0], f), lerp(a[1], b[1], f), (b[0] - a[0]) / SEG[i], (b[1] - a[1]) / SEG[i]]; } s -= SEG[i]; }
    return [...PTS[PTS.length - 1], 0, 1];
  }
  const gutPath = () => { ctx.beginPath(); PTS.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
  const SEATS = 6, seatX = i => 245 + i * 118, BUSY = 1000;
  // 班车：n 个座位坐了人，第一个是小渣（有脸）
  function bus(x, n, mood, look) {
    ctx.save(); ctx.translate(x, 0);
    fillR({ x: 170, y: BUSY - 40, w: 740, h: 210 }, BUS, 44);
    ctx.fillStyle = '#2B2F3A'; ell(300, BUSY + 172, 42, 42); ell(780, BUSY + 172, 42, 42);
    for (let i = 0; i < SEATS; i++) { fillR({ x: seatX(i) - 52, y: BUSY - 18, w: 104, h: 104 }, '#EAF4FF', 18); if (i < n) { if (i === 0) poo(seatX(0), BUSY + 30, 48, { mood, look }); else poo(seatX(i), BUSY + 36, 36); } }
    txt('坐满才发车', 540, BUSY + 142, { size: 40, weight: 900, color: '#FFFFFF', align: 'center' });
    ctx.restore();
  }
  // 一周七天的小格子：days 里的那几天有便
  function week(y, days, k, o = {}) {
    const w = o.w || 112, gap = 12, x0 = CX - (7 * w + 6 * gap) / 2;
    for (let d = 0; d < 7; d++) {
      const x = x0 + d * (w + gap), has = days.includes(d + 1), kk = clamp(k * 7 - d);
      fade(clamp(k * 7 - d + 0.6), () => { fillR({ x, y, w, h: w }, has ? '#FFF1C9' : COL.panel, 20); txt(`${d + 1} 天`, x + 12, y + 38, { size: 28, weight: 800, color: COL.dim }); });
      if (has) popAt(x + w / 2, y + w * 0.6, kk, () => poo(x + w / 2, y + w * 0.6, w * 0.3));
    }
  }

  // ======================================================================================= absorb：奶去哪了
  // 0 奶几乎全被肠子收走，剩不下多少渣  1 渣少就得攒，坐满才发车  2 满月后的母乳宝宝一周一次也可能正常；奶粉的勤一些（揭晓）  3 憋得满脸通红：还没学会边使劲边放松
  HERO.absorb = S => {
    const t = S.t, wk = E.io(S.B(2, 0.6)), strain = E.io(S.B(3, 0.6)), d1 = S.cues[1].dur;
    // ---- 0 / 1：肠子和班车
    fade(1 - wk, () => {
      const n = t < S.beat(1) ? (S.B(0, 0.01, 1.6) > 0 ? 1 : 0) : 1 + Math.min(SEATS - 1, Math.floor((t - S.beat(1)) / (d1 * 0.92) * (SEATS - 1) + 0.2));
      const leave = E.in(S.F(1, 0.98, 0.6));
      noArt(() => { ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = GUT; ctx.lineWidth = 96; gutPath(); ctx.stroke(); ctx.strokeStyle = GUT_IN; ctx.lineWidth = 62; gutPath(); ctx.stroke(); });
      // 一滴滴奶顺着管子走：大多数半路被收走（往管壁外散开、消失），每八滴里只有一滴剩成渣走到头
      const N = 16, v = 330;
      for (let i = 0; i < N; i++) {
        const s = ((((t - S.t0) * v + i * LEN / N) % LEN) + LEN) % LEN, res = i % 8 === 3, sAbs = LEN * (0.1 + 0.6 * h1(i * 7.3 + 1));
        if (!res && s > sAbs) {
          const k = clamp((s - sAbs) / 110); if (k >= 1) continue;
          const [x, y, dx, dy] = ptAt(sAbs), sg = i % 2 ? 1 : -1;
          noArt(() => { ctx.save(); ctx.globalAlpha *= 1 - k; ctx.fillStyle = OKC; ell(x - dy * sg * (20 + 62 * k), y + dx * sg * (20 + 62 * k), 13, 13); ctx.restore(); });
          continue;
        }
        const [x, y] = ptAt(s), f = s / LEN;
        noArt(() => { ctx.fillStyle = res ? mix('#FFFFFF', POO, clamp(f * 1.5)) : '#FFFFFF'; const r = res ? lerp(17, 12, f) : 17; ell(x, y, r, r); });
      }
      at(128, 300, 0, 1, () => { fillR({ x: -34, y: -22, w: 68, h: 96 }, '#FFFFFF', 18); fillR({ x: -24, y: -42, w: 48, h: 24 }, BUS, 8); ctx.fillStyle = '#F2C29B'; ell(0, -58, 16, 20); txt('奶', 0, 44, { size: 36, weight: 900, color: BUS, align: 'center' }); });   // 奶瓶：奶从这儿进
      chip('肠子', 800, 276, GUT, 1, 34, COL.ink);
      popAt(540, 455, S.B(0, 0.4, 0.5), () => chip('几乎全被收走', 540, 455, OKC, 1, 40, '#FFFFFF'));
      popAt(540, 645, S.F(0, 0.72, 0.4), () => chip('只剩一点渣', 540, 645, POO, 1, 40, COL.ink));
      bus(leave * 900, n, n >= SEATS ? 'joy' : n > 2 ? 'happy' : 'sleepy', [0.8, -0.3]);
      if (!S.cover) bubble('就我*一个*？', seatX(0) + 30, BUSY - 60, { k: E.out(S.B(0, 0.4, 1.9)) * (1 - S.B(1, 0.4, 0.3)), side: 1, size: 44 });
      popAt(800, 1250, S.B(1, 0.4, 0.3) * (1 - leave), () => chip(`第 ${Math.min(n, SEATS)} 天`, 800, 1250, COL.ink, 1, 44, COL.bg));
      txt('示意', 100, 1300, { size: 28, color: COL.dim });
    });
    // ---- 2：一周的格子
    fade(wk * (1 - strain), () => {
      chip('满月后 · 吃母乳', CX, 330, COL.ink, 1, 44, COL.bg);
      week(410, [7], E.io(S.B(2, 1.2, 0.3)));
      popAt(CX, 640, S.F(2, 0.45, 0.4), () => chip('一周一次，也可能正常', CX, 640, COL.hot, 1, 48));
      fade(E.out(S.F(2, 0.7, 0.4)), () => { chip('吃奶粉 · 勤一些', CX, 800, BUS, 1, 44, '#FFFFFF'); week(880, [1, 2, 4, 5, 7], E.io(S.F(2, 0.72, 1.0))); });
      poo(CX, 1170, 92, { mood: S.F(2, 0.45, 0.2) > 0 ? 'joy' : 'happy', look: [0, -0.8] });
    });
    // ---- 3：憋得满脸通红——使劲了，可出口还没放松
    fade(strain, () => {
      const push = 0.5 + 0.5 * Math.sin(t * 7), out = E.io(S.F(3, 0.78, 0.5)), fl = 1 - 0.7 * out;
      if (!S.cover) { emote('sweat', CX + 200, 360, 1 - out, { size: 90 }); emote('puff', CX - 230, 420, (1 - out) * push, { size: 80 }); }
      // 他的身子，里面一截肠子：上面在往下推，下面的门还关着
      ctx.fillStyle = mix(SKIN, RED, 0.2 * fl); ell(CX, 930, 262, 262);
      fillR({ x: CX - 96, y: 730, w: 192, h: 400 }, GUT, 40); noArt(() => fillR({ x: CX - 64, y: 730, w: 128, h: 400 }, GUT_IN, 0));
      const py = lerp(860 + push * 26 * (1 - out), 1230, out);
      poo(CX, py, 56, { mood: out > 0.5 ? 'joy' : 'scared' });
      noArt(() => arrow(CX, 760, CX, 800 + push * 22, OKC, 16, 1 - out, 30));
      [-1, 1].forEach(sg => at(CX + sg * 64, 1110, sg * out * 1.25, 1, () => fillR({ x: sg > 0 ? -64 : 0, y: -11, w: 64, h: 22 }, out > 0.5 ? OKC : RED, 8)));
      baby(CX, 500, 185, out > 0.6 ? 'happy' : 'angry', { flush: fl });
      popAt(235, 800, S.B(3, 0.4, 0.5), () => chip('使劲 · 会了', 235, 800, OKC, 1, 40, '#FFFFFF'));
      popAt(830, 1110, S.F(3, 0.3, 0.4), () => chip(out > 0.5 ? '放松 · 会了' : '放松 · 还不会', 830, 1110, out > 0.5 ? OKC : RED, 1, 40, '#FFFFFF'));
      popAt(CX + 240, 1250, out, () => chip('软的 · 不算便秘', CX + 230, 1250, OKC, 1, 42, '#FFFFFF'));
    });
  };

  // ======================================================================================= check：该看什么
  // 0 别等的几种：又干又硬像小球、带血、肚子胀还吐 → 去看医生  1 还没满月的，一天没拉就该问（转给）  2 平时不数天数，看软不软
  HERO.check = S => {
    const t = S.t, young = E.io(S.B(1, 0.6)), look = E.io(S.B(2, 0.6));
    // ---- 0
    fade(1 - young, () => {
      const ICON = [
        (x, y) => pellets(x, y + 4, 1.15),
        (x, y) => { poo(x - 6, y + 6, 58, { color: HARD }); noArt(() => { ctx.fillStyle = RED; ctx.beginPath(); ctx.moveTo(x + 58, y - 62); ctx.bezierCurveTo(x + 70, y - 30, x + 92, y - 18, x + 92, y + 6); ctx.arc(x + 58, y + 6, 34, 0, Math.PI); ctx.bezierCurveTo(x + 24, y - 18, x + 46, y - 30, x + 58, y - 62); ctx.fill(); }); },
        (x, y) => { ctx.fillStyle = SKIN; ell(x, y + 6, 92, 74); noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const sg of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x + sg * (106 + i * 20), y - 26 + i * 4); ctx.lineTo(x + sg * (118 + i * 20), y + 8); ctx.lineTo(x + sg * (106 + i * 20), y + 40 - i * 4); ctx.stroke(); } ctx.strokeStyle = '#D99F74'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y + 4, 10, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke(); }); },
      ];
      ['又干又硬', '带血', '肚子胀还吐'].forEach((name, i) => {
        const y = 400 + i * 255;
        popAt(CX, y, S.F(0, 0.2 + i * 0.2, 0.4), () => { fillR({ x: 130, y: y - 105, w: 820, h: 210 }, COL.panel, 34); ICON[i](330, y - 6); txt(name, 520, y + 20, { size: 60, weight: 900, color: COL.ink }); });
      });
      popAt(CX, 1190, S.F(0, 0.82, 0.4), () => chip('别等 · 去看医生', CX, 1190, COL.hot, 1, 56));
    });
    // ---- 1：还没满月的
    fade(young * (1 - look), () => {
      // 一个裹着的新生儿
      ctx.fillStyle = COL.mint; ell(CX, 760, 190, 250); baby(CX, 470, 150, 'sleepy', { seed: 2 });
      noArt(() => { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(CX - 130, 640); ctx.lineTo(CX + 10, 790); ctx.lineTo(CX + 130, 640); ctx.moveTo(CX + 10, 790); ctx.quadraticCurveTo(CX + 60, 880, CX + 30, 990); ctx.stroke(); });
      popAt(CX - 250, 400, S.B(1, 0.4, 0.3), () => chip('还没满月', CX - 250, 400, COL.ink, 1, 46, COL.bg));
      popAt(CX, 1110, S.F(1, 0.3, 0.4), () => chip('一天没拉 · 就该问医生', CX, 1110, COL.hot, 1, 50));
      if (!S.cover) emote('zzz', CX + 190, 330, 1, { size: 80 });
    });
    // ---- 2：不看几天，看软不软
    fade(look, () => {
      const cross = E.out(S.F(2, 0.12, 0.4)), soft = S.F(2, 0.42, 0.4), hard = S.F(2, 0.74, 0.4);
      week(330, [3, 6], 1, { w: 104 });
      noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(150, 382); ctx.lineTo(150 + 780 * cross, 382); ctx.stroke(); });
      popAt(CX, 520, cross, () => chip('别光数天数', CX, 520, COL.ink, 1, 46, COL.bg));
      popAt(300, 840, soft, () => { fillR({ x: 110, y: 640, w: 400, h: 500 }, COL.panel, 40); poo(310, 800, 110, { mood: 'joy' }); txt('软的、糊的', 310, 1060, { size: 50, weight: 900, color: COL.ink, align: 'center' }); mark(true, 450, 690, 1.3); });
      popAt(780, 840, hard, () => { fillR({ x: 570, y: 640, w: 400, h: 500 }, COL.panel, 40); pellets(770, 820, 1.9); txt('干硬的小球', 770, 1060, { size: 50, weight: 900, color: COL.ink, align: 'center' }); mark(false, 910, 690, 1.2); });
      popAt(310, 1220, S.F(2, 0.55, 0.4), () => chip('多半不是便秘', 310, 1220, OKC, 1, 42, '#FFFFFF'));
    });
  };

  // ======================================================================================= moment：尿布又是干净的
  // 开场（'open'）：半秒内你把刚换下来的尿布摊开举到眼前——干干净净；他躺在那儿蹬着腿，一点不急。结尾（'close'）：同一个画面，你的手放在他肚子上。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, up = close ? 0 : E.out(clamp((u - 0.12) / 0.5));
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BG, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 70, y: 250, w: 940, h: 1160 }, MAT, 80);
    noArt(() => { ctx.fillStyle = '#FFD9A0'; for (let i = 0; i < 40; i++) ell(130 + (i % 5) * 205 + (Math.floor(i / 5) % 2) * 100, 310 + Math.floor(i / 5) * 140, 12, 12); });
    const sway = close || u < 0.62 ? 0 : Math.sin((u - 0.62) * 3.6) * Math.min(1, (u - 0.62) * 2), laugh = !close && u > 1.9;
    at(CX, 800 + (laugh ? Math.abs(Math.sin(S.t * 9)) * -10 : 0), 0, 1, () => lying({ mood: close || laugh ? 'joy' : up > 0.7 ? 'smug' : 'happy', kick: Math.sin(S.t * 6) * (laugh ? 2.4 : 1), look: close ? null : [0, 0.9] }));
    if (!close) {
      ctx.save(); ctx.translate(sway * 70, (1 - up) * 560);
      at(CX, 1150, -0.04 + sway * 0.13, 1, () => diaperOpen(660, 440));
      [-1, 1].forEach(sg => { ctx.save(); ctx.translate(CX + sg * 285, 1335 - sg * sway * 46); ctx.rotate(sg * -0.18); fit({ x: -125, y: -260, w: 250, h: 375 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore(); });
      emote('spark', CX - 200, 1040, clamp((u - 0.7) * 4), { size: 110 }); emote('spark', CX + 215, 1180, clamp((u - 0.95) * 4), { size: 90 });
      ctx.restore();
      emote('what', CX + 330, 560, clamp((u - 1.2) * 4), { size: 130 });
    } else {
      ctx.save(); ctx.translate(790, 1330); ctx.rotate(-0.5); fillR({ x: -84, y: -40, w: 168, h: 520 }, SLEEVE, 30); fit({ x: -170, y: -480, w: 340, h: 500 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore();
      emote('heart', CX + 320, 430, 1, { size: 110 });
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：双手枕在脑后、一脸不急的宝宝，尿布干干净净；旁边一张日历，上面一个大大的“2”。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FF9B7A', '#D8382A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (S.layout) {      // 版式封面（这期用的是聊天记录）只要他那张不着急的脸；下面的海报画法留给横版封面
      ctx.fillStyle = COL.mint; ell(0, 520, 430, 300); baby(0, 0, 380, 'smug', { look: [0.6, -0.3] });
      ctx.restore(); return;
    }
    at(-70, 190, 0, 1.04, () => lying({ mood: 'smug', arms: 1, look: [0.5, 0.2] }));
    emote('spark', -230, 330, 1, { size: 110, color: '#FFE23D' }); emote('spark', 90, 300, 1, { size: 90, color: '#FFE23D' });
    at(340, 150, 0.1, 1, () => { fillR({ x: -110, y: -130, w: 220, h: 262 }, '#FFFFFF', 24); fillR({ x: -110, y: -130, w: 220, h: 62 }, '#2B2F3A', 24); txt('2', -34, 92, { size: 170, weight: 900, fam: F.disp, color: '#2B2F3A', align: 'center' }); txt('天', 58, 84, { size: 62, weight: 900, color: '#2B2F3A', align: 'center' }); });
    ctx.restore();
  };
})();
