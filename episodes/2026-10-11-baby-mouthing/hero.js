'use strict';
// 宝宝为什么什么都往嘴里放 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 pop + 画风 comic。
// 角色：半岁的宝宝“小探长”——想弄清每样东西是什么，可手指不听使唤，只好派嘴上场。比方：嘴是他的放大镜。
//   feel ：他的手还摸不细 → 所以都交给嘴 → 而且嘴真的更灵（成年人实测）→ 大脑的触觉地盘
//   size ：哪些不能让他用嘴看（能塞进卫生纸芯的）→ 等手练灵了，嘴就用得少了
// moment：他抱着遥控器往嘴里塞，你的手伸过来（开场，第一秒就啃上）；结尾回到同一个画面，嘴里换成了牙胶。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', LIP = '#E8505B', TUBE = '#C9A27A', TUBE_IN = '#7A5A3C', GREY = '#3D4257';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };

  // ---------- 角色：宝宝的头（有脸） ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  const fist = (x, y, r) => { ctx.fillStyle = SKIN; ell(x, y, r, r * 0.9); };
  // ---------- 小东西 ----------
  function remote(s = 1) {                                   // 原点在遥控器中心，竖着
    fillR({ x: -58 * s, y: -170 * s, w: 116 * s, h: 340 * s }, GREY, 34 * s);
    ctx.fillStyle = COL.hot; ell(0, -118 * s, 20 * s, 20 * s);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = [COL.sun, COL.mint, COL.blue][i % 3]; ell((i % 2 ? 24 : -24) * s, (-50 + Math.floor(i / 2) * 52) * s, 15 * s, 15 * s); }
    fillR({ x: -30 * s, y: 100 * s, w: 60 * s, h: 22 * s }, COL.panel, 10 * s);
  }
  function teether(s = 1) { ctx.strokeStyle = COL.mint; ctx.lineWidth = 46 * s; ctx.beginPath(); ctx.arc(0, 0, 92 * s, 0, 7); ctx.stroke(); ctx.fillStyle = COL.sun; ell(-92 * s, 0, 30 * s, 30 * s); ctx.fillStyle = COL.hot; ell(92 * s, 0, 30 * s, 30 * s); }
  const lips = s => {                                        // 原点在两唇之间
    ctx.fillStyle = LIP; ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(-s * 0.5, -s * 0.62, 0, -s * 0.3); ctx.quadraticCurveTo(s * 0.5, -s * 0.62, s, 0); ctx.quadraticCurveTo(0, s * 0.22, -s, 0); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-s, 0); ctx.quadraticCurveTo(0, s * 0.95, s, 0); ctx.quadraticCurveTo(0, s * 0.24, -s, 0); ctx.fill();
  };
  const finger = s => { fillR({ x: -s * 0.36, y: -s, w: s * 0.72, h: s * 2.3 }, SKIN, s * 0.36); fillR({ x: -s * 0.22, y: -s * 0.86, w: s * 0.44, h: s * 0.5 }, '#FFEFE2', s * 0.2); };
  const ITEMS = {
    battery: s => { ctx.fillStyle = '#C9CED8'; ell(0, 0, 52 * s, 52 * s); ctx.fillStyle = '#E9ECF2'; ell(0, 0, 38 * s, 38 * s); txt('+', 0, 20 * s, { size: 60 * s, weight: 900, fam: F.disp, color: GREY, align: 'center' }); },
    coin: s => { ctx.fillStyle = '#F2B632'; ell(0, 0, 50 * s, 50 * s); ctx.fillStyle = '#FFD768'; ell(0, 0, 36 * s, 36 * s); txt('1', 0, 20 * s, { size: 56 * s, weight: 900, fam: F.disp, color: '#B07A10', align: 'center' }); },
    marble: s => { ctx.fillStyle = COL.blue; ell(0, 0, 44 * s, 44 * s); ctx.save(); ctx.globalAlpha *= 0.55; ctx.fillStyle = '#FFFFFF'; ell(-14 * s, -16 * s, 14 * s, 10 * s); ctx.restore(); },
    cap: s => { fillR({ x: -24 * s, y: -62 * s, w: 48 * s, h: 124 * s }, COL.violet, 16 * s); fillR({ x: 22 * s, y: -50 * s, w: 14 * s, h: 80 * s }, COL.violet, 6 * s); },
  };
  const NAMES = { battery: '纽扣电池', coin: '硬币', marble: '弹珠', cap: '笔帽' }, ORDER = ['battery', 'coin', 'marble', 'cap'];
  // 一格细纹：half 是一道纹的宽度（像素），k 是从左到右显出来多少
  function grating(r, half, k, color) {
    ctx.save(); rr(r, 22); ctx.clip(); ctx.fillStyle = COL.panel; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = color; for (let x = r.x + 16; x < r.x + r.w * k - half; x += half * 2) ctx.fillRect(x, r.y + 18, half, r.h - 36);
    ctx.restore(); strokeR(r, COL.ink, 5, 22);
  }

  // ======================================================================================= feel：嘴比手好用
  // 0 手指还不听使唤  1 所以都交给嘴  2 而且嘴真的更灵：嘴唇 0.51 / 指尖 0.94（揭晓）  3 大脑的触觉地盘
  HERO.feel = S => {
    const k0 = E.out(S.B(2, 0.6)), win = S.F(2, 0.55, 0.4), map = E.io(S.B(3, 0.6)), hand = E.io(S.B(0, 0.6)), mouth = E.io(S.B(1, 0.6));
    // ---- 0：两排细纹
    fade(k0 * (1 - map), () => {
      chip('分得清多细的纹路 · 成年人实测', CX, 330, COL.ink, 1, 36, COL.bg);
      const rows = [{ y: 560, half: 9, n: '0.51', name: '嘴唇', c: COL.hot, icon: () => lips(74) }, { y: 960, half: 17, n: '0.94', name: '指尖', c: COL.blue, icon: () => finger(64) }];
      rows.forEach((r, i) => {
        const kk = E.out(S.B(2, 0.5, 0.25 + i * 0.5));
        fade(kk, () => {
          at(190, r.y + (i ? 10 : 0), 0, 1, r.icon);
          grating({ x: 330, y: r.y - 100, w: 600, h: 200 }, r.half, E.io(S.B(2, 1.0, 0.4 + i * 0.5)), r.c);
          txt(r.n, 330, r.y + 210, { size: 110, weight: 900, fam: F.disp, color: i === 0 && win > 0.5 ? COL.hot : COL.ink });
          txt('毫米', 330 + tw(r.n, { size: 110, weight: 900, fam: F.disp }) + 18, r.y + 206, { size: 44, weight: 800, color: COL.ink });
          chip(r.name, 190, r.y + 150, null, 1, 40);
        });
      });
      popAt(820, 770, win, () => chip('嘴唇更细', 820, 770, COL.hot, 1, 48));
      if (!S.cover) emote('spark', 950, 430, win, { size: 90 });
    });
    // ---- 1：大脑的触觉地盘（示意）：一条拱形的带子，手指、嘴唇、舌头三段最大
    fade(map, () => {
      const cx = CX, cy = 900, R1 = 420, R0 = 270, segs = [['腿脚', 0.07], ['躯干', 0.07], ['手臂', 0.08], ['手指', 0.24], ['脸', 0.1], ['嘴唇', 0.22], ['舌头', 0.22]];
      let a = Math.PI; const grow = E.io(S.B(3, 1.2, 0.2));
      segs.forEach(([name, f], i) => {
        const a1 = a + Math.PI * f, big = i === 5 || i === 6, mid = (a + a1) / 2, on = big ? E.out(S.F(3, 0.45, 0.4)) : 0, r1 = R1 + 46 * on;
        if ((a - Math.PI) / Math.PI < grow) {
          ctx.fillStyle = big ? COL.hot : i === 3 ? COL.sun : COL.panel; ctx.beginPath(); ctx.arc(cx, cy, r1, a + 0.012, Math.min(a1, Math.PI + Math.PI * grow) - 0.012); ctx.arc(cx, cy, R0, Math.min(a1, Math.PI + Math.PI * grow) - 0.012, a + 0.012, true); ctx.closePath(); ctx.fill();
          if (f > 0.2 && grow > 0.98) txt(name, cx + Math.cos(mid) * (R0 + r1) / 2, cy + Math.sin(mid) * (R0 + r1) / 2 + 18, { size: big ? 54 : 46, weight: 900, color: big ? COL.on : COL.ink, align: 'center' });
        }
        a = a1;
      });
      baby(cx, cy - 60, 160, 'happy', { look: [0.5, -0.8] });
      chip('大脑里的触觉地盘（示意）', CX, 1130, COL.ink, E.out(S.B(3, 0.5, 0.3)), 36, COL.bg);
    });
    // ---- 2 / 3：他的手摸不细 → 都交给嘴
    fade(hand * (1 - k0), () => {
      const bx = CX, by = lerp(560, 640, mouth), R = lerp(190, 250, mouth);
      // 积木：先在手里，滑掉；再被送到嘴边
      const slip = E.in(clamp(S.F(0, 0.45, 0.5))), toMouth = E.io(S.F(1, 0.08, 0.7));
      const hx = 660, hy = 1040 + Math.sin(S.t * 9) * 8 * (1 - mouth);
      const blockX = lerp(lerp(hx - 10, hx + 220, slip), bx + 6, toMouth), blockY = lerp(lerp(hy - 140, 1240, slip), by + R * 0.56, toMouth), blockR = slip * 1.3 * (1 - toMouth);
      baby(bx, by, R, mouth > 0.5 ? 'joy' : slip > 0.5 ? 'sad' : 'neutral', { look: mouth > 0.5 ? null : [0.5, 0.9] });
      at(blockX, blockY, blockR, 1, () => { fillR({ x: -52, y: -52, w: 104, h: 104 }, COL.mint, 18); ctx.fillStyle = COL.sun; ell(0, 0, 22, 22); });
      // 小手：五个短指头，抖着
      fade(1 - mouth, () => { at(hx, hy, 0.15 + Math.sin(S.t * 9) * 0.08, 1.5, () => { ctx.fillStyle = SKIN; for (let i = 0; i < 4; i++) ell(-54 + i * 36, -58, 21, 32); ell(-82, -8, 30, 20); ell(0, 0, 78, 64); }); });
      fade(mouth, () => { fist(bx - 150, by + R * 0.9, 58); fist(bx + 150, by + R * 0.9, 58); });
      if (!S.cover) {
        emote('sweat', bx + R * 0.95, by - R * 0.6, slip * (1 - mouth), { size: 80 });
        bubble('我用*嘴*看', bx + 40, by - R - 20, { k: E.out(S.F(1, 0.1, 0.4)) * (1 - S.F(1, 0.5, 0.4)), side: 1, size: 46 });
      }
      popAt(280, 980, S.B(0, 0.4, 0.3) * (1 - mouth), () => chip('抓得住', 280, 980, COL.mint, 1, 44, COL.ink));
      popAt(280, 1100, S.F(0, 0.6, 0.4) * (1 - mouth), () => chip('摸不细', 280, 1100, COL.hot, 1, 44));
      // 嘴是放大镜：三样它“看”得出来的
      [['硬不硬', 210, 1010], ['滑不滑', CX, 1090], ['什么形状', 870, 1010]].forEach(([s, x, y], i) => popAt(x, y, S.F(1, 0.36 + i * 0.19, 0.4), () => chip(s, x, y, COL.ink, 1, 44, COL.bg)));
      fade(E.out(S.F(1, 0.3, 0.5)), () => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(bx + 6, by + R * 0.56, 118, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx + 92, by + R * 0.56 + 84); ctx.lineTo(bx + 190, by + R * 0.56 + 180); ctx.stroke(); });
    });
  };

  // ======================================================================================= size：哪些不能啃
  // 0 哪些绝不能让他用嘴看？  1 能塞进卫生纸芯的都算：电池、硬币、弹珠、笔帽  2 转给长辈  3 等手练灵了，嘴就用得少了
  HERO.size = S => {
    const k0 = E.out(S.B(0, 0.6)), tube = E.out(S.B(1, 0.6)), later = E.io(S.B(3, 0.6)), tx = CX, ty = 700, RX = 170, RY = 60, TH = 420;
    const drop = i => E.in(clamp(S.F(1, 0.44 + i * 0.13, 0.5)));
    fade(k0 * (1 - later), () => {
      baby(210, 430, 110, tube > 0.5 ? 'surprised' : 'neutral', { look: tube > 0.5 ? [0.9, 0.5] : [0.8, 0.2] });
      if (!S.cover) emote('what', 350, 330, E.out(S.F(0, 0.4, 0.4)) * (1 - tube), { size: 110 });
      // 四样小东西：先排成一排，再一个个掉进纸芯
      ORDER.forEach((key, i) => {
        const x0 = 330 + i * 190, y0 = lerp(760, 380, tube), d = drop(i), x = lerp(x0, tx + (i - 1.5) * 40, d), y = lerp(y0, ty + 40, d);
        popAt(x0, y0, S.B(0, 0.4, 0.3 + i * 0.15), () => {
          ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, ty + 6); if (d > 0.05) ctx.clip();       // 掉进筒口以后被筒壁挡住
          at(x, y, d * 2 + i, lerp(1.25, 0.9, tube), () => ITEMS[key](1)); ctx.restore();
          fade(1 - tube, () => chip(NAMES[key], x0, y0 + 110, null, 1, 34));
        });
      });
      // 卫生纸芯
      fade(tube, () => {
        ctx.fillStyle = TUBE; ctx.beginPath(); ctx.ellipse(tx, ty + TH, RX, RY, 0, 0, Math.PI); ctx.lineTo(tx - RX, ty); ctx.lineTo(tx + RX, ty); ctx.closePath(); ctx.fill();
        ctx.fillStyle = TUBE_IN; ctx.beginPath(); ctx.ellipse(tx, ty, RX, RY, 0, 0, 7); ctx.fill();
        ctx.save(); ctx.globalAlpha *= 0.35; ctx.strokeStyle = TUBE_IN; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(tx - RX + 10, ty + 150 + i * 110); ctx.lineTo(tx + RX - 10, ty + 60 + i * 110); ctx.stroke(); } ctx.restore();
        chip('卫生纸芯', tx, ty + TH + 110, COL.ink, 1, 40, COL.bg);
        ORDER.forEach((key, i) => popAt(i % 2 ? 860 : 220, ty + 130 + Math.floor(i / 2) * 150, drop(i) > 0.9 ? S.F(1, 0.44 + i * 0.13 + 0.1, 0.3) : 0, () => chip(NAMES[key], i % 2 ? 860 : 220, ty + 130 + Math.floor(i / 2) * 150, COL.hot, 1, 40)));
        popAt(CX + 250, 440, S.F(1, 0.9, 0.4), () => chip('3 岁以下 · 危险', CX + 250, 440, COL.hot, 1, 46));
      });
    });
    // ---- 3：等手练灵了，嘴就用得少了（示意）
    fade(later, () => {
      const r = { x: 150, y: 640, w: 780, h: 420 }, g = E.io(S.B(3, 1.6, 0.3));
      baby(CX, 430, 150, 'happy', { look: [0, 0.8] });
      const band = (y0, h0, h1, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(r.x, y0 - h0 / 2); ctx.lineTo(r.x + r.w * g, y0 - lerp(h0, h1, g) / 2); ctx.lineTo(r.x + r.w * g, y0 + lerp(h0, h1, g) / 2); ctx.lineTo(r.x, y0 + h0 / 2); ctx.closePath(); ctx.fill(); };
      band(r.y + 90, 150, 22, COL.hot); band(r.y + 300, 30, 160, COL.mint);
      at(r.x - 2, r.y + 90, 0, 1, () => { ctx.fillStyle = COL.panel; ell(0, 0, 62, 62); lips(40); });
      at(r.x - 2, r.y + 300, 0, 1, () => { ctx.fillStyle = COL.panel; ell(0, 0, 62, 62); at(0, 6, 0, 1, () => finger(26)); });
      chip('用嘴', r.x + 150, r.y + 90, null, 1, 38); chip('用手', r.x + 150, r.y + 300, null, 1, 38);
      line(r.x, r.y + r.h + 10, r.x + r.w, r.y + r.h + 10, COL.ink, 5);
      [['半岁', 0], ['1 岁', 0.36], ['2 岁', 1]].forEach(([s, f]) => { const x = r.x + r.w * f; line(x, r.y + r.h + 10, x, r.y + r.h + 28, COL.ink, 5); txt(s, x, r.y + r.h + 76, { size: 38, weight: 800, color: COL.ink, align: 'center' }); });
      txt('粗细为示意', r.x + r.w, r.y + r.h + 136, { size: 28, color: COL.dim, align: 'right' });
      popAt(r.x + r.w - 120, r.y + 90, S.F(3, 0.62, 0.4), () => chip('两岁前收口', r.x + r.w - 130, r.y + 90, COL.ink, 1, 40, COL.bg));
    });
  };

  // ======================================================================================= moment：他抱着遥控器啃，你的手伸过来
  // 开场（'open'）：半秒内遥控器塞进嘴里，啃得很香；1.3 秒起你的手从右下伸过来。结尾（'close'）：同一个画面，嘴里换成了牙胶。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, bite = close ? 1 : E.out(clamp((u - 0.3) / 0.4)), reach = close ? 0 : E.out(clamp((u - 1.3) / 0.6));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 地垫和几样玩具
    fillR({ x: -20, y: 1000, w: W + 40, h: 400 }, COL.mint, 0);
    at(170, 1130, 0.2, 1, () => { fillR({ x: -60, y: -60, w: 120, h: 120 }, COL.sun, 20); ctx.fillStyle = COL.hot; ell(0, 0, 26, 26); });
    at(930, 1210, -0.3, 0.8, () => { ctx.strokeStyle = COL.violet; ctx.lineWidth = 40; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.stroke(); });
    // 宝宝：连体衣，大头
    const bob = Math.sin(S.t * 7) * 7 * bite, hx = CX - 20, hy = 610 + bob;
    ctx.fillStyle = COL.blue; ctx.beginPath(); ctx.ellipse(hx, 1150, 330, 330, 0, 0, 7); ctx.fill();
    baby(hx, hy, 262, bite > 0.6 ? (reach > 0.5 ? 'surprised' : 'joy') : 'happy', { tilt: -0.05, look: reach > 0.5 ? [0.9, 0.7] : [0.5, 0.8] });
    // 嘴里的东西：遥控器（开场）/ 牙胶（结尾），两只小拳头抱着
    const mx = hx + 16, my = hy + 262 * 0.55;
    if (close) at(mx, my + 60, 0, 1, () => teether(1));
    else at(lerp(mx + 330, mx + 80, bite), lerp(my + 420, my + 150, bite), lerp(0.5, -0.5, bite), 1.05, () => remote(1));
    fist(mx - 60, my + 190 + bob * 0.5, 66); fist(mx + 190, my + 250 + bob * 0.5, 66);
    if (!close) { emote('spark', hx + 300, hy - 240, clamp((u - 0.55) * 4) * (1 - reach), { size: 120 }); emote('bang', hx - 310, hy - 230, reach, { size: 120 }); }
    else emote('heart', hx + 300, hy - 230, 1, { size: 110 });
    // 你的手：从右下伸过来要拿走
    if (reach > 0.01) { ctx.save(); ctx.translate(930 + (1 - reach) * 260, 1330 + (1 - reach) * 420); ctx.rotate(-0.55); fillR({ x: -84, y: -40, w: 168, h: 520 }, '#3D6FB6', 30); fit({ x: -170, y: -480, w: 340, h: 500 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({}), 'bottom'); ctx.restore(); }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一个把遥控器塞进嘴里、瞪大眼睛的宝宝。主体画在 S.box 里（竖版在标题下面，横版在右半边）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FF9A62', '#D2283C', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.fillStyle = '#4DA3FF'; ctx.beginPath(); ctx.ellipse(-20, 470, 360, 260, 0, 0, 7); ctx.fill();
    baby(-20, -20, 310, 'surprised', { tilt: -0.05, look: [0.2, -0.3] });
    at(86, 300, -0.5, 1.25, () => remote(1));
    fist(-90, 350, 78); fist(230, 430, 78);
    emote('bang', -360, -290, 1, { size: 150, color: '#FFE23D' });
    ctx.restore();
  };
})();
