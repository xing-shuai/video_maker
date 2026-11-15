'use strict';
// Qualitative optics, not a calibrated visibility/distance simulation.
// The road, target and fog distribution stay fixed across beam changes.
(() => {
  const PI = Math.PI, WHITE = '#F3F5ED', SKIN = '#D7AB8A';
  const fade = (a, fn) => { if (a < 0.002) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  function stage(fn) {
    const k = Math.min(SAFE.w / 940, SAFE.h / 1080);
    ctx.save(); ctx.translate(SAFE.x + (SAFE.w - 940 * k) / 2, SAFE.y); ctx.scale(k, k); fn(); ctx.restore();
  }
  function poly(points, color) {
    ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fillStyle = color; ctx.fill();
  }
  const disk = (x, y, r, c) => { ctx.fillStyle = c; ell(x, y, r, r); };
  function tag(s, x, y, color = COL.ink, size = 35) {
    pill(s, x, y, { size, weight: 800, color, bg: rgba(COL.bg, 0.91), align: 'center', h: size * 1.65, rad: 13 });
  }
  function glow(x, y, rx, ry, color, a) {
    ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    g.addColorStop(0, rgba(color, a)); g.addColorStop(0.55, rgba(color, a * 0.6)); g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore();
  }
  // A clean, specific sedan silhouette, with an identifiable driver and lamp.
  function car() {
    const body = mix(COL.blue, COL.ink, 0.18), edge = mix(COL.blue, COL.ink, 0.55);
    glow(220, 790, 235, 35, COL.bg, 0.9);
    poly([[30, 651], [67, 606], [105, 595], [163, 478], [260, 478], [323, 589], [378, 606], [396, 660], [389, 738], [31, 738]], body);
    poly([[129, 588], [177, 497], [224, 497], [224, 590]], mix(COL.bg, COL.blue, 0.18));
    poly([[238, 497], [251, 497], [301, 590], [238, 590]], mix(COL.bg, COL.blue, 0.24));
    line(230, 496, 230, 726, edge, 5); line(52, 650, 380, 650, edge, 4);
    fillR({ x: 159, y: 620, w: 34, h: 9 }, COL.ink, 4);
    fillR({ x: 367, y: 615, w: 29, h: 24 }, WHITE, 7);
    fillR({ x: 28, y: 635, w: 17, h: 23 }, COL.hot, 5);
    for (const x of [109, 316]) {
      disk(x, 741, 47, COL.bg); disk(x, 741, 29, COL.dim); disk(x, 741, 16, COL.panel);
      for (let j = 0; j < 5; j++) line(x, 741, x + Math.cos(j * PI * 0.4) * 23, 741 + Math.sin(j * PI * 0.4) * 23, COL.ink, 4);
    }
    // Driver visible through the side window; eye is the end of the return ray.
    poly([[175, 594], [178, 558], [216, 545], [240, 580], [231, 596]], COL.accent);
    disk(205, 529, 24, SKIN); poly([[183, 525], [185, 508], [205, 501], [221, 514], [217, 520]], COL.bg);
    disk(216, 526, 4, COL.bg);
    line(218, 564, 251, 580, SKIN, 11); line(251, 580, 264, 569, SKIN, 9);
    ctx.strokeStyle = COL.dim; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(276, 583, 25, PI * 0.8, PI * 1.9); ctx.stroke();
  }
  function roadSide() {
    fillR({ x: 0, y: 785, w: 940, h: 130 }, mix(COL.panel, COL.ink, 0.09), 0);
    line(0, 786, 940, 786, COL.dim, 5);
    for (let x = 20; x < 940; x += 155) line(x, 844, x + 72, 844, rgba(COL.ink, 0.45), 7);
    fillR({ x: 816, y: 714, w: 35, h: 72 }, mix(COL.ink, COL.blue, 0.2), 5);
    fillR({ x: 812, y: 705, w: 43, h: 16 }, WHITE, 4);
  }
  function fogDots(a = 0.4) {
    for (let i = 0; i < 45; i++) {
      const x = 445 + h1(i * 7.2 + 4) * 460, y = 380 + h1(i * 4.3 + 10) * 390;
      disk(x, y, 3 + h1(i + 9) * 4, rgba(COL.blue, a));
    }
  }
  function droplet(x, y, r, a = 1) {
    fade(a, () => {
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.08, x, y, r);
      g.addColorStop(0, rgba(WHITE, 0.9)); g.addColorStop(0.32, rgba(COL.blue, 0.5)); g.addColorStop(1, rgba(COL.blue, 0.13));
      ctx.fillStyle = g; ell(x, y, r, r);
      ctx.strokeStyle = rgba(COL.ink, 0.72); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r, 0, PI * 2); ctx.stroke();
      ctx.strokeStyle = WHITE; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r * 0.72, PI * 1.05, PI * 1.45); ctx.stroke();
    });
  }
  function ray(x1, y1, x2, y2, c, p, t, a = 1, w = 6) {
    if (p < 0.002) return;
    fade(a, () => {
      arrow(x1, y1, lerp(x1, x2, p), lerp(y1, y2, p), c, w, 0.8, 16);
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.4 + i / 3) % 1;
        if (u < p) disk(lerp(x1, x2, u), lerp(y1, y2, u), w * 0.8 + 1, c);
      }
    });
  }
  // Driver view. A fixed perspective road behind two independent effects:
  // distant-object attenuation, then added headlamp backscatter (bright veil).
  function cockpit(high = 1, t = 0, veil = 1) {
    ctx.save(); ctx.beginPath(); ctx.roundRect(0, 10, 940, 1050, 46); ctx.clip();
    const sky = ctx.createLinearGradient(0, 10, 0, 1060);
    sky.addColorStop(0, mix(COL.bg, COL.blue, 0.19)); sky.addColorStop(0.6, COL.panel); sky.addColorStop(1, COL.bg);
    ctx.fillStyle = sky; ctx.fillRect(0, 10, 940, 1050);
    // Trees and road edges disappear continuously with distance, never a clear tunnel.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const z = 1 - i * 0.16, x = 470 + side * (100 + 380 * z), y = 330 + 490 * z;
        fade(0.12 + z * 0.2, () => {
          poly([[x, y - 250 * z], [x - 72 * z, y], [x + 75 * z, y]], COL.bg);
          fillR({ x: x - 7 * z, y, w: 14 * z, h: 55 * z }, COL.bg, 2);
        });
      }
    }
    poly([[436, 330], [504, 330], [1075, 970], [-135, 970]], mix(COL.bg, COL.ink, 0.09));
    glow(470, 850 - high * 175, 600, 420, WHITE, 0.08 + high * 0.05);
    for (const side of [-1, 1]) {
      ctx.strokeStyle = rgba(WHITE, 0.7); ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(470 + side * 43, 350); ctx.lineTo(470 + side * 430, 940); ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const z = (i + 1) / 6, x = 470 + side * (50 + 420 * z), y = 350 + 590 * z;
        fillR({ x: x - 6, y: y - 55 * z, w: 12, h: 55 * z }, rgba(COL.ink, 0.22 + z * 0.4), 2);
        fillR({ x: x - 7, y: y - 54 * z, w: 14, h: 12 }, rgba(WHITE, 0.45), 2);
      }
    }
    for (let i = 0; i < 6; i++) {
      const z = (i + 1) / 7, top = 345 + z * z * 570, bot = top + 10 + z * 35;
      poly([[470 - z * 7, top], [470 + z * 7, top], [470 + z * 9, bot], [470 - z * 9, bot]], rgba(WHITE, 0.2 + z * 0.35));
    }
    // The same grey fog remains even when high beams are off.
    glow(470, 355, 700, 400, mix(COL.blue, WHITE, 0.55), 0.76);
    glow(470, 595, 620, 370, WHITE, (0.10 + high * 0.72) * veil);
    for (let i = 0; i < 6; i++) glow(120 + i * 140, 440 + Math.sin(i * 2) * 100, 240, 145, WHITE, (0.018 + high * 0.035) * veil);
    // Broad scattered-light veil: dims contrast, rather than merely spotlighting the road.
    const haze = ctx.createLinearGradient(0, 120, 0, 940);
    haze.addColorStop(0, rgba(WHITE, 0.24));
    haze.addColorStop(0.55, rgba(WHITE, 0.26 + high * veil * 0.36));
    haze.addColorStop(1, rgba(WHITE, 0.08 + high * veil * 0.18));
    ctx.fillStyle = haze; ctx.fillRect(0, 10, 940, 950);
    // Windshield pillars, dashboard and steering wheel stay crisp: they are inside.
    poly([[0, 10], [45, 10], [104, 836], [0, 917]], mix(COL.bg, COL.blue, 0.12));
    poly([[895, 10], [940, 10], [940, 917], [836, 836]], mix(COL.bg, COL.blue, 0.12));
    poly([[0, 860], [180, 833], [760, 833], [940, 860], [940, 1080], [0, 1080]], COL.bg);
    ctx.strokeStyle = mix(COL.dim, COL.blue, 0.3); ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(0, 870); ctx.quadraticCurveTo(470, 807, 940, 870); ctx.stroke();
    fillR({ x: 550, y: 902, w: 245, h: 83 }, COL.panel, 15);
    for (let i = 0; i < 6; i++) line(575, 920 + i * 9, 767, 920 + i * 9, COL.faint, 3);
    ctx.strokeStyle = COL.dim; ctx.lineWidth = 25; ctx.beginPath(); ctx.arc(268, 1031, 157, PI * 0.94, PI * 2.06); ctx.stroke();
    ctx.strokeStyle = COL.panel; ctx.lineWidth = 13; ctx.beginPath(); ctx.arc(268, 1031, 157, PI * 0.94, PI * 2.06); ctx.stroke();
    poly([[157, 1000], [220, 1006], [244, 1058], [225, 1080]], COL.dim);
    poly([[379, 1000], [316, 1006], [292, 1058], [311, 1080]], COL.dim);
    disk(268, 1058, 45, COL.panel);
    // Physical headlamp indicator, not an explanatory label in the opening.
    const light = high > 0.5 ? COL.blue : COL.mint;
    ctx.strokeStyle = light; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(483, 934, 17, -PI / 2, PI / 2); ctx.lineTo(483, 917); ctx.stroke();
    for (let i = 0; i < 4; i++) line(448, 920 + i * 9, 470, 920 + i * 9 + (high > 0.5 ? 0 : -8), light, 4);
    ctx.restore();
  }
  function beamDiagram(high, t) {
    roadSide(); fogDots();
    const lamp = [385, 627], upper = lerp(740, 430, high), lower = lerp(850, 730, high);
    const g = ctx.createLinearGradient(385, 627, 925, 627);
    g.addColorStop(0, rgba(COL.sun, 0.34)); g.addColorStop(1, rgba(COL.sun, 0.02));
    poly([lamp, [925, upper], [925, lower]], g);
    car();
    line(218, 526, 920, 526, COL.ink, 3, 0.6, [12, 12]); tag('视线', 800, 470, COL.ink, 32);
    ray(397, 627, 894, lerp(793, 565, high), COL.sun, 1, t, 0.85);
    for (let i = 0; i < 8; i++) {
      const x = 510 + (i % 4) * 110, y = 540 + Math.floor(i / 4) * 125;
      droplet(x, y, 12, 0.45 + high * 0.5);
      if (i % 3 === 0) glow(x, y, 72, 50, WHITE, high * 0.22);
    }
    tag(high > 0.5 ? '远光：更多照亮眼前雾' : '近光：主要向下照路', 470, 980, high > 0.5 ? COL.sun : COL.mint, 37);
    txt('光路示意 · 非实际比例', 470, 1050, { size: 24, align: 'center', color: COL.dim });
  }
  HERO.moment = S => stage(() => {
    const close = S.moment === 'close';
    const high = close ? 0 : S.W(0, '远光', 0.55);
    cockpit(high, S.t);
  });
  HERO.scatter = S => stage(() => {
    const safety = S.B(1, 0.55), zoom = S.W(2, '放大', 0.7);
    // Documentary image: not passed off as an experiment comparing beams.
    fade(1 - safety, () => {
      img('fog_car', { x: 0, y: 95, w: 940, h: 780 }, { fit: 'cover', focus: [0.43, 0.65], rad: 30 });
      tag('雾中车灯 · 实拍', 470, 65, COL.ink, 38);
      credit('fog_car', 922, 930, { size: 30 });
      txt('实拍仅展示雾中车灯，非远近光对照', 470, 1000, { size: 28, align: 'center', color: COL.dim });
    });
    fade(safety * (1 - zoom), () => {
      cockpit(0, S.t);
      tag('减速 · 拉开车距', 470, 105, COL.sun, 46);
    });
    fade(zoom, () => {
      const spreading = S.W(3, '不同方向', 0.8), incoming = S.W(3, '碰到水滴', 0.6), back = S.W(4, '散回', 0.8);
      roadSide(); fogDots(0.3); car();
      droplet(640, 590, 91);
      tag('雾滴 · 放大示意', 640, 395, COL.blue, 38);
      tag('车灯', 377, 875, COL.sun, 34);
      if (incoming > 0) ray(396, 627, 548, 602, COL.sun, incoming, S.t, 1, 7);
      fade(spreading, () => {
        ray(730, 585, 903, 570, COL.sun, spreading, S.t, 0.7, 6);
        ray(693, 520, 814, 413, COL.sun, spreading, S.t, 0.45, 4);
        ray(692, 660, 801, 753, COL.sun, spreading, S.t, 0.45, 4);
        ray(602, 507, 532, 383, COL.sun, spreading, S.t, 0.35, 4);
        ray(550, 576, 218, 526, COL.sun, Math.max(spreading * 0.9, back), S.t, 0.25 + back * 0.75, 5);
      });
      fade(back, () => { disk(216, 526, 7, WHITE); tag('一部分散回眼睛', 284, 375, COL.sun, 35); });
      txt(back > 0.5 ? '灯光还没照到远路，就进入眼睛' : spreading > 0.5 ? '光向不同方向散开' : '雾是悬浮的小水滴', 470, 991, { size: 37, weight: 800, color: COL.ink, align: 'center' });
      txt('方向与大小为示意', 470, 1050, { size: 24, color: COL.dim, align: 'center' });
    });
  });
  HERO.contrast = S => stage(() => {
    const fog = S.W(1, '散向别处', 0.7), veil = S.W(2, '亮雾', 0.8), directions = S.B(4, 0.65), low = S.W(5, '朝下', 0.8), finish = S.B(6, 0.6);
    fade(1 - veil, () => {
      roadSide(); car();
      const p = S.W(0, '反射回来', 1.0);
      ray(396, 627, 825, 710, COL.sun, 1, S.t, 0.38, 4);
      ray(825, 710, 620, 648, COL.mint, p, S.t, 1, 7);
      ray(620, 648, 218, 526, COL.mint, p, S.t, 1 - fog * 0.8, 7);
      fade(fog, () => {
        droplet(620, 648, 43);
        ray(620, 648, 730, 500, COL.mint, fog, S.t, 0.9, 5);
        ray(620, 648, 520, 770, COL.mint, fog, S.t, 0.9, 5);
        fogDots(0.3);
      });
      tag('路缘', 831, 925, COL.ink, 35);
      tag('眼睛', 201, 391, COL.ink, 35);
      tag('路面返回的光', 507, 920, COL.mint, 38);
      txt(fog > 0.5 ? '部分散走，返回眼睛的光变弱' : '看路，要接收到路面返回的光', 470, 1010, { size: 37, weight: 800, color: COL.ink, align: 'center' });
    });
    fade(veil * (1 - directions), () => {
      cockpit(1, S.t, veil);
      tag(S.B(3) > 0.1 ? '轮廓与背景更难分开' : '亮雾叠在视线前', 470, 105, COL.sun, 40);
      // Pointer stays attached to the same road edge before and after the veil.
      arrow(785, 680, 690, 620, COL.sun, 4, 0.9, 16);
      tag('路缘', 780, 725, COL.ink, 34);
    });
    fade(directions * (1 - finish), () => beamDiagram(1 - low, S.t));
    fade(finish, () => {
      cockpit(0, S.t);
      tag('近光减眩光，雾仍在', 470, 105, COL.mint, 39);
      fade(S.W(6, '安全地点', 0.4), () => tag('仍看不清 → 安全地点停车', 470, 775, COL.sun, 36));
    });
  });
  HERO.cover = S => {
    const b = S.box, k = Math.max(b.w / 940, b.h / 1050), cx = b.x + b.w / 2;
    posterBg('#164CA0', '#081A4A', { x: cx, y: b.y + b.h * 0.5, rays: 0 });
    ctx.save(); ctx.beginPath(); ctx.roundRect(b.x, b.y, b.w, b.h, 28); ctx.clip();
    ctx.translate(cx - 470 * k, b.y + b.h - 1060 * k); ctx.scale(k, k);
    cockpit(1, 0);
    ctx.restore();
  };
})();
