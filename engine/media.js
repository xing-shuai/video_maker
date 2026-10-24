'use strict';
// Photos and video clips fetched by tools/assets.mjs (<ep>/assets/assets.json, copied into TIMELINE.assets).
// Photos are decoded before the first frame; clip frames are loaded on demand by renderFrame() (see main.js).

const ASSETS = TL.assets || {};
const IMG = {};                               // key -> decoded photo
const CLIPF = new Map();                      // "key/n" -> decoded clip frame (small LRU)
const MEDIA = { pending: [] };
G.errors = G.errors || {};

function loadImage(url) { const im = new Image(); im.src = url; return im.decode().then(() => im); }
MEDIA.ready = Promise.all(Object.entries(ASSETS).filter(([, a]) => a.kind === 'image').map(([k, a]) =>
  loadImage(`${EP}/assets/${a.file}`).then(im => { IMG[k] = im; }, () => { G.errors['asset:' + k] = 'could not load ' + a.file; })));
MEDIA.flush = () => Promise.all(MEDIA.pending.splice(0).map(([id, url]) => loadImage(url).then(im => {
  CLIPF.set(id, im);
  while (CLIPF.size > 90) CLIPF.delete(CLIPF.keys().next().value);
}, () => { CLIPF.set(id, null); G.errors['asset:' + id.split('/')[0]] = 'missing frame ' + url; })));

// where a sw×sh picture lands in rect r. o: fit (cover | contain), zoom, focus [fx, fy] (0..1, which part stays in view)
function mediaBox(sw, sh, r, o = {}) {
  const s = (o.fit === 'contain' ? Math.min : Math.max)(r.w / sw, r.h / sh) * (o.zoom || 1), [fx, fy] = o.focus || [0.5, 0.5];
  const w = sw * s, h = sh * s;
  return { x: r.x + (r.w - w) * (w > r.w ? fx : 0.5), y: r.y + (r.h - h) * (h > r.h ? fy : 0.5), w, h };
}
function drawMedia(src, sw, sh, r, o = {}) {
  const b = mediaBox(sw, sh, r, o);
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1; rr(r, o.rad || 0); ctx.clip();
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(src, b.x, b.y, b.w, b.h);
  if (G.media) G.media.push([ctx.getTransform(), r]);      // looks.js keeps its texture pass off photographs
  if (o.tint) { ctx.fillStyle = o.tint; ctx.fillRect(r.x, r.y, r.w, r.h); }
  ctx.restore();
  return b;
}
function mediaMissing(key, r) {
  if (!ASSETS[key]) G.errors['asset:' + key] = 'not in assets.json (add it with tools/assets.mjs)';
  fillR(r, COL.panel, 12); strokeR(r, COL.line, 2, 12);
  return null;
}

// Draw a photo into rect r (clipped). Returns the box the whole picture occupies (use it to pin labels), or null.
// o: fit, zoom, focus, rad, alpha, tint
function img(key, r, o = {}) {
  const im = IMG[key];
  return im ? drawMedia(im, im.naturalWidth, im.naturalHeight, r, o) : mediaMissing(key, r);
}
// Draw the frame of a video clip that belongs at `time` seconds into it. o: as img, plus loop (true | false | 'bounce')
function clip(key, r, time, o = {}) {
  const a = ASSETS[key];
  if (!a || a.kind !== 'clip') return mediaMissing(key, r);
  let n = Math.floor(Math.max(0, time) * a.fps);
  if (o.loop === false) n = Math.min(n, a.frames - 1);
  else if (o.loop === 'bounce' || (o.loop == null && a.frames < 90)) { const m = Math.max(1, a.frames * 2 - 2); n %= m; if (n >= a.frames) n = m - n; }
  else n %= a.frames;
  const id = key + '/' + n, im = CLIPF.get(id);
  if (im === undefined) { MEDIA.pending.push([id, `${EP}/assets/${a.dir}/f${String(n + 1).padStart(4, '0')}.jpg`]); fillR(r, COL.panel, o.rad || 0); return mediaBox(a.w, a.h, r, o); }
  return im ? drawMedia(im, a.w, a.h, r, o) : mediaMissing(key, r);
}
// A shot rendered in Blender (episodes/<id>/blender.py → tools/blender.py → build/blender/<name>/, docs/more/blender.md):
// draws the frame that belongs at the film time S.t into rect r (default: the rect the shot was rendered for), transparent
// where nothing was modelled. A still (vm.still) has one frame. o: as img (fit defaults to contain), plus at (a film time
// to use instead of S.t). Returns the box the frame occupies, or null.
const RENDERS = TL.renders || {};
function renderFrameNo(m, t) {
  if (m.still) return 0;
  let n = Math.round(clamp((t - m.t0) * m.fps, 0, m.frames - 1));
  if (m.have && !m.have.includes(n)) { let best = m.have[0]; for (const h of m.have) if (h <= n) best = h; n = best; }    // drafts render every n-th frame
  return n;
}
function renderRect(m, r) { return r || (m.rect ? { x: m.rect[0], y: m.rect[1], w: m.rect[2], h: m.rect[3] } : { x: 0, y: 0, w: m.w, h: m.h }); }
function render3d(name, S, r, o = {}) {
  const m = RENDERS[name];
  if (!m) { G.errors['render:' + name] = `no Blender shot "${name}" (run python3 tools/blender.py on this episode)`; return null; }
  const n = renderFrameNo(m, o.at ?? (S ? S.t : 0)), id = 'blender:' + name + '/' + n, im = CLIPF.get(id), box = renderRect(m, r), oo = { fit: 'contain', ...o };
  if (im === undefined) { MEDIA.pending.push([id, `${EP}/build/blender/${name}/f${String(n + 1).padStart(4, '0')}.png`]); return mediaBox(m.w, m.h, box, oo); }
  if (!im) return null;
  const b = drawMedia(im, m.w, m.h, box, oo);
  if (G.media) G.media.pop();                // a 3D render takes the look's texture like the rest of the drawing, unlike a photo
  return b;
}
// where an anchor of a Blender shot (vm.shot(..., anchors={key: ...})) is on screen at film time S.t: { x, y, behind }, or null
function anchor(name, key, S, r, o = {}) {
  const m = RENDERS[name], a = m && m.anchors && m.anchors[key];
  if (!a) { G.errors['render:' + name + ':' + key] = `no anchor "${key}" in Blender shot "${name}"`; return null; }
  const p = a[renderFrameNo(m, o.at ?? S.t)]; if (!p) return null;
  const b = mediaBox(m.w, m.h, renderRect(m, r), { fit: 'contain', ...o });
  return { x: b.x + p[0] * b.w, y: b.y + p[1] * b.h, behind: !!p[2] };
}
// photo or clip, whichever the asset is; k (0..1) drives a slow push-in so a still never sits frozen
function media(key, r, S, o = {}) {
  const a = ASSETS[key], k = clamp(S.u / Math.max(1, S.dur)), z = o.zoom || [1, 1.1];
  const oo = { ...o, zoom: Array.isArray(z) ? lerp(z[0], z[1], k) : z, focus: o.focusTo ? [lerp((o.focus || [0.5, 0.5])[0], o.focusTo[0], E.sm(k)), lerp((o.focus || [0.5, 0.5])[1], o.focusTo[1], E.sm(k))] : o.focus };
  return a && a.kind === 'clip' ? clip(key, r, S.u * (o.speed || 1), oo) : img(key, r, oo);
}
// the credit line an openly licensed picture must carry; never counted as on-screen text
function credit(key, x, y, o = {}) {
  const a = ASSETS[key]; if (!a) return;
  const was = G.counting; G.counting = false;
  const s = '图：' + a.credit, size = o.size || 18, w = tw(s, { size }) + 20, rx = o.align === 'left' ? x : x - w;
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 0.9;
  fillR({ x: rx, y: y - size - 6, w, h: size + 14 }, 'rgba(7,8,12,0.62)', 6);
  txt(s, rx + 10, y, { size, color: '#C9CDD6' });
  ctx.restore();
  G.counting = was;
}
