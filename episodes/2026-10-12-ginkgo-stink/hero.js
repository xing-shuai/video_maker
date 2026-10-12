'use strict';
// 银杏果为什么这么臭 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 storybook + 画风 crayon（东西画大、画圆）。
// 角色：一颗银杏种子“小白果”——裹着一件臭烘烘的黄外套，想被谁带到远处去发芽。比方：那层臭皮像一份外卖，味道是招牌。
//   peel ：实拍 + 切开三层 → 臭的只有黄皮，里面是丁酸（揭晓）→ 皮一破钻进鼻子 → 别用手捡 → 白果别生吃 → 它不是果子（反转）→ 是种子
//   why  ：一种说法：味儿招动物来吃 → 皮被吃掉、种子去了远处；可在城里只招来鞋底
// moment：人行道上，一只鞋落下来踩破一颗小黄果，臭味冲上来（开场）；结尾回到同一个画面。cover：封面海报。
(() => {
  const CX = W / 2, COAT = '#F2B632', COAT2 = '#D9952A', SHELL = '#FFF6DC', KERN = '#CFE08A', STINK = '#8BA83A', LEAFY = '#F6D34A', LEAFG = '#8CC25A',
    SKY = '#5CB8E6', BRICK = '#D9774A', BRICK2 = '#B85A34', SHOE = '#E8553D', JEANS = '#3D6FB6', SKIN = '#F2C29B', FUR = '#A9744A', FUR2 = '#F3E2C8', STALK = '#8A6B2E';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, sx, sy, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sx || 1, sy || sx || 1); fn(); ctx.restore(); };

  // ---------- 银杏叶：一把小扇子，原点在叶柄根部，叶尖朝上 ----------
  function leaf(x, y, s, rot, col) {
    at(x, y, rot, s, s, () => {
      fillR({ x: -5, y: -60, w: 10, h: 64 }, STALK, 4);
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, -50);
      ctx.bezierCurveTo(-60, -70, -110, -120, -100, -170); ctx.quadraticCurveTo(-50, -200, -8, -168); ctx.lineTo(0, -130); ctx.lineTo(8, -168);
      ctx.quadraticCurveTo(50, -200, 100, -170); ctx.bezierCurveTo(110, -120, 60, -70, 0, -50); ctx.closePath(); ctx.fill();
    });
  }
  // ---------- 角色：小白果。r 是黄外套的半径，open 0..1 是外套掀开多少（露出白硬壳和果仁），coat 0..1 是外套还剩多少 ----------
  function seed(x, y, r, mood, o = {}) {
    const open = o.open || 0, coat = o.coat ?? 1;
    ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1);
    if (coat > 0.02) {
      const rc = r * (0.6 + 0.4 * coat);
      if (!o.noStalk) { ctx.save(); ctx.rotate(-0.25); fillR({ x: -r * 0.05, y: -rc * 1.45, w: r * 0.1, h: rc * 0.55 }, STALK, r * 0.04); ctx.restore(); }
      ctx.fillStyle = COAT; ell(0, 0, rc, rc * 0.96);
      ctx.save(); ctx.globalAlpha *= 0.4; ctx.fillStyle = '#FFFFFF'; ell(-rc * 0.42, -rc * 0.5, rc * 0.2, rc * 0.12); ctx.restore();
    }
    if (open > 0.02 || coat < 0.98) {
      const k = Math.max(open, 1 - coat);
      ctx.fillStyle = SHELL; ell(0, r * 0.02, r * 0.6 * k, r * 0.7 * k);
      if (!o.noKern) { ctx.fillStyle = KERN; ell(0, r * 0.04, r * 0.44 * k, r * 0.54 * k); }
    }
    ctx.restore();
    if (mood) face(x, y + r * 0.04 * (o.sy || 1), o.fr || Math.max(52, r * (open > 0.5 || coat < 0.5 ? 0.36 : 0.46)), mood, { look: o.look, talk: o.talk, seed: 7 });
  }
  // ---------- 臭味：一股往上飘的弯线，t 决定扭动，len 是长度 ----------
  function whiff(x, y, len, a, ph = 0, lw = 14) {
    fade(a, () => {
      ctx.strokeStyle = STINK; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y);
      const n = 3, w = len * 0.16, s = Math.sin(G.t * 3 + ph) * 0.35;
      for (let i = 0; i < n; i++) { const y0 = y - len * i / n, y1 = y - len * (i + 1) / n, d = (i % 2 ? -1 : 1) * w * (1 + s); ctx.quadraticCurveTo(x + d * 2, (y0 + y1) / 2, x, y1); }
      ctx.stroke();
    });
  }
  const whiffs = (x, y, len, a, gap = 90) => { for (let i = -1; i <= 1; i++) whiff(x + i * gap, y - (i ? 0 : len * 0.18), len * (i ? 0.8 : 1), a, i * 2); };
  // ---------- 一只鞋（侧面，鞋尖朝左），原点在鞋底中点；leg 画一截裤腿往上 ----------
  function shoe(x, y, s, rot = 0, leg = 1) {
    at(x, y, rot, s, s, () => {
      if (leg) fillR({ x: 40, y: -1500, w: 220, h: 1200 }, JEANS, 0);
      ctx.fillStyle = SHOE; ctx.beginPath(); ctx.moveTo(-290, -46); ctx.quadraticCurveTo(-304, -150, -180, -172); ctx.lineTo(-40, -236); ctx.lineTo(40, -340); ctx.lineTo(262, -340); ctx.lineTo(292, -46); ctx.closePath(); ctx.fill();
      fillR({ x: -306, y: -56, w: 612, h: 62 }, '#FFFFFF', 28);
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 16; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-70 + i * 44, -206 - i * 40); ctx.lineTo(10 + i * 44, -170 - i * 40); ctx.stroke(); }
    });
  }
  // ---------- 一只鼻子（正面） ----------
  function nose(x, y, s, wr = 0) {
    at(x, y, 0, s, s, () => {
      ctx.fillStyle = SKIN; ell(0, -60, 62, 120); ell(-62, 36, 50, 46); ell(62, 36, 50, 46); ell(0, 30, 80, 62);
      ctx.fillStyle = '#B5765A'; ell(-40, 52, 20, 14 - wr * 5); ell(40, 52, 20, 14 - wr * 5);
    });
  }
  // ---------- 一只来吃的小动物（示意：圆滚滚的小兽，头朝左） ----------
  function critter(x, y, s, bob = 0, chew = 0) {
    at(x, y + Math.sin(bob) * 8, 0, s, s, () => {
      ctx.fillStyle = FUR; ctx.beginPath(); ctx.ellipse(210, -70, 110, 40, -0.5, 0, 7); ctx.fill();                 // 尾巴
      ell(60, -90, 170, 110);                                                                                        // 身子
      fillR({ x: -40, y: -20, w: 50, h: 70 }, FUR, 20); fillR({ x: 110, y: -20, w: 50, h: 70 }, FUR, 20);              // 腿
      ell(-110, -130, 100, 86);                                                                                      // 头
      tri(-170, -190, -150, -260, -100, -205); tri(-80, -210, -50, -270, -20, -190);                                 // 耳朵
      ctx.fillStyle = FUR2; ell(-170, -105 + chew * 8, 60, 40);                                                       // 嘴
      ctx.fillStyle = COL.ink; ell(-222, -118, 16, 13); ell(-118, -150, 13, 15);                                      // 鼻头、眼睛
    });
  }

  // ======================================================================================= peel：臭在哪一层
  // 0 实拍 + 切开三层  1 臭的只有黄皮：丁酸（揭晓）  2 皮一破，钻进鼻子  3 别用手捡：可能过敏  4 白果生吃多吃可能中毒  5 它不是果子（反转）  6 是一颗种子
  HERO.peel = S => {
    const k0 = E.out(S.B(0, 0.5)), open = E.io(S.F(0, 0.08, 0.7)), up = E.io(S.B(1, 0.7)), hl = S.B(1, 0.4), k2 = S.B(2, 0.4), k3 = E.out(S.B(3, 0.5)), k4 = S.B(4, 0.4), k5 = S.B(5, 0.3), k6 = E.io(S.B(6, 0.5));
    const squash = Math.sin(clamp(S.B(2, 0.5)) * Math.PI), jump = Math.sin(clamp(S.B(5, 0.5)) * Math.PI);
    const r = lerp(230, 270, up), bx = CX, by = lerp(1040, 770, up) - jump * 40 + Math.sin(S.t * 2.2) * 5;
    fade(k0, () => {
      // ---- 0：实拍，占上半屏
      fade(1 - up, () => {
        const ph = { x: 110, y: 268, w: 860, h: 470 };
        img('seed', ph, { fit: 'cover', rad: 28, focus: [0.5, 0.72], zoom: 1.25 + 0.08 * S.B(0, 4) }); credit('seed', ph.x + ph.w - 14, ph.y + ph.h - 14, { size: 16 });
        chip('银杏的“果” · 实拍', ph.x + 210, ph.y + 52, COL.ink, 1, 34, COL.bg);
      });
      // ---- 臭味分子：黄皮里的小绿点（揭晓时冒出来）
      const mood = k6 > 0.5 ? 'happy' : k5 > 0.3 ? 'surprised' : k4 > 0.5 ? 'scared' : k3 > 0.5 ? 'angry' : k2 > 0.3 ? 'joy' : hl > 0.5 ? 'smug' : open > 0.5 ? 'neutral' : 'happy';
      seed(bx, by, r, mood, { open, sx: 1 + squash * 0.1, sy: 1 - squash * 0.12, look: k3 > 0.5 && k5 < 0.3 ? [-0.5, 0.8] : hl > 0.5 && k2 < 0.3 ? [0, -0.6] : null });
      fade(hl * (1 - k5 * 0.7), () => {
        for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3 + Math.sin(S.t * 1.5 + i) * 0.08, rr0 = r * (0.8 + 0.06 * Math.sin(S.t * 2 + i * 2)); ctx.fillStyle = STINK; ell(bx + Math.cos(a) * rr0, by + Math.sin(a) * rr0 * 0.96, 22, 22); }
      });
      // 揭晓：圈出黄皮
      fade(hl * (1 - k2), () => { ctx.strokeStyle = COL.hot; ctx.lineWidth = 16; ctx.setLineDash([36, 22]); ctx.lineDashOffset = -S.t * 40; ctx.beginPath(); ctx.arc(bx, by, r + 22, 0, 7); ctx.stroke(); ctx.setLineDash([]); });
      // 三层的标签（讲到哪层弹哪个）
      const lab = (s, k, lx, ly, tx, ty, bg, fg, a) => popAt(lx, ly, k, () => fade(a, () => { line(lx, ly, tx, ty, COL.ink, 7); chip(s, lx, ly, bg, 1, 40, fg); }));
      const dimL = 1 - k2;
      lab('软黄皮', S.W(0, '软黄皮', 0.35), bx - r - 30, by - r * 0.9, bx - r * 0.62, by - r * 0.6, COAT, COL.ink, dimL);
      lab('白硬壳', S.W(0, '白硬壳', 0.35), bx + r + 20, by - r * 0.95, bx + r * 0.4, by - r * 0.5, COL.panel, COL.ink, dimL * (1 - hl));
      lab('白果仁', S.W(0, '白果仁', 0.35), bx + r + 20, by + r * 0.95, bx + r * 0.22, by + r * 0.42, KERN, COL.ink, dimL * (1 - hl));
      // ---- 1：丁酸 = 馊黄油、呕吐物的味儿
      fade(1 - k2, () => {
        popAt(bx - 150, by - r - 100, S.W(1, '丁酸', 0.35), () => chip('丁酸', bx - 150, by - r - 100, STINK, 1, 60, '#FFFFFF'));
        [['🧈', '馊黄油', 300, '馊黄油'], ['🤮', '呕吐物', 780, '呕吐物']].forEach(([e, s, x, w]) => popAt(x, 1200, S.W(1, w, 0.35), () => { card({ x: x - 170, y: 1110, w: 340, h: 180 }, {}); emoji(e, x - 90, 1200, 96); txt(s, x + 60, 1216, { size: 44, weight: 800, color: COL.ink, align: 'center' }); }));
        popAt(CX, 1200, S.W(1, '这个味儿', 0.35), () => { ctx.fillStyle = STINK; ell(CX, 1200, 50, 50); txt('=', CX, 1222, { size: 64, weight: 900, color: '#FFFFFF', align: 'center' }); });
      });
      if (!S.cover) bubble('我的*招牌*味儿', bx + 190, by - r * 0.78, { k: E.out(S.F(1, 0.6, 0.4)) * (1 - S.F(1, 0.95, 0.2)), side: 1, size: 44 });
      // ---- 2：皮一破，臭味飘上去，钻进鼻子
      fade(k2 * (1 - k3), () => {
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 12; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(bx - r * 0.2, by - r * 0.98); ctx.lineTo(bx - r * 0.34, by - r * 0.8); ctx.lineTo(bx - r * 0.14, by - r * 0.74); ctx.lineTo(bx - r * 0.3, by - r * 0.6); ctx.stroke();
        const fly = E.out(S.F(2, 0.25, 1.2));
        for (let i = 0; i < 3; i++) { const f = clamp(fly * 1.3 - i * 0.15); whiff(lerp(bx - r * 0.25, 700 + i * 60, f), lerp(by - r * 0.9, 560, f), 130, Math.sin(clamp(f) * Math.PI) * 0.95 + (f >= 1 ? 0 : 0), i * 2); }
        nose(760, 400, 1.15, fly); emote('sweat', 900, 300, S.F(2, 0.6, 0.4), { size: 90 });
        whiffs(760, 560, 110, fly, 70);
      });
      // ---- 3、4：别用手捡 / 白果别生吃
      fade(k3 * (1 - k5), () => {
        const reach = E.out(S.B(3, 0.6)) - 0.25 * E.io(S.F(3, 0.5, 0.5));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
        at(lerp(60, 250, reach), lerp(1700, 1330, reach), 0.42, 1, 1, () => { fillR({ x: -78, y: -30, w: 156, h: 520 }, JEANS, 30); fit({ x: -160, y: -460, w: 320, h: 480 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: JEANS }), 'bottom'); });
        ctx.restore();
        popAt(300, 1130, S.F(3, 0.3, 0.35), () => { ctx.strokeStyle = COL.hot; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(300, 1130, 130, 0, 7); ctx.stroke(); line(208, 1038, 392, 1222, COL.hot, 26); });
        popAt(CX, 330, S.W(3, '沾手', 0.35), () => chip('黄皮沾手 · 可能过敏', CX, 330, COAT, 1, 46, COL.ink));
        fade(k4, () => { ctx.strokeStyle = COL.hot; ctx.lineWidth = 14; ctx.beginPath(); ctx.ellipse(bx, by + r * 0.04, r * 0.5, r * 0.6, 0, 0, 7); ctx.stroke(); });
        popAt(CX, 430, S.W(4, '中毒', 0.35), () => chip('白果生吃多吃 · 可能中毒', CX, 430, COL.hot, 1, 44, '#FFFFFF'));
        if (!S.cover) emote('anger', bx + r * 0.75, by - r * 0.8, k3 * (1 - k4), { size: 90 });
      });
      // ---- 5、6：它不是果子，是种子
      fade(k5, () => {
        popAt(lerp(CX, 300, k6), 350, S.F(5, 0.3, 0.3), () => { txt('果子', lerp(CX, 300, k6), 392, { size: lerp(150, 100, k6), weight: 900, color: COL.ink, align: 'center' }); const w = lerp(190, 130, k6), x = lerp(CX, 300, k6); line(x - w, 400, x + w, 310, COL.hot, 22); });
        if (!S.cover) emote('bang', bx + r * 0.8, by - r * 0.85, k5 * (1 - k6), { size: 110 });
        fade(k6, () => { arrow(450, 350, 590, 350, COL.ink, 12, 1, 30); popAt(780, 350, S.W(6, '这是', 0.35), () => chip('种子', 780, 350, COL.mint, 1, 100, COL.ink)); });
        popAt(CX, 1200, S.W(6, '裹着', 0.35), () => chip('黄皮 = 它的种皮', CX, 1200, COAT, 1, 50, COL.ink));
      });
    });
  };

  // ======================================================================================= why：臭给谁闻
  // 0 还没定论；一种说法：这味儿像外卖的香味，招动物来吃   1 皮被吃掉，种子去了远处；可在城里，只招来鞋底
  HERO.why = S => {
    const k0 = E.out(S.B(0, 0.5)), come = E.io(S.W(0, '外卖', 1.6)), eat = E.io(S.B(1, 0.9)), carry = E.io(S.F(1, 0.22, 1.1)), drop = E.out(S.W(1, '远处', 0.5)), city = S.W(1, '城里', 0.3), stomp = E.in(S.W(1, '鞋底', 0.35));
    fade(k0, () => {
      // 两块地：上面是树下，下面是远处
      fillR({ x: 70, y: 800, w: 940, h: 46 }, LEAFG, 23); fade(S.B(1, 0.5), () => fillR({ x: 70, y: 1240, w: 940, h: 46 }, LEAFG, 23));
      fade(1 - S.B(1, 0.4), () => popAt(CX, 1090, S.W(0, '外卖', 0.35), () => { card({ x: 130, y: 960, w: 820, h: 280 }, {}); emoji('🥡', 330, 1120, 150); whiffs(330, 1030, 60, 0.9, 50); txt('≈', CX, 1140, { size: 110, weight: 900, color: COL.ink, align: 'center' }); seed(760, 1120, 86, null, {}); whiffs(760, 1010, 60, 0.9, 50); }));
      leaf(150, 800, 0.8, -0.3, LEAFY); leaf(900, 804, 0.7, 0.4, LEAFY);
      popAt(640, 300, S.W(0, '定论', 0.35) * (1 - city), () => chip('还没定论 · 一种说法', 640, 300, COL.ink, 1, 44, COL.bg));
      // 小白果：坐在树下散味儿
      const sx = 290, sy = 640, r = 160;
      fade(1 - carry, () => {
        whiffs(sx, sy - r - 20, 130, (1 - eat) * 0.95, 100);
        for (let i = 0; i < 4; i++) { const f = (S.t * 0.5 + i / 4) % 1; whiff(lerp(sx + r, 900, f), sy - 20 + Math.sin(f * 9) * 30, 70, Math.sin(f * Math.PI) * (1 - eat) * clamp(S.F(0, 0.4, 0.5)), i * 2, 12); }
        seed(sx, sy, r, eat > 0.5 ? 'surprised' : come > 0.5 ? 'joy' : 'smug', { coat: 1 - eat, look: [0.9, 0] });
      });
      if (!S.cover) { emote('what', sx + 150, sy - 190, S.B(0, 0.4) * (1 - S.W(0, '一种说法', 0.3)), { size: 100 }); bubble('开饭啦', sx + 40, sy - r - 10, { k: E.out(S.W(0, '外卖', 0.4)) * (1 - S.B(1, 0.3)), side: 1, size: 46 }); }
      // 小动物：闻着味儿来，吃掉皮，带着种子走到远处
      const cxp = carry > 0 ? lerp(560, 1250, carry) : lerp(1300, 560, come), cyp = 800;
      fade(come, () => critter(cxp, cyp, 1.0, S.t * 9 * (come < 1 || carry > 0 ? 1 : 0), eat < 1 ? Math.sin(S.t * 16) * clamp(S.B(1, 0.2)) : 0));
      // 远处：种子落下，发芽
      fade(drop, () => {
        const gx = 620, gy = 1130, g = E.out(S.W(1, '远处', 1.2, 0));
        fade(clamp(drop * 3 - 2), () => { fillR({ x: gx - 8, y: gy - 85 - 60 * g, w: 16, h: 60 * g + 10 }, LEAFG, 8); leaf(gx, gy - 100 - 60 * g, 0.45 * g + 0.01, 0.2, LEAFG); });
        seed(gx, lerp(900, gy, drop), 130, city > 0.5 ? 'surprised' : 'joy', { coat: 0, noKern: true, fr: 60, look: city > 0.5 ? [-0.6, -0.9] : null });
        popAt(880, 1130, drop, () => chip('远处', 880, 1130, COL.mint, 1, 46, COL.ink));
      });
      // 城里：另一颗黄果，等来的是鞋底
      fade(city, () => {
        const px = 300, py = 700, sq = stomp;
        at(px, py + 100, 0, 1 + sq * 0.35, 1 - sq * 0.55, () => seed(0, -100, 110, null, {}));
        ctx.save(); ctx.beginPath(); ctx.rect(0, 240, W, 606); ctx.clip(); shoe(px + 150, lerp(180, py + 60, stomp), 0.8, -0.05); ctx.restore();
        whiffs(px - 150, py - 60, 110, clamp(S.W(1, '鞋底', 0.4, 0) * 1.2 - 0.3), 60);
      });
    });
  };

  // ======================================================================================= moment：人行道上一脚踩破小黄果
  // 开场（'open'）：0.35 秒起鞋落下来，0.85 秒踩中、小黄果被压扁，臭味冲上来；结尾（'close'）：同一个画面停在踩中之后。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, fall = close ? 1 : E.in(clamp((u - 0.3) / 0.55)), sq0 = close ? 1 : E.out(clamp((u - 0.82) / 0.2)), st = close ? 1 : E.out(clamp((u - 0.95) / 0.7)), lift = close ? 1 : E.io(clamp((u - 1.5) / 0.6)), sq = sq0 * (1 - 0.4 * lift), gy = 1040, bx = 400;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: -20, y: 150, w: W + 40, h: gy - 130 }, SKY, 0);
    // 远处一排银杏的树冠
    for (let i = 0; i < 4; i++) fillR({ x: 85 + i * 300, y: 380, w: 70, h: gy - 370 }, '#8A5A3A', 0);
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? LEAFY : '#F1C232'; ell(120 + i * 300, 330 + (i % 2) * 40, 230, 170); }
    fillR({ x: -20, y: gy, w: W + 40, h: 400 }, BRICK, 0);
    ctx.save(); ctx.globalAlpha *= 0.5; for (let i = 0; i < 5; i++) fillR({ x: -40 + i * 250 + 60, y: gy, w: 14, h: 320 }, BRICK2, 0); fillR({ x: -20, y: gy + 150, w: W + 40, h: 14 }, BRICK2, 0); ctx.restore();
    // 飘落的叶子、地上的叶子
    for (let i = 0; i < 5; i++) { const f = (S.t * 0.22 + h1(i * 3.3)) % 1; leaf(100 + i * 215 + Math.sin(f * 7 + i) * 50, lerp(200, gy + 20, f), 0.62, f * 5 + i, LEAFY); }
    leaf(880, gy + 230, 0.9, 1.1, LEAFY); leaf(150, gy + 250, 0.8, -1.2, LEAFY);
    // 被踩的小黄果：露在鞋尖外面的那半边，脸还在
    at(bx - sq * 90, gy, 0, 1 + sq * 0.3 + Math.sin(S.t * 5) * 0.02 * sq, 1 - sq * 0.45, () => seed(0, -215, 220, null, {}));
    fade(sq, () => { ctx.fillStyle = COAT2; ell(bx - 80, gy + 6, 360, 28); });
    face(bx - 60 - sq * 150, gy - 215 + sq * 96, 96, sq > 0.5 ? 'dizzy' : fall > 0.15 ? 'scared' : 'happy', { look: sq > 0.5 ? null : [0.6, -0.9], seed: 7 });
    shoe(bx + 330 + lift * 60, lerp(-80, gy - sq0 * 20 + (1 - sq0) * -60, fall) - lift * 230, 1.05, lerp(-0.22, -0.03, fall) + lift * 0.2);
    // 臭味冲上来
    whiffs(bx - 210, gy - 250 - lift * 60, (250 + lift * 90) * st + 1, st * 0.95, 110); whiffs(bx + 120, gy - 150, 200 * lift + 1, lift * 0.95, 90);
    if (!close) emote('bang', bx - 300, gy - 520, clamp((u - 0.9) / 0.25) * (1 - clamp((u - 2.6) / 0.4)), { size: 130 });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一颗一脸得意的小黄果，头顶冒着臭味。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * (S.layout ? 0.44 : 0.56), k = Math.min(b.w / 960, b.h / 820) * (S.layout ? 0.92 : 1);
    posterBg('#9B6BF2', '#3B1A8A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    seed(40, 60, 300, 'smug', { fr: 150, look: [0.5, -0.3] });
    leaf(150, -150, 1.9, 0.75, LEAFY); leaf(-330, 400, 1.6, -0.5, LEAFY);
    for (let i = -1; i <= 1; i++) { ctx.strokeStyle = STINK; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); const x = i * 130 - 190, y = -230 + Math.abs(i) * 40; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 60, y - 35, x, y - 70); ctx.quadraticCurveTo(x - 60, y - 105, x, y - 140); ctx.stroke(); }
    ctx.restore();
  };
})();
