'use strict';
// Frame composer: backdrop -> active scene (template or hero) -> transition -> look's texture -> HUD -> subtitles -> look's finish.
// (the backdrop and the two look passes are in looks.js)

applyTheme(TL.meta.theme);
G.errors = G.errors || {}; G.depth = 0;
// track save/restore depth so a hero scene that throws mid-draw can be unwound safely
{
  const save = ctx.save.bind(ctx), restore = ctx.restore.bind(ctx);
  ctx.save = () => { G.depth++; save(); };
  ctx.restore = () => { if (G.depth > 0) { G.depth--; restore(); } };
}

const SUB = bx([900, 120, 968, 880]);
const SUB_P = { y: 1420, w: 880 };       // portrait: up to two lines centred on this height

function sceneContext(sc, t) {
  const cues = sc.cues.map(id => TL.cues[id]), last = cues.length - 1;
  const S = {
    t, u: t - sc.t0, dur: sc.t1 - sc.t0, t0: sc.t0, t1: sc.t1, idx: sc.idx, type: sc.type, props: sc.props || {}, cues,
    beat: i => cues[clamp(i, 0, last)].t0,                                         // when cue i starts (global seconds)
    B: (i, dur = 0.5, delay = 0) => clamp((t - cues[clamp(i, 0, last)].t0 - delay) / dur),   // 0..1 progress since cue i started
    F: (i, f, dur = 0.5) => { const c = cues[clamp(i, 0, last)]; return clamp((t - c.t0 - c.dur * f) / dur); },   // ...since fraction f of cue i
    p: (time, dur = 0.5) => clamp((t - time) / dur),                               // 0..1 progress since an absolute time
    // ...since `word` starts being spoken in cue i (nth: which occurrence of it). The time comes from tools/listen.py when it has
    // heard this clip, else from where the word sits in the line. A word that is not in the line's `say` is reported by --check.
    W: (i, word, dur = 0.5, nth = 0) => {
      const c = cues[clamp(i, 0, last)], say = c.say || ''; let k = -1;
      for (let n = 0; n <= nth; n++) { k = say.indexOf(word, k + 1); if (k < 0) break; }
      if (k < 0) { G.errors[`S.W:scene ${sc.idx} cue ${i}`] = `"${word}" is not in that line's say ("${say}")`; return 0; }
      return clamp((t - c.t0 - (c.ct && c.ct.length === say.length ? c.ct[k] : c.dur * k / Math.max(1, say.length))) / dur);
    },
    // when item i of n should appear: its own `at` (cue index or [cue, fraction]), else one item per cue, else evenly spread
    at(i, n, item) {
      const a = item && item.at;
      if (Array.isArray(a)) { const c = cues[clamp(a[0], 0, last)]; return c.t0 + c.dur * a[1]; }
      if (typeof a === 'number') return S.beat(a);
      if (cues.length >= n + 1) return S.beat(i + 1);
      if (cues.length === n) return i === 0 ? sc.t0 + 0.6 : S.beat(i);
      return sc.t0 + 0.7 + i * Math.max(0.5, (S.dur - 2) / n);
    },
  };
  return S;
}

function hud(t, sc) {
  if (FX.hud) return FX.hud(t, sc);
  const M = TL.meta, a = prog(t, 0.4, 1.2) * 0.95;
  ctx.save(); ctx.globalAlpha = a;
  // portrait: below the platform's own top bar, on the content column's edges
  const x = PORTRAIT ? SAFE.x : 48, y = PORTRAIT ? 204 : 56, k = PORTRAIT ? 1.2 : 1;
  txt(M.series || '', x, y, { size: 24 * k, weight: 900, fam: F.serif, color: COL.accent });
  if (M.tag) txt(M.tag, W - x, y - 1, { size: 20 * k, weight: 700, color: COL.dim, align: 'right', ls: 2 });
  ctx.restore();
  ctx.fillStyle = COL.line; ctx.fillRect(0, H - 4, W, 4);
  ctx.fillStyle = COL.accent; ctx.globalAlpha = 0.85; ctx.fillRect(0, H - 4, W * t / TL.total, 4); ctx.globalAlpha = 1;
  for (const s of TL.scenes) if (s.idx) { ctx.fillStyle = COL.bg; ctx.fillRect(W * s.t0 / TL.total - 1, H - 4, 3, 4); }
}

function subtitles(t) {
  for (const c of Object.values(TL.cues)) {
    const end = c.t1 - 0.1;
    if (t < c.t0 - 0.06 || t > end + 0.12) continue;
    const a = prog(t, c.t0 - 0.06, c.t0 + 0.1) * (1 - prog(t, end - 0.02, end + 0.12));
    ctx.save(); ctx.globalAlpha = a;
    if (PORTRAIT) {          // larger type, wrapped into two even lines
      const L = fitLines(plain(c.sub), SUB_P.w, [50, 46, 42], 2, { weight: 500, color: FX.sub[1] || COL.ink }), lh = L.size * 1.34, n = L.lines.length;
      const bw = Math.max(...L.lines.map(l => segsW(l, { size: L.size, weight: 500 }))) + 60, bh = n * lh + 26, top = SUB_P.y - bh / 2;
      if (FX.sub[0]) fillR({ x: W / 2 - bw / 2, y: top, w: bw, h: bh }, FX.sub[0], FX.sub[2]);
      const so = FX.sub[0] ? { size: L.size, weight: 500, align: 'center' } : { size: L.size, weight: 700, align: 'center', outline: COL.bg, outlineW: 16 };
      L.lines.forEach((ln, i) => segsA(ln, W / 2, top + 13 + (i + 0.5) * lh + L.size * 0.36, so));
      ctx.restore(); continue;
    }
    const size = fitSize(c.sub, 1640, 40, { weight: 500 }), w = tw(c.sub, { size, weight: 500 }) + 64;
    if (FX.sub[0]) fillR({ x: W / 2 - w / 2, y: SUB.y + 4, w, h: SUB.h - 8 }, FX.sub[0], Math.min(14, FX.sub[2]));
    txt(c.sub, W / 2, SUB.y + SUB.h / 2 + 2, { size, weight: FX.sub[0] ? 500 : 700, align: 'center', base: 'middle', color: FX.sub[1] || COL.ink, ...(FX.sub[0] ? {} : { outline: COL.bg, outlineW: 14 }) });
    ctx.restore();
  }
}

// A scene with props.chapter opens with a numbered marker ("2 / 4  标题") that holds for two seconds: progress the viewer can feel.
const CHAPTERS = TL.scenes.filter(s => s.props && s.props.chapter);
function chapterMark(S, sc) {
  const n = CHAPTERS.indexOf(sc); if (n < 0 || G.t < sc.t0) return;
  const a = E.out5(prog(S.u, 0.25, 0.6)) * (1 - E.in(prog(S.u, 2.3, 2.7))); if (a <= 0.01) return;
  const size = PORTRAIT ? 34 : 36, label = String(sc.props.chapter), num = `${n + 1} / ${CHAPTERS.length}`;
  const wl = tw(label, { size, weight: 900 }), wn = tw(num, { size: size * 0.9, weight: 900, fam: F.disp }), h = size * 2.1, w = wn + wl + size * 2.6;
  const x = W / 2 - w / 2, y = (PORTRAIT ? 168 : 22) - (1 - a) * 30;   // in the HUD row, between the series name and the tag: never on the scene's own content
  ctx.save(); ctx.globalAlpha = a;
  ctx.shadowColor = shade(0.35); ctx.shadowBlur = 22; ctx.shadowOffsetY = 6;
  fillR({ x, y, w, h }, COL.accent, h / 2);
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  fillR({ x: x + 8, y: y + 8, w: wn + size * 1.1, h: h - 16 }, COL.on, (h - 16) / 2);
  txt(num, x + 8 + (wn + size * 1.1) / 2, y + h / 2 + 2, { size: size * 0.9, weight: 900, fam: F.disp, color: COL.accent, align: 'center', base: 'middle' });
  txt(label, x + wn + size * 1.6, y + h / 2 + 2, { size, weight: 900, color: COL.on, base: 'middle' });
  ctx.restore();
}

function renderAt(t) {
  t = clamp(t, 0, TL.total - 1e-4);
  G.t = t; G.f = Math.round(t * FPS);
  while (G.depth > 0) ctx.restore();
  MEDIA.pending.length = 0;
  G.media = [];
  const sc = TL.scenes.find(s => t >= s.t0 && t < s.t1) || TL.scenes[TL.scenes.length - 1];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.shadowColor = 'transparent'; ctx.setLineDash([]);
  background(t);
  // every scene fades in and out, so templates only animate their own content
  const S = sceneContext(sc, t), fade = prog(S.u, 0, 0.3) * (1 - prog(t, sc.t1 - 0.25, sc.t1) * (sc.idx + 1 < TL.scenes.length ? 1 : 0));
  const tr = transitionAt(t);
  ctx.save(); ctx.globalAlpha = fade;
  if (tr && tr[0].xf) tr[0].xf(tr[1]);
  const fn = TEMPLATES[sc.type];
  G.chars = 0; G.counting = true;
  if (ART_FX.pre) ART_FX.pre();
  G.art = true;
  if (fn) fn(S); else G.errors['scene:' + sc.idx] = 'unknown scene type ' + sc.type;
  G.art = false;
  G.counting = false;
  chapterMark(S, sc);
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = 'transparent'; ctx.setLineDash([]);
  if (tr && tr[0].over) { ctx.save(); tr[0].over(tr[1]); ctx.restore(); }
  if (ART_FX.post) ART_FX.post();
  if (FX.over) FX.over();
  hud(t, sc);
  interactFrame(t);
  subtitles(t);
  FX.finish();
  // the film fades in from black, unless it opens on its cover (which lifts off instead)
  const k = (COVER ? 0 : 1 - prog(t, 0, 0.7)) + prog(t, TL.total - 0.9, TL.total - 0.1);
  if (k > 0) { ctx.fillStyle = `rgba(0,0,0,${clamp(k)})`; ctx.fillRect(0, 0, W, H); }
  coverFrame(t);
}
window.renderAt = renderAt;
// what the renderer calls: waits for photos, and for any video-clip frames this moment needs, then draws
const FONTS = typeof document !== 'undefined' && document.fonts ? document.fonts.load('40px "Hand"').catch(() => {}) : Promise.resolve();
// a newer call wins: an older one still waiting for pictures (the page's own first render, say) must not draw over it afterwards
let renderGen = 0;
window.renderFrame = async t => {
  const gen = ++renderGen;
  await MEDIA.ready; await FONTS;
  if (gen !== renderGen) return;
  renderAt(t);
  for (let pass = 0; MEDIA.pending.length && pass < 3; pass++) { await MEDIA.flush(); if (gen !== renderGen) return; renderAt(t); }
};
window.filmGL = () => { try { return typeof G3 !== 'undefined' ? G3.info() : ''; } catch (e) { return 'ERROR ' + e.message; } };
window.filmErrors = () => G.errors;
window.filmStats = () => ({ chars: G.chars });      // characters of text the scene drew in the last frame (subtitles and HUD excluded)

// Live preview: film.html?ep=...#play (plays against the episode's build/mix.wav) or #12.5 for a single frame
if (location.hash.startsWith('#play')) {
  const au = new Audio(`${EP}/build/mix.wav`), start = parseFloat(location.hash.slice(5)) || 0, t0 = performance.now();
  au.currentTime = start; au.play().catch(() => {});
  cv.style.width = '100vw'; cv.style.height = 'auto';
  const loop = () => { renderAt((au.paused ? start + (performance.now() - t0) / 1000 : au.currentTime) % TL.total); MEDIA.flush(); requestAnimationFrame(loop); };
  MEDIA.ready.then(loop);
} else {
  window.renderFrame(parseFloat(location.hash.slice(1)) || 0);
}
