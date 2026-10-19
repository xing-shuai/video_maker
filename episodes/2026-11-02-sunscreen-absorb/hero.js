'use strict';
// 防晒霜是怎么挡住紫外线的 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 sky + 画风 flat。
// 2026-11-02 按“先设计前三秒”重做。全片只围着一组对比：同一只手背，左半边抹了、右半边没抹。
// 结构：一条主线（line）。开场就演出答案的一半（紫外线砸下来：右边打进去、泛红；左边一碰就没）→ 问：这层看不见，它把紫外线弄哪去了？
//   → 推近这条分界线，变成皮肤剖面（左边有一层防晒霜，右边没有）→ 右边：紫外线打到细胞里的基因，晒红（停一拍）
//   → 左边：一个小分子把它整个吞下（停一拍）→ 变成一丁点热，又接下一束 → 名字：防晒剂
//   → 一句限定：左边那层抹薄了，分子稀了，紫外线从缝里漏下去；按平常抹的量 SPF50 最多剩四成 → 回到手背：整只手抹够厚，紫外线全被吞掉。
// 角色：防晒霜里的一个小分子（六边形，有脸），吞下时一愣、热得发晕冒汗、缓过来又笑；层抹薄了，它吞不过来，吓坏了。
(() => {
  const SKIN = '#F2C29B', SKIN_DK = '#D99F74', SKIN_EP = '#F6D2B4', DERM = '#EDB394', BURN = '#E8564A',
    SLEEVE = '#2E8C6A', UV = '#7B3FE4', UV2 = '#B99BFF', HEAT = '#FF7A2E', SUNC = '#FFC233',
    SKY1 = '#7DC3F0', SKY2 = '#DDF1FF', HILL1 = '#79BE86', HILL2 = '#4F9C6B', CREAM = '#FFFFFF';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  let T = 0;

  // ---------- 一束紫外线：一段带箭头的紫色波浪，从 (x0,y0) 飞向 (x1,y1)，p 是飞到了哪儿 ----------
  function photon(x0, y0, x1, y1, p, a = 1, lw = 9, len = 150) {
    if (p <= 0 || a <= 0.01) return;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const hx = x0 + dx * p, hy = y0 + dy * p, l = Math.min(len, L * p);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = UV; ctx.fillStyle = UV; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) { const s = l * i / 28, amp = lw * 1.7 * Math.sin(Math.PI * i / 28), w = Math.sin(s * 0.11 + T * 9) * amp;
      const x = hx - ux * (s + lw) + nx * w, y = hy - uy * (s + lw) + ny * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const hs = lw * 2.4; ctx.beginPath(); ctx.moveTo(hx + ux * hs * 0.6, hy + uy * hs * 0.6); ctx.lineTo(hx - ux * hs + nx * hs * 0.8, hy - uy * hs + ny * hs * 0.8); ctx.lineTo(hx - ux * hs - nx * hs * 0.8, hy - uy * hs - ny * hs * 0.8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // 一小团往上飘的热气（橙色的弯线），k 0..1 是飘到了哪
  function heat(x, y, k, s = 1) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= Math.sin(k * Math.PI); ctx.strokeStyle = HEAT; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    for (let j = -1; j <= 1; j++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const yy = y - k * 90 * s - i * 7 * s; ctx.lineTo(x + j * 24 * s + Math.sin(i * 0.9 + k * 8 + j) * 9 * s, yy); } ctx.stroke(); }
    ctx.restore();
  }
  // 一个闪光：撞上的那一下
  function flash(x, y, k, col, r = 46) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= (1 - k); ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r0 = r * (0.3 + k * 0.6), r1 = r * (0.7 + k); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
  }
  // ---------- 防晒剂分子：一个六边形环带两根小尾巴；ex 0..1 是被紫外线“撑”起来多少（变紫、发亮） ----------
  function hexPath(x, y, r) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); }
  function mol(x, y, r, ex = 0, a = 1, rot = 0) {
    if (a <= 0.01 || r <= 0.5) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = mix('#8A7BB8', UV, ex); ctx.lineWidth = Math.max(4, r * 0.11); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r * 0.87, -r * 0.5); ctx.lineTo(r * 1.45, -r * 0.85); ctx.moveTo(-r * 0.87, r * 0.5); ctx.lineTo(-r * 1.45, r * 0.85); ctx.stroke();
    if (ex > 0.05) { ctx.save(); ctx.globalAlpha *= ex * 0.45; ctx.fillStyle = UV2; ell(0, 0, r * 1.5, r * 1.5); ctx.restore(); }
    hexPath(0, 0, r); ctx.fillStyle = mix('#F3EEFF', UV2, ex); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  function sun(x, y, r, a = 1) {
    fade(a, () => { ctx.save(); ctx.strokeStyle = SUNC; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + T * 0.2, r0 = r * 1.25, r1 = r * (1.55 + 0.08 * Math.sin(T * 3 + i)); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); ctx.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.stroke(); }
      ctx.restore(); ctx.fillStyle = SUNC; ell(x, y, r, r); ctx.fillStyle = '#FFE08A'; ell(x - r * 0.25, y - r * 0.25, r * 0.45, r * 0.45); });
  }

  // ---------- 手背（第一视角）：ART.hand 放大；坐标换算和抹在上面的那层 ----------
  // ART.hand 的原始坐标（100×150）里，手背是 x 21..78.5、y 56..118 的圆角块，四根手指在它上面，(50, 87) 是手背中心。
  const HAND = { cx: 470, cy: 940, s: 5.6, rot: 0.28 };
  const toS = (ax, ay, h = HAND) => { const x = (ax - 50) * h.s, y = (ay - 87) * h.s, c = Math.cos(h.rot), s = Math.sin(h.rot); return { x: h.cx + x * c - y * s, y: h.cy + x * s + y * c }; };
  function handShape() {   // 手背加四根手指的轮廓（原始坐标），当裁切用
    ctx.beginPath(); ctx.roundRect(21, 56, 57.5, 62, 14);
    [[22, 42], [36, 50], [50, 48], [64, 38]].forEach(([x, h]) => ctx.roundRect(x, 62 - h, 13.5, h + 10, 6.5));
  }
  // left / right：左右两半抹没抹（0..1，层的不透明度）；burnL / burnR：左右两半晒红多少
  function hand(h, left, right, burnL, burnR) {
    ctx.save(); ctx.translate(h.cx, h.cy); ctx.rotate(h.rot); ctx.scale(h.s, h.s); ctx.translate(-50, -87);
    ctx.fillStyle = SLEEVE; rr({ x: 22, y: 112, w: 56, h: 300 }, 10); ctx.fill();
    ART.hand.draw({ skin: SKIN, skinDk: SKIN_DK, sleeve: SLEEVE });
    ctx.save(); handShape(); ctx.clip();
    const half = (x0, w, burn, lay) => {
      if (burn > 0.01) { ctx.save(); ctx.globalAlpha *= burn * 0.5; ctx.fillStyle = BURN; ctx.fillRect(x0, 0, w, 130); ctx.restore(); }
      if (lay > 0.01) { ctx.save(); ctx.globalAlpha *= lay * 0.72; ctx.fillStyle = CREAM; ctx.fillRect(x0, 0, w, 130); ctx.restore();
        ctx.save(); ctx.globalAlpha *= lay * 0.9; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2.2; ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(x0 + 6 + i * 9, 70 + i * 4); ctx.quadraticCurveTo(x0 + 14 + i * 9, 60 + i * 4, x0 + 22 + i * 9, 66 + i * 4); ctx.stroke(); } ctx.restore(); }
    };
    half(0, 50, burnL, left); half(50, 60, burnR, right);
    ctx.restore();
    if (left > 0.01 && right < 0.5) { ctx.save(); ctx.globalAlpha *= left; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 1.4; ctx.setLineDash([3, 2.5]); ctx.beginPath(); ctx.moveTo(50, 8); ctx.lineTo(50, 118); ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }
  // 一管防晒霜（白管子、橙盖子、上面一个小太阳），(x, y) 是管身中心
  function tube(x, y, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(-70, -150); ctx.lineTo(70, -150); ctx.lineTo(56, 130); ctx.lineTo(-56, 130); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#B8C8D6'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#FF8A2A'; rr({ x: -40, y: 130, w: 80, h: 60 }, 12); ctx.fill();
    ctx.fillStyle = SUNC; ell(0, -40, 34, 34); ctx.fillStyle = '#FF8A2A'; rr({ x: -44, y: 30, w: 88, h: 16 }, 8); ctx.fill();
    ctx.restore();
  }
  function landscape() {
    const g = ctx.createLinearGradient(0, 0, 0, 1340); g.addColorStop(0, SKY1); g.addColorStop(1, SKY2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = HILL1; ctx.beginPath(); ctx.moveTo(0, 1060); ctx.lineTo(220, 900); ctx.lineTo(420, 1010); ctx.lineTo(640, 860); ctx.lineTo(900, 1000); ctx.lineTo(W, 930); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HILL2; ctx.beginPath(); ctx.moveTo(0, 1180); ctx.lineTo(300, 1080); ctx.lineTo(620, 1170); ctx.lineTo(W, 1060); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  }
  // 手背上的那一刻：u 是秒数；close 时整只手都抹了厚厚一层
  const SUN_M = { x: 870, y: 360 };
  function handScene(u, close) {
    landscape(); sun(SUN_M.x, SUN_M.y, 92);
    // 紫外线雨：每 0.24 秒一束，左右轮流落；右边（没抹）打进去、闪红，左边（抹了）一碰就没、冒一小团热
    const every = 0.24, fl = 0.55;
    const burnR = close ? 0 : clamp(u / 3.2) * 0.85;
    hand(HAND, 1, close ? 1 : 0, 0, burnR);
    tube(810, 1240, -1.25);
    for (let k = 0; k < 400; k++) { const tk = -0.35 + k * every, age = u - tk; if (tk > u) break; if (age > fl + 0.7) continue;
      const right = k % 2 === 1, ax = right ? 56 + h1(k * 3.1) * 18 : 26 + h1(k * 3.1) * 20, ay = 58 + h1(k * 5.7) * 50, p = toS(ax, ay);
      if (age < fl) photon(SUN_M.x - 50, SUN_M.y + 80, p.x, p.y, E.sm(age / fl), 1, 9, 130);
      else if (right && !close) flash(p.x, p.y, (age - fl) / 0.7, BURN, 46);
      else heat(p.x, p.y - 10, (age - fl) / 0.7, 0.7); }
  }

  // ======================================================================================= moment：手背左半边抹了，右半边没抹
  // 开场（'open'）：一开始紫外线就落下来；右半边被打中、一下下闪红，越来越红；左半边一碰就没，冒一小团热。
  // 结尾（'close'）：同一只手背，整只手都抹了厚厚一层，紫外线落下来全没了。
  HERO.moment = S => {
    T = S.t;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    handScene(S.u + (S.moment === 'close' ? 3 : 0), S.moment === 'close');
    ctx.restore();
  };

  // ======================================================================================= 皮肤剖面（两个主场景共用）
  // 竖着一条分界线 x = 540：左边皮肤上有一层防晒霜（厚 lh，里面挤满分子），右边没有。下面一排细胞，细胞核里一段基因。
  const SURF = 820, MIDX = 540, SUNP = { x: 540, y: 340 }, CY = SURF + 125, CELLS = [140, 350, 730, 940], HM = { x: 300 };
  const GRID = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { const x = 60 + c * 105 + (r ? 52 : 0); if (x > 500 || Math.abs(x - HM.x) < 95) continue; GRID.push({ x, r, c, rot: h1(r * 7 + c) }); }
  function skin(burnL, burnR) {
    ctx.fillStyle = DERM; ctx.fillRect(0, SURF + 240, W, H);
    ctx.fillStyle = mix(SKIN_EP, BURN, burnL * 0.45); ctx.fillRect(0, SURF, MIDX, 250);
    ctx.fillStyle = mix(SKIN_EP, BURN, burnR * 0.45); ctx.fillRect(MIDX, SURF, W - MIDX, 250);
    ctx.save(); ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 5; ctx.globalAlpha *= 0.5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-20, SURF + 310 + i * 70); for (let x = 0; x <= W + 40; x += 60) ctx.lineTo(x, SURF + 310 + i * 70 + Math.sin(x * 0.01 + i) * 16); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, SURF); ctx.lineTo(W, SURF); ctx.stroke();
  }
  function cell(x, y, hurt, hot) {
    ctx.fillStyle = '#FBE3CF'; ell(x, y, 92, 76); ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, 92, 76, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = mix('#E8B49A', BURN, hot * 0.6); ell(x, y, 44, 38);
    ctx.save(); ctx.lineWidth = 5.5; ctx.lineCap = 'round';
    for (const ph of [0, Math.PI]) { ctx.strokeStyle = mix('#5A3A8A', BURN, hurt); ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const xx = x - 30 + i * 3, kink = hurt * (i > 8 && i < 12 ? 11 : 0), yy = y + Math.sin(i * 0.62 + ph) * 14 + kink * (ph ? 1 : -1); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
  }
  // 一串定时飞下来的紫外线：从 tA 到 tB，每 every 秒一束，飞 fl 秒到 target(k)；落地后 hit(k, 0..1, g)
  function stream(t, tA, tB, every, fl, target, hit) {
    const k0 = Math.max(0, Math.floor((t - tA - fl - 0.8) / every)), k1 = Math.floor((Math.min(t, tB) - tA) / every);
    for (let k = k0; k <= k1; k++) { const tk = tA + k * every; if (tk > tB) break; const age = t - tk; if (age < 0) continue; const g = target(k);
      if (age < fl) photon(g.x0, g.y0, g.x, g.y, E.sm(age / fl), 1, 9, 140); else if (age < fl + 0.8) hit(k, (age - fl) / 0.8, g); }
  }
  // 剖面底图：天、太阳、皮肤、细胞、左边那层（厚 lh）、分界线
  function section(o) {
    const g = ctx.createLinearGradient(0, 240, 0, SURF); g.addColorStop(0, SKY1); g.addColorStop(1, SKY2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURF);
    sun(SUNP.x, SUNP.y, 86);
    skin(o.burnL, o.burnR);
    CELLS.forEach((x, i) => cell(x, CY, i === 2 ? o.hurt : i === 1 ? o.hurtL || 0 : 0, x > MIDX ? o.burnR * 0.6 : o.burnL * 0.6));
    if (o.lh > 1) {
      ctx.save(); ctx.globalAlpha *= 0.88; ctx.fillStyle = CREAM; ctx.fillRect(0, SURF - o.lh, MIDX, o.lh); ctx.restore();
      ctx.strokeStyle = '#C9D8E6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, SURF - o.lh); ctx.lineTo(MIDX, SURF - o.lh); ctx.stroke();
    }
    line(MIDX, 560, MIDX, 1320, COL.ink, 5, 0.55, [16, 12]);
  }
  const molY = (m, lh) => SURF - lh * (m.r ? 0.28 : 0.68);
  const molR = lh => Math.min(34, lh * 0.3);
  // 一层里的分子：vis(i) 是它的显隐 0..1，exOf(i) 是它亮不亮
  function grid(lh, vis, exOf) { GRID.forEach((m, i) => { const v = vis(i, m); if (v > 0.01) mol(m.x, molY(m, lh), molR(lh) * pop(v), exOf ? exOf(i) : 0, 1, m.rot); }); }

  // ======================================================================================= eat：放大这条分界线
  // （开头一秒：手背那一刻被推近到分界线上，再淡成剖面）
  // 0 左边抹了 / 右边没抹 两个标签  1 右边：紫外线钻进去，打到基因，闪红、晒红（停一拍）  2 左边：一束扑向有脸的分子，被一口吞下（停一拍）
  // 3 冒一小团热、它发晕冒汗，缓过来笑了，又一束飞来又被吞下  4 一排分子挨个亮一下：这就是防晒剂
  const LH = 150;
  HERO.eat = S => {
    T = S.t; const t = S.t;
    const burnR = clamp(S.B(1, 2.5)) * 0.9, hurt = S.W(1, '基因', 0.4);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    section({ burnL: 0, burnR, hurt, lh: LH });
    const wave = i => Math.sin(Math.PI * clamp((S.F(4, 0.15, 1.6) - (GRID[i].x / 540) * 0.6) / 0.4));
    // 左边：落在别的分子上，分子一亮、冒热
    const hitL = new Array(GRID.length).fill(0);
    stream(t, S.t0 + 1.2, S.t1, 0.7, 0.85, k => { const i = (k * 3 + 1) % GRID.length, m = GRID[i]; return { i, x0: SUNP.x - 60, y0: SUNP.y + 80, x: m.x, y: molY(m, LH) - 26 }; },
      (k, f, gg) => { hitL[gg.i] = Math.max(hitL[gg.i], 1 - f); heat(gg.x, gg.y - 6, f, 0.6); });
    grid(LH, () => 1, i => Math.max(hitL[i] * 0.9, wave(i)));
    // 右边：一路钻到细胞
    stream(t, S.t0 + 1.0, S.t1, 0.62, 0.95, k => { const x = CELLS[2 + (k % 2)] + (h1(k) - 0.5) * 40; return { x0: SUNP.x + 60, y0: SUNP.y + 80, x, y: CY - 16 }; },
      (k, f, gg) => flash(gg.x, gg.y + 16, f, BURN, 52));
    // 主角分子
    const hy = SURF - LH / 2, fly1 = clamp(S.F(2, 0.08, 1.3)), eat1 = S.W(2, '吞', 0.35);
    const hot = S.W(3, '热', 0.5), calm = S.W(3, '缓过来', 0.5), fly2 = S.W(3, '接下一束', 0.7);
    let ex = eat1 * (1 - hot * 0.7 - calm * 0.3); if (fly2 >= 1) ex = Math.max(ex, 0.8); ex = Math.max(ex, wave(2) * 0.8);
    mol(HM.x, hy, 66, ex, 1, 0);
    let mood = 'neutral', talk = 0;
    if (fly1 > 0.6 && eat1 < 0.05) { mood = 'surprised'; talk = 0.9; }
    if (eat1 > 0.05) mood = 'surprised';
    if (hot > 0.1) mood = 'dizzy';
    if (calm > 0.3) mood = 'happy';
    if (fly2 > 0.7 && fly2 < 1) { mood = 'surprised'; talk = 0.8; }
    face(HM.x, hy + 4, 56, mood, { look: (fly1 > 0 && fly1 < 1) || (fly2 > 0 && fly2 < 1) ? [0.6, -0.7] : [0, 0], talk });
    if (!S.cover) {
      emote('bang', HM.x + 74, hy - 96, E.out(eat1) * (1 - hot), { size: 62 });
      emote('sweat', HM.x + 78, hy - 76, hot * (1 - calm), { size: 62 });
    }
    for (let j = 0; j < 3; j++) heat(HM.x - 40 + j * 40, hy - 74, clamp(hot * 1.4 - j * 0.15), 1);
    if (fly1 > 0 && eat1 < 1) photon(SUNP.x - 70, SUNP.y + 90, HM.x + 20, hy - 46, E.io(fly1), 1 - eat1, 13, 190);
    if (fly2 > 0) photon(SUNP.x - 70, SUNP.y + 90, HM.x + 20, hy - 46, E.io(fly2), 1 - clamp((fly2 - 0.95) * 20), 13, 190);
    // 右边那一束：打到基因上
    const fr = clamp(S.F(1, 0.15, 1.2));
    if (fr > 0 && hurt < 0.98) photon(SUNP.x + 70, SUNP.y + 90, CELLS[2], CY - 18, E.io(fr), 1, 13, 190);
    flash(CELLS[2], CY, hurt, BURN, 80);
    ctx.restore();
    // 标签
    popAt(270, 600, S.W(0, '左边抹了', 0.35), () => chip('抹了', 270, 600, COL.panel, 1, 44, COL.ink));
    popAt(810, 600, S.W(0, '右边没抹', 0.35), () => chip('没抹', 810, 600, BURN, 1, 44, '#FFFFFF'));
    popAt(810, CY + 170, S.W(1, '基因', 0.35), () => chip('伤到基因', 810, CY + 170, BURN, 1, 42, '#FFFFFF'));
    popAt(810, CY + 270, S.W(1, '晒红', 0.35), () => chip('晒红 · 晒伤', 810, CY + 270, COL.panel, 1, 40, BURN));
    popAt(300, 520, S.W(2, '小分子', 0.35) * (1 - S.B(3, 0.3)), () => chip('防晒霜里的一个分子', 290, 520, COL.panel, 1, 34, COL.ink));
    popAt(300, 430, S.W(2, '吞', 0.35) * (1 - S.B(3, 0.3)), () => chip('一口吞下', 300, 430, UV, 1, 42, '#FFFFFF'));
    popAt(300, 470, S.W(3, '热', 0.35) * (1 - S.B(4, 0.3)), () => chip('→ 一丁点热', 300, 470, HEAT, 1, 42, '#FFFFFF'));
    popAt(300, 470, S.W(4, '防晒剂', 0.35), () => chip('防晒剂', 300, 470, UV, 1, 48, '#FFFFFF'));
    // 开头一秒：手背那一刻推近到分界线，再淡掉
    const zk = 1 - E.io(clamp((S.u - 0.35) / 0.75));
    if (zk > 0.01) fade(zk, () => {
      const z = lerp(1, 3.4, E.io(clamp(S.u / 1.0))), c = toS(50, 80);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
      ctx.translate(MIDX, 700); ctx.scale(z, z); ctx.translate(-c.x, -c.y);
      handScene(S.t - S.t0 + 6, false);
      ctx.restore();
    });
  };

  // ======================================================================================= thin：抹薄了会怎样
  // 0 左边那层变薄，一半的分子不见了，剩下的稀稀拉拉  1 紫外线从缝里漏下去，打到左边的细胞，闪红；那个分子吓坏了（停一拍）
  // 2 下面一格：标着 SPF50 的电量条，退到四成
  HERO.thin = S => {
    T = S.t; const t = S.t;
    const th = E.io(S.W(0, '抹薄了', 1.0)), lh = lerp(LH, 62, th), sparse = E.io(S.W(0, '稀了', 0.6));
    const leak = S.B(1, 0.3), burnL = clamp(S.B(1, 3)) * 0.55;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    section({ burnL, burnR: 0.9, hurt: 1, hurtL: S.F(1, 0.5, 0.6), lh });
    const keep = i => (i % 2 === 0);
    const hitL = new Array(GRID.length).fill(0);
    // 左边：抹薄以前全被接住；之后落在空了的位置上的那几束穿过缝，打到左边的细胞
    stream(t, S.t0 + 0.4, S.t1, 0.42, 0.85, k => { const i = (k * 3 + 1) % GRID.length, m = GRID[i], gap = leak > 0.5 && !keep(i);
        return { i, gap, x0: SUNP.x - 60, y0: SUNP.y + 80, x: m.x, y: gap ? CY - 16 : molY(m, lh) - 20 }; },
      (k, f, gg) => { if (gg.gap) flash(gg.x, gg.y + 16, f, BURN, 50); else { hitL[gg.i] = Math.max(hitL[gg.i], 1 - f); heat(gg.x, gg.y - 6, f, 0.55); } });
    grid(lh, (i) => keep(i) ? 1 : 1 - sparse, i => hitL[i] * 0.9);
    // 右边照旧
    stream(t, S.t0 + 0.2, S.t1, 0.62, 0.95, k => { const x = CELLS[2 + (k % 2)] + (h1(k) - 0.5) * 40; return { x0: SUNP.x + 60, y0: SUNP.y + 80, x, y: CY - 16 }; },
      (k, f, gg) => flash(gg.x, gg.y + 16, f, BURN, 52));
    // 主角分子：层变薄，它也被压低；漏的时候吓坏了
    const hy = SURF - lh / 2 - 6 * th;
    mol(HM.x, hy, lerp(66, 54, th), 0.2 * leak, 1, 0);
    face(HM.x, hy + 4, lerp(56, 50, th), leak > 0.3 ? 'scared' : th > 0.5 ? 'surprised' : 'happy', { look: leak > 0.3 ? [0.4, 0.8] : [0.6, -0.7] });
    if (!S.cover) emote('sweat', HM.x + 70, hy - 70, leak, { size: 60 });
    ctx.restore();
    popAt(270, 600, 1, () => chip('抹了', 270, 600, COL.panel, 1, 44, COL.ink));
    popAt(810, 600, 1, () => chip('没抹', 810, 600, BURN, 1, 44, '#FFFFFF'));
    popAt(250, 470, S.W(0, '抹薄了', 0.35) * (1 - S.B(1, 0.3)), () => chip('抹薄了', 250, 470, COL.panel, 1, 44, COL.ink));
    popAt(290, 470, S.W(1, '漏下去', 0.35), () => chip('从缝里漏下去', 290, 470, BURN, 1, 42, '#FFFFFF'));
    // 下面一格：标着 SPF50，最多剩四成
    const gA = E.out(S.B(2, 0.5)), k = E.io(S.W(2, '四成', 1.0));
    fade(gA, () => {
      const R = { x: 100, y: 1080, w: 880, h: 220 };
      card(R, { bg: COL.panel });
      txt('标着 SPF50', R.x + 40, R.y + 50, { size: 42, weight: 900, color: COL.ink, base: 'middle' });
      txt('平常抹的量', R.x + R.w - 40, R.y + 50, { size: 32, color: COL.dim, align: 'right', base: 'middle' });
      const b = { x: R.x + 40, y: R.y + 100, w: R.w - 110, h: 84 };
      strokeR(b, COL.ink, 6, 18); fillR({ x: b.x + 6, y: b.y + 6, w: (b.w - 12) * lerp(1, 0.4, k), h: b.h - 12 }, UV, 12);
      fillR({ x: b.x + b.w, y: b.y + 22, w: 16, h: b.h - 44 }, COL.ink, 4);
      popAt(b.x + b.w * 0.4 + 170, b.y + b.h / 2, k, () => txt('最多剩四成', b.x + b.w * 0.4 + 30, b.y + b.h / 2, { size: 46, weight: 900, color: BURN, base: 'middle' }));
    });
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：开场那只手背，左半边抹了、右半边没抹；紫外线砸下来，左边停在表面冒热，右边扎进去、晒红了。
  function creamBlob(x, y, m, sheen, rx = 150, ry = 110) {
    if (sheen > 0.01) { ctx.save(); ctx.globalAlpha *= sheen; ctx.fillStyle = CREAM; ell(x, y, rx, ry); ctx.restore(); }
    if (m > 0.01) { ctx.save(); ctx.fillStyle = CREAM; ctx.translate(x, y); ctx.scale(1 + (1 - m) * 0.8, m);
      ctx.beginPath(); ctx.moveTo(-70, 30); ctx.bezierCurveTo(-80, -30, -30, -60, 0, -86); ctx.bezierCurveTo(10, -60, 70, -40, 72, 26); ctx.bezierCurveTo(60, 56, -60, 56, -70, 30); ctx.fill();
      ctx.strokeStyle = '#D6E2EC'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#E6EEF5'; ell(26, 20, 26, 14); ctx.restore(); }
  }
  HERO.cover = S => {
    T = 0.4;
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFD25A', '#F07F1A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); if (S.layout) { ctx.scale(1.3, 1.3); ctx.translate(0, -90); }
    if (!S.layout) sun(-330, -300, 80);
    const HC = { cx: -20, cy: 150, s: 5.0, rot: 0.2 };
    hand(HC, 1, 0, 0, 0.85);
    // 左边（抹了）的紫外线停在表面、冒热；右边（没抹）的扎进去、闪红
    [[34, 84, 0], [66, 84, 1]].forEach(([ax, ay, r], i) => { const p = toS(ax, ay, HC);
      photon(p.x - 200 + i * 120, p.y - 380, p.x, p.y, 1, 1, 18, 260);
      if (r) flash(p.x, p.y + 8, 0.25, BURN, 70); else heat(p.x, p.y - 20, 0.5, 1.2); });
    ctx.restore();
  };
})();
