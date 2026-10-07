'use strict';
// "Gemini 4 Argon 发布了，但你用不了" — four hero scenes and six small drawings:
//   HERO.hunt   a code base as a map of files. A beam reads it and flags suspects, a probe tries each one (only one is real),
//               a patch closes it and the test turns green; then the loop runs by itself. Right: the three stations and a zoom.
//   HERO.race   the same first two steps serve the defender and the attacker. Below: a wall of doors — handed out at the same
//               time, some doors are reached before their patch lands; with a head start, every door is sealed first.
//   HERO.gates  one channel, three gates: defenders → paying customers → everyone. Only the first is open.
//   HERO.specs  the other numbers, one at a time on the full stage, each leaving a chip in the dock.
//   VIS.g_refuse / g_inject / g_stop / g_box   the four safeguards (cards);  VIS.doors (statement);  VIS.codemap (outro)
// Everything is a pure function of time; all layouts are fixed at load. The pictures are schematic, not measured data.
(() => {
  const YEL = COL.sun, RED = COL.hot, GRN = COL.accent2, DEF = COL.blue, RUST = '#F0A35E';
  const frac = x => x - Math.floor(x), bell = k => Math.sin(Math.PI * clamp(k));
  const tag = (s, x, y, a, o = {}) => pill(s, x, y, Object.assign({ size: 26, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 46, rad: 8, alpha: a }, o));
  const ring = (x, y, r, color, lw, a = 1, from = 0, to = Math.PI * 2) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, from, to); ctx.stroke(); ctx.restore(); };
  const disc = (x, y, r, color, a = 1) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ell(x, y, r, r); ctx.restore(); };
  const mark = (x, y, s, ok, color, lw = 6, a = 1) => {       // a check or a cross
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - s * 0.5, y); ctx.lineTo(x - s * 0.12, y + s * 0.38); ctx.lineTo(x + s * 0.55, y - s * 0.4); }
    else { ctx.moveTo(x - s * 0.4, y - s * 0.4); ctx.lineTo(x + s * 0.4, y + s * 0.4); ctx.moveTo(x + s * 0.4, y - s * 0.4); ctx.lineTo(x - s * 0.4, y + s * 0.4); }
    ctx.stroke(); ctx.restore();
  };
  const person = (x, y, s, color, a = 1) => {                 // feet at y
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ell(x, y - s * 0.78, s * 0.2, s * 0.2);
    ctx.beginPath(); ctx.roundRect(x - s * 0.3, y - s * 0.54, s * 0.6, s * 0.54, [s * 0.28, s * 0.28, s * 0.06, s * 0.06]); ctx.fill(); ctx.restore();
  };
  const shield = (x, y, s, color, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(x - s * 0.5, y - s * 0.52); ctx.lineTo(x + s * 0.5, y - s * 0.52); ctx.lineTo(x + s * 0.5, y);
    ctx.quadraticCurveTo(x + s * 0.44, y + s * 0.46, x, y + s * 0.62); ctx.quadraticCurveTo(x - s * 0.44, y + s * 0.46, x - s * 0.5, y); ctx.closePath(); ctx.fill(); ctx.restore();
  };
  const lock = (x, y, s, color, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a; ring(x, y - s * 0.3, s * 0.28, color, s * 0.14, 1, Math.PI, Math.PI * 2);
    fillR({ x: x - s * 0.45, y: y - s * 0.3, w: s * 0.9, h: s * 0.7 }, color, s * 0.12); ctx.restore();
  };

  // ------------------------------------------------------------ the code map
  const COLS = 26, ROWS = 14, NC = COLS * ROWS;
  const SUS = [[3, 2], [7, 9], [10, 4], [12, 11], [17, 2], [19, 8], [22, 5], [23, 11], [14, 6]].map(([c, r]) => ({ c, r, i: r * COLS + c }));   // the last one is real
  const EXTRA = [[2, 7], [20, 3], [8, 1], [16, 10], [5, 12], [24, 8], [11, 8], [18, 12], [6, 5], [13, 2], [21, 10], [1, 3]].map(([c, r]) => ({ c, r, i: r * COLS + c }));
  // o: { t, appear 0–1, beam 0–1 | null, state: array of [color, k] per cell (sparse) }
  function drawMap(r, o) {
    const cw = r.w / COLS, ch = r.h / ROWS, st = o.state || [], ap = o.appear ?? 1;
    fillR(r, mix(COL.bg, COL.panel, 0.8), 18);
    ctx.save(); rr(r, 18); ctx.clip();
    for (let i = 0; i < NC; i++) {
      const c = i % COLS, rw = (i / COLS) | 0, x = r.x + c * cw, y = r.y + rw * ch;
      const ka = clamp(ap * 1.7 - (c + rw) / (COLS + ROWS) * 0.7); if (ka <= 0) continue;
      let b = 0.16 + 0.2 * h1(i * 3.1);
      if (o.beam != null) b += 0.7 * Math.max(0, 1 - Math.abs((c + 0.5) / COLS - o.beam) * 9);
      const s = st[i], n = 2 + ((h1(i * 7.7) * 2) | 0), lh = (ch - 14) / 3.2;
      if (s && s[1] > 0.02) { fillR({ x: x + 3, y: y + 3, w: cw - 6, h: ch - 6 }, s[0], 7, 0.2 * s[1]); strokeR({ x: x + 3, y: y + 3, w: cw - 6, h: ch - 6 }, s[0], 2.5, 7, s[1]); }
      const col = s && s[1] > 0.02 ? mix(COL.dim, s[0], s[1]) : COL.dim, al = s && s[1] > 0.02 ? lerp(b, 1, s[1]) : Math.min(1, b);
      for (let j = 0; j < n; j++) fillR({ x: x + 8 + (j ? 8 * ((h1(i + j * 5) * 2) | 0) : 0), y: y + 9 + j * lh, w: (0.3 + 0.55 * h1(i * 13 + j)) * (cw - 18), h: Math.max(3, lh * 0.34) }, col, 2, al * ka);
    }
    if (o.beam != null) {
      const bx0 = r.x + o.beam * r.w, g = ctx.createLinearGradient(bx0 - 90, 0, bx0 + 8, 0);
      g.addColorStop(0, rgba(COL.accent, 0)); g.addColorStop(1, rgba(COL.accent, 0.32));
      ctx.fillStyle = g; ctx.fillRect(bx0 - 90, r.y, 98, r.h); fillR({ x: bx0 + 4, y: r.y, w: 4, h: r.h }, COL.ink, 0, 0.9);
    }
    ctx.restore();
    strokeR(r, COL.line, 2, 18);
  }

  // ============================================================ HERO.hunt
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'hunt')) {
    const M = { x: 100, y: 150, w: 1060, h: 750 }, cw = M.w / COLS, ch = M.h / ROWS;
    const P = { x: 1250, y: 610, w: 570, h: 290 };
    const cx = o => M.x + (o.c + 0.5) * cw, cy = o => M.y + (o.r + 0.5) * ch, TRUE = SUS[8];
    const ST = [{ y: 235, name: '发现', col: YEL }, { y: 370, name: '验证', col: RED }, { y: 505, name: '修补', col: GRN }], SX = 1322;
    const glyph = (k, x, y, color) => {
      ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.lineCap = 'round';
      if (k === 0) { ctx.beginPath(); ctx.arc(x - 4, y - 4, 15, 0, 7); ctx.moveTo(x + 8, y + 8); ctx.lineTo(x + 20, y + 20); ctx.stroke(); }
      else if (k === 1) { ctx.beginPath(); ctx.arc(x, y, 16, 0, 7); ctx.moveTo(x - 25, y); ctx.lineTo(x - 9, y); ctx.moveTo(x + 9, y); ctx.lineTo(x + 25, y); ctx.moveTo(x, y - 25); ctx.lineTo(x, y - 9); ctx.moveTo(x, y + 9); ctx.lineTo(x, y + 25); ctx.stroke(); }
      else { ctx.translate(x, y); ctx.rotate(-0.6); ctx.lineWidth = 5; ctx.beginPath(); ctx.roundRect(-24, -10, 48, 20, 9); ctx.stroke(); ctx.fillStyle = color; ctx.fillRect(-8, -10, 16, 20); }
      ctx.restore();
    };
    HERO.hunt = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur;
      const tf = k => c(1) + d(1) * (0.1 + 0.85 * ((k % 2) + (SUS[k].c + 0.5) / COLS) / 2);       // flagged as the beam passes (two passes)
      const tv = k => c(2) + d(2) * (0.34 + 0.44 * k / 8), tHit = tv(8), tFix = c(3) + 0.8 * d(3);
      const te = j => c(4) + d(4) * (0.02 + 0.86 * j / EXTRA.length);
      // --- cell states
      const state = [];
      for (let k = 0; k < 9; k++) {
        const y = E.out(prog(u, tf(k), tf(k) + 0.3));
        if (k < 8) state[SUS[k].i] = [YEL, y * (1 - prog(u, tv(k), tv(k) + 0.45))];
        else state[TRUE.i] = u < tHit ? [YEL, y] : u < tFix ? [RED, 1] : [GRN, 1];
      }
      EXTRA.forEach((e, j) => { const q = u - te(j); if (q > 0) state[e.i] = q < 0.35 ? [YEL, E.out(q / 0.2)] : q < 0.8 ? [RED, 1] : [GRN, lerp(1, 0.6, prog(q, 0.8, 2.4))]; });
      let beam = null;
      if (u < c(1)) beam = prog(u, 0.5, c(1) - 0.1);
      else if (u < c(1) + 0.95 * d(1)) beam = frac(2 * prog(u, c(1) + 0.1 * d(1), c(1) + 0.95 * d(1)));
      else if (u >= c(4) && u < c(5)) beam = frac((u - c(4)) * 0.55);
      if (beam != null && (beam <= 0.005 || beam >= 0.995)) beam = null;
      drawMap(M, { t: S.t, appear: E.out(prog(u, 0, 1.3)), beam, state });

      // --- bursts and labels on the map
      const burst = (o, t0, col) => { const q = (u - t0) / 0.8; if (q > 0 && q < 1) ring(cx(o), cy(o), 30 + 150 * E.out(q), col, 6, 1 - q); };
      burst(TRUE, tHit, RED); burst(TRUE, tFix, GRN);
      EXTRA.forEach((e, j) => burst(e, te(j) + 0.8, GRN));
      // the probe: goes from suspect to suspect and pokes each one
      if (u > c(2) + 0.2 && u < tHit + 0.9) {
        let k = 0; while (k < 8 && u >= tv(k)) k++;
        const from = k ? SUS[k - 1] : { c: 0, r: 0 }, t0 = k ? tv(k - 1) : c(2) + 0.2, m = E.io(prog(u, t0 + (tv(k) - t0) * 0.25, tv(k)));
        const px = lerp(cx(from), cx(SUS[k]), u >= tv(8) ? 1 : m), py = lerp(cy(from), cy(SUS[k]), u >= tv(8) ? 1 : m), a = prog(u, c(2) + 0.2, c(2) + 0.6) * (1 - prog(u, tHit + 0.4, tHit + 0.9));
        ring(px, py, 34, COL.ink, 4, a); for (let q = 0; q < 4; q++) { const an = q * Math.PI / 2 + u * 1.5; line(px + Math.cos(an) * 40, py + Math.sin(an) * 40, px + Math.cos(an) * 54, py + Math.sin(an) * 54, COL.ink, 4, a); }
        for (let j = 0; j < 8; j++) { const q = (u - tv(j)) / 0.5; if (q > 0 && q < 1) { ring(cx(SUS[j]), cy(SUS[j]), 20 + 50 * q, COL.dim, 3, 1 - q); mark(cx(SUS[j]), cy(SUS[j]), 22, false, COL.dim, 4, 1 - q); } }
      }
      const aSus = E.out(prog(u, tf(0) + 0.1, tf(0) + 0.5)) * (1 - prog(u, c(2) + 0.2, c(2) + 0.7));
      if (aSus > 0) tag('可疑', cx(SUS[0]), cy(SUS[0]) - 52, aSus, { bg: YEL });
      const aHit = E.back(prog(u, tHit + 0.05, tHit + 0.45)) * (1 - prog(u, tFix - 0.3, tFix)), aFix = E.back(prog(u, tFix, tFix + 0.4)) * (1 - prog(u, c(4) - 0.3, c(4) + 0.3));
      if (aHit > 0) tag('真漏洞', cx(TRUE), cy(TRUE) - 92, clamp(aHit), { bg: RED, color: COL.ink });
      if (aFix > 0) tag('已修补', cx(TRUE), cy(TRUE) - 64, clamp(aFix), { bg: GRN });
      const aAuto = E.back(S.B(4, 0.5, 0.5)) * (1 - S.B(5, 0.4));
      if (aAuto > 0) tag('全程自主', M.x + M.w / 2, M.y + M.h - 50, clamp(aAuto), { size: 32, h: 58, bg: COL.accent });

      // --- right: the three stations
      const lit = [E.out(S.B(1, 0.5)), E.out(S.B(2, 0.5)), E.out(S.B(3, 0.5))];
      const loopA = E.out(S.B(4, 0.6)), lp = u >= c(4) && u < c(5) ? Math.floor((u - c(4)) / 0.45) % 3 : -1;
      ST.forEach((s, k) => {
        const a = 0.3 + 0.7 * lit[k], hot = lp === k ? 1 : 0;
        if (k < 2) arrow(SX, s.y + 52, SX, ST[k + 1].y - 54, COL.dim, 4, 0.3 + 0.6 * lit[k + 1], 14);
        disc(SX, s.y, 46, mix(COL.panel, s.col, 0.16 + 0.3 * hot), a); ring(SX, s.y, 46, s.col, 4 + 3 * hot, a);
        ctx.save(); ctx.globalAlpha *= a; glyph(k, SX, s.y, lit[k] > 0.5 ? s.col : COL.dim); ctx.restore();
        txt(s.name, SX + 70, s.y + 13, { size: 36, weight: 800, color: lit[k] > 0.5 ? COL.ink : COL.dim, alpha: a });
      });
      if (loopA > 0) {                                        // back to the top: it is a loop
        ctx.save(); ctx.globalAlpha *= loopA; ctx.strokeStyle = COL.accent; ctx.lineWidth = 4; ctx.setLineDash([10, 9]); ctx.lineDashOffset = -u * 40;
        ctx.beginPath(); ctx.moveTo(SX - 50, ST[2].y); ctx.bezierCurveTo(SX - 120, ST[2].y - 40, SX - 120, ST[0].y + 40, SX - 52, ST[0].y + 6); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.globalAlpha *= loopA; ctx.fillStyle = COL.accent; tri(SX - 50, ST[0].y + 4, SX - 74, ST[0].y + 2, SX - 60, ST[0].y + 26); ctx.restore();
      }
      // dots beside the stations: nine suspects, one real, one fixed
      for (let k = 0; k < 9; k++) {
        const x = 1510 + k * 34, f = E.back(prog(u, tf(k), tf(k) + 0.3));
        if (f > 0) disc(x, ST[0].y, 11 * clamp(f, 0, 1.2), YEL, 0.95);
        const v = prog(u, tv(k), tv(k) + 0.3);
        if (v > 0) { if (k < 8) ring(x, ST[1].y, 10, COL.faint, 3, v); else disc(x, ST[1].y, 12 * E.back(v), RED); }
      }
      const fx = E.back(prog(u, tFix, tFix + 0.4)); if (fx > 0) disc(1510 + 8 * 34, ST[2].y, 12 * fx, GRN);
      EXTRA.forEach((e, j) => { const q = E.back(prog(u, te(j) + 0.8, te(j) + 1.1)); if (q > 0) disc(1510 + (7 - j % 8) * 34, ST[2].y + (j >= 8 ? 30 : 0), 9 * q, GRN, 0.9); });

      // --- right, below: a zoom into the real one, then the benchmark
      const pre = E.out(prog(u, 0.8, 1.6)) * (1 - S.B(3, 0.4));
      if (pre > 0) {                                          // before the patch: the lines it is reading right now, scrolling by
        ctx.save(); ctx.globalAlpha *= pre;
        fillR(P, mix(COL.bg, COL.panel, 0.9), 16); strokeR(P, COL.line, 2, 16);
        ctx.save(); rr(P, 16); ctx.clip();
        const off = u * 46, j0 = Math.floor(off / 33);
        for (let j = j0; j < j0 + 10; j++) {
          const y = P.y + 20 + j * 33 - off, here = Math.abs(y - (P.y + P.h / 2)) < 17;
          if (here) fillR({ x: P.x + 12, y: y - 10, w: P.w - 24, h: 32 }, COL.accent, 8, 0.16);
          fillR({ x: P.x + 34 + ((h1(j * 2.7) * 3) | 0) * 28, y, w: 110 + 300 * h1(j * 5.1), h: 12 }, here ? COL.ink : COL.dim, 6, here ? 0.95 : 0.5);
        }
        ctx.restore(); ctx.restore();
      }
      const pa = E.out(S.B(3, 0.5)) * (1 - S.B(5, 0.4));
      if (pa > 0) {
        ctx.save(); ctx.globalAlpha *= pa;
        line(cx(TRUE) + cw / 2, cy(TRUE), P.x, P.y + 30, u < tFix ? RED : GRN, 2.5, 0.7, [7, 7]);
        fillR(P, mix(COL.bg, COL.panel, 0.9), 16); strokeR(P, u < tFix ? RED : GRN, 2.5, 16, 0.8);
        const pk = E.io(prog(u, c(3) + 0.18 * d(3), c(3) + 0.42 * d(3)));
        for (let j = 0; j < 7; j++) {
          const y = P.y + 42 + j * 33, x = P.x + 34 + [0, 1, 2, 2, 2, 1, 0][j] * 28, w = [200, 260, 170, 250, 210, 150, 90][j];
          if (j !== 3) { fillR({ x, y, w, h: 12 }, COL.dim, 6, 0.55); continue; }
          fillR({ x, y, w: w * 0.42, h: 12 }, RED, 6, 1 - pk); fillR({ x: x + w * 0.5, y, w: w * 0.5, h: 12 }, RED, 6, 1 - pk);
          fillR({ x: x + (1 - pk) * 150, y, w: w + 30, h: 12 }, GRN, 6, pk);
        }
        // the test lamp: red → running → green
        const lx = P.x + P.w - 110, ly = P.y + P.h / 2 - 12, run = prog(u, c(3) + 0.48 * d(3), tFix), done = u >= tFix;
        disc(lx, ly, 52, mix(COL.panel, done ? GRN : RED, 0.22)); ring(lx, ly, 52, done ? GRN : run > 0 ? COL.dim : RED, 5);
        if (done) mark(lx, ly, 44, true, GRN, 9, E.back(prog(u, tFix, tFix + 0.35)));
        else if (run > 0) ring(lx, ly, 52, COL.ink, 6, 1, u * 7, u * 7 + 1.6);
        else mark(lx, ly, 38, false, RED, 8);
        txt('测试', lx, ly + 96, { size: 26, weight: 700, color: COL.dim, align: 'center' });
        ctx.restore();
      }
      const ga = E.out(S.B(5, 0.6, 0.2));
      if (ga > 0) {
        ctx.save(); ctx.globalAlpha *= ga;
        const gx = P.x + 130, gy = P.y + P.h / 2, v = 68 * E.out(S.B(5, 1.6, 0.3));
        ring(gx, gy, 104, COL.faint, 18); ring(gx, gy, 104, GRN, 18, 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v / 100);
        txt(Math.round(v) + '%', gx, gy + 20, { size: 60, weight: 800, fam: F.disp, align: 'center' });
        txt('CWE-bench v1', gx + 150, gy - 8, { size: 34, weight: 800, fam: F.disp });
        txt('修漏洞 · 并列第一', gx + 150, gy + 40, { size: 28, color: COL.dim });
        ctx.restore();
      }
    };
  }

  // ------------------------------------------------------------ doors (race, VIS.doors)
  // k: { crack 0–1, patch 0–1 (ring), sealed 0–1, breach 0–1 }
  function door(x, top, w, h, k) {
    const r = { x: x - w / 2, y: top, w, h }, col = k.breach > 0 ? RED : k.sealed > 0 ? GRN : COL.dim, kk = Math.max(k.breach || 0, k.sealed || 0);
    fillR(r, mix(COL.panel, col, 0.1 + 0.2 * kk), [w * 0.5, w * 0.5, 4, 4]);
    strokeR(r, mix(COL.faint, col, kk), 4, [w * 0.5, w * 0.5, 4, 4]);
    if (k.breach > 0) {                                      // the door stands open
      ctx.save(); ctx.globalAlpha *= k.breach; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.roundRect(r.x + 8, r.y + 10, w - 16, h - 10, [w * 0.45, w * 0.45, 0, 0]); ctx.fill();
      ctx.fillStyle = rgba(RED, 0.75); ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + h); ctx.lineTo(r.x + 8, r.y + h * 0.3); ctx.lineTo(r.x + w * 0.42, r.y + h * 0.42); ctx.lineTo(r.x + w * 0.42, r.y + h + 14); ctx.closePath(); ctx.fill(); ctx.restore();
      return;
    }
    const ca = (k.crack ?? 1) * (1 - (k.sealed || 0));
    if (ca > 0) { ctx.save(); ctx.globalAlpha *= ca; ctx.strokeStyle = RED; ctx.lineWidth = 4; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - 6, top + h * 0.3); ctx.lineTo(x + 10, top + h * 0.45); ctx.lineTo(x - 8, top + h * 0.58); ctx.lineTo(x + 8, top + h * 0.74); ctx.stroke(); ctx.restore(); }
    if (k.patch > 0 && !(k.sealed >= 1)) ring(x, top + h * 0.52, w * 0.3, DEF, 6, 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k.patch);
    if (k.sealed > 0) { disc(x, top + h * 0.52, w * 0.3 * E.back(k.sealed), mix(COL.panel, GRN, 0.3)); mark(x, top + h * 0.52, w * 0.34, true, GRN, 7, k.sealed); }
  }
  const facility = (k, x, y, color, a) => {                  // hospital, power, water, bank
    ctx.save(); ctx.globalAlpha *= a; disc(x, y, 30, mix(COL.panel, color, 0.2)); ring(x, y, 30, color, 3); ctx.fillStyle = color; ctx.strokeStyle = color; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (k === 0) { ctx.fillRect(x - 5, y - 16, 10, 32); ctx.fillRect(x - 16, y - 5, 32, 10); }
    else if (k === 1) { ctx.beginPath(); ctx.moveTo(x + 5, y - 18); ctx.lineTo(x - 9, y + 3); ctx.lineTo(x + 1, y + 3); ctx.lineTo(x - 5, y + 18); ctx.lineTo(x + 10, y - 4); ctx.lineTo(x, y - 4); ctx.closePath(); ctx.fill(); }
    else if (k === 2) { ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.bezierCurveTo(x + 18, y + 2, x + 12, y + 17, x, y + 17); ctx.bezierCurveTo(x - 12, y + 17, x - 18, y + 2, x, y - 18); ctx.fill(); }
    else { tri(x - 17, y - 6, x + 17, y - 6, x, y - 18); for (const q of [-11, 0, 11]) ctx.fillRect(x + q - 3, y - 3, 6, 14); ctx.fillRect(x - 17, y + 12, 34, 5); }
    ctx.restore();
  };

  // ============================================================ HERO.race
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'race')) {
    const WALL = { x: 100, y: 470, w: 1720, h: 350 }, ND = 8, DX = WALL.w / ND, dxc = i => WALL.x + DX * (i + 0.5), DT = 600, DW = 112, DH = 190;
    const PA = [0.08, 0.15, 0.62, 0.30, 0.35, 0.97, 0.5, 1.2], AA = [0.12, 0.225, 0.33, 0.435, 0.54, 0.645, 0.75, 0.855], ORD = [0, 3, 1, 5, 2, 7, 4, 6];
    const N = [{ x: 300, y: 275, s: '发现', col: YEL }, { x: 620, y: 275, s: '验证', col: RED }, { x: 980, y: 200, s: '修补', col: DEF }, { x: 980, y: 350, s: '攻击', col: RED }];
    const node = (n, a, hot = 0) => { const r = { x: n.x - 84, y: n.y - 36, w: 168, h: 72 }; fillR(r, mix(COL.panel, n.col, 0.14 + 0.25 * hot), 16, a); strokeR(r, n.col, 3 + 3 * hot, 16, a); txt(n.s, n.x, n.y + 13, { size: 36, weight: 800, align: 'center', alpha: a }); };
    HERO.race = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur;
      const fa = 1 - E.io(prog(u, c(5) - 0.3, c(5) + 0.3)), la = E.out(S.B(5, 0.6, 0.2));
      // --- top: the fork
      if (fa > 0) {
        ctx.save(); ctx.globalAlpha *= fa * E.out(prog(u, 0, 0.6));
        const k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.6)), pulse = 0.6 + 0.4 * Math.sin(u * 5), first = (1 - S.B(3, 0.5));
        strokeR({ x: 190, y: 215, w: 540, h: 120 }, RED, 5, 26, first * pulse);                       // "the first two steps"
        arrow(N[0].x + 90, 275, N[1].x - 92, 275, COL.dim, 4, 0.9, 14);
        arrow(N[1].x + 90, 262, N[2].x - 92, 208, DEF, 4, 0.9, 14);
        if (k1 > 0) arrow(N[1].x + 90, 288, lerp(N[1].x + 90, N[3].x - 92, k1), lerp(288, 342, k1), RED, 4, k1, 14);
        node(N[0], 1, first * 0.6); node(N[1], 1, first * 0.6); node(N[2], 1); if (k1 > 0) node(N[3], k1, bell(S.B(1, 1.2)));
        // tokens running the steps
        for (let j = 0; j < 2; j++) {
          const ph = frac(u / 2.4 + j * 0.5), red = j === 1 && k1 > 0.5; if (j === 1 && k1 < 0.5) continue;
          const tgt = red ? N[3] : N[2], x = ph < 0.45 ? lerp(N[0].x, N[1].x, ph / 0.45) : lerp(N[1].x, tgt.x, (ph - 0.45) / 0.55), y = ph < 0.45 ? 275 : lerp(275, tgt.y, (ph - 0.45) / 0.55);
          disc(x, y - 52, 9, red ? RED : DEF, bell(ph) * 0.9 + 0.1);
        }
        // who holds it
        person(1170, 232, 78, DEF, k2); shield(1198, 208, 34, COL.ink, k2); txt('守门的人', 1240, 213, { size: 32, weight: 700, alpha: k2 });
        person(1170, 382, 78, RED, k2); txt('撬门的人', 1240, 363, { size: 32, weight: 700, alpha: k2 });
        // how long each side needs
        const k3 = E.out(S.B(3, 0.5));
        if (k3 > 0) {
          const bx0 = 1440, seg = 116, f = prog(u, c(3) + 0.3 * d(3), c(3) + d(3));
          ['测试', '发布', '安装'].forEach((s, j) => {
            const r = { x: bx0 + j * (seg + 10), y: 188, w: seg, h: 26 }; fillR(r, COL.faint, 8, k3); fillR({ ...r, w: seg * clamp(f * 3 - j) }, DEF, 8, k3);
            txt(s, r.x + seg / 2, 172, { size: 24, weight: 700, color: COL.dim, align: 'center', alpha: k3 * E.out(prog(u, c(3) + d(3) * (0.34 + 0.2 * j), c(3) + d(3) * (0.34 + 0.2 * j) + 0.3)) });
          });
          const ra = { x: bx0, y: 338, w: 90, h: 26 }; fillR(ra, COL.faint, 8, k3); fillR({ ...ra, w: 90 * E.out(prog(u, c(3) + 0.1 * d(3), c(3) + 0.1 * d(3) + 0.3)) }, RED, 8, k3);
        }
        ctx.restore();
      }
      // --- top, later: who starts when
      const tR = c(8) + 0.5 * d(8), end = S.dur - 0.3;
      if (la > 0) {
        ctx.save(); ctx.globalAlpha *= la;
        const x0 = 430, x1 = 1760, xt = t => lerp(x0, x1, prog(t, c(5), end));
        person(150, 250, 78, DEF); shield(178, 226, 34, COL.ink); txt('守门的人', 216, 232, { size: 32, weight: 700 });
        person(150, 390, 78, RED); txt('撬门的人', 216, 372, { size: 32, weight: 700 });
        fillR({ x: x0, y: 204, w: x1 - x0, h: 34 }, COL.faint, 10, 0.5); fillR({ x: x0, y: 344, w: x1 - x0, h: 34 }, COL.faint, 10, 0.5);
        fillR({ x: x0, y: 204, w: Math.max(12, xt(u) - x0), h: 34 }, DEF, 10);
        if (u > tR) fillR({ x: xt(tR), y: 344, w: Math.max(12, xt(u) - xt(tR)), h: 34 }, RED, 10);
        else { lock(xt(tR) - 26, 366, 32, COL.dim, 0.9); line(xt(tR), 196, xt(tR), 386, COL.dim, 3, 0.7, [8, 8]); }
        const a5 = E.back(S.B(5, 0.5, 0.6)); if (a5 > 0) { arrow(x0 + 10, 300, xt(tR) - 12, 300, COL.accent, 4, clamp(a5), 14); tag('先跑', (x0 + xt(tR)) / 2, 300, clamp(a5), { bg: COL.accent }); }
        const a6 = E.back(S.B(6, 0.5, 0.4)), a8 = E.back(S.B(8, 0.5, 0.5));
        if (a6 > 0) tag('Fairwind 计划', x0 + 150, 160, clamp(a6), { bg: DEF, color: COL.bg, fam: F.disp });
        if (a8 > 0) tag('能力全开', 1010, 160, clamp(a8), { bg: COL.ink });
        ctx.restore();
      }
      // --- bottom: the wall of doors
      const wa = E.out(prog(u, 0.2, 1)) * lerp(0.6, 1, S.B(2, 0.6));
      ctx.save(); ctx.globalAlpha *= wa;
      fillR(WALL, mix(COL.bg, COL.panel, 0.85), 22); strokeR(WALL, COL.line, 2, 22);
      fillR({ x: WALL.x, y: 826, w: WALL.w, h: 6 }, COL.faint, 3, 0.8);
      const fA = prog(u, c(4), c(4) + d(4)), back = 1 - prog(u, c(5), c(5) + 0.5), inB = u >= c(5);
      const tB = i => lerp(c(5) + 0.7 * d(5), c(7) + 0.75 * d(7), ORD[i] / 7), k7 = E.out(S.B(7, 0.5));
      for (let i = 0; i < ND; i++) {
        const x = dxc(i), st = { crack: 0.55 + 0.45 * Math.sin(u * 3 + i) ** 2 };
        if (!inB || back > 0) {
          const br = AA[i] < PA[i];
          if (u >= c(4)) { st.patch = clamp(Math.min(fA, br ? AA[i] : 9) / PA[i]) * (inB ? back : 1); if (!br) st.sealed = E.out(prog(fA, PA[i], PA[i] + 0.05)) * (inB ? back : 1); else st.breach = prog(fA, AA[i], AA[i] + 0.04) * (inB ? back : 1); }
        }
        if (inB && back < 0.4) { st.patch = prog(u, c(5) + 0.5, tB(i)); st.sealed = E.out(prog(u, tB(i), tB(i) + 0.4)); }
        facility(i % 4, x, 538, k7 > 0 ? mix(COL.dim, COL.accent, k7) : COL.dim, 0.5 + 0.5 * k7);
        door(x, DT, DW, DH, st);
        const q = (u - tB(i)) / 0.7; if (inB && q > 0 && q < 1) ring(x, DT + DH * 0.52, 30 + 80 * E.out(q), GRN, 5, 1 - q);
      }
      if (k7 > 0) { const a = k7 * (1 - S.B(8, 0.5)); tag('关键公共设施', WALL.x + WALL.w / 2 - 70, 432, a, { bg: COL.accent, size: 30, h: 52 }); tag('Wiz', WALL.x + WALL.w / 2 + 120, 432, a, { fam: F.disp, size: 30, h: 52 }); }
      // the defender's beam, sweeping the doors (after the head start)
      if (inB && u < tR + 1) { const bxx = WALL.x + frac((u - c(5)) * 0.3) * WALL.w, a = (1 - back) * (1 - prog(u, c(8), tR)); fillR({ x: bxx - 50, y: DT - 14, w: 54, h: DH + 28 }, DEF, 0, 0.14 * a); fillR({ x: bxx, y: DT - 14, w: 4, h: DH + 28 }, DEF, 0, 0.9 * a); }
      // the attacker on the street
      let ax = 122, hop = 0, aa = E.out(S.B(2, 0.5));
      if (u >= c(4) && !inB) { let i = 0; while (i < ND && fA >= AA[i]) i++; const f0 = i ? AA[i - 1] : 0, xa = i ? dxc(i - 1) : 122, xb = i < ND ? dxc(i) : 1790; ax = lerp(xa, xb, E.io(prog(fA, f0 + 0.025, i < ND ? AA[i] : 1))); }
      else if (inB && u > tR) { const f = prog(u, tR, end - 0.2); ax = lerp(122, 1790, f); hop = Math.abs(Math.sin(f * Math.PI * ND)) * 16; }
      else if (inB) aa *= (1 - back) * 0.999 + back * 0;
      if (inB && u <= tR) { ax = 122; aa = 1 - back; fillR({ x: 178, y: 836, w: 8, h: 66 }, COL.dim, 4, aa); lock(182, 826, 24, COL.dim, aa); }
      person(ax, 902 - hop, 62, RED, aa);
      ctx.restore();
    };
  }

  // ============================================================ HERO.gates
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'gates')) {
    const CH = { x: 100, y: 420, w: 1720, h: 220 }, GX = [500, 960, 1400], NP = 90;
    const ZN = [{ x0: 500, x1: 960, s: '安全防御方' }, { x0: 960, x1: 1400, s: '付费 API · Ultra' }, { x0: 1400, x1: 1820, s: '所有人' }];
    HERO.gates = S => {
      const u = S.u, k = [E.io(S.B(1, 0.9, 0.2)), 0, 0], hi = [E.out(S.B(1, 0.5)), E.out(S.B(2, 0.5)), E.out(S.B(3, 0.5))];
      const en = E.out(prog(u, 0, 0.8));
      ctx.save(); ctx.globalAlpha *= en;
      fillR(CH, mix(COL.bg, COL.panel, 0.9), 26); strokeR(CH, COL.line, 2, 26);
      // what flows: light from the model
      const limit = lerp(GX[0] - 26, GX[1] - 26, k[0]);
      ctx.save(); rr(CH, 26); ctx.clip();
      for (let i = 0; i < NP; i++) {
        const f = frac(h1(i * 1.7) + u * 0.05 * (0.5 + h1(i + 9))), x = 300 + f * (limit - 300), y = CH.y + 24 + h1(i * 3.3) * (CH.h - 48) + 8 * Math.sin(u * 2 + i);
        disc(x, y, 5 + 3 * h1(i * 5), COL.accent, 0.35 + 0.6 * h1(i * 2.1));
      }
      ctx.restore();
      disc(210, CH.y + CH.h / 2, 74 + 5 * Math.sin(u * 3), rgba(COL.accent, 0.2)); disc(210, CH.y + CH.h / 2, 54, COL.accent);
      txt('Argon', 210, CH.y + CH.h / 2 + 11, { size: 28, weight: 800, fam: F.disp, color: COL.bg, align: 'center' });
      // the zones behind each gate
      ZN.forEach((z, j) => {
        const cxz = (z.x0 + z.x1) / 2, a = 0.35 + 0.65 * hi[j], open = j === 0 ? k[0] : 0, col = open > 0.5 ? GRN : hi[j] > 0.5 ? COL.ink : COL.dim;
        tag(z.s, cxz + 14, 352, a, { bg: open > 0.5 ? GRN : hi[j] > 0.5 ? COL.ink : COL.faint, color: open > 0.5 || hi[j] > 0.5 ? COL.bg : COL.dim, size: 30, h: 54, fam: F.disp });
        // who waits there
        const n = [3, 8, 40][j], cols = [3, 4, 10][j], s = [70, 52, 34][j], gap = [110, 78, 38][j];
        for (let q = 0; q < n; q++) {
          const px = cxz + 14 + ((q % cols) - (cols - 1) / 2) * gap, py = 740 + Math.floor(q / cols) * (s + 12) + s * 0.5 + (j === 0 ? 30 : j === 1 ? 10 : -10);
          person(px, py, s, col, a * (j === 0 || open ? 1 : 0.75)); if (j === 0) shield(px + s * 0.34, py - s * 0.3, s * 0.42, open > 0.5 ? COL.bg : COL.panel, a);
        }
      });
      // the gates
      GX.forEach((gx, j) => {
        const lift = k[j] * (CH.h + 30), r = { x: gx - 20, y: CH.y - 16 - lift, w: 40, h: CH.h + 32 }, col = k[j] > 0.5 ? GRN : hi[j] > 0.5 ? COL.ink : COL.dim;
        fillR({ x: gx - 30, y: CH.y - 300, w: 8, h: 284 }, COL.faint, 4, 0.5); fillR({ x: gx + 22, y: CH.y - 300, w: 8, h: 284 }, COL.faint, 4, 0.5);     // rails
        fillR(r, mix(COL.panel, col, 0.5), 8); strokeR(r, col, 3, 8);
        disc(gx, CH.y - 36 - lift, 24, col); txt(String(j + 1), gx, CH.y - 26 - lift, { size: 28, weight: 800, fam: F.disp, color: COL.bg, align: 'center' });
        if (j === 1) for (let q = 0; q < 4; q++) {           // the four bolts being tightened
          const by = CH.y + 34 + q * 50, an = hi[1] > 0 ? u * 2.2 + q : q; disc(gx, by, 13, COL.bg); ring(gx, by, 13, hi[1] > 0.5 ? YEL : COL.dim, 3);
          line(gx - Math.cos(an) * 9, by - Math.sin(an) * 9, gx + Math.cos(an) * 9, by + Math.sin(an) * 9, hi[1] > 0.5 ? YEL : COL.dim, 3.5);
        }
        if (j === 2) lock(gx, CH.y + CH.h / 2 + 12, 30, COL.bg);
      });
      // "as soon as possible": a clock with no date on it
      const a3 = E.back(S.F(3, 0.62, 0.5));
      if (a3 > 0) {
        const qx = 1610, qy = 240; ctx.save(); ctx.globalAlpha *= clamp(a3);
        ring(qx - 96, qy, 34, COL.ink, 5); line(qx - 96, qy, qx - 96 + Math.cos(u * 3) * 22, qy + Math.sin(u * 3) * 22, COL.ink, 5); line(qx - 96, qy, qx - 96, qy - 16, COL.ink, 5);
        txt('尽快', qx - 44, qy + 22, { size: 62, weight: 900 }); ctx.restore();
      }
      ctx.restore();
    };
  }

  // ============================================================ HERO.specs
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'specs')) {
    const A = { x: 100, y: 280, w: 1720, h: 620 }, CHIP = ['100 万词元', '77.9%', '80 万+ 行', '$2 / $10'], DONE = [];
    EXTRA.forEach(e => { DONE[e.i] = [GRN, 0.7]; });
    HERO.specs = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur;
      const on = i => E.out(S.B(i, 0.5)) * (i < 4 ? 1 - S.B(i + 1, 0.35, -0.1) : 1);
      // the dock
      for (let j = 0; j < 4; j++) {
        const r = { x: 100 + j * 435, y: 150, w: 415, h: 86 }, done = j < 3 ? E.back(S.B(j + 2, 0.45)) : 0, act = on(j + 1) > 0.5;
        fillR(r, mix(COL.bg, COL.panel, 0.9), 16, E.out(prog(u, 0.1 + j * 0.12, 0.6 + j * 0.12))); strokeR(r, act ? COL.accent : COL.line, act ? 3 : 2, 16, E.out(prog(u, 0.1 + j * 0.12, 0.6 + j * 0.12)));
        if (done > 0) txt(CHIP[j], r.x + r.w / 2, r.y + 57, { size: 40 * clamp(done, 0, 1.1), weight: 800, fam: F.disp, align: 'center', color: COL.accent2, alpha: clamp(done) });
        else if (act) disc(r.x + r.w / 2, r.y + r.h / 2, 7 + 3 * Math.sin(u * 6), COL.accent);
      }
      // 0: the map it came from, stepping back
      const a0 = (1 - S.B(1, 0.5)) * E.out(prog(u, 0, 0.6));
      if (a0 > 0) { ctx.save(); ctx.globalAlpha *= a0 * 0.8; const sc = lerp(1, 0.9, prog(u, 0, c(1))); ctx.translate(960, 590); ctx.scale(sc, sc); ctx.translate(-960, -590); drawMap({ x: 330, y: 290, w: 1260, h: 600 }, { t: S.t, beam: frac(u * 0.4), state: DONE }); ctx.restore(); }
      // 1: output limit, 64K → 1M
      let a = on(1);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha *= a;
        const x0 = 330, full = 1400, g = E.io(prog(u, c(1) + 0.3 * d(1), c(1) + 0.72 * d(1))), w2 = lerp(full * 0.064, full, g), y1 = 430, y2 = 640;
        txt('上一代', x0 - 30, y1 + 46, { size: 34, weight: 700, color: COL.dim, align: 'right' }); fillR({ x: x0, y: y1, w: full * 0.064, h: 76 }, COL.dim, 12);
        txt('6.4 万', x0 + full * 0.064 + 24, y1 + 52, { size: 46, weight: 800, fam: F.disp, color: COL.dim });
        txt('Argon', x0 - 30, y2 + 62, { size: 34, weight: 800, fam: F.disp, align: 'right' }); fillR({ x: x0, y: y2, w: w2, h: 110 }, COL.accent, 14);
        for (let q = 1; q < 16; q++) if (x0 + q * full * 0.064 < x0 + w2 - 6) fillR({ x: x0 + q * full * 0.064 - 1.5, y: y2, w: 3, h: 110 }, COL.bg, 0, 0.5);    // one tick per "old limit"
        const v = lerp(6.4, 100, g); txt((v < 99.5 ? v.toFixed(v < 10 ? 1 : 0) : '100') + ' 万', Math.min(x0 + w2 - 26, 1700), y2 + 76, { size: 62, weight: 900, fam: F.disp, color: COL.bg, align: 'right', alpha: prog(g, 0.25, 0.4) });
        const k = E.back(S.F(1, 0.76, 0.45)); if (k > 0) tag('15 倍多', x0 + full * 0.5, y2 + 180, clamp(k), { size: 40, h: 72, bg: COL.accent2 });
        txt('单次输出上限（词元）', x0, 372, { size: 30, color: COL.dim });
        ctx.restore();
      }
      // 2: DeepSWE
      a = on(2);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha *= a;
        const gx = 640, gy = 590, v = 77.9 * E.out(prog(u, c(2) + 0.25 * d(2), c(2) + 0.7 * d(2)));
        ring(gx, gy, 220, COL.faint, 40); ring(gx, gy, 220, COL.accent, 40, 1, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * v / 100);
        for (let q = 0; q < 40; q++) { const an = -Math.PI / 2 + q / 40 * Math.PI * 2; line(gx + Math.cos(an) * 262, gy + Math.sin(an) * 262, gx + Math.cos(an) * 276, gy + Math.sin(an) * 276, q / 40 * 100 < v ? COL.accent : COL.faint, 4); }
        txt(v.toFixed(1) + '%', gx, gy + 38, { size: 108, weight: 900, fam: F.disp, align: 'center' });
        txt('DeepSWE v1.1', 1010, 560, { size: 76, weight: 900, fam: F.disp });
        txt('真实、长程的软件工程任务', 1012, 630, { size: 36, color: COL.dim });
        ctx.restore();
      }
      // 3: C / C++ → Rust, 800K+ lines
      a = on(3);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha *= a;
        const NX = 64, NY = 11, bw = A.w / NX, bh = 30, f = prog(u, c(3) + 0.2 * d(3), c(3) + d(3) + 0.6) * 0.62;
        for (let i = 0; i < NX * NY; i++) {
          const cxx = i % NX, ry = (i / NX) | 0, lead = cxx / NX + 0.1 * h1(i * 1.3) + ry * 0.004, k = clamp((f - lead * 0.9) * 14), flip = Math.abs(Math.cos(k * Math.PI / 2 * 2));
          const x = A.x + cxx * bw, y = 330 + ry * (bh + 6);
          fillR({ x: x + 3, y: y + (bh - bh * (k > 0 && k < 1 ? flip : 1)) / 2, w: (bw - 6) * (0.45 + 0.55 * h1(i * 9.1)), h: bh * (k > 0 && k < 1 ? flip : 1) }, k > 0.5 ? RUST : mix(COL.faint, DEF, 0.45), 5, k > 0.5 ? 0.95 : 0.8);
        }
        const by = 330 + NY * (bh + 6) + 16;
        txt('80 万+ 行', A.x, by + 78, { size: 84, weight: 900, fam: F.disp });
        txt('Fuchsia Zircon 内核', A.x + 470, by + 44, { size: 36, weight: 700, fam: F.disp, color: COL.dim });
        disc(A.x + 482, by + 82, 11, mix(COL.faint, DEF, 0.45)); txt('C / C++', A.x + 504, by + 94, { size: 32, weight: 700, fam: F.disp, color: COL.dim });
        arrow(A.x + 650, by + 82, A.x + 712, by + 82, COL.ink, 4, 1, 12); disc(A.x + 742, by + 82, 11, RUST); txt('Rust', A.x + 764, by + 94, { size: 32, weight: 800, fam: F.disp, color: RUST });
        ctx.restore();
      }
      // 4: price
      a = on(4);
      if (a > 0) {
        ctx.save(); ctx.globalAlpha *= a;
        [['输入', 2, 520, COL.accent], ['输出', 10, 1150, COL.accent2]].forEach(([s, v, x, col], j) => {
          const k = E.back(S.F(4, 0.36 + 0.3 * j, 0.5)); if (k <= 0) return;
          ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(x + 130, 600); ctx.scale(0.8 + 0.2 * clamp(k, 0, 1.15), 0.8 + 0.2 * clamp(k, 0, 1.15)); ctx.translate(-(x + 130), -600);
          fillR({ x: x - 60, y: 440, w: 400, h: 320 }, mix(COL.bg, COL.panel, 0.9), 26); strokeR({ x: x - 60, y: 440, w: 400, h: 320 }, col, 4, 26);
          txt('$' + v, x + 140, 650, { size: 170, weight: 900, fam: F.disp, align: 'center', color: col });
          txt(s, x + 140, 722, { size: 40, weight: 700, align: 'center' });
          ctx.restore();
          for (let q = 0; q < 5; q++) { const ph = frac(u * 0.5 + q / 5), tx = j ? lerp(x + 380, x + 520, ph) : lerp(x - 220, x - 80, ph); disc(tx, 600 + 30 * Math.sin(q * 2.1), 8, col, bell(ph) * clamp(k)); }
        });
        txt('每百万词元', 960, 850, { size: 36, color: COL.dim, align: 'center' });
        ctx.restore();
      }
    };
  }

  // ============================================================ small drawings
  const model = (x, y, R, t, hot = -1) => {                  // the model: a disc with a few "activations"
    disc(x, y, R, mix(COL.panel, COL.accent, 0.22)); ring(x, y, R, COL.accent, 3);
    for (let i = 0; i < 7; i++) { const an = i * 0.9 + 0.3, rr0 = R * (0.25 + 0.4 * h1(i * 3.3)); disc(x + Math.cos(an) * rr0, y + Math.sin(an) * rr0, R * 0.09, i === hot ? RED : COL.accent, i === hot ? 1 : 0.45 + 0.4 * Math.sin(t * 3 + i) ** 2); }
  };
  VIS.g_refuse = (r, S, k) => {                              // a harmful request bounces off; one activation gives it away
    const u = frac(S.t / 3.6), m = Math.min(r.w, r.h), mx = r.x + r.w * 0.7, my = r.y + r.h * 0.5, R = m * 0.3, x0 = r.x + r.w * 0.1, x1 = mx - R - m * 0.34;
    ctx.save(); ctx.globalAlpha *= k;
    model(mx, my, R, S.t, u > 0.3 && u < 0.75 ? 2 : -1);
    if (u > 0.3 && u < 0.75) ring(mx, my, R + m * 0.06 + m * 0.05 * Math.sin(S.t * 10), RED, 3, 0.8);
    const f = u < 0.42 ? E.out(u / 0.42) : 1 - E.out(prog(u, 0.42, 0.8)) * 0.7, x = lerp(x0, x1, f), bw = m * 0.3, bh = m * 0.2;
    fillR({ x: x - bw / 2, y: my - bh / 2, w: bw, h: bh }, mix(COL.panel, RED, 0.3), bh * 0.3, 1 - prog(u, 0.7, 0.9)); strokeR({ x: x - bw / 2, y: my - bh / 2, w: bw, h: bh }, RED, 3, bh * 0.3, 1 - prog(u, 0.7, 0.9));
    ring(mx, my, R + m * 0.13, COL.ink, 5, 0.9, Math.PI * 0.78, Math.PI * 1.22);
    if (u > 0.42) mark(x, my - bh * 1.05, m * 0.14, false, RED, 5, 1 - prog(u, 0.7, 0.9));
    ctx.restore();
  };
  VIS.g_inject = (r, S, k) => {                              // a page with one planted line; the instruction never reaches the model
    const u = frac(S.t / 3.6), m = Math.min(r.w, r.h), px = r.x + r.w * 0.1, py = r.y + r.h * 0.14, pw = r.w * 0.36, ph = r.h * 0.72, mx = r.x + r.w * 0.8, my = r.y + r.h * 0.5, R = m * 0.24;
    ctx.save(); ctx.globalAlpha *= k;
    fillR({ x: px, y: py, w: pw, h: ph }, mix(COL.panel, COL.ink, 0.12), 8); strokeR({ x: px, y: py, w: pw, h: ph }, COL.dim, 2.5, 8);
    for (let j = 0; j < 6; j++) { const y = py + ph * (0.14 + j * 0.135), bad = j === 3, w = pw * (0.5 + 0.32 * h1(j * 2.2)); fillR({ x: px + pw * 0.1, y, w, h: ph * 0.055 }, bad ? RED : COL.dim, 3, bad ? 0.6 + 0.4 * Math.sin(S.t * 8) ** 2 : 0.6); if (bad && u > 0.6) line(px + pw * 0.06, y + ph * 0.027, px + pw * 0.14 + w, y + ph * 0.027, COL.ink, 3.5, prog(u, 0.6, 0.7)); }
    model(mx, my, R, S.t);
    const sx = mx - R - m * 0.16, y3 = py + ph * (0.14 + 3 * 0.135) + ph * 0.027;
    for (let q = 0; q < 4; q++) { const f = frac(u * 2 + q / 4), x = lerp(px + pw, sx - 6, f); disc(x, lerp(y3, my, f), m * 0.03, RED, u < 0.6 ? bell(f) : 0); }
    fillR({ x: sx, y: my - m * 0.3, w: m * 0.05, h: m * 0.6 }, COL.ink, m * 0.025);
    ctx.restore();
  };
  VIS.g_stop = (r, S, k) => {                                // it works inside the line; the moment it steps out, it is stopped
    const u = frac(S.t / 3.6), m = Math.min(r.w, r.h), z = { x: r.x + r.w * 0.1, y: r.y + r.h * 0.22, w: r.w * 0.56, h: r.h * 0.56 };
    ctx.save(); ctx.globalAlpha *= k;
    ctx.save(); ctx.setLineDash([9, 8]); strokeR(z, COL.accent2, 3, 14, 0.9); ctx.restore();
    const pts = [[0.1, 0.7], [0.3, 0.35], [0.5, 0.62], [0.72, 0.3], [0.94, 0.48], [1.24, 0.4]].map(([a, b]) => [z.x + a * z.w, z.y + b * z.h]), f = Math.min(u / 0.62, 1) * (pts.length - 1);
    ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let j = 0; j < pts.length - 1; j++) { const q = clamp(f - j); if (q <= 0) break; const out = j === pts.length - 2; ctx.strokeStyle = out ? RED : COL.ink; ctx.beginPath(); ctx.moveTo(pts[j][0], pts[j][1]); ctx.lineTo(lerp(pts[j][0], pts[j + 1][0], q), lerp(pts[j][1], pts[j + 1][1], q)); ctx.stroke(); disc(pts[j][0], pts[j][1], m * 0.03, COL.ink); }
    const j = Math.min(pts.length - 2, Math.floor(f)), q = clamp(f - j), hx = lerp(pts[j][0], pts[j + 1][0], q), hy = lerp(pts[j][1], pts[j + 1][1], q);
    disc(hx, hy, m * 0.05, u > 0.62 ? RED : COL.accent);
    if (u > 0.6) {                                           // the stop sign
      const s = m * 0.2 * E.back(prog(u, 0.6, 0.72)), ox = r.x + r.w * 0.86, oy = r.y + r.h * 0.5; ctx.fillStyle = RED; ctx.beginPath();
      for (let q2 = 0; q2 < 8; q2++) { const an = Math.PI / 8 + q2 * Math.PI / 4; q2 ? ctx.lineTo(ox + Math.cos(an) * s, oy + Math.sin(an) * s) : ctx.moveTo(ox + Math.cos(an) * s, oy + Math.sin(an) * s); } ctx.closePath(); ctx.fill();
      fillR({ x: ox - s * 0.55, y: oy - s * 0.14, w: s * 1.1, h: s * 0.28 }, COL.ink, 3);
    }
    ctx.restore();
  };
  VIS.g_box = (r, S, k) => {                                 // sealed first, then the risky run happens inside
    const u = frac(S.t / 3.6), m = Math.min(r.w, r.h), s = m * 0.56, bx0 = r.x + r.w / 2 - s / 2, by0 = r.y + r.h / 2 - s / 2 + m * 0.06, seal = E.io(prog(u, 0.05, 0.35));
    ctx.save(); ctx.globalAlpha *= k;
    fillR({ x: bx0, y: by0, w: s, h: s }, mix(COL.panel, COL.accent, 0.1), 10);
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (let q = 0; q < 4; q++) {                            // four walls closing from the corners
      const hz = q % 2 === 0, a0 = hz ? bx0 : by0, fx = q === 0 ? by0 : q === 2 ? by0 + s : q === 1 ? bx0 + s : bx0, l = s * (0.25 + 0.75 * seal);
      ctx.beginPath(); if (hz) { ctx.moveTo(a0, fx); ctx.lineTo(a0 + l / 2, fx); ctx.moveTo(a0 + s, fx); ctx.lineTo(a0 + s - l / 2, fx); } else { ctx.moveTo(fx, a0); ctx.lineTo(fx, a0 + l / 2); ctx.moveTo(fx, a0 + s); ctx.lineTo(fx, a0 + s - l / 2); } ctx.stroke();
    }
    if (seal >= 1) lock(bx0 + s / 2, by0 - m * 0.02, m * 0.16, COL.accent2, E.back(prog(u, 0.35, 0.45)));
    const act = prog(u, 0.4, 0.5), tx = Math.abs(frac(S.t * 0.9) * 2 - 1), ty = Math.abs(frac(S.t * 1.3 + 0.3) * 2 - 1);
    disc(bx0 + s * (0.15 + 0.7 * tx), by0 + s * (0.15 + 0.7 * ty), m * 0.055, act > 0 ? RED : COL.dim, 0.4 + 0.6 * act);
    for (let q = 0; q < 3; q++) ring(bx0 + s / 2, by0 + s / 2, s * (0.78 + q * 0.1), COL.faint, 2, 0.5 * seal, q, q + 1.2);
    ctx.restore();
  };
  VIS.doors = (r, S, k) => {                                 // sealed one after another, before anyone arrives
    const u = frac(S.t / 4.5), n = 6, dw = r.w / n, w = Math.min(dw * 0.5, r.h * 0.42), h = Math.min(r.h * 0.7, w * 1.7), top = r.y + (r.h - h) / 2 - r.h * 0.06;
    ctx.save(); ctx.globalAlpha *= k;
    for (let i = 0; i < n; i++) { const t0 = 0.05 + i * 0.09; door(r.x + dw * (i + 0.5), top, w, h, { crack: 1, patch: prog(u, t0, t0 + 0.12), sealed: E.out(prog(u, t0 + 0.12, t0 + 0.18)) }); }
    const f = prog(u, 0.66, 0.97); person(lerp(r.x - 20, r.x + r.w + 20, f), top + h + r.h * 0.2 - Math.abs(Math.sin(f * Math.PI * n)) * 8, r.h * 0.2, RED, bell(f) > 0.05 ? 1 : 0);
    ctx.restore();
  };
  VIS.codemap = (r, S, k) => {                               // the map on a loop: flagged, confirmed, fixed
    const T = 6, u = frac(S.t / T), st = [];
    EXTRA.forEach((e, j) => { const q = frac(u - j / EXTRA.length) * T; st[e.i] = q < 0.4 ? [YEL, E.out(q / 0.25)] : q < 1 ? [RED, 1] : [GRN, lerp(1, 0.25, prog(q, 1, 5.5))]; });
    const h = Math.min(r.h, r.w * 0.62); ctx.save(); ctx.globalAlpha *= k;
    drawMap({ x: r.x, y: r.y + (r.h - h) / 2, w: r.w, h }, { t: S.t, beam: frac(S.t / 3), state: st }); ctx.restore();
  };
})();
