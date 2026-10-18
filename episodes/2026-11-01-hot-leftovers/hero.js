'use strict';
// 热菜要放凉了才能进冰箱吗 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 notebook + 画风 pen（马克笔色块，笔会自己描边）。
// 结构：一条主线（line）。具体问题（晾凉再放冰箱？）→ 插根温度计看汤怎么凉：60℃ 往上细菌长不起来 → 掉进 60℃–4℃ 这一段，细菌长得最快（停一拍）
//   → 屋里本身就在这一段里，晾得再凉也出不去（停一拍）→ 才说名字“危险温度区” → 放进冰箱才降到 4℃ 上下 → 两小时内放、多费点电但不多 → 一句限定：一大锅中间凉得慢，分小盒 → 回到灶台那一刻。
// 不用角色、比方和反转：两个主场景从头到尾是同一锅汤、同一支温度计、同一张温度曲线。
// moment：灶台上一锅汤的特写，一只手掀开锅盖，热气一下冒出来，又盖回去；墙上的钟开始转（开场）。结尾：同一个灶台，冰箱门开着，汤分成三个小盒放在搁板上。
(() => {
  const CX = W / 2;
  const SOUP_H = '#E8742E', SOUP_C = '#B9864E', POT = '#4F7CC4', POT2 = '#35589A', SKIN = '#F6C9A3', SLEEVE = '#E25D4A',
    BUG = '#4FA35A', FRIDGE = '#EEF4F8', FRIDGE2 = '#C9D9E4', COLD = '#4AA8E0', WALL = '#FBE7C6', TILE = '#F3D4A4', STOVE = '#3B3F48', FLAME = '#4C7BF0';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  let T = 0;

  // 汤的温度（示意）：灶台上晾着，h 小时后；放进冰箱（整锅 / 分小盒），h_in 小时时放进去
  const ROOM = 20, T0 = 95, H_IN = 1.0;
  const tStove = h => ROOM + (T0 - ROOM) * Math.exp(-h / 2.2);
  const tFridge = (h, tau) => h <= H_IN ? tStove(h) : 3 + (tStove(H_IN) - 3) * Math.exp(-(h - H_IN) / tau);
  const soupCol = t => mix(SOUP_C, SOUP_H, clamp((t - 20) / 70));
  // 细菌长了多少（示意）：在 4–60℃ 里待得越久越多
  const bugs = (h, f) => { let s = 0; const n = 60; for (let i = 0; i < n; i++) { const hh = h * (i + 0.5) / n, t = f(hh); if (t < 60 && t > 4) s += h / n; } return Math.min(36, Math.floor(Math.pow(2, s * 1.15)) - 1); };

  // ---------- 热气：几道往上飘的波浪线 ----------
  function steam(x, y, w, hgt, a, n = 4) {
    if (a <= 0.01) return;
    noArt(() => { ctx.save(); ctx.strokeStyle = COL.dim; ctx.lineWidth = 10; ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) { const f = (T * 0.45 + i / n) % 1, xx = x + (i - (n - 1) / 2) * w / n; ctx.globalAlpha = a * 0.7 * Math.sin(f * Math.PI); ctx.beginPath();
        for (let k = 0; k <= 10; k++) { const yy = y - f * hgt * 0.45 - k * hgt * 0.055; ctx.lineTo(xx + Math.sin(k * 0.8 + T * 3 + i * 2) * 16, yy); } ctx.stroke(); }
      ctx.restore(); });
  }
  // ---------- 一口锅（正面）：(x, y) 是锅口中心，w 宽，h 高；lid 0..1 是锅盖掀开多少（往右上） ----------
  function pot(x, y, w, h, lid = 0, faceMood) {
    ctx.fillStyle = POT2; rr({ x: x - w / 2 - 50, y: y + 40, w: 70, h: 34 }, 17); ctx.fill(); rr({ x: x + w / 2 - 20, y: y + 40, w: 70, h: 34 }, 17); ctx.fill();
    ctx.fillStyle = POT; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w / 2 - 12, y + h - 30); ctx.quadraticCurveTo(x + w / 2 - 16, y + h, x + w / 2 - 50, y + h); ctx.lineTo(x - w / 2 + 50, y + h); ctx.quadraticCurveTo(x - w / 2 + 16, y + h, x - w / 2 + 12, y + h - 30); ctx.closePath(); ctx.fill();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = '#FFFFFF'; rr({ x: x - w / 2 + 40, y: y + 40, w: 26, h: h - 100 }, 13); ctx.fill(); ctx.restore(); });
    ctx.fillStyle = POT2; rr({ x: x - w / 2 - 14, y: y - 14, w: w + 28, h: 30 }, 15); ctx.fill();
    if (lid > 0.05) fade(clamp(lid * 4), () => { ctx.fillStyle = POT2; ell(x, y, w / 2 + 12, 46); ctx.fillStyle = SOUP_H; ell(x, y + 4, w / 2 - 14, 32);
      noArt(() => { ctx.fillStyle = '#F6A15E'; ctx.globalAlpha *= 0.8; ell(x - w * 0.15, y, 40, 12); ell(x + w * 0.12, y + 8, 30, 10); ctx.fillStyle = '#7BBF5A'; ell(x + w * 0.05, y - 6, 26, 10); }); });
    if (faceMood) face(x, y + h * 0.55, Math.max(60, w * 0.16), faceMood, { look: [0.3, -0.4] });
    // 锅盖
    const lx = x + lid * w * 0.36, ly = y - 18 - lid * h * 0.42, rot = lid * 0.28;
    ctx.save(); ctx.translate(lx, ly); ctx.rotate(rot);
    ctx.fillStyle = POT2; ctx.beginPath(); ctx.moveTo(-w / 2 - 10, 0); ctx.bezierCurveTo(-w * 0.42, -h * 0.34, w * 0.42, -h * 0.34, w / 2 + 10, 0); ctx.closePath(); ctx.fill();
    if (lid > 0.05) noArt(() => { ctx.save(); ctx.globalAlpha *= 0.9; ctx.fillStyle = '#9DB6DE'; ell(0, 2, w / 2 + 6, 20); ctx.restore(); });
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = '#FFFFFF'; ell(-w * 0.22, -h * 0.13, w * 0.12, h * 0.035); ctx.restore(); });
    ctx.fillStyle = STOVE; rr({ x: -44, y: -h * 0.3, w: 88, h: 40 }, 20); ctx.fill();
    ctx.restore();
    return { kx: lx + Math.sin(rot) * h * 0.27, ky: ly - Math.cos(rot) * h * 0.27 };
  }
  // ---------- 一只从右下伸进来的手臂，手停在 (x, y) ----------
  function arm(x, y) {
    // 袖子从右边伸进来，手是握拳的一团，四根手指扣在把手上
    const bx = 1160, by = y + 260, ang = Math.atan2(y - by, x - bx), L = Math.hypot(x - bx, y - by), nx = -Math.sin(ang), ny = Math.cos(ang), aw = 48;
    const ex = bx + Math.cos(ang) * (L - 70), ey = by + Math.sin(ang) * (L - 70);
    ctx.fillStyle = SLEEVE; ctx.beginPath(); ctx.moveTo(bx + nx * aw, by + ny * aw); ctx.lineTo(bx - nx * aw, by - ny * aw); ctx.lineTo(ex - nx * aw, ey - ny * aw); ctx.lineTo(ex + nx * aw, ey + ny * aw); ctx.closePath(); ctx.fill();
    ctx.fillStyle = SKIN; ell(x + 18, y + 6, 70, 52);
    noArt(() => { ctx.strokeStyle = '#D9A07A'; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x - 30 + i * 26, y - 20); ctx.lineTo(x - 34 + i * 26, y + 26); ctx.stroke(); } });
  }
  // ---------- 墙上的钟：hr 是几点（小数） ----------
  function clock(x, y, r, hr) {
    ctx.fillStyle = '#FFFFFF'; ell(x, y, r, r);
    noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + Math.sin(a) * r * 0.78, y - Math.cos(a) * r * 0.78); ctx.lineTo(x + Math.sin(a) * r * 0.9, y - Math.cos(a) * r * 0.9); ctx.stroke(); }
      const ha = (hr % 12) / 12 * Math.PI * 2, ma = (hr % 1) * Math.PI * 2;
      ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ha) * r * 0.5, y - Math.cos(ha) * r * 0.5); ctx.stroke();
      ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.sin(ma) * r * 0.75, y - Math.cos(ma) * r * 0.75); ctx.stroke();
      ctx.fillStyle = COL.ink; ell(x, y, 10, 10); });
  }
  // ---------- 一个小保鲜盒（正面） ----------
  function box(x, y, w, h, t, a = 1) {
    fade(a, () => {
      ctx.fillStyle = soupCol(t); rr({ x: x - w / 2 + 8, y: y + h * 0.25, w: w - 16, h: h * 0.7 }, 12); ctx.fill();
      noArt(() => { ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; rr({ x: x - w / 2, y, w, h }, 16); ctx.stroke(); ctx.restore(); });
      ctx.fillStyle = COLD; rr({ x: x - w / 2 - 8, y: y - 16, w: w + 16, h: 24 }, 12); ctx.fill();
    });
  }
  // ---------- 冰箱（门开着）：rect 是箱体 ----------
  function fridge(r, open = 1) {
    ctx.fillStyle = FRIDGE2; rr(r, 30); ctx.fill();
    ctx.fillStyle = FRIDGE; rr({ x: r.x + 26, y: r.y + 26, w: r.w - 52, h: r.h - 52 }, 18); ctx.fill();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.25; ctx.fillStyle = COLD; rr({ x: r.x + 26, y: r.y + 26, w: r.w - 52, h: r.h - 52 }, 18); ctx.fill(); ctx.restore();
      ctx.strokeStyle = COL.dim; ctx.lineWidth = 6; for (const f of [0.38, 0.7]) { ctx.beginPath(); ctx.moveTo(r.x + 30, r.y + r.h * f); ctx.lineTo(r.x + r.w - 30, r.y + r.h * f); ctx.stroke(); } });
    // 开着的门，往左甩
    ctx.save(); ctx.globalAlpha *= open; ctx.fillStyle = FRIDGE2; ctx.beginPath(); ctx.moveTo(r.x, r.y); ctx.lineTo(r.x - r.w * 0.28, r.y + 40); ctx.lineTo(r.x - r.w * 0.28, r.y + r.h - 40); ctx.lineTo(r.x, r.y + r.h); ctx.closePath(); ctx.fill(); ctx.restore();
  }
  // 雪花
  function flake(x, y, s, a = 1) {
    fade(a, () => noArt(() => { ctx.strokeStyle = COLD; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3 + T * 0.5; ctx.beginPath(); ctx.moveTo(x - Math.cos(an) * s, y - Math.sin(an) * s); ctx.lineTo(x + Math.cos(an) * s, y + Math.sin(an) * s); ctx.stroke(); } }));
  }

  // ======================================================================================= moment：灶台上那锅汤
  // 开场（'open'）：0.15–0.6 秒手伸进来掀开锅盖，热气一下冒出来；2.3–2.9 秒盖回去，手缩走；之后墙上的钟转起来（一晚上过去）。
  // 结尾（'close'）：同一个灶台，右边冰箱门开着，汤分成三个小盒放在搁板上。
  HERO.moment = S => {
    T = S.t;
    const close = S.moment === 'close', u = S.u;
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, WALL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    noArt(() => { ctx.save(); ctx.globalAlpha = 0.6; ctx.strokeStyle = TILE; ctx.lineWidth = 6; for (let y = 300; y < 1000; y += 110) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } ctx.restore(); });
    // 灶台
    fillR({ x: -20, y: 1080, w: W + 40, h: 400 }, '#9AA3AE', 0);
    fillR({ x: -20, y: 1060, w: W + 40, h: 40 }, '#C7CDD4', 0);
    const lidK = close ? 0 : E.out(clamp((u - 0.15) / 0.4)) * (1 - E.io(clamp((u - 1.9) / 0.5)));
    const hr = close ? 23 : 20 + 3 * E.io(clamp((u - 2.2) / 3.5));
    clock(close ? 200 : 210, 400, 110, hr);
    if (close) {
      // 开着的冰箱和三个小盒
      const R = { x: 600, y: 300, w: 420, h: 760 };
      fridge(R, 1);
      for (let i = 0; i < 3; i++) box(R.x + 115 + (i % 2) * 190, R.y + (i < 2 ? 160 : 410), 160, 100, 45);
      steam(R.x + 210, R.y + 140, 200, 120, 0.5, 3);
      flake(R.x + 330, R.y + 600, 40);
      pot(320, 770, 380, 300, 0);
    } else {
      // 灶上的锅（特写，占一大半宽度）；掀盖时热气冲出来
      ctx.fillStyle = STOVE; rr({ x: 160, y: 1050, w: 760, h: 50 }, 20); ctx.fill();
      const kp = pot(CX, 680, 680, 400, lidK);
      steam(CX - 60, 660, 560, 640, clamp(lidK * 1.6) * 0.65 + 0.35, 5);
      // 手伸进来、握住锅盖的把手，盖回去以后缩走
      const reach = close ? 0 : E.out(clamp(u / 0.25)) * (1 - E.io(clamp((u - 2.4) / 0.5)));
      if (reach > 0.01) arm(lerp(1200, kp.kx, reach), lerp(1500, kp.ky + 10, reach));
    }
    ctx.restore();
  };

  // ---------- 温度曲线（两个主场景同一张）：下半屏 ----------
  const C = { x: 180, y: 900, w: 790, h: 360 }, HMAX = 8;
  const gx = h => C.x + h / HMAX * C.w, gy = t => C.y + C.h - t / 100 * C.h;
  function chartBase(band, roomA, nameA) {
    // 危险温度区：60℃–4℃ 的一条色带
    fade(band, () => { ctx.save(); ctx.globalAlpha *= 0.4; ctx.fillStyle = COL.hot; ctx.fillRect(C.x, gy(60), C.w, gy(4) - gy(60)); ctx.restore();
      txt('60℃', C.x - 14, gy(60), { size: 30, weight: 800, color: COL.hot, align: 'right', base: 'middle' });
      txt('4℃', C.x - 14, gy(4), { size: 30, weight: 800, color: COL.hot, align: 'right', base: 'middle' }); });
    noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(C.x, C.y - 10); ctx.lineTo(C.x, C.y + C.h); ctx.lineTo(C.x + C.w, C.y + C.h); ctx.stroke(); });
    txt('100℃', C.x - 14, gy(98), { size: 28, color: COL.dim, align: 'right', base: 'middle' });
    txt('出锅', C.x, C.y + C.h + 30, { size: 28, color: COL.dim, align: 'center', base: 'middle' });
    txt('4 小时', gx(4), C.y + C.h + 30, { size: 28, color: COL.dim, align: 'center', base: 'middle' });
    txt('8 小时', gx(8) - 20, C.y + C.h + 30, { size: 28, color: COL.dim, align: 'center', base: 'middle' });
    fade(roomA, () => { line(C.x, gy(ROOM), C.x + C.w, gy(ROOM), COL.ink, 4, 0.7, [14, 12]); chip('屋里 十几二十度', gx(5.6), gy(ROOM) + 46, COL.panel, 1, 30, COL.ink); });
    popAt(gx(4), (gy(60) + gy(4)) / 2 - 40, nameA, () => chip('危险温度区', gx(4), (gy(60) + gy(4)) / 2 - 40, COL.hot, 1, 50));
  }
  function curve(f, h1_, col, lw = 9, h0 = 0, dash) {
    if (h1_ <= h0) return;
    noArt(() => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (dash) ctx.setLineDash(dash);
      ctx.beginPath(); for (let i = 0; i <= 80; i++) { const h = lerp(h0, h1_, i / 80); const x = gx(h), y = gy(f(h)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); });
    ctx.fillStyle = col; ell(gx(h1_), gy(f(h1_)), 16, 16);
  }
  // ---------- 锅的剖面（上半屏）：温度计、汤的颜色、细菌 ----------
  function potCut(x, y, w, h, t, nb, thermoA = 1, big = true) {
    // 锅壁
    ctx.fillStyle = POT; rr({ x: x - w / 2 - 22, y, w: w + 44, h: h + 22 }, 30); ctx.fill();
    ctx.fillStyle = soupCol(t); rr({ x: x - w / 2, y: y + h * 0.12, w, h: h * 0.88 }, 20); ctx.fill();
    if (t > 45) steam(x, y + 10, w * 0.7, 220, clamp((t - 45) / 25), 4);
    // 细菌：汤里一粒粒冒出来（示意，不透明度低于 0.6，笔不描边）
    noArt(() => { for (let i = 0; i < nb; i++) { const bx = x - w / 2 + 40 + h1(i * 3 + 1) * (w - 80), by = y + h * 0.22 + h1(i * 7 + 2) * (h * 0.7) + Math.sin(T * 2 + i) * 4;
      ctx.save(); ctx.translate(bx, by); ctx.rotate(h1(i) * 3); ctx.globalAlpha = 0.85; ctx.fillStyle = BUG; rr({ x: -16, y: -9, w: 32, h: 18 }, 9); ctx.fill(); ctx.restore(); } });
    // 温度计：从锅口插进去
    fade(thermoA, () => {
      const tx = x + w * 0.28;
      ctx.fillStyle = '#FFFFFF'; rr({ x: tx - 18, y: y - 130, w: 36, h: h * 0.75 + 130 }, 18); ctx.fill();
      const lvl = clamp(t / 100);
      ctx.fillStyle = COL.hot; rr({ x: tx - 9, y: y - 120 + (1 - lvl) * (h * 0.75 + 80), w: 18, h: lvl * (h * 0.75 + 80) + 20 }, 9); ctx.fill(); ell(tx, y + h * 0.75 - 4, 26, 26);
      if (big) { const s = Math.round(t) + '℃'; txt(s, tx + 60, y - 70, { size: 96, weight: 900, fam: F.disp, color: t < 60 && t > 4 ? COL.hot : COL.ink, base: 'middle' }); }
    });
  }

  // ======================================================================================= cool：看它怎么凉
  // 0 插温度计：95℃，60 往上细菌长不起来  1 往下凉，色带出现：60℃ 到 4℃  2 4℃ ≈ 冷藏室；在这段里细菌长得最快（汤里冒出一粒粒绿的，停一拍）
  // 3 屋里十几二十度的虚线出现，曲线贴着它走平，一直在色带里（停一拍）  4 名字：危险温度区
  HERO.cool = S => {
    T = S.t;
    const t = S.t;
    const segs = [[S.beat(0), 0, 0.25], [S.beat(1), 0.25, 1.6], [S.beat(2), 1.6, 2.6], [S.beat(3), 2.6, 7.6], [S.beat(4), 7.6, 8]];
    let hNow = 0; for (let i = 0; i < segs.length; i++) { const [b, a0, a1] = segs[i], e = i + 1 < segs.length ? segs[i + 1][0] : S.t1; if (t >= b) hNow = lerp(a0, a1, E.io(clamp((t - b) / Math.max(0.5, (e - b) * 0.85)))); }
    const temp = tStove(hNow), nb = bugs(hNow, tStove);
    const band = S.W(1, '六十度到四度', 0.6), room = S.W(3, '十几二十度', 0.6), nameA = S.W(4, '危险温度区', 0.4);
    // 上：锅的剖面
    potCut(420, 360, 520, 400, temp, nb, E.out(S.B(0, 0.5)));
    popAt(780, 560, S.W(0, '细菌长不起来', 0.35) * (1 - S.B(1, 0.4)), () => chip('太烫 · 长不起来', 820, 560, COL.panel, 1, 32, COL.ink));
    popAt(820, 680, S.W(2, '细菌长得最快', 0.35), () => { ctx.fillStyle = BUG; rr({ x: 700, y: 668, w: 32, h: 18 }, 9); ctx.fill(); chip('细菌 · 长得最快', 840, 676, COL.panel, 1, 30, COL.ink); });
    popAt(gx(1.2), gy(4) - 30, S.W(2, '冰箱冷藏室', 0.4) * (1 - S.B(3, 0.4)), () => chip('≈ 冰箱冷藏室', gx(1.4), gy(4) - 34, COLD, 1, 30, '#FFFFFF'));
    // 下：温度曲线
    chartBase(band, room, nameA);
    curve(tStove, hNow, COL.accent, 10);
    txt('示意', C.x + C.w, C.y - 30, { size: 26, color: COL.dim, align: 'right' });
  };

  // ======================================================================================= fridge：趁热放进去
  // 上：灶台那锅汤被放进开着的冰箱（第 0 句），温度计读数往下掉，雪花；第 2 句锅分成三个小盒。下：同一张曲线，灰的是晾着的那条。
  // 0 冰箱那条从出锅 1 小时处拐下去，最后落到 4℃ 上下  1 “2 小时内”竖线 + 多费点电（转给提示条在这句）  2 分小盒那条更快走出色带
  HERO.fridge = S => {
    T = S.t;
    const t = S.t;
    const inK = E.io(S.B(0, 0.9, 0.2)), hF = lerp(H_IN, HMAX, E.io(clamp((t - S.beat(0) - 0.6) / Math.max(1, (S.beat(1) - S.beat(0)) * 0.85))));
    const split = E.io(S.W(2, '分成几个小盒', 0.7)), hB = lerp(H_IN, HMAX, E.io(clamp((t - S.beat(2) - 0.8) / Math.max(1, (S.t1 - S.beat(2)) * 0.7))));
    const tauPot = 1.4, tauBox = 0.5;
    // 上：冰箱
    const R = { x: 560, y: 280, w: 430, h: 560 };
    fridge(R, 1);
    flake(R.x + 340, R.y + 470, 36, inK);
    const tNow = split > 0.5 ? tFridge(hB, tauBox) : tFridge(Math.max(H_IN, hF), tauPot);
    // 整锅：从左边的灶台挪进冰箱的上层
    const px = lerp(300, R.x + 215, inK), py = lerp(560, R.y + 110, inK), pw = lerp(380, 300, inK);
    fade(1 - split, () => { pot(px, py, pw, pw * 0.62, 0); steam(px, py - 20, pw * 0.6, 200, clamp((tNow - 40) / 30)); });
    if (inK < 0.5) { ctx.fillStyle = STOVE; rr({ x: 110, y: 820, w: 380, h: 36 }, 16); ctx.fill(); }
    // 三个小盒
    for (let i = 0; i < 3; i++) { const bx = R.x + 110 + (i % 2) * 210, by = R.y + (i < 2 ? 110 : 330); box(lerp(px, bx, split), lerp(py, by, split), 170, 90, tNow, split); }
    // 读数
    txt(Math.round(tNow) + '℃', 120, 380, { size: 100, weight: 900, fam: F.disp, color: tNow < 60 && tNow > 4 ? COL.hot : COLD, base: 'middle' });
    txt(split > 0.5 ? '分小盒' : '整锅', 125, 470, { size: 34, weight: 800, color: COL.dim, base: 'middle' });
    popAt(270, 650, S.W(1, '多费点电', 0.35), () => chip('⚡ 多费点电 · 不多', 290, 650, COL.panel, 1, 32, COL.ink));
    // 下：曲线
    chartBase(1, 0, 0); line(C.x, gy(ROOM), C.x + C.w, gy(ROOM), COL.ink, 4, 0.5, [14, 12]);
    popAt(gx(4), (gy(60) + gy(4)) / 2 - 40, 1, () => chip('危险温度区', gx(4), (gy(60) + gy(4)) / 2 - 40, COL.hot, 1, 40));
    curve(tStove, HMAX, COL.dim, 7, 0, [16, 12]);
        curve(h => tFridge(h, tauPot), hF, COLD, 10);
    popAt(gx(6.6), gy(14) - 20, S.F(0, 0.8, 0.4), () => chip('整锅', gx(6.6), gy(14) - 24, COLD, 1, 28, '#FFFFFF'));
    // 2 小时内
    const twoA = S.W(1, '两小时内', 0.4);
    fade(twoA, () => { line(gx(2), C.y - 20, gx(2), C.y + C.h, COL.accent, 6, 1, [10, 8]); });
    popAt(gx(2), C.y - 34, twoA, () => chip('2 小时内', gx(2), C.y - 40, COL.accent, 1, 32));
    if (split > 0.01) curve(h => tFridge(h, tauBox), hB, COL.mint, 11, 0);
    popAt(gx(4.6), gy(4) + 40, S.W(2, '凉得更快', 0.35), () => chip('分小盒', gx(4.2), gy(4) + 52, COL.mint, 1, 30, COL.on));
    txt('示意', C.x + C.w, C.y - 30, { size: 26, color: COL.dim, align: 'right' });
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一锅冒着热气的汤，锅身上一张慌张的脸，插着一支红色的温度计。
  HERO.cover = S => {
    T = 0.7;
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.55, k = Math.min(b.w / 960, b.h / 900);
    posterBg('#FFB45A', '#C2410C', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    steam(-30, -170, 520, 520, 1, 4);
    ctx.fillStyle = soupCol(80); ell(0, -175, 380, 50);
    // 温度计
    ctx.fillStyle = '#FFFFFF'; ctx.save(); ctx.rotate(0.3); rr({ x: 120, y: -470, w: 56, h: 380 }, 28); ctx.fill(); ctx.fillStyle = '#E5484D'; rr({ x: 134, y: -400, w: 28, h: 310 }, 14); ctx.fill(); ell(148, -110, 40, 40); ctx.restore();
    pot(0, -190, 820, 520, 0, 'scared');
    if (!S.layout) emote('sweat', 360, -60, 1, { size: 110 });
    ctx.restore();
  };
})();
