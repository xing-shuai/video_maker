'use strict';
// 金属把手为什么比木门凉 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 pop + 画风 comic。
// 角色：你手上的一团热“小暖”（橙色小圆球）——只想待在你手上。比方：金属是喝奶茶的粗吸管，木头是细吸管。
//   touch：把手（实拍）和门板温度一样 → 皮肤量的是自己凉得多快 → 金属 = 粗吸管，热被吸走（揭晓）→ 木头 = 细吸管 → 钢传热快几百倍
//   flip ：粗吸管两头都通（反转）→ 很热的时候金属更烫（汗蒸房用木凳）→ 摸摸金属再摸木头 → 套层布 = 换成细吸管
// moment：木门上的金属把手，你的手从下面伸上去一握，凉得一缩（开场）；结尾回到同一个画面。cover：封面海报。
(() => {
  const CX = W / 2, WOOD = '#C98A4B', WOOD2 = '#9A622C', STEEL = '#D3D9E4', STEEL2 = '#8E98AB', SKINC = '#F6B890', COLD = '#8FC3F5', HOT = '#FF5B3A', HEAT = '#FF9A2E', ICE = '#2FA8FF', CLOTH = '#E8556D';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };

  // ---------- 角色：小暖 ----------
  function warm(x, y, r, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = HEAT; ell(0, 0, r, r * 0.95);
    ctx.fillStyle = '#FFD25A'; ctx.save(); ctx.globalAlpha *= 0.55; ell(-r * 0.35, -r * 0.45, r * 0.3, r * 0.2); ctx.restore();
    face(0, r * 0.05, r * 0.72, mood, { look: o.look, talk: o.talk, seed: 3 });
    ctx.restore();
  }
  // 一小份热：橙色小点
  const dot = (x, y, r = 20, c = HEAT) => { ctx.fillStyle = c; ell(x, y, r, r); };
  // 两块材料：金属在左，木头在右。hot 0..1 让它们发红
  const MB = { x: 90, y: 356, w: 410, h: 276 }, WB = { x: 580, y: 356, w: 410, h: 276 }, MX = 295, WX = 785, FY = 640;
  function blocks(hot = 0) {
    fillR(MB, mix(STEEL, '#FF8A6A', hot * 0.75), 28);
    ctx.save(); ctx.globalAlpha *= 0.5; fillR({ x: MB.x + 26, y: MB.y + 24, w: 46, h: MB.h - 48 }, '#FFFFFF', 20); ctx.restore();
    fillR(WB, mix(WOOD, '#E8603A', hot * 0.6), 28);
    ctx.save(); ctx.globalAlpha *= 0.45; [0.3, 0.62].forEach(f => fillR({ x: WB.x + 20, y: WB.y + WB.h * f, w: WB.w - 40, h: 12 }, WOOD2, 6)); ctx.restore();
  }
  // 吸管：材料里的一条通道，w 是粗细
  function straw(cx, w, a = 1) { fade(a, () => { fillR({ x: cx - w / 2, y: MB.y - 16, w, h: MB.h + 16 }, '#FFFFFF', Math.min(w / 2, 30)); ctx.save(); ctx.globalAlpha *= 0.5; fillR({ x: cx - w / 2 + w * 0.12, y: MB.y, w: w * 0.22, h: MB.h - 20 }, '#FFC9D6', 8); ctx.restore(); }); }
  // 手指：从下面顶上来，cold -1..1（1 冰蓝，-1 烫红）
  function finger(cx, cold = 0) {
    ctx.fillStyle = cold >= 0 ? mix(SKINC, COLD, cold) : mix(SKINC, HOT, -cold * 0.8);
    rr({ x: cx - 135, y: FY + 8, w: 270, h: 800 }, 135); ctx.fill();
    ctx.save(); ctx.globalAlpha *= 0.55; ctx.fillStyle = '#FFFFFF'; rr({ x: cx - 80, y: FY + 30, w: 160, h: 90 }, 45); ctx.fill(); ctx.restore();   // 指甲的反光
  }
  // 皮肤的“感觉表”：指针 v 0..1（0 没感觉，1 很冰），flip 时显示烫
  function dial(cx, cy, v, hot = false) {
    ctx.fillStyle = '#FFFFFF'; ell(cx, cy, 104, 104);
    ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 22;
    ctx.strokeStyle = '#C9CED8'; ctx.beginPath(); ctx.arc(cx, cy, 70, Math.PI * 1.15, Math.PI * 1.5); ctx.stroke();
    ctx.strokeStyle = hot ? HOT : ICE; ctx.beginPath(); ctx.arc(cx, cy, 70, Math.PI * 1.5, Math.PI * 1.85); ctx.stroke();
    const a = lerp(Math.PI * 1.17, Math.PI * 1.83, clamp(v)) + Math.sin(S_t * 9 + cx) * 0.03 * v;
    ctx.strokeStyle = '#1B1B22'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cx, cy + 14); ctx.lineTo(cx + Math.cos(a) * 74, cy + 14 + Math.sin(a) * 74); ctx.stroke(); ctx.restore();
    ctx.fillStyle = '#1B1B22'; ell(cx, cy + 14, 15, 15);
  }
  let S_t = 0;
  // 温度计：lvl 0..1
  function therm(x, y, h, lvl) {
    fillR({ x: x - 26, y, w: 52, h }, '#FFFFFF', 26); ctx.fillStyle = '#FFFFFF'; ell(x, y + h, 50, 50);
    ctx.fillStyle = ICE; ell(x, y + h, 34, 34); fillR({ x: x - 13, y: y + h - 20 - (h - 50) * lvl, w: 26, h: (h - 50) * lvl + 20 }, ICE, 13);
  }

  // ======================================================================================= touch：热被吸走了
  // 0 实拍；把手和门板温度一样  1 皮肤量的是自己凉得多快  2 金属 = 粗吸管，热被吸走  3 木头 = 细吸管  4 钢传热快几百倍
  HERO.touch = S => {
    S_t = S.t;
    const k0 = E.out(S.B(0, 0.5)), k1 = E.io(S.B(1, 0.6)), suck = E.io(S.B(2, 0.5, 0.15)), cold = E.io(S.B(2, 1.6, 0.4)), thin = E.out(S.B(3, 0.5)), num = S.F(4, 0.45, 0.35);
    // ---- 0：实拍 + 两支温度计
    fade(k0 * (1 - k1), () => {
      const r = { x: 110, y: 270, w: 860, h: 520 };
      img('handle', r, { fit: 'cover', rad: 28, focus: [0.5, 0.45], zoom: 1.02 + 0.06 * S.B(0, 4) }); credit('handle', r.x + r.w - 14, r.y + r.h - 14, { size: 16 });
      chip('金属把手 · 实拍', r.x + 190, r.y + 50, COL.ink, 1, 34, COL.bg);
      const lv = 0.3 + 0.12 * (1 - E.out(S.B(0, 1.2, 0.2)));
      therm(300, 880, 250, lv + 0.0); therm(780, 880, 250, 0.3 + 0.3 * (1 - E.out(S.B(0, 1.2, 0.2))));
      chip('把手', 300, 1250, STEEL, 1, 42, '#1B1B22'); chip('门板', 780, 1250, WOOD, 1, 42, '#1B1B22');
      popAt(CX, 1010, S.F(0, 0.62, 0.35), () => { fillR({ x: CX - 118, y: 950, w: 236, h: 120 }, COL.hot, 30); txt('一样', CX, 1034, { size: 72, weight: 900, color: '#FFFFFF', align: 'center' }); });
    });
    // ---- 1–4：两根手指各碰一块
    fade(k1, () => {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1325); ctx.clip();
      blocks(0);
      straw(MX, 170, suck); straw(WX, 30, thin);
      finger(MX, cold * 0.95); finger(WX, 0);
      // 右边手指里的热：安安稳稳
      for (let i = 0; i < 6; i++) dot(WX - 70 + (i % 3) * 70 + Math.sin(S.t * 2 + i) * 6, 800 + Math.floor(i / 3) * 90 + Math.cos(S.t * 1.6 + i * 2) * 6, 22);
      fade(thin, () => dot(WX, lerp(FY - 10, FY - 60, (S.t * 0.12) % 1), 12));
      // 左边：热顺着粗吸管往上跑
      fade(suck, () => { for (let i = 0; i < 7; i++) { const f = (S.t * 0.9 + i / 7) % 1; fade(Math.sin(f * Math.PI) * 1.4, () => dot(MX - 50 + (i % 3) * 50, lerp(FY + 130, MB.y - 30, f), 22)); } });
      // 小暖：在左手指尖里，被往上吸
      const wy = lerp(820, 705, suck) + Math.sin(S.t * (suck > 0.5 ? 16 : 3)) * (suck > 0.5 ? 7 : 4), r = 86;
      warm(MX, wy, r, num > 0.5 ? 'dizzy' : thin > 0.5 ? 'sad' : suck > 0.3 ? 'scared' : k1 > 0.6 ? 'happy' : 'neutral', { look: thin > 0.5 && num < 0.5 ? [0.9, 0] : suck > 0.3 ? [0, -0.9] : null, talk: suck > 0.3 && thin < 0.3 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 });
      // 感觉表
      dial(MX, 1120, cold); dial(WX, 1120, 0.06);
      ctx.restore();
      if (!S.cover) {
        emote('sweat', MX + 120, wy - 90, suck * (1 - thin), { size: 78 });
        bubble('别*吸*我！', MX + 70, wy - r - 6, { k: E.out(S.F(2, 0.22, 0.35)) * (1 - S.F(2, 0.7, 0.3)), side: 1, size: 44 });
      }
      popAt(CX, 296, S.F(1, 0.5, 0.35) * (1 - suck), () => chip('皮肤量的 · 自己凉得多快', CX, 296, COL.ink, 1, 38, COL.bg));
      popAt(MX, 296, suck * (1 - num), () => chip('金属 = 粗吸管', MX, 296, ICE, 1, 40, '#FFFFFF'));
      popAt(WX, 296, thin * (1 - num), () => chip('木头 = 细吸管', WX, 296, WOOD2, 1, 40, '#FFFFFF'));
      popAt(MX + 150, 500, S.F(2, 0.3, 0.35) * (1 - num), () => chip('你的热', MX + 140, 500, HEAT, 1, 36, '#1B1B22'));
      popAt(MX, 1262, S.F(2, 0.72, 0.35), () => chip('凉得快 → 冰', MX, 1262, ICE, 1, 40, '#FFFFFF'));
      popAt(WX, 1262, S.F(3, 0.55, 0.35), () => chip('热还在', WX, 1262, HEAT, 1, 40, '#1B1B22'));
      popAt(CX, 440, num, () => { fillR({ x: CX - 330, y: 380, w: 660, h: 220 }, '#FFE23D', 36); txt('快几百倍', CX, 500, { size: 112, weight: 900, color: '#1B1B22', align: 'center' }); txt('钢传热 比 木头', CX, 570, { size: 38, weight: 800, color: '#1B1B22', align: 'center' }); });
    });
  };

  // ======================================================================================= flip：热的时候它更烫
  // 0 粗吸管两头都通（反转）  1 同样很热，金属一碰就烫，凳子用木头  2 摸摸金属，再摸木头  3 套层布 = 换成细吸管
  HERO.flip = S => {
    S_t = S.t;
    const k0 = E.out(S.B(0, 0.4)), hot = E.io(S.B(0, 0.8, 0.25)), pour = E.io(S.B(1, 0.6)), room = E.io(S.B(2, 0.5)), wrap = E.io(S.B(3, 0.6)), on = E.out(S.F(3, 0.4, 0.5));
    // ---- 0–1：两块都很热
    fade(k0 * (1 - room), () => {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1325); ctx.clip();
      blocks(hot);
      straw(MX, 170, 1); straw(WX, 30, 1);
      finger(MX, -pour); finger(WX, -pour * 0.12);
      // 热气
      fade(hot, () => { for (let i = 0; i < 6; i++) { const f = (S.t * 0.5 + i / 6) % 1, x = (i < 3 ? MB.x : WB.x) + 70 + (i % 3) * 130; ctx.save(); ctx.globalAlpha *= Math.sin(f * Math.PI) * 0.5; ctx.fillStyle = '#FFFFFF'; ell(x + Math.sin(f * 6 + i) * 14, MB.y - 10 - f * 60, 22, 16); ctx.restore(); } });
      // 热倒着灌进来：左边一大串，右边一小点
      fade(hot, () => {
        for (let i = 0; i < 7; i++) { const f = (S.t * (0.5 + 0.5 * pour) + i / 7) % 1; fade(Math.sin(f * Math.PI) * 1.4, () => dot(MX - 50 + (i % 3) * 50, lerp(MB.y, FY + 150, f), 22, HOT)); }
        dot(WX, lerp(MB.y + 40, FY - 20, (S.t * 0.1) % 1), 12, HOT);
      });
      const wy = lerp(760, 900, pour) + Math.sin(S.t * (pour > 0.5 ? 16 : 3)) * (pour > 0.5 ? 7 : 4);
      warm(MX, wy, 86, pour > 0.5 ? 'scared' : hot > 0.4 ? 'surprised' : 'happy', { look: [0, -0.9] });
      dial(MX, 1130, pour, true); dial(WX, 1130, 0.08 * pour, true);
      ctx.restore();
      if (!S.cover) {
        emote('bang', MX + 125, wy - 100, hot * (1 - pour), { size: 86 });
        emote('sweat', MX + 125, wy - 90, pour, { size: 80 });
        bubble('怎么*倒着*来？', MX + 70, wy - 92, { k: E.out(S.F(0, 0.35, 0.35)) * (1 - S.B(1, 0.3)), side: 1, size: 42 });
      }
      popAt(CX, 296, S.B(0, 0.35, 0.1) * (1 - pour), () => chip('两头都通', CX, 296, COL.hot, 1, 50));
      popAt(CX, 296, pour, () => chip('同样的温度 · 很热', CX, 296, HOT, 1, 40, '#FFFFFF'));
      popAt(MX, 1262, S.F(1, 0.72, 0.35), () => chip('金属 · 烫人', MX, 1262, HOT, 1, 40, '#FFFFFF'));
      popAt(WX, 1262, S.F(1, 0.3, 0.35), () => chip('木凳 · 能坐', WX, 1262, WOOD2, 1, 40, '#FFFFFF'));
    });
    // ---- 2：现在就摸一摸
    fade(room * (1 - wrap), () => {
      const go = E.io(S.F(2, 0.5, 0.5)), hx = lerp(MX, WX, go), tapk = Math.abs(Math.sin(S.t * 5)) * 16;
      // 勺子（金属）和小木板
      at(MX, 560, -0.25, 1, () => { ctx.fillStyle = STEEL; ell(0, -150, 92, 120); fillR({ x: -22, y: -50, w: 44, h: 330 }, STEEL, 22); ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFFFFF'; ell(-26, -180, 26, 46); ctx.restore(); });
      fillR({ x: WX - 190, y: 420, w: 380, h: 300 }, WOOD, 30); ctx.save(); ctx.globalAlpha *= 0.45; [0.3, 0.65].forEach(f => fillR({ x: WX - 170, y: 420 + 300 * f, w: 340, h: 12 }, WOOD2, 6)); ctx.restore();
      chip('金属', MX, 310, STEEL, 1, 42, '#1B1B22'); chip('木头', WX, 310, WOOD, 1, 42, '#1B1B22');
      // 手指来回点
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1325); ctx.clip();
      fit({ x: hx - 240, y: 700 + tapk, w: 480, h: 720 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: '#3D6FB6' }), 'bottom');
      ctx.restore();
      if (!S.cover) { emote('spark', MX + 150, 420, (1 - go) * room, { size: 90, color: ICE }); }
      popAt(MX, 800, (1 - go) * S.B(2, 0.4, 0.3), () => chip('凉！', MX - 150, 800, ICE, 1, 56, '#FFFFFF'));
      popAt(WX, 800, go, () => chip('不凉', WX + 130, 800, HEAT, 1, 50, '#1B1B22'));
    });
    // ---- 3：把手套层布
    fade(wrap, () => {
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1325); ctx.clip();
      bar(CX, 300, 1180, 1);
      // 布套从上往下套
      const top = 420, h = 640 * on;
      if (h > 4) { fillR({ x: CX - 82, y: top, w: 164, h }, CLOTH, 40); ctx.save(); ctx.beginPath(); rr({ x: CX - 82, y: top, w: 164, h }, 40); ctx.clip(); ctx.globalAlpha *= 0.5; for (let y = top + 40; y < top + h; y += 70) fillR({ x: CX - 90, y, w: 180, h: 20 }, '#FFFFFF', 0); ctx.restore(); }
      // 手握上去，小暖安安稳稳
      const up = E.out(S.F(3, 0.62, 0.5));
      fit({ x: CX - 250 + 40, y: lerp(1400, 640, up), w: 500, h: 760 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#3D6FB6' }), 'bottom');
      ctx.restore();
      warm(250, 760, 86, up > 0.6 ? 'joy' : 'happy', { look: [0.8, 0.2] });
      if (!S.cover) emote('heart', 350, 650, up, { size: 80 });
      popAt(CX, 296, on, () => chip('套层布 = 换成细吸管', CX, 296, CLOTH, 1, 42, '#FFFFFF'));
    });
  };

  // ---------- 竖着的金属拉手：中心 cx，从 y0 到 y1 ----------
  function bar(cx, y0, y1, k = 1) {
    [y0 + 70, y1 - 70].forEach(y => fillR({ x: cx - 34, y: y - 34, w: 150, h: 68 }, STEEL2, 20));
    fillR({ x: cx - 52, y: y0, w: 104, h: y1 - y0 }, STEEL, 52);
    ctx.save(); ctx.globalAlpha *= 0.6; fillR({ x: cx - 30, y: y0 + 40, w: 24, h: y1 - y0 - 80 }, '#FFFFFF', 12); ctx.restore();
  }
  function door() {
    fillR({ x: -20, y: 180, w: W + 40, h: 1240 }, WOOD, 0);
    ctx.save(); ctx.globalAlpha *= 0.5; fillR({ x: 70, y: 250, w: 520, h: 460 }, WOOD2, 24); fillR({ x: 70, y: 780, w: 520, h: 600 }, WOOD2, 24); ctx.restore();
    ctx.save(); ctx.globalAlpha *= 0.4; fillR({ x: 110, y: 290, w: 440, h: 380 }, WOOD, 16); fillR({ x: 110, y: 820, w: 440, h: 600 }, WOOD, 16); ctx.restore();
  }

  // ======================================================================================= moment：一握门把手，凉得一缩
  // 开场（'open'）：0–0.7 秒手从下面伸上去握住把手；0.9 秒一缩、把手冒出冰蓝的“凉”；2.2 秒起小心地再伸回去。结尾（'close'）：手稳稳握着。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, reach = close ? 1 : E.out(clamp((u - 0.05) / 0.6)), jolt = close ? 0 : E.out(clamp((u - 0.85) / 0.16)) * (1 - E.io(clamp((u - 1.5) / 0.55))) + 0.75 * E.out(clamp((u - 2.2) / 0.16)) * (1 - E.io(clamp((u - 3.4) / 0.8)) * 0.6),
      zap = close ? 0 : Math.max(clamp((u - 0.85) / 0.15) * (1 - clamp((u - 1.5) / 0.4)), clamp((u - 2.2) / 0.15) * (1 - clamp((u - 3.6) / 0.5))), BX = 700;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    door();
    bar(BX, 330, 1150);
    // 冰蓝的锯齿：凉意从把手往外窜
    if (zap > 0.01) { ctx.save(); ctx.globalAlpha *= zap; ctx.strokeStyle = ICE; ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      [[-1, 520], [1, 600], [-1, 800], [1, 900]].forEach(([d, y], i) => { const x0 = BX + d * 80, l = 60 + 20 * Math.sin(S.t * 18 + i * 2); ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + d * l * 0.5, y - 34); ctx.lineTo(x0 + d * l, y + 6); ctx.lineTo(x0 + d * l * 1.6, y - 30); ctx.stroke(); });
      ctx.restore(); }
    // 你的手：从下面伸上来握住，一缩
    const hx = BX + 30 - jolt * 230 + Math.sin(S.t * 34) * 12 * jolt, hy = lerp(1500, 600, reach) + jolt * 260;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.1 - jolt * 0.28);
    fillR({ x: -96, y: 640, w: 200, h: 700 }, '#3D6FB6', 30);
    fit({ x: -280, y: 0, w: 560, h: 840 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#3D6FB6' }), 'bottom');
    ctx.restore();
    if (!close) { emote('bang', 300, 420, zap, { size: 150 }); emote('sweat', hx - 250, hy + 120, zap * clamp((u - 1.3) / 0.3), { size: 100 }); }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一根冒着凉气、一脸得意的金属把手，旁边一只缩回去的手。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#B9A6FF', '#2A1B7A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    at(-90, 0, 0.14, 1, () => {
      fillR({ x: 0, y: -330, w: 230, h: 90 }, STEEL2, 24); fillR({ x: 0, y: 240, w: 230, h: 90 }, STEEL2, 24);
      fillR({ x: -105, y: -400, w: 210, h: 800 }, STEEL, 105);
      ctx.save(); ctx.globalAlpha *= 0.6; fillR({ x: -62, y: -330, w: 40, h: 300 }, '#FFFFFF', 20); ctx.restore();
      face(8, -40, 96, 'smug', { look: [0.8, 0.3] });
    });
    if (S.layout !== 'bigtype' || true) {
      ctx.strokeStyle = ICE; ctx.lineWidth = 26; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      [[60, -250], [90, 40]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 70, y - 50); ctx.lineTo(x + 130, y + 10); ctx.lineTo(x + 210, y - 44); ctx.stroke(); });
    }
    at(270, 250, 0.42, 1, () => fit({ x: -190, y: -260, w: 380, h: 570 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#FF7A3D' }), 'bottom'));
    emote('bang', 330, -330, 1, { size: 150, color: '#FFE23D' });
    ctx.restore();
  };
})();
