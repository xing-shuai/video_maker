'use strict';
// 香蕉配冬枣，为啥有鸡屎味 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 cutout（实心形状带投影）。
// 结构：先猜后揭晓（用哪儿尝出来的：舌头 / 鼻子）。角色：你的鼻子“小鼻”，圆鼻头上一张脸，认气味的高手，这回认岔了。
// 比方：鼻子认气味像认字，“日”和“月”挨在一块，它读成了“明”。
//   nose：头的剖面——舌头只管五种基本味 → 香味分子从喉咙后面绕进鼻子（揭晓：鼻子）→ 日+月=明 → 两股香在鼻子里拼成一股怪味（小鼻晕了）
//   mix ：草莓味 + 焦糖味 = 更像菠萝 → 香蕉 + 冬枣 = ？还没人测过、化学反应只是猜测 → 记者实测：先吃枣再吃香蕉，淡很多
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
  // ---------- 小鼻：一个圆鼻头，带两个鼻孔，脸画在上面 ----------
  function noseChar(x, y, r, mood, o = {}) {
    const wob = Math.sin(T * 3) * 0.04;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + wob, 1 - wob);
    ctx.fillStyle = SKIN; ctx.beginPath(); ctx.moveTo(-r * 0.35, -r * 1.25); ctx.quadraticCurveTo(-r * 0.55, -r * 0.2, -r * 1.0, r * 0.35); ctx.quadraticCurveTo(-r * 1.05, r * 0.95, 0, r * 0.95); ctx.quadraticCurveTo(r * 1.05, r * 0.95, r * 1.0, r * 0.35); ctx.quadraticCurveTo(r * 0.55, -r * 0.2, r * 0.35, -r * 1.25); ctx.closePath(); ctx.fill();
    noArt(() => { ctx.fillStyle = '#B97B5B'; ell(-r * 0.38, r * 0.72, r * 0.16, r * 0.09); ell(r * 0.38, r * 0.72, r * 0.16, r * 0.09); ctx.fillStyle = SKIN2; ctx.globalAlpha *= 0.6; ell(-r * 0.6, r * 0.45, r * 0.18, r * 0.1); ell(r * 0.6, r * 0.45, r * 0.18, r * 0.1); });
    ctx.restore();
    face(x, y + r * 0.05, Math.max(52, r * 0.55), mood, { seed: 3, look: o.look, talk: o.talk });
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
  // 一个方块字
  function glyph(ch, x, y, s, bg, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; card({ x: x - s / 2, y: y - s / 2, w: s, h: s }, { bg }); ctx.restore();
    txt(ch, x, y + s * 0.04, { size: s * 0.7, weight: 900, color: COL.ink, align: 'center', base: 'middle', alpha: a });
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

  // ======================================================================================= nose：头的剖面
  // 0 舌头只管五种味，鸡屎味不在里面  1 香味分子从喉咙后面绕进鼻子，是鼻子闻出来的（揭晓）  2 认字：日 + 月 = 明  3 两股香拼成另一种味（小鼻晕了）
  HERO.nose = S => {
    T = S.t;
    const t = S.t, c1 = E.io(S.B(1, 0.5)), c2 = E.io(S.B(2, 0.5)), c3 = E.io(S.B(3, 0.5));
    // ---------- 头的剖面（侧脸朝右） ----------
    ctx.fillStyle = SKIN; ctx.beginPath();
    ctx.moveTo(180, 1120); ctx.lineTo(200, 760); ctx.quadraticCurveTo(110, 480, 300, 330); ctx.quadraticCurveTo(520, 220, 760, 320); ctx.quadraticCurveTo(830, 360, 840, 440);
    ctx.quadraticCurveTo(930, 540, 960, 600); ctx.quadraticCurveTo(930, 640, 860, 640); ctx.quadraticCurveTo(880, 700, 870, 730); ctx.quadraticCurveTo(900, 760, 880, 800);
    ctx.quadraticCurveTo(900, 900, 820, 960); ctx.quadraticCurveTo(700, 1010, 600, 980); ctx.lineTo(560, 1120); ctx.closePath(); ctx.fill();
    noArt(() => {
      ctx.fillStyle = HAIR; ell(720, 410, 16, 22); ctx.strokeStyle = HAIR; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(680, 360); ctx.quadraticCurveTo(720, 345, 760, 362); ctx.stroke();
      // 鼻腔
      ctx.fillStyle = NASAL; ctx.beginPath(); ctx.moveTo(380, 520); ctx.quadraticCurveTo(560, 450, 860, 590); ctx.quadraticCurveTo(700, 640, 400, 640); ctx.closePath(); ctx.fill();
      // 嗅区（鼻腔顶上那一小块）
      const lit = clamp(S.W(1, '钻进鼻子', 0.5) * 2) * (1 - 0.3 * c2);
      ctx.fillStyle = mix(OLF, '#FFE89A', 0.5); ctx.globalAlpha = 0.5 + 0.5 * lit; ell(560, 500, 90, 30); ctx.globalAlpha = 1;
      // 喉咙：从鼻腔后面一直往下
      ctx.fillStyle = NASAL; rr({ x: 330, y: 560, w: 90, h: 560 }, 40); ctx.fill();
      // 嘴和舌头
      ctx.fillStyle = MOUTH; ctx.beginPath(); ctx.moveTo(400, 740); ctx.quadraticCurveTo(640, 700, 860, 770); ctx.quadraticCurveTo(640, 880, 400, 840); ctx.closePath(); ctx.fill();
      const tl = 0.5 + 0.5 * S.W(0, '舌头', 0.4) * (1 - c1);
      ctx.fillStyle = mix(TONG, '#FFB3C0', tl - 0.5); ctx.beginPath(); ctx.moveTo(410, 830); ctx.quadraticCurveTo(560, 750, 800, 790); ctx.quadraticCurveTo(620, 860, 410, 850); ctx.closePath(); ctx.fill();
    });
    // 告诉观众这是头的剖面
    fade(1 - c2, () => { chip('头 · 侧面剖开', 230, 300, COL.panel, 1, 36, COL.ink); chip('嘴', 640, 680, MOUTH, S.B(0, 0.4) * (1 - c1), 34, '#FFFFFF'); chip('鼻子', 905, 680, SKIN2, S.B(0, 0.4), 34, COL.ink); });
    // 嗅区的标签
    popAt(560, 420, S.W(1, '钻进鼻子', 0.35) * (1 - c2), () => chip('闻气味的地方', 560, 420, OLF, 1, 32, COL.ink));
    // ---------- 0：五种基本味 ----------
    fade(1 - c2, () => {
      const tastes = ['甜', '酸', '苦', '咸', '鲜'];
      tastes.forEach((s, i) => popAt(210 + i * 120, 1210, S.F(0, 0.1 + i * 0.08, 0.3), () => chip(s, 210 + i * 120, 1210, COL.panel, 1, 40, COL.ink)));
      popAt(880, 1210, S.W(0, '鸡屎味', 0.35), () => { chip('鸡屎味', 880, 1210, COL.panel, 1, 44, RED); noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(800, 1180); ctx.lineTo(960, 1240); ctx.stroke(); }); });
      popAt(560, 900, S.W(0, '舌头', 0.35) * (1 - c1), () => chip('舌头', 560, 900, TONG, 1, 36, COL.ink));
    });
    // ---------- 1：香味分子绕上去 ----------
    const path = [[640, 800], [430, 790], [375, 700], [375, 590], [470, 560], [560, 510]];
    const walk = clamp((t - S.beat(1) - 0.3) / 2.2);
    if (c3 < 0.5) { along(path, walk, 7, BAN, 11, 18); along(path, walk * 0.95, 7, JUJ2, 37, 18); }
    fade(c1 * (1 - c2), () => noArt(() => { ctx.save(); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -T * 50; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.globalAlpha *= 0.6;
      ctx.beginPath(); path.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); ctx.restore(); }));
    popAt(250, 450, S.W(1, '喉咙后面', 0.35) * (1 - c2), () => chip('喉咙后面', 250, 450, COL.panel, 1, 34, COL.ink));
    // 小鼻：长在鼻子外面那个位置上
    const nm = c3 > 0.4 ? 'dizzy' : c2 > 0.3 ? 'smug' : S.W(1, '鼻子闻', 0.4) > 0.5 ? 'joy' : S.W(1, '钻进鼻子', 0.4) > 0.5 ? 'surprised' : 'neutral';
    noseChar(905, 520, 95, nm, { look: [-0.6, 0.2] });
    if (!S.cover) bubble('是我闻的！', 860, 380, { k: E.out(S.W(1, '鼻子闻', 0.35)) * (1 - S.B(2, 0.3)), side: -1, size: 42 });
    // ---------- 2：日 + 月 = 明 ----------
    fade(c2 * (1 - c3), () => {
      const m = E.io(S.W(2, '读成了明', 0.5));
      glyph('日', lerp(330, 470, m), 1180, 150, BANF, 1 - m);
      glyph('月', lerp(750, 610, m), 1180, 150, '#D9EFC2', 1 - m);
      popAt(540, 1180, m, () => glyph('明', 540, 1180, 190, '#FFE3A8'));
      if (m < 0.2) txt('+', 540, 1180, { size: 90, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
    });
    // ---------- 3：两股香拼成一股怪味 ----------
    fade(c3, () => {
      const k = clamp((t - S.beat(3) - 0.4) / 1.8);
      noArt(() => { ctx.save(); ctx.globalAlpha *= 0.55;
        for (let i = 0; i < 6; i++) { const a = i * 1.05 + T * 0.8, rr2 = 90 * (1 - k) + 10; ctx.fillStyle = i % 2 ? BAN : JUJ2; ell(560 + Math.cos(a) * rr2, 530 + Math.sin(a) * rr2 * 0.4, 18, 18); }
        ctx.restore(); });
      popAt(560, 530, clamp(k * 1.5 - 0.5), () => { ctx.fillStyle = STINK; ell(560, 530, 50, 30); });
      stink(960, 470, 120, 300, clamp(k * 1.5 - 0.5));
      // 下面：香蕉 + 冬枣 → ？
      banana(270, 1130, 200, 0.4); jujube(470, 1190, 50);
      txt('→', 620, 1190, { size: 80, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
      popAt(820, 1190, S.W(3, '另一种味', 0.35), () => chip('认成另一种味', 820, 1190, STINK, 1, 38, '#FFFFFF'));
      if (!S.cover) bubble('鸡…鸡屎？', 840, 370, { k: E.out(S.W(3, '凑一块儿', 0.35)) * (1 - S.F(3, 0.98, 0.3)), side: -1, size: 42 });
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= mix：拼出新味
  // 0 像草莓的 + 像焦糖的，混在一起更像菠萝  1 香蕉 + 冬枣：哪几种分子还没人测过，化学反应只是猜测  2 记者试过：先吃枣再吃香蕉，淡了很多
  HERO.mix = S => {
    T = S.t;
    const t = S.t, c1 = E.io(S.B(1, 0.5)), c2 = E.io(S.B(2, 0.5));
    // ---- 0：草莓 + 焦糖 = 菠萝
    fade(1 - c1, () => {
      const y = 520, a = S.W(0, '草莓', 0.4), b = S.W(0, '焦糖', 0.4), c = S.W(0, '菠萝', 0.4);
      popAt(200, y, a, () => { ctx.fillStyle = STRAW; ctx.beginPath(); ctx.moveTo(200, y + 110); ctx.quadraticCurveTo(90, y + 10, 140, y - 50); ctx.quadraticCurveTo(200, y - 80, 260, y - 50); ctx.quadraticCurveTo(310, y + 10, 200, y + 110); ctx.fill();
        noArt(() => { ctx.fillStyle = '#FFE08A'; for (let i = 0; i < 9; i++) ell(160 + (i % 3) * 40, y - 20 + Math.floor(i / 3) * 40, 5, 7); ctx.fillStyle = PINE2; for (const d of [-40, 0, 40]) { ctx.beginPath(); ctx.moveTo(200, y - 60); ctx.lineTo(200 + d, y - 100); ctx.lineTo(200 + d * 0.3, y - 60); ctx.fill(); } }); chip('像草莓', 200, y + 180, COL.panel, 1, 36, COL.ink); });
      popAt(430, y, b * 0.8, () => txt('+', 430, y, { size: 90, weight: 900, color: COL.ink, align: 'center', base: 'middle' }));
      popAt(620, y, b, () => { ctx.fillStyle = CARA; rr({ x: 560, y: y - 50, w: 120, h: 100 }, 26); ctx.fill(); ctx.beginPath(); ctx.moveTo(560, y); ctx.lineTo(500, y - 50); ctx.lineTo(500, y + 50); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(680, y); ctx.lineTo(740, y - 50); ctx.lineTo(740, y + 50); ctx.closePath(); ctx.fill(); chip('像焦糖', 620, y + 180, COL.panel, 1, 36, COL.ink); });
      popAt(860, y, c, () => { ctx.fillStyle = PINE; ell(870, y + 30, 80, 105);
        noArt(() => { ctx.strokeStyle = '#C98A1C'; ctx.lineWidth = 6; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(800, y + 30 + i * 30 - 60); ctx.lineTo(940, y + 30 + i * 30 + 60); ctx.stroke(); } });
        ctx.fillStyle = PINE2; for (const d of [-40, -15, 15, 40]) { ctx.beginPath(); ctx.moveTo(870, y - 65); ctx.lineTo(870 + d, y - 150); ctx.lineTo(870 + d * 0.2, y - 65); ctx.fill(); }
        chip('更像菠萝', 870, y + 180, PINE, 1, 38, COL.ink); });
      popAt(760, y, c * 0.8, () => txt('=', 755, y, { size: 80, weight: 900, color: COL.ink, align: 'center', base: 'middle' }));
      chip('实验 · 混在一起闻', CX, 330, COL.accent, S.B(0, 0.4), 38);
      noseChar(CX, 1050, 110, c > 0.5 ? 'surprised' : 'happy', { look: [0, -0.6] });
    });
    // ---- 1：香蕉 + 冬枣 = ？
    fade(c1 * (1 - c2), () => {
      banana(260, 360, 360, 0.3); txt('+', 450, 520, { size: 90, weight: 900, color: COL.ink, align: 'center', base: 'middle' }); jujube(600, 520, 100); chip('冬枣', 600, 680, JUJ2, 1, 34, '#FFFFFF'); chip('香蕉', 240, 680, BAN2, 1, 34, '#FFFFFF');
      txt('= ?', 830, 520, { size: 120, weight: 900, color: STINK, align: 'center', base: 'middle' });
      popAt(CX, 820, S.W(1, '没人测过', 0.35), () => chip('哪几种分子？还没人测过', CX, 820, COL.panel, 1, 42, COL.ink));
      popAt(CX, 950, S.W(1, '只是猜测', 0.35), () => chip('化学反应？只是猜测', CX, 950, COL.panel, 1, 42, RED));
      noseChar(CX, 1170, 85, 'sad', { look: [0, -0.5] });
    });
    // ---- 2：吃的顺序
    fade(c2, () => {
      chip('记者实测 · 2017', CX, 330, COL.accent, 1, 38);
      const row = (y, first, label, good, k) => {
        popAt(CX, y, k, () => {
          if (first === 'ban') { banana(160, y - 90, 220, 0.3); jujube(380, y, 60); } else { jujube(170, y, 60); banana(360, y - 90, 220, 0.3); }
          chip(first === 'ban' ? '先香蕉 · 后吃枣' : '先吃枣 · 后香蕉', 270, y - 150, COL.panel, 1, 32, COL.ink);
          txt('→', 520, y, { size: 70, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
          noseChar(670, y - 10, 70, good ? 'happy' : 'dizzy', { look: [-0.4, 0] });
          if (!good) stink(670, y - 90, 100, 110, 1);
          chip(label, 880, y, good ? OKC : STINK, 1, 40, '#FFFFFF');
        });
      };
      row(620, 'ban', '怪味', false, S.F(2, 0.15, 0.4));
      row(940, 'juj', '淡很多', true, S.W(2, '再吃香蕉', 0.4));
      popAt(CX, 1180, S.W(2, '像什么', 0.35), () => chip('你吃出来像什么？', CX, 1180, COL.panel, 1, 40, COL.ink));
    });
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
