'use strict';
// Variety pack: scene transitions, opening (title) styles, ending (outro) styles, extra backdrops, and the photo template.
// Everything here is selected from episode.json, so two episodes built from the same templates need not look alike.

// ---------- more animated backdrops ----------
MOTIF.stars = (S, a) => {
  for (let i = 0; i < 220; i++) {
    const x = h1(i * 1.3) * W, y = h1(i * 2.9) * (H - 180), z = 1 + h1(i * 4.1) * 2.6;
    ctx.globalAlpha = a * (0.2 + 0.6 * h1(i * 6.7)) * (0.55 + 0.45 * Math.sin(S.t * (0.8 + h1(i) * 2) + i));
    ctx.fillStyle = i % 9 === 0 ? COL.accent : i % 13 === 0 ? COL.accent2 : COL.ink; ell((x + S.t * 3 * z) % W, y, z, z);
  }
};
MOTIF.bokeh = (S, a) => {
  for (let i = 0; i < 16; i++) {
    const r = 70 + h1(i * 3.3) * 190, x = h1(i * 1.9) * W + Math.sin(S.t * 0.13 + i) * 90, y = h1(i * 5.1) * H + Math.cos(S.t * 0.1 + i * 2) * 60;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r), c = i % 3 ? COL.accent : COL.accent2;
    g.addColorStop(0, rgba(c, 0.13 * a)); g.addColorStop(1, rgba(c, 0));
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
};
MOTIF.lines = (S, a) => {
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const sp = 500 + h1(i * 2.7) * 900, len = 160 + h1(i * 3.9) * 420, y = h1(i * 1.1) * (H - 180) + 40, x = ((S.t * sp + h1(i * 7.3) * 3000) % (W + len * 2)) - len;
    ctx.globalAlpha = a * (0.08 + 0.2 * h1(i * 5.5)); ctx.strokeStyle = i % 4 ? COL.ink : COL.accent; ctx.lineWidth = 2 + h1(i * 8.1) * 3;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + len, y - len * 0.12); ctx.stroke();
  }
};

// =====================================================================================
// Transitions. `over(k)` paints on top of the scene, `xf(k)` transforms the scene itself; k runs 0 → 1 across
// the cut (0.5 is the cut). Chosen per episode ("transition": name | "mix") or per scene ("transition" on the scene).
// =====================================================================================
const coverCol = () => mix(COL.bg, COL.accent, 0.09);
const closed = k => 1 - Math.abs(1 - 2 * k);              // 0 → 1 → 0, fully closed at the cut
const TRANSITIONS = {
  none: { dur: 0 },
  wipe: {                                                 // a thin bar of light sweeps across
    dur: 0.7,
    over(k) {
      const x = E.io(k) * (W + 240) - 120, g = ctx.createLinearGradient(x - 120, 0, x + 120, 0);
      g.addColorStop(0, rgba(COL.accent, 0)); g.addColorStop(0.5, rgba(COL.accent, 0.35)); g.addColorStop(1, rgba(COL.accent, 0));
      ctx.fillStyle = g; ctx.fillRect(x - 120, 0, 240, H);
      ctx.fillStyle = COL.accent; ctx.fillRect(x - 2, 0, 4, H);
    },
  },
  curtain: {                                              // a slanted panel crosses the frame and hides the cut
    dur: 0.9,
    over(k) {
      const w = W + 560, x = lerp(-w - 160, W + 160, E.io(k)), sk = 130;
      const shape = (x0, x1) => { ctx.beginPath(); ctx.moveTo(x0 + sk, 0); ctx.lineTo(x1 + sk, 0); ctx.lineTo(x1 - sk, H); ctx.lineTo(x0 - sk, H); ctx.closePath(); ctx.fill(); };
      ctx.fillStyle = coverCol(); shape(x, x + w);
      ctx.fillStyle = COL.accent; shape(x + w - 14, x + w); shape(x, x + 14);
      ctx.fillStyle = COL.accent2; shape(x + w + 26, x + w + 34);
    },
  },
  iris: {                                                 // a circle closes on the centre, then opens on the next scene
    dur: 0.9,
    over(k) {
      const R = Math.hypot(W, H) / 2 * Math.pow(1 - closed(k), 1.5);
      ctx.fillStyle = coverCol(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, R, 0, Math.PI * 2, true); ctx.fill('evenodd');
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(W / 2, H / 2, R + 3, 0, Math.PI * 2); ctx.stroke();
    },
  },
  blinds: {                                               // vertical slats close one after another
    dur: 0.9,
    over(k) {
      const n = 12, sw = W / n, c = closed(k);
      for (let i = 0; i < n; i++) {
        const f = 1 + 1.5 * (k < 0.5 ? 1 - i / (n - 1) : i / (n - 1)), w = sw * E.sm(clamp(c * f)) + 1;
        ctx.fillStyle = i % 2 ? coverCol() : mix(COL.bg, COL.accent, 0.14); ctx.fillRect(i * sw + (sw - w) / 2, 0, w, H);
      }
    },
  },
  dots: {                                                 // a grid of dots swells until it covers the frame
    dur: 1.0,
    over(k) {
      const cell = 120, c = closed(k);
      ctx.fillStyle = coverCol();
      for (let y = 0; y <= H + cell; y += cell) for (let x = 0; x <= W + cell; x += cell) {
        const d = (x / W + y / H) / 2, f = 1 + 1.6 * (k < 0.5 ? 1 - d : d);
        ell(x, y, cell * 0.76 * E.sm(clamp(c * f)), cell * 0.76 * E.sm(clamp(c * f)));
      }
    },
  },
  shutter: {                                              // two halves meet in the middle like a clapper
    dur: 0.8,
    over(k) {
      const h = (H / 2 + 4) * E.out(clamp(closed(k) * 1.25));
      ctx.fillStyle = coverCol(); ctx.fillRect(0, 0, W, h); ctx.fillRect(0, H - h, W, h);
      ctx.fillStyle = COL.accent; ctx.fillRect(0, h - 5, W, 5); ctx.fillRect(0, H - h, W, 5);
    },
  },
  flash: {                                                // a burst of the accent colour
    dur: 0.6,
    over(k) {
      const a = Math.pow(Math.sin(Math.PI * k), 2), g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, 1200);
      g.addColorStop(0, rgba('#ffffff', 0.95 * a)); g.addColorStop(0.35, rgba(COL.accent, 0.8 * a)); g.addColorStop(1, rgba(COL.accent, 0.35 * a));
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    },
  },
  zoom: {                                                 // the old scene rushes at the camera, the new one settles back
    dur: 0.6,
    xf(k) { const s = k < 0.5 ? 1 + 0.22 * E.in(k * 2) : 0.86 + 0.14 * E.out5(k * 2 - 1); ctx.translate(W / 2, H / 2); ctx.scale(s, s); ctx.translate(-W / 2, -H / 2); },
  },
  push: {                                                 // the old scene slides out left, the new one arrives from the right
    dur: 0.6,
    xf(k) { ctx.translate(k < 0.5 ? -320 * E.in(k * 2) : 320 * (1 - E.out5(k * 2 - 1)), 0); },
  },
};
// the transition in force at time t, if any: [definition, k]
function transitionAt(t) {
  for (const s of TL.scenes) {
    if (!s.idx) continue;
    const tr = TRANSITIONS[s.transition || 'wipe'] || TRANSITIONS.wipe, d = t - s.t0;
    if (tr.dur && Math.abs(d) < tr.dur / 2) return [tr, 0.5 + d / tr.dur];
  }
  return null;
}

// =====================================================================================
// Openings: title styles
// =====================================================================================
const TITLE = { center: TEMPLATES.title };
function titleBackdrop(S, fallback) {
  const p = S.props;
  if (p.image && ASSETS[p.image]) return;                  // the photo backdrop was already drawn
  motif(S, p.motif || fallback);
  if (p.draw) { ctx.save(); ctx.globalAlpha *= 0.4; vis(p.draw, { x: 0, y: 0, w: W, h: PORTRAIT ? 1340 : 930 }, S, E.out(prog(S.u, 0, 1.2))); ctx.restore(); }
}
const subTime = S => (S.cues.length > 1 ? S.beat(1) : S.t0 + 1.8);

// search: the question is typed into a search box; the sub line arrives as the first "result"
TITLE.search = S => {
  const p = S.props, q = String(p.title || '').replace(/\n/g, ''), n = segLen(rich(q));
  titleBackdrop(S, 'grid');
  const bw = 1480, r = { x: (W - bw) / 2, y: 392, w: bw, h: 132 }, a = E.back(prog(S.u, 0.1, 0.6));
  const typeDur = clamp((S.cues[0] ? S.cues[0].dur : 3) * 0.55, 1.2, 2.8), tk = prog(S.u, 0.55, 0.55 + typeDur), typed = Math.floor(tk * n + 1e-6);
  const done = E.out(prog(S.u, 0.6 + typeDur, 1.0 + typeDur));
  if (p.kicker) pill(p.kicker, W / 2, 316, { size: 28, weight: 700, border: COL.accent, color: COL.accent, bg: rgba(COL.accent, 0.1), align: 'center', h: 56, padX: 28, ls: 2, alpha: E.out(prog(S.u, 0.2, 0.7)) });
  ctx.save(); ctx.translate(W / 2, r.y + r.h / 2); ctx.scale(0.9 + 0.1 * a, 0.9 + 0.1 * a); ctx.translate(-W / 2, -(r.y + r.h / 2)); ctx.globalAlpha *= clamp(a * 2);
  if (done > 0) { ctx.shadowColor = rgba(COL.accent, 0.5 * done); ctx.shadowBlur = 40; }
  fillR(r, COL.panel, 66); ctx.shadowColor = 'transparent';
  strokeR(r, done > 0 ? COL.accent : COL.faint, 3 + done * 2, 66);
  ctx.strokeStyle = COL.accent; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(r.x + 80, r.y + 60, 22, 0, 7); ctx.moveTo(r.x + 97, r.y + 77); ctx.lineTo(r.x + 114, r.y + 94); ctx.stroke();
  const size = fitSize(q, bw - 270, 62, { weight: 700 });
  const xe = segs(rich(q), r.x + 148, r.y + r.h / 2 + size * 0.36, { size, weight: 700 }, typed);
  if (tk < 1 || Math.floor(S.t * 2.2) % 2 === 0) fillR({ x: xe + 8, y: r.y + 36, w: 5, h: 60 }, COL.accent, 2);
  ctx.restore();
  const st = Math.max(subTime(S), S.t0 + 0.7 + typeDur);
  for (let i = 0; i < 3; i++) {                           // skeleton "results"; the first resolves into the sub line
    const k = E.out(prog(S.u, 0.75 + typeDur + i * 0.12, 1.25 + typeDur + i * 0.12)); if (k <= 0) continue;
    const row = { x: r.x + 44, y: 580 + i * 92, w: bw - 88 }, sk = i === 0 && p.sub ? E.out(S.p(st, 0.5)) : 0;
    ctx.save(); ctx.translate(0, (1 - k) * 20);
    ctx.globalAlpha *= k * (1 - sk) * (i === 0 ? 0.9 : 0.55);
    const sh = 0.75 + 0.25 * Math.sin(S.t * 3 - i);
    fillR({ x: row.x, y: row.y + 10, w: row.w * (0.6 - i * 0.13), h: 20 }, COL.faint, 10, sh); fillR({ x: row.x, y: row.y + 44, w: row.w * (0.38 - i * 0.07), h: 14 }, COL.line, 7);
    ctx.restore();
    if (sk > 0) { ctx.save(); ctx.globalAlpha *= sk; fillR({ x: row.x, y: row.y + 4, w: 8, h: 52 }, COL.accent, 4); segs(rich(p.sub), row.x + 34, row.y + 46, { size: fitSize(p.sub, row.w - 60, 46, { weight: 700 }), weight: 700 }); ctx.restore(); }
  }
};

// kinetic: huge left-aligned type, each chunk slams in; emphasised chunks get a solid highlight block
TITLE.kinetic = S => {
  const p = S.props, lines = String(p.title || '').split('\n');
  titleBackdrop(S, 'lines');
  const size = Math.min(...lines.map(l => fitSize(l, 1540, lines.length > 1 ? 178 : 200, { weight: 900 })));
  const lh = size * 1.24, y0 = 590 - (lines.length - 1) * lh / 2, x0 = 180;
  fillR({ x: 112, y: y0 - size * 0.95, w: 16, h: ((lines.length - 1) * lh + size * 1.14) * E.out5(prog(S.u, 0.1, 0.8)) }, COL.accent, 8);
  if (p.kicker) txt(p.kicker, x0, y0 - size - 44, { size: 30, weight: 800, color: COL.accent, ls: 4, alpha: E.out(prog(S.u, 0.15, 0.7)) });
  let n = 0;
  lines.forEach((ln, li) => {
    let x = x0;
    for (const [s, c] of rich(ln)) {
      const hi = c === COL.accent, w = tw(s, { size, weight: 900 }), t0 = 0.3 + n++ * 0.3, a = prog(S.u, t0, t0 + 0.32), e = E.out5(a), y = y0 + li * lh;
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
  if (p.sub) { const a = E.out(S.p(subTime(S), 0.6)); segs(rich(p.sub, COL.dim), x0 + (1 - a) * -30, y0 + (lines.length - 1) * lh + 104, { size: fitSize(p.sub, 1500, 44, { weight: 500 }), weight: 500, alpha: a }); }
};

// split: the question on the left, the phenomenon itself in a frame on the right (a VIS, a photo / clip, or a big "?")
TITLE.split = S => {
  const p = S.props, lines = String(p.title || '').split('\n');
  motif(S, p.motif || 'bokeh', 0.8);
  const fr = { x: 1010, y: 196, w: 800, h: 650 }, a = E.out5(prog(S.u, 0.15, 1.0));
  ctx.save(); ctx.globalAlpha *= clamp(a * 1.4); ctx.translate((1 - a) * 90, 0);
  fillR(fr, COL.panel, 26);
  let shown = false;
  if (p.image && ASSETS[p.image]) { shown = !!media(p.image, fr, S, { rad: 26 }); credit(p.image, fr.x + fr.w - 16, fr.y + fr.h - 16, { size: 16 }); }
  else if (p.draw) shown = vis(p.draw, fr, S, E.out(prog(S.u, 0.3, 1.4)));
  if (!shown) {
    for (let i = 0; i < 3; i++) { const k = (S.t * 0.25 + i / 3) % 1; ctx.strokeStyle = rgba(COL.accent, 0.4 * (1 - k)); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fr.x + fr.w / 2, fr.y + fr.h / 2, 120 + k * 260, 0, 7); ctx.stroke(); }
    ctx.save(); ctx.translate(fr.x + fr.w / 2, fr.y + fr.h / 2 + 10); ctx.rotate(Math.sin(S.t * 1.1) * 0.08); txt('?', 0, 0, { size: 460, fam: F.disp, weight: 900, color: COL.accent, align: 'center', base: 'middle' }); ctx.restore();
  }
  strokeR(fr, COL.accent, 3, 26);
  ctx.restore();
  const size = Math.min(...lines.map(l => fitSize(l, 830, 116, { weight: 900, fam: F.serif }))), lh = size * 1.3, y0 = 540 - (lines.length - 1) * lh / 2;
  if (p.kicker) pill(p.kicker, 110, y0 - size - 54, { size: 26, weight: 700, border: COL.accent, color: COL.accent, bg: rgba(COL.accent, 0.1), h: 52, padX: 24, ls: 2, alpha: E.out(prog(S.u, 0.15, 0.7)) });
  lines.forEach((ln, i) => {
    const k = E.out5(prog(S.u, 0.35 + i * 0.4, 1.1 + i * 0.4));
    ctx.save(); ctx.globalAlpha *= clamp(k * 1.5); ctx.translate((1 - k) * -50, 0);
    segs(rich(ln), 110, y0 + i * lh, { size, weight: 900, fam: F.serif });
    ctx.restore();
  });
  if (p.sub) { const k = E.out(S.p(subTime(S), 0.6)); ctx.save(); ctx.globalAlpha *= k; line(110, y0 + (lines.length - 1) * lh + 52, 230, y0 + (lines.length - 1) * lh + 52, COL.accent, 4); para(p.sub, 110, y0 + (lines.length - 1) * lh + 118, 830, { size: 38, color: COL.dim, lh: 56 }); ctx.restore(); }
};

// cold: no title card first. The film opens on the hero scene's best moment, already in motion; a couple of seconds in the
// picture dims and the title lands on top of it, while the preview keeps playing behind.
// props: hero (name of a hero scene; default the first one), from (seconds into that scene; default 55% of the way in),
//        speed (default 1), hold (seconds of pure preview before the title lands), moment (a HERO function to play instead:
//        the moment in the viewer's life — see momentOf). The title stays away when the guess card is about to cover it.
// A film may bring a "moment": HERO.<name>, a drawing of the instant in the viewer's own life that the film is about — not one
// of its scenes, and no diagram. The cold open plays it instead of an excerpt of a hero scene (title props "moment"), and the
// statement can close on it again (statement props "moment"). It is called with the context of the scene that shows it:
// S.u runs from 0, S.moment is 'open' or 'close' (so the second time it can show what the viewer now understands).
const momentOf = p => (p.moment && typeof HERO[p.moment] === 'function' ? HERO[p.moment] : null);
function playMoment(S, fn, phase, zoom = 1) {
  const was = G.counting, depth = G.depth; G.counting = false;         // a moment's labels are not the scene's text
  ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -H / 2);
  try { fn(Object.assign({}, S, { moment: phase })); } catch (e) { G.errors.moment = String(e && e.stack || e).slice(0, 400); while (G.depth > depth + 1) ctx.restore(); }
  ctx.restore(); G.counting = was;
}
// when the guess card (engine/interact.js) opens inside the title scene, the title would only flash before the card covers it:
// seconds from the scene's start to the card, or Infinity
const coldGate = S => { const g = (TL.interact || {}).guess; return g && g.t0 >= S.t0 && g.t0 < S.t1 ? g.t0 - S.t0 : Infinity; };
const coldHold = (p, dur) => clamp(p.hold ?? Math.min(dur * 0.42, 3.2), 1.4, Math.max(1.4, dur - 2.6));
TITLE.cold = S => {
  const p = S.props, mo = momentOf(p), hs = TL.scenes.find(s => s.type === 'hero' && !s.props.useFallback && (!p.hero || s.props.name === p.hero));
  if (!mo && (!hs || !HERO[hs.props.name])) return TITLE.kinetic(S);  // nothing to preview (the hero scene fell back): a plain opening
  const hold = coldHold(p, S.dur), k = p.showTitle === false || coldGate(S) - hold < 1.6 ? 0 : E.out5(prog(S.u, hold, hold + 0.6)), speed = p.speed || 1;
  if (mo) playMoment(S, mo, 'open', 1 + 0.06 * k);
  else {
    const hd = hs.t1 - hs.t0, tt = hs.t0 + clamp(p.from ?? hd * 0.55, 0, Math.max(0, hd - S.dur * speed - 0.4)) + S.u * speed, now = G.t;
    G.counting = false; G.t = tt;                                     // the preview's labels are not this scene's text
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(1 + 0.06 * k, 1 + 0.06 * k); ctx.translate(-W / 2, -H / 2);
    TEMPLATES.hero(sceneContext(hs, tt));
    ctx.restore();
    G.t = now; G.counting = true;
  }
  if (k <= 0) return;
  ctx.fillStyle = rgba(COL.bg, 0.82 * k); ctx.fillRect(0, 0, W, H);
  const lines = String(p.title || '').split('\n');
  const size = Math.min(...lines.map(l => fitSize(l, 1560, lines.length > 1 ? 156 : 180, { weight: 900 })));
  const lh = size * 1.26, y0 = 560 - (lines.length - 1) * lh / 2, yb = y0 + (lines.length - 1) * lh + 54;
  if (p.kicker) pill(p.kicker, W / 2, y0 - size - 56, { size: 28, weight: 700, border: COL.accent, color: COL.accent, bg: rgba(COL.accent, 0.1), align: 'center', h: 56, padX: 28, ls: 2, alpha: k });
  lines.forEach((ln, i) => {
    const a = prog(S.u, hold + 0.08 + i * 0.22, hold + 0.52 + i * 0.22), e = E.out5(a), y = y0 + i * lh;
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(a * 3);
    ctx.translate(W / 2, y - size * 0.36); ctx.scale(1 + (1 - e) * 0.5, 1 + (1 - e) * 0.5); ctx.translate(-W / 2, -(y - size * 0.36));
    ctx.shadowColor = shade(0.55); ctx.shadowBlur = 28;
    segsA(rich(ln), W / 2, y, { size, weight: 900, align: 'center' });
    ctx.restore();
  });
  const bk = E.out5(prog(S.u, hold + 0.35, hold + 0.95));
  fillR({ x: W / 2 - 180 * bk, y: yb, w: 360 * bk, h: 8 }, COL.accent, 4);
  if (p.sub) segsA(rich(p.sub, COL.dim), W / 2, yb + 84, { size: fitSize(p.sub, 1500, 44, { weight: 500 }), weight: 500, align: 'center', alpha: E.out(S.p(Math.max(subTime(S), S.t0 + hold + 0.9), 0.6)) });
};

TEMPLATES.title = S => {
  const p = S.props, style = TITLE[p.style] ? p.style : 'center';
  if (p.image && ASSETS[p.image] && style !== 'split' && style !== 'cold') {   // a photo or clip as the full-bleed backdrop
    media(p.image, { x: 0, y: 0, w: W, h: H }, S, { zoom: [1.04, 1.16] });
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, veil(0.78)); g.addColorStop(0.5, veil(0.5)); g.addColorStop(1, veil(0.92));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    credit(p.image, W - 48, PORTRAIT ? 1322 : 884);
  }
  TITLE[style](S);
};

// =====================================================================================
// Endings: outro styles (every one closes on the shared end card)
// =====================================================================================
const OUTRO = { list: TEMPLATES.outro };

// recap: the film's key pictures replayed as 2-3 small panels. props: heading, items: [{ draw | image | icon, label }]
OUTRO.recap = S => {
  const p = S.props, items = (p.items || []).slice(0, 3), n = Math.max(1, items.length);
  motif(S, p.motif || 'wave', 0.6);
  heading(S, p.heading || '三格回顾');
  const gap = 36, cw = (1700 - gap * (n - 1)) / n, top = 250, ch = 440;
  items.forEach((it, i) => {
    const tm = S.t0 + 0.4 + i * Math.min(1.1, (S.dur - 3.4) / n), a = E.out5(S.p(tm, 0.7)); if (a <= 0) return;
    const r = { x: 110 + i * (cw + gap), y: top + (1 - a) * 50, w: cw, h: ch }, vr = { x: r.x + 14, y: r.y + 14, w: r.w - 28, h: ch - 108 };
    ctx.save(); ctx.globalAlpha *= clamp(a * 1.6);
    card(r);
    if (it.image && ASSETS[it.image]) { media(it.image, vr, S, { rad: 10 }); credit(it.image, vr.x + vr.w - 8, vr.y + vr.h - 8, { size: 14 }); }
    else if (!(it.draw && vis(it.draw, vr, S, E.out(S.p(tm + 0.1, 0.8))))) icon(it.icon || String(i + 1), r.x + r.w / 2, vr.y + vr.h / 2, 180);
    txt(String(i + 1).padStart(2, '0'), r.x + 28, r.y + ch - 36, { size: 28, fam: F.mono, weight: 800, color: COL.accent });
    segs(rich(it.label || ''), r.x + 84, r.y + ch - 34, { size: fitSize(it.label || '', r.w - 116, 38, { weight: 800 }), weight: 800 });
    ctx.restore();
  });
  endCard(S);
};

// quiz: leave the audience a question to answer in the comments. props: takeaway (shown until the last cue), heading, question, options: [2-3 strings]
OUTRO.quiz = S => {
  const p = S.props, opts = (p.options || []).slice(0, 3), n = Math.max(1, opts.length);
  motif(S, p.motif || 'rings', 0.6);
  // with a takeaway and 2+ cues, the takeaway holds the screen until the last cue, then the question takes over
  const first = p.takeaway && S.cues.length > 1, q0 = first ? S.beat(S.cues.length - 1) - S.t0 : 0, u = S.u - q0;
  if (first && u < 0.4) {
    const k = E.out5(prog(S.u, 0.3, 1.1)) * (1 - prog(u, -0.1, 0.3));
    let size = 100, lines;
    for (const z of [100, 88, 76, 66]) { size = z; lines = wrapSegs(rich(p.takeaway), 1560, { size: z, weight: 900, fam: F.serif }); if (lines.length <= 2) break; }
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(0, (1 - E.out5(prog(S.u, 0.3, 1.1))) * 40);
    lines.forEach((ln, i) => segsA(ln, W / 2, 470 - (lines.length - 1) * size * 0.68 + i * size * 1.36, { size, weight: 900, fam: F.serif, align: 'center' }));
    ctx.restore();
  }
  if (u < 0) return endCard(S);
  const hk = E.out(prog(u, 0.05, 0.6));
  ctx.save(); ctx.globalAlpha *= hk; ctx.translate((1 - hk) * -30, 0);
  fillR({ x: 110, y: 148, w: 10, h: 62 }, COL.accent, 5); segs(rich(p.heading || '留一个问题给你'), 144, 200, { size: 58, weight: 800 });
  ctx.restore();
  pill('评论区见', 1810, 180, { size: 26, weight: 800, bg: COL.accent, color: COL.bg, align: 'right', h: 50, rad: 10, alpha: E.out(prog(u, 0.6, 1.1)) * (0.75 + 0.25 * Math.sin(S.t * 4)) });
  const qa = E.out5(prog(u, 0.3, 1.0)), lines = wrapSegs(rich(p.question || ''), 1620, { size: 60, weight: 800, fam: F.serif }).slice(0, 2);
  lines.forEach((ln, i) => segsA(ln, W / 2, 322 + i * 84 + (1 - qa) * 30, { size: 60, weight: 800, fam: F.serif, align: 'center', alpha: qa }));
  const top = 322 + lines.length * 84 - 24, gap = 32, cw = Math.min(540, (1560 - gap * (n - 1)) / n), ch = Math.min(230, 700 - top), x0 = W / 2 - (n * cw + (n - 1) * gap) / 2;
  const start = S.t0 + q0 + 1.0, pick = Math.floor(Math.max(0, S.t - start - n * 0.35) / 0.7) % n;
  opts.forEach((s, i) => {
    const a = E.back(S.p(start + i * 0.35, 0.5)); if (a <= 0) return;
    const r = { x: x0 + i * (cw + gap), y: top, w: cw, h: ch }, on = S.t > start + n * 0.35 && i === pick;
    ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(a, a); ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2));
    card(r, { border: on ? COL.accent : COL.line, lw: on ? 4 : 2, bg: on ? mix(COL.panel, COL.accent, 0.1) : COL.panel });
    ctx.fillStyle = on ? COL.accent : COL.faint; ell(r.x + 58, r.y + 58, 32, 32);
    txt('ABC'[i], r.x + 58, r.y + 60, { size: 34, fam: F.disp, weight: 900, color: COL.bg, align: 'center', base: 'middle' });
    para(s, r.x + r.w / 2, r.y + ch / 2 + 40, r.w - 60, { size: 40, weight: 700, align: 'center', lh: 54 });
    ctx.restore();
  });
  endCard(S);
};

// qa: the film's question, then the answer in one line. props: answer (*强调*), draw (dim backdrop)
OUTRO.qa = S => {
  const p = S.props, M = TL.meta;
  motif(S, p.motif || 'particles', 0.6);
  if (p.draw) { ctx.save(); ctx.globalAlpha *= 0.22; vis(p.draw, { x: 0, y: 110, w: W, h: 600 }, S, E.out(prog(S.u, 0, 1.2))); ctx.restore(); }
  const qk = E.out5(prog(S.u, 0.15, 0.8)), ak = E.out5(prog(S.u, 1.0, 1.9)), q = M.title || '';
  const qs = fitSize(q, 1400, 52, { weight: 700, fam: F.serif }), qw = tw(q, { size: qs, weight: 700, fam: F.serif });
  ctx.save(); ctx.globalAlpha *= qk; ctx.translate(0, (1 - qk) * 24);
  ctx.fillStyle = COL.faint; ell(W / 2 - qw / 2 - 56, 286, 30, 30); txt('Q', W / 2 - qw / 2 - 56, 288, { size: 32, fam: F.disp, weight: 900, color: COL.bg, align: 'center', base: 'middle' });
  txt(q, W / 2 - qw / 2, 304, { size: qs, weight: 700, fam: F.serif, color: COL.dim });
  ctx.restore();
  let size = 100, lines;
  for (const s of [100, 88, 76, 66]) { size = s; lines = wrapSegs(rich(p.answer || ''), 1560, { size: s, weight: 900, fam: F.serif }); if (lines.length <= 2) break; }
  const lh = size * 1.36, y0 = 520 - (lines.length - 1) * lh / 2 + size * 0.3;
  line(W / 2, 340, W / 2, 340 + 56 * E.out(prog(S.u, 0.7, 1.2)), COL.accent, 4);
  lines.forEach((ln, i) => { const k = E.out5(prog(S.u, 1.0 + i * 0.35, 1.8 + i * 0.35)); ctx.save(); ctx.globalAlpha *= clamp(k * 1.5); ctx.translate(0, (1 - k) * 40); segsA(ln, W / 2, y0 + i * lh, { size, weight: 900, fam: F.serif, align: 'center' }); ctx.restore(); });
  line(W / 2 - 220 * ak, y0 + (lines.length - 1) * lh + 44, W / 2 + 220 * ak, y0 + (lines.length - 1) * lh + 44, COL.accent, 6, ak);
  endCard(S);
};
TEMPLATES.outro = S => (OUTRO[S.props.style] || OUTRO.list)(S);

// =====================================================================================
// photo: real pictures and footage (openly licensed, fetched by tools/assets.mjs), with labels pinned to them
// props: src (asset key) | items: [{ src, caption, at }] (2-3 side by side), layout (full | framed), heading, caption,
//        zoom: [from, to], focus: [fx, fy], focusTo, speed (clips), notes: [{ x, y (0..1000 on the picture), text, at }]
// =====================================================================================
function photoNotes(S, notes, b, r) {
  (notes || []).slice(0, 4).forEach((nt, i) => {
    const k = E.back(S.p(S.at(i, notes.length, nt), 0.5)); if (k <= 0 || !b) return;
    const x = b.x + nt.x / 1000 * b.w, y = b.y + nt.y / 1000 * b.h;
    if (x < r.x + 30 || x > r.x + r.w - 30 || y < r.y + 30 || y > r.y + r.h - 30) { G.errors['photo:note:' + nt.text] = 'this note points outside the visible part of the picture: move x / y, or change focus / zoom'; return; }
    const dir = x > r.x + r.w * (PORTRAIT ? 0.5 : 0.68) ? -1 : 1, up = y < r.y + 190 ? -1 : 1;
    const lx = x + dir * 96, ly = y - up * 78, pulse = (S.t * 0.9 + i * 0.3) % 1;
    ctx.save(); ctx.globalAlpha *= clamp(k);
    ctx.strokeStyle = rgba(COL.accent, 0.7 * (1 - pulse)); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 20 + pulse * 30, 0, 7); ctx.stroke();
    ctx.strokeStyle = COL.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 20 * k, 0, 7); ctx.stroke();
    line(x + dir * 15, y - up * 13, lx, ly, COL.ink, 3);
    pill(nt.text, lx, ly, { size: 30, weight: 800, bg: COL.ink, color: COL.bg, align: dir > 0 ? 'left' : 'right', h: 56, rad: 10 });
    ctx.restore();
  });
}
TEMPLATES.photo = S => {
  const p = S.props;
  if (p.items) {
    const items = p.items.slice(0, 3), n = items.length, gap = PORTRAIT ? 24 : 32;
    motif(S, p.motif || 'bokeh', 0.6);
    const hy = heading(S, p.heading), top = PORTRAIT ? (p.heading ? hy : 260) : p.heading ? 250 : 160;
    // landscape: side by side; portrait: stacked
    const cw = PORTRAIT ? SAFE.w : (1700 - gap * (n - 1)) / n, ch = PORTRAIT ? (1320 - top - gap * (n - 1)) / n : 860 - top;
    items.forEach((it, i) => {                              // every picture is there from the start, dimmed; each lights up at its beat
      const a = E.out5(prog(S.u, 0.1 + i * 0.15, 0.9 + i * 0.15)), on = E.out(S.p(S.at(i, n, it), 0.5)); if (a <= 0) return;
      const r = PORTRAIT ? { x: SAFE.x, y: top + i * (ch + gap) + (1 - a) * 50, w: cw, h: ch } : { x: 110 + i * (cw + gap), y: top + (1 - a) * 50, w: cw, h: ch };
      ctx.save(); ctx.globalAlpha *= clamp(a * 1.6);
      media(it.src, r, S, { rad: 20, zoom: it.zoom, focus: it.focus, tint: veil(0.55 * (1 - on)) }); strokeR(r, rgba(COL.accent, 0.25 + 0.6 * on), 2 + 2 * on, 20);
      if (it.caption && on > 0) { ctx.save(); ctx.translate(r.x + 20, r.y + 46); ctx.scale(0.7 + 0.3 * E.back(on), 0.7 + 0.3 * E.back(on)); pill(it.caption, 0, 0, { size: 30, weight: 800, bg: COL.accent, color: COL.bg, h: 56, rad: 10, alpha: clamp(on * 2) }); ctx.restore(); }
      credit(it.src, r.x + r.w - 12, r.y + r.h - 12, { size: 15 });
      ctx.restore();
    });
    return;
  }
  const full = (p.layout || 'full') === 'full', a = E.out5(prog(S.u, 0.05, 0.9));
  let r = full ? { x: 0, y: 0, w: W, h: H } : { x: 210, y: p.heading ? 240 : 150, w: 1500, h: p.heading ? 620 : 710 };
  ctx.save();
  if (!full) {
    motif(S, p.motif || 'bokeh', 0.6);
    const hy = heading(S, p.heading);
    if (PORTRAIT) {       // the frame takes the picture's own shape (a landscape photo is not cropped to a tall slot)
      const top = p.heading ? hy : 260, a = ASSETS[p.src], fh = clamp(a && a.w ? SAFE.w * a.h / a.w : 700, 480, 1320 - top);
      r = { x: SAFE.x, y: top + (1320 - top - fh) * 0.35, w: SAFE.w, h: fh };
    }
    ctx.globalAlpha *= clamp(a * 1.5); ctx.translate(0, (1 - a) * 40);
    ctx.shadowColor = COL.dark ? 'rgba(0,0,0,0.6)' : 'rgba(40,30,10,0.3)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; fillR(r, COL.panel, 22); ctx.shadowColor = 'transparent';
  }
  const b = media(p.src, r, S, { rad: full ? 0 : 22, zoom: p.zoom, focus: p.focus, focusTo: p.focusTo, speed: p.speed, fit: p.fit });
  const back = full ? photoPalette() : () => {};
  if (full) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, veil(0.7)); g.addColorStop(0.2, veil(0)); g.addColorStop(PORTRAIT ? 0.55 : 0.68, veil(0)); g.addColorStop(PORTRAIT ? 0.8 : 1, veil(0.85));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    heading(S, p.heading);
  } else strokeR(r, rgba(COL.accent, 0.6), 2, 22);
  photoNotes(S, p.notes, b, r);
  if (p.caption) {
    const k = E.out5(prog(S.u, 0.5, 1.2));
    ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * -40, 0);
    if (full && PORTRAIT) { fillR({ x: SAFE.x, y: 1206, w: 10, h: 64 }, COL.accent, 5); segs(rich(p.caption), SAFE.x + 34, 1258, { size: fitSize(p.caption, 880, 56, { weight: 900 }), weight: 900 }); }
    else if (full) { fillR({ x: 110, y: 792, w: 10, h: 64 }, COL.accent, 5); segs(rich(p.caption), 144, 844, { size: fitSize(p.caption, 1200, 58, { weight: 900 }), weight: 900 }); }
    else pill(plain(p.caption), r.x + 24, r.y + r.h - 50, { size: 32, weight: 800, bg: veil(0.78), color: COL.ink, h: 60, rad: 10 });
    ctx.restore();
  }
  credit(p.src, r.x + r.w - (full ? (PORTRAIT ? SAFE.x : 48) : 16), full && PORTRAIT ? 1320 : r.y + r.h - (full ? 196 : 16));
  ctx.restore();
  back();
};
