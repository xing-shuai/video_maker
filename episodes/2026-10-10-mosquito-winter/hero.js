'use strict';
// 天冷了蚊子去哪了：cold（变温动物，10℃ 以下飞不动）/ hide（库蚊：雌蚊躲起来；花蚊子：留下一批卵）/ todo（倒掉积水）
// 风格 cream + 画风 cutout：每块实心色带软投影，像一层层纸；不描边，颜色只用 COL。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, bg, a = 1, size = 38) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: COL.ink, align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const BODY = '#5B4636', FAT = '#F2C04C', WATER = '#7DB7E8';
  // 蚊子：原点在胸部，头朝右。o: flap（翅膀扇动 0–1）、stripe（花蚊子的白条）、fat（肚子里的脂肪 0–1）、dead
  function mozzie(x, y, s, t, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); if (o.dead) ctx.rotate(2.6); if (o.rot) ctx.rotate(o.rot);
    pen(BODY, 5); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 16, 14); ctx.lineTo(-40 + i * 34, 60); ctx.lineTo(-52 + i * 40, 104); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(52, -4); ctx.lineTo(112, 20); ctx.stroke();
    const fl = o.flap ? Math.sin(t * 60) * 0.5 * o.flap : 0;
    fade(0.55, () => { oval(-34, -40, 74, 20, COL.panel, -0.5 + fl); oval(-20, -34, 66, 18, COL.panel, -0.25 - fl); });
    oval(-66, 14, 62 + 8 * (o.fat || 0), 20 + 14 * (o.fat || 0), o.fat > 0.3 ? mix(BODY, FAT, o.fat * 0.8) : BODY, 0.18);
    if (o.stripe) for (let i = 0; i < 4; i++) fillPath(COL.panel, () => { ctx.ellipse(-36 - i * 24, 8 + i * 4, 5, 18, 0.18, 0, 7); });
    circ(0, 0, 28, BODY); circ(38, -8, 17, BODY);
    ctx.restore();
  }
  const flower = (x, y, s) => { pen(COL.mint, 10 * s); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 150 * s); ctx.stroke(); for (let i = 0; i < 6; i++) circ(x + Math.cos(i * 1.047) * 38 * s, y + Math.sin(i * 1.047) * 38 * s, 26 * s, COL.hot); circ(x, y, 24 * s, COL.sun); };
  const flake = (x, y, r, a = 1) => fade(a, () => { pen(WATER, 5); for (let i = 0; i < 3; i++) { const g = i * 1.047; ctx.beginPath(); ctx.moveTo(x - Math.cos(g) * r, y - Math.sin(g) * r); ctx.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); ctx.stroke(); } });

  // ======================================================================================= cold：外面多少度，它就多少度
  HERO.cold = S => {
    const k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.B(1, 0.9)), k2 = E.io(S.B(2, 1.2)), k3 = E.io(S.B(3, 0.7));
    const T = lerp(lerp(lerp(20, 28, k1), 8, k2), 3, k3), act = clamp((T - 10) / 18);
    // 温度计
    const tx = 190, ty0 = 360, th = 760, lvl = clamp((T + 5) / 40);
    fade(k0, () => {
      fillPath(COL.panel, () => { ctx.roundRect(tx - 44, ty0, 88, th, 44); }); circ(tx, ty0 + th + 30, 78, COL.panel);
      const c = mix(WATER, COL.hot, clamp((T - 5) / 22));
      circ(tx, ty0 + th + 30, 56, c); fillPath(c, () => { ctx.roundRect(tx - 22, ty0 + th - (th - 60) * lvl, 44, (th - 60) * lvl + 40, 22); });
      const y10 = ty0 + th - (th - 60) * (15 / 40);
      pen(COL.ink, 5, [10, 10]); ctx.beginPath(); ctx.moveTo(tx + 60, y10); ctx.lineTo(tx + 200, y10); ctx.stroke(); ctx.setLineDash([]); note('10℃', tx + 210, y10 + 14, COL.ink, 1, 40, 'left');
      big(Math.round(T) + '℃', 660, 420, mix(WATER, COL.hot, clamp((T - 5) / 22)), 1, 150);
    });
    // 蚊子：越暖飞得越欢
    const mx = 660 + Math.sin(S.t * 2.2) * 150 * act, my = lerp(1130, 760, act) + Math.sin(S.t * 3.7) * 70 * act;
    fade(k0, () => {
      fillPath(COL.mint, () => { ctx.roundRect(420, 1210, 520, 40, 20); });
      mozzie(mx, my, 1.25, S.t, { flap: act, rot: act < 0.05 ? 0.25 : 0 });
      fade(E.out(S.F(0, 0.55, 0.5)) * (1 - k1), () => chip('体温 = 气温', 660, 560, COL.panel, 1, 42));
      fade(k1 * (1 - k2), () => chip('最活跃', 660, 560, COL.hot, 1, 46));
      fade(clamp(k2 * 2 - 1) * (1 - k3), () => chip('飞不动了', 660, 950, WATER, 1, 46));
    });
    fade(k3, () => { for (let i = 0; i < 7; i++) flake(380 + i * 95, 560 + ((S.t * 60 + i * 97) % 420), 18 + (i % 3) * 6); chip('冬天怎么熬？', 660, 500, COL.sun, 1, 48); });
  };

  // ======================================================================================= hide：两种过冬法
  const R1 = mulberry(8), EGGS = Array.from({ length: 12 }, (_, i) => ({ x: 392 + (i % 2) * 300 + (R1() - 0.5) * 6, y: 880 + Math.floor(i / 2) * 34 + R1() * 10 }));
  HERO.hide = S => {
    const kB = E.io(S.B(5, 0.7)), k0 = E.out(S.B(0, 0.6)), k1 = E.io(S.B(1, 1.6)), k2 = E.io(S.F(2, 0.2, 1.8)), k3 = E.io(S.B(3, 1.4)), k4 = E.out(S.B(4, 0.5));
    const cover = S.cover;
    // --- 库蚊：雌蚊躲进地下室
    fade(cover ? 1 : 1 - kB, () => {
      const gy = 820;                                                  // 地面
      // 白天变短：太阳的弧线一点点矮下去
      fade(cover ? 0 : k0 * (1 - k3), () => {
        const day = lerp(1, 0.5, k1);
        pen(COL.sun, 10, [4, 22]); ctx.beginPath(); ctx.ellipse(540, 560, 380 * day, 230 * day, 0, Math.PI, 0); ctx.stroke(); ctx.setLineDash([]);
        const g = Math.PI * (1 - ((S.t * 0.25) % 1)); circ(540 + Math.cos(g) * 380 * day, 560 - Math.sin(g) * 230 * day, 44, COL.sun);
        fade(S.B(1, 0.4), () => chip('白天变短', 540, 330, COL.sun, 1, 42));
      });
      fillPath(COL.mint, () => { ctx.roundRect(40, gy, 1000, 46, 20); });
      fillPath(mix(COL.ink, COL.bg, 0.25), () => { ctx.roundRect(120, gy + 46, 840, 420, 24); });   // 地下室
      note('地下室 · 管道井', 540, gy + 440, COL.on, cover ? 0 : k3, 36);
      const sit = cover ? 1 : k3;
      // 主角
      const fx = 300, fy = gy - 150, hx = lerp(lerp(560, fx + 90, clamp(k1 * 2)), 760, sit), hy = lerp(lerp(520, fy - 20, clamp(k1 * 2)), gy + 170, sit);
      const ph = cover ? 0 : k0 * (1 - E.io(S.B(1, 0.5)));                 // 实拍：先让人认出是哪种蚊子
      fade(ph, () => { const r = { x: 300, y: 290, w: 480, h: 440 }; img('culex', r, { fit: 'cover', rad: 18, focus: [0.5, 0.55], zoom: 1.15 }); credit('culex', r.x + r.w - 8, r.y + r.h - 8, { size: 15 }); chip('库蚊 · 实拍', 540, 770, COL.sun, 1, 40); });
      if (!cover) fade(1 - ph, () => flower(fx, fy, 1));
      ctx.save(); if (!cover) ctx.globalAlpha *= 1 - ph;
      mozzie(hx + (sit < 1 ? Math.sin(S.t * 5) * 8 * (1 - sit) : 0), hy, 1.2, S.t, { flap: sit > 0.98 ? 0 : 1, fat: cover ? 1 : k2, rot: sit > 0.9 ? -1.2 : 0 });
      ctx.restore();
      for (let i = 0; i < 4; i++) fade(cover ? 1 : clamp(k3 * 2 - 1), () => mozzie(250 + i * 150, gy + 150 + (i % 2) * 130, 0.7, 0, { fat: 1, rot: -1.2 }));
      if (cover) return;
      fade(E.out(S.F(1, 0.6, 0.4)) * (1 - k2), () => { chip('不吸血了', 700, 460, COL.hot, 1, 42); });
      fade(clamp(k2 * 2) * (1 - k3), () => chip('吃花蜜，攒脂肪', 690, 460, FAT, 1, 42));
      fade(k4, () => { mozzie(790, gy - 60, 0.8, 0, { dead: 1 }); note('雄蚊', 790, gy - 140, COL.dim, 1, 34); chip('开春：出来吸血、产卵', 620, 330, COL.mint, E.out(S.F(4, 0.4, 0.4)), 40); });
    });
    if (cover || kB <= 0.01) return;
    // --- 花蚊子：留下一批卵
    const k5 = E.io(S.F(5, 0.72, 0.9)), k6 = S.F(6, 0.3, 1.6), k7 = E.io(S.F(7, 0.5, 1.6)), hatch = E.out(S.F(7, 0.86, 0.5));
    fade(kB, () => {
      const ph = 1 - E.io(S.F(5, 0.6, 0.5));
      fade(ph, () => { const r = { x: 150, y: 290, w: 780, h: 440 }; img('aedes', r, { fit: 'cover', rad: 18, focus: [0.5, 0.4] }); credit('aedes', r.x + r.w - 8, r.y + r.h - 8, { size: 15 }); chip('花蚊子 · 实拍', 540, 770, COL.sun, 1, 40); });
      chip('花蚊子：靠卵过冬', 540, 330, COL.panel, (1 - ph) * (1 - S.B(6, 0.4)), 44);
      fade((1 - ph) * (1 - S.B(6, 0.5)), () => { mozzie(540, lerp(500, 690, k5), 1.5, S.t, { stripe: 1, flap: 1 - k5, dead: k5 > 0.9 }); for (let i = 0; i < 5; i++) flake(250 + i * 150, 420 + ((S.t * 70 + i * 113) % 300), 20, k5); });
      // 一只罐子的剖面：内壁上粘着卵
      const jx = 360, jy = 800, jw = 360, jh = 420, wl = lerp(60, 300, k7);
      fade(kB, () => {
        fillPath(COL.panel, () => { ctx.roundRect(jx - 24, jy, jw + 48, jh + 24, 30); });
        fillPath(COL.bg, () => { ctx.roundRect(jx, jy - 4, jw, jh, 16); });
        fillPath(WATER, () => { ctx.roundRect(jx, jy + jh - wl, jw, wl - 4, 14); });
        EGGS.forEach((e, i) => { const a = clamp(k6 * EGGS.length - i), under = e.y > jy + jh - wl; if (!(under && hatch > 0.2)) fade(a, () => oval(e.x, e.y, 7, 13, COL.ink, 0.2)); else { const w = Math.sin(S.t * 8 + i) * 10; pen(BODY, 9); ctx.beginPath(); ctx.moveTo(e.x + (i % 2 ? -40 : 40), e.y + 10); ctx.quadraticCurveTo(e.x + (i % 2 ? -70 : 70) + w, e.y + 30, e.x + (i % 2 ? -96 : 96), e.y + 16 + w); ctx.stroke(); } });
        fade(clamp(k6 * 2) * (1 - S.B(7, 0.4)), () => chip('粘在内壁上的卵', 540, 720, COL.sun, 1, 40));
        fade(S.B(7, 0.4) * (1 - k7), () => { chip('耐冷 · 耐干', 540, 720, WATER, 1, 44); for (let i = 0; i < 4; i++) flake(140 + i * 270, 420 + ((S.t * 60 + i * 131) % 260), 20); });
        fade(k7, () => { for (let i = 0; i < 9; i++) { const u = ((S.t * 1.3) + i / 9) % 1; fillPath(WATER, () => { ctx.roundRect(300 + i * 60, 360 + u * 380, 8, 36, 4); }); } chip('春天：水一泡就孵化', 540, 720, COL.mint, clamp(k7 * 2), 42); });
      });
    });
  };

  // ======================================================================================= todo：现在能做什么
  HERO.todo = S => {
    const k0 = E.out(S.B(0, 0.6)), tip = E.io(S.F(0, 0.35, 1.2)), k1 = E.io(S.B(1, 0.7));
    fade(1 - k1, () => {
      fillPath(COL.mint, () => { ctx.roundRect(60, 1020, 960, 40, 20); });
      [[210, COL.hot, 150, 190], [540, COL.sun, 190, 130], [800, COL.accent, 130, 230]].forEach((b, i) => {
        const a = tip * (i % 2 ? -1 : 1) * 1.7, x = b[0], w = b[2], h = b[3];
        fade(k0, () => {
          ctx.save(); ctx.translate(x, 1020); ctx.rotate(a);
          fillPath(b[1], () => { ctx.roundRect(-w / 2, -h, w, h, 18); });
          fade(1 - tip, () => fillPath(WATER, () => { ctx.roundRect(-w / 2 + 14, -h + 30, w - 28, h * 0.45, 10); }));
          ctx.restore();
          fade(clamp(tip * 3) * (1 - tip), () => { for (let d = 0; d < 4; d++) fillPath(WATER, () => { ctx.roundRect(x + (i % 2 ? -1 : 1) * (w / 2 + 20 + d * 14), 900 + d * 30, 10, 30, 5); }); });
        });
      });
      chip('倒空 · 倒扣', 540, 520, COL.sun, E.out(S.F(0, 0.35, 0.4)), 56);
      chip('清掉的是明年的蚊子', 540, 660, COL.panel, E.out(S.F(0, 0.7, 0.4)), 42);
    });
    fade(k1, () => {
      big('25–30℃', 540, 480, COL.hot, 1, 130); chip('它正舒服', 540, 600, COL.sun, 1, 46);
      mozzie(540 + Math.sin(S.t * 2.4) * 220, 850 + Math.sin(S.t * 4.1) * 70, 1.4, S.t, { flap: 1 });
      fade(E.out(S.F(1, 0.6, 0.5)), () => { for (let i = 0; i < 14; i++) oval(350 + i * 28, 1180 + (i % 2) * 8, 8, 20, COL.ink, 0.1); chip('最后几批卵', 540, 1270, COL.panel, 1, 40); });
    });
  };
})();
