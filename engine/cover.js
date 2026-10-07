'use strict';
// The cover. A film's very first frame is its cover — short-video platforms use that frame as the thumbnail — and
// tools/build.sh also saves it as out/封面.png for uploading by hand. It holds for a moment, then lifts away.
//
// episode.json:  "cover": { "title": "第一行\n*第二行*", "style": "block" | "outline" | "band", "badge": "≤6 字",
//                           "hero": "<hero scene name>", "at": seconds into that scene, "pos": where the title sits,
//                           "zoom", "dx", "dy": reframe the picture }
// The picture is the hero scene itself, drawn at the chosen moment (S.cover is true while it is, so a scene can leave
// small labels out); the title is set big on top of it. Cover text never counts as on-screen text.

// how long the cover stays before it lifts: engine/series.json "coverHold" (tools/timeline.mjs starts the narration just after)
const COVER = (TL.meta && TL.meta.cover) || null, COVER_HOLD = (TL.meta && TL.meta.coverHold) || 0.3, COVER_OUT = 0.32;
// where the title goes and how the picture is reframed to leave room for it. scrim: a dark gradient [x0, y0, x1, y1] under the title
const COVER_POS = PORTRAIT ? {
  top: { x: W / 2, y: 520, w: 940, h: 520, align: 'center', zoom: 0.8, dx: 0, dy: 330, scrim: [0, 0, 0, 1050] },
  bottom: { x: W / 2, y: 1210, w: 940, h: 460, align: 'center', zoom: 0.8, dx: 0, dy: -190, scrim: [0, 1640, 0, 640] },
  center: { x: W / 2, y: 800, w: 940, h: 620, align: 'center', zoom: 1.06, dx: 0, dy: 0, dim: 0.62 },
} : {
  left: { x: 110, y: 540, w: 880, h: 640, align: 'left', zoom: 0.74, dx: 440, dy: 10, scrim: [0, 0, 1150, 0] },
  bottom: { x: W / 2, y: 800, w: 1640, h: 330, align: 'center', zoom: 0.78, dx: 0, dy: -150, scrim: [0, 1080, 0, 420] },
  center: { x: W / 2, y: 540, w: 1640, h: 620, align: 'center', zoom: 1.06, dx: 0, dy: 0, dim: 0.62 },
};

// each line of the title is sized on its own, so a short line is huge and a long one still fits: [{ segs, size, w }]
function coverLines(c, P) {
  const maxSize = PORTRAIT ? 230 : 210, o = { weight: 900 };
  let lines = String(c.title || '').split('\n').slice(0, 3).map(s => { const size = fitSize(s, P.w - 60, maxSize, o); return { segs: rich(s, COL.bg, COL.bg), hi: s.includes('*'), text: plain(s), size }; });
  const hgt = () => lines.reduce((a, l) => a + l.size * 1.2, 0);
  if (hgt() > P.h) { const k = P.h / hgt(); lines.forEach(l => { l.size *= k; }); }
  lines.forEach(l => { l.w = tw(l.text, { size: l.size, weight: 900 }); });
  return lines;
}
const COVER_STYLE = {
  // block: every line on its own solid block, the whole stack tilted, with a hard shadow — reads on any picture
  block(c, P, lines) {
    const pad = 30, lh = l => l.size * 1.2, total = lines.reduce((a, l) => a + lh(l), 0);
    ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(-0.055);
    let y = -total / 2;
    lines.forEach((l, i) => {
      const bw = l.w + pad * 2, bx = P.align === 'center' ? -bw / 2 : 0, r = { x: bx, y: y + 3, w: bw, h: lh(l) - 6 }, col = l.hi || (lines.every(z => !z.hi) && i === lines.length - 1) ? COL.accent2 : COL.ink;
      fillR({ x: r.x + 12, y: r.y + 12, w: r.w, h: r.h }, 'rgba(0,0,0,0.55)', 10);
      fillR(r, col, 10);
      txt(l.text, bx + pad, y + lh(l) / 2 + l.size * 0.36, { size: l.size, weight: 900, color: col === COL.ink ? COL.bg : COL.on });
      y += lh(l);
    });
    ctx.restore();
    return total;
  },
  // outline: huge white type with a heavy dark outline, the emphasised words in the theme's second colour
  outline(c, P, lines) {
    const lh = l => l.size * 1.18, total = lines.reduce((a, l) => a + lh(l), 0);
    let y = P.y - total / 2;
    ctx.save(); ctx.lineJoin = 'round'; ctx.textBaseline = 'alphabetic'; ctx.textAlign = 'left';
    lines.forEach(l => {
      let x = P.align === 'center' ? P.x - l.w / 2 : P.x;
      const by = y + lh(l) / 2 + l.size * 0.36;
      ctx.font = font(l.size, 900, F.sans);
      const parts = rich(String(c.title).split('\n')[lines.indexOf(l)], COL.ink, COL.accent2);
      ctx.strokeStyle = COL.bg; ctx.lineWidth = l.size * 0.17; ctx.shadowColor = shade(0.6); ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
      let xx = x; for (const [s] of parts) { ctx.strokeText(s, xx, by); xx += ctx.measureText(s).width; }
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
      for (const [s, col] of parts) { ctx.fillStyle = col; ctx.fillText(s, x, by); x += ctx.measureText(s).width; }
      y += lh(l);
    });
    ctx.restore();
    return total;
  },
  // band: the lines run on full-width slanted bands, like tape across the picture
  band(c, P, lines) {
    const lh = l => l.size * 1.3, total = lines.reduce((a, l) => a + lh(l), 0);
    const cx = P.cx ?? W / 2, bx0 = P.band ? P.band[0] : -W, bw = P.band ? P.band[1] - P.band[0] : W * 2;
    ctx.save(); ctx.translate(cx, P.y); ctx.rotate(-0.08);
    let y = -total / 2;
    lines.forEach((l, i) => {
      const col = l.hi || (lines.every(z => !z.hi) && i === 0) ? COL.accent2 : COL.ink;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(bx0, y + 14, bw, lh(l) - 8);
      ctx.fillStyle = col; ctx.fillRect(bx0, y + 4, bw, lh(l) - 8);
      txt(l.text, P.align === 'center' ? -l.w / 2 : P.x - cx, y + lh(l) / 2 + l.size * 0.36, { size: l.size, weight: 900, color: col === COL.ink ? COL.bg : COL.on });
      y += lh(l);
    });
    ctx.restore();
    return total;
  },
};

// the picture: a hero scene at its best moment, reframed (zoom about the centre, then shifted)
function coverPicture(c, z, dx, dy) {
  const now = G.t;
  background(0);
  const hs = TL.scenes.find(s => s.type === 'hero' && !s.props.useFallback && HERO[s.props.name] && (!c.hero || s.props.name === c.hero));
  if (hs) {
    const tt = clamp(hs.t0 + (c.at ?? (hs.t1 - hs.t0) * 0.6), hs.t0 + 0.05, hs.t1 - 0.3), S = sceneContext(hs, tt), depth = G.depth;
    S.cover = true; G.t = tt;
    ctx.save(); ctx.translate(W / 2 + dx, H / 2 + dy); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
    G.art = true;
    try { HERO[hs.props.name](S); } catch (e) { G.errors.cover = String(e && e.stack || e).slice(0, 400); while (G.depth > depth + 1) ctx.restore(); }
    G.art = false; ctx.restore(); G.t = now;
  } else motif({ t: 3, u: 3 }, 'particles');
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = 'transparent'; ctx.setLineDash([]);
}
// the title block, the series tag above it and the round sticker. P: where it sits (one of COVER_POS, or the wide cover's own)
function coverTitle(c, P, cw = W, ch = H) {
  const lines = coverLines(c, P), total = (COVER_STYLE[c.style] || COVER_STYLE.block)(c, P, lines), M = TL.meta, top = P.y - total / 2;
  pill(M.series || '', P.x, top - 64, { size: PORTRAIT ? 34 : 30, weight: 800, bg: COL.accent, color: COL.on, align: P.align === 'center' ? 'center' : 'left', h: PORTRAIT ? 64 : 56, rad: 10, padX: 24, ls: 2 });
  if (c.badge) {                                             // a round sticker with a short hook
    const R = PORTRAIT ? 104 : 96, wide = Math.max(...lines.map(l => l.w)) + 60;
    const bx = c.badgeAt ? c.badgeAt[0] / 1000 * cw : P.align === 'center' ? Math.min(cw - R - 40, P.x + wide / 2 - 20) : Math.min(P.x + wide + 20, P.x + P.w), by = c.badgeAt ? c.badgeAt[1] / 1000 * ch : P.y + total / 2 + R * 0.75;
    const B = fitLines(c.badge, R * 1.5, [54, 48, 42, 36, 30], 2, { weight: 900, color: COL.on, hi: COL.on }), blh = B.size * 1.16;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(0.2);
    ctx.fillStyle = 'rgba(0,0,0,0.5)'; ell(8, 10, R, R); ctx.fillStyle = COL.accent; ell(0, 0, R, R);
    ctx.strokeStyle = COL.on; ctx.lineWidth = 3; ctx.setLineDash([10, 9]); ctx.beginPath(); ctx.arc(0, 0, R - 12, 0, 7); ctx.stroke(); ctx.setLineDash([]);
    B.lines.forEach((ln, i) => segsA(ln, 0, B.size * 0.36 - (B.lines.length - 1) * blh / 2 + i * blh, { size: B.size, weight: 900, align: 'center' }));
    ctx.restore();
  }
}
function drawCover() {
  const c = COVER, P = { ...(COVER_POS[c.pos] || Object.values(COVER_POS)[0]) }, was = G.counting;
  G.counting = false;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  coverPicture(c, c.zoom ?? P.zoom, c.dx ?? P.dx, c.dy ?? P.dy);
  if (P.dim) { ctx.fillStyle = rgba(COL.bg, P.dim); ctx.fillRect(0, 0, W, H); }
  if (P.scrim) { const g = ctx.createLinearGradient(P.scrim[0], P.scrim[1], P.scrim[2], P.scrim[3]); g.addColorStop(0, rgba(COL.bg, 0.96)); g.addColorStop(0.45, rgba(COL.bg, 0.8)); g.addColorStop(1, rgba(COL.bg, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  coverTitle(c, P);
  ctx.restore();
  G.counting = was;
}
// A portrait film also gets a landscape cover (1920×1080) for platforms that show a wide thumbnail: the title on the left,
// the hero picture's safe area on the right at full size. Not part of the film — tools/render.mjs --cover saves it as
// out/封面-横版.png. episode.json may reframe it with "cover": { ..., "wide": { "at", "zoom", "dx", "dy", "badgeAt" } }.
// tools/render.mjs --cover --ratio 4:3 also saves a 1920×1440 one (out/封面-横版-4比3.png).
window.coverWide = async (WH = 1080) => {      // WH 1080 = 16:9; 1440 = 4:3 (a taller slice of the same picture)
  if (!COVER || !PORTRAIT) return '';
  await MEDIA.ready;
  const c = { ...COVER, badgeAt: null, zoom: 1, dx: 0, dy: 0, ...(COVER.wide || {}) }, WW = 1920, sy = SAFE.y - (WH - 1080) / 2, was = G.counting;
  G.counting = false;
  const snap = () => { const o = new OffscreenCanvas(W, H); o.getContext('2d').drawImage(cv, 0, 0); return o; };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; background(0);
  const bg = snap();
  for (let pass = 0; pass < 4; pass++) { MEDIA.pending.length = 0; ctx.save(); coverPicture(c, c.zoom, c.dx, c.dy); ctx.restore(); if (!MEDIA.pending.length) break; await MEDIA.flush(); }
  const pic = snap(), px = WW - W;
  cv.width = WW; cv.height = WH;
  // left panel: the look's own background, mirrored about the picture's left edge so the two halves join without a seam
  ctx.save(); ctx.translate(px, 0); ctx.scale(-1, 1); ctx.drawImage(bg, 0, sy, px, WH, 0, 0, px, WH); ctx.restore();
  // the picture fades in from its left edge, so its own background meets the left panel's without a seam
  const m = new OffscreenCanvas(W, WH), mg = m.getContext('2d'); mg.drawImage(pic, 0, sy, W, WH, 0, 0, W, WH);
  const fg = mg.createLinearGradient(0, 0, 240, 0); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(1, 'rgba(0,0,0,1)');
  mg.globalCompositeOperation = 'destination-in'; mg.fillStyle = fg; mg.fillRect(0, 0, W, WH);
  ctx.drawImage(bg, 0, sy, W, WH, px, 0, W, WH);
  ctx.drawImage(m, px, 0);
  const g = ctx.createLinearGradient(0, 0, px + 260, 0); g.addColorStop(0, rgba(COL.bg, 0.9)); g.addColorStop(0.7, rgba(COL.bg, 0.75)); g.addColorStop(1, rgba(COL.bg, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, px + 260, WH);
  coverTitle(c, { x: 84, y: WH / 2, w: 840, h: 600, align: 'left', cx: 480, band: [-640, 500] }, WW, WH);
  const url = cv.toDataURL('image/png');
  cv.width = W; cv.height = H; G.counting = was;
  return url;
};
// called last in every frame: the cover covers the film's first moments, then lifts off upwards
function coverFrame(t) {
  if (!COVER || t >= COVER_HOLD + COVER_OUT) return;
  const k = E.in(prog(t, COVER_HOLD, COVER_HOLD + COVER_OUT)), y = -(H + 60) * k, depth = G.depth;
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H + y); ctx.clip();
  try { drawCover(); } catch (e) { G.errors.cover = String(e && e.stack || e).slice(0, 400); while (G.depth > depth + 1) ctx.restore(); }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (k > 0) { ctx.fillStyle = COL.accent; ctx.fillRect(0, H + y - 6, W, 6); }
}
