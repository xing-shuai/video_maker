'use strict';
// Portrait layouts (1080×1920, for short-video platforms). Loaded with every film, but only acts when the episode says
// "format": "portrait". Templates whose landscape layout just needs other numbers branch on PORTRAIT in place
// (chart, dots, flow, photo, backdrops); the ones that need a different arrangement are replaced here: what sits side
// by side in landscape is stacked, and headlines wrap into several short lines instead of shrinking.
//
// Content column: x 70..1010, y 240..1320 (SAFE). Above it is the platform's top bar and our corner tags; subtitles sit
// at y 1350..1490; below that the platform's own caption and buttons cover the picture.

const PX = SAFE.x, PW = SAFE.w, PR = SAFE.x + SAFE.w, PB = SAFE.y + SAFE.h;      // 70, 940, 1010, 1320

// the scene heading; returns the y below which the scene's content can start (370 for one line, 448 for two)
function headingP(S, s) {
  if (!s) return 270;
  const a = E.out(prog(S.u, 0.05, 0.6)), L = fitLines(s, PW - 40, [60, 54, 50], 2, { weight: 800 }), lh = L.size * 1.3;
  ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - a) * -30, 0);
  fillR({ x: PX, y: 262, w: 10, h: lh * L.lines.length - 14 }, COL.accent, 5);
  L.lines.forEach((ln, i) => segs(ln, PX + 34, 262 + L.size * 0.87 + i * lh, { size: L.size, weight: 800 }));
  ctx.restore();
  return 262 + lh * L.lines.length + 30;
}

// the end card that closes every outro: series name and title, then the disclaimers, sources and picture credits
function endCardP(S, y = 1076) {
  const p = S.props, M = TL.meta, a = E.out(S.p(S.t1 - Math.min(3.2, S.dur * 0.45), 0.8)), used = Object.values(TL.assets || {});
  ctx.save(); ctx.globalAlpha *= a;
  line(PX, y, PR, y, COL.line, 2);
  let dy = 0;
  if (p.cta) {                                         // the call to action takes the series line's place
    pill(plain(p.cta), W / 2, y + 62, { size: fitSize(plain(p.cta), PW - 120, 44, { weight: 900 }), weight: 900, bg: COL.accent, color: COL.on, align: 'center', h: 92, padX: 40 });
    dy = 14;
  } else {
    const w = txt(M.series || '', PX, y + 76, { size: 56, fam: F.serif, weight: 900, color: COL.accent });
    txt(M.title || '', PX + w + 26, y + 72, { size: fitSize(M.title || '', PW - w - 26, 30, { weight: 500 }), weight: 500, color: COL.dim });
  }
  y += dy;
  const was = G.counting; G.counting = false;          // credits are obligations, not copy: they do not count as on-screen text
  txt(used.length ? '旁白为 AI 合成语音 · 画面为代码绘制的示意动画与公开授权素材' : '旁白为 AI 合成语音 · 画面为代码绘制的示意动画', PX, y + 126, { size: 24, color: COL.dim });
  if (p.sources) txt(p.sources, PX, y + 162, { size: fitSize(p.sources, PW, 22, {}), color: COL.faint });
  if (used.length) {
    const names = [...new Set(used.map(u => u.credit))], o = { size: 18, color: COL.dim };
    let lines = wrapSegs([['素材：' + names.join('；'), COL.dim]], PW, o);
    if (lines.length > 2) lines = [lines[0], [[plain(lines[1].map(x => x[0]).join('')).slice(0, -12) + '… 完整署名见简介', COL.dim]]];
    lines.forEach((ln, i) => segs(ln, PX, y + (p.sources ? 194 : 162) + i * 26, { ...o, alpha: 0.85 }));
  }
  G.counting = was;
  ctx.restore();
}

if (PORTRAIT) (() => {
  const CX = W / 2;
  const kickerPill = (s, x, y, o = {}) => pill(s, x, y, { size: 30, weight: 700, border: COL.accent, color: COL.accent, bg: rgba(COL.accent, 0.1), h: 60, padX: 28, ls: 2, ...o });

  // =====================================================================================
  // Openings
  // =====================================================================================
  TITLE.center = S => {
    const p = S.props, L = fitLines(p.title || '', PW, [150, 132, 116, 100, 88], 3, { weight: 900, fam: F.serif });
    motif(S, p.motif || 'particles');
    if (p.draw) { ctx.save(); ctx.globalAlpha *= 0.45; vis(p.draw, { x: 0, y: 0, w: W, h: 1340 }, S, E.out(prog(S.u, 0, 1.2))); ctx.restore(); }
    const n = L.lines.length, lh = L.size * 1.26, y0 = 770 - (n - 1) * lh / 2 + L.size * 0.35, yl = y0 + (n - 1) * lh;
    if (p.kicker) {
      const a = E.back(prog(S.u, 0.15, 0.6));
      ctx.save(); ctx.translate(CX, y0 - L.size * 0.9 - 78); ctx.scale(a, a); kickerPill(p.kicker, 0, 0, { align: 'center' }); ctx.restore();
    }
    L.lines.forEach((ln, i) => {
      const a = E.out5(prog(S.u, 0.4 + i * 0.35, 1.2 + i * 0.35));
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate(0, (1 - a) * 50);
      segsA(ln, CX, y0 + i * lh, { size: L.size, weight: 900, fam: F.serif, align: 'center' });
      ctx.restore();
    });
    if (p.sub) {
      const a = E.out(S.p(subTime(S), 0.6)), SL = fitLines(p.sub, 880, [44, 40, 36], 2, { weight: 500, color: COL.dim });
      ctx.save(); ctx.globalAlpha *= a;
      line(CX - 60, yl + 66, CX + 60, yl + 66, COL.accent, 4);
      SL.lines.forEach((ln, i) => segsA(ln, CX, yl + 144 + i * SL.size * 1.4 + (1 - a) * 16, { size: SL.size, weight: 500, align: 'center' }));
      ctx.restore();
    }
  };

  // search: the question is typed into a search box (two lines if it needs them); the sub line arrives as the first result
  TITLE.search = S => {
    const p = S.props, q = String(p.title || '').replace(/\n/g, ''), n = segLen(rich(q));
    const L = fitLines(q, PW - 196, [62, 56, 50], 2, { weight: 700 }), lh = L.size * 1.34;
    titleBackdrop(S, 'grid');
    const r = { x: PX, y: 560, w: PW, h: 132 + (L.lines.length - 1) * lh }, rad = L.lines.length > 1 ? 48 : 66, a = E.back(prog(S.u, 0.1, 0.6));
    const typeDur = clamp((S.cues[0] ? S.cues[0].dur : 3) * 0.55, 1.2, 2.8), tk = prog(S.u, 0.55, 0.55 + typeDur), typed = Math.floor(tk * n + 1e-6);
    const done = E.out(prog(S.u, 0.6 + typeDur, 1.0 + typeDur));
    if (p.kicker) kickerPill(p.kicker, CX, r.y - 84, { align: 'center', alpha: E.out(prog(S.u, 0.2, 0.7)) });
    ctx.save(); ctx.translate(CX, r.y + r.h / 2); ctx.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a); ctx.translate(-CX, -(r.y + r.h / 2)); ctx.globalAlpha *= clamp(a * 2);
    if (done > 0) { ctx.shadowColor = rgba(COL.accent, 0.5 * done); ctx.shadowBlur = 40; }
    fillR(r, COL.panel, rad); ctx.shadowColor = 'transparent';
    strokeR(r, done > 0 ? COL.accent : COL.faint, 3 + done * 2, rad);
    ctx.strokeStyle = COL.accent; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(r.x + 76, r.y + 60, 22, 0, 7); ctx.moveTo(r.x + 93, r.y + 77); ctx.lineTo(r.x + 110, r.y + 94); ctx.stroke();
    let left = typed, xe = r.x + 140, ye = r.y + 66 + L.size * 0.36;
    L.lines.forEach((ln, i) => { if (left <= 0 && i) return; ye = r.y + 66 + L.size * 0.36 + i * lh; xe = segs(ln, r.x + 140, ye, { size: L.size, weight: 700 }, left); left -= segLen(ln); });
    if (tk < 1 || Math.floor(S.t * 2.2) % 2 === 0) fillR({ x: xe + 8, y: ye - L.size * 0.9, w: 5, h: L.size * 1.05 }, COL.accent, 2);
    ctx.restore();
    const st = Math.max(subTime(S), S.t0 + 0.7 + typeDur), SL = p.sub ? fitLines(p.sub, PW - 110, [46, 42, 38], 2, { weight: 700 }) : null;
    for (let i = 0; i < 3; i++) {                           // skeleton "results"; the first resolves into the sub line
      const k = E.out(prog(S.u, 0.75 + typeDur + i * 0.12, 1.25 + typeDur + i * 0.12)); if (k <= 0) continue;
      const row = { x: r.x + 36, y: r.y + r.h + 76 + i * 128, w: PW - 72 }, sk = i === 0 && SL ? E.out(S.p(st, 0.5)) : 0;
      ctx.save(); ctx.translate(0, (1 - k) * 20);
      ctx.globalAlpha *= k * (1 - sk) * (i === 0 ? 0.9 : 0.55);
      const sh = 0.75 + 0.25 * Math.sin(S.t * 3 - i);
      fillR({ x: row.x, y: row.y + 10, w: row.w * (0.78 - i * 0.16), h: 24 }, COL.faint, 12, sh); fillR({ x: row.x, y: row.y + 52, w: row.w * (0.5 - i * 0.09), h: 16 }, COL.line, 8);
      ctx.restore();
      if (sk > 0) {
        ctx.save(); ctx.globalAlpha *= sk;
        fillR({ x: row.x, y: row.y - 2, w: 8, h: SL.lines.length * SL.size * 1.36 + 8 }, COL.accent, 4);
        SL.lines.forEach((ln, j) => segs(ln, row.x + 34, row.y + SL.size * 0.9 + j * SL.size * 1.36, { size: SL.size, weight: 700 }));
        ctx.restore();
      }
    }
  };

  // kinetic: huge left-aligned type, each chunk slams in; emphasised chunks get a solid highlight block
  TITLE.kinetic = S => {
    const p = S.props, L = fitLines(p.title || '', 850, [168, 150, 132, 116, 100, 88], 4, { weight: 900 });
    titleBackdrop(S, 'lines');
    const size = L.size, n = L.lines.length, lh = size * 1.22, y0 = 790 - (n - 1) * lh / 2 + size * 0.35, x0 = 134;
    fillR({ x: PX, y: y0 - size * 0.95, w: 16, h: ((n - 1) * lh + size * 1.14) * E.out5(prog(S.u, 0.1, 0.8)) }, COL.accent, 8);
    if (p.kicker) txt(p.kicker, x0, y0 - size - 44, { size: 32, weight: 800, color: COL.accent, ls: 4, alpha: E.out(prog(S.u, 0.15, 0.7)) });
    let k = 0;
    L.lines.forEach((ln, li) => {
      let x = x0;
      for (const [s, c] of ln) {
        const hi = c === COL.accent, w = tw(s, { size, weight: 900 }), t0 = 0.3 + k++ * 0.26, a = prog(S.u, t0, t0 + 0.32), e = E.out5(a), y = y0 + li * lh;
        if (a > 0) {
          ctx.save(); ctx.globalAlpha *= clamp(a * 3);
          ctx.translate(x + w / 2, y - size * 0.36); ctx.scale(1 + (1 - e) * 0.8, 1 + (1 - e) * 0.8); ctx.translate(-(x + w / 2), -(y - size * 0.36));
          if (hi) fillR({ x: x - 8, y: y - size * 0.93, w: (w + 16) * E.out(prog(S.u, t0 + 0.05, t0 + 0.45)), h: size * 1.16 }, COL.accent, 12);
          txt(s, x, y, { size, weight: 900, color: hi ? COL.bg : COL.ink });
          ctx.restore();
        }
        x += w;
      }
    });
    if (p.sub) {
      const a = E.out(S.p(subTime(S), 0.6)), SL = fitLines(p.sub, 850, [44, 40, 36], 2, { weight: 500, color: COL.dim });
      SL.lines.forEach((ln, i) => segs(ln, x0 + (1 - a) * -30, y0 + (n - 1) * lh + 108 + i * SL.size * 1.4, { size: SL.size, weight: 500, alpha: a }));
    }
  };

  // split: the phenomenon in a frame on top (a VIS, a photo / clip, or a big "?"), the question underneath
  TITLE.split = S => {
    const p = S.props;
    motif(S, p.motif || 'bokeh', 0.8);
    const fr = { x: PX, y: 250, w: PW, h: 560 }, a = E.out5(prog(S.u, 0.15, 1.0));
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.4); ctx.translate(0, (1 - a) * -70);
    fillR(fr, COL.panel, 26);
    let shown = false;
    if (p.image && ASSETS[p.image]) { shown = !!media(p.image, fr, S, { rad: 26 }); credit(p.image, fr.x + fr.w - 16, fr.y + fr.h - 16, { size: 16 }); }
    else if (p.draw) shown = vis(p.draw, fr, S, E.out(prog(S.u, 0.3, 1.4)));
    if (!shown) {
      for (let i = 0; i < 3; i++) { const k = (S.t * 0.25 + i / 3) % 1; ctx.strokeStyle = rgba(COL.accent, 0.4 * (1 - k)); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fr.x + fr.w / 2, fr.y + fr.h / 2, 110 + k * 240, 0, 7); ctx.stroke(); }
      ctx.save(); ctx.translate(fr.x + fr.w / 2, fr.y + fr.h / 2 + 10); ctx.rotate(Math.sin(S.t * 1.1) * 0.08); txt('?', 0, 0, { size: 400, fam: F.disp, weight: 900, color: COL.accent, align: 'center', base: 'middle' }); ctx.restore();
    }
    strokeR(fr, COL.accent, 3, 26);
    ctx.restore();
    const L = fitLines(p.title || '', PW, [116, 104, 92, 82], p.sub ? 2 : 3, { weight: 900, fam: F.serif }), lh = L.size * 1.26, n = L.lines.length;
    const y0 = (p.kicker ? 930 : 870) + L.size * 0.9;
    if (p.kicker) kickerPill(p.kicker, PX, 874, { size: 26, h: 52, padX: 24, alpha: E.out(prog(S.u, 0.15, 0.7)) });
    L.lines.forEach((ln, i) => {
      const k = E.out5(prog(S.u, 0.35 + i * 0.4, 1.1 + i * 0.4));
      ctx.save(); ctx.globalAlpha *= clamp(k * 1.5); ctx.translate((1 - k) * -50, 0);
      segs(ln, PX, y0 + i * lh, { size: L.size, weight: 900, fam: F.serif });
      ctx.restore();
    });
    if (p.sub) {
      const k = E.out(S.p(subTime(S), 0.6)), yl = y0 + (n - 1) * lh, SL = fitLines(p.sub, PW, [40, 36, 32], 2, { color: COL.dim });
      ctx.save(); ctx.globalAlpha *= k; line(PX, yl + 50, PX + 120, yl + 50, COL.accent, 4);
      SL.lines.forEach((ln, i) => segs(ln, PX, yl + 112 + i * SL.size * 1.42, { size: SL.size }));
      ctx.restore();
    }
  };

  // cold: the film opens on the hero scene, already in motion; then the picture dims and the title lands on it
  TITLE.cold = S => {
    const p = S.props, mo = momentOf(p), hs = TL.scenes.find(s => s.type === 'hero' && !s.props.useFallback && (!p.hero || s.props.name === p.hero));
    if (!mo && (!hs || !HERO[hs.props.name])) return TITLE.kinetic(S);
    const hold = coldHold(p, S.dur), k = p.showTitle === false || coldGate(S) - hold < 1.6 ? 0 : E.out5(prog(S.u, hold, hold + 0.6)), speed = p.speed || 1;
    if (mo) playMoment(S, mo, 'open', 1 + 0.06 * k);
    else {
      const hd = hs.t1 - hs.t0, tt = hs.t0 + clamp(p.from ?? hd * 0.55, 0, Math.max(0, hd - S.dur * speed - 0.4)) + S.u * speed, now = G.t;
      G.counting = false; G.t = tt;
      ctx.save(); ctx.translate(CX, H / 2); ctx.scale(1 + 0.06 * k, 1 + 0.06 * k); ctx.translate(-CX, -H / 2);
      TEMPLATES.hero(sceneContext(hs, tt));
      ctx.restore();
      G.t = now; G.counting = true;
    }
    if (k <= 0) return;
    ctx.fillStyle = rgba(COL.bg, 0.82 * k); ctx.fillRect(0, 0, W, H);
    const L = fitLines(p.title || '', 900, [156, 138, 120, 104, 90], 3, { weight: 900 }), size = L.size, n = L.lines.length;
    const lh = size * 1.26, y0 = 770 - (n - 1) * lh / 2 + size * 0.35, yb = y0 + (n - 1) * lh + 58;
    if (p.kicker) kickerPill(p.kicker, CX, y0 - size * 0.9 - 76, { align: 'center', alpha: k });
    L.lines.forEach((ln, i) => {
      const a = prog(S.u, hold + 0.08 + i * 0.22, hold + 0.52 + i * 0.22), e = E.out5(a), y = y0 + i * lh;
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha *= clamp(a * 3);
      ctx.translate(CX, y - size * 0.36); ctx.scale(1 + (1 - e) * 0.5, 1 + (1 - e) * 0.5); ctx.translate(-CX, -(y - size * 0.36));
      ctx.shadowColor = shade(0.55); ctx.shadowBlur = 28;
      segsA(ln, CX, y, { size, weight: 900, align: 'center' });
      ctx.restore();
    });
    const bk = E.out5(prog(S.u, hold + 0.35, hold + 0.95));
    fillR({ x: CX - 160 * bk, y: yb, w: 320 * bk, h: 8 }, COL.accent, 4);
    if (p.sub) {
      const SL = fitLines(p.sub, 880, [44, 40, 36], 2, { weight: 500, color: COL.dim }), a = E.out(S.p(Math.max(subTime(S), S.t0 + hold + 0.9), 0.6));
      SL.lines.forEach((ln, i) => segsA(ln, CX, yb + 88 + i * SL.size * 1.4, { size: SL.size, weight: 500, align: 'center', alpha: a }));
    }
  };

  // =====================================================================================
  // Text templates
  // =====================================================================================

  // bullets — list: the active point's picture on top, the points underneath; cards: one full-width row per point
  TEMPLATES.bullets = S => {
    const p = S.props, items = (p.items || []).slice(0, 4), n = items.length, top = heading(S, p.heading);
    const times = items.map((it, i) => S.at(i, n, it));
    let active = -1; times.forEach((tm, i) => { if (S.t >= tm) active = i; });
    if (p.variant === 'cards') {
      const gap = 22, ch = Math.min(n > 2 ? 310 : 440, (PB - top - gap * (n - 1)) / n);
      items.forEach((it, i) => {
        const a = E.out5(S.p(times[i], 0.7)), ghost = E.out(prog(S.u, 0.3 + i * 0.12, 0.9 + i * 0.12)), y = top + i * (ch + gap);
        if (a < 1) {
          const g = { x: PX, y, w: PW, h: ch };
          ctx.save(); ctx.globalAlpha *= ghost * (1 - a) * 0.6; ctx.setLineDash([10, 10]); strokeR(g, COL.faint, 2, 18); ctx.setLineDash([]);
          txt(String(i + 1).padStart(2, '0'), g.x + g.w / 2, g.y + g.h / 2, { size: 100, fam: F.disp, weight: 900, color: COL.line, align: 'center', base: 'middle' }); ctx.restore();
        }
        if (a <= 0) return;
        const r = { x: PX + (1 - a) * 70, y, w: PW, h: ch }, on = i === active, vr = { x: r.x + 14, y: r.y + 14, w: Math.min((ch - 28) * 1.3, 400), h: ch - 28 };
        ctx.save(); ctx.globalAlpha *= clamp(a * 1.6) * (on || active < 0 ? 1 : 0.62);
        card(r, { border: on ? COL.accent : COL.line, lw: on ? 3 : 2, bg: on ? mix(COL.panel, COL.accent, 0.07) : COL.panel });
        const pop = 0.8 + 0.2 * E.back(S.p(times[i] + 0.15, 0.5));
        if (!(it.draw && vis(it.draw, vr, S, E.out(S.p(times[i] + 0.1, 0.8))))) { ctx.save(); ctx.translate(vr.x + vr.w / 2, vr.y + vr.h / 2); ctx.scale(pop, pop); icon(it.icon, 0, 0, Math.min(vr.w, vr.h) * 0.78); ctx.restore(); }
        const tx = vr.x + vr.w + 30, tW = r.x + r.w - 30 - tx, cy = r.y + ch / 2;
        const D = it.desc ? fitLines(it.desc, tW, [34, 31, 28], 3, { color: COL.dim }) : null, dn = D ? D.lines.length : 0, dlh = D ? D.size * 1.42 : 0;
        const ty = cy - dn * dlh / 2 + (D ? 4 : 18);
        txt(String(i + 1).padStart(2, '0'), r.x + r.w - 26, r.y + 44, { size: 24, fam: F.mono, weight: 800, color: on ? COL.accent : COL.faint, align: 'right' });
        segs(rich(it.title), tx, ty, { size: fitSize(it.title, tW, 52, { weight: 900 }), weight: 900 });
        if (D) D.lines.forEach((ln, j) => segs(ln, tx, ty + 56 + j * dlh, { size: D.size }));
        ctx.restore();
      });
      return;
    }
    const hasIcon = items.some(it => it.icon || it.draw), vz = { x: PX, y: top, w: PW, h: 400 }, rows = hasIcon ? top + 430 : top + 20;
    const rowH = Math.min(hasIcon ? 165 : 220, (PB - rows) / n);
    items.forEach((it, i) => {
      const a = E.out5(S.p(times[i], 0.6)); if (a <= 0) return;
      const y = rows + i * rowH + rowH / 2, on = i === active;
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.6) * (on ? 1 : 0.5); ctx.translate((1 - a) * -60, 0);
      ctx.fillStyle = on ? COL.accent : COL.line; ell(PX + 40, y, 32, 32);
      txt(String(i + 1), PX + 40, y + 2, { size: 32, fam: F.disp, weight: 900, color: on ? COL.bg : COL.dim, align: 'center', base: 'middle' });
      segs(rich(it.title), PX + 100, y + (it.desc ? -10 : 18), { size: fitSize(it.title, PW - 110, 52, { weight: 800 }), weight: 800 });
      if (it.desc) segs(rich(it.desc, COL.dim), PX + 100, y + 42, { size: fitSize(it.desc, PW - 110, 34, {}) });
      ctx.restore();
    });
    if (active >= 0 && items[active].draw && vis(items[active].draw, vz, S, E.out(S.p(times[active], 0.8)))) return;
    if (hasIcon && active >= 0) {
      const pop = E.back(S.p(times[active], 0.5));
      ctx.save(); ctx.translate(CX, vz.y + vz.h / 2);
      ctx.fillStyle = rgba(COL.accent, 0.08); ell(0, 0, 180, 180); ctx.strokeStyle = rgba(COL.accent, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 180, 0, 7); ctx.stroke();
      ctx.scale(pop, pop); icon(items[active].icon, 0, 0, 230);
      ctx.restore();
    }
  };

  // compare: A above, B below. With a `draw` the card is split: words on the left, the visual on the right.
  TEMPLATES.compare = S => {
    const p = S.props, nb = S.cues.length, first = nb >= 4 ? 1 : 0, top = heading(S, p.heading);
    const V = p.verdict ? fitLines(p.verdict, PW, [48, 44, 40], 2, { weight: 900 }) : null, vh = V ? V.lines.length * V.size * 1.3 + 34 : 0;
    const gap = 60, ch = (PB - top - vh - gap) / 2;
    const tones = { bad: [COL.hot, '✗'], good: [COL.accent, '✓'], neutral: [COL.dim, '·'] };
    [p.left, p.right].forEach((sd, i) => {
      if (!sd) return;
      const tm = i === 0 ? (first ? S.beat(1) : S.t0 + 0.5) : (nb > first + 1 ? S.beat(first + 1) : S.t0 + S.dur * 0.42);
      const a = E.out5(S.p(tm, 0.7)); if (a <= 0) return;
      const [c, mark] = tones[sd.tone || (i ? 'good' : 'bad')];
      const r = { x: PX, y: top + i * (ch + gap), w: PW, h: ch };
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.6); ctx.translate((1 - a) * (i ? 80 : -80), 0);
      card(r, { border: rgba(c, 0.7), lw: 2.5, bg: mix(COL.panel, c, 0.05) });
      if (sd.label) pill(sd.label, r.x + 30, r.y + 52, { size: 27, weight: 800, bg: c, color: COL.bg, h: 48, rad: 8 });
      const drawn = sd.draw && vis(sd.draw, { x: r.x + 400, y: r.y + 14, w: r.w - 414, h: r.h - 28 }, S, E.out(S.p(tm + 0.2, 0.9)));
      if (sd.icon && !drawn) icon(sd.icon, r.x + r.w - 84, r.y + 80, 104);
      const T = fitLines(sd.title || '', drawn ? 350 : r.w - (sd.icon ? 210 : 64), [52, 46, 40, 36], drawn ? 3 : 1, { weight: 900, hi: c });
      T.lines.forEach((ln, k) => segs(ln, r.x + 32, r.y + 96 + T.size * 0.9 + k * T.size * 1.28, { size: T.size, weight: 900 }));
      const pts = drawn ? [] : (sd.points || []).slice(0, 4), py = r.y + 186, step = Math.min(64, (ch - 196) / Math.max(1, pts.length));
      pts.forEach((pt, k) => {
        const pa = E.out(S.p(tm + 0.35 + k * 0.3, 0.5)), y = py + (k + 0.7) * step;
        txt(mark, r.x + 36, y, { size: 34, weight: 900, color: c, alpha: pa });
        segs(rich(pt, COL.ink, c), r.x + 84, y, { size: fitSize(pt, r.w - 124, Math.min(36, step * 0.68), {}), weight: 500, alpha: pa });
      });
      ctx.restore();
    });
    const va = E.back(S.p(S.t0 + 0.9, 0.5));
    if (va > 0 && p.left && p.right) { ctx.save(); ctx.translate(CX, top + ch + gap / 2); ctx.scale(va, va); ctx.fillStyle = COL.bg; ell(0, 0, 42, 42); ctx.strokeStyle = COL.faint; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 42, 0, 7); ctx.stroke(); txt('VS', 0, 2, { size: 28, fam: F.disp, weight: 900, color: COL.dim, align: 'center', base: 'middle' }); ctx.restore(); }
    if (V) {
      const a = E.out5(S.p(nb >= first + 3 ? S.beat(nb - 1) : S.t0 + S.dur * 0.72, 0.6));
      ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 30);
      V.lines.forEach((ln, k) => segsA(ln, CX, PB - vh + 34 + V.size * 0.9 + k * V.size * 1.3, { size: V.size, weight: 900, align: 'center' }));
      ctx.restore();
    }
  };

  // steps: a process, top to bottom
  TEMPLATES.steps = S => {
    const p = S.props, steps = (p.steps || []).slice(0, 5), n = steps.length, top = heading(S, p.heading);
    const times = steps.map((st, i) => S.at(i, n, st)), x = PX + 96, y0 = top + 96, gap = n > 1 ? Math.min(330, (PB - 96 - y0) / (n - 1)) : 0, y1 = y0 + gap * (n - 1);
    let active = -1; times.forEach((tm, i) => { if (S.t >= tm) active = i; });
    line(x, y0, x, y0 + (y1 - y0) * E.out(prog(S.u, 0.2, 0.9)), COL.line, 6);
    if (active > 0) line(x, y0, x, y0 + gap * (active - 1 + E.io(S.p(times[active] - 0.1, 0.6))), COL.accent, 6);
    steps.forEach((st, i) => {
      const a = E.back(S.p(times[i], 0.5)), y = y0 + i * gap, on = i === active, seen = i <= active;
      const base = E.out(prog(S.u, 0.2 + i * 0.08, 0.8 + i * 0.08));
      ctx.save(); ctx.globalAlpha *= base;
      const r = 62 * (on ? 1.12 : 1);
      if (on) { const k = (S.t * 0.8) % 1; ctx.strokeStyle = rgba(COL.accent, 0.5 * (1 - k)); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + k * 34, 0, 7); ctx.stroke(); }
      ctx.fillStyle = seen ? mix(COL.panel, COL.accent, 0.16) : COL.panel; ell(x, y, r, r);
      ctx.strokeStyle = seen ? COL.accent : COL.faint; ctx.lineWidth = seen ? 4 : 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= seen ? 1 : 0.35; ctx.translate(x, y); ctx.scale(0.75 + 0.25 * (seen ? a : 1), 0.75 + 0.25 * (seen ? a : 1)); icon(st.icon || String(i + 1), 0, 0, 86); ctx.restore();
      const tx = x + 110, tW = PR - tx;
      ctx.globalAlpha *= seen ? (on ? 1 : 0.6) : 0.3;
      segs(rich(st.label || ''), tx, y + (st.desc ? -12 : 17), { size: fitSize(st.label || '', tW, 50, { weight: 800 }), weight: 800 });
      if (st.desc && seen) para(st.desc, tx, y + 40, tW, { size: 33, color: COL.dim, lh: 46 });
      ctx.restore();
    });
  };

  // stat: the number on top, its bars / facts / drawing underneath
  TEMPLATES.stat = S => {
    const p = S.props, nb = S.cues.length, top = heading(S, p.heading), side = p.bars || p.facts || p.draw;
    const vt = S.beat(Math.min(p.valueAt ?? 0, nb - 1)) + 0.2, c = E.out5(S.p(vt, 1.4));
    const fullNum = (p.prefix || '') + Number(p.value).toFixed(p.decimals || 0), num = (p.prefix || '') + (p.value * c).toFixed(p.decimals || 0);
    const size = fitSize(fullNum, side ? 620 : 720, side ? 220 : 300, { fam: F.disp, weight: 900 }), us = Math.min(84, size * 0.34);
    const uw = p.unit ? tw(p.unit, { size: us, weight: 800 }) + 24 : 0, fw = tw(fullNum, { size, fam: F.disp, weight: 900 });
    const by = side ? top + 40 + size * 0.74 : 800, nx = side ? PX + 4 : CX - (fw + uw) / 2;      // baseline; left edge of the number
    if (S.t < vt + 0.4) txt('?', nx, by, { size, fam: F.disp, weight: 900, color: COL.line, alpha: E.out(prog(S.u, 0.3, 0.9)) * (1 - S.p(vt, 0.4)) });
    ctx.save(); ctx.globalAlpha *= clamp(S.p(vt, 0.4));
    const wn = txt(num, nx, by, { size, fam: F.disp, weight: 900 });
    if (p.unit) txt(p.unit, nx + wn + 24, by, { size: us, weight: 800, color: COL.accent });
    const C = p.caption ? fitLines(p.caption, PW, [42, 38, 34], 2, { weight: 700 }) : null, clh = C ? C.size * 1.4 : 0;
    if (C) C.lines.forEach((ln, i) => segsA(ln, side ? PX + 6 : CX, by + 84 + i * clh, { size: C.size, weight: 700, align: side ? 'left' : 'center' }));
    if (p.note) segsA(rich(p.note, COL.dim), side ? PX + 6 : CX, PB - 8, { size: fitSize(p.note, PW, 30, {}), align: side ? 'left' : 'center' });
    ctx.restore();
    if (!side) return;
    const st = S.beat(Math.min(p.sideAt ?? (nb > 1 ? 1 : 0), nb - 1)) + (nb > 1 ? 0.1 : 1.2);
    const sy = by + (C ? 84 + (C.lines.length - 1) * clh : 0) + 60, sh = PB - (p.note ? 56 : 0) - sy;
    if (p.draw && vis(p.draw, { x: PX, y: sy, w: PW, h: sh }, S, E.out(S.p(st, 0.9)))) return;
    if (p.bars) {
      const bars = p.bars.slice(0, 5), max = Math.max(...bars.map(b => b.value)), rh = Math.min(150, sh / bars.length), bw = PW - 170;
      bars.forEach((b, i) => {
        const g = E.out5(S.p(st + i * 0.2, 0.9)), y = sy + i * rh; if (g <= 0) return;
        txt(b.label, PX, y + 38, { size: 34, weight: 700, alpha: clamp(g * 2) });
        fillR({ x: PX, y: y + 58, w: bw, h: 32 }, COL.line, 6, clamp(g * 2));
        fillR({ x: PX, y: y + 58, w: Math.max(6, bw * b.value / max * g), h: 32 }, b.hl || i === 0 ? COL.accent : COL.dim, 6);
        txt(b.display ?? String(b.value), PX + bw + 18, y + 86, { size: 34, fam: F.mono, weight: 700, alpha: clamp(g * 2), color: b.hl || i === 0 ? COL.accent : COL.ink });
      });
    } else if (p.facts) {
      const facts = p.facts.slice(0, 4), rh = Math.min(140, sh / facts.length);
      facts.forEach((f, i) => {
        const g = E.out5(S.p(st + i * 0.35, 0.7)), r = { x: PX + (1 - g) * 60, y: sy + i * rh, w: PW, h: rh - 22 }; if (g <= 0) return;
        ctx.save(); ctx.globalAlpha *= clamp(g * 1.6);
        card(r); fillR({ x: r.x, y: r.y + 18, w: 8, h: r.h - 36 }, COL.accent2, 4);
        txt(f.k, r.x + 38, r.y + r.h / 2 + 2, { size: 34, color: COL.dim, weight: 500, base: 'middle' });
        txt(f.v, r.x + r.w - 34, r.y + r.h / 2 + 2, { size: fitSize(f.v, r.w - 330, 44, { weight: 900 }), weight: 900, align: 'right', base: 'middle' });
        ctx.restore();
      });
    }
  };

  // statement: one sentence that lands, in up to five short lines; with a `draw` the drawing takes the upper half;
  // with a `moment` the film's opening moment plays behind it again, dimmed
  TEMPLATES.statement = S => {
    const p = S.props, mo = momentOf(p);
    if (mo) { playMoment(S, mo, 'close'); ctx.fillStyle = rgba(COL.bg, 0.72 * E.out(prog(S.u, 0.5, 1.3))); ctx.fillRect(0, 0, W, H); }   // back where the film began
    else motif(S, p.motif || 'rings', 0.7);
    const hasVis = !mo && p.draw && vis(p.draw, { x: PX, y: 250, w: PW, h: 540 }, S, E.out(prog(S.u, 0.1, 1.2)));
    const L = fitLines(p.text || '', 920, hasVis ? [78, 70, 62, 54] : [108, 96, 84, 74, 64], hasVis ? 4 : 5, { weight: 900, fam: F.serif });
    const n = L.lines.length, lh = L.size * 1.42, y0 = (hasVis ? 1050 : 780) - (n - 1) * lh / 2 + L.size * 0.35;
    L.lines.forEach((ln, i) => {
      const tm = S.cues.length >= n && n > 1 ? S.beat(i) : S.t0 + 0.45 + i * Math.min(0.8, (S.dur - 1.6) / n);
      const a = E.out5(S.p(tm, 0.8));
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate(0, (1 - a) * 44);
      segsA(ln, CX, y0 + i * lh, { size: L.size, weight: 900, fam: F.serif, align: 'center' });
      ctx.restore();
    });
    if (p.note) txt(p.note, CX, Math.min(PB - 6, y0 + n * lh + 6), { size: fitSize(p.note, PW, 30, {}), color: COL.dim, align: 'center', alpha: E.out(S.p(S.t0 + S.dur * 0.55, 0.6)) });
  };

  // =====================================================================================
  // Endings (each closes on the end card, which takes y 1076..1320)
  // =====================================================================================
  const END = 1046;        // outro content stays above this

  OUTRO.list = S => {
    const p = S.props, items = (p.takeaways || []).slice(0, 3);
    motif(S, p.motif || 'wave', 0.8);
    const top = heading(S, p.heading || '一句话带走'), rows = p.draw ? top + 280 : top + 20, pitch = Math.min(190, (END - rows) / Math.max(1, items.length));
    if (p.draw) vis(p.draw, { x: PX, y: top, w: PW, h: 256 }, S, E.out(prog(S.u, 0.2, 1.2)));
    items.forEach((s, i) => {
      const a = E.out5(S.p(S.t0 + 0.5 + i * Math.min(1.3, (S.dur - 2.5) / Math.max(1, items.length)), 0.7)), y = rows + i * pitch + pitch / 2;
      const L = fitLines(s, PW - 110, [46, 42, 38, 34], 2, { weight: 700 }), lh = L.size * 1.32;
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate((1 - a) * -50, 0);
      txt(String(i + 1), PX + 10, y + 22, { size: 62, fam: F.disp, weight: 900, color: COL.accent });
      L.lines.forEach((ln, k) => segs(ln, PX + 100, y + L.size * 0.36 - (L.lines.length - 1) * lh / 2 + k * lh, { size: L.size, weight: 700 }));
      ctx.restore();
    });
    endCard(S);
  };

  // recap: the film's key pictures replayed, one row each
  OUTRO.recap = S => {
    const p = S.props, items = (p.items || []).slice(0, 3), n = Math.max(1, items.length);
    motif(S, p.motif || 'wave', 0.6);
    const top = heading(S, p.heading || '三格回顾'), gap = 20, rh = Math.min(330, (END - top - gap * (n - 1)) / n);
    items.forEach((it, i) => {
      const tm = S.t0 + 0.4 + i * Math.min(1.1, (S.dur - 3.4) / n), a = E.out5(S.p(tm, 0.7)); if (a <= 0) return;
      const r = { x: PX + (1 - a) * 60, y: top + i * (rh + gap), w: PW, h: rh }, vr = { x: r.x + 12, y: r.y + 12, w: Math.min((rh - 24) * 1.7, 480), h: rh - 24 };
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.6);
      card(r);
      if (it.image && ASSETS[it.image]) media(it.image, vr, S, { rad: 10 });          // its credit is on the end card below: the panel is too narrow for the line
      else if (!(it.draw && vis(it.draw, vr, S, E.out(S.p(tm + 0.1, 0.8))))) icon(it.icon || String(i + 1), vr.x + vr.w / 2, vr.y + vr.h / 2, Math.min(vr.w, vr.h) * 0.7);
      const tx = vr.x + vr.w + 30, L = fitLines(it.label || '', r.x + r.w - 26 - tx, [42, 38, 34, 30], 2, { weight: 800 }), lh = L.size * 1.32, cy = r.y + rh / 2;
      txt(String(i + 1).padStart(2, '0'), tx, cy - (L.lines.length * lh) / 2 - 12, { size: 26, fam: F.mono, weight: 800, color: COL.accent });
      L.lines.forEach((ln, k) => segs(ln, tx, cy - (L.lines.length * lh) / 2 + 34 + L.size * 0.5 + k * lh, { size: L.size, weight: 800 }));
      ctx.restore();
    });
    endCard(S);
  };

  // quiz: a takeaway first (optional), then a question with stacked options
  OUTRO.quiz = S => {
    const p = S.props, opts = (p.options || []).slice(0, 3), n = Math.max(1, opts.length);
    motif(S, p.motif || 'rings', 0.6);
    const first = p.takeaway && S.cues.length > 1, q0 = first ? S.beat(S.cues.length - 1) - S.t0 : 0, u = S.u - q0;
    if (first && u < 0.4) {
      const k = E.out5(prog(S.u, 0.3, 1.1)) * (1 - prog(u, -0.1, 0.3)), L = fitLines(p.takeaway, 920, [100, 90, 80, 70, 62], 4, { weight: 900, fam: F.serif }), lh = L.size * 1.38;
      ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(0, (1 - E.out5(prog(S.u, 0.3, 1.1))) * 40);
      L.lines.forEach((ln, i) => segsA(ln, CX, 650 - (L.lines.length - 1) * lh / 2 + L.size * 0.35 + i * lh, { size: L.size, weight: 900, fam: F.serif, align: 'center' }));
      ctx.restore();
    }
    if (u < 0) return endCard(S);
    const hk = E.out(prog(u, 0.05, 0.6));
    ctx.save(); ctx.globalAlpha *= hk; ctx.translate((1 - hk) * -30, 0);
    fillR({ x: PX, y: 262, w: 10, h: 64 }, COL.accent, 5); segs(rich(p.heading || '留一个问题给你'), PX + 34, 314, { size: 58, weight: 800 });
    ctx.restore();
    pill('评论区见', PR, 296, { size: 26, weight: 800, bg: COL.accent, color: COL.bg, align: 'right', h: 50, rad: 10, alpha: E.out(prog(u, 0.6, 1.1)) * (0.75 + 0.25 * Math.sin(S.t * 4)) });
    const qa = E.out5(prog(u, 0.3, 1.0)), Q = fitLines(p.question || '', PW, [58, 52, 46, 42], 3, { weight: 800, fam: F.serif }), qlh = Q.size * 1.4;
    Q.lines.forEach((ln, i) => segsA(ln, CX, 436 + i * qlh + (1 - qa) * 30, { size: Q.size, weight: 800, fam: F.serif, align: 'center', alpha: qa }));
    const top = 436 + (Q.lines.length - 1) * qlh + 56, gap = 20, rh = Math.min(170, (END - top - gap * (n - 1)) / n);
    const start = S.t0 + q0 + 1.0, pick = Math.floor(Math.max(0, S.t - start - n * 0.35) / 0.7) % n;
    opts.forEach((s, i) => {
      const a = E.back(S.p(start + i * 0.35, 0.5)); if (a <= 0) return;
      const r = { x: PX, y: top + i * (rh + gap), w: PW, h: rh }, on = S.t > start + n * 0.35 && i === pick;
      ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(a, a); ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
      card(r, { border: on ? COL.accent : COL.line, lw: on ? 4 : 2, bg: on ? mix(COL.panel, COL.accent, 0.1) : COL.panel });
      ctx.fillStyle = on ? COL.accent : COL.faint; ell(r.x + 64, r.y + rh / 2, 32, 32);
      txt('ABC'[i], r.x + 64, r.y + rh / 2 + 2, { size: 34, fam: F.disp, weight: 900, color: COL.bg, align: 'center', base: 'middle' });
      const L = fitLines(s, PW - 170, [42, 38, 34], 2, { weight: 700 }), lh = L.size * 1.32;
      L.lines.forEach((ln, k) => segs(ln, r.x + 124, r.y + rh / 2 + L.size * 0.36 - (L.lines.length - 1) * lh / 2 + k * lh, { size: L.size, weight: 700 }));
      ctx.restore();
    });
    endCard(S);
  };

  // qa: the film's question, then the answer in a few big lines
  OUTRO.qa = S => {
    const p = S.props, M = TL.meta;
    motif(S, p.motif || 'particles', 0.6);
    if (p.draw) { ctx.save(); ctx.globalAlpha *= 0.22; vis(p.draw, { x: 0, y: 240, w: W, h: 800 }, S, E.out(prog(S.u, 0, 1.2))); ctx.restore(); }
    const qk = E.out5(prog(S.u, 0.15, 0.8)), ak = E.out5(prog(S.u, 1.0, 1.9));
    const Q = fitLines(M.title || '', 820, [50, 46, 42, 38], 2, { weight: 700, fam: F.serif, color: COL.dim }), qlh = Q.size * 1.36, qb = 398 + (Q.lines.length - 1) * qlh;
    ctx.save(); ctx.globalAlpha *= qk; ctx.translate(0, (1 - qk) * 24);
    ctx.fillStyle = COL.faint; ell(CX, 300, 30, 30); txt('Q', CX, 302, { size: 32, fam: F.disp, weight: 900, color: COL.bg, align: 'center', base: 'middle' });
    Q.lines.forEach((ln, i) => segsA(ln, CX, 398 + i * qlh, { size: Q.size, weight: 700, fam: F.serif, align: 'center' }));
    ctx.restore();
    const A = fitLines(p.answer || '', 920, [104, 92, 82, 72, 64], 4, { weight: 900, fam: F.serif }), lh = A.size * 1.36, n = A.lines.length;
    const yc = (qb + 110 + END - 50) / 2, y0 = yc - (n - 1) * lh / 2 + A.size * 0.35;
    line(CX, qb + 34, CX, qb + 34 + 56 * E.out(prog(S.u, 0.7, 1.2)), COL.accent, 4);
    A.lines.forEach((ln, i) => { const k = E.out5(prog(S.u, 1.0 + i * 0.3, 1.8 + i * 0.3)); ctx.save(); ctx.globalAlpha *= clamp(k * 1.5); ctx.translate(0, (1 - k) * 40); segsA(ln, CX, y0 + i * lh, { size: A.size, weight: 900, fam: F.serif, align: 'center' }); ctx.restore(); });
    line(CX - 200 * ak, y0 + (n - 1) * lh + 46, CX + 200 * ak, y0 + (n - 1) * lh + 46, COL.accent, 6, ak);
    endCard(S);
  };
})();
