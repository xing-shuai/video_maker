'use strict';
// Fish soup: one pot, its enlarged droplets, and a constant-composition contrast.
// All motion is a pure function of cue/word times. Positions below use SAFE-local units.
(() => {
  const MILK = '#FFF8E4', OIL = '#E9AE33', FISH = '#B8BBB0', SKIN = '#E6B28B';
  const PI = Math.PI;
  const fade = (a, fn) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  function shape(color, fn) { ctx.beginPath(); fn(); ctx.closePath(); ctx.fillStyle = color; ctx.fill(); }
  function disk(x, y, r, color) { ctx.fillStyle = color; ell(x, y, r, r); }
  function oval(x, y, rx, ry, color) { ctx.fillStyle = color; ell(x, y, rx, ry); }
  function stage(fn) {
    const k = Math.min(SAFE.w / 940, SAFE.h / 1080);
    ctx.save(); ctx.translate(SAFE.x + (SAFE.w - 940 * k) / 2, SAFE.y); ctx.scale(k, k); fn(); ctx.restore();
  }
  function tag(text, x, y, a = 1, color = COL.panel) {
    fade(a, () => pill(text, x, y, { size: 35, bg: color, color: COL.ink, align: 'center', weight: 800 }));
  }
  function rule(text, y, a = 1) {
    fade(a, () => txt(text, 470, y, { size: 39, weight: 800, color: COL.ink, align: 'center' }));
  }
  function fish(x, y, scale = 1, angle = -0.1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle); ctx.scale(scale, scale);
    shape(mix(FISH, COL.ink, 0.15), () => { ctx.moveTo(132, 0); ctx.lineTo(204, -53); ctx.lineTo(188, 4); ctx.lineTo(203, 54); });
    shape(FISH, () => { ctx.moveTo(-166, 0); ctx.bezierCurveTo(-100, -92, 68, -80, 148, 0); ctx.bezierCurveTo(72, 75, -95, 84, -166, 0); });
    shape(mix(FISH, COL.ink, 0.18), () => { ctx.moveTo(-5, -55); ctx.lineTo(37, -91); ctx.lineTo(76, -49); });
    shape(mix(FISH, COL.ink, 0.2), () => { ctx.moveTo(-38, 19); ctx.lineTo(23, 58); ctx.lineTo(2, 6); });
    ctx.strokeStyle = rgba(COL.ink, 0.45); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-90, -40); ctx.quadraticCurveTo(-64, 0, -88, 41); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(-30 + i * 43, -25); ctx.lineTo(-17 + i * 43, 1); ctx.stroke();
    }
    disk(-121, -11, 9, COL.ink); disk(-123, -14, 3, MILK);
    ctx.restore();
  }
  function pot(x, y, w, milk = 1, t = 0, bubbles = 0.5, showFish = true) {
    const k = w / 760, body = mix(COL.blue, COL.ink, 0.32), rim = mix(COL.panel, COL.blue, 0.25);
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    // Handles have actual open holes; no overpainting to imitate an aperture.
    ctx.strokeStyle = body; ctx.lineWidth = 25; ctx.lineCap = 'round';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * 339, 38); ctx.lineTo(s * 422, 38); ctx.quadraticCurveTo(s * 447, 45, s * 422, 86); ctx.lineTo(s * 350, 94); ctx.stroke(); }
    shape(body, () => { ctx.moveTo(-366, 0); ctx.lineTo(-322, 254); ctx.bezierCurveTo(-300, 342, 300, 342, 322, 254); ctx.lineTo(366, 0); });
    shape(mix(body, COL.panel, 0.13), () => { ctx.moveTo(-290, 114); ctx.lineTo(-257, 248); ctx.quadraticCurveTo(-250, 275, -215, 278); ctx.lineTo(-233, 127); });
    oval(0, 0, 380, 144, rim); oval(0, 1, 353, 121, mix('#A7C4B4', MILK, milk));
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 1, 346, 116, 0, 0, 2 * PI); ctx.clip();
    if (showFish) fish(-12, 10, 1.22, -0.16);
    fade(milk * 0.32, () => oval(0, 15, 340, 110, MILK));
    for (let i = 0; i < 8; i++) {
      const ax = -275 + i * 75, ay = Math.sin(i * 2.1) * 57;
      ctx.save(); ctx.translate(ax, ay); ctx.rotate(i * 0.9);
      fillR({ x: -17, y: -7, w: 34, h: 14 }, '#50835B', 4); ctx.restore();
    }
    for (let i = 0; i < 12; i++) {
      const u = (t * 0.56 + i * 0.37) % 1;
      ctx.strokeStyle = rgba(MILK, bubbles * Math.sin(u * PI) * 0.85); ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(-295 + h1(i + 4) * 590, -75 + h1(i + 14) * 150, 7 + u * 13, 4 + u * 7, 0, 0, 2 * PI); ctx.stroke();
    }
    ctx.restore();
    for (const s of [-1, 1]) { disk(s * 307, 102, 9, rim); disk(s * 287, 104, 8, rim); }
    ctx.strokeStyle = rgba(MILK, 0.55); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, -2, 366, 133, 0, PI * 1.05, PI * 1.8); ctx.stroke();
    ctx.restore();
  }
  function ladle(x, y, scale = 1, hand = false) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    const steel = mix(COL.panel, COL.blue, 0.28);
    shape(steel, () => { ctx.moveTo(85, 0); ctx.lineTo(318, 262); ctx.quadraticCurveTo(334, 280, 316, 293); ctx.lineTo(299, 280); ctx.lineTo(62, 24); });
    oval(0, 12, 113, 66, mix(steel, COL.ink, 0.2));
    oval(0, 0, 114, 61, steel); oval(0, -4, 96, 44, MILK);
    ctx.strokeStyle = rgba(COL.panel, 0.65); ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(0, 0, 106, 54, 0, PI, PI * 1.9); ctx.stroke();
    if (hand) {
      ctx.save(); ctx.translate(292, 259); ctx.rotate(-0.5);
      fillR({ x: -34, y: 34, w: 91, h: 330 }, COL.blue, 14);
      fillR({ x: -41, y: -42, w: 91, h: 120 }, SKIN, 32);
      for (let i = 0; i < 3; i++) fillR({ x: -53, y: -22 + i * 27, w: 62, h: 25 }, mix(SKIN, MILK, i * 0.035), 12);
      ctx.restore();
    }
    ctx.restore();
  }
  function steam(x, y, t, a = 1) {
    for (let i = 0; i < 3; i++) {
      const u = (t * 0.18 + i / 3) % 1;
      fade(a * 0.32 * Math.sin(PI * u), () => {
        ctx.strokeStyle = COL.panel; ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x - 110 + i * 110, y - 25 - u * 85);
        ctx.bezierCurveTo(x - 140 + i * 110, y - 60 - u * 85, x - 85 + i * 110, y - 92 - u * 85, x - 110 + i * 110, y - 130 - u * 85); ctx.stroke();
      });
    }
  }
  function kitchen() {
    fillR({ x: 0, y: 0, w: 940, h: 1080 }, mix(COL.bg, COL.panel, 0.12), 0);
    for (let y = 35; y < 470; y += 135) line(0, y, 940, y, rgba(COL.ink, 0.1), 3);
    for (let x = 45; x < 940; x += 210) line(x, 0, x, 470, rgba(COL.ink, 0.1), 3);
    fillR({ x: -70, y: 690, w: 1080, h: 390 }, mix(COL.bg, COL.ink, 0.12), 0);
    fillR({ x: 25, y: 650, w: 890, h: 360 }, mix(COL.ink, COL.blue, 0.2), 45);
    oval(470, 790, 310, 145, mix(COL.ink, COL.panel, 0.17));
    for (const dx of [-210, 210]) fillR({ x: 470 + dx - 15, y: 680, w: 30, h: 200 }, COL.ink, 8);
    disk(144, 938, 29, mix(COL.panel, COL.blue, 0.3)); line(144, 938, 144, 917, COL.ink, 6);
  }
  HERO.moment = S => stage(() => {
    ctx.save(); ctx.beginPath(); ctx.rect(-70, -240, 1080, 1340); ctx.clip();
    kitchen();
    const close = S.moment === 'close', lift = close ? 1 : E.io(clamp((S.u - 0.55) / 2.0));
    pot(470, 515, 740, 1, S.t, 0.55); steam(470, 440, S.t);
    ladle(lerp(470, 330, lift), lerp(520, 290, lift), 1.02, true);
    if (!close && lift > 0.7 && S.u < 3.0) {
      const d = clamp((S.u - 1.4) / 1.3);
      oval(300, 351 + 190 * d, 6, 10, MILK);
    }
    ctx.restore();
  });
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    posterBg('#07858D', '#064B60', { x: cx, y: cy, rays: 0 });
    ctx.save(); ctx.translate(cx, cy); const k = Math.min(b.w / 960, b.h / 820); ctx.scale(k, k);
    pot(0, -5, 800, 1, 0, 0.0); ladle(-100, -230, 1.12, false);
    steam(-10, -90, 2.2, 0.65); ctx.restore();
  };
  // Microscopic oil drops: patchy adsorbed protein, deliberately not a hard shell.
  function drop(x, y, r, proteins = 0, spin = 0) {
    disk(x, y, r, OIL);
    fade(0.35, () => oval(x - r * 0.26, y - r * 0.28, r * 0.23, r * 0.15, MILK));
    for (let i = 0; i < 6; i++) {
      const a = i * 1.02 + spin, rr = r + 6;
      fade(proteins, () => { ctx.save(); ctx.translate(x + Math.cos(a) * rr, y + Math.sin(a) * rr); ctx.rotate(a + PI / 2);
        fillR({ x: -9, y: -4, w: 18, h: 8 }, COL.mint, 4); ctx.restore(); });
    }
  }
  function lensBackground(x, y, r) {
    disk(x, y, r + 9, COL.ink); disk(x, y, r, mix(COL.blue, COL.panel, 0.82));
  }
  function light(x1, y1, x2, y2, p, a = 1) {
    if (p <= 0.001) return;
    const q = E.out(clamp(p));
    arrow(x1, y1, lerp(x1, x2, q), lerp(y1, y2, q), COL.ink, 12, a * 0.65, 22);
    arrow(x1, y1, lerp(x1, x2, q), lerp(y1, y2, q), '#FFF9C8', 6, a, 17);
  }
  HERO.emulsion = S => stage(() => {
    const split = E.io(S.W(1, '翻滚', 0.9)), coat = E.out(S.W(2, '附在', 0.6));
    pot(470, 235, 635, 0.25 + split * 0.35, S.t, 0.8);
    // Fat leaving the fish is a visual bridge into the enlarged oil region.
    for (let i = 0; i < 6; i++) {
      const u = (S.t * 0.25 + i / 6) % 1;
      fade(0.5, () => disk(380 + 29 * i + Math.sin(S.t + i) * 8, 245 - 55 * u, 7, OIL));
    }
    line(470, 366, 470, 505, COL.dim, 3, 0.55, [8, 10]);
    lensBackground(470, 755, 232);
    // Breakup conserves represented oil area: pi*86^2 = 4*pi*43^2.
    // Only radii change as oil transfers from the pool into droplets; no squash/warp.
    if (split < 0.999) disk(470, 755, 86 * Math.sqrt(1 - split), OIL);
    const pts = [[-95, -70], [88, -87], [-78, 89], [98, 75]];
    for (let i = 0; i < pts.length; i++) {
      const [x, y] = pts[i];
      const px = lerp((i % 2 - 0.5) * 78, x, split), py = lerp((Math.floor(i / 2) - 0.5) * 78, y, split);
      if (split > 0.001) drop(470 + px + Math.sin(S.t * 0.6 + i) * 3, 755 + py + Math.cos(S.t * 0.6 + i) * 3, 43 * Math.sqrt(split), coat, i * 0.4);
    }
    tag('局部放大·示意', 470, 521);
    tag(split < 0.5 ? '油脂' : '小油滴', 157, 730);
    line(225, 740, 350, 734, COL.ink, 3);
    tag('蛋白质', 778, 808, coat, COL.mint);
    fade(coat, () => line(703, 815, 618, 832, COL.ink, 3));
    rule(coat > 0.5 ? '附在表面，帮助分散' : split > 0.5 ? '翻滚 → 油滴分散' : '脂肪进入汤里', 1040);
  });
  HERO.scatter = S => stage(() => {
    const rays = E.out(S.W(0, '不同方向', 0.65)), white = E.io(S.W(1, '许多小滴', 1.3));
    tag('局部放大·示意', 470, 76);
    lensBackground(470, 389, 247);
    // One incoming ray and several outgoing directions: no colour is created.
    drop(470, 389, 57, 0.9, 0.2); drop(612, 285, 31, 0.8); drop(587, 513, 36, 0.8); drop(338, 506, 32, 0.8);
    light(93, 389, 404, 389, S.W(0, '光', 0.9));
    for (const [x, y] of [[657, 221], [709, 408], [655, 574], [399, 607], [339, 235]]) light(470, 389, x, y, rays, 0.92);
    tag('光', 144, 340, S.W(0, '光', 0.4));
    tag('散向各处', 470, 686, rays);
    pot(470, 827, 565, lerp(0.2, 1, white), S.t, 0.3);
  });
  // A fixed-composition schematic: band area == total disc area (24 * pi * 20^2).
  // This is a qualitative 2D encoding, not a nutritional measurement or a real cooking trial.
  const N = 24, R = 20, OIL_WIDTH = 680, OIL_HEIGHT = N * PI * R * R / OIL_WIDTH;
  function section(t, spread, a = 1) {
    fade(a, () => {
      const x = 112, y = 286, w = 716, h = 490;
      fillR({ x: x - 15, y: y + 12, w: w + 30, h: h + 25 }, mix(COL.blue, COL.ink, 0.32), 72);
      ctx.save(); rr({ x, y, w, h }, 58); ctx.clip();
      fillR({ x, y, w, h }, mix('#B5D1D0', MILK, spread * 0.9), 0);
      const coat = 1;
      fade(1 - spread, () => fillR({ x: 130, y: 312, w: OIL_WIDTH, h: OIL_HEIGHT }, OIL, 8));
      for (let i = 0; i < N; i++) {
        const tx = 170 + (i % 6) * 120, ty = 402 + Math.floor(i / 6) * 97;
        const sx = 148 + i * 28, sy = 332;
        const px = lerp(sx, tx, spread), py = lerp(sy, ty, spread);
        fade(spread, () => drop(px + Math.sin(t * 0.5 + i) * spread * 2, py + Math.cos(t * 0.5 + i) * spread * 2, R, coat, i));
      }
      // Same protein markers in either state; the highlight changes distribution, not amount.
      fade(1 - spread, () => {
        for (let i = 0; i < N * 6; i++) {
          const px = 146 + (i % 24) * 28 + Math.sin(i * 1.8) * 4, py = 392 + Math.floor(i / 24) * 59 + Math.cos(i) * 10;
          fillR({ x: px - 9, y: py - 4, w: 18, h: 8 }, COL.mint, 4);
        }
      });
      ctx.restore();
      ctx.strokeStyle = mix(COL.panel, COL.blue, 0.3); ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(x + 8, y + 4); ctx.lineTo(x + w - 8, y + 4); ctx.stroke();
      for (const side of [-1, 1]) { ctx.strokeStyle = COL.ink; ctx.lineWidth = 15; ctx.beginPath(); ctx.arc(side < 0 ? x - 15 : x + w + 15, y + 115, 47, side < 0 ? PI / 2 : -PI / 2, side < 0 ? 1.5 * PI : PI / 2); ctx.stroke(); }
    });
  }
  HERO.same_oil = S => stage(() => {
    const spread = E.io(S.W(1, '打散', 2.0));
    const real = E.io(S.B(3, 0.9)), limit = S.B(4, 0.7);
    fade(1 - real, () => {
      tag('同量对照·示意', 470, 85);
      section(S.t, spread);
      tag(spread < 0.5 ? '油聚在水面' : '油滴分散', 470, 221);
      // Fixed ingredient tokens, not invented measurements or bars.
      for (const [text, x, color] of [['油', 240, OIL], ['水', 470, COL.blue], ['蛋白质', 700, COL.mint]]) {
        disk(x, 875, 22, color); txt(text, x, 939, { size: 35, align: 'center', color: COL.ink, weight: 800 });
      }
      rule('用量不变', 1030);
      fade(S.B(2, 0.6), () => tag('外观变了', 470, 805));
    });
    fade(real, () => {
      tag('回到真实熬汤', 470, 85);
      pot(470, 422, 730, 1, S.t, 0.5); steam(470, 351, S.t, 0.8);
      // Solutes entering real soup are separate from the fixed-composition thought experiment.
      // A visible source, destination and path make the movement readable in a still too.
      const migrate = E.out(S.W(3, '营养成分', 0.5));
      fade(migrate * (1 - limit), () => {
        tag('鱼肉', 230, 270); line(288, 300, 394, 406, COL.ink, 3);
        tag('汤', 787, 334); line(762, 369, 770, 423, COL.ink, 3);
        arrow(444, 452, 678, 487, COL.mint, 7, 0.9, 20);
        for (let i = 0; i < 4; i++) {
          const u = (S.t * 0.3 + i / 4) % 1;
          disk(lerp(444, 678, u), lerp(452, 487, u), 11, COL.mint);
        }
      });
      tag('部分营养进入汤里', 470, 824, 1 - limit);
      tag('白度 ≠ 营养含量', 470, 892, limit);
    });
  });
})();
