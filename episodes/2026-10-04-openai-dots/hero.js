'use strict';
// "这个 AI 不等你开口" (OpenAI Dots) — three hero scenes and five small drawings:
//   HERO.day    one day, 08:00 → 08:00. A chatbot lights up only when you message it; the dot's lane is lit all day, and at
//               night three events land on it (a bug, a design, an invoice) and turn into finished or waiting work.
//   HERO.desk   the dot's own cloud computer (browser, terminal, the apps it connects to), the live view, the activity list,
//               what it remembers from your corrections, and where you can talk to it.
//   HERO.rules  three lanes for actions: do it alone / ask first (a gate that opens when you approve) / never (a wall);
//               and what background work may do: look, not change.
//   VIS.dotpulse (title) · VIS.v_review / v_hold / v_plan (list) · VIS.dotnight (statement)
// Pure functions of time. The tasks, times and screen contents are illustrations, not screenshots of the product.
(() => {
  const DOT = COL.accent, YEL = COL.accent2, RED = COL.hot, BLU = COL.blue;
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
  const person = (x, y, s, color, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ell(x, y - s * 0.78, s * 0.2, s * 0.2);
    ctx.beginPath(); ctx.roundRect(x - s * 0.3, y - s * 0.54, s * 0.6, s * 0.54, [s * 0.28, s * 0.28, s * 0.06, s * 0.06]); ctx.fill(); ctx.restore();
  };
  const lock = (x, y, s, color, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ring(x, y - s * 0.3, s * 0.28, color, s * 0.14, 1, Math.PI, Math.PI * 2); fillR({ x: x - s * 0.45, y: y - s * 0.3, w: s * 0.9, h: s * 0.7 }, color, s * 0.12); ctx.restore(); };
  // the dot itself: a bright disc that breathes
  const theDot = (x, y, r, t, a = 1) => { disc(x, y, r * (1.5 + 0.12 * Math.sin(t * 3)), rgba(DOT, 0.16), a); disc(x, y, r * 1.2, rgba(DOT, 0.25), a); disc(x, y, r, DOT, a); disc(x - r * 0.3, y - r * 0.3, r * 0.22, rgba('#FFFFFF', 0.6), a); };
  const bubble = (x, y, w, h, color, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(x - w / 2, y - h / 2, w, h, h * 0.4); ctx.fill(); tri(x - w * 0.2, y + h / 2 - 1, x - w * 0.05, y + h / 2 - 1, x - w * 0.28, y + h * 0.82); ctx.restore(); };
  const moon = (x, y, r, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = COL.accent2; ctx.beginPath(); ctx.arc(x, y, r, 0.5, Math.PI * 2 - 1.1); ctx.arc(x + r * 0.45, y - r * 0.25, r * 0.82, Math.PI * 2 - 1.5, 0.9, true); ctx.closePath(); ctx.fill(); ctx.restore(); };
  // event icons: 0 a chat message with "!", 1 a design frame, 2 an invoice
  const evIcon = (k, x, y, s, color, a = 1) => {
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = s * 0.09; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    if (k === 0) { bubble(x, y - s * 0.06, s * 1.1, s * 0.78, color); fillR({ x: x - s * 0.05, y: y - s * 0.32, w: s * 0.1, h: s * 0.3 }, COL.bg, 2); disc(x, y + s * 0.12, s * 0.065, COL.bg); }
    else if (k === 1) { ctx.beginPath(); ctx.roundRect(x - s * 0.5, y - s * 0.4, s, s * 0.8, s * 0.08); ctx.stroke(); disc(x - s * 0.2, y - s * 0.1, s * 0.11, color); ctx.beginPath(); ctx.moveTo(x - s * 0.42, y + s * 0.3); ctx.lineTo(x - s * 0.05, y + s * 0.02); ctx.lineTo(x + s * 0.15, y + s * 0.18); ctx.lineTo(x + s * 0.3, y + s * 0.02); ctx.lineTo(x + s * 0.42, y + s * 0.3); ctx.stroke(); }
    else { ctx.beginPath(); ctx.roundRect(x - s * 0.36, y - s * 0.48, s * 0.72, s * 0.96, s * 0.07); ctx.stroke(); for (let j = 0; j < 3; j++) fillR({ x: x - s * 0.22, y: y - s * 0.28 + j * s * 0.2, w: s * (j === 2 ? 0.24 : 0.44), h: s * 0.07 }, color, 2); }
    ctx.restore();
  };

  // ============================================================ HERO.day
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'day')) {
    const X0 = 340, X1 = 1780, hx = h => X0 + (X1 - X0) * h / 24, YOU = 320, CHAT = 490, DY = 680;
    const MSG = [1.2, 3.5, 6, 8.7, 13], EV = [{ h: 17, s: '故障' }, { h: 19.3, s: '设计稿' }, { h: 21.6, s: '发票' }], N0 = 15, N1 = 23;
    HERO.day = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.8));
      ctx.save(); ctx.globalAlpha *= en;
      // night
      const nk = 0.5 + 0.5 * E.out(S.B(2, 0.6)), sleep = E.out(S.B(5, 0.5));
      fillR({ x: hx(N0), y: 190, w: hx(N1) - hx(N0), h: 650 }, BLU, 24, 0.07 * nk + 0.06 * sleep);
      moon(hx(19), 232, 30, 0.5 + 0.5 * nk);
      for (let i = 0; i < 14; i++) disc(hx(N0) + 20 + h1(i * 3.3) * (hx(N1) - hx(N0) - 40), 200 + h1(i * 7.1) * 90, 2 + 2 * h1(i), COL.ink, (0.25 + 0.5 * Math.sin(u * 2 + i) ** 2) * nk);
      // hours
      line(X0, 846, X1, 846, COL.faint, 2);
      ['08', '12', '16', '20', '00', '04', '08'].forEach((s, j) => { line(hx(j * 4), 838, hx(j * 4), 854, COL.dim, 2); txt(s, hx(j * 4), 886, { size: 24, fam: F.mono, color: COL.dim, align: 'center' }); });
      // --- you
      person(150, 356, 74, COL.ink); txt('你', 204, 334, { size: 34, weight: 800 });
      line(X0, YOU, hx(N0), YOU, COL.ink, 4, 0.5); line(hx(N0), YOU, hx(N1), YOU, COL.dim, 4, 0.6, [4, 14]); line(hx(N1), YOU, X1, YOU, COL.ink, 4, 0.5);
      if (sleep > 0) for (let j = 0; j < 3; j++) { const f = frac(u * 0.35 + j / 3); txt('z', hx(18) + j * 34 + f * 30, YOU - 16 - f * 46, { size: 30 + j * 10, weight: 800, fam: F.disp, color: COL.ink, alpha: bell(f) * sleep }); }
      // --- the chatbot: lit only where you message it
      const sweep0 = prog(u, c(0) + 0.3 * d(0), c(0) + 0.95 * d(0)) * 24;
      txt('聊天机器人', 110, CHAT + 12, { size: 32, weight: 700, color: COL.dim });
      line(X0, CHAT, X1, CHAT, COL.faint, 6);
      MSG.forEach((h, j) => {
        const k = E.out(prog(sweep0, h - 0.2, h + 0.5)); if (k <= 0) return;
        line(hx(h), YOU + 8, hx(h), lerp(YOU + 8, CHAT - 34, k), COL.ink, 3, 0.6, [5, 6]);
        bubble(hx(h), YOU + 46, 34, 24, COL.ink, k);
        fillR({ x: hx(h) - 6, y: CHAT - 9, w: 12 + 44 * k, h: 18 }, BLU, 9); bubble(hx(h) + 26, CHAT - 40, 40, 26, BLU, k);
      });
      if (sweep0 > 0 && sweep0 < 24) { line(hx(sweep0), 300, hx(sweep0), 540, COL.ink, 3, 0.8); }
      // --- the dot: lit all day
      const sweep1 = E.io(prog(u, c(1) + 0.02 * d(1), c(1) + 0.5 * d(1))) * 24, on = u >= c(1);
      txt('Dots', 110, DY + 14, { size: 40, weight: 800, fam: F.disp, color: on ? COL.ink : COL.dim });
      line(X0, DY, X1, DY, COL.faint, 6);
      if (on) {
        ctx.save(); ctx.shadowColor = DOT; ctx.shadowBlur = 24; line(X0, DY, hx(sweep1), DY, DOT, 10); ctx.restore();
        for (let j = 0; j < 4; j++) { const f = frac(u * 0.12 + j / 4) * 24; if (f < sweep1) disc(hx(f), DY, 9, '#FFFFFF', 0.8); }
        if (sweep1 < 24) theDot(hx(sweep1), DY, 26, u);
        const a1 = E.back(S.F(1, 0.4, 0.45)) * (1 - S.B(3, 0.4)); if (a1 > 0) tag('常驻', hx(7), DY - 62, clamp(a1), { bg: DOT, size: 30, h: 52 });
      }
      // --- events land at night and turn into work
      EV.forEach((e, j) => {
        const t0 = c(3) + d(3) * (0.1 + 0.35 * j), k = E.out(prog(u, t0, t0 + 0.45)); if (k <= 0) return;
        const x = hx(e.h), y = lerp(430, DY - 74, E.back(prog(u, t0, t0 + 0.45)));
        line(x, DY - 44, x, DY - 8, COL.accent2, 3, k); evIcon(j, x, y, 50, COL.accent2, k);
        txt(e.s, x, DY - 122 - (y - (DY - 74)), { size: 26, weight: 700, color: COL.accent2, align: 'center', alpha: k });
        const q = (u - t0) / 0.7; if (q > 0 && q < 1) ring(x, DY, 14 + 60 * E.out(q), COL.accent2, 4, 1 - q);
        // the work it turns into
        const w0 = c(4) + d(4) * [0.2, 0.42, 0.68][j], wk = prog(u, w0, w0 + 1.1);
        if (wk > 0) {
          const x2 = lerp(x, x + 78, E.io(wk)); fillR({ x, y: DY + 30, w: x2 - x, h: 22 }, DOT, 11);
          const done = E.back(prog(u, w0 + 1.1, w0 + 1.5));
          if (done > 0) {
            if (j === 0) { disc(x + 78, DY + 86, 22 * clamp(done, 0, 1.15), DOT); mark(x + 78, DY + 86, 22, true, COL.bg, 5, clamp(done)); }
            else if (j === 1) { ctx.save(); ctx.globalAlpha *= clamp(done); strokeR({ x: x + 46, y: DY + 64, w: 64, h: 46 }, DOT, 4, 8); fillR({ x: x + 46, y: DY + 64, w: 64, h: 13 }, DOT, [8, 8, 0, 0]); fillR({ x: x + 56, y: DY + 86, w: 26, h: 6 }, DOT, 3); fillR({ x: x + 56, y: DY + 97, w: 40, h: 6 }, DOT, 3); ctx.restore(); }
            else tag('等你点头', x + 60, DY + 88, clamp(done), { bg: COL.accent2, size: 24, h: 42 });
          }
        }
      });
      ctx.restore();
    };
  }

  // ============================================================ HERO.desk
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'desk')) {
    const MON = { x: 100, y: 190, w: 1060, h: 610 }, ACT = { x: 1210, y: 160, w: 610, h: 640 };
    const ROWS = ['查线上故障', '搭建新页面', '拟九月发票', '汇总周报'], CHN = [['ChatGPT', 500], ['Slack', 800], ['Teams', 1060]];
    const CUR = [[420, 400], [330, 520], [640, 640], [900, 330], [1010, 400], [560, 300], [420, 400]];       // where the cursor goes
    HERO.desk = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur;
      const k0 = E.out(prog(u, 0.2, 1.2)), k1 = E.out(S.B(1, 0.6)), k2 = E.out(S.B(2, 0.5)), k3 = E.out(S.B(3, 0.6));
      // --- the computer
      wire(MON, '', { p: clamp(prog(u, 0, 0.8)), color: COL.dim, alpha: 1 - k0 });
      ctx.save(); ctx.globalAlpha *= k0;
      fillR(MON, mix(COL.bg, COL.panel, 0.6), 22); strokeR(MON, k2 > 0 && u < c(3) ? mix(COL.dim, COL.accent2, k2) : COL.dim, 5, 22);
      const SCR = { x: MON.x + 18, y: MON.y + 18, w: MON.w - 36, h: MON.h - 36 };
      fillR(SCR, '#05070B', 10);
      // the cloud it lives on, and the name tag
      ctx.fillStyle = COL.dim; for (const [qx, qy, qr] of [[150, 158, 22], [182, 146, 30], [218, 158, 22]]) ell(qx, qy, qr, qr); fillR({ x: 132, y: 158, w: 106, h: 22 }, COL.dim, 11);
      txt('云端电脑', 260, 168, { size: 30, weight: 700, color: COL.dim });
      ctx.save(); rr(SCR, 10); ctx.clip();
      if (k1 < 1) theDot(SCR.x + SCR.w / 2, SCR.y + SCR.h / 2, 46, u, 1 - k1);          // booting: just the dot
      if (k1 > 0) {
        ctx.globalAlpha *= k1;
        // browser
        const B = { x: 150, y: 240, w: 560, h: 360 }; fillR(B, COL.panel, 12); strokeR(B, COL.faint, 2, 12);
        fillR({ x: B.x, y: B.y, w: B.w, h: 44 }, COL.line, [12, 12, 0, 0]); for (let j = 0; j < 3; j++) disc(B.x + 24 + j * 22, B.y + 22, 6, [RED, YEL, DOT][j], 0.8);
        fillR({ x: B.x + 100, y: B.y + 11, w: 330, h: 22 }, COL.bg, 11);
        const pg = Math.floor((u - c(1)) / 2.6), py = frac((u - c(1)) / 2.6);
        for (let j = 0; j < 6; j++) fillR({ x: B.x + 30, y: B.y + 74 + j * 36, w: (0.35 + 0.55 * h1(j * 3.1 + pg * 17)) * 420 * clamp(py * 6 - j * 0.5), h: 14 }, j === 0 ? COL.ink : COL.dim, 7, j === 0 ? 0.9 : 0.6);
        fillR({ x: B.x + 30, y: B.y + 296, w: 130, h: 40 }, DOT, 10, 0.9);
        // terminal
        const T = { x: 300, y: 520, w: 400, h: 230 }; fillR(T, '#0B0F16', 12); strokeR(T, COL.faint, 2, 12);
        const tn = (u - c(1)) * 1.3;
        for (let j = 0; j < 6; j++) { const jj = Math.floor(tn) - 5 + j; if (jj < 0) continue; const w = (0.3 + 0.6 * h1(jj * 2.3)) * 340 * (j === 5 ? frac(tn) : 1); fillR({ x: T.x + 22, y: T.y + 28 + j * 34, w: 12, h: 12 }, DOT, 3); fillR({ x: T.x + 46, y: T.y + 28 + j * 34, w, h: 12 }, jj % 3 === 0 ? DOT : COL.dim, 6, 0.8); }
        // the apps it reaches
        for (let i = 0; i < 40; i++) {
          const gx = 760 + (i % 8) * 46, gy = 240 + ((i / 8) | 0) * 46, a = E.back(prog(u, c(1) + 0.4 * d(1) + i * 0.02, c(1) + 0.4 * d(1) + i * 0.02 + 0.3)), busy = Math.floor(u * 2.2 + 3) % 40 === i;
          if (a > 0) fillR({ x: gx, y: gy, w: 36 * clamp(a, 0, 1.1), h: 36 * clamp(a, 0, 1.1) }, [DOT, YEL, BLU, COL.violet, RED][(h1(i * 5.7) * 5) | 0], 9, busy ? 1 : 0.5);
        }
        const ca = E.back(S.F(1, 0.55, 0.5)) * (1 - S.B(3, 0.4));
        if (ca > 0) { txt(Math.round(4000 * E.out(S.F(1, 0.5, 1.2))) + '+', 930, 600, { size: 84, weight: 900, fam: F.disp, align: 'center', alpha: clamp(ca) }); txt('个应用', 930, 652, { size: 32, weight: 700, color: COL.dim, align: 'center', alpha: clamp(ca) }); }
        // the cursor, moving and clicking
        const cn = (u - c(1)) / 1.5, ci = Math.floor(cn) % (CUR.length - 1), cf = E.io(clamp(frac(cn) * 1.5)), cxp = lerp(CUR[ci][0], CUR[ci + 1][0], cf), cyp = lerp(CUR[ci][1], CUR[ci + 1][1], cf);
        const cl = frac(cn) > 0.7 ? (frac(cn) - 0.7) / 0.3 : 0; if (cl > 0) ring(cxp, cyp, 10 + 34 * cl, DOT, 4, 1 - cl);
        ctx.fillStyle = COL.ink; ctx.strokeStyle = COL.bg; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cxp, cyp); ctx.lineTo(cxp + 4, cyp + 30); ctx.lineTo(cxp + 12, cyp + 21); ctx.lineTo(cxp + 25, cyp + 21); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
      ctx.restore();
      // live view
      const lv = k2 * (1 - S.B(4, 0.4));
      if (lv > 0) { const lx = MON.x + MON.w - 150, ly = MON.y - 6; tag('实时查看', lx, ly, lv, { bg: COL.accent2, size: 28, h: 50 }); disc(lx - 96, ly, 9, RED, lv * (0.5 + 0.5 * Math.sin(u * 6) ** 2)); }
      ctx.restore();
      // --- right: the dot, then its activity list
      const big = 1 - k3;
      if (big > 0) { theDot(ACT.x + ACT.w / 2, 470, 110, u, big * k0); line(MON.x + MON.w + 6, 470, ACT.x + ACT.w / 2 - 150, 470, DOT, 4, 0.7 * big * k0, [8, 9]); }
      if (k3 > 0) {
        ctx.save(); ctx.globalAlpha *= k3;
        fillR(ACT, mix(COL.bg, COL.panel, 0.9), 22); strokeR(ACT, COL.line, 2, 22);
        theDot(ACT.x + 60, ACT.y + 60, 26, u); txt('活动', ACT.x + 104, ACT.y + 72, { size: 34, weight: 800 });
        ROWS.forEach((s, j) => {
          const a = E.out(prog(u, c(3) + d(3) * (0.18 + 0.2 * j), c(3) + d(3) * (0.18 + 0.2 * j) + 0.4)); if (a <= 0) return;
          const r = { x: ACT.x + 26 + 30 * (1 - a), y: ACT.y + 124 + j * 106, w: ACT.w - 52, h: 90 }, ix = r.x + r.w - 54, iy = r.y + 45;
          fillR(r, COL.panel, 14, a); strokeR(r, j === 2 ? YEL : COL.line, 2, 14, a);
          txt(s, r.x + 30, r.y + 57, { size: 32, weight: 600, alpha: a });
          if (j === 0) { ring(ix, iy, 17, COL.faint, 5, a); ring(ix, iy, 17, DOT, 5, a, u * 5, u * 5 + 1.8); }
          else if (j === 1) { arrow(ix - 20, iy, ix + 18, iy, BLU, 5, a, 14); }
          else if (j === 2) tag('等你批', ix - 30, iy, a, { bg: YEL, size: 24, h: 40 });
          else { disc(ix, iy, 19, DOT, a); mark(ix, iy, 19, true, COL.bg, 5, a); }
        });
        // what it remembers: your correction becomes a line in its notes
        const m = S.B(4, 1, 0.2);
        if (m > 0) {
          const r2 = { x: ACT.x + 26, y: ACT.y + 124 + 2 * 106, w: ACT.w - 52, h: 90 };
          line(r2.x + 30, r2.y + 66, r2.x + 30 + 170 * E.out(clamp(m * 2)), r2.y + 66, RED, 5, 1 - S.B(5, 0.5));
          const nb = { x: ACT.x + ACT.w - 150, y: ACT.y + ACT.h - 86, w: 110, h: 70 }, a = E.back(S.F(4, 0.45, 0.5));
          fillR({ x: ACT.x + 26, y: nb.y - 8, w: ACT.w - 52, h: 86 }, COL.bg, 14, clamp(a));
          fillR(nb, COL.panel, 10, clamp(a)); strokeR(nb, DOT, 3, 10, clamp(a));
          for (let j = 0; j < 3; j++) fillR({ x: nb.x + 16, y: nb.y + 14 + j * 17, w: [70, 54, 78 * E.out(S.F(4, 0.6, 0.6))][j], h: 8 }, j === 2 ? RED : COL.dim, 4, clamp(a));
          txt('记住了', nb.x - 24, nb.y + 46, { size: 30, weight: 800, color: DOT, align: 'right', alpha: clamp(a) * (1 - S.B(5, 0.4)) });
        }
        ctx.restore();
      }
      // --- bottom: where you talk to it
      CHN.forEach(([s, x], j) => {
        const a = E.back(S.F(5, 0.36 + 0.17 * j, 0.45)); if (a <= 0) return;
        bubble(x - 108, 872, 44, 32, DOT, clamp(a)); tag(s, x, 874, clamp(a), { size: 32, h: 56, fam: F.disp, bg: COL.panel, color: COL.ink, border: DOT, lw: 3 });
        const f = frac(u * 0.6 + j / 3); disc(lerp(x + 100, ACT.x + 60, f), lerp(860, ACT.y + 60, E.in(f)) , 7, DOT, bell(f) * clamp(a));
      });
    };
  }

  // ============================================================ HERO.rules
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'rules')) {
    const LX0 = 430, LX1 = 1560, LH = 124, LN = [{ y: 290, s: '自己做', col: DOT }, { y: 500, s: '先问你', col: YEL }, { y: 710, s: '绝不做', col: RED }];
    const APP = { x: 1610, y: 216, w: 210, h: 568 };
    const chip = (s, x, y, col, a = 1, w = 0) => { const ww = w || tw(s, { size: 30, weight: 700 }) + 48; fillR({ x: x - ww / 2, y: y - 32, w: ww, h: 64 }, mix(COL.panel, col, 0.25), 14, a); strokeR({ x: x - ww / 2, y: y - 32, w: ww, h: 64 }, col, 3, 14, a); if (s) txt(s, x, y + 11, { size: 30, weight: 700, align: 'center', alpha: a }); else mark(x, y, 26, false, col, 5, a); };
    HERO.rules = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, bg = E.out(S.B(4, 0.5)), dimA = 1 - 0.55 * bg;
      const k = [E.out(S.B(1, 0.5)), E.out(S.B(2, 0.5)), E.out(S.B(3, 0.5))];
      // the dot and its three ways out
      theDot(230, 500, 70, u, E.out(prog(u, 0, 0.6)));
      LN.forEach((l, j) => {
        const a0 = E.out(S.F(0, 0.45 + 0.16 * j, 0.5)), a = a0 * (0.4 + 0.6 * k[j]) * dimA; if (a0 <= 0) return;
        ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = l.col; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(310, 500); ctx.bezierCurveTo(370, 500, 370, l.y, LX0, l.y); ctx.stroke(); ctx.restore();
        fillR({ x: LX0, y: l.y - LH / 2, w: LX1 - LX0, h: LH }, mix(COL.bg, l.col, 0.07), 20, a); strokeR({ x: LX0, y: l.y - LH / 2, w: LX1 - LX0, h: LH }, l.col, 3, 20, a);
        tag(l.s, LX0 + 96, l.y, a0 * dimA, { bg: l.col, size: 34, h: 62, rad: 12 });
      });
      // your apps: where actions land
      const aa = E.out(S.B(1, 0.5)) * 1;
      fillR(APP, mix(COL.bg, COL.panel, 0.9), 20, aa); strokeR(APP, bg > 0 ? mix(COL.line, BLU, bg) : COL.line, 3, 20, aa);
      txt('你的应用', APP.x + APP.w / 2, APP.y + 52, { size: 30, weight: 700, color: COL.dim, align: 'center', alpha: aa });
      for (let i = 0; i < 12; i++) { const gx = APP.x + 30 + (i % 3) * 54, gy = APP.y + 86 + ((i / 3) | 0) * 54, hit = Math.floor(u * 1.6) % 12 === i && k[0] > 0.5 && bg < 0.5; fillR({ x: gx, y: gy, w: 42, h: 42 }, [DOT, YEL, BLU, COL.violet][(h1(i * 4.3) * 4) | 0], 10, aa * (hit ? 1 : 0.4)); }
      // lane 1: straight through
      if (k[0] > 0) ['查资料', '整理表格'].forEach((s, j) => { const f = frac((u - c(1)) * 0.22 + j * 0.5), x = lerp(LX0 + 250, APP.x + 40, f); chip(s, x, LN[0].y, DOT, k[0] * dimA * Math.min(1, f * 8, (1 - f) * 6)); });
      if (k[0] > 0) arrow(LX1 + 4, LN[0].y, APP.x - 6, LN[0].y, DOT, 5, k[0] * dimA, 14);
      // lane 2: stops at the gate until you approve
      if (k[1] > 0) {
        const gx = 1090, tA = c(2) + 0.75 * d(2), ok = E.io(prog(u, tA, tA + 0.4)) * (1 - E.io(prog(u, tA + 1.7, tA + 2.1))), y = LN[1].y;
        const x1 = u < tA ? lerp(LX0 + 250, gx - 130, E.out(prog(u, c(2) + 0.2, c(2) + 1.4))) : lerp(gx - 130, APP.x + 40, E.io(prog(u, tA + 0.3, tA + 1.8)));
        chip('付款', lerp(LX0 + 250, gx - 330, E.out(prog(u, c(2) + 0.6, c(2) + 1.8))) + 200 * E.io(prog(u, tA + 1.9, tA + 2.7)), y, YEL, k[1] * dimA);
        chip('发邮件', x1, y, YEL, k[1] * dimA * (1 - prog(u, tA + 1.5, tA + 1.8)));
        fillR({ x: gx - 8, y: y - LH / 2 - 8, w: 16, h: (LH + 16) * (1 - 0.86 * ok) }, ok > 0.5 ? DOT : YEL, 8, k[1] * dimA);
        // your phone
        const P = { x: gx + 90, y: y - 52, w: 66, h: 104 }, asking = u < tA || u > tA + 2.1; fillR(P, COL.bg, 12, k[1] * dimA); strokeR(P, COL.ink, 4, 12, k[1] * dimA);
        if (asking) txt('?', P.x + P.w / 2, y + 18, { size: 50, weight: 900, fam: F.disp, color: YEL, align: 'center', alpha: k[1] * dimA * (0.5 + 0.5 * Math.sin(u * 7) ** 2) });
        else { disc(P.x + P.w / 2, y, 22 * E.back(prog(u, tA, tA + 0.35)), DOT, dimA); mark(P.x + P.w / 2, y, 20, true, COL.bg, 5, dimA); const q = (u - tA) / 0.7; if (q < 1) ring(P.x + P.w / 2, y, 24 + 50 * q, DOT, 4, 1 - q); }
        person(P.x + P.w + 60, y + 44, 84, COL.ink, k[1] * dimA);
      }
      // lane 3: a wall
      if (k[2] > 0) {
        const wx = 1010, y = LN[2].y, tH = c(3) + 0.5 * d(3);
        ctx.save(); ctx.globalAlpha *= k[2] * dimA; rr({ x: wx + 20, y: y - LH / 2, w: LX1 - wx - 20, h: LH }, 20); ctx.clip();
        for (let q = 0; q < 30; q++) line(wx + q * 26, y + LH / 2, wx + q * 26 + 60, y - LH / 2, RED, 3, 0.25); ctx.restore();
        fillR({ x: wx - 12, y: y - LH / 2 - 10, w: 30, h: LH + 20 }, RED, 8, k[2] * dimA);
        const f = E.in(prog(u, c(3) + 0.4, tH)), back = E.out(prog(u, tH, tH + 0.5)), x = lerp(LX0 + 250, wx - 110, f) - 40 * back;
        chip('', x, y, RED, k[2] * dimA, 150); const q = (u - tH) / 0.6; if (q > 0 && q < 1) ring(wx - 12, y, 20 + 70 * q, RED, 5, 1 - q);
      }
      // background work: look, don't touch
      if (bg > 0) {
        const y = 860; ctx.save(); ctx.globalAlpha *= bg;
        tag('后台', 560, y, 1, { bg: BLU, size: 34, h: 62, rad: 12 });
        // an eye: allowed
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(700, y); ctx.quadraticCurveTo(750, y - 40, 800, y); ctx.quadraticCurveTo(750, y + 40, 700, y); ctx.stroke(); disc(750, y, 13, COL.ink);
        txt('能看', 826, y + 14, { size: 40, weight: 800 }); disc(946, y, 20, DOT); mark(946, y, 19, true, COL.bg, 5);
        // a pen: not allowed
        const pk = E.back(S.F(4, 0.72, 0.5));
        if (pk > 0) { ctx.globalAlpha *= clamp(pk); ctx.save(); ctx.translate(1100, y); ctx.rotate(-0.8); fillR({ x: -34, y: -8, w: 56, h: 16 }, COL.ink, 4); ctx.fillStyle = COL.ink; tri(22, -8, 22, 8, 40, 0); ctx.restore();
          txt('不能改', 1156, y + 14, { size: 40, weight: 800 }); disc(1316, y, 20, RED); mark(1316, y, 17, false, COL.bg, 5); }
        ctx.restore();
        // the reading beam from the dot to your apps
        const f = frac(u * 0.5); ring(APP.x + APP.w / 2, APP.y + APP.h / 2 + 30, 60 + 60 * f, BLU, 4, (1 - f) * bg);
      }
    };
  }

  // ============================================================ small drawings
  VIS.dotpulse = (r, S, k) => {                              // the dot, awake, with things drifting towards it
    const cx = r.x + r.w * 0.5, cy = r.y + r.h * 0.5, m = Math.min(r.w, r.h);
    ctx.save(); ctx.globalAlpha *= k;
    for (let j = 0; j < 3; j++) { const f = frac(S.t * 0.3 + j / 3); ring(cx, cy, m * (0.08 + 0.4 * f), DOT, 4, 1 - f); }
    for (let j = 0; j < 5; j++) { const f = frac(S.t * 0.16 + j / 5), an = j * 1.3 + 0.4, R = m * 0.46 * (1 - f); evIcon(j % 3, cx + Math.cos(an) * R, cy + Math.sin(an) * R * 0.8, m * 0.09, COL.accent2, bell(f)); }
    theDot(cx, cy, m * 0.075, S.t);
    ctx.restore();
  };
  VIS.v_review = (r, S, k) => {                              // its work, then a person's check on top
    const u = frac(S.t / 4), m = Math.min(r.w, r.h), w = Math.min(m * 0.56, r.w * 0.42), h = w * 1.3, x = r.x + r.w * 0.1, y = r.y + (r.h - h) / 2, px = r.x + r.w * 0.8;
    ctx.save(); ctx.globalAlpha *= k;
    fillR({ x, y, w, h }, COL.panel, 12); strokeR({ x, y, w, h }, COL.dim, 3, 12);
    for (let j = 0; j < 5; j++) fillR({ x: x + w * 0.14, y: y + h * (0.16 + j * 0.15), w: w * (0.4 + 0.3 * h1(j * 2.1)) * clamp(u * 8 - j), h: h * 0.05 }, j === 3 ? RED : COL.dim, 3, j === 3 ? 0.9 : 0.7);
    theDot(x + w * 0.2, y + h + m * 0.02, m * 0.06, S.t);
    const a = E.back(prog(u, 0.55, 0.7)); person(px, y + h, w * 0.8, COL.ink);
    if (a > 0) { ring(x + w * 0.66, y + h * 0.7, w * 0.26 * clamp(a, 0, 1.1), COL.accent2, 5); mark(x + w * 0.66, y + h * 0.7, w * 0.22, true, COL.accent2, 6, clamp(a)); line(px - w * 0.3, y + h * 0.6, x + w * 0.95, y + h * 0.68, COL.accent2, 3, 0.7 * clamp(a), [6, 6]); }
    ctx.restore();
  };
  VIS.v_hold = (r, S, k) => {                                // a bigger model rolls up to the gate and is taken back
    const u = frac(S.t / 4.4), m = Math.min(r.w, r.h), y = r.y + r.h * 0.52, x0 = r.x + r.w * 0.16, gx = r.x + r.w * 0.66;
    const f = u < 0.4 ? E.io(u / 0.4) : 1 - E.io(prog(u, 0.55, 0.95)), x = lerp(x0, gx - m * 0.3, f);
    ctx.save(); ctx.globalAlpha *= k;
    line(r.x + r.w * 0.06, y + m * 0.24, r.x + r.w * 0.94, y + m * 0.24, COL.faint, 4);
    disc(x, y, m * 0.2, mix(COL.panel, COL.violet, 0.35)); ring(x, y, m * 0.2, COL.violet, 4); for (let j = 0; j < 6; j++) disc(x + Math.cos(j * 1.05 + S.t) * m * 0.1, y + Math.sin(j * 1.05 + S.t) * m * 0.1, m * 0.025, COL.violet);
    fillR({ x: gx, y: y - m * 0.36, w: m * 0.07, h: m * 0.6 }, u > 0.36 ? RED : COL.dim, 6); lock(gx + m * 0.035, y - m * 0.42, m * 0.16, u > 0.36 ? RED : COL.dim);
    if (u > 0.4 && u < 0.6) mark(gx - m * 0.12, y - m * 0.34, m * 0.12, false, RED, 5);
    theDot(r.x + r.w * 0.86, y, m * 0.07, S.t);
    ctx.restore();
  };
  VIS.v_plan = (r, S, k) => {                                // two passes, one dot each
    const w = Math.min(r.w * 0.8, r.h * 1.3), h = Math.min(r.h * 0.3, w * 0.34);
    ctx.save(); ctx.globalAlpha *= k;
    ['Pro', 'Business Premium'].forEach((s, j) => {
      const x = r.x + (r.w - w) / 2 + (j ? 1 : -1) * r.w * 0.06, y = r.y + r.h / 2 + (j ? 0.12 : -1.12) * h + h * 0.05 * Math.sin(S.t * 1.5 + j * 2);
      fillR({ x, y, w, h }, COL.panel, 14); strokeR({ x, y, w, h }, j ? YEL : DOT, 4, 14);
      txt(s, x + w * 0.08, y + h * 0.62, { size: Math.max(20, fitSize(s, w * 0.62, h * 0.4, { weight: 800, fam: F.disp })), weight: 800, fam: F.disp }); theDot(x + w * 0.86, y + h * 0.5, h * 0.2, S.t + j);
    });
    ctx.restore();
  };
  VIS.dotnight = (r, S, k) => {                              // you sleep; it keeps watch
    const m = Math.min(r.w, r.h), cx = r.x + r.w / 2, cy = r.y + r.h * 0.55;
    ctx.save(); ctx.globalAlpha *= k;
    moon(cx - m * 0.9, cy - m * 0.1, m * 0.2);
    for (let j = 0; j < 3; j++) { const f = frac(S.t * 0.3 + j / 3); txt('z', cx - m * 0.62 + j * m * 0.12, cy - m * 0.1 - f * m * 0.3, { size: Math.max(20, m * (0.12 + j * 0.04)), weight: 800, fam: F.disp, alpha: bell(f) }); }
    for (let j = 0; j < 3; j++) { const f = frac(S.t * 0.25 + j / 3); ring(cx + m * 0.5, cy, m * (0.1 + 0.4 * f), DOT, 4, 1 - f); }
    for (let j = 0; j < 3; j++) { const an = S.t * 0.6 + j * 2.1; evIcon(j, cx + m * 0.5 + Math.cos(an) * m * 0.46, cy + Math.sin(an) * m * 0.3, m * 0.13, COL.accent2); }
    theDot(cx + m * 0.5, cy, m * 0.1, S.t);
    ctx.restore();
  };
})();
