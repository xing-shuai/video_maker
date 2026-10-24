'use strict';
// 二维码脏了一块，为什么有时还能扫 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 white + 画风 flat。
// 全片围着一组对比：两张一样的点餐码各溅上一滴一样大的红油，落在中间的那张扫得出，落在右上角定位方块上的那张扫不出。
// 码是真的：2 版、H 级纠错，内容“看完智商+1”（UTF-8 正好 14 字节），由 node 的 qrcode 库生成后把格子抄在下面；
// CWS 是每个格子属于第几个码字（'0'+n，0–15 装内容，16–43 是纠错码，'.' 是定位、定时、格式这些固定图案）。
// 污渍沾到的码字按格子中心是否落在污渍轮廓里来数：中间那滴（12.5, 12.5, R 2.7）沾到 7 个，角上那滴（21.5, 3.5）一个也没沾到；
// 中间那滴长到 R ≈ 4.7 时超过 14 个（这个码最多能纠 14 个错字节）。
// moment：火锅桌上两张码，两滴油溅上去，扫描线扫过，左边出绿勾、右边一直扫不出；结尾一根手指把右上角擦干净，右边也出了勾。
// bytes（格子里存了啥）：放大左边的码 → 一位 / 八格一字节 → 44 个字节、16 个装内容、28 个纠错码 → 两点定直线、多存两个点 → 三次曲线 → 沾到 7 个，没超过 14。
// corner（坏在角上）：右边的码沾到 0 个 → 三个定位方块、L 形、格子 → 盖住一个，格子对不上 → 中间污渍长大，超过 14 → 四档纠错等级。
(() => {
  const N = 25;
  const ROWS = ['1111111010110001101111111', '1000001011010011101000001', '1011101011100010001011101', '1011101000101111001011101', '1011101000000010101011101', '1000001011000100101000001', '1111111010101010101111111', '0000000011010100000000000', '0011101011111100011100111', '0111110100101001100111101', '1111011100110111111010100', '1101110000001011011010101', '0010011110000111000111110', '1001100001010011011010011', '1010101001101011111100000', '1001110111100011011011110', '1010111101000011111111111', '0000000010010010100010100', '1111111001010010101011110', '1000001001111111100011100', '1011101011111101111111010', '1011101010011000100100101', '1011101010011101101011001', '1000001001010101111010101', '1111111001110101000101111'];
  const CWS = ['.........ONNNCBBB........', '.........OONNCCBB........', '.........OONNCCBB........', '.........OONMCCBA........', '.........POMMDCAA........', '.........PPMMDDAA........', '.........................', '.........PPMMDDAA........', '.........PPMLDDA@........', '[ZZZWV.VVQPLLED@@::::4433', '[[ZZWW.VVQQLLEE@@;;::4433', '[[ZZWW.VVQQLLEE@@;;::4433', '[[ZYWW.VUQQLKEE@?;;994433', '.[YYXW.UURQKKFE??;;995522', '..YYXX.UURRKKFF??<<995522', '..YYXX.UURRKKFF??<<995522', '..YXXX.UTRRKJFF?.....5522', '.........SRJJGF>.....6611', '.........SSJJGG>.....6611', '.........SSJJGG>.....6611', '.........SSJIGG>.....6611', '.........TSIIHG>><<887700', '.........TTIIHH>><<887700', '.........TTIIHH====887700', '.........TTIIHH====887700'];
  const dark = (r, c) => ROWS[r][c] === '1';
  const cwOf = (r, c) => (r < 0 || c < 0 || r >= N || c >= N || CWS[r][c] === '.') ? -1 : CWS[r].charCodeAt(c) - 48;
  const NDATA = 16, NCW = 44, FIX = 14;
  const QR_INK = '#1E2130', STICK = '#FFFFFF', OIL = '#B3301B', OIL_DK = '#86200F', OIL_LT = '#E0583A';
  const FINDERS = [[3.5, 3.5], [3.5, 21.5], [21.5, 3.5]];            // 三个定位方块的中心（行, 列）

  // 污渍：一个不规则的圆，半径随角度起伏（和数码字的脚本用的是同一个函数）
  const blobR = (a, R) => R * (1 + 0.13 * Math.sin(3 * a + 1) + 0.08 * Math.sin(5 * a + 2.1));
  function touched(cx, cy, R) {
    const s = new Set();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const k = cwOf(r, c); if (k < 0) continue;
      const x = c + 0.5 - cx, y = r + 0.5 - cy;
      if (Math.hypot(x, y) < blobR(Math.atan2(y, x), R)) s.add(k);
    }
    return s;
  }
  const MID = { cx: 12.5, cy: 12.5, R: 2.7 }, CORNER = { cx: 21.5, cy: 3.5, R: 2.7 }, BIGR = 5.6;
  const MID_HIT = [...touched(MID.cx, MID.cy, MID.R)];                // 7 个

  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 36, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, border: bg ? undefined : COL.line, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };

  // ---------- 画码 ----------
  // g = {x, y, m}：码区左上角和一格的边长；贴纸四周留 q 格白边
  const lerpG = (a, b, k) => ({ x: lerp(a.x, b.x, k), y: lerp(a.y, b.y, k), m: lerp(a.m, b.m, k) });
  const cellX = (g, c) => g.x + c * g.m, cellY = (g, r) => g.y + r * g.m;
  const at = (g, r, c) => ({ x: g.x + c * g.m, y: g.y + r * g.m });
  function blobPath(g, b, R) {
    ctx.beginPath();
    for (let i = 0; i <= 64; i++) { const a = i / 64 * Math.PI * 2, rr_ = blobR(a, R) * g.m; const x = g.x + b.cx * g.m + Math.cos(a) * rr_, y = g.y + b.cy * g.m + Math.sin(a) * rr_; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.closePath();
  }
  // 一滴红油：深红的油面、边上颜色更深、左上一点反光；k 是溅开的进度（0→1，从小摊开到全大）
  function oil(g, b, R, a = 1, k = 1) {
    if (a <= 0.01 || k <= 0.01) return;
    const rr_ = R * lerp(0.45, 1, E.out(k));
    ctx.save(); ctx.globalAlpha *= a;
    const cx = g.x + b.cx * g.m, cy = g.y + b.cy * g.m;
    const gr = ctx.createRadialGradient(cx - rr_ * g.m * 0.3, cy - rr_ * g.m * 0.3, rr_ * g.m * 0.1, cx, cy, rr_ * g.m * 1.1);
    gr.addColorStop(0, OIL_LT); gr.addColorStop(0.45, OIL); gr.addColorStop(1, OIL_DK);
    blobPath(g, b, rr_); ctx.fillStyle = gr; ctx.fill();
    // 几粒辣椒碎
    ctx.fillStyle = '#5E1408';
    [[0.3, -0.2, 0.16], [-0.35, 0.25, 0.12], [0.1, 0.45, 0.1]].forEach(([dx, dy, s]) => { ctx.save(); ctx.translate(cx + dx * rr_ * g.m, cy + dy * rr_ * g.m); ctx.rotate(dx * 5); ctx.fillRect(-s * g.m, -s * g.m * 0.5, s * g.m * 2, s * g.m); ctx.restore(); });
    ctx.globalAlpha *= 0.55; ctx.fillStyle = '#FFE6D8'; ell(cx - rr_ * g.m * 0.38, cy - rr_ * g.m * 0.42, rr_ * g.m * 0.22, rr_ * g.m * 0.11);
    ctx.restore();
  }
  // o.tint(k) → [颜色, 不透明度]：给第 k 个码字整组盖一层颜色；o.edge：[[码字, 颜色, 线宽, 不透明度]]；o.stains：[[污渍, 半径, 不透明度, 溅开]]
  function drawQR(g, o = {}) {
    const q = o.q ?? 2, s = { x: g.x - q * g.m, y: g.y - q * g.m, w: (N + 2 * q) * g.m, h: (N + 2 * q) * g.m };
    if (o.sticker !== false) card(s, { bg: STICK, rad: g.m * 0.8 });
    ctx.save(); ctx.fillStyle = QR_INK; ctx.beginPath();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (dark(r, c)) ctx.rect(cellX(g, c) - 0.3, cellY(g, r) - 0.3, g.m + 0.6, g.m + 0.6);
    ctx.fill(); ctx.restore();
    if (o.tint) for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const k = cwOf(r, c); if (k < 0) continue; const t = o.tint(k); if (!t || t[1] <= 0.01) continue;
      fillR({ x: cellX(g, c), y: cellY(g, r), w: g.m, h: g.m }, t[0], 0, t[1]);
    }
    if (o.edge) for (const [k, col, lw, a] of o.edge) edgeCW(g, k, col, lw, a);
    if (o.grid) gridLines(g, o.grid);
    if (o.stains) for (const [b, R, a, k] of o.stains) oil(g, b, R, a, k);
    return s;
  }
  // 一个码字（或任何一组格子）的外轮廓：只画两边不同组的那些边
  function edgeCW(g, k, col, lw, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (cwOf(r, c) !== k) continue; const x = cellX(g, c), y = cellY(g, r), m = g.m;
      if (cwOf(r - 1, c) !== k) { ctx.moveTo(x, y); ctx.lineTo(x + m, y); }
      if (cwOf(r + 1, c) !== k) { ctx.moveTo(x, y + m); ctx.lineTo(x + m, y + m); }
      if (cwOf(r, c - 1) !== k) { ctx.moveTo(x, y); ctx.lineTo(x, y + m); }
      if (cwOf(r, c + 1) !== k) { ctx.moveTo(x + m, y); ctx.lineTo(x + m, y + m); }
    }
    ctx.stroke(); ctx.restore();
  }
  function gridLines(g, a, col = COL.accent) {
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i <= N; i++) { ctx.moveTo(g.x + i * g.m, g.y); ctx.lineTo(g.x + i * g.m, g.y + N * g.m); ctx.moveTo(g.x, g.y + i * g.m); ctx.lineTo(g.x + N * g.m, g.y + i * g.m); }
    ctx.stroke(); ctx.restore();
  }
  function finderRing(g, i, col, a, lw = 7) {
    if (a <= 0.01) return; const [r, c] = FINDERS[i];
    strokeR({ x: g.x + (c - 4.1) * g.m, y: g.y + (r - 4.1) * g.m, w: 8.2 * g.m, h: 8.2 * g.m }, col, lw, g.m * 0.8, a);
  }
  // 沾到几个、能补几个：一根横条，满格 24，14 处有一道线
  function hitBar(v, a, y = 1215) {
    if (a <= 0.01) return;
    fade(a, () => {
      const x = 150, w = 780, h = 40, MAX = 24, over = v > FIX, col = over ? COL.hot : COL.mint;
      fillR({ x, y, w, h }, COL.line, h / 2);
      fillR({ x, y, w: Math.max(h, w * Math.min(v, MAX) / MAX), h }, col, h / 2, v > 0 ? 1 : 0);
      const tx = x + w * FIX / MAX; line(tx, y - 14, tx, y + h + 14, COL.ink, 5);
      txt('能补 14', tx, y + h + 42, { size: 32, weight: 800, color: COL.ink, align: 'center', base: 'middle' });
      txt('沾到 ' + v + ' 个字节', x, y - 40, { size: 38, weight: 900, color: col, base: 'middle' });
      const mx = x + w - 10;
      if (v > 0) { if (over) txt('补不回来', mx, y - 40, { size: 36, weight: 900, color: COL.hot, align: 'right', base: 'middle' }); else txt('补得回来', mx, y - 40, { size: 36, weight: 900, color: COL.mint, align: 'right', base: 'middle' }); }
    });
  }
  // 扫码成功的绿点（白勾）和扫不出的红叉
  function okDot(x, y, k, R = 46) {
    popAt(x, y, k, () => { ctx.fillStyle = '#07C160'; ell(x, y, R, R); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = R * 0.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(x - R * 0.42, y + R * 0.02); ctx.lineTo(x - R * 0.1, y + R * 0.34); ctx.lineTo(x + R * 0.45, y - R * 0.3); ctx.stroke(); });
  }
  function noDot(x, y, k, R = 46) {
    popAt(x, y, k, () => { ctx.fillStyle = COL.hot; ell(x, y, R, R); ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = R * 0.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x - R * 0.35, y - R * 0.35); ctx.lineTo(x + R * 0.35, y + R * 0.35); ctx.moveTo(x + R * 0.35, y - R * 0.35); ctx.lineTo(x - R * 0.35, y + R * 0.35); ctx.stroke(); });
  }

  // ======================================================================================= moment：火锅桌上的两张码
  const MG = 14, LQ = { x: 130, y: 650, m: MG }, RQ = { x: 600, y: 650, m: MG }, MQ = 3;
  const qrCenter = (g, b) => ({ x: g.x + b.cx * g.m, y: g.y + b.cy * g.m });
  function table(t) {
    const g = ctx.createLinearGradient(0, 0, 0, 1340); g.addColorStop(0, '#9A6440'); g.addColorStop(1, '#7A4A2C'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.strokeStyle = 'rgba(60,30,12,0.22)'; ctx.lineWidth = 3;               // 木纹
    for (let i = 0; i < 9; i++) { const y = 300 + i * 120 + h1(i) * 40; ctx.beginPath(); ctx.moveTo(0, y); ctx.bezierCurveTo(300, y + 30 * Math.sin(i), 700, y - 30, W, y + 20 * Math.cos(i)); ctx.stroke(); }
    ctx.restore();
    // 上方的鸳鸯锅：锅沿、红汤、清汤，红汤上浮着油花和辣椒
    const px = 540, py = -80, R = 560;
    ctx.fillStyle = '#7E848C'; ell(px, py, R + 26, R + 26); ctx.fillStyle = '#B9BEC4'; ell(px, py, R + 8, R + 8);
    ctx.save(); ctx.beginPath(); ctx.arc(px, py, R - 10, 0, 7); ctx.clip();
    ctx.fillStyle = '#C2361C'; ctx.fillRect(0, 0, W, 600);
    ctx.fillStyle = '#EFE2C6'; ctx.beginPath(); ctx.moveTo(px + 40, py - R); ctx.bezierCurveTo(px + 220, py + 120, px + 40, py + 320, px + 260, py + R); ctx.lineTo(W, py + R); ctx.lineTo(W, py - R); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 16; i++) { const x = 90 + h1(i + 3) * 520, y = 250 + h1(i + 40) * 200, s = 6 + h1(i + 9) * 9; ctx.fillStyle = i % 3 ? 'rgba(255,170,60,0.55)' : '#7A1608'; ell(x, y, s * (i % 3 ? 1.6 : 0.9), s * (i % 3 ? 1 : 0.5)); }
    ctx.restore();
    ctx.strokeStyle = '#D8DCE0'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px, py, R - 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    // 热气：几团慢慢往上飘的白雾
    ctx.save();
    for (let i = 0; i < 5; i++) { const ph = ((t * 0.25 + i / 5) % 1), x = 200 + i * 170 + Math.sin(t + i) * 20, y = 470 - ph * 260; ctx.globalAlpha = 0.16 * Math.sin(ph * Math.PI); ctx.fillStyle = '#FFFFFF'; ell(x, y, 70 + ph * 40, 40 + ph * 20); }
    ctx.restore();
    // 下方：一双筷子、一碟蘸料
    ctx.save(); ctx.translate(820, 1230); ctx.rotate(-0.32); fillR({ x: -260, y: -9, w: 520, h: 18 }, '#E8C98E', 9); fillR({ x: -250, y: 22, w: 520, h: 18 }, '#E2BF80', 9); ctx.restore();
    ctx.fillStyle = '#E9EDF1'; ell(220, 1230, 120, 70); ctx.fillStyle = '#C9CED4'; ell(220, 1224, 96, 52); ctx.fillStyle = '#8A5A2A'; ell(220, 1226, 82, 42); ctx.fillStyle = '#4E8A3A'; ell(196, 1216, 9, 6); ell(240, 1232, 8, 5);
  }
  // 手机的扫码框：四个角和一条扫描线
  function brackets(g, col, a = 1, jit = 0) {
    const s = { x: g.x - MQ * g.m - 14, y: g.y - MQ * g.m - 14, w: (N + 2 * MQ) * g.m + 28, h: (N + 2 * MQ) * g.m + 28 }, L = 60;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(jit, 0); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 6;
    [[s.x, s.y, 1, 1], [s.x + s.w, s.y, -1, 1], [s.x, s.y + s.h, 1, -1], [s.x + s.w, s.y + s.h, -1, -1]].forEach(([x, y, dx, dy]) => { ctx.beginPath(); ctx.moveTo(x + dx * L, y); ctx.lineTo(x, y); ctx.lineTo(x, y + dy * L); ctx.stroke(); });
    ctx.restore();
  }
  function scanLine(g, p, a = 1) {
    if (p <= 0 || p >= 1 || a <= 0.01) return;
    const x0 = g.x - MQ * g.m, w = (N + 2 * MQ) * g.m, y = g.y - MQ * g.m + p * w;
    ctx.save(); ctx.globalAlpha *= a * Math.sin(p * Math.PI);
    const gr = ctx.createLinearGradient(0, y - 60, 0, y); gr.addColorStop(0, 'rgba(7,193,96,0)'); gr.addColorStop(1, 'rgba(7,193,96,0.35)'); ctx.fillStyle = gr; ctx.fillRect(x0, y - 60, w, 60);
    line(x0, y, x0 + w, y, '#2EE07E', 5); ctx.restore();
  }
  // 一滴油从锅边飞过来：k 0→1
  function flyingDrop(from, to, k) {
    if (k <= 0 || k >= 1) return;
    const e = E.in(k), x = lerp(from.x, to.x, e), y = lerp(from.y, to.y, e) - Math.sin(k * Math.PI) * 60, s = lerp(10, 22, k);
    ctx.save(); ctx.globalAlpha = 0.3; ctx.fillStyle = '#3A1A0A'; ell(lerp(from.x, to.x, e) + 10, lerp(from.y, to.y, e) + 16, s, s * 0.6); ctx.restore();
    ctx.fillStyle = OIL; ell(x, y, s, s); ctx.fillStyle = 'rgba(255,220,200,0.7)'; ell(x - s * 0.35, y - s * 0.35, s * 0.3, s * 0.2);
  }
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    table(S.t);
    const lc = qrCenter(LQ, MID), rc = qrCenter(RQ, CORNER);
    let lk, rk, ra = 1, scan, rScan, lOk, rNo, rOk = 0;
    if (!close) {
      lk = clamp((u - 0.32) / 0.14); rk = clamp((u - 0.52) / 0.14);
      scan = clamp((u - 0.75) / 0.7); rScan = u > 1.45 ? ((u - 1.45) / 0.9) % 1 : scan;
      lOk = clamp((u - 1.5) / 0.3); rNo = clamp((u - 1.75) / 0.3);
    } else {
      lk = 1; rk = 1; scan = 1; lOk = 1;
      ra = 1 - 0.88 * E.io(clamp((u - 0.9) / 0.9));                      // 手指擦掉右上角那滴油
      rScan = u > 1.9 && u < 2.5 ? (u - 1.9) / 0.6 : 0; rOk = clamp((u - 2.45) / 0.3); rNo = 1 - clamp((u - 1.0) / 0.3);
    }
    ctx.save(); ctx.translate(lc.x, lc.y); ctx.rotate(-0.025); ctx.translate(-lc.x, -lc.y); drawQR(LQ, { q: MQ, stains: [[MID, MID.R, 1, lk]] }); ctx.restore();
    ctx.save(); ctx.translate(rc.x, rc.y); ctx.rotate(0.02); ctx.translate(-rc.x, -rc.y);
    drawQR(RQ, { q: MQ, stains: [[CORNER, CORNER.R, ra, rk]] });
    if (close && ra < 0.99) fade((1 - ra) * 0.5, () => { ctx.strokeStyle = 'rgba(179,48,27,0.5)'; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(rc.x - 50, rc.y - 30 + i * 26); ctx.lineTo(rc.x + 40, rc.y - 40 + i * 26); ctx.stroke(); } });
    ctx.restore();
    if (!close) { flyingDrop({ x: 300, y: 430 }, lc, clamp((u - 0.08) / 0.24)); flyingDrop({ x: 760, y: 430 }, rc, clamp((u - 0.28) / 0.24)); }
    // 扫码框
    brackets(LQ, lOk > 0.5 ? '#07C160' : '#FFFFFF', clamp((u - 0.65) / 0.2) || (close ? 1 : 0));
    const jit = rNo > 0 && rOk < 0.5 ? Math.sin(S.t * 30) * 3 * (1 - rOk) : 0;
    brackets(RQ, rOk > 0.5 ? '#07C160' : '#FFFFFF', clamp((u - 0.65) / 0.2) || (close ? 1 : 0), jit);
    scanLine(LQ, scan); scanLine(RQ, rScan);
    const lm = qrCenter(LQ, { cx: 12.5, cy: 12.5 }), rm = qrCenter(RQ, { cx: 12.5, cy: 12.5 });
    okDot(lm.x, lm.y - 120, lOk, 50);
    if (rOk > 0) okDot(rm.x, rm.y + 120, rOk, 50); else noDot(rm.x, rm.y + 120, rNo, 50);
    // 结尾：一根手指伸上来擦右上角
    if (close) {
      const k = E.out(clamp((u - 0.3) / 0.5)) * (1 - E.io(clamp((u - 1.9) / 0.5))), wob = Math.sin(clamp((u - 0.9) / 0.9) * Math.PI * 6) * 45 * (u > 0.9 && u < 1.8 ? 1 : 0);
      if (k > 0.01) { const fw = 300, fh = 450, tipX = rc.x + wob, tipY = lerp(1500, rc.y - 10, k);
        fit({ x: tipX - fw * 0.375, y: tipY - fh * 0.02, w: fw, h: fh }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: '#3D6FB6' }), 'bottom'); }
    }
    ctx.restore();
  };

  // ======================================================================================= bytes：格子里存了啥
  const GB = { x: 165, y: 300, m: 30 }, GS = { x: 340, y: 292, m: 16 };
  const BIT = [21, 24];                         // 先点出来的那一格（属于第 0 个码字）
  HERO.bytes = S => {
    const b1 = S.B(1, 0.5), b2 = S.B(2, 0.5), b3 = S.B(3, 0.6), b5 = S.B(5, 0.6);
    const small = E.io(b3) * (1 - E.io(b5));
    const g = lerpG(GB, GS, small);
    const enter = E.out(S.B(0, 0.6));
    // 码字逐个描出来（第 1 句），然后按“内容 / 纠错码”上色
    const outN = Math.floor(clamp((S.t - S.beat(1) - 0.1) / 1.4) * NCW);
    const dataK = E.out(S.W(1, '十六个', 0.5)), ecK = E.out(S.W(2, '纠错码', 0.5));
    const hitSeq = k => { const i = MID_HIT.indexOf(k); return i < 0 ? 0 : E.out(S.F(5, 0.08 + i * 0.05, 0.25)); };
    const tintFade = 1 - 0.7 * b5;
    ctx.save(); ctx.globalAlpha *= enter; ctx.translate(540, 700); ctx.scale(lerp(0.85, 1, enter), lerp(0.85, 1, enter)); ctx.translate(-540, -700);
    drawQR(g, {
      tint: k => k < NDATA ? (dataK > 0 ? [COL.accent, 0.5 * dataK * tintFade] : null) : (ecK > 0 ? [COL.accent2, 0.5 * ecK * tintFade] : null),
      edge: [
        ...Array.from({ length: Math.min(outN, NCW) }, (_, k) => [k, COL.panel, Math.max(2, g.m * 0.12), 0.9 * (1 - b5)]),
        [0, COL.hot, g.m * 0.2, E.out(S.W(0, '八格', 0.4)) * (1 - b1)],
        ...MID_HIT.map(k => [k, COL.hot, g.m * 0.2, hitSeq(k)]),
      ],
      stains: [[MID, MID.R, 1, 1]],
    });
    // 第 0 句：一位
    const bitK = E.out(S.W(0, '小方格', 0.35)) * (1 - E.out(S.W(0, '八格', 0.3)));
    if (bitK > 0.01) { const p = at(g, BIT[0], BIT[1]); strokeR({ x: p.x - 3, y: p.y - 3, w: g.m + 6, h: g.m + 6 }, COL.hot, 6, 4, bitK); }
    ctx.restore();
    // 标签（码下面那一条）
    const p0 = at(GB, 24, 24);
    popAt(p0.x - 20, 1170, S.W(0, '小方格', 0.35) * (1 - S.W(0, '八格', 0.25)), () => chip('1 格 = 1 位', p0.x - 60, 1170, COL.hot, 1, 34));
    popAt(p0.x - 80, 1170, S.W(0, '八格', 0.35) * (1 - b1), () => chip('8 格 = 1 字节', p0.x - 120, 1170, COL.hot, 1, 34));
    fade(E.out(b1) * (1 - b3), () => {
      txt('共 ' + Math.min(outN, NCW) + ' 个字节', 540, 1160, { size: 44, weight: 900, color: COL.ink, align: 'center', base: 'middle' });
      popAt(330, 1250, dataK, () => chip('装内容 16', 330, 1250, COL.accent, 1, 36));
      popAt(750, 1250, ecK, () => chip('纠错码 28', 750, 1250, COL.accent2, 1, 36));
    });
    // 第 3–4 句：直线和三次曲线
    if (b3 > 0 && b5 < 1) fade(E.out(b3) * (1 - E.out(b5)), () => plot(S));
    // 第 5 句：沾到几个
    if (b5 > 0) hitBar(MID_HIT.filter(k => hitSeq(k) > 0.5).length, E.out(b5));
    if (b5 > 0) { const c = qrCenter(GB, { cx: 12.5, cy: 12.5 }); okDot(c.x, GB.y - 2 * GB.m + 6, S.F(5, 0.78, 0.4), 40); }
  };
  // 下半屏的图：先是一条直线上的 4 个点（挡住 2 个，剩下 2 个把线画回来），再是一条三次曲线上的 6 个点（挡住 2 个，剩下 4 个画回来）
  const lineF = t => 0.25 + 0.16 * t;                                             // t = 0..3
  const cubF = t => 0.55 + 0.05 * (t - 0.6) * (t - 2.6) * (t - 4.6);               // t = 0..5，三次多项式
  function plot(S) {
    const P = { x: 90, y: 760, w: 900, h: 550 };
    card(P, { bg: COL.panel });
    const X0 = 170, X1 = 910, Y0 = 1250, Y1 = 830, py = v => lerp(Y0, Y1, v);
    line(X0 - 20, Y0 + 10, X1 + 20, Y0 + 10, COL.faint, 3);
    const cur = E.io(S.B(4, 0.6));                                                // 0：直线，1：曲线
    const lin = { n: 4, f: lineF, hide: [1, 3], px: t => lerp(X0 + 40, X1 - 40, t / 3) };
    const cub = { n: 6, f: cubF, hide: [1, 4], px: t => lerp(X0 + 20, X1 - 20, t / 5) };
    const drawSet = (D, a, sIdx) => fade(a, () => {
      const show2 = sIdx === 0 ? E.out(S.W(3, '多存', 0.4)) : 1;                   // 第 3 句：先两个点，“多存”时再来两个
      const hideK = sIdx === 0 ? E.out(S.W(3, '挡住', 0.35)) : E.out(S.W(4, '没坏', 0.35));
      const redraw = sIdx === 0 ? clamp(S.W(3, '剩下', 1.4)) : clamp(S.W(4, '坏的', 1.0));
      const first = sIdx === 0 ? [0, 2] : [];
      // 线：一开始实线；挡住后先消失，再从左往右重新画出来（虚线 → 实线）
      const lineA = sIdx === 0 ? E.out(S.F(3, 0.05, 0.4)) * (1 - hideK) : (1 - hideK);
      const pathTo = (frac) => { ctx.beginPath(); const n = 80; for (let i = 0; i <= n * frac; i++) { const t = i / n * (D.n - 1); const x = D.px(t), y = py(D.f(t)); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
      if (lineA > 0.01) { ctx.save(); ctx.globalAlpha *= lineA; ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; pathTo(1); ctx.stroke(); ctx.restore(); }
      if (redraw > 0) { ctx.save(); ctx.strokeStyle = COL.accent; ctx.lineWidth = 7; ctx.setLineDash([18, 12]); pathTo(redraw); ctx.stroke(); ctx.restore(); }
      for (let t = 0; t < D.n; t++) {
        const x = D.px(t), y = py(D.f(t)), hidden = D.hide.includes(t);
        const vis = sIdx === 0 ? (first.includes(t) ? E.out(S.F(3, 0.05 + first.indexOf(t) * 0.05, 0.3)) : show2) : 1;
        if (vis <= 0.01) continue;
        popAt(x, y, vis, () => { ctx.fillStyle = hidden ? COL.accent2 : COL.accent; ell(x, y, 20, 20); ctx.fillStyle = COL.panel; ell(x, y, 8, 8); });
        if (hidden && hideK > 0) {
          const back = redraw > 0 && redraw * (D.n - 1) >= t;                  // 线重新画到这里：这个点被算回来
          oil({ x: x - 3 * 18, y: y - 3 * 18, m: 18 }, { cx: 3, cy: 3 }, 2.6, hideK * (back ? 0.35 : 1), 1);
          if (back) { strokeR({ x: x - 34, y: y - 34, w: 68, h: 68 }, COL.mint, 6, 34, 1); chip('算回来了', x, y - 70, COL.mint, 1, 28); }
        }
        if (sIdx === 0 && !(hidden && hideK > 0)) txt(hidden ? '纠错码' : '内容', x, y + 52, { size: 28, weight: 800, color: hidden ? COL.accent2 : COL.accent, align: 'center', base: 'middle', alpha: vis });
      }
    });
    drawSet(lin, 1 - cur, 0);
    drawSet(cub, cur, 1);
    // 标签
    txt(cur < 0.5 ? '把字节看成线上的点' : '真实的码：更复杂的曲线', 540, 805, { size: 36, weight: 900, color: COL.ink, align: 'center', base: 'middle', alpha: Math.abs(cur - 0.5) * 2 });
  }

  // ======================================================================================= corner：坏在角上
  HERO.corner = S => {
    const b1 = S.B(1, 0.5), b2 = S.B(2, 0.5), b3 = S.B(3, 0.5), b4 = S.B(4, 0.6);
    const g = lerpG(GB, GS, E.io(b4));
    // 污渍：角上那滴第 1 句抬走（先看清三个方块），第 2 句放回去；第 3 句换成中间那滴，越长越大
    const cornerA = (1 - E.io(b1) * (1 - E.io(b2))) * (1 - E.out(b3));
    const midA = E.out(b3), grow = E.io(clamp(S.F(3, 0.15, 2.2)));
    const R = lerp(MID.R, BIGR, grow);
    const hit = b3 > 0 ? touched(MID.cx, MID.cy, R) : new Set();
    const hitN = hit.size;
    const gridOk = E.out(S.W(1, '格子', 0.5)) * (1 - E.out(b2));
    drawQR(g, {
      edge: b3 > 0 ? [...hit].map(k => [k, COL.hot, g.m * 0.16, midA]) : [],
      tint: b3 > 0 ? (k => hit.has(k) ? [COL.hot, 0.35 * midA] : null) : null,
      grid: gridOk * 0.75,
      stains: [[CORNER, CORNER.R, cornerA, 1], [MID, R, midA, 1]],
    });
    // 第 0 句：圈出被盖住的那个方块
    finderRing(g, 1, COL.hot, E.out(S.W(0, '大方块', 0.4)) * (1 - E.out(b1)));
    // 第 1 句：三个定位方块依次亮起，连成一个直角
    for (let i = 0; i < 3; i++) finderRing(g, i, i === 1 && b2 > 0 ? COL.hot : COL.accent, E.out(S.F(1, 0.12 + i * 0.07, 0.3)) * (1 - E.out(b3)));
    const Lk = E.out(S.W(1, '朝哪', 0.6)) * (1 - E.out(b3));
    if (Lk > 0.01) {
      const p = i => ({ x: g.x + FINDERS[i][1] * g.m, y: g.y + FINDERS[i][0] * g.m });
      const a = p(0), bR = p(1), bL = p(2);
      ctx.save(); ctx.globalAlpha *= Lk;
      line(a.x, a.y, lerp(a.x, bL.x, Lk), lerp(a.y, bL.y, Lk), COL.accent, 9);
      if (b2 > 0) line(a.x, a.y, bR.x, bR.y, COL.hot, 9, 1, [20, 16]); else line(a.x, a.y, lerp(a.x, bR.x, Lk), lerp(a.y, bR.y, Lk), COL.accent, 9);
      ctx.restore();
    }
    // 第 2 句：右上角找不到，格子怎么摆都对不上
    const bad = E.out(b2) * (1 - E.out(b3));
    if (bad > 0.01) {
      const guess = Math.floor(S.t * 3) % 3, ang = [0.09, -0.06, 0.03][guess], sc = [1.12, 0.9, 1.05][guess];
      const o = { x: g.x + 3.5 * g.m, y: g.y + 21.5 * g.m };
      ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(ang); ctx.scale(sc, sc); ctx.translate(-o.x, -o.y); gridLines(g, 0.55 * bad, COL.hot); ctx.restore();
      const q = { x: g.x + 21.5 * g.m, y: g.y + 3.5 * g.m };
      popAt(q.x, q.y - 4.6 * g.m, E.out(S.B(2, 0.35)) * (1 - E.out(b3)), () => txt('?', q.x, q.y - 4.6 * g.m, { size: 96, weight: 900, color: COL.hot, align: 'center', base: 'middle', fam: F.disp }));
      fade(bad, () => chip('找不到第三个角', 540, 1170, COL.hot, 1, 38));
      popAt(540, 1265, S.W(2, '读不出来', 0.35) * (1 - E.out(b3)), () => txt('字节都在，也读不出', 540, 1265, { size: 36, weight: 800, color: COL.ink, align: 'center', base: 'middle' }));
    }
    // 第 0 句、第 3 句：沾到几个
    hitBar(0, E.out(S.B(0, 0.4)) * (1 - E.out(b1)));
    hitBar(hitN, E.out(b3) * (1 - E.out(b4)));
    if (b3 > 0 && b4 < 1 && hitN > FIX) { const c = qrCenter(g, { cx: 12.5, cy: 12.5 }); noDot(c.x, g.y - 2 * g.m + 6, clamp((hitN - FIX) / 2) * (1 - b4), 40); }
    // 第 4 句：四档纠错等级
    if (b4 > 0) fade(E.out(b4), () => {
      const P = { x: 90, y: 760, w: 900, h: 550 }; card(P, { bg: COL.panel });
      const LV = [['L', 7, '最少'], ['M', 15, null], ['Q', 25, null], ['H', 30, '最多']], x0 = 230, wMax = 540;
      LV.forEach(([n, v, w], i) => {
        const k = w ? E.out(S.W(4, w, 0.5)) : E.out(S.F(4, 0.45 + i * 0.08, 0.4)), y = 850 + i * 112;
        txt(n, 150, y, { size: 56, weight: 900, color: COL.ink, align: 'center', base: 'middle', fam: F.disp });
        fillR({ x: x0, y: y - 30, w: wMax, h: 60 }, COL.line, 12, 0.6);
        fillR({ x: x0, y: y - 30, w: Math.max(1, wMax * v / 30 * k), h: 60 }, i === 3 ? COL.accent : COL.accent2, 12, k > 0 ? 1 : 0);
        if (k > 0.05) txt('约 ' + v + '%', x0 + wMax * v / 30 * k + 16, y, { size: 36, weight: 900, color: COL.ink, base: 'middle', alpha: k });
      });
      txt('能补的字节占比', 540, 1285, { size: 30, weight: 700, color: COL.dim, align: 'center', base: 'middle' });
    });
  };

  // ======================================================================================= cover：封面
  // 一样东西：一张沾了红油的点餐码，油正好在中间。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFC94A', '#E2401E', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-0.06);
    const m = 22, g = { x: -N * m / 2, y: -N * m / 2, m };
    drawQR(g, { q: 3, stains: [[MID, 3.0, 1, 1]] });
    ctx.restore();
  };
})();
