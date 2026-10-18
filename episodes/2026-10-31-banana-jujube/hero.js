'use strict';
// 香蕉配冬枣，为啥有鸡屎味 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 cutout（实心形状带投影）。
// 结构：一条主线（line）。具体问题（两样单吃都没这股味）→ 跟着这一口：舌头只尝到甜酸 → 香从喉咙后面飘进鼻子 → 捏住鼻子香就没了、一松又回来 → 才说“鼻后嗅觉”
//   → 鼻子把同时飘上来的香整股来认 → 两股混成一股新味（停一拍）→ 实验：草莓 + 焦糖 → 更像菠萝 → 一句限定：哪几种分子还没人测过 → 回到那一口。
// 不用角色、比方和互动：画面从头到尾是同一个头的剖面、香蕉的黄点和冬枣的绿点。
// moment：一张脸的特写，左手香蕉、右手冬枣一起塞进嘴里，嚼两下脸皱成一团，嘴边冒出一股橄榄色的怪味（开场）；结尾同一张脸，两样分开拿着，一脸明白。
(() => {
  const CX = W / 2, SKIN = '#F6C9A3', SKIN2 = '#E9AE86', HAIR = '#4A3A2E', SLEEVE = '#5B8DEF', SLEEVE2 = '#F08A5D',
    BAN = '#FFD43B', BAN2 = '#E3A600', BANF = '#FFF2B8', JUJ = '#9ED36A', JUJ2 = '#6FA83F', JUJR = '#B8432E',
    STINK = '#8C9A2E', MOUTH = '#C9485B', TONG = '#F28C9B', NASAL = '#F9D5CB', OLF = '#FFC94A', RED = '#E5484D', OKC = '#1F9D63',
    STRAW = '#E8434F', CARA = '#B9773A', PINE = '#F4B63B', PINE2 = '#5FAE3E';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  let T = 0;

  // ---------- 香蕉：剥开一半，(x, y) 是果肉顶端，s 是长度，rot 旋转 ----------
  function banana(x, y, s, rot = 0, peeled = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    // 果肉
    ctx.fillStyle = BANF; ctx.beginPath(); ctx.moveTo(-s * 0.09, s * 0.05); ctx.quadraticCurveTo(-s * 0.12, -s * 0.25, 0, -s * 0.32); ctx.quadraticCurveTo(s * 0.12, -s * 0.25, s * 0.09, s * 0.05); ctx.closePath(); ctx.fill();
    // 皮：下半截整根，上面翻开三瓣
    ctx.fillStyle = BAN; ctx.beginPath(); ctx.moveTo(-s * 0.12, 0); ctx.quadraticCurveTo(-s * 0.16, s * 0.4, -s * 0.04, s * 0.68); ctx.lineTo(s * 0.04, s * 0.68); ctx.quadraticCurveTo(s * 0.16, s * 0.4, s * 0.12, 0); ctx.closePath(); ctx.fill();
    if (peeled > 0) for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sg * s * 0.12, 0); ctx.quadraticCurveTo(sg * s * 0.3, -s * 0.05 * peeled, sg * s * 0.32 * peeled + sg * s * 0.1, s * 0.12); ctx.lineTo(sg * s * 0.05, s * 0.06); ctx.closePath(); ctx.fill(); }
    noArt(() => { ctx.fillStyle = '#6B4A1F'; rr({ x: -s * 0.03, y: s * 0.66, w: s * 0.06, h: s * 0.06 }, 4); ctx.fill(); ctx.strokeStyle = BAN2; ctx.lineWidth = Math.max(3, s * 0.012); ctx.beginPath(); ctx.moveTo(0, s * 0.05); ctx.lineTo(0, s * 0.64); ctx.stroke(); });
    ctx.restore();
  }
  // ---------- 冬枣：圆圆的青果子，一侧泛红 ----------
  function jujube(x, y, r) {
    ctx.fillStyle = JUJ; ell(x, y, r, r * 0.95);
    noArt(() => { ctx.save(); ctx.beginPath(); ell(x, y, r, r * 0.95); ctx.clip(); ctx.globalAlpha *= 0.85; ctx.fillStyle = JUJR; ell(x + r * 0.55, y + r * 0.1, r * 0.75, r * 0.9); ctx.restore();
      ctx.save(); ctx.globalAlpha *= 0.6; ctx.fillStyle = '#FFFFFF'; ell(x - r * 0.4, y - r * 0.4, r * 0.2, r * 0.12); ctx.restore();
      ctx.strokeStyle = '#6B4A1F'; ctx.lineWidth = Math.max(3, r * 0.08); ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y - r * 0.9); ctx.lineTo(x + r * 0.1, y - r * 1.15); ctx.stroke(); });
  }
  // ---------- 一股怪味：橄榄色的波浪线 ----------
  function stink(x, y, w, hgt, a, col = STINK, n = 3) {
    if (a <= 0.01) return;
    noArt(() => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) { const f = (T * 0.5 + i / n) % 1, xx = x + (i - (n - 1) / 2) * w / n; ctx.globalAlpha = a * 0.8 * Math.sin(f * Math.PI); ctx.beginPath();
        for (let k = 0; k <= 10; k++) { const yy = y - f * hgt * 0.4 - k * hgt * 0.06; ctx.lineTo(xx + Math.sin(k * 0.8 + T * 3 + i) * 18, yy); } ctx.stroke(); }
      ctx.restore(); });
  }
  // 小颗粒：沿一条路径走（pts 是折线），k 是进度
  function along(pts, k, n, col, seed, size = 16) {
    if (k <= 0.01) return;
    const segL = []; let L = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); segL.push(d); L += d; }
    noArt(() => { ctx.save(); ctx.fillStyle = col;
      for (let i = 0; i < n; i++) { const f = clamp(k * 1.5 - h1(seed + i) * 0.5); if (f <= 0) continue; let d = f * L, j = 0; while (j < segL.length - 1 && d > segL[j]) { d -= segL[j]; j++; }
        const u = clamp(d / segL[j]), px = lerp(pts[j][0], pts[j + 1][0], u) + Math.sin(T * 4 + i) * 10, py = lerp(pts[j][1], pts[j + 1][1], u) + Math.cos(T * 3 + i) * 8;
        ctx.globalAlpha = 0.55; ell(px, py, size, size); }
      ctx.restore(); });
  }
  // ======================================================================================= moment：一张脸的特写
  // 开场（'open'）：左手香蕉、右手冬枣，0.2–0.7 秒一起塞进嘴里；嚼两下，1.2 秒脸皱成一团，嘴边冒出橄榄色的怪味，冒汗。
  // 结尾（'close'）：同一张脸，两样分开拿着，眉眼舒展，一脸明白。
  HERO.moment = S => {
    T = S.t;
    const close = S.moment === 'close', u = S.u;
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, '#FFE3B8', 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 沙发靠背和墙上的一点电视光
    fillR({ x: -20, y: 900, w: W + 40, h: 500 }, '#E9805E', 40);
    noArt(() => { ctx.save(); ctx.globalAlpha = 0.25 + 0.1 * Math.sin(T * 5); ctx.fillStyle = '#8FD3F4'; ell(980, 300, 260, 200); ctx.restore(); });
    const hx = CX, hy = 640, R = 330;
    const bite = close ? 0 : E.io(clamp((u - 0.45) / 0.5)) * (1 - E.io(clamp((u - 1.75) / 0.4)));
    const chew = close ? 0 : clamp((u - 1.0) / 0.2) * (u < 3.0 ? 1 : 0);
    const yuck = close ? 0 : clamp((u - 1.9) / 0.3);
    // 头
    ctx.fillStyle = HAIR; ell(hx, hy - R * 0.25, R * 1.05, R * 0.95);
    ctx.fillStyle = SKIN; ell(hx - R * 0.98, hy + R * 0.05, R * 0.16, R * 0.22); ell(hx + R * 0.98, hy + R * 0.05, R * 0.16, R * 0.22);
    ctx.fillStyle = SKIN; ell(hx, hy + R * 0.08, R * 0.95, R * 0.98);
    noArt(() => { ctx.fillStyle = HAIR; ctx.beginPath(); ctx.moveTo(hx - R * 0.95, hy - R * 0.2); ctx.quadraticCurveTo(hx - R * 0.5, hy - R * 0.95, hx + R * 0.1, hy - R * 0.7); ctx.quadraticCurveTo(hx + R * 0.6, hy - R * 1.0, hx + R * 0.95, hy - R * 0.2); ctx.quadraticCurveTo(hx + R * 0.6, hy - R * 0.85, hx, hy - R * 0.62); ctx.quadraticCurveTo(hx - R * 0.6, hy - R * 0.8, hx - R * 0.95, hy - R * 0.2); ctx.fill();
      ctx.fillStyle = SKIN2; ctx.globalAlpha = 0.6; ell(hx - R * 0.55, hy + R * 0.35, R * 0.16, R * 0.09); ell(hx + R * 0.55, hy + R * 0.35, R * 0.16, R * 0.09); ctx.globalAlpha = 1;
      ctx.strokeStyle = '#C98C68'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(hx - 10, hy + R * 0.05); ctx.quadraticCurveTo(hx + 25, hy + R * 0.25, hx - 12, hy + R * 0.3); ctx.stroke(); });
    const mood = close ? 'smug' : yuck > 0.4 ? 'dizzy' : u > 0.9 ? 'joy' : 'happy';
    face(hx, hy + R * 0.05, 210, mood, { look: close ? [0.3, 0] : [0, 0.2], talk: chew * (0.5 + 0.5 * Math.sin(T * 16)) });
    if (!close) {
      stink(hx, hy + R * 0.35, 260, 520, yuck);
      if (!S.cover) { emote('sweat', hx + R * 0.85, hy - R * 0.6, yuck, { size: 90 }); emote('anger', hx - R * 0.85, hy - R * 0.55, clamp((u - 2.3) / 0.3), { size: 80 }); }
    }
    // 两只手：左手香蕉，右手冬枣
    const lx = lerp(250, hx - 70, bite), ly = lerp(1140, hy + R * 0.6, bite), rx = lerp(840, hx + 80, bite), ry = lerp(1160, hy + R * 0.62, bite);
    const lxs = close ? 180 : lx, rxs = close ? 900 : rx;
    banana(lxs, ly - 30, 420, close ? -0.2 : 0.35 - bite * 0.2, 1);
    ctx.save(); ctx.translate(lxs + 20, ly + 210); ctx.rotate(0.25); fit({ x: -120, y: -170, w: 240, h: 380 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE, skin: SKIN }), 'bottom'); ctx.restore();
    jujube(rxs, ry, 95);
    ctx.save(); ctx.translate(rxs + 10, ry + 190); ctx.rotate(-0.25); fit({ x: -120, y: -170, w: 240, h: 380 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE2, skin: SKIN }), 'bottom'); ctx.restore();
    ctx.restore();
  };

  // ---------- 头的剖面（侧脸朝右）：鼻腔、闻气味的地方、喉咙、嘴和舌头。lit 0..1 是闻气味那一块亮不亮，tongue 0..1 是舌头亮不亮 ----------
  function headCut(lit, tongue) {
    ctx.fillStyle = SKIN; ctx.beginPath();
    ctx.moveTo(180, 1120); ctx.lineTo(200, 760); ctx.quadraticCurveTo(110, 480, 300, 330); ctx.quadraticCurveTo(520, 220, 760, 320); ctx.quadraticCurveTo(830, 360, 840, 440);
    ctx.quadraticCurveTo(930, 540, 960, 600); ctx.quadraticCurveTo(930, 640, 860, 640); ctx.quadraticCurveTo(880, 700, 870, 730); ctx.quadraticCurveTo(900, 760, 880, 800);
    ctx.quadraticCurveTo(900, 900, 820, 960); ctx.quadraticCurveTo(700, 1010, 600, 980); ctx.lineTo(560, 1120); ctx.closePath(); ctx.fill();
    noArt(() => {
      ctx.fillStyle = HAIR; ell(720, 410, 16, 22); ctx.strokeStyle = HAIR; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(680, 360); ctx.quadraticCurveTo(720, 345, 760, 362); ctx.stroke();
      ctx.fillStyle = NASAL; ctx.beginPath(); ctx.moveTo(380, 520); ctx.quadraticCurveTo(560, 450, 860, 590); ctx.quadraticCurveTo(700, 640, 400, 640); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mix('#F3E3C8', OLF, lit); ctx.globalAlpha = 0.55 + 0.45 * lit; ell(560, 500, 90, 30); ctx.globalAlpha = 1;
      if (lit > 0.05) { ctx.save(); ctx.globalAlpha = 0.35 * lit; ctx.fillStyle = OLF; ell(560, 500, 130 + Math.sin(T * 6) * 8, 50); ctx.restore(); }
      ctx.fillStyle = NASAL; rr({ x: 330, y: 560, w: 90, h: 560 }, 40); ctx.fill();
      ctx.fillStyle = MOUTH; ctx.beginPath(); ctx.moveTo(400, 740); ctx.quadraticCurveTo(640, 700, 860, 770); ctx.quadraticCurveTo(640, 880, 400, 840); ctx.closePath(); ctx.fill();
      ctx.fillStyle = mix(TONG, '#FFB3C0', tongue); ctx.beginPath(); ctx.moveTo(410, 830); ctx.quadraticCurveTo(560, 750, 800, 790); ctx.quadraticCurveTo(620, 860, 410, 850); ctx.closePath(); ctx.fill();
      // 嘴里嚼着的一小块香蕉和冬枣
      ctx.fillStyle = BANF; ell(620, 790, 34, 22); ctx.fillStyle = JUJ; ell(690, 795, 26, 20);
    });
  }
  // 两根手指捏住鼻尖：k 0..1 是捏紧的程度
  function pinch(k) {
    if (k <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= clamp(k * 3);
    const g = 26 * (1 - k);
    ctx.fillStyle = SKIN2;
    ctx.save(); ctx.translate(925, 548 - g); ctx.rotate(-0.35); rr({ x: -20, y: -150, w: 54, h: 170 }, 27); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(925, 652 + g); ctx.rotate(0.35); rr({ x: -20, y: -20, w: 54, h: 170 }, 27); ctx.fill(); ctx.restore();
    ctx.fillStyle = SLEEVE; rr({ x: 955, y: 470, w: 160, h: 260 }, 30); ctx.fill();
    ctx.restore();
  }
  const PATH = [[640, 800], [430, 790], [375, 700], [375, 590], [470, 560], [560, 510]];

  // ======================================================================================= nose：跟着这一口
  // 0 舌头只尝得到甜、酸这几种基本味（舌头亮，五个字弹出）  1 香顺着喉咙后面飘进鼻子（黄点绿点沿虚线走，闻气味那块亮）
  // 2 捏住鼻子再嚼：点卡在喉咙上面、那块暗下去，“只剩甜和酸”；一松手，点又上去、又亮（停一拍）  3 是鼻子闻出来的，名字这时才出：鼻后嗅觉
  HERO.nose = S => {
    T = S.t;
    const t = S.t, c1 = E.io(S.B(1, 0.4)), tg = S.W(0, '舌头', 0.4);
    const hold = S.W(2, '捏住', 0.4), let_ = S.W(2, '一松手', 0.4), pin = hold * (1 - let_);
    const arrive = clamp((t - S.beat(1) - 1.2) / 1.0), lit = arrive * (1 - pin * 0.85);
    headCut(lit, tg * (1 - c1 * 0.7));
    fade(1 - S.B(3, 0.5), () => { chip('头 · 侧面剖开', 230, 300, COL.panel, 1, 36, COL.ink); });
    chip('鼻子', 905, 700, SKIN2, S.B(0, 0.4) * (1 - pin), 34, COL.ink);
    // 0：舌头 + 五种基本味
    popAt(560, 905, tg * (1 - c1), () => chip('舌头', 560, 905, TONG, 1, 36, COL.ink));
    const only = ['甜', '酸', '苦', '咸', '鲜'];
    only.forEach((ch, i) => {
      const k = S.F(0, 0.25 + i * 0.07, 0.3), keep = i < 2 ? 1 : 1 - 0.7 * pin;
      popAt(250 + i * 145, 1210, k, () => chip(ch, 250 + i * 145, 1210, i < 2 && pin > 0.3 ? COL.accent : COL.panel, keep, 44, i < 2 && pin > 0.3 ? COL.on : COL.ink));
    });
    // 1：香往上飘
    // 一直往上流的点：每颗沿路走一遍再从嘴里重来；捏住鼻子时走到喉咙上面就散掉
    const flowOn = clamp((t - S.beat(1) - 0.1) / 0.4);
    if (flowOn > 0.01) {
      const segL = []; let PL = 0; for (let i = 1; i < PATH.length; i++) { const d = Math.hypot(PATH[i][0] - PATH[i - 1][0], PATH[i][1] - PATH[i - 1][1]); segL.push(d); PL += d; }
      noArt(() => { for (let i = 0; i < 14; i++) {
        let f = ((t - S.beat(1)) * 0.42 + i / 14) % 1; if ((t - S.beat(1)) * 0.42 + i / 14 < 1 && f > (t - S.beat(1)) * 0.42 + 0.02) continue;
        const cap = 1 - pin * 0.45; let fade2 = 1; if (f > cap) { fade2 = clamp(1 - (f - cap) / 0.08); f = cap; }
        let d = f * PL, j = 0; while (j < segL.length - 1 && d > segL[j]) { d -= segL[j]; j++; }
        const u = clamp(d / segL[j]), px = lerp(PATH[j][0], PATH[j + 1][0], u) + Math.sin(T * 4 + i) * 8, py = lerp(PATH[j][1], PATH[j + 1][1], u) + Math.cos(T * 3 + i) * 6;
        ctx.fillStyle = i % 2 ? JUJ2 : BAN2; ctx.globalAlpha = 0.85 * flowOn * fade2; ell(px, py, 17, 17); }
        ctx.globalAlpha = 1; });
    }
    fade(c1, () => noArt(() => { ctx.save(); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -T * 50; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.globalAlpha *= 0.5;
      ctx.beginPath(); PATH.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore(); }));
    popAt(240, 470, S.W(1, '喉咙后面', 0.35), () => chip('喉咙后面', 240, 470, COL.panel, 1, 34, COL.ink));
    popAt(560, 420, S.W(1, '鼻子', 0.35), () => chip('闻香的地方', 560, 420, OLF, 1, 32, COL.ink));
    // 小图例：黄点是香蕉的香，绿点是冬枣的香
    fade(c1, () => { ctx.fillStyle = BAN2; ell(640, 1040, 16, 16); txt('香蕉的香', 668, 1042, { size: 30, weight: 700, color: COL.ink, base: 'middle' });
      ctx.fillStyle = JUJ2; ell(640, 1100, 16, 16); txt('冬枣的香', 668, 1102, { size: 30, weight: 700, color: COL.ink, base: 'middle' }); });
    // 2：捏鼻子
    pinch(pin);
    if (pin > 0.3) noArt(() => { ctx.save(); ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.globalAlpha *= clamp((pin - 0.3) * 3);
      ctx.beginPath(); ctx.moveTo(470, 560); ctx.lineTo(560, 620); ctx.moveTo(560, 560); ctx.lineTo(470, 620); ctx.stroke(); ctx.restore(); });
    popAt(CX, 1110, S.W(2, '只剩', 0.35) * (1 - let_), () => chip('只剩甜和酸', CX - 180, 1110, COL.accent, 1, 40));
    popAt(CX, 1110, let_ * (1 - S.B(3, 0.4)), () => chip('香又回来了', CX - 180, 1110, OKC, 1, 40, '#FFFFFF'));
    // 3：名字
    popAt(CX, 1110, S.W(3, '鼻后嗅觉', 0.4), () => chip('鼻后嗅觉', CX - 180, 1110, COL.hot, 1, 48));
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= mix：两股香，一股新味
  // 上面是“闻香的地方”放大的一块（和上一场同一个颜色、同一个名字），黄点绿点从下面飘进去。
  // 0 同时飘上来的整股认（一圈虚线把两色点圈成一团）  1 认成一种两样里都没有的新味（点都变成橄榄色，停一拍）
  // 2 实验：像草莓的 + 像焦糖的 → 更像菠萝（下面一行换成红点、棕点，并成菠萝）  3 香蕉配冬枣是哪几种分子，还没人测过（下面回到香蕉 + 冬枣 = ？）
  HERO.mix = S => {
    T = S.t;
    const t = S.t, wrap = E.io(S.W(0, '一整股', 0.6)), blend = E.io(S.W(1, '新味道', 0.8)), exp = E.io(S.B(2, 0.5)), back = E.io(S.B(3, 0.5));
    const P = { x: 120, y: 290, w: 840, h: 470 }, pcx = P.x + P.w / 2, pcy = P.y + P.h / 2 + 20;
    // 放大的闻香那一块
    ctx.save(); ctx.globalAlpha *= 0.9; ctx.fillStyle = mix('#FFF4D6', OLF, 0.35); rr(P, 60); ctx.fill(); ctx.restore();
    chip('鼻子里 · 闻香的地方', pcx, P.y + 10, OLF, 1, 34, COL.ink);
    // 下面：香从哪儿来（香蕉 + 冬枣，或实验的两样）
    const by = 1030;
    fade(1 - exp * (1 - back), () => {
      banana(230, by - 150, 260, 0.3); jujube(470, by + 10, 70);
      chip('香蕉', 230, by + 140, BAN2, 1, 32, '#FFFFFF'); chip('冬枣', 470, by + 140, JUJ2, 1, 32, '#FFFFFF');
      txt('+', 350, by + 10, { size: 80, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
      popAt(780, by + 10, back, () => { txt('= ?', 720, by + 10, { size: 100, weight: 900, color: STINK, align: 'center', base: 'middle' }); });
      popAt(CX, 1230, S.W(3, '还没人测过', 0.35), () => chip('哪几种分子 · 还没人测过', CX, 1230, COL.panel, 1, 40, RED));
    });
    // 实验那一行
    fade(exp * (1 - back), () => {
      const y = by;
      ctx.fillStyle = STRAW; ctx.beginPath(); ctx.moveTo(190, y + 90); ctx.quadraticCurveTo(100, y + 10, 140, y - 40); ctx.quadraticCurveTo(190, y - 65, 240, y - 40); ctx.quadraticCurveTo(280, y + 10, 190, y + 90); ctx.fill();
      noArt(() => { ctx.fillStyle = '#FFE08A'; for (let i = 0; i < 9; i++) ell(155 + (i % 3) * 35, y - 15 + Math.floor(i / 3) * 32, 5, 7); ctx.fillStyle = PINE2; for (const d of [-35, 0, 35]) { ctx.beginPath(); ctx.moveTo(190, y - 50); ctx.lineTo(190 + d, y - 85); ctx.lineTo(190 + d * 0.3, y - 50); ctx.fill(); } });
      chip('像草莓', 190, y + 150, COL.panel, 1, 32, COL.ink);
      txt('+', 330, y, { size: 80, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
      ctx.fillStyle = CARA; rr({ x: 420, y: y - 40, w: 100, h: 80 }, 22); ctx.fill(); ctx.beginPath(); ctx.moveTo(420, y); ctx.lineTo(370, y - 40); ctx.lineTo(370, y + 40); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(520, y); ctx.lineTo(570, y - 40); ctx.lineTo(570, y + 40); ctx.closePath(); ctx.fill();
      chip('像焦糖', 470, y + 150, COL.panel, 1, 32, COL.ink);
      const pk = S.W(2, '菠萝', 0.4);
      txt('→', 650, y, { size: 80, weight: 900, color: COL.ink, align: 'center', base: 'middle', alpha: pk });
      popAt(830, y, pk, () => { ctx.fillStyle = PINE; ell(830, y + 20, 70, 92);
        noArt(() => { ctx.strokeStyle = '#C98A1C'; ctx.lineWidth = 6; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(770, y + 20 + i * 26 - 50); ctx.lineTo(890, y + 20 + i * 26 + 50); ctx.stroke(); } });
        ctx.fillStyle = PINE2; for (const d of [-35, -12, 12, 35]) { ctx.beginPath(); ctx.moveTo(830, y - 60); ctx.lineTo(830 + d, y - 135); ctx.lineTo(830 + d * 0.2, y - 60); ctx.fill(); }
        chip('更像菠萝', 830, y + 150, PINE, 1, 34, COL.ink); });
      chip('实验 · 混在一起闻', CX, 1260, COL.accent, S.B(2, 0.4), 36);
    });
    // 点：从下面飘进那一块，晃着；整股认时被一圈虚线圈住，混成新味时都变成同一种颜色
    const inK = clamp((t - S.t0) / 1.4), useExp = exp * (1 - back);
    const cA = useExp > 0.5 ? STRAW : BAN2, cB = useExp > 0.5 ? CARA : JUJ2;
    const reset = useExp > 0.5 ? E.io(clamp((t - S.beat(2) - 0.3) / 1.2)) : back > 0.5 ? 1 : inK;
    const mixK = useExp > 0.5 ? E.io(S.W(2, '混起来', 0.8)) : back > 0.5 ? 1 : blend;
    const newCol = useExp > 0.5 ? PINE : STINK;
    noArt(() => {
      for (let i = 0; i < 16; i++) {
        const a = i % 2 === 0, sx = a ? 230 : 470, sy = by - 40;
        const ang = i * 0.39 * Math.PI + T * 0.6 * (a ? 1 : -1), rad = lerp(220 + (i % 4) * 25, 120 + (i % 5) * 18, wrap);
        const tx = pcx + Math.cos(ang) * rad * (a ? 1 : 0.9), ty = pcy + Math.sin(ang) * rad * 0.42;
        const f = clamp(reset * 1.3 - h1(i + 5) * 0.3), x = lerp(sx, tx, E.out(f)), y = lerp(sy, ty, E.out(f));
        if (f <= 0.01) continue;
        ctx.fillStyle = mix(a ? cA : cB, newCol, mixK); ctx.globalAlpha = 0.9; ell(x, y, 22, 22);
      }
      ctx.globalAlpha = 1;
    });
    fade(wrap * (1 - mixK * 0.3), () => noArt(() => { ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.setLineDash([16, 12]); ctx.lineDashOffset = -T * 30; ctx.globalAlpha *= 0.5;
      ctx.beginPath(); ctx.ellipse(pcx, pcy, 330, 150, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }));
    popAt(pcx, P.y + P.h - 30, blend * (1 - exp * (1 - back)), () => chip('两样里都没有的新味', pcx, P.y + P.h - 30, STINK, 1, 36, '#FFFFFF'));
    if (blend > 0.3 && exp < 0.5 && !S.cover) stink(pcx + 330, pcy - 60, 100, 200, blend);
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：剥开的香蕉和一颗冬枣碰在一起，中间冒出一股橄榄色的怪味，香蕉皱着脸。
  HERO.cover = S => {
    T = 0.6;
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.52, k = Math.min(b.w / 1000, b.h / 1000);
    posterBg('#FFE58A', '#F08A24', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    banana(-120, -260, 760, -0.25);
    face(-160, 0, 110, 'dizzy', { seed: 1, look: [0.6, -0.2] });
    jujube(250, 170, 190);
    face(250, 180, 90, 'surprised', { seed: 4, look: [-0.6, -0.3] });
    stink(70, -150, 260, 520, 1);
    ctx.restore();
  };
})();
