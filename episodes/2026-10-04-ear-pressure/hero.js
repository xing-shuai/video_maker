'use strict';
// "飞机一下降，耳朵为什么会胀" — two hero scenes and two small drawings, all built on one cross-section of the ear:
//   HERO.ear      ear canal | eardrum | middle ear | Eustachian tube → back of the nose. Air dots on both sides show the
//                 pressure; the eardrum bends towards the lower side. Right: the flight profile and two pressure bars.
//   HERO.descent  cabin pressure climbing through the descent against the middle ear's staircase (one step per swallow);
//                 the shaded gap is what the eardrum feels. Below: the ear live, a gap meter, and where else it happens.
//   VIS.earloop   the ear on a loop (pressure builds, a swallow evens it out): title frame, outro backdrop
//   VIS.drum      just the membrane between two crowds of air dots: statement
// Pure functions of time; the dot layouts are fixed at load.
(() => {
  const AIR = '#070B13', SKIN = '#E58C9A', BONE = '#F3E6D2';
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const bell = k => Math.sin(Math.PI * clamp(k));
  const mixH = (a, b, t) => {                                // like mix(), but returns #rrggbb so the result can be mixed again
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = sh => Math.round(lerp((x >> sh) & 255, (y >> sh) & 255, clamp(t)));
    return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
  };
  const EW = 1100, EH = 760;                                // the ear is drawn in this box, then scaled into place
  const rnd = mulberry(7), OUT = [], INN = [], PHX = [];
  for (let i = 0; i < 96; i++) OUT.push(i % 3 ? { x: 168 + rnd() * 330, y: 334 + rnd() * 92 } : { x: 16 + rnd() * 62, y: 30 + rnd() * 700 });
  while (INN.length < 44) { const a = rnd() * 2 - 1, b = rnd() * 2 - 1; if (a * a + b * b < 1) INN.push({ x: 648 + a * 92, y: 380 + b * 86 }); }
  for (let i = 0; i < 16; i++) PHX.push({ x: 962 + rnd() * 120, y: 642 + rnd() * 104 });
  const T0 = [735, 468], T1 = [850, 500], T2 = [985, 655];   // the tube: middle ear → back of the nose
  const tubePt = s => { const a = (1 - s) * (1 - s), b = 2 * s * (1 - s), c = s * s; return [a * T0[0] + b * T1[0] + c * T2[0], a * T0[1] + b * T1[1] + c * T2[1]]; };
  const tubePath = () => { ctx.beginPath(); ctx.moveTo(T0[0], T0[1]); ctx.quadraticCurveTo(T1[0], T1[1], T2[0], T2[1]); };
  const dens = p => clamp((p - 0.42) / 0.58);                // exaggerated: fewer dots = lower pressure

  // e: { pout, pin, t, open 0–1, flow (−1 air leaving … +1 air entering), bk (eardrum bend −1 in … +1 out; default from pin − pout),
  //      hi (1 middle ear, 2 tube), hiA, swollen 0–1 }
  function drawEar(e) {
    const t = e.t, bk = e.bk ?? clamp((e.pin - e.pout) / 0.4, -1, 1), b = bk * 46, open = e.open || 0, sw = e.swollen || 0;
    const box = { x: 0, y: 0, w: EW, h: EH };
    ctx.save(); rr(box, 26); ctx.clip();
    fillR(box, mix(COL.bg, COL.panel, 0.7));
    // the head: everything right of the outer ear
    ctx.fillStyle = mix(COL.bg, SKIN, 0.4);
    ctx.beginPath(); ctx.moveTo(150, 0); ctx.bezierCurveTo(88, 90, 92, 240, 150, 318); ctx.lineTo(150, 442);
    ctx.bezierCurveTo(96, 520, 92, 660, 150, EH); ctx.lineTo(EW, EH); ctx.lineTo(EW, 0); ctx.closePath(); ctx.fill();
    // inner ear, only as a landmark
    ctx.save(); ctx.strokeStyle = rgba(BONE, 0.16); ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath();
    for (let a = 0; a < 13; a += 0.2) { const r = 10 + a * 6.5, x = 905 + Math.cos(a) * r, y = 300 + Math.sin(a) * r * 0.9; a ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
    // air spaces: canal, middle ear, back of the nose
    fillR({ x: 150, y: 320, w: 376, h: 120 }, AIR);
    ctx.fillStyle = AIR; ctx.beginPath(); ctx.moveTo(152, 320); ctx.lineTo(96, 286); ctx.lineTo(96, 474); ctx.lineTo(152, 440); ctx.closePath(); ctx.fill();
    fillR({ x: 516, y: 270, w: 246, h: 220 }, AIR, 70);
    fillR({ x: 940, y: 622, w: 220, h: 200 }, AIR, 44);
    if (e.hi === 1 && e.hiA > 0) strokeR({ x: 516, y: 270, w: 246, h: 220 }, COL.accent2, 6, 70, e.hiA * (0.65 + 0.35 * Math.sin(t * 5)));
    // the tube: a soft wall, and a channel that is open near the ear and collapsed further down
    ctx.save(); ctx.lineCap = 'round';
    if (e.hi === 2 && e.hiA > 0) { ctx.strokeStyle = rgba(COL.accent, 0.5 * e.hiA * (0.65 + 0.35 * Math.sin(t * 5))); ctx.lineWidth = 64; tubePath(); ctx.stroke(); }
    ctx.strokeStyle = mixH(mixH(COL.bg, SKIN, 0.66), COL.hot, 0.6 * sw); ctx.lineWidth = 44 + 8 * sw; tubePath(); ctx.stroke();
    ctx.strokeStyle = AIR;
    for (let i = 0; i < 40; i++) {
      const s = i / 40, p = tubePt(s), q = tubePt(s + 1 / 40);
      ctx.lineWidth = lerp(24, lerp(3, 24, open), clamp((s - 0.28) / 0.16));
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
    }
    ctx.restore();
    // air
    const jig = (d, i) => [d.x + 5 * Math.sin(t * 2.1 + i * 1.7), d.y + 5 * Math.cos(t * 1.8 + i * 2.3)];
    ctx.fillStyle = rgba(COL.accent, 0.9);
    const no = Math.round(OUT.length * dens(e.pout)), np = Math.round(PHX.length * dens(e.pout)), ni = Math.round(INN.length * dens(e.pin));
    for (let i = 0; i < no; i++) { const p = jig(OUT[i], i); ell(p[0], p[1], 5.5, 5.5); }
    for (let i = 0; i < np; i++) { const p = jig(PHX[i], i + 200); ell(p[0], p[1], 5.5, 5.5); }
    ctx.fillStyle = rgba(COL.accent2, 0.95);
    for (let i = 0; i < ni; i++) { const p = jig(INN[i], i + 400); ell(p[0], p[1], 5.5, 5.5); }
    const fl = e.flow || 0;
    if (Math.abs(fl) > 0.02) {
      ctx.fillStyle = rgba(fl > 0 ? COL.accent : COL.accent2, Math.min(1, Math.abs(fl) * 1.6));
      for (let i = 0; i < 6; i++) { let s = (t * 0.9 + i / 6) % 1; if (fl > 0) s = 1 - s; const p = tubePt(s); ell(p[0], p[1], 6.5, 6.5); }
    }
    // the little bones riding on the eardrum
    ctx.save(); ctx.strokeStyle = rgba(BONE, 0.55); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(522 - b * 0.9, 384); ctx.lineTo(592 - b * 0.5, 346); ctx.lineTo(652 - b * 0.25, 372); ctx.lineTo(742, 352); ctx.stroke(); ctx.restore();
    // the eardrum, and the push on it
    const k = Math.abs(bk);
    ctx.save(); ctx.strokeStyle = mix(BONE, COL.hot, clamp(k * 1.3)); ctx.lineWidth = 10; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(520, 316); ctx.quadraticCurveTo(520 - 2 * b, 380, 520, 444); ctx.stroke(); ctx.restore();
    if (k > 0.08) for (const y of [350, 380, 410]) {
      const len = 34 + 70 * k, tip = 520 - b * (y === 380 ? 1 : 0.75);
      if (bk < 0) arrow(tip - 20 - len, y, tip - 18, y, COL.hot, 6, clamp(k * 2), 16);
      else arrow(tip + 20 + len, y, tip + 18, y, COL.hot, 6, clamp(k * 2), 16);
    }
    ctx.restore();
    strokeR(box, COL.line, 2, 26);
  }
  const earIn = (r, e) => {                                  // fit the ear into a rectangle
    const s = Math.min(r.w / EW, r.h / EH);
    ctx.save(); ctx.translate(r.x + (r.w - EW * s) / 2, r.y + (r.h - EH * s) / 2); ctx.scale(s, s); drawEar(e); ctx.restore();
  };
  function plane(x, y, ang, s, color) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(0, 0, 30, 6.5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(-10, -26); ctx.lineTo(-18, -26); ctx.lineTo(-8, 0); ctx.lineTo(-18, 26); ctx.lineTo(-10, 26); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-30, -12); ctx.lineTo(-34, -12); ctx.lineTo(-30, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  const tag = (s, x, y, a, o = {}) => pill(s, x, y, Object.assign({ size: 26, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 46, rad: 8, alpha: a }, o));

  // ============================================================ HERO.ear
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'ear')) {
    const M = { x: 100, y: 150, w: EW, h: EH };
    const alt = ph => sm(0.08, 0.42, ph) - sm(0.58, 0.92, ph);
    HERO.ear = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, enter = E.out(prog(u, 0, 0.8));
      const ph = 0.04 + 0.46 * E.io(prog(u, c(2), c(2) + 0.6 * d(2))) + 0.46 * E.io(prog(u, c(3), c(4) + 0.3 * d(4)));
      const pout = 1 - 0.4 * alt(ph);
      const ventK = prog(u, c(2) + 0.3 * d(2), c(2) + 0.92 * d(2)), fillK = prog(u, c(5) + 0.44 * d(5), c(5) + 0.76 * d(5));
      const pin = 1 - 0.4 * E.io(ventK) + 0.4 * E.io(fillK);
      const tPop = c(5) + 0.76 * d(5);
      const swOpen = E.out(prog(u, c(5) + 0.36 * d(5), c(5) + 0.36 * d(5) + 0.35)) * (1 - E.io(prog(u, tPop + 0.5, tPop + 1.1)));
      const open = Math.max(0.7 * bell(ventK), swOpen), flow = bell(fillK) - bell(ventK);
      const hi = u < c(1) ? 1 : 2, hiA = hi === 1 ? E.out(S.B(0, 0.5, 0.2)) * (1 - S.B(1, 0.4)) : E.out(S.B(1, 0.5)) * (1 - S.B(2, 0.4));
      const diff = pin - pout;
      ctx.save(); ctx.globalAlpha *= enter;
      ctx.save(); ctx.translate(M.x, M.y); drawEar({ pout, pin, t: S.t, open, flow, hi, hiA }); ctx.restore();

      // labels on the ear
      const X = x => M.x + x, Y = y => M.y + y, a0 = E.out(S.B(0, 0.5, 0.3)), a1 = E.out(S.B(1, 0.5, 0.2));
      txt('耳道', X(330), Y(296), { size: 26, weight: 700, color: COL.dim, align: 'center', alpha: enter });
      txt('鼓膜', X(520), Y(500), { size: 26, weight: 700, color: BONE, align: 'center', alpha: enter });
      tag('中耳', X(640), Y(226), a0, { bg: COL.accent2 });
      tag('咽鼓管', X(1000), Y(436), a1, { bg: COL.accent });
      txt('鼻子后面', X(1010), Y(600), { size: 26, weight: 700, color: COL.dim, align: 'center', alpha: a1 });
      const shut = E.out(S.F(1, 0.55, 0.5)) * (1 - S.B(2, 0.4));
      if (shut > 0) tag('平时关着', X(800), Y(610), shut, { bg: COL.bg, border: COL.accent, color: COL.accent });
      const vent = bell(ventK);
      if (vent > 0) tag('气自己溜出去', X(770), Y(610), clamp(vent * 2), { bg: COL.accent2 });
      const stuck = E.out(S.B(4, 0.5, 0.3)) * (1 - S.B(5, 0.4));
      if (stuck > 0) { tag('气进不来', X(790), Y(610), stuck, { bg: COL.hot, color: '#fff' }); const p = tubePt(0.72), w = 16; line(X(p[0]) - w, Y(p[1]) - w, X(p[0]) + w, Y(p[1]) + w, COL.hot, 7, stuck); line(X(p[0]) - w, Y(p[1]) + w, X(p[0]) + w, Y(p[1]) - w, COL.hot, 7, stuck); }
      if (swOpen > 0) {                                      // the muscle pulling the tube open
        const p = tubePt(0.62), px = X(p[0]), py = Y(p[1]);
        arrow(px + 22, py - 22, px + 22 + 52 * swOpen, py - 22 - 52 * swOpen, COL.mint, 7, swOpen, 18);
        arrow(px - 22, py + 22, px - 22 - 52 * swOpen, py + 22 + 52 * swOpen, COL.mint, 7, swOpen, 18);
        tag('吞咽', X(700), Y(668), swOpen, { bg: COL.mint });
      }
      const pk = prog(u, tPop, tPop + 0.9);
      if (pk > 0 && pk < 1) {
        for (let j = 0; j < 2; j++) { const q = clamp(pk * 1.3 - j * 0.25); if (q > 0 && q < 1) { ctx.strokeStyle = rgba(COL.mint, 1 - q); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(X(520), Y(380), 30 + q * 150, 0, 7); ctx.stroke(); } }
        txt('啵', X(440), Y(230) - 30 * E.out(pk), { size: 96, weight: 900, color: COL.mint, align: 'center', alpha: bell(pk) });
      }

      // ---- right: where the plane is
      const R = { x: 1250, y: 150, w: 570, h: 330 };
      fillR(R, mix(COL.bg, COL.panel, 0.7), 22); strokeR(R, COL.line, 2, 22);
      txt('高度', R.x + 28, R.y + 48, { size: 24, weight: 700, color: COL.dim });
      const gx = p => R.x + 50 + p * (R.w - 100), gy = p => R.y + R.h - 56 - alt(p) * (R.h - 150);
      line(R.x + 30, R.y + R.h - 40, R.x + R.w - 30, R.y + R.h - 40, COL.faint, 3);
      ctx.save(); ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.strokeStyle = rgba(COL.ink, 0.18); ctx.setLineDash([4, 12]); ctx.beginPath(); for (let p = 0; p <= 1.001; p += 0.02) p ? ctx.lineTo(gx(p), gy(p)) : ctx.moveTo(gx(p), gy(p)); ctx.stroke();
      ctx.setLineDash([]); ctx.strokeStyle = COL.accent; ctx.beginPath(); for (let p = 0; p <= ph; p += 0.01) p ? ctx.lineTo(gx(p), gy(p)) : ctx.moveTo(gx(p), gy(p)); ctx.lineTo(gx(ph), gy(ph)); ctx.stroke();
      ctx.restore();
      plane(gx(ph), gy(ph) - 16, Math.atan2(gy(ph + 0.01) - gy(ph - 0.01), gx(ph + 0.01) - gx(ph - 0.01)), 1.5, COL.ink);

      // ---- right: the two pressures side by side
      const Q = { x: 1250, y: 510, w: 570, h: 400 }, base = Q.y + 318, full = 250, bw = 120, x1 = Q.x + 56, x2 = Q.x + 226;
      fillR(Q, mix(COL.bg, COL.panel, 0.7), 22); strokeR(Q, COL.line, 2, 22);
      txt('气压', Q.x + 28, Q.y + 46, { size: 24, weight: 700, color: COL.dim });
      const h1p = pout * full, h2p = pin * full;
      fillR({ x: x1, y: base - h1p, w: bw, h: h1p }, COL.accent, 10); fillR({ x: x2, y: base - h2p, w: bw, h: h2p }, COL.accent2, 10);
      txt('外面', x1 + bw / 2, base + 50, { size: 28, weight: 800, align: 'center' });
      txt('中耳', x2 + bw / 2, base + 50, { size: 28, weight: 800, align: 'center' });
      const k = clamp(Math.abs(diff) / 0.1), bxk = Q.x + 400;
      if (k > 0.02) {
        line(x1 + bw / 2, base - h1p, bxk, base - h1p, COL.hot, 3, k, [8, 8]); line(x2 + bw / 2, base - h2p, bxk, base - h2p, COL.hot, 3, k, [8, 8]);
        line(bxk, base - h1p, bxk, base - h2p, COL.hot, 10, k);
      }
      const word = diff > 0.04 ? '往外鼓' : diff < -0.04 ? '往里凹' : '平衡';
      tag(word, Q.x + 470, base - 140, 1, { bg: word === '平衡' ? COL.mint : COL.hot, color: word === '平衡' ? COL.bg : '#fff', size: 28, h: 52 });
      ctx.restore();
    };
  }

  // ============================================================ HERO.descent
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'descent')) {
    const C = { x: 100, y: 150, w: 1720, h: 430 }, P0 = 0.76, PR = 0.24, GMAX = 0.085;
    HERO.descent = S => {
      const u = S.u, dur = S.dur, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, enter = E.out(prog(u, 0, 0.8));
      const ev = [[0, 0.22, 1], [0, 0.48, 1], [0, 0.74, 1], [0, 0.98, 1], [1, 0.3, 0], [1, 0.68, 0], [2, 0.12, 1]].map(([i, f, ok]) => ({ t: c(i) + f * d(i), ok }));
      const pOut = t => P0 + PR * clamp(t / dur);
      const pIn = t => { let v = pOut(0); for (const e of ev) if (e.ok && t >= e.t) v = lerp(v, pOut(e.t), E.out(clamp((t - e.t) / 0.2))); return v; };
      const xm = t => C.x + 50 + (t / dur) * (C.w - 250), ym = p => C.y + C.h - 70 - (p - 0.74) / 0.28 * (C.h - 130);
      const gap = pOut(u) - pIn(u), gk = clamp(gap / GMAX);
      let lastOk = -9, lastFail = -9; for (const e of ev) if (u >= e.t) { if (e.ok) lastOk = e.t; else lastFail = e.t; }
      const cold = E.out(S.B(1, 0.6)) * (1 - E.io(S.B(2, 0.5)));
      ctx.save(); ctx.globalAlpha *= enter;

      // ---- the two pressures over the descent
      fillR(C, mix(COL.bg, COL.panel, 0.7), 22); strokeR(C, COL.line, 2, 22);
      txt('气压', C.x + 28, C.y + 48, { size: 24, weight: 700, color: COL.dim });
      arrow(C.x + 50, C.y + C.h - 34, C.x + C.w - 40, C.y + C.h - 34, COL.faint, 3, 1, 14);
      txt('下降中', C.x + C.w - 60, C.y + C.h - 50, { size: 22, weight: 700, color: COL.dim, align: 'right' });
      line(xm(0), ym(pOut(0)), xm(dur), ym(pOut(dur)), rgba(COL.accent, 0.3), 4, 1, [4, 12]);
      const N = Math.max(2, Math.ceil(u / 0.04));
      ctx.save(); ctx.fillStyle = rgba(COL.hot, 0.32); ctx.beginPath();
      for (let i = 0; i <= N; i++) { const t = u * i / N; i ? ctx.lineTo(xm(t), ym(pOut(t))) : ctx.moveTo(xm(t), ym(pOut(t))); }
      for (let i = N; i >= 0; i--) { const t = u * i / N; ctx.lineTo(xm(t), ym(pIn(t))); }
      ctx.closePath(); ctx.fill();
      ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.strokeStyle = COL.accent2; ctx.beginPath(); for (let i = 0; i <= N; i++) { const t = u * i / N; i ? ctx.lineTo(xm(t), ym(pIn(t))) : ctx.moveTo(xm(t), ym(pIn(t))); } ctx.stroke();
      ctx.strokeStyle = COL.accent; ctx.beginPath(); for (let i = 0; i <= N; i++) { const t = u * i / N; i ? ctx.lineTo(xm(t), ym(pOut(t))) : ctx.moveTo(xm(t), ym(pOut(t))); } ctx.stroke();
      ctx.restore();
      ev.forEach(e => {
        if (u < e.t) return;
        const x = xm(e.t), k = E.back(clamp((u - e.t) / 0.3)), y = C.y + C.h - 78;
        line(x, ym(pOut(e.t)), x, y - 24, e.ok ? COL.mint : COL.hot, 2, 0.6, [6, 8]);
        ctx.fillStyle = e.ok ? COL.mint : COL.hot; ell(x, y, 24 * k, 24 * k);
        txt(e.ok ? '咽' : '✕', x, y + 1, { size: 26 * k, weight: 900, color: e.ok ? COL.bg : '#fff', align: 'center', base: 'middle' });
        const q = clamp((u - e.t) / 0.7); if (e.ok && q < 1) { ctx.strokeStyle = rgba(COL.mint, 1 - q); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, ym(pOut(e.t)), 10 + q * 60, 0, 7); ctx.stroke(); }
      });
      const hx = xm(u), yo = ym(pOut(u)), yi = ym(pIn(u));
      ctx.fillStyle = COL.accent; ell(hx, yo, 10, 10); ctx.fillStyle = COL.accent2; ell(hx, yi, 10, 10);
      pill('机舱气压', hx + 22, yo - 44, { size: 24, weight: 800, bg: COL.accent, color: COL.bg, h: 42, rad: 8 });
      pill('中耳', hx + 22, yi + 8, { size: 24, weight: 800, bg: COL.accent2, color: COL.bg, h: 42, rad: 8 });

      // ---- the ear, live
      const ER = { x: 100, y: 610, w: 434, h: 300 };
      const so = bell(clamp((u - lastOk) / 0.9)), shake = bell(clamp((u - lastFail) / 0.5));
      earIn(ER, { pout: 0.6 + (pOut(u) - P0) / PR * 0.4, pin: 0.6 + (pIn(u) - P0) / PR * 0.4, t: S.t, bk: -gk, open: Math.max(so, 0.12 * shake), flow: so, swollen: cold });
      if (cold > 0) tag('感冒鼻塞', ER.x + ER.w * 0.62, ER.y + 22, cold, { bg: COL.hot, color: '#fff', size: 24, h: 42 });

      // ---- how big the gap is right now
      const G = { x: 560, y: 610, w: 330, h: 300 };
      fillR(G, mix(COL.bg, COL.panel, 0.7), 22); strokeR(G, COL.line, 2, 22);
      txt('压差', G.x + 28, G.y + 50, { size: 26, weight: 800, color: COL.dim });
      const tr = { x: G.x + 34, y: G.y + 226, w: G.w - 68, h: 34 };
      fillR(tr, rgba(COL.ink, 0.1), 17); if (gk > 0.03) fillR({ x: tr.x, y: tr.y, w: Math.max(34, tr.w * gk), h: tr.h }, mix(COL.sun, COL.hot, gk), 17);
      emoji(gk > 0.62 ? '😣' : gk > 0.3 ? '😐' : '😌', G.x + G.w / 2, G.y + 136 + Math.sin(S.t * 22) * 5 * (gk > 0.62 ? 1 : 0), 110);

      // ---- where it happens
      const B = { x: 916, y: 610, w: 904, h: 300 }, x2k = E.io(S.B(2, 0.7, 0.2));
      if (x2k < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - x2k; rr(B, 22); ctx.clip();
        fillR(B, mix(COL.bg, COL.blue, 0.16));
        for (let i = 0; i < 5; i++) { const cx = B.x + ((h1(i + 3) * B.w + S.t * (14 + i * 5)) % (B.w + 200)) - 100, cy = B.y + 50 + h1(i * 7 + 1) * 130; ctx.fillStyle = rgba(COL.ink, 0.1); ell(cx, cy, 70, 20); ell(cx + 40, cy - 14, 44, 18); }
        fillR({ x: B.x, y: B.y + B.h - 34, w: B.w, h: 34 }, mix(COL.bg, COL.mint, 0.3));
        const ax = B.x + 80, ay = B.y + 56, bx2 = B.x + B.w - 90, by2 = B.y + B.h - 58, f = clamp(u / dur);
        line(ax, ay, bx2, by2, rgba(COL.ink, 0.3), 3, 1, [6, 12]);
        plane(lerp(ax, bx2, f), lerp(ay, by2, f) - 6, Math.atan2(by2 - ay, bx2 - ax), 2.3, COL.ink);
        ctx.restore();
        tag('飞机下降', B.x + B.w - 100, B.y + 20, 1 - x2k, { bg: COL.accent, size: 24, h: 42 });
      }
      if (x2k > 0) {
        const cw = (B.w - 26) / 2, A1 = { x: B.x, y: B.y, w: cw, h: B.h }, A2 = { x: B.x + cw + 26, y: B.y, w: cw, h: B.h }, q = (S.t % 3.2) / 3.2;
        ctx.save(); ctx.globalAlpha *= x2k;
        // coming down a mountain
        ctx.save(); rr(A1, 22); ctx.clip(); fillR(A1, mix(COL.bg, COL.blue, 0.16));
        ctx.fillStyle = mix(COL.bg, COL.mint, 0.34); ctx.beginPath(); ctx.moveTo(A1.x - 20, A1.y + A1.h); ctx.lineTo(A1.x + 110, A1.y + 50); ctx.lineTo(A1.x + A1.w - 30, A1.y + A1.h - 34); ctx.lineTo(A1.x + A1.w, A1.y + A1.h - 34); ctx.lineTo(A1.x + A1.w, A1.y + A1.h); ctx.closePath(); ctx.fill();
        const mx = lerp(A1.x + 130, A1.x + A1.w - 50, q), my = lerp(A1.y + 62, A1.y + A1.h - 44, q), ma = Math.atan2(A1.h - 106, A1.w - 180);
        ctx.save(); ctx.translate(mx, my); ctx.rotate(ma); fillR({ x: -30, y: -30, w: 60, h: 24 }, COL.ink, 8); fillR({ x: -18, y: -44, w: 34, h: 18 }, COL.ink, 7); ctx.fillStyle = AIR; ell(-16, -5, 8, 8); ell(16, -5, 8, 8); ctx.restore();
        ctx.restore(); strokeR(A1, COL.line, 2, 22);
        // a train going into a tunnel
        ctx.save(); rr(A2, 22); ctx.clip(); fillR(A2, mix(COL.bg, COL.blue, 0.16));
        const ty = A2.y + A2.h - 60, tx = A2.x + A2.w * 0.58;
        fillR({ x: A2.x, y: ty, w: A2.w, h: 60 }, mix(COL.bg, COL.mint, 0.3));
        const nose = lerp(A2.x - 40, tx + 330, q);
        ctx.save(); ctx.beginPath(); ctx.rect(A2.x, A2.y, tx - A2.x + 30, A2.h); ctx.clip();
        fillR({ x: nose - 320, y: ty - 54, w: 320, h: 50 }, COL.ink, 14); ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.moveTo(nose - 30, ty - 54); ctx.quadraticCurveTo(nose + 40, ty - 40, nose + 46, ty - 4); ctx.lineTo(nose - 30, ty - 4); ctx.closePath(); ctx.fill();
        for (let i = 0; i < 6; i++) fillR({ x: nose - 300 + i * 46, y: ty - 44, w: 30, h: 16 }, COL.accent, 4);
        ctx.restore();
        ctx.fillStyle = mix(COL.bg, COL.mint, 0.34); ctx.beginPath(); ctx.moveTo(tx - 10, ty); ctx.quadraticCurveTo(tx + 10, A2.y + 40, A2.x + A2.w, A2.y + 30); ctx.lineTo(A2.x + A2.w, ty); ctx.closePath(); ctx.fill();
        ctx.fillStyle = AIR; ctx.beginPath(); ctx.ellipse(tx + 34, ty, 30, 76, 0, Math.PI, 0); ctx.fill();
        const hit = clamp((nose - tx) / 260); if (hit > 0 && hit < 1) for (let j = 0; j < 2; j++) { const w = clamp(hit * 1.4 - j * 0.3); if (w > 0 && w < 1) { ctx.strokeStyle = rgba(COL.hot, 1 - w); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(tx + 20, ty - 34, 20 + w * 90, Math.PI * 0.6, Math.PI * 1.4); ctx.stroke(); } }
        ctx.restore(); strokeR(A2, COL.line, 2, 22);
        ctx.restore();
        tag('下山', A1.x + A1.w - 70, A1.y + 20, x2k, { bg: COL.accent, size: 24, h: 42 });
        tag('高铁进隧道', A2.x + 110, A2.y + 20, x2k, { bg: COL.accent, size: 24, h: 42 });
      }
      ctx.restore();
    };
  }

  // ============================================================ VIS
  // the ear on a loop: the outside pressure builds, the eardrum bends in, one swallow evens it out
  VIS.earloop = (r, S, k) => {
    const q = (S.t % 5) / 5, up = E.io(clamp(q / 0.5)), sw = clamp((q - 0.6) / 0.14), hold = 1 - clamp((q - 0.93) / 0.07);
    const pout = lerp(0.6, 1, up * hold), pin = lerp(0.6, 1, E.io(sw) * hold);
    ctx.save(); ctx.globalAlpha *= k;
    earIn({ x: r.x + r.w * 0.03, y: r.y + r.h * 0.03, w: r.w * 0.94, h: r.h * 0.94 }, { pout, pin, t: S.t, open: bell(clamp((q - 0.58) / 0.26)), flow: bell(sw) });
    ctx.restore();
  };
  // only the membrane, between a crowded side and a thin side that fills up
  const DR = []; { const r2 = mulberry(21); for (let i = 0; i < 80; i++) DR.push([r2(), r2()]); }
  VIS.drum = (r, S, k) => {
    const q = (S.t % 4.4) / 4.4, f = E.io(clamp((q - 0.3) / 0.35)) * (1 - clamp((q - 0.94) / 0.06)), cx = r.x + r.w / 2, b = (1 - f) * r.w * 0.05;
    ctx.save(); ctx.globalAlpha *= k;
    const dot = (d, i, left) => { const x = (left ? r.x + r.w * 0.08 : cx + r.w * 0.06) + d[0] * r.w * 0.36, y = r.y + r.h * 0.1 + d[1] * r.h * 0.8; ell(x + 4 * Math.sin(S.t * 2 + i), y + 4 * Math.cos(S.t * 1.7 + i * 2), r.h * 0.03, r.h * 0.03); };
    ctx.fillStyle = rgba(COL.accent, 0.9); for (let i = 0; i < 40; i++) dot(DR[i], i, true);
    ctx.fillStyle = rgba(COL.accent2, 0.95); for (let i = 0; i < Math.round(lerp(12, 40, f)); i++) dot(DR[40 + i], i + 50, false);
    ctx.strokeStyle = mix(BONE, COL.hot, 1 - f); ctx.lineWidth = Math.max(5, r.h * 0.045); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, r.y + r.h * 0.04); ctx.quadraticCurveTo(cx + 2 * b, r.y + r.h / 2, cx, r.y + r.h * 0.96); ctx.stroke();
    ctx.restore();
  };
})();
