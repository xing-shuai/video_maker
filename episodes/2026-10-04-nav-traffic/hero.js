'use strict';
// "导航怎么知道前面堵了" — two hero scenes and a few small drawings:
//   HERO.probe  a city map; every car's phone reports positions, the dots are matched to a road, one stretch's speeds are
//               averaged (bars + readout on the right) and the stretch is coloured by that average while a queue builds up
//   HERO.cart   the 2020 Berlin handcart experiment: 99 phones in a cart turn an empty street red on the phone's map,
//               and a passing car gets routed around it
//   VIS.*       statement backdrop (pings) and the three recap panels (r1, r2, r3)
// Pure functions of time: the traffic on the main road is integrated once at load.
(() => {
  const GREEN = '#3DDC84', YELLOW = '#FFC83D', RED = '#FF4B3E', ROAD = '#2A3548', BODY = '#DCE6F2';
  const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
  const mixH = (a, b, t) => {                              // like mix(), but returns #rrggbb so the result can be mixed again
    const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = sh => Math.round(lerp((x >> sh) & 255, (y >> sh) & 255, clamp(t)));
    return '#' + ((1 << 24) | (c(16) << 16) | (c(8) << 8) | c(0)).toString(16).slice(1);
  };
  const kcol = k => (k > 0.6 ? mixH(YELLOW, GREEN, (k - 0.6) / 0.25) : mixH(RED, YELLOW, (k - 0.25) / 0.3));
  const ringAt = (x, y, ph, color, maxR, lw = 2.5) => { ctx.strokeStyle = rgba(color, (1 - ph) * 0.8); ctx.lineWidth = lw; ctx.beginPath(); ctx.arc(x, y, 6 + ph * maxR, 0, 7); ctx.stroke(); };

  // a vehicle seen from above, pointing along +x after rotation
  function veh(x, y, ang, kind = 'car', color = BODY, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    if (kind === 'truck') {
      fillR({ x: -24, y: -9, w: 32, h: 18 }, '#9FB0C6', 3); fillR({ x: 10, y: -8, w: 13, h: 16 }, color, 4);
    } else {
      fillR({ x: -14, y: -7.5, w: 28, h: 15 }, kind === 'taxi' ? '#FFD23D' : color, 5);
      fillR({ x: 2, y: -5.5, w: 7, h: 11 }, 'rgba(7,10,16,0.6)', 2);
      if (kind === 'taxi') fillR({ x: -6, y: -3, w: 6, h: 6 }, '#fff', 1.5);
    }
    ctx.restore();
  }

  // ============================================================ HERO.probe
  const SP = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'probe');
  if (SP) {
    const DUR = SP.t1 - SP.t0, cu = i => TL.cues[SP.cues[i]], rel = (i, f = 0) => cu(i).t0 + cu(i).dur * f - SP.t0;
    const M = { x: 100, y: 150, w: 1100, h: 760 }, MY = 540, LW = 1300, V0 = 90, HW = 1.8, KMH = 60;
    const HR = [{ y: 270, w: 44 }, { y: MY, w: 72 }, { y: 800, w: 44 }], VX = [330, 700, 1040];
    const SEG = [[100, 330], [330, 700], [700, 1040], [1040, 1200]], Z0 = 700, Z1 = 1040;
    const T_A = rel(4, 0.28), T_B = rel(4, 0.58), T1 = rel(1, 0.08), T5 = rel(5, 0.5);
    const mAt = t => 1 - 0.45 * E.io(clamp((t - T_A) / 1.0)) - 0.3 * E.io(clamp((t - T_B) / 1.2));     // speed inside the slow stretch
    const zone = s => sm(Z0 - 40, Z0 + 20, s) * (1 - sm(Z1 - 20, Z1 + 40, s));
    // main road: cars enter at a steady headway in two lanes and follow the speed field
    const FR = Math.ceil(DUR * FPS) + 3, cars = [];
    for (let ln = 0; ln < 2; ln++) for (let j = -9; j <= Math.ceil(DUR / HW) + 1; j++) cars.push({ ln, te: j * HW + ln * HW / 2 });
    const NC = cars.length, pos = new Float32Array(FR * NC).fill(NaN), vel = new Float32Array(FR * NC);
    cars.forEach((c, i) => {
      let s = c.te < 0 ? -c.te * V0 : 0; const SUB = 4, dt = 1 / FPS / SUB;
      for (let f = 0; f < FR; f++) {
        const t = f / FPS; if (t < c.te) continue; if (s > LW) break;
        let v = V0;
        for (let k = 0; k < SUB; k++) { v = V0 * (1 - (1 - mAt(t + k * dt)) * zone(s)); s += v * dt; }
        pos[f * NC + i] = s; vel[f * NC + i] = v;
      }
    });
    const laneY = ln => MY + (ln ? 17 : -17), fAt = t => clamp(Math.round(t * FPS), 0, FR - 1);
    // the car we follow while explaining "two positions → speed"
    let FOCUS = 0, bestD = 1e9; const f1 = fAt(T1);
    cars.forEach((c, i) => { const s = pos[f1 * NC + i]; if (c.ln === 0 && Math.abs(s - 190) < bestD) { bestD = Math.abs(s - 190); FOCUS = i; } });
    const PING = 0.8;
    // side-road traffic: constant speed; three of them are a truck, a ride-hail car and a taxi, placed so they are on screen for the last line
    const wrap = (x, a, b) => a + (((x - a) % (b - a)) + (b - a)) % (b - a);
    const side = [];
    for (let i = 0; i < 4; i++) side.push({ y: 270, dir: -1, sp: 62, x0: 500 + i * 300, kind: i === 0 ? 'truck' : 'car', tag: i === 0 ? '货车' : i === 1 ? '网约车' : '', color: i === 1 ? null : BODY });
    for (let i = 0; i < 4; i++) side.push({ y: 800, dir: 1, sp: 74, x0: 520 + i * 290, kind: i === 0 ? 'taxi' : 'car', tag: i === 0 ? '出租车' : '', color: BODY });
    const sideX = (v, u) => wrap(v.x0 + v.dir * v.sp * (u - T5), 40, 1260);

    const P = { x: 1262, y: 170, w: 558, h: 730 };

    HERO.probe = S => {
      const u = S.u, f = fAt(u), enter = E.out(prog(u, 0, 0.8));
      const pingA = E.out(S.B(0, 0.6, 0.2)), dotA = E.out(S.B(1, 0.5)) * (1 - 0.7 * E.io(S.B(3, 0.6))), snap = E.io(S.B(2, 0.9, 0.5));
      const segA = E.out(S.B(3, 0.6)), colA = E.out(S.B(4, 0.7)), tagA = E.out(S.B(5, 0.5));
      ctx.save(); ctx.globalAlpha *= enter;

      // ---- the map
      ctx.save(); rr(M, 22); ctx.clip();
      fillR(M, mix(COL.bg, COL.panel, 0.75));
      for (let i = 0; i < 40; i++) {                       // faint building footprints
        const bx = M.x + h1(i * 3.1) * M.w, by = M.y + h1(i * 7.7 + 2) * M.h;
        fillR({ x: bx, y: by, w: 40 + h1(i + 9) * 70, h: 30 + h1(i * 2 + 5) * 50 }, rgba(COL.ink, 0.035), 6);
      }
      HR.forEach(r => fillR({ x: M.x, y: r.y - r.w / 2, w: M.w, h: r.w }, ROAD));
      VX.forEach(x => fillR({ x: x - 22, y: M.y, w: 44, h: M.h }, ROAD));
      line(M.x, MY, M.x + M.w, MY, rgba(COL.ink, 0.16), 2, 1, [14, 14]);
      // average speed per stretch of the main road, read from the simulation
      const segK = SEG.map(([a, b]) => { let n = 0, sum = 0; for (let i = 0; i < NC; i++) { const s = pos[f * NC + i]; if (s >= a && s < b) { n++; sum += vel[f * NC + i] / V0; } } return n ? sum / n : 1; });
      if (colA > 0) {
        ctx.save(); ctx.globalAlpha *= colA * 0.9; ctx.lineCap = 'butt';
        [HR[0], HR[2]].forEach(r => line(M.x, r.y, M.x + M.w, r.y, GREEN, r.w * 0.42));
        VX.forEach(x => line(x, M.y, x, M.y + M.h, GREEN, 18));
        SEG.forEach(([a, b], i) => line(a, MY, b, MY, kcol(segK[i]), 72 * 0.62));
        ctx.restore();
      }
      const lineK = E.io(S.B(2, 0.6, 0.3)) * (1 - E.io(S.B(3, 0.5)));
      if (lineK > 0) for (const ln of [0, 1]) line(M.x, laneY(ln), M.x + M.w, laneY(ln), COL.accent, 3, 0.75 * lineK);

      // side roads
      side.forEach((v, i) => {
        const x = sideX(v, u), special = !!v.tag;
        if (pingA > 0) ringAt(x, v.y, (u * 0.9 + h1(i + 40)) % 1, special && tagA > 0 ? COL.accent2 : COL.accent, special && tagA > 0 ? 46 : 26, special && tagA > 0 ? 4 : 2.5);
        veh(x, v.y, v.dir > 0 ? 0 : Math.PI, v.kind, v.color || COL.accent2, 1.15);
      });
      // main road: reported positions (noisy GPS dots that snap onto the lane), pings, cars
      for (let i = 0; i < NC; i++) {
        const s = pos[f * NC + i]; if (!(s > 60 && s < 1240)) continue;
        const y = laneY(cars[i].ln), ph0 = i === FOCUS ? T1 % PING : h1(i + 1) * PING, n = Math.floor((u - ph0) / PING);
        if (dotA > 0) for (let j = 0; j < 3; j++) {
          const tq = ph0 + (n - j) * PING; if (tq < Math.max(0, i === FOCUS ? T1 - 0.01 : 0)) continue;
          const sq = pos[fAt(tq) * NC + i]; if (!(sq <= s)) continue;
          const dy = (h1(i * 13.7 + (n - j) * 3.1) - 0.5) * 40 * (1 - snap);
          ctx.fillStyle = rgba(i === FOCUS ? '#ffffff' : COL.accent, (1 - j * 0.28) * dotA); ell(sq, y + dy, i === FOCUS ? 6 : 4.5, i === FOCUS ? 6 : 4.5);
        }
        if (pingA > 0) { ctx.save(); ctx.globalAlpha *= pingA; ringAt(s, y, ((u - ph0) / PING % 1 + 1) % 1, COL.accent, i === FOCUS ? 40 : 24); ctx.restore(); }
        veh(s, y, 0, 'car', i === FOCUS && segA < 1 ? '#ffffff' : BODY, 1.1);
      }
      // the stretch being averaged
      if (segA > 0) {
        ctx.save(); ctx.strokeStyle = rgba('#ffffff', 0.9 * segA); ctx.lineWidth = 3; ctx.setLineDash([12, 9]);
        rr({ x: Z0 + 4, y: MY - 46, w: Z1 - Z0 - 8, h: 92 }, 10); ctx.stroke(); ctx.restore();
      }
      ctx.restore();   // map clip
      strokeR(M, COL.line, 2, 22);

      // labels on the map
      const fs = pos[f * NC + FOCUS];
      if (fs > 110 && fs < 1150) {
        const a0 = E.out(S.B(0, 0.5, 0.5)) * (1 - S.B(1, 0.3)), a1 = E.out(S.F(1, 0.5, 0.5)) * (1 - S.B(3, 0.4));
        if (a0 > 0) pill('开着导航', fs, MY - 82, { size: 24, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 42, rad: 8, alpha: a0 });
        if (a1 > 0) pill(KMH + ' km/h', fs, MY - 82, { size: 24, weight: 800, bg: COL.accent, color: COL.bg, align: 'center', h: 42, rad: 8, alpha: a1 });
      }
      const sa = E.out(S.B(2, 0.5, 0.6)) * (1 - S.B(3, 0.4));
      if (sa > 0) pill('对到路上', 520, MY + 92, { size: 26, weight: 800, border: COL.accent, color: COL.accent, bg: COL.bg, align: 'center', h: 46, rad: 8, alpha: sa });
      if (segA > 0) pill('这一段', (Z0 + Z1) / 2, MY - 78, { size: 24, weight: 800, bg: '#fff', color: '#07080C', align: 'center', h: 42, rad: 8, alpha: segA * (1 - 0.0) });
      if (tagA > 0) side.forEach(v => { if (v.tag) pill(v.tag, clamp(sideX(v, u), 190, 1110), v.y - 50, { size: 24, weight: 800, bg: COL.accent2, color: COL.bg, align: 'center', h: 42, rad: 8, alpha: tagA }); });

      // ---- right side, first half: one phone reporting, and its position-against-time plot (slope = speed)
      const p1 = 1 - E.io(S.B(3, 0.5));
      if (p1 > 0) {
        ctx.save(); ctx.globalAlpha *= p1 * E.out(prog(u, 0.2, 1));
        const mv = E.io(S.B(1, 0.7)), zs = lerp(1.7, 1, mv), px = P.x + P.w / 2, py = lerp(P.y + 320, P.y + 130, mv), pw = 120 * zs, phh = 210 * zs;
        for (let k = 0; k < 3; k++) if (pingA > 0) { ctx.save(); ctx.globalAlpha *= pingA; ringAt(px, py, (u * 0.7 + k / 3) % 1, COL.accent, 190 * zs, 3); ctx.restore(); }
        fillR({ x: px - pw / 2, y: py - phh / 2, w: pw, h: phh }, '#0B0F16', 20); strokeR({ x: px - pw / 2, y: py - phh / 2, w: pw, h: phh }, COL.ink, 4, 20);
        fillR({ x: px - pw / 2 + 12, y: py - phh / 2 + 16, w: pw - 24, h: phh - 32 }, mix(COL.bg, COL.panel, 0.8), 8);
        line(px, py + 70 * zs, px, py - 40 * zs, COL.accent, 8 * zs, 0.9); ctx.fillStyle = COL.accent; tri(px, py - 66 * zs, px - 18 * zs, py - 34 * zs, px + 18 * zs, py - 34 * zs);
        pill('上报位置', px, py + phh / 2 + 44, { size: 26, weight: 800, bg: COL.accent, color: COL.bg, align: 'center', h: 46, rad: 8, alpha: pingA });
        // plot
        const G0 = { x: P.x + 50, y: P.y + 400, w: P.w - 80, h: 290 }, ga = E.out(S.B(1, 0.6));
        if (ga > 0) {
          ctx.save(); ctx.globalAlpha *= ga;
          arrow(G0.x, G0.y + G0.h, G0.x + G0.w, G0.y + G0.h, COL.dim, 2, 1, 10); arrow(G0.x, G0.y + G0.h, G0.x, G0.y - 10, COL.dim, 2, 1, 10);
          txt('时间', G0.x + G0.w, G0.y + G0.h + 34, { size: 22, color: COL.dim, align: 'right' }); txt('位置', G0.x + 14, G0.y + 6, { size: 22, color: COL.dim });
          const span = Math.max(4, rel(3) - T1), s0 = pos[fAt(T1) * NC + FOCUS];
          const X = t => G0.x + (t - T1) / span * (G0.w - 30), Y = t => G0.y + G0.h - (pos[fAt(t) * NC + FOCUS] - s0) / (V0 * span) * (G0.h - 30);
          if (u > T1 && pos[f * NC + FOCUS] > s0) { line(X(T1), Y(T1), X(Math.min(u, T1 + span)), Y(Math.min(u, T1 + span)), COL.accent, 4, 0.9); }
          for (let k = 0; T1 + k * PING <= Math.min(u, T1 + span); k++) {
            const tk = T1 + k * PING, pop = E.back(prog(u, tk, tk + 0.3));
            ctx.fillStyle = '#fff'; ell(X(tk), Y(tk), 8 * pop, 8 * pop);
          }
          const va = E.out5(S.F(1, 0.5, 0.6));
          if (va > 0) { const w = txt(String(KMH), G0.x + 250, G0.y + 250, { size: 96, fam: F.disp, weight: 900, color: COL.accent, alpha: va }); txt('km/h', G0.x + 258 + w, G0.y + 250, { size: 32, weight: 800, color: COL.dim, alpha: va }); }
          ctx.restore();
        }
        ctx.restore();
      }
      // ---- right side, second half: every car on that stretch as a bar, the average, and where it sits on the colour scale
      if (segA > 0) {
        ctx.save(); ctx.globalAlpha *= segA; ctx.translate((1 - segA) * 40, 0);
        const inZ = []; for (let i = 0; i < NC; i++) { const s = pos[f * NC + i]; if (s >= Z0 && s < Z1) inZ.push([s, vel[f * NC + i] / V0]); }
        inZ.sort((a, b) => a[0] - b[0]);
        const avg = inZ.length ? inZ.reduce((a, b) => a + b[1], 0) / inZ.length : 1, c = colA > 0 ? mixH(COL.accent, kcol(avg), colA) : COL.accent;
        txt('这一段的车速', P.x, P.y + 34, { size: 28, weight: 700, color: COL.dim });
        const B0 = { x: P.x, y: P.y + 70, w: P.w, h: 270 }, slots = Math.max(8, inZ.length), sw = B0.w / slots, bw = Math.min(40, sw * 0.68);
        fillR(B0, rgba(COL.panel, 0.7), 10);
        inZ.forEach(([, k], j) => { const hgt = Math.max(4, k * (B0.h - 40) * E.out(S.B(3, 0.7, j * 0.05))); fillR({ x: B0.x + sw * (j + 0.5) - bw / 2, y: B0.y + B0.h - hgt, w: bw, h: hgt }, colA > 0 ? mixH(COL.accent, kcol(k), colA) : COL.accent, 5); });
        const ay = B0.y + B0.h - avg * (B0.h - 40), la = E.out(S.F(3, 0.55, 0.5));
        line(B0.x, ay, B0.x + B0.w, ay, '#fff', 3, la, [10, 8]);
        pill('平均', B0.x + B0.w - 8, ay - 28, { size: 22, weight: 800, bg: '#fff', color: '#07080C', align: 'right', h: 38, rad: 8, alpha: la });
        const w = txt(String(Math.round(avg * KMH)), P.x, P.y + 540, { size: 190, fam: F.disp, weight: 900, color: c, alpha: la });
        txt('km/h', P.x + w + 18, P.y + 540, { size: 48, weight: 800, color: COL.dim, alpha: la });
        if (colA > 0) {
          const R0 = { x: P.x, y: P.y + 610, w: P.w, h: 28 }, g = ctx.createLinearGradient(R0.x, 0, R0.x + R0.w, 0);
          g.addColorStop(0, RED); g.addColorStop(0.2, RED); g.addColorStop(0.5, YELLOW); g.addColorStop(0.8, GREEN); g.addColorStop(1, GREEN);
          ctx.save(); ctx.globalAlpha *= colA; rr(R0, 14); ctx.fillStyle = g; ctx.fill();
          const mx = R0.x + clamp(avg) * R0.w; ctx.fillStyle = '#fff'; tri(mx, R0.y - 4, mx - 14, R0.y - 26, mx + 14, R0.y - 26); fillR({ x: mx - 3, y: R0.y - 6, w: 6, h: R0.h + 12 }, '#fff', 3);
          [['拥堵', 0.02, 'left', RED], ['缓行', 0.5, 'center', YELLOW], ['畅通', 0.98, 'right', GREEN]].forEach(([s, fx, al, cc]) => txt(s, R0.x + fx * R0.w, R0.y + 68, { size: 26, weight: 800, color: cc, align: al }));
          ctx.restore();
        }
        txt('示意', P.x + P.w, P.y + 34, { size: 20, color: COL.faint, align: 'right' });
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // ============================================================ HERO.cart — Berlin, 2020
  const SK = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'cart');
  if (SK) {
    const cu = i => TL.cues[SK.cues[i]], rel = (i, f = 0) => cu(i).t0 + cu(i).dur * f - SK.t0;
    const L = { x: 100, y: 150, w: 1100, h: 760 }, SY = 610, PY = 260, VA = 330, VB = 1010;
    const PH = { x: 1300, y: 150, w: 430, h: 750 };
    const fx = x => PH.x + 36 + (x - L.x) / L.w * (PH.w - 72), fy = y => PH.y + 170 + (y - L.y) / L.h * (PH.h - 400);
    const PATH = [[40, SY], [VA, SY], [VA, PY], [VB, PY], [VB, SY], [1280, SY]];
    const LEN = PATH.slice(1).map((p, i) => Math.hypot(p[0] - PATH[i][0], p[1] - PATH[i][1])), TOT = LEN.reduce((a, b) => a + b, 0);
    const along = q => { let d = clamp(q) * TOT; for (let i = 0; i < LEN.length; i++) { if (d <= LEN[i] || i === LEN.length - 1) { const k = clamp(d / LEN[i]), a = PATH[i], b = PATH[i + 1]; return { x: lerp(a[0], b[0], k), y: lerp(a[1], b[1], k), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } d -= LEN[i]; } };
    const T3 = rel(3), TD = cu(3).dur + cu(4).dur * 0.7;
    const cartX = u => 170 + 31 * u;

    function cart(x, y, lit) {
      ctx.save(); ctx.translate(x, y);
      for (const [wx, wy] of [[-34, -34], [30, -34], [-34, 34], [30, 34]]) fillR({ x: wx - 9, y: wy - 5, w: 18, h: 10 }, '#10151E', 4);
      fillR({ x: -50, y: -31, w: 100, h: 62 }, '#E5484D', 9); fillR({ x: -43, y: -24, w: 86, h: 48 }, '#8E2327', 5);
      for (let i = 0; i < 18; i++) { const c = i % 6, r = (i / 6) | 0; fillR({ x: -40 + c * 14, y: -21 + r * 15, w: 10, h: 12 }, i < lit ? '#CFE8FF' : '#3A2A30', 2); }
      line(50, 0, 96, 0, '#C9D2DE', 5);                    // handle, then the person pulling
      ctx.fillStyle = '#5B6B84'; ell(116, 0, 16, 26); ctx.fillStyle = '#E9C9A8'; ell(118, 0, 12, 12);
      ctx.restore();
    }
    const mark = (x, y, ok, k) => {
      if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(E.back(k), E.back(k)); ctx.fillStyle = ok ? GREEN : RED; ell(0, 0, 24, 24);
      ctx.strokeStyle = '#07080C'; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
      if (ok) { ctx.moveTo(-11, 1); ctx.lineTo(-3, 9); ctx.lineTo(11, -8); } else { ctx.moveTo(-9, -9); ctx.lineTo(9, 9); ctx.moveTo(9, -9); ctx.lineTo(-9, 9); }
      ctx.stroke(); ctx.restore();
    };

    HERO.cart = S => {
      const u = S.u, enter = E.out(prog(u, 0, 0.8)), cx = cartX(u);
      const J = E.io(S.F(2, 0.1, 2.2)), jc = kcol(1 - 0.8 * J), ph = E.out(S.B(2, 0.6)), rerA = E.io(S.F(3, 0.25, 0.8));
      ctx.save(); ctx.globalAlpha *= enter;
      // ---- the real street, from above
      ctx.save(); rr(L, 22); ctx.clip();
      fillR(L, mix(COL.bg, COL.panel, 0.75));
      for (let i = 0; i < 34; i++) { const bx = L.x + h1(i * 5.3 + 1) * L.w, by = L.y + h1(i * 2.9 + 4) * L.h; fillR({ x: bx, y: by, w: 50 + h1(i + 3) * 80, h: 36 + h1(i * 4 + 1) * 50 }, rgba(COL.ink, 0.04), 6); }
      fillR({ x: L.x, y: PY - 34, w: L.w, h: 68 }, ROAD); [VA, VB].forEach(x => fillR({ x: x - 34, y: L.y, w: 68, h: L.h }, ROAD));
      fillR({ x: L.x, y: SY - 70, w: L.w, h: 140 }, ROAD);
      line(L.x, SY, L.x + L.w, SY, rgba(COL.ink, 0.2), 3, 1, [22, 20]);
      // what the map believes is there: a queue of slow cars
      if (ph > 0) for (let j = 0; j < 16; j++) {
        const x = cx + 30 - ((j / 2) | 0) * 54 - (j % 2) * 20, y = SY + (j % 2 ? 30 : -30); if (x < L.x + 20) continue;
        const a = clamp(ph * 6 - j * 0.3) * (0.78 + 0.2 * Math.sin(u * 3 + j));
        ctx.save(); rr({ x: x - 21, y: y - 12, w: 42, h: 24 }, 6); ctx.fillStyle = rgba(RED, a * 0.22); ctx.fill(); ctx.strokeStyle = rgba(RED, a); ctx.lineWidth = 3.5; ctx.setLineDash([7, 5]); ctx.stroke(); ctx.restore();
      }
      const lit = Math.floor(18 * clamp(S.F(1, 0.1, 1.6)));
      if (lit > 0) for (let k = 0; k < 3; k++) ringAt(cx, SY, (u * 0.8 + k / 3) % 1, COL.accent, 130, 3);
      cart(cx, SY, lit);
      // a real car arrives and is sent around
      const q = E.io(clamp((u - T3) / TD)), cp = along(q);
      if (u > T3 - 0.2) {
        const pa = E.out(S.B(3, 0.5));
        ctx.save(); ctx.strokeStyle = rgba(COL.accent, 0.55 * pa * rerA); ctx.lineWidth = 6; ctx.setLineDash([4, 14]); ctx.lineCap = 'round'; ctx.beginPath();
        PATH.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); ctx.restore();
        for (let k = 0; k < 2; k++) ringAt(cp.x, cp.y, (u * 0.9 + k / 2) % 1, COL.accent, 60, 3);
        veh(cp.x, cp.y, cp.ang, 'car', COL.accent, 2.4);
      }
      ctx.restore();
      strokeR(L, COL.line, 2, 22);
      pill('2020 · 柏林', L.x + 30, L.y + 46, { size: 26, weight: 800, border: COL.accent, color: COL.accent, bg: COL.bg, h: 48, rad: 10, alpha: E.out(S.B(0, 0.5, 0.2)) });
      const na = E.out(S.F(1, 0.1, 0.5));
      if (na > 0) pill(Math.round(99 * E.out(S.F(1, 0.1, 1.6))) + ' 部手机', cx, SY - 112, { size: 28, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 48, rad: 8, alpha: na });
      if (ph > 0) pill('地图眼里的车', clamp(cx - 150, 260, 1000), SY + 108, { size: 24, weight: 800, bg: RED, color: '#fff', align: 'center', h: 42, rad: 8, alpha: ph * (1 - 0.0) });
      // which movers the map can tell apart
      const chipA = E.out(S.B(4, 0.5));
      if (chipA > 0) [['汽车', true, 0.3], ['摩托车', true, 0.48], ['小推车', false, 0.8]].forEach(([name, ok, at], i) => {
        const r = { x: L.x + 40 + i * 350, y: 760, w: 320, h: 112 }, a = E.out5(S.B(4, 0.5, i * 0.12)); if (a <= 0) return;
        ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 30);
        fillR(r, COL.bg, 16, 0.92); strokeR(r, COL.line, 2, 16);
        const ix = r.x + 62, iy = r.y + r.h / 2;
        if (i === 0) veh(ix, iy, 0, 'car', BODY, 2.3);
        else if (i === 1) { ctx.strokeStyle = BODY; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(ix - 24, iy + 10, 13, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(ix + 24, iy + 10, 13, 0, 7); ctx.stroke(); line(ix - 24, iy + 10, ix - 4, iy - 14, BODY, 7); line(ix - 4, iy - 14, ix + 14, iy - 14, BODY, 7); line(ix + 14, iy - 14, ix + 24, iy + 10, BODY, 7); }
        else { fillR({ x: ix - 34, y: iy - 18, w: 56, h: 36 }, '#E5484D', 6); line(ix + 22, iy, ix + 44, iy, '#C9D2DE', 5); }
        txt(name, r.x + 124, iy + 12, { size: 32, weight: 800 });
        mark(r.x + r.w - 48, iy, ok, S.F(4, at, 0.4));
        ctx.restore();
      });

      // ---- the phone: the same streets as the navigation map draws them
      fillR(PH, '#0B0F16', 48); strokeR(PH, COL.faint, 4, 48);
      const SCR = { x: PH.x + 16, y: PH.y + 16, w: PH.w - 32, h: PH.h - 32 };
      ctx.save(); rr(SCR, 34); ctx.clip();
      fillR(SCR, mix(COL.bg, COL.panel, 0.9));
      fillR({ x: PH.x + PH.w / 2 - 50, y: PH.y + 30, w: 100, h: 22 }, '#0B0F16', 11);
      const sl = (x1, y1, x2, y2, c, lw, al = 1) => line(fx(x1), fy(y1), fx(x2), fy(y2), c, lw, al);
      ctx.lineCap = 'round';
      sl(L.x, PY, L.x + L.w, PY, ROAD, 16); sl(VA, L.y, VA, L.y + L.h, ROAD, 16); sl(VB, L.y, VB, L.y + L.h, ROAD, 16); sl(L.x, SY, L.x + L.w, SY, ROAD, 28);
      const ga = E.out(S.B(0, 0.6, 0.4));
      sl(L.x, PY, L.x + L.w, PY, GREEN, 7, ga); sl(VA, L.y, VA, L.y + L.h, GREEN, 7, ga); sl(VB, L.y, VB, L.y + L.h, GREEN, 7, ga);
      sl(L.x, SY, L.x + L.w, SY, GREEN, 14, ga);
      if (J > 0) sl(Math.max(L.x, cx - 330), SY, Math.min(L.x + L.w, cx + 70), SY, jc, 14);
      if (u > T3 - 0.2) {                                  // the route bends away, and the driver's arrow follows it
        const pa = E.out(S.B(3, 0.5));
        ctx.save(); ctx.strokeStyle = rgba('#4EA1FF', pa * rerA); ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath();
        PATH.forEach((p, i) => (i ? ctx.lineTo(fx(p[0]), fy(p[1])) : ctx.moveTo(fx(p[0]), fy(p[1])))); ctx.stroke(); ctx.restore();
        ctx.save(); ctx.translate(fx(cp.x), fy(cp.y)); ctx.rotate(cp.ang); ctx.fillStyle = '#fff'; ell(0, 0, 17, 17); ctx.fillStyle = '#2F7BF6'; tri(13, 0, -8, -9, -8, 9); ctx.restore();
      }
      // status card under the map
      const card = { x: SCR.x + 20, y: PH.y + PH.h - 200, w: SCR.w - 40, h: 150 }, word = J < 0.3 ? '畅通' : J < 0.72 ? '缓行' : '拥堵', wc = J < 0.3 ? GREEN : jc;
      fillR(card, '#0B0F16', 22, 0.9);
      fillR({ x: card.x + 26, y: card.y + 36, w: 14, h: 78 }, wc, 7);
      txt(word, card.x + 64, card.y + 98, { size: 64, weight: 900, color: wc, alpha: ga });
      ctx.restore();
      ctx.restore();
    };
  }

  // ============================================================ VIS
  const strip = (r, y, h) => fillR({ x: r.x, y: y - h / 2, w: r.w, h }, ROAD);
  // statement backdrop: phones streaming along a road that goes green → yellow → red as they bunch up
  VIS.pings = (r, S, k) => {
    const y = r.y + r.h * 0.5, n = 12;
    strip(r, y, 96);
    const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0); g.addColorStop(0, GREEN); g.addColorStop(0.45, GREEN); g.addColorStop(0.68, YELLOW); g.addColorStop(0.86, RED); g.addColorStop(1, RED);
    ctx.save(); ctx.globalAlpha *= 0.85 * k; ctx.fillStyle = g; ctx.fillRect(r.x, y - 28, r.w, 56); ctx.restore();
    for (let i = 0; i < n; i++) {
      const q = (i / n + S.t * 0.035) % 1, x = r.x + r.w * (1 - Math.pow(1 - q, 2.2)), yy = y + (i % 2 ? 20 : -20), a = clamp(q * 12) * clamp((1 - q) * 30);
      ctx.save(); ctx.globalAlpha *= a * k;
      for (let j = 0; j < 2; j++) ringAt(x, yy, (S.t * 0.8 + h1(i) + j / 2) % 1, '#ffffff', 70, 3);
      fillR({ x: x - 13, y: yy - 21, w: 26, h: 42 }, '#0B0F16', 6); strokeR({ x: x - 13, y: yy - 21, w: 26, h: 42 }, '#fff', 3, 6);
      ctx.restore();
    }
  };
  // recap 1: two reported positions → a speed
  VIS.r1 = (r, S, k) => {
    const y = r.y + r.h * 0.6, q = (S.t % 3.4) / 3.4, x0 = r.x + r.w * 0.1, x1 = r.x + r.w * 0.9, x = lerp(x0, x1, clamp(q * 1.25));
    strip(r, y, 70);
    const d1 = lerp(x0, x1, 0.3), d2 = lerp(x0, x1, 0.62);
    [d1, d2].forEach(d => { if (x >= d) { const pop = E.back(clamp((x - d) / 40)); ctx.fillStyle = '#fff'; ell(d, y, 9 * pop, 9 * pop); ringAt(d, y, clamp((x - d) / 160), COL.accent, 46, 3); } });
    if (x >= d2) { const a = clamp((x - d2) / 60); line(d1, y - 62, d2, y - 62, COL.accent, 4, a); line(d1, y - 74, d1, y - 50, COL.accent, 4, a); line(d2, y - 74, d2, y - 50, COL.accent, 4, a); pill('车速', (d1 + d2) / 2, y - 112, { size: 26, weight: 800, bg: COL.accent, color: COL.bg, align: 'center', h: 44, rad: 8, alpha: a }); }
    veh(x, y, 0, 'car', BODY, 2);
  };
  // recap 2: many speeds on one stretch → one average
  VIS.r2 = (r, S, k) => {
    const n = 7, bw = r.w * 0.085, gap = (r.w * 0.84 - n * bw) / (n - 1), base = r.y + r.h * 0.9, top = r.h * 0.7;
    let sum = 0; const hs = [];
    for (let i = 0; i < n; i++) { const hgt = 0.5 + 0.22 * Math.sin(S.t * 1.3 + i * 1.9) + 0.14 * Math.sin(S.t * 2.1 + i * 0.7); hs.push(hgt); sum += hgt; }
    hs.forEach((hgt, i) => fillR({ x: r.x + r.w * 0.08 + i * (bw + gap), y: base - hgt * top * k, w: bw, h: hgt * top * k }, COL.accent, 6));
    const ay = base - sum / n * top * k; line(r.x + r.w * 0.04, ay, r.x + r.w * 0.96, ay, '#fff', 4, k, [12, 9]);
  };
  // recap 3: the stretches take their colour from that average
  VIS.r3 = (r, S, k) => {
    const y = r.y + r.h * 0.55, q = (S.t % 4) / 4, cols = [GREEN, YELLOW, RED], counts = [2, 4, 8];
    strip(r, y, 86);
    for (let i = 0; i < 3; i++) {
      const a0 = r.x + r.w * (0.04 + i * 0.31), w = r.w * 0.3, on = clamp((q - i * 0.18) * 6);
      fillR({ x: a0, y: y - 26, w, h: 52 }, cols[i], 8, 0.9 * on * k);
      for (let j = 0; j < counts[i]; j++) { const cxp = a0 + ((j + 0.5) / counts[i] + (S.t * [0.16, 0.07, 0.02][i]) % (1 / counts[i])) * w; if (cxp < a0 + w - 8) veh(cxp, y + (j % 2 ? 13 : -13), 0, 'car', '#0B0F16', 0.85); }
    }
  };
})();
