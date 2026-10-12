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
  sky: {
    sub: ['rgba(29,42,57,0.88)', '#FFFFFF', 24],
    back(g) {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#CFE4F6'); gr.addColorStop(0.55, '#E2EEF8'); gr.addColorStop(1, '#EEF6FC');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const r = mulberry(53);      // a few soft clouds, and the theme's colour as a far glow
      const far = g.createRadialGradient(W * 0.85, H * 0.1, 0, W * 0.85, H * 0.1, 700); far.addColorStop(0, rgba(COL.accent, 0.14)); far.addColorStop(1, rgba(COL.accent, 0)); g.fillStyle = far; g.fillRect(0, 0, W, H);
      for (let i = 0; i < 7; i++) {
        const cx = r() * W, cy = r() * H, w = 300 + r() * 420;
        for (let k = 0; k < 5; k++) { const x = cx + (k - 2) * w * 0.2, y = cy + Math.sin(k * 1.9) * 16, rad = w * (0.2 + 0.08 * Math.sin(k * 2.3 + i)), b = g.createRadialGradient(x, y, 0, x, y, rad); b.addColorStop(0, 'rgba(255,255,255,0.5)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      }
    },
    finish() {},
  },
  white: {
    sub: ['rgba(21,23,26,0.9)', '#FFFFFF', 12],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const b = g.createRadialGradient(W * 0.9, H * 0.08, 0, W * 0.9, H * 0.08, 760); b.addColorStop(0, rgba(COL.accent, 0.1)); b.addColorStop(1, rgba(COL.accent, 0)); g.fillStyle = b; g.fillRect(0, 0, W, H);
      g.fillStyle = 'rgba(21,23,26,0.1)';
      for (let y = 30; y < H; y += 60) for (let x = 30; x < W; x += 60) g.fillRect(x - 1, y - 1, 2, 2);
    },
    finish() {},
  },
  notebook: {
    sub: [null, null, 0],      // no box: the type carries an outline in the paper's colour
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(5);
      for (let i = 0; i < 26000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,100,70' : '255,255,255'},${0.03 + r() * 0.05})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
      g.fillStyle = 'rgba(70,90,130,0.16)';      // dotted notebook grid
      for (let y = 30; y < H; y += 60) for (let x = 30; x < W; x += 60) { g.beginPath(); g.arc(x, y, 1.6, 0, 7); g.fill(); }
      const v = g.createRadialGradient(W / 2, H / 2, 500, W / 2, H / 2, 1300); v.addColorStop(0, 'rgba(120,90,40,0)'); v.addColorStop(1, 'rgba(120,90,40,0.16)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    },
    // a circled scene number and the series name, underlined; a pencil line along the bottom that grows, one tick per scene
    hud(t, sc) {
      const M = TL.meta, a = prog(t, 0.4, 1.2), tints = [COL.accent, COL.accent2, COL.mint, COL.sun, COL.hot], tint = tints[sc.idx % tints.length];
      const x = PORTRAIT ? SAFE.x : 56, y = PORTRAIT ? 196 : 58, k = PORTRAIT ? 1.15 : 1;
      ctx.save(); ctx.globalAlpha = a; ctx.lineCap = 'round';
      ctx.fillStyle = rgba(tint, 0.75); ell(x + 26 * k + 3, y + 2, 25 * k, 25 * k);
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x + 26 * k, y, 26 * k, 0.3, 6.9); ctx.stroke();
      txt(String(sc.idx + 1), x + 26 * k, y + 2, { size: 26 * k, weight: 800, align: 'center', base: 'middle' });
      const w = txt(M.series || '', x + 66 * k, y + 10 * k, { size: 26 * k, weight: 700 });
      line(x + 64 * k, y + 22 * k, x + 70 * k + w, y + 21 * k, tint, 3);
      txt((M.date || '').replace(/-/g, '.'), x + 82 * k + w, y + 9 * k, { size: 18 * k, fam: F.mono, weight: 500, color: COL.dim });
      if (M.tag) txt(M.tag, W - x, y + 9 * k, { size: 22 * k, weight: 600, color: COL.dim, align: 'right' });
      const x0 = 56, x1 = W - 56, py = H - 26, px = lerp(x0, x1, t / TL.total);
      line(x0, py, x1, py, COL.faint, 2); line(x0, py, Math.max(x0 + 2, px), py + 1, COL.ink, 4);
      for (const s of TL.scenes) if (s.idx) { const tx = lerp(x0, x1, s.t0 / TL.total); line(tx, py - 8, tx + 1, py + 8, s.t0 <= t ? COL.ink : COL.faint, 2.5); }
      ctx.fillStyle = tint; ell(px, py, 8, 8);
      ctx.restore();
    },
    finish() {},
  },
  memo: {
    sub: [null, null, 0],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(8);
      for (let i = 0; i < 18000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '110,100,80' : '255,255,255'},${0.03 + r() * 0.04})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
    },
    // a marker running dry: specks of the board show through every line and letter
    over() { tileOver(this.dust || (this.dust = dustTile(hexRGB(COL.bg), 5, 0.5)), 1, 0, true); },
    finish() {},
  },
  collage: {
    sub: ['#F7F1E3', '#1B1B1B', 4],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(21);
      for (let i = 0; i < 60000; i++) { g.fillStyle = `rgba(${r() < 0.55 ? '70,45,15' : '255,240,205'},${0.04 + r() * 0.09})`; g.fillRect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5); }
      for (let i = 0; i < 1400; i++) { const x = r() * W, y = r() * H, a = r() * 6.3, l = 6 + r() * 22; g.strokeStyle = `rgba(80,55,20,${0.05 + r() * 0.08})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    },
    // paper grain over everything that was stuck on
    over() { ctx.save(); exceptMedia(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = 0.5; for (let y = 0; y < H; y += 512) for (let x = 0; x < W; x += 512) ctx.drawImage(NOISE_MONO, x, y); ctx.restore(); },
    finish() { vignette('rgba(60,35,5,0.2)', 660, 1300); },
  },
  cream: {
    sub: ['rgba(74,58,54,0.9)', '#FFF8F1', 30],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(31), cs = [COL.accent, COL.accent2, COL.hot, COL.violet, COL.blue];
      for (let i = 0; i < 9; i++) {      // big soft blobs of colour
        const x = r() * W, y = r() * H, rad = 260 + r() * 380, gr = g.createRadialGradient(x, y, 0, x, y, rad), c = cs[i % cs.length];
        gr.addColorStop(0, rgba(c, 0.2)); gr.addColorStop(1, rgba(c, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      }
      for (let i = 0; i < 70; i++) {      // sprinkles
        const x = r() * W, y = r() * H, a = r() * 6.3, c = cs[i % cs.length];
        g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = rgba(c, 0.3); g.beginPath(); g.roundRect(-9, -3, 18, 6, 3); g.fill(); g.restore();
      }
    },
    finish() {},
  },
  storybook: {
    sub: ['rgba(252,249,240,0.95)', '#3A2E52', 20],      // a patch of clean paper, the type in the crayon box's plum
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      let hsh = 0; for (const ch of String(TL.meta.date || '') + String(TL.meta.title || '')) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
      const r = mulberry(61 + hsh % 40), fx = x => (hsh & 1 ? W - x : x);      // each film's sheet is its own: the washes change sides and shape
      // a wash of the theme's two colours, pooled a little darker towards its edge: watercolour laid down before the crayons
      for (const [cx, cy, rx, ry, c] of [[fx(W * 0.84), H * 0.15, W * 0.55, H * 0.2, COL.accent], [fx(W * 0.12), H * 0.84, W * 0.6, H * 0.22, COL.accent2]])
        for (let k = 0; k < 30; k++) { const x = cx + (r() - 0.5) * rx, y = cy + (r() - 0.5) * ry, rad = 110 + r() * 230, b = g.createRadialGradient(x, y, rad * 0.5, x, y, rad); b.addColorStop(0, rgba(c, 0.03)); b.addColorStop(0.88, rgba(c, 0.065)); b.addColorStop(1, rgba(c, 0)); g.fillStyle = b; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
      // the paper's tooth (specks of shadow and of light) and its fibres, which run across the sheet
      for (let i = 0; i < 52000; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '120,96,60' : '255,255,255'},${0.03 + r() * 0.06})`; g.fillRect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2); }
      for (let i = 0; i < 2400; i++) { const x = r() * W, y = r() * H, l = 10 + r() * 44; g.strokeStyle = r() < 0.5 ? 'rgba(120,96,56,0.05)' : 'rgba(255,255,255,0.22)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y + (r() - 0.5) * 3); g.stroke(); }
      const v = g.createRadialGradient(W / 2, H / 2, 520, W / 2, H / 2, 1300); v.addColorStop(0, 'rgba(150,100,40,0)'); v.addColorStop(1, 'rgba(150,100,40,0.13)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    },
    // the tooth shows through whatever was drawn on the sheet, labels included
    over() { tileOver(this.dust || (this.dust = dustTile(hexRGB(COL.bg), 3.4, 0.5)), 1, 0, true); },
    finish() {},
  },
  riso: {
    sub: ['rgba(38,43,120,0.94)', '#FFF9EC', 8],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      let hsh = 0; for (const ch of String(TL.meta.date || '') + String(TL.meta.title || '')) hsh = (hsh * 31 + ch.charCodeAt(0)) >>> 0;
      const fx = x => (hsh & 1 ? W - x : x);
      // a quarter-disc of each of the theme's colours in two opposite corners, pale enough to print as a tint of dots; the middle stays clean paper
      for (const [x, y, rad, c, a] of [[fx(W), 0, W * 0.4, COL.accent, 0.22], [fx(0), H, W * 0.52, COL.accent2, 0.2]]) { g.fillStyle = rgba(c, a); g.beginPath(); g.arc(x, y, rad, 0, 7); g.fill(); }
    },
    finish() {},
  },
  kraft: {
    sub: ['rgba(42,29,17,0.9)', '#FBF4E6', 6],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(13);
      for (let y = 0; y < H; y += 7) { g.fillStyle = `rgba(90,60,20,${0.02 + r() * 0.05})`; g.fillRect(0, y, W, 2); }      // the paper's laid lines
      for (let i = 0; i < 2600; i++) { const x = r() * W, y = r() * H, a = r() * 6.3, l = 4 + r() * 20; g.strokeStyle = r() < 0.55 ? `rgba(70,45,15,${0.04 + r() * 0.08})` : 'rgba(255,240,210,0.16)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    },
    over() { tileOver(this.dust || (this.dust = dustTile(hexRGB(COL.bg), 5, 0.5)), 1, 0, true); },
    finish() { vignette('rgba(70,40,10,0.14)', 660, 1300); },
  },
  ink: {
    sub: ['rgba(27,27,27,0.9)', '#F5F1E6', 4],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const r = mulberry(17);
      for (let i = 0; i < 3200; i++) { const x = r() * W, y = r() * H, a = r() * 6.3, l = 8 + r() * 30; g.strokeStyle = r() < 0.5 ? 'rgba(90,80,60,0.045)' : 'rgba(255,255,255,0.25)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
      // far hills in thinned ink along the bottom, a wash of mist over them
      for (let k = 0; k < 4; k++) {
        const base = H - (PORTRAIT ? 330 : 150) + k * (PORTRAIT ? 70 : 34), amp = 120 - k * 18, ph = r() * 9;
        g.fillStyle = `rgba(40,44,48,${0.05 + k * 0.035})`; g.beginPath(); g.moveTo(0, H);
        for (let x = 0; x <= W; x += 12) g.lineTo(x, base - (Math.sin(x * 0.0042 + ph) * 0.5 + 0.5) * amp - Math.sin(x * 0.013 + ph * 2) * amp * 0.22 - Math.sin(x * 0.031 + ph) * 8);
        g.lineTo(W, H); g.fill();
        const mist = g.createLinearGradient(0, base - 30, 0, base + 70); mist.addColorStop(0, 'rgba(241,237,225,0)'); mist.addColorStop(1, 'rgba(241,237,225,0.75)'); g.fillStyle = mist; g.fillRect(0, base - 30, W, 100);
      }
    },
    over() { tileOver(this.dust || (this.dust = dustTile(hexRGB(COL.bg), 4, 0.5)), 1, 0, true); },
    finish() { vignette('rgba(90,80,50,0.07)', 660, 1300); },
  },
  dusk: {
    sub: ['rgba(20,11,40,0.78)', null, 22],
    back(g) {
      const gr = g.createLinearGradient(0, 0, W * 0.25, H);
      gr.addColorStop(0, '#150E33'); gr.addColorStop(0.45, '#3A1B5E'); gr.addColorStop(0.78, '#8E2F66'); gr.addColorStop(1, '#E0703F');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      const r = mulberry(41);
      for (const [x, y, rad, c, a] of [[W * 0.82, H * 0.14, 520, COL.accent, 0.2], [W * 0.1, H * 0.55, 600, '#FF5FA2', 0.16], [W * 0.7, H * 0.95, 640, '#FFC36B', 0.22]]) {
        const b = g.createRadialGradient(x, y, 0, x, y, rad); b.addColorStop(0, rgba(c, a)); b.addColorStop(1, rgba(c, 0)); g.fillStyle = b; g.fillRect(0, 0, W, H);
      }
      for (let i = 0; i < 160; i++) { const y = Math.pow(r(), 1.8) * H * 0.7; g.fillStyle = `rgba(255,255,255,${0.15 + r() * 0.5})`; g.fillRect(r() * W, y, 1 + r() * 2, 1 + r() * 2); }
    },
    finish() { tileOver(NOISE_MONO, 0.03, 1); vignette('rgba(8,2,20,0.42)', 640, 1300); },
  },
  crt: {
    sub: ['rgba(3,10,6,0.86)', null, 0],
    back(g) {
      g.fillStyle = COL.bg; g.fillRect(0, 0, W, H);
      const gr = g.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, 1200); gr.addColorStop(0, rgba(COL.accent, 0.1)); gr.addColorStop(1, rgba(COL.accent, 0));
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = rgba(COL.accent, 0.07);
      for (let x = 0; x < W; x += 60) g.fillRect(x, 0, 1, H);
      for (let y = 0; y < H; y += 60) g.fillRect(0, y, W, 1);
    },
    over() {      // scanlines, and one brighter band rolling slowly down the tube
      if (!this.lines) { this.lines = new OffscreenCanvas(8, 512); const g = this.lines.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0.3)'; for (let y = 0; y < 512; y += 4) g.fillRect(0, y, 8, 2); }
      ctx.save(); for (let y = 0; y < H; y += 512) ctx.drawImage(this.lines, 0, y, W, 512);
      const by = (G.t * 140) % (H + 400) - 200, gr = ctx.createLinearGradient(0, by - 120, 0, by + 120);
      gr.addColorStop(0, rgba(COL.accent, 0)); gr.addColorStop(0.5, rgba(COL.accent, 0.07)); gr.addColorStop(1, rgba(COL.accent, 0));
      ctx.fillStyle = gr; ctx.fillRect(0, by - 120, W, 240); ctx.restore();
    },
    finish() { tileOver(NOISE_MONO, 0.04, 1); vignette('rgba(0,0,0,0.72)', 560, 1200); },
  },
};
LOOK_FX.memo.hud = LOOK_FX.notebook.hud;
LOOK_FX.storybook.hud = LOOK_FX.notebook.hud;
const FX = LOOK_FX[LOOK_NAME] || LOOK_FX.night;
let BACKDROP = null;
function background(t) {
  if (!BACKDROP) { BACKDROP = new OffscreenCanvas(W, H); FX.back(BACKDROP.getContext('2d')); }
  ctx.drawImage(BACKDROP, 0, 0);
}
// a soft shadow that separates type from a picture behind it: black on dark looks, the ground colour on light ones
const shade = a => (COL.dark ? `rgba(0,0,0,${a})` : veil(Math.min(1, a * 1.5)));

// ---------- art styles: how the scene's shapes are drawn ("art" in episode.json; ?art=<name> overrides it) ----------
// A look decides the ground and the palette; an art style changes the drawing itself, by hooking the scene's fills and strokes
// (fill / stroke) or by reworking the finished picture before the HUD and subtitles go on (post).
const ART_NAME = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('art')) || (TL && TL.meta && TL.meta.art) || 'flat';
const solid = c => typeof c === 'string' && (c[0] === '#' || parseFloat((c.match(/,\s*([\d.]+)\)$/) || [0, 1])[1]) >= 0.6);
const unit = () => { const m = ctx.getTransform(); return Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) || 1; };      // screen px per drawing unit
const smooth = (x, seed) => { const i = Math.floor(x), f = x - i, k = f * f * (3 - 2 * f); return lerp(h1(i + seed * 57.3), h1(i + 1 + seed * 57.3), k) * 2 - 1; };
const SCRATCH = new OffscreenCanvas(W, H), SG = SCRATCH.getContext('2d');
const HATCH = new Map();
function hatch(c) {
  if (!HATCH.has(c)) { const t = new OffscreenCanvas(18, 18), g = t.getContext('2d'); g.strokeStyle = c; g.lineWidth = 4; g.lineCap = 'square'; g.beginPath(); g.moveTo(-4, 22); g.lineTo(22, -4); g.moveTo(-13, 13); g.lineTo(5, -5); g.moveTo(13, 31); g.lineTo(31, 13); g.stroke(); HATCH.set(c, ctx.createPattern(t, 'repeat')); }
  return HATCH.get(c);
}
// A risograph print of whatever is on the canvas. Each pixel is split into how much of each of the look's three inks would print it
// (log colour = sum of density x log ink: colours the inks cannot make drift towards ones they can), then the three plates are
// printed again: each a little off register, mid densities screened into dots at the plate's own angle, the ink grainy and here
// and there missing. The register and the grain jump a few times a second, like sheets coming off the drum.
const RISO = {};
function risoPrint() {
  const w = cv.width, h = cv.height, n = w * h;
  if (RISO.w !== w || RISO.h !== h) {
    const hex = c => { const v = parseInt(c.slice(1), 16); return [v >> 16 & 255, v >> 8 & 255, v & 255]; };
    const P = hex(LOOKS.riso.col.bg), I = (LOOK.inks || LOOKS.riso.inks).map(hex), A = [0, 1, 2].map(j => I.map(c => Math.log(Math.max(c[j], 6) / 255)));
    const [[a, b, c], [d, e, f], [g, hh, i]] = A, det = a * (e * i - f * hh) - b * (d * i - f * g) + c * (d * hh - e * g);
    RISO.inv = [e * i - f * hh, c * hh - b * i, b * f - c * e, f * g - d * i, a * i - c * g, c * d - a * f, d * hh - e * g, b * g - a * hh, a * e - b * d].map(v => v / det);
    RISO.lut = new Float32Array(768); for (let j = 0; j < 3; j++) for (let v = 0; v < 256; v++) RISO.lut[j * 256 + v] = Math.log(Math.max(v, 1) / P[j]);
    RISO.scr = [15, 75, 0].map(deg => {            // a dot screen per plate: ink prints where the density is above it
      const s = new Uint8Array(n), t = deg * Math.PI / 180, cs = Math.cos(t), sn = Math.sin(t), k = 2 * Math.PI / 6.5;
      for (let y = 0, q = 0; y < h; y++) for (let x = 0; x < w; x++, q++) s[q] = 16 + 0.847 * (127.5 + 63.75 * (Math.cos((x * cs + y * sn) * k) + Math.cos((y * cs - x * sn) * k)));
      return s;
    });
    const r = mulberry(77); RISO.grain = new Uint8Array(512 * 512); for (let q = 0; q < 512 * 512; q++) { const v = r(); RISO.grain[q] = v < 0.0025 ? 0 : 150 + v * 105; }      // 0: a pinhole
    // how much ink a wanted density really gets: nothing below a trace, a visible tint for pale colours, a solid from 72% up
    RISO.tone = new Uint8Array(256); for (let v = 0; v < 256; v++) { const d = v / 255; RISO.tone[v] = 255 * (d < 0.03 ? 0 : d < 0.3 ? lerp(0.24, 0.46, (d - 0.03) / 0.27) : d < 0.72 ? lerp(0.46, 1, (d - 0.3) / 0.42) : 1); }
    Object.assign(RISO, { w, h, P, I, d: [0, 1, 2].map(() => new Uint8Array(n)) });
  }
  const img = ctx.getImageData(0, 0, w, h), px = img.data, { inv, lut, P, I, grain, tone } = RISO, [d0, d1, d2] = RISO.d;
  for (let q = 0, p = 0; q < n; q++, p += 4) {
    const a = lut[px[p]], b = lut[256 + px[p + 1]], c = lut[512 + px[p + 2]];
    let x = inv[0] * a + inv[1] * b + inv[2] * c, y = inv[3] * a + inv[4] * b + inv[5] * c, z = inv[6] * a + inv[7] * b + inv[8] * c;
    x = x <= 0 ? 0 : x >= 1 ? 1 : x; y = y <= 0 ? 0 : y >= 1 ? 1 : y; z = z <= 0 ? 0 : z >= 1 ? 1 : z;
    // there is no grey ink: what the three plates share goes to the blue one alone, unless it is dark enough to be the overprint's near-black
    const m = x < y ? (x < z ? x : z) : (y < z ? y : z), key = m * (m < 0.5 ? 1 : m > 0.8 ? 0 : (0.8 - m) / 0.3);
    x = x + key * 0.55; if (x > 1) x = 1; y -= key; z -= key;
    d0[q] = tone[(x * 255) | 0]; d1[q] = tone[(y * 255) | 0]; d2[q] = tone[(z * 255) | 0];
  }
  const step = Math.floor(G.f / 6), kick = k => Math.round(h1(step * 1.7 + k * 9.1) * 2 - 1), gx = Math.floor(h1(Math.floor(G.f / 3) * 2.3) * 512), gy = Math.floor(h1(Math.floor(G.f / 3) * 3.1 + 7) * 512);
  const off = [[2 + kick(0), -1], [-2, 1 + kick(1)], [kick(2), 2]].map(([ox, oy]) => -oy * w - ox);
  for (let k = 0; k < 3; k++) {
    const D = RISO.d[k], S = RISO.scr[k], o = off[k], m0 = 1 - I[k][0] / 255, m1 = 1 - I[k][1] / 255, m2 = 1 - I[k][2] / 255, first = k === 0;
    for (let y = 0, q = 0; y < h; y++) {
      const gr = ((y + gy + k * 131) & 511) * 512;
      for (let x = 0; x < w; x++, q++) {
        const p = q * 4, j = q + o, d = j >= 0 && j < n ? D[j] : 0;
        if (first) { const t = 0.972 + 0.028 * grain[gr + ((x + gx + 257) & 511)] / 255; px[p] = P[0] * t; px[p + 1] = P[1] * t; px[p + 2] = P[2] * t; px[p + 3] = 255; }
        if (d < 10) continue;
        let cov = (d - S[q]) / 26 + 0.5; if (cov <= 0) continue; if (cov > 1) cov = 1;
        const gv = grain[gr + ((x + gx) & 511)]; cov *= gv ? 0.8 + 0.2 * gv / 255 : 0.2;
        px[p] *= 1 - cov * m0; px[p + 1] *= 1 - cov * m1; px[p + 2] *= 1 - cov * m2;
      }
    }
  }
  ctx.putImageData(img, 0, 0);
}
// wax on paper, as a repeating tile in colour c: the wax takes where the paper's tooth stands proud and the crayon is pressed hard
// enough, so the sheet shows through as specks, and the strokes of the colouring-in show as diagonal streaks (kind 0); a line drawn
// with the crayon's point is denser (kind 1). The grain belongs to the sheet, not to the shape: the tile stays put on the screen.
const WAX = new Map();
function wax(c, kind) {
  const key = c + '|' + kind; let pat = WAX.get(key);
  if (!pat) {
    const m = /^#([0-9a-f]{6})$/i.exec(c), q = m ? null : (String(c).match(/[\d.]+/g) || [128, 128, 128]), n = m ? parseInt(m[1], 16) : 0;
    const R = m ? n >> 16 & 255 : +q[0], Gc = m ? n >> 8 & 255 : +q[1], B = m ? n & 255 : +q[2], A = m ? 1 : +(q[3] ?? 1);
    const N = 256, tile = new OffscreenCanvas(N, N), g = tile.getContext('2d'), img = g.createImageData(N, N), d = img.data;
    const lat = (i, j, cells, seed) => h1((((i % cells) + cells) % cells) * 12.9898 + (((j % cells) + cells) % cells) * 78.233 + seed * 37.719);
    const vn = (x, y, cells, seed) => {       // value noise that wraps at the tile's edge
      const fx = x / N * cells, fy = y / N * cells, ix = Math.floor(fx), iy = Math.floor(fy), ux = fx - ix, uy = fy - iy, sx = ux * ux * (3 - 2 * ux), sy = uy * uy * (3 - 2 * uy);
      return lerp(lerp(lat(ix, iy, cells, seed), lat(ix + 1, iy, cells, seed), sx), lerp(lat(ix, iy + 1, cells, seed), lat(ix + 1, iy + 1, cells, seed), sx), sy);
    };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const tooth = 0.5 * vn(x, y, 64, 1) + 0.3 * vn(x, y, 128, 2) + 0.2 * vn(x, y, 32, 3);
      const streak = 0.5 + 0.5 * Math.sin(((x + y) / N * 26 + vn(x, y, 8, 4) * 0.6) * 2 * Math.PI), pass = vn(x, y, 4, 5);
      const press = kind ? 0.74 + 0.1 * pass : 0.52 + 0.22 * streak + 0.16 * pass, a = clamp((tooth - (1 - 1.18 * press)) / 0.14) * (kind ? 1 : 0.88 + 0.12 * streak);
      const i = (y * N + x) * 4; d[i] = R; d[i + 1] = Gc; d[i + 2] = B; d[i + 3] = a * A * 255;
    }
    g.putImageData(img, 0, 0); pat = ctx.createPattern(tile, 'repeat'); WAX.set(key, pat);
  }
  pat.setTransform(ctx.getTransform().inverse());
  return pat;
}
const ART_STYLE = {
  flat: {},
  // hand-drawn: every line wavers a little, and the waver changes a few times a second, like frames drawn one by one
  sketch: {
    post() {
      const boil = Math.floor(G.f / 5), amp = 3.2, per = 46, band = 6;
      ctx.save(); exceptMedia();                                   // photographs stay still: the wobble is for drawings
      SG.clearRect(0, 0, W, H); SG.drawImage(cv, 0, 0);
      for (let y = 0; y < H; y += band) ctx.drawImage(SCRATCH, 0, y, W, band, (smooth(y / per, boil) + 0.5 * smooth(y / 17, boil + 3)) * amp, y, W, band);
      SG.clearRect(0, 0, W, H); SG.drawImage(cv, 0, 0);
      for (let x = 0; x < W; x += band) ctx.drawImage(SCRATCH, x, 0, band, H, x, (smooth(x / per, boil + 9) + 0.5 * smooth(x / 17, boil + 5)) * amp, band, H);
      ctx.restore();
    },
  },
  // pen: the reference hand-drawn manner — marker fill that sits a little off its outline, a pen line gone over twice round every
  // solid shape and along every stroke, the whole drawing wavering and re-settling a few times a second; type stays sharp
  pen: {
    pre() { G.later = []; },
    fill(f, a) {
      if (ctx.globalAlpha < 0.6 || !solid(ctx.fillStyle)) return f(...a);
      const p = a[0] instanceof Path2D ? [a[0]] : [];
      ctx.save(); ctx.shadowColor = ctx.fillStyle; ctx.shadowBlur = 0; ctx.shadowOffsetX = 5; ctx.shadowOffsetY = 4; f(...a);      // the marker pass, off-register
      ctx.shadowColor = rgba(COL.ink, 0.5); ctx.shadowOffsetX = 1.8; ctx.shadowOffsetY = 1.3;                                       // the pen, and its second pass
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 3.5 / unit(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.setLineDash([]); ctx.stroke(...p);
      ctx.restore();
    },
    stroke(f, a) {
      if (ctx.globalAlpha < 0.5 || !solid(ctx.strokeStyle) || ctx.lineWidth * unit() > 14) return f(...a);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 0; ctx.shadowOffsetX = 1.8; ctx.shadowOffsetY = 1.3; f(...a); ctx.restore();
    },
    post() {
      const boil = Math.floor(G.f / 8), amp = 2.8, per = 52, band = 6, list = G.later || []; G.later = null;
      ctx.save(); exceptMedia();                                   // photographs stay still: the wobble is for drawings
      SG.clearRect(0, 0, W, H); SG.drawImage(cv, 0, 0);
      for (let y = 0; y < H; y += band) ctx.drawImage(SCRATCH, 0, y, W, band, (smooth(y / per, boil) + 0.5 * smooth(y / 19, boil + 3)) * amp, y, W, band);
      SG.clearRect(0, 0, W, H); SG.drawImage(cv, 0, 0);
      for (let x = 0; x < W; x += band) ctx.drawImage(SCRATCH, x, 0, band, H, x, (smooth(x / per, boil + 9) + 0.5 * smooth(x / 19, boil + 5)) * amp, band, H);
      ctx.restore();
      for (const [s, x, y, o, m, al] of list) { ctx.save(); ctx.setTransform(m); ctx.globalAlpha = al; txt(s, x, y, o); ctx.restore(); }
    },
  },
  // crayon: a picture book coloured in with wax crayons — every solid shape is filled with wax that lets the paper through, and outlined
  // with a darker crayon (the look's plum, never black); lines are crayon lines; the drawing boils like one redrawn ten times a second,
  // while the type stays sharp
  crayon: {
    pre() { G.later = []; },
    fill(f, a) {
      if (ctx.globalAlpha < 0.6 || !solid(ctx.fillStyle)) return f(...a);
      const c = ctx.fillStyle, p = a[0] instanceof Path2D ? [a[0]] : [];
      ctx.save(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = COL.bg; f(...a);                                     // clean paper under the shape: it hides what lies behind, and it is what shows through the wax
      ctx.fillStyle = wax(c, 0); f(...a);
      ctx.strokeStyle = wax(LOOK.crayon || COL.ink, 1); ctx.lineWidth = 6.5 / unit(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.setLineDash([]); ctx.stroke(...p);
      ctx.restore();
    },
    stroke(f, a) {
      if (ctx.globalAlpha < 0.5 || !solid(ctx.strokeStyle)) return f(...a);
      ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = wax(ctx.strokeStyle, 1); f(...a); ctx.restore();
    },
    post() {
      const boil = Math.floor(G.f / 3), amp = 2.4, per = 60, band = 6, list = G.later || []; G.later = null;
      ctx.save(); exceptMedia();                                   // photographs stay still: the boil is for drawings
      SG.clearRect(0, 0, W, H); SG.drawImage(cv, 0, 0);
      for (let y = 0; y < H; y += band) ctx.drawImage(SCRATCH, 0, y, W, band, (smooth(y / per, boil) + 0.5 * smooth(y / 21, boil + 3)) * amp, y, W, band);
      SG.clearRect(0, 0, W, H); SG.drawImage(cv, 0, 0);
      for (let x = 0; x < W; x += band) ctx.drawImage(SCRATCH, x, 0, band, H, x, (smooth(x / per, boil + 9) + 0.5 * smooth(x / 21, boil + 5)) * amp, band, H);
      ctx.restore();
      for (const [s, x, y, o, m, al] of list) { ctx.save(); ctx.setTransform(m); ctx.globalAlpha = al; txt(s, x, y, o); ctx.restore(); }
    },
  },
  // riso: the finished scene is printed again as a three-ink risograph (see risoPrint); the type is set afterwards and stays sharp
  riso: {
    pre() { G.later = []; },
    post() {
      const list = G.later || []; G.later = null;
      risoPrint();
      for (const [s, x, y, o, m, al] of list) { ctx.save(); ctx.setTransform(m); ctx.globalAlpha = al; txt(s, x, y, o); ctx.restore(); }
    },
  },
  // doodle: a quick pen drawing — every solid shape becomes an outline, its colour only a diagonal hatching inside; the lines waver like pen
  doodle: {
    pre() { G.later = []; },
    fill(f, a) {
      if (ctx.globalAlpha < 0.6 || !solid(ctx.fillStyle)) return f(...a);
      const c = ctx.fillStyle, n = c[0] === '#' ? parseInt(c.slice(1), 16) : 0x808080, lum = (0.3 * (n >> 16 & 255) + 0.59 * (n >> 8 & 255) + 0.11 * (n & 255)) / 255, p = a[0] instanceof Path2D ? [a[0]] : [];
      ctx.save(); ctx.shadowColor = 'transparent';
      ctx.fillStyle = lum < 0.2 ? c : COL.bg; f(...a);                    // paper under the shape, so it still hides what lies behind it
      if (lum >= 0.2 && lum < 0.82) { ctx.fillStyle = hatch(c); f(...a); }
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 5 / unit(); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.setLineDash([]); ctx.stroke(...p);
      ctx.restore();
    },
    // type that was meant to sit on a solid colour now sits on paper: set it in ink
    post() { for (const it of G.later || []) if (it[3] && (it[3].color === COL.on || it[3].color === COL.bg || it[3].color === COL.panel)) it[3] = { ...it[3], color: COL.ink }; ART_STYLE.pen.post(); },
  },
  // comic: a dark outline around every solid shape
  comic: {
    fill(f, a) {
      if (ctx.globalAlpha < 0.6 || !solid(ctx.fillStyle)) return f(...a);
      ctx.save(); ctx.strokeStyle = COL.dark ? '#04050A' : COL.ink; ctx.lineWidth = 8 / unit(); ctx.lineJoin = 'round'; ctx.setLineDash([]); ctx.shadowColor = 'transparent';
      a[0] instanceof Path2D ? ctx.stroke(a[0]) : ctx.stroke(); ctx.restore();
      f(...a);
    },
  },
  // cut paper: every solid shape is a piece of card lying on the ones below it
  cutout: {
    fill(f, a) {
      if (ctx.globalAlpha < 0.6 || !solid(ctx.fillStyle)) return f(...a);
      ctx.save(); ctx.shadowColor = COL.dark ? 'rgba(0,0,0,0.55)' : 'rgba(70,45,20,0.3)'; ctx.shadowBlur = 16; ctx.shadowOffsetX = 3; ctx.shadowOffsetY = 8; f(...a); ctx.restore();
    },
  },
  // line drawing: shapes are outlines in their own colour over a faint tint of it
  line: {
    fill(f, a) {
      if (ctx.globalAlpha < 0.6 || !solid(ctx.fillStyle)) return f(...a);
      const al = ctx.globalAlpha, c = ctx.fillStyle;
      ctx.save(); ctx.globalAlpha = al * 0.16; f(...a); ctx.globalAlpha = al; ctx.strokeStyle = c; ctx.lineWidth = 3.5 / unit(); ctx.lineJoin = 'round'; ctx.setLineDash([]);
      a[0] instanceof Path2D ? ctx.stroke(a[0]) : ctx.stroke(); ctx.restore();
    },
  },
  // neon tube: every stroke glows in its own colour
  neon: {
    stroke(f, a) {
      if (ctx.globalAlpha < 0.4 || !solid(ctx.strokeStyle)) return f(...a);
      ctx.save(); ctx.shadowColor = ctx.strokeStyle; ctx.shadowBlur = 22; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0; f(...a); f(...a); ctx.restore();
    },
  },
  // pixel art: the picture is blocked up into big pixels, the type is then set sharp on top
  pixel: {
    pre() { G.later = []; },
    post() {
      const k = 6, sw = Math.ceil(W / k), sh = Math.ceil(H / k), list = G.later || []; G.later = null;
      SG.imageSmoothingEnabled = true; SG.clearRect(0, 0, sw, sh); SG.drawImage(cv, 0, 0, sw, sh);
      ctx.save(); ctx.imageSmoothingEnabled = false; ctx.drawImage(SCRATCH, 0, 0, sw, sh, 0, 0, sw * k, sh * k); ctx.restore();
      for (const [s, x, y, o, m, al] of list) { ctx.save(); ctx.setTransform(m); ctx.globalAlpha = al; txt(s, x, y, o); ctx.restore(); }
    },
  },
};
const ART_FX = ART_STYLE[ART_NAME] || ART_STYLE.flat;
// the hooks only bite while G.art is set: the scene itself, not the backdrop, HUD, subtitles or cover title
for (const k of ['fill', 'stroke']) if (ART_FX[k]) { const f = ctx[k].bind(ctx); ctx[k] = (...a) => (G.art ? ART_FX[k](f, a) : f(...a)); }
