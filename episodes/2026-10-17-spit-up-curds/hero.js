'use strict';
// 吐出来的奶为什么像豆腐渣 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 storybook + 画风 crayon（东西画大、画圆，不自己描边，不用黑）。
// 角色：一滴奶“小奶”——滑溜溜的一滴，掉进胃酸里，身上的蛋白抱成团，变成一粒白疙瘩。比方：胃在点豆腐。
//   curd ：奶进胃，泡进胃酸 → 蛋白一碰酸抱成一团团小块 → 消化的第一步：先凝块再拆开 → 刚吃完吐还是奶样，过一会儿吐就是豆腐渣（揭晓）
//   watch：渣不渣不要紧，要看另外几样 → 喷着吐、发绿发黄、带血、不长肉：去看医生 → 照样笑照样吃体重在长：只是多洗件衣服
// moment：喂完过了一会儿，他“噗”地吐出一口，一块一块白的落在你举着的口水巾上（开场）；结尾是同一个画面，他在笑。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', GUT = '#F2A39C', GUT_IN = '#FFE1DB', MILK = '#FFFFFF', POOL = '#FFF1C9', WHEY = '#F3E7B0', ACID = '#BFD02E', RED = '#E5484D', OKC = '#1F9D63', GREEN = '#63B63F', YEL = '#F0BE2E', CLOTH = '#F4A38A', SUIT = '#FFD36B', SLEEVE = '#3D6FB6', BGL = '#C7B4F2', TAB = '#4F8FE0', BOWL = '#B9783E';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线和半透明的薄层不上蜡
  const mark = (ok, x, y, s = 1) => noArt(() => {
    ctx.strokeStyle = ok ? OKC : RED; ctx.lineWidth = 18 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 6 * s, y + 24 * s); ctx.lineTo(x + 32 * s, y - 26 * s); }
    else { ctx.moveTo(x - 25 * s, y - 25 * s); ctx.lineTo(x + 25 * s, y + 25 * s); ctx.moveTo(x + 25 * s, y - 25 * s); ctx.lineTo(x - 25 * s, y + 25 * s); }
    ctx.stroke();
  });

  // ---------- 宝宝的头（有脸） ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    });
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  // 一小块凝乳（没有脸）
  function curd(x, y, r) { ctx.fillStyle = MILK; ell(x, y, r, r * 0.86); ell(x - r * 0.7, y + r * 0.22, r * 0.56, r * 0.5); ell(x + r * 0.7, y + r * 0.18, r * 0.56, r * 0.52); ell(x - r * 0.25, y - r * 0.6, r * 0.52, r * 0.44); ell(x + r * 0.42, y - r * 0.55, r * 0.48, r * 0.42); }
  // 小奶：k = 0 是滑溜溜的一滴，k = 1 是抱成团的一粒白疙瘩
  function milk(x, y, r, k, mood, o = {}) {
    if (k < 0.5) { ctx.fillStyle = MILK; ctx.beginPath(); ctx.moveTo(x, y - r * 1.7); ctx.quadraticCurveTo(x + r * 0.95, y - r * 0.75, x + r * 0.86, y - r * 0.2); ctx.lineTo(x - r * 0.86, y - r * 0.2); ctx.quadraticCurveTo(x - r * 0.95, y - r * 0.75, x, y - r * 1.7); ctx.fill(); ell(x, y, r, r); }
    else curd(x, y, r);
    face(x, y, Math.max(50, r * 0.66), mood, { look: o.look, seed: 3 });
  }
  // 一摊还没凝的奶（平平滑滑的）
  function puddle(x, y, s) { ctx.fillStyle = MILK; ell(x, y, 130 * s, 62 * s); ell(x - 100 * s, y + 22 * s, 60 * s, 34 * s); ell(x + 96 * s, y + 26 * s, 66 * s, 36 * s); }

  // ======================================================================================= curd：奶怎么成渣
  // 0 奶一进胃就泡进了胃酸里  1 蛋白一碰酸，抱成一团团小块，像点豆腐  2 消化的第一步：先凝成块，再慢慢拆开  3 刚吃完就吐还是奶的样子，过一会儿再吐就成了豆腐渣（揭晓）
  HERO.curd = S => {
    const t = S.t, cmp = E.io(S.B(3, 0.6));
    fade(1 - cmp, () => {
      const lvl = E.io(S.B(0, 1.1)), acid = S.W(0, '胃酸', 0.4), cl = E.io(S.W(1, '抱成', 1.3)), cut = E.io(S.W(2, '拆开', 1.2));
      // 胃：一只大口袋，上面一根管子
      fillR({ x: CX - 255, y: 290, w: 120, h: 300 }, GUT, 56);
      ctx.fillStyle = GUT; ell(CX, 800, 372, 412); ctx.fillStyle = GUT_IN; ell(CX, 800, 322, 362);
      // 里面的奶：凝了以后，剩下的水变清了
      ctx.save(); ctx.beginPath(); ctx.ellipse(CX, 800, 322, 362, 0, 0, Math.PI * 2); ctx.clip();
      fillR({ x: CX - 340, y: 1170 - 470 * lvl + Math.sin(t * 2.2) * 6, w: 680, h: 520 }, mix(POOL, WHEY, cl), 0);
      ctx.restore();
      // 胃酸：从胃壁上冒出来的小滴
      fade(acid * (1 - cl * 0.7), () => { ctx.fillStyle = ACID; for (let i = 0; i < 7; i++) { const a = -0.3 + i * 0.62, f = 0.5 + 0.5 * Math.sin(t * 2 + i * 1.7); ell(CX + Math.cos(a) * (300 - 70 * f), 830 + Math.sin(a) * (330 - 70 * f), 22, 26); } });
      popAt(835, 520, acid, () => chip('胃酸', 835, 520, ACID, 1, 46, COL.ink));
      // 蛋白：一粒粒散在奶里，碰了酸往一起凑，凑成几块
      const C = [[CX - 150, 960], [CX + 160, 900], [CX + 20, 1070]];
      if (S.B(1, 0.01) > 0) {
        for (let i = 0; i < 15; i++) { const c = C[i % 3], hx = CX - 250 + h1(i * 3.1 + 1) * 500, hy = 800 + h1(i * 5.7 + 2) * 300, x = lerp(hx, c[0], cl), y = lerp(hy, c[1], cl); if (cl < 0.92) { ctx.fillStyle = MILK; ell(x + Math.sin(t * 3 + i) * 8 * (1 - cl), y, 24, 22); } }
        if (cl >= 0.92) C.forEach((c, i) => { if (i < 2) curd(c[0], c[1], 62 * (1 - 0.3 * cut)); });
        // 拆开：小块上掉下更小的碎屑，散开
        if (cut > 0.02) noArt(() => { ctx.fillStyle = MILK; ctx.globalAlpha = 0.9 * (1 - cut * 0.5); for (let i = 0; i < 10; i++) { const c = C[i % 2], a = i * 0.63; ell(c[0] + Math.cos(a) * (60 + 90 * cut), c[1] + Math.sin(a) * (40 + 70 * cut), 12, 12); } ctx.globalAlpha = 1; });
      }
      // 小奶：从管子里滑下来，泡进酸里
      const fall = E.io(S.F(0, 0.12, 0.9)), mx = lerp(CX - 195, C[2][0], fall), my = lerp(330, C[2][1], fall) + (fall >= 1 ? Math.sin(t * 2.2) * 6 : 0);
      milk(mx, my, cl > 0.5 ? 86 : 70, cl, cl > 0.9 ? (cut > 0.3 ? 'neutral' : 'dizzy') : acid > 0.5 ? 'surprised' : 'happy', { look: [0.3, -0.3] });
      if (!S.cover) { emote('what', mx + 110, my - 100, acid * (1 - cl), { size: 80 }); bubble('我*结块*了', mx + 40, my - 110, { k: E.out(S.W(1, '小块', 0.4)) * (1 - S.B(2, 0.3)), side: 1, size: 44 }); }
      popAt(760, 330, S.W(1, '蛋白', 0.35), () => chip('蛋白 · 抱成团', 760, 330, COL.ink, 1, 44, COL.bg));
      // 像点豆腐：一碗豆花
      popAt(880, 1210, S.W(1, '点豆腐', 0.35) * (1 - S.B(2, 0.3)), () => { ctx.fillStyle = MILK; ell(880, 1180, 96, 40); ctx.fillStyle = BOWL; ctx.beginPath(); ctx.moveTo(770, 1180); ctx.lineTo(990, 1180); ctx.quadraticCurveTo(970, 1290, 880, 1290); ctx.quadraticCurveTo(790, 1290, 770, 1180); ctx.fill(); });
      popAt(640, 1262, S.W(1, '点豆腐', 0.35) * (1 - S.B(2, 0.3)), () => chip('像点豆腐', 640, 1262, COL.sun, 1, 44, COL.ink));
      popAt(CX + 60, 1262, S.B(2, 0.4, 0.2), () => chip('消化的第一步', CX + 60, 1262, OKC, 1, 50, '#FFFFFF'));
      popAt(250, 640, S.W(2, '凝成块', 0.35), () => chip('① 凝成块', 250, 640, COL.ink, 1, 40, COL.bg));
      popAt(250, 730, S.W(2, '拆开', 0.35), () => chip('② 再拆开', 250, 730, COL.ink, 1, 40, COL.bg));
      txt('示意', 100, 1300, { size: 28, color: COL.dim });
    });
    // ---- 3：刚吃完就吐 vs 过一会儿再吐
    fade(cmp, () => {
      const late = S.W(3, '过一会儿', 0.4);
      popAt(300, 640, S.B(3, 0.4, 0.2), () => { fillR({ x: 100, y: 400, w: 400, h: 520 }, CLOTH, 44); puddle(300, 640, 1.1); });
      popAt(300, 330, S.B(3, 0.4, 0.2), () => chip('① 刚吃完就吐', 300, 330, COL.ink, 1, 44, COL.bg));
      popAt(300, 990, S.W(3, '奶的样子', 0.35), () => chip('还是奶的样子', 300, 990, COL.panel, 1, 44, COL.ink));
      popAt(780, 640, late, () => { fillR({ x: 580, y: 400, w: 400, h: 520 }, CLOTH, 44); curd(700, 590, 62); curd(860, 640, 54); curd(740, 760, 58); curd(880, 800, 40); });
      popAt(780, 330, late, () => chip('② 过一会儿再吐', 780, 330, COL.ink, 1, 44, COL.bg));
      popAt(780, 990, S.W(3, '豆腐渣', 0.35), () => chip('成了豆腐渣', 780, 990, COL.hot, 1, 44));
      noArt(() => arrow(510, 640, 570, 640, COL.ink, 14, late, 30));
      popAt(CX, 1180, S.F(3, 0.6, 0.4), () => chip('成渣 = 在胃里待过一会儿', CX, 1180, OKC, 1, 50, '#FFFFFF'));
    });
  };

  // ======================================================================================= watch：该看什么
  // 0 渣不渣不要紧，要看的是另外几样  1 喷着吐、发绿发黄、带血、不长肉：别等，去看医生（转给）  2 吐完照样笑、照样吃、体重在长：只是多洗件衣服
  HERO.watch = S => {
    const warn = E.io(S.B(1, 0.6)), fine = E.io(S.B(2, 0.6));
    // ---- 0
    fade(1 - warn, () => {
      const ok = S.W(0, '不要紧', 0.35);
      milk(CX, 640, 190, 1, ok > 0.5 ? 'smug' : 'neutral', { look: [0, 0.3] });
      chip('那口“豆腐渣”', CX, 330, COL.ink, 1, 46, COL.bg);
      popAt(CX + 290, 470, ok, () => mark(true, CX + 290, 470, 2));
      popAt(CX, 960, ok, () => chip('① ② 成不成渣 · 不要紧', CX, 960, OKC, 1, 54, '#FFFFFF'));
      popAt(CX, 1130, S.W(0, '另外', 0.35), () => chip('要当心的是第 ③ 种', CX, 1130, COL.ink, 1, 50, COL.bg));
      noArt(() => arrow(CX, 1200, CX, 1280, COL.ink, 16, S.W(0, '另外', 0.35), 34));
    });
    // ---- 1：四个要去看医生的信号
    fade(warn * (1 - fine), () => {
      const ICON = [
        (x, y) => { baby(x - 110, y + 10, 62, 'sad', { seed: 2 }); ctx.fillStyle = MILK; for (let i = 0; i < 5; i++) { const f = i / 4; ell(x - 30 + f * 170, y - 6 - Math.sin(f * Math.PI) * 60 + f * 30, 20 - i * 2, 18 - i * 2); } },
        (x, y) => { ctx.fillStyle = GREEN; ell(x - 60, y, 78, 58); ctx.fillStyle = YEL; ell(x + 70, y + 14, 70, 52); },
        (x, y) => { puddle(x, y, 0.9); ctx.fillStyle = RED; ell(x - 30, y - 4, 30, 20); ell(x + 50, y + 16, 22, 15); },
        (x, y) => noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 130, y - 60); ctx.lineTo(x - 130, y + 60); ctx.lineTo(x + 130, y + 60); ctx.stroke(); ctx.strokeStyle = RED; ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x - 110, y + 20); ctx.lineTo(x + 120, y + 20); ctx.stroke(); }),
      ];
      [['喷着吐', '喷着吐'], ['发绿发黄', '发绿'], ['带血', '带血'], ['不长肉', '不长肉']].forEach(([name, w], i) => {
        const x = i % 2 ? 780 : 300, y = i < 2 ? 470 : 830;
        popAt(x, y, S.W(1, w, 0.35), () => { fillR({ x: x - 205, y: y - 160, w: 410, h: 320 }, i === 1 || i === 3 ? COL.panel : CLOTH, 40); ICON[i](x, y - 40); txt(name, x, y + 122, { size: 54, weight: 900, color: COL.ink, align: 'center' }); });
      });
      popAt(CX, 1120, S.W(1, '别等', 0.35), () => chip('③ 别等 · 去看医生', CX, 1120, COL.hot, 1, 66));
    });
    // ---- 2：照样笑、照样吃、体重在长
    fade(fine, () => {
      baby(300, 560, 200, 'joy', { seed: 4 });
      popAt(300, 850, S.W(2, '照样笑', 0.35), () => chip('照样笑 · 照样吃', 300, 850, OKC, 1, 46, '#FFFFFF'));
      popAt(790, 560, S.W(2, '体重', 0.35), () => {
        fillR({ x: 600, y: 380, w: 380, h: 360 }, COL.panel, 40);
        noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(660, 440); ctx.lineTo(660, 680); ctx.lineTo(930, 680); ctx.stroke(); arrow(680, 650, 910, 470, OKC, 18, 1, 40); });
      });
      popAt(790, 850, S.W(2, '体重', 0.35), () => chip('体重在长', 790, 850, OKC, 1, 46, '#FFFFFF'));
      popAt(CX, 1100, S.W(2, '衣服', 0.35), () => {
        ctx.fillStyle = CLOTH; ctx.beginPath(); ctx.moveTo(250, 1010); ctx.lineTo(330, 970); ctx.quadraticCurveTo(390, 1010, 450, 970); ctx.lineTo(530, 1010); ctx.lineTo(490, 1080); ctx.lineTo(455, 1062); ctx.lineTo(455, 1230); ctx.lineTo(325, 1230); ctx.lineTo(325, 1062); ctx.lineTo(290, 1080); ctx.closePath(); ctx.fill();
        curd(392, 1130, 26);
        chip('只是多洗件衣服', 740, 1110, COL.sun, 1, 48, COL.ink);
      });
    });
  };

  // ======================================================================================= moment：他“噗”地吐出一口豆腐渣
  // 开场（'open'）：你把他抱在眼前，手里举着口水巾；他“噗”地一口，一块一块白的顺着下巴落在口水巾上，然后他冲你笑。结尾（'close'）：同一个画面，口水巾擦干净了，他在笑。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, spit = close ? 0 : clamp((u - 0.75) / 0.25), done = close ? 1 : clamp((u - 2.0) / 0.3);
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BGL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const lean = close ? 0 : Math.sin(clamp((u - 0.6) / 0.5) * Math.PI) * 40;
    ctx.fillStyle = SUIT; ell(CX, 1270 + lean * 0.3, 360, 340);
    baby(CX, 660 + lean, 300, done > 0.5 ? 'joy' : spit > 0.2 ? 'surprised' : 'neutral', { look: [0, 0.4], talk: spit > 0.2 && done < 0.5 ? 1 : 0 });
    // 你举着的口水巾，和你的手
    fillR({ x: 250, y: 1080, w: 580, h: 420 }, CLOTH, 50);
    if (!close) for (let i = 0; i < 6; i++) {
      const f = clamp((u - 0.85 - i * 0.1) / 0.6); if (f <= 0) continue;
      const tx = CX - 150 + i * 62, ty = 1160 + (i % 2) * 54, x = lerp(CX + (i - 2.5) * 14, tx, E.out(f)), y = lerp(790 + lean, ty, E.in(f));
      curd(x, y, 30 + (i % 3) * 8);
    }
    [-1, 1].forEach(sg => { ctx.save(); ctx.translate(CX + sg * 330, 1340); ctx.rotate(sg * -0.25); fillR({ x: -78, y: -20, w: 156, h: 300 }, SLEEVE, 30); fit({ x: -125, y: -310, w: 250, h: 360 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); ctx.restore(); });
    if (!close) { emote('bang', CX + 340, 380, clamp((u - 0.9) * 5) * (1 - done), { size: 150 }); emote('what', CX + 340, 380, done, { size: 150 }); }
    else emote('heart', CX + 340, 380, 1, { size: 120 });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：口水巾上那一摊“豆腐渣”，最大的一块有一张晕乎乎的脸。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFB866', '#D9501C', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    // 他的下半张脸：张着嘴，一块一块白的挂在下巴上、落在胸口
    ctx.fillStyle = SUIT; ell(0, 470, 460, 300);
    baby(0, -110, 330, 'surprised', { look: [0, 0.6] });
    curd(-30, 150, 74); curd(110, 250, 60); curd(-150, 300, 66); curd(20, 380, 52); curd(190, 110, 40);
    if (!S.layout) emote('what', 400, -330, 1, { size: 150, color: '#FFE23D' });
    ctx.restore();
  };
})();
