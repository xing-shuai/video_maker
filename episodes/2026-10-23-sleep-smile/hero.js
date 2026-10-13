'use strict';
// 宝宝睡着了笑，是梦见什么了 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 sky + 画风 crayon。
// 结构：先讲错的再推翻。开场把奶奶的说法（梦婆婆在逗他）当真演一遍；第一幕一开口就喊“停，倒回去”，同一个画面再看一遍。
// 比方：睡着的笑是彩排，两个月后睁着眼冲你的笑才是正式演出。
//   rewind：停、倒回去，梦婆婆被倒带带走；凑近看眼皮底下眼珠在转 → 最浅的觉，身体没被锁住，手脚抽、嘴咂 → 嘴角一翘 = 手脚一抽，自己冒出来的 → 多半不是高兴才笑；做没做梦说不准
//   truth ：有人猜是在练笑的肌肉，像彩排（转给）→ 正式演出两个月左右：睁着眼、看着你、张开嘴 → 三个月还不会对人笑问医生 → 梦婆婆留在奶奶的故事里
// moment：夜里他睡着睡着嘴角一翘笑了，梦婆婆坐着云飘进来（开场）；结尾是白天，他睁着眼冲你笑。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', SKIN2 = '#F2C29E', BLUSH = '#F2877C', HAIR = '#8A5A3C', GREY = '#D5D8E0', MHAIR = '#4A3327', RED = '#E5484D', OKC = '#1F9D63', NIGHT = '#2B3A7A', NIGHT2 = '#3C4E9A', MOON = '#FFE9A8', CLOUD = '#FFFFFF', SHAWL = '#B58BE0', SUIT = '#FFD36B', BLANKET = '#F6B6C8', CURTAIN = '#D64550', CURTAIN2 = '#B5343A', DAY = '#FFF1C9';
  const INK = '#4A3327';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const at = (S, i, f, d = 0.3) => clamp((S.t - S.beat(i) - S.cues[i].dur * f) / d);
  function cap(x1, y1, x2, y2, w, color) {
    const L = Math.hypot(x2 - x1, y2 - y1); if (L < 2) { ctx.fillStyle = color; ell(x1, y1, w / 2, w / 2); return; }
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); fillR({ x: -w / 2, y: -w / 2, w: L + w, h: w }, color, w / 2); ctx.restore();
  }
  // 宝宝的头。o.sleep：闭着眼，o.smile 0..1 是嘴角翘起多少（闭着嘴）；否则用 face 画醒着的表情
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    });
    if (o.sleep) noArt(() => {
      const sm = o.smile || 0, ex = o.eye || 0;
      ctx.strokeStyle = INK; ctx.lineWidth = R * 0.06; ctx.lineCap = 'round';
      for (const sg of [-1, 1]) {
        if (ex) { ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = SKIN2; ell(sg * R * 0.36 + ex * R * 0.07, R * 0.0, R * 0.1, R * 0.08); ctx.restore(); }
        ctx.beginPath(); ctx.arc(sg * R * 0.36, -R * 0.04, R * 0.17, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      }
      const mw = R * (0.16 + 0.12 * sm), my = R * 0.5; ctx.beginPath(); ctx.moveTo(-mw, my - R * 0.1 * sm + (o.smack || 0) * R * 0.02); ctx.quadraticCurveTo(0, my + R * 0.16 * sm + R * 0.02, mw, my - R * 0.1 * sm); ctx.stroke();
      if (o.smack) { ctx.fillStyle = '#C96A6A'; ell(0, my, R * 0.08 * o.smack, R * 0.06 * o.smack); }
    });
    else face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  function granny(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = GREY; ell(0, -R * 1.02, R * 0.4, R * 0.34); ell(0, -R * 0.06, R * 1.04, R * 1.0);
    ctx.fillStyle = SKIN2; ell(0, R * 0.12, R * 0.88, R * 0.88);
    ctx.fillStyle = GREY; ctx.beginPath(); ctx.arc(0, -R * 0.02, R * 0.96, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); ctx.fill();
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 11 });
    if (o.glasses) noArt(() => { ctx.strokeStyle = '#7A4B2A'; ctx.lineWidth = R * 0.055; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * R * 0.27, R * 0.2, R * 0.21, 0, Math.PI * 2); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-R * 0.06, R * 0.2); ctx.lineTo(R * 0.06, R * 0.2); ctx.stroke(); });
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
  function star(x, y, r, col = '#FFD84D') { noArt(() => { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); }); }
  // 梦婆婆：坐在云上的小老太太，披着紫披肩，手里一根星星棒
  function dreamGranny(x, y, s, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = SHAWL; ell(0, 70, 120, 110);
    if (!o.noWand) { noArt(() => { ctx.strokeStyle = INK; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-90, 70); ctx.lineTo(-200, 150 + (o.wave || 0) * 30); ctx.stroke(); }); star(-210, 158 + (o.wave || 0) * 30, 40); }
    ctx.fillStyle = CLOUD; ell(-110, 170, 90, 60); ell(0, 185, 120, 70); ell(110, 170, 90, 60);
    granny(0, -70, 100, mood, { look: o.look, talk: o.talk });
    ctx.restore();
  }
  // 夜里的底：深蓝的天、月亮、几颗星
  function night(a = 1) { fade(a, () => { fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, NIGHT, 0); ctx.fillStyle = MOON; ell(150, 330, 70, 70); noArt(() => { ctx.fillStyle = NIGHT; ell(180, 310, 62, 62); }); star(880, 300, 20, '#FFF3C4'); star(620, 250, 14, '#FFF3C4'); star(960, 620, 16, '#FFF3C4'); }); }
  // 躺在小被子里的宝宝（正面）
  function bedBaby(x, y, R, o = {}) {
    ctx.fillStyle = SUIT; ell(x, y + R * 1.45, R * 1.05, R * 0.9);
    fillR({ x: x - R * 1.7, y: y + R * 1.25, w: R * 3.4, h: R * 1.5 }, BLANKET, 60);
    baby(x, y, R, null, { sleep: true, smile: o.smile, eye: o.eye, smack: o.smack });
  }
  function rewindLines(a) { noArt(() => { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; for (let i = 0; i < 9; i++) { const yy = 300 + i * 118 + (i % 2) * 30, f = (a * 3 + i * 0.17) % 1; ctx.globalAlpha = 0.5 * (1 - Math.abs(f - 0.5) * 2); ctx.beginPath(); ctx.moveTo(60 + f * 300, yy); ctx.lineTo(60 + f * 300 + 500, yy); ctx.stroke(); } ctx.globalAlpha = 1; }); }

  // ======================================================================================= rewind：倒回去看
  // 0 停。这一段倒回去：他笑的时候，眼皮底下，眼珠在转  1 这是他睡得最浅的那种觉，身体没被锁住，手脚会抽，嘴会咂  2 嘴角那一翘，跟手脚那一抽一样，是自己冒出来的  3 所以多半不是高兴才笑。他做没做梦，科学家也说不准
  HERO.rewind = S => {
    const t = S.t, b = E.io(S.B(1, 0.5)), c = E.io(S.B(2, 0.5)), d = E.io(S.B(3, 0.5));
    // ---- 0：停 → 倒带 → 凑近看眼皮
    fade(1 - b, () => {
      const rw = at(S, 0, 0.16, 0.9), zoom = E.io(at(S, 0, 0.42, 0.6)), R = lerp(200, 290, zoom), by = lerp(820, 740, zoom);
      night(1);
      const ex = S.W(0, '眼珠', 0.3) > 0 ? Math.sin(t * 7) : 0;
      bedBaby(CX, by, R, { smile: 1, eye: zoom > 0.9 ? ex : 0 });
      // 梦婆婆被倒带带走
      if (rw < 1) dreamGranny(lerp(790, 1400, E.in(rw)), lerp(420, 300, rw), 1.0, rw > 0.05 ? 'surprised' : 'happy', { look: [-0.6, 0.6], wave: Math.sin(t * 6) });
      if (rw > 0 && rw < 1) rewindLines(t);
      popAt(CX, 640, S.B(0, 0.2, 0) * (1 - clamp(rw * 3)), () => { noArt(() => { ctx.fillStyle = RED; ell(CX, 640, 170, 170); }); txt('停', CX, 700, { size: 190, weight: 900, color: '#FFFFFF', align: 'center' }); });
      popAt(CX, 330, clamp(rw * 4) * (1 - zoom), () => chip('◀◀ 倒回去', CX, 330, '#FFFFFF', 1, 64, NIGHT));
      // 指着眼皮
      if (zoom > 0.9) {
        const k = S.W(0, '眼皮', 0.3);
        noArt(() => { ctx.strokeStyle = '#FFE23D'; ctx.lineWidth = 9; ctx.setLineDash([18, 14]); ctx.globalAlpha = clamp(k); for (const sg of [-1, 1]) { ctx.beginPath(); ctx.ellipse(CX + sg * R * 0.36, by - R * 0.02, R * 0.26, R * 0.2, 0, 0, Math.PI * 2); ctx.stroke(); } ctx.setLineDash([]); ctx.globalAlpha = 1; });
        popAt(CX, 330, S.W(0, '眼珠', 0.3), () => chip('眼皮底下 · 眼珠在转', CX, 330, '#FFE23D', 1, 58, NIGHT));
      }
    });
    // ---- 1：最浅的觉，身体没被锁住
    fade(b * (1 - c), () => {
      night(1);
      const tw = S.W(1, '手脚', 0.2) > 0 ? Math.max(0, Math.sin(t * 11)) : 0, sm = S.W(1, '嘴', 0.2) > 0 ? Math.abs(Math.sin(t * 6)) : 0, by = 720;
      // 整个身子：胳膊和腿会抽
      cap(CX - 150, by + 250, CX - 290 - tw * 30, by + 330 - tw * 70, 64, SKIN); cap(CX + 150, by + 250, CX + 290, by + 340, 64, SKIN);
      cap(CX - 90, by + 470, CX - 130, by + 620, 72, SUIT); cap(CX + 90, by + 470, CX + 150 + tw * 40, by + 610 - tw * 50, 72, SUIT);
      ctx.fillStyle = SUIT; ell(CX, by + 330, 190, 210);
      baby(CX, by, 190, null, { sleep: true, smile: 0.3, eye: Math.sin(t * 7), smack: sm });
      if (tw > 0.2) noArt(() => { ctx.strokeStyle = '#FFE23D'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const [x0, y0] of [[CX - 340, by + 230], [CX + 220, by + 520]]) for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x0 - 20 + i * 26, y0 - 30); ctx.lineTo(x0 - 34 + i * 26, y0 - 70); ctx.stroke(); } });
      popAt(CX, 330, S.W(1, '最浅', 0.3), () => chip('睡得最浅的那种觉', CX, 330, '#FFFFFF', 1, 56, NIGHT));
      popAt(250, 470, S.W(1, '锁住', 0.3), () => chip('身体没被锁住', 250, 470, COL.accent, 1, 44));
      popAt(190, 1010, S.W(1, '手脚', 0.3), () => chip('手脚会抽', 190, 1010, '#FFE23D', 1, 48, NIGHT));
      popAt(850, 560, S.W(1, '咂', 0.3), () => chip('嘴会咂', 850, 560, '#FFE23D', 1, 48, NIGHT));
    });
    // ---- 2：嘴角一翘 = 手脚一抽
    fade(c * (1 - d), () => {
      night(1);
      const k1 = S.W(2, '嘴角', 0.3), k2 = S.W(2, '手脚', 0.3), k3 = S.W(2, '自己', 0.35), sm = 0.5 + 0.5 * Math.sin(t * 4);
      popAt(290, 640, k1, () => { card({ x: 80, y: 420, w: 420, h: 470 }, {}); baby(290, 600, 130, null, { sleep: true, smile: sm }); txt('嘴角一翘', 290, 850, { size: 52, weight: 900, color: COL.ink, align: 'center' }); });
      popAt(790, 640, k2, () => { card({ x: 580, y: 420, w: 420, h: 470 }, {}); const tw = Math.max(0, Math.sin(t * 9)); cap(700, 690, 820, 600 - tw * 60, 70, SKIN); ctx.fillStyle = SKIN; ell(840, 580 - tw * 60, 56, 52); txt('手脚一抽', 790, 850, { size: 52, weight: 900, color: COL.ink, align: 'center' }); });
      popAt(CX, 640, k2, () => { noArt(() => { ctx.fillStyle = '#FFE23D'; ell(CX, 640, 62, 62); }); txt('=', CX, 668, { size: 90, weight: 900, color: NIGHT, align: 'center' }); });
      popAt(CX, 1090, k3, () => chip('自己冒出来的', CX, 1090, COL.hot, 1, 84));
    });
    // ---- 3：多半不是高兴才笑；做没做梦说不准
    fade(d, () => {
      night(1);
      const q = S.W(3, '做没做梦', 0.35);
      bedBaby(CX - 180, 900, 170, { smile: 1 });
      dreamGranny(820, 520 + Math.sin(t * 2) * 12, 0.9, 'sad', { look: [-0.6, 0.5], noWand: true });
      bubble('不是*我*', 760, 300, { k: E.out(S.B(3, 0.3, 0.2)) * (1 - q), side: 1, size: 50 });
      popAt(CX - 150, 330, S.W(3, '不是高兴', 0.3) * (1 - q), () => chip('多半不是高兴才笑', CX - 150, 330, '#FFFFFF', 1, 54, NIGHT));
      // 梦的气泡里只有一个问号
      popAt(CX - 150, 500, q, () => { ctx.fillStyle = CLOUD; ell(CX - 240, 500, 110, 90); ell(CX - 110, 470, 130, 110); ell(CX + 10, 510, 100, 84); ell(CX - 80, 660, 30, 26); ell(CX - 110, 720, 18, 16); txt('？', CX - 110, 540, { size: 150, weight: 900, color: COL.hot, align: 'center' }); });
      popAt(CX, 1230, S.W(3, '说不准', 0.3), () => chip('做没做梦 · 科学家也说不准', CX, 1230, '#FFE23D', 1, 50, NIGHT));
    });
    txt('示意', 100, 1300, { size: 28, color: '#C9D2F2' });
  };

  // ======================================================================================= truth：真的笑
  // 0 有人猜，他是在练笑的那几块肌肉，像一场彩排（转给）  1 正式演出，要等到两个月左右：睁着眼，看着你，张开嘴笑  2 要是三个月了，还不会对着人笑，问问医生  3 至于梦婆婆，就让她留在奶奶的故事里吧
  HERO.truth = S => {
    const t = S.t, b = E.io(S.B(1, 0.6)), c = E.io(S.B(2, 0.5)), d = E.io(S.B(3, 0.5));
    // ---- 0–1：舞台。彩排时幕半掩、灯暗；正式演出幕拉开、灯亮
    fade(1 - c, () => {
      fillR({ x: 70, y: 420, w: 940, h: 720 }, b > 0.5 ? DAY : NIGHT2, 30);
      noArt(() => { if (b > 0.3) { ctx.save(); ctx.globalAlpha *= 0.5 * b; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(CX - 60, 420); ctx.lineTo(CX + 60, 420); ctx.lineTo(CX + 330, 1140); ctx.lineTo(CX - 330, 1140); ctx.closePath(); ctx.fill(); ctx.restore(); } });
      fillR({ x: 70, y: 1080, w: 940, h: 90 }, '#B98A5A', 10);
      if (b < 0.5) baby(CX, 800, 190, null, { sleep: true, smile: 0.5 + 0.5 * Math.sin(t * 3) });
      else baby(CX, 800, 200, 'joy', { look: [0.5, -0.2], seed: 4 });
      // 幕布
      const cw = lerp(250, 110, b);
      fillR({ x: 70, y: 420, w: cw, h: 700 }, CURTAIN, 20); fillR({ x: 1010 - cw, y: 420, w: cw, h: 700 }, CURTAIN, 20);
      fillR({ x: 50, y: 390, w: 980, h: 80 }, CURTAIN2, 30);
      popAt(CX, 330, S.W(0, '彩排', 0.3) * (1 - b), () => chip('彩排', CX, 330, '#FFE23D', 1, 80, NIGHT));
      popAt(CX, 1230, S.W(0, '肌肉', 0.3) * (1 - b), () => chip('有人猜 · 在练笑的那几块肌肉', CX, 1230, COL.panel, 1, 46, COL.ink));
      fade(b, () => {
        mom(880, 1010, 120, 'joy', { look: [-0.6, -0.4] });
        popAt(900, 850, S.W(1, '看着你', 0.3), () => chip('你', 900, 850, '#FFE23D', 1, 48, NIGHT));
        popAt(CX, 330, S.W(1, '两个月', 0.3), () => chip('正式演出 · 两个月左右', CX, 330, COL.hot, 1, 62));
        popAt(210, 1240, S.W(1, '睁着眼', 0.3), () => chip('睁着眼', 210, 1240, OKC, 1, 52, '#FFFFFF'));
        popAt(CX, 1240, S.W(1, '看着你', 0.3), () => chip('看着你', CX, 1240, OKC, 1, 52, '#FFFFFF'));
        popAt(870, 1240, S.W(1, '张开嘴', 0.3), () => chip('张开嘴', 870, 1240, OKC, 1, 52, '#FFFFFF'));
      });
    });
    // ---- 2：三个月还不会对着人笑，问医生
    fade(c * (1 - d), () => {
      popAt(CX, 600, S.B(2, 0.35, 0.05), () => {
        card({ x: CX - 230, y: 380, w: 460, h: 470 }, {}); fillR({ x: CX - 230, y: 380, w: 460, h: 110 }, RED, 0);
        txt('满', CX, 458, { size: 60, weight: 900, color: '#FFFFFF', align: 'center' });
        txt('3', CX - 50, 760, { size: 260, weight: 900, color: COL.ink, align: 'center' }); txt('个月', CX + 110, 750, { size: 70, weight: 900, color: COL.ink, align: 'center' });
      });
      popAt(CX, 980, S.W(2, '还不会', 0.3), () => chip('还不会对着人笑', CX, 980, COL.panel, 1, 58, COL.ink));
      popAt(CX, 1170, S.W(2, '医生', 0.35), () => chip('问问医生', CX, 1170, COL.hot, 1, 84));
    });
    // ---- 3：梦婆婆留在奶奶的故事里
    fade(d, () => {
      granny(270, 560, 150, 'happy', { look: [0.5, 0.6], talk: 0.4, glasses: true });
      // 摊开的故事书
      ctx.save(); ctx.translate(CX + 60, 980);
      fillR({ x: -400, y: -180, w: 400, h: 380 }, '#FFFFFF', 16); fillR({ x: 0, y: -180, w: 400, h: 380 }, '#FFFFFF', 16);
      noArt(() => { for (let i = 0; i < 5; i++) fillR({ x: -350, y: -110 + i * 56, w: i === 4 ? 180 : 300, h: 14 }, COL.line, 7); fillR({ x: -6, y: -180, w: 12, h: 380 }, COL.line, 0); });
      ctx.restore();
      const k = E.out(S.W(3, '留在', 0.5));
      dreamGranny(CX + 260, lerp(520, 990, k), lerp(1.0, 0.62, k), 'joy', { look: [-0.5, 0.2], wave: Math.sin(t * 5) });
      popAt(CX + 150, 330, S.W(3, '故事', 0.3), () => chip('留在奶奶的故事里', CX + 150, 330, COL.accent, 1, 56));
    });
  };

  // ======================================================================================= moment：睡着睡着，笑了
  // 开场（'open'）：夜里，他闭着眼，嘴角慢慢翘起来；梦婆婆坐着云从右上角飘进来。结尾（'close'）：白天，他睁着眼冲你笑。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, R = 300, hx = CX, hy = 700;
    if (close) {
      fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, DAY, 0);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
      ctx.fillStyle = SUIT; ell(hx, hy + R * 1.45, R * 1.05, R * 0.9);
      baby(hx, hy + Math.sin(S.t * 2) * 6, R, 'joy', { look: [0, 0.2], seed: 4 });
      emote('heart', hx + 340, 330, 1, { size: 130 });
      ctx.restore(); return;
    }
    const sm = E.io(clamp((u - 0.5) / 0.7)), gk = E.out(clamp((u - 2.3) / 0.8));
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, NIGHT, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.fillStyle = MOON; ell(150, 330, 70, 70); noArt(() => { ctx.fillStyle = NIGHT; ell(180, 310, 62, 62); }); star(620, 250, 14, '#FFF3C4'); star(960, 640, 16, '#FFF3C4');
    bedBaby(hx, hy, R, { smile: sm });
    // 嘴角翘起来的那一下
    if (sm > 0.6) noArt(() => { ctx.strokeStyle = '#FFE23D'; ctx.lineWidth = 9; ctx.lineCap = 'round'; const a = clamp((u - 1.0) / 0.2) * (1 - clamp((u - 2.0) / 0.4)); ctx.globalAlpha = a; for (const sg of [-1, 1]) for (let i = 0; i < 3; i++) { const ang = (sg > 0 ? 0 : Math.PI) + (i - 1) * 0.45; ctx.beginPath(); ctx.moveTo(hx + sg * R * 0.36 + Math.cos(ang) * 30, hy + R * 0.42 + Math.sin(ang) * 30); ctx.lineTo(hx + sg * R * 0.36 + Math.cos(ang) * 70, hy + R * 0.42 + Math.sin(ang) * 70); ctx.stroke(); } ctx.globalAlpha = 1; });
    emote('what', hx + 330, 350, clamp((u - 1.1) / 0.2) * (1 - gk), { size: 150 });
    if (gk > 0) dreamGranny(lerp(1300, 820, gk), lerp(240, 400, gk) + Math.sin(S.t * 2) * 10, 0.95, 'happy', { look: [-0.6, 0.6], wave: Math.sin(S.t * 6) });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：闭着眼、嘴角翘着的宝宝。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 820, b.h / 820);
    posterBg('#3C4E9A', '#1B2452', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (!S.layout) { ctx.fillStyle = SUIT; ell(0, 440, 330, 270); }
    baby(0, S.layout ? 10 : -30, S.layout ? 380 : 340, null, { sleep: true, smile: 1 });
    ctx.restore();
  };
})();
