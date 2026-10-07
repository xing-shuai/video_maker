'use strict';
// "降噪耳机" — two waves that add up to nothing.
//   HERO.cancel  cross-section of an ear cup: noise comes in, the mic hears it, the chip flips it, the speaker
//                plays the flipped wave and the two sum to a flat line (scope traces + level meter below)
//   HERO.delay   the same fixed delay on a long (low-frequency) and a short (high-frequency) wave, and the
//                residual 2·|sin(π·f·τ)| that follows from it
//   VIS.*        title backdrop, statement and outro drawings;  ART.nc*  icons for the flow template
//
// Pure functions of time: nothing is accumulated per frame, timing comes from S.
(() => {
  const TAU = Math.PI * 2, SKIN = '#E8B796', SKIN_D = '#B98360', SHELL = '#1B2030', PAD = '#2A3144';
  const sine = (x0, x1, fn, color, lw = 5, alpha = 1, step = 4) => {
    if (x1 <= x0 || alpha <= 0) return;
    ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    ctx.beginPath();
    for (let x = x0; x < x1; x += step) { const y = fn(x); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.lineTo(x1, fn(x1)); ctx.stroke(); ctx.restore();
  };

  // ============================================================ HERO.cancel
  const SC = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'cancel');
  if (SC) {
    const YC = 385, AMP = 68, LAM = 300, V = 170, K = TAU / LAM;      // wave drawn along x; V = px per second
    const X0 = 110, SH0 = 1170, SH1 = 1240, IN0 = SH1 + 38, CUP1 = 1612;
    const rnd = mulberry(11), dots = [];
    for (let i = 0; i < 640; i++) { const x = X0 + rnd() * (CUP1 - X0), y = 236 + rnd() * 298; if (x > SH0 - 22 && x < IN0 + 6) continue; dots.push([x, y]); }

    HERO.cancel = S => {
      const ph = S.t * V * K, w = x => Math.sin(K * x - ph);
      const g = E.io(S.B(4, 1.5, 0.3)), res = 1 - g;                  // how much of the noise the anti-wave has removed
      const enter = E.out(prog(S.u, 0, 0.8));
      ctx.save(); ctx.globalAlpha *= enter;
      const base = ctx.globalAlpha;
      txt('声音 = 压力波', 110, 186, { size: 50, fam: F.serif, weight: 900, alpha: E.out(S.B(0, 0.7, 0.2)) });

      // air: dots bunch up where the pressure is high. Inside the cup they settle once the waves cancel.
      for (const [x, y] of dots) {
        const a = x > SH1 ? res : 1, c = 0.5 + 0.5 * w(x);
        ctx.globalAlpha = base * (0.2 + 0.42 * (a * c + (1 - a) * 0.35));
        ctx.fillStyle = mix(COL.dim, COL.hot, 0.55 * a * c);
        ell(x + 20 * a * Math.cos(K * x - ph), y, 3.2, 3.2);
      }
      ctx.globalAlpha = base;

      // head, ear and the ear cup (cut open)
      fillR({ x: 1690, y: 214, w: 128, h: 346 }, '#D9A683', 38);
      ctx.fillStyle = SKIN; ell(1680, YC, 44, 98);
      ctx.strokeStyle = SKIN_D; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(1686, YC - 8, 26, Math.PI * 0.55, Math.PI * 1.9); ctx.stroke();
      fillR({ x: SH1 - 6, y: 212, w: 462, h: 30 }, PAD, 12); fillR({ x: SH1 - 6, y: 528, w: 462, h: 30 }, PAD, 12);
      fillR({ x: SH0, y: 212, w: 70, h: 346 }, SHELL, 22); strokeR({ x: SH0, y: 212, w: 70, h: 346 }, COL.faint, 2, 22);

      // the waves themselves
      const rv = E.out(S.B(0, 1.4, 0.3)), ghost = 1 - 0.78 * S.B(4, 0.6, 0.1);
      sine(X0, X0 + (SH0 - X0) * rv, x => YC - AMP * w(x), COL.hot, 6);
      sine(IN0, CUP1, x => YC - AMP * w(x), COL.hot, 6, clamp(rv * 4 - 3) * ghost);
      const pr = E.out(S.B(3, 1.5, 0.2));
      sine(IN0, IN0 + (CUP1 - IN0) * pr, x => YC + AMP * w(x), COL.accent, 6, ghost);
      sine(IN0, CUP1, x => YC - AMP * res * w(x), COL.ink, 7, S.B(4, 0.5, 0.2));

      // cue 0: name the crest and the trough
      const xp = 380 + (((LAM / 4 + S.t * V - 380) % LAM) + LAM) % LAM, edge = clamp(Math.sin(Math.PI * (xp - 380) / LAM) * 5);
      const la = S.B(0, 0.4, 1.0) * (1 - S.B(1, 0.4)) * edge;
      if (la > 0) {
        pill('高压', xp, YC - AMP - 38, { size: 24, weight: 800, bg: COL.hot, color: '#fff', align: 'center', h: 40, rad: 8, alpha: la });
        pill('低压', xp + LAM / 2, YC + AMP + 38, { size: 24, weight: 800, bg: COL.bg, border: COL.dim, color: COL.ink, align: 'center', h: 40, rad: 8, alpha: la });
      }

      // cue 1: microphone on the outside of the shell
      const m1 = E.out(S.B(1, 0.5));
      ctx.fillStyle = mix(COL.faint, COL.accent2, m1); ell(1156, YC, 15, 15);
      if (m1 > 0) {
        for (let j = 0; j < 3; j++) { const k = (S.t * 0.9 + j / 3) % 1; ctx.strokeStyle = rgba(COL.accent2, (1 - k) * 0.8 * m1); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(1156, YC, 24 + k * 44, Math.PI * 0.68, Math.PI * 1.32); ctx.stroke(); }
        line(1084, 268, 1148, 372, COL.accent2, 2, m1);
        pill('麦克风', 1070, 250, { size: 24, weight: 800, bg: COL.accent2, color: COL.bg, align: 'center', h: 42, rad: 8, alpha: m1 });
      }
      // cue 2: chip
      const c2 = E.out(S.B(2, 0.5));
      fillR({ x: 1183, y: 278, w: 44, h: 44 }, mix(PAD, COL.accent, c2), 6);
      for (let j = 0; j < 3; j++) { line(1191 + j * 14, 270, 1191 + j * 14, 278, COL.faint, 3); line(1191 + j * 14, 322, 1191 + j * 14, 330, COL.faint, 3); }
      if (c2 > 0) {
        fillR({ x: 1195, y: 290, w: 20, h: 20 }, COL.bg, 3, 0.35 + 0.3 * Math.sin(S.t * 9));
        line(1160, 372, 1188, 326, COL.accent2, 3, c2, [4, 6]);
        pill('芯片', 1205, 184, { size: 24, weight: 800, bg: COL.bg, border: COL.accent, color: COL.accent, align: 'center', h: 42, rad: 8, alpha: c2 });
      }
      // cue 3: speaker on the inside
      const s3 = E.out(S.B(3, 0.5));
      ctx.fillStyle = mix(PAD, COL.accent, s3); ctx.beginPath(); ctx.moveTo(SH1, 352); ctx.lineTo(SH1 + 34, 326); ctx.lineTo(SH1 + 34, 444); ctx.lineTo(SH1, 418); ctx.closePath(); ctx.fill();
      if (s3 > 0) {
        line(1218, 326, 1246, 350, COL.accent, 3, s3, [4, 6]);
        pill('喇叭', 1340, 494, { size: 24, weight: 800, bg: COL.bg, border: COL.accent, color: COL.accent, align: 'center', h: 40, rad: 8, alpha: s3 });
      }
      pill('主动降噪', 1450, 184, { size: 28, weight: 800, bg: COL.accent, color: COL.bg, align: 'center', h: 48, rad: 10, alpha: E.out(S.F(4, 0.62, 0.5)) });

      // scope: the same three signals as traces
      const R = { x: 110, y: 612, w: 1190, h: 300 }, pa = E.out(S.B(0, 0.6, 0.8));
      ctx.save(); ctx.globalAlpha *= pa;
      fillR(R, COL.panel, 14); strokeR(R, COL.line, 2, 14);
      const ys = [668, 762, 856], AM = 30, LS = 240, KS = TAU / LS, sx0 = R.x + 210, sx1 = R.x + R.w - 30, f = x => Math.sin(KS * (x - sx0) - ph);
      ys.forEach(y => line(sx0, y, sx1, y, COL.line, 2, 1, [4, 8]));
      const r1 = E.out(S.F(0, 0.5, 1.0)), r2 = E.out(S.B(2, 1.2, 0.3)), r3 = S.B(4, 0.5, 0.2);
      txt('噪音', R.x + 28, ys[0] + 9, { size: 26, weight: 700, color: COL.hot, alpha: r1 });
      sine(sx0, sx0 + (sx1 - sx0) * r1, x => ys[0] - AM * f(x), COL.hot, 4);
      if (r2 > 0) {
        txt('相反的波', R.x + 28, ys[1] + 9, { size: 26, weight: 700, color: COL.accent, alpha: r2 });
        sine(sx0, sx0 + (sx1 - sx0) * r2, x => ys[1] + AM * f(x), COL.accent, 4);
        const first = ((LS / 4 + ph / KS) % LS + LS) % LS;             // crests of the noise trace: "你高，我就低"
        for (let x = sx0 + first; x < sx0 + (sx1 - sx0) * r2; x += LS) {
          line(x, ys[0] - AM, x, ys[1] + AM, COL.ink, 2, 0.55, [4, 6]);
          ctx.fillStyle = COL.hot; ell(x, ys[0] - AM, 7, 7); ctx.fillStyle = COL.accent; ell(x, ys[1] + AM, 7, 7);
        }
      }
      if (r3 > 0) {
        txt('相加', R.x + 28, ys[2] + 9, { size: 26, weight: 700, alpha: r3 });
        sine(sx0, sx1, x => ys[2] - AM * res * f(x), COL.ink, 5, r3);
      }
      ctx.restore();
      if (m1 > 0) {                                                    // the mic feeds the scope
        line(1156, 402, 1156, 612, COL.accent2, 2, 0.7 * m1, [4, 6]);
        ctx.fillStyle = COL.accent2; ctx.globalAlpha = base * m1; ell(1156, 402 + ((S.t * 0.8) % 1) * 210, 6, 6); ctx.globalAlpha = base;
      }

      // level meter: what the ear ends up hearing
      ctx.save(); ctx.globalAlpha *= pa;
      txt('耳朵听到', 1350, 660, { size: 26, weight: 700, color: COL.dim });
      const nb = 13, lit = Math.round(res * (0.95 + 0.05 * Math.sin(S.t * 7)) * nb);
      for (let i = 0; i < nb; i++) { const h = 50 + i * 12; fillR({ x: 1350 + i * 35, y: 900 - h, w: 24, h }, i < lit ? mix(COL.accent2, COL.hot, i / (nb - 1)) : COL.line, 5); }
      pill('安静', 1700, 660, { size: 28, weight: 800, bg: COL.bg, border: COL.accent, color: COL.accent, align: 'center', h: 46, rad: 8, alpha: E.out(S.F(4, 0.3, 0.6)) * g });
      ctx.restore();
      ctx.restore();
    };
  }

  // ============================================================ HERO.delay
  const SD = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'delay');
  if (SD) {
    const D = 20, LAMS = [700, 44], AM = 42;                          // the same delay (px) against a long and a short wave
    const P = [{ x: 110, y: 215, w: 830, h: 400 }, { x: 980, y: 215, w: 830, h: 400 }];
    const C = { x: 110, y: 648, w: 1700, h: 262 }, CX0 = 300, CX1 = 1770, CY0 = 884, CH = 200, PMAX = 1.5;
    const PHI = LAMS.map(l => Math.PI * D / l);                       // half the phase error; residual = 2·sin(PHI)
    const cx = phi => CX0 + phi / PMAX * (CX1 - CX0), cy = v => CY0 - v / 2.1 * CH;

    HERO.delay = S => {
      const dl = E.io(S.F(0, 0.45, 1.3)), d = D * dl;
      const focus = [1 - 0.62 * S.B(2, 0.4) * (1 - S.B(3, 0.4)), 1 - 0.62 * S.B(1, 0.4) * (1 - S.B(2, 0.4))];
      txt('有个弱点', 110, 180, { size: 46, fam: F.serif, weight: 900, alpha: E.out(S.B(0, 0.6, 0.2)) * (1 - S.B(3, 0.5)) });
      P.forEach((r, i) => {
        const lam = LAMS[i], k = TAU / lam, x0 = r.x + 30, x1 = r.x + r.w - 30, ya = r.y + 138, yb = r.y + 300;
        const a = E.out(S.B(0, 0.7, 0.15 + i * 0.2)) * focus[i]; if (a <= 0) return;
        const n = x => Math.sin(k * (x - x0)), an = x => -Math.sin(k * (x - x0 - d));
        ctx.save(); ctx.globalAlpha *= a;
        fillR(r, COL.panel, 14); strokeR(r, COL.line, 2, 14);
        pill(i ? '高频' : '低频', r.x + 24, r.y + 38, { size: 26, weight: 800, bg: i ? COL.hot : COL.accent, color: i ? '#fff' : COL.bg, h: 44, rad: 8 });
        sine(x0, x1, x => ya - AM * n(x), COL.hot, 4, 1, 2);
        sine(x0, x1, x => ya - AM * an(x), COL.accent, 4, 1, 2);
        line(x0, yb, x1, yb, COL.line, 2, 1, [4, 8]);
        sine(x0, x1, x => yb - AM * (n(x) + an(x)), COL.ink, 5, 1, 2);
        pill('相加', x0, r.y + 206, { size: 20, weight: 700, bg: COL.panel, color: COL.dim, h: 30, rad: 6, padX: 6 });
        // a playhead keeps reading the three traces
        const xs = x0 + (S.t * 110 + i * 260) % (x1 - x0);
        line(xs, r.y + 74, xs, r.y + r.h - 12, COL.ink, 1.5, 0.28);
        ctx.fillStyle = COL.hot; ell(xs, ya - AM * n(xs), 7, 7); ctx.fillStyle = COL.accent; ell(xs, ya - AM * an(xs), 7, 7); ctx.fillStyle = COL.ink; ell(xs, yb - AM * (n(xs) + an(xs)), 8, 8);
        // the delay: where the trough should be, and where it actually lands
        if (dl > 0.02) {
          const xpk = x0 + lam / 4 + (i ? lam * 8 : 0), yt = ya - AM - 22;
          line(xpk, yt, xpk, ya + AM + 12, COL.ink, 2, 0.8, [4, 5]); line(xpk + d, yt, xpk + d, ya + AM + 12, COL.accent, 2, 0.9, [4, 5]);
          line(xpk, yt, xpk + d, yt, COL.accent2, 6);
          pill('晚一点点', xpk + d / 2, yt - 32, { size: 22, weight: 800, bg: COL.accent2, color: COL.bg, align: 'center', h: 38, rad: 8, alpha: dl * (1 - S.B(1, 0.4)) });
        }
        const va = i ? E.out(S.F(2, 0.6, 0.4)) : E.out(S.F(1, 0.55, 0.4));
        pill(i ? '越叠越响' : '几乎抵消', r.x + r.w - 24, r.y + 38, { size: 24, weight: 800, bg: i ? COL.hot : COL.bg, border: i ? null : COL.accent, color: i ? '#fff' : COL.accent, align: 'right', h: 42, rad: 8, alpha: va });
        ctx.restore();
      });

      // residual noise against frequency, from the same delay: 2·sin(π·f·τ)
      const ca = E.out(S.B(0, 0.7, 0.9)); if (ca <= 0) return;
      ctx.save(); ctx.globalAlpha *= ca;
      fillR(C, COL.panel, 14); strokeR(C, COL.line, 2, 14);
      const xz = cx(Math.PI / 6), z3 = E.out(S.B(3, 0.6)), z4 = E.out(S.B(4, 0.6));
      fillR({ x: CX0, y: cy(2.1), w: xz - CX0, h: CH }, COL.accent, 0, 0.14 * z3);
      fillR({ x: xz, y: cy(2.1), w: CX1 - xz, h: CH }, COL.accent2, 0, 0.1 * z4);
      txt('剩余噪音', 132, 700, { size: 26, weight: 700, color: COL.dim });
      line(CX0, CY0, CX1, CY0, COL.faint, 2);
      line(CX0, cy(1), CX1, cy(1), COL.dim, 2, 0.8, [8, 8]);
      txt('不降噪', 132, cy(1) + 8, { size: 22, color: COL.dim });
      txt('频率 →', CX1, CY0 + 22, { size: 20, color: COL.dim, align: 'right' });
      const v = x => 2 * Math.sin((x - CX0) / (CX1 - CX0) * PMAX), grow = E.io(S.F(0, 0.3, 2.4));
      sine(CX0, CX0 + (CX1 - CX0) * grow, x => cy(v(x)), COL.faint, 3);
      const ma = S.B(1, 0.5), mphi = lerp(PHI[0], PHI[1], E.io(S.F(2, 0.2, 2.2))), mx = cx(mphi);
      if (ma > 0) {
        sine(CX0, Math.min(mx, xz), x => cy(v(x)), COL.accent, 6, ma);
        sine(xz, mx, x => cy(v(x)), COL.hot, 6, ma);
        const my = cy(2 * Math.sin(mphi)), c = mx < xz ? COL.accent : COL.hot, pulse = (S.t * 1.2) % 1;
        ctx.strokeStyle = rgba(c, (1 - pulse) * ma); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(mx, my, 14 + pulse * 22, 0, 7); ctx.stroke();
        ctx.globalAlpha *= ma; ctx.fillStyle = COL.bg; ell(mx, my, 15, 15); ctx.fillStyle = c; ell(mx, my, 10, 10); ctx.globalAlpha /= ma;
      }
      pill('发动机嗡嗡', (CX0 + xz) / 2, cy(1.7), { size: 26, weight: 800, bg: COL.accent, color: COL.bg, align: 'center', h: 46, rad: 8, alpha: z3 });
      pill('说话尖叫', 1250, cy(0.5), { size: 26, weight: 800, bg: COL.hot, color: '#fff', align: 'center', h: 46, rad: 8, alpha: z4 });
      pill('耳罩硬挡', 1470, cy(0.5), { size: 26, weight: 800, bg: COL.accent2, color: COL.bg, align: 'center', h: 46, rad: 8, alpha: E.out(S.F(4, 0.55, 0.5)) });
      arrow(1338, cy(0.5), 1392, cy(0.5), COL.dim, 3, E.out(S.F(4, 0.55, 0.5)), 12);
      ctx.restore();
    };
  }

  // ============================================================ VIS — small drawings for template slots
  // title backdrop: a rumble that runs into the headphone and goes flat
  VIS.hum = (r, S) => {
    const y = r.y + r.h * 0.935, xm = r.x + r.w * 0.56;
    const env = x => 1 - E.sm(clamp((x - xm) / (r.w * 0.16)));
    sine(r.x, r.x + r.w, x => y - 30 * env(x) * (Math.sin(x * 0.012 - S.t * 2.4) + 0.5 * Math.sin(x * 0.031 - S.t * 3.3)), COL.hot, 7, 1, 6);
    ctx.strokeStyle = COL.accent; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(xm + r.w * 0.2, y, 62, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke();
  };
  // statement: two opposite waves zip together into a flat line
  VIS.sum = (r, S, k) => {
    const yc = r.y + r.h * 0.52, A = r.h * 0.3, x0 = r.x + 80, x1 = r.x + r.w - 80, xm = lerp(x1, x0 + (x1 - x0) * 0.38, k);
    const env = x => 1 - E.sm(clamp((x - xm) / 280)), w = x => Math.sin(x * 0.016 - S.t * 2.4);
    sine(x0, x1, x => yc - A * env(x) * w(x), COL.hot, 7);
    sine(x0, x1, x => yc + A * env(x) * w(x), COL.accent, 7);
    sine(xm + 270, x1, () => yc, COL.ink, 8, k);
  };
  // outro: a head with headphones; the noise fades out before it reaches the ears
  VIS.cup = (r, S, k) => {
    const cx = r.x + r.w / 2, cy = r.y + r.h * 0.56, R = r.h * 0.27;
    ctx.save(); ctx.globalAlpha *= k;
    ctx.fillStyle = SKIN; ell(cx, cy, R * 0.82, R);
    ctx.strokeStyle = COL.ink; ctx.lineWidth = R * 0.14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy - R * 0.1, R * 1.08, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    for (const s of [-1, 1]) {
      fillR({ x: cx + s * R * 0.98 - R * 0.21, y: cy - R * 0.5, w: R * 0.42, h: R }, COL.accent, R * 0.16);
      for (let j = 0; j < 4; j++) {
        const u = (S.t * 0.45 + j / 4) % 1, dist = lerp(r.w * 0.44, R * 0.5, u), mid = s > 0 ? 0 : Math.PI;
        ctx.strokeStyle = rgba(COL.hot, Math.pow(1 - u, 1.6) * 0.9); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx + s * R * 1.1, cy, dist, mid - 0.5, mid + 0.5); ctx.stroke();
      }
    }
    ctx.restore();
  };

  // ============================================================ ART — icons for the flow template (100×100)
  const stroke = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  ART.ncMic = { w: 100, h: 100, align: 'center', draw() {
    fillR({ x: 37, y: 12, w: 26, h: 50 }, COL.ink, 13);
    stroke(COL.ink, 5); ctx.beginPath(); ctx.arc(50, 46, 25, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
    line(50, 71, 50, 88, COL.ink, 5); line(36, 88, 64, 88, COL.ink, 5);
  } };
  ART.ncChip = { w: 100, h: 100, align: 'center', draw() {
    for (let j = 0; j < 3; j++) { const p = 36 + j * 14; line(p, 14, p, 86, COL.dim, 4); line(14, p, 86, p, COL.dim, 4); }
    fillR({ x: 24, y: 24, w: 52, h: 52 }, COL.accent, 8); fillR({ x: 38, y: 38, w: 24, h: 24 }, COL.bg, 4, 0.5);
  } };
  ART.ncSpk = { w: 100, h: 100, align: 'center', draw(p, t = 0) {
    ctx.fillStyle = COL.ink; ctx.beginPath(); ctx.moveTo(14, 38); ctx.lineTo(32, 38); ctx.lineTo(54, 20); ctx.lineTo(54, 80); ctx.lineTo(32, 62); ctx.lineTo(14, 62); ctx.closePath(); ctx.fill();
    for (let j = 0; j < 2; j++) { stroke(rgba(COL.accent, 0.55 + 0.45 * Math.sin(t * 5 - j * 1.3)), 5); ctx.beginPath(); ctx.arc(54, 50, 14 + j * 14, -0.75, 0.75); ctx.stroke(); }
  } };
  ART.ncEar = { w: 100, h: 100, align: 'center', draw() {
    ctx.fillStyle = SKIN; ell(50, 50, 27, 40);
    stroke(SKIN_D, 5); ctx.beginPath(); ctx.arc(53, 44, 15, Math.PI * 0.6, Math.PI * 1.95); ctx.stroke();
    ctx.beginPath(); ctx.arc(50, 62, 7, Math.PI * 1.1, Math.PI * 2.1); ctx.stroke();
  } };
})();
