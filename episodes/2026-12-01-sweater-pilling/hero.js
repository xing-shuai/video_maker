'use strict';
(() => {
 const X = SAFE.x, Y = SAFE.y, K = SAFE.w / 940, CX = W / 2;
 const lab = (s, x, y, o = {}) => txt(s, x, y, { size: 34 * K, weight: 750, color: COL.ink, ...o });
 const SKIN = '#DC9A6E', WOOL = '#D9C29F', WOOL_L = '#EEDFC4';
 const R = i => h1(i * 2.37 + 5.1);
 const pose = (x, y, k, rot, fn) => { ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(k, k); fn(); ctx.restore(); };

 // ───────────── 一件毛衣的袖口：生活画面与封面共用 ─────────────
 // 局部坐标：袖口开口在 (0,0)，罗纹袖口宽 0→200，袖子向右延伸
 const PILLS = [
  { x: 60, y: -98, r: 19 }, { x: 130, y: -72, r: 15 }, { x: 178, y: -24, r: 17 },
  { x: 140, y: 32, r: 20 }, { x: 178, y: 80, r: 16 }, { x: 96, y: 96, r: 15 },
  { x: 32, y: 72, r: 17 }, { x: 268, y: -132, r: 16 }, { x: 430, y: 120, r: 15 }
 ];
 function puff(x, y, r) {
  ctx.save();
  ctx.fillStyle = rgba(COL.hot, .92);
  ell(x, y, r * .9, r * .86);
  ell(x + r * .5, y + r * .22, r * .54, r * .5);
  ell(x - r * .46, y + r * .26, r * .5, r * .46);
  ell(x + r * .06, y - r * .46, r * .56, r * .48);
  // 缠在里面的走向
  ctx.strokeStyle = rgba(COL.on, .55); ctx.lineWidth = Math.max(2.4, r * .11); ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
   const a = i * 1.31 + x * .011;
   ctx.beginPath();
   ctx.arc(x + Math.cos(a) * r * .26, y + Math.sin(a) * r * .26, r * .44, a, a + 2.3);
   ctx.stroke();
  }
  // 边上翘出来、还没绕进去的纤维：顺着球的轮廓贴一小段
  ctx.strokeStyle = rgba(COL.hot, .9); ctx.lineWidth = Math.max(2.2, r * .1);
  for (let i = 0; i < 7; i++) {
   const a = i * .9 + x * .017, rr = r * (.9 + .06 * h1(i + y * .02));
   ctx.beginPath();
   ctx.arc(x, y, rr, a, a + .5 + .25 * h1(i * 2 + x * .01));
   ctx.stroke();
  }
  ctx.restore();
 }
 function knitFace() {
  // 袖身的针织纵行：一列列小 V
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(198, -124); ctx.lineTo(900, -172); ctx.lineTo(900, 180); ctx.lineTo(198, 126);
  ctx.closePath(); ctx.clip();
  for (let c = 0; c < 12; c++) {
   const xx = 224 + c * 56;
   for (let r = -6; r < 7; r++) {
    const yy = r * 34 + (c % 2) * 8;
    ctx.beginPath();
    ctx.moveTo(xx - 17, yy - 13); ctx.lineTo(xx, yy + 12); ctx.lineTo(xx + 17, yy - 13);
    ctx.strokeStyle = rgba(COL.ink, .17); ctx.lineWidth = 3.4; ctx.lineCap = 'round'; ctx.stroke();
   }
  }
  ctx.restore();
 }
 function sleeve(pull = 0, press = 0) {
  ctx.beginPath();
  ctx.moveTo(198, -124); ctx.lineTo(900, -172); ctx.lineTo(900, 180); ctx.lineTo(198, 126);
  ctx.closePath();
  ctx.fillStyle = WOOL; ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.stroke();
  knitFace();
  // 罗纹袖口
  const band = { x: 0, y: -124, w: 202, h: 250 };
  fillR(band, WOOL_L, 22);
  strokeR(band, COL.ink, 6, 22);
  for (let i = 0; i < 12; i++) {
   ctx.beginPath();
   ctx.moveTo(8, -112 + i * 21); ctx.quadraticCurveTo(101, -104 + i * 21, 196, -112 + i * 21);
   ctx.strokeStyle = rgba(COL.ink, .19); ctx.lineWidth = 4; ctx.stroke();
  }
  // 开口：内里是暗的
  ctx.save();
  ctx.beginPath(); ctx.ellipse(0, 0, 34, 122, 0, 0, Math.PI * 2);
  ctx.fillStyle = mix(COL.bg, COL.ink, .38); ctx.fill();
  ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
  // 毛球：每一颗都被纤维拴在袖口上
  PILLS.forEach((p, i) => {
   const first = i === 0;
   const dy = first ? -pull : 0;
   ctx.beginPath();
   ctx.moveTo(p.x, p.y + p.r * .7); ctx.lineTo(p.x - 3, p.y + p.r + (first ? 10 + pull * .4 : 10));
   ctx.strokeStyle = rgba(COL.ink, .5); ctx.lineWidth = 3; ctx.stroke();
   puff(p.x, p.y + dy, p.r * (first ? 1 - .12 * press : 1));
  });
 }
 function thumb(tx, ty, k = 1) {
  // 一只手的拇指按在袖口上：指节、指甲和半只手
  ctx.save(); ctx.translate(tx, ty); ctx.scale(k, k); ctx.rotate(-1.0);
  fillR({ x: 0, y: -36, w: 300, h: 72 }, SKIN, 36);
  strokeR({ x: 0, y: -36, w: 300, h: 72 }, COL.ink, 5, 36);
  fillR({ x: 226, y: -24, w: 58, h: 48 }, '#F4D4BB', 22);
  fillR({ x: 258, y: -100, w: 280, h: 240 }, SKIN, 104);
  strokeR({ x: 258, y: -100, w: 280, h: 240 }, COL.ink, 5, 104);
  ctx.restore();
 }
 HERO.moment = S => {
  const close = S.moment === 'close', u = S.u;
  const enter = close ? 1 : E.out(clamp(u / 1.0));
  const turn = close ? 1 : E.io(clamp((u - 1.5) / 1.3));
  const pull = close ? 12 : 12 * Math.max(0, Math.sin(Math.PI * clamp((u - 2.4) / 1.1)));
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
  // 卧室：墙、衣柜、地面
  fillR({ x: 0, y: 0, w: W, h: 1340 }, mix(COL.bg, COL.accent, .16), 0);
  fillR({ x: 0, y: 1150, w: W, h: 260 }, mix(COL.bg, COL.ink, .12), 0);
  line(0, 1150, W, 1150, rgba(COL.ink, .35), 4);
  fillR({ x: 26, y: 200, w: 320, h: 950 }, mix(COL.bg, COL.ink, .10), 14);
  strokeR({ x: 26, y: 200, w: 320, h: 950 }, rgba(COL.ink, .45), 5, 14);
  line(186, 212, 186, 1138, rgba(COL.ink, .35), 4);
  line(152, 600, 152, 690, rgba(COL.ink, .75), 7); line(220, 600, 220, 690, rgba(COL.ink, .75), 7);
  // 袖口伸进画面
  pose(CX - 320 + 30 * turn, 915 + (1 - enter) * 560 - 20 * turn, .99 * K + .03 * turn, -.30 + .26 * turn, () => {
   sleeve(pull, 0);
  });
  ctx.restore();
 };
 HERO.cover = S => {
  const b = S.box, k = Math.min(b.w / 780, b.h / 470);
  posterBg('#1D6A63', '#0B3A38', { x: b.x + b.w / 2, y: b.y + b.h / 2, rays: 0 });
  pose(b.x + b.w * .02, b.y + b.h * .44, k, .28, () => sleeve(14, 0));
 };

 // ───────────── 主场景一：纤维怎么爬出来 ─────────────
 const NY = 12;
 const FIB = [];
 for (let i = 0; i < NY; i++) {
  FIB.push({
   oy: (R(i) - .5) * 1.7,
   ph: R(i + 30) * 6.28,
   xs: R(i + 7) * .14,
   xe: 1 - R(i + 11) * .14,
   poke: i % 2 === 0,
   pokeAt: .12 + .62 * R(i + 70),
   pokeLen: .6 + .4 * R(i + 90)
  });
 }
 const FUZZ = [];
 for (let i = 0; i < 20; i++) FUZZ.push({ x: .03 + .94 * R(i + 120), h: .55 + .45 * R(i + 140), b: R(i + 160) - .5 });
 HERO.fuzz = S => {
  const y0 = Y + 690, hh = 112, x1 = X - 4, x2 = X + 944, top = y0 - hh;
  const gather = E.out(S.B(0, 1.1));
  const shown = E.out(S.B(1, 1.0));
  const rub = E.io(S.B(2, 2.0));
  const fuzz = E.out(S.B(3, 1.5));
  const knot = E.back(S.W(4, '绕成球', .5));
  const anchor = E.out(S.B(5, .7));
  const padA = clamp(S.B(2, .5, .2)) * (1 - E.out(S.B(3, .9)));
  const pillX = X + 700, pillY = top - 132;
  // 织物本体：同一件毛衣的针织面
  fillR({ x: 0, y: top + 8, w: W, h: 1340 - top }, mix(COL.bg, WOOL, .55), 0);
  line(0, top + 8, W, top + 8, rgba(COL.ink, .6), 5);
  for (let r = 0; r < 4; r++) {
   const yy = top + 96 + r * 84;
   for (let i = 0; i < 7; i++) {
    const xx = X + 30 + i * 150 + (r % 2) * 75;
    ctx.beginPath();
    ctx.moveTo(xx - 56, yy - 66); ctx.quadraticCurveTo(xx - 48, yy + 34, xx, yy + 26);
    ctx.quadraticCurveTo(xx + 48, yy + 34, xx + 56, yy - 66);
    ctx.strokeStyle = rgba(COL.ink, .15); ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.stroke();
   }
  }
  // 一根大纱：纤维束被捻在一起
  fillR({ x: x1, y: top, w: x2 - x1, h: hh * 2 }, mix(COL.panel, WOOL, .55), hh);
  strokeR({ x: x1, y: top, w: x2 - x1, h: hh * 2 }, rgba(COL.ink, .85), 6, hh);
  const twist = .5 + 1.1 * gather;
  const tips = [];
  for (let i = 0; i < NY; i++) {
   const f = FIB[i];
   const xs = x1 + 24 + f.xs * (x2 - x1 - 48), xe = x2 - 24 - (1 - f.xe) * (x2 - x1 - 48);
   ctx.beginPath();
   for (let s = 0; s <= 44; s++) {
    const a = s / 44, x = lerp(xs, xe, a);
    const y = y0 + f.oy * hh * .60 * Math.cos(x / 540 * Math.PI * 2 * twist + f.ph) + 6 * Math.sin(x / 96 + f.ph);
    s ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
   }
   ctx.strokeStyle = i === 3 || i === 8 ? COL.accent2 : rgba(COL.ink, .62);
   ctx.lineWidth = i === 3 || i === 8 ? 8 : 6.5;
   ctx.lineCap = 'round';
   ctx.stroke();
   if (f.poke) tips.push({ x: lerp(xs, xe, f.pokeAt), l: f.pokeLen, i });
  }
  // 末端露在表面，被摩擦一点点抽出来
  const outLen = shown * 22 + rub * 96;
  tips.forEach((tp, n) => {
   const len = outLen * tp.l;
   if (len < 1) return;
   const curl = fuzz * 40;
   ctx.beginPath();
   ctx.moveTo(tp.x, top + 16);
   ctx.bezierCurveTo(tp.x + 6, top - len * .5, tp.x + 12 + curl * .5, top - len, tp.x + 4 + curl, top - len - curl * .6);
   ctx.strokeStyle = mix(COL.accent, COL.hot, clamp(rub * .85 + (n % 3) * .07));
   ctx.lineWidth = 6.5; ctx.lineCap = 'round'; ctx.stroke();
  });
  // 毛茸越积越多
  if (fuzz > .01) {
   FUZZ.forEach((f, i) => {
    const hgt = (18 + 78 * E.out(clamp(fuzz * 1.7 - i * .025))) * f.h;
    const xx = x1 + f.x * (x2 - x1);
    ctx.beginPath();
    ctx.moveTo(xx, top + 10);
    ctx.bezierCurveTo(xx + 10 * f.b, top - hgt * .5, xx + 34 * f.b, top - hgt * .8, xx + 26 * f.b, top - hgt);
    ctx.strokeStyle = rgba(COL.accent, .8); ctx.lineWidth = 4.5; ctx.lineCap = 'round'; ctx.stroke();
   });
  }
  // 来回摩擦的布片（外套袖口）
  if (padA > .02) {
   const px = X + 190 + 280 * (1 + Math.sin(S.u * 1.7 - 1.6)) / 2;
   ctx.save(); ctx.globalAlpha *= padA;
   // 外套的袖口：罗纹袖口压在毛衣表面上来回蹭
   fillR({ x: px + 10, y: top - 420, w: 320, h: 236 }, WOOL, 10);
   strokeR({ x: px + 10, y: top - 420, w: 320, h: 236 }, COL.ink, 5, 10);
   for (let i = 0; i < 5; i++) line(px + 26 + i * 70, top - 414, px + 26 + i * 70, top - 196, rgba(COL.ink, .12), 16);
   fillR({ x: px, y: top - 212, w: 340, h: 128 }, mix(COL.bg, COL.accent2, .22), 26);
   strokeR({ x: px, y: top - 212, w: 340, h: 128 }, COL.ink, 6, 26);
   for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(px + 12, top - 200 + i * 18);
    ctx.quadraticCurveTo(px + 170, top - 192 + i * 18, px + 328, top - 200 + i * 18);
    ctx.strokeStyle = rgba(COL.ink, .16); ctx.lineWidth = 3.4; ctx.stroke();
   }
   line(px + 8, top - 82, px + 332, top - 82, rgba(COL.ink, .55), 5);
   arrow(px + 60, top - 456, px + 280, top - 456, COL.hot, 6, .9, 16);
   ctx.restore();
  }
  // 一堆毛茸互相钩住、绕成球
  if (knot > .01) {
   const r = 96 * knot;
   ctx.save();
   ctx.translate(pillX, pillY); ctx.scale(r / 96, r / 96);
   puff(0, 0, 96);
   ctx.restore();
  }
  // 没断的纤维把球拴在纱上
  if (anchor > .01) {
   ctx.save(); ctx.globalAlpha *= anchor;
   for (let i = -1; i <= 1; i++) {
    const sx = pillX + i * 42, sy = pillY + 88;
    const ex = pillX + i * 54, ey = top + 30;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.bezierCurveTo(sx + 14, sy + 60, ex - 12, ey - 60, ex, ey);
    ctx.strokeStyle = COL.hot; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
   }
   ctx.restore();
  }
  // 标签
  if (shown > .05) lab('纤维末端', X + 380, top - 122, { size: 34, align: 'center', alpha: shown * (1 - knot), color: COL.accent2 });
  if (padA > .1) lab('摩擦', X + 690, top - 502, { size: 34, align: 'center', alpha: padA, color: COL.hot });
  if (fuzz > .1) lab('毛茸', X + 170, top - 168, { size: 34, align: 'center', alpha: fuzz, color: COL.accent });
  if (knot > .4) lab('小球', pillX + 150, pillY - 46, { size: 34, alpha: knot, color: COL.hot });
  if (anchor > .3) {
   line(pillX - 188, pillY + 54, pillX - 106, pillY + 78, rgba(COL.hot, .8 * anchor), 4);
   lab('没断的纤维', pillX - 200, pillY + 52, { size: 32, align: 'right', alpha: anchor, color: COL.hot });
  }
 };

 // ───────────── 主场景二：同样的来回蹭，结果不一样 ─────────────
 const PW = 440, PH = 900;
 const PANEL = [
  { key: 'wool', label: '羊毛', x: X + 8, n: 7 },
  { key: 'pet', label: '涤纶', x: X + 492, n: 9 }
 ];
 const SPOT = {};
 PANEL.forEach((p, pi) => {
  SPOT[p.key] = [];
  for (let i = 0; i < p.n; i++) {
   SPOT[p.key].push({
    x: p.x + 84 + (PW - 168) * ((i % 3) + .5 + (R(pi * 13 + i) - .5) * .55) / 3,
    y: 560 + 500 * ((Math.floor(i / 3) + .35 + (R(pi * 29 + i) - .5) * .4) / 3),
    r: 24 + 7 * R(pi * 41 + i)
   });
  }
 });
 function swatch(r) {
  fillR(r, mix(COL.bg, COL.ink, .13), 14);
  strokeR(r, rgba(COL.ink, .55), 4, 14);
  ctx.save();
  ctx.beginPath(); ctx.rect(r.x + 3, r.y + 3, r.w - 6, r.h - 6); ctx.clip();
  const sp = (r.w - 30) / 6, vp = (r.h - 60) / 9;
  for (let rr = -1; rr < 11; rr++) for (let c = -1; c < 7; c++) {
   const xx = r.x + 14 + c * sp + (rr % 2) * sp * .5;
   const yy = r.y + 34 + rr * vp;
   ctx.beginPath();
   ctx.moveTo(xx - 30, yy - vp * 1.0); ctx.quadraticCurveTo(xx - 26, yy + vp * .5, xx, yy + vp * .4);
   ctx.quadraticCurveTo(xx + 26, yy + vp * .5, xx + 30, yy - vp * 1.0);
   ctx.strokeStyle = rgba(COL.ink, .13); ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();
 }
 function rubbingSleeve(r, panel, u, alpha) {
  if (alpha < .02) return;
  const px = r.x + 10 + (r.w - 300) * (.5 + .5 * Math.sin(u * 1.6));
  ctx.save(); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.rect(panel.x, panel.y, panel.w, panel.h); ctx.clip();
  // 一截从上面伸进来的袖子，袖口压在织物上蹭
  ctx.beginPath();
  ctx.moveTo(px + 90, r.y - 250); ctx.lineTo(px + 250, r.y - 250);
  ctx.lineTo(px + 300, r.y + 92); ctx.lineTo(px + 40, r.y + 92); ctx.closePath();
  ctx.fillStyle = WOOL; ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 4; i++) line(px + 96 + i * 44, r.y - 244, px + 52 + i * 44, r.y + 86, rgba(COL.ink, .14), 3);
  // 罗纹袖口
  const band = { x: px + 30, y: r.y - 6, w: 280, h: 104 };
  fillR(band, WOOL_L, 14);
  strokeR(band, COL.ink, 5, 14);
  for (let i = 0; i < 5; i++) line(band.x + 6, band.y + 12 + i * 20, band.x + band.w - 6, band.y + 12 + i * 20, rgba(COL.ink, .18), 3);
  arrow(px + 60, r.y + 128, px + 250, r.y + 128, COL.hot, 5, .8, 13);
  ctx.restore();
 }
 function razor(x, y, t) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(-.5);
  fillR({ x: -86, y: -44, w: 172, h: 88 }, mix(COL.panel, COL.accent2, .5), 26);
  strokeR({ x: -86, y: -44, w: 172, h: 88 }, COL.ink, 5, 26);
  for (let i = -1; i <= 1; i++) line(-52 + i * 0, -18 + i * 20, 52, -18 + i * 20, rgba(COL.ink, .35), 5);
  fillR({ x: -22, y: -150, w: 44, h: 112 }, COL.ink, 12);
  ctx.restore();
 }
 HERO.race = S => {
  const fast = E.out(S.B(2, 1.5));
  const dropT = E.out(S.B(3, 1.7));
  const clean = E.out(S.B(4, 1.5));
  const slow = E.out(S.B(5, 1.8));
  const pile = E.out(S.B(6, 1.5));
  const flick = E.out(S.W(8, '一拨就掉', .5));
  const shave = E.io(S.W(9, '剃完', .7));
  const hl = E.out(S.B(9, .7));
  PANEL.forEach((p, pi) => {
   card({ x: p.x, y: Y + 60, w: PW, h: PH }, { bg: COL.panel, border: COL.line, rad: 24 });
   const sw = { x: p.x + 26, y: Y + 190, w: PW - 52, h: PH - 200 };
   swatch(sw);
   rubbingSleeve(sw, { x: p.x, y: Y + 60, w: PW, h: PH }, S.u + pi * 1.1, 1);
   SPOT[p.key].forEach((sp, i) => {
    let a = 0, y = sp.y, rr = sp.r;
    if (p.key === 'wool') {
     a = clamp(fast * 1.4 - i * .14, 0, 1);
     const fall = i < 2 ? 0 : clamp(dropT * 1.5 - (i - 2) * .16, 0, 1);
     y += 900 * E.in(fall);
     a *= 1 - clamp((y - (sw.y + sw.h)) / 90);
     if (i === 1 && flick > .01) {
      y -= 40 + 260 * flick - 120 * flick * flick;
      rr *= 1 - .2 * flick;
      a *= 1 - clamp(flick * 1.15);
     }
    } else {
     a = clamp(slow * 1.25 - i * .14, 0, 1) * clamp(.4 + pile * .85, 0, 1);
     if (i === 4 && shave > .01) {
      a *= 1 - clamp(shave * 1.8);
      ctx.save(); ctx.globalAlpha *= clamp(shave * 1.6);
      for (let j = -2; j <= 2; j++) line(sp.x + j * 7, sp.y + sp.r * .7, sp.x + j * 10, sp.y + sp.r * .7 + 22 + 9 * (j % 2 ? 1 : .4), hl > .3 ? COL.hot : rgba(COL.ink, .8), 5);
      ctx.restore();
     }
    }
    if (a > .02) puff(sp.x, y, rr * (.5 + .5 * clamp(a)));
   });
   if (p.key === 'pet' && shave > .01 && shave < .99) {
    const sp = SPOT.pet[4];
    razor(sp.x - 200 + 200 * shave, sp.y - 90 + 60 * shave, S.t);
   }
   if (p.key === 'pet' && hl > .05) {
    lab('断纤维', SPOT.pet[4].x, SPOT.pet[4].y + 96, { size: 32, align: 'center', color: COL.hot, alpha: hl });
   }
   lab(p.label, p.x + 28, Y + 60 + 60, { size: 40, color: pi === 0 ? COL.accent : COL.ink });
  });
 };
})();
