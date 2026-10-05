'use strict';
// What each look draws behind the scene and lays over it. Palettes and card manners are in core.js (LOOKS).
//   back(g)   the still backdrop, painted once into a full-frame canvas
//   over()    a texture pass over the scene, before the HUD and subtitles (chalk dust, print grain)
//   finish()  the last pass over the whole frame (film grain, vignette)
//   sub       subtitle box: [fill, text colour, corner radius]
const dustTile = (rgb, power, peak, cell = 2) => {      // specks of the ground colour: drawn over the scene they bite into lines and type
  const n = 256, c = new OffscreenCanvas(n * cell, n * cell), g = c.getContext('2d'), r = mulberry(23);
  const [R, G_, B_] = rgb.split(',').map(Number), small = new OffscreenCanvas(n, n), sg = small.getContext('2d'), img = sg.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { img.data[i * 4] = R; img.data[i * 4 + 1] = G_; img.data[i * 4 + 2] = B_; img.data[i * 4 + 3] = Math.pow(r(), power) * peak * 255; }
  sg.putImageData(img, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(small, 0, 0, n * cell, n * cell);
  return c;
};
// clip to everything except the photographs drawn this frame
const exceptMedia = () => {
  ctx.beginPath(); ctx.rect(0, 0, W, H);
  for (const [m, r] of G.media || []) [[r.x, r.y], [r.x, r.y + r.h], [r.x + r.w, r.y + r.h], [r.x + r.w, r.y]].forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo'](m.a * x + m.c * y + m.e, m.b * x + m.d * y + m.f));
  ctx.clip('evenodd');
};
const tileOver = (tile, a, jitter, spare) => {
  const n = tile.width, ox = jitter ? Math.floor(h1(Math.floor(G.f / jitter) * 1.7) * n) : 0, oy = jitter ? Math.floor(h1(Math.floor(G.f / jitter) * 2.9 + 4) * n) : 0;
  ctx.save(); if (spare) exceptMedia(); ctx.globalAlpha = a;
  for (let y = -oy; y < H; y += n) for (let x = -ox; x < W; x += n) ctx.drawImage(tile, x, y);
  ctx.restore();
};
const vignette = (c, inner, outer) => {
  const g = ctx.createRadialGradient(W / 2, H / 2, inner, W / 2, H / 2, outer);
  g.addColorStop(0, c.replace(/[\d.]+\)$/, '0)')); g.addColorStop(1, c);
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
};
const hexRGB = h => { const n = parseInt(h.slice(1), 16); return `${(n >> 16) & 255},${(n >> 8) & 255},${n & 255}`; };

const LOOK_FX = {
  night: {
    sub: ['rgba(7,8,12,0.8)', null, 16],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(W / 2, -100, 50, W / 2, -100, 1300);
      gr.addColorStop(0, rgba(COL.accent, 0.12)); gr.addColorStop(1, rgba(COL.accent, 0));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(241,238,230,0.06)';
      for (let y = 24; y < H; y += 48) for (let x = 24; x < W; x += 48) g.fillRect(x - 1, y - 1, 2, 2);
    },
    finish() {
      const ox = Math.floor(h1(G.f * 1.7) * 256), oy = Math.floor(h1(G.f * 2.9 + 4) * 256);
      ctx.save(); ctx.globalAlpha = 0.028;
      for (let y = -oy; y < H; y += 512) for (let x = -ox; x < W; x += 512) ctx.drawImage(NOISE_MONO, x, y);
      ctx.restore();
      vignette('rgba(0,0,0,0.5)', 600, 1250);
    },
  },
  paper: {
    sub: ['rgba(31,39,51,0.9)', '#FBF7EC', 10],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(5);      // paper fibres
      for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, a = r() * 6.3, l = 6 + r() * 22; g.strokeStyle = r() < 0.5 ? 'rgba(120,96,56,0.05)' : 'rgba(255,255,255,0.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      const step = 54;
      for (let i = 0, x = step / 2; x < W; x += step, i++) { g.fillStyle = `rgba(52,84,140,${i % 5 ? 0.07 : 0.14})`; g.fillRect(x, 0, 1.5, H); }
      for (let i = 0, y = step / 2; y < H; y += step, i++) { g.fillStyle = `rgba(52,84,140,${i % 5 ? 0.07 : 0.14})`; g.fillRect(0, y, W, 1.5); }
    },
    over() { tileOver(this.dust || (this.dust = dustTile(hexRGB(COL.bg), 5, 0.55)), 1, 0, true); },
    finish() { tileOver(NOISE_MONO, 0.02, 2); vignette('rgba(110,80,30,0.16)', 620, 1300); },
  },
  chalk: {
    sub: ['rgba(13,20,17,0.82)', null, 12],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(9);      // what the eraser left behind
      for (let i = 0; i < 46; i++) {
        const x = r() * W, y = r() * H, w = 260 + r() * 620, hh = 50 + r() * 130, a = (r() - 0.5) * 0.5;
        g.save(); g.translate(x, y); g.rotate(a);
        const gr = g.createRadialGradient(0, 0, 0, 0, 0, w / 2); gr.addColorStop(0, `rgba(240,240,225,${0.018 + r() * 0.03})`); gr.addColorStop(1, 'rgba(240,240,225,0)');
        g.scale(1, hh / w); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, w / 2, 0, 7); g.fill(); g.restore();
      }
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(240,240,225,${r() * 0.07})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    },
    over() { tileOver(this.dust || (this.dust = dustTile(hexRGB(COL.bg), 2.6, 0.62, 3)), 1, 0, true); },
    finish() { tileOver(NOISE_MONO, 0.03, 2); vignette('rgba(6,12,9,0.5)', 640, 1280); },
  },
  blueprint: {
    sub: ['rgba(5,18,44,0.84)', null, 4],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(W / 2, H * 0.4, 100, W / 2, H * 0.4, 1300); gr.addColorStop(0, 'rgba(70,130,230,0.2)'); gr.addColorStop(1, 'rgba(70,130,230,0)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const step = 36;
      for (let i = 0, x = W / 2 % step; x < W; x += step, i++) { g.fillStyle = `rgba(200,225,255,${i % 5 ? 0.05 : 0.13})`; g.fillRect(x, 0, 1, H); }
      for (let i = 0, y = 0; y < H; y += step, i++) { g.fillStyle = `rgba(200,225,255,${i % 5 ? 0.05 : 0.13})`; g.fillRect(0, y, W, 1); }
      g.strokeStyle = 'rgba(200,225,255,0.3)'; g.lineWidth = 2; g.strokeRect(26, 26, W - 52, H - 52);      // the sheet's border
      g.lineWidth = 1; g.strokeRect(34, 34, W - 68, H - 68);
    },
    finish() { tileOver(NOISE_MONO, 0.025, 1); vignette('rgba(2,10,30,0.5)', 640, 1300); },
  },
  pop: {
    sub: ['#16161A', '#FFFFFF', 8],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      // halftone: dots swelling towards two opposite corners
      for (const [cx, cy, col] of [[W, 0, COL.accent2], [0, H, COL.accent]]) {
        g.fillStyle = rgba(col, 0.2);
        for (let y = 0; y < H; y += 30) for (let x = (y / 30 % 2) * 15; x < W; x += 30) {
          const d = Math.hypot(x - cx, y - cy) / (PORTRAIT ? 1000 : 1100), rad = 10 * (1 - d);
          if (rad > 0.6) { g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
        }
      }
    },
    finish() {},
  },
};
const FX = LOOK_FX[LOOK_NAME] || LOOK_FX.night;
let BACKDROP = null;
function background(t) {
  if (!BACKDROP) { BACKDROP = new OffscreenCanvas(W, H); FX.back(BACKDROP.getContext('2d')); }
  ctx.drawImage(BACKDROP, 0, 0);
}
// a soft shadow that separates type from a picture behind it: black on dark looks, the ground colour on light ones
const shade = a => (COL.dark ? `rgba(0,0,0,${a})` : veil(Math.min(1, a * 1.5)));
