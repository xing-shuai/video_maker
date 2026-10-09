'use strict';
// A film's character: the invisible thing the film is about (an iron grain, a mosquito, the heat in a cup) gets a face,
// reacts, and says a word or two. Three helpers, all drawn the same in every art style (no outline, no hatching):
//   face(x, y, r, mood, o)      eyes, brows and a mouth on whatever is already drawn there
//   emote(kind, x, y, k, o)     a comic mark popping up beside it: ! ? sweat anger zzz heart spark puff
//   bubble(text, x, y, o)       a speech bubble with a tail
// docs/AUTHORING.md "角色"; when to use them: docs/ROUTINE.md "趣味".

const FACE_MOODS = ['happy', 'joy', 'neutral', 'sad', 'angry', 'surprised', 'scared', 'sleepy', 'smug', 'dizzy'];
const funOff = fn => { const art = G.art; G.art = false; ctx.save(); try { fn(); } finally { ctx.restore(); G.art = art; } };

// A face centred on (x, y); r is half its width (the eyes sit about 0.42 r either side).
// mood: one of FACE_MOODS. o: look [dx, dy] (-1..1, where the eyes look), talk (0..1, how far the mouth is open, for speaking),
//       ink (line colour, default near-black), white (eye colour), seed (so two faces do not blink together), blink (false: never),
//       t (time, default the film's), alpha
function face(x, y, r, mood = 'happy', o = {}) {
  if (!FACE_MOODS.includes(mood)) mood = 'neutral';
  funOff(() => {
    const t = o.t ?? G.t, ink = o.ink || '#1B1E26', white = o.white || '#FFFFFF', seed = o.seed ?? 0, lw = Math.max(2.5, r * 0.085);
    const wide = mood === 'surprised' || mood === 'scared', lids = mood === 'sleepy' ? 0.55 : mood === 'smug' ? 0.38 : 0;
    const bl = o.blink === false || wide ? 0 : clamp(1 - Math.abs(((t + h1(seed * 3.7) * 3) % 3.4) - 0.1) / 0.09);      // a blink every 3.4 s
    const shake = mood === 'scared' ? Math.sin(t * 38 + seed) * r * 0.03 : 0;
    let [lx, ly] = o.look || (mood === 'sad' ? [0, 0.7] : mood === 'smug' ? [0.8, 0] : [0, 0]);
    ctx.globalAlpha *= o.alpha ?? 1; ctx.translate(x + shake, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const ex = r * 0.42, ey = -r * 0.12, erx = r * (wide ? 0.27 : 0.23), ery = r * (wide ? 0.33 : 0.29);
    for (const s of [-1, 1]) {
      const cx = s * ex;
      if (mood === 'joy') {                                   // closed, smiling eyes: ^ ^
        ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.25; ctx.beginPath(); ctx.arc(cx, ey + ery * 0.35, erx * 0.9, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
      } else if (mood === 'dizzy') {                          // crosses
        ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.2; const d = erx * 0.75;
        ctx.beginPath(); ctx.moveTo(cx - d, ey - d); ctx.lineTo(cx + d, ey + d); ctx.moveTo(cx + d, ey - d); ctx.lineTo(cx - d, ey + d); ctx.stroke();
      } else {
        const open = Math.max(0.08, (1 - bl) * (1 - lids));
        ctx.save(); ctx.beginPath(); ctx.rect(cx - erx - 2, ey + ery - ery * 2 * open, erx * 2 + 4, ery * 2 * open + 2); ctx.clip();
        ctx.fillStyle = white; ell(cx, ey, erx, ery);
        ctx.fillStyle = ink; const pr = erx * (wide ? 0.36 : 0.52); ell(cx + lx * (erx - pr) * 0.8, ey + ly * (ery - pr) * 0.8 + (lids ? ery * 0.2 : 0), pr, pr);
        ctx.fillStyle = white; ell(cx + lx * (erx - pr) * 0.8 - pr * 0.3, ey + ly * (ery - pr) * 0.8 - pr * 0.3 + (lids ? ery * 0.2 : 0), pr * 0.28, pr * 0.28);
        ctx.restore();
        if (open < 0.95) { ctx.strokeStyle = ink; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(cx - erx, ey + ery - ery * 2 * open); ctx.lineTo(cx + erx, ey + ery - ery * 2 * open); ctx.stroke(); }
      }
      // brows
      const by = ey - ery - r * 0.12, tilt = { sad: -0.38, scared: -0.3, angry: 0.42, smug: s > 0 ? -0.25 : 0.05 }[mood];
      if (tilt != null || mood === 'surprised') {
        const a = -(tilt ?? 0) * s, bw = erx * 1.05, up = mood === 'surprised' ? r * 0.1 : 0;
        ctx.strokeStyle = ink; ctx.lineWidth = lw * 1.3; ctx.beginPath();
        ctx.moveTo(cx - Math.cos(a) * bw, by - up + Math.sin(a) * bw * -1); ctx.lineTo(cx + Math.cos(a) * bw, by - up + Math.sin(a) * bw); ctx.stroke();
      }
    }
    // mouth
    const my = r * 0.42, mw = r * 0.3, talk = clamp(o.talk ?? 0);
    ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = lw * 1.15;
    if (talk > 0.05 && !['surprised', 'scared', 'joy'].includes(mood)) ell(0, my, mw * 0.55, mw * (0.15 + 0.55 * talk));
    else if (mood === 'happy') { ctx.beginPath(); ctx.arc(0, my - mw * 0.5, mw, Math.PI * 0.18, Math.PI * 0.82); ctx.stroke(); }
    else if (mood === 'joy') { ctx.beginPath(); ctx.arc(0, my - mw * 0.35, mw, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#F2707A'; ell(0, my + mw * 0.32, mw * 0.45, mw * 0.22); }
    else if (mood === 'sad') { ctx.beginPath(); ctx.arc(0, my + mw * 0.9, mw, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke(); }
    else if (mood === 'angry') { ctx.beginPath(); ctx.moveTo(-mw * 0.8, my + mw * 0.15); ctx.lineTo(mw * 0.8, my + mw * 0.15); ctx.stroke(); }
    else if (mood === 'surprised') ell(0, my + mw * 0.1, mw * 0.42, mw * 0.58);
    else if (mood === 'scared' || mood === 'dizzy') { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = -mw + i * mw / 4, yy = my + (i % 2 ? -1 : 1) * mw * 0.16; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    else if (mood === 'smug') { ctx.beginPath(); ctx.moveTo(-mw * 0.7, my); ctx.quadraticCurveTo(mw * 0.2, my + mw * 0.25, mw * 0.85, my - mw * 0.35); ctx.stroke(); }
    else if (mood === 'sleepy') ell(0, my, mw * 0.22, mw * 0.16);
    else { ctx.beginPath(); ctx.moveTo(-mw * 0.6, my); ctx.lineTo(mw * 0.6, my); ctx.stroke(); }
  });
}

// A comic mark beside a character. kind: bang (!) | what (?) | sweat | anger | zzz | heart | spark | puff.
// k: 0..1 as it pops in (default 1). o: size (default 64), color, t
function emote(kind, x, y, k = 1, o = {}) {
  if (k <= 0.01) return;
  funOff(() => {
    const z = o.size || 64, t = o.t ?? G.t, c = o.color, kk = clamp(E.back(clamp(k)), 0, 1.25);
    ctx.globalAlpha *= clamp(k * 2.5); ctx.translate(x, y); ctx.scale(kk, kk); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (kind === 'bang' || kind === 'what') {
      ctx.rotate(kind === 'bang' ? 0.14 : -0.1);
      txt(kind === 'bang' ? '!' : '?', 0, z * 0.36, { size: z * 1.25, weight: 900, fam: F.disp, color: c || COL.hot, align: 'center', outline: COL.bg, outlineW: z * 0.2 });
    } else if (kind === 'sweat') {
      const dy = ((t * 0.9) % 1) * z * 0.35; ctx.globalAlpha *= 1 - ((t * 0.9) % 1) * 0.6;
      ctx.fillStyle = c || '#58A8EC'; ctx.beginPath(); ctx.moveTo(0, -z * 0.5 + dy); ctx.quadraticCurveTo(z * 0.38, z * 0.1 + dy, 0, z * 0.36 + dy); ctx.quadraticCurveTo(-z * 0.38, z * 0.1 + dy, 0, -z * 0.5 + dy); ctx.fill();
    } else if (kind === 'anger') {                          // the manga vein: four hooks around a centre
      ctx.strokeStyle = c || COL.hot; ctx.lineWidth = z * 0.13; const pulse = 1 + Math.sin(t * 9) * 0.08; ctx.scale(pulse, pulse);
      for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(z * 0.12, z * 0.42); ctx.quadraticCurveTo(z * 0.12, z * 0.12, z * 0.42, z * 0.12); ctx.stroke(); }
    } else if (kind === 'zzz') {
      for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3) % 1; txt('z', -z * 0.3 + u * z * 0.7, z * 0.3 - u * z * 0.9, { size: z * (0.35 + u * 0.45), weight: 900, fam: F.disp, color: c || COL.dim, align: 'center', alpha: Math.sin(Math.PI * u) }); }
    } else if (kind === 'heart') {
      const s = z * 0.5 * (1 + Math.sin(t * 6) * 0.06); ctx.fillStyle = c || '#F2707A'; ctx.beginPath(); ctx.moveTo(0, s * 0.8);
      ctx.bezierCurveTo(-s * 1.5, -s * 0.2, -s * 0.6, -s * 1.2, 0, -s * 0.35); ctx.bezierCurveTo(s * 0.6, -s * 1.2, s * 1.5, -s * 0.2, 0, s * 0.8); ctx.fill();
    } else if (kind === 'spark') {
      ctx.fillStyle = c || COL.sun;
      for (const [dx, dy, s] of [[0, 0, 0.42], [z * 0.5, -z * 0.38, 0.22], [-z * 0.42, z * 0.3, 0.17]]) {
        const q = z * s * (0.85 + 0.15 * Math.sin(t * 7 + dx)); ctx.beginPath();
        for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? q * 0.3 : q; i ? ctx.lineTo(dx + Math.cos(a) * rr2, dy + Math.sin(a) * rr2) : ctx.moveTo(dx + Math.cos(a) * rr2, dy + Math.sin(a) * rr2); }
        ctx.closePath(); ctx.fill();
      }
    } else if (kind === 'puff') {                           // a little cloud of breath or steam, drifting up
      const u = (t * 0.6) % 1; ctx.globalAlpha *= 1 - u * 0.7; ctx.translate(0, -u * z * 0.4); ctx.fillStyle = c || COL.panel;
      for (const [dx, dy, s] of [[-z * 0.26, z * 0.05, 0.26], [0, -z * 0.1, 0.34], [z * 0.28, z * 0.05, 0.24]]) ell(dx, dy, z * s, z * s * 0.85);
    }
  });
}

// A speech bubble whose bottom-centre tail points at (x, y): what the character says, in a few words (≤ 8 characters reads best).
// o: size (default 40 portrait / 36 landscape), k (0..1 pop-in), side (-1 | 1: which way the bubble leans from the tail), bg, color, maxW
function bubble(text, x, y, o = {}) {
  const k = o.k ?? 1; if (k <= 0.01) return;
  funOff(() => {
    const size = o.size || (PORTRAIT ? 40 : 36), kk = clamp(E.back(clamp(k)), 0, 1.2), side = o.side || 1;
    const L = fitLines(text, o.maxW || size * 8, [size], 2, { weight: 800, color: o.color || '#1B1E26', hi: COL.hot }), lh = size * 1.25;
    const w = Math.max(...L.lines.map(l => segsW(l, { size, weight: 800 }))) + size * 1.3, h = L.lines.length * lh + size * 0.7, tail = size * 0.6;
    let bx = x - w / 2 + side * w * 0.22; bx = clamp(bx, 20, W - w - 20);
    ctx.globalAlpha *= clamp(k * 2.5); ctx.translate(x, y); ctx.scale(kk, kk); ctx.translate(-x, -y);
    const r = { x: bx, y: y - tail - h, w, h }, tx = clamp(x, bx + size * 0.6, bx + w - size * 0.6);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr({ x: r.x + 5, y: r.y + 7, w, h }, size * 0.5); ctx.fill();
    ctx.fillStyle = o.bg || '#FFFFFF'; ctx.strokeStyle = '#1B1E26'; ctx.lineWidth = Math.max(3, size * 0.09); ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.roundRect(r.x, r.y, w, h, size * 0.5); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(tx - tail * 0.5, r.y + h - 2); ctx.lineTo(x, y); ctx.lineTo(tx + tail * 0.5, r.y + h - 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(tx - tail * 0.5, r.y + h); ctx.lineTo(x, y); ctx.lineTo(tx + tail * 0.5, r.y + h); ctx.stroke();
    L.lines.forEach((ln, i) => segsA(ln, r.x + w / 2, r.y + size * 0.35 + (i + 0.5) * lh + size * 0.34, { size, weight: 800, align: 'center' }));
  });
}
