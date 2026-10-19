'use strict';
// 秋天的天，为什么特别蓝 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 sky + 画风 cutout。
// 前三秒：手里举着手机，屏幕上是八月拍的同一个楼顶（天蓝里泛白），拇指一划，换成今天这张（深蓝），咔嚓一声——手机后面真的天也是这么蓝。
// 全片围着一组对比：同一个楼顶的天，八月（蓝里泛白）↔ 今天（纯纯的蓝）。主场景就是左右两半：左边八月的空气，右边今天的空气。
// 结构：一条主线（line）。同一个楼顶，今天蓝了一大截 → 问：多出来的蓝从哪来 → 阳光是好几种颜色混的 → 空气分子专把蓝光往四面八方弹
//   → 满眼是蓝光，天就是蓝的（停一拍）→ 八月的空气里还有灰尘、小水珠，个头大 → 什么颜色都弹，混成一层白，把蓝冲淡（停一拍）
//   → 雨冲掉灰尘、天凉空气干、小水珠少了 → 白一薄，剩下纯蓝（停一拍）→ 限定：起霾、刮沙照样白 → 回到手机：那层白被拿掉了。
(() => {
  const DEEP = '#2F7FDE', DEEP2 = '#1C5FC0', PALE = '#DCE7EE', MILK = '#EEF1F2', ROOF = '#3B4A6B', ROOF2 = '#556689', WIN = '#FFE08A',
    SUNC = '#FFC233', BLUEL = '#2A64D8', DUST = '#B58B5A', DROP = '#F4FAFF', SKIN = '#F2C29B', SKIN_DK = '#D99F74', SLEEVE = '#E86A3A', PHONE = '#22263A';
  const RAINBOW = ['#E8453C', '#F28C28', '#F2C230', '#4CB050', '#2F7FDE', '#7A4CD0'];
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };

  // 两个十六进制颜色按 t 混合，返回十六进制（可以再拿去混）
  const hmix = (a, b, t) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = s => Math.round(lerp((x >> s) & 255, (y >> s) & 255, clamp(t)));
    return '#' + ((1 << 24) + (c(16) << 16) + (c(8) << 8) + c(0)).toString(16).slice(1); };
  // 天的颜色：blue 0..1 蓝了多少，white 0..1 蒙了多厚一层白
  const skyTop = (blue, white) => hmix(hmix(PALE, DEEP2, blue), MILK, white * 0.75);
  const skyBot = (blue, white) => hmix(hmix('#EEF3F6', '#8DC0F0', blue), '#F6F6F2', white * 0.8);
  function skyFill(r, blue, white) {
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, skyTop(blue, white)); g.addColorStop(1, skyBot(blue, white));
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
  }
  // 楼顶的剪影：同一排楼，r 是它占的矩形（底边贴着 r 的底）
  const BLD = [[0, 0.13, 0.55], [0.12, 0.1, 0.8], [0.21, 0.16, 0.42], [0.36, 0.09, 1.0], [0.44, 0.15, 0.62], [0.58, 0.12, 0.48], [0.69, 0.08, 0.88], [0.76, 0.14, 0.58], [0.89, 0.12, 0.7]];
  function skyline(r, wins = true) {
    BLD.forEach(([x0, w, h], i) => {
      const bx = r.x + x0 * r.w, bw = w * r.w + 2, bh = h * r.h, by = r.y + r.h - bh;
      ctx.fillStyle = i % 2 ? ROOF : ROOF2; ctx.fillRect(bx, by, bw, bh + 4);
      if (i === 3) { ctx.fillRect(bx + bw * 0.45, by - r.h * 0.12, Math.max(3, bw * 0.08), r.h * 0.12); }
      if (wins) { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = WIN; const cw = Math.max(4, bw / 7);
        for (let yy = by + cw; yy < r.y + r.h - cw; yy += cw * 2.2) for (let xx = bx + cw; xx < bx + bw - cw; xx += cw * 2) if (h1(i * 31 + xx * 0.7 + yy * 1.3) > 0.45) ctx.fillRect(xx, yy, cw, cw * 1.2);
        ctx.restore(); }
    });
  }
  function sun(x, y, r, a = 1) {
    fade(a, () => {
      ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = '#FFF6C8'; ell(x, y, r * 1.9, r * 1.9); ctx.restore();
      ctx.fillStyle = SUNC; ell(x, y, r, r); ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFF0A8'; ell(x - r * 0.25, y - r * 0.25, r * 0.45, r * 0.45); ctx.restore();
    });
  }
  // 一张照片：同一个楼顶，blue / white 决定那天的天
  function photo(r, blue, white) {
    ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip();
    skyFill(r, blue, white);
    sun(r.x + r.w * 0.78, r.y + r.h * 0.16, r.w * 0.07, 0.9);
    skyline({ x: r.x - 4, y: r.y + r.h * 0.6, w: r.w + 8, h: r.h * 0.4 });
    if (white > 0.05) { ctx.save(); ctx.globalAlpha *= white * 0.35; ctx.fillStyle = MILK; ctx.fillRect(r.x, r.y, r.w, r.h * 0.8); ctx.restore(); }
    ctx.restore();
  }

  // ======================================================================= moment：手机里八月那张泛白，一划换成今天这张，咔嚓
  const PH = { x: 290, y: 330, w: 500, h: 1000 };
  const SCR = { x: PH.x + PH.w * 6 / 70, y: PH.y + PH.h * 8 / 140, w: PH.w * 58 / 70, h: PH.h * 124 / 140 };
  HERO.moment = S => {
    const close = S.moment === 'close', u = close ? 5 : S.u, t = S.t;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 手机后面真的天：今天，深蓝
    skyFill({ x: 0, y: 0, w: W, h: 1340 }, 1, 0);
    sun(900, 330, 70);
    skyline({ x: -10, y: 1000, w: W + 20, h: 340 });
    // 手机（略微往右倾）
    const lift = close ? 0 : 60 * (1 - E.out(clamp(u / 0.4)));
    ctx.save(); ctx.translate(PH.x + PH.w / 2, PH.y + PH.h / 2 + lift); ctx.rotate(0.04); ctx.translate(-PH.x - PH.w / 2, -PH.y - PH.h / 2);
    ctx.fillStyle = PHONE; rr(PH, 60); ctx.fill();
    // 屏幕：八月那张往左滑走，今天那张从右边滑进来
    const sw = close ? 1 : E.io(clamp((u - 1.25) / 0.6));
    ctx.save(); ctx.beginPath(); rr(SCR, 30); ctx.clip();
    photo({ x: SCR.x - SCR.w * sw, y: SCR.y, w: SCR.w, h: SCR.h }, 0.55, 1);
    photo({ x: SCR.x + SCR.w * (1 - sw), y: SCR.y, w: SCR.w, h: SCR.h }, 1, 0);
    // 日期角标（相册里自带的）
    const tag = (s, x, a) => { if (a <= 0.01) return; pill(s, x, SCR.y + 70, { size: 40, weight: 900, bg: 'rgba(0,0,0,0.45)', color: '#FFFFFF', align: 'center', h: 66, alpha: a }); };
    tag('8月', SCR.x + SCR.w / 2 - SCR.w * sw, 1); tag('今天', SCR.x + SCR.w / 2 + SCR.w * (1 - sw), 1);
    // 快门一闪
    const fl = close ? 0 : clamp(1 - Math.abs(u - 2.05) / 0.12);
    if (fl > 0) { ctx.globalAlpha = fl * 0.85; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(SCR.x, SCR.y, SCR.w, SCR.h); }
    ctx.restore();
    // 快门键
    ctx.fillStyle = '#FFFFFF'; ell(PH.x + PH.w / 2, SCR.y + SCR.h - 70, 44 - 8 * fl, 44 - 8 * fl);
    ctx.restore();
    // 手：手掌从下面托着，拇指在屏幕上划过去
    const thx = close ? SCR.x + 60 : lerp(SCR.x + SCR.w - 80, SCR.x + 60, sw) + (u > 1.85 ? lerp(0, 160, E.io(clamp((u - 1.9) / 0.25))) : 0);
    ctx.fillStyle = SLEEVE; rr({ x: 330, y: 1250, w: 440, h: 200 }, 40); ctx.fill();
    ctx.fillStyle = SKIN; rr({ x: 300, y: 1130, w: 480, h: 180 }, 80); ctx.fill();
    ctx.fillStyle = SKIN; for (let i = 0; i < 3; i++) { rr({ x: PH.x + PH.w - 30, y: 760 + i * 110, w: 90, h: 80 }, 36); ctx.fill(); }
    ctx.save(); ctx.translate(thx, 900 + (lift || 0)); ctx.rotate(-0.5); ctx.fillStyle = SKIN; rr({ x: -45, y: -40, w: 90, h: 330 }, 44); ctx.fill();
    ctx.fillStyle = SKIN_DK; ctx.globalAlpha *= 0.5; ell(0, -10, 26, 30); ctx.restore();
    ctx.restore();
  };

  // ======================================================================= 左右两半（两个主场景共用）：左边八月的空气，右边今天的空气
  const MID = 540, TOP = 240, BOT = 1340;
  const MOLS = []; { const r = mulberry(7); for (let i = 0; i < 70; i++) MOLS.push({ x: 90 + r() * 900, y: 420 + r() * 640, ph: r() * 6 }); }
  const BOUNCE = [[200, 560], [380, 740], [260, 900], [700, 600], [880, 780], [760, 950]];
  const BIG = []; { const r = mulberry(21); for (let i = 0; i < 10; i++) BIG.push({ x: 110 + r() * 380, y: 470 + r() * 560, dust: i % 2 === 0, r: 22 + r() * 10, ph: r() * 6 }); }
  // 从 (x, y) 往四面八方弹出去的一圈箭头；cols 是每支箭的颜色，k 是这一圈飞到哪（0..1），a 是浓淡
  function burst(x, y, k, cols, a = 1, len = 90, n = 6, rot = 0) {
    if (a <= 0.01 || k <= 0) return;
    for (let i = 0; i < n; i++) { const an = rot + i * Math.PI * 2 / n, r0 = 20 + len * 0.15 * k, r1 = 20 + len * k;
      arrow(x + Math.cos(an) * r0, y + Math.sin(an) * r0, x + Math.cos(an) * r1, y + Math.sin(an) * r1, cols[i % cols.length], 7, a * (1 - k * 0.6), 16); }
  }
  // o: blueL / blueR（两边蓝了多少）、whiteL / whiteR（两边蒙的白）、beam（白光和彩虹扇）、mols、bounce（分子弹蓝光）、big（左边大颗粒在不在 0..1）、
  //    bigBounce（大颗粒弹白光）、fall（大颗粒被雨冲下去 0..1）、shrink（小水珠变小 0..1）、rain、haze（霾）
  function halves(o, t) {
    skyFill({ x: 0, y: 0, w: MID, h: BOT }, o.blueL, o.whiteL);
    skyFill({ x: MID, y: 0, w: W - MID, h: BOT }, o.blueR, o.whiteR);
    sun(MID, 330, 66);
    // 白光照下来，散成一把彩色的扇子
    if (o.beam > 0.01) fade(o.beam, () => {
      ctx.save(); ctx.globalAlpha *= 0.85; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(MID, 410); ctx.lineTo(MID, 520); ctx.stroke(); ctx.restore();
      const f = E.out(o.fan);
      RAINBOW.forEach((c, i) => { const ang = Math.PI / 2 + (i - 2.5) * 0.14 * f; line(MID, 520, MID + Math.cos(ang) * 330 * (0.3 + 0.7 * f), 520 + Math.sin(ang) * 330 * (0.3 + 0.7 * f), c, 12, 1); });
    });
    // 空气分子：小点（淡，不带投影）
    if (o.mols > 0.01) { ctx.save(); ctx.globalAlpha *= 0.55 * o.mols; ctx.fillStyle = '#3B4A6B'; MOLS.forEach(m => ell(m.x, m.y + Math.sin(t * 1.5 + m.ph) * 4, 6, 6)); ctx.restore(); }
    // 有的分子把蓝光弹出去
    if (o.bounce > 0.01) BOUNCE.forEach(([x, y], i) => { const k = ((t * 0.8 + i * 0.37) % 1);
      ctx.save(); ctx.globalAlpha *= o.bounce; ctx.fillStyle = BLUEL; ell(x, y, 11, 11); ctx.restore();
      burst(x, y, k, [BLUEL], o.bounce, 95, 6, i); });
    // 八月：灰尘和小水珠
    if (o.big > 0.01) BIG.forEach((b, i) => {
      const fy = (o.fall || 0) * (b.dust ? 1 : 0), sr = b.dust ? 1 : 1 - (o.shrink || 0);
      if (sr <= 0.05) return;
      const y = b.y + Math.sin(t * 1.2 + b.ph) * 8 + fy * (BOT - b.y + 60) * (0.6 + 0.4 * h1(i)), r = b.r * pop(o.big) * sr;
      if (b.dust) { ctx.fillStyle = DUST; ell(b.x, y, r, r * 0.85); }
      else { ctx.fillStyle = DROP; ell(b.x, y, r, r); ctx.strokeStyle = '#8DB5D6'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(b.x, y, r, 0, 7); ctx.stroke(); }
      if (o.bigBounce > 0.01 && fy < 0.2) burst(b.x, y, (t * 0.7 + i * 0.29) % 1, RAINBOW, o.bigBounce * sr * (1 - fy * 5), 80, 6, i * 0.7);
    });
    // 雨
    if (o.rain > 0.01) { ctx.save(); ctx.globalAlpha *= o.rain * 0.8; ctx.strokeStyle = '#6E8FB8'; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) { const x = 40 + h1(i * 3.3) * 470, y = TOP + ((t * 900 + h1(i * 7.1) * 1100) % 1100); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 14, y + 60); ctx.stroke(); }
      ctx.restore(); }
    // 霾：两边都蒙上灰点
    if (o.haze > 0.01) { ctx.save(); ctx.globalAlpha *= o.haze * 0.5; ctx.fillStyle = '#9A9486';
      for (let i = 0; i < 80; i++) ell(60 + h1(i * 2.7) * 960, 380 + h1(i * 5.3) * 760 + Math.sin(t + i) * 6, 14, 14); ctx.restore(); }
    // 楼顶
    skyline({ x: -10, y: 1150, w: W + 20, h: 190 }, true);
    // 中线
    line(MID, 430, MID, 1150, '#FFFFFF', 6, 0.9, [18, 14]);
  }
  const labels = (a) => { popAt(270, 300, a, () => chip('八月', 270, 300, COL.panel, 1, 44, COL.ink)); popAt(810, 300, a, () => chip('今天', 810, 300, DEEP2, 1, 44, '#FFFFFF')); };

  // ======================================================================= scatter：往空气里看
  // 0 太阳的白光照下来，散成一把彩色的扇子  1 空气分子（小点）冒出来，几个分子把蓝光往四面八方弹
  // 2 两边的天一起变蓝（停一拍）  3 左边冒出灰尘和小水珠  4 它们什么颜色都弹，左边的天蒙上一层白（停一拍）
  HERO.scatter = S => {
    const t = S.t;
    const blue = E.io(S.W(2, '满眼', 1.4)) * 0.85 + 0.15 * E.io(S.B(1, 1.0)), white = E.io(S.W(4, '一层白', 1.4));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    halves({ blueL: blue, blueR: blue, whiteL: white * 0.9 + 0.08 * S.B(3, 1), whiteR: 0, beam: 1 - S.B(2, 0.6), fan: S.W(0, '好几种颜色', 0.9),
      mols: E.out(S.W(1, '分子', 0.6)), bounce: S.W(1, '蓝光', 0.5), big: S.W(3, '灰尘', 0.5), bigBounce: S.W(4, '什么颜色', 0.5) }, t);
    ctx.restore();
    labels(E.out(S.B(0, 0.5)));
    const kW = S.W(0, '白的', 0.35) * (1 - S.B(1, 0.3)), kB = S.W(1, '蓝光', 0.35) * (1 - S.B(3, 0.3)), kM = S.W(1, '分子', 0.35) * (1 - S.B(3, 0.3));
    fade(kW, () => arrow(MID + 110, 470, MID + 18, 470, COL.ink, 6, 1, 16));
    fade(kB, () => arrow(810, 535, 715, 585, COL.ink, 6, 1, 16));
    fade(kM, () => arrow(810, 1045, 885, 805, COL.ink, 6, 1, 16));
    popAt(MID, 620, kW, () => chip('白光', MID + 170, 470, COL.panel, 1, 38, COL.ink));
    popAt(810, 1080, S.W(1, '分子', 0.35) * (1 - S.B(3, 0.3)), () => chip('空气分子', 810, 1080, COL.panel, 1, 38, COL.ink));
    popAt(810, 500, S.W(1, '蓝光', 0.35) * (1 - S.B(3, 0.3)), () => chip('专弹蓝光', 810, 500, BLUEL, 1, 38, '#FFFFFF'));
    popAt(270, 1080, S.W(3, '灰尘', 0.35), () => chip('灰尘 · 小水珠', 270, 1080, DUST, 1, 36, '#FFFFFF'));
    popAt(270, 420, S.W(4, '一层白', 0.35), () => chip('一层白', 270, 420, COL.panel, 1, 42, COL.ink));
  };

  // ======================================================================= wash：秋天擦了一遍
  // 0 左边下雨，灰尘被冲下去；天凉、空气干，小水珠缩小消失  1 白一薄，左边和右边一样蓝（停一拍）  2 限定：起霾、刮沙，两边都蒙上灰，照样发白
  HERO.wash = S => {
    const t = S.t;
    const rain = S.W(0, '一场场雨', 0.4) * (1 - S.W(0, '天凉了', 0.6)), fall = E.in(S.W(0, '冲下来', 1.2)), shrink = E.io(S.W(0, '小水珠', 1.0));
    const clear = E.io(S.W(1, '白一薄', 1.4)), haze = E.io(S.W(2, '起了霾', 0.8));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    halves({ blueL: 1, blueR: 1, whiteL: lerp(0.98, 0, clear) * (1 - 0.3 * shrink), whiteR: 0, beam: 0, mols: 1, bounce: 0.7 * (1 - haze * 0.6), big: 1 - clear,
      bigBounce: 0.6 * (1 - fall), fall, shrink, rain, haze }, t);
    // 霾：两边的天一起发白
    if (haze > 0.01) { ctx.save(); ctx.globalAlpha *= haze * 0.55; ctx.fillStyle = '#E8E4D8'; ctx.fillRect(0, 0, W, 1150); ctx.restore(); }
    ctx.restore();
    labels(1);
    popAt(270, 420, S.W(0, '一场场雨', 0.35) * (1 - S.W(0, '天凉了', 0.3)), () => chip('雨冲掉灰尘', 270, 420, COL.panel, 1, 38, COL.ink));
    popAt(270, 420, S.W(0, '天凉了', 0.35) * (1 - S.B(1, 0.3)), () => chip('天凉 · 空气干', 270, 420, COL.panel, 1, 38, COL.ink));
    popAt(MID, 720, S.W(1, '纯纯的蓝', 0.35) * (1 - S.B(2, 0.3)), () => chip('一样蓝了', MID, 720, DEEP2, 1, 48, '#FFFFFF'));
    popAt(MID, 720, S.W(2, '照样发白', 0.35), () => chip('霾、沙尘：照样白', MID, 720, '#8A8070', 1, 42, '#FFFFFF'));
  };

  // ======================================================================= cover：封面海报 / 聊天封面里的那张照片
  // 一样东西：一张刚拍的照片——同一个楼顶，天蓝得发亮；左下角还压着八月那张泛白的。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#7CC3FF', '#1546A8', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    const card2 = (x, y, w, h, rot, blue, white) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = '#FFFFFF'; rr({ x: -w / 2 - 22, y: -h / 2 - 22, w: w + 44, h: h + 90 }, 10); ctx.fill();
      photo({ x: -w / 2, y: -h / 2, w, h }, blue, white); ctx.restore(); };
    card2(-250, 120, 420, 520, -0.16, 0.55, 1);
    card2(110, -20, 640, 720, 0.07, 1, 0);
    ctx.restore();
  };
})();
