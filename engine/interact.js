'use strict';
// The moments a film talks to its viewer, drawn over whatever scene is playing. episode.json "guess" and "nudges";
// tools/timeline.mjs checks them and resolves them to times (TIMELINE.interact):
//   guess   { q, options, answer, common, t0, t1, reveal }   a card early in the film asks the viewer to pick an answer
//           before the film gives it; at `reveal` a strip gives the right one and, with `common`, the wrong one many people
//           pick ("答案 · B 铁粉 · 不少人选 A") — it does not ask the viewer to score themselves. `label` changes the card's
//           tab ("你站谁"), `style: 'side'` sets two answers facing each other (with `sides`, who says each), `marks: '123'`
//           numbers the options, and with no `reveal` (an open question: which one is yours?) no answer strip follows
//   nudges  [{ kind, text, t0, t1 }]   a strip in the HUD row: "试一下" (something to do right now), "评论区" (something to
//           answer), "转给" (who to send this film to), and — added by timeline.mjs on the film's last line — the channel's
//           sign-off (series.json "signoff")
// None of it counts as on-screen text, and none of it is touched by the art style.
const IA = TL.interact || {};
const IA_LABEL = { try: '试一下', ask: '评论区', share: '转给', save: '存一下', look: '看一眼', reveal: '答案' };

// a strip in the HUD row (where the chapter marker goes): a capsule with the label, then one short line
function nudgeStrip(kind, text, a, own) {
  if (a <= 0.01) return;
  const size = PORTRAIT ? 38 : 36, label = own || IA_LABEL[kind] || '', maxW = W - (PORTRAIT ? 120 : 520), o = { size, weight: 900 };
  const wl = tw(label, { size: size * 0.86, weight: 900 }) + size * 1.1, ts = fitSize(text, maxW - wl - size * 1.6, size, o), wt = tw(text, { ...o, size: ts });
  const h = size * 2.2, w = wl + wt + size * 1.5, x = W / 2 - w / 2, y = (PORTRAIT ? 164 : 20) - (1 - a) * 30, bg = kind === 'plus' ? COL.accent : COL.accent2;
  ctx.save(); ctx.globalAlpha = a;
  ctx.shadowColor = shade(0.4); ctx.shadowBlur = 24; ctx.shadowOffsetY = 7;
  fillR({ x, y, w, h }, bg, h / 2);
  ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  fillR({ x: x + 8, y: y + 8, w: wl, h: h - 16 }, COL.on, (h - 16) / 2);
  txt(label, x + 8 + wl / 2, y + h / 2 + 2, { size: size * 0.86, weight: 900, color: bg, align: 'center', base: 'middle' });
  txt(text, x + wl + size * 0.6, y + h / 2 + 2, { size: ts, weight: 900, color: COL.on, base: 'middle' });
  ctx.restore();
}
const stripAlpha = (t, t0, t1) => E.out5(prog(t, t0, t0 + 0.35)) * (1 - E.in(prog(t, t1 - 0.4, t1)));

// the guess card: the scene dims, a question and two or three answers pop in, a bar runs down while the viewer picks
function guessCard(t) {
  const g = IA.guess; if (!g || t < g.t0 || t > g.t1 + 0.3) return;
  const a = E.out5(prog(t, g.t0, g.t0 + 0.35)) * (1 - E.in(prog(t, g.t1, g.t1 + 0.3))); if (a <= 0.01) return;
  const cw = PORTRAIT ? 900 : 1060, n = g.options.length, oh = PORTRAIT ? 128 : 100, gap = 22, pad = PORTRAIT ? 56 : 50;
  const Q = fitLines(g.q, cw - pad * 2, PORTRAIT ? [68, 60, 54, 48] : [60, 54, 48], 2, { weight: 900, color: COL.ink, hi: COL.accent2 }), qlh = Q.size * 1.3;
  const side = g.style === 'side' && n === 2, sh = PORTRAIT ? 330 : 250;
  const ch = 84 + Q.lines.length * qlh + 34 + (side ? sh + gap : n * (oh + gap)) + 36, x = W / 2 - cw / 2, y = (PORTRAIT ? SAFE.y + SAFE.h / 2 : H / 2 - 30) - ch / 2;
  ctx.save(); ctx.globalAlpha = a;
  ctx.fillStyle = veil(0.8); ctx.fillRect(0, 0, W, H);
  ctx.translate(0, (1 - a) * 40);
  fillR({ x: x + 12, y: y + 14, w: cw, h: ch }, shade(0.35), 40);
  fillR({ x, y, w: cw, h: ch }, COL.panel, 40); strokeR({ x, y, w: cw, h: ch }, COL.accent2, 6, 40);
  const lab = g.label || '先猜一个', marks = g.marks === '123' ? '123' : 'ABC', ls = PORTRAIT ? 40 : 36, lw = tw(lab, { size: ls, weight: 900 }) + ls * 2;
  fillR({ x: W / 2 - lw / 2, y: y - ls, w: lw, h: ls * 2 }, COL.accent2, ls);
  txt(lab, W / 2, y + 2, { size: ls, weight: 900, color: COL.on, align: 'center', base: 'middle' });
  Q.lines.forEach((ln, i) => segsA(ln, W / 2, y + 84 + Q.size * 0.86 + i * qlh, { size: Q.size, weight: 900, align: 'center' }));
  let oy = y + 84 + Q.lines.length * qlh + 34;
  if (side) {                                                  // two answers facing each other: who says it on top, what they say below
    const tw2 = (cw - pad * 2 - 26) / 2, cols = [COL.accent, COL.accent2];
    g.options.forEach((s, i) => {
      const k = E.back(prog(t, g.t0 + 0.45 + i * 0.35, g.t0 + 0.85 + i * 0.35)); if (k <= 0.01) return;
      const r = { x: x + pad + i * (tw2 + 26), y: oy, w: tw2, h: sh }, who = (g.sides || [])[i], os = fitSize(s, r.w - 44, PORTRAIT ? 64 : 54, { weight: 900 });
      ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(r.x + r.w / 2, r.y + sh / 2); ctx.scale(0.86 + 0.14 * k, 0.86 + 0.14 * k); ctx.rotate((i ? 1 : -1) * 0.025); ctx.translate(-r.x - r.w / 2, -r.y - sh / 2);
      fillR(r, cols[i], 34);
      if (who) { const ws = PORTRAIT ? 42 : 36, ww = tw(who, { size: ws, weight: 900 }) + ws * 1.3; fillR({ x: r.x + r.w / 2 - ww / 2, y: r.y + 30, w: ww, h: ws * 1.8 }, COL.on, ws * 0.9); txt(who, r.x + r.w / 2, r.y + 30 + ws * 0.9 + 2, { size: ws, weight: 900, color: cols[i], align: 'center', base: 'middle' }); }
      txt(s, r.x + r.w / 2, r.y + sh * (who ? 0.66 : 0.5) + 2, { size: os, weight: 900, color: COL.on, align: 'center', base: 'middle' });
      ctx.restore();
    });
    const kv = E.back(prog(t, g.t0 + 0.9, g.t0 + 1.3)), vr = PORTRAIT ? 50 : 42;
    if (kv > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(kv); ctx.fillStyle = COL.panel; ell(W / 2, oy + sh / 2, vr * kv, vr * kv); ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(W / 2, oy + sh / 2, vr * kv, 0, Math.PI * 2); ctx.stroke(); txt('VS', W / 2, oy + sh / 2 + 3, { size: vr * 0.86, weight: 900, fam: F.disp, color: COL.ink, align: 'center', base: 'middle' }); ctx.restore(); }
  } else g.options.forEach((s, i) => {
    const k = E.back(prog(t, g.t0 + 0.45 + i * 0.3, g.t0 + 0.8 + i * 0.3)); if (k <= 0.01) { oy += oh + gap; return; }
    const r = { x: x + pad, y: oy, w: cw - pad * 2, h: oh }, br = oh * 0.34, os = fitSize(s, r.w - oh - 40, PORTRAIT ? 56 : 48, { weight: 800 });
    ctx.save(); ctx.globalAlpha *= clamp(k); ctx.translate(r.x + r.w / 2, r.y + oh / 2); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.translate(-r.x - r.w / 2, -r.y - oh / 2);
    fillR(r, rgba(COL.ink, 0.07), oh / 2); strokeR(r, rgba(COL.ink, 0.5), 3, oh / 2);
    ctx.fillStyle = COL.accent; ell(r.x + oh / 2, r.y + oh / 2, br, br);
    txt(marks[i], r.x + oh / 2, r.y + oh / 2 + 2, { size: br * 1.15, weight: 900, fam: F.disp, color: COL.on, align: 'center', base: 'middle' });
    txt(s, r.x + oh + 6, r.y + oh / 2 + 2, { size: os, weight: 800, color: COL.ink, base: 'middle' });
    ctx.restore();
    oy += oh + gap;
  });
  const left = 1 - prog(t, g.t0 + 0.5, g.t1);                  // the time left to pick
  fillR({ x: x + pad, y: y + ch - 26, w: cw - pad * 2, h: 8 }, rgba(COL.ink, 0.12), 4);
  if (left > 0.01) fillR({ x: x + pad, y: y + ch - 26, w: (cw - pad * 2) * left, h: 8 }, COL.accent2, 4);
  ctx.restore();
}

// a film that ends without an outro has no end card: the notice that card carries (AI voice, drawn pictures, open-licence
// material) rides on the last seconds of the last scene instead, as one small line above the subtitles
function noticeLine(t) {
  const ls = TL.scenes[TL.scenes.length - 1]; if (!ls || ls.type === 'outro') return;
  const t0 = ls.t1 - Math.min(3.6, (ls.t1 - ls.t0) * 0.5), a = E.out(prog(t, t0, t0 + 0.8)); if (a <= 0.01) return;
  const s = Object.keys(TL.assets || {}).length ? '旁白为 AI 合成语音 · 画面为代码绘制的示意动画与公开授权素材' : '旁白为 AI 合成语音 · 画面为代码绘制的示意动画';
  const size = 22, w = tw(s, { size }) + 32, y = PORTRAIT ? 1314 : 936;
  ctx.save(); ctx.globalAlpha = a * 0.9;
  fillR({ x: W / 2 - w / 2, y: y - size - 7, w, h: size + 18 }, 'rgba(7,8,12,0.62)', 8);
  txt(s, W / 2, y, { size, color: '#C9CDD6', align: 'center' });
  ctx.restore();
}

// called once per frame, after the scene, its post-processing and the HUD (a strip covers the corner tags), before the subtitles
function interactFrame(t) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.shadowColor = 'transparent'; ctx.setLineDash([]); noticeLine(t); ctx.restore();
  if (!IA.guess && !(IA.nudges || []).length) return;
  const was = G.counting, art = G.art; G.counting = false; G.art = false;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = 'transparent'; ctx.setLineDash([]);
  guessCard(t);
  const g = IA.guess;
  if (g && g.reveal) { const mk = g.marks === '123' ? '123' : 'ABC';
    nudgeStrip('reveal', g.revealText || `${mk[g.answer]} ${g.options[g.answer]}${g.common != null ? ` · 不少人选 ${mk[g.common]}` : ''}`, stripAlpha(t, g.reveal.t0, g.reveal.t1), g.revealLabel); }
  for (const n of IA.nudges || []) nudgeStrip(n.kind, n.text, stripAlpha(t, n.t0, n.t1), n.label);
  ctx.restore();
  G.counting = was; G.art = art;
}
