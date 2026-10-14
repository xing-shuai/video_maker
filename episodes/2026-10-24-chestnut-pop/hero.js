'use strict';
// 栗子不划一刀，为什么会炸 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 pop + 画风 comic（每个实心形状自带黑边）。
// 结构：先猜后揭晓。开头问“把它撑炸的是什么”，揭晓：不是壳里的空气，是栗肉自己的水。
// 角色：栗肉里的一滴水“小水”，只想出去透口气；一受热变成一团蒸汽，越胀越大，挤在壳里出不去，最后连壳一起“嘭”地冲出去。
// 比方：一颗栗子是一口没装阀门的小高压锅，划的那一刀就是泄气阀。
//   inside：切开看（快一半是水，下半屏是实拍）→ 空气只胀一半 → 是它自己的水（揭晓）→ 胀 1600 多倍、20 滴水撑满一大瓶 → 硬壳像没阀门的高压锅 → 嘭 → 没划口别直接进三样电器
//   cut   ：划一刀 = 装个阀，蒸汽嘶嘶跑掉 → 看一眼你的栗子（实拍：划了口烤好的栗子）
// moment：一只手把栗子丢进空气炸锅的炸篮，计时盘一转，正中那颗“嘭”地炸开（开场）；结尾是同一个炸篮，栗子都划了口，冒着热气。cover：封面海报。
(() => {
  const CX = W / 2;
  const SHELL = '#7B3A1D', SHELL_HI = '#A65A2E', BASE = '#E2C091', KERN = '#F8DB8C', KERN2 = '#E3B85E', SKINP = '#B9784C';
  const WATER = '#2E9BF0', STEAM = '#F5F8FF', HOTC = '#FF6B2C', RED = '#E5383B', OKC = '#14A15E', METAL = '#4B515E', METAL2 = '#717887', CREAM = '#FFF4E2', WALL = '#FFC24B', COUNTER = '#D9663A';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? '#FFFFFF' : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const Wd = (S, i, w, dur, delay) => { const p = S.W(i, w, 1e4); return p <= 0 ? 0 : clamp((p * 1e4 - delay) / dur); };   // 念到“w”之后再过 delay 秒的 0→1
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  function star(x, y, r1, r2, n, col) { ctx.fillStyle = col; ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n - Math.PI / 2, r = i % 2 ? r2 : r1; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); }
  function burst(s, x, y, k, sc = 1, col = '#FFE23D') {
    popAt(x, y, k, () => { star(x, y, 150 * sc, 92 * sc, 9, col); if (s) txt(s, x, y + 38 * sc, { size: 110 * sc, weight: 900, color: RED, align: 'center' }); });
  }

  // ---------- 栗子的轮廓：尖在上、底圆，底部一块浅色的“底座” ----------
  function nutPath(R) {
    ctx.beginPath(); ctx.moveTo(0, -1.18 * R);
    ctx.bezierCurveTo(0.32 * R, -1.0 * R, 1.04 * R, -0.6 * R, 1.0 * R, 0.12 * R);
    ctx.bezierCurveTo(0.97 * R, 0.72 * R, 0.55 * R, 1.0 * R, 0, 1.0 * R);
    ctx.bezierCurveTo(-0.55 * R, 1.0 * R, -0.97 * R, 0.72 * R, -1.0 * R, 0.12 * R);
    ctx.bezierCurveTo(-1.04 * R, -0.6 * R, -0.32 * R, -1.0 * R, 0, -1.18 * R); ctx.closePath();
  }
  // 一颗完整的栗子（外面看）。o.cut 0..1：壳上划出的十字；o.open 0..1：口子烤开、露出栗肉
  function nut(x, y, R, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(o.s || 1, o.s || 1);
    nutPath(R); ctx.fillStyle = o.col || SHELL; ctx.fill();
    ctx.save(); nutPath(R); ctx.clip();
    ctx.fillStyle = BASE; ell(0, 1.0 * R, 0.86 * R, 0.3 * R);
    noArt(() => {
      ctx.strokeStyle = rgba(SHELL_HI, 0.8); ctx.lineWidth = Math.max(2, R * 0.03);
      for (const s of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(s * 0.4 * R, -1.1 * R); ctx.quadraticCurveTo(s * 1.3 * R, -0.1 * R, s * 0.9 * R, 0.75 * R); ctx.stroke(); }
      ctx.fillStyle = 'rgba(255,255,255,0.32)'; ctx.save(); ctx.translate(-0.45 * R, -0.3 * R); ctx.rotate(0.35); ell(0, 0, 0.13 * R, 0.36 * R); ctx.restore();
    });
    ctx.restore();
    ctx.fillStyle = BASE; tri(-0.07 * R, -1.12 * R, 0.07 * R, -1.12 * R, 0, -1.34 * R);
    const cut = o.cut || 0, open = o.open || 0, cy = -0.3 * R, L = 0.42 * R;
    if (open > 0.02) {                                         // 烤开的口子：四瓣壳翘起来，露出栗肉
      ctx.fillStyle = KERN; ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + Math.PI / 4, r = (i % 2 ? 0.18 : 0.5) * R * open; ctx.lineTo(Math.cos(a) * r, cy + Math.sin(a) * r); }
      ctx.closePath(); ctx.fill();
    }
    if (cut > 0.01) noArt(() => {
      ctx.lineCap = 'round';
      for (const [d, k] of [[1, clamp(cut * 2)], [-1, clamp(cut * 2 - 1)]]) {
        if (k <= 0) continue;
        const x0 = -L * d, y0 = cy - L, x1 = x0 + 2 * L * d * k, y1 = y0 + 2 * L * k;
        ctx.strokeStyle = '#2A140A'; ctx.lineWidth = R * 0.11; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
        ctx.strokeStyle = KERN; ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
    });
    ctx.restore();
  }
  // 切开的栗子：壳、贴着壳的一层皮、栗肉；栗肉和壳尖之间留一小块空气
  function section(x, y, R, o = {}) {
    ctx.save(); ctx.translate(x + (o.shake || 0) * Math.sin(G.t * 60) * 8, y); const sb = 1 + (o.bulge || 0) * 0.05; ctx.scale(sb, sb);
    nutPath(R); ctx.fillStyle = SHELL; ctx.fill();
    ctx.save(); ctx.scale(0.9, 0.9); nutPath(R); ctx.fillStyle = '#FBEFD9'; ctx.fill(); ctx.restore();          // 壳里面（空气那一块是浅色）
    ctx.save(); ctx.translate(0, 0.07 * R); ctx.scale(0.84, 0.8); nutPath(R); ctx.fillStyle = SKINP; ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(0, 0.09 * R); ctx.scale(0.79, 0.75); nutPath(R); ctx.fillStyle = KERN; ctx.fill();
    noArt(() => { ctx.strokeStyle = KERN2; ctx.lineWidth = 7; ctx.lineCap = 'round'; for (const [a, b, c, d] of [[-0.5, -0.4, -0.15, 0.2], [0.45, -0.2, 0.2, 0.45], [-0.35, 0.55, 0.1, 0.75]]) { ctx.beginPath(); ctx.moveTo(a * R, b * R); ctx.quadraticCurveTo((a + c) * 0.5 * R + 30, (b + d) * 0.5 * R, c * R, d * R); ctx.stroke(); } });
    ctx.restore();
    ctx.restore();
  }
  // 小水：一滴水（mood 跟着讲到的那一步变）
  function drop(x, y, r, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = WATER; ctx.beginPath(); ctx.moveTo(0, -1.45 * r); ctx.bezierCurveTo(0.35 * r, -0.85 * r, r, -0.35 * r, r, 0.18 * r); ctx.arc(0, 0.18 * r, r, 0, Math.PI); ctx.bezierCurveTo(-r, -0.35 * r, -0.35 * r, -0.85 * r, 0, -1.45 * r); ctx.closePath(); ctx.fill();
    noArt(() => { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(-0.45 * r, -0.2 * r, 0.14 * r, 0.26 * r); });
    ctx.restore();
    if (mood) face(x, y + r * 0.28, Math.max(52, r * 0.72), mood, { look: o.look, seed: 3, ink: '#10233A' });
  }
  // 小水变成的一团蒸汽：一整条波浪边的云（一条路径，漫画描边只描外圈）
  function cloud(x, y, r, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1);
    ctx.fillStyle = STEAM; ctx.beginPath();
    for (let i = 0; i <= 96; i++) { const a = i / 96 * Math.PI * 2, rr = r * (0.9 + 0.1 * Math.abs(Math.sin(a * 4.5 + (o.ph || 0)))); ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr * 0.86); }
    ctx.closePath(); ctx.fill();
    ctx.restore();
    face(x, y + r * 0.06, Math.max(52, r * 0.5), mood, { look: o.look, seed: 3 });
  }
  // 热：锅底往上冒的热浪
  function heatWaves(x, y, w, k, t) {
    if (k <= 0.01) return;
    noArt(() => {
      ctx.save(); ctx.lineCap = 'round'; ctx.lineWidth = 9;
      for (let i = 0; i < 5; i++) {
        const p = (t * 0.7 + i * 0.2) % 1, xx = x - w / 2 + (i + 0.5) * w / 5;
        ctx.strokeStyle = rgba(HOTC, k * 0.85 * Math.sin(Math.PI * p)); ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const yy = y - p * 60 - j * 9, xw = xx + Math.sin(j * 0.8 + t * 5 + i) * 12; j ? ctx.lineTo(xw, yy) : ctx.moveTo(xw, yy); }
        ctx.stroke();
      }
      ctx.restore();
    });
  }
  // 压力表
  function gauge(x, y, r, p, label) {
    noArt(() => {
      ctx.save(); ctx.lineCap = 'butt';
      const a0 = Math.PI * 0.85, a1 = Math.PI * 2.15;
      for (let i = 0; i < 24; i++) { const f = i / 24; ctx.strokeStyle = f < 0.5 ? OKC : f < 0.78 ? '#F2A900' : RED; ctx.lineWidth = 30; ctx.beginPath(); ctx.arc(x, y, r, lerp(a0, a1, f), lerp(a0, a1, f + 1 / 24) + 0.01); ctx.stroke(); }
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, r + 17, a0, a1); ctx.stroke();
      const a = lerp(a0, a1, clamp(p)); ctx.strokeStyle = COL.ink; ctx.lineWidth = 12; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.stroke();
      ctx.fillStyle = COL.ink; ell(x, y, 20, 20);
      ctx.restore();
    });
    txt(label, x, y + r * 0.62 + 20, { size: 36, weight: 900, color: COL.ink, align: 'center' });
  }
  // 高压锅（o.noValve 时阀门那里打个红叉）
  function cooker(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = METAL2; rr({ x: -120, y: -40, w: 240, h: 150 }, 26); ctx.fill();
    ctx.fillStyle = METAL; rr({ x: -135, y: -70, w: 270, h: 46 }, 20); ctx.fill();
    ctx.fillStyle = '#2B2F38'; rr({ x: 130, y: -62, w: 110, h: 26 }, 12); ctx.fill(); rr({ x: -240, y: -62, w: 110, h: 26 }, 12); ctx.fill();
    if (!o.noValve) { ctx.fillStyle = RED; rr({ x: -18, y: -110, w: 36, h: 44 }, 10); ctx.fill(); }
    ctx.restore();
    if (o.noValve) noArt(() => { ctx.save(); ctx.translate(x, y - 95 * s); ctx.strokeStyle = RED; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-28, -28); ctx.lineTo(28, 28); ctx.moveTo(28, -28); ctx.lineTo(-28, 28); ctx.stroke(); ctx.restore(); });
  }
  // 三样电器的小图标
  function appliance(kind, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    if (kind === 'oven') { ctx.fillStyle = '#F2F2F2'; rr({ x: -100, y: -80, w: 200, h: 160 }, 18); ctx.fill(); ctx.fillStyle = '#3A3F4A'; rr({ x: -76, y: -46, w: 152, h: 100 }, 10); ctx.fill(); ctx.fillStyle = HOTC; rr({ x: -60, y: 30, w: 120, h: 10 }, 5); ctx.fill(); }
    else if (kind === 'fryer') { ctx.fillStyle = '#2F333C'; rr({ x: -80, y: -100, w: 160, h: 200 }, 40); ctx.fill(); ctx.fillStyle = '#F2F2F2'; rr({ x: -60, y: 10, w: 120, h: 70 }, 14); ctx.fill(); ctx.fillStyle = '#9AA0AA'; ell(0, -45, 26, 26); }
    else { ctx.fillStyle = '#F2F2F2'; rr({ x: -110, y: -72, w: 220, h: 144 }, 16); ctx.fill(); ctx.fillStyle = '#3A3F4A'; rr({ x: -92, y: -54, w: 140, h: 108 }, 10); ctx.fill(); ctx.fillStyle = '#9AA0AA'; ell(78, -24, 14, 14); ell(78, 20, 14, 14); }
    ctx.restore();
  }

  // ======================================================================================= inside：壳里憋着啥
  // 0 切开看，快一半是水  1 空气只胀一半上下  2 是它自己的水（揭晓）  3 胀 1600 多倍，20 滴水撑满一大瓶  4 硬壳 = 没阀门的高压锅  5 嘭  6 没划口别直接进三样电器
  const NX = CX, NY = 600, NR = 250;
  HERO.inside = S => {
    const t = S.t, d5 = S.cues[5].dur;
    const split = E.io(S.W(0, '切开看', 0.6));
    const heat = E.out(S.B(1, 0.8));
    const bk = clamp(S.W(5, '嘭', 1.2));                    // 炸开之后的 0→1
    const exploded = S.W(5, '嘭', 0.01) > 0;
    // 蒸汽的大小：第 3 句起长大，第 4 句顶满
    const grow = E.io(S.W(3, '蒸汽', 1.4)), press = E.io(S.B(4, 1.2)), strain = exploded ? 0 : clamp(press * 0.6 + S.B(5, d5 * 0.4) * 0.4);
    // ---- 上半：栗子
    heatWaves(NX, NY + NR + 40, 560, heat * (exploded ? 1 - bk : 1), t);
    if (!exploded) {
      fade(1 - split, () => nut(NX, NY, NR, {}));
      fade(split, () => {
        section(NX, NY, NR, { shake: strain * (0.4 + 0.6 * S.B(5, d5 * 0.4)), bulge: strain });
        // 栗肉里的水：一层小水点（快一半）
        const wk = E.out(S.W(0, '水', 0.6)) * (1 - grow);
        if (wk > 0.01) noArt(() => { ctx.save(); ctx.globalAlpha *= wk * 0.55; ctx.fillStyle = WATER; for (let i = 0; i < 44; i++) { const a = h1(i * 3.7) * 6.283, rr2 = Math.sqrt(h1(i * 5.9)) * NR * 0.62; ell(NX + Math.cos(a) * rr2, NY + 40 + Math.sin(a) * rr2 * 0.85, 10, 10); } ctx.restore(); });
        // 壳尖那一小块空气：第 1 句受热鼓一点（体积一半上下 → 半径大一成多）
        const airK = E.out(S.B(1, 0.6)), ab = 1 + 0.14 * E.io(S.W(1, '胀一半', 0.8)) * (1 - grow);
        noArt(() => { ctx.save(); ctx.globalAlpha *= 0.9 * (1 - grow); ctx.strokeStyle = '#7FB8E8'; ctx.lineWidth = 6; for (const [ax, ay, ar] of [[0, -0.86, 0.09], [-0.17, -0.74, 0.06], [0.16, -0.76, 0.055]]) { ctx.beginPath(); ctx.arc(NX + ax * NR, NY + ay * NR, ar * NR * ab, 0, 7); ctx.stroke(); } ctx.restore(); });
        if (airK > 0.01 && grow < 0.5) popAt(NX + 330, NY - 210, airK * (1 - clamp(grow * 2)), () => chip('空气 · 胀一半', NX + 300, NY - 210, '#7FB8E8', 1, 36, COL.ink));
        if (airK > 0.01 && grow < 0.5) line(NX + 160, NY - 210, NX + 36, NY - 0.86 * NR, COL.ink, 4, airK * (1 - clamp(grow * 2)));
        // 小水 → 一团蒸汽
        const cyx = NX, cyy = NY + 40, mood0 = S.B(2, 0.3) > 0 ? 'surprised' : S.B(1, 0.3) > 0 ? 'smug' : 'happy';
        if (grow < 0.35) {
          const dk = pop(S.W(0, '水', 0.5)), bob = Math.sin(t * 3) * 6;
          if (dk > 0.01) { ctx.save(); ctx.translate(cyx, cyy + bob); ctx.scale(dk, dk); ctx.translate(-cyx, -cyy - bob); drop(cyx, cyy + bob, 82, mood0, { look: S.B(1, 0.3) > 0 && S.B(2, 0.3) <= 0 ? [0, -1] : [0.3, 0.2] }); ctx.restore(); }
          if (!S.cover) bubble('我想*出去*', cyx + 150, cyy - 120, { k: E.out(S.W(0, '水', 0.4)) * (1 - Wd(S, 0, '水', 0.4, 2.0)), side: 1, size: 42 });
          if (!S.cover) emote('bang', cyx + 110, cyy - 130, S.W(2, '自己的水', 0.4) * (1 - S.W(2, '憋炸', 0.4)), { size: 80 });
        }
        if (grow > 0.2) {
          const r = lerp(80, 300, grow) + press * 14 + strain * Math.sin(t * 22) * 6;
          ctx.save(); ctx.beginPath(); ctx.translate(NX, NY + 0.09 * NR); ctx.scale(0.79, 0.75); nutPath(NR * (1 + 0.04 * strain)); ctx.restore();
          ctx.save(); ctx.clip();
          cloud(cyx, cyy, r, press > 0.5 ? 'angry' : grow > 0.7 ? 'scared' : 'surprised', { ph: t * 2 });
          ctx.restore();
          if (!S.cover) emote('sweat', cyx + 140, cyy - 120, press, { size: 80 });
          if (!S.cover) bubble('放我*出去*！', cyx + 250, NY - 200, { k: E.out(S.W(4, '出不去', 0.4)) * (1 - Wd(S, 4, '高压锅', 0.4, 0.6)), side: 1, size: 44 });
          // 往外顶的箭头
          if (press > 0.05) noArt(() => { for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, p = (t * 1.6 + i * 0.13) % 1, r0 = NR * 0.62 + p * 40; arrow(NX + Math.cos(a) * r0, NY + 40 + Math.sin(a) * r0 * 0.9, NX + Math.cos(a) * (r0 + 60), NY + 40 + Math.sin(a) * (r0 + 60) * 0.9, RED, 9, press * Math.sin(Math.PI * p), 20); } });
        }
        popAt(NX - 300, NY + 250, S.W(0, '快一半', 0.4) * (1 - grow), () => chip('快一半是水', NX - 270, NY + 250, WATER, 1, 40));
        popAt(NX - 300, NY - 250, S.W(4, '又硬又韧', 0.4), () => chip('又硬又韧', NX - 290, NY - 260, SHELL, 1, 40));
      });
    } else {
      // ---- 炸开：壳碎成几片飞出去，栗肉块往上蹦，蒸汽冲出来
      const f = E.out(bk), g = bk * bk;
      ctx.save(); ctx.globalAlpha *= 1 - E.sm(S.B(6, 0.6));
      for (let i = 0; i < 7; i++) {
        const a = i / 7 * 6.283 + 0.4, dist = f * (340 + h1(i * 2.3) * 160), x = NX + Math.cos(a) * dist, y = NY + Math.sin(a) * dist * 0.8 + g * 260;
        ctx.save(); ctx.translate(x, y); ctx.rotate(f * (h1(i * 4.1) - 0.5) * 8 + a);
        ctx.fillStyle = SHELL; ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(40, -50); ctx.lineTo(70, 10); ctx.lineTo(10, 40); ctx.lineTo(-50, 30); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      for (let i = 0; i < 4; i++) {
        const a = -Math.PI / 2 + (i - 1.5) * 0.6, dist = f * (250 + h1(i * 7.7) * 120), x = NX + Math.cos(a) * dist, y = NY + Math.sin(a) * dist + g * 420;
        ctx.fillStyle = KERN; ctx.save(); ctx.translate(x, y); ctx.rotate(f * 3 + i); ctx.beginPath(); ctx.moveTo(-40, -30); ctx.lineTo(36, -36); ctx.lineTo(44, 26); ctx.lineTo(-30, 38); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      burst('嘭', NX, NY, clamp(bk * 5) * (1 - E.sm(clamp((bk - 0.75) * 4)) * 0.4), 1.6);
      cloud(NX + f * 220, NY - 60 - f * 160, 120, 'dizzy', { ph: t * 2 });
      popAt(NX - 260, NY - 300, S.W(5, '飞出来', 0.4), () => chip('烫！', NX - 280, NY - 300, RED, 1, 56));
      ctx.restore();
    }
    // ---- 下半：第二个可视化（按句子换）
    const Y0 = 930;
    // 0：实拍（生栗子）
    fade(E.out(S.B(0, 0.5)) * (1 - E.sm(S.B(1, 0.5))), () => {
      const r = { x: 150, y: Y0 - 20, w: 780, h: 380 };
      img('raw', r, { fit: 'cover', rad: 18 }); strokeR(r, COL.ink, 6, 18);
      chip('生栗子 · 实拍', 300, Y0 + 22, COL.ink, 1, 34);
      credit('raw', r.x + r.w - 12, r.y + r.h - 12);
    });
    // 1–3：受热胀大多少
    const bars = E.out(S.B(1, 0.5)) * (1 - E.sm(S.W(3, '二十来滴', 0.5)));
    fade(bars, () => {
      txt('受热后，体积胀成几倍', 110, Y0 + 20, { size: 44, weight: 900, color: COL.ink });
      const bx = 330, unit = 70;
      txt('空气', 110, Y0 + 125, { size: 46, weight: 900, color: COL.ink });
      const ak = E.out(S.W(1, '胀一半', 0.6));
      fillR({ x: bx, y: Y0 + 80, w: unit * 1.5 * ak + 4, h: 64 }, '#7FB8E8', 12);
      txt('×1.5', bx + unit * 1.5 * ak + 26, Y0 + 128, { size: 52, weight: 900, color: COL.ink, fam: F.disp, alpha: ak });
      const wk = E.io(S.W(3, '一千六百', 0.9)), wx = lerp(4, 620, wk);
      txt('水→蒸汽', 110, Y0 + 265, { size: 46, weight: 900, color: WATER, alpha: E.out(S.B(2, 0.5)) });
      if (wk > 0) {
        fillR({ x: bx, y: Y0 + 220, w: wx, h: 64 }, WATER, 12);
        if (wk > 0.9) noArt(() => { ctx.strokeStyle = COL.bg; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(bx + 470, Y0 + 210); ctx.lineTo(bx + 450, Y0 + 255); ctx.lineTo(bx + 480, Y0 + 255); ctx.lineTo(bx + 460, Y0 + 300); ctx.stroke(); });
        popAt(bx + 440, Y0 + 350, S.W(3, '一千六百', 0.4), () => txt('×1600+', bx + 440, Y0 + 372, { size: 84, weight: 900, color: RED, fam: F.disp, align: 'center' }));
      }
    });
    // 3：二十来滴水 → 一大瓶蒸汽
    fade(E.out(S.W(3, '二十来滴', 0.5)) * (1 - E.sm(S.B(4, 0.5))), () => {
      const dk = S.W(3, '二十来滴', 0.6);
      for (let i = 0; i < 20; i++) { const x = 170 + (i % 5) * 52, y = Y0 + 70 + Math.floor(i / 5) * 64; popAt(x, y, clamp(dk * 3 - i * 0.1), () => drop(x, y, 16, null)); }
      txt('20 滴水', 270, Y0 + 360, { size: 44, weight: 900, color: WATER, align: 'center' });
      arrow(450, Y0 + 170, 570, Y0 + 170, COL.ink, 10, 1, 30);
      const fill = E.io(S.W(3, '饮料瓶', 0.9));
      ctx.save(); ctx.translate(780, Y0 + 190);
      ctx.fillStyle = '#E8F3FF'; rr({ x: -95, y: -150, w: 190, h: 300 }, 40); ctx.fill(); rr({ x: -40, y: -205, w: 80, h: 70 }, 14); ctx.fill();
      ctx.fillStyle = RED; rr({ x: -46, y: -230, w: 92, h: 34 }, 10); ctx.fill();
      ctx.restore();
      noArt(() => { ctx.save(); ctx.beginPath(); rr({ x: 690, y: Y0 + 45 + 300 * (1 - fill), w: 180, h: 290 * fill }, 34); ctx.clip(); ctx.fillStyle = 'rgba(160,175,200,0.55)'; for (let i = 0; i < 18; i++) { const p = (t * 0.5 + h1(i)) % 1; ell(700 + h1(i * 3.3) * 160, Y0 + 330 - p * 280, 24, 20); } ctx.restore(); });
      txt('一大瓶蒸汽', 780, Y0 + 400, { size: 44, weight: 900, color: COL.ink, align: 'center', alpha: fill });
    });
    // 4–5：压力表 + 没阀门的高压锅
    fade(E.out(S.B(4, 0.5)) * (1 - E.sm(S.B(6, 0.5))), () => {
      const p = exploded ? lerp(1, 0.02, E.out(bk)) : clamp(0.25 + 0.45 * press + 0.35 * S.B(5, d5 * 0.4)) + strain * Math.sin(t * 30) * 0.02;
      gauge(300, Y0 + 190, 150, p, '壳里的压力');
      popAt(760, Y0 + 170, S.W(4, '高压锅', 0.4), () => { cooker(760, Y0 + 190, 1.05, { noValve: true }); chip('没装阀', 760, Y0 + 360, RED, 1, 40); });
    });
    // 6：没划口，别直接进这三样
    fade(E.out(S.B(6, 0.4)), () => {
      [['oven', '烤箱', 220, '烤箱'], ['fryer', '空气炸锅', 540, '空气炸锅'], ['microwave', '微波炉', 860, '微波炉']].forEach(([k, name, x, w]) => {
        popAt(x, Y0 + 130, S.W(6, w, 0.4), () => { appliance(k, x, Y0 + 130, 1.0); txt(name, x, Y0 + 280, { size: 40, weight: 900, color: COL.ink, align: 'center' }); });
      });
      popAt(CX, NY - 40, S.B(6, 0.4, 0.1), () => { ctx.save(); ctx.translate(CX, NY - 40); ctx.rotate(-0.08); chip('没划口 · 别直接放', 0, 0, RED, 1, 62); ctx.restore(); });
      noArt(() => { const k = E.out(S.W(6, '微波炉', 0.5)); ctx.save(); ctx.globalAlpha *= k; ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, Y0 + 30); ctx.lineTo(970, Y0 + 250); ctx.stroke(); ctx.restore(); });
    });
  };

  // ======================================================================================= cut：划一刀
  // 0 划一刀 = 装个阀：蒸汽嘶嘶跑掉，压力憋不起来  1 看一眼你买的栗子（实拍：划了口烤好的栗子）
  HERO.cut = S => {
    const t = S.t, c1 = E.io(S.B(1, 0.6));
    fade(1 - c1, () => {
      const cut = E.io(S.W(0, '划一刀', 0.7)), vent = E.out(S.W(0, '嘶嘶', 0.5));
      heatWaves(CX, NY + NR + 40, 560, 1, t);
      nut(CX, NY, NR, { cut });
      // 一把刀划过去
      if (cut > 0 && cut < 1) noArt(() => { const k = cut, x = CX - 180 + k * 360, y = NY - 0.3 * NR - 120 + k * 200; ctx.save(); ctx.translate(x, y); ctx.rotate(0.6); ctx.fillStyle = '#C9CED6'; rr({ x: -20, y: -120, w: 40, h: 140 }, 8); ctx.fill(); ctx.fillStyle = '#2B2F38'; rr({ x: -16, y: 20, w: 32, h: 90 }, 8); ctx.fill(); ctx.restore(); });
      // 口子里冒出来的蒸汽
      if (vent > 0.01) noArt(() => {
        ctx.save(); ctx.lineCap = 'round';
        for (let i = 0; i < 6; i++) { const p = (t * 1.3 + i / 6) % 1, a = -Math.PI / 2 + (i - 2.5) * 0.25, x0 = CX, y0 = NY - 0.3 * NR; ctx.strokeStyle = rgba('#FFFFFF', vent * Math.sin(Math.PI * p)); ctx.lineWidth = 16; ctx.beginPath(); ctx.moveTo(x0 + Math.cos(a) * (30 + p * 200), y0 + Math.sin(a) * (30 + p * 200)); ctx.lineTo(x0 + Math.cos(a) * (60 + p * 260), y0 + Math.sin(a) * (60 + p * 260)); ctx.stroke(); }
        ctx.restore();
      });
      if (vent > 0.01) {
        const f = (t * 0.35) % 1;
        cloud(CX + 300 + f * 40, NY - 170 - f * 40, 95, 'joy', { ph: t * 2, look: [0.4, -0.3] });
        if (!S.cover) bubble('*出来*啦', CX + 260, NY - 290, { k: E.out(S.W(0, '嘶嘶', 0.4)) * (1 - Wd(S, 0, '嘶嘶', 0.4, 2.2)), side: -1, size: 44 });
      }
      popAt(CX - 280, NY - 120, S.W(0, '装个阀', 0.4), () => chip('= 泄气阀', CX - 280, NY - 130, OKC, 1, 46));
      // 下半：压力表停在低处
      const Y0 = 930;
      fade(E.out(S.B(0, 0.6, 0.3)), () => {
        gauge(300, Y0 + 190, 150, 0.12 + Math.sin(t * 3) * 0.02, '壳里的压力');
        popAt(760, Y0 + 170, S.W(0, '装个阀', 0.4), () => { cooker(760, Y0 + 190, 1.05, {}); });
        popAt(760, Y0 + 360, S.W(0, '憋不起来', 0.4), () => chip('憋不起来', 760, Y0 + 360, OKC, 1, 44));
      });
    });
    // 1：看一眼你的栗子（实拍）
    fade(c1, () => {
      const r = { x: 110, y: 290, w: 860, h: 580 };
      img('roasted', r, { fit: 'cover', rad: 20, focus: [0.5, 0.55] }); strokeR(r, COL.ink, 6, 20);
      chip('划了口烤好的栗子 · 实拍', CX, 330, COL.ink, 1, 36);
      credit('roasted', r.x + r.w - 12, r.y + r.h - 12);
      popAt(700, 700, S.W(1, '口子', 0.4), () => { noArt(() => { ctx.strokeStyle = '#FFE23D'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(660, 640, 80, 0, 7); ctx.stroke(); }); chip('口子', 800, 760, '#FFE23D', 1, 40, COL.ink); });
      const Y0 = 940;
      popAt(300, Y0 + 170, S.B(1, 0.4, 0.3), () => { nut(300, Y0 + 170, 130, {}); chip('先划一刀', 300, Y0 + 350, RED, 1, 40); });
      popAt(780, Y0 + 170, S.W(1, '口子', 0.4), () => { nut(780, Y0 + 170, 130, { cut: 1, open: 0.6 }); chip('有口子 · 放心烤', 780, Y0 + 350, OKC, 1, 40); });
    });
  };

  // ======================================================================================= moment：空气炸锅的炸篮
  // 开场（'open'）：一只手把最后一颗栗子丢进炸篮，计时盘飞快转一圈，正中那颗抖了两下——“嘭”地炸开，碎壳乱飞，一小团蒸汽晕乎乎地冒出来。
  // 结尾（'close'）：同一个炸篮，栗子都划了口、烤开了，冒着热气。
  const BASKET = { x: 90, y: 640, w: 900, h: 640 };
  const NUTS = [[230, 820, 100, -0.3], [420, 790, 95, 0.2], [700, 800, 100, 0.35], [860, 880, 92, -0.2], [250, 1060, 104, 0.15], [830, 1080, 100, -0.35], [560, 1110, 96, 0.1]];
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: -20, y: -20, w: W + 40, h: 1400 }, WALL, 0);
    noArt(() => { ctx.fillStyle = 'rgba(255,255,255,0.22)'; for (let i = 0; i < 6; i++) fillR({ x: i * 200 - 40, y: 0, w: 90, h: 1400 }, 'rgba(255,255,255,0.12)', 0); });
    fillR({ x: -20, y: 1180, w: W + 40, h: 300 }, COUNTER, 0);
    // 炸锅机身（上半）和计时盘
    ctx.fillStyle = '#2F333C'; rr({ x: 160, y: 250, w: 760, h: 440 }, 60); ctx.fill();
    const tk = close ? 1 : clamp(u / 1.2);
    ctx.fillStyle = '#F2F2F2'; ell(CX, 420, 92, 92);
    noArt(() => { ctx.strokeStyle = HOTC; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(CX, 420, 66, -Math.PI / 2, -Math.PI / 2 + Math.max(0.01, tk * 6.283)); ctx.stroke(); line(CX, 420, CX + Math.cos(-Math.PI / 2 + tk * 6.283) * 60, 420 + Math.sin(-Math.PI / 2 + tk * 6.283) * 60, '#2B2F38', 10); });
    // 炸篮
    ctx.fillStyle = METAL; rr(BASKET, 70); ctx.fill();
    noArt(() => { ctx.fillStyle = 'rgba(255,255,255,0.13)'; for (let i = 0; i < 12; i++) for (let j = 0; j < 8; j++) ell(150 + i * 70, 700 + j * 70, 9, 9); const g = ctx.createRadialGradient(CX, 980, 50, CX, 980, 520); g.addColorStop(0, rgba(HOTC, 0.38 * tk)); g.addColorStop(1, rgba(HOTC, 0)); ctx.fillStyle = g; ctx.fillRect(BASKET.x, BASKET.y, BASKET.w, BASKET.h); });
    // 栗子
    for (const [x, y, r, rot] of NUTS) nut(x, y, r, close ? { rot, cut: 1, open: 0.7 } : { rot });
    const MX = 540, MY = 900, MR = 140;
    const boom = close ? 0 : clamp((u - 1.45) / 0.9), shook = close ? 0 : clamp((u - 0.75) / 0.7);
    if (close) {
      nut(MX, MY, MR, { cut: 1, open: 0.8 });
      noArt(() => { ctx.save(); ctx.lineCap = 'round'; for (let i = 0; i < 9; i++) { const p = (S.t * 0.5 + i / 9) % 1, x = 200 + (i % 5) * 170; ctx.strokeStyle = rgba('#FFFFFF', 0.7 * Math.sin(Math.PI * p)); ctx.lineWidth = 12; ctx.beginPath(); for (let j = 0; j <= 10; j++) { const y = 760 - p * 220 - j * 12, xx = x + Math.sin(j * 0.6 + S.t * 2 + i) * 14; j ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); } ctx.stroke(); } ctx.restore(); });
      cloud(MX + 200, MY - 310 + Math.sin(S.t * 2) * 12, 90, 'joy', { ph: S.t * 2 });
    } else if (boom <= 0) {
      nut(MX + Math.sin(S.t * 70) * 10 * shook, MY - Math.abs(Math.sin(S.t * 18)) * 18 * shook, MR, { rot: Math.sin(S.t * 40) * 0.06 * shook });
      if (shook > 0) noArt(() => { for (let i = 0; i < 3; i++) { ctx.strokeStyle = rgba('#FFFFFF', 0.8 * shook); ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(MX + (i - 1) * 70, MY - MR * 1.4 - 20, 22, Math.PI, Math.PI * 1.9); ctx.stroke(); } });
    } else {
      const f = E.out(boom), g = boom * boom;
      for (let i = 0; i < 8; i++) {
        const a = i / 8 * 6.283 + 0.2, dist = f * (300 + h1(i * 2.3) * 240), x = MX + Math.cos(a) * dist, y = MY + Math.sin(a) * dist * 0.85 + g * 200;
        ctx.save(); ctx.translate(x, y); ctx.rotate(f * (h1(i * 4.1) - 0.5) * 9 + a); ctx.fillStyle = SHELL; ctx.beginPath(); ctx.moveTo(-50, -18); ctx.lineTo(34, -42); ctx.lineTo(58, 8); ctx.lineTo(8, 34); ctx.lineTo(-42, 26); ctx.closePath(); ctx.fill(); ctx.restore();
      }
      ctx.fillStyle = KERN; ctx.save(); ctx.translate(MX - f * 60, MY - f * 330 + g * 160); ctx.rotate(f * 4); ctx.beginPath(); ctx.moveTo(-60, -40); ctx.lineTo(50, -50); ctx.lineTo(62, 36); ctx.lineTo(-44, 52); ctx.closePath(); ctx.fill(); ctx.restore();
      star(MX, MY, 300 * (0.6 + 0.4 * clamp(boom * 4)), 170 * (0.6 + 0.4 * clamp(boom * 4)), 10, '#FFE23D');
      star(MX, MY, 170 * clamp(boom * 4), 90 * clamp(boom * 4), 8, '#FFFFFF');
      cloud(MX + f * 140, MY - 120 - f * 260, 96, 'dizzy', { ph: S.t * 2 });
    }
    // 你的手：从画面下方伸进来，把最后一颗丢进去；炸开时往回一缩
    if (!close) {
      const drop0 = clamp(u / 0.6), back = E.out(clamp((u - 1.5) / 0.4));
      const hx = 860, hy = 1340 - 470 * E.out(clamp(u / 0.35)) + back * 260;
      if (drop0 < 1) { const ny = lerp(hy - 150, 880, E.in(drop0)); nut(lerp(820, 860, drop0), ny, 92, { rot: drop0 * 1.5 }); }
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.25 - back * 0.2);
      fillR({ x: -70, y: 120, w: 140, h: 500 }, '#3E7CE0', 26);
      fit({ x: -150, y: -200, w: 300, h: 450 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#3E7CE0' }), 'bottom');
      ctx.restore();
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一颗正在炸开的栗子，壳尖被顶飞，里面冲出一团吓坏了的蒸汽。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.52, k = Math.min(b.w / 900, b.h / 860);
    posterBg('#FFD23F', '#E4572E', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (!S.layout) star(0, -40, 470, 300, 12, '#FFF3B0');
    // 下半颗：沿着一条锯齿线裁开
    const R = 300, jag = () => { ctx.moveTo(-1.2 * R, -0.25 * R); for (let i = 0; i <= 10; i++) ctx.lineTo(-1.1 * R + i * 0.22 * R, -0.25 * R + (i % 2 ? -0.13 : 0.1) * R); ctx.lineTo(1.2 * R, 1.3 * R); ctx.lineTo(-1.2 * R, 1.3 * R); ctx.closePath(); };
    ctx.save(); ctx.translate(-20, 90); ctx.beginPath(); jag(); ctx.clip(); nut(0, 0, R, {}); ctx.restore();
    ctx.fillStyle = KERN; ctx.beginPath(); ctx.ellipse(-20, 90 - 0.24 * R, 0.82 * R, 0.16 * R, 0, 0, 7); ctx.fill();
    // 蒸汽冲出来（有脸）
    cloud(-10, -170, 190, 'surprised', { ph: 1.2, look: [0, -0.3] });
    // 壳尖被顶飞（往左上）：同一颗栗子锯齿线以上的那一截
    ctx.save(); ctx.translate(-250, -300); ctx.rotate(-0.6); ctx.scale(0.62, 0.62); ctx.beginPath(); ctx.moveTo(-1.2 * R, -0.25 * R); for (let i = 0; i <= 10; i++) ctx.lineTo(-1.1 * R + i * 0.22 * R, -0.25 * R + (i % 2 ? -0.13 : 0.1) * R); ctx.lineTo(1.2 * R, -0.25 * R); ctx.lineTo(1.2 * R, -1.5 * R); ctx.lineTo(-1.2 * R, -1.5 * R); ctx.closePath(); ctx.clip(); ctx.translate(0, 0.5 * R); nut(0, 0, R, {}); ctx.restore();
    // 碎壳
    for (const [x, y, a, s] of [[330, -260, 0.8, 1.1], [380, 40, -0.5, 0.9], [-400, 60, 2.1, 0.9], [250, -420, 1.6, 0.7]]) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.scale(s, s); ctx.fillStyle = SHELL; ctx.beginPath(); ctx.moveTo(-60, -20); ctx.lineTo(40, -50); ctx.lineTo(70, 10); ctx.lineTo(10, 40); ctx.lineTo(-50, 30); ctx.closePath(); ctx.fill(); ctx.restore(); }
    ctx.restore();
  };
})();
