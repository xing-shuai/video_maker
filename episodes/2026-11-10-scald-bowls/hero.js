'use strict';
// 开水烫碗筷 —— 竖屏，memo + doodle。三支笔全片不换：黑画器具和坐标，红只画细菌，蓝只画水 / 茶；黄只表示热（温度计）。
// 细菌数量、曲线都是定性示意，不表示实测的菌落数或真实降温速度；片里的数字只有“不到三成”“一半左右”两处，来自 episode.json 的来源。
(() => {
  const TAU = Math.PI * 2;
  const L = (s, x, y, size = 38, color = COL.ink, align = 'center') => txt(s, x, y, { size, weight: 800, color, align, base: 'middle' });
  const fade = (a, f) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const oval = (x, y, rx, ry, c, lw = 0, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot, 0, TAU); if (lw) { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.stroke(); } else { ctx.fillStyle = c; ctx.fill(); } };
  const stroke = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.stroke(); };

  // ---------- 细菌：红色胶囊 + 两根鞭毛；dead 0→1 时缩小、褪成灰色空心 ----------
  function germ(x, y, r, t, i, dead = 0, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(h1(i * 4.1) * TAU + Math.sin(t * 1.7 + i) * 0.25 * (1 - dead));
    const k = 1 - dead * 0.3; ctx.scale(k, k);
    if (dead < 0.5) {
      ctx.beginPath(); for (let s = -1; s <= 1; s += 2) { ctx.moveTo(r * 1.15 * s, 0); for (let j = 1; j <= 6; j++) ctx.lineTo(r * (1.15 + j * 0.18) * s, Math.sin(t * 6 + j + i) * r * 0.22); }
      stroke(COL.hot, 3);
      oval(0, 0, r * 1.2, r * 0.68, COL.hot);
      oval(0, 0, r * 1.2, r * 0.68, COL.ink, 3);
    } else {
      ctx.setLineDash([6, 6]); oval(0, 0, r * 1.2, r * 0.68, COL.dim, 3); ctx.setLineDash([]);
      line(-r * 0.5, -r * 0.3, r * 0.5, r * 0.3, COL.dim, 3);
    }
    ctx.restore();
  }

  // ---------- 生活里的饭碗（3/4 俯视）：碗口椭圆、碗身、圈足；level 是碗里茶的多少 ----------
  function bowl(cx, cy, s, level = 0, t = 0, tilt = 0) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt); ctx.scale(s, s);
    const rx = 200, ry = 58;
    // 碗身外轮廓
    ctx.beginPath(); ctx.moveTo(-rx, 0); ctx.bezierCurveTo(-rx + 6, 120, -98, 176, -64, 184); ctx.lineTo(64, 184); ctx.bezierCurveTo(98, 176, rx - 6, 120, rx, 0);
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = COL.panel; ctx.fill(); ctx.restore(); stroke(COL.ink, 6);
    // 碗沿下一圈蓝色花边
    ctx.beginPath(); ctx.ellipse(0, 18, rx - 6, ry + 6, 0, 0.12, Math.PI - 0.12); stroke(COL.blue, 4);
    for (let j = 0; j < 9; j++) { const a = 0.35 + j * 0.3; oval(Math.cos(a) * (rx - 30), 40 + Math.sin(a) * (ry + 10) * 0.9, 7, 4, COL.blue, 3); }
    // 圈足
    ctx.beginPath(); ctx.moveTo(-66, 184); ctx.lineTo(-60, 204); ctx.lineTo(60, 204); ctx.lineTo(66, 184); stroke(COL.ink, 6);
    // 碗口
    oval(0, 0, rx, ry, COL.ink, 6); oval(0, 4, rx - 14, ry - 10, COL.dim, 2);
    if (level > 0.01) {                                            // 茶面：碗口里一圈小一点的椭圆
      const k = 0.55 + 0.4 * level, yy = 34 - 26 * level;
      ctx.save(); ctx.beginPath(); ctx.ellipse(0, 4, rx - 14, ry - 10, 0, 0, TAU); ctx.clip();
      ctx.globalAlpha *= 0.38; oval(0, yy, (rx - 14) * k, (ry - 10) * k, COL.blue); ctx.restore();
      ctx.beginPath(); ctx.ellipse(0, yy, (rx - 14) * k, (ry - 10) * k, 0, 0, TAU); stroke(COL.blue, 4);
      for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.ellipse(Math.sin(t * 2 + j) * 20, yy, (rx - 60) * k * (0.3 + j * 0.2), (ry - 30) * k * (0.3 + j * 0.2), 0, 0.3, 2.2); stroke(COL.blue, 2); }
    }
    ctx.restore();
  }
  function steam(x, y, h, t, a = 1, n = 3) {
    fade(a, () => { for (let i = 0; i < n; i++) { const p = (t * 0.5 + i / n) % 1; ctx.save(); ctx.globalAlpha *= Math.sin(p * Math.PI) * 0.8; ctx.beginPath(); const x0 = x + (i - (n - 1) / 2) * 46; for (let j = 0; j <= 12; j++) { const yy = y - p * 60 - j * h / 12; const xx = x0 + Math.sin(j * 0.8 + t * 3 + i) * 12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } stroke(COL.dim, 4); ctx.restore(); } });
  }
  // 筷子：一双，从 (x,y) 斜着伸出去
  function chopsticks(x, y, len, ang, s = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
    for (const d of [-9, 9]) { ctx.beginPath(); ctx.moveTo(0, d * 0.5); ctx.lineTo(len, d * 1.6); stroke(COL.ink, 7); }
    ctx.beginPath(); ctx.moveTo(len * 0.72, -12); ctx.lineTo(len * 0.72, 22); stroke(COL.sun, 5);
    ctx.restore();
  }
  // 茶壶（侧面）：壶身、壶盖、钮、壶嘴、提梁；tip 是倾斜角
  function teapot(x, y, s, tip = 0, opts = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-tip); ctx.scale(s, s);
    ctx.beginPath(); ctx.ellipse(0, 0, 150, 112, 0, 0, TAU); ctx.save(); ctx.globalAlpha *= 0.55; ctx.fillStyle = COL.panel; ctx.fill(); ctx.restore(); stroke(COL.ink, 7);
    ctx.beginPath(); ctx.ellipse(0, -96, 72, 20, 0, 0, TAU); stroke(COL.ink, 6);
    oval(0, -122, 18, 12, COL.ink, 6);
    // 壶嘴向左伸
    ctx.beginPath(); ctx.moveTo(-128, 30); ctx.bezierCurveTo(-190, 20, -205, -40, -246, -76); ctx.lineTo(-232, -92); ctx.bezierCurveTo(-196, -64, -170, -38, -134, -30); stroke(COL.ink, 7);
    // 侧把手
    ctx.beginPath(); ctx.moveTo(138, -46); ctx.bezierCurveTo(232, -60, 236, 64, 132, 52); stroke(COL.ink, 12);
    // 壶身一道蓝色花纹
    ctx.beginPath(); ctx.ellipse(0, 10, 146, 30, 0, 0.1, Math.PI - 0.1); stroke(COL.blue, 4);
    if (opts.label) L(opts.label, 0, 30, 34);
    ctx.restore();
  }
  // 茶壶嘴的世界坐标（跟着 teapot 的变换算）
  const spoutAt = (x, y, s, tip) => ({ x: x + (Math.cos(-tip) * -246 - Math.sin(-tip) * -84) * s, y: y + (Math.sin(-tip) * -246 + Math.cos(-tip) * -84) * s });
  function stream(x0, y0, x1, y1, t, a = 1) {
    fade(a, () => { ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(x0 - 30, (y0 + y1) / 2, x1, y1); stroke(COL.blue, 12); ctx.beginPath(); ctx.moveTo(x0 - 4, y0 + 6); ctx.quadraticCurveTo(x0 - 34, (y0 + y1) / 2 + Math.sin(t * 9) * 4, x1 - 4, y1); stroke(COL.panel, 3); });
  }
  // 拿茶壶的手：从右边画面外伸进来，握住提把
  function holdHand(hx, hy) {
    ctx.save(); ctx.translate(hx, hy);
    ctx.beginPath(); ctx.moveTo(0, -40); ctx.lineTo(420, -110); ctx.lineTo(440, 60); ctx.lineTo(10, 46); ctx.closePath(); ctx.fillStyle = COL.blue; ctx.fill(); stroke(COL.ink, 5);
    ctx.beginPath(); ctx.moveTo(-6, -46); ctx.bezierCurveTo(-60, -60, -98, -30, -96, 4); ctx.bezierCurveTo(-94, 40, -54, 58, -4, 50); ctx.closePath(); ctx.fillStyle = '#E8B48F'; ctx.fill(); stroke(COL.ink, 5);
    for (let j = 0; j < 3; j++) { ctx.beginPath(); ctx.moveTo(-70 + j * 6, -24 + j * 22); ctx.lineTo(-30, -20 + j * 22); stroke(COL.ink, 3); }
    ctx.restore();
  }
  function table() {
    ctx.save(); ctx.globalAlpha *= 0.42; fillR({ x: 0, y: 240, w: W, h: 1100 }, COL.sun); ctx.restore();
    for (let i = 0; i < 9; i++) line(0, 300 + i * 132, W, 270 + i * 132, COL.panel, 3, 0.7);          // 桌面木纹
    line(0, 1060, W, 1040, COL.ink, 4, 0.35);
  }
  // 放大镜：里面是碗内壁上的细菌，live 是还活着的个数（按 KILL 顺序先死）
  function lens(cx, cy, r, t, dieK, a) {
    fade(a, () => {
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip();
      ctx.save(); ctx.globalAlpha *= 0.3; fillR({ x: cx - r, y: cy - r, w: r * 2, h: r * 2 }, COL.blue); ctx.restore();
      for (let i = 0; i < 8; i++) { const a2 = i * 2.399, rr2 = r * 0.62 * Math.sqrt((i + 0.6) / 8); germ(cx + Math.cos(a2) * rr2, cy + Math.sin(a2) * rr2, 24, t, i, i < 2 ? dieK : 0); }
      ctx.restore();
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); stroke(COL.ink, 14);
      ctx.beginPath(); ctx.moveTo(cx + r * 0.72, cy + r * 0.72); ctx.lineTo(cx + r * 1.28, cy + r * 1.28); stroke(COL.ink, 26);
    });
  }

  HERO.moment = S => {
    // 0.3–1.5 倒茶；0.7–1.2 放大镜滑进来；1.7–2.3 只有两个细菌死掉；1.8–2.4 壶抬回去；2.3–3.3 端碗晃一圈；3.8 起把茶倒掉。结尾那次停在倒完。
    const close = S.moment === 'close', u = close ? 9 : S.u;
    const tip = E.io(clamp((u - 0.1) / 0.35)) * 0.62 * (1 - E.io(clamp((u - 1.8) / 0.6))), on = clamp((u - 0.35) / 0.1) * (1 - clamp((u - 1.6) / 0.2));
    const fill = clamp((u - 0.35) / 1.2), lensIn = E.out(clamp((u - 0.7) / 0.5)), die = E.io(clamp((u - 1.7) / 0.6));
    const swirl = clamp((u - 2.3) / 1.0), dumpK = E.io(clamp((u - 3.8) / 1.2));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 240, W, 1100); ctx.clip();
    table();
    const bx = 500 - dumpK * 60, by = 900 - dumpK * 70, bs = 1.85;
    const rot = Math.sin(swirl * TAU * 1.5) * 0.07 * Math.sin(swirl * Math.PI) - dumpK * 0.5;
    const level = Math.min(1, fill * 1.1) * (1 - dumpK);
    bowl(bx, by, bs, level, S.t * (1 + swirl * 3), rot);
    ctx.save(); ctx.translate(bx, by); ctx.rotate(rot); chopsticks(120, -10, 380, -0.62, 1); ctx.restore();
    steam(bx, by - 70, 150, S.t, Math.min(1, fill * 2) * (1 - dumpK * 0.6));
    fade(dumpK * (1 - clamp((u - 5) / 0.4)), () => stream(bx - 330, by - 60, bx - 380, 1330, S.t, 1));   // 倒进旁边的空碗（画面左下外）
    const tx = 840, ty = 470 - E.io(clamp((u - 1.8) / 0.6)) * 60, ts = 0.95, sp = spoutAt(tx, ty, ts, tip);
    stream(sp.x, sp.y, bx - 40, by - 20, S.t, on);
    teapot(tx, ty, ts, tip);
    holdHand(tx + 210 * ts * Math.cos(tip), ty - 210 * ts * Math.sin(tip));
    ctx.save(); ctx.translate((1 - lensIn) * -420, 0); lens(300, 560, 175, S.t, die, 1); ctx.restore();
    ctx.restore();
  };

  // ---------- 碗的剖面：半个椭圆的碗壁，内壁上贴着细菌 ----------
  const KILL = [3, 7, 0, 5, 9, 1, 6, 2, 8, 4];                     // 死的先后顺序（固定）
  function cutBowl(cx, cy, rx, ry, level, t, alive, n = 10, o = {}) {
    // alive: 还活着几个（可以是小数，最后一个按小数部分褪掉）
    ctx.save();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx - 16, ry - 16, 0, 0, Math.PI); ctx.closePath(); ctx.save(); ctx.clip();
    if (level > 0.01) { const wy = cy + (ry - 16) * (1 - level); ctx.globalAlpha *= 0.34; ctx.fillStyle = COL.blue; ctx.fillRect(cx - rx, wy, rx * 2, ry); ctx.globalAlpha /= 0.34; line(cx - rx, wy, cx + rx, wy, COL.blue, 5); }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI); stroke(COL.ink, 12);
    ctx.beginPath(); ctx.ellipse(cx, cy, rx - 22, ry - 22, 0, 0.02, Math.PI - 0.02); stroke(COL.dim, 3);
    line(cx - rx - 10, cy, cx - rx + 26, cy, COL.ink, 12); line(cx + rx - 26, cy, cx + rx + 10, cy, COL.ink, 12);
    // 圈足
    ctx.beginPath(); ctx.moveTo(cx - rx * 0.32, cy + ry * 0.96); ctx.lineTo(cx - rx * 0.3, cy + ry + 26); ctx.lineTo(cx + rx * 0.3, cy + ry + 26); ctx.lineTo(cx + rx * 0.32, cy + ry * 0.96); stroke(COL.ink, 10);
    for (let k = 0; k < n; k++) {
      const i = k, th = 0.32 + (Math.PI - 0.64) * (k / (n - 1));
      const rank = KILL.indexOf(i % 10), deadK = clamp((n - alive) - rank);
      germ(cx + (rx - 44) * Math.cos(th), cy + (ry - 44) * Math.sin(th), o.r || 24, t, i, deadK);
    }
    ctx.restore();
  }
  // 温度计：fill 0..1，mark100 画 100℃ 刻度
  function thermo(x, y, h, fill, o = {}) {
    ctx.save();
    strokeR({ x: x - 22, y, w: 44, h }, COL.ink, 6, 22);
    oval(x, y + h + 26, 40, 40, COL.ink, 6);
    oval(x, y + h + 26, 28, 28, COL.sun);
    const fh = (h - 20) * clamp(fill); fillR({ x: x - 10, y: y + h - fh, w: 20, h: fh + 20 }, COL.sun, 8);
    for (let j = 1; j < 6; j++) line(x + 22, y + j * h / 6, x + 40, y + j * h / 6, COL.ink, 3);
    if (o.mark100 !== undefined) { const yy = y + h - (h - 20) * o.mark100; line(x - 60, yy, x + 70, yy, COL.ink, 3, 0.9, [10, 8]); L('100℃', x + 80, yy, 32, COL.ink, 'left'); }
    ctx.restore();
  }
  // 时钟：p 0..1 指针走一圈
  function clock(x, y, r, p) {
    ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); stroke(COL.ink, 6);
    for (let j = 0; j < 12; j++) { const a = j / 12 * TAU; line(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92, COL.ink, 3); }
    const a = -Math.PI / 2 + p * TAU; line(x, y, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, COL.ink, 6);
    line(x, y, x, y - r * 0.5, COL.ink, 7); oval(x, y, 7, 7, COL.ink);
    ctx.restore();
  }

  // 下半屏的坐标图
  const G = { x: 170, y: 930, w: 780, h: 300 };
  function axes(yLabel, xLabel = '时间 →') {
    line(G.x, G.y, G.x, G.y + G.h, COL.ink, 5); line(G.x, G.y + G.h, G.x + G.w, G.y + G.h, COL.ink, 5);
    L(yLabel, G.x - 6, G.y - 30, 32, COL.ink, 'left'); L(xLabel, G.x + G.w, G.y + G.h + 36, 30, COL.dim, 'right');
  }
  const SURV = { warm: [10, 7, 5, 3.5, 2.5, 1.7, 1.2], hot: [10, 4, 1.6, 0.6, 0.2, 0, 0] };
  const survAt = (arr, p) => { const f = clamp(p) * (arr.length - 1), i = Math.min(arr.length - 2, Math.floor(f)); return lerp(arr[i], arr[i + 1], f - i); };
  // 存活曲线：阶梯状（一批一批），画到进度 p
  function survCurve(arr, p, color, dash) {
    const n = arr.length - 1, X = i => G.x + (i / n) * G.w, Y = v => G.y + G.h - (v / 10) * (G.h - 20);
    ctx.save(); ctx.beginPath(); ctx.rect(G.x - 10, G.y - 20, G.w * clamp(p) + 12, G.h + 40); ctx.clip();
    ctx.beginPath(); ctx.moveTo(X(0), Y(arr[0]));
    for (let i = 1; i <= n; i++) { ctx.lineTo(X(i), Y(arr[i - 1])); ctx.lineTo(X(i), Y(arr[i])); }
    if (dash) ctx.setLineDash(dash); stroke(color, 7); ctx.setLineDash([]);
    ctx.restore();
    return { X, Y };
  }

  HERO.heat = S => {
    const c = S.t < S.cues[1].t0 ? 0 : S.t < S.cues[2].t0 ? 1 : S.t < S.cues[3].t0 ? 2 : 3;
    if (c === 0) {
      const p = clamp((S.t - S.cues[0].t0) / S.cues[0].dur * 1.15 - 0.15);
      L('泡在热水里，细菌一批批死', 540, 300, 42);
      cutBowl(540, 430, 380, 360, 0.82, S.t, survAt(SURV.warm, p));
      steam(540, 470, 90, S.t, 1, 4);
      axes('剩下的细菌');
      survCurve(SURV.warm, p, COL.hot);
      fade(S.W(0, '一批一批', 0.4), () => L('一批', G.x + G.w * 0.22, G.y + 40, 34, COL.ink));
      return;
    }
    if (c === 1) {
      const p = clamp((S.t - S.cues[1].t0) / S.cues[1].dur * 1.1 - 0.05), hotK = S.W(1, '越快', 0.5), longK = S.W(1, '多泡一会儿', 0.3);
      L('水越烫，死得越快', 540, 300, 42);
      cutBowl(300, 470, 200, 190, 0.82, S.t, survAt(SURV.warm, p), 6, { r: 18 });
      cutBowl(780, 470, 200, 190, 0.82, S.t, survAt(SURV.hot, p * hotK), 6, { r: 18 });
      L('热水', 300, 420, 36); L('更烫', 780, 420, 36, COL.ink);
      steam(780, 450, 70, S.t, 1, 3); steam(300, 450, 50, S.t, 0.5, 2);
      clock(540, 750, 52, p);
      axes('剩下的细菌');
      survCurve(SURV.warm, 1, COL.hot);
      survCurve(SURV.hot, p * 1.4 * hotK, COL.ink, [16, 10]);
      fade(hotK, () => L('更烫', G.x + G.w * 0.2, G.y + G.h - 50, 34, COL.ink));
      fade(longK, () => {
        const x0 = G.x, x1 = G.x + G.w * 0.5, y = G.y + G.h + 34;
        line(x0, y, x1, y, COL.ink, 4); line(x0, y - 14, x0, y + 14, COL.ink, 4); line(x1, y - 14, x1, y + 14, COL.ink, 4);
        L('也要好一会儿', x1 + 20, y, 34, COL.hot, 'left');
      });
      return;
    }
    if (c === 2) {
      const potK = E.out(S.B(2, 0.6)), drop = E.io(S.W(2, '滚开', 0.9));
      L('端上桌的茶，早就不滚了', 540, 300, 42);
      teapot(470, 600, 1.15, 0, {});
      steam(450, 450, 90, S.t, 1 - drop * 0.5, 3);
      thermo(830, 420, 330, lerp(0.95, 0.68, drop), { mark100: 0.95 });
      axes('水温');
      const Y = v => G.y + G.h - v * (G.h - 20);
      line(G.x, Y(0.95), G.x + G.w, Y(0.95), COL.ink, 3, 0.8, [12, 10]); L('100℃', G.x + G.w, Y(0.95) - 26, 30, COL.ink, 'right');
      fade(potK, () => { oval(G.x + 30, Y(lerp(0.95, 0.68, drop)), 14, 14, COL.sun); oval(G.x + 30, Y(lerp(0.95, 0.68, drop)), 14, 14, COL.ink, 4); L('壶里', G.x + 60, Y(lerp(0.95, 0.68, drop)) + 36, 32, COL.ink, 'left'); });
      return;
    }
    // c === 3：倒进凉碗 → 温度再掉 → 几秒倒掉，细菌大多还在
    const pourK = E.io(S.W(3, '凉碗', 0.8)), fall = E.io(S.W(3, '往下掉', 1.0)), dump = E.io(S.W(3, '倒掉', 0.7));
    L(dump > 0.5 ? '倒掉了，细菌大多还在' : '茶倒进凉碗里', 540, 300, 42);
    const level = 0.8 * pourK * (1 - dump);
    cutBowl(540, 440, 380, 360, level, S.t, 10 - 2 * fall, 10);
    fade(pourK * (1 - dump), () => {                                 // 碗壁吸热：黑色小箭头从水里指向碗壁
      for (const s of [-1, 1]) for (let j = 0; j < 2; j++) { const yy = 620 + j * 80; arrow(540 + s * 180, yy, 540 + s * 290, yy + 20, COL.ink, 5, fall, 18); }
      L('热被碗吸走', 540, 640, 34, COL.ink);
    });
    axes('水温');
    const Y = v => G.y + G.h - v * (G.h - 20);
    line(G.x, Y(0.95), G.x + G.w, Y(0.95), COL.ink, 3, 0.8, [12, 10]); L('100℃', G.x + G.w, Y(0.95) - 26, 30, COL.ink, 'right');
    // 温度曲线：壶里 0.68 → 碰到凉碗掉到 0.45 → 慢慢降；dump 时截止
    const pts = []; for (let i = 0; i <= 40; i++) { const x = i / 40; const v = x < 0.12 ? 0.68 : 0.45 + 0.23 * Math.exp(-(x - 0.12) * 30) - 0.06 * (x - 0.12); pts.push([G.x + 30 + x * (G.w - 60), Y(v)]); }
    const shown = Math.floor(lerp(3, 40, Math.max(pourK * 0.25, fall * 0.55 + dump * 0.45)));
    ctx.beginPath(); pts.slice(0, shown + 1).forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); stroke(COL.ink, 7);
    fade(dump, () => { const [x, y] = pts[shown]; line(x, y - 40, x, G.y + G.h, COL.ink, 4, 1, [8, 8]); L('倒掉', x, y - 64, 34, COL.ink); });
    fade(fall, () => L('只有几秒', G.x + G.w * 0.32, G.y + G.h - 40, 32, COL.dim));
  };

  // ---------- 实测：三只碗，细菌少了多少 ----------
  function germRow(x, y, n, killed, t, r = 22, gap = 62) {
    for (let i = 0; i < n; i++) germ(x + i * gap, y, r, t, i + 20, i < killed ? 1 : 0);
  }
  function testRow(y, label, sub, frac, killed, k, S, txtR) {
    fade(k, () => {
      ctx.save(); ctx.translate((1 - E.out(k)) * 60, 0);
      bowl(165, y + 30, 0.55, 0.8, S.t);
      L(label, 300, y - 60, 40, COL.ink, 'left');
      L(txtR, 1000, y - 60, 44, COL.hot, 'right');
      const kk = killed * E.out(clamp(k * 1.4 - 0.2));
      for (let i = 0; i < 10; i++) germ(340 + (i % 5) * 140, y + 30 + Math.floor(i / 5) * 90, 28, S.t, i + 20, i < kk ? clamp(kk - i) : 0);
      ctx.restore();
    });
  }
  HERO.tests = S => {
    const a = E.out(S.B(0, 0.5)), b = E.out(S.B(1, 0.5)), c = E.out(S.B(2, 0.5)), d = S.t >= S.cues[3].t0;
    if (!d) {
      L('烫完，细菌少了多少', 540, 300, 42);
      testRow(420, '开水烫 5 秒', '', 0.3, 2, a, S, '不到 3 成');
      testRow(690, '80℃ 冲 30 秒', '', 0.5, 5, b, S, '一半左右');
      fade(a * (1 - c), () => { ctx.save(); ctx.setLineDash([14, 12]); strokeR({ x: 110, y: 905, w: 860, h: 360 }, COL.dim, 4, 16); ctx.restore(); L('真要消毒呢？', 540, 1085, 48, COL.dim); });
      fade(c, () => {
        // 正规消毒：一锅沸水里煮着碗，旁边时钟走好几圈
        const y = 990;
        ctx.save(); ctx.beginPath(); ctx.moveTo(130, y - 60); ctx.lineTo(150, y + 130); ctx.quadraticCurveTo(152, y + 160, 190, y + 160); ctx.lineTo(530, y + 160); ctx.quadraticCurveTo(568, y + 160, 570, y + 130); ctx.lineTo(590, y - 60); stroke(COL.ink, 9);
        ctx.restore();
        ctx.save(); ctx.beginPath(); ctx.rect(140, y - 20, 440, 170); ctx.clip(); ctx.globalAlpha *= 0.32; fillR({ x: 140, y: y - 20, w: 440, h: 180 }, COL.blue); ctx.restore();
        line(140, y - 20, 580, y - 20, COL.blue, 5);
        bowl(360, y + 30, 0.6, 0, S.t, 0.35);
        for (let i = 0; i < 9; i++) { const p = (S.t * 0.8 + h1(i * 3)) % 1; oval(170 + h1(i * 7) * 380, y + 140 - p * 150, 8 + h1(i) * 6, 8 + h1(i) * 6, COL.blue, 3); }
        steam(360, y - 40, 80, S.t, 1, 3);
        for (let i = 0; i < 4; i++) germ(200 + i * 110, y + 120 - (i % 2) * 30, 18, S.t, i + 40, 1);
        clock(760, y + 20, 70, (S.t - S.cues[2].t0) * 0.9);
        L('沸水煮几分钟', 780, y + 130, 38, COL.ink);
        L('或蒸汽、消毒柜', 780, y + 180, 32, COL.dim);
      });
      fade(Math.max(a, b) * (1 - c), () => L('各家条件不同，只看大概', 540, 1300, 28, COL.dim));
      return;
    }
    // 第 4 句：冲掉灰 / 有油有味就换一副
    const dust = E.io(S.W(3, '冲掉点灰', 1.0)), swap = E.io(S.W(3, '换一副', 0.8));
    L(swap > 0.4 ? '有油、有怪味：换一副' : '烫一下：冲掉点灰', 540, 300, 42);
    const ox = lerp(540, -300, swap), nx = lerp(1400, 540, swap);
    ctx.save(); ctx.translate(ox - 540, 0);
    bowl(540, 700, 2.1, 0, S.t);
    for (let i = 0; i < 16; i++) { const a = h1(i * 5) * TAU, rr = Math.sqrt(h1(i * 9)); const x = 540 + Math.cos(a) * rr * 330 + dust * 60, y = 712 + Math.sin(a) * rr * 70; fade(1 - dust, () => oval(x, y, 5, 4, COL.dim)); }   // 碗里的灰：被水冲走（淡出），不穿过碗壁
    fade(dust, () => { stream(800, 380, 660, 680, S.t, 1 - swap); });
    // 碗内壁上的油渍（黄）
    for (let i = 0; i < 3; i++) oval(430 + i * 110, 715 + (i % 2) * 18, 44, 14, COL.sun, 0, 0.2 - i * 0.2);
    ctx.restore();
    fade(swap, () => { ctx.save(); ctx.translate(nx - 540, 0); bowl(540, 700, 2.1, 0, S.t); ctx.restore(); });
    fade(swap, () => { arrow(820, 1180, 300, 1180, COL.ink, 6, 1, 22); L('跟店家说一声', 540, 1250, 36, COL.ink); });
  };

  // ---------- 封面海报：一只碗，茶壶正往里倒，碗沿上探出一个细菌 ----------
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#7FD3B6', '#2F9C7C', { x: cx, y: cy, rays: 0 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    bowl(-60, 120, 1.9, 0.9, 0.4);
    chopsticks(60, 110, 360, -0.6, 1);
    steam(-60, 40, 140, 0.4, 1, 3);
    const tip = 0.6, tx = 260, ty = -270, ts = 0.85, sp = spoutAt(tx, ty, ts, tip);
    stream(sp.x, sp.y, -100, 100, 0.4, 1);
    teapot(tx, ty, ts, tip);
    germ(-380, 120, 46, 0.3, 1); germ(-300, 230, 38, 0.3, 4);
    ctx.restore();
  };
})();
