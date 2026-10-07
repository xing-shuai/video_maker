'use strict';
// 一到秋天为什么老被电：rub（电从哪来：蹭 → 攒 → 潮湿时漏走、干燥时漏不掉）/ spark（电压和那一下）/ fix（怎么少挨电）
// 风格 blueprint + 画风 line：实心形状只画轮廓加淡底，颜色只用 COL。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, c, a = 1, size = 36) => pill(s, x, y, { size, weight: 800, bg: rgba(COL.bg, 0.9), border: c || COL.accent, lw: 3, color: COL.ink, align: 'center', h: size * 1.8, padX: size * 0.7, alpha: a });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const path = (pts, c, lw, dash) => { if (pts.length < 2) return; pen(c, lw, dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  // 一个电子：小圆点加一道横杠
  const elec = (x, y, r = 15, a = 1) => fade(a, () => { circ(x, y, r, COL.sun); path([[x - r * 0.5, y], [x + r * 0.5, y]], COL.bg, 4); });
  const plus = (x, y, a = 1) => fade(a, () => { pen(COL.hot, 5); ctx.beginPath(); ctx.moveTo(x - 10, y); ctx.lineTo(x + 10, y); ctx.moveTo(x, y - 10); ctx.lineTo(x, y + 10); ctx.stroke(); });
  // 一道电火花：从 (x0,y0) 到 (x1,y1) 的折线，seed 换一个形状
  const bolt = (x0, y0, x1, y1, seed, c, lw) => { const n = 7, pts = []; for (let i = 0; i <= n; i++) { const u = i / n, j = (i === 0 || i === n) ? 0 : (h1(seed * 13 + i) - 0.5) * 46; pts.push([lerp(x0, x1, u) + j * 0.3, lerp(y0, y1, u) + j]); } path(pts, c, lw); };
  const person = (x, y, s) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circ(0, -230, 52, COL.accent); fillPath(COL.accent, () => { ctx.roundRect(-70, -170, 140, 210, 40); }); fillPath(COL.accent, () => { ctx.roundRect(-58, 30, 46, 150, 20); }); fillPath(COL.accent, () => { ctx.roundRect(12, 30, 46, 150, 20); }); ctx.restore(); };

  // ======================================================================================= rub：电从哪来
  const R1 = mulberry(4), EL = Array.from({ length: 12 }, (_, i) => ({ x: 250 + i * 52 + R1() * 16, on: i < 3 ? 0.35 + i * 0.18 : 1.2 + (i - 3) * 0.42 }));
  const BODY = Array.from({ length: 16 }, () => { const a = R1() * 6.283, r = R1(); return [Math.cos(a) * r * 62, -70 + Math.sin(a) * r * 150]; });
  HERO.rub = S => {
    const u = S.t - S.t0, k0 = E.out(S.B(0, 0.6)), moving = S.t >= S.beat(1), k3 = E.io(S.B(3, 0.8)), k5 = E.io(S.B(5, 0.8)), wet = k3 * (1 - k5);
    // 上半：两层衣服互相蹭
    const dx = moving ? Math.sin((S.t - S.beat(1)) * 5.2) * 54 : 0, gap = lerp(60, 0, k0);
    fade(k0, () => {
      fillPath(COL.hot, () => { ctx.roundRect(190 + dx, 330 - gap, 700, 130, 26); });
      fillPath(COL.accent, () => { ctx.roundRect(190 - dx, 478 + gap, 700, 130, 26); });
      note('毛衣', 150 + dx, 410 - gap, COL.ink, 1, 38, 'right'); note('里衣', 150 - dx, 558 + gap, COL.ink, 1, 38, 'right');
    });
    let moved = 0;
    EL.forEach((e, i) => {
      const on = i < 3 ? e.on : S.beat(1) - S.t0 + 0.3 + (i - 3) * 0.4, k = E.io(clamp((u - on) / 0.35)); moved += k;
      elec(e.x + (k > 0.5 ? dx : -dx), lerp(520 + gap, 420 - gap, k), 15, k0);
      if (k > 0.5) plus(e.x - dx, 560 + gap, k0);
    });
    // 下半：人身上攒了多少
    const raw = clamp(moved / EL.length), lvl = clamp(raw * (1 - 0.82 * wet) * (0.62 + 0.38 * k5) + 0.05 * wet * Math.sin(S.t * 5));
    const px = 330, py = 1090;
    fade(E.out(S.F(0, 0.5, 0.5)), () => {
      path([[110, py + 186], [600, py + 186]], rgba(COL.ink, 0.6), 5);
      person(px, py, 1);
      const n = Math.round(BODY.length * lvl);
      for (let i = 0; i < n; i++) elec(px + BODY[i][0], py + BODY[i][1], 12);
      // 表：身上的电
      const mx = 780, my = 830, mh = 430;
      pen(COL.ink, 5); ctx.strokeRect(mx, my, 90, mh);
      fillPath(k5 > 0.5 ? COL.hot : COL.sun, () => { ctx.rect(mx + 8, my + mh - 8 - (mh - 16) * lvl, 74, (mh - 16) * lvl + 0.1); });
      note('身上的电', mx + 45, my - 30, COL.ink, 1, 36);
    });
    // 潮湿：一层水膜，电顺着它漏走
    fade(wet, () => {
      const pts = []; for (let i = 0; i <= 24; i++) { const x = 110 + i * 20.4; pts.push([x, py + 172 + Math.sin(i * 0.9 + S.t * 3) * 6]); }
      path(pts, COL.blue, 9);
      for (let i = 0; i < 5; i++) { const w = ((S.t * 0.7) + i / 5) % 1; elec(px + 70 + w * 240, py + 150 - Math.sin(w * Math.PI) * 30, 11, 1 - w); }
      chip('潮湿：一边攒一边漏', 400, 790, COL.blue, 1, 36);
    });
    fade(k5, () => chip('干燥：只进不出', 400, 790, COL.hot, 1, 38));
  };

  // ======================================================================================= spark：那一下
  HERO.spark = S => {
    const KX = 810, KY = 520;
    const knob = () => { fillPath(COL.dim, () => { ctx.roundRect(KX + 40, KY - 150, 60, 300, 12); }); circ(KX, KY, 74, COL.sun); };
    const finger = tip => { fillPath(COL.accent, () => { ctx.roundRect(tip - 420, KY - 46, 420, 92, 46); }); fillPath(COL.accent, () => { ctx.roundRect(tip - 620, KY - 110, 260, 250, 60); }); };
    if (S.cover) {
      knob(); finger(KX - 74 - 150);
      for (let i = 0; i < 4; i++) bolt(KX - 224, KY + (i - 1.5) * 16, KX - 74, KY + (i - 1.5) * 34, i + 2, i % 2 ? COL.sun : COL.ink, 9);
      for (let i = 0; i < 7; i++) elec(KX - 300 - i * 46, KY + (i % 2 ? 22 : -22), 15);
      big('12000 伏', 540, 1010, COL.sun, 1, 150);
      return;
    }
    const k0 = E.out(S.B(0, 0.6)), b0 = E.io(S.F(0, 0.6, 0.8)), b1 = E.io(S.F(1, 0.45, 1.0)), k2 = E.out(S.B(2, 0.5)), near = E.io(S.B(3, 1.4)), k5 = E.out(S.B(5, 0.5));
    const c3 = S.cues[3], tz = c3.t0 + c3.dur * 0.62, dz = S.t - tz, zap = dz >= 0 && dz < 1.5 ? Math.max(0, 1 - dz / 1.5) : 0;
    // 上半：手指靠近门把手
    const gap = lerp(330, 34, near), tip = KX - 74 - gap, charge = dz >= 0 ? clamp(1 - dz / 0.4) : 1;
    fade(k0, () => {
      knob(); finger(tip);
      for (let i = 0; i < 8; i++) elec(tip - 60 - i * 44, KY + (i % 2 ? 20 : -20) + Math.sin(S.t * 6 + i) * 3, 13, charge);
      if (zap > 0) { const fl = Math.floor(S.t * 24); for (let i = 0; i < 3; i++) fade(zap, () => bolt(tip, KY + (i - 1) * 10, KX - 74, KY + (i - 1) * 22, fl + i * 7, i === 1 ? COL.ink : COL.sun, 6 + 6 * zap)); }
      fade(zap > 0 ? 1 : 0, () => note('啪！', tip + gap / 2, KY - 110, COL.sun, clamp(zap * 2), 70));
    });
    fade(k5, () => { chip('电量极小', 300, 330, COL.mint, 1, 38); chip('不到百万分之一秒', 720, 330, COL.mint, E.out(S.F(5, 0.35, 0.4)), 34); });
    // 下半：两根柱子
    const base = 1270, sc = 400 / 12000;
    fade(k0, () => {
      path([[130, base], [950, base]], COL.ink, 5);
      note('潮湿', 320, base + 50, COL.blue, 1, 38); note('干燥', 660, base + 50, COL.hot, E.out(S.B(1, 0.4)), 38);
      fillPath(COL.blue, () => { ctx.rect(250, base - 1500 * sc * b0, 140, 1500 * sc * b0 + 0.1); });
      big(String(Math.round(1500 * b0)), 320, base - 1500 * sc - 22, COL.ink, clamp(b0 * 2), 54);
      fade(E.out(S.B(1, 0.4)), () => { fillPath(COL.hot, () => { ctx.rect(590, base - 12000 * sc * b1, 140, 12000 * sc * b1 + 0.1); }); big(String(Math.round(12000 * b1)), 660, base - 12000 * sc * b1 - 22, COL.sun, 1, 64); });
      note('伏', 900, base - 20, COL.dim, 1, 34);
      fade(k2, () => { path([[130, base - 3000 * sc], [950, base - 3000 * sc]], COL.sun, 4, [14, 12]); note('3000：开始有感觉', 950, base - 3000 * sc - 16, COL.sun, 1, 32, 'right'); });
    });
  };

  // ======================================================================================= fix：怎么少挨电
  HERO.fix = S => {
    const row = (i, label, fn) => { const k = E.out(S.B(i, 0.6)), y = 320 + i * 330; fade(k, () => { card({ x: 80 + (1 - k) * 60, y, w: 920, h: 290 }, {}); fn(280, y + 145); note(label, 560, y + 162, COL.ink, 1, 56, 'left'); big(String(i + 1), 500, y + 166, COL.accent, 1, 70); }); };
    row(0, '先用钥匙碰', (x, y) => {
      circ(x + 110, y, 54, COL.sun);
      circ(x - 120, y, 40, COL.dim); fillPath(COL.dim, () => { ctx.roundRect(x - 90, y - 12, 120, 24, 8); });
      if (Math.sin(S.t * 9) > 0) bolt(x + 30, y, x + 56, y, Math.floor(S.t * 12), COL.ink, 5);
    });
    row(1, '加湿 · 护手霜', (x, y) => {
      fillPath(COL.blue, () => { ctx.roundRect(x - 70, y - 10, 140, 110, 24); });
      for (let i = 0; i < 4; i++) { const w = ((S.t * 0.5) + i / 4) % 1; fade(1 - w, () => circ(x + Math.sin(w * 6 + i) * 26, y - 20 - w * 100, 12 + w * 12, COL.blue)); }
    });
    row(2, '贴身穿棉', (x, y) => {
      fillPath(COL.mint, () => { ctx.moveTo(x - 60, y - 90); ctx.lineTo(x - 130, y - 50); ctx.lineTo(x - 100, y); ctx.lineTo(x - 66, y - 16); ctx.lineTo(x - 66, y + 100); ctx.lineTo(x + 66, y + 100); ctx.lineTo(x + 66, y - 16); ctx.lineTo(x + 100, y); ctx.lineTo(x + 130, y - 50); ctx.lineTo(x + 60, y - 90); ctx.quadraticCurveTo(x, y - 50, x - 60, y - 90); });
      note('棉', x, y + 30, COL.ink, 1, 50);
    });
  };
})();
