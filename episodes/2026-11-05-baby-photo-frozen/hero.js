'use strict';
// 宝宝眼前可爱，为什么拍出来变丑 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 flat。
// 全片围着一组对比：同一段宝宝笑的视频，播放着很可爱，一按暂停就怪。
// 开场：手里的手机在放宝宝咯咯笑，拇指一按暂停（咔），画面定在半眨眼、嘴歪着的一帧。
// frames（一秒拆开看）：这一秒拆成 30 格 → 圈出半睁眼、嘴型一半、皱脸 → 下面大屏连着播：在笑 → 钉住一格：怪
//   → 91% 的点阵 → 名字：定格脸效应；格子打乱顺序再播，变得一顿一顿。
// pick（那就多拍几张）：实验拍的是大人 → 连拍一排，挑出笑到位的那张 → 暗处被抹糊 / 窗边清楚。
// 宝宝的脸用自己的 babyFace 画（表情由一个“笑的过程”函数决定，同一帧永远同一个样子，不自己眨眼）。
(() => {
  const SKIN = '#FFD7BE', SKIN_DK = '#F2B596', BLUSH = '#FF8A8A', HAIR = '#8A5A3C', INK = '#4A3A36', MOUTH = '#C84B5A', TONGUE = '#FF9AA2',
    PHONE = '#2A2F3D', SCREEN_BG = '#FDF0E4', LAMP = '#FFD27A';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };

  // ---------- 一秒钟的“咯咯笑”：p 0..1 是这一秒里的位置，返回这一刻的表情 ----------
  // 眨一下眼（0.12–0.24），嘴一张一合（每秒约三下“咯”），笑意在 0.45–0.65 最足（眼睛眯成 ^^），末尾皱一下脸
  function expr(p) {
    p = ((p % 1) + 1) % 1;
    const blink = 1 - Math.max(0, 1 - Math.abs(p - 0.18) / 0.06);                          // 眼睛睁开多少
    const smile = Math.max(0, 1 - Math.abs(p - 0.55) / 0.22);                               // 笑意
    const ha = 0.5 + 0.5 * Math.sin(p * Math.PI * 2 * 3 - 1.2);                           // 张嘴的节奏
    const crumple = Math.max(0, 1 - Math.abs(p - 0.86) / 0.07);                             // 皱脸
    return { open: blink, smile: E.sm(smile), mouth: lerp(0.15, 0.85, ha) * (0.4 + 0.6 * smile) + crumple * 0.1, crumple, skew: Math.sin(p * 9.3) * 0.35 * (1 - smile), tilt: Math.sin(p * Math.PI * 2) * 0.08 };
  }
  const CUTE = 0.55;            // 最可爱的那一帧
  const AWK = 0.19;             // 开场暂停定住的那一帧：眨到一半、嘴歪着

  function babyFace(x, y, R, e, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(e.tilt + (o.tilt || 0));
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.08, R * 0.18, R * 0.22); ell(R * 0.97, R * 0.08, R * 0.18, R * 0.22); ell(0, 0, R, R * 0.95);
    ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.96, R * 0.15, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= 0.45 + 0.3 * e.smile; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.3, R * 0.18, R * 0.12); ell(R * 0.6, R * 0.3, R * 0.18, R * 0.12); ctx.restore();
    // 眼睛
    const ex = R * 0.34, ey = -R * 0.05, er = R * 0.13;
    ctx.strokeStyle = INK; ctx.fillStyle = INK; ctx.lineWidth = R * 0.055; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      const cx = s * ex, sq = Math.max(e.smile > 0.7 ? (e.smile - 0.7) / 0.3 : 0, e.crumple);
      if (sq > 0.5) { ctx.beginPath(); ctx.arc(cx, ey + er * 0.5, er * 0.9, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); continue; }       // ^ ^
      const h = er * Math.max(0.08, e.open * (1 - sq * 0.6)) * (1 + (s > 0 ? e.skew * 0.5 : -e.skew * 0.3));
      if (h < er * 0.2) { ctx.beginPath(); ctx.moveTo(cx - er, ey); ctx.quadraticCurveTo(cx, ey + er * 0.35, cx + er, ey); ctx.stroke(); continue; }   // 闭着
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, ey, er, h, 0, 0, 7); ctx.fillStyle = INK; ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ell(cx - er * 0.3, ey - h * 0.35, er * 0.3, er * 0.3); ctx.restore();
      if (e.open < 0.85) { ctx.beginPath(); ctx.moveTo(cx - er * 1.1, ey - h * 0.9); ctx.lineTo(cx + er * 1.1, ey - h * 0.9); ctx.stroke(); }      // 眼皮
    }
    // 眉毛：皱脸时往中间挤
    ctx.lineWidth = R * 0.04;
    for (const s of [-1, 1]) { const c = e.crumple; ctx.beginPath(); ctx.moveTo(s * R * 0.2, -R * 0.32 + c * R * 0.06); ctx.lineTo(s * R * 0.48, -R * 0.36 - c * R * 0.02); ctx.stroke(); }
    // 嘴：张开的大小 e.mouth，笑意让嘴角上翘，skew 让它歪
    const my = R * 0.38, mw = R * (0.2 + 0.14 * e.smile), mh = R * 0.26 * e.mouth, sk = e.skew * R * 0.12;
    ctx.save(); ctx.translate(0, my); ctx.rotate(e.skew * 0.35);
    if (mh < R * 0.04) { ctx.strokeStyle = INK; ctx.beginPath(); ctx.arc(0, -mw * 0.6, mw, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
    else {
      ctx.fillStyle = MOUTH; ctx.beginPath(); ctx.moveTo(-mw, -sk); ctx.quadraticCurveTo(0, -mh * 0.2 * (1 - e.smile) + mh * 0.1, mw, sk);
      ctx.quadraticCurveTo(0, mh * (1.6 + e.smile), -mw, -sk); ctx.fill();
      ctx.save(); ctx.clip(); ctx.fillStyle = TONGUE; ell(0, mh * 1.1, mw * 0.55, mh * 0.45); ctx.restore();
    }
    ctx.restore();
    ctx.restore();
  }

  // ---------- 手机（屏幕上放宝宝的视频） ----------
  // 手机框 r（外框）。p：视频放到这一秒的哪；paused：右下角出暂停标志；bar：进度条
  function phoneScreen(r, p, o = {}) {
    fillR(r, PHONE, r.w * 0.11);
    const s = { x: r.x + r.w * 0.06, y: r.y + r.h * 0.05, w: r.w * 0.88, h: r.h * 0.9 };
    ctx.save(); rr(s, r.w * 0.08); ctx.clip();
    ctx.fillStyle = SCREEN_BG; ctx.fillRect(s.x, s.y, s.w, s.h);
    // 小床、床单
    ctx.fillStyle = '#BFE3F0'; ctx.fillRect(s.x, s.y + s.h * 0.7, s.w, s.h * 0.3);
    ctx.fillStyle = '#FFF8EE'; ell(s.x + s.w / 2, s.y + s.h * 0.72, s.w * 0.6, s.h * 0.08);
    // 宝宝：身体 + 脸
    const R = s.w * 0.36, bx = s.x + s.w / 2, by = s.y + s.h * 0.44;
    ctx.fillStyle = '#FFE08A'; ctx.beginPath(); ctx.ellipse(bx, by + R * 1.55, R * 0.95, R * 0.75, 0, 0, 7); ctx.fill();
    babyFace(bx, by, R, expr(p));
    if (o.paused) fade(o.paused, () => { ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(s.x, s.y, s.w, s.h);
      const c = { x: s.x + s.w / 2, y: s.y + s.h * 0.86 }; ctx.fillStyle = 'rgba(255,255,255,0.92)'; ell(c.x, c.y, 54, 54);
      ctx.fillStyle = PHONE; fillR({ x: c.x - 20, y: c.y - 24, w: 13, h: 48 }, PHONE, 3); fillR({ x: c.x + 7, y: c.y - 24, w: 13, h: 48 }, PHONE, 3); });
    // 进度条
    const bar = o.bar ?? 0.4; fillR({ x: s.x + 30, y: s.y + s.h - 26, w: s.w - 60, h: 8 }, 'rgba(255,255,255,0.6)', 4); fillR({ x: s.x + 30, y: s.y + s.h - 26, w: (s.w - 60) * bar, h: 8 }, '#FF5A6E', 4);
    ctx.restore();
    return s;
  }
  function room() {
    const g = ctx.createLinearGradient(0, 0, 0, 1340); g.addColorStop(0, '#5B4A6E'); g.addColorStop(1, '#8C6E7E'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 床头的小夜灯
    const lg = ctx.createRadialGradient(160, 420, 10, 160, 420, 420); lg.addColorStop(0, 'rgba(255,210,122,0.55)'); lg.addColorStop(1, 'rgba(255,210,122,0)'); ctx.fillStyle = lg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = LAMP; ell(160, 420, 46, 46);
    ctx.fillStyle = '#E8C9B6'; ctx.fillRect(0, 1080, W, 300);
  }
  // 手机由一只手托着（从下方伸进来），拇指按在屏幕下方
  const PH = { x: 250, y: 280, w: 580, h: 1030 };
  function handPhone(thumb) {
    // 手掌和手腕
    ctx.fillStyle = SKIN_DK; fillR({ x: 330, y: 1150, w: 420, h: 400 }, SKIN_DK, 120);
    phoneScreenWrap.s = phoneScreen(PH, phoneScreenWrap.p, phoneScreenWrap.o);
    // 左右两侧扶着的手指
    ctx.fillStyle = SKIN; [[218, 760], [218, 880], [218, 1000]].forEach(([x, y]) => { fillR({ x, y, w: 70, h: 96 }, SKIN, 40); });
    [[790, 820], [790, 940]].forEach(([x, y]) => { fillR({ x, y, w: 70, h: 96 }, SKIN, 40); });
    // 拇指：thumb 0..1 是按下去的进度
    const tx = 640, ty = lerp(1290, 1150, thumb);
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(-0.5); ctx.fillStyle = SKIN; ctx.beginPath(); ctx.ellipse(0, 0, 58, 120, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#FFE9DC'; ctx.beginPath(); ctx.ellipse(0, -76, 34, 34, 0, 0, 7); ctx.fill(); ctx.restore();
  }
  const phoneScreenWrap = { p: 0, o: {}, s: null };

  // ======================================================================================= moment：一按暂停
  // 开场：视频在放（宝宝咯咯笑），0.7 秒拇指伸上来，0.95 秒按下：咔，定在 AWK 那一帧，压暗，出暂停标志。
  // 结尾（close）：同一部手机，进度条往前拖一点，停到最可爱的那一帧。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    room();
    let p, paused, thumb, bar;
    if (!close) {
      const tp = 0.95;
      thumb = E.out(clamp((u - 0.55) / 0.4)) * (1 - E.io(clamp((u - 1.25) / 0.5)));
      if (u < tp) { p = (AWK - tp + u + 10) % 1; paused = 0; } else { p = AWK; paused = E.out(clamp((u - tp) / 0.25)); }
      bar = 0.35 + Math.min(u, tp) * 0.04;
    } else {
      const k = E.io(clamp((u - 0.4) / 1.2)); p = lerp(AWK, CUTE, k); paused = 1 - k * 0.8; thumb = 0; bar = 0.39 + k * 0.03;
    }
    phoneScreenWrap.p = p; phoneScreenWrap.o = { paused, bar };
    handPhone(thumb);
    if (close) { const k = clamp((u - 1.6) / 0.4); const s = phoneScreenWrap.s; if (k > 0) fade(k, () => { strokeR({ x: s.x + 14, y: s.y + 14, w: s.w - 28, h: s.h - 28 }, COL.mint, 12, 40); }); }
    ctx.restore();
  };

  // ======================================================================================= frames：一秒拆开看
  const GC = 6, GR = 5, CW = 148, CH = 118, GAP = 7, GX = (W - (GC * CW + (GC - 1) * GAP)) / 2, GY = 300;
  const cellRect = i => ({ x: GX + (i % GC) * (CW + GAP), y: GY + Math.floor(i / GC) * (CH + GAP), w: CW, h: CH });
  const pOf = i => (AWK + i / 30) % 1;            // 第 i 格是这一秒里的哪一刻（从暂停的那一帧开始数）
  const nearest = q => { let best = 0, d = 9; for (let i = 0; i < 30; i++) { const dd = Math.min(Math.abs(pOf(i) - q), 1 - Math.abs(pOf(i) - q)); if (dd < d) { d = dd; best = i; } } return best; };
  const I_BLINK = nearest(0.18), I_MOUTH = nearest(0.33), I_CRUMPLE = nearest(0.86), I_CUTE = nearest(CUTE);
  // 打乱的顺序（固定的）
  const PERM = (() => { const r = mulberry(7), a = [...Array(30).keys()]; for (let i = 29; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; })();
  function cell(r, p, o = {}) {
    card(r, { bg: '#FFFFFF', rad: 14 });
    ctx.save(); rr(r, 14); ctx.clip(); ctx.fillStyle = SCREEN_BG; ctx.fillRect(r.x, r.y, r.w, r.h);
    babyFace(r.x + r.w / 2, r.y + r.h * 0.55, r.h * 0.36, expr(p)); ctx.restore();
    if (o.ring) strokeR(r, o.ringCol || COL.hot, 7, 14, o.ring);
    if (o.dim) { ctx.save(); ctx.globalAlpha *= o.dim; ctx.fillStyle = COL.bg; rr(r, 14); ctx.fill(); ctx.restore(); }
  }
  const BIG = { x: 540, y: 1110, R: 150 };
  function bigScreen(p, label, lcol) {
    const r = { x: 300, y: 920, w: 480, h: 380 };
    card(r, { bg: '#FFFFFF', rad: 26 });
    ctx.save(); rr(r, 26); ctx.clip(); ctx.fillStyle = SCREEN_BG; ctx.fillRect(r.x, r.y, r.w, r.h);
    babyFace(BIG.x, r.y + r.h * 0.5, 140, expr(p)); ctx.restore();
    if (label) chip(label, 540, r.y + r.h + 4, lcol || COL.panel, 1, 32, lcol ? '#FFFFFF' : COL.ink);
    return r;
  }
  HERO.frames = S => {
    const b0 = S.B(0, 0.5), b1 = S.B(1, 0.5), b2 = S.B(2, 0.5), b3 = S.B(3, 0.5), b4 = S.B(4, 0.5), b5 = S.B(5, 0.5);
    const shuffle = E.io(S.W(5, '打乱', 0.9));
    // 30 格依次飞进来
    for (let i = 0; i < 30; i++) {
      const k = E.out(clamp((S.u - 0.15 - i * 0.045) / 0.35)); if (k <= 0.01) continue;
      // 打乱时每格挪到 PERM 里的新位置
      const slot = Math.round(lerp(i, PERM.indexOf(i), shuffle)), r0 = cellRect(i), r1 = cellRect(PERM.indexOf(i)), r = { x: lerp(r0.x, r1.x, shuffle), y: lerp(r0.y, r1.y, shuffle), w: CW, h: CH };
      ctx.save(); ctx.globalAlpha *= k; ctx.translate(r.x + CW / 2, r.y + CH / 2); ctx.scale(lerp(0.4, 1, k), lerp(0.4, 1, k)); ctx.translate(-(r.x + CW / 2), -(r.y + CH / 2));
      const marked = [I_BLINK, I_MOUTH, I_CRUMPLE].includes(i);
      let ring = 0, ringCol = COL.hot, dim = 0;
      if (marked) ring = S.B(1, 0.4) * (1 - b4);
      if (i === I_CUTE) { ring = Math.max(ring * 0, S.B(2, 0.5) * (1 - b4)); ringCol = COL.mint; }
      if (b4 > 0 && b5 < 1) dim = 0.55 * b4;                                     // 点阵出来时格子退后
      // c2：播放头扫过当前格；c3：钉住的那一格
      cell(r, pOf(i), { ring, ringCol, dim: dim * (1 - b5) });
      ctx.restore();
    }
    txt('30 张 / 1 秒', 540, GY - 30, { size: 40, weight: 900, color: COL.ink, align: 'center', base: 'middle', alpha: E.out(b0) * (1 - b4) });
    // c1：三个标签
    const lab = (i, s, w) => { const r = cellRect(i); popAt(r.x + CW / 2, r.y + CH + 26, S.W(1, w, 0.35) * (1 - b2), () => chip(s, r.x + CW / 2, r.y + CH + 26, COL.hot, 1, 28, '#FFFFFF')); };
    lab(I_BLINK, '半睁眼', '半睁'); lab(I_MOUTH, '嘴型一半', '嘴型'); lab(I_CRUMPLE, '皱着脸', '皱着脸');
    // c1：圈出的三格放大摆在下面
    if (b1 > 0 && b2 < 1) fade(E.out(b1) * (1 - E.out(b2)), () => {
      [[I_BLINK, '半睁眼', '半睁'], [I_MOUTH, '嘴型一半', '嘴型'], [I_CRUMPLE, '皱着脸', '皱着脸']].forEach(([i, s, w], j) => {
        const k = E.out(S.W(1, w, 0.4)); if (k <= 0.01) return;
        const r = { x: 85 + j * 310, y: 930, w: 290, h: 300 };
        ctx.save(); ctx.globalAlpha *= k; card(r, { bg: '#FFFFFF', rad: 22 }); ctx.save(); rr(r, 22); ctx.clip(); ctx.fillStyle = SCREEN_BG; ctx.fillRect(r.x, r.y, r.w, r.h);
        babyFace(r.x + r.w / 2, r.y + r.h * 0.5, 100, expr(pOf(i))); ctx.restore(); strokeR(r, COL.hot, 6, 22);
        chip(s, r.x + r.w / 2, r.y + r.h + 6, COL.hot, 1, 30, '#FFFFFF'); ctx.restore();
      });
    });
    // 下面的大屏
    const t = S.t;
    if (b2 > 0 && b4 < 1) fade(E.out(b2) * (1 - E.out(b4)), () => {
      if (b3 < 0.05) {                 // c2：连着播
        const p = (t * 0.9) % 1; bigScreen(p, '连着看：在笑', COL.mint);
        const i = Math.floor(((p - AWK + 1) % 1) * 30) % 30, r = cellRect(i); strokeR(r, COL.mint, 7, 14);
      } else {                         // c3：钉住一张
        bigScreen(AWK, '定住一张：怪', COL.hot);
        const r = cellRect(I_BLINK), k = E.out(b3);
        popAt(r.x + CW - 14, r.y + 6, k, () => { ctx.fillStyle = COL.hot; ell(r.x + CW - 14, r.y + 6, 20, 20); ctx.fillStyle = '#FFFFFF'; ell(r.x + CW - 20, r.y, 6, 6); });
        strokeR(r, COL.hot, 8, 14, k);
      }
    });
    // c4：91% 点阵
    if (b4 > 0 && b5 < 1) fade(E.out(b4) * (1 - E.out(S.B(5, 0.4))), () => {
      const r = { x: 110, y: 920, w: 860, h: 390 }; card(r, { bg: '#FFFFFF', rad: 26 });
      const n = Math.round(lerp(0, 100, E.io(S.F(4, 0.45, 1.2))));
      for (let i = 0; i < 100; i++) { const x = r.x + 50 + (i % 10) * 34, y = r.y + 50 + Math.floor(i / 10) * 32; ctx.fillStyle = i < Math.min(n, 91) ? COL.hot : COL.faint; ell(x, y, 12, 12); }
      txt(Math.min(n, 91) + '%', r.x + 650, r.y + 160, { size: 130, weight: 900, color: COL.hot, align: 'center', base: 'middle', fam: F.disp });
      txt('单张不如原视频', r.x + 650, r.y + 270, { size: 36, weight: 800, color: COL.ink, align: 'center', base: 'middle' });
    });
    // c5：名字 + 打乱顺序再播
    if (b5 > 0) fade(E.out(b5), () => {
      popAt(540, GY - 30, S.W(5, '定格脸效应', 0.4), () => chip('定格脸效应', 540, GY - 30, COL.accent, 1, 40));
      const step = Math.floor(t * 9) % 30, p = shuffle > 0.9 ? pOf(PERM[step]) : (t * 0.9) % 1;
      bigScreen(p, shuffle > 0.5 ? '打乱顺序：一顿一顿' : '连着看：在笑', shuffle > 0.5 ? COL.hot : COL.mint);
    });
  };

  // ======================================================================================= pick：那就多拍几张
  HERO.pick = S => {
    const b0 = S.B(0, 0.5), b1 = S.B(1, 0.5), b2 = S.B(2, 0.5);
    // c0：实验拍的是大人；宝宝还没专门测
    fade(E.out(b0) * (1 - E.out(b1)), () => {
      const r1 = { x: 110, y: 560, w: 400, h: 460 }, r2 = { x: 570, y: 560, w: 400, h: 460 };
      card(r1, { bg: '#FFFFFF', rad: 26 }); card(r2, { bg: '#FFFFFF', rad: 26 });
      // 大人：一张简单的脸
      ctx.fillStyle = '#6B4A3A'; ell(310, 740, 120, 125); ctx.fillStyle = '#F6C9A8'; ell(310, 770, 98, 108);
      ctx.fillStyle = INK; ell(275, 760, 9, 11); ell(345, 760, 9, 11); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(310, 800, 26, 0.2, Math.PI - 0.2); ctx.stroke();
      txt('实验：大人', 310, 960, { size: 38, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
      babyFace(770, 760, 105, expr(CUTE));
      txt('宝宝：没专门测', 770, 960, { size: 38, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
      popAt(880, 640, S.F(0, 0.6, 0.4), () => txt('?', 880, 640, { size: 90, weight: 900, color: COL.hot, align: 'center', base: 'middle', fam: F.disp }));
    });
    // c1：连拍一排，扫一遍，挑出笑到位的那张
    if (b1 > 0 && b2 < 1) fade(E.out(b1) * (1 - E.out(b2)), () => {
      const n = 8, w = 210, h = 170, gap = 18, x0 = (W - (4 * w + 3 * gap)) / 2, y0 = 330;
      const scan = clamp(S.F(1, 0.15, 2.4)), pick = E.out(S.F(1, 0.72, 0.5));
      const ps = [0.08, 0.2, 0.31, 0.42, CUTE, 0.68, 0.8, 0.9];
      for (let i = 0; i < n; i++) {
        const k = E.out(clamp((S.t - S.beat(1) - 0.1 - i * 0.08) / 0.3)); if (k <= 0.01) continue;
        const r = { x: x0 + (i % 4) * (w + gap), y: y0 + Math.floor(i / 4) * (h + gap), w, h };
        const cur = Math.floor(scan * n) === i && pick < 0.1;
        ctx.save(); ctx.globalAlpha *= k * (pick > 0 && i !== 4 ? 1 - pick * 0.6 : 1);
        card(r, { bg: '#FFFFFF', rad: 16 }); ctx.save(); rr(r, 16); ctx.clip(); ctx.fillStyle = SCREEN_BG; ctx.fillRect(r.x, r.y, w, h); babyFace(r.x + w / 2, r.y + h * 0.55, h * 0.36, expr(ps[i])); ctx.restore();
        if (cur) strokeR(r, COL.accent, 7, 16);
        ctx.restore();
      }
      chip('连拍 8 张', 540, y0 - 40, COL.panel, E.out(b1), 34, COL.ink);
      // 挑中的那张放大到下面
      if (pick > 0.01) { const r = { x: 290, y: 760, w: 500, h: 420 };
        ctx.save(); ctx.globalAlpha *= pick; card(r, { bg: '#FFFFFF', rad: 26 }); ctx.save(); rr(r, 26); ctx.clip(); ctx.fillStyle = SCREEN_BG; ctx.fillRect(r.x, r.y, r.w, r.h); babyFace(540, r.y + r.h * 0.52, 150, expr(CUTE)); ctx.restore();
        strokeR(r, COL.mint, 10, 26); chip('挑这一张', 540, r.y + r.h + 10, COL.mint, 1, 34, '#FFFFFF'); ctx.restore(); }
    });
    // c2：暗处被抹糊 / 窗边清楚
    if (b2 > 0) fade(E.out(b2), () => {
      const L = { x: 90, y: 400, w: 430, h: 820 }, R = { x: 560, y: 400, w: 430, h: 820 };
      const sw = E.io(S.W(2, '窗边', 0.8));
      // 左：暗屋
      card(L, { bg: '#FFFFFF', rad: 26 }); ctx.save(); rr(L, 26); ctx.clip();
      ctx.fillStyle = '#3E3346'; ctx.fillRect(L.x, L.y, L.w, L.h);
      ctx.filter = 'blur(7px) brightness(0.62) saturate(0.6)'; babyFace(L.x + L.w / 2, L.y + L.h * 0.45, 150, expr(CUTE)); ctx.filter = 'none'; ctx.restore();
      txt('屋里暗', L.x + L.w / 2, L.y + L.h - 50, { size: 36, weight: 800, color: '#FFFFFF', align: 'center', base: 'middle' });
      popAt(L.x + L.w / 2, L.y - 40, S.W(2, '抹糊', 0.35), () => chip('皮肤被抹糊', L.x + L.w / 2, L.y - 40, COL.hot, 1, 34, '#FFFFFF'));
      // 右：窗边
      fade(sw, () => {
        card(R, { bg: '#FFFFFF', rad: 26 }); ctx.save(); rr(R, 26); ctx.clip();
        ctx.fillStyle = '#FFF6E6'; ctx.fillRect(R.x, R.y, R.w, R.h);
        fillR({ x: R.x + 30, y: R.y + 30, w: 150, h: 200 }, '#CDEBFA', 10); line(R.x + 105, R.y + 30, R.x + 105, R.y + 230, '#FFFFFF', 8); line(R.x + 30, R.y + 130, R.x + 180, R.y + 130, '#FFFFFF', 8);
        const lg = ctx.createLinearGradient(R.x, R.y, R.x + R.w, R.y + R.h); lg.addColorStop(0, 'rgba(255,240,200,0.6)'); lg.addColorStop(1, 'rgba(255,240,200,0)'); ctx.fillStyle = lg; ctx.fillRect(R.x, R.y, R.w, R.h);
        babyFace(R.x + R.w / 2, R.y + R.h * 0.5, 150, expr(CUTE)); ctx.restore();
        txt('窗边亮处', R.x + R.w / 2, R.y + R.h - 50, { size: 36, weight: 800, color: COL.ink, align: 'center', base: 'middle' });
        chip('清清楚楚', R.x + R.w / 2, R.y - 40, COL.mint, 1, 34, '#FFFFFF');
      });
    });
  };

  // ======================================================================================= cover：封面
  // 一样东西：宝宝笑到眯眼的大脸，右下角压着一个暂停标志（就是那一下按停）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFD0B5', '#E0405A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); if (S.layout) { ctx.translate(0, -230); ctx.scale(0.86, 0.86); }
    ctx.fillStyle = '#FFE08A'; ctx.beginPath(); ctx.ellipse(0, 520, 380, 260, 0, 0, 7); ctx.fill();
    babyFace(0, 30, 330, expr(CUTE));
    if (!S.layout) { ctx.fillStyle = 'rgba(42,47,61,0.85)'; ell(330, 300, 90, 90); fillR({ x: 300, y: 260, w: 22, h: 80 }, '#FFFFFF', 5); fillR({ x: 338, y: 260, w: 22, h: 80 }, '#FFFFFF', 5); }
    ctx.restore();
  };
})();
