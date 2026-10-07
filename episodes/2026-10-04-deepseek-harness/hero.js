'use strict';
// "DeepSeek Harness 是什么" — four hero scenes and four small drawings:
//   HERO.strap    a horse and a cart with nothing between them; the horse becomes the model (which can only answer in text);
//                 the harness is what goes between: tools on the strap, a do–check–redo loop, and then the cart rolls.
//   HERO.install  three hurdles of the first version (Node.js, the command line, an API key) fall; below, a terminal turns
//                 into a desktop app: install, sign in, drop files in, get results out, edit and run code.
//   HERO.plugins  a board of sockets and its manager page: install by name, switch off, remove, see the source;
//                 6 users in 10 already use third-party plugins; "creation mode" writes a new plugin from a description.
//   HERO.clock    a clock that keeps passing the set time, a week filling with runs, the run history, and the window closing
//                 while the runs go on.
//   VIS.rig (statement) · VIS.r_install / r_plug / r_clock (recap)
// Pure functions of time. Screens and task names are illustrations, not screenshots of the product.
(() => {
  const MOD = COL.blue, HAR = COL.accent, OK = COL.mint, YEL = COL.accent2, RED = COL.hot;
  const frac = x => x - Math.floor(x), bell = k => Math.sin(Math.PI * clamp(k));
  const tag = (s, x, y, a, o = {}) => pill(s, x, y, Object.assign({ size: 26, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 46, rad: 8, alpha: a }, o));
  const ring = (x, y, r, color, lw, a = 1, from = 0, to = Math.PI * 2) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, from, to); ctx.stroke(); ctx.restore(); };
  const disc = (x, y, r, color, a = 1) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ell(x, y, r, r); ctx.restore(); };
  const mark = (x, y, s, ok, color, lw = 6, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x - s * 0.12, y + s * 0.38); ctx.lineTo(x + s * 0.55, y - s * 0.4); }
    else { ctx.moveTo(x - s * 0.4, y - s * 0.4); ctx.lineTo(x + s * 0.4, y + s * 0.4); ctx.moveTo(x + s * 0.4, y - s * 0.4); ctx.lineTo(x - s * 0.4, y + s * 0.4); }
    ctx.stroke(); ctx.restore();
  };
  const person = (x, y, s, color, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ell(x, y - s * 0.78, s * 0.2, s * 0.2); ctx.beginPath(); ctx.roundRect(x - s * 0.3, y - s * 0.54, s * 0.6, s * 0.54, [s * 0.28, s * 0.28, s * 0.06, s * 0.06]); ctx.fill(); ctx.restore(); };
  // the model: a core that breathes
  const core = (x, y, r, t, a = 1) => { disc(x, y, r * (1.35 + 0.08 * Math.sin(t * 3)), rgba(MOD, 0.16), a); disc(x, y, r, mix(COL.panel, MOD, 0.55), a); ring(x, y, r, MOD, Math.max(3, r * 0.06), a); for (let i = 0; i < 6; i++) { const an = i * 1.05 + t * 0.6; disc(x + Math.cos(an) * r * 0.5, y + Math.sin(an) * r * 0.5, r * 0.1, COL.ink, a * (0.4 + 0.5 * Math.sin(t * 3 + i) ** 2)); } };
  // glyphs: 0 document, 1 terminal, 2 plug, 3 sheet, 4 chart, 5 slide
  const glyph = (k, x, y, s, color, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = Math.max(3, s * 0.09); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (k === 0) { ctx.beginPath(); ctx.roundRect(x - s * 0.36, y - s * 0.48, s * 0.72, s * 0.96, s * 0.08); ctx.stroke(); for (let j = 0; j < 3; j++) fillR({ x: x - s * 0.22, y: y - s * 0.26 + j * s * 0.2, w: s * (j === 2 ? 0.26 : 0.44), h: s * 0.07 }, color, 2); }
    else if (k === 1) { ctx.beginPath(); ctx.roundRect(x - s * 0.5, y - s * 0.38, s, s * 0.76, s * 0.1); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - s * 0.28, y - s * 0.14); ctx.lineTo(x - s * 0.1, y); ctx.lineTo(x - s * 0.28, y + s * 0.14); ctx.stroke(); fillR({ x: x + s * 0.02, y: y + s * 0.1, w: s * 0.24, h: s * 0.07 }, color, 2); }
    else if (k === 2) { ctx.beginPath(); ctx.roundRect(x - s * 0.3, y - s * 0.16, s * 0.6, s * 0.5, s * 0.1); ctx.fill(); fillR({ x: x - s * 0.2, y: y - s * 0.46, w: s * 0.1, h: s * 0.32 }, color, 3); fillR({ x: x + s * 0.1, y: y - s * 0.46, w: s * 0.1, h: s * 0.32 }, color, 3); fillR({ x: x - s * 0.05, y: y + s * 0.3, w: s * 0.1, h: s * 0.2 }, color, 3); }
    else if (k === 3) { ctx.beginPath(); ctx.roundRect(x - s * 0.44, y - s * 0.4, s * 0.88, s * 0.8, s * 0.08); ctx.stroke(); ctx.beginPath(); ctx.moveTo(x - s * 0.44, y - s * 0.13); ctx.lineTo(x + s * 0.44, y - s * 0.13); ctx.moveTo(x - s * 0.44, y + s * 0.13); ctx.lineTo(x + s * 0.44, y + s * 0.13); ctx.moveTo(x - s * 0.14, y - s * 0.4); ctx.lineTo(x - s * 0.14, y + s * 0.4); ctx.stroke(); }
    else if (k === 4) { for (let j = 0; j < 4; j++) { const h = s * [0.3, 0.55, 0.42, 0.8][j]; fillR({ x: x - s * 0.42 + j * s * 0.23, y: y + s * 0.4 - h, w: s * 0.15, h }, color, 3); } }
    else { ctx.beginPath(); ctx.roundRect(x - s * 0.5, y - s * 0.34, s, s * 0.68, s * 0.08); ctx.stroke(); fillR({ x: x - s * 0.34, y: y - s * 0.18, w: s * 0.4, h: s * 0.09 }, color, 2); disc(x + s * 0.22, y + s * 0.06, s * 0.13, color); }
    ctx.restore();
  };
  const cart = (x, y, w, h, roll, a = 1) => {                 // body with two wheels; (x, y) is the top-left of the body
    ctx.save(); ctx.globalAlpha *= a;
    fillR({ x, y, w, h }, mix(COL.panel, COL.ink, 0.1), 14); strokeR({ x, y, w, h }, COL.dim, 4, 14);
    for (const wx of [x + w * 0.22, x + w * 0.78]) { const wy = y + h + h * 0.18, r = h * 0.3; disc(wx, wy, r, COL.bg); ring(wx, wy, r, COL.ink, 6); for (let q = 0; q < 3; q++) { const an = roll + q * Math.PI / 3; line(wx - Math.cos(an) * r, wy - Math.sin(an) * r, wx + Math.cos(an) * r, wy + Math.sin(an) * r, COL.dim, 3); } }
    ctx.restore();
  };

  // ============================================================ HERO.strap
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'strap')) {
    const HX = 470, HY = 620, CX = 1150, CY = 560, CW = 440, CH = 170, GY = 800, SY = 650;
    const TOOLS = [[730, 0, '文件'], [870, 1, '代码'], [1010, 2, '工具']];
    HERO.strap = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.8));
      const morph = E.io(S.B(1, 0.7)), strap = E.out(S.B(3, 0.6)), loop = E.out(S.B(4, 0.6));
      const tS = c(4) + 0.55 * d(4), ramp = 1.6, v = 260, dt = Math.max(0, u - tS), off = dt < ramp ? v * dt * dt / (2 * ramp) : v * (dt - ramp / 2);
      ctx.save(); ctx.globalAlpha *= en;
      // ground
      line(100, GY, 1820, GY, COL.faint, 4);
      for (let i = 0; i < 16; i++) { const x = 100 + ((i * 120 + off) % 1720 + 1720) % 1720; fillR({ x, y: GY + 16, w: 46, h: 6 }, COL.faint, 3, 0.8); }
      // the cart and what is in it: three jobs, done one by one once it moves
      cart(CX, CY, CW, CH, -off / 50);
      [tS + 0.6, c(5) + 0.25 * d(5), c(5) + 0.65 * d(5)].forEach((t0, j) => {
        const r = { x: CX + 26 + j * 132, y: CY - 96, w: 116, h: 116 }, k = E.back(prog(u, t0, t0 + 0.4));
        fillR(r, mix(COL.panel, k > 0.01 ? OK : COL.dim, 0.2), 14); strokeR(r, k > 0.01 ? OK : COL.dim, 4, 14);
        if (k > 0.01) mark(r.x + 58, r.y + 58, 44, true, OK, 9, clamp(k)); else for (let q = 0; q < 3; q++) fillR({ x: r.x + 22, y: r.y + 30 + q * 24, w: [64, 48, 56][q], h: 9 }, COL.dim, 4, 0.6);
      });
      // cue 0: the horse and no harness
      if (morph < 1) {
        const run = u < c(1) ? Math.abs(Math.sin(u * 7)) : 0;
        emoji('🐎', HX, HY - run * 22, 300, 1 - morph);
        const a = (1 - morph) * E.out(S.F(0, 0.4, 0.5));
        line(HX + 160, SY, CX - 10, SY, COL.dim, 5, a * 0.9, [14, 16]); disc((HX + 160 + CX) / 2, SY, 34, COL.bg, a); mark((HX + 160 + CX) / 2, SY, 40, false, RED, 8, a);
        for (let q = 0; q < 3; q++) { const f = frac(u * 1.6 + q / 3); line(HX + 150 + f * 60, GY - 20 - q * 10, HX + 190 + f * 60, GY - 20 - q * 10, COL.dim, 4, (1 - f) * (1 - morph) * (u < c(1) ? 1 : 0)); }
      }
      // cue 1: the model alone: a question in, a paragraph out
      if (morph > 0) {
        core(HX, HY, 112, u, morph);
        const b = E.out(S.B(1, 0.5, 0.5)) * (1 - S.B(3, 0.4));
        if (b > 0) {
          ctx.save(); ctx.globalAlpha *= b;
          fillR({ x: 720, y: 200, w: 260, h: 70 }, COL.ink, 22); fillR({ x: 750, y: 228, w: 150, h: 14 }, COL.bg, 7);
          const A = { x: 260, y: 300, w: 560, h: 190 }; fillR(A, mix(COL.panel, MOD, 0.2), 22); strokeR(A, MOD, 3, 22);
          ctx.fillStyle = mix(COL.panel, MOD, 0.2); tri(HX - 20, A.y + A.h - 2, HX + 30, A.y + A.h - 2, HX, A.y + A.h + 36);
          for (let q = 0; q < 4; q++) fillR({ x: A.x + 34, y: A.y + 36 + q * 36, w: (q === 3 ? 240 : 420 + 60 * h1(q)) * clamp((u - c(1) - 1) * 1.6 - q * 0.5), h: 14 }, COL.ink, 7, 0.85);
          ctx.restore();
        }
      }
      // cue 2: asked to edit a sheet, it can only describe the edit
      const sh = E.out(S.B(2, 0.5)) * (1 - S.B(3, 0.4));
      if (sh > 0) { glyph(3, 900, SY, 96, YEL, sh); line(HX + 130, SY, 826, SY, COL.dim, 5, sh * 0.9, [14, 16]); disc(700, SY, 34, COL.bg, sh); mark(700, SY, 40, false, RED, 8, sh * (0.5 + 0.5 * Math.sin(u * 6) ** 2)); }
      // cue 3: the harness: a strap with tools on it
      if (strap > 0) {
        const x0 = HX + 118, x1 = CX - 4;
        ctx.save(); ctx.globalAlpha *= strap; ctx.lineCap = 'round';
        for (const dy of [-16, 16]) line(x0, SY + dy * 0.4, lerp(x0, x1, strap), SY + dy, HAR, 8);
        ctx.restore();
        TOOLS.forEach(([x, k, s], j) => {
          const a = E.back(S.F(3, 0.38 + 0.2 * j, 0.45)); if (a <= 0) return;
          const busy = u > tS ? 0.5 + 0.5 * Math.sin(u * 5 + j * 2) ** 2 : 1;
          disc(x, SY, 52 * clamp(a, 0, 1.12), COL.bg); disc(x, SY, 52 * clamp(a, 0, 1.12), mix(COL.panel, HAR, 0.2 + 0.25 * busy)); ring(x, SY, 52 * clamp(a, 0, 1.12), HAR, 5);
          glyph(k, x, SY, 54, COL.ink, clamp(a)); txt(s, x, SY + 100, { size: 30, weight: 700, align: 'center', alpha: clamp(a) });
        });
      }
      // cue 3: the loop around the model
      if (loop > 0) {
        const R = 176, an = u * 1.6; ctx.save(); ctx.globalAlpha *= loop; ctx.strokeStyle = HAR; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -u * 60;
        ctx.beginPath(); ctx.arc(HX, HY, R, 0, Math.PI * 2 * loop); ctx.stroke(); ctx.restore();
        disc(HX + Math.cos(an) * R, HY + Math.sin(an) * R, 14, COL.ink, loop);
        [['做', -90], ['看', 30], ['改', 150]].forEach(([s, deg], j) => {
          const a = E.back(S.F(4, 0.2 + 0.17 * j, 0.4)); if (a <= 0) return; const q = deg * Math.PI / 180, x = HX + Math.cos(q) * R, y = HY + Math.sin(q) * R;
          const near = Math.cos(an - q) > 0.8 ? 1 : 0; disc(x, y, 34 * clamp(a, 0, 1.1), near ? HAR : COL.bg); ring(x, y, 34 * clamp(a, 0, 1.1), HAR, 4);
          txt(s, x, y + 12, { size: 34, weight: 800, align: 'center', color: near ? COL.bg : COL.ink, alpha: clamp(a) });
        });
      }
      // cue 4: name the two parts
      const n4 = E.back(S.B(5, 0.5, 0.3));
      if (n4 > 0) {
        tag('模型', HX, 330, clamp(n4), { size: 38, h: 66, rad: 12, bg: MOD });
        const hx0 = 690, hx1 = 1060, hy = 500; ctx.save(); ctx.globalAlpha *= clamp(n4); ctx.strokeStyle = HAR; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(hx0, hy + 40); ctx.lineTo(hx0, hy); ctx.lineTo(hx1, hy); ctx.lineTo(hx1, hy + 40); ctx.stroke(); ctx.restore();
        tag('Harness', (hx0 + hx1) / 2, hy, clamp(n4), { size: 38, h: 66, rad: 12, bg: HAR, fam: F.disp });
      }
      ctx.restore();
    };
  }

  // ============================================================ HERO.install
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'install')) {
    const GY = 400, HUR = [[560, '装 Node.js'], [900, '敲命令'], [1240, '申请 API Key']], WIN = { x: 520, y: 480, w: 880, h: 410 };
    const FILES = [[0, '文档'], [3, '表格'], [0, 'PDF']];
    HERO.install = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.7));
      ctx.save(); ctx.globalAlpha *= en;
      // --- top: the track and its three hurdles
      line(140, GY, 1780, GY, COL.faint, 5);
      const v2 = E.out(S.B(1, 0.5));
      tag(v2 > 0.5 ? 'v0.2 · 9 月底' : 'v0.1 · 8 月', 250, 200, 1, { size: 32, h: 58, rad: 12, bg: v2 > 0.5 ? HAR : COL.dim, fam: F.disp });
      HUR.forEach(([x, s], j) => {
        const up = E.back(S.F(0, 0.2 + 0.27 * j, 0.45)), dn = E.in(prog(u, c(1) + d(1) * (0.45 + 0.15 * j), c(1) + d(1) * (0.45 + 0.15 * j) + 0.3)); if (up <= 0) return;
        ctx.save(); ctx.translate(x, GY); ctx.rotate(dn * Math.PI / 2 * 0.96); ctx.scale(1, clamp(up, 0, 1.08));
        fillR({ x: -8, y: -128, w: 16, h: 128 }, dn > 0.5 ? COL.dim : RED, 5); fillR({ x: -70, y: -128, w: 140, h: 22 }, dn > 0.5 ? COL.dim : RED, 8);
        ctx.restore();
        txt(s, x, GY - 162, { size: 32, weight: 700, align: 'center', fam: F.disp, color: dn > 0.5 ? COL.dim : COL.ink, alpha: clamp(up) * (1 - 0.6 * dn) });
        if (dn > 0.5) line(x - 80, GY - 172, x + 80, GY - 172, COL.dim, 3, 0.7);
      });
      // the runner: stuck at the first hurdle, then straight through
      const tGo = c(1) + 0.9 * d(1), go = E.io(prog(u, tGo, tGo + 1.3));
      const rx = go > 0 ? lerp(430, 1690, go) : lerp(200, 430, E.out(prog(u, 0.6, 2))) - 60 * bell(frac(Math.max(0, u - 2) * 0.8));
      core(rx, GY - 44, 30, u);
      const fl = E.back(prog(u, tGo + 1.2, tGo + 1.6)); line(1740, GY, 1740, GY - 150, COL.ink, 5, 0.9); ctx.fillStyle = fl > 0 ? OK : COL.dim; tri(1740, GY - 150, 1740, GY - 96, 1660, GY - 123);
      if (fl > 0) mark(1705, GY - 190, 34, true, OK, 8, clamp(fl));
      // --- bottom: a terminal that turns into an app
      const app = E.io(S.B(2, 0.6));
      fillR(WIN, mix('#05070B', COL.panel, app), 18); strokeR(WIN, app > 0.5 ? COL.dim : COL.faint, 3, 18);
      fillR({ x: WIN.x, y: WIN.y, w: WIN.w, h: 46 }, COL.line, [18, 18, 0, 0]); for (let j = 0; j < 3; j++) disc(WIN.x + 26 + j * 24, WIN.y + 23, 7, [RED, YEL, OK][j], 0.8);
      ctx.save(); rr(WIN, 18); ctx.clip();
      if (app < 1) {                                        // the command line of the first version
        const tn = u * 1.4;
        for (let j = 0; j < 8; j++) { const jj = Math.floor(tn) - 7 + j; if (jj < 0) continue; const w = (0.25 + 0.6 * h1(jj * 2.3)) * 620 * (j === 7 ? frac(tn) : 1); txt('$', WIN.x + 34, WIN.y + 96 + j * 40, { size: 26, fam: F.mono, color: HAR, alpha: (1 - app) * 0.9 }); fillR({ x: WIN.x + 66, y: WIN.y + 78 + j * 40, w, h: 14 }, jj % 4 === 0 ? RED : COL.dim, 7, (1 - app) * 0.75); }
      }
      if (app > 0) {
        ctx.globalAlpha *= app;
        fillR({ x: WIN.x, y: WIN.y + 46, w: 170, h: WIN.h - 46 }, COL.bg, 0, 0.5); for (let j = 0; j < 5; j++) fillR({ x: WIN.x + 26, y: WIN.y + 80 + j * 44, w: 118 - (j % 2) * 30, h: 14 }, COL.dim, 7, j === 0 ? 0.9 : 0.4);
        const mx = WIN.x + 170 + (WIN.w - 170) / 2, my = WIN.y + 46 + (WIN.h - 46) / 2;
        const login = E.back(S.F(2, 0.5, 0.45)) * (1 - S.B(3, 0.4)), work = E.out(S.B(3, 0.5)) * (1 - S.B(4, 0.4)), code = E.out(S.B(4, 0.5));
        if (login > 0) { ctx.save(); ctx.globalAlpha *= clamp(login); disc(mx - 150, my, 46, mix(COL.panel, MOD, 0.4)); person(mx - 150, my + 30, 60, MOD); txt('DeepSeek 账号', mx - 84, my + 12, { size: 34, weight: 700, fam: F.disp }); const ok = E.back(S.F(2, 0.86, 0.4)); if (ok > 0) { disc(mx + 196, my, 26 * clamp(ok, 0, 1.1), OK); mark(mx + 196, my, 24, true, COL.bg, 6, clamp(ok)); } ctx.restore(); }
        if (work > 0) { ctx.save(); ctx.globalAlpha *= work; core(mx, my - 10, 56, u); for (let q = 0; q < 3; q++) { const f = frac(u * 0.7 + q / 3); ring(mx, my - 10, 60 + 80 * f, MOD, 3, 1 - f); } ctx.restore(); }
        if (code > 0) {                                     // a diff, and a run that breaks and resumes
          ctx.save(); ctx.globalAlpha *= code;
          for (let j = 0; j < 6; j++) { const y = WIN.y + 82 + j * 36, add = j === 2 || j === 3, del = j === 1; if (add || del) fillR({ x: WIN.x + 190, y: y - 8, w: WIN.w - 210, h: 30 }, add ? OK : RED, 6, 0.14); fillR({ x: WIN.x + 226, y, w: 150 + 330 * h1(j * 3.7), h: 14 }, add ? OK : del ? RED : COL.dim, 7, 0.85); txt(add ? '+' : del ? '−' : '', WIN.x + 200, y + 16, { size: 26, fam: F.mono, color: add ? OK : RED }); }
          const f = prog(u, c(4) + 0.25 * d(4), c(4) + d(4)), brk = f > 0.42 && f < 0.6, p = f < 0.42 ? f / 0.42 * 0.5 : f < 0.6 ? 0.5 : 0.5 + (f - 0.6) / 0.4 * 0.5, bar = { x: WIN.x + 226, y: WIN.y + 330, w: WIN.w - 330, h: 22 };
          fillR(bar, COL.faint, 11); fillR({ ...bar, w: bar.w * p }, brk ? RED : OK, 11);
          if (brk) mark(bar.x + bar.w * 0.5, bar.y - 30, 26, false, RED, 6); else if (f >= 0.6 && f < 1) tag('恢复', bar.x + bar.w * 0.5, bar.y - 34, 1 - prog(f, 0.85, 1), { bg: OK, size: 24, h: 40 });
          ctx.fillStyle = OK; tri(bar.x + bar.w + 26, bar.y - 8, bar.x + bar.w + 26, bar.y + 30, bar.x + bar.w + 60, bar.y + 11);
          ctx.restore();
        }
      }
      ctx.restore();
      // installers on the left, results on the right
      [['Mac', 590], ['Windows', 700]].forEach(([s, y], j) => {
        const a = E.back(S.F(2, 0.05 + 0.14 * j, 0.45)) * (1 - S.B(3, 0.4)); if (a <= 0) return;
        tag(s, 290, y, clamp(a), { size: 34, h: 64, rad: 14, bg: COL.panel, color: COL.ink, border: HAR, lw: 3, fam: F.disp });
        const f = frac(u * 0.9 + j * 0.5); disc(lerp(400, WIN.x - 10, f), y - (y - 685) * f, 8, HAR, bell(f) * clamp(a));
      });
      FILES.forEach(([k, s], j) => {
        const a = E.back(S.F(3, 0.02 + 0.09 * j, 0.4)) * (1 - S.B(4, 0.4)); if (a <= 0) return;
        const y = 560 + j * 120, f = E.io(S.F(3, 0.3 + 0.08 * j, 0.9)), x = lerp(290, WIN.x + 120, f);
        glyph(k, x, y, 76, YEL, clamp(a) * (1 - f * 0.9)); if (f < 0.3) txt(s, 290, y + 74, { size: 28, weight: 700, align: 'center', fam: F.disp, alpha: clamp(a) * (1 - f / 0.3) });
      });
      [[0, '摘要'], [4, '图表'], [5, '演示文稿']].forEach(([k, s], j) => {
        const a = E.back(S.F(3, 0.5 + 0.13 * j, 0.45)) * (1 - S.B(4, 0.4)); if (a <= 0) return;
        const r = { x: 1460, y: 500 + j * 132, w: 350, h: 112 }; fillR(r, COL.panel, 16, clamp(a)); strokeR(r, OK, 3, 16, clamp(a));
        glyph(k, r.x + 66, r.y + 56, 64, OK, clamp(a)); txt(s, r.x + 130, r.y + 68, { size: 34, weight: 700, alpha: clamp(a) });
      });
      ctx.restore();
    };
  }

  // ============================================================ HERO.plugins
  // a plugin block in a socket; k: { fill 0–1 (how much of it is there), on 0–1, col, write 0–1 (being written line by line) }
  const SOCK = (r, k) => {
    strokeR(r, COL.faint, 3, 16); for (const q of [0.3, 0.7]) disc(r.x + r.w * q, r.y + r.h - 14, 6, COL.faint);
    if (!k || k.fill <= 0) return;
    const b = { x: r.x + 10, y: r.y + 10 + (1 - k.fill) * -60, w: r.w - 20, h: r.h - 34 };
    fillR(b, mix(COL.panel, k.col, 0.25 + 0.45 * (k.on ?? 1)), 12, k.fill); strokeR(b, k.col, 3, 12, k.fill * (0.4 + 0.6 * (k.on ?? 1)));
    for (const q of [0.3, 0.7]) fillR({ x: b.x - 10 + r.w * q - 5, y: b.y + b.h, w: 10, h: 12 }, k.col, 3, k.fill * (0.4 + 0.6 * (k.on ?? 1)));
    const n = k.write != null ? Math.floor(k.write * 3.99) : 3; for (let j = 0; j < n; j++) fillR({ x: b.x + 16, y: b.y + 18 + j * 20, w: (b.w - 32) * [0.8, 0.55, 0.7][j], h: 9 }, COL.ink, 4, k.fill * 0.7);
  };
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'plugins')) {
    const B = { x: 100, y: 170, w: 760, h: 540 }, P = { x: 920, y: 170, w: 900, h: 540 }, PC = [MOD, OK, YEL, COL.violet, HAR, RED];
    const slot = i => ({ x: B.x + 40 + (i % 4) * 174, y: B.y + 40 + ((i / 4) | 0) * 160, w: 158, h: 140 });
    HERO.plugins = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.7)), f1 = t => c(1) + d(1) * t;
      const tIn = f1(0.4), tOff = f1(0.62), tDel = f1(0.76), tSrc = f1(0.9), tNew = c(3) + 0.85 * d(3);
      ctx.save(); ctx.globalAlpha *= en;
      // --- the board
      fillR(B, mix(COL.bg, COL.panel, 0.9), 24); strokeR(B, COL.line, 2, 24);
      for (let i = 0; i < 12; i++) {
        let k = null;
        if (i < 5) k = { fill: E.back(prog(u, 0.3 + i * 0.12, 0.7 + i * 0.12)), col: PC[i], on: 1 };
        if (i === 1) k.on = 1 - 0.8 * E.io(prog(u, tOff, tOff + 0.3));                                     // switched off
        if (i === 2) k.fill *= 1 - E.in(prog(u, tDel, tDel + 0.4));                                       // removed
        if (i === 5) k = { fill: E.back(prog(u, tIn + 0.5, tIn + 0.9)), col: PC[5], on: 1 };                // installed by name
        if (i === 6) k = { fill: E.back(prog(u, tNew, tNew + 0.45)), col: HAR, on: 1 };                     // the one it wrote itself
        if (k) k.fill = clamp(k.fill, 0, 1.08);
        SOCK(slot(i), k);
      }
      const q = (u - tNew) / 0.8; if (q > 0 && q < 1) { const r = slot(6); ring(r.x + r.w / 2, r.y + r.h / 2, 60 + 120 * E.out(q), HAR, 6, 1 - q); }
      // --- the manager page
      fillR(P, mix(COL.bg, COL.panel, 0.9), 24); strokeR(P, COL.line, 2, 24);
      const fld = { x: P.x + 36, y: P.y + 34, w: P.w - 250, h: 66 }, btn = { x: P.x + P.w - 190, y: P.y + 34, w: 154, h: 66 }, a1 = E.out(S.B(1, 0.5));
      fillR(fld, COL.bg, 14); strokeR(fld, a1 > 0 && u < tIn ? HAR : COL.faint, 3, 14);
      const ty = clamp(prog(u, f1(0.18), f1(0.38))) * (1 - prog(u, tIn + 0.1, tIn + 0.3)); for (let j = 0; j < 10; j++) if (j < ty * 10) fillR({ x: fld.x + 24 + j * 30, y: fld.y + 24, w: 22, h: 18 }, COL.ink, 5, 0.9);
      const press = bell(prog(u, tIn - 0.1, tIn + 0.25)); fillR(btn, mix(HAR, COL.ink, press * 0.5), 14); txt('安装', btn.x + btn.w / 2, btn.y + 45, { size: 32, weight: 800, color: COL.bg, align: 'center' });
      const fly = prog(u, tIn, tIn + 0.6); if (fly > 0 && fly < 1) { const r = slot(5), x = lerp(fld.x + 150, r.x + r.w / 2, E.io(fly)), y = lerp(fld.y + 33, r.y + r.h / 2, E.io(fly)) - 90 * bell(fly); fillR({ x: x - 36, y: y - 28, w: 72, h: 56 }, PC[5], 10); }
      [0, 1, 2, 5].forEach((pi, j) => {
        const born = pi === 5 ? E.out(prog(u, tIn + 0.4, tIn + 0.8)) : E.out(prog(u, 0.4 + j * 0.12, 0.9 + j * 0.12)), gone = pi === 2 ? E.io(prog(u, tDel, tDel + 0.4)) : 0, a = born * (1 - gone); if (a <= 0) return;
        const jj = j - (j > 2 ? E.io(prog(u, tDel + 0.2, tDel + 0.6)) : 0), r = { x: P.x + 36 + 40 * (1 - born), y: P.y + 130 + jj * 100, w: P.w - 72, h: 84 }, off = pi === 1 ? E.io(prog(u, tOff, tOff + 0.3)) : 0;
        fillR(r, COL.panel, 14, a); strokeR(r, pi === 5 && u < tOff ? PC[5] : COL.line, 2, 14, a);
        fillR({ x: r.x + 20, y: r.y + 18, w: 48, h: 48 }, PC[pi], 10, a * (1 - 0.6 * off)); fillR({ x: r.x + 90, y: r.y + 24, w: 180 + 90 * h1(pi * 3.1), h: 14 }, COL.ink, 7, a * 0.85); fillR({ x: r.x + 90, y: r.y + 50, w: 120, h: 10 }, COL.dim, 5, a * 0.6);
        // source link, switch, bin
        const src = pi === 0 ? bell(prog(u, tSrc, tSrc + 1)) : 0; ring(r.x + 470, r.y + 42, 12, src > 0 ? YEL : COL.dim, 4, a, 2.3, 5.5); ring(r.x + 486, r.y + 42, 12, src > 0 ? YEL : COL.dim, 4, a, -0.8, 2.4);
        if (src > 0) tag('来源', r.x + 478, r.y - 4, src, { bg: YEL, size: 24, h: 40 });
        const sw = { x: r.x + r.w - 220, y: r.y + 24, w: 76, h: 36 }; fillR(sw, mix(OK, COL.faint, off), 18, a); disc(sw.x + lerp(58, 18, off), sw.y + 18, 14, COL.ink, a);
        const bx0 = r.x + r.w - 84, by0 = r.y + 42, hot = pi === 2 && u > tDel - 0.3; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = hot ? RED : COL.dim; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(bx0 - 16, by0 - 12); ctx.lineTo(bx0 + 16, by0 - 12); ctx.moveTo(bx0 - 6, by0 - 18); ctx.lineTo(bx0 + 6, by0 - 18); ctx.roundRect(bx0 - 12, by0 - 8, 24, 26, 4); ctx.stroke(); ctx.restore();
      });
      // --- bottom: 6 in 10, then creation mode
      const p2 = E.out(S.B(2, 0.5)) * (1 - S.B(3, 0.4));
      if (p2 > 0) {
        ctx.save(); ctx.globalAlpha *= p2;
        for (let i = 0; i < 10; i++) { const on = i < 6, k = E.back(S.F(2, 0.25 + i * 0.04, 0.35)); person(210 + i * 96, 900, 96, on ? mix(COL.dim, HAR, clamp(k)) : COL.faint); if (on && k > 0) glyph(2, 210 + i * 96, 790 - 4 * Math.sin(u * 4 + i), 36, HAR, clamp(k)); }
        const w60 = txt('约 ' + Math.round(60 * E.out(S.F(2, 0.3, 1))) + '%', 1150, 885, { size: 110, weight: 900, fam: F.disp, color: HAR }); txt('在用第三方插件', 1150 + w60 + 28, 872, { size: 34, weight: 700, color: COL.dim });
        ctx.restore();
      }
      const p3 = E.out(S.B(3, 0.5));
      if (p3 > 0) {
        ctx.save(); ctx.globalAlpha *= p3; const y = 830;
        tag('创造模式', 220, y, 1, { size: 34, h: 62, rad: 12, bg: HAR });
        person(400, y + 54, 96, COL.ink); fillR({ x: 460, y: y - 44, w: 330, h: 84 }, COL.ink, 24); for (let j = 0; j < 2; j++) fillR({ x: 490, y: y - 22 + j * 28, w: [270, 180][j] * clamp((u - c(3) - 0.8) * 1.2 - j * 0.6), h: 14 }, COL.bg, 7);
        arrow(815, y, 895, y, COL.dim, 5, 1, 14); core(970, y, 46, u); arrow(1045, y, 1125, y, COL.dim, 5, 1, 14);
        const w = prog(u, c(3) + 0.45 * d(3), tNew - 0.1), gone = E.io(prog(u, tNew - 0.1, tNew + 0.3)), r = slot(6), bx = lerp(1160, r.x, gone), byy = lerp(y - 70, r.y, gone);
        if (gone < 1) SOCK({ x: bx, y: byy, w: 158, h: 140 }, { fill: 1, col: HAR, on: 1, write: w });
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // ============================================================ HERO.clock
  const clockFace = (x, y, R, hand, mk, t, a = 1) => {       // mk: angle of the set time
    ctx.save(); ctx.globalAlpha *= a;
    disc(x, y, R, mix(COL.bg, COL.panel, 0.9)); ring(x, y, R, COL.dim, Math.max(3, R * 0.03));
    for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6; line(x + Math.cos(an) * R * 0.86, y + Math.sin(an) * R * 0.86, x + Math.cos(an) * R * 0.94, y + Math.sin(an) * R * 0.94, COL.dim, Math.max(2, R * 0.016)); }
    ctx.fillStyle = HAR; tri(x + Math.cos(mk) * R * 1.02, y + Math.sin(mk) * R * 1.02, x + Math.cos(mk - 0.09) * R * 1.2, y + Math.sin(mk - 0.09) * R * 1.2, x + Math.cos(mk + 0.09) * R * 1.2, y + Math.sin(mk + 0.09) * R * 1.2);
    line(x, y, x + Math.cos(hand) * R * 0.78, y + Math.sin(hand) * R * 0.78, COL.ink, Math.max(4, R * 0.035)); disc(x, y, R * 0.06, COL.ink);
    ctx.restore();
  };
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'clock')) {
    const CX = 470, CY = 530, R = 250, DAY = 2.0, PN = { x: 860, y: 170, w: 960, h: 720 };
    HERO.clock = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.7));
      const t1 = c(1) + 0.3, days = Math.max(0, (u - t1) / DAY), n = Math.floor(days), ph = frac(days);
      const move = E.io(S.F(2, 0.55, 0.8)), mk = -Math.PI / 2 + lerp(-1.0, 1.6, move), hand = mk + (u > t1 ? ph * Math.PI * 2 : -0.6 + 0.2 * Math.sin(u * 2));
      const close = E.io(S.F(3, 0.28, 0.6));
      ctx.save(); ctx.globalAlpha *= en;
      clockFace(CX, CY, R, hand, mk, u);
      if (u > t1 && ph < 0.3) { ring(CX + Math.cos(mk) * R, CY + Math.sin(mk) * R, 20 + 90 * ph / 0.3, HAR, 6, 1 - ph / 0.3); }
      const run = u > t1 ? bell(prog(ph, 0, 0.45)) : 0; core(CX, CY + R + 80, 36 + 8 * run, u); if (run > 0.1) for (let q = 0; q < 3; q++) ring(CX, CY + R + 80, 46 + q * 16 + 20 * run, MOD, 3, run * (1 - q * 0.3));
      const bgA = E.back(S.F(3, 0.6, 0.45)); if (bgA > 0) tag('后台', CX + 130, CY + R + 80, clamp(bgA), { size: 34, h: 62, rad: 12, bg: MOD });
      // --- right: the window with the schedule and its history
      const wy = close * 60, wa = 1 - close;
      if (wa > 0) {
        ctx.save(); ctx.globalAlpha *= wa; ctx.translate(PN.x + PN.w / 2, PN.y + PN.h); ctx.scale(1 - 0.5 * close, 1 - 0.5 * close); ctx.translate(-(PN.x + PN.w / 2), -(PN.y + PN.h) + wy);
        fillR(PN, mix(COL.bg, COL.panel, 0.9), 24); strokeR(PN, COL.line, 2, 24);
        fillR({ x: PN.x, y: PN.y, w: PN.w, h: 56 }, COL.line, [24, 24, 0, 0]); for (let j = 0; j < 3; j++) disc(PN.x + 30 + j * 26, PN.y + 28, 8, [RED, YEL, OK][j], 0.8);
        const xk = S.B(3, 0.3); if (xk > 0) ring(PN.x + 30, PN.y + 28, 14 + 20 * xk, RED, 4, 1 - xk * 0.5);
        // how often
        const a1 = E.out(prog(u, 0.5, 1.3)), wk = move > 0.5;
        tag('每天', PN.x + 110, PN.y + 116, a1, { size: 34, h: 60, rad: 12, bg: wk ? COL.faint : HAR, color: wk ? COL.dim : COL.bg });
        tag('每周', PN.x + 250, PN.y + 116, a1, { size: 34, h: 60, rad: 12, bg: wk ? HAR : COL.faint, color: wk ? COL.bg : COL.dim });
        for (let j = 0; j < 2; j++) fillR({ x: PN.x + 380, y: PN.y + 96 + j * 28, w: [470, 300][j] * (move > 0 && move < 1 ? clamp(move * 2 - j * 0.5) : 1), h: 14 }, COL.dim, 7, a1 * 0.7);
        // the week filling up
        for (let i = 0; i < 7; i++) {
          const r = { x: PN.x + 50 + i * 126, y: PN.y + 180, w: 110, h: 110 }, did = n > i ? 1 : n === i ? E.back(prog(ph, 0.3, 0.45)) : 0;
          fillR(r, COL.panel, 16, a1); strokeR(r, did > 0 ? OK : COL.faint, 3, 16, a1);
          if (did > 0) { disc(r.x + 55, r.y + 55, 30 * clamp(did, 0, 1.1), OK); mark(r.x + 55, r.y + 55, 28, true, COL.bg, 6, clamp(did)); }
        }
        // the history
        const a2 = E.out(S.B(2, 0.5));
        for (let j = 0; j < 4; j++) {
          const a = a2 * E.out(S.F(2, 0.05 + j * 0.09, 0.4)); if (a <= 0) continue;
          const r = { x: PN.x + 50, y: PN.y + 330 + j * 92, w: PN.w - 100, h: 76 }, bad = j === 2;
          fillR(r, COL.panel, 14, a); strokeR(r, bad ? YEL : COL.line, 2, 14, a);
          disc(r.x + 44, r.y + 38, 18, bad ? YEL : OK, a); mark(r.x + 44, r.y + 38, 17, !bad, COL.bg, 5, a);
          fillR({ x: r.x + 90, y: r.y + 30, w: 150, h: 14 }, COL.ink, 7, a * 0.85); fillR({ x: r.x + 280, y: r.y + 30, w: 220 + 180 * h1(j * 2.9), h: 14 }, COL.dim, 7, a * 0.6);
          fillR({ x: r.x + r.w - 190, y: r.y + 30, w: 150 * (0.4 + 0.6 * h1(j * 5.3)), h: 14 }, bad ? YEL : OK, 7, a * 0.8);
        }
        ctx.restore();
      }
      // after the window is gone: the runs keep landing
      if (close > 0) {
        ctx.save(); ctx.globalAlpha *= close;
        for (let i = 0; i < 8; i++) { const k = n - 8 + i; if (k < 0) continue; const x = 960 + i * 100, born = k === n - 1 ? E.back(prog(ph, 0, 0.3)) : 1; disc(x, 520, 30 * clamp(born, 0, 1.1), OK, 0.35 + 0.65 * i / 7); mark(x, 520, 28, true, COL.bg, 6, 0.35 + 0.65 * i / 7); }
        line(920, 580, 1780, 580, COL.faint, 4); fillR({ x: 1560, y: 760, w: 200, h: 120 }, COL.panel, 16, 0.9); strokeR({ x: 1560, y: 760, w: 200, h: 120 }, COL.faint, 3, 16); line(1590, 800, 1730, 800, COL.faint, 4); mark(1730, 786, 16, false, COL.dim, 4);
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // ============================================================ small drawings
  VIS.rig = (r, S, k) => {                                   // the model pulling its cart
    const m = Math.min(r.h * 0.62, r.w * 0.3), y = r.y + r.h * 0.62, x0 = r.x + r.w * 0.24, cw = m * 1.2, cx = r.x + r.w * 0.58;
    ctx.save(); ctx.globalAlpha *= k;
    line(r.x, y + m * 0.44, r.x + r.w, y + m * 0.44, COL.faint, 4); for (let i = 0; i < 8; i++) fillR({ x: r.x + ((i * r.w / 8 + S.t * 160) % r.w), y: y + m * 0.5, w: m * 0.2, h: 5 }, COL.faint, 2);
    for (const dy of [-0.06, 0.06]) line(x0 + m * 0.3, y + m * dy * 0.5, cx, y + m * dy, HAR, 6);
    for (let j = 0; j < 3; j++) { const x = lerp(x0 + m * 0.3, cx, (j + 1) / 4); disc(x, y, m * 0.11, mix(COL.panel, HAR, 0.4)); ring(x, y, m * 0.11, HAR, 4); glyph(j, x, y, m * 0.13, COL.ink); }
    core(x0, y, m * 0.3, S.t); cart(cx, y - m * 0.22, cw, m * 0.44, -S.t * 3.2);
    for (let j = 0; j < 3; j++) { const bx = cx + m * 0.08 + j * m * 0.37, s = m * 0.3; fillR({ x: bx, y: y - m * 0.22 - s - 6, w: s, h: s }, mix(COL.panel, OK, 0.25), 8); mark(bx + s / 2, y - m * 0.22 - s / 2 - 6, s * 0.4, true, OK, 5); }
    ctx.restore();
  };
  VIS.r_install = (r, S, k) => {                             // a package dropping into a window
    const u = frac(S.t / 3), m = Math.min(r.w, r.h), w = m * 0.86, h = m * 0.6, x = r.x + (r.w - w) / 2, y = r.y + r.h * 0.34;
    ctx.save(); ctx.globalAlpha *= k;
    fillR({ x, y, w, h }, COL.panel, 12); strokeR({ x, y, w, h }, COL.dim, 4, 12); fillR({ x, y, w, h: h * 0.2 }, COL.line, [12, 12, 0, 0]);
    const f = E.io(prog(u, 0.05, 0.5)), by = lerp(r.y + r.h * 0.02, y + h * 0.42, f), s = m * 0.2;
    fillR({ x: r.x + r.w / 2 - s / 2, y: by, w: s, h: s }, HAR, 6, 1 - prog(u, 0.5, 0.6));
    const ok = E.back(prog(u, 0.55, 0.7)); if (ok > 0) { disc(r.x + r.w / 2, y + h * 0.6, m * 0.15 * clamp(ok, 0, 1.1), OK); mark(r.x + r.w / 2, y + h * 0.6, m * 0.14, true, COL.bg, 5, clamp(ok)); }
    ctx.restore();
  };
  VIS.r_plug = (r, S, k) => {                                // one block in, one block out
    const u = frac(S.t / 3.2), m = Math.min(r.w, r.h), w = m * 0.42, h = m * 0.38, y = r.y + r.h * 0.5 - h / 2;
    ctx.save(); ctx.globalAlpha *= k;
    SOCK({ x: r.x + r.w * 0.5 - w * 1.1, y, w, h }, { fill: clamp(E.back(prog(u, 0.05, 0.35)), 0, 1.08), col: OK, on: 1 });
    SOCK({ x: r.x + r.w * 0.5 + w * 0.1, y, w, h }, { fill: 1 - E.in(prog(u, 0.55, 0.85)), col: HAR, on: 1 });
    ctx.restore();
  };
  VIS.r_clock = (r, S, k) => {                               // a clock passing its mark again and again
    const m = Math.min(r.w, r.h), ph = frac(S.t / 1.6), x = r.x + r.w / 2, y = r.y + r.h / 2, R = m * 0.34, mk = -Math.PI / 2 + 0.9;
    ctx.save(); ctx.globalAlpha *= k;
    clockFace(x, y, R, mk + ph * Math.PI * 2, mk, S.t); if (ph < 0.35) ring(x + Math.cos(mk) * R, y + Math.sin(mk) * R, m * 0.04 + m * 0.16 * ph / 0.35, HAR, 5, 1 - ph / 0.35);
    ctx.restore();
  };
})();
