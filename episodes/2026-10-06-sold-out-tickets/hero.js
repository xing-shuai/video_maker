'use strict';
// 售罄了别处怎么还有票：seat（一个座位是一段一段卖的）/ detour（第三方的“有票”是换了区间）
// 风格 notebook + 画风 pen：实心色块自动得到马克笔填色和钢笔描边，这里只管填色。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, c, a = 1, size = 34, bg = COL.sun) => pill(s, x, y, { size, weight: 800, bg: rgba(bg, 0.55), border: COL.ink, lw: 2.5, color: c || COL.ink, align: 'center', h: size * 1.75, rad: 4, padX: size * 0.6, alpha: a });
  const pen = (c, lw) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const cross = (x, y, r, a, c = COL.ink, lw = 9) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha *= a; pen(c, lw); ctx.beginPath(); ctx.moveTo(x - r, y - r); ctx.lineTo(x + r, y + r); ctx.moveTo(x + r, y - r); ctx.lineTo(x - r, y + r); ctx.stroke(); ctx.restore(); };
  const dashR = (x, y, w, h, c, lw = 5) => { ctx.save(); pen(c, lw); ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.stroke(); ctx.restore(); };
  const NAMES = ['A', 'B', 'C', 'D', 'E'];

  // 线路：5 个站，一条线。返回每个站的 x
  function route(x0, x1, y, a = 1, size = 44) {
    const sx = i => x0 + (x1 - x0) * i / 4;
    ctx.save(); ctx.globalAlpha *= a;
    line(x0, y, x1, y, COL.ink, 6);
    for (let i = 0; i < 5; i++) { fillPath(COL.panel, () => { ctx.arc(sx(i), y, 15, 0, 7); }); note(NAMES[i], sx(i), y - 30, COL.ink, 1, size); }
    ctx.restore();
    return sx;
  }
  // 小火车：原点在车头底部中点，朝右
  function train(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillPath(COL.accent, () => { ctx.moveTo(-150, -64); ctx.lineTo(40, -64); ctx.quadraticCurveTo(120, -58, 150, 0); ctx.lineTo(-150, 0); });
    for (let i = 0; i < 3; i++) fillPath(COL.panel, () => { ctx.roundRect(-130 + i * 58, -48, 40, 24, 5); });
    ctx.restore();
  }
  // 小人：原点在脚底中点
  function person(x, y, s, c) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillPath(c, () => { ctx.roundRect(-32, -100, 64, 100, 22); });
    fillPath(c, () => { ctx.arc(0, -132, 28, 0, 7); });
    ctx.restore();
  }

  // 座位 × 区间：[座位, 从哪站, 到哪站, 颜色]，按出现的先后排
  const BOOK = [[0, 0, 2, 'accent'], [4, 0, 4, 'blue'], [1, 2, 4, 'accent2'], [2, 1, 3, 'mint'], [3, 0, 1, 'accent2'], [3, 2, 3, 'accent'], [5, 1, 2, 'blue'], [5, 3, 4, 'mint']];
  const EMPTY = [];
  for (let s = 0; s < 6; s++) for (let g = 0; g < 4; g++) if (!BOOK.some(b => b[0] === s && b[1] <= g && g < b[2])) EMPTY.push([s, g]);
  function grid(R, o) {
    const segW = R.w / 4, rh = (R.h + o.gap) / 6 - o.gap, sx = i => R.x + segW * i, ry = s => R.y + s * (rh + o.gap);
    for (let s = 0; s < 6; s++) {
      const a = o.rowA(s); if (a <= 0) continue;
      ctx.save(); ctx.globalAlpha *= a;
      fillPath(COL.panel, () => { ctx.roundRect(R.x, ry(s), R.w, rh, 10); });
      if (o.nums) note(String(s + 1), R.x - 48, ry(s) + rh / 2 + 15, COL.dim, 1, 40);
      ctx.restore();
    }
    if (o.cut > 0) for (let i = 1; i < 4; i++) line(sx(i), R.y - 14, sx(i), R.y - 14 + (R.h + 28) * o.cut, COL.ink, 3, 0.75, [10, 10]);
    BOOK.forEach(([s, f, t, c], n) => {
      const a = o.bookA(n); if (a <= 0) return;
      const w = (segW * (t - f) - 16) * a;
      fillPath(COL[c], () => { ctx.roundRect(sx(f) + 8, ry(s) + 9, Math.max(w, 8), rh - 18, 8); });
    });
    return { sx, ry, rh, segW };
  }

  // ======================================================================================= seat：一个座位是一段一段卖的
  HERO.seat = S => {
    if (S.cover) {                              // 封面：铺满下半的座位表，中间两段被占满，盖一个“售罄”
      const R = { x: 90, y: 1110, w: 900, h: 560 };
      const sx = route(R.x, R.x + R.w, 1050, 1, 50);
      ctx.save(); ctx.globalAlpha *= 0.32; ctx.fillStyle = COL.sun; ctx.fillRect(sx(1), R.y - 20, sx(3) - sx(1), R.h + 40); ctx.restore();
      const g = grid(R, { gap: 22, rowA: () => 1, bookA: () => 1, cut: 1 });
      ctx.save(); ctx.translate(sx(2), R.y + R.h / 2); ctx.rotate(-0.16);
      fillPath(COL.panel, () => { ctx.roundRect(-250, -105, 500, 210, 16); });
      txt('售罄', 0, 62, { size: 170, weight: 900, color: COL.hot, align: 'center' });
      ctx.restore();
      return;
    }
    const k0 = E.out(S.B(0, 0.6)), cut = E.io(S.F(1, 0.15, 0.7)), k2 = E.out(S.B(2, 0.6)), k4 = E.io(S.B(4, 0.6));
    const R = { x: 190, y: 580, w: 800, h: 630 };
    // 上面：线路和小火车
    const sx = route(R.x, R.x + R.w, 450, k0);
    const tu = (S.u * 0.16) % 1;
    ctx.save(); ctx.globalAlpha *= k0 * Math.min(1, tu * 8, (1 - tu) * 8); train(lerp(R.x - 20, R.x + R.w - 40, tu), 356, 0.62); ctx.restore();
    // 你要坐的那一段
    if (k2 > 0) {
      ctx.save(); ctx.globalAlpha *= 0.3 * k2 * (1 - 0.55 * k4); ctx.fillStyle = COL.sun; ctx.fillRect(sx(1), R.y - 22, sx(3) - sx(1), R.h + 44); ctx.restore();
      ctx.save(); ctx.globalAlpha *= k2; pen(COL.hot, 9); ctx.beginPath(); ctx.moveTo(sx(1), 508); ctx.lineTo(sx(1) + (sx(3) - sx(1)) * k2, 508); ctx.stroke(); ctx.restore();
      chip('你要坐这段', sx(2), 508, COL.ink, k2, 34);
    }
    const g = grid(R, {
      gap: 22, nums: true, cut,
      rowA: s => E.out(S.B(0, 0.4, 0.15 + s * 0.09)),
      bookA: n => { const p = n < 4 ? clamp(S.F(1, 0.42 + n * 0.14, 0.35)) : clamp(S.B(3, 0.3, 0.1 + (n - 4) * 0.14)); return p > 0.02 ? E.back(p) : 0; },
    });
    // 这一段被占了的座位：打叉
    const order = [0, 4, 1, 2];
    for (let s = 0; s < 6; s++) {
      const j = order.indexOf(s), a = j >= 0 ? E.back(clamp(S.F(2, 0.5 + j * 0.11, 0.25))) : E.back(clamp(S.F(3, s === 3 ? 0.42 : 0.56, 0.25)));
      cross(g.sx(2), g.ry(s) + g.rh / 2, 24, a * (1 - 0.8 * k4), COL.ink, 10);
    }
    // 售罄
    const st = E.back(clamp(S.F(3, 0.78, 0.3))) * (1 - k4);
    if (st > 0.01) {
      ctx.save(); ctx.translate(g.sx(2), R.y + R.h / 2); ctx.rotate(-0.16); ctx.scale(st, st);
      fillPath(COL.panel, () => { ctx.roundRect(-190, -84, 380, 168, 14); });
      txt('售罄', 0, 46, { size: 128, weight: 900, color: COL.hot, align: 'center' });
      ctx.restore();
    }
    // 别的段还空着
    if (k4 > 0) {
      EMPTY.forEach(([s, sg], i) => {
        const a = E.back(clamp(S.F(4, 0.3 + i * 0.05, 0.3))); if (a <= 0) return;
        const x = g.sx(sg) + 10, y = g.ry(s) + 10, w = g.segW - 20, h = g.rh - 20, pu = 0.75 + 0.25 * Math.sin(S.t * 4 + i);
        ctx.save(); ctx.globalAlpha *= 0.5 * a * pu; ctx.fillStyle = COL.mint; ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill(); ctx.restore();
        note('空', x + w / 2, y + h / 2 + 15, COL.ink, a, 42);
      });
      chip('还空着 ' + EMPTY.length + ' 段', 590, 1272, COL.ink, E.out(S.F(4, 0.75, 0.4)), 40, COL.mint);
    }
    note('一个座位', 590, 1278, COL.dim, k0 * (1 - clamp(S.B(1, 0.4))), 40);
    chip('切成 4 段卖', 590, 1272, COL.ink, E.out(S.F(1, 0.3, 0.4)) * (1 - clamp(S.B(2, 0.4))), 40);
  };

  // ======================================================================================= detour：别处的“有票”，是换了一段路
  HERO.detour = S => {
    const k0 = E.out(S.B(0, 0.6)), a0 = E.out(S.F(0, 0.5, 0.5)), k1 = E.io(S.F(1, 0.45, 0.6)), k2 = E.out(S.B(2, 0.6)), k2b = E.out(S.F(2, 0.5, 0.5)), k3 = E.out(S.B(3, 0.6)), k4 = E.io(S.B(4, 0.6));
    const X0 = 150, X1 = 930, top = 1 - k4;
    if (top > 0) {
      ctx.save(); ctx.globalAlpha *= top;
      const sx = route(X0, X1, 340, k0);
      // 你要的那一段：售罄
      
      ctx.save(); ctx.globalAlpha *= k0; dashR(sx(1), 448, sx(3) - sx(1), 78, COL.hot); ctx.restore();
      note('售罄', sx(2), 504, COL.hot, k0, 46);
      // 方案一：多买几站
      if (a0 > 0) {
        ctx.save(); ctx.globalAlpha *= a0;
        note('多买几站', sx(0), 618, COL.ink, 1, 40, 'left');
        fillPath(COL.blue, () => { ctx.roundRect(sx(0), 640, (sx(4) - sx(0)) * a0, 84, 10); });
        ctx.restore();
        chip('有票', 860, 602, COL.ink, E.back(clamp(S.F(0, 0.62, 0.3))), 38, COL.mint);
        if (k1 > 0) {
          for (const [f, t] of [[0, 1], [3, 4]]) {
            ctx.save(); ctx.globalAlpha *= 0.55 * k1; ctx.fillStyle = COL.hot; ctx.beginPath(); ctx.roundRect(sx(f) + 6, 646, sx(t) - sx(f) - 12, 72, 8); ctx.fill(); ctx.restore();
            note('多花的钱', (sx(f) + sx(t)) / 2, 776, COL.hot, k1, 34);
          }
          person(sx(2), 716, 0.5 * E.back(clamp(S.F(1, 0.3, 0.3))), COL.panel);
          note('你只坐这段', sx(2), 776, COL.ink, E.out(S.F(1, 0.3, 0.4)) * (1 - k2), 34);
        }
      }
      // 下半：钱的对比（到“少买几站”时让位）
      if (a0 > 0 && k2 < 1) {
        ctx.save(); ctx.globalAlpha *= a0 * (1 - k2);
        const w0 = sx(3) - sx(1);
        note('想花的', sx(0), 960, COL.ink, 1, 40, 'left');
        fillPath(COL.mint, () => { ctx.roundRect(sx(0), 984, w0, 80, 10); });
        note('实际付的', sx(0), 1150, COL.ink, 1, 40, 'left');
        fillPath(COL.hot, () => { ctx.roundRect(sx(0), 1174, lerp(w0, sx(4) - sx(0), k1), 80, 10); });
        ctx.restore();
      }
      // 方案二：少买几站，上车补票
      if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= k2;
        note('少买几站', sx(1), 878, COL.ink, 1, 40, 'left');
        fillPath(COL.accent2, () => { ctx.roundRect(sx(1), 900, (sx(2) - sx(1)) * k2, 84, 10); });
        ctx.save(); ctx.globalAlpha *= k2b; dashR(sx(2) + 8, 900, sx(3) - sx(2) - 8, 84, COL.ink); ctx.restore();
        note('？', (sx(2) + sx(3)) / 2 + 4, 962, COL.hot, k2b, 56);
        note('上车再补', (sx(2) + sx(3)) / 2 + 4, 1030, COL.hot, k2b, 34);
        ctx.restore();
      }
      ctx.restore();
    }
    // 同一条队：买不买加速包都一样
    if (k4 > 0) {
      ctx.save(); ctx.globalAlpha *= k4;
      note('同一条队', 540, 400, COL.ink, 1, 76);
      const GY = 900;
      card({ x: 800, y: 520, w: 190, h: 380 }, {});
      note('12306', 895, 640, COL.ink, 1, 44); note('窗口', 895, 700, COL.dim, 1, 36);
      line(80, GY + 2, 1000, GY + 2, COL.ink, 5);
      for (let i = 0; i < 6; i++) {
        const fast = i === 3, x = 700 - i * 112, bob = Math.sin(S.t * 3 + i * 1.3) * 4;
        person(x, GY + bob * 0.3, 0.86, fast ? COL.hot : [COL.accent2, COL.blue, COL.mint][i % 3]);
        if (fast) { const a = E.back(clamp(S.F(4, 0.5, 0.3))); chip('加速包', x, GY - 190, COL.ink, a, 34); }
      }
      arrow(120, 970, 760, 970, COL.ink, 5, E.out(S.F(4, 0.3, 0.6)), 18);
      ctx.restore();
    }
    // 都在 12306 的票库里
    if (k3 > 0) {
      ctx.save(); ctx.globalAlpha *= k3;
      if (top > 0) arrow(540, 1040, 540, 1082, COL.ink, 6, top, 18);
      card({ x: 110, y: 1090, w: 860, h: 220 }, {});
      note('都在 12306 的票库里', 540, 1176, COL.ink, 1, 46);
      const z = E.back(clamp(S.F(3, 0.6, 0.3)));
      note('新座位', 470, 1266, COL.dim, z, 44);
      txt('+0', 620, 1272, { size: 76, weight: 900, fam: F.disp, color: COL.hot, align: 'center', alpha: z });
      ctx.restore();
    }
  };

  // 标题背景：一张慢慢填满的座位表（不写字）
  VIS.t_two = (r, S, k) => {
    const R = { x: r.x + r.w * 0.08, y: r.y + r.h * 0.1, w: r.w * 0.84, h: r.h * 0.8 }, n = (S.t * 1.6) % 11;
    ctx.save(); ctx.globalAlpha *= k;
    grid(R, { gap: R.h * 0.035, rowA: () => 1, bookA: i => clamp(n - i) > 0.02 ? E.out(clamp(n - i)) : 0, cut: 1 });
    ctx.restore();
  };
})();
