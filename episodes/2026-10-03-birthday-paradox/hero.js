'use strict';
// "生日悖论" — every picture here is built from the same two things: people as dots, pairs as lines.
//   HERO.pairs  23 people on a circle: first only the 22 lines to "you", then all 253 pairs; a chart tracks both odds
//   HERO.rooms  a random trial: 23 birthdays dropped on a 365-day calendar, then the same trial in 100 rooms
//   VIS.*       title backdrop (crowd), statement (three complete graphs), outro (slowly turning K23)
// All numbers on screen are computed (exact formula) or read from the seeded simulation, never typed in.
(() => {
  const N = 23, TAU = Math.PI * 2;
  const pAny = n => { let q_ = 1; for (let i = 0; i < n; i++) q_ *= (365 - i) / 365; return 1 - q_; };   // some pair matches
  const pYou = n => 1 - Math.pow(364 / 365, Math.max(0, n - 1));                                         // someone matches you
  const twinkle = (t, i) => Math.pow(Math.max(0, Math.sin(t * 1.7 + h1(i * 1.31 + 0.7) * TAU)), 10);
  const node = (n, i, cx, cy, R, rot = 0, ry = R) => { const a = -Math.PI / 2 + rot + i * TAU / n; return [cx + Math.cos(a) * R, cy + Math.sin(a) * ry]; };

  // complete graph on n dots: q = share of the n(n-1)/2 lines drawn so far
  function drawK(cx, cy, R, n, q_, t, o = {}) {
    const total = n * (n - 1) / 2, shown = q_ * total; let idx = 0;
    ctx.lineCap = 'round';
    for (let b = 1; b < n; b++) for (let a = 0; a < b; a++, idx++) {
      const k = clamp(shown - idx); if (k <= 0) continue;
      const A = node(n, a, cx, cy, R, o.rot), B = node(n, b, cx, cy, R, o.rot), tk = o.tw ? twinkle(t, idx) * o.tw : 0;
      line(A[0], A[1], lerp(A[0], B[0], k), lerp(A[1], B[1], k), tk > 0.3 ? COL.ink : o.color || COL.accent, (o.lw || 1.5) + tk * 2, (o.la ?? 0.4) + tk * 0.6);
    }
    for (let i = 0; i < n; i++) { const A = node(n, i, cx, cy, R, o.rot); ctx.fillStyle = COL.bg; ell(A[0], A[1], (o.nr || 8) + 3, (o.nr || 8) + 3); ctx.fillStyle = o.dot || COL.ink; ell(A[0], A[1], o.nr || 8, o.nr || 8); }
  }

  // ============================================================ HERO.pairs
  HERO.pairs = S => {
    const CX = 540, CY = 545, R = 300, d3 = S.cues[3].dur;
    const yl = E.io(S.F(0, 0.62, 1.1));                       // the 22 lines from "you"
    const allq = E.io(S.B(3, d3 * 0.85, 0.2));                // the other 231 lines
    const tw4 = S.B(4, 0.8);
    const P = i => node(N, i, CX, CY, R);
    txt('生日悖论', 110, 196, { size: 62, fam: F.serif, weight: 900, alpha: E.out(S.B(0, 0.7, 0.2)) });

    // --- lines: everyone else's pairs (blue), then yours (mint) on top
    ctx.lineCap = 'round';
    let idx = 0; const shown = allq * 231;
    for (let b = 2; b < N; b++) for (let a = 1; a < b; a++, idx++) {
      const k = clamp(shown - idx); if (k <= 0) continue;
      const A = P(a), B = P(b), tk = twinkle(S.t, idx) * tw4;
      line(A[0], A[1], lerp(A[0], B[0], k), lerp(A[1], B[1], k), tk > 0.3 ? COL.ink : COL.accent, 1.6 + tk * 2.4, 0.36 + tk * 0.64);
    }
    for (let j = 1; j < N; j++) {
      const k = clamp(yl * 22 - (j - 1)); if (k <= 0) continue;
      const A = P(0), B = P(j);
      line(A[0], A[1], lerp(A[0], B[0], k), lerp(A[1], B[1], k), COL.accent2, 2.5, lerp(0.85, 0.5, allq));
    }
    // "any two": a sample pair lights up, then another, until all of them are drawn
    const hop = S.B(2, 0.3) * (1 - S.B(3, 0.4, 0.3));
    if (hop > 0) {
      const m = Math.floor((S.t - S.beat(2)) / 0.42), a = 1 + Math.floor(h1(m * 3.3 + 1) * 22), b = 1 + (a - 1 + 3 + Math.floor(h1(m * 7.1 + 2) * 16)) % 22;
      const A = P(a), B = P(b);
      line(A[0], A[1], B[0], B[1], COL.ink, 5, hop);
      ctx.strokeStyle = rgba(COL.ink, hop); ctx.lineWidth = 3;
      for (const q_ of [A, B]) { ctx.beginPath(); ctx.arc(q_[0], q_[1], 26, 0, 7); ctx.stroke(); }
    }
    // --- people
    for (let i = 0; i < N; i++) {
      const a = E.back(prog(S.u, 0.15 + i * 0.05, 0.6 + i * 0.05)), A = P(i), r = (i ? 16 : 22) * a;
      ctx.fillStyle = COL.bg; ell(A[0], A[1], r + 4, r + 4);
      ctx.fillStyle = i ? mix('#5A6274', COL.accent, clamp(allq * 23 - i + 1)) : COL.accent2; ell(A[0], A[1], r, r);
    }
    pill('你', CX, CY - R - 52, { size: 26, weight: 800, bg: COL.accent2, color: COL.bg, align: 'center', h: 42, rad: 8, alpha: E.out(S.F(0, 0.5, 0.5)) });
    pill('23 人', CX + R + 30, CY + R - 20, { size: 24, weight: 700, border: COL.dim, color: COL.dim, align: 'center', h: 40, rad: 8, alpha: E.out(S.B(0, 0.6, 1.2)) });
    // --- centre readout: how many lines (pairs) are drawn right now
    const ca = clamp(yl * 3);
    if (ca > 0) {
      const count = Math.round(clamp(yl * 22, 0, 22)) + Math.round(shown);
      ctx.save(); ctx.globalAlpha *= ca;
      ctx.fillStyle = rgba(COL.bg, 0.88); ell(CX, CY, 118, 118);
      txt(String(count), CX, CY + 28, { size: 104, fam: F.disp, weight: 900, align: 'center', color: allq > 0 ? COL.accent : COL.accent2 });
      txt('对', CX, CY + 76, { size: 30, weight: 700, align: 'center', color: COL.dim });
      ctx.restore();
    }

    // --- right: the two odds as curves over the number of people
    const D = { x: 1110, y: 250, w: 660, h: 360 }, YM = 60, da = E.out(S.B(0, 0.7, 0.6));
    const X = n => D.x + (n - 1) / (N - 1) * D.w, Y = v => D.y + D.h - v * 100 / YM * D.h;
    ctx.save(); ctx.globalAlpha *= da;
    line(D.x, Y(0), D.x + D.w, Y(0), COL.faint, 3);
    line(D.x, Y(0.25), D.x + D.w, Y(0.25), COL.line, 1.5);
    const half = E.out(S.F(4, 0.6, 0.6));
    line(D.x, Y(0.5), D.x + D.w, Y(0.5), mix(COL.faint, COL.ink, half), 2 + half, 1, [10, 8]);
    txt('50%', D.x - 16, Y(0.5) + 8, { size: 24, fam: F.mono, color: mix(COL.dim, COL.ink, half), align: 'right', weight: 700 });
    txt('0', D.x - 16, Y(0) + 8, { size: 22, fam: F.mono, color: COL.dim, align: 'right' });
    txt('人数', D.x + D.w, Y(0) + 40, { size: 22, color: COL.dim, align: 'right' });
    txt('1', D.x, Y(0) + 40, { size: 22, fam: F.mono, color: COL.dim, align: 'center' });
    ctx.restore();
    const curve = (fn, upto, c, lw) => {
      if (upto <= 1) return null;
      ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
      let hx = X(1), hy = Y(0);
      for (let n = 1; ; n = Math.min(upto, n + 0.25)) { hx = X(n); hy = Y(fn(n)); n === 1 ? ctx.moveTo(hx, hy) : ctx.lineTo(hx, hy); if (n >= upto) break; }
      ctx.stroke(); ctx.fillStyle = COL.bg; ell(hx, hy, 13, 13); ctx.fillStyle = c; ell(hx, hy, 9, 9);
      return [hx, hy];
    };
    const pa = E.io(S.F(0, 0.62, 1.8));
    // interpolate the exact values so the curve is smooth between whole numbers of people
    const sm = fn => n => { const k = Math.floor(n), f = n - k; return lerp(fn(k), fn(k + 1), f); };
    const hA = curve(sm(pYou), 1 + 22 * pa, COL.accent2, 5);
    const hB = curve(sm(pAny), 1 + 22 * allq, COL.accent, 7);
    if (hA && pa > 0.9) pill('和你同一天', hA[0] + 6, hA[1] - 40, { size: 22, weight: 700, bg: COL.bg, border: COL.accent2, color: COL.accent2, align: 'right', h: 38, rad: 8, alpha: (pa - 0.9) * 10 });
    if (hB && allq > 0.9) pill('任意两人', hB[0] + 6, hB[1] - 44, { size: 24, weight: 800, bg: COL.accent, color: COL.bg, align: 'right', h: 42, rad: 8, alpha: (allq - 0.9) * 10 });
    // --- big readout under the chart: the odds being talked about right now
    const ra = E.out5(S.F(1, 0.55, 0.7)), sw = clamp(allq * 6);
    if (ra > 0) {
      const vA = pYou(N) * 100 * ra, vB = pAny(1 + 22 * allq) * 100, late = sw > 0.5;
      const s = late ? (allq >= 1 ? (pAny(N) * 100).toFixed(1) : vB.toFixed(1)) : Math.round(vA) + '';
      ctx.save(); ctx.globalAlpha *= clamp(ra * 1.5) * Math.abs(sw * 2 - 1); ctx.translate((1 - ra) * 50, 0);
      const w = txt(s, D.x - 10, 820, { size: 170, fam: F.disp, weight: 900, color: late ? COL.accent : COL.accent2 });
      txt('%', D.x + w + 4, 820, { size: 80, fam: F.disp, weight: 800, color: late ? COL.accent : COL.accent2 });
      txt(late ? '任意两人同一天' : '有人和你同一天', D.x - 4, 884, { size: 32, weight: 700, color: COL.dim });
      ctx.restore();
    }
  };

  // ============================================================ HERO.rooms — try it: random birthdays
  const ML = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31], MS = ML.map((_, i) => ML.slice(0, i).reduce((a, b) => a + b, 0));
  const dayPos = d => { let m = 11; while (MS[m] > d) m--; return [m, d - MS[m]]; };
  const makeRoom = seed => {
    const rnd = mulberry(seed), days = Array.from({ length: N }, () => Math.floor(rnd() * 365)), seen = new Map(); let pair = null, dups = 0;
    days.forEach((d, i) => { if (seen.has(d)) { dups++; pair = pair || [seen.get(d), i]; } else seen.set(d, i); });
    return { days, pair, dups };
  };
  // pick (deterministically) a set of 100 rooms whose first room has exactly one shared day, to use as the demo
  let ROOMS = [], HITS = 0;
  for (let base = 1; base < 4000; base++) {
    const first = makeRoom(base * 1000);
    if (first.dups !== 1) continue;
    ROOMS = Array.from({ length: 100 }, (_, k) => makeRoom(base * 1000 + k)); HITS = ROOMS.filter(r => r.pair).length;
    if (HITS >= 47 && HITS <= 54) break;
  }
  // demo order: the second half of the matching pair is dropped last, so the match lands on "看，这一次…"
  const DEMO = ROOMS[0], ORDER = DEMO.days.map((_, i) => i).filter(i => i !== DEMO.pair[1]).concat(DEMO.pair[1]);

  HERO.rooms = S => {
    const CW = 28, RH = 48, LW = 31 * CW, LH = 12 * RH;
    const m = E.io(S.B(2, 0.9)), sc = lerp(1.2, 0.98, m), x0 = lerp((W - LW * 1.2) / 2 + 20, 130, m), y0 = lerp(225, 300, m);
    const tA = S.cues[0].t0 + S.cues[0].dur * 0.5, tB = S.beat(1) - 0.15, tHit = S.beat(1) + S.cues[1].dur * 0.45;
    const land = k => (k < N - 1 ? lerp(tA, tB, k / (N - 2)) : tHit);
    const enter = E.out(prog(S.u, 0, 0.8)), hit = S.p(tHit, 0.5);
    ctx.save(); ctx.globalAlpha *= enter; ctx.translate(x0, y0); ctx.scale(sc, sc);
    // the year: 12 rows of days
    for (let d = 0; d < 365; d++) { const [mo, dd] = dayPos(d); fillR({ x: dd * CW + 2, y: mo * RH + 10, w: CW - 4, h: CW - 4 }, '#161B28', 5); }
    txt('1月', -14, 34, { size: 22, color: COL.dim, align: 'right' }); txt('12月', -14, 11 * RH + 34, { size: 22, color: COL.dim, align: 'right' });
    let landed = 0;
    ORDER.forEach((who, k) => {
      const d = DEMO.days[who], [mo, dd] = dayPos(d), tl = land(k), fall = prog(S.t, tl - 0.45, tl); if (fall <= 0) return;
      if (fall >= 1) landed++;
      const inPair = DEMO.pair.includes(who), second = who === DEMO.pair[1];
      const x = dd * CW + CW / 2 + (second ? 7 : 0), y = mo * RH + 10 + (CW - 4) / 2 - (second ? 7 : 0) - (1 - E.in(fall)) * 150;
      const pulse = 1 - S.p(tl, 0.5);
      if (fall >= 1 && pulse > 0) { ctx.strokeStyle = rgba(COL.accent, pulse); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 12 + (1 - pulse) * 26, 0, 7); ctx.stroke(); }
      ctx.globalAlpha = enter * clamp(fall * 3);
      ctx.fillStyle = inPair && hit > 0 ? COL.hot : COL.accent; ell(x, y, 11, 11);
      ctx.globalAlpha = enter;
    });
    if (hit > 0) {      // the shared day
      const [mo, dd] = dayPos(DEMO.days[DEMO.pair[1]]), cx = dd * CW + CW / 2, cy = mo * RH + 10 + (CW - 4) / 2, rr_ = 30 + Math.sin(S.t * 5) * 3;
      ctx.strokeStyle = COL.hot; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, rr_ * E.back(hit), 0, 7); ctx.stroke();
      const right = cx < LW - 240;
      pill(`${mo + 1}月${dd + 1}日 × 2`, cx + (right ? 46 : -46), cy + (mo < 2 ? 44 : -44), { size: 26, weight: 800, bg: COL.hot, color: '#fff', align: right ? 'left' : 'right', h: 46, rad: 8, alpha: E.out(hit) });
    }
    txt('一年 365 天', 0, -22, { size: 26, weight: 700, color: COL.dim });
    const la = clamp(prog(S.t, tA - 0.4, tA));
    if (la > 0) { const w = txt('个生日', LW, -22, { size: 26, weight: 700, color: COL.dim, align: 'right', alpha: la }); txt(String(landed), LW - w - 10, -20, { size: 40, fam: F.disp, weight: 900, color: COL.accent, align: 'right', alpha: la }); }
    ctx.restore();

    // 100 rooms, each one the same trial with different random birthdays
    if (m > 0) {
      const GX = 1100, GY = 306, PW = 68, PH = 55, t0 = S.beat(2) + 1.0, step = Math.min(0.032, (S.t1 - t0 - 1.6) / 100);
      let done = 0, hits = 0;
      ctx.save(); ctx.globalAlpha *= m;
      ROOMS.forEach((rm, k) => {
        const a = S.p(t0 + k * step, 0.3), x = GX + (k % 10) * PW, y = GY + Math.floor(k / 10) * PH, on = rm.pair && a > 0;
        if (a > 0) { done++; if (rm.pair) hits++; }
        const pop = on ? 1 + 0.18 * Math.sin(Math.PI * a) : 1, w = 60 * pop, h = 47 * pop, r = { x: x + 30 - w / 2, y: y + 23.5 - h / 2, w, h };
        fillR(r, on ? mix('#161B28', COL.hot, E.out(a)) : '#161B28', 8);
        if (a > 0 && !rm.pair) strokeR(r, COL.faint, 2, 8, a);
        for (let i = 0; i < N; i++) {      // the 23 people inside
          const px = x + 9 + (i % 6) * 8.4, py = y + 8 + Math.floor(i / 6) * 10.2, mine = on && rm.pair.includes(i);
          ctx.fillStyle = mine ? '#fff' : on ? 'rgba(7,8,12,0.45)' : a > 0 ? COL.dim : COL.faint; ell(px, py, mine ? 3.6 : 2.4, mine ? 3.6 : 2.4);
        }
      });
      strokeR({ x: GX - 3, y: GY - 3, w: 66, h: 53 }, COL.ink, 2, 10, 0.9);        // room 1 is the calendar on the left
      const wn = txt(String(hits), GX, 268, { size: 84, fam: F.disp, weight: 900, color: COL.hot });
      const w2 = txt('/ ' + done, GX + wn + 14, 268, { size: 36, fam: F.mono, weight: 600, color: COL.dim });
      txt('个房间撞上了', GX + wn + w2 + 30, 266, { size: 30, weight: 700 });
      ctx.restore();
    }
  };

  // ============================================================ VIS
  // title backdrop: a ring of people around the title; one pair after another gets compared
  VIS.crowd = (r, S, k) => {
    const cx = r.x + r.w / 2, cy = r.y + r.h * 0.55, rx = r.w * 0.45, ry = r.h * 0.4, P = i => node(N, i, cx, cy, rx, S.t * 0.03, ry);
    ctx.lineCap = 'round';
    for (let j = 0; j < 4; j++) {
      const ph = S.t / 0.9 + j * 0.25, m = Math.floor(ph), f = ph - m, a = Math.floor(h1(m * 3.7 + j * 11) * N), b = (a + 4 + Math.floor(h1(m * 5.9 + j * 17) * 15)) % N;
      const A = P(a), B = P(b);
      line(A[0], A[1], lerp(A[0], B[0], E.out(clamp(f * 2))), lerp(A[1], B[1], E.out(clamp(f * 2))), j % 2 ? COL.accent2 : COL.accent, 4, k * Math.sin(Math.PI * f));
    }
    for (let i = 0; i < N; i++) { const A = P(i); ctx.globalAlpha *= 1; ctx.fillStyle = i % 5 ? COL.ink : COL.accent; ell(A[0], A[1], 15 * k, 15 * k); }
  };
  // statement: 5, 10 and 23 people — the number of pairs runs away from the number of people
  VIS.kgraphs = (r, S, k) => {
    [5, 10, 23].forEach((n, j) => {
      const cx = r.x + r.w * (0.2 + j * 0.3), cy = r.y + r.h * 0.42, R = r.h * 0.34, q_ = E.io(clamp(k * 1.6 - j * 0.3));
      drawK(cx, cy, R, n, q_, S.t, { tw: q_ >= 1 ? 1 : 0, nr: n > 12 ? 7 : 10, lw: n > 12 ? 1.4 : 2.5, la: n > 12 ? 0.4 : 0.7, rot: S.t * 0.05 });
      const w1 = tw(n + ' 人 · ', { size: 30, weight: 700 }), w2 = tw(n * (n - 1) / 2 + ' 对', { size: 34, weight: 900 }), x = cx - (w1 + w2) / 2, y = cy + R + 62;
      txt(n + ' 人 · ', x, y, { size: 30, weight: 700, color: COL.dim, alpha: q_ });
      txt(Math.round(n * (n - 1) / 2 * q_) + ' 对', x + w1, y, { size: 34, weight: 900, color: COL.accent, alpha: q_ });
    });
  };
  // outro: all 253 pairs, slowly turning
  VIS.kspin = (r, S, k) => {
    drawK(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.44, N, E.io(k), S.t, { tw: 1, nr: 8, rot: S.t * 0.08, la: 0.35 });
  };
})();
