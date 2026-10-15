'use strict';
// 导航怎么知道红灯还剩几秒 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 lineart + 画风 lineart（黑色钢笔线、方框带斜线阴影、橙色强调）。
// 结构：先猜后揭晓（guess）。答案：多半是看车算出来的（C），有的城市是交警给的数据（B）。
// 比方：没有时刻表，在公交站台蹲一天，看车一辆辆停下、开走，也能摸出几分钟一班。
//   trace：俯视的一条车道，车开上来、在停止线前排队、绿灯一起走（上半）；下半是“时间—离停止线多远”的轨迹图：
//          一辆车 → 停着的那段就是红灯 → 成千上万辆车 → 叠起来，红绿多长、几点换就出来了（揭晓）→ 站台蹲一天数公交
//   data ：有的城市，信号机的灯态经交警直接给了地图 → 算出来的有误差（四分之三以上不到五秒）→ 起步看灯，别盯手机
// moment：第一视角，开车停在路口，手机夹在出风口导航，屏幕上的读秒一跳一跳，前面的红灯亮着（开场）；结尾数到 0，前面的灯绿了。
// 主角“小秒”：导航屏幕上的读秒小牌子，脸画在数字下面。
(() => {
  const CX = W / 2;
  const RED = () => COL.hot, GRN = () => COL.mint, ACC = () => COL.accent;
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const chip = (s, x, y, o = {}) => pill(s, x, y, { size: o.size || 36, weight: 800, bg: o.bg || COL.panel, color: COL.ink, align: o.align || 'center', h: (o.size || 36) * 1.9, padX: (o.size || 36) * 0.6, alpha: o.alpha });

  // ---------- 一笔一笔画 ----------
  function pl(pts, p, color, lw = 5, o = {}) {
    if (p <= 0.001 || pts.length < 2) return;
    const seg = []; let L = 0;
    for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let left = L * clamp(p);
    ctx.save(); ctx.strokeStyle = color || COL.ink; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha *= o.alpha ?? 1;
    if (o.dash) ctx.setLineDash(o.dash);
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length && left > 0; i++) { const d = seg[i - 1], k = Math.min(1, left / Math.max(d, 1e-6)); ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)); left -= d; }
    ctx.stroke(); ctx.restore();
  }
  const ring = (x, y, rx, ry = rx, n = 40, a0 = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a0 + i / n * Math.PI * 2) * rx, y + Math.sin(a0 + i / n * Math.PI * 2) * ry]);
  function pbox(r, p, o = {}) {
    if (p <= 0.001) return;
    if (o.shade !== false && p > 0.85) hatchShadow(r, o.d || 10, clamp((p - 0.85) / 0.15));
    if (o.fill !== false) noArt(() => fillR(r, o.fill || COL.panel, 0, clamp(p * 3)));
    const e = [[[r.x, r.y], [r.x + r.w, r.y]], [[r.x + r.w, r.y], [r.x + r.w, r.y + r.h]], [[r.x + r.w, r.y + r.h], [r.x, r.y + r.h]], [[r.x, r.y + r.h], [r.x, r.y]]];
    e.forEach((s, i) => pl(s, clamp(p * 4 - i), o.color, o.lw || 5));
  }
  const disc = (x, y, r, c, a = 1) => noArt(() => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; ell(x, y, r, r); ctx.restore(); });
  const tick = (x, y, s, p, c) => pl([[x - 40 * s, y], [x - 10 * s, y + 32 * s], [x + 50 * s, y - 40 * s]], p, c || GRN(), 14 * s);
  const cross = (x, y, s, p, c) => { pl([[x - s, y - s], [x + s, y + s]], clamp(p * 2), c || RED(), 14); pl([[x + s, y - s], [x - s, y + s]], clamp(p * 2 - 1), c || RED(), 14); };

  // 红绿灯头（竖着三盏），s 缩放
  function lamp(x, y, s, state, p = 1) {
    const w = 150 * s, h = 420 * s, r = 56 * s;
    pbox({ x: x - w / 2, y, w, h }, p, { lw: 6, d: 10 });
    [y + 72 * s, y + 210 * s, y + 348 * s].forEach((yy, i) => {
      const lit = (state === 'red' && i === 0) || (state === 'green' && i === 2), k = clamp(p * 3 - 1 - i * 0.3);
      if (lit && k > 0.3) disc(x, yy, r, i === 0 ? RED() : GRN(), k);
      pl(ring(x, yy, r), k, COL.ink, 5);
    });
  }
  // 小秒：导航上的读秒小牌子，上面是数字，下面是脸。n 是数字（null 显示“绿”）
  function tag(x, y, s, n, mood, o = {}) {
    const w = 240 * s, h = 250 * s, p = o.p ?? 1, red = n != null && n !== '?';
    pbox({ x: x - w / 2, y, w, h }, p, { lw: 6, d: 10, fill: n === '?' ? COL.panel : red ? '#FBE3DF' : '#E1EFE3' });
    pl([[x - 20 * s, y + h], [x, y + h + 30 * s], [x + 20 * s, y + h]], p, COL.ink, 6);
    if (p > 0.6 && o.tickMark) tick(x, y + 70 * s, s * 1.1, clamp((p - 0.6) * 3));
    if (p > 0.6 && !o.tickMark) {
      txt(typeof n === 'number' ? String(n).padStart(2, '0') : n == null ? '绿' : n, x, y + 70 * s, { size: 90 * s, weight: 900, color: n === '?' ? COL.ink : red ? RED() : GRN(), align: 'center', base: 'middle', fam: red ? F.mono : F.sans, alpha: clamp((p - 0.6) * 3) });
    }
    if (p > 0.6) face(x, y + 180 * s, Math.max(50, 62 * s), mood, { look: o.look || [0, 0], seed: 7, ink: '#262626', alpha: clamp((p - 0.7) * 4) });
  }
  // 手机（轮廓）
  function phoneOutline(r, p) {
    pbox(r, p, { lw: 7, d: 12 });
    pl([[r.x + r.w / 2 - 40, r.y + 24], [r.x + r.w / 2 + 40, r.y + 24]], p, COL.ink, 6);
  }

  // ---------- 一条车道的模拟：本地时间 τ（秒），周期 10 秒：红 6、绿 4 ----------
  const CYC = 10, RED_L = 6, LINE = 340, START = 860, V = 170, GAP = 58;
  const redAt = τ => ((τ % CYC) + CYC) % CYC < RED_L;
  const CARS = (() => {
    const rnd = mulberry(11), out = []; let a = -2; const queued = {};
    for (let i = 0; i < 26; i++) {
      a += 0.9 + rnd() * 0.8;
      const free = a + (START - LINE) / V, k = Math.floor(free / CYC), rs = k * CYC, re = rs + RED_L;
      if (free >= rs && free < re) {
        const q = queued[k] = (queued[k] ?? -1) + 1, ys = LINE + q * GAP;
        out.push({ a, stopY: ys, tStop: a + (START - ys) / V, tGo: re + q * 0.55 });
      } else out.push({ a, stopY: null });
    }
    return out;
  })();
  // 第 i 辆车在 τ 时刻离停止线的位置 y（START 在下、LINE 在上），null 表示不在画面里
  function carY(c, τ) {
    if (τ < c.a) return null;
    if (c.stopY == null) { const y = START - (τ - c.a) * V; return y < 150 ? null : y; }
    if (τ < c.tStop) return START - (τ - c.a) * V;
    if (τ < c.tGo) return c.stopY;
    const y = c.stopY - (τ - c.tGo) * V; return y < 150 ? null : y;
  }
  const LANE = { x: 380, w: 200 };

  // ======================================================================================= moment：出风口上的手机
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const p = close ? 1 : E.out(clamp(u / 0.5 + 0.4));
    // 挡风玻璃、A 柱、前面的路和红绿灯
    pl([[0, 300], [180, 240], [900, 240], [1080, 300]], p, COL.ink, 6);
    pl([[0, 300], [-40, 1100]], p, COL.ink, 6); pl([[1080, 300], [1120, 1100]], p, COL.ink, 6);
    pl([[340, 620], [60, 900]], p, COL.ink, 5); pl([[600, 620], [880, 900]], p, COL.ink, 5);
    pl([[100, 620], [980, 620]], p, COL.faint, 4);
    // 前车的车尾
    // 前车的车尾：车顶、后窗、车身、尾灯、车牌、两个轮子
    pl([[370, 700], [400, 640], [560, 640], [590, 700]], p, COL.ink, 5);
    pl([[392, 692], [412, 654], [548, 654], [568, 692]], p, COL.dim, 4);
    pbox({ x: 330, y: 700, w: 300, h: 120 }, p, { lw: 5, d: 8 });
    disc(372, 735, 18, RED(), p); disc(588, 735, 18, RED(), p);
    pbox({ x: 440, y: 760, w: 80, h: 34 }, p, { lw: 4, shade: false });
    pbox({ x: 345, y: 820, w: 50, h: 40 }, p, { lw: 5, shade: false, fill: '#262626' }); pbox({ x: 565, y: 820, w: 50, h: 40 }, p, { lw: 5, shade: false, fill: '#262626' });
    lamp(470, 300, 0.62, close ? 'green' : 'red', p);
    // 仪表台
    noArt(() => { ctx.fillStyle = COL.panel; ctx.beginPath(); ctx.moveTo(-20, 1340); ctx.lineTo(-20, 1020); ctx.quadraticCurveTo(540, 900, 1100, 1020); ctx.lineTo(1100, 1340); ctx.fill(); });
    pl([[-20, 1020], [540, 940], [1100, 1020]], p, COL.ink, 7);
    // 出风口和夹在上面的手机：特写，占半个画面以上
    for (let i = 0; i < 4; i++) pl([[560, 1080 + i * 40], [960, 1060 + i * 40]], p, COL.dim, 4);
    const pr = { x: 560, y: 470, w: 440, h: 760 };
    phoneOutline(pr, p);
    // 屏幕里：地图（两条路）、橙色路线、前方的红绿灯图标和读秒牌子
    const sp = clamp(p * 1.5 - 0.3);
    pl([[pr.x + 30, pr.y + 560], [pr.x + pr.w - 30, pr.y + 560]], sp, COL.faint, 18);
    pl([[pr.x + pr.w / 2, pr.y + pr.h - 30], [pr.x + pr.w / 2, pr.y + 80]], sp, COL.faint, 18);
    const pulse = close ? 1 : 0.6 + 0.4 * Math.sin(u * 6);
    pl([[pr.x + pr.w / 2, pr.y + pr.h - 40], [pr.x + pr.w / 2, pr.y + 600]], sp, ACC(), 14, { alpha: pulse });
    noArt(() => { ctx.fillStyle = ACC(); ctx.beginPath(); const ax = pr.x + pr.w / 2, ay = pr.y + pr.h - 100; ctx.moveTo(ax, ay - 34); ctx.lineTo(ax + 26, ay + 18); ctx.lineTo(ax - 26, ay + 18); ctx.closePath(); ctx.fill(); });
    const n = close ? null : Math.max(1, 6 - Math.floor(u));
    tag(pr.x + pr.w / 2, pr.y + 230, 1.05, n, close ? 'joy' : u > 1.6 ? 'happy' : 'neutral', { p: sp, look: [0, -0.6], tickMark: close });
    ctx.restore();
  };

  // ======================================================================================= trace：看车算灯
  // 0 一辆车（橙色）开上来  1 停下、又一起走：停着那段就是红灯  2 成千上万辆车  3 叠在一起：红绿多长、几点换（揭晓）  4 站台蹲一天数公交
  HERO.trace = S => {
    const t = S.t, τ = S.u, c4 = E.io(S.B(4, 0.6));
    const HL = 2;      // 跟着的那一辆
    const many = E.out(S.B(2, 1.0, 0.3)), fold = E.io(S.B(3, 1.2, 0.2));
    // ---- 上半：俯视的车道（第 4 句换成站台）
    fade(1 - c4, () => {
      const k0 = E.out(S.B(0, 0.9));
      pl([[LANE.x, 880], [LANE.x, 250]], k0, COL.ink, 5); pl([[LANE.x + LANE.w, 880], [LANE.x + LANE.w, 250]], k0, COL.ink, 5);
      pl([[LANE.x - 10, LINE - 26], [LANE.x + LANE.w + 10, LINE - 26]], k0, COL.ink, 12);
      popAt(LANE.x - 110, LINE - 26, k0, () => txt('停止线', LANE.x - 20, LINE - 14, { size: 30, weight: 800, align: 'right' }));
      // 车
      CARS.forEach((c, i) => {
        const y = carY(c, τ); if (y == null || y > 880) return;
        const hl = i === HL, a = hl ? 1 : lerp(0.35, 1, many);
        fade(a, () => {
          pbox({ x: LANE.x + 50, y: y - 22, w: 100, h: 46 }, 1, { lw: hl ? 6 : 4, shade: false, fill: hl ? '#F6C9AE' : COL.panel, color: hl ? ACC() : COL.ink });
        });
      });
      const hy = carY(CARS[HL], τ);
      if (hy != null && hy < 880) popAt(LANE.x - 90, hy, E.out(S.B(0, 0.4, 0.8)) * (1 - S.B(2, 0.4)), () => chip('这一辆', LANE.x - 90, hy, { size: 30, bg: '#F6C9AE' }));
      // 路口的灯（右上）
      lamp(700, 260, 0.42, redAt(τ) ? 'red' : 'green', k0);
      popAt(700, 470, E.out(S.W(1, '红灯', 0.4)), () => chip(redAt(τ) ? '红灯' : '绿灯', 700, 470, { size: 30, bg: redAt(τ) ? '#F6C9C4' : '#D3E8D6' }));
    });
    // ---- 上半（第 4 句）：公交站台，一个人蹲着数车
    fade(c4, () => {
      pl([[80, 760], [1000, 760]], c4, COL.ink, 6);
      pbox({ x: 150, y: 470, w: 160, h: 290 }, c4, { lw: 5 });
      txt('站台', 230, 530, { size: 38, weight: 900, align: 'center' });
      // 蹲着的小人
      pl(ring(420, 600, 24), c4, COL.ink, 5); pl([[420, 624], [420, 690], [460, 700], [470, 760]], c4, COL.ink, 5); pl([[420, 650], [480, 640]], c4, COL.ink, 5);
      // 公交一辆辆开过：每 3.2 秒一辆
      const bt = (t - S.beat(4)) % 3.2, bx = lerp(1300, -500, bt / 3.2);
      pbox({ x: bx, y: 580, w: 400, h: 170 }, 1, { lw: 6, d: 10 });
      for (let i = 0; i < 4; i++) pbox({ x: bx + 30 + i * 90, y: 605, w: 64, h: 54 }, 1, { lw: 4, shade: false });
      // 数过的车：正字
      const nb = Math.floor((t - S.beat(4)) / 3.2) + 3;
      for (let i = 0; i < Math.min(nb, 10); i++) pl([[600 + i * 30, 330], [600 + i * 30, 420]], 1, COL.ink, 6);
      txt('几分钟一班？', 740, 300, { size: 40, weight: 900, align: 'center' });
    });
    // 小秒（右上角）
    const mood = S.B(4, 0.2) > 0 ? 'smug' : S.B(3, 0.2) > 0 ? 'joy' : S.B(2, 0.2) > 0 ? 'happy' : S.B(1, 0.2) > 0 ? 'surprised' : 'neutral';
    const remain = redAt(τ) ? Math.ceil(RED_L - (((τ % CYC) + CYC) % CYC)) : null;
    tag(880, 520, 0.72, fold > 0.5 ? remain : '?', mood, { p: E.out(S.B(0, 0.8, 0.4)), look: [-0.8, 0.2] });
    if (!S.cover) bubble(S.B(3, 0.2) > 0 ? '算*出来*了' : '我连着灯？', 860, 500, { k: S.B(3, 0.2) > 0 ? E.out(S.B(3, 0.4, 0.6)) * (1 - S.B(3, 0.4, 3.0)) : E.out(S.B(0, 0.4, 0.8)) * (1 - S.B(0, 0.4, 3.0)), side: -1, size: 36 });

    // ---- 下半：轨迹图。横轴时间，纵轴离停止线多远（上面是停止线）
    const R = { x: 140, y: 920, w: 860, h: 360 }, T0 = 0, T1 = S.dur;
    const X = q => R.x + R.w * (q - T0) / (T1 - T0), Y = y => R.y + (y - LINE) / (START - LINE) * R.h;
    const k1 = E.out(S.B(0, 0.8, 0.3));
    pl([[R.x, R.y + R.h], [R.x, R.y], [R.x + R.w, R.y]], k1, COL.ink, 5);
    txt('停止线', R.x - 12, R.y + 10, { size: 26, weight: 800, align: 'right', alpha: k1 });
    txt('时间 →', R.x + R.w, R.y + R.h + 34, { size: 28, weight: 800, align: 'right', color: COL.dim, alpha: k1 });
    // 每辆车的轨迹画到当前时刻
    const now = τ;
    CARS.forEach((c, i) => {
      const hl = i === HL; if (!hl && many < 0.02) return;
      const pts = [];
      for (let q = Math.max(T0, c.a); q <= now; q += 0.1) { const y = carY(c, q); if (y == null) break; pts.push([X(q), Y(Math.min(START, y))]); }
      if (pts.length > 1) pl(pts, 1, hl ? ACC() : COL.dim, hl ? 7 : 3, { alpha: hl ? 1 : 0.55 * many });
    });
    popAt(R.x + 200, R.y + R.h - 40, E.out(S.B(0, 0.4, 1.4)) * (1 - S.B(2, 0.4)), () => chip('它走过的路', R.x + 260, R.y + R.h + 30, { size: 28, bg: '#F6C9AE' }));
    // 停着的那段：横着的一截 → 红灯（第 1 句）
    const hc = CARS[HL];
    if (hc.stopY != null) {
      const kk = E.out(S.W(1, '停着', 0.5));
      popAt(X((hc.tStop + hc.tGo) / 2), Y(hc.stopY) + 60, kk, () => chip('停着 = 红灯', X((hc.tStop + hc.tGo) / 2), Y(hc.stopY) + 62, { size: 30, bg: '#F6C9C4' }));
    }
    // 叠在一起：沿停止线算出一条红绿条（第 3 句）
    if (fold > 0.01) {
      noArt(() => {
        for (let q = T0; q < T1 * fold; q += 0.1) { ctx.fillStyle = redAt(q) ? RED() : GRN(); ctx.globalAlpha = 0.9; ctx.fillRect(X(q), R.y - 40, X(q + 0.1) - X(q) + 0.5, 26); }
        ctx.globalAlpha = 1;
      });
      popAt(X(2.8), R.y - 80, E.out(S.W(3, '红灯多长', 0.4)), () => chip('红灯多长', X(2.8), R.y - 82, { size: 28 }));
      popAt(X(7.8), R.y - 80, E.out(S.W(3, '绿灯多长', 0.4)), () => chip('绿灯多长', X(7.8), R.y - 82, { size: 28, bg: '#D3E8D6' }));
    }
    popAt(R.x + R.w - 120, R.y + R.h - 40, E.out(S.W(2, '成千上万', 0.4)), () => chip('成千上万辆', R.x + R.w - 120, R.y + R.h - 40, { size: 30, bg: ACC() }));
  };

  // ======================================================================================= data：也有现成的
  // 0 信号机 → 交警 → 地图：现成的读秒  1 算的有误差：四分之三以上不到五秒  2 起步看灯，别盯手机
  HERO.data = S => {
    const t = S.t, c2 = E.io(S.B(2, 0.5));
    fade(1 - c2, () => {
      // 上半：灯 + 柜子 → 光纤 → 交警 → 手机
      const k0 = E.out(S.B(0, 1.0));
      lamp(170, 280, 0.6, 'red', k0);
      pbox({ x: 240, y: 470, w: 110, h: 170 }, k0, { lw: 5 });
      txt('信号机', 295, 680, { size: 30, weight: 800, align: 'center', alpha: k0 });
      const k1 = E.io(S.W(0, '交警', 0.8));
      pl([[350, 540], [470, 540]], k1, ACC(), 8);
      pbox({ x: 470, y: 450, w: 190, h: 170 }, k1, { lw: 5 });
      pl([[455, 450], [565, 400], [675, 450]], k1, COL.ink, 5);
      txt('交警', 565, 550, { size: 40, weight: 900, align: 'center', alpha: k1 });
      const k2 = E.io(S.W(0, '地图', 0.8));
      pl([[660, 540], [780, 540]], k2, ACC(), 8);
      phoneOutline({ x: 780, y: 330, w: 220, h: 380 }, k2);
      if (k2 > 0.5) tag(890, 400, 0.6, 12, 'smug', { p: clamp(k2 * 2 - 1) });
      popAt(560, 790, E.out(S.W(0, '现成', 0.4)), () => chip('有的城市：直接给', 560, 790, { size: 36, bg: GRN() }));
      // 下半（第 0 句）：报道过的例子，两枚图钉
      fade((1 - E.out(S.B(1, 0.4))) * E.out(S.W(0, '有些城市', 0.6)), () => {
        txt('报道过的例子', 110, 960, { size: 38, weight: 900 });
        [['西安', 300, 1120], ['北京亦庄', 720, 1120]].forEach(([nm, x, y], i) => {
          const kk = E.out(S.W(0, '有些城市', 0.4, 0) * 1) * clamp(1);
          pl(ring(x, y - 40, 34), kk, COL.ink, 6); pl([[x - 26, y - 18], [x, y + 40], [x + 26, y - 18]], kk, COL.ink, 6);
          disc(x, y - 40, 14, ACC(), kk);
          txt(nm, x, y + 100, { size: 44, weight: 900, align: 'center', alpha: kk });
        });
      });
      // 下半：误差。20 个点里 16 个是“不到 5 秒”
      const k3 = E.out(S.B(1, 0.6));
      fade(k3, () => {
        txt('估算的误差', 110, 930, { size: 40, weight: 900 });
        disc(560, 917, 14, ACC()); txt('不到 5 秒', 584, 928, { size: 30, weight: 800 });
        pl(ring(760, 917, 14), 1, COL.ink, 4); txt('更多', 784, 928, { size: 30, weight: 800 });
        for (let i = 0; i < 20; i++) {
          const x = 150 + (i % 10) * 86, y = 1010 + Math.floor(i / 10) * 90, on = i < 16, kk = E.out(S.W(1, '四分之三', 0.25 + i * 0.04));
          if (on) disc(x, y, 30, ACC(), kk);
          pl(ring(x, y, 30), kk, COL.ink, 4);
        }
        popAt(560, 1230, E.out(S.W(1, '不到五秒', 0.4)), () => chip('3/4 以上：误差不到 5 秒', 560, 1235, { size: 34, bg: ACC() }));
      });
    });
    // 第 2 句：起步看灯（打勾），别盯手机（打叉）
    fade(c2, () => {
      lamp(300, 330, 1.0, 'green', E.out(S.B(2, 0.8)));
      tick(300, 860, 1.6, E.out(S.W(2, '看灯', 0.5)));
      phoneOutline({ x: 640, y: 380, w: 280, h: 470 }, E.out(S.B(2, 0.8, 0.2)));
      tag(780, 470, 0.75, 3, 'surprised', { p: E.out(S.B(2, 0.8, 0.4)) });
      cross(780, 960, 60, E.out(S.W(2, '别盯', 0.5)));
      popAt(300, 1130, E.out(S.W(2, '看灯', 0.4)), () => chip('起步看灯', 300, 1130, { size: 44, bg: GRN() }));
      popAt(780, 1130, E.out(S.W(2, '别盯', 0.4)), () => chip('别盯手机', 780, 1130, { size: 44, bg: '#F6C9C4' }));
    });
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：手机屏幕上的读秒小牌子“小秒”，红色的数字下面一张心虚的脸。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 900, b.h / 860);
    posterBg('#B9A7FF', '#3B2A8F', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-0.05);
    phoneOutline({ x: -260, y: -420, w: 520, h: 840 }, 1);
    pl([[0, 400], [0, 120]], 1, ACC(), 22);
    tag(0, -330, 1.55, 7, 'surprised', { p: 1, look: [0.5, -0.3] });
    ctx.restore();
  };
})();
