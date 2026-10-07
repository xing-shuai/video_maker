'use strict';
// Hero scene "opposition": top-down view of the Sun, Earth's orbit and Saturn's orbit (schematic, not to scale).
// Earth catches up with Saturn, the three line up (opposition); then one year is fast-forwarded to show why the
// next opposition comes ~378 days later. Everything is a pure function of time: the "simulated day" is derived from S.
(() => {
  const SC = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'opposition');
  if (!SC) return;
  const TE = 365.25, TS = 10756, SYN = 1 / (1 / TE - 1 / TS);      // orbital periods in days; synodic period ≈ 378.09
  const CX = 620, CY = 530, RE = 130, RS = 350, TH0 = -Math.PI / 6;   // direction of the first opposition (upper right)
  const TAU = Math.PI * 2;
  const C = SC.cues.map(i => TL.cues[i]);
  // simulated day (0 = opposition) at film time t
  const dayAt = t => {
    if (t < C[2].t0) return -110 * (1 - E.out(prog(t, SC.t0, C[1].t0 + C[1].dur * 0.6)));
    if (t < C[5].t0) return 0;
    const loop = TE * E.io(prog(t, C[5].t0 + 0.15, C[5].t0 + C[5].dur * 0.45));
    return loop + (SYN - TE) * E.io(prog(t, C[5].t0 + C[5].dur * 0.72, C[6].t0 + 0.5));
  };
  const angE = d => TH0 - TAU * d / TE, angS = d => TH0 - TAU * d / TS;      // counter-clockwise on screen
  const P = (r, th) => [CX + Math.cos(th) * r, CY + Math.sin(th) * r];
  // real Earth–Saturn distance (circular orbits, 1 and 9.5 AU) for the small chart
  const distAU = d => Math.sqrt(1 + 9.5 * 9.5 - 2 * 9.5 * Math.cos(TAU * d / SYN));
  const SAT = '#E9D5A1';
  const stars = Array.from({ length: 46 }, (_, i) => [130 + h1(i * 3 + 1) * 900, 130 + h1(i * 3 + 2) * 780, 0.8 + h1(i * 3 + 3) * 1.6]);

  function planet(x, y, r, color, th) {      // th = direction away from the sun; that half is in shadow
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(7,8,12,0.55)'; ctx.beginPath(); ctx.arc(x, y, r, th - Math.PI / 2, th + Math.PI / 2); ctx.fill();
  }

  HERO.opposition = S => {
    const t = S.t, d = dayAt(t), moving = Math.abs(dayAt(t) - dayAt(t - 0.1)) > 0.3;
    const thE = angE(d), thS = angS(d), [ex, ey] = P(RE, thE), [sx, sy] = P(RS, thS);
    const enter = E.out(prog(S.u, 0, 0.8));
    const aligned = Math.max(E.out(S.F(1, 0.6, 0.6)) * (1 - S.B(5, 0.3)), E.out(S.B(6, 0.5, 0.45)));   // 0→1 when the three line up
    const year = S.B(5, 0.4);                                   // the fast-forwarded year has begun

    ctx.save(); ctx.globalAlpha *= enter;
    // faint stars
    for (const [x, y, r] of stars) { ctx.fillStyle = rgba('#FFFFFF', 0.10 + 0.12 * h1(x)); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
    // orbits
    ctx.lineWidth = 2; ctx.strokeStyle = COL.line;
    for (const r of [RE, RS]) { ctx.beginPath(); ctx.arc(CX, CY, r, 0, TAU); ctx.stroke(); }
    // cue 4: Saturn's whole lap traced out
    const lap = E.io(S.B(4, Math.max(1, S.cues[4].dur * 0.8), 0.1)) * (1 - S.B(5, 0.4));
    if (lap > 0) {
      ctx.strokeStyle = rgba(SAT, 0.8 * clamp(lap * 4) * (1 - S.B(5, 0.4))); ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(CX, CY, RS, thS, thS - TAU * lap, true); ctx.stroke();
    }
    // cue 5–6: where Earth started, and how far Saturn has crept ahead
    if (year > 0) {
      const [gx, gy] = P(RE, TH0), [hx, hy] = P(RS + 40, TH0);
      line(CX, CY, hx, hy, COL.dim, 2, 0.5 * year, [8, 10]);
      ctx.save(); ctx.globalAlpha *= year; ctx.strokeStyle = COL.blue; ctx.lineWidth = 2.5; ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.arc(gx, gy, 20, 0, TAU); ctx.stroke(); ctx.restore();
      ctx.strokeStyle = COL.accent2; ctx.lineWidth = 7; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(CX, CY, RS, TH0, thS, true); ctx.stroke();
    }
    // motion trail behind Earth
    if (moving) {
      for (let k = 0; k < 14; k++) {
        ctx.strokeStyle = rgba(COL.blue, 0.5 * (1 - k / 14)); ctx.lineWidth = 6; ctx.lineCap = 'butt';
        ctx.beginPath(); ctx.arc(CX, CY, RE, thE + k * 0.05 + 0.14, thE + (k + 1) * 0.05 + 0.14); ctx.stroke();
      }
    }
    // alignment line: Sun → Earth → Saturn
    if (aligned > 0) {
      const [lx, ly] = P(RS * aligned, thS);
      line(CX, CY, lx, ly, COL.accent, 3, 0.9);
    }
    // sun
    const g = ctx.createRadialGradient(CX, CY, 6, CX, CY, 90);
    g.addColorStop(0, rgba(COL.sun, 0.9)); g.addColorStop(0.35, rgba(COL.sun, 0.25)); g.addColorStop(1, rgba(COL.sun, 0));
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(CX, CY, 90, 0, TAU); ctx.fill();
    ctx.fillStyle = COL.sun; ctx.beginPath(); ctx.arc(CX, CY, 30, 0, TAU); ctx.fill();
    txt('太阳', CX, CY + 66, { size: 22, weight: 700, color: COL.sun, align: 'center' });
    // Saturn: halo grows when it is closest
    const near = E.out(S.B(2, 0.8)) * (1 - 0.5 * S.B(4, 0.5));
    const halo = ctx.createRadialGradient(sx, sy, 10, sx, sy, 70 + 30 * near);
    halo.addColorStop(0, rgba(SAT, 0.18 + 0.4 * near)); halo.addColorStop(1, rgba(SAT, 0));
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(sx, sy, 70 + 30 * near, 0, TAU); ctx.fill();
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.35);
    ctx.strokeStyle = '#CDB98A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 46, 13, 0, Math.PI, TAU); ctx.stroke();      // far half of the ring
    ctx.restore();
    planet(sx, sy, 24, SAT, thS);
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(-0.35);
    ctx.strokeStyle = '#CDB98A'; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(0, 0, 46, 13, 0, 0, Math.PI); ctx.stroke();        // near half
    ctx.restore();
    const [slx, sly] = P(RS + 64, thS - 0.16);
    pill('土星', slx, sly, { size: 24, weight: 800, bg: SAT, color: '#07080C', align: 'center', h: 40, rad: 8 });
    // Earth
    planet(ex, ey, 16, COL.blue, thE);
    const la = E.out(S.B(0, 0.5, 0.3)) * (1 - 0.6 * year * (moving ? 1 : 0));
    pill('地球', ex, ey + 42, { size: 22, weight: 800, bg: COL.blue, color: '#07080C', align: 'center', h: 36, rad: 8, alpha: la });
    // labels on the line
    const ux = Math.cos(thS), uy = Math.sin(thS), mx = (ex + sx) / 2, my = (ey + sy) / 2;
    const tagA = Math.max(E.out(S.F(1, 0.8, 0.4)) * (1 - S.B(4, 0.4)), E.out(S.B(6, 0.4, 0.6)));
    if (tagA > 0) pill(S.B(6, 0.1) > 0 ? '再次冲日' : '冲日', mx + uy * 52 - ux * 30, my - ux * 52 - uy * 30, { size: 28, weight: 900, bg: COL.accent, color: '#07080C', align: 'center', h: 48, rad: 8, alpha: tagA });
    const kmA = E.out(S.F(2, 0.3, 0.5)) * (1 - S.B(4, 0.4));
    if (kmA > 0) {
      line(ex + ux * 22, ey + uy * 22, sx - ux * 30, sy - uy * 30, COL.accent2, 6, kmA);
      pill('约 12.6 亿公里', mx - uy * 60 + ux * 40, my + ux * 60 + uy * 40, { size: 24, weight: 800, bg: COL.panel, border: COL.accent2, color: COL.accent2, align: 'center', h: 44, rad: 8, alpha: kmA });
    }
    txt('示意图 · 未按比例', CX, 918, { size: 20, fam: F.mono, color: COL.faint, align: 'center' });
    ctx.restore();

    // ---- right column
    const X = 1090;
    ctx.save(); ctx.globalAlpha *= E.out(S.B(0, 0.7, 0.2));
    txt('冲日', X, 250, { size: 108, fam: F.serif, weight: 900 });
    txt('OPPOSITION', X + 4, 300, { size: 20, fam: F.mono, weight: 600, color: COL.dim, ls: 4 });
    ctx.restore();

    const part1 = 1 - S.B(4, 0.4);             // rows + insets belong to cues 0–3
    if (part1 > 0) {
      const rows = [[0, 0.4, '①', '地球内圈*快*，土星外圈*慢*'], [1, 0.45, '②', '日、地、土*连成一线*'], [2, 0.05, '③', '距离*最近*，亮面正对地球'], [3, 0.3, '④', '日落它升起，*整夜可见*']];
      rows.forEach(([cue, f0, n, s], i) => {
        const a = E.out5(S.F(cue, f0, 0.6)); if (a <= 0) return;
        const on = i === rows.length - 1 || S.F(rows[i + 1][0], rows[i + 1][1], 0.3) <= 0;
        ctx.save(); ctx.globalAlpha *= a * part1 * (on ? 1 : 0.5); ctx.translate((1 - a) * 50, 0);
        txt(n, X, 400 + i * 62, { size: 34, weight: 900, color: COL.accent });
        segs(rich(s), X + 56, 400 + i * 62, { size: 34, weight: 700 });
        ctx.restore();
      });
      // cue 2: Earth–Saturn distance over one synodic period, with a dot sliding down to the minimum
      const ca = E.out(S.B(2, 0.6, 0.2)) * (1 - S.B(3, 0.4)) * part1;
      if (ca > 0) {
        const x0 = X, x1 = 1760, yT = 690, yB = 850, lo = distAU(0), hi = distAU(SYN / 2);
        const px = dd => lerp(x0, x1, (dd + SYN / 2) / SYN), py = dd => lerp(yB, yT, (distAU(dd) - lo) / (hi - lo));
        ctx.save(); ctx.globalAlpha *= ca;
        txt('地球到土星的距离', x0, 660, { size: 24, weight: 700, color: COL.dim });
        txt('远', x1 + 14, yT + 8, { size: 22, color: COL.dim }); txt('近', x1 + 14, yB + 8, { size: 22, color: COL.dim });
        line(x0, yB + 14, x1, yB + 14, COL.line, 2);
        ctx.strokeStyle = COL.accent2; ctx.lineWidth = 4; ctx.beginPath();
        for (let k = 0; k <= 80; k++) { const dd = -SYN / 2 + SYN * k / 80; k ? ctx.lineTo(px(dd), py(dd)) : ctx.moveTo(px(dd), py(dd)); }
        ctx.stroke();
        const dd = -SYN / 2 * (1 - E.io(S.B(2, Math.max(1, S.cues[2].dur * 0.5), 0.3)));
        ctx.fillStyle = SAT; ctx.beginPath(); ctx.arc(px(dd), py(dd), 11, 0, TAU); ctx.fill();
        pill('冲日 · 最近', px(0), yB + 46, { size: 22, weight: 800, bg: COL.accent, color: '#07080C', align: 'center', h: 38, rad: 8, alpha: S.F(2, 0.5, 0.4) });
        ctx.restore();
      }
      // cue 3: looking south — the sun sets in the west while Saturn rises in the east
      const ha = E.out(S.B(3, 0.6, 0.1)) * part1;
      if (ha > 0) {
        const x0 = X, x1 = 1760, yG = 850, q = E.io(S.B(3, Math.max(1.5, S.cues[3].dur - 0.4), 0.3));
        ctx.save(); ctx.globalAlpha *= ha;
        ctx.save(); ctx.beginPath(); ctx.rect(x0, 640, x1 - x0, yG - 640); ctx.clip();
        const sky = ctx.createLinearGradient(0, 640, 0, yG);
        sky.addColorStop(0, rgba('#0B1030', 0.0)); sky.addColorStop(1, mix('#FF8A4C', '#1B2050', clamp(q * 1.6)));
        ctx.globalAlpha *= 0.55; ctx.fillStyle = sky; ctx.fillRect(x0, 640, x1 - x0, yG - 640); ctx.globalAlpha /= 0.55;
        ctx.fillStyle = COL.sun; ctx.beginPath(); ctx.arc(x1 - 90, yG - 34 + q * 90, 26, 0, TAU); ctx.fill();          // sun going down in the west
        const ph = lerp(-0.08, 1.75, q), kx = (x0 + x1) / 2 - Math.cos(ph) * 270, ky = yG - Math.sin(ph) * 150;       // Saturn climbing from the east
        ctx.strokeStyle = rgba(SAT, 0.35); ctx.lineWidth = 2; ctx.setLineDash([6, 8]);
        ctx.beginPath(); ctx.ellipse((x0 + x1) / 2, yG, 270, 150, 0, Math.PI, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = SAT; ctx.beginPath(); ctx.arc(kx, ky, 12, 0, TAU); ctx.fill();
        ctx.strokeStyle = '#CDB98A'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(kx, ky, 24, 6, -0.35, 0, TAU); ctx.stroke();
        ctx.restore();
        line(x0, yG, x1, yG, COL.dim, 3);
        txt('东', x0 + 40, yG + 40, { size: 26, weight: 800, color: COL.ink, align: 'center' });
        txt('南', (x0 + x1) / 2, yG + 40, { size: 22, weight: 600, color: COL.dim, align: 'center' });
        txt('西', x1 - 40, yG + 40, { size: 26, weight: 800, color: COL.ink, align: 'center' });
        ctx.restore();
      }
    }
    // cues 4–6: the numbers
    const a4 = E.out5(S.B(4, 0.6, 0.2));
    if (a4 > 0) {
      ctx.save(); ctx.globalAlpha *= a4; ctx.translate((1 - a4) * 50, 0);
      txt('土星绕太阳一圈', X, 400, { size: 28, weight: 700, color: COL.dim });
      const w = txt('29.4', X, 500, { size: 96, fam: F.disp, weight: 900, color: SAT });
      txt('年', X + w + 14, 500, { size: 44, weight: 800, color: SAT });
      ctx.restore();
    }
    const a5 = E.out5(S.B(5, 0.6, 0.1));
    if (a5 > 0) {
      ctx.save(); ctx.globalAlpha *= a5; ctx.translate((1 - a5) * 50, 0);
      txt('距上一次冲日', X, 610, { size: 28, weight: 700, color: COL.dim });
      const w = txt(String(Math.round(d)), X, 730, { size: 130, fam: F.disp, weight: 900, color: COL.accent2 });
      txt('天', X + w + 16, 730, { size: 52, weight: 800, color: COL.accent2 });
      ctx.restore();
    }
    const a6 = E.out5(S.F(6, 0.5, 0.6));
    if (a6 > 0) pill('下一次：2027 年 10 月 18 日', X, 830, { size: 28, weight: 800, bg: COL.accent, color: '#07080C', h: 54, rad: 10, alpha: a6 });
  };
})();
