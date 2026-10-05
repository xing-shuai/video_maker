'use strict';
// Drawing primitives shared by every template and hero scene. Everything is a pure function of time,
// so any frame can be rendered independently (the renderer splits the film across workers).

const TL = window.TIMELINE;
// "format": "portrait" in episode.json makes a 1080×1920 film for short-video platforms; the default is 1920×1080
const PORTRAIT = !!(TL && TL.meta && TL.meta.format === 'portrait');
const W = PORTRAIT ? 1080 : 1920, H = PORTRAIT ? 1920 : 1080, FPS = 30;
// where a scene may put its content. Portrait keeps clear of the platform's own top bar and bottom caption,
// and of the subtitle strip (landscape: y > 930, portrait: y 1350..1490).
const SAFE = PORTRAIT ? { x: 70, y: 240, w: 940, h: 1080 } : { x: 100, y: 110, w: 1720, h: 820 };
const cv = document.getElementById('c');
cv.width = W; cv.height = H;
const ctx = cv.getContext('2d');
const G = { t: 0, f: 0 };

const COL = {
  bg: '#07080C', ink: '#F1EEE6', dim: '#8A90A0', faint: '#3A4050', line: '#1E2433', panel: '#0D1017',
  mint: '#5CF2C8', hot: '#FF5C39', sun: '#FFD23F', violet: '#8B7CFF', blue: '#4DA3FF',
  accent: '#5CF2C8', accent2: '#FFD23F',          // set per episode by applyTheme()
};
const THEMES = {
  mint: { accent: '#5CF2C8', accent2: '#FFD23F', hot: '#FF5C39' },
  ocean: { accent: '#4DA3FF', accent2: '#5CF2C8', hot: '#FF7A59' },
  sunset: { accent: '#FF8A5C', accent2: '#FFD23F', hot: '#FF4D6D' },
  festive: { accent: '#FF5A4D', accent2: '#FFC53D', hot: '#FF8A3D' },
  violet: { accent: '#A78BFA', accent2: '#5CF2C8', hot: '#FF5C39' },
  forest: { accent: '#8BE06A', accent2: '#FFD23F', hot: '#FF7A3D' },
  ice: { accent: '#7DE3F4', accent2: '#C4B5FD', hot: '#FF6B6B' },
};
// theme: a name from THEMES, or { name, accent, accent2, hot } to override individual colours
function applyTheme(th) { Object.assign(COL, THEMES[(th && th.name) || th] || THEMES.mint, typeof th === 'object' && th ? th : {}); delete COL.name; }
applyTheme(TL && TL.meta && TL.meta.theme);      // before any hero.js runs, so colours captured at load time are the episode's
const F = {
  sans: '"Noto Sans CJK SC"', serif: '"Noto Serif CJK SC"',
  disp: 'Montserrat,"Noto Sans CJK SC"', mono: '"JetBrains Mono","Noto Sans Mono CJK SC"',
  emoji: '"Noto Color Emoji"',
};

// ---------- math ----------
const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
const lerp = (a, b, t) => a + (b - a) * t;
const prog = (t, a, b) => clamp((t - a) / (b - a));
const E = {
  out: t => 1 - Math.pow(1 - t, 3),
  out5: t => 1 - Math.pow(1 - t, 5),
  in: t => t * t * t,
  io: t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  sm: t => t * t * (3 - 2 * t),
  back: t => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
};
function mulberry(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const h1 = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rgba(hex, a) { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; }
function mix(a, b, t) {
  const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16);
  const c = s => Math.round(lerp((x >> s) & 255, (y >> s) & 255, t));
  return `rgb(${c(16)},${c(8)},${c(0)})`;
}

// ---------- timeline helpers ----------
const q = id => TL.cues[id].t0;                                   // cue start (global seconds)
const qd = id => TL.cues[id].dur;
const qf = (id, f) => TL.cues[id].t0 + TL.cues[id].dur * f;       // a point f of the way through a cue
const P = (id, dur, delay = 0) => clamp((G.t - q(id) - delay) / dur); // progress since a cue started

// ---------- layout: every element is a bbox [top, left, bottom, right] on a 0..1000 grid ----------
const bx = b => ({ x: b[1] * W / 1000, y: b[0] * H / 1000, w: (b[3] - b[1]) * W / 1000, h: (b[2] - b[0]) * H / 1000 });
const sub = (r, b) => ({ x: r.x + b[1] * r.w / 1000, y: r.y + b[0] * r.h / 1000, w: (b[3] - b[1]) * r.w / 1000, h: (b[2] - b[0]) * r.h / 1000 });
const lerpB = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
const fmtB = b => '[' + b.map(v => String(Math.round(v))).join(', ') + ']';

// ---------- text ----------
const font = (size, weight = 400, fam = F.sans) => `${weight} ${size}px ${fam}`;
function txt(s, x, y, o = {}) {
  ctx.save();
  ctx.font = font(o.size || 32, o.weight || 400, o.fam || F.sans);
  ctx.fillStyle = o.color || COL.ink;
  ctx.globalAlpha *= o.alpha ?? 1;
  ctx.textAlign = o.align || 'left';
  ctx.textBaseline = o.base || 'alphabetic';
  if (o.ls != null) ctx.letterSpacing = o.ls + 'px';
  ctx.fillText(s, x, y);
  const w = ctx.measureText(s).width;
  if (G.counting && ctx.globalAlpha > 0.2) G.chars += Array.from(String(s)).filter(ch => ch.trim()).length;
  ctx.restore();
  return w;
}
function tw(s, o = {}) {
  ctx.save();
  ctx.font = font(o.size || 32, o.weight || 400, o.fam || F.sans);
  if (o.ls != null) ctx.letterSpacing = o.ls + 'px';
  const w = ctx.measureText(s).width;
  ctx.restore();
  return w;
}
// draw [text, color] segments left to right, revealing only the first `n` characters
function segs(list, x, y, o = {}, n = Infinity) {
  let cx = x, left = n;
  for (const [s, c] of list) {
    if (left <= 0) break;
    const part = left >= s.length ? s : Array.from(s).slice(0, Math.floor(left)).join('');
    cx += txt(part, cx, y, { ...o, color: c || o.color });
    left -= Array.from(s).length;
  }
  return cx;
}
const segLen = list => list.reduce((a, [s]) => a + Array.from(s).length, 0);

// ---------- shapes ----------
function rr(r, rad) { ctx.beginPath(); ctx.roundRect(r.x, r.y, r.w, r.h, rad); }
function fillR(r, color, rad = 0, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = color; rr(r, rad); ctx.fill(); ctx.restore(); }
function strokeR(r, color, lw = 2, rad = 0, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; rr(r, rad); ctx.stroke(); ctx.restore(); }
function line(x1, y1, x2, y2, color, lw = 2, a = 1, dash) {
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.lineWidth = lw; if (dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore();
}
function tri(x1, y1, x2, y2, x3, y3) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill(); }
function ell(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }
function pill(s, x, y, o = {}) {
  const size = o.size || 20, padX = o.padX ?? size * 0.7, hgt = o.h || size * 1.9;
  const w = tw(s, { size, weight: o.weight || 600, fam: o.fam || F.sans, ls: o.ls }) + padX * 2;
  const rx = o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x;
  const r = { x: rx, y: y - hgt / 2, w, h: hgt };
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  if (o.bg) fillR(r, o.bg, o.rad ?? hgt / 2);
  if (o.border) strokeR(r, o.border, o.lw || 1.5, o.rad ?? hgt / 2);
  txt(s, rx + padX, y + 1, { size, weight: o.weight || 600, fam: o.fam || F.sans, color: o.color || COL.ink, base: 'middle', ls: o.ls });
  ctx.restore();
  return w;
}

// the film's signature mark: a bounding box with corner ticks and an "id [t, l, b, r]" tag
function wire(r, label, o = {}) {
  const p = o.p ?? 1, a = o.alpha ?? 1;
  if (p <= 0 || a <= 0) return;
  const c = o.color || COL.accent, lw = o.lw || 2;
  ctx.save();
  ctx.globalAlpha *= a; ctx.strokeStyle = c; ctx.lineWidth = lw;
  if (o.fill) { ctx.fillStyle = rgba(c, o.fill); ctx.fillRect(r.x, r.y, r.w, r.h); }
  const per = 2 * (r.w + r.h);
  if (o.dash) ctx.setLineDash(o.dash); else if (p < 1) ctx.setLineDash([per * p, per]);
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  ctx.setLineDash([]);
  if (p > 0.95 && o.ticks !== false) {
    const k = Math.min(o.tick || 12, r.w / 3, r.h / 3);
    ctx.lineWidth = lw + 2; ctx.beginPath();
    for (const [cx, cy, sx, sy] of [[r.x, r.y, 1, 1], [r.x + r.w, r.y, -1, 1], [r.x, r.y + r.h, 1, -1], [r.x + r.w, r.y + r.h, -1, -1]]) {
      ctx.moveTo(cx + sx * k, cy); ctx.lineTo(cx, cy); ctx.lineTo(cx, cy + sy * k);
    }
    ctx.stroke();
  }
  if (label && p > 0.25) {
    const size = o.size || 15, hgt = size + 9;
    const w = tw(label, { size, weight: 600, fam: F.mono }) + 14;
    const ly = o.inside ? r.y : r.y - hgt;
    ctx.globalAlpha *= clamp((p - 0.25) * 4);
    ctx.fillStyle = c; ctx.fillRect(r.x - lw / 2, ly, w, hgt);
    txt(label, r.x - lw / 2 + 7, ly + hgt / 2 + 1, { size, weight: 600, fam: F.mono, color: '#07080C', base: 'middle' });
  }
  ctx.restore();
}

// ---------- noise ----------
function makeNoise(size, seed, colour) {
  const c = new OffscreenCanvas(size, size), g = c.getContext('2d');
  const img = g.createImageData(size, size), r = mulberry(seed);
  for (let i = 0; i < size * size; i++) {
    if (colour) {
      const k = r();
      const pal = k < 0.5 ? [r() * 255, r() * 255, r() * 255] : k < 0.68 ? [92, 242, 200] : k < 0.84 ? [255, 92, 57] : k < 0.94 ? [139, 124, 255] : [241, 238, 230];
      const v = 0.35 + r() * 0.65;
      img.data[i * 4] = pal[0] * v; img.data[i * 4 + 1] = pal[1] * v; img.data[i * 4 + 2] = pal[2] * v; img.data[i * 4 + 3] = 255;
    } else {
      const v = r() * 255;
      img.data[i * 4] = v; img.data[i * 4 + 1] = v; img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c;
}
const NOISE_RGB = makeNoise(256, 7, true);
const NOISE_MONO = makeNoise(512, 11, false);

// blocky colour noise inside a rect; `cell` is the block size in px
function noiseFill(r, cell, alpha, seed = 0) {
  if (alpha <= 0.003 || r.w <= 0 || r.h <= 0) return;
  const k = G.f * 3 + seed * 17;
  const sw = Math.max(1, r.w / cell), sh = Math.max(1, r.h / cell);
  const sx = Math.floor(h1(k) * (256 - Math.min(255, sw))), sy = Math.floor(h1(k + 5.3) * (256 - Math.min(255, sh)));
  ctx.save();
  ctx.globalAlpha *= alpha; ctx.imageSmoothingEnabled = false;
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  ctx.drawImage(NOISE_RGB, sx, sy, Math.min(256 - sx, sw), Math.min(256 - sy, sh), r.x, r.y, r.w, r.h);
  ctx.restore();
}
// "denoise" a region into existence: coarse blocks -> fine grain -> the drawing itself
function reveal(r, p, draw, seed = 0) {
  if (p <= 0) return;
  ctx.save();
  ctx.beginPath(); ctx.rect(r.x - 1, r.y - 1, r.w + 2, r.h + 2); ctx.clip();
  ctx.save(); ctx.globalAlpha *= E.sm(clamp(p * 1.25)); draw(); ctx.restore();
  if (p < 1) noiseFill(r, lerp(30, 3, E.out(p)), Math.pow(1 - p, 1.1) * clamp(p * 6), seed);
  ctx.restore();
}

// ---------- panels ----------
function panel(r, title, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
  fillR(r, o.bg || COL.panel, 14);
  strokeR(r, o.border || COL.line, 1.5, 14);
  if (title) {
    for (let i = 0; i < 3; i++) { ctx.fillStyle = [COL.hot, COL.sun, COL.mint][i]; ctx.globalAlpha *= 0.85; ell(r.x + 26 + i * 20, r.y + 24, 5, 5); ctx.globalAlpha /= 0.85; }
    txt(title, r.x + 96, r.y + 30, { size: 17, fam: F.mono, color: COL.dim, weight: 500 });
    line(r.x, r.y + 48, r.x + r.w, r.y + 48, COL.line, 1.5);
  }
  ctx.restore();
}
function arrow(x1, y1, x2, y2, color, lw = 3, a = 1, head = 14) {
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2 - Math.cos(ang) * head * 0.6, y2 - Math.sin(ang) * head * 0.6); ctx.stroke();
  ctx.translate(x2, y2); ctx.rotate(ang); tri(0, 0, -head, -head * 0.5, -head, head * 0.5);
  ctx.restore();
}
// fit a w×h drawing into rect r (contain), aligned to the rect's bottom or centre
function fit(r, aw, ah, draw, align = 'center') {
  const s = Math.min(r.w / aw, r.h / ah);
  ctx.save();
  ctx.translate(r.x + (r.w - aw * s) / 2, align === 'bottom' ? r.y + r.h - ah * s : r.y + (r.h - ah * s) / 2);
  ctx.scale(s, s);
  draw(s);
  ctx.restore();
}

// ---------- rich text: "*强调*" switches to the accent colour ----------
function rich(s, base = COL.ink, hi = COL.accent) {
  return String(s).split('*').map((part, i) => [part, i % 2 ? hi : base]).filter(x => x[0]);
}
const plain = s => String(s).replace(/\*/g, '');
const segsW = (list, o) => list.reduce((a, [s]) => a + tw(s, o), 0);
// draw segments centred on x (or right-aligned), optionally revealing only n characters
function segsA(list, x, y, o = {}, n = Infinity) {
  const w = segsW(list, o);
  return segs(list, o.align === 'center' ? x - w / 2 : o.align === 'right' ? x - w : x, y, { ...o, align: 'left' }, n);
}
// largest size <= `size` at which the text fits maxW
function fitSize(s, maxW, size, o = {}) { const w = tw(plain(s), { ...o, size }); return w > maxW ? size * maxW / w : size; }
// break rich segments into lines no wider than maxW (CJK breaks anywhere, latin words stay whole)
const NO_START = '，。！？、；：）》”’%…·,.!?;:)';
const WORDS = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter('zh', { granularity: 'word' }) : null;
function wrapSegs(list, maxW, o = {}) {
  const units = [];        // o.words: break between words (headlines, subtitles) rather than between any two characters
  for (const [s, c] of list) for (const u of (o.words && WORDS ? Array.from(WORDS.segment(s), x => x.segment) : s.match(/[A-Za-z0-9_.\-+#@$%&/×]+|\s+|[\s\S]/gu) || [])) units.push([u, c]);
  const lines = [[]]; let w = 0;
  for (const [u, c] of units) {
    if (u === '\n') { lines.push([]); w = 0; continue; }
    const uw = tw(u, o), line = lines[lines.length - 1];
    if (w + uw > maxW + 0.5 && line.length && !NO_START.includes(u) && u.trim()) { lines.push([]); w = 0; }      // half a pixel of slack: ten 92px characters measure 920.0001
    const cur = lines[lines.length - 1];
    if (!cur.length && !u.trim()) continue;
    if (cur.length && cur[cur.length - 1][1] === c) cur[cur.length - 1][0] += u; else cur.push([u, c]);
    w += uw;
  }
  return lines.filter(l => l.length);
}
// wrapped paragraph; returns the number of lines drawn. o: size, weight, fam, lh, align, color, hi, n (chars to reveal)
function para(s, x, y, maxW, o = {}) {
  const lines = wrapSegs(rich(s, o.color || COL.ink, o.hi || COL.accent), maxW, o), lh = o.lh || (o.size || 32) * 1.45;
  let left = o.n ?? Infinity;
  lines.forEach((ln, i) => { if (left > 0) segsA(ln, x, y + i * lh, o, left); left -= segLen(ln); });
  return lines.length;
}
const paraLines = (s, maxW, o = {}) => wrapSegs(rich(s), maxW, o).length;
function emoji(e, x, y, size, a = 1) { txt(e, x, y, { size, fam: F.emoji, align: 'center', base: 'middle', alpha: a }); }

// Split rich text into exactly n lines of similar width. A break right after punctuation is preferred, a break inside an
// emphasised phrase is avoided. Returns null when no split fits maxW.
const BREAK_AFTER = '，。、；：！？,;:!?';
function evenLines(list, n, maxW, o, base) {
  const units = [];
  for (const [s, c] of list) for (const u of Array.from(WORDS.segment(s), x => x.segment)) units.push([u, c, tw(u, o)]);
  const N = units.length, pre = [0], INF = 1e9;
  for (const u of units) pre.push(pre[pre.length - 1] + u[2]);
  if (N < n) return null;
  const target = pre[N] / n;
  const cost = (i, j) => {
    const w = pre[j] - pre[i];
    if ((w > maxW + 0.5 && j - i > 1) || NO_START.includes(units[i][0][0]) || !units[i][0].trim()) return INF;
    let c = ((w - target) / maxW) ** 2;
    if (j < N) { if (BREAK_AFTER.includes(units[j - 1][0].slice(-1))) c -= 0.08; if (units[j - 1][1] === units[j][1] && units[j][1] !== base) c += 0.1; }
    return c;
  };
  const best = Array.from({ length: n + 1 }, () => new Array(N + 1).fill(INF)), from = Array.from({ length: n + 1 }, () => new Array(N + 1).fill(0));
  best[0][0] = 0;
  for (let k = 1; k <= n; k++) for (let j = k; j <= N; j++) for (let i = k - 1; i < j; i++) {
    if (best[k - 1][i] >= INF) continue;
    const c = best[k - 1][i] + cost(i, j);
    if (c < best[k][j]) { best[k][j] = c; from[k][j] = i; }
  }
  if (best[n][N] >= INF) return null;
  const lines = []; lines.cost = best[n][N];
  for (let k = n, j = N; k > 0; k--) {
    const i = from[k][j], line = [];
    for (const [u, c] of units.slice(i, j)) { if (line.length && line[line.length - 1][1] === c) line[line.length - 1][0] += u; else line.push([u, c]); }
    lines.unshift(line); j = i;
  }
  return lines;
}
// Wrap rich text into at most `max` lines no wider than maxW, at the largest of `sizes` that allows it. Lines break between
// words and are evened out, so a headline never ends on one stray character. Returns { size, lines }; draw each line with
// segs / segsA(line, x, y, { size, ... }). o: weight, fam, color, hi
const FIT_CACHE = new Map();
function fitLines(s, maxW, sizes, max = 2, o = {}) {
  const key = [s, maxW, sizes, max, o.weight, o.fam, o.color, o.hi].join('|');
  if (FIT_CACHE.has(key)) return FIT_CACHE.get(key);
  const list = rich(s, o.color || COL.ink, o.hi || COL.accent), at = (z, w) => wrapSegs(list, w, { ...o, size: z, words: true });
  let size = sizes[sizes.length - 1], lines = at(size, maxW);
  // a size fits when the text takes few enough lines and none of them overhangs (the greedy wrap lets a comma hang past the edge)
  const fits = (l, z) => l.length <= max && Math.max(...l.map(x => segsW(x, { ...o, size: z }))) <= maxW + 1;
  for (const z of sizes) { const l = at(z, maxW); if (fits(l, z)) { size = z; lines = l; break; } }
  // a slightly smaller size that needs one line fewer reads better than a big one broken mid-phrase
  for (const z of sizes) { if (z >= size || z < size * 0.82) continue; const l = at(z, maxW); if (l.length < lines.length && fits(l, z)) { size = z; lines = l; break; } }
  if (lines.length > 1) {
    // one more line than strictly needed is worth it when that keeps an emphasised phrase whole or lands a break on a comma
    const ev = n => (WORDS && !String(s).includes('\n') && n <= max ? evenLines(list, n, maxW, { ...o, size }, o.color || COL.ink) : null);
    const e1 = ev(lines.length), e2 = ev(lines.length + 1), even = e1 && e2 ? (e2.cost + 0.03 < e1.cost ? e2 : e1) : e1 || e2;
    if (even) lines = even;
    else for (let w = maxW * 0.96; w > maxW * 0.45; w -= maxW * 0.04) { const l = at(size, w); if (l.length > lines.length) break; lines = l; }
  }
  const widest = Math.max(1, ...lines.map(l => segsW(l, { ...o, size })));
  const out = { size: widest > maxW ? size * maxW / widest : size, lines };      // one unbreakable word wider than the column
  FIT_CACHE.set(key, out);
  return out;
}
