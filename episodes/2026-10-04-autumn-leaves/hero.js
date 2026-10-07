'use strict';
// "树叶为什么会变黄、变红" — everything is drawn from three leaf outlines and the pigment dots inside them:
//   HERO.unmask  green chlorophyll dots drain out of a leaf as the days shorten; the yellow that was always there shows
//   HERO.redden  the leaf stalk is sealed, sugar piles up in the blade and turns into red anthocyanin under the sun
//   VIS.*        falling leaves (title), three weather vignettes (bullets), yellow/red pair (statement), a swaying leaf (outro)
// All curves are schematic (no measured values); pictures are pure functions of time.
(() => {
  const GREEN = '#2F8F3E', GDOT = '#7BE06A', YEL = '#D9A91A', YDOT = '#FFE066', RED = '#B8262B', RDOT = '#FF6257', SUG = '#FFF7DC', BARK = '#7A5535', NIGHT = '#2A3350';

  // ---- leaf outlines in unit coordinates (tip at y = -1, x right, y down)
  const mirror = half => half.concat(half.slice(1, -1).reverse().map(([x, y]) => [-x, y]));
  const bez = (p0, p1, p2, p3, n) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, m = 1 - t; return [m * m * m * p0[0] + 3 * m * m * t * p1[0] + 3 * m * t * t * p2[0] + t * t * t * p3[0], m * m * m * p0[1] + 3 * m * m * t * p1[1] + 3 * m * t * t * p2[1] + t * t * t * p3[1]]; });
  const OVATE = {
    poly: mirror(bez([0, -1], [0.8, -0.62], [0.74, 0.5], [0, 0.8], 24)), base: 0.8, stem: 1.16,
    veins: [[0, -0.92, 0, 0.8]].concat([-0.55, -0.25, 0.05, 0.35].flatMap(y => [[0, y + 0.18, 0.42 - Math.abs(y) * 0.12, y - 0.1], [0, y + 0.18, -0.42 + Math.abs(y) * 0.12, y - 0.1]])),
  };
  const MAPLE = {
    poly: mirror([[0, -1], [0.13, -0.68], [0.28, -0.76], [0.2, -0.3], [0.5, -0.56], [0.56, -0.4], [0.95, -0.5], [0.84, -0.28], [0.92, -0.2], [0.5, 0.1], [0.74, 0.16], [0.66, 0.3], [0.28, 0.3], [0.07, 0.4], [0, 0.4]]), base: 0.4, stem: 1.0,
    veins: [[0, 0.4, 0, -0.92], [0, 0.4, 0.86, -0.44], [0, 0.4, -0.86, -0.44], [0, 0.4, 0.64, 0.18], [0, 0.4, -0.64, 0.18]],
  };
  const GINKGO = (() => {
    const pts = [[0, 0.8]];
    for (let d = -150; d <= -30; d += 3) { const a = d * Math.PI / 180, r = 1.5 * (1 + 0.025 * Math.sin(d * 0.9)) * (1 - 0.3 * Math.exp(-Math.pow((d + 90) / 5, 2))); pts.push([Math.cos(a) * r, 0.8 + Math.sin(a) * r]); }
    return { poly: pts, base: 0.8, stem: 1.25, veins: [-140, -125, -110, -98, -82, -70, -55, -40].map(d => [0, 0.8, Math.cos(d * Math.PI / 180) * 1.3, 0.8 + Math.sin(d * Math.PI / 180) * 1.3]) };
  })();
  const inside = (poly, x, y) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const scatter = (leaf, n, seed) => { const rnd = mulberry(seed), out = []; let guard = 0; while (out.length < n && guard++ < n * 60) { const x = rnd() * 2.6 - 1.3, y = rnd() * 2 - 1.05; if (inside(leaf.poly, x, y) && inside(leaf.poly, x * 1.08, (y - 0.1) * 1.08 + 0.1)) out.push([x, y]); } return out; };
  const along = (pts, q) => { const n = pts.length - 1, k = Math.min(n - 1e-6, clamp(q) * n), i = Math.floor(k), f = k - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
  const outline = leaf => { ctx.beginPath(); leaf.poly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); };
  const dot = (x, y, r, c, a = 1) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; ell(x, y, r, r); ctx.restore(); };

  // Draw a leaf: blade, veins, stalk. inner() runs in unit coordinates clipped to the blade; after() unclipped (for things on the stalk).
  function leaf(kind, cx, cy, s, rot, fill, inner, after) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.strokeStyle = mix(fill, '#000000', 0.35); ctx.lineWidth = 0.045; ctx.beginPath(); ctx.moveTo(0, kind.base - 0.02); ctx.lineTo(0, kind.stem); ctx.stroke();
    outline(kind); ctx.fillStyle = fill; ctx.fill();
    ctx.save(); outline(kind); ctx.clip();
    ctx.strokeStyle = mix(fill, '#000000', 0.28); ctx.lineWidth = 0.02;
    for (const [a, b, c, d] of kind.veins) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); }
    if (inner) inner();
    ctx.restore();
    outline(kind); ctx.strokeStyle = mix(fill, '#ffffff', 0.25); ctx.lineWidth = 0.014; ctx.stroke();
    if (after) after();
    ctx.restore();
  }
  function sun(x, y, r, t, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.fillStyle = rgba(COL.accent2, 0.18); ell(0, 0, r * 1.9, r * 1.9);
    ctx.strokeStyle = COL.accent2; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const th = i / 10 * Math.PI * 2 + t * 0.4, k = 1.35 + 0.12 * Math.sin(t * 3 + i); ctx.beginPath(); ctx.moveTo(Math.cos(th) * r * k, Math.sin(th) * r * k); ctx.lineTo(Math.cos(th) * r * (k + 0.35), Math.sin(th) * r * (k + 0.35)); ctx.stroke(); }
    ctx.fillStyle = COL.accent2; ell(0, 0, r, r); ctx.restore();
  }
  // light streaming from (x0,y0) toward (x1,y1): dashes that run along the beam
  function beams(x0, y0, x1, y1, t, a, n = 5, spread = 150) {
    if (a <= 0) return;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 5;
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) / n * spread;
      for (let j = 0; j < 3; j++) { const q = ((t * 0.5 + j / 3 + i * 0.13) % 1), q2 = Math.min(1, q + 0.12); ctx.strokeStyle = rgba(COL.accent2, a * 0.75 * Math.sin(q * Math.PI)); ctx.beginPath(); ctx.moveTo(x0 + dx * q + nx * off * q, y0 + dy * q + ny * off * q); ctx.lineTo(x0 + dx * q2 + nx * off * q2, y0 + dy * q2 + ny * off * q2); ctx.stroke(); }
    }
    ctx.restore();
  }
  const branch = (x0, x1, y) => { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = BARK; ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x0, y + 8); ctx.quadraticCurveTo((x0 + x1) / 2, y - 10, x1, y + 4); ctx.stroke(); ctx.strokeStyle = mix(BARK, '#000000', 0.3); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x0 + 30, y + 10); ctx.quadraticCurveTo((x0 + x1) / 2, y - 6, x1 - 30, y + 8); ctx.stroke(); ctx.restore(); };
  // a curve y = fn(x) on 0..1, revealed up to x1; returns the head position
  function curve(R, fn, x1, color, lw = 7) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    let hx = R.x, hy = R.y + R.h;
    for (let i = 0; i <= 90; i++) { const x = Math.min(x1, i / 90); hx = R.x + x * R.w; hy = R.y + R.h - fn(x) * R.h; i ? ctx.lineTo(hx, hy) : ctx.moveTo(hx, hy); if (x >= x1) break; }
    ctx.stroke(); ctx.fillStyle = color; ell(hx, hy, lw * 1.5, lw * 1.5); ctx.restore();
    return [hx, hy];
  }
  const axes = R => { line(R.x, R.y + R.h, R.x + R.w, R.y + R.h, COL.faint, 3); line(R.x, R.y, R.x, R.y + R.h, COL.faint, 3); };

  // ============================================================ HERO.unmask — yellow was there all along
  const S1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'unmask');
  if (S1) {
    const gd = scatter(OVATE, 230, 11), yd = scatter(OVATE, 110, 23);
    const CX = 540, CY = 500, SZ = 320, ROT = 0.1;
    HERO.unmask = S => {
      const u = S.u, T2 = S.beat(2) - S.t0, T3 = S.beat(3) - S.t0, enter = E.out(prog(u, 0, 0.8));
      const g = 1 - E.io(prog(u, T2 + 1.2, T3 + 1.0));                    // how green the blade still is
      const season = E.io(prog(u, T2 + 0.2, T2 + (T3 - T2) * 0.55));      // summer 0 -> autumn 1
      ctx.save(); ctx.globalAlpha *= enter;
      branch(140, 900, 884);
      const lit = E.out(S.B(0, 0.8, 0.3)) * (1 - 0.75 * season);
      sun(205, 250, 46, S.t, 0.35 + 0.65 * lit);
      beams(250, 290, 470, 430, S.t, lit);
      const yellowDots = a => yd.forEach(([x, y], i) => dot(x, y, 0.024, YDOT, a * (0.7 + 0.3 * Math.sin(S.t * 2 + i))));
      leaf(OVATE, CX, CY, SZ, ROT, mix(YEL, GREEN, g), () => {
        yellowDots(1 - g);
        gd.forEach(([x, y], i) => {
          const td = T2 + 1.0 + h1(i * 1.37) * (T3 + 0.4 - T2 - 1.0), q = prog(u, td, td + 1.5);
          if (q <= 0) return dot(x + Math.sin(S.t * 1.7 + i) * 0.006, y, 0.028, GDOT, 0.95);
          const [px, py] = along([[x, y], [0, lerp(y, 0.8, 0.5)], [0, 0.8]], E.in(q)); dot(px, py, 0.026, GDOT, 1 - q * 0.6);
        });
      }, () => {
        // chlorophyll's nutrients leaving through the stalk; in summer, sugar goes the same way
        for (let i = 0; i < 6; i++) { const q = (S.t * 0.45 + i / 6) % 1; dot(0, lerp(0.8, 1.16, q), 0.022, season > 0.05 && g > 0.02 ? GDOT : SUG, Math.sin(q * Math.PI) * (season > 0.05 ? (g > 0.02 ? 1 : 0) : lit)); }
      });
      // the lens: look under the green and the yellow pigment is already there
      const la = E.out(S.B(1, 0.5, 0.4)) * (1 - S.B(2, 0.5, 0.5));
      if (la > 0) {
        const lx = 590 + Math.sin(S.t * 0.7) * 50, ly = 430 + Math.cos(S.t * 0.55) * 40, lr = 125;
        ctx.save(); ctx.globalAlpha *= la;
        ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.clip(); leaf(OVATE, CX, CY, SZ, ROT, YEL, () => yellowDots(1)); ctx.restore();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.stroke();
        ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(lx + lr * 0.72, ly + lr * 0.72); ctx.lineTo(lx + lr * 1.25, ly + lr * 1.25); ctx.stroke();
        pill('类胡萝卜素', lx + lr + 22, ly - lr * 0.55, { size: 26, weight: 800, bg: YDOT, color: '#1a1400', h: 44, rad: 8 });
        ctx.restore();
      }
      const ca = E.out(S.B(0, 0.5, 0.9)) * g;
      if (ca > 0) { line(250, 600, 330, 570, COL.ink, 2, ca * 0.7); pill('叶绿素', 122, 600, { size: 26, weight: 800, bg: GDOT, color: '#06210a', h: 44, rad: 8, alpha: ca }); }
      const ra = E.out(S.B(2, 0.5, 2.0)) * (1 - S.B(3, 0.5, 1.5));
      if (ra > 0) pill('养分回收', 640, 820, { size: 24, weight: 700, border: GDOT, color: GDOT, h: 40, rad: 8, alpha: ra });
      ctx.restore();

      // ---- right, top: the day getting shorter
      const D = { x: 1050, y: 170, w: 720, h: 300 }, da = E.out(S.B(0, 0.7, 0.5));
      if (da > 0) {
        ctx.save(); ctx.globalAlpha *= da;
        fillR(D, COL.panel, 14); strokeR(D, season > 0 && season < 1 ? COL.accent2 : COL.line, 2, 14);
        const hz = D.y + 205, ax = D.x + D.w / 2, k = lerp(1, 0.58, season), rx = 285 * k, ry = 165 * k;
        ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, hz - D.y); ctx.clip();
        ctx.strokeStyle = rgba(COL.accent2, 0.2); ctx.lineWidth = 3; ctx.setLineDash([8, 10]); ctx.beginPath(); ctx.ellipse(ax, hz, 285, 165, 0, Math.PI, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = COL.accent2; ctx.setLineDash([]); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(ax, hz, rx, ry, 0, Math.PI, Math.PI * 2); ctx.stroke();
        const th = Math.PI + ((S.t * 0.22) % 1) * Math.PI; sun(ax + Math.cos(th) * rx, hz + Math.sin(th) * ry, 20, S.t);
        ctx.restore();
        line(D.x + 30, hz, D.x + D.w - 30, hz, COL.dim, 3);
        const bw = D.w - 80, dw = bw * lerp(0.62, 0.44, season), by = hz + 34;
        fillR({ x: D.x + 40, y: by, w: bw, h: 30 }, NIGHT, 8); fillR({ x: D.x + 40, y: by, w: dw, h: 30 }, COL.accent2, 8);
        txt('白天', D.x + 54, by + 23, { size: 22, weight: 800, color: '#1a1400' }); txt('黑夜', D.x + 26 + bw, by + 23, { size: 22, weight: 700, color: COL.dim, align: 'right' });
        pill(season < 0.5 ? '夏' : '秋', D.x + 24, D.y + 22, { size: 28, weight: 900, bg: season < 0.5 ? GDOT : COL.hot, color: '#111', h: 48, rad: 10 });
        ctx.restore();
      }
      // ---- right, bottom: how much of each pigment is in the leaf (schematic)
      const C = { x: 1090, y: 560, w: 640, h: 300 }, cb = E.out(S.B(0, 0.7, 0.9));
      if (cb > 0) {
        ctx.save(); ctx.globalAlpha *= cb;
        axes(C);
        const x1 = 0.34 * prog(u, 1.2, T2 + 0.6) + 0.66 * prog(u, T2 + 0.6, T3 + 1.4);
        const fg = x => 0.9 * (1 - E.io(prog(x, 0.4, 0.95)) * 0.96), fy = x => 0.36 - 0.04 * x;
        const ya = E.out(S.B(1, 0.6, 0.3));
        if (ya > 0) { ctx.save(); ctx.globalAlpha *= ya; const [hx, hy] = curve(C, fy, x1, YDOT); if (x1 < 0.8) txt('类胡萝卜素', hx + 22, hy + 9, { size: 24, weight: 700, color: YDOT }); ctx.restore(); }
        const [gx, gy] = curve(C, fg, x1, GDOT);
        if (x1 < 0.8) txt('叶绿素', gx + 22, gy + 9, { size: 24, weight: 700, color: GDOT });
        txt('夏', C.x + 6, C.y + C.h + 40, { size: 24, color: COL.dim, weight: 700 }); txt('秋', C.x + C.w - 6, C.y + C.h + 40, { size: 24, color: COL.dim, weight: 700, align: 'right' });
        const fa = E.back(S.B(3, 0.5, 1.4));
        if (fa > 0) { ctx.save(); ctx.translate(C.x + C.w * 0.62, C.y + C.h * (1 - 0.34) - 60); ctx.scale(fa, fa); pill('一直都在', 0, 0, { size: 34, weight: 900, bg: YDOT, color: '#1a1400', align: 'center', h: 58, rad: 10 }); ctx.restore(); }
        ctx.restore();
      }
    };
  }

  // ============================================================ HERO.redden — red is made in autumn
  const S2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'redden');
  if (S2) {
    const M = 80, home = scatter(MAPLE, M, 5), gk = scatter(GINKGO, 34, 9);
    const c = i => TL.cues[S2.cues[i]], rel = i => c(i).t0 - S2.t0;
    const TB = rel(1) + c(1).dur * 0.3, T2 = rel(2), T3 = rel(3), ACC = T2 + c(2).dur * 0.4;
    const appear = i => TB + 0.3 + (i / M) * (ACC - TB - 0.3);
    const redAt = i => Math.max(appear(i) + 0.5, T2 + 0.3 + h1(i * 3.31) * (c(2).dur + 0.6));
    const sugar = u => { let n = 0; for (let i = 0; i < M; i++) n += prog(u, appear(i), appear(i) + 0.4); return n / M; };
    const redness = u => { let n = 0; for (let i = 0; i < M; i++) n += prog(u, redAt(i), redAt(i) + 0.7); return n / M; };
    const CX = 540, CY = 548, SZ = 318, ROT = -0.06, START = '#A9A232';
    HERO.redden = S => {
      const u = S.u, enter = E.out(prog(u, 0, 0.8)), rf = redness(u), sealed = E.out(prog(u, TB, TB + 0.5));
      ctx.save(); ctx.globalAlpha *= enter;
      branch(140, 900, 878);
      const lit = E.out(S.B(2, 0.6, 0));
      sun(205, 250, 46, S.t, 0.35 + 0.65 * lit);
      beams(250, 290, 440, 420, S.t, lit, 6, 220);
      leaf(MAPLE, CX, CY, SZ, ROT, mix(START, RED, rf), () => {
        for (let i = 0; i < M; i++) {
          const a = E.out(prog(u, appear(i), appear(i) + 0.4)), r = prog(u, redAt(i), redAt(i) + 0.7), pop = 1 + 0.6 * Math.sin(clamp(r) * Math.PI);
          dot(home[i][0], home[i][1] + Math.sin(S.t * 2 + i) * 0.006, 0.03 * pop, mix(SUG, RDOT, r), a);
        }
      }, () => {
        // sugar leaving through the stalk until the seal forms
        for (let i = 0; i < 12; i++) {
          const q = (S.t * 0.4 + i / 12) % 1, h = home[i * 5], p = along([h, [0, 0.4], [0, 1.0]], q);
          dot(p[0], p[1], 0.026, SUG, Math.sin(q * Math.PI) * (1 - sealed) * (q > 0.45 ? 1 : 0.9));
        }
        if (sealed > 0) { ctx.strokeStyle = COL.hot; ctx.lineWidth = 0.05; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-0.11 * sealed, 0.88); ctx.lineTo(0.11 * sealed, 0.88); ctx.stroke(); }
      });
      if (sealed > 0) pill('隔离带', CX + 60, CY + SZ * 0.88 + 8, { size: 26, weight: 800, bg: COL.hot, color: '#1a0a00', h: 44, rad: 8, alpha: sealed * (1 - S.B(3, 0.5, 0.2)) });
      const ma = E.out(S.B(3, 0.5, 0.2));
      if (ma > 0) pill('枫叶', 770, 250, { size: 34, weight: 900, bg: RDOT, color: '#1a0000', h: 58, rad: 10, alpha: ma });
      ctx.restore();

      // ---- right: sugar piles up, then red pigment follows (schematic, read from the dots on the left)
      const ch = E.out(S.B(0, 0.7, 0.4)) * (1 - S.B(3, 0.5, 0));
      if (ch > 0) {
        const C = { x: 1100, y: 250, w: 620, h: 500 }, x1 = prog(u, 0.6, T3 + 0.3), U = x => 0.6 + x * (T3 - 0.3);
        ctx.save(); ctx.globalAlpha *= ch;
        axes(C); arrow(C.x + C.w - 150, C.y + C.h + 40, C.x + C.w, C.y + C.h + 40, COL.dim, 2, 1, 10); txt('时间', C.x + C.w - 164, C.y + C.h + 48, { size: 22, color: COL.dim, align: 'right' });
        const xb = C.x + (TB - 0.6) / (T3 - 0.3) * C.w;
        if (sealed > 0) { line(xb, C.y, xb, C.y + C.h, COL.hot, 3, sealed, [8, 8]); pill('封口', xb, C.y - 28, { size: 24, weight: 800, bg: COL.hot, color: '#1a0a00', align: 'center', h: 40, rad: 8, alpha: sealed }); }
        const [sx, sy] = curve(C, x => 0.06 + 0.82 * sugar(U(x)), x1, SUG);
        txt('叶里的糖', sx - 14, sy - 26, { size: 26, weight: 800, color: SUG, align: 'right' });
        if (u > T2) { const [rx, ry] = curve(C, x => 0.02 + 0.9 * redness(U(x)), x1, RDOT, 9); txt('花青素', rx - 40, ry + 12, { size: 30, weight: 900, color: RDOT, align: 'right', alpha: E.out(S.B(2, 0.5, 0.5)) }); }
        ctx.restore();
      }
      // ---- last line: ginkgo has the sugar but makes no anthocyanin, so it only goes yellow
      const ga = E.out5(S.F(3, 0.32, 0.8));
      if (ga > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(ga * 1.5); ctx.translate((1 - ga) * 80, 0);
        leaf(GINKGO, 1380, 500, 270, 0.05 + Math.sin(S.t * 1.1) * 0.03, '#E4B21E', () => gk.forEach(([x, y], i) => dot(x, y, 0.032, SUG, 0.75 + 0.25 * Math.sin(S.t * 2 + i))));
        pill('银杏', 1215, 150, { size: 34, weight: 900, bg: YDOT, color: '#1a1400', h: 58, rad: 10 });
        const na = E.out(S.F(3, 0.5, 0.6));
        ctx.globalAlpha *= na; txt('花青素', 1420, 192, { size: 32, weight: 800, color: RDOT, align: 'center' }); line(1360, 181, 1480, 181, COL.ink, 5);
        ctx.restore();
      }
    };
  }

  // ============================================================ VIS — small animated drawings for template slots
  const TINT = ['#E9B824', '#D8402F', '#F08A2B', '#C9A21A', '#B8262B', '#7FB23A'];
  // title backdrop: leaves drifting down
  VIS.fall = (r, S, k) => {
    for (let i = 0; i < 30; i++) {
      const sp = 0.035 + 0.035 * h1(i * 5.1), y = ((h1(i * 2.7) + S.t * sp) % 1) * (r.h + 240) - 120, x = r.x + h1(i * 1.3) * r.w + Math.sin(S.t * 0.7 + i) * 60;
      leaf(i % 3 ? MAPLE : OVATE, x, r.y + y, 30 + 46 * h1(i * 7.7), S.t * (0.3 + 0.5 * h1(i * 9.1)) * (i % 2 ? 1 : -1) + i, TINT[i % TINT.length]);
    }
  };
  // one maple leaf in a slot with a few sugar dots; returns its centre and size
  const mini = scatter(MAPLE, 26, 41);
  function slotLeaf(r, S, fill, dots, dotCol) {
    const cx = r.x + r.w * 0.5, cy = r.y + r.h * 0.6, s = Math.min(r.w, r.h) * 0.36;
    leaf(MAPLE, cx, cy, s, Math.sin(S.t * 0.9) * 0.04, fill, () => mini.slice(0, dots).forEach(([x, y], i) => dot(x, y, 0.045, typeof dotCol === 'function' ? dotCol(i) : dotCol, 1)));
    return { cx, cy, s };
  }
  // sunny day: light pours in, sugar dots pop up one after another
  VIS.sunny = (r, S, k) => {
    const u = (S.t % 4) / 4;
    ctx.globalAlpha *= k;
    sun(r.x + r.w * 0.16, r.y + r.h * 0.16, r.w * 0.075, S.t);
    beams(r.x + r.w * 0.22, r.y + r.h * 0.22, r.x + r.w * 0.45, r.y + r.h * 0.48, S.t, 1, 5, r.w * 0.4);
    slotLeaf(r, S, mix('#A9A232', RED, 0.25 + 0.5 * u), Math.round(4 + 22 * Math.min(1, u * 1.3)), SUG);
  };
  // cool night: the stalk is nearly shut, the sugar stays in and goes red
  VIS.cool = (r, S, k) => {
    const u = (S.t % 4) / 4;
    ctx.globalAlpha *= k;
    const mx = r.x + r.w * 0.82, my = r.y + r.h * 0.16, mr = r.w * 0.07;
    ctx.fillStyle = '#DCE6FF'; ell(mx, my, mr, mr); ctx.fillStyle = COL.bg; ell(mx + mr * 0.45, my - mr * 0.2, mr * 0.9, mr * 0.9);
    for (let i = 0; i < 9; i++) dot(r.x + h1(i * 3.3) * r.w, r.y + h1(i * 5.7) * r.h * 0.3, 3, '#DCE6FF', 0.4 + 0.6 * Math.abs(Math.sin(S.t * 1.5 + i)));
    const L = slotLeaf(r, S, mix('#A9A232', RED, 0.55 + 0.4 * u), 26, i => mix(SUG, RDOT, clamp(u * 1.6 - i / 26 * 0.6)));
    const by = L.cy + L.s * 0.9; line(L.cx - L.s * 0.16, by, L.cx + L.s * 0.16, by, COL.hot, 8);
    // thermometer, low but above the freezing mark
    const tx = r.x + r.w * 0.13, t0 = r.y + r.h * 0.42, th = r.h * 0.4, lvl = 0.3 + 0.03 * Math.sin(S.t * 2);
    fillR({ x: tx - 9, y: t0, w: 18, h: th }, COL.line, 9); fillR({ x: tx - 9, y: t0 + th * (1 - lvl), w: 18, h: th * lvl }, COL.blue, 9); ctx.fillStyle = COL.blue; ell(tx, t0 + th + 8, 20, 20);
    line(tx + 16, t0 + th * 0.86, tx + 40, t0 + th * 0.86, COL.dim, 3); txt('0℃', tx + 48, t0 + th * 0.86 + 8, { size: 22, color: COL.dim, fam: F.mono });
  };
  // grey, wet weather: little sugar, a dull leaf
  VIS.rain = (r, S, k) => {
    ctx.globalAlpha *= k;
    for (let i = 0; i < 26; i++) { const x = r.x + h1(i * 2.1) * r.w, q = (S.t * (0.8 + 0.5 * h1(i * 4.3)) + h1(i * 6.1)) % 1, y = r.y + r.h * 0.2 + q * r.h * 0.8; line(x, y, x - 8, y + 30, COL.blue, 3, 0.55 * Math.sin(q * Math.PI)); }
    slotLeaf(r, S, '#9C8A3C', 5, SUG);
    ctx.fillStyle = '#56607A';
    for (const [dx, dy, rr2] of [[0.3, 0.14, 0.12], [0.45, 0.1, 0.15], [0.62, 0.13, 0.13], [0.74, 0.17, 0.09], [0.2, 0.18, 0.08]]) ell(r.x + r.w * dx + Math.sin(S.t * 0.4) * 10, r.y + r.h * dy, r.w * rr2, r.w * rr2 * 0.62);
  };
  // statement: left leaf loses its green (yellow shows), right leaf's sugar dots turn red
  const pairG = scatter(OVATE, 70, 77);
  VIS.pair = (r, S, k) => {
    const u = clamp((S.t - S.t0 - 0.4) / Math.max(2, S.dur - 1.6)), s = r.h * 0.38, cy = r.y + r.h * 0.5;
    ctx.globalAlpha *= k;
    const g = 1 - E.io(prog(u, 0.05, 0.6));
    leaf(OVATE, r.x + r.w * 0.33, cy - s * 0.1, s, -0.12, mix(YEL, GREEN, g), () => pairG.forEach(([x, y], i) => dot(x, y, 0.04, mix(YDOT, GDOT, g), 0.9)));
    leaf(MAPLE, r.x + r.w * 0.67, cy + s * 0.25, s, 0.1, mix('#A9A232', RED, E.io(prog(u, 0.25, 0.9))), () => mini.forEach(([x, y], i) => dot(x, y, 0.045, mix(SUG, RDOT, prog(u, 0.2 + i / 26 * 0.5, 0.35 + i / 26 * 0.5)), 1)));
  };
  // outro: a red leaf on its twig, two more drifting down
  VIS.sway = (r, S, k) => {
    ctx.globalAlpha *= k;
    leaf(MAPLE, r.x + r.w * 0.5, r.y + r.h * 0.5, r.h * 0.4, Math.sin(S.t * 1.2) * 0.1, RED, () => mini.forEach(([x, y]) => dot(x, y, 0.04, RDOT, 0.9)));
    for (let i = 0; i < 3; i++) { const q = (S.t * 0.12 + i / 3) % 1; leaf(i % 2 ? OVATE : MAPLE, r.x + r.w * (0.12 + 0.76 * h1(i * 3.7)) + Math.sin(S.t + i) * 30, r.y + q * r.h, 34, S.t * 0.8 + i * 2, TINT[i]); }
  };
})();
