'use strict';
// The cover. A film's very first frame is its cover — short-video platforms use that frame as the thumbnail — and
// tools/build.sh also saves it as out/封面.png for uploading by hand. It holds for a moment, then lifts away.
//
// episode.json:  "cover": { "title": "第一行\n*第二行*", "style": "block" | "outline" | "band", "badge": "≤6 字",
//                           "hero": "<hero scene name>", "at": seconds into that scene, "pos": where the title sits,
//                           "zoom", "dx", "dy": reframe the picture,
//                           "draw": "<HERO function that is not a scene>", "image": "<asset key>", "focus": [fx, fy],
//                           "hi": "#RRGGBB" the emphasised line's colour (default: the theme's second accent) }
// The picture is one of three things, the title set big on top of it:
//   "draw"   a poster drawn just for the cover: HERO.<draw>(S) paints the whole canvas and puts its subject, big, in S.box
//            (the room the title leaves); S.wide is true while the landscape cover is being made
//   "image"  a photo fetched by tools/assets.mjs, full bleed ("focus" says which part stays in view); with "draw" as well,
//            the drawing goes on top of the photo (an arrow, a ring, a label)
//   neither  the hero scene itself at the chosen moment (S.cover is true while it is, so a scene can leave small labels out)
// Cover text never counts as on-screen text.

// how long the cover stays before it lifts: engine/series.json "coverHold" (tools/timeline.mjs starts the narration just after)
const COVER = (TL.meta && TL.meta.cover) || null, COVER_HOLD = (TL.meta && TL.meta.coverHold) || 0.3, COVER_OUT = 0.32;
// where the title goes and how the picture is reframed to leave room for it. scrim: a dark gradient [x0, y0, x1, y1] under the title.
// box: the room left for the subject of a poster ("draw"); a portrait one ends at y 1680, where a profile grid crops the cover (3:4)
const COVER_POS = PORTRAIT ? {
  top: { x: W / 2, y: 520, w: 940, h: 520, align: 'center', zoom: 0.8, dx: 0, dy: 330, scrim: [0, 0, 0, 1050], box: { x: 60, y: 860, w: 960, h: 820 } },
  bottom: { x: W / 2, y: 1210, w: 940, h: 460, align: 'center', zoom: 0.8, dx: 0, dy: -190, scrim: [0, 1640, 0, 640], box: { x: 60, y: 250, w: 960, h: 700 } },
  center: { x: W / 2, y: 800, w: 940, h: 620, align: 'center', zoom: 1.06, dx: 0, dy: 0, dim: 0.62, box: { x: 60, y: 250, w: 960, h: 1430 } },
} : {
  left: { x: 110, y: 540, w: 880, h: 640, align: 'left', zoom: 0.74, dx: 440, dy: 10, scrim: [0, 0, 1150, 0], box: { x: 1010, y: 80, w: 850, h: 920 } },
  bottom: { x: W / 2, y: 800, w: 1640, h: 330, align: 'center', zoom: 0.78, dx: 0, dy: -150, scrim: [0, 1080, 0, 420], box: { x: 140, y: 60, w: 1640, h: 560 } },
  center: { x: W / 2, y: 540, w: 1640, h: 620, align: 'center', zoom: 1.06, dx: 0, dy: 0, dim: 0.62, box: { x: 80, y: 60, w: 1760, h: 960 } },
};
const coverOwn = c => !!(c.draw || c.image);      // the cover brings its own picture (a poster and / or a photo), not a frame of the film

// each line of the title is sized on its own, so a short line is huge and a long one still fits: [{ segs, size, w }]
function coverLines(c, P) {
  const maxSize = PORTRAIT ? 230 : 210, o = { weight: 900 };
  let lines = String(c.title || '').split('\n').slice(0, 3).map(s => { const size = fitSize(s, P.w - 60, maxSize, o); return { segs: rich(s, COL.bg, COL.bg), hi: s.includes('*'), text: plain(s), size }; });
  const hgt = () => lines.reduce((a, l) => a + l.size * 1.2, 0);
  if (hgt() > P.h) { const k = P.h / hgt(); lines.forEach(l => { l.size *= k; }); }
  lines.forEach(l => { l.w = tw(l.text, { size: l.size, weight: 900 }); });
  return lines;
}
// the emphasised line's colour: the theme's second accent, or the cover's own "hi" (a poster with its own ground may need one that
// stands out against it); the type on it is whichever of black and white reads
const coverHi = c => c.hi || COL.accent2;
const coverOn = (c, col) => { if (col !== c.hi) return col === COL.ink ? COL.bg : COL.on; const n = parseInt(col.slice(1), 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150 ? '#14161C' : '#FFFFFF'; };
const COVER_STYLE = {
  // block: every line on its own solid block, the whole stack tilted, with a hard shadow — reads on any picture
  block(c, P, lines) {
    const pad = 30, lh = l => l.size * 1.2, total = lines.reduce((a, l) => a + lh(l), 0);
    ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(-0.055);
    let y = -total / 2;
    lines.forEach((l, i) => {
      const bw = l.w + pad * 2, bx = P.align === 'center' ? -bw / 2 : 0, r = { x: bx, y: y + 3, w: bw, h: lh(l) - 6 }, col = l.hi || (lines.every(z => !z.hi) && i === lines.length - 1) ? coverHi(c) : COL.ink;
      fillR({ x: r.x + 12, y: r.y + 12, w: r.w, h: r.h }, 'rgba(0,0,0,0.55)', 10);
      fillR(r, col, 10);
      txt(l.text, bx + pad, y + lh(l) / 2 + l.size * 0.36, { size: l.size, weight: 900, color: coverOn(c, col) });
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
      const parts = rich(String(c.title).split('\n')[lines.indexOf(l)], COL.ink, coverHi(c));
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
      const col = l.hi || (lines.every(z => !z.hi) && i === 0) ? coverHi(c) : COL.ink;
      ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(bx0, y + 14, bw, lh(l) - 8);
      ctx.fillStyle = col; ctx.fillRect(bx0, y + 4, bw, lh(l) - 8);
      txt(l.text, P.align === 'center' ? -l.w / 2 : P.x - cx, y + lh(l) / 2 + l.size * 0.36, { size: l.size, weight: 900, color: coverOn(c, col) });
      y += lh(l);
    });
    ctx.restore();
    return total;
  },
};

// A poster's ground: floods the whole canvas with a glow of colour c0 (at the subject, x y) falling off to c1, and fans
// `rays` pale beams out from it. Untouched by the art style (no outline, no shadow), so the subject stands out against it.
// The landscape cover repaints the same ground across its full width (posterGround), so the title sits on it too.
function posterGround(c0, c1, o, x, y, w, h) {
  const R = 3200, n = o.rays ?? 14, art = G.art;              // sizes are absolute, so the portrait and the landscape cover get the same ground
  G.art = false; ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  const g = ctx.createRadialGradient(x, y, 40, x, y, o.r ?? 1700); g.addColorStop(0, c0); g.addColorStop(1, c1 || c0);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.translate(x, y); ctx.rotate(o.turn ?? 0.11); ctx.fillStyle = o.rayColor || '#FFFFFF'; ctx.globalAlpha = o.rayAlpha ?? 0.13;
  for (let i = 0; i < n; i++) { ctx.rotate(Math.PI * 2 / n); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-R * 0.13, -R); ctx.lineTo(R * 0.13, -R); ctx.closePath(); ctx.fill(); }
  ctx.restore(); G.art = art;
}
function posterBg(c0, c1, o = {}) {
  const x = o.x ?? W / 2, y = o.y ?? H * 0.62;
  G.poster = [c0, c1, o, x, y];
  posterGround(c0, c1, o, x, y, W, H);
}
// the picture: a poster drawn for the cover and / or a photo, else a hero scene at its best moment, reframed (zoom about the centre, then shifted)
function coverPicture(c, z, dx, dy, box, wide = false) {
  const now = G.t, depth = G.depth, heroes = TL.scenes.filter(s => s.type === 'hero' && !s.props.useFallback && HERO[s.props.name]);
  const run = (sc, tt, fn, extra) => {
    const S = Object.assign(sceneContext(sc, tt), extra, { cover: true, wide });
    G.t = tt; G.art = true;
    try { fn(S); } catch (e) { G.errors.cover = String(e && e.stack || e).slice(0, 400); while (G.depth > depth + 1) ctx.restore(); }
    G.art = false; G.t = now;
  };
  background(0);
  ctx.save(); ctx.translate(W / 2 + dx, H / 2 + dy); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2);
  if (coverOwn(c)) {
    if (c.image) img(c.image, { x: 0, y: 0, w: W, h: H }, { focus: c.focus });
    if (c.draw && typeof HERO[c.draw] !== 'function') G.errors.cover = `cover.draw: hero.js has no HERO.${c.draw}`;
    else if (c.draw) { const sc = heroes[0] || TL.scenes[0]; run(sc, clamp(sc.t0 + (c.at ?? 1e9), sc.t0 + 0.05, sc.t1 - 0.3), HERO[c.draw], { box }); }
  } else {
    const hs = heroes.find(s => !c.hero || s.props.name === c.hero);
    if (hs) run(hs, clamp(hs.t0 + (c.at ?? (hs.t1 - hs.t0) * 0.6), hs.t0 + 0.05, hs.t1 - 0.3), HERO[hs.props.name]);
    else motif({ t: 3, u: 3 }, 'particles');
  }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowColor = 'transparent'; ctx.setLineDash([]);
}
// the title block, the channel's name above it (series.json "channel") and the round sticker. P: where it sits (one of COVER_POS, or the wide cover's own)
function coverTitle(c, P, cw = W, ch = H) {
  const lines = coverLines(c, P), total = (COVER_STYLE[c.style] || COVER_STYLE.block)(c, P, lines), M = TL.meta, top = P.y - total / 2;
  pill(M.channel || M.series || '', P.x, top - 64, { size: PORTRAIT ? 34 : 30, weight: 800, bg: COL.accent, color: COL.on, align: P.align === 'center' ? 'center' : 'left', h: PORTRAIT ? 64 : 56, rad: 10, padX: 24, ls: 2 });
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
  const own = coverOwn(c);                                    // its own picture is composed around the title already: not reframed, not dimmed
  coverPicture(c, c.zoom ?? (own ? 1 : P.zoom), c.dx ?? (own ? 0 : P.dx), c.dy ?? (own ? 0 : P.dy), P.box);
  if (P.dim && !own) { ctx.fillStyle = rgba(COL.bg, P.dim); ctx.fillRect(0, 0, W, H); }
  if (c.image) credit(c.image, W - 24, H - 22);
  if (P.scrim && !own) { const g = ctx.createLinearGradient(P.scrim[0], P.scrim[1], P.scrim[2], P.scrim[3]); g.addColorStop(0, rgba(COL.bg, 0.96)); g.addColorStop(0.45, rgba(COL.bg, 0.8)); g.addColorStop(1, rgba(COL.bg, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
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
  const box = { x: 40, y: sy + 40, w: W - 80, h: WH - 80 };      // a poster's subject fills the right-hand panel
  G.counting = false;
  const snap = () => { const o = new OffscreenCanvas(W, H); o.getContext('2d').drawImage(cv, 0, 0); return o; };
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; background(0);
  const bg = snap();
  G.poster = null;
  for (let pass = 0; pass < 4; pass++) { MEDIA.pending.length = 0; ctx.save(); coverPicture(c, c.zoom, c.dx, c.dy, box, true); ctx.restore(); if (!MEDIA.pending.length) break; await MEDIA.flush(); }
  const pic = snap(), px = WW - W, po = G.poster;
  cv.width = WW; cv.height = WH;
  if (po) {                                                  // a poster: its ground runs the full width, the subject sits on the right
    posterGround(po[0], po[1], po[2], px + po[3], po[4] - sy, WW, WH);
    ctx.drawImage(pic, 0, sy, W, WH, px, 0, W, WH);
    coverTitle(c, { x: 84, y: WH / 2, w: 840, h: 600, align: 'left', cx: 480, band: [-640, 500] }, WW, WH);
    if (c.image) credit(c.image, WW - 24, WH - 22);
    const u = cv.toDataURL('image/png');
    cv.width = W; cv.height = H; G.counting = was;
    return u;
  }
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
  if (c.image) credit(c.image, WW - 24, WH - 22);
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
