'use strict';
// Reusable scene templates. Each one is TEMPLATES[type](S) and draws a full scene from S.props.
// S (scene context): t, u (seconds into the scene), dur, props, cues, beat(i), B(i, dur, delay), at(i, n, item), p(time, dur)
// Safe area: x 100..1820, y 110..930 (below that is the subtitle strip).

const TEMPLATES = {};
const HERO = {};            // episodes register their custom scenes here: HERO.name = S => { ... }
const VIS = {};             // ...and small animated visuals for template slots: VIS.name = (r, S, k) => { ... }

// Draw a registered mini-visual inside rect r (clipped). k is the slot's 0..1 reveal progress.
// Returns false when there is no such visual or it threw, so the caller can fall back to an icon / text.
function vis(name, r, S, k = 1) {
  const fn = name && VIS[name];
  if (!fn) { if (name) G.errors['vis:' + name] = 'not registered in VIS'; return false; }
  const depth = G.depth;
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  try { fn(r, S, k); } catch (e) {
    G.errors['vis:' + name] = String(e && e.stack || e).slice(0, 400);
    while (G.depth > depth + 1) ctx.restore();
    ctx.restore(); return false;
  }
  ctx.restore(); return true;
}

// ---------- shared bits ----------
// In portrait it may wrap to two lines, and returns the y below which the scene's content can start.
function heading(S, s, o = {}) {
  if (PORTRAIT) return headingP(S, s);
  if (!s) return;
  const a = E.out(prog(S.u, 0.05, 0.6)), size = fitSize(s, 1600, o.size || 58, { weight: 800 });
  ctx.save(); ctx.globalAlpha *= a; ctx.translate((1 - a) * -30, 0);
  fillR({ x: 110, y: 148, w: 10, h: 62 }, COL.accent, 5);
  segs(rich(s), 144, 200, { size, weight: 800 });
  ctx.restore();
}
// icon: an emoji, a key of ART (drawn by art.js / the episode's hero.js), or a 1-2 character label
function icon(key, x, y, size, o = {}) {
  if (!key) return;
  if (ART[key]) { const a = ART[key]; fit({ x: x - size / 2, y: y - size / 2, w: size, h: size }, a.w, a.h, () => a.draw(o.pal || PAL.warm, G.t), 'center'); return; }
  if (/\p{Extended_Pictographic}/u.test(key)) emoji(key, x, y + size * 0.04, size * 0.86);
  else txt(key, x, y + 2, { size: size * 0.5, fam: F.disp, weight: 900, color: o.color || COL.accent, align: 'center', base: 'middle' });
}

// ---------- animated backdrops ----------
const MOTIF = {
  particles(S, a) {
    for (let i = 0; i < 140; i++) {
      const sp = 12 + h1(i * 3.1) * 30, x = (h1(i * 1.7) * W + S.t * sp * (h1(i * 5.3) < 0.5 ? 1 : -1) + W * 4) % W, y = (h1(i * 2.3) * H + Math.sin(S.t * 0.4 + i) * 24);
      const z = 2 + h1(i * 7.7) * 4;
      ctx.globalAlpha = a * (0.15 + 0.5 * h1(i * 9.1)) * (0.6 + 0.4 * Math.sin(S.t * 1.3 + i));
      ctx.fillStyle = [COL.ink, COL.accent, COL.accent2, COL.ink][i % 4]; ctx.fillRect(x, y, z, z);
    }
  },
  rings(S, a) {
    ctx.lineWidth = 2;
    for (let i = 0; i < 7; i++) {
      const k = ((S.t * 0.09 + i / 7) % 1), r = 80 + k * 1100;
      ctx.globalAlpha = a * 0.3 * (1 - k); ctx.strokeStyle = i % 2 ? COL.accent : COL.accent2;
      ctx.beginPath(); ctx.arc(W / 2, H / 2 - (PORTRAIT ? 190 : 20), r, 0, 7); ctx.stroke();
    }
  },
  wave(S, a) {
    for (let k = 0; k < 6; k++) {
      ctx.globalAlpha = a * (0.1 + 0.05 * k); ctx.strokeStyle = k % 2 ? COL.accent : COL.accent2; ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 24) { const y = (PORTRAIT ? 1120 : 760) + k * 34 + Math.sin(x * 0.004 + S.t * (0.5 + k * 0.1) + k) * (50 - k * 5) + Math.sin(x * 0.011 - S.t * 0.7) * 14; x ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
      ctx.stroke();
    }
  },
  grid(S, a) {
    ctx.strokeStyle = COL.accent; ctx.lineWidth = 1.5;
    const hz = PORTRAIT ? 1000 : 560, off = (S.t * 0.25) % 1;
    for (let i = 0; i < 14; i++) { const k = Math.pow((i + off) / 14, 2.2), y = hz + k * (H - hz); ctx.globalAlpha = a * 0.3 * k + 0.02; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let i = -12; i <= 12; i++) { ctx.globalAlpha = a * 0.14; ctx.beginPath(); ctx.moveTo(W / 2 + i * 60, hz); ctx.lineTo(W / 2 + i * 420, H); ctx.stroke(); }
  },
};
function motif(S, name, a = 1) {
  const fn = MOTIF[name]; if (!fn) return;
  ctx.save(); fn(S, a * E.out(prog(S.u, 0, 1.2))); ctx.restore();
}

// ---------- title: the hook ----------
// props: style (center | search | kinetic | split | cold — see engine/styles.js), kicker, title ("第一行\n第二行", *强调*), sub,
//        motif (particles | rings | wave | grid | stars | bokeh | lines), draw, image
TEMPLATES.title = S => {
  const p = S.props, lines = String(p.title || '').split('\n');
  motif(S, p.motif || 'particles');
  if (p.draw) { ctx.save(); ctx.globalAlpha *= 0.45; vis(p.draw, { x: 0, y: 0, w: W, h: 930 }, S, E.out(prog(S.u, 0, 1.2))); ctx.restore(); }
  const size = Math.min(...lines.map(l => fitSize(l, 1600, lines.length > 1 ? 150 : 172, { weight: 900, fam: F.serif })));
  const lh = size * 1.28, y0 = 560 - (lines.length - 1) * lh / 2;
  if (p.kicker) {
    const a = E.back(prog(S.u, 0.15, 0.6));
    ctx.save(); ctx.translate(W / 2, y0 - size - 60); ctx.scale(a, a);
    pill(p.kicker, 0, 0, { size: 28, weight: 700, border: COL.accent, color: COL.accent, bg: rgba(COL.accent, 0.1), align: 'center', h: 56, padX: 28, ls: 2 });
    ctx.restore();
  }
  lines.forEach((ln, i) => {
    const a = E.out5(prog(S.u, 0.4 + i * 0.5, 1.2 + i * 0.5));
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate(0, (1 - a) * 50);
    segsA(rich(ln), W / 2, y0 + i * lh, { size, weight: 900, fam: F.serif, align: 'center' });
    ctx.restore();
  });
  if (p.sub) {
    const st = S.cues.length > 1 ? S.beat(1) : S.t0 + 1.8, a = E.out(S.p(st, 0.6));
    const ss = fitSize(p.sub, 1500, 42, { weight: 500 });
    ctx.save(); ctx.globalAlpha *= a;
    line(W / 2 - 60, y0 + (lines.length - 1) * lh + 62, W / 2 + 60, y0 + (lines.length - 1) * lh + 62, COL.accent, 4);
    segsA(rich(p.sub, COL.dim), W / 2, y0 + (lines.length - 1) * lh + 136 + (1 - a) * 16, { size: ss, weight: 500, align: 'center' });
    ctx.restore();
  }
};

// ---------- bullets: 2-4 points, one per beat ----------
// props: heading, variant (list | cards), items: [{ icon, title, desc, at }]
TEMPLATES.bullets = S => {
  const p = S.props, items = (p.items || []).slice(0, 4), n = items.length;
  heading(S, p.heading);
  const times = items.map((it, i) => S.at(i, n, it));
  let active = -1; times.forEach((tm, i) => { if (S.t >= tm) active = i; });
  if (p.variant === 'cards') {
    const gap = 36, cw = (1700 - gap * (n - 1)) / n, top = 300, ch = 520;
    items.forEach((it, i) => {
      const a = E.out5(S.p(times[i], 0.7)), ghost = E.out(prog(S.u, 0.3 + i * 0.12, 0.9 + i * 0.12));
      if (a < 1) {          // an empty slot waits for each point, so the layout reads before the cards arrive
        const g = { x: 110 + i * (cw + gap), y: top, w: cw, h: ch };
        ctx.save(); ctx.globalAlpha *= ghost * (1 - a) * 0.6; ctx.setLineDash([10, 10]); strokeR(g, COL.faint, 2, 18); ctx.setLineDash([]);
        txt(String(i + 1).padStart(2, '0'), g.x + g.w / 2, g.y + g.h / 2, { size: 120, fam: F.disp, weight: 900, color: COL.line, align: 'center', base: 'middle' }); ctx.restore();
      }
      if (a <= 0) return;
      const r = { x: 110 + i * (cw + gap), y: top + (1 - a) * 60, w: cw, h: ch }, on = i === active;
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.6) * (on || active < 0 ? 1 : 0.62);
      card(r, { border: on ? COL.accent : COL.line, lw: on ? 3 : 2, bg: on ? mix(COL.panel, COL.accent, 0.07) : COL.panel });
      txt(String(i + 1).padStart(2, '0'), r.x + 34, r.y + 62, { size: 30, fam: F.mono, weight: 800, color: on ? COL.accent : COL.faint });
      const pop = 0.8 + 0.2 * E.back(S.p(times[i] + 0.15, 0.5));
      const vr = { x: r.x + 18, y: r.y + 84, w: r.w - 36, h: 232 };
      if (!(it.draw && vis(it.draw, vr, S, E.out(S.p(times[i] + 0.1, 0.8))))) { ctx.save(); ctx.translate(r.x + r.w / 2, r.y + 190); ctx.scale(pop, pop); icon(it.icon, 0, 0, 180); ctx.restore(); }
      const ts = fitSize(it.title, r.w - 64, 50, { weight: 900 });
      segsA(rich(it.title), r.x + r.w / 2, r.y + 368, { size: ts, weight: 900, align: 'center' });
      if (it.desc) para(it.desc, r.x + r.w / 2, r.y + 432, r.w - 76, { size: 30, weight: 400, color: COL.dim, align: 'center', lh: 46 });
      ctx.restore();
    });
    return;
  }
  const top = 280, rowH = Math.min(170, 620 / n), hasIcon = items.some(it => it.icon || it.draw);
  items.forEach((it, i) => {
    const a = E.out5(S.p(times[i], 0.6)); if (a <= 0) return;
    const y = top + i * rowH + rowH / 2, on = i === active;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.6) * (on ? 1 : 0.5); ctx.translate((1 - a) * -60, 0);
    ctx.fillStyle = on ? COL.accent : COL.line; ell(160, y, 34, 34);
    txt(String(i + 1), 160, y + 2, { size: 34, fam: F.disp, weight: 900, color: on ? COL.bg : COL.dim, align: 'center', base: 'middle' });
    const maxW = hasIcon ? 960 : 1560, ts = fitSize(it.title, maxW, 54, { weight: 800 });
    segs(rich(it.title), 232, y + (it.desc ? -8 : 18), { size: ts, weight: 800 });
    if (it.desc) segs(rich(it.desc, COL.dim), 232, y + 44, { size: fitSize(it.desc, maxW, 32, {}), weight: 400 });
    ctx.restore();
  });
  if (active >= 0 && items[active].draw && vis(items[active].draw, { x: 1190, y: 290, w: 620, h: 560 }, S, E.out(S.p(times[active], 0.8)))) return;
  if (hasIcon && active >= 0) {
    const pop = E.back(S.p(times[active], 0.5));
    ctx.save(); ctx.translate(1500, 560);
    ctx.fillStyle = rgba(COL.accent, 0.08); ell(0, 0, 250, 250); ctx.strokeStyle = rgba(COL.accent, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 250, 0, 7); ctx.stroke();
    ctx.scale(pop, pop); icon(items[active].icon, 0, 0, 300);
    ctx.restore();
  }
};

// ---------- compare: A vs B ----------
// props: heading, left / right: { label, icon, title, points: [], tone: bad | good | neutral }, verdict
TEMPLATES.compare = S => {
  const p = S.props, nb = S.cues.length, first = nb >= 4 ? 1 : 0;      // with 4+ cues the first one introduces the comparison
  heading(S, p.heading);
  const tones = { bad: [COL.hot, '✗'], good: [COL.accent, '✓'], neutral: [COL.dim, '·'] };
  [p.left, p.right].forEach((sd, i) => {
    if (!sd) return;
    const tm = i === 0 ? (first ? S.beat(1) : S.t0 + 0.5) : (nb > first + 1 ? S.beat(first + 1) : S.t0 + S.dur * 0.42);
    const a = E.out5(S.p(tm, 0.7)); if (a <= 0) return;
    const [c, mark] = tones[sd.tone || (i ? 'good' : 'bad')];
    const r = { x: i ? 990 : 110, y: 280, w: 820, h: p.verdict ? 500 : 600 };
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.6); ctx.translate((1 - a) * (i ? 80 : -80), 0);
    card(r, { border: rgba(c, 0.7), lw: 2.5, bg: mix(COL.panel, c, 0.05) });
    if (sd.label) pill(sd.label, r.x + 36, r.y + 54, { size: 24, weight: 800, bg: c, color: COL.bg, h: 44, rad: 8 });
    if (sd.icon && !sd.draw) icon(sd.icon, r.x + r.w - 96, r.y + 92, 120);
    segs(rich(sd.title || '', COL.ink, c), r.x + 36, r.y + 150, { size: fitSize(sd.title || '', r.w - 220, 56, { weight: 900 }), weight: 900 });
    const drawn = sd.draw && vis(sd.draw, { x: r.x + 24, y: r.y + 176, w: r.w - 48, h: r.h - 200 }, S, E.out(S.p(tm + 0.2, 0.9)));
    (drawn ? [] : sd.points || []).slice(0, 4).forEach((pt, k) => {
      const pa = E.out(S.p(tm + 0.35 + k * 0.3, 0.5)), y = r.y + 236 + k * 68;
      txt(mark, r.x + 40, y, { size: 34, weight: 900, color: c, alpha: pa });
      segs(rich(pt, COL.ink, c), r.x + 88, y, { size: fitSize(pt, r.w - 130, 34, {}), weight: 500, alpha: pa });
    });
    ctx.restore();
  });
  const va = E.back(S.p(S.t0 + 0.9, 0.5));
  if (va > 0 && p.left && p.right) { ctx.save(); ctx.translate(950, p.verdict ? 530 : 580); ctx.scale(va, va); ctx.fillStyle = COL.bg; ell(0, 0, 50, 50); ctx.strokeStyle = COL.faint; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 50, 0, 7); ctx.stroke(); txt('VS', 0, 2, { size: 32, fam: F.disp, weight: 900, color: COL.dim, align: 'center', base: 'middle' }); ctx.restore(); }
  if (p.verdict) {
    const a = E.out5(S.p(nb >= first + 3 ? S.beat(nb - 1) : S.t0 + S.dur * 0.72, 0.6));
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(0, (1 - a) * 30);
    segsA(rich(p.verdict), W / 2, 866, { size: fitSize(p.verdict, 1600, 50, { weight: 900 }), weight: 900, align: 'center' });
    ctx.restore();
  }
};

// ---------- steps: a process, left to right ----------
// props: heading, steps: [{ icon, label, desc, at }]
TEMPLATES.steps = S => {
  const p = S.props, steps = (p.steps || []).slice(0, 5), n = steps.length;
  heading(S, p.heading);
  const times = steps.map((st, i) => S.at(i, n, st)), x0 = 250, x1 = 1670, y = 500, gap = n > 1 ? (x1 - x0) / (n - 1) : 0;
  let active = -1; times.forEach((tm, i) => { if (S.t >= tm) active = i; });
  line(x0, y, x1, y, COL.line, 6, E.out(prog(S.u, 0.2, 0.9)));
  if (active >= 0) line(x0, y, x0 + gap * (active - 1 + E.io(S.p(times[active] - 0.1, 0.6))) * (active > 0 ? 1 : 0), y, COL.accent, 6);
  steps.forEach((st, i) => {
    const a = E.back(S.p(times[i], 0.5)), x = x0 + i * gap, on = i === active, seen = i <= active;
    const base = E.out(prog(S.u, 0.2 + i * 0.08, 0.8 + i * 0.08));
    ctx.save(); ctx.globalAlpha *= base;
    const r = 70 * (on ? 1.12 : 1);
    if (on) { const k = (S.t * 0.8) % 1; ctx.strokeStyle = rgba(COL.accent, 0.5 * (1 - k)); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r + k * 40, 0, 7); ctx.stroke(); }
    ctx.fillStyle = seen ? mix(COL.panel, COL.accent, 0.16) : COL.panel; ell(x, y, r, r);
    ctx.strokeStyle = seen ? COL.accent : COL.faint; ctx.lineWidth = seen ? 4 : 2; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= seen ? 1 : 0.35; ctx.translate(x, y); ctx.scale(0.75 + 0.25 * (seen ? a : 1), 0.75 + 0.25 * (seen ? a : 1)); icon(st.icon || String(i + 1), 0, 0, 96); ctx.restore();
    const w = Math.min(gap - 30, 420) || 600;
    ctx.globalAlpha *= seen ? (on ? 1 : 0.6) : 0.3;
    segsA(rich(st.label || ''), x, y + 150, { size: fitSize(st.label || '', w, 42, { weight: 800 }), weight: 800, align: 'center' });
    if (st.desc && seen) para(st.desc, x, y + 204, w, { size: 27, color: COL.dim, align: 'center', lh: 40 });
    ctx.restore();
  });
};

// ---------- stat: one big number ----------
// props: heading, value, decimals, prefix, unit, caption, note, valueAt (cue index),
//        bars: [{ label, value, display }] or facts: [{ k, v }], sideAt (cue index)
TEMPLATES.stat = S => {
  const p = S.props, nb = S.cues.length;
  heading(S, p.heading);
  const vt = S.beat(Math.min(p.valueAt ?? 0, nb - 1)) + 0.2, c = E.out5(S.p(vt, 1.4)), side = p.bars || p.facts || p.draw;
  const num = (p.prefix || '') + (p.value * c).toFixed(p.decimals || 0);
  const size = fitSize((p.prefix || '') + Number(p.value).toFixed(p.decimals || 0), side ? 640 : 1100, 300, { fam: F.disp, weight: 900 });
  if (S.t < vt + 0.4) txt('?', 130, 640, { size: 300, fam: F.disp, weight: 900, color: COL.line, alpha: E.out(prog(S.u, 0.3, 0.9)) * (1 - S.p(vt, 0.4)) });
  ctx.save(); ctx.globalAlpha *= clamp(S.p(vt, 0.4));
  const wn = txt(num, 130, 640, { size, fam: F.disp, weight: 900 });
  if (p.unit) txt(p.unit, 130 + wn + 24, 640, { size: Math.min(84, size * 0.34), weight: 800, color: COL.accent });
  if (p.caption) para(p.caption, 136, 730, side ? 820 : 1500, { size: 42, weight: 700, lh: 60 });
  if (p.note) segs(rich(p.note, COL.dim), 136, 880, { size: fitSize(p.note, side ? 820 : 1500, 26, {}), color: COL.dim });
  ctx.restore();
  const st = S.beat(Math.min(p.sideAt ?? (nb > 1 ? 1 : 0), nb - 1)) + (nb > 1 ? 0.1 : 1.2), x = 1060, wAll = 740;
  if (p.draw && vis(p.draw, { x: 1020, y: 270, w: 800, h: 600 }, S, E.out(S.p(st, 0.9)))) return;
  if (!side) return;
  if (p.bars) {
    const max = Math.max(...p.bars.map(b => b.value)), rh = Math.min(130, 520 / p.bars.length), y0 = 580 - p.bars.length * rh / 2;
    p.bars.slice(0, 5).forEach((b, i) => {
      const g = E.out5(S.p(st + i * 0.2, 0.9)), y = y0 + i * rh; if (g <= 0) return;
      txt(b.label, x, y + 30, { size: 30, weight: 700, alpha: clamp(g * 2) });
      fillR({ x, y: y + 48, w: wAll * 0.8, h: 28 }, COL.line, 6, clamp(g * 2));
      fillR({ x, y: y + 48, w: Math.max(6, wAll * 0.8 * b.value / max * g), h: 28 }, b.hl || i === 0 ? COL.accent : COL.dim, 6);
      txt(b.display ?? String(b.value), x + wAll * 0.8 + 18, y + 72, { size: 30, fam: F.mono, weight: 700, alpha: clamp(g * 2), color: b.hl || i === 0 ? COL.accent : COL.ink });
    });
  } else {
    const rh = Math.min(150, 560 / p.facts.length), y0 = 570 - p.facts.length * rh / 2;
    p.facts.slice(0, 4).forEach((f, i) => {
      const g = E.out5(S.p(st + i * 0.35, 0.7)), r = { x: x + (1 - g) * 60, y: y0 + i * rh, w: wAll, h: rh - 24 }; if (g <= 0) return;
      ctx.save(); ctx.globalAlpha *= clamp(g * 1.6);
      card(r); fillR({ x: r.x, y: r.y + 18, w: 8, h: r.h - 36 }, COL.accent2, 4);
      txt(f.k, r.x + 40, r.y + r.h / 2 + 2, { size: 30, color: COL.dim, weight: 500, base: 'middle' });
      txt(f.v, r.x + r.w - 36, r.y + r.h / 2 + 2, { size: fitSize(f.v, r.w - 260, 44, { weight: 900 }), weight: 900, align: 'right', base: 'middle' });
      ctx.restore();
    });
  }
};

// ---------- statement: one sentence that lands ----------
// props: text (*强调*), note, motif, draw, moment (a HERO function: the film's opening moment again, dimmed — see engine/styles.js)
TEMPLATES.statement = S => {
  const p = S.props, mo = momentOf(p);
  if (mo) { playMoment(S, mo, 'close'); ctx.fillStyle = rgba(COL.bg, 0.72 * E.out(prog(S.u, 0.5, 1.3))); ctx.fillRect(0, 0, W, H); }   // back where the film began
  else motif(S, p.motif || 'rings', 0.7);
  let size = 112, lines;
  for (const s of [112, 98, 86, 74, 64]) { size = s; lines = wrapSegs(rich(p.text || ''), 1540, { size: s, weight: 900, fam: F.serif }); if (lines.length <= 3) break; }
  const hasVis = !mo && p.draw && vis(p.draw, { x: 100, y: 120, w: 1720, h: 470 }, S, E.out(prog(S.u, 0.1, 1.2)));
  if (hasVis) { size = Math.min(size, 78); lines = wrapSegs(rich(p.text || ''), 1640, { size, weight: 900, fam: F.serif }); }
  const lh = size * 1.42, y0 = (hasVis ? 740 : 540) - (lines.length - 1) * lh / 2 + size * 0.3;
  lines.forEach((ln, i) => {
    const tm = S.cues.length >= lines.length && lines.length > 1 ? S.beat(i) : S.t0 + 0.45 + i * Math.min(1.1, (S.dur - 1.6) / lines.length);
    const a = E.out5(S.p(tm, 0.8));
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate(0, (1 - a) * 44);
    segsA(ln, W / 2, y0 + i * lh, { size, weight: 900, fam: F.serif, align: 'center' });
    ctx.restore();
  });
  if (p.note) txt(p.note, W / 2, y0 + lines.length * lh + 10, { size: 30, color: COL.dim, align: 'center', alpha: E.out(S.p(S.t0 + S.dur * 0.55, 0.6)) });
};

// ---------- outro: takeaways + end card ----------
// The end card (series name, title, disclaimers, sources, picture credits) closes every outro style.
function endCard(S, y = 728) {
  if (PORTRAIT) return endCardP(S);
  const p = S.props, M = TL.meta, a = E.out(S.p(S.t1 - Math.min(3.2, S.dur * 0.45), 0.8)), used = Object.values(TL.assets || {});
  ctx.save(); ctx.globalAlpha *= a;
  if (p.cta) { pill(plain(p.cta), W / 2, y - 62, { size: 40, weight: 900, bg: COL.accent, color: COL.on, align: 'center', h: 84, padX: 40, alpha: a }); }
  line(110, y, 1810, y, COL.line, 2);
  txt(M.series || '', 110, y + 84, { size: 60, fam: F.serif, weight: 900, color: COL.accent });
  txt(M.title || '', 110, y + 140, { size: 30, weight: 500, color: COL.dim });
  const was = G.counting; G.counting = false;          // credits are obligations, not copy: they do not count as on-screen text
  txt(used.length ? '旁白为 AI 合成语音 · 画面为代码绘制的示意动画与公开授权素材' : '旁白为 AI 合成语音 · 画面为代码绘制的示意动画', 1810, y + 56, { size: 24, color: COL.dim, align: 'right' });
  if (p.sources) txt(p.sources, 1810, y + 92, { size: fitSize(p.sources, 1000, 22, {}), color: COL.faint, align: 'right' });
  if (used.length) {                                   // who made the pictures: at most two lines here, the full list goes in publish.md
    const names = [...new Set(used.map(u => u.credit))], o = { size: 18, color: COL.dim };
    let lines = wrapSegs([['素材：' + names.join('；'), COL.dim]], 1000, o);
    if (lines.length > 2) lines = [lines[0], [[plain(lines[1].map(x => x[0]).join('')).slice(0, -12) + '… 完整署名见简介', COL.dim]]];
    lines.forEach((ln, i) => segsA(ln, 1810, y + (p.sources ? 124 : 92) + i * 26, { ...o, align: 'right', alpha: 0.85 }));
  }
  G.counting = was;
  ctx.restore();
}
// props: style (list | recap | quiz | qa — see engine/styles.js), heading, takeaways: [..3], sources, draw
TEMPLATES.outro = S => {
  const p = S.props, items = (p.takeaways || []).slice(0, 3);
  motif(S, p.motif || 'wave', 0.8);
  heading(S, p.heading || '一句话带走');
  if (p.draw) vis(p.draw, { x: 1150, y: 250, w: 660, h: 440 }, S, E.out(prog(S.u, 0.2, 1.2)));
  items.forEach((s, i) => {
    const a = E.out5(S.p(S.t0 + 0.5 + i * Math.min(1.3, (S.dur - 2.5) / Math.max(1, items.length)), 0.7)), y = 330 + i * 124;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate((1 - a) * -50, 0);
    txt(String(i + 1), 150, y, { size: 64, fam: F.disp, weight: 900, color: COL.accent });
    segs(rich(s), 232, y - 4, { size: fitSize(s, p.draw ? 880 : 1560, 50, { weight: 700 }), weight: 700 });
    ctx.restore();
  });
  endCard(S);
};

// ---------- hero: the episode's custom scene, with a safety net ----------
// props: name (key in HERO), fallback: { type, props }, useFallback
function heroFallback(S) {
  const fb = S.props.fallback;
  if (fb && TEMPLATES[fb.type] && fb.type !== 'hero') return TEMPLATES[fb.type]({ ...S, props: fb.props || {} });
  TEMPLATES.statement({ ...S, props: { text: S.cues[0] ? S.cues[0].sub : '' } });
}
TEMPLATES.hero = S => {
  const fn = HERO[S.props.name];
  if (!fn || S.props.useFallback) { if (!fn && !S.props.useFallback) G.errors[`hero:${S.props.name}`] = 'not registered in HERO'; return heroFallback(S); }
  const depth = G.depth;
  try { fn(S); } catch (e) {
    G.errors[`hero:${S.props.name}`] = String(e && e.stack || e).slice(0, 600);
    while (G.depth > depth) ctx.restore();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    heroFallback(S);
  }
};

// =====================================================================================
// Data-driven visual templates: prefer these over text lists whenever the content is a
// trend, a proportion or a process between parts.
// =====================================================================================

// ---------- chart: an animated line or bar chart ----------
// props: heading, kind (line | bars), labels: [x labels], series: [{ name, data: [numbers], color }] (or just data: [...]),
//        unit, yMax, yMin, notes: [{ i (data index), text, at (cue), series }]
TEMPLATES.chart = S => {
  const p = S.props, series = (p.series || [{ data: p.data || [] }]).slice(0, 3), n = Math.max(...series.map(s => s.data.length));
  const hy = heading(S, p.heading);
  const R_ = PORTRAIT ? { x: 180, y: hy + 110, w: 810, h: 1130 - hy } : { x: 220, y: 300, w: 1500, h: 500 }, all = series.flatMap(s => s.data);
  // round axis: four equal steps of 1 / 2 / 2.5 / 5 x 10^k
  const yMin = p.yMin ?? Math.min(0, ...all), raw = (Math.max(...all) * 1.05 - yMin) / 4 || 1, mag = Math.pow(10, Math.floor(Math.log10(raw)));
  const step = [1, 2, 2.5, 5, 10].map(m => m * mag).find(m => m >= raw), yMax = p.yMax ?? yMin + step * 4;
  const X = i => R_.x + (p.kind === 'bars' ? (i + 0.5) / n : n > 1 ? i / (n - 1) : 0.5) * R_.w, Y = v => R_.y + R_.h - (v - yMin) / (yMax - yMin) * R_.h;
  const colors = [COL.accent, COL.accent2, COL.hot], axis = E.out(prog(S.u, 0.15, 0.8));
  const PF = PORTRAIT ? 1.2 : 1;      // small chart type is scaled up on the phone-sized frame
  ctx.save(); ctx.globalAlpha *= axis;
  for (let k = 0; k <= 4; k++) {
    const v = yMin + (yMax - yMin) * k / 4, y = Y(v);
    line(R_.x, y, R_.x + R_.w, y, COL.line, k ? 1.5 : 3);
    txt(String(+v.toFixed(2)), R_.x - 18, y + 7, { size: 22 * PF, fam: F.mono, color: COL.dim, align: 'right' });
    if (k === 4 && p.unit) txt(p.unit, R_.x - 18, y - (PORTRAIT ? 28 : 24), { size: 20 * PF, color: COL.dim, align: 'right' });
  }
  const every = Math.ceil(n / (PORTRAIT ? 6 : 10));
  (p.labels || []).forEach((lb, i) => { if (i % every === 0 || i === n - 1) txt(String(lb), X(i), R_.y + R_.h + 44, { size: 24 * PF, color: COL.dim, align: 'center' }); });
  ctx.restore();
  const grow = E.io(prog(S.t, S.t0 + 0.6, S.t0 + 0.6 + Math.min(3.2, S.dur * 0.45)));
  series.forEach((s, si) => {
    const c = s.color ? COL[s.color] || s.color : colors[si];
    if (p.kind === 'bars') {
      const bw = Math.min(120, R_.w / n * 0.62) / series.length;
      s.data.forEach((v, i) => {
        const g = E.out5(clamp(grow * 1.6 - i / n * 0.6)), x = X(i) + (si - (series.length - 1) / 2) * bw - bw / 2 + 3, y = Y(yMin + (v - yMin) * g);
        fillR({ x, y, w: bw - 6, h: Y(yMin) - y }, c, 6, 0.95);
        if (g > 0.9 && n <= 12 && series.length === 1) txt(String(v), x + (bw - 6) / 2, y - 12, { size: 24 * PF, fam: F.mono, weight: 700, align: 'center', alpha: (g - 0.9) * 10 });
      });
    } else {
      const head = grow * (s.data.length - 1), k = Math.floor(head), fr = head - k;
      const pts = s.data.slice(0, k + 1).map((v, i) => [X(i), Y(v)]);
      if (k + 1 < s.data.length) pts.push([lerp(X(k), X(k + 1), fr), lerp(Y(s.data[k]), Y(s.data[k + 1]), fr)]);
      if (pts.length > 1) {
        const g = ctx.createLinearGradient(0, R_.y, 0, R_.y + R_.h); g.addColorStop(0, rgba(c.startsWith('#') ? c : COL.accent, 0.28)); g.addColorStop(1, rgba(c.startsWith('#') ? c : COL.accent, 0));
        if (si === 0) { ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(pts[0][0], Y(yMin)); pts.forEach(q_ => ctx.lineTo(q_[0], q_[1])); ctx.lineTo(pts[pts.length - 1][0], Y(yMin)); ctx.closePath(); ctx.fill(); }
        ctx.strokeStyle = c; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.beginPath(); pts.forEach((q_, i) => (i ? ctx.lineTo(q_[0], q_[1]) : ctx.moveTo(q_[0], q_[1]))); ctx.stroke();
      }
      const hp = pts[pts.length - 1];
      if (hp) { ctx.fillStyle = COL.bg; ell(hp[0], hp[1], 12, 12); ctx.fillStyle = c; ell(hp[0], hp[1], 8, 8); }
      if (s.name) { const lx = R_.x + R_.w - si * 260 * PF; ctx.fillStyle = c; ctx.globalAlpha *= axis; ell(lx - tw(s.name, { size: 24 * PF, weight: 700 }) - 18, R_.y - 32, 8, 8); ctx.globalAlpha /= axis || 1; txt(s.name, lx, R_.y - 22, { size: 24 * PF, weight: 700, color: c, align: 'right', alpha: axis }); }
    }
  });
  (p.notes || []).slice(0, 4).forEach((nt, i) => {
    const tm = S.at(i, (p.notes || []).length, nt), a = E.back(S.p(Math.max(tm, S.t0 + 1.2), 0.5)); if (a <= 0) return;
    const s = series[nt.series || 0], x = X(nt.i), y = Y(s.data[nt.i]);
    line(x, y, x, y - 70, COL.ink, 2, clamp(a), [5, 5]);
    ctx.save(); ctx.translate(clamp(x, R_.x + (PORTRAIT ? 110 : 100), R_.x + R_.w - (PORTRAIT ? 110 : 100)), y - 96); ctx.scale(a, a);
    pill(nt.text, 0, 0, { size: 28, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 52, rad: 10 });
    ctx.restore();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 16 * clamp(a), 0, 7); ctx.stroke();
  });
};

// ---------- dots: a proportion you can count ----------
// props: heading, total (<= 300), unit ("每个点 = 1 个人"), groups: [{ count, label, color: accent | accent2 | hot | dim, at }]
TEMPLATES.dots = S => {
  const p = S.props, total = clamp(p.total || 100, 1, 300), groups = (p.groups || []).slice(0, 4);
  const hy = heading(S, p.heading);
  const area = PORTRAIT ? { x: 90, y: hy + 20, w: 900, h: 520 } : { x: 130, y: 290, w: 1040, h: 570 }, cols = p.cols || Math.ceil(Math.sqrt(total * area.w / area.h)), rows = Math.ceil(total / cols);
  const cell = Math.min(area.w / cols, area.h / rows), r = cell * 0.36, ox = area.x + (area.w - cols * cell) / 2, oy = area.y + (area.h - rows * cell) / 2;
  const times = groups.map((g, i) => S.at(i, groups.length, g));
  let idx = 0; const owner = new Array(total).fill(-1);
  groups.forEach((g, gi) => { for (let k = 0; k < g.count && idx < total; k++) owner[idx++] = gi; });
  for (let i = 0; i < total; i++) {
    const cx = ox + (i % cols + 0.5) * cell, cy = oy + (Math.floor(i / cols) + 0.5) * cell;
    const pop = E.back(prog(S.u, 0.2 + i / total * 0.9, 0.6 + i / total * 0.9)), g = owner[i];
    let c = COL.faint, k = 0;
    if (g >= 0) { const first = owner.indexOf(g); k = E.out(S.p(times[g] + (i - first) / Math.max(1, groups[g].count) * 0.8, 0.35)); c = mix(COL.faint, COL[groups[g].color] || [COL.accent, COL.accent2, COL.hot, COL.dim][g], k); }
    ctx.fillStyle = c; ell(cx, cy, r * pop * (1 + 0.25 * Math.sin(Math.PI * k)), r * pop * (1 + 0.25 * Math.sin(Math.PI * k)));
  }
  groups.forEach((g, gi) => {
    const a = E.out5(S.p(times[gi], 0.7)); if (a <= 0) return;
    // landscape: a column on the right; portrait: a 2-column grid under the dots
    const c = COL[g.color] || [COL.accent, COL.accent2, COL.hot, COL.dim][gi], gx = PORTRAIT ? 96 + (gi % 2) * 470 : 1250;
    const y = PORTRAIT ? area.y + area.h + 150 + Math.floor(gi / 2) * 180 : 380 + gi * Math.min(170, 520 / groups.length), lw = PORTRAIT ? 430 : 540;
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.5); ctx.translate((1 - a) * 50, 0);
    const wn = txt(String(Math.round(g.count * a)), gx, y, { size: PORTRAIT ? 96 : 110, fam: F.disp, weight: 900, color: c });
    txt('/ ' + total, gx + wn + 16, y, { size: 34, fam: F.mono, color: COL.dim, weight: 600 });
    segs(rich(g.label || '', COL.ink, c), gx + 4, y + 52, { size: fitSize(g.label || '', lw, 34, { weight: 700 }), weight: 700 });
    ctx.restore();
  });
  if (p.unit) txt(p.unit, area.x, PORTRAIT ? area.y + area.h + 44 : 896, { size: PORTRAIT ? 27 : 22, color: COL.faint, alpha: E.out(prog(S.u, 1, 1.6)) });
};

// ---------- flow: parts and what moves between them ----------
// props: heading, nodes: [{ id, icon, label, x, y }] (x, y on a 0..1000 grid inside the stage),
//        links: [{ from, to, label, at, color }]  — each link switches on at its beat and packets travel along it
TEMPLATES.flow = S => {
  const p = S.props, nodes = (p.nodes || []).slice(0, 8), links = (p.links || []).slice(0, 10);
  const hy = heading(S, p.heading);
  const st = PORTRAIT ? { x: 180, y: hy + 90, w: 720, h: 1100 - hy } : { x: 160, y: 300, w: 1600, h: 520 }, pos = {};
  nodes.forEach(nd => { pos[nd.id] = [st.x + nd.x / 1000 * st.w, st.y + nd.y / 1000 * st.h]; });
  const times = links.map((l, i) => S.at(i, links.length, l)), lit = {};
  links.forEach((l, i) => {
    const A = pos[l.from], B_ = pos[l.to]; if (!A || !B_) return;
    const a = E.io(S.p(times[i], 0.7)), dx = B_[0] - A[0], dy = B_[1] - A[1], len = Math.hypot(dx, dy) || 1;
    const bend = (l.bend ?? 0.12) * len, mx = (A[0] + B_[0]) / 2 - dy / len * bend, my = (A[1] + B_[1]) / 2 + dx / len * bend;
    const Q = u => [(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * mx + u * u * B_[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * my + u * u * B_[1]];
    const c = l.color ? COL[l.color] || COL.accent : COL.accent;
    ctx.strokeStyle = COL.line; ctx.lineWidth = 5; ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.moveTo(A[0], A[1]); ctx.quadraticCurveTo(mx, my, B_[0], B_[1]); ctx.stroke(); ctx.setLineDash([]);
    if (a <= 0) return;
    lit[l.from] = Math.max(lit[l.from] || 0, a); lit[l.to] = Math.max(lit[l.to] || 0, clamp(a * 2 - 1));
    ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.beginPath();
    for (let k = 0; k <= 30; k++) { const q_ = Q(k / 30 * a); k ? ctx.lineTo(q_[0], q_[1]) : ctx.moveTo(q_[0], q_[1]); }
    ctx.stroke();
    if (a >= 1) for (let k = 0; k < 3; k++) { const q_ = Q((S.t * 0.55 + k / 3) % 1); ctx.fillStyle = c; ell(q_[0], q_[1], 9, 9); ctx.fillStyle = rgba('#ffffff', 0.7); ell(q_[0], q_[1], 4, 4); }
    if (l.label) { const q_ = Q(0.5); pill(l.label, q_[0], q_[1] - 30, { size: 24, weight: 700, bg: COL.bg, border: c, color: c, align: 'center', h: 42, rad: 8, alpha: clamp(a * 2 - 1) }); }
  });
  nodes.forEach((nd, i) => {
    const [x, y] = pos[nd.id], a = E.back(prog(S.u, 0.2 + i * 0.12, 0.7 + i * 0.12)), on = lit[nd.id] || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(a, a);
    ctx.fillStyle = mix(COL.panel, COL.accent, 0.14 * on); ell(0, 0, 76, 76);
    ctx.strokeStyle = on > 0 ? mix(COL.faint, COL.accent, on) : COL.faint; ctx.lineWidth = 3 + on; ctx.beginPath(); ctx.arc(0, 0, 76, 0, 7); ctx.stroke();
    icon(nd.icon || String(i + 1), 0, 0, 100);
    if (nd.label) segsA(rich(nd.label), 0, 124, { size: fitSize(nd.label, PORTRAIT ? 250 : 300, 32, { weight: 800 }), weight: 800, align: 'center' });
    ctx.restore();
  });
};
