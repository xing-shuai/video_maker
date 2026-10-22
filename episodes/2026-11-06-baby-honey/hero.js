'use strict';
// 一岁内的宝宝为什么不能吃蜂蜜 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 storybook + 画风 crayon（东西画大、画圆，不自己描边，不用黑）。
// 角色：蜂蜜里一粒睡着的芽孢（有脸）——在你肚子里没处落脚，到宝宝肚子里一看全是空地，醒了。反转：冲蜂蜜水通便，可便秘常是最早的样子。
//   spore：放大这一勺，里面可能有芽孢（实拍：显微镜下的肉毒杆菌）→ 芽孢是休眠的细菌，裹着硬壳，在蜂蜜里醒不过来 → 壳很耐热，开水煮几个小时都可能杀不死
//   gut  ：上下两段肠子（你 / 宝宝）。你的菌群满员，芽孢被挤走 → 宝宝的肠道到处空地 → 芽孢发芽、繁殖、产毒 → 毒素挡住乙酰胆碱，肌肉使不上劲
//   signs：最早常是便秘，接着吃奶没劲、哭声变小、头撑不住：马上去医院 → 反转：很多人冲蜂蜜水正是为了通便 → 少见、早治多数完全恢复；满一岁就能吃
// moment：宝宝两天没拉，你挖了一勺蜂蜜正要冲进奶瓶（开场，放大镜一扫，蜂蜜里有芽孢）；结尾是同一个台面，蜂蜜盖上了，旁边一块插着“1”的生日蛋糕。cover：封面海报。
(() => {
  const CX = W / 2;
  const SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', HONEY = '#F2A81D', HONEY_D = '#C9780E', HONEY_L = '#FFD66B', SHELL = '#FFF1C9', SHELL_D = '#D9AE5E', CORE = '#8E6BBF',
    GUT = '#F2A39C', GUT_IN = '#FFE4DE', POO = '#A9713A', RED = '#E5484D', OKC = '#1F9D63', WATER = '#BFE3F5', BOTTLE = '#F4FAFD', RING = '#F49AC1', METAL = '#C9CED6', METAL_D = '#9AA1AD',
    SLEEVE = '#3D6FB6', WALL = '#7CC6A4', COUNTER = '#F3D9A8', NERVE = '#9B7BE0', ACH = '#3FB37A', MUSCLE = '#E3685F', TOX = '#5B3A8E';
  const BUGC = ['#6FBF73', '#5AA0E0', '#F5B83D', '#B48AE0', '#F28C6B'];
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线和薄层不上蜡
  const mark = (ok, x, y, s = 1) => noArt(() => {
    ctx.strokeStyle = ok ? OKC : RED; ctx.lineWidth = 18 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 6 * s, y + 24 * s); ctx.lineTo(x + 32 * s, y - 26 * s); }
    else { ctx.moveTo(x - 25 * s, y - 25 * s); ctx.lineTo(x + 25 * s, y + 25 * s); ctx.moveTo(x + 25 * s, y - 25 * s); ctx.lineTo(x - 25 * s, y + 25 * s); }
    ctx.stroke();
  });

  // ---------- 东西 ----------
  // 宝宝的头（有脸）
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
  // 一粒芽孢：外面一层厚壳，里面蜷着一个睡着的细菌。r 是壳的半长；open 0..1 壳裂成两半；mood 有值就在里面的细菌上画脸
  function spore(x, y, r, o = {}) {
    const op = o.open || 0, rot = o.rot || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (op <= 0) {
      ctx.fillStyle = SHELL_D; ell(0, 0, r, r * 0.74);
      ctx.fillStyle = SHELL; ell(0, 0, r * 0.84, r * 0.6);
      ctx.fillStyle = CORE; ell(0, 0, r * 0.6, r * 0.4);
    } else {
      const d = op * r * 0.9;
      [-1, 1].forEach(s => { ctx.save(); ctx.translate(s * d, s * d * 0.25); ctx.rotate(s * op * 0.5); ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.74, 0, s < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, s < 0 ? Math.PI * 1.5 : Math.PI * 0.5); ctx.closePath(); ctx.fillStyle = SHELL_D; ctx.fill(); ctx.restore(); });
      ctx.fillStyle = CORE; ell(0, 0, r * (0.6 + op * 0.35), r * 0.4);
    }
    ctx.restore();
    if (o.mood) face(x, y + r * 0.02, Math.max(50, r * 0.42), o.mood, { look: o.look, seed: 3 });
  }
  // 一根杆菌（发芽之后的样子）
  function rod(x, y, len, rot, c = CORE) { at(x, y, rot, 1, () => fillR({ x: -len / 2, y: -len * 0.2, w: len, h: len * 0.4 }, c, len * 0.2)); }
  // 勺子：原点在勺心，柄朝 +x；honey 0..1 勺里有多少
  function spoon(x, y, rot, s, honey = 1) {
    at(x, y, rot, s, () => {
      fillR({ x: 40, y: -13, w: 360, h: 26 }, METAL, 13);
      ctx.fillStyle = METAL_D; ell(0, 4, 92, 50);
      ctx.fillStyle = METAL; ell(0, 0, 90, 46);
      if (honey > 0) { ctx.fillStyle = HONEY; ell(0, 2, 74 * honey, 34 * honey); noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFFFFF'; ell(-26, -8, 22, 8); ctx.restore(); }); }
    });
  }
  // 奶瓶（没装奶嘴，开着口）：x 是中心，y 是瓶底，h 是瓶身高；honey 0..1 底下化开的一团蜂蜜
  function bottle(x, y, w, h, honey = 0) {
    const top = y - h;
    fillR({ x: x - w / 2, y: top, w, h, }, BOTTLE, w * 0.22);
    fillR({ x: x - w / 2 + 10, y: top + h * 0.3, w: w - 20, h: h * 0.7 - 10 }, WATER, w * 0.2);
    if (honey > 0) { ctx.fillStyle = HONEY; ell(x, y - 40, w * 0.36 * honey, 34 * honey); ell(x - w * 0.1, y - 80, w * 0.2 * honey, 26 * honey); }
    noArt(() => { for (let i = 1; i <= 4; i++) line(x + w / 2 - 70, top + h * 0.2 * i + 20, x + w / 2 - 26, top + h * 0.2 * i + 20, RING, 6, 0.9); });
    fillR({ x: x - w * 0.42, y: top - 54, w: w * 0.84, h: 70 }, RING, 20);
  }
  // 蜂蜜罐：x 中心，y 罐底；lid 盖子盖没盖（0 打开 1 盖上）
  function jar(x, y, w, h, lid = 0, level = 0.82) {
    const top = y - h;
    fillR({ x: x - w / 2, y: top, w, h }, '#FBEFD2', w * 0.2);
    fillR({ x: x - w / 2 + 12, y: top + h * (1 - level), w: w - 24, h: h * level - 12 }, HONEY, w * 0.17);
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.45; ctx.fillStyle = '#FFFFFF'; fillR({ x: x - w / 2 + 26, y: top + h * 0.28, w: 22, h: h * 0.5 }, '#FFFFFF', 11); ctx.restore(); });
    fillR({ x: x - w * 0.36, y: top + h * 0.42, w: w * 0.72, h: h * 0.3 }, '#FFFFFF', 18);
    txt('蜂蜜', x, top + h * 0.62, { size: Math.round(w * 0.2), weight: 900, color: HONEY_D, align: 'center' });
    fillR({ x: x - w * 0.46, y: top - 26, w: w * 0.92, h: 34 }, '#E0533B', 12);      // 罐口
    if (lid > 0) at(x, top - 30 - (1 - lid) * 160, (1 - lid) * -0.4, 1, () => fillR({ x: -w * 0.52, y: -40, w: w * 1.04, h: 56 }, '#E0533B', 18));
  }
  // 从右边伸进来的一只手，捏着勺柄（拳头在 (x, y)）
  function grip(x, y, rot = 0) {
    at(x, y, rot, 1, () => {
      fillR({ x: 40, y: -62, w: 700, h: 124 }, SLEEVE, 50);
      fillR({ x: 20, y: -70, w: 60, h: 140 }, '#2E5A9A', 24);
      ctx.fillStyle = SKIN; ell(0, 0, 78, 64);
      ctx.fillStyle = '#F2C29B'; ell(-58, -18, 26, 20); ell(-52, 14, 24, 18); ell(-40, 40, 22, 16);
    });
  }
  // 生日蛋糕，插一根“1”字蜡烛
  function cake(x, y, s = 1) {
    at(x, y, 0, s, () => {
      ctx.fillStyle = '#FFFFFF'; ell(0, 30, 190, 40);
      fillR({ x: -160, y: -90, w: 320, h: 120 }, '#FFB3C8', 30);
      fillR({ x: -160, y: -100, w: 320, h: 44 }, '#FFFFFF', 22);
      [-110, -40, 40, 110].forEach((dx, i) => { ctx.fillStyle = BUGC[i % 5]; ell(dx, -84, 14, 14); });
      fillR({ x: -22, y: -250, w: 44, h: 150 }, '#5AA0E0', 14);
      txt('1', 0, -138, { size: 92, weight: 900, color: '#FFFFFF', align: 'center', fam: F.disp });
      ctx.fillStyle = '#FFB020'; ell(0, -282, 18, 30); noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFF2B0'; ell(0, -276, 9, 16); ctx.restore(); });
    });
  }
  // 放大镜：圆心 (x, y)、半径 r；inner() 画镜片里的东西（已裁剪）
  function lens(x, y, r, inner) {
    at(x, y, 0, 1, () => fillR({ x: r * 0.62, y: r * 0.62, w: r * 0.95, h: r * 0.3 }, '#6B4A2E', r * 0.15));
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.785); fillR({ x: r * 0.95, y: -r * 0.13, w: r * 0.95, h: r * 0.26 }, '#6B4A2E', r * 0.13); ctx.restore();
    ctx.fillStyle = '#3A2E52'; ell(x, y, r + 22, r + 22);
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.clip(); inner(); ctx.restore();
  }
  // 镜片里放大的蜂蜜：金色底上漂着几粒芽孢，一粒大的有脸
  function honeyZoom(x, y, r, t, mood = 'sleepy') {
    ctx.fillStyle = HONEY; ell(x, y, r + 4, r + 4);
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.4; ctx.fillStyle = HONEY_L; ell(x - r * 0.35, y - r * 0.4, r * 0.5, r * 0.25); ctx.restore(); });
    [[-0.55, -0.35, 0.16, 0.6], [0.5, -0.45, 0.13, -0.4], [0.55, 0.5, 0.15, 1.2], [-0.5, 0.55, 0.12, -0.9]].forEach(([dx, dy, rr, a], i) => spore(x + dx * r + Math.sin(t * 0.9 + i) * 6, y + dy * r, rr * r, { rot: a + Math.sin(t * 0.6 + i) * 0.1 }));
    spore(x, y + Math.sin(t * 1.3) * 5, r * 0.42, { mood, look: [0, 0.2], rot: -0.12 });
  }

  // ======================================================================================= moment：一勺蜂蜜正要冲进奶瓶
  // 开场（'open'）：0.0–0.7 勺子伸到奶瓶口；0.7–1.2 一滴蜂蜜拉成丝落进去；1.3–2.3 放大镜从左边扫过来，罩住勺子——金色里漂着几粒芽孢，一粒在睡觉。
  // 结尾（'close'）：同一个台面，勺子搁在罐子旁，盖子盖上了，奶瓶里只有清水；旁边一块插着“1”的生日蛋糕。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, WALL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 墙上的瓷砖缝、台面
    noArt(() => { for (let y = 300; y < 1000; y += 150) line(0, y, W, y, '#FFFFFF', 4, 0.35); for (let i = 0; i < 8; i++) { const y0 = 300 + Math.floor(i / 2) * 150; } });
    fillR({ x: -40, y: 1080, w: W + 80, h: 400 }, COUNTER, 0);
    noArt(() => line(0, 1080, W, 1080, '#E2BE7E', 10, 1));
    if (!close) {
      ctx.save(); ctx.translate(600, 1080); ctx.scale(1.22, 1.22); ctx.translate(-600, -1080);      // 特写：瓶子和勺子占满画面
      const reach = E.out(clamp(u / 0.7)), drip = clamp((u - 0.7) / 0.5), lensIn = E.io(clamp((u - 1.3) / 1.0));
      jar(230, 1250, 280, 330, 0);
      bottle(640, 1270, 330, 560, drip >= 1 ? 1 : 0);
      // 勺子从右边伸到瓶口上方，稍微一倾
      const sx = lerp(1000, 640, reach), sy = lerp(700, 560, reach), tilt = lerp(0, 0.15, E.io(clamp((u - 0.55) / 0.4)));
      const ang = 0.55 + tilt;
      spoon(sx, sy, ang, 1.15, 1 - 0.25 * drip);
      grip(sx + Math.cos(ang) * 440, sy + Math.sin(ang) * 440, ang);
      // 拉成丝的那一滴
      if (drip > 0 && drip < 1) noArt(() => {
        const y1 = lerp(sy + 30, 1150, E.in(drip));
        ctx.strokeStyle = HONEY; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(sx - 30, sy + 40); ctx.lineTo(sx - 30, y1 - 30); ctx.stroke();
        ctx.fillStyle = HONEY; ell(sx - 30, y1, 22, 30);
      });
      if (drip >= 1) noArt(() => { const k = clamp((u - 1.2) / 0.6); ctx.save(); ctx.globalAlpha *= 1 - k; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(640, 1060, 60 + k * 90, 14 + k * 18, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); });
      // 放大镜扫过来，罩住勺里的蜂蜜
      if (lensIn > 0) {
        const lx = lerp(-260, sx - 60, lensIn), ly = lerp(600, sy + 170, lensIn);
        lens(lx, ly, 230, () => honeyZoom(lx, ly, 230, S.t, u > 2.6 ? 'sleepy' : 'sleepy'));
        if (lensIn > 0.9) emote('zzz', lx + 210, ly - 230, clamp((u - 2.3) * 3), { size: 80 });
      }
      ctx.restore();
    } else {
      jar(270, 1250, 280, 330, 1);
      spoon(420, 1290, -0.05, 0.85, 0.6);
      bottle(640, 1270, 300, 520, 0);
      cake(880, 1180, 0.8);
      emote('heart', 900, 820, 1, { size: 90 });
    }
    ctx.restore();
  };

  // ======================================================================================= spore：勺里有什么
  // 0 放大这一勺，里面可能藏着肉毒杆菌的芽孢（实拍，停三四秒）  1 芽孢是细菌在休眠，裹着硬壳，在蜂蜜里醒不过来  2 壳很耐热，开水煮几个小时都可能杀不死
  HERO.spore = S => {
    const t = S.t, photo = E.out(S.B(0, 0.5, 0.2)) * (1 - E.io(S.B(1, 0.5, 0.6))), boil = E.io(S.B(2, 0.6));
    // ---- 下半屏（0）：镜片里的那一勺，接着开场
    fade(1 - E.io(S.B(1, 0.5)), () => {
      lens(CX, 1020, 230, () => honeyZoom(CX, 1020, 230, t, 'sleepy'));
      popAt(CX + 250, 1190, S.W(0, '芽孢', 0.4), () => chip('芽孢', CX + 250, 1190, CORE, 1, 46, '#FFFFFF'));
    });
    // ---- 上半屏（0）：实拍
    fade(photo, () => {
      card({ x: 110, y: 260, w: 860, h: 560 }, { bg: '#FFFFFF', rad: 30 });
      const r = img('botmicro', { x: 150, y: 290, w: 780, h: 500 }, { fit: 'contain', rad: 20 });
      chip('实拍 · 显微镜下的肉毒杆菌', CX, 300, COL.ink, 1, 32, COL.bg);
      if (r) {
        // 指一粒椭圆的芽孢（原图约 0.62, 0.33 处一颗空心的小椭圆）
        const px = r.x + r.w * 0.585, py = r.y + r.h * 0.36, k = S.W(0, '芽孢', 0.4);
        popAt(px, py, k, () => { noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(px, py, 34, 0, Math.PI * 2); ctx.stroke(); line(px + 30, py + 30, px + 110, py + 120, RED, 7, 1); }); chip('芽孢', px + 150, py + 150, RED, 1, 36, '#FFFFFF'); });
        credit('botmicro', 960, 812);
      }
    });
    // ---- 1、2：一粒芽孢，画大
    const big = E.io(S.B(1, 0.6, 0.3));
    fade(big, () => {
      const y = 780, bob = Math.sin(t * 1.4) * 8;
      // 2：一锅滚开的水
      fade(boil, () => {
        const py = 900;
        fillR({ x: 170, y: py - 40, w: 740, h: 60 }, METAL_D, 26);
        fillR({ x: 200, y: py - 20, w: 680, h: 360 }, METAL, 50);
        fillR({ x: 230, y: py + 10, w: 620, h: 300 }, WATER, 40);
        fillR({ x: 110, y: py + 40, w: 110, h: 44 }, METAL_D, 20); fillR({ x: 860, y: py + 40, w: 110, h: 44 }, METAL_D, 20);
        noArt(() => { for (let i = 0; i < 9; i++) { const ph = ((t * 0.9 + i * 0.37) % 1), bx = 270 + i * 68, by = py + 40 - ph * 520; ctx.save(); ctx.globalAlpha *= 0.55 * (1 - ph); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(bx + Math.sin(t * 3 + i) * 10, by, 14 + i % 3 * 5, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } });
        // 一只钟，指针一圈圈地转
        const cx0 = 200, cy0 = 470, ang = S.u * 3.2;
        ctx.fillStyle = '#FFFFFF'; ell(cx0, cy0, 92, 92);
        noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cx0, cy0, 92, 0, Math.PI * 2); ctx.stroke(); line(cx0, cy0, cx0 + Math.sin(ang) * 66, cy0 - Math.cos(ang) * 66, COL.ink, 9, 1); line(cx0, cy0, cx0 + Math.sin(ang / 12) * 44, cy0 - Math.cos(ang / 12) * 44, COL.ink, 12, 1); });
        popAt(cx0, cy0 + 150, S.W(2, '几个小时', 0.4), () => chip('几个小时', cx0, cy0 + 150, COL.ink, 1, 40, COL.bg));
        popAt(880, 470, S.W(2, '开水', 0.4), () => { ctx.fillStyle = RED; ell(880, 470, 95, 95); txt('100℃', 880, 492, { size: 52, weight: 900, color: '#FFFFFF', align: 'center', fam: F.disp }); });
        
      });
      const sy = lerp(780, 1010, boil), sr = lerp(250, 150, boil);
      spore(CX, sy + bob, sr, { mood: boil > 0.5 ? (S.W(2, '杀不死', 0.3) > 0.5 ? 'smug' : 'sleepy') : 'sleepy', look: [0, -0.3], rot: -0.08 });
      if (boil > 0) noArt(() => { ctx.save(); ctx.globalAlpha *= 0.4 * boil; ctx.fillStyle = WATER; fillR({ x: 230, y: 1040, w: 620, h: 170 }, WATER, 40); ctx.restore(); });
      if (!S.cover) emote('zzz', CX + 230, y - 200, boil > 0.5 ? 0 : S.B(1, 0.5, 0.8), { size: 90 });
      popAt(CX, 700, S.W(2, '杀不死', 0.4) * boil, () => chip('可能还活着', CX, 700, COL.hot, 1, 52));
      // 1 的标签：硬壳、休眠的细菌、蜂蜜里醒不过来
      fade(1 - boil, () => {
        popAt(CX - 260, y - 230, S.W(1, '硬壳', 0.4), () => { noArt(() => line(CX - 200, y - 190, CX - 170, y - 140, COL.ink, 6, 0.9)); chip('硬壳', CX - 260, y - 230, SHELL_D, 1, 44, COL.ink); });
        popAt(CX + 240, y + 250, S.W(1, '休眠', 0.4), () => chip('休眠的细菌', CX + 200, y + 250, CORE, 1, 44, '#FFFFFF'));
        popAt(CX, 1200, S.W(1, '醒不过来', 0.4), () => { fillR({ x: 150, y: 1120, w: 780, h: 160 }, HONEY, 50); txt('蜂蜜里：太干、太甜', CX, 1190, { size: 46, weight: 900, color: COL.ink, align: 'center' }); txt('醒不过来，也不产毒', CX, 1250, { size: 38, weight: 800, color: COL.ink, align: 'center' }); });
      });
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim, alpha: big });
  };

  // ======================================================================================= gut：两个肚子
  // 0 你：菌群满员，芽孢没处落脚，跟着大便排走  1 宝宝：菌群还没长成，到处是空地  2 发芽、繁殖、产毒  3 毒素挡住乙酰胆碱，肌肉使不上劲：婴儿肉毒中毒
  const R1 = mulberry(611), CROWD = [], FEW = [];
  for (let i = 0; i < 44; i++) { const col = i % 11, row = Math.floor(i / 11); CROWD.push([140 + col * 80 + (R1() - 0.5) * 30, -86 + row * 58 + (R1() - 0.5) * 18, 24 + R1() * 8, Math.floor(R1() * 5), R1() * 6.3, R1() < 0.4]); }
  [[180, -50], [300, 70], [820, -60], [900, 50], [700, 80], [240, 10]].forEach(([x, y], i) => FEW.push([x, y, 26 + (i % 3) * 3, i % 5, i * 1.3, i % 2 === 0]));
  const microbe = (x, y, r, c, a, isRod) => { if (isRod) rod(x, y, r * 2.4, a, BUGC[c]); else { ctx.fillStyle = BUGC[c]; ell(x, y, r, r); } };
  function tube(cy, alpha = 1) {
    fade(alpha, () => {
      fillR({ x: 80, y: cy - 175, w: 920, h: 350 }, GUT, 175);
      fillR({ x: 110, y: cy - 145, w: 860, h: 290 }, GUT_IN, 145);
    });
  }
  HERO.gut = S => {
    const t = S.t, syn = E.io(S.B(3, 0.6));
    const AY = 500, BY = 1040;
    fade(1 - syn, () => {
      const focA = 1 - 0.55 * E.io(S.B(1, 0.5)), focB = 0.45 + 0.55 * E.io(S.B(1, 0.5));
      // ---- 上：你
      fade(focA, () => {
        tube(AY);
        CROWD.forEach(([x, y, r, c, a, isRod], i) => microbe(x + Math.sin(t * 1.6 + i) * 4, AY + y + Math.cos(t * 1.3 + i) * 4, r, c, a, isRod));
        chip('你的肠道 · 菌群满员', 330, 300, COL.ink, 1, 36, COL.bg);
        // 芽孢从左边进来，左挤右挤，被推到出口，跟着大便出去
        const p = clamp((t - S.beat(0) - 0.4) / Math.max(1.5, S.cues[0].dur - 0.6)), sx = lerp(60, 1040, E.sm(p)), sy = AY + Math.sin(p * 18) * 40 * (1 - p);
        if (p < 1) spore(sx, sy, 70, { mood: p < 0.25 ? 'sleepy' : p < 0.7 ? 'dizzy' : 'sad', look: [1, 0], rot: p * 4 });
        fade(E.out(S.W(0, '排走', 0.4)), () => { ctx.fillStyle = POO; ell(930, AY + 210, 70, 30); ell(930, AY + 186, 48, 22); });
        popAt(760, AY + 230, S.W(0, '没处落脚', 0.4), () => chip('没处落脚', 720, AY + 230, COL.hot, 1, 38));
      });
      // ---- 下：宝宝
      fade(focB, () => {
        tube(BY);
        FEW.forEach(([x, y, r, c, a, isRod], i) => microbe(x + Math.sin(t * 1.6 + i) * 4, BY + y + Math.cos(t * 1.3 + i) * 4, r, c, a, isRod));
        chip('宝宝的肠道 · 不满一岁', 360, 840, COL.ink, 1, 36, COL.bg);
        // 空地：虚线圈出几块
        fade(E.out(S.W(1, '空地', 0.5)) * (1 - E.io(S.B(2, 0.5))), () => noArt(() => {
          ctx.setLineDash([16, 14]); ctx.strokeStyle = OKC; ctx.lineWidth = 7; [[470, BY - 30, 120, 80], [640, BY + 10, 90, 70]].forEach(([x, y, rx, ry]) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); }); ctx.setLineDash([]);
        }));
        popAt(560, BY + 210, S.W(1, '空地', 0.4) * (1 - E.io(S.B(2, 0.4))), () => chip('到处是空地', 560, BY + 210, OKC, 1, 40, '#FFFFFF'));
        // 芽孢进来、停在空地上；2 时壳裂开，发芽、一分二、二分四，冒出毒素
        if (t >= S.beat(1)) {
          const inP = E.out(clamp((t - S.beat(1) - 0.3) / 1.4)), x0 = lerp(60, 520, inP), y0 = BY - 20;
          const opn = E.out(S.W(2, '发芽', 0.5)), gen = clamp((t - S.beat(2) - S.cues[2].dur * 0.35) / (S.cues[2].dur * 0.4)), n = gen <= 0 ? 0 : 1 << Math.min(3, 1 + Math.floor(gen * 3)), tox = S.W(2, '毒素', 0.6);
          if (n === 0) spore(x0, y0, 80, { mood: inP < 1 ? 'sleepy' : t > S.beat(1) + 2.0 ? 'surprised' : 'sleepy', look: [0, -0.3], open: opn });
          else {
            const pts = [[0, 0], [110, -60], [-120, 50], [170, 60], [-60, -90], [60, 95], [230, -10], [-200, -30]];
            for (let i = 0; i < n; i++) { const [dx, dy] = pts[i]; rod(x0 + dx, y0 + dy, 96, 0.4 + i * 0.7, CORE); }
            spore(x0, y0, 70, { mood: 'smug', look: [0.4, 0.2], open: 1 });
          }
          // 毒素：一颗颗深紫的小点往外飘
          if (tox > 0) noArt(() => { for (let i = 0; i < 14; i++) { const ph = (t * 0.5 + i * 0.137) % 1, a = i * 2.4; const x = x0 + Math.cos(a) * (60 + ph * 330), y = y0 + Math.sin(a) * (40 + ph * 120); ctx.save(); ctx.globalAlpha *= tox * (1 - ph) * 0.9; ctx.fillStyle = TOX; ell(x, y, 15, 15); ctx.restore(); } });
          popAt(820, BY + 210, tox, () => chip('肉毒毒素', 820, BY + 210, TOX, 1, 40, '#FFFFFF'));
          popAt(260, BY + 210, S.W(2, '繁殖', 0.4) * (1 - tox * 0), () => chip('发芽 · 繁殖', 280, BY + 210, CORE, 1, 40, '#FFFFFF'));
        }
      });
    });
    // ---- 3：神经和肌肉之间
    fade(syn, () => {
      const blockK = S.W(3, '挡住', 0.5), weak = E.io(S.W(3, '使不上劲', 0.8));
      // 神经末梢
      noArt(() => { ctx.strokeStyle = NERVE; ctx.lineWidth = 60; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(CX - 80, 240); ctx.quadraticCurveTo(CX - 20, 320, CX, 400); ctx.stroke(); });
      ctx.fillStyle = NERVE; ell(CX, 470, 220, 120);
      chip('神经末梢', 230, 360, NERVE, 1, 38, '#FFFFFF');
      // 里面的小泡：乙酰胆碱
      const ves = [[-120, -20], [-50, 30], [30, -30], [100, 20], [-10, 60], [150, -40], [-150, 40]];
      ves.forEach(([dx, dy]) => { ctx.fillStyle = ACH; ell(CX + dx, 470 + dy, 22, 22); });
      // 肌肉（条纹的长条）：有信号时缩短一点，没信号时松垮地瘫着
      const contract = (1 - blockK) * (0.5 + 0.5 * Math.sin(t * 5.2)) * 0.12;
      const mw = 880 * (1 - contract), my = 700 + weak * 20;
      fillR({ x: CX - mw / 2, y: my, w: mw, h: 170 }, MUSCLE, 80);
      noArt(() => { for (let i = 1; i < 12; i++) { const x = CX - mw / 2 + (mw / 12) * i; line(x, my + 24, x, my + 146, '#FFFFFF', 6, 0.35); } });
      chip('肌肉', 900, my + 220, MUSCLE, 1, 38, '#FFFFFF');
      // 正常时：小绿点一颗颗落到肌肉上；毒素一挡，就落不下去了
      noArt(() => { for (let i = 0; i < 6; i++) { const ph = (t * 1.1 + i / 6) % 1, x = CX - 150 + i * 60; ctx.save(); ctx.globalAlpha *= (1 - blockK) * (ph < 0.9 ? 1 : (1 - ph) * 10); ctx.fillStyle = ACH; ell(x, lerp(600, 700, ph), 16, 16); ctx.restore(); } });
      popAt(880, 420, S.W(3, '乙酰胆碱', 0.4), () => chip('乙酰胆碱', 880, 420, ACH, 1, 38, '#FFFFFF'));
      // 毒素贴在神经末梢底下
      [-140, -40, 60, 160].forEach((dx, i) => popAt(CX + dx, 590, clamp(blockK * 1.4 - i * 0.12), () => { ctx.fillStyle = TOX; ell(CX + dx, 590, 34, 26); mark(false, CX + dx, 590, 0.55); }));
      popAt(230, 600, blockK, () => chip('毒素', 200, 600, TOX, 1, 38, '#FFFFFF'));
      // 下面：宝宝抬起的胳膊慢慢垂下来
      const bx = 380, by = 1040;
      ctx.fillStyle = SKIN; fillR({ x: bx - 120, y: by + 70, w: 240, h: 200 }, '#FFD9E8', 90);
      at(bx + 110, by + 110, lerp(-1.1, 0.5, weak), 1, () => { ctx.fillStyle = SKIN; ell(70, 0, 90, 34); ell(160, 0, 34, 34); });
      baby(bx, by - 20, 88, weak > 0.5 ? 'sleepy' : 'happy', { tilt: weak * 0.35, look: [0.5, 0] });
      popAt(760, 1100, S.W(3, "婴儿肉毒中毒", 0.4), () => chip("婴儿肉毒中毒", 770, 1100, RED, 1, 48, '#FFFFFF'));
      txt('示意', 100, 1300, { size: 28, color: COL.dim });
    });
  };

  // ======================================================================================= signs：先看这几样
  // 0 最早常是便秘，接着吃奶没劲、哭声变小、头撑不住：马上去医院，说清吃过蜂蜜  1 可很多人冲蜂蜜水，就是为了通便（反转）  2 少见、早治多数完全恢复；满一岁菌群长成，就能吃
  HERO.signs = S => {
    const t = S.t, s1 = E.io(S.B(1, 0.6)), s2 = E.io(S.B(2, 0.6));
    // ---- 0：四样，加一句马上就医
    fade(1 - s1, () => {
      const rows = [['便秘', '便秘'], ['吃奶没劲', '吃奶'], ['哭声变小', '哭声'], ['头撑不住', '头撑']];
      rows.forEach(([lab, w], i) => {
        const y = 270 + i * 190, k = S.W(0, w, 0.4);
        popAt(CX, y + 85, k, () => {
          card({ x: 120, y, w: 840, h: 172 }, { bg: i === 0 ? '#FFE1D6' : COL.panel, rad: 40 });
          const iy = y + 88;
          if (i === 0) { fillR({ x: 200, y: y + 22, w: 150, h: 130 }, '#FFFFFF', 18); fillR({ x: 200, y: y + 22, w: 150, h: 36 }, RED, 18); txt('✕✕', 275, y + 132, { size: 56, weight: 900, color: RED, align: 'center' }); }
          if (i === 1) { baby(260, iy, 76, 'sleepy', { look: [0.6, 0.3] }); at(360, iy + 30, -0.5, 1, () => { fillR({ x: -26, y: -60, w: 52, h: 104 }, BOTTLE, 20); fillR({ x: -26, y: -16, w: 52, h: 60 }, '#FFFFFF', 16); ctx.fillStyle = '#F2C29B'; ell(0, -76, 16, 20); }); }
          if (i === 2) { baby(260, iy, 76, 'sad', { look: [0, 0.2] }); noArt(() => { [0, 1].forEach(j => { ctx.save(); ctx.globalAlpha *= 0.6 - j * 0.3; ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(352, iy + 6, 26 + j * 24, -0.6, 0.6); ctx.stroke(); ctx.restore(); }); }); }
          if (i === 3) { fillR({ x: 210, y: iy + 34, w: 110, h: 56 }, '#FFD9E8', 28); baby(250, iy + 4, 76, 'sleepy', { tilt: -0.55 + Math.sin(t * 2) * 0.05, look: [-0.5, 0.5] }); }
          txt(lab, 680, y + 108, { size: 60, weight: 900, color: COL.ink, align: 'center' });
          if (i === 0) chip('常常最早', 870, y + 30, RED, 1, 30, '#FFFFFF');
        });
      });
      popAt(CX, 1110, S.W(0, '马上', 0.4), () => {
        fillR({ x: 120, y: 1040, w: 840, h: 150 }, RED, 60);
        fillR({ x: 170, y: 1077, w: 76, h: 76 }, '#FFFFFF', 16); fillR({ x: 197, y: 1089, w: 22, h: 52 }, RED, 4); fillR({ x: 182, y: 1104, w: 52, h: 22 }, RED, 4);
        txt('马上去医院', 590, 1137, { size: 64, weight: 900, color: '#FFFFFF', align: 'center' });
      });
      popAt(CX, 1255, S.W(0, '吃过蜂蜜', 0.4), () => chip('告诉医生：吃过蜂蜜', CX, 1255, COL.ink, 1, 40, COL.bg));
    });
    // ---- 1：反转——冲蜂蜜水，就是为了通便
    fade(s1 * (1 - s2), () => {
      const flip = S.W(1, '通便', 0.4);
      bottle(330, 1000, 300, 520, 1);
      popAt(330, 330, S.W(1, '冲蜂蜜水', 0.4), () => chip('冲蜂蜜水', 330, 330, HONEY, 1, 48, COL.ink));
      popAt(760, 640, S.B(1, 0.4, 0.3), () => {
        card({ x: 600, y: 420, w: 330, h: 420 }, { bg: '#FFE1D6', rad: 36 });
        txt('便秘', 765, 560, { size: 80, weight: 900, color: RED, align: 'center' });
        txt('最早的样子', 765, 650, { size: 40, weight: 800, color: COL.ink, align: 'center' });
        if (!S.cover) emote('bang', 900, 440, 1, { size: 100 });
      });
      noArt(() => arrow(520, 600, 590, 620, COL.ink, 10, S.B(1, 0.4, 0.3), 26));
      popAt(CX, 1150, S.B(1, 0.4, 1.2), () => { fillR({ x: 140, y: 1060, w: 800, h: 180 }, HONEY, 60); txt('想通便 · 却可能正是信号', CX, 1170, { size: 52, weight: 900, color: COL.ink, align: 'center' }); });
      popAt(330, 680, flip, () => mark(false, 330, 680, 2.4));
    });
    // ---- 2：少见、能恢复；满一岁就能吃
    fade(s2, () => {
      popAt(CX, 480, S.B(2, 0.5, 0.2), () => {
        card({ x: 120, y: 290, w: 840, h: 380 }, { bg: COL.panel, rad: 44 });
        baby(300, 470, 120, 'joy', { look: [0.5, -0.2] });
        mark(true, 450, 360, 1.4);
        txt('少见', 690, 430, { size: 64, weight: 900, color: COL.ink, align: 'center' });
        txt('早治 · 多数完全恢复', 690, 520, { size: 40, weight: 800, color: OKC, align: 'center' });
      });
      popAt(CX, 1000, S.W(2, '满一岁', 0.4), () => {
        cake(360, 1180, 0.95);
        jar(760, 1230, 260, 300, 0);
        spoon(700, 870, -0.3, 0.7, 1);
      });
      popAt(CX, 760, S.W(2, '就能吃了', 0.4), () => chip('满一岁 · 菌群长成 · 能吃了', CX, 760, OKC, 1, 40, '#FFFFFF'));
    });
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一大勺正往下淌的蜂蜜，悬在开着口的奶瓶上；勺里那一团蜂蜜有一张憨憨的脸。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#3FBF8A', '#0F4D3A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (S.layout) {      // 版式封面给的框小：只画蜂蜜罐（有脸），插着一把勺子
      at(60, -230, -0.5, 1.1, () => spoon(0, 0, 0, 1, 1));
      jar(0, 380, 560, 640, 0);
      face(0, -90, 110, 'surprised', { look: [-0.5, -0.4], seed: 2 });
      ctx.restore(); return;
    }
    bottle(220, 400, 300, 520, 0.6);
    jar(-250, 400, 330, 400, 0);
    face(-250, 110, 80, 'surprised', { look: [0.8, -0.4], seed: 2 });
    spoon(130, -230, 0.2, 1.4, 1);
    noArt(() => { ctx.strokeStyle = HONEY; ctx.lineWidth = 18; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(80, -190); ctx.lineTo(90, 60); ctx.stroke(); ctx.fillStyle = HONEY; ell(90, 80, 26, 34); });
    emote('bang', 380, -300, 1, { size: 170, color: '#FFE23D' });
    ctx.restore();
  };
})();
