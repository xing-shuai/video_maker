'use strict';
// "AI 拍视频，一次能拍多长" (可灵 Kling 4.0) — four hero scenes and one small drawing, all built on one little landscape
// with a walking figure (scenePic):
//   HERO.strip   a 30-second ruler. Five short clips stitched together (the figure's shirt, the sun and the background jump
//                at every seam) against one continuous 30-second take; then the planned extension to 2 minutes.
//   HERO.set     what you can hand it for one job: 10 images, 5 videos, 7 subjects, 10 keyframes, an 8000-token prompt,
//                all feeding one frame.
//   HERO.sound   a talking face, two channels whose loudness follows a source moving left and right, the mouth track
//                against the wave, nine languages and a few accents.
//   HERO.screen  pixels (1080p → 4K), brightness steps (256 → 1024 per channel), frame shape (16:9 → 21:9).
//   VIS.reel     a film strip running past (title frame, statement, outro)
// Pure functions of time. The picture is an illustration, not output of the model.
(() => {
  const AC = COL.accent, A2 = COL.accent2, RED = COL.hot, OK = COL.mint, YEL = COL.sun;
  const frac = x => x - Math.floor(x), bell = k => Math.sin(Math.PI * clamp(k));
  const tag = (s, x, y, a, o = {}) => pill(s, x, y, Object.assign({ size: 26, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 46, rad: 8, alpha: a }, o));
  const ring = (x, y, r, color, lw, a = 1, from = 0, to = Math.PI * 2) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, from, to); ctx.stroke(); ctx.restore(); };
  const disc = (x, y, r, color, a = 1) => { if (a <= 0 || r <= 0) return; ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; ell(x, y, r, r); ctx.restore(); };
  const pop = k => clamp(E.back(k), 0, 1.1);                 // E.back(0) is not exactly 0
  const SHIRT = ['#FF8A5C', '#5CF2C8', '#FFD23F', '#A78BFA', '#4DA3FF', '#FF6B9A', '#F1EEE6'];
  const SKY = [['#1B2A4A', '#F2A86B'], ['#20324F', '#7FB7C9'], ['#2A2346', '#E58C9A'], ['#14263A', '#9AD0B0'], ['#30264A', '#F2C86B']];

  function walker(x, y, s, col, t, a = 1) {                  // feet at y
    const sw = Math.sin(t * 7) * s * 0.16;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#10161C'; ctx.lineWidth = s * 0.09; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y - s * 0.34); ctx.lineTo(x + sw, y); ctx.moveTo(x, y - s * 0.34); ctx.lineTo(x - sw, y); ctx.stroke();
    ctx.fillStyle = col; ctx.beginPath(); ctx.roundRect(x - s * 0.15, y - s * 0.74, s * 0.3, s * 0.44, s * 0.1); ctx.fill();
    ctx.fillStyle = '#F3D9C0'; ell(x, y - s * 0.87, s * 0.12, s * 0.12);
    ctx.restore();
  }
  // o: { cam, v (variant: sky, sun), sun 0–1, people: [{x 0–1, col, s}], t, rad }
  function scenePic(r, o) {
    const v = o.v || 0, sky = SKY[v % SKY.length];
    ctx.save(); rr(r, o.rad ?? 14); ctx.clip();
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, sky[0]); g.addColorStop(1, sky[1]); ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    disc(r.x + r.w * (o.sun ?? 0.75), r.y + r.h * 0.4, r.h * 0.11, '#FFF1C4');
    for (let L = 0; L < 2; L++) {
      ctx.fillStyle = L ? '#27444B' : '#3A6470'; ctx.beginPath(); ctx.moveTo(r.x, r.y + r.h);
      for (let x = 0; x <= r.w + 12; x += 12) { const q = (x + (o.cam || 0) * (L ? 1 : 0.5)) / 420; ctx.lineTo(r.x + x, r.y + r.h * (L ? 0.74 : 0.62) - r.h * 0.1 * Math.sin(q * 2.1 + L * 2 + v) - r.h * 0.05 * Math.sin(q * 4.7 + L)); }
      ctx.lineTo(r.x + r.w, r.y + r.h); ctx.closePath(); ctx.fill();
    }
    fillR({ x: r.x, y: r.y + r.h * 0.86, w: r.w, h: r.h * 0.14 }, '#17282C');
    const span = r.w * 1.4;
    for (let i = 0; i < 5; i++) {
      const x = r.x + (((i * 0.29 * span - (o.cam || 0) * 1.5) % span) + span) % span - r.w * 0.2, h = r.h * (0.2 + 0.1 * h1(i * 3 + v));
      fillR({ x: x - r.h * 0.012, y: r.y + r.h * 0.86 - h * 0.4, w: r.h * 0.024, h: h * 0.4 }, '#10191C'); ctx.fillStyle = '#1F3A36'; tri(x - h * 0.3, r.y + r.h * 0.86 - h * 0.3, x + h * 0.3, r.y + r.h * 0.86 - h * 0.3, x, r.y + r.h * 0.86 - h * 1.1);
    }
    for (const p of o.people || []) walker(r.x + r.w * p.x, r.y + r.h * 0.9, r.h * (p.s || 0.34), p.col, o.t || 0);
    ctx.restore();
    strokeR(r, o.border || COL.line, o.lw || 2, o.rad ?? 14);
  }

  // ============================================================ HERO.strip
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'strip')) {
    const X0 = 200, X1 = 1720, TA = 720, TB = 824, P = { x: 560, y: 150, w: 800, h: 450 };
    HERO.strip = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.7));
      const k2 = E.io(S.B(2, 0.8)), k4 = E.io(S.B(4, 0.9)), tp = u * 2.6, ts = tp % 30, seg = Math.floor(ts / 6);
      const span = lerp(30, 120, k4), xs = t => X0 + (X1 - X0) * t / span;
      ctx.save(); ctx.globalAlpha *= en;
      // --- the preview
      const seamOn = u > c(1) + 0.12 * d(1) && u < c(2);
      if (u < c(2) && !seamOn) {
        scenePic(P, { v: seg, cam: seg * 420 + (ts % 6) * 60, sun: [0.75, 0.3, 0.6, 0.22, 0.82][seg], people: [{ x: 0.5, col: SHIRT[seg] }], t: u });
        const fl = (ts % 6) < 0.35 ? 1 - (ts % 6) / 0.35 : 0; if (fl > 0 && seg > 0) fillR(P, '#FFFFFF', 14, 0.5 * fl);
      } else if (seamOn) {                                   // the two sides of one seam, side by side
        const j = Math.floor((u - c(1)) / 1.7) % 4, mx = P.x + P.w / 2;
        ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w / 2, P.h); ctx.clip(); scenePic(P, { v: j, cam: j * 420 + 300, sun: [0.75, 0.3, 0.6, 0.22, 0.82][j], people: [{ x: 0.36, col: SHIRT[j] }], t: u }); ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(mx, P.y, P.w / 2, P.h); ctx.clip(); scenePic(P, { v: j + 1, cam: (j + 1) * 420, sun: [0.75, 0.3, 0.6, 0.22, 0.82][j + 1], people: [{ x: 0.64, col: SHIRT[j + 1] }], t: u }); ctx.restore();
        ctx.strokeStyle = RED; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.beginPath(); for (let q = 0; q <= 12; q++) { const y = P.y + q * P.h / 12; q ? ctx.lineTo(mx + (q % 2 ? 12 : -12), y) : ctx.moveTo(mx, y); } ctx.stroke();
        tag('接缝', mx, P.y + 44, 1, { bg: RED, color: COL.ink, size: 32, h: 56 });
      } else {
        const tc = u - c(2), steady = S.B(3, 0.5) > 0 ? 0 : 0;
        scenePic(P, { v: 0, cam: tc * 85 + steady, sun: 0.78 - 0.012 * tc, people: [{ x: 0.5 + 0.06 * Math.sin(tc * 0.4), col: SHIRT[0] }], t: u, border: AC, lw: 4 });
      }
      // --- the ruler
      line(X0, 660, X1, 660, COL.faint, 3);
      (k4 < 0.5 ? [[0, '0'], [10, '10'], [20, '20'], [30, '30 秒']] : [[0, '0'], [30, '30 秒'], [60, '1 分钟'], [90, '1 分半'], [120, '2 分钟']]).forEach(([t, s]) => { line(xs(t), 650, xs(t), 672, COL.dim, 3); txt(s, xs(t), 640, { size: 26, weight: 700, fam: F.disp, color: COL.dim, align: 'center' }); });
      // --- track A: five stitched clips
      const aA = (1 - 0.65 * k2) * (1 - k4);
      if (aA > 0.02) {
        for (let i = 0; i < 5; i++) {
          const born = pop(prog(u, 0.6 + i * 0.35, 1 + i * 0.35)); if (born <= 0.01) continue;
          const r = { x: xs(i * 6) + 5, y: TA - 30 + (1 - Math.min(born, 1)) * -40, w: xs(6) - xs(0) - 10, h: 60 };
          fillR(r, mix(COL.panel, SHIRT[i], 0.45), 10, aA * Math.min(born, 1)); strokeR(r, SHIRT[i], 3, 10, aA * Math.min(born, 1));
        }
        const hot = u > c(1) ? 0.6 + 0.4 * Math.sin(u * 7) ** 2 : 0.5;
        for (let i = 1; i < 5; i++) { const x = xs(i * 6), a = pop(prog(u, 0.9 + i * 0.35, 1.3 + i * 0.35)); ctx.save(); ctx.globalAlpha *= aA * Math.min(a, 1) * hot; ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x, TA - 44); ctx.lineTo(x + 8, TA - 22); ctx.lineTo(x - 8, TA); ctx.lineTo(x + 8, TA + 22); ctx.lineTo(x, TA + 44); ctx.stroke(); ctx.restore(); }
      }
      // --- track B: one take, then the extension
      const grow = E.io(prog(u, c(2) + 0.2 * d(2), c(2) + 0.75 * d(2)));
      if (grow > 0) {
        const r = { x: xs(0), y: TB - 34, w: (xs(30) - xs(0)) * grow, h: 68 };
        ctx.save(); ctx.shadowColor = AC; ctx.shadowBlur = 22; fillR(r, AC, 12); ctx.restore();
        for (let i = 0; i < 3; i++) {
          const a = E.out(S.F(4, 0.35 + 0.18 * i, 0.5)); if (a <= 0) continue;
          const e = { x: xs(30 + i * 30) + 6, y: TB - 34, w: (xs(30) - xs(0)) - 12, h: 68 }; fillR(e, mix(COL.panel, AC, 0.3), 12, a); ctx.save(); ctx.setLineDash([12, 10]); strokeR(e, AC, 3, 12, a); ctx.restore();
          txt('+', e.x - 6, TB + 14, { size: 40, weight: 900, fam: F.disp, color: COL.ink, align: 'center', alpha: a });
        }
      }
      // playhead
      const ph = u < c(2) ? ts : ((u - c(2)) * 2.6) % 30, py = u < c(2) ? TA : TB;
      if (!seamOn && (u < c(2) || grow >= 1)) { line(xs(ph), py - 50, xs(ph), py + 50, COL.ink, 4); ctx.fillStyle = COL.ink; tri(xs(ph) - 10, py - 60, xs(ph) + 10, py - 60, xs(ph), py - 44); }
      // --- left of the preview: a pile of short clips; later the camera path
      const stack = (1 - k2) * E.out(prog(u, 0.4, 1.2));
      if (stack > 0) for (let i = 4; i >= 0; i--) { const r = { x: 180 + i * 34, y: 300 + i * 22 - (seg === i && u < c(1) ? 16 : 0), w: 210, h: 120 }; fillR(r, mix(COL.panel, SHIRT[i], 0.4), 12, stack); strokeR(r, SHIRT[i], 3, 12, stack); }
      const k3 = E.out(S.B(3, 0.5)) * (1 - k4);
      if (k3 > 0) {                                          // shaky path, crossed out; steady path with the camera on it
        ctx.save(); ctx.globalAlpha *= k3; const bx = 130, by = 300, bw = 380;
        ctx.strokeStyle = COL.dim; ctx.lineWidth = 5; ctx.lineJoin = 'round'; ctx.beginPath(); for (let q = 0; q <= 20; q++) { const x = bx + q * bw / 20, y = by + 30 * (h1(q * 3.3) - 0.5) * 2; q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        ctx.strokeStyle = AC; ctx.lineWidth = 7; ctx.beginPath(); for (let q = 0; q <= 40; q++) { const x = bx + q * bw / 40, y = by + 190 + 34 * Math.sin(q / 40 * Math.PI * 1.5); q ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke();
        const f = frac(u * 0.3), cx = bx + f * bw, cy = by + 190 + 34 * Math.sin(f * Math.PI * 1.5); fillR({ x: cx - 32, y: cy - 60, w: 64, h: 44 }, COL.ink, 8); ctx.fillStyle = COL.ink; tri(cx + 32, cy - 38, cx + 56, cy - 56, cx + 56, cy - 20);
        ctx.restore();
      }
      // --- right of the preview: the number
      const n2 = pop(S.F(2, 0.12, 0.5)) * (1 - k4);
      if (n2 > 0.01) { txt('30', 1590, 420, { size: 220 * Math.min(n2, 1.05), weight: 900, fam: F.disp, color: AC, align: 'center', alpha: Math.min(n2, 1) }); txt('秒 · 一次生成', 1590, 492, { size: 36, weight: 700, align: 'center', alpha: Math.min(n2, 1) }); }
      if (k4 > 0) { txt('2', 1540, 420, { size: 220, weight: 900, fam: F.disp, color: AC, align: 'center', alpha: k4 }); txt('分钟', 1670, 420, { size: 64, weight: 800, align: 'center', alpha: k4 }); tag('即将上线', 1590, 500, pop(S.F(4, 0.7, 0.5)), { bg: YEL, size: 32, h: 56 }); }
      ctx.restore();
    };
  }

  // ============================================================ HERO.set
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'set')) {
    const C = { x: 660, y: 262, w: 600, h: 338 }, KY = 846, KX0 = 330, KX1 = 1590;
    const subj = i => ({ x: 420 + i * 180, y: 716 });
    HERO.set = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.7));
      const kS = E.out(S.B(2, 0.5)), kK = E.out(S.B(3, 0.5)), kP = E.out(S.B(4, 0.5)), kEnd = E.out(S.B(5, 0.6));
      const hi = [S.F(1, 0.22, 0.4) * (1 - S.B(2, 0.4)), S.F(1, 0.48, 0.4) * (1 - S.B(2, 0.4)), Math.max(S.F(1, 0.74, 0.4) * (1 - S.B(3, 0.4)), 0), kK * (1 - kP), kP * (1 - kEnd)];
      const flow = (x0, y0, x1, y1, col, a, n = 3, sp = 0.5) => { for (let q = 0; q < n; q++) { const f = frac(u * sp + q / n); disc(lerp(x0, x1, f), lerp(y0, y1, f), 6, col, bell(f) * a); } };
      ctx.save(); ctx.globalAlpha *= en;
      // --- the frame everything feeds
      const kf = Math.floor(clamp((u - c(3)) / Math.max(1, d(3)) * 3, 0, 2.99)), people = [{ x: 0.36, col: SHIRT[0] }];
      if (u > c(2) + 0.5 * d(2)) people.push({ x: 0.62, col: SHIRT[3], s: 0.3 });
      scenePic(C, { v: u > c(3) ? kf : 0, cam: u * 40, sun: u > c(3) ? [0.75, 0.5, 0.25][kf] : 0.75, people, t: u, border: AC, lw: 4 });
      // --- images, left
      const aI = E.out(S.F(1, 0.2, 0.4));
      txt('图片', 110, 290, { size: 34, weight: 800, alpha: 0.4 + 0.6 * aI }); if (aI > 0) txt('× 10', 196, 290, { size: 40, weight: 900, fam: F.disp, color: AC, alpha: aI });
      for (let i = 0; i < 10; i++) {
        const r = { x: 110 + (i % 5) * 92, y: 320 + ((i / 5) | 0) * 80, w: 82, h: 66 }, a = pop(S.F(1, 0.2 + i * 0.022, 0.3));
        ctx.save(); ctx.setLineDash([6, 6]); strokeR(r, COL.faint, 2, 8); ctx.restore();
        if (a > 0.01) scenePic(r, { v: i, cam: i * 130, sun: 0.2 + 0.07 * i, rad: 8, people: i % 3 ? [] : [{ x: 0.5, col: SHIRT[i % 7] }], border: hi[0] > 0.3 ? AC : COL.dim });
      }
      if (aI > 0) flow(566, 400, C.x - 6, C.y + C.h / 2, AC, aI * (1 - kEnd * 0.5));
      // --- videos, right
      const aV = E.out(S.F(1, 0.46, 0.4));
      txt('视频', 1370, 290, { size: 34, weight: 800, alpha: 0.4 + 0.6 * aV }); if (aV > 0) txt('× 5', 1456, 290, { size: 40, weight: 900, fam: F.disp, color: A2, alpha: aV });
      for (let i = 0; i < 5; i++) {
        const r = { x: 1370 + i * 92, y: 320, w: 82, h: 66 }, a = pop(S.F(1, 0.46 + i * 0.03, 0.3));
        ctx.save(); ctx.setLineDash([6, 6]); strokeR(r, COL.faint, 2, 8); ctx.restore();
        if (a > 0.01) { scenePic(r, { v: i + 1, cam: i * 200 + u * 60, sun: 0.6, rad: 8, people: [{ x: 0.5, col: SHIRT[(i + 2) % 7] }], t: u, border: hi[1] > 0.3 ? A2 : COL.dim }); ctx.fillStyle = rgba('#FFFFFF', 0.85); tri(r.x + 32, r.y + 20, r.x + 32, r.y + 46, r.x + 54, r.y + 33); }
      }
      if (aV > 0) flow(1364, 400, C.x + C.w + 6, C.y + C.h / 2, A2, aV * (1 - kEnd * 0.5));
      // --- subjects, below the frame
      const aS = E.out(S.F(1, 0.72, 0.4));
      txt('主体', 150, 728, { size: 34, weight: 800, alpha: 0.4 + 0.6 * aS }); if (aS > 0) txt('× 7', 236, 728, { size: 40, weight: 900, fam: F.disp, color: YEL, alpha: aS });
      for (let i = 0; i < 7; i++) {
        const p = subj(i), a = pop(S.F(1, 0.72 + i * 0.03, 0.3)), pick = (i === 0 || i === 3) ? kS : 0;
        ring(p.x, p.y, 46, COL.faint, 2); if (a <= 0.01) continue;
        disc(p.x, p.y, 46 * Math.min(a, 1.05), mix(COL.panel, SHIRT[i], 0.3)); ring(p.x, p.y, 46 * Math.min(a, 1.05), pick > 0.3 ? YEL : SHIRT[i], pick > 0.3 ? 6 : 3);
        if (i < 5) walker(p.x, p.y + 30, 62, SHIRT[i], pick > 0 ? u : 0, Math.min(a, 1));
        else if (i === 5) { ctx.fillStyle = SHIRT[5]; tri(p.x - 22, p.y + 20, p.x + 22, p.y + 20, p.x, p.y - 26); }
        else fillR({ x: p.x - 20, y: p.y - 20, w: 40, h: 40 }, SHIRT[6], 8);
        if (pick > 0) line(p.x, p.y - 50, C.x + C.w * (i === 0 ? 0.36 : 0.62), C.y + C.h + 4, YEL, 3, pick * (1 - kK), [8, 8]);
      }
      // --- keyframes on a timeline
      line(KX0, KY, KX1, KY, kK > 0 ? COL.dim : COL.faint, 4);
      txt('关键帧', 150, KY + 12, { size: 34, weight: 800, alpha: 0.4 + 0.6 * kK }); if (kK > 0) txt('× 10', 1630, KY + 14, { size: 40, weight: 900, fam: F.disp, color: OK, alpha: kK });
      for (let i = 0; i < 10; i++) {
        const x = lerp(KX0 + 30, KX1 - 30, i / 9), a = pop(S.F(3, 0.1 + i * 0.05, 0.3)); if (a <= 0.01) continue;
        ctx.save(); ctx.translate(x, KY); ctx.rotate(Math.PI / 4); ctx.scale(Math.min(a, 1.05), Math.min(a, 1.05)); fillR({ x: -13, y: -13, w: 26, h: 26 }, OK, 4); ctx.restore();
      }
      if (kK > 0 && u < c(4)) { const f = frac((u - c(3)) / Math.max(1, d(3))); line(lerp(KX0, KX1, f), KY - 30, lerp(KX0, KX1, f), KY + 30, COL.ink, 4); }
      // --- the prompt, on top
      const pr = { x: 660, y: 150, w: 600, h: 84 };
      fillR(pr, mix(COL.bg, COL.panel, 0.9), 14); strokeR(pr, kP > 0.3 && kEnd < 0.5 ? AC : COL.line, kP > 0.3 ? 3 : 2, 14);
      ctx.save(); rr(pr, 14); ctx.clip(); const off = kP > 0 ? (u - c(4)) * 60 : u * 8;
      for (let j = 0; j < 6; j++) { const y = pr.y + 20 + j * 26 - (off % 26); for (let q = 0, x = pr.x + 24; q < 6 && x < pr.x + pr.w - 30; q++) { const w = 30 + 70 * h1(j * 7 + q + Math.floor(off / 26) * 3); fillR({ x, y, w, h: 11 }, COL.dim, 5, 0.6); x += w + 14; } }
      ctx.restore();
      txt('提示词', 520, 204, { size: 34, weight: 800, align: 'right', alpha: 0.4 + 0.6 * kP });
      if (kP > 0) { txt(String(Math.round(8000 * E.out(S.B(4, 1.2, 0.2)))), 1290, 206, { size: 52, weight: 900, fam: F.disp, color: AC, alpha: kP }); txt('词元', 1450, 204, { size: 32, weight: 700, color: COL.dim, alpha: kP }); }
      // the more you give it, the tighter the frame is held
      if (kEnd > 0) for (let q = 0; q < 4; q++) { const cxr = q % 2 ? C.x + C.w : C.x, cyr = q < 2 ? C.y : C.y + C.h, g = 26 * (1 - kEnd) + 6 + 4 * Math.sin(u * 4); ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(cxr + (q % 2 ? g : -g), cyr + (q < 2 ? 40 : -40)); ctx.lineTo(cxr + (q % 2 ? g : -g), cyr + (q < 2 ? -g : g)); ctx.lineTo(cxr + (q % 2 ? -40 : 40), cyr + (q < 2 ? -g : g)); ctx.globalAlpha = kEnd; ctx.stroke(); }
      ctx.restore();
    };
  }

  // ============================================================ HERO.sound
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'sound')) {
    const FX = 400, FY = 470, FR = 190, WX0 = 760, WX1 = 1760, LANG = ['中', '英', '日', '韩', '西', '葡', '德', '法', '印地'], ACC = ['东北话', '四川话', '粤语', '印度英语'];
    const env = t => { const s = frac(t * 2.4); return (0.25 + 0.75 * h1(Math.floor(t * 2.4) * 1.7)) * Math.sin(Math.PI * s) * (h1(Math.floor(t * 2.4) * 3.1) > 0.18 ? 1 : 0.05); };     // one bump per syllable
    HERO.sound = S => {
      const u = S.u, c = i => S.cues[i].t0 - S.t0, d = i => S.cues[i].dur, en = E.out(prog(u, 0, 0.7));
      const k1 = E.out(S.B(1, 0.5)), k2 = E.out(S.B(2, 0.5)), k3 = E.out(S.B(3, 0.5)), k4 = E.out(S.B(4, 0.5)), m = env(u);
      const pan = 0.5 + 0.45 * Math.sin((u - c(1)) * 1.3) * k1;                                       // where the sound is, 0 left … 1 right
      ctx.save(); ctx.globalAlpha *= en;
      // --- the speaker's face
      disc(FX, FY, FR + 16, rgba(AC, 0.14)); disc(FX, FY, FR, '#F3D9C0'); ctx.fillStyle = '#3A2A22'; ctx.beginPath(); ctx.arc(FX, FY - 30, FR, Math.PI * 1.08, Math.PI * 1.92); ctx.quadraticCurveTo(FX, FY - FR * 0.72, FX - FR * 0.96, FY - 76); ctx.fill();
      for (const sx of [-1, 1]) { disc(FX + sx * 68, FY - 26, 15, '#2B2019'); disc(FX + sx * 64, FY - 31, 5, '#FFFFFF', 0.8); }
      ctx.fillStyle = '#7A2E3A'; ctx.beginPath(); ctx.ellipse(FX, FY + 78, 46 - 14 * m, 8 + 44 * m, 0, 0, 7); ctx.fill(); if (m > 0.35) { ctx.fillStyle = '#E58C9A'; ctx.beginPath(); ctx.ellipse(FX, FY + 92 + 18 * m, 24, 10 * m, 0, 0, 7); ctx.fill(); }
      if (k2 > 0) ring(FX, FY + 78, 74, YEL, 5, k2 * (1 - k3) * (0.6 + 0.4 * Math.sin(u * 6) ** 2));
      // --- two channels: the same voice, louder on the side it comes from
      const wave = (y, gain, col, a) => {
        ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col;
        for (let i = 0; i < 100; i++) { const x = WX0 + i * (WX1 - WX0) / 100, t = u - (99 - i) * 0.03, h = 6 + 150 * env(t) * gain * (0.6 + 0.4 * h1(i * 9.1 + Math.floor(t * 30))); ctx.fillRect(x, y - h / 2, 6, h); }
        ctx.restore();
      };
      const st = k1, yL = lerp(430, 320, st), yR = 560;
      wave(yL, lerp(1, 1.25 - pan, st), AC, 1); if (st > 0) wave(yR, 0.25 + pan, A2, st);
      if (st > 0) { txt('L', WX0 - 44, yL + 16, { size: 44, weight: 900, fam: F.disp, color: AC, alpha: st }); txt('R', WX0 - 44, yR + 16, { size: 44, weight: 900, fam: F.disp, color: A2, alpha: st }); }
      // where the sound is, between two ears
      if (st > 0) {
        const y = 190, a = st * (1 - k3 * 0.6); ctx.save(); ctx.globalAlpha *= a;
        line(WX0 + 60, y, WX1 - 60, y, COL.faint, 4); for (const [x, col] of [[WX0 + 20, AC], [WX1 - 20, A2]]) { fillR({ x: x - 20, y: y - 30, w: 40, h: 60 }, col, 12); }
        const sx = lerp(WX0 + 90, WX1 - 90, pan); for (let q = 0; q < 3; q++) { const f = frac(u * 0.9 + q / 3); ring(sx, y, 14 + 40 * f, COL.ink, 3, 1 - f); } disc(sx, y, 14, COL.ink);
        ctx.restore();
      }
      // the mouth track: one block per syllable, lined up with the wave
      if (k2 > 0) {
        const y = 690, a = k2 * (1 - k3); ctx.save(); ctx.globalAlpha *= a;
        for (let i = 0; i < 100; i++) { const x = WX0 + i * (WX1 - WX0) / 100, t = u - (99 - i) * 0.03, e = env(t); if (e > 0.12) fillR({ x, y: y - 18, w: 8, h: 36 }, YEL, 3, 0.4 + 0.6 * e); }
        for (let q = 0; q < 6; q++) { const x = WX0 + ((q * 170 + u * 333) % (WX1 - WX0)); line(x, yR + 90, x, y - 26, YEL, 2, 0.35, [5, 7]); }
        txt('口型', WX0 - 30, y + 14, { size: 34, weight: 800, color: YEL, align: 'right' });
        ctx.restore();
      }
      // --- languages and accents
      if (k3 > 0) {
        const on = Math.floor((u - c(3)) * 2.2) % 9;
        LANG.forEach((s, i) => { const a = pop(S.F(3, 0.2 + i * 0.075, 0.3)); if (a <= 0.01) return; const x = 700 + i * 122 + (i === 8 ? 16 : 0), lit = k4 < 0.5 && i === on; tag(s, x, 730, Math.min(a, 1), { size: 40, h: 76, rad: 16, bg: lit ? AC : COL.panel, color: lit ? COL.bg : COL.ink, border: AC, lw: 3 }); });
      }
      if (k4 > 0) ACC.forEach((s, i) => { const a = pop(S.F(4, 0.22 + i * 0.16, 0.3)); if (a > 0.01) tag(s, 780 + i * 250, 846, Math.min(a, 1), { size: 36, h: 66, rad: 33, bg: A2, color: COL.bg }); });
      ctx.restore();
    };
  }

  // ============================================================ HERO.screen
  if (TL.scenes.find(s => s.type === 'hero' && s.props.name === 'screen')) {
    const PA = { x: 100, y: 170, w: 540, h: 640 }, PB = { x: 690, y: 170, w: 540, h: 640 }, PC = { x: 1280, y: 170, w: 540, h: 640 };
    HERO.screen = S => {
      const u = S.u, en = E.out(prog(u, 0, 0.7)), k1 = E.io(S.F(1, 0.2, 1)), k2 = E.io(S.F(2, 0.3, 1.2)), k3 = E.io(S.F(3, 0.25, 1.2)), k4 = S.B(4, 0.5);
      const act = [S.B(1, 0.4) * (1 - S.B(2, 0.4)), S.B(2, 0.4) * (1 - S.B(3, 0.4)), S.B(3, 0.4) * (1 - S.B(4, 0.4))];
      ctx.save(); ctx.globalAlpha *= en;
      [PA, PB, PC].forEach((r, j) => { fillR(r, mix(COL.bg, COL.panel, 0.9), 22); strokeR(r, act[j] > 0.3 ? AC : COL.line, act[j] > 0.3 ? 4 : 2, 22); });
      // --- A: the same patch of picture, drawn with 4× the pixels
      { const s = 420, x0 = PA.x + 60, y0 = PA.y + 50, n = k1 > 0.5 ? 20 : 10, cs = s / n, cxr = x0 + s * 0.42, cyr = y0 + s * 0.56, R = s * 0.34;
        for (let i = 0; i < n * n; i++) { const gx = i % n, gy = (i / n) | 0, px = x0 + (gx + 0.5) * cs, py = y0 + (gy + 0.5) * cs, inside = Math.hypot(px - cxr, py - cyr) < R, sun = Math.hypot(px - (x0 + s * 0.8), py - (y0 + s * 0.2)) < s * 0.1;
          fillR({ x: x0 + gx * cs + 1, y: y0 + gy * cs + 1, w: cs - 2, h: cs - 2 }, sun ? '#FFF1C4' : inside ? SHIRT[0] : mix('#1B2A4A', '#F2A86B', gy / n), 2); }
        const fl = bell(prog(k1, 0.4, 0.6)); if (fl > 0) fillR({ x: x0, y: y0, w: s, h: s }, '#FFFFFF', 0, 0.5 * fl);
        txt(k1 > 0.5 ? '4K' : '1080p', PA.x + 60, PA.y + 560, { size: 72, weight: 900, fam: F.disp, color: k1 > 0.5 ? AC : COL.ink });
        const a = pop(S.F(1, 0.62, 0.4)); if (a > 0.01) tag('像素 × 4', PA.x + 380, PA.y + 536, Math.min(a, 1), { size: 34, h: 60, bg: AC });
      }
      // --- B: brightness steps per channel
      { const x0 = PB.x + 50, w = PB.w - 100, a = E.out(S.B(2, 0.5)), act2 = 0.35 + 0.65 * a;
        ctx.save(); ctx.globalAlpha *= act2;
        for (let i = 0; i < 12; i++) fillR({ x: x0 + i * w / 12, y: PB.y + 70, w: w / 12 + 1, h: 150 }, mix('#0A0F1C', '#FFD8A0', (i + 0.5) / 12));
        const g = ctx.createLinearGradient(x0, 0, x0 + w, 0); g.addColorStop(0, '#0A0F1C'); g.addColorStop(1, '#FFD8A0'); ctx.fillStyle = g; ctx.globalAlpha *= 0.25 + 0.75 * k2; ctx.fillRect(x0, PB.y + 330, w, 150);
        ctx.restore();
        strokeR({ x: x0, y: PB.y + 70, w, h: 150 }, COL.dim, 2, 0, act2); strokeR({ x: x0, y: PB.y + 330, w, h: 150 }, k2 > 0.5 ? AC : COL.dim, k2 > 0.5 ? 4 : 2, 0, act2);
        txt('256 级', x0, PB.y + 276, { size: 46, weight: 800, fam: F.disp, color: COL.dim, alpha: act2 });
        txt(Math.round(lerp(256, 1024, k2)) + ' 级', x0, PB.y + 540, { size: 60, weight: 900, fam: F.disp, color: k2 > 0.5 ? AC : COL.ink, alpha: act2 });
        const f = frac(u * 0.25); if (a > 0) { line(x0 + f * w, PB.y + 60, x0 + f * w, PB.y + 230, COL.ink, 3, a); line(x0 + f * w, PB.y + 320, x0 + f * w, PB.y + 490, COL.ink, 3, a); }
        const a2 = pop(S.F(2, 0.14, 0.4)); if (a2 > 0.01) tag('10-bit HDR', PB.x + PB.w - 130, PB.y + 590, Math.min(a2, 1), { size: 32, h: 56, bg: AC, fam: F.disp });
      }
      // --- C: the frame gets wider
      { const a = 0.35 + 0.65 * E.out(S.B(3, 0.5)), h = 200, w = lerp(h * 16 / 9, h * 21 / 9, k3), cxr = PC.x + PC.w / 2, r = { x: cxr - w / 2, y: PC.y + 150, w, h };
        ctx.save(); ctx.globalAlpha *= a; scenePic(r, { v: 0, cam: u * 50, sun: 0.78, people: [{ x: 0.5, col: SHIRT[0] }], t: u, border: k3 > 0.5 ? AC : COL.dim, lw: 4, rad: 8 });
        ctx.save(); ctx.setLineDash([8, 8]); strokeR({ x: cxr - h * 8 / 9, y: r.y, w: h * 16 / 9, h }, COL.ink, 2, 8, 0.6 * k3); ctx.restore();
        txt(k3 > 0.5 ? '21:9' : '16:9', cxr, PC.y + 470, { size: 84, weight: 900, fam: F.disp, color: k3 > 0.5 ? AC : COL.ink, align: 'center' });
        for (const sx of [-1, 1]) arrow(cxr + sx * (h * 8 / 9 + 6), r.y + h + 40, cxr + sx * (w / 2 + 2), r.y + h + 40, AC, 5, k3 * (1 - prog(k3, 0.9, 1) * 0.5), 12);
        ctx.restore();
      }
      // --- not all of it is out yet
      if (k4 > 0) { const a = pop(S.F(4, 0.5, 0.45)); for (const [r, s] of [[PA, '4K'], [PB, 'HDR']]) { fillR(r, COL.bg, 22, 0.45 * k4); if (a > 0.01) { ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.rotate(-0.12); tag('即将上线', 0, 0, Math.min(a, 1), { size: 54, h: 96, rad: 16, bg: YEL }); ctx.restore(); } } }
      ctx.restore();
    };
  }

  // ============================================================ VIS.reel
  VIS.reel = (r, S, k) => {                                  // a film strip running past
    const h = Math.min(r.h * 0.62, r.w * 0.36), y = r.y + (r.h - h) / 2, fw = h * 1.5, gap = h * 0.12, n = Math.ceil(r.w / (fw + gap)) + 2, off = (S.t * 60) % (fw + gap);
    ctx.save(); ctx.globalAlpha *= k; rr(r, 16); ctx.clip();
    fillR({ x: r.x, y: y - h * 0.2, w: r.w, h: h * 1.4 }, '#0B0E14');
    for (let i = -1; i < n; i++) {
      const x = r.x + i * (fw + gap) - off, id = i + Math.floor(S.t * 60 / (fw + gap));
      scenePic({ x, y, w: fw, h }, { v: 0, cam: id * 90, sun: 0.8 - 0.02 * (((id % 30) + 30) % 30), people: [{ x: 0.5, col: SHIRT[0] }], t: id * 0.25, rad: 6 });
      for (let q = 0; q < 4; q++) for (const yy of [y - h * 0.14, y + h * 1.07]) fillR({ x: x + (q + 0.3) * fw / 4, y: yy, w: fw / 9, h: h * 0.07 }, COL.dim, 3, 0.7);
    }
    ctx.restore();
  };
})();
