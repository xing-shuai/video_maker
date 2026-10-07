'use strict';
// "幽灵堵车" — everything visual in this episode comes from one car-following model on a ring road:
//   HERO.jam    one car taps the brake; the disturbance grows from car to car into a backwards-moving stop wave
//   HERO.track  the 2008 ring-track experiment: no tap at all, the jam forms by itself
//   VIS.*       small animated drawings for the template slots (title backdrop, the three driving tips)
//
// House rules for hero scenes (docs/AUTHORING.md): the picture is a pure function of time (simulations are
// precomputed at load, never stepped per frame), timing comes from S, the drawing fills the stage, and words
// stay few: labels sit on the things they name.
(() => {
  const N = 22, K = 5;                                   // cars; simulated seconds per second of film
  const L = N * 2, VMAX = 2, A = 0.5, HC = 2;            // A = driver sensitivity; this low, dense traffic is unstable
  const V = h => VMAX / 2 * (Math.tanh(h - HC) + Math.tanh(HC)), V0 = V(L / N);
  const RED = '#FF3B30';
  const speedColor = k => (k > 0.5 ? mix(COL.accent2, COL.mint, (k - 0.5) * 2) : mix(RED, COL.accent2, k * 2));

  // optimal-velocity model, integrated once at load. tap(i, tv) -> true while car i eases off.
  function simulate(seconds, { tap = () => false, jitter = 0, seed = 1 } = {}) {
    const FR = Math.ceil(seconds * FPS) + 2, rnd = mulberry(seed);
    const pos = new Float32Array(FR * N), vel = new Float32Array(FR * N), acc = new Float32Array(FR * N);
    const x = Array.from({ length: N }, (_, i) => i * L / N + (rnd() - 0.5) * jitter), v = x.map(() => V0), dt = 0.01, sub = Math.round(K / FPS / dt);
    for (let f = 0; f < FR; f++) {
      const tv = f / FPS;
      for (let s = 0; s < sub; s++) {
        const a = x.map((xi, i) => { const h = ((x[(i + 1) % N] - xi) % L + L) % L, t = tap(i, tv); return A * ((t ? 0.8 : 1) * V(h) - v[i]) * (t ? 3 : 1); });
        for (let i = 0; i < N; i++) {
          v[i] = Math.max(0, v[i] + a[i] * dt);
          const h = ((x[(i + 1) % N] - x[i]) % L + L) % L;
          if (h < 0.75) v[i] = Math.min(v[i], Math.max(0, (h - 0.6) / dt * 0.05));     // never drive into the car ahead
          x[i] += v[i] * dt; acc[f * N + i] = a[i];
        }
      }
      for (let i = 0; i < N; i++) { pos[f * N + i] = x[i]; vel[f * N + i] = v[i]; }
    }
    return { FR, pos, vel, acc };
  }

  function car(k, braking, o = {}) {                     // drawn pointing along +x, centred on the origin
    if (braking) { ctx.fillStyle = 'rgba(255,59,48,0.35)'; ell(-28, 0, 16, 16); }
    fillR({ x: -24, y: -13, w: 48, h: 26 }, o.color || speedColor(k), 8);
    fillR({ x: 2, y: -9, w: 12, h: 18 }, 'rgba(7,8,12,0.55)', 3);
    if (braking) { ctx.fillStyle = RED; ctx.fillRect(-25, -12, 5, 7); ctx.fillRect(-25, 5, 5, 7); }
    if (o.ring) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; rr({ x: -29, y: -18, w: 58, h: 36 }, 11); ctx.stroke(); }
  }

  // ring road with its cars; returns the slowest relative speed and the widest run of stopped cars
  function ring(sim, f, cx, cy, R, o = {}) {
    const ang = i => sim.pos[f * N + ((i % N) + N) % N] / L * Math.PI * 2 - Math.PI / 2, sc = R / 300;
    ctx.strokeStyle = '#1B2030'; ctx.lineWidth = 84 * sc; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#2C3346'; ctx.lineWidth = 2;
    for (const r of [R - 42 * sc, R + 42 * sc]) { ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); }
    let slowest = 1, best = null; const slow = [];
    for (let i = 0; i < N; i++) { const k = sim.vel[f * N + i] / V0; slowest = Math.min(slowest, k); slow.push(k < 0.3); }
    for (let i = 0; i < N; i++) {
      if (!slow[i] || slow[(i + N - 1) % N]) continue;
      let n = 1; while (n < N && slow[(i + n) % N]) n++;
      if (n < 2) continue;
      const a0 = ang(i) - 0.09, span = ((ang(i + n - 1) - ang(i)) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) + 0.18;
      ctx.strokeStyle = rgba(RED, 0.85); ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, R + 70 * sc, a0, a0 + span); ctx.stroke();
      if (!best || n > best.n) best = { n, mid: a0 + span / 2, a0 };
    }
    for (let i = 0; i < N; i++) {
      const th = ang(i);
      ctx.save(); ctx.translate(cx + Math.cos(th) * R, cy + Math.sin(th) * R); ctx.rotate(th + Math.PI / 2); ctx.scale(sc, sc);
      car(clamp(sim.vel[f * N + i] / V0), sim.acc[f * N + i] < -0.12, { ring: o.mark === i });
      ctx.restore();
    }
    return { slowest, best, ang };
  }

  // ============================================================ HERO.jam
  const SJ = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'jam');
  if (SJ) {
    const c1 = TL.cues[SJ.cues[1]], BRAKE = c1.t0 + c1.dur * 0.62 - SJ.t0;        // "…轻轻点了一下刹车"
    const sim = simulate(SJ.t1 - SJ.t0, { tap: (i, tv) => i === 0 && tv >= BRAKE && tv < BRAKE + 0.6 });
    // space-time picture of the same road: x = position along the ring (unrolled), y = time, colour = speed.
    // Painted once; each frame reveals it down to "now".
    const DW = 760, DH = 380, T0 = 0.6, T1 = SJ.t1 - SJ.t0 - 0.3;
    const diagram = new OffscreenCanvas(DW, DH), dg = diagram.getContext('2d');
    for (let f = Math.round(T0 * FPS); f < sim.FR; f++) {
      const y = (f / FPS - T0) / (T1 - T0) * DH;
      for (let i = 0; i < N; i++) { dg.fillStyle = speedColor(clamp(sim.vel[f * N + i] / V0)); dg.fillRect((sim.pos[f * N + i] % L) / L * DW - 2, y, 4, DH / ((T1 - T0) * FPS) + 1); }
    }
    const CX = 540, CY = 520, R = 300;

    HERO.jam = S => {
      const f = clamp(Math.round(S.u * FPS), 0, sim.FR - 1), braked = S.u >= BRAKE, enter = E.out(prog(S.u, 0, 0.8));
      ctx.save(); ctx.globalAlpha *= enter;
      txt('幽灵堵车', 110, 196, { size: 62, fam: F.serif, weight: 900, alpha: E.out(S.B(0, 0.7, 0.2)) });
      const r = ring(sim, f, CX, CY, R, { mark: 0 });
      if (r.best) pill('停车波', clamp(CX + Math.cos(r.best.mid) * (R + 132), 190, 890), clamp(CY + Math.sin(r.best.mid) * (R + 132), 250, 900), { size: 26, weight: 800, bg: RED, color: '#fff', align: 'center', h: 44, rad: 8 });
      const tagA = S.B(1, 0.4, c1.dur * 0.3) * (1 - S.B(3, 0.5, 0.5));
      if (tagA > 0) { const th = r.ang(0); pill(braked ? '轻点刹车' : '这辆车', CX + Math.cos(th) * (R - 100), CY + Math.sin(th) * (R - 84), { size: 22, weight: 700, bg: '#fff', color: '#07080C', align: 'center', h: 38, rad: 8, alpha: tagA }); }
      txt('最慢车速', CX, CY - 40, { size: 24, color: COL.dim, align: 'center', weight: 500 });
      txt(Math.round(r.slowest * 100) + '%', CX, CY + 44, { size: 92, fam: F.disp, weight: 900, align: 'center', color: speedColor(r.slowest) });
      ctx.restore();

      // the road unrolled over time: the stop wave shows up as a red band leaning backwards
      const D = { x: 1010, y: 200, w: DW, h: DH }, da = E.out(S.B(0, 0.7, 0.5));
      if (da > 0) {
        ctx.save(); ctx.globalAlpha *= da;
        fillR(D, COL.panel, 10);
        const now = clamp((S.u - T0) / (T1 - T0));
        ctx.save(); ctx.beginPath(); ctx.rect(D.x, D.y, D.w, D.h * now); ctx.clip(); ctx.drawImage(diagram, D.x, D.y); ctx.restore();
        strokeR(D, COL.line, 2, 10);
        line(D.x, D.y + D.h * now, D.x + D.w, D.y + D.h * now, COL.ink, 2, 0.8);
        arrow(D.x, D.y - 22, D.x + 150, D.y - 22, COL.dim, 2, 1, 10); txt('位置', D.x + 162, D.y - 15, { size: 20, color: COL.dim });
        arrow(D.x - 22, D.y, D.x - 22, D.y + 110, COL.dim, 2, 1, 10); txt('时间', D.x - 22, D.y + 140, { size: 20, color: COL.dim, align: 'center' });
        const wa = E.out(S.B(3, 0.6, 0.3));
        if (wa > 0) { arrow(D.x + D.w * 0.62, D.y + D.h * 0.5, D.x + D.w * 0.38, D.y + D.h * 0.82, '#fff', 4, wa, 16); pill('向后传', D.x + D.w * 0.66, D.y + D.h * 0.46, { size: 22, weight: 800, bg: RED, color: '#fff', h: 38, rad: 8, alpha: wa }); }
        ctx.restore();
      }
      // how much each following car had to slow down as the first wave passed (read from the simulation)
      const ba = E.out(S.B(2, 0.6, 0.1));
      if (ba > 0) {
        const f0 = Math.round(BRAKE * FPS), X = 1010, y0 = 880, bw = 58, gap = 20, hMax = 170, FULL = 0.4;
        ctx.save(); ctx.globalAlpha *= ba;
        txt('后车减速幅度', X, y0 - hMax - 22, { size: 22, weight: 700, color: COL.dim });
        for (let j = 0; j < 10; j++) {
          const who = N - (2 * j + 2); let lo = 1;
          for (let g = f0; g <= f; g++) { const k = sim.vel[g * N + who] / V0; if (k < lo) lo = k; else if (k > lo + 0.08 && lo < 0.97) break; }
          const d = clamp(1 - lo), hgt = hMax * clamp(d / FULL), x = X + j * (bw + gap);
          fillR({ x, y: y0 - hMax, w: bw, h: hMax }, COL.panel, 6);
          fillR({ x, y: y0 - hgt, w: bw, h: Math.max(2, hgt) }, mix(COL.accent2, RED, clamp(d / FULL)), 6);
          if ((j === 0 || j === 9) && d > 0.03) txt(Math.round(d * 100) + '%', x + bw / 2, y0 - hgt - 10, { size: 20, fam: F.mono, weight: 700, align: 'center' });
        }
        txt('紧跟的车', X, y0 + 32, { size: 20, color: COL.dim }); txt('20 辆之后', X + 10 * (bw + gap) - gap, y0 + 32, { size: 20, color: COL.dim, align: 'right' });
        ctx.restore();
      }
    };
  }

  // ============================================================ HERO.track — the 2008 experiment
  const ST = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'track');
  if (ST) {
    const sim = simulate(ST.t1 - ST.t0, { jitter: 0.1, seed: 7 }), CX = 640, CY = 525, R = 300;
    HERO.track = S => {
      const f = clamp(Math.round(S.u * FPS), 0, sim.FR - 1), enter = E.out(prog(S.u, 0, 0.8));
      ctx.save(); ctx.globalAlpha *= enter;
      const r = ring(sim, f, CX, CY, R);
      pill('2008 · 日本', CX, CY - 20, { size: 26, weight: 800, border: COL.accent, color: COL.accent, align: 'center', h: 48, rad: 10 });
      txt('环形跑道实验', CX, CY + 46, { size: 30, weight: 700, align: 'center' });
      // dimensions sit on the track itself
      const da = E.out(S.F(0, 0.35, 0.6)), keep = 1 - E.io(S.B(1, 0.5, 0.2));
      ctx.strokeStyle = rgba(COL.ink, 0.5 * da); ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.arc(CX, CY, R - 78, -2.3, -2.3 + Math.PI * 2 * da); ctx.stroke(); ctx.setLineDash([]);
      pill('一圈 230 米', CX - 250, CY - 250, { size: 24, weight: 700, bg: COL.ink, color: COL.bg, align: 'center', h: 42, rad: 8, alpha: da * keep });
      pill('22 辆车', CX + 250, CY - 250, { size: 24, weight: 700, bg: COL.ink, color: COL.bg, align: 'center', h: 42, rad: 8, alpha: E.out(S.F(0, 0.5, 0.6)) * keep });
      // the wave creeps against the traffic
      if (r.best) {
        const a1 = r.best.a0 - 0.12, a2 = a1 - 0.5;
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(CX, CY, R + 104, a1, a2, true); ctx.stroke();
        ctx.save(); ctx.translate(CX + Math.cos(a2) * (R + 104), CY + Math.sin(a2) * (R + 104)); ctx.rotate(a2 - Math.PI / 2); ctx.fillStyle = '#fff'; tri(0, 0, -18, -11, -18, 11); ctx.restore();
      }
      ctx.restore();
      // while everyone is told to hold a steady speed: a speedometer pinned at 30 km/h
      const ga = E.out(S.F(0, 0.55, 0.7)) * (1 - E.io(S.F(1, 0.3, 0.5)));
      if (ga > 0) {
        const gx = 1420, gy = 600, gr = 230, a0 = Math.PI * 0.8, a1 = Math.PI * 2.2, val = 30 + Math.sin(S.t * 2.3) * 0.8;
        ctx.save(); ctx.globalAlpha *= ga;
        ctx.lineCap = 'round'; ctx.strokeStyle = COL.line; ctx.lineWidth = 26; ctx.beginPath(); ctx.arc(gx, gy, gr, a0, a1); ctx.stroke();
        ctx.strokeStyle = COL.mint; ctx.beginPath(); ctx.arc(gx, gy, gr, a0, lerp(a0, a1, val / 60 * E.out(S.F(0, 0.55, 1.2)))); ctx.stroke();
        for (let k = 0; k <= 6; k++) { const a = lerp(a0, a1, k / 6); txt(String(k * 10), gx + Math.cos(a) * (gr - 52), gy + Math.sin(a) * (gr - 52) + 8, { size: 22, fam: F.mono, color: COL.dim, align: 'center' }); }
        const na_ = lerp(a0, a1, val / 60 * E.out(S.F(0, 0.55, 1.2)));
        line(gx, gy, gx + Math.cos(na_) * (gr - 70), gy + Math.sin(na_) * (gr - 70), COL.ink, 6); ctx.fillStyle = COL.ink; ell(gx, gy, 14, 14);
        txt('匀速 30 km/h', gx, gy + 150, { size: 40, weight: 800, align: 'center' });
        ctx.restore();
      }
      const na = E.out5(S.F(1, 0.45, 0.9));
      if (na > 0) {
        ctx.save(); ctx.globalAlpha *= clamp(na * 1.5); ctx.translate((1 - na) * 60, 0);
        txt('停车波向后移动', 1160, 400, { size: 40, weight: 800, color: RED });
        const w = txt(String(Math.round(20 * na)), 1150, 640, { size: 300, fam: F.disp, weight: 900 });
        txt('km/h', 1150 + w + 22, 640, { size: 84, weight: 800, color: COL.accent });
        txt('没有事故，没有障碍', 1160, 730, { size: 36, weight: 700, color: COL.dim });
        ctx.restore();
      }
    };
  }

  // ============================================================ VIS — small animated drawings for template slots
  const lane = (r, y) => { fillR({ x: r.x, y: y - 26, w: r.w, h: 52 }, '#1B2030'); line(r.x, y - 26, r.x + r.w, y - 26, '#2C3346', 2); line(r.x, y + 26, r.x + r.w, y + 26, '#2C3346', 2); };
  const at = (x, y, k, braking, o) => { ctx.save(); ctx.translate(x, y); if (o && o.s) ctx.scale(o.s, o.s); car(k, braking, o); ctx.restore(); };

  // title backdrop: a motorway where a knot of slow traffic drifts backwards
  VIS.road = (r, S) => {
    for (let ln = 0; ln < 2; ln++) {
      const y = r.y + 852 + ln * 70;        // below the title block, above the subtitle strip
      lane(r, y);
      for (let i = 0; i < 15; i++) {
        const base = (i * 150 + S.t * (120 + ln * 14) + ln * 55) % (r.w + 200) - 100;
        const wave = 0.5 + 0.5 * Math.sin(base * 0.0045 + S.t * 0.9 + ln);                 // 1 = free, 0 = in the knot
        const x = base + Math.sin(base * 0.0045 + S.t * 0.9 + ln) * 34;
        at(r.x + x, y, 0.25 + 0.75 * wave, wave < 0.2);
      }
    }
  };
  // tip 1: a gap is a buffer — the car ahead brakes, the follower just lets the gap shrink
  VIS.gap = (r, S, k) => {
    const y = r.y + r.h * 0.56, u = (S.t % 3.2) / 3.2, brake = u > 0.25 && u < 0.5, squeeze = Math.sin(clamp((u - 0.25) / 0.6) * Math.PI);
    lane(r, y);
    const xf = r.x + r.w * 0.78, xb = r.x + r.w * 0.2 + squeeze * r.w * 0.2;
    at(xf, y, brake ? 0.35 : 1, brake, { s: 1.25 }); at(xb, y, 1, false, { s: 1.25 });
    const g0 = xb + 40, g1 = xf - 40;
    ctx.globalAlpha *= k; line(g0, y - 58, g1, y - 58, COL.accent, 4); line(g0, y - 70, g0, y - 46, COL.accent, 4); line(g1, y - 70, g1, y - 46, COL.accent, 4);
  };
  // tip 2: steady beats stop-and-go — two speed traces, one flat, one jagged
  VIS.steady = (r, S, k) => {
    const x0 = r.x + 34, w = r.w - 68, u = (S.t % 4) / 4, n = 60;
    line(x0, r.y + r.h - 34, x0 + w, r.y + r.h - 34, COL.line, 2);
    for (const [jag, c, yb] of [[0, COL.mint, 0.36], [1, RED, 0.7]]) {
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath();
      let hx = x0, hy = r.y + r.h * yb;
      for (let i = 0; i <= n * Math.min(1, u * 1.25); i++) { hx = x0 + i / n * w; hy = r.y + r.h * yb + (jag ? Math.sin(i * 0.9) * 26 * (0.5 + 0.5 * Math.sin(i * 0.23)) + (i % 14 < 3 ? 20 : 0) : 0); i ? ctx.lineTo(hx, hy) : ctx.moveTo(hx, hy); }
      ctx.stroke(); ctx.fillStyle = c; ell(hx, hy, 8, 8);
    }
  };
  // tip 3: cutting in — the car behind has to brake, and that is how a wave starts
  VIS.lane = (r, S, k) => {
    const y1 = r.y + r.h * 0.34, y2 = r.y + r.h * 0.72, u = (S.t % 3.6) / 3.6, cut = E.io(clamp((u - 0.2) / 0.3)), hit = u > 0.42 && u < 0.8;
    lane(r, y1); lane(r, y2);
    at(r.x + r.w * (0.4 + cut * 0.12), lerp(y1, y2, cut), 1, false, { s: 1.2, color: COL.accent2 });
    at(r.x + r.w * 0.82, y2, 1, false, { s: 1.2 });
    at(r.x + r.w * (0.22 + (hit ? 0 : 0.04)), y2, hit ? 0.2 : 1, hit, { s: 1.2 });
    if (hit) for (let j = 0; j < 3; j++) { ctx.strokeStyle = rgba(RED, 0.7 - j * 0.2); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(r.x + r.w * 0.2 - 30, y2, 26 + j * 16 + (u - 0.42) * 60, 2.3, 3.98); ctx.stroke(); }
  };
})();
