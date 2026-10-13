'use strict';
// 手指一放，他为什么攥住不放 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 notebook + 画风 pen。
// 结构：跟做实验。全片是观众现在就能跟着做的两步：手指放进手心（攥住）；再轻摸手背（松开）。
// 比方：他的手像装了感应器的自动门，手心里有个“小开关”，一碰就合，一摸手背就开，用不着他下命令。
//   grip：碰到手心，小开关喊“合”，手指合拢 → 它叫抓握反射，肚子里 4 个月左右就会 → 有一种说法：祖先浑身是毛，宝宝得自己抓牢妈妈 → 第二步：摸手背，手松开（结果）
//   fade：攥着头发不放时可以试试（试一下）→ 别拎着手把他提起来，会突然松手 → 大约半岁消失，还攥得很死问医生 → 它走了以后，他才自己伸手
// moment：你把一根手指放进他的小手心，那只小手一下子合拢（开场）；结尾是同一个画面，攥着不放。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', SKIN2 = '#F2C29E', ADULT = '#E9B48E', NAIL = '#FBE6DA', BLUSH = '#F2877C', HAIR = '#8A5A3C', MHAIR = '#4A3327', RED = '#E5484D', OKC = '#1F9D63', FUR = '#A9794F', FUR2 = '#8A5F3B', WOMB = '#F6B6C8', WOMB2 = '#FBDCE5', SUIT = '#BFE3F2', BGM = '#DDF1EA';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const at = (S, i, f, d = 0.3) => clamp((S.t - S.beat(i) - S.cues[i].dur * f) / d);     // 第 i 句念到 f 处起、d 秒内 0→1
  // 一根圆头的“指头”：从 (x1,y1) 到 (x2,y2)，粗 w
  function cap(x1, y1, x2, y2, w, color) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) { ctx.fillStyle = color; ell(x1, y1, w / 2, w / 2); return; }
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); fillR({ x: -w / 2, y: -w / 2, w: L + w, h: w }, color, w / 2); ctx.restore();
  }
  function burst(s, x, y, k, sc = 1, col = '#FFE23D') {
    const wd = s.length > 1 ? 1.6 : 1;
    popAt(x, y, k, () => {
      noArt(() => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, r = (i % 2 ? 78 : 130) * sc; ctx.lineTo(x + Math.cos(a) * r * wd, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); });
      txt(s, x, y + 34 * sc, { size: 96 * sc, weight: 900, color: RED, align: 'center' });
    });
  }
  // 小开关：手心里的红按钮
  function button(x, y, r, mood, o = {}) {
    ctx.fillStyle = '#B5343A'; ell(x, y + r * 0.16, r * 1.12, r * 1.02);
    ctx.fillStyle = RED; ell(x, y - r * 0.06 * (1 - (o.press || 0)) + r * 0.1 * (o.press || 0), r, r * 0.94);
    if (mood) face(x, y, Math.max(52, r * 0.74), mood, { seed: 3, look: o.look, talk: o.talk });
  }
  // 大人的一根手指：指尖在 (x,y)，从 ang 方向伸过来
  function finger(x, y, s, ang, len = 700) {
    const dx = Math.cos(ang), dy = Math.sin(ang), w = 120 * s;
    cap(x + dx * w / 2, y + dy * w / 2, x + dx * len, y + dy * len, w, ADULT);
    noArt(() => { ctx.save(); ctx.translate(x + dx * w * 0.62, y + dy * w * 0.62); ctx.rotate(ang); ctx.fillStyle = NAIL; ell(0, 0, w * 0.34, w * 0.3); ctx.restore(); });
  }
  // 宝宝的手。close 0 张开 → 1 攥紧；o.back 画手背（没有按钮，有小窝窝）；o.mid(fn) 画在手心之上、手指之下（被攥住的东西）
  function hand(x, y, s, close, o = {}) {
    const c = clamp(close), pw = 300 * s, ph = 290 * s, fw = 74 * s, L = 210 * s;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    // 手腕
    fillR({ x: -pw * 0.33, y: ph * 0.3, w: pw * 0.66, h: ph * 0.75 }, SKIN, 40 * s);
    if (o.cuff) fillR({ x: -pw * 0.42, y: ph * 0.78, w: pw * 0.84, h: ph * 0.4 }, o.cuff, 30 * s);
    // 手掌
    ctx.fillStyle = SKIN; ell(0, 0, pw / 2, ph / 2);
    if (o.back) noArt(() => { ctx.fillStyle = SKIN2; for (let i = 0; i < 4; i++) ell((-1.5 + i) * fw * 1.02, -ph * 0.3, fw * 0.16, fw * 0.12); });
    if (o.mid) o.mid();
    // 四根手指：张开时朝上，攥起来时折下来盖住手心
    for (let i = 0; i < 4; i++) {
      const bx = (-1.5 + i) * fw * 1.02, by = -ph * 0.4 + Math.abs(i - 1.5) * 12 * s, len = L * (i === 3 ? 0.78 : i === 0 ? 0.9 : 1), sp = (i - 1.5) * 0.09 * (1 - c);
      const ty = o.back ? by - lerp(len, len * 0.22, c) : by + lerp(-len, len * 0.62, c), tx = bx + Math.sin(sp) * len;
      cap(bx, by, tx, ty, fw, SKIN);
      if (!o.back && c > 0.6) noArt(() => { ctx.fillStyle = SKIN2; ell(bx, by - fw * 0.05, fw * 0.3, fw * 0.16); });
    }
    // 拇指
    const tb = [-pw * 0.42, ph * 0.08], tt = o.back ? [lerp(-pw * 0.86, -pw * 0.62, c), lerp(-ph * 0.3, -ph * 0.05, c)] : [lerp(-pw * 0.86, -pw * 0.12, c), lerp(-ph * 0.3, ph * 0.14, c)];
    cap(tb[0], tb[1], tt[0], tt[1], fw * 1.06, SKIN);
    ctx.restore();
  }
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
  function mom(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = MHAIR; ell(0, R * 0.16, R * 1.08, R * 1.2);
    ctx.fillStyle = SKIN; ell(0, R * 0.1, R * 0.86, R * 0.88);
    ctx.fillStyle = MHAIR; ctx.beginPath(); ctx.arc(0, 0, R * 0.96, Math.PI * 1.06, Math.PI * 1.94); ctx.closePath(); ctx.fill();
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 5 });
    ctx.restore();
  }
  // 浑身是毛的祖先：一团毛 + 脸
  function furry(x, y, R, mood, o = {}) {
    ctx.fillStyle = o.col || FUR; for (let i = 0; i < 14; i++) { const a = i * Math.PI * 2 / 14; ell(x + Math.cos(a) * R * 0.9, y + Math.sin(a) * R * 0.9, R * 0.26, R * 0.26); } ell(x, y, R * 0.98, R * 0.98);
    ctx.fillStyle = '#E8C29E'; ell(x - R * 1.05, y - R * 0.1, R * 0.26, R * 0.3); ell(x + R * 1.05, y - R * 0.1, R * 0.26, R * 0.3);
    noArt(() => { ctx.fillStyle = '#E8C29E'; ell(x, y + R * 0.08, R * 0.62, R * 0.58); });
    face(x, y + R * 0.1, R * 0.5, mood, { seed: o.seed ?? 9, look: o.look });
  }

  // ======================================================================================= grip：第一步，手心
  // 0 这一攥，不是他想抓，是自动的：手心一被碰到，手指就合拢  1 它叫抓握反射。他还在妈妈肚子里，4 个月左右，就会了  2 有一种说法：我们的祖先浑身是毛，小宝宝得自己抓牢妈妈  3 现在看第二步：轻轻摸他的手背——手，松开了（结果）
  HERO.grip = S => {
    const t = S.t, b = E.io(S.B(1, 0.5)), c = E.io(S.B(2, 0.5)), d = E.io(S.B(3, 0.5));
    // ---- 0：碰到手心，小开关喊“合”
    fade(1 - b, () => {
      const touch = E.out(S.W(0, '手心', 0.35)), cl = E.io(S.W(0, '合拢', 0.3)), hx = CX - 60, hy = 860;
      hand(hx, hy, 1.25, cl, { cuff: SUIT, mid: () => {
        button(0, 20, 88, cl > 0.3 ? 'joy' : touch > 0.6 ? 'surprised' : 'sleepy', { press: touch, talk: touch > 0.6 && cl < 0.5 ? 0.8 : 0 });
        if (touch > 0.02) finger(lerp(520, 70, touch), lerp(260, 60, touch), 1.15, 0.42, 900);
      } });
      popAt(CX, 330, S.W(0, '不是', 0.3), () => chip('不是他想抓', CX - 150, 310, COL.ink, 1, 56, COL.bg));
      bubble('*合！*', 860, 560, { k: E.out(touch) * (1 - clamp(cl * 1.5 - 0.9)), side: -1, size: 64 });
      popAt(CX, 1215, S.W(0, '自动', 0.3), () => chip('是自动的 · 一碰手心就合拢', CX, 1215, COL.accent, 1, 52));
    });
    // ---- 1：肚子里 4 个月左右就会了
    fade(b * (1 - c), () => {
      popAt(CX, 340, S.B(1, 0.35, 0.05), () => chip('抓握反射', CX, 340, COL.hot, 1, 84));
      const wy = 790, wk = E.out(S.W(1, '肚子里', 0.4));
      popAt(CX, wy, wk, () => {
        ctx.fillStyle = WOMB; ell(CX, wy, 330, 330); noArt(() => { ctx.fillStyle = WOMB2; ell(CX, wy, 280, 280); });
        // 脐带
        noArt(() => { ctx.strokeStyle = '#E58BA4'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(CX + 270, wy - 60); ctx.bezierCurveTo(CX + 150, wy - 160, CX + 190, wy + 40, CX + 70, wy + 40 + Math.sin(t * 2) * 6); ctx.stroke(); });
        // 蜷着的小宝宝
        const bob = Math.sin(t * 1.6) * 8;
        ctx.fillStyle = SKIN; ell(CX - 20, wy + 70 + bob, 130, 110);
        cap(CX - 90, wy + 150 + bob, CX + 10, wy + 190 + bob, 60, SKIN);
        baby(CX - 70, wy - 70 + bob, 110, 'sleepy', { tilt: 0.25, seed: 2 });
        // 攥着脐带的小拳头
        ctx.fillStyle = SKIN; ell(CX + 78, wy + 38 + bob * 0.5, 40, 36);
      });
      popAt(CX + 250, wy - 300, S.W(1, '四个月', 0.3), () => chip('4 个月左右', CX + 250, wy - 300, COL.accent, 1, 52));
      popAt(CX, 1215, S.W(1, '就会了', 0.3), () => chip('还没出生 · 就会攥了', CX, 1215, COL.ink, 1, 54, COL.bg));
    });
    // ---- 2：有一种说法：祖先浑身是毛
    fade(c * (1 - d), () => {
      popAt(250, 330, S.B(2, 0.35, 0.05), () => chip('有一种说法', 250, 330, COL.panel, 1, 46, COL.dim));
      const sw = Math.sin(t * 2.2) * 0.05, mk = E.out(S.W(2, '祖先', 0.4));
      popAt(CX, 760, mk, () => {
        ctx.save(); ctx.translate(CX, 1100); ctx.rotate(sw); ctx.translate(-CX, -1100);
        ctx.fillStyle = FUR; ell(CX - 40, 900, 250, 290);
        furry(CX - 60, 560, 190, 'happy', { look: [0.5, 0.4] });
        // 挂在妈妈身上的小宝宝
        const bk = E.out(S.W(2, '小宝宝', 0.35));
        popAt(CX + 190, 900, bk, () => {
          ctx.fillStyle = FUR2; ell(CX + 200, 960, 110, 130);
          furry(CX + 210, 820, 96, 'joy', { col: FUR2, seed: 4, look: [-0.5, -0.3] });
          cap(CX + 130, 900, CX + 40, 860, 46, FUR2); cap(CX + 130, 1010, CX + 40, 1000, 46, FUR2);
          ctx.fillStyle = '#E8C29E'; ell(CX + 36, 858, 30, 28); ell(CX + 36, 1000, 30, 28);
        });
        ctx.restore();
      });
      popAt(CX + 250, 420, S.W(2, '毛', 0.3), () => chip('浑身是毛', CX + 250, 420, COL.ink, 1, 48, COL.bg));
      popAt(CX, 1215, S.W(2, '抓牢', 0.3), () => chip('小宝宝 · 得自己抓牢妈妈', CX, 1215, COL.accent, 1, 52));
    });
    // ---- 3：第二步，摸手背，松开
    fade(d, () => {
      const st = at(S, 3, 0.42, 0.9), op = E.io(at(S, 3, 0.78, 0.35)), hx = CX - 40, hy = 880;
      popAt(CX, 310, S.B(3, 0.35, 0.1), () => chip('第二步 · 轻摸手背', CX, 310, COL.ink, 1, 56, COL.bg));
      hand(hx, hy, 1.15, 1 - op, { back: true, cuff: SUIT });
      if (st > 0.02 && op < 0.98) fade(1 - op, () => finger(hx - 150 + 250 * E.io(st), hy + 10, 0.95, 0.5, 900));
      if (st > 0.05 && op < 0.5) noArt(() => { ctx.strokeStyle = COL.accent; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.globalAlpha = 0.7 * st; ctx.beginPath(); ctx.moveTo(hx - 260, hy - 60 + i * 44); ctx.lineTo(hx - 200 + 60 * st, hy - 60 + i * 44); ctx.stroke(); } ctx.globalAlpha = 1; });
      burst('松开了', CX + 260, 1130, op, 0.62, '#BDF0D2');
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= fade：第二步，手背
  // 0 这招记住，他攥着你头发不放的时候，可以试试（试一下）  1 可千万别拎着手把他提起来：他会突然松手  2 这个反射，大约半岁就消失。到时候还攥得很死，问问医生  3 它走了以后，他才开始自己伸手，想抓什么抓什么
  HERO.fade = S => {
    const t = S.t, b = E.io(S.B(1, 0.5)), c = E.io(S.B(2, 0.5)), d = E.io(S.B(3, 0.5));
    // ---- 0：攥着头发不放
    fade(1 - b, () => {
      const op = E.io(S.W(0, '试试', 0.4)), st = S.W(0, '可以', 0.5);
      mom(CX - 170, 640, 230, op > 0.5 ? 'joy' : 'scared', { look: [0.6, 0.5] });
      // 一绺被攥住的头发
      const hx = CX + 250, hy = 900;
      noArt(() => { ctx.strokeStyle = MHAIR; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(CX - 10, 640); ctx.quadraticCurveTo(CX + 120, lerp(700, 860, op), lerp(hx, CX + 60, op), lerp(hy - 20, 990, op)); ctx.stroke(); });
      hand(hx, hy, 0.8, 1 - op, { back: true, cuff: SUIT, rot: -0.5 });
      if (st > 0.02 && op < 0.95) fade(1 - op, () => finger(hx - 30 + 50 * st, hy - 10, 0.7, 0.9, 700));
      if (!S.cover) emote('sweat', CX - 400, 470, S.W(0, '头发', 0.3) * (1 - op), { size: 110 });
      popAt(CX, 330, S.W(0, '头发', 0.3), () => chip('攥着头发不放？', CX, 330, COL.hot, 1, 60));
      popAt(CX, 1215, st, () => chip('摸摸他的手背', CX, 1215, COL.accent, 1, 60));
    });
    // ---- 1：别拎着手把他提起来
    fade(b * (1 - c), () => {
      const drop = E.in(at(S, 1, 0.7, 0.4)), by = 760 + drop * 190;
      card({ x: 150, y: 420, w: 780, h: 720 }, {});
      // 两只大人的手指从上面伸下来
      finger(CX - 170, 590, 0.6, -Math.PI / 2 - 0.12, 130); finger(CX + 170, 590, 0.6, -Math.PI / 2 + 0.12, 130);
      // 被提着的宝宝
      cap(CX - 90, by + 10, CX - 165, lerp(600, by - 60, drop), 46, SKIN); cap(CX + 90, by + 10, CX + 165, lerp(600, by - 60, drop), 46, SKIN);
      ctx.fillStyle = SUIT; ell(CX, by + 150, 120, 150);
      baby(CX, by - 20, 110, drop > 0.2 ? 'scared' : 'surprised', { seed: 6 });
      noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 34; ctx.lineCap = 'round'; const k = S.B(1, 0.3, 0.25); if (k > 0) { ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(250, 500); ctx.lineTo(250 + 580 * clamp(k * 2), 500 + 560 * clamp(k * 2)); ctx.stroke(); if (k > 0.5) { ctx.beginPath(); ctx.moveTo(830, 500); ctx.lineTo(830 - 580 * clamp(k * 2 - 1), 500 + 560 * clamp(k * 2 - 1)); ctx.stroke(); } ctx.globalAlpha = 1; } });
      popAt(CX, 330, S.W(1, '千万别', 0.3), () => chip('别拎着手提他', CX, 310, COL.hot, 1, 68));
      popAt(CX, 1215, S.W(1, '突然', 0.3), () => chip('他会突然松手', CX, 1215, COL.ink, 1, 60, COL.bg));
    });
    // ---- 2：大约半岁消失
    fade(c * (1 - d), () => {
      const x0 = 150, x1 = 930, y = 700, run = E.io(S.B(2, 1.6, 0.2));
      popAt(CX, 340, S.B(2, 0.35, 0.05), () => chip('这个反射 · 什么时候走', CX, 340, COL.ink, 1, 50, COL.bg));
      noArt(() => { fillR({ x: x0, y: y - 14, w: x1 - x0, h: 28 }, COL.line, 14); fillR({ x: x0, y: y - 14, w: (x1 - x0) * run, h: 28 }, COL.accent, 14); });
      txt('出生', x0, y + 90, { size: 44, weight: 800, color: COL.dim, align: 'center' });
      for (let i = 1; i <= 6; i++) noArt(() => fillR({ x: x0 + (x1 - x0) * i / 6 - 3, y: y - 30, w: 6, h: 60 }, COL.ink, 3, i === 6 ? 1 : 0.35));
      txt('半岁', x1, y + 90, { size: 52, weight: 900, color: COL.hot, align: 'center' });
      // 跟着走的小拳头，越走越淡
      fade(1 - 0.75 * run, () => hand(lerp(x0, x1, run), y - 150, 0.36, 1 - run * 0.8, { back: true }));
      popAt(x1 - 70, y + 210, S.W(2, '消失', 0.3), () => chip('消失', x1 - 70, y + 210, COL.accent, 1, 60));
      popAt(CX - 120, 1060, S.W(2, '攥得很死', 0.3), () => chip('到时候还攥得很死', CX - 120, 1060, COL.panel, 1, 52, COL.ink));
      popAt(CX, 1220, S.W(2, '医生', 0.35), () => chip('问问医生', CX, 1220, COL.hot, 1, 76));
    });
    // ---- 3：他才开始自己伸手
    fade(d, () => {
      const rc = E.out(S.W(3, '伸手', 0.6)), tx = CX + 230, ty = 560 + Math.sin(t * 2.4) * 12;
      ctx.fillStyle = SUIT; ell(CX - 150, 1010, 210, 230);
      cap(CX - 40, 900, lerp(CX + 20, tx - 70, rc), lerp(980, ty + 70, rc), 70, SKIN);
      ctx.fillStyle = SKIN; ell(lerp(CX + 20, tx - 70, rc), lerp(980, ty + 70, rc), 50, 46);
      baby(CX - 150, 700, 200, rc > 0.5 ? 'joy' : 'happy', { look: [0.7, -0.6], seed: 4 });
      // 他想抓的：一个小摇铃
      noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(tx + 90, ty - 130); ctx.stroke(); });
      ctx.fillStyle = '#F2B134'; ell(tx + 110, ty - 170, 84, 84); noArt(() => { ctx.fillStyle = RED; ell(tx + 110, ty - 170, 30, 30); });
      // 小开关挥手告别
      const fy = 1090 + Math.sin(t * 3) * 10;
      button(CX + 320, fy, 70, 'happy', {});
      bubble('拜拜', CX + 300, fy - 120, { k: E.out(S.W(3, '走了', 0.3)), side: -1, size: 46 });
      popAt(CX, 1260, S.W(3, '想抓', 0.3), () => chip('想抓什么 · 抓什么', CX, 1260, OKC, 1, 56, '#FFFFFF'));
    });
  };

  // ======================================================================================= moment：手指放进手心
  // 开场（'open'）：一只张开的小手，你的手指落进手心，小手“啪”地合拢。结尾（'close'）：同一个画面，攥着不放。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, hx = CX - 30, hy = 760;
    const touch = close ? 1 : E.out(clamp((u - 0.5) / 0.9)), cl = close ? 1 : E.io(clamp((u - 1.5) / 0.3));
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, BGM, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    hand(hx, hy + (close ? Math.sin(S.t * 2) * 5 : cl >= 1 ? Math.sin(S.t * 9) * 7 : 0), 1.7, cl, { cuff: SUIT, mid: () => {
      button(0, 20, 96, cl > 0.3 ? 'joy' : touch > 0.7 ? 'surprised' : 'sleepy', { press: touch });
      finger(lerp(640, 80, touch), lerp(-420, 60, touch), 1.3, -0.5, 1100);
    } });
    if (!close) { emote('bang', hx + 380, 330, clamp((u - 1.6) / 0.2), { size: 150 }); }
    else emote('heart', hx + 360, 330, 1, { size: 130 });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：攥住大人手指的小手。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 900, b.h / 900);
    posterBg('#DDF1EA', '#3F9B6C', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    hand(-20, 40, 1.45, 1, { cuff: SUIT, mid: () => finger(90, 70, 1.2, -0.5, 700) });
    ctx.restore();
  };
})();
