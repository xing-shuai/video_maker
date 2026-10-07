'use strict';
// "充电为什么越充越慢" — two hero scenes and two small visuals:
//   HERO.lattice  3D: lithium ions leave the cathode and park between graphite layers; seats run out, entry slows,
//                 and ions that are pushed in too fast pile up on the graphite surface as metallic lithium
//   HERO.curve    2D: a constant-current / constant-voltage charge — power against state of charge, the voltage
//                 gauge hitting its limit, and a time bar that shows how long the last stretch takes
//   VIS.queue     two chargers: "leave at 80%" sends off more cars than "fill to 100%" in the same time
//   VIS.batt      a battery that fills fast, then crawls
// Every picture is a pure function of the scene time; nothing is stepped per frame.
(() => {
  const RED = '#FF4D3D', SILVER = '#DDE3EE';

  // ---- one simple CC-CV cell model, shared by the curve, the queue and the battery (illustrative, not a real pack).
  // Time is in units of capacity / CC current. Open-circuit voltage 3.4 + 0.8 s, 0.26 V of IR drop at the CC current, 4.2 V limit.
  const S_CC = 0.675, KCV = 0.8 / 0.26;
  const socAt = tau => (tau <= S_CC ? Math.max(0, tau) : 1 - (1 - S_CC) * Math.exp(-KCV * (tau - S_CC)));
  const tauAt = s => (s <= S_CC ? s : S_CC - Math.log((1 - s) / (1 - S_CC)) / KCV);
  const curAt = s => (s <= S_CC ? 1 : (1 - s) * KCV);
  const voltAt = s => (s <= S_CC ? 3.66 + 0.8 * s : 4.2);
  const powAt = s => curAt(s) * voltAt(s) / 4.2;
  const TAU80 = tauAt(0.8), TAU99 = tauAt(0.99);
  // piecewise-linear lookup through [[x, y], ...]
  const pw = (K, x) => { if (x <= K[0][0]) return K[0][1]; for (let i = 1; i < K.length; i++) if (x <= K[i][0]) return lerp(K[i - 1][1], K[i][1], (x - K[i - 1][0]) / (K[i][0] - K[i - 1][0])); return K[K.length - 1][1]; };
  const pwInv = (K, y) => { for (let i = 1; i < K.length; i++) if (y <= K[i][1]) return lerp(K[i - 1][0], K[i][0], (y - K[i - 1][1]) / (K[i][1] - K[i - 1][1])); return Infinity; };

  // ============================================================ HERO.lattice (3D)
  const SL = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'lattice');
  if (SL) {
    const cue = i => TL.cues[SL.cues[i]], b = i => cue(i).t0 - SL.t0, END = SL.t1 - SL.t0;
    // how full the graphite is at scene time u
    const FILL = [[b(1) + 1.9, 0], [b(2) + 0.3, 0.08], [b(3), 0.55], [b(4), 0.8], [END, 0.86]];
    const X0 = -0.5, SW = 6, SD = 3.6, LY = [-1.4, -0.7, 0, 0.7, 1.4], COLS = 8, ROWS = 4, NS = (LY.length - 1) * COLS * ROWS, TRAVEL = 1.3;
    const rnd = mulberry(11), order = Array.from({ length: NS }, (_, i) => i);
    for (let i = NS - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const ions = order.map((seat, n) => {
      const g = Math.floor(seat / (COLS * ROWS)), c = seat % COLS, r = Math.floor(seat / COLS) % ROWS, s = (n + 0.5) / NS;
      const T = pwInv(FILL, s), slide = lerp(0.45, 2.4, Math.pow(clamp(s / 0.86), 1.5));
      return { T, slide, y: LY[g] + 0.35, z: (r - (ROWS - 1) / 2) * 0.9, x: X0 + 0.45 + c * (SW - 0.9) / (COLS - 1), y0: (rnd() - 0.5) * 2.4, z0: (rnd() - 0.5) * 2.8 };
    }).filter(q => q.T < Infinity);
    const c4 = cue(4), NP = 16;
    const plated = Array.from({ length: NP }, (_, j) => ({ T: b(4) + c4.dur * (0.3 + 0.6 * j / NP), x: X0 - 0.3 - 0.2 * rnd(), y: (rnd() - 0.5) * 1.9, z: (rnd() - 0.5) * 2.4, y0: (rnd() - 0.5) * 2.4, z0: (rnd() - 0.5) * 2.8 }));

    const st = G3.stage(({ scene }) => {
      const anode = new THREE.Group(), atoms = [], A = 0.3;
      LY.forEach(y => {
        const sheet = G3.box(SW, 0.05, SD, '#39425A', { opacity: 0.62, rough: 0.92, shadow: false }); sheet.position.set(X0 + SW / 2, y, 0); anode.add(sheet);
        for (let j = 0; j * 1.5 * A <= SD - A; j++) for (let i = 0; i * 1.732 * A <= SW - 0.3; i++) {            // honeycomb of carbon atoms
          const x = X0 + 0.1 + i * 1.732 * A + (j % 2) * 0.866 * A, z = -SD / 2 + 0.1 + j * 1.5 * A;
          atoms.push([x, y + 0.04, z], [x, y + 0.04, z + A]);
        }
      });
      anode.add(G3.points(atoms, '#AEB9D2', 0.13, { opacity: 0.95 }));
      const cathode = G3.box(1.0, 3.4, SD, '#4C6FC4', { rough: 0.45 }); cathode.position.set(-6.7, 0, 0);
      const geo = new THREE.SphereGeometry(0.19, 20, 14), mLi = G3.mat('accent', { emissive: 0.6, rough: 0.35 }), mPl = G3.mat(SILVER, { emissive: 0.3, rough: 0.25, metal: 0.6 });
      const mk = m => { const x = new THREE.Mesh(geo, m); x.visible = false; scene.add(x); return x; };
      const li = ions.map(() => mk(mLi)), pl = plated.map(() => mk(mPl));
      scene.add(anode, cathode, G3.ground(60, -2.5, 0.3));
      return { li, pl };
    }, { rimColor: 'accent2', fill: 1.3 });

    const fly = (m, q, u, tA, tB, seatX) => {                 // cathode -> mouth of the layer -> seat
      if (u < tA) { m.visible = false; return; }
      m.visible = true;
      if (u < tB) { const k = E.io((u - tA) / (tB - tA)); m.position.set(lerp(-6.0, X0 - 0.45, k), lerp(q.y0, q.y, k) + Math.sin(Math.PI * k) * 0.35, lerp(q.z0, q.z, k)); }
      else m.position.set(seatX, q.y, q.z);
    };
    const CAM = [[0, 34, 24, 10, 2.5], [b(1) + 0.2, 26, 17, 17.5, -0.6], [b(3), 22, 21, 13.5, 1.4], [b(4), -30, 14, 11, 0.4]];

    HERO.lattice = S => {
      const u = S.u, o = st.o, soc = pw(FILL, u);
      ions.forEach((q, i) => {
        const tB = q.T - q.slide, m = o.li[i];
        fly(m, q, u, tB - TRAVEL, tB, 0);
        if (u >= tB) m.position.x = lerp(X0 - 0.45, q.x, E.out(clamp((u - tB) / q.slide)));
      });
      plated.forEach((q, j) => { fly(o.pl[j], q, u, q.T - 1.1, q.T, q.x); if (u >= q.T) o.pl[j].position.x = q.x + 0.03 * Math.sin(S.t * 5 + j); });
      let [, az, el, dist, tx] = CAM[0];
      for (let k = 1; k < CAM.length; k++) { const p = E.io(clamp((u - CAM[k][0]) / 1.8)); az = lerp(az, CAM[k][1], p); el = lerp(el, CAM[k][2], p); dist = lerp(dist, CAM[k][3], p); tx = lerp(tx, CAM[k][4], p); }
      G3.orbit(st, az + Math.sin(u * 0.22) * 4, el, dist, [tx, -0.1, 0]);
      const R = { x: 0, y: 60, w: W, h: 880 };
      G3.draw(st, R, { alpha: E.out(prog(u, 0, 0.8)) });

      // ---- 2D labels pinned to the 3D scene
      const tag = (s, p3, a, o2 = {}) => { if (a <= 0.01) return; const p = G3.project(st, p3); pill(s, clamp(p.x, 190, 1730), clamp(p.y, 150, 890), { size: 28, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 52, rad: 10, alpha: a, ...o2 }); };
      tag('负极 · 石墨', [X0 + SW / 2, 2.25, 0], E.out(S.F(0, 0.25, 0.6)) * (1 - E.out(S.B(4, 0.5))));
      tag('正极', [-6.7, 2.4, 0], E.out(S.F(1, 0.3, 0.5)) * (1 - E.out(S.B(3, 0.5))));
      tag('锂离子', [-3.2, 1.9, 0], E.out(S.F(1, 0.3, 0.5)) * (1 - E.out(S.B(2, 0.5))), { bg: COL.accent });
      tag('空位多，进得快', [X0 + SW / 2, -2.3, 1.8], E.out(S.F(2, 0.1, 0.5)) * (1 - E.out(S.B(3, 0.4))), { bg: COL.mint });
      tag('空位少，进得慢', [X0 + SW / 2, -2.3, 1.8], E.out(S.F(3, 0.15, 0.5)) * (1 - E.out(S.B(4, 0.4))), { bg: COL.accent2 });
      const pa = E.out(S.F(4, 0.55, 0.5));
      if (pa > 0) {
        const p = G3.project(st, [X0 - 0.4, 0, 0]);
        for (let j = 0; j < 2; j++) { const w = (S.t * 0.7 + j * 0.5) % 1; ctx.strokeStyle = rgba(RED, 0.7 * (1 - w) * pa); ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(p.x, p.y, 70 + w * 110, 150 + w * 130, 0, 0, 7); ctx.stroke(); }
        tag('析出金属锂', [X0 - 0.4, 2.3, 0], pa, { bg: RED, color: '#fff', size: 32, h: 58 });
      }
      // ---- readouts: state of charge, and the charging current that goes with it
      const ra = E.out(S.F(1, 0.4, 0.6));
      if (ra > 0) {
        ctx.save(); ctx.globalAlpha *= ra;
        txt('电量', 1810, 176, { size: 26, weight: 700, color: COL.dim, align: 'right' });
        txt(Math.round(soc * 100) + '%', 1810, 262, { size: 88, fam: F.disp, weight: 900, align: 'right', color: soc > 0.78 ? COL.accent2 : COL.ink });
        const g = { x: 1330, y: 790, w: 480, h: 110 }, push = E.out(S.F(4, 0.1, 0.6)) * (1 - E.out(S.B(5, 0.8)));
        const rate = clamp((pw(FILL, u + 0.6) - pw(FILL, u - 0.6)) / 1.2 / 0.085), val = Math.max(rate, 0.95 * push);
        fillR(g, 'rgba(13,16,23,0.85)', 16); strokeR(g, push > 0.3 ? RED : COL.line, 2, 16);
        txt('充电电流', g.x + 24, g.y + 42, { size: 26, weight: 700, color: COL.dim });
        if (push > 0.3) txt('硬塞', g.x + g.w - 24, g.y + 44, { size: 30, weight: 900, color: RED, align: 'right' });
        fillR({ x: g.x + 24, y: g.y + 62, w: g.w - 48, h: 26 }, '#1B2540', 13);
        fillR({ x: g.x + 24, y: g.y + 62, w: Math.max(26, (g.w - 48) * val), h: 26 }, push > 0.3 ? RED : COL.accent, 13);
        ctx.restore();
      }
      txt('示意图，未按比例', 110, 896, { size: 20, color: COL.faint, alpha: E.out(prog(u, 0.5, 1.2)) });
    };
  }

  // ============================================================ HERO.curve (2D)
  const SV = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'curve');
  if (SV) {
    const b = i => TL.cues[SV.cues[i]].t0 - SV.t0, END = SV.t1 - SV.t0;
    const TAU = [[0.5, 0], [b(1) - 0.4, S_CC], [b(2), tauAt(0.87)], [END - 0.7, TAU99]];
    const P = { x: 190, y: 250, w: 900, h: 500 }, px = s => P.x + s * P.w, py = p => P.y + P.h - p * P.h * 0.86;

    HERO.curve = S => {
      const u = S.u, tau = pw(TAU, u), s = socAt(tau), enter = E.out(prog(u, 0, 0.8)), late = s > 0.8;
      ctx.save(); ctx.globalAlpha *= enter;
      // ---- power against state of charge
      fillR({ x: px(0.8), y: P.y, w: P.w * 0.2, h: P.h }, rgba(RED, 0.1 * E.out(S.B(1, 0.6, 0.6))));
      line(P.x, P.y + P.h, P.x + P.w, P.y + P.h, COL.faint, 3); line(P.x, P.y, P.x, P.y + P.h, COL.faint, 3);
      txt('充电功率', P.x, P.y - 24, { size: 28, weight: 700, color: COL.dim });
      txt('电量', P.x + P.w + 20, P.y + P.h + 10, { size: 28, weight: 700, color: COL.dim });
      line(px(0.8), P.y, px(0.8), P.y + P.h, late ? RED : COL.faint, 2, 0.9, [10, 10]);
      txt('80%', px(0.8), P.y + P.h + 44, { size: 30, fam: F.disp, weight: 800, align: 'center', color: late ? RED : COL.dim });
      txt('100%', px(1), P.y + P.h + 44, { size: 26, fam: F.disp, weight: 700, align: 'center', color: COL.dim });
      const n = 120, grad = ctx.createLinearGradient(0, P.y, 0, P.y + P.h); grad.addColorStop(0, rgba(COL.accent, 0.45)); grad.addColorStop(1, rgba(COL.accent, 0.02));
      ctx.beginPath(); ctx.moveTo(px(0), py(0));
      for (let i = 0; i <= n; i++) { const q = s * i / n; ctx.lineTo(px(q), py(powAt(q))); }
      ctx.lineTo(px(s), py(0)); ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
      ctx.beginPath(); for (let i = 0; i <= n; i++) { const q = s * i / n; i ? ctx.lineTo(px(q), py(powAt(q))) : ctx.moveTo(px(q), py(powAt(q))); }
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke();
      const hx = px(s), hy = py(powAt(s));
      ctx.fillStyle = rgba(COL.accent, 0.25); ell(hx, hy, 26 + 5 * Math.sin(S.t * 6), 26 + 5 * Math.sin(S.t * 6)); ctx.fillStyle = '#fff'; ell(hx, hy, 11, 11);
      const drop = E.out(S.F(1, 0.55, 0.6));
      if (drop > 0) arrow(px(0.9), py(0.95), px(0.97), py(0.45), RED, 5, drop, 18);

      // ---- voltage gauge: rises to the limit, then is held there
      const G = { x: 1210, y: 250, w: 84, h: 500 }, vk = (voltAt(s) - 3.5) / 0.9, lim = (4.2 - 3.5) / 0.9, atLim = s >= S_CC;
      fillR(G, '#1B2030', 14);
      fillR({ x: G.x, y: G.y + G.h * (1 - vk), w: G.w, h: G.h * vk }, atLim ? COL.accent2 : COL.blue, 14);
      const ly = G.y + G.h * (1 - lim), blink = atLim ? 0.6 + 0.4 * Math.sin(S.t * 8) * (1 - E.out(S.B(1, 1.5))) : 1;
      line(G.x - 18, ly, G.x + G.w + 18, ly, RED, 5, blink);
      txt('电压上限', G.x + G.w / 2, ly - 20, { size: 26, weight: 800, color: RED, align: 'center' });
      txt('电压', G.x + G.w / 2, G.y + G.h + 44, { size: 28, weight: 700, color: COL.dim, align: 'center' });

      // ---- the battery itself, and the current flowing into it
      const B = { x: 1420, y: 280, w: 340, h: 180 };
      strokeR(B, COL.ink, 6, 26); fillR({ x: B.x + B.w + 6, y: B.y + 55, w: 18, h: 70 }, COL.ink, 6);
      fillR({ x: B.x + 14, y: B.y + 14, w: Math.max(20, (B.w - 28) * s), h: B.h - 28 }, late ? COL.accent2 : COL.accent, 14);
      txt(Math.round(s * 100) + '%', B.x + B.w / 2, B.y + B.h / 2 + 30, { size: 84, fam: F.disp, weight: 900, align: 'center', color: '#fff' });
      const cur = curAt(s) * prog(u, 0.5, 1.2), cy = 570;
      txt('电流', B.x, cy - 8, { size: 28, weight: 700, color: COL.dim });
      fillR({ x: B.x + 90, y: cy - 34, w: B.w - 90 + 24, h: 34 }, '#1B2030', 17);
      fillR({ x: B.x + 90, y: cy - 34, w: Math.max(34, (B.w - 66) * cur), h: 34 }, atLim ? RED : COL.mint, 17);
      for (let i = 0; i < 6; i++) {                           // charge flowing in: the dots slow down with the current
        const ph = ((i / 6 + (tau * 2.2 + u * 0.15 * cur)) % 1 + 1) % 1;
        ctx.fillStyle = rgba(COL.accent, 0.9 * Math.sin(ph * Math.PI)); ell(B.x + ph * B.w, 650, 9, 9);
      }
      line(B.x, 650, B.x + B.w, 650, COL.line, 2, 0.8);

      // ---- time spent: 0 -> 80%, then the last stretch
      const T = { x: 190, y: 850, w: 1570, h: 44 }, wA = T.w * Math.min(tau, TAU80) / TAU99, wB = T.w * Math.max(0, tau - TAU80) / TAU99;
      fillR(T, '#1B2030', 12);
      fillR({ x: T.x, y: T.y, w: Math.max(12, wA), h: T.h }, COL.accent, 12);
      if (wB > 0) fillR({ x: T.x + wA + 4, y: T.y, w: Math.max(8, wB - 4), h: T.h }, RED, 12);
      txt('用时', T.x - 16, T.y + 33, { size: 26, weight: 700, color: COL.dim, align: 'right' });
      if (tau > 0.25) txt('0 → 80%', T.x + wA / 2, T.y + 33, { size: 26, weight: 800, color: COL.bg, align: 'center', alpha: prog(tau, 0.25, 0.4) });
      if (wB > 190) txt('80 → 100%', T.x + wA + wB / 2, T.y + 33, { size: 26, weight: 800, color: '#fff', align: 'center', alpha: clamp((wB - 190) / 60) });
      txt('简化模型示意', 1760, 232, { size: 20, color: COL.faint, align: 'right' });
      ctx.restore();
    };
  }

  // ============================================================ VIS
  const carIcon = (x, y, w, s, c) => {                       // a car seen from the side with its battery level
    const h = w * 0.42;
    fillR({ x, y: y - h, w, h }, '#2A3142', h * 0.3);
    fillR({ x: x + w * 0.18, y: y - h * 1.5, w: w * 0.55, h: h * 0.6 }, '#2A3142', h * 0.25);
    ctx.fillStyle = '#0D1017'; ell(x + w * 0.24, y, h * 0.24, h * 0.24); ell(x + w * 0.76, y, h * 0.24, h * 0.24);
    if (s != null) { fillR({ x: x + w * 0.12, y: y - h * 0.78, w: w * 0.76, h: h * 0.42 }, '#0D1017', 5); fillR({ x: x + w * 0.12, y: y - h * 0.78, w: w * 0.76 * s, h: h * 0.42 }, c, 5); }
  };
  // two chargers side by side: unplugging at 80% turns cars over faster than filling to 100% (cars arrive at 20%)
  VIS.queue = (r, S, k) => {
    const t = Math.max(0, S.u - 1.2), base = 1.5, rows = [['到 80% 就走', 0.8, COL.accent], ['充满再走', 0.99, RED]];
    ctx.save(); ctx.globalAlpha *= k;
    rows.forEach(([label, target, c], i) => {
      const y = r.y + r.h * (0.34 + i * 0.46), span = tauAt(target) - tauAt(0.2), P = base * span / (TAU80 - tauAt(0.2)), f = (t % P) / P, done = Math.floor(t / P);
      const cw = r.w * 0.16, x0 = r.x + r.w * 0.2, shift = E.io(clamp(f * 5));
      pill(label, r.x, y - r.h * 0.27, { size: 28, weight: 800, bg: c, color: i ? '#fff' : COL.bg, h: 50, rad: 10 });
      fillR({ x: r.x + r.w * 0.08, y: y - r.h * 0.2, w: r.w * 0.05, h: r.h * 0.2 }, COL.ink, 8); fillR({ x: r.x + r.w * 0.09, y: y - r.h * 0.18, w: r.w * 0.03, h: r.h * 0.05 }, c, 4);
      line(r.x, y + 8, r.x + r.w, y + 8, COL.line, 3);
      carIcon(x0, y, cw, socAt(tauAt(0.2) + f * span), c);                                     // on the charger
      for (let j = 1; j <= 3; j++) carIcon(x0 + (j + 1 - shift) * cw * 1.25 + cw * 0.2, y, cw, 0.2, COL.faint);   // waiting
      if (f < 0.2 && done > 0) { ctx.save(); ctx.globalAlpha *= 1 - f * 5; carIcon(x0 - f * 5 * cw * 1.2, y, cw, target, c); ctx.restore(); }
      txt(String(done), r.x + r.w - 70, y - r.h * 0.2, { size: 76, fam: F.disp, weight: 900, color: c, align: 'right' });
      txt('辆', r.x + r.w - 20, y - r.h * 0.2, { size: 32, weight: 800, color: COL.dim, align: 'right' });
    });
    ctx.restore();
  };
  // a battery that fills quickly and then crawls, on a loop
  VIS.batt = (r, S, k) => {
    const loop = 5.5, f = (S.u % loop) / loop, tau = Math.min(1, f * 1.15) * TAU99, s = socAt(tau), late = s > 0.8;
    const B = { x: r.x + r.w / 2 - 330, y: r.y + r.h * 0.3, w: 660, h: r.h * 0.5 };
    ctx.save(); ctx.globalAlpha *= k;
    strokeR(B, COL.ink, 7, 30); fillR({ x: B.x + B.w + 8, y: B.y + B.h * 0.3, w: 22, h: B.h * 0.4 }, COL.ink, 8);
    fillR({ x: B.x + 16, y: B.y + 16, w: Math.max(24, (B.w - 32) * s), h: B.h - 32 }, late ? COL.accent2 : COL.accent, 18);
    line(B.x + 16 + (B.w - 32) * 0.8, B.y - 18, B.x + 16 + (B.w - 32) * 0.8, B.y + B.h + 18, '#fff', 3, 0.8, [10, 10]);
    txt(Math.round(s * 100) + '%', B.x + B.w / 2, B.y + B.h / 2 + 36, { size: 100, fam: F.disp, weight: 900, align: 'center', color: '#fff' });
    for (let i = 0; i < 5; i++) { const ph = ((i / 5 + tau * 2.4) % 1 + 1) % 1; ctx.fillStyle = rgba(COL.accent, Math.sin(ph * Math.PI)); ell(B.x - 300 + ph * 280, B.y + B.h / 2, 11, 11); }
    ctx.restore();
  };
})();
