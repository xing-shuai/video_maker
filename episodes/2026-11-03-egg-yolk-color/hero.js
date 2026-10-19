'use strict';
// 蛋黄越红越有营养吗 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 collage + 画风 cutout：纸板上的剪贴，每块实心色自带投影。
// 结构：一条主线（line）。具体问题（锅里一浅一红两颗蛋黄，差在哪？）→ 鸡吃了什么：鸡自己造不出黄色，全从饲料来；吃小麦大麦的浅（约 3 级），
//   换成玉米黄了好几个色号（约 6 级，停一拍）；还想更红，饲料里加万寿菊、辣椒色素 → 营养差多少：蛋白质、脂肪、维生素差不多（停一拍）；
//   多出来的是叶黄素，对眼睛有点好处；但一盘深绿的菜多得多；限定：散养的可能好一点，那是吃得好，不是颜色好 → 回到锅里那两颗。
// 全片同一组对比：左边浅黄的那颗、右边橘红的那颗。角色：右边那颗橘红的蛋黄（有脸）：得意 → 一比营养愣住 → 有点得意 → 看到青菜傻眼。
(() => {
  const INK = () => COL.ink, RED = () => COL.hot, SUN = () => COL.sun, TEAL = () => COL.mint, BLUE = () => COL.blue, PAPER = () => COL.panel;
  const WHITE = '#FFFDF4', SHELL = '#E9C9A0', SHELL_DK = '#C99A68', PAN = '#2E3138', PAN2 = '#454A54', HEN = '#C8733A', HEN_DK = '#9A5228', COMB = '#E5352B', BEAK = '#F6B21A',
    WHEAT = '#D9B26A', CORN = '#FFC21A', GREEN = '#3E9A4A', GREEN2 = '#7CC46A', CHILI = '#D8261C', SKIN = '#F2C29B', SLEEVE = '#3D6FB6';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const tape = (s, x, y, c, a = 1, size = 36, align = 'center') => { if (a > 0.01) pill(s, x, y, { bg: c, size, align, alpha: clamp(a), weight: 800 }); };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };

  // 蛋黄的颜色：按罗氏比色扇的级数（1 近白 … 15 橘红）
  const STOPS = [[1, '#F8F0D2'], [3, '#F6DA6E'], [6, '#FFC020'], [10, '#FF9A12'], [15, '#EE5A0A']];
  function yolkCol(L) {
    if (L <= STOPS[0][0]) return STOPS[0][1];
    for (let i = 1; i < STOPS.length; i++) if (L <= STOPS[i][0]) return mix(STOPS[i - 1][1], STOPS[i][1], (L - STOPS[i - 1][0]) / (STOPS[i][0] - STOPS[i - 1][0]));
    return STOPS[STOPS.length - 1][1];
  }
  // 一只荷包蛋（俯视）：蛋白是一团不规则的白，蛋黄是一个圆；spread 0..1 是蛋白摊开了多少
  function fried(x, y, r, L, spread = 1, seed = 1) {
    if (spread <= 0.01) return;
    const R = r * 1.85 * (0.35 + 0.65 * E.out(spread));
    fillPath(WHITE, () => { for (let i = 0; i <= 14; i++) { const a = i / 14 * Math.PI * 2, q = R * (0.82 + 0.26 * h1(seed * 31 + i)); ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q * 0.9); } });
    const yr = r * (0.8 + 0.2 * E.out(spread));
    fillPath(yolkCol(L), () => ctx.arc(x, y, yr, 0, 7));
    ctx.save(); ctx.globalAlpha *= 0.55; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = yr * 0.12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, yr * 0.68, 3.5, 4.4); ctx.stroke(); ctx.restore();
  }
  // 平底锅（俯视）
  function pan(x, y, r) {
    ctx.save(); ctx.translate(x, y);
    fillPath(PAN, () => { ctx.save(); ctx.rotate(2.3); ctx.rect(r * 0.85, -r * 0.11, r * 1.1, r * 0.22); ctx.restore(); });   // 柄，朝左下
    fillPath(PAN, () => ctx.arc(0, 0, r, 0, 7));
    fillPath(PAN2, () => ctx.arc(0, 0, r * 0.88, 0, 7));
    ctx.save(); ctx.globalAlpha *= 0.25; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 3.6, 4.3); ctx.stroke(); ctx.restore();
    ctx.restore();
  }
  // 磕开的蛋壳两半：open 0..1 是掰开了多少
  function shell(x, y, s, open, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    const d = 46 * E.out(open);
    for (const sg of [-1, 1]) {
      ctx.save(); ctx.translate(sg * d, -d * 0.2); ctx.rotate(sg * 0.5 * E.out(open));
      fillPath(SHELL, () => { ctx.ellipse(sg * 2, 0, 60, 78, 0, sg < 0 ? Math.PI / 2 : -Math.PI / 2, sg < 0 ? Math.PI * 1.5 : Math.PI / 2); for (let i = 0; i <= 6; i++) ctx.lineTo(sg * (i % 2 ? 10 : 0), -78 + i * 26); });
      ctx.restore();
    }
    ctx.restore();
  }
  // 一只手（从画面下方伸进来）：手心在 (x, y)
  function handAt(x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-50, -87);
    ctx.fillStyle = SLEEVE; rr({ x: 26, y: 120, w: 48, h: 300 }, 8); ctx.fill();
    ART.hand.draw({ skin: SKIN, sleeve: SLEEVE });
    ctx.restore();
  }
  // 母鸡（侧面，朝右）；peck 0..1 是低头啄食
  function hen(x, y, s, peck = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = BEAK; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-20, 80); ctx.lineTo(-24, 150); ctx.moveTo(30, 80); ctx.lineTo(34, 150); ctx.stroke();
    fillPath(HEN_DK, () => { ctx.moveTo(-110, -10); ctx.lineTo(-170, -90); ctx.lineTo(-150, 10); });           // 尾巴
    fillPath(HEN, () => ctx.ellipse(0, 20, 125, 92, 0, 0, 7));                                                     // 身子
    fillPath(HEN_DK, () => ctx.ellipse(-10, 30, 70, 44, -0.2, 0, 7));                                              // 翅膀
    const hx = lerp(95, 150, peck), hy = lerp(-80, 40, peck), ha = lerp(0, 0.9, peck);
    fillPath(HEN, () => { ctx.moveTo(60, -30); ctx.lineTo(hx - 10, hy + 20); ctx.lineTo(hx + 30, hy + 30); ctx.lineTo(100, 20); });   // 脖子
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha);
    fillPath(COMB, () => { ctx.arc(-14, -46, 16, 0, 7); }); fillPath(COMB, () => { ctx.arc(8, -50, 16, 0, 7); });
    fillPath(HEN, () => ctx.arc(0, 0, 50, 0, 7));
    fillPath(BEAK, () => { ctx.moveTo(44, -12); ctx.lineTo(84, 2); ctx.lineTo(44, 16); });
    fillPath(COMB, () => ctx.ellipse(40, 30, 10, 18, 0, 0, 7));
    fillPath('#1E1A16', () => ctx.arc(14, -10, 8, 0, 7));
    ctx.restore(); ctx.restore();
  }
  // 食盆（半个椭圆），里面的东西 kind：'wheat' | 'corn' | null；fill 0..1
  function bowl(x, y, kind, fill = 1, flowers = 0) {
    ctx.save(); ctx.translate(x, y);
    if (kind && fill > 0.01) {
      const n = Math.round(22 * fill);
      for (let i = 0; i < n; i++) { const gx = (h1(i * 3.1) - 0.5) * 150, gy = -8 - h1(i * 7.7) * 34 * fill;
        if (kind === 'wheat') fillPath(WHEAT, () => ctx.ellipse(gx, gy, 13, 7, h1(i) * 3, 0, 7));
        else fillPath(CORN, () => ctx.roundRect(gx - 9, gy - 9, 18, 18, 5)); }
      for (let i = 0; i < Math.round(9 * flowers); i++) { const gx = (h1(i * 5.3 + 2) - 0.5) * 140, gy = -20 - h1(i * 2.9) * 30;
        fillPath(i % 3 === 2 ? CHILI : '#FF8A10', () => ctx.arc(gx, gy, 12, 0, 7)); }
    }
    fillPath(BLUE(), () => { ctx.moveTo(-95, -6); ctx.lineTo(95, -6); ctx.lineTo(75, 52); ctx.lineTo(-75, 52); });
    ctx.restore();
  }
  // 色素小点：从食盆 → 鸡 → 蛋黄；一串定时出发的点，rate 是每秒几个
  function pigments(t, tA, tB, rate, path, col) {
    if (t < tA) return;
    const life = 1.6, k1 = Math.floor((Math.min(t, tB) - tA) * rate), k0 = Math.max(0, Math.floor((t - life - tA) * rate));
    for (let k = k0; k <= k1; k++) { const tk = tA + k / rate, age = t - tk; if (age < 0 || age > life) continue; const f = age / life;
      const seg = f < 0.45 ? 0 : 1, g = seg ? (f - 0.45) / 0.55 : f / 0.45, A = path[seg], B = path[seg + 1];
      const x = lerp(A.x, B.x, E.sm(g)) + Math.sin(k * 2.3 + f * 6) * 10, y = lerp(A.y, B.y, E.sm(g));
      ctx.save(); ctx.globalAlpha *= 0.55 * Math.sin(Math.PI * Math.min(1, f * 1.2)); ctx.fillStyle = col; ell(x, y, 13, 13); ctx.restore(); }
  }

  // ======================================================================================= moment：锅里磕两颗蛋
  // 开场：0.15–0.5 秒一只手拿着蛋伸到左边，0.45 秒磕开，浅黄的蛋黄掉下去摊开；1.0–1.5 秒手移到右边，1.3 秒磕开，橘红的掉下去；
  //   1.8 秒以后手缩走，蛋白边上滋滋冒小泡；2.4 秒起那颗橘红的蛋黄睁开眼，一脸得意。
  // 结尾：两颗都煎好了，橘红的那颗表情平静下来。
  const P1 = { x: 360, y: 640 }, P2 = { x: 700, y: 900 }, PAN_C = { x: 540, y: 780 }, PAN_R = 470;
  function egg2(S, close, u) {
    const crack1 = 0.5, crack2 = 1.4, land1 = crack1 + 0.35, land2 = crack2 + 0.4;
    const d1 = close ? 1 : clamp((u - land1) / 0.35), d2 = close ? 1 : clamp((u - land2) / 0.35);
    // 落进锅里那一下：蛋黄弹一弹
    const wob = (t0) => close ? 1 : 1 + 0.12 * Math.sin(clamp((u - t0) / 0.9) * Math.PI * 3) * (1 - clamp((u - t0) / 0.9));
    ctx.save(); ctx.translate(P1.x, P1.y); ctx.scale(wob(land1), wob(land1)); ctx.translate(-P1.x, -P1.y); fried(P1.x, P1.y, 110, 3, d1, 3); ctx.restore();
    ctx.save(); ctx.translate(P2.x, P2.y); ctx.scale(wob(land2), wob(land2)); ctx.translate(-P2.x, -P2.y); fried(P2.x, P2.y, 118, 12, d2, 7); ctx.restore();
    // 蛋白边上的小泡
    if (!S.cover) for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, P = i % 2 ? P1 : P2, d = i % 2 ? d1 : d2; if (d < 0.6) continue;
      const ph = ((u * 1.6 + h1(i * 9)) % 1), r = 205 * (0.95 + 0.1 * h1(i));
      ctx.save(); ctx.globalAlpha *= 0.7 * Math.sin(ph * Math.PI); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(P.x + Math.cos(a) * r, P.y + Math.sin(a) * r * 0.9, 7 + ph * 10, 0, 7); ctx.stroke(); ctx.restore(); }
    // 蛋壳的位置：先在左边那颗上方，再挪到右边那颗上方
    const mv = close ? 1 : E.io(clamp((u - 0.95) / 0.4));
    const sx = lerp(P1.x + 30, P2.x - 20, mv), sy = lerp(P1.y - 250, P2.y - 270, mv);
    // 从蛋壳里掉下来的蛋黄：从壳口落到锅里，越落越大
    const fall = (P, t0, t1, L) => { if (close) return; const f = clamp((u - t0) / (t1 - t0)); if (f <= 0 || f >= 1) return;
      const x = lerp(sx, P.x, f), y = lerp(sy + 40, P.y, E.in(f));
      fillPath('#FFFDF4', () => ctx.ellipse(x, y - 30 * (1 - f), 50 + 40 * f, 70 + 20 * f, 0, 0, 7));
      fillPath(yolkCol(L), () => ctx.arc(x, y, 48 + 50 * f, 0, 7)); };
    fall(P1, crack1 + 0.05, land1, 3); fall(P2, crack2 + 0.05, land2, 12);
    // 有脸的那颗：落稳就睁眼，一脸得意
    const fa = close ? 1 : E.out(clamp((u - land2 - 0.3) / 0.35));
    if (fa > 0.01) face(P2.x, P2.y + 6, 62 * wob(land2), close ? 'happy' : 'smug', { look: close ? [0, 0.2] : [-0.7, -0.3], alpha: fa, seed: 2 });
    if (!close && !S.cover) emote('spark', P2.x + 110, P2.y - 110, E.out(clamp((u - land2 - 0.2) / 0.3)) * (1 - clamp((u - land2 - 1.6) / 0.4)), { size: 70 });
    // 手和蛋壳：手从右下伸进来捏着一颗蛋，磕开，壳掰成两半，蛋液掉下去
    if (!close) {
      const inA = E.out(clamp((u - 0.0) / 0.3)), out = E.io(clamp((u - land2 + 0.05) / 0.45));
      const open = mv < 0.5 ? clamp((u - crack1) / 0.2) * (1 - clamp((u - 0.9) / 0.1)) : clamp((u - crack2) / 0.2);
      const ox = lerp(0, 500, out), oy = lerp(0, 700, out), ix = lerp(500, 0, inA), iy = lerp(700, 0, inA);
      if (inA > 0.01 && out < 0.99) {
        shell(sx + ix + ox, sy + iy + oy, 1.25, open, 0.1);
        handAt(sx + 210 + ix + ox, sy + 200 + iy + oy, 3.0, -0.75);
      }
    }
  }
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 灶台：一块深色的纸板，锅压在上面
    fillPath(mix(COL.bg, '#000000', 0.25), () => ctx.rect(0, 0, W, 1340));
    pan(PAN_C.x, PAN_C.y, PAN_R);
    egg2(S, close, u);
    ctx.restore();
  };

  // ======================================================================================= feed：鸡吃了什么
  // 上：两只一样的母鸡，各有一个食盆；下：它们下的两颗荷包蛋，最下面一条比色扇。
  // 0 食盆空着，蛋黄近白（“没色素”）；念到“吃的”，饲料倒进去，色素小点从食盆经过鸡流进蛋黄
  // 1 两盆都是小麦、大麦：两颗蛋黄都变成浅黄（比色扇约 3 级）
  // 2 右边那盆换成玉米：色素点多了，右边那颗黄了好几个色号（约 6 级），它有了脸、高兴起来（停一拍）
  // 3 上半屏：万寿菊实拍；之后花瓣和辣椒撒进右边的盆，右边那颗变成橘红，它得意
  const HL = { x: 250, y: 470 }, HR = { x: 730, y: 470 }, BL = { x: 410, y: 670 }, BR = { x: 890, y: 670 }, YL = { x: 290, y: 1010 }, YR = { x: 790, y: 1010 }, FAN = { x: 120, y: 1250, w: 840, h: 54 };
  const fanX = L => FAN.x + (clamp(L, 1, 15) - 0.5) / 15 * FAN.w;
  HERO.feed = S => {
    const t = S.t;
    const feedIn = E.out(S.W(0, '吃的', 0.6));
    const wheatK = E.out(S.B(1, 0.8));
    const cornK = E.out(S.W(2, '玉米', 0.7));
    const photoA = E.out(S.B(3, 0.4)) * (1 - E.io(S.B(3, 0.5, 3.4)));
    const flowerK = E.out(S.B(3, 0.8, 3.5));
    const LL = 1 + 2 * E.io(S.B(1, 1.6, 0.4)) + 0.4 * feedIn * (1 - S.B(1, 0.5));
    const LR = LL + 3 * E.io(S.W(2, '色素多了', 1.4)) + 6 * E.io(clamp(S.B(3, 1.4, 3.9)));
    // 上：两只鸡和食盆
    fade(1 - photoA * 0.92, () => {
      const peck = (x, o) => { const f = ((t * 0.9 + o) % 1); return f < 0.25 ? Math.sin(f / 0.25 * Math.PI) : 0; };
      hen(HL.x, HL.y, 1.15, feedIn > 0.5 ? peck(0, 0) : 0);
      hen(HR.x, HR.y, 1.15, feedIn > 0.5 ? peck(0, 0.45) : 0);
      bowl(BL.x, BL.y, 'wheat', feedIn);
      bowl(BR.x, BR.y, cornK > 0.5 ? 'corn' : 'wheat', cornK > 0.5 ? cornK : feedIn, flowerK);
      // 倒进去的玉米：一股从上面落下
      if (cornK > 0 && cornK < 1) for (let i = 0; i < 8; i++) { const f = clamp(cornK * 1.6 - i * 0.08); if (f <= 0 || f >= 1) continue; fillPath(CORN, () => ctx.roundRect(BR.x - 30 + i * 8, lerp(300, BR.y - 20, f), 18, 18, 5)); }
      if (flowerK > 0 && flowerK < 1) for (let i = 0; i < 8; i++) { const f = clamp(flowerK * 1.6 - i * 0.08); if (f <= 0 || f >= 1) continue; fillPath(i % 3 === 2 ? CHILI : '#FF8A10', () => ctx.arc(BR.x - 40 + i * 12, lerp(300, BR.y - 20, f), 12, 0, 7)); }
    });
    // 色素流：食盆 → 鸡嘴 → 鸡身 → 蛋黄
    const fs = S.t0;
    ctx.save(); ctx.globalAlpha *= (1 - photoA * 0.9) * feedIn;
    pigments(t, fs, S.t1, 1.6, [{ x: BL.x, y: BL.y - 20 }, { x: HL.x, y: HL.y + 30 }, { x: YL.x, y: YL.y }], yolkCol(6));
    const rateR = 1.6 + 3 * cornK + 3 * flowerK;
    pigments(t, fs, S.t1, rateR, [{ x: BR.x, y: BR.y - 20 }, { x: HR.x, y: HR.y + 30 }, { x: YR.x, y: YR.y }], flowerK > 0.3 ? yolkCol(13) : yolkCol(6));
    ctx.restore();
    // 下：两颗蛋
    fried(YL.x, YL.y, 100, LL, 1, 3);
    fried(YR.x, YR.y, 108, LR, 1, 7);
    const happy = S.W(2, '色素多了', 0.6), smug = flowerK;
    face(YR.x, YR.y + 6, 58, smug > 0.3 ? 'smug' : happy > 0.3 ? 'joy' : 'neutral', { look: [0.1, -0.8], seed: 2 });
    // 比色扇
    fade(E.out(S.B(1, 0.6)), () => {
      for (let i = 1; i <= 15; i++) fillPath(yolkCol(i), () => ctx.rect(FAN.x + (i - 1) / 15 * FAN.w + 2, FAN.y, FAN.w / 15 - 4, FAN.h));
      txt('比色扇', FAN.x, FAN.y - 30, { size: 32, weight: 800, color: INK(), base: 'middle' });
      const mk = (L, c) => fillPath(c, () => { const x = fanX(L); ctx.moveTo(x, FAN.y - 4); ctx.lineTo(x - 18, FAN.y - 34); ctx.lineTo(x + 18, FAN.y - 34); });
      mk(LL, PAPER()); mk(LR, RED());
    });
    // 标签
    popAt(540, 820, feedIn < 0.5 ? E.out(S.B(0, 0.4, 0.3)) : 0, () => tape('饲料没色素 · 蛋黄近白', 540, 820, PAPER(), 1, 36));
    popAt(BL.x, BL.y + 100, S.W(1, '小麦', 0.35) * (1 - photoA), () => tape('小麦 · 大麦', BL.x - 40, BL.y + 100, PAPER(), 1, 36));
    popAt(BR.x, BR.y + 100, cornK * (1 - photoA), () => tape('玉米', BR.x - 20, BR.y + 100, SUN(), 1, 40));
    popAt(fanX(3), FAN.y - 80, S.W(1, '浅', 0.35), () => tape('约 3 级', fanX(3) + 30, FAN.y - 84, PAPER(), 1, 32));
    popAt(fanX(6), FAN.y - 80, S.W(2, '同样的鸡', 0.35) * (1 - flowerK), () => tape('约 6 级', fanX(6) + 90, FAN.y - 84, SUN(), 1, 32));
    popAt(fanX(12), FAN.y - 80, flowerK, () => tape('更红', fanX(12), FAN.y - 84, RED(), 1, 32));
    // 万寿菊实拍
    fade(photoA, () => {
      const r = { x: 150, y: 280, w: 780, h: 560 };
      card({ x: r.x - 14, y: r.y - 14, w: r.w + 28, h: r.h + 28 }, {});
      img('marigold', r, { fit: 'cover', focus: [0.5, 0.25], zoom: 1.05 + 0.05 * S.B(3, 4), rad: 10 });
      tape('万寿菊 · 实拍', r.x + 170, r.y + r.h - 40, SUN(), 1, 38);
      credit('marigold', r.x + r.w - 6, r.y + r.h + 26);
      popAt(r.x + r.w - 150, r.y + 50, S.W(3, '辣椒', 0.35), () => tape('+ 辣椒色素', r.x + r.w - 150, r.y + 50, RED(), 1, 34));
    });
  };

  // ======================================================================================= nutri：营养差多少
  // 上：同样那两颗蛋（缩小）。0 三行营养：蛋白质、脂肪、维生素，浅黄和橘红两根条一样长，盖章“差不多”；橘红蛋黄愣住（停一拍）
  // 1 第四行“叶黄素”：橘红的那根长出一截；它又得意起来
  // 2 前三行收走，叶黄素一行换成三根：浅黄的蛋、橘红的蛋、一盘深绿的菜（长得冲出画面）；它傻眼
  // 3 两张卡：左“吃得好”，散养的鸡在草地上 ✓；右“颜色好”，一块色卡 ✗
  const NY = 400, NL = { x: 290, y: NY }, NR = { x: 790, y: NY };
  const ROWS = [{ k: '蛋白质', y: 680 }, { k: '脂肪', y: 850 }, { k: '维生素', y: 1020 }];
  function plate(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillPath(PAPER(), () => ctx.ellipse(0, 0, 110, 46, 0, 0, 7));
    for (let i = 0; i < 9; i++) fillPath(i % 2 ? GREEN : GREEN2, () => ctx.ellipse(-70 + i * 17, -18 - (i % 3) * 10, 30, 18, -0.5 + i * 0.15, 0, 7));
    ctx.restore();
  }
  HERO.nutri = S => {
    const t = S.t;
    const rowsA = E.out(S.B(0, 0.6)) * (1 - E.io(S.B(2, 0.5)));
    const grow = E.io(S.B(0, 1.2, 0.3));
    const lutA = E.out(S.W(1, '色素', 0.5)) * (1 - E.io(S.B(3, 0.5)));
    const cmpK = E.io(S.B(2, 0.7));
    const greens = E.io(S.W(2, '深绿色', 1.0));
    const cardsA = E.out(S.B(3, 0.6));
    // 上：两颗蛋
    const topA = 1 - 0.0 * cardsA;
    fried(NL.x, NL.y, 74, 3, 1, 3);
    fried(NR.x, NR.y, 78, 12, 1, 7);
    tape('浅黄', NL.x, NY + 165, PAPER(), 1, 34); tape('橘红', NR.x, NY + 165, SUN(), 1, 34);
    const stunned = S.W(0, '关系很小', 0.4), pleased = S.W(1, '叶黄素', 0.4), shocked = greens, calm = S.B(3, 0.5);
    let mood = 'smug'; if (stunned > 0.3) mood = 'surprised'; if (pleased > 0.3) mood = 'happy'; if (shocked > 0.3) mood = 'dizzy'; if (calm > 0.5) mood = 'neutral';
    face(NR.x, NR.y + 4, 52, mood, { look: [-0.3, 0.8], seed: 2 });
    if (!S.cover) { emote('what', NR.x + 80, NR.y - 80, stunned * (1 - pleased), { size: 60 }); emote('sweat', NR.x + 80, NR.y - 70, shocked * (1 - calm), { size: 60 }); }
    // 三行营养
    const X0 = 330, BW = 600;
    fade(rowsA, () => {
      ROWS.forEach((r, i) => {
        const g = clamp(grow * 1.3 - i * 0.15);
        txt(r.k, 110, r.y + 24, { size: 42, weight: 800, color: INK(), base: 'middle' });
        fillPath(yolkCol(3), () => ctx.rect(X0, r.y - 14, BW * 0.86 * g, 34));
        fillPath(yolkCol(12), () => ctx.rect(X0, r.y + 30, BW * 0.86 * g, 34));
      });
      popAt(770, 860, S.W(0, '关系很小', 0.35), () => { ctx.save(); ctx.translate(770, 860); ctx.rotate(-0.15); tape('差不多', 0, 0, RED(), 1, 64); ctx.restore(); });
    });
    // 叶黄素一行 → 再和一盘青菜比
    const ly = lerp(1190, 760, cmpK);
    fade(lutA, () => {
      txt('叶黄素', 110, ly + 24, { size: 42, weight: 800, color: RED(), base: 'middle' });
      const gL = E.out(S.W(1, '色素', 0.8)), gR = E.out(S.W(1, '色素', 1.0, 0));
      fillPath(yolkCol(3), () => ctx.rect(X0, ly - 14, BW * 0.18 * gL, 34));
      fillPath(yolkCol(12), () => ctx.rect(X0, ly + 30, BW * 0.42 * gR, 34));
      popAt(X0 + BW * 0.42 + 120, ly + 47, S.W(1, '眼睛', 0.35) * (1 - cmpK), () => tape('对眼睛有点好处', X0 + BW * 0.42 + 200, ly + 47, PAPER(), 1, 32));
      // 一盘深绿的菜
      fade(cmpK, () => {
        const gy = ly + 180;
        plate(190, gy + 40, 1.2);
        fillPath(GREEN, () => ctx.rect(X0, gy - 10, (W - X0 + 40) * greens, 100));
        popAt(640, gy + 220, greens, () => tape('一盘深绿的菜 · 多得多', 600, gy + 220, TEAL(), 1, 38));
        txt('鸡蛋', 110, ly - 50, { size: 30, weight: 700, color: INK(), base: 'middle', alpha: 0.85 });
      });
    });
    // 两张卡：吃得好 ✓ / 颜色好 ✗
    fade(cardsA, () => {
      const cy = 640, ch = 560, cw = 430;
      [{ x: 90, lab: '吃得好', ok: true }, { x: 560, lab: '颜色好', ok: false }].forEach(c => {
        card({ x: c.x, y: cy, w: cw, h: ch }, {});
        txt(c.lab, c.x + cw / 2, cy + 64, { size: 52, weight: 900, color: INK(), align: 'center', base: 'middle' });
        if (c.ok) {
          fillPath(GREEN2, () => ctx.rect(c.x + 20, cy + ch - 170, cw - 40, 140));
          for (let i = 0; i < 9; i++) fillPath(GREEN, () => { const gx = c.x + 40 + i * 45; ctx.moveTo(gx, cy + ch - 170); ctx.lineTo(gx + 12, cy + ch - 220); ctx.lineTo(gx + 24, cy + ch - 170); });
          const pk = ((t * 0.9) % 1) < 0.25 ? Math.sin(((t * 0.9) % 1) / 0.25 * Math.PI) : 0;
          hen(c.x + cw / 2 - 30, cy + ch - 300, 0.95, pk);
        } else {
          for (let i = 0; i < 5; i++) fillPath(yolkCol(3 + i * 2.6), () => ctx.rect(c.x + 50 + i * 68, cy + 200, 60, 200));
        }
        const mk = E.back(clamp(S.F(3, c.ok ? 0.55 : 0.75, 0.4)));
        if (mk > 0.01) { ctx.save(); ctx.translate(c.x + cw - 70, cy + ch - 70); ctx.scale(mk, mk); ctx.strokeStyle = c.ok ? GREEN : RED(); ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath();
          if (c.ok) { ctx.moveTo(-40, 0); ctx.lineTo(-10, 30); ctx.lineTo(44, -36); } else { ctx.moveTo(-34, -34); ctx.lineTo(34, 34); ctx.moveTo(34, -34); ctx.lineTo(-34, 34); } ctx.stroke(); ctx.restore(); }
      });
      popAt(300, cy + ch + 60, S.W(3, '散养', 0.35), () => tape('散养 · 吃得杂', 305, cy + ch + 60, PAPER(), 1, 34));
    });
  };

  // ======================================================================================= cover：封面海报
  // 一口锅（俯视），里面一浅一红两颗荷包蛋，红的那颗一脸得意。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#3E8BFF', '#0B2A7A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    pan(0, 10, 400);
    fried(-150, -90, 92, 3, 1, 3);
    fried(130, 120, 118, 12, 1, 7);
    face(130, 126, 74, 'smug', { look: [-0.7, -0.4], blink: false });
    ctx.restore();
  };
})();
