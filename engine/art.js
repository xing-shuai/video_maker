'use strict';
// The running example: a flat-illustrated café poster whose elements live in bounding boxes.
// (All artwork here is drawn by code as a schematic; none of it is model output.)

const PAL = {
  warm: { bg: '#F3E8D6', sky: '#F8DDBB', table: '#D8B48C', edge: '#BF9668', ink: '#1F3D34', cat: '#E58A3A', catLt: '#F8D7AE', catDk: '#B8641E', cup: '#2F5D50', cupLt: '#E9DFCB', coffee: '#4A2F22', sun: '#F2613F', bird: '#3D6FB6', birdDk: '#28508A', beak: '#F2B33D' },
  cool: { bg: '#E6ECF4', sky: '#C9D8EE', table: '#B98A5E', edge: '#8F6540', ink: '#1D2B53', cat: '#F26B5B', catLt: '#FFD9CC', catDk: '#B8443A', cup: '#1D2B53', cupLt: '#F4F6FA', coffee: '#3A2418', sun: '#F2B33D', bird: '#3D6FB6', birdDk: '#28508A', beak: '#F2B33D' },
};

const ART = {
  // ---- the viewer's presence: a hand coming up from the bottom of the picture (theirs), and the phone it holds ----
  // skin and sleeve are fixed colours (p.skin / p.sleeve override them); draw the thing being held first, the hand on top
  hand: { w: 100, h: 150, align: 'bottom', draw(p) {                  // an open hand, fingers together, seen from behind
    const skin = p.skin || '#F2C29B', dk = p.skinDk || '#D99F74';
    ctx.fillStyle = p.sleeve || '#3D6FB6'; rr({ x: 26, y: 112, w: 48, h: 40 }, 8); ctx.fill();
    ctx.fillStyle = skin;
    ctx.save(); ctx.translate(26, 92); ctx.rotate(-0.62); rr({ x: -9, y: -40, w: 18, h: 48 }, 9); ctx.fill(); ctx.restore();      // thumb
    [[22, 42], [36, 50], [50, 48], [64, 38]].forEach(([x, h]) => { rr({ x, y: 62 - h, w: 13.5, h: h + 10 }, 6.5); ctx.fill(); });   // fingers
    rr({ x: 21, y: 56, w: 57.5, h: 62 }, 14); ctx.fill();                                                                            // palm
    ctx.strokeStyle = dk; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const x of [35.5, 49.5, 63.5]) { ctx.beginPath(); ctx.moveTo(x, 30); ctx.lineTo(x, 60); ctx.stroke(); }
  } },
  point: { w: 100, h: 150, align: 'bottom', draw(p) {                 // a hand pointing up with its index finger (to tap, to touch)
    const skin = p.skin || '#F2C29B', dk = p.skinDk || '#D99F74';
    ctx.fillStyle = p.sleeve || '#3D6FB6'; rr({ x: 30, y: 112, w: 48, h: 40 }, 8); ctx.fill();
    ctx.fillStyle = skin;
    rr({ x: 30, y: 4, w: 15, h: 70 }, 7.5); ctx.fill();                                                                              // index finger
    rr({ x: 26, y: 58, w: 56, h: 60 }, 14); ctx.fill();                                                                              // fist
    ctx.save(); ctx.translate(30, 96); ctx.rotate(0.5); rr({ x: -4, y: -30, w: 17, h: 40 }, 8.5); ctx.fill(); ctx.restore();          // thumb across
    ctx.strokeStyle = dk; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (const x of [46.5, 58, 69.5]) { ctx.beginPath(); ctx.moveTo(x, 62); ctx.lineTo(x, 82); ctx.stroke(); }
  } },
  phone: { w: 70, h: 140, align: 'center', draw(p) {                  // a phone, screen towards the viewer (draw on the screen: x 6..64, y 8..132)
    ctx.fillStyle = p.phone || '#1D2230'; rr({ x: 0, y: 0, w: 70, h: 140 }, 11); ctx.fill();
    ctx.fillStyle = p.screen || '#EEF2F8'; rr({ x: 5, y: 7, w: 60, h: 126 }, 7); ctx.fill();
    ctx.fillStyle = p.phone || '#1D2230'; rr({ x: 27, y: 10, w: 16, h: 5 }, 2.5); ctx.fill();
  } },
  cat: { w: 108, h: 120, align: 'bottom', draw(p) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = p.catDk; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(78, 110); ctx.bezierCurveTo(106, 113, 104, 80, 92, 72); ctx.stroke();
    ctx.fillStyle = p.cat;
    ctx.beginPath(); ctx.moveTo(16, 119); ctx.bezierCurveTo(8, 74, 28, 50, 50, 50); ctx.bezierCurveTo(72, 50, 92, 74, 84, 119); ctx.closePath(); ctx.fill();
    ctx.fillStyle = p.catLt; ell(50, 95, 15, 23);
    ctx.fillStyle = p.cat; tri(25, 31, 28, 3, 48, 17); tri(75, 31, 72, 3, 52, 17);
    ctx.fillStyle = p.catLt; tri(31, 24, 32, 12, 41, 19); tri(69, 24, 68, 12, 59, 19);
    ctx.fillStyle = p.cat; ell(50, 38, 27, 23);
    ctx.strokeStyle = p.catDk; ctx.lineWidth = 2.6;
    for (const [x1, x2] of [[50, 50], [42.5, 43.5], [57.5, 56.5]]) { ctx.beginPath(); ctx.moveTo(x1, 17.5); ctx.lineTo(x2, 25); ctx.stroke(); }
    ctx.fillStyle = '#22201E'; ell(40, 38, 3.2, 4.3); ell(60, 38, 3.2, 4.3);
    ctx.fillStyle = '#fff'; ell(41, 36.6, 1, 1.2); ell(61, 36.6, 1, 1.2);
    ctx.fillStyle = '#C7553B'; tri(47.4, 45, 52.6, 45, 50, 48.2);
    ctx.strokeStyle = '#22201E'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(50, 48); ctx.quadraticCurveTo(47, 52.5, 43.5, 50); ctx.moveTo(50, 48); ctx.quadraticCurveTo(53, 52.5, 56.5, 50); ctx.stroke();
    ctx.lineWidth = 0.9; ctx.globalAlpha *= 0.7;
    ctx.beginPath();
    for (const s of [-1, 1]) for (const dy of [-2, 2]) { ctx.moveTo(50 + s * 12, 46 + dy * 0.5); ctx.lineTo(50 + s * 30, 44 + dy * 1.6); }
    ctx.stroke(); ctx.globalAlpha /= 0.7;
    ctx.fillStyle = p.catLt; ell(40, 116, 8, 4.4); ell(60, 116, 8, 4.4);
  } },
  cup: { w: 100, h: 92, align: 'bottom', draw(p, t = 0) {
    ctx.lineCap = 'round';
    ctx.strokeStyle = rgba(p.ink, 0.42); ctx.lineWidth = 2.6;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) {
        const y = 28 - k * 2.1, x = 34 + i * 14 + Math.sin(k * 0.75 + t * 2.2 + i * 1.7) * (1.2 + k * 0.22);
        k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
    ctx.fillStyle = p.cupLt; ell(48, 86, 42, 5.5);
    ctx.strokeStyle = p.cup; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(79, 54, 11, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = p.cup;
    ctx.beginPath(); ctx.moveTo(18, 36); ctx.lineTo(78, 36); ctx.bezierCurveTo(78, 62, 71, 82, 60, 84); ctx.lineTo(36, 84); ctx.bezierCurveTo(25, 82, 18, 62, 18, 36); ctx.fill();
    ctx.fillStyle = p.cupLt; ell(48, 36, 30, 5.2);
    ctx.fillStyle = p.coffee; ell(48, 36.4, 26.5, 3.9);
  } },
  sun: { w: 100, h: 100, align: 'center', draw(p, t = 0) {
    ctx.translate(50, 50);
    ctx.fillStyle = p.sun; ctx.strokeStyle = p.sun; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ell(0, 0, 27, 27);
    ctx.rotate(t * 0.12);
    ctx.beginPath();
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, r1 = 34, r2 = i % 2 ? 41 : 46; ctx.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); }
    ctx.stroke();
  } },
  bird: { w: 124, h: 92, align: 'center', draw(p, t = 0) {
    const flap = Math.sin(t * 7) * 6;
    ctx.fillStyle = p.birdDk; tri(38, 54, 10, 44, 14, 64);
    ctx.fillStyle = p.bird; ell(62, 54, 27, 18); ell(90, 42, 12.5, 12.5);
    ctx.fillStyle = p.beak; tri(100, 38, 114, 43, 100, 47);
    ctx.fillStyle = '#fff'; ell(93, 40, 3.2, 3.2); ctx.fillStyle = '#1b1b1b'; ell(93.6, 40, 1.7, 1.7);
    ctx.fillStyle = p.birdDk;
    ctx.beginPath(); ctx.moveTo(48, 50); ctx.quadraticCurveTo(44, 22 + flap, 30, 8 + flap); ctx.quadraticCurveTo(60, 14 + flap, 76, 48); ctx.closePath(); ctx.fill();
  } },
  logo: { w: 100, h: 100, align: 'center', draw(p) {
    ctx.strokeStyle = p.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(50, 50, 42, 0, 7); ctx.stroke();
    ctx.fillStyle = p.ink; ctx.save(); ctx.translate(50, 50); ctx.rotate(-0.5); ell(0, 0, 17, 26); ctx.restore();
    ctx.strokeStyle = p.bg; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(40, 30); ctx.bezierCurveTo(60, 42, 38, 58, 60, 70); ctx.stroke();
  } },
};

function headline(r, s, color, weight = 900) {
  ctx.save();
  ctx.font = font(100, weight, F.serif);
  const w100 = ctx.measureText(s).width;
  const size = Math.min(r.h * 0.74, 100 * r.w / w100);
  txt(s, r.x + r.w / 2, r.y + r.h / 2, { size, weight, fam: F.serif, color, align: 'center', base: 'middle' });
  ctx.restore();
}

function drawEl(el, r, pal, t = 0) {
  if (el.kind === 'headline') return headline(r, el.text || '早安，慢一点', pal.ink);
  const a = ART[el.kind];
  fit(r, a.w, a.h, () => a.draw(pal, t), a.align);
}

function woodGrain(r, pal) {
  ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  ctx.strokeStyle = rgba(pal.edge, 0.55); ctx.lineWidth = Math.max(1, r.h / 60);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const y = r.y + (i + 0.6) * r.h / n;
    ctx.beginPath();
    for (let k = 0; k <= 24; k++) { const x = r.x + k * r.w / 24; const yy = y + Math.sin(k * 0.55 + i * 2.1) * r.h * 0.035; k ? ctx.lineTo(x, yy) : ctx.moveTo(x, yy); }
    ctx.stroke();
  }
  ctx.restore();
}

// Poster background. o.blue (0..1) crossfades to the blueprint look used while laying out.
function posterBG(r, pal, o = {}) {
  const blue = o.blue ?? 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  if (blue < 1) {
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h * 0.8);
    g.addColorStop(0, pal.bg); g.addColorStop(1, pal.sky);
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    const ty = r.y + r.h * 0.8;
    ctx.fillStyle = pal.table; ctx.fillRect(r.x, ty, r.w, r.h * 0.2);
    if (o.wood) woodGrain({ x: r.x, y: ty, w: r.w, h: r.h * 0.2 }, pal);
    ctx.fillStyle = pal.edge; ctx.fillRect(r.x, ty, r.w, Math.max(2, r.h * 0.006));
    ctx.globalAlpha = 0.06; ctx.drawImage(NOISE_MONO, 0, 0, 512, 512, r.x, r.y, 512 * 1.6, 512 * 1.6); ctx.drawImage(NOISE_MONO, 100, 60, 400, 400, r.x + 512 * 1.6, r.y, 400 * 1.6, 400 * 1.6);
    ctx.globalAlpha = 1;
  }
  if (blue > 0) { ctx.globalAlpha = blue; ctx.fillStyle = '#0B111E'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; }
  ctx.restore();
}

// 0..1000 grid over a rect. p sweeps the grid in from the top-left.
function gridOver(r, p, a = 1, color = COL.mint) {
  if (p <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i <= 20; i++) {
    const major = i % 5 === 0, k = i / 20;
    const lp = clamp(p * 1.6 - k * 0.6);
    if (lp <= 0) continue;
    ctx.strokeStyle = rgba(color, major ? 0.34 : 0.13); ctx.lineWidth = major ? 1.5 : 1;
    ctx.beginPath(); ctx.moveTo(r.x + k * r.w, r.y); ctx.lineTo(r.x + k * r.w, r.y + r.h * lp);
    ctx.moveTo(r.x, r.y + k * r.h); ctx.lineTo(r.x + r.w * lp, r.y + k * r.h); ctx.stroke();
  }
  ctx.restore();
}
function rulers(r, a = 1, color = COL.dim) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha *= a;
  for (let i = 0; i <= 4; i++) {
    const v = String(i * 250), k = i / 4;
    txt(v, r.x + k * r.w, r.y - 12, { size: 15, fam: F.mono, color, align: 'center' });
    txt(v, r.x - 12, r.y + k * r.h, { size: 15, fam: F.mono, color, align: 'right', base: 'middle' });
    line(r.x + k * r.w, r.y - 8, r.x + k * r.w, r.y, color, 1.5); line(r.x - 8, r.y + k * r.h, r.x, r.y + k * r.h, color, 1.5);
  }
  ctx.restore();
}

// Full poster: background + elements [{id, kind, b:[t,l,b,r], a, rev, text}] placed by normalised bbox.
function drawPoster(r, els, o = {}) {
  const pal = o.pal || PAL.warm, t = o.t ?? G.t;
  ctx.save();
  if (o.shadow !== false) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18; ctx.fillStyle = '#000'; ctx.fillRect(r.x, r.y, r.w, r.h); ctx.shadowColor = 'transparent'; }
  posterBG(r, pal, o);
  if (o.grid) gridOver(r, o.gridP ?? 1, o.grid);
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
  for (const el of els) {
    const a = el.a ?? 1; if (a <= 0) continue;
    const er = sub(r, el.b);
    ctx.save(); ctx.globalAlpha *= a;
    if (el.rev != null && el.rev < 1) reveal(er, el.rev, () => drawEl(el, er, pal, t), el.id.length * 7 + el.b[0]);
    else drawEl(el, er, pal, t);
    ctx.restore();
  }
  ctx.restore();
}

// the poster's own layout (poster-normalised bboxes), reused by several scenes
const POSTER = {
  headline_1: { kind: 'headline', b: [60, 80, 230, 920] },
  sun_1: { kind: 'sun', b: [270, 590, 480, 860] },
  cat_1: { kind: 'cat', b: [400, 50, 880, 440] },
  cup_1: { kind: 'cup', b: [680, 680, 890, 900] },
  bird_1: { kind: 'bird', b: [280, 90, 420, 300] },
};
const pel = (id, extra = {}) => ({ id, ...POSTER[id], ...extra });
