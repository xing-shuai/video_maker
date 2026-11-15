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
// box: the room left for the subject of a poster ("draw"); a portrait one ends at y 1800, where a profile grid crops the cover (3:4)
const COVER_POS = PORTRAIT ? {
  top: { x: W / 2, y: 640, w: 940, h: 520, align: 'center', zoom: 0.8, dx: 0, dy: 450, scrim: [0, 120, 0, 1170], box: { x: 60, y: 980, w: 960, h: 820 } },
  bottom: { x: W / 2, y: 1330, w: 940, h: 460, align: 'center', zoom: 0.8, dx: 0, dy: -70, scrim: [0, 1760, 0, 760], box: { x: 60, y: 370, w: 960, h: 700 } },
  center: { x: W / 2, y: 920, w: 940, h: 620, align: 'center', zoom: 1.06, dx: 0, dy: 120, dim: 0.62, box: { x: 60, y: 370, w: 960, h: 1430 } },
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
// Draws whatever `draw` draws as a die-cut sticker: a white edge all round (o.w px, 0 for none) and a soft shadow under it.
// It works on the canvas itself (the picture so far is set aside, the subject drawn alone, then both put back), so it must
// not run inside a clip: layout covers are drawn once, unclipped, and kept (coverFrame).
function stickerize(draw, o = {}) {
  const w = cv.width, h = cv.height, snap = () => { const c = new OffscreenCanvas(w, h); c.getContext('2d').drawImage(cv, 0, 0); return c; }, keep = snap(), m = ctx.getTransform();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.restore();
  draw();
  const sub = snap(), sil = new OffscreenCanvas(w, h), sg = sil.getContext('2d'); sg.drawImage(sub, 0, 0); sg.globalCompositeOperation = 'source-in'; sg.fillStyle = o.edge || '#FFFFFF'; sg.fillRect(0, 0, w, h);
  const e = o.w ?? 16, ring = new OffscreenCanvas(w, h), rg = ring.getContext('2d'); for (let a = 0; a < 28; a++) rg.drawImage(sil, Math.cos(a / 28 * 6.2832) * e, Math.sin(a / 28 * 6.2832) * e);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, w, h); ctx.drawImage(keep, 0, 0);
  ctx.shadowColor = o.shadow || 'rgba(0,0,0,0.38)'; ctx.shadowBlur = o.blur ?? 26; ctx.shadowOffsetX = o.dx ?? 0; ctx.shadowOffsetY = o.dy ?? 14; ctx.drawImage(ring, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.drawImage(sub, 0, 0); ctx.restore(); ctx.setTransform(m);
}
function posterBg(c0, c1, o = {}) {
  if (G.noGround) return;                                    // a layout paints its own ground: the cover drawing is only asked for its subject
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
// ---------- cover layouts ("cover": { "layout": … }) ----------
// Other ways to set a cover than "title block over a poster". A layout draws the whole 1080×2160 frame itself: the ground, the type
// (the title's two lines, the badge, and whatever else it asks for) and the episode's own cover drawing (HERO[cover.draw]) as a
// die-cut sticker wherever the layout wants it. Layout coordinates retain their original 1920px design height;
// translate by 120px (no stretching) so local y 240..1680 maps to the centered 3:4 crop at y 360..1800.
const COVER_LAYOUT_Y = PORTRAIT ? (H - 1920) / 2 : 0;
const CVF = '"Noto Sans CJK SC"', CVS = '"Noto Serif CJK SC"', CV_INK = '#15161A', CV_YEL = '#FFE100', CV_RED = '#FF2D2D';
function cvT(s, x, y, size, o = {}) {      // one line of heavy type; o.max: shrink to this width
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
  const set = z => { ctx.font = `${o.weight || 900} ${z}px ${o.fam || CVF}`; };
  set(size); if ('letterSpacing' in ctx) ctx.letterSpacing = (o.ls || 0) + 'px';
  if (o.max) { const w = ctx.measureText(s).width; if (w > o.max) { size *= o.max / w; set(size); } }
  ctx.textAlign = o.align || 'center'; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  if (o.shadow) { const [sc, dx, dy] = o.shadow; ctx.fillStyle = sc; ctx.strokeStyle = sc; ctx.lineWidth = o.sw || size * 0.12; if (o.stroke) ctx.strokeText(s, dx, dy); ctx.fillText(s, dx, dy); }
  if (o.stroke) { ctx.strokeStyle = o.stroke; ctx.lineWidth = o.sw || size * 0.12; ctx.strokeText(s, 0, 0); }
  ctx.fillStyle = o.fill || '#FFFFFF'; ctx.fillText(s, 0, 0);
  const w = ctx.measureText(s).width; ctx.restore(); return [w, size];
}
const cvR = (x, y, w, h, c, r = 0, rot = 0) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = c; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, r); ctx.fill(); ctx.restore(); };
const cvFull = c => { ctx.fillStyle = c; ctx.fillRect(0, -COVER_LAYOUT_Y, W, H); };
const cvDots = (c, a, step = 64, rad = 14) => { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = c; for (let y = -Math.ceil(COVER_LAYOUT_Y / step) * step; y < H + step; y += step) for (let x = (Math.round(y / step) % 2) * step / 2; x < W + step; x += step) { ctx.beginPath(); ctx.arc(x, y, rad, 0, 7); ctx.fill(); } ctx.restore(); };
const cvW = (s, size, weight = 900, fam = CVF) => { ctx.save(); ctx.font = `${weight} ${size}px ${fam}`; const w = ctx.measureText(s).width; ctx.restore(); return w; };
// a label: text on a rounded block sized to it
function cvTag(s, x, y, size, bg, fg, rot = 0, rad = 26) { if (!s) return; const w = cvW(s, size) + size * 0.9; cvR(x, y, w, size * 1.5, bg, rad, rot); cvT(s, x, y + size * 0.36, size, { fill: fg, rot }); }
const cvBrand = (x, y, fg, bg) => { const s = TL.meta.channel || TL.meta.series || ''; if (s) { const w = cvW(s, 34, 800) + 44; cvR(x + w / 2, y, w, 60, bg, 30); cvT(s, x + w / 2, y + 12, 34, { fill: fg, weight: 800 }); } };
const cvLines = c => String(c.title || '').split('\n').map(s => s.replace(/\*/g, ''));

// the faces a chat cover can show (cover.people): hair colour and cut
const CV_PEOPLE = {
  granny: { hair: '#C9CBD3', bun: true }, grandpa: { hair: '#C9CBD3', bald: true, glasses: true }, mom: { hair: '#3A2A22', long: true }, dad: { hair: '#23262F', short: true },
  auntie: { hair: '#B5562B', curly: true }, friend: { hair: '#E0A030', short: true, glasses: true },
};
const COVER_LAYOUT = {
  // bigtype — the type is the picture: two huge lines on black, a hazard stripe, the subject looking up from the bottom edge.  title (2 lines, 2–4 characters each reads best), badge
  bigtype(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || [CV_INK, CV_YEL];
    cvFull(K[0]);
    ctx.save(); ctx.translate(540, 1150); ctx.rotate(-0.09); for (let i = -12; i < 12; i++) { ctx.fillStyle = i % 2 ? K[0] : K[1]; ctx.beginPath(); ctx.moveTo(i * 70, -46); ctx.lineTo(i * 70 + 70, -46); ctx.lineTo(i * 70 + 30, 46); ctx.lineTo(i * 70 - 40, 46); ctx.fill(); } ctx.restore();
    cvT(a, 540, 700, 440, { fill: K[1], ls: -10, max: 980 });
    cvT(b || '', 540, 1075, 440, { fill: '#FFFFFF', shadow: [CV_RED, 14, 14], ls: -10, max: 980 });
    sub(c.peek ? { x: 110, y: 1250, w: 720, h: 640 } : { x: 60, y: 1200, w: 640, h: 490 }, { w: 18 });
    cvTag(c.badge, 800, 1290, 92, CV_RED, '#FFFFFF', 0.09);
    cvBrand(60, 300, K[0], K[1]);
  },
  // chat — a family group chat at night: the first message is the headline.  chat: [headline, second message, the reply], say (what the subject answers), title is not shown
  chat(c, sub) {
    const m = c.chat || cvLines(c), K = c.colors || ['#1B2240', '#8CE66B'];
    cvFull(K[0]); cvDots('#FFFFFF', 0.04, 80, 20);
    cvT(c.time || '凌晨 2:14', 540, 330, 44, { fill: 'rgba(255,255,255,0.55)', weight: 700 });
    const bub = (x, y, w, h, col, left) => { cvR(x, y, w, h, col, 46); ctx.fillStyle = col; ctx.beginPath(); const ex = left ? x - w / 2 : x + w / 2, sg = left ? -1 : 1; ctx.moveTo(ex - sg * 10, y - 30); ctx.lineTo(ex + sg * 38, y - 4); ctx.lineTo(ex - sg * 10, y + 26); ctx.fill(); };
    // who is in the chat: c.people = [the one asking, the one replying], each one of CV_PEOPLE; left out, the pair is picked from the episode id so two chat covers do not show the same two faces
    const pairs = [['granny', 'mom'], ['mom', 'dad'], ['dad', 'mom'], ['grandpa', 'dad'], ['mom', 'auntie'], ['dad', 'granny'], ['auntie', 'mom'], ['mom', 'grandpa']];
    const id = String(TL.meta.id || TL.meta.title || ''), hsh = [...id].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 9973, 7), who = (Array.isArray(c.people) && c.people.length === 2 ? c.people : pairs[hsh % pairs.length]).map(n => CV_PEOPLE[n] ? n : 'mom'), md = c.moods || ['scared', 'sad'];
    const av = (x, y, mood, name) => {
      const P = CV_PEOPLE[name];
      if (P.long) { ctx.fillStyle = P.hair; ell(x, y + 8, 74, 80); }
      ctx.fillStyle = P.skin || '#F6D2B5'; ell(x, y, 62, 62); ctx.fillStyle = P.hair;
      if (P.bald) { ell(x - 54, y - 14, 16, 24); ell(x + 54, y - 14, 16, 24); }
      else if (P.curly) { for (let i = -2; i <= 2; i++) ell(x + i * 24, y - 50 + Math.abs(i) * 8, 22, 22); }
      else if (P.long) { ctx.beginPath(); ctx.arc(x, y - 6, 62, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fill(); }
      else ell(x, y - 46, P.short ? 56 : 50, P.short ? 22 : 26);
      if (P.bun) ell(x + 2, y - 78, 22, 20);
      face(x, y + 6, 50, mood, {});
      if (P.glasses) { ctx.strokeStyle = '#3A2A22'; ctx.lineWidth = 5; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(x + sg * 22, y, 19, 0, 7); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(x - 4, y); ctx.lineTo(x + 4, y); ctx.stroke(); }
    };
    const w0 = Math.min(820, cvW(m[0], 150) + 110); av(120, 520, md[0], who[0]); bub(190 + w0 / 2 + 10, 540, w0, 250, '#FFFFFF', true); cvT(m[0], 200 + w0 / 2, 595, 150, { fill: CV_INK, max: w0 - 90 });
    if (m[1]) { const w1 = Math.min(800, cvW(m[1], 74, 800) + 100); av(120, 850, md[0], who[0]); bub(200 + w1 / 2, 850, w1, 150, '#FFFFFF', true); cvT(m[1], 200 + w1 / 2, 880, 74, { fill: CV_INK, weight: 800, max: w1 - 70 }); }
    if (m[2]) { const w2 = Math.min(760, cvW(m[2], 74, 800) + 100); av(960, 1080, md[1], who[1]); bub(880 - w2 / 2, 1080, w2, 150, K[1], false); cvT(m[2], 880 - w2 / 2, 1110, 74, { fill: CV_INK, weight: 800, max: w2 - 70 }); }
    sub({ x: 90, y: 1210, w: 660, h: 600 }, { w: 16 });
    if (c.say) cvTag(c.say, 830, 1420, 110, CV_YEL, CV_INK, -0.08, 44);
    cvBrand(60, 1700, '#FFFFFF', 'rgba(255,255,255,0.16)');
  },
  // lens — the subject under a magnifying glass, a hand-written note pointing at it.  title: line 1 is the note, line 2 the headline; badge
  lens(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#FFD400', '#E5132B'];
    cvFull(K[0]); cvDots('#FFFFFF', 0.28, 70, 18);
    cvT(a, 340, 520, 110, { fill: K[1], rot: -0.1, stroke: '#FFFFFF', sw: 22, max: 560 });
    ctx.strokeStyle = K[1]; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(300, 560); ctx.quadraticCurveTo(250, 650, 330, 720); ctx.stroke(); ctx.beginPath(); ctx.moveTo(330, 720); ctx.lineTo(268, 706); ctx.moveTo(330, 720); ctx.lineTo(322, 656); ctx.stroke();
    ctx.save(); ctx.translate(540, 980); ctx.rotate(0.72); cvR(520, 0, 340, 96, CV_INK, 48); cvR(380, 0, 90, 120, '#FFFFFF', 20); ctx.restore();
    ctx.fillStyle = CV_INK; ell(540, 980, 400, 400); ctx.fillStyle = '#FFFFFF'; ell(540, 980, 372, 372); ctx.fillStyle = c.glass || '#EAF6FF'; ell(540, 980, 334, 334);
    ctx.save(); ctx.beginPath(); ctx.arc(540, 980, 334, 0, 7); ctx.clip(); sub({ x: 540 - 380, y: 980 - 330, w: 760, h: 660 }, { w: 0, shadow: 'rgba(0,0,0,0.2)' }); ctx.restore();
    cvR(540, 1500, 920, 240, CV_INK, 20, -0.04); cvT(b || a, 540, 1568, 200, { rot: -0.04, max: 840 });
    cvTag(c.badge, 850, 1330, 78, K[1], '#FFFFFF', 0.05, 20);
    cvBrand(60, 300, '#FFFFFF', CV_INK);
  },
  // card — one big paper object carrying a number (a calendar leaf, a coupon, a price tag), the subject peering over its top edge.
  // card: { head, big, unit, note }, title line 2 (or badge) on the yellow label
  card(c, sub) {
    const [a, b] = cvLines(c), k = c.card || {}, K = c.colors || ['#FF5A4F', '#E5132B'];
    cvFull(K[0]); ctx.save(); ctx.globalAlpha = 0.22; ctx.fillStyle = '#FFFFFF'; ell(540, 1000, 620, 620); ctx.restore();
    sub({ x: 240, y: 290, w: 600, h: 560 }, { w: 16 });
    stickerize(() => {
      ctx.save(); ctx.translate(590, 1110); ctx.rotate(0.07); cvR(0, 0, 720, 800, '#D9D4CC', 44); ctx.restore();
      ctx.save(); ctx.translate(530, 1110); ctx.rotate(-0.04);
      cvR(0, 0, 740, 820, '#FFFFFF', 44); ctx.fillStyle = '#23262F'; ctx.beginPath(); ctx.roundRect(-370, -410, 740, 150, [44, 44, 0, 0]); ctx.fill();
      if (k.head) cvT(k.head, 0, -310, 76, { fill: '#FFFFFF', max: 640 }); else { ctx.fillStyle = '#FFFFFF'; ell(-190, -335, 30, 30); ell(190, -335, 30, 30); }
      const bw = cvW(String(k.big || ''), 540), uw = k.unit ? cvW(k.unit, 180) : 0, sc = Math.min(1, 640 / (bw + uw + 30)), x0 = -(bw + uw + 30) * sc / 2;
      cvT(String(k.big || ''), x0 + bw * sc / 2, 190, 540 * sc, { fill: '#23262F' }); if (k.unit) cvT(k.unit, x0 + bw * sc + 30 + uw * sc / 2, 130, 180 * sc, { fill: '#23262F' });
      if (k.note) cvT(k.note, 0, 350, 104, { fill: K[1], max: 640 });
      ctx.restore();
    }, { w: 16 });
    cvTag(b || c.badge, 790, 1560, 100, CV_YEL, CV_INK, 0.07, 30);
    cvBrand(60, 300, '#FFFFFF', 'rgba(0,0,0,0.5)');
  },
  // comic — one comic panel: the headline in a burst, the subject in the corner answering in a balloon.  title (2 lines), say
  comic(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#2B63F2', CV_YEL];
    cvFull(K[0]); cvDots('#FFFFFF', 0.16, 46, 9);
    ctx.save(); ctx.translate(540, 800); ctx.globalAlpha = 0.14; ctx.fillStyle = '#FFFFFF'; for (let i = 0; i < 20; i++) { ctx.rotate(Math.PI / 10); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-60, -2000); ctx.lineTo(60, -2000); ctx.fill(); } ctx.restore();
    const burst = (cx, cy, r0, r1, n, col) => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const an = i * Math.PI / n - 0.2, r = i % 2 ? r0 : r1 * (0.9 + 0.2 * h1(i * 3.1)); ctx[i ? 'lineTo' : 'moveTo'](cx + Math.cos(an) * r, cy + Math.sin(an) * r * 0.82); } ctx.closePath(); ctx.fill(); };
    burst(566, 846, 400, 560, 14, CV_INK); burst(540, 820, 400, 560, 14, CV_INK); burst(540, 820, 380, 536, 14, K[1]);
    cvT(a, 520, 780, 300, { fill: CV_INK, rot: -0.06, max: 660 });
    cvT((b || '') + (c.punct ?? '?!'), 560, 1030, 240, { fill: CV_RED, rot: -0.06, stroke: CV_INK, sw: 26, max: 760 });
    sub({ x: 440, y: 1190, w: 660, h: 640 }, { w: 18 });
    if (c.say) { const w = Math.max(300, cvW(c.say, 120) + 150); ctx.fillStyle = CV_INK; ell(300, 1440, w / 2 + 14, 156); ctx.fillStyle = '#FFFFFF'; ell(300, 1440, w / 2, 142);
      ctx.fillStyle = CV_INK; ctx.beginPath(); ctx.moveTo(300 + w / 2 - 80, 1500); ctx.lineTo(300 + w / 2 + 50, 1540); ctx.lineTo(300 + w / 2 - 90, 1560); ctx.fill(); ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(300 + w / 2 - 90, 1490); ctx.lineTo(300 + w / 2 + 24, 1534); ctx.lineTo(300 + w / 2 - 100, 1546); ctx.fill();
      cvT(c.say, 300, 1482, 120, { fill: CV_INK }); }
    cvBrand(60, 300, CV_INK, '#FFFFFF');
  },
  // minimal — one thing on a flat colour and a huge question mark.  title: line 1 top left, line 2 bottom left
  minimal(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#0B7A66', CV_YEL];
    cvFull(K[0]);
    cvT(c.mark || '?', 820, 1640, 900, { fill: K[1], rot: 0.2 });
    const [w] = cvT(a, 80, 520, 170, { align: 'left', fill: '#FFFFFF', max: 900 }); cvR(80 + w / 2, 566, w, 16, K[1], 8);
    sub({ x: 110, y: 650, w: 800, h: 780 }, { w: 14, dy: 22, blur: 36 });
    if (b) cvT(b, 80, 1560, 110, { align: 'left', fill: '#FFFFFF', weight: 800, max: 700 });
    cvBrand(60, 300, '#FFFFFF', 'rgba(0,0,0,0.3)');
  },
  // number — one enormous number, the subject lying across it.  number, unit (the black strip under it), badge
  number(c, sub) {
    const K = c.colors || ['#FF9A00', '#E8127C'];
    const g = ctx.createLinearGradient(0, 240, W, 1680); g.addColorStop(0, K[0]); g.addColorStop(1, K[1]); cvFull(g);
    const num = String(c.number || ''), long = cvW(num, 880) > 1300;
    cvT(num, 540, long ? 860 : 1090, 880, { fill: '#FFFFFF', shadow: ['rgba(0,0,0,0.32)', 18, 18], ls: long ? -10 : -40, max: 1000 });
    sub(long ? { x: 300, y: 900, w: 660, h: 560 } : { x: 240, y: 880, w: 640, h: 620 }, { w: 16 });
    if (c.unit) { const w = Math.min(900, cvW(c.unit, 160) + 120); cvR(540, 1560, w, 200, CV_INK, 24, -0.04); cvT(c.unit, 540, 1614, 160, { rot: -0.04, max: w - 90 }); }
    cvTag(c.badge, 830, 400, 80, CV_YEL, CV_INK, 0.06, 60);
    cvBrand(60, 300, '#FFFFFF', 'rgba(0,0,0,0.4)');
  },
  // magazine — the channel's name as a masthead, the subject as the cover star, the title as cover lines.  title (2 lines), badge, lines: [up to two small lines]
  magazine(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#8FD3F4', '#D5121F'], name = TL.meta.channel || TL.meta.series || '';
    cvFull(K[0]);
    const m = name.match(/^(.*?)(\+\d+)?$/) || [0, name, ''];
    cvT(m[1], m[2] ? 500 : 540, 500, 210, { fill: K[1], fam: CVS, ls: -6, max: m[2] ? 820 : 980 }); if (m[2]) cvT(m[2], 960, 500, 150, { fill: K[1], fam: CVS });
    cvT(TL.meta.series || '', 1020, 580, 40, { fill: CV_INK, align: 'right', weight: 700 });
    sub(c.close ? { x: 40, y: 620, w: 1040, h: 1160 } : { x: 190, y: 600, w: 860, h: 760 }, { w: 0, dy: 20, blur: 40, shadow: 'rgba(0,40,80,0.35)' });
    cvT(a, 60, 1410, 230, { align: 'left', fill: '#FFFFFF', stroke: CV_INK, sw: 30, max: 620 });
    if (b) cvT(b, 60, 1640, 230, { align: 'left', fill: CV_YEL, stroke: CV_INK, sw: 30, max: 620 });
    if (c.badge) { const w = cvW(c.badge, 70) + 60; cvR(1020 - w / 2, 1410, w, 100, K[1], 10); cvT(c.badge, 1020 - w / 2, 1440, 70, {}); }
    (c.lines || []).slice(0, 2).forEach((s, i) => cvT(s, 1020, 1560 + i * 70, 46, { align: 'right', fill: CV_INK, weight: 800, max: 420 }));
  },
  // vs — two of the same thing side by side, one way and the other, with a VS between them.  title (2 lines, over the top), sides: [left label, right label],
  // marks: ['ok' | 'no' | '?', …] (a round mark on each panel; leave out for none). The cover drawing is called once per side, S.side = 0 | 1
  vs(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#FFD84A', '#5AB4FF'], sides = c.sides || [], marks = c.marks || [];
    cvFull(CV_INK);
    ctx.fillStyle = K[0]; ctx.beginPath(); ctx.moveTo(0, 680); ctx.lineTo(600, 680); ctx.lineTo(480, H); ctx.lineTo(0, H); ctx.fill();
    ctx.fillStyle = K[1]; ctx.beginPath(); ctx.moveTo(600, 680); ctx.lineTo(W, 680); ctx.lineTo(W, H); ctx.lineTo(480, H); ctx.fill();
    ctx.strokeStyle = CV_INK; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(600, 680); ctx.lineTo(480, H); ctx.stroke();
    cvT(a, 540, 440, 120, { fill: '#FFFFFF', max: 960 });
    cvT(b || '', 540, 610, 150, { fill: CV_YEL, max: 980 });
    [0, 1].forEach(i => sub({ x: i ? 545 : -5, y: 720, w: 540, h: 700 }, { w: 14 }, { side: i }));
    sides.slice(0, 2).forEach((s, i) => cvTag(s, i ? 790 : 270, 1530, 80, CV_INK, i ? K[1] : K[0], i ? 0.04 : -0.04, 20));
    marks.slice(0, 2).forEach((m, i) => {
      if (!m) return; const x = i ? 960 : 120, y = 800, R = 70, col = m === 'ok' ? '#07C160' : m === 'no' ? CV_RED : CV_INK;
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ell(x + 6, y + 8, R, R); ctx.fillStyle = col; ell(x, y, R, R); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
      if (m === 'ok') { ctx.moveTo(x - 30, y + 2); ctx.lineTo(x - 8, y + 26); ctx.lineTo(x + 32, y - 22); ctx.stroke(); }
      else if (m === 'no') { ctx.moveTo(x - 26, y - 26); ctx.lineTo(x + 26, y + 26); ctx.moveTo(x + 26, y - 26); ctx.lineTo(x - 26, y + 26); ctx.stroke(); }
      else cvT(String(m), x, y + 34, 96, {});
    });
    ctx.fillStyle = CV_INK; ell(540, 1090, 118, 118); ctx.fillStyle = '#FFFFFF'; ell(540, 1090, 100, 100); ctx.fillStyle = CV_INK; ell(540, 1090, 90, 90);
    cvT('VS', 540, 1124, 100, { fill: CV_YEL, fam: '"Montserrat"', rot: -0.08 });
    cvBrand(60, 300, CV_INK, '#FFFFFF');
  },
  // alert — a phone's pop-up over a lock screen: the subject is the picture behind it, the title the dialog.  title: line 1 the dialog's title, line 2 its
  // big message; buttons: [left, right] (default 知道了 / 为什么?); time (the clock, default 21:36); badge (a red bubble on the dialog's corner)
  alert(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#2D3E8C', '#0A0F2A'], btn = c.buttons || ['知道了', '为什么？'];
    const g = ctx.createLinearGradient(0, 0, W, H); g.addColorStop(0, K[0]); g.addColorStop(1, K[1]); cvFull(g);
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#FFFFFF'; ell(220, 520, 380, 380); ell(900, 1500, 460, 460); ctx.restore();
    cvT(c.time || '21:36', 540, 470, 190, { fill: 'rgba(255,255,255,0.92)', weight: 300, fam: '"Montserrat"' });
    sub({ x: 170, y: 520, w: 740, h: 600 }, { w: 14 });
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 20; cvR(540, 1370, 900, 560, 'rgba(250,250,252,0.97)', 48); ctx.restore();
    ctx.fillStyle = CV_RED; ell(540, 1150, 46, 46); cvT('!', 540, 1176, 70, {});
    cvT(a, 540, 1272, 72, { fill: CV_INK, max: 800 });
    cvT(b || '', 540, 1420, 132, { fill: CV_RED, max: 820 });
    ctx.fillStyle = '#D5D7DE'; ctx.fillRect(90, 1500, 900, 4); ctx.fillRect(538, 1500, 4, 150);
    cvT(btn[0] || '', 315, 1600, 64, { fill: '#2F6BFF', weight: 500, max: 380 });
    cvT(btn[1] || '', 765, 1600, 64, { fill: '#2F6BFF', weight: 900, max: 380 });
    if (c.badge) cvTag(c.badge, 880, 1110, 60, CV_RED, '#FFFFFF', 0.08, 40);
    cvBrand(60, 300, '#FFFFFF', 'rgba(255,255,255,0.18)');
  },
  // exam — a question on a test sheet, options under it, the teacher's red pen asking back.  title (the question, 1–2 lines), options: [≤ 3 choices],
  // pick (index of the one circled in red; leave out for none), note (the red handwritten word, default 为啥？), score (the circled mark, default ?)
  exam(c, sub) {
    const [a, b] = cvLines(c), opts = (c.options || []).slice(0, 3), RED = '#E02424', HAND = '"Hand","Noto Sans CJK SC"';
    cvFull('#FBF8EF');
    ctx.fillStyle = 'rgba(70,120,200,0.16)'; for (let y = 300; y < H; y += 76) ctx.fillRect(0, y, W, 3);
    ctx.fillStyle = 'rgba(224,36,36,0.45)'; ctx.fillRect(118, 0, 4, H);
    cvT((TL.meta.channel || '') + ' · 随堂小测', 160, 330, 40, { align: 'left', fill: '#6B6E78', weight: 700 });
    ctx.save(); ctx.translate(900, 360); ctx.rotate(-0.15); ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, 110, 92, 0, 0, 7); ctx.stroke(); ctx.restore();
    cvT(c.score || '?', 900, 400, 120, { fill: RED, fam: HAND, rot: -0.15 });
    const qs = b ? [a, b] : [a]; let y = 540;
    qs.forEach((s, i) => { cvT((i ? '' : '1. ') + s, i ? 226 : 160, y, 104, { align: 'left', fill: CV_INK, max: i ? 800 : 866 }); y += 136; });
    y += 30;
    opts.forEach((s, i) => {
      const L = 'ABC'[i] + '. ';
      cvT(L + s, 200, y, 74, { align: 'left', fill: '#2B2E38', weight: 700, max: 820 });
      if (c.pick === i) { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(225, y - 26, 60, 52, -0.2, 0.3, 6.6); ctx.stroke(); ctx.restore(); }
      y += 108;
    });
    sub({ x: 470, y: Math.max(1080, y - 20), w: 580, h: 1660 - Math.max(1080, y - 20) }, { w: 16 });
    cvT(c.note || '为啥？', 280, 1520, 140, { fill: RED, fam: HAND, rot: -0.1 });
    ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(160, 1560); for (let x = 160; x <= 420; x += 20) ctx.lineTo(x, 1560 + (x / 20 % 2 ? 10 : -6)); ctx.stroke();
  },
  // newspaper — a special-edition front page: the channel as the masthead, the title as the headline, the subject as the front-page photo.
  // title (2 lines), stamp (the red seal, default 号外), caption (under the photo; default the badge)
  newspaper(c, sub) {
    const [a, b] = cvLines(c), PAPER = '#F1EBDC', SER = CVS, d = String(TL.meta.date || '').split('-');
    cvFull(PAPER);
    cvT(TL.meta.channel || TL.meta.series || '', 540, 380, 120, { fill: CV_INK, fam: SER, ls: 4, max: 900 });
    ctx.fillStyle = CV_INK; ctx.fillRect(60, 410, 960, 8); ctx.fillRect(60, 428, 960, 3); ctx.fillRect(60, 478, 960, 3);
    cvT((d.length === 3 ? `${+d[0]}年${+d[1]}月${+d[2]}日` : '') + '　·　' + (TL.meta.series || '') + '　·　今日一版', 540, 466, 30, { fill: '#3A3A3A', weight: 700, max: 940 });
    cvT(a, 540, 620, 130, { fill: CV_INK, fam: SER, max: 960 });
    cvT(b || '', 540, 800, 190, { fill: CV_INK, fam: SER, max: 980 });
    const P = { x: 70, y: 860, w: 940, h: 640 };
    ctx.fillStyle = '#D9D2C0'; ctx.fillRect(P.x, P.y, P.w, P.h);
    ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#8A7E62'; for (let yy = P.y + 8; yy < P.y + P.h; yy += 16) for (let xx = P.x + ((yy / 16) % 2 ? 8 : 0); xx < P.x + P.w; xx += 16) { ctx.beginPath(); ctx.arc(xx, yy, 3, 0, 7); ctx.fill(); } ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.rect(P.x, P.y, P.w, P.h); ctx.clip(); sub({ x: P.x + 40, y: P.y + 20, w: P.w - 80, h: P.h - 40 }, { w: 0, shadow: 'rgba(60,40,10,0.3)' }); ctx.restore();
    ctx.strokeStyle = CV_INK; ctx.lineWidth = 4; ctx.strokeRect(P.x, P.y, P.w, P.h);
    const cap = c.caption || c.badge; if (cap) cvT('▲ ' + cap, P.x, P.y + P.h + 56, 40, { align: 'left', fill: '#3A3A3A', weight: 700, max: 900 });
    ctx.fillStyle = 'rgba(21,22,26,0.22)'; for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) ctx.fillRect(70 + j * 485, 1610 + i * 30, j ? 455 : 470 - i * 120, 12);
    ctx.save(); ctx.translate(960, 1440); ctx.rotate(0.14); ctx.scale(0.8, 0.8); ctx.fillStyle = 'rgba(241,235,220,0.9)'; ctx.fillRect(-92, -150, 184, 300); ctx.strokeStyle = CV_RED; ctx.lineWidth = 8; ctx.strokeRect(-92, -150, 184, 300); ctx.lineWidth = 3; ctx.strokeRect(-80, -138, 160, 276);
    const st = c.stamp || '号外'; [...st].slice(0, 3).forEach((ch, i, arr) => cvT(ch, 0, -138 + (i + 0.5) * 276 / arr.length + 40, 108, { fill: CV_RED, fam: SER })); ctx.restore();
  },
  // polaroid — an instant photo pinned on a cork board, a sticky note beside it.  title: line 1 written under the photo, line 2 on the note (the headline)
  polaroid(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#7EC8E3', '#FFE45C'], HAND = '"Hand","Noto Sans CJK SC"';
    cvFull('#B98A55');
    for (let i = 0; i < 140; i++) { ctx.fillStyle = i % 2 ? 'rgba(90,55,20,0.18)' : 'rgba(255,230,190,0.16)'; ell(h1(i * 3.7) * W, 240 + h1(i * 9.1) * 1500, 4 + h1(i) * 7, 3 + h1(i * 2) * 5); }
    ctx.save(); ctx.translate(520, 860); ctx.rotate(-0.045);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; ctx.fillStyle = '#FDFDFB'; ctx.fillRect(-410, -500, 820, 960); ctx.restore();
    ctx.fillStyle = K[0]; ctx.fillRect(-370, -460, 740, 700);
    ctx.restore();
    ctx.save(); ctx.translate(520, 860); ctx.rotate(-0.045); ctx.beginPath(); ctx.rect(-370, -460, 740, 700); ctx.restore(); ctx.save(); ctx.clip();
    sub({ x: 170, y: 420, w: 700, h: 660 }, { w: 0, shadow: 'rgba(0,0,0,0.25)' }); ctx.restore();
    cvT(a, 520, 1270, 92, { fill: '#23262F', fam: HAND, rot: -0.045, max: 720 });
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ell(528, 388, 26, 18); ctx.fillStyle = '#E23B3B'; ell(520, 372, 30, 30); ctx.fillStyle = '#FF8A8A'; ell(510, 362, 10, 10);
    ctx.save(); ctx.translate(700, 1480); ctx.rotate(0.07);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 20; ctx.shadowOffsetY = 10; ctx.fillStyle = K[1]; ctx.fillRect(-300, -170, 600, 340); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(-90, -196, 180, 56);
    cvT(b || '', 0, 46, 130, { fill: '#1B1C22', fam: HAND, max: 540 });
    ctx.restore();
    if (c.badge) cvTag(c.badge, 230, 1490, 56, CV_INK, '#FFFFFF', -0.06, 14);
    cvBrand(60, 300, '#FFFFFF', 'rgba(0,0,0,0.35)');
  },
  // movie — a film poster: the subject lit like the star, the title in gold, a credits block.  title (line 1 small over line 2), tagline (the line at the top),
  // cast (who stars, e.g. 一滴红油), badge (a gold round sticker)
  movie(c, sub) {
    const [a, b] = cvLines(c), K = c.colors || ['#3A1216', '#FFB23E'];
    const g = ctx.createRadialGradient(540, 820, 60, 540, 900, 1250); g.addColorStop(0, K[0]); g.addColorStop(1, '#050507'); cvFull(g);
    ctx.save(); ctx.globalAlpha = 0.12; ctx.fillStyle = '#FFF2D0'; ctx.beginPath(); ctx.moveTo(380, 0); ctx.lineTo(700, 0); ctx.lineTo(980, 1300); ctx.lineTo(100, 1300); ctx.fill(); ctx.restore();
    if (c.tagline) cvT(c.tagline, 540, 420, 44, { fill: 'rgba(255,255,255,0.85)', weight: 500, ls: 10, max: 960 });
    sub({ x: 110, y: 460, w: 860, h: 780 }, { w: 0, shadow: K[1], blur: 70, dy: 0 });
    const vg = ctx.createLinearGradient(0, 1100, 0, 1400); vg.addColorStop(0, 'rgba(5,5,7,0)'); vg.addColorStop(1, 'rgba(5,5,7,0.9)'); ctx.fillStyle = vg; ctx.fillRect(0, 1100, W, 400);
    cvT(a, 540, 1320, 84, { fill: '#FFFFFF', weight: 700, ls: 8, max: 960 });
    const tg = ctx.createLinearGradient(0, 1380, 0, 1560); tg.addColorStop(0, '#FFF1B8'); tg.addColorStop(0.5, K[1]); tg.addColorStop(1, '#B4610E');
    ctx.save(); ctx.shadowColor = 'rgba(255,170,60,0.55)'; ctx.shadowBlur = 40; cvT(b || '', 540, 1530, 196, { fill: tg, max: 980 }); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(140, 1585, 800, 2);
    cvT(['主演　' + (c.cast || ''), '出品　' + (TL.meta.channel || '')].filter(s => !s.endsWith('　')).join('　｜　'), 540, 1640, 36, { fill: 'rgba(255,255,255,0.75)', weight: 500, ls: 2, max: 960 });
    if (c.badge) { ctx.save(); ctx.translate(900, 560); ctx.rotate(0.15); ctx.fillStyle = K[1]; ell(0, 0, 100, 100); ctx.strokeStyle = '#3A1E05'; ctx.lineWidth = 4; ctx.setLineDash([8, 8]); ctx.beginPath(); ctx.arc(0, 0, 86, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
      const B = fitLines(c.badge, 150, [52, 44, 38, 32], 2, { weight: 900, color: '#3A1E05', hi: '#3A1E05' }); ctx.save(); ctx.translate(900, 560); ctx.rotate(0.15); B.lines.forEach((ln, i) => segsA(ln, 0, B.size * 0.36 - (B.lines.length - 1) * B.size * 0.58 + i * B.size * 1.16, { size: B.size, weight: 900, align: 'center' })); ctx.restore(); }
    cvBrand(60, 300, '#FFFFFF', 'rgba(255,255,255,0.15)');
  },
};
const coverLayout = c => (PORTRAIT && c && c.layout && COVER_LAYOUT[c.layout]) || null;
// the episode's own cover drawing (HERO[cover.draw]) placed in `box` and cut out like a sticker; o: stickerize's options
function coverSubject(c, box, o, extra) {
  if (!c.draw || typeof HERO[c.draw] !== 'function') { if (c.draw) G.errors.cover = `cover.draw: hero.js has no HERO.${c.draw}`; return; }
  const now = G.t, depth = G.depth, sc = TL.scenes.find(s => s.type === 'hero' && !s.props.useFallback && HERO[s.props.name]) || TL.scenes[0], tt = clamp(sc.t0 + (c.at ?? 1e9), sc.t0 + 0.05, sc.t1 - 0.3);
  stickerize(() => {
    const S = Object.assign(sceneContext(sc, tt), { box, cover: true, wide: false, layout: c.layout }, extra);
    G.t = tt; G.art = true; G.noGround = true;
    try { HERO[c.draw](S); } catch (e) { G.errors.cover = String(e && e.stack || e).slice(0, 400); while (G.depth > depth + 1) ctx.restore(); }
    G.art = false; G.noGround = false; G.t = now;
  }, o);
}
function drawCover() {
  const c = COVER, P = { ...(COVER_POS[c.pos] || Object.values(COVER_POS)[0]) }, was = G.counting;
  G.counting = false;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (coverLayout(c)) { const art = G.art; G.art = false; ctx.translate(0, COVER_LAYOUT_Y); coverLayout(c)(c, (box, o, extra) => coverSubject(c, box, o, extra)); G.art = art; ctx.restore(); G.counting = was; return; }
  const own = coverOwn(c);                                    // its own picture is composed around the title already: not reframed, not dimmed
  coverPicture(c, c.zoom ?? (own ? 1 : P.zoom), c.dx ?? (own ? 0 : P.dx), c.dy ?? (own ? 0 : P.dy), P.box);
  if (P.dim && !own) { ctx.fillStyle = rgba(COL.bg, P.dim); ctx.fillRect(0, 0, W, H); }
  if (c.image) credit(c.image, W - 24, H - 22);
  if (P.scrim && !own) { const g = ctx.createLinearGradient(P.scrim[0], P.scrim[1], P.scrim[2], P.scrim[3]); g.addColorStop(0, rgba(COL.bg, 0.96)); g.addColorStop(0.45, rgba(COL.bg, 0.8)); g.addColorStop(1, rgba(COL.bg, 0)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  coverTitle(c, P);
  ctx.restore();
  G.counting = was;
}
// Optional landscape cover (1920×1080) for a portrait film: the title on the left,
// the hero picture's safe area on the right at full size. Not part of the film — tools/render.mjs --cover --wide saves it as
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
  let shot = coverFrame.kept;
  if (coverLayout(COVER) && !shot) {                         // stickerize cannot work under the clip below: draw the cover whole, keep it, put the film's frame back
    const film = new OffscreenCanvas(W, H), pend = MEDIA.pending.length; film.getContext('2d').drawImage(cv, 0, 0);
    try { drawCover(); } catch (e) { G.errors.cover = String(e && e.stack || e).slice(0, 400); while (G.depth > depth) ctx.restore(); }
    shot = new OffscreenCanvas(W, H); shot.getContext('2d').drawImage(cv, 0, 0);
    if (MEDIA.pending.length === pend) coverFrame.kept = shot;   // keep it only once every picture in it has loaded (a Blender still loads on the next pass)
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.clearRect(0, 0, W, H); ctx.drawImage(film, 0, 0);
  }
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H + y); ctx.clip();
  if (shot) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.drawImage(shot, 0, 0); }
  else try { drawCover(); } catch (e) { G.errors.cover = String(e && e.stack || e).slice(0, 400); while (G.depth > depth + 1) ctx.restore(); }
  ctx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  if (k > 0) { ctx.fillStyle = COL.accent; ctx.fillRect(0, H + y - 6, W, 6); }
}
