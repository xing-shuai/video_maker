'use strict';
// 机票为什么一天一个价：swing（同一条航线隔两天差一倍多）/ buckets（座位固定、起飞作废，所以分档卖、随时调）/ late（越晚订通常越贵）
// 风格 collage + 画风 cutout：纸板上的剪贴。东西都画成几块平涂的彩纸，不描边；标签用 pill()（和纸胶带）；颜色只用 COL，而且在画的时候才取。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pen = (c, lw = 5, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const tape = (s, x, y, c, a = 1, size = 38, align = 'center') => { if (a > 0.01) pill(s, x, y, { bg: c, size, align, alpha: clamp(a) }); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center', weight = 800) => { if (a > 0.01) txt(s, x, y, { size, weight, color: c, align, alpha: clamp(a) }); };
  const num = (s, x, y, c, a = 1, size = 110, align = 'center') => { if (a > 0.01) txt(s, x, y, { size, weight: 900, fam: F.disp, color: c, align, alpha: clamp(a) }); };
  // 纸飞机：(x, y) 是机头，朝 rot 方向
  const plane = (x, y, s, rot) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); fillPath(COL.panel, () => { ctx.moveTo(0, 0); ctx.lineTo(-150, -52); ctx.lineTo(-112, 0); ctx.lineTo(-150, 52); }); fillPath(COL.blue, () => { ctx.moveTo(0, 0); ctx.lineTo(-112, 0); ctx.lineTo(-136, 40); }); ctx.restore(); };

  // ======================================================================================= swing：隔两天差了多少
  HERO.swing = S => {
    const k0 = E.out(S.B(0, 0.6)), g0 = E.out(S.F(0, 0.55, 1.2)), k1 = E.out(S.B(1, 0.5)), g1 = E.out(S.B(1, 1.0, 0.1)), k2 = E.back(clamp(S.F(1, 0.55, 0.4))), k3 = E.back(clamp(S.F(1, 0.75, 0.4)));
    const base = 1130, H0 = 560, bar = (x, v, g, c) => fillPath(c, () => { ctx.rect(x - 140, base - H0 * v / 2360 * g, 280, H0 * v / 2360 * g); });
    tape('北京 ⇄ 乌鲁木齐 · 回程最低价', 540, 300, COL.panel, k0, 38);
    fade(k0, () => { fillPath(COL.ink, () => { ctx.rect(90, base, 900, 14); }); });
    // 7 号
    fade(k0, () => { bar(300, 2360, g0, COL.hot); num(String(Math.round(2360 * g0)), 300, base - H0 * g0 - 34, COL.ink, 1, 104); });
    tape('10 月 7 日', 300, base + 80, COL.sun, k0, 44);
    // 9 号
    fade(k1, () => { bar(780, 964, g1, COL.mint); num(String(Math.round(964 * g1)), 780, base - H0 * 964 / 2360 * g1 - 34, COL.ink, 1, 104); });
    tape('10 月 9 日', 780, base + 80, COL.sun, k1, 44);
    // 纸飞机从高的那根飞到矮的那根
    const f = E.io(S.B(1, 1.4, 0.2)); fade(k1, () => { const x = lerp(330, 640, f), y = lerp(480, 700, f) - Math.sin(f * Math.PI) * 120; plane(x, y, 0.9, 0.5 + Math.sin(S.t * 3) * 0.04); });
    tape('只隔两天', 780, 640, COL.panel, k2, 44);
    tape('便宜一半多', 780, 540, COL.hot, k3, 50);
  };

  // ======================================================================================= buckets：座位是分档卖的
  const ROWS = 10, COLS = 6, NS = ROWS * COLS, R0 = mulberry(17);
  const ORDER = Array.from({ length: NS }, (_, i) => i).map(i => [R0(), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]);    // 卖出的先后顺序
  const RANK = []; ORDER.forEach((s, n) => { RANK[s] = n; });
  const seatXY = i => { const r = Math.floor(i / COLS), c = i % COLS; return [322 + c * 72 + (c > 2 ? 44 : 0), 420 + r * 82]; };
  const mixA = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const BASE = [10, 14, 18, 18], BUSY = [34, 18, 8, 0], QUIET = [6, 8, 16, 30], NAMES = ['全价', '高价档', '中价档', '特价档'];

  HERO.buckets = S => {
    const cover = S.cover, ph = cover ? 0 : 1 - E.io(S.F(0, 0.42, 0.5)), kIn = cover ? 1 : E.out(S.F(0, 0.42, 0.6)), kX = cover ? 0 : E.out(S.F(0, 0.72, 0.4)) * (1 - S.B(1, 0.4));
    const kBand = cover ? 1 : E.io(S.B(2, 1.6, 0.3)), kG = cover ? 0 : E.out(S.B(3, 0.5)), k4 = cover ? 0 : E.io(S.B(4, 1.4, 0.2)), k5 = cover ? 0 : E.io(S.B(5, 1.2, 0.2));
    const cols = [COL.hot, COL.sun, COL.mint, COL.blue];
    // 实拍：经济舱
    fade(ph, () => { const r = { x: 110, y: 330, w: 860, h: 560 }; img('cabin', r, { fit: 'cover', rad: 16, zoom: 1.02 + 0.05 * clamp(S.u / 4) }); credit('cabin', r.x + r.w - 10, r.y + r.h - 10, { size: 16 }); tape('经济舱 · 实拍', 540, 960, COL.sun, 1, 44); tape('座位数是固定的', 540, 1070, COL.panel, E.out(S.F(0, 0.15, 0.4)), 42); });
    if (kIn <= 0.01) return;
    // 每档放出多少张：平时 → 订的人多 → 订的人少；第 4 句时轻轻晃动（“随时调整”）
    const wob = (cover ? 0 : kG * (1 - k4)) * Math.sin(S.t * 2.2) * 3;
    let al = mixA(mixA(BASE, BUSY, k4), QUIET, k5); al = [al[0] + wob, al[1] - wob, al[2] + wob, al[3] - wob];
    const cum = [al[0], al[0] + al[1], al[0] + al[1] + al[2], NS + 1];
    const sold = cover ? 22 : lerp(lerp(lerp(42, 18, E.io(S.B(1, 0.8))), 50, k4), 16, k5);
    fade(kIn, () => {
      // 机身：一张白纸，机头朝上
      fillPath(COL.panel, () => { ctx.moveTo(290, 1270); ctx.lineTo(290, 470); ctx.quadraticCurveTo(290, 300, 540, 262); ctx.quadraticCurveTo(790, 300, 790, 470); ctx.lineTo(790, 1270); });
      for (let i = 0; i < NS; i++) {
        const [x, y] = seatXY(i), b = cum.findIndex(v => i < v), row = Math.floor(i / COLS), on = clamp(kBand * 14 - row), c = on > 0.5 ? cols[b] : COL.ink;
        fade(on > 0.5 ? 1 : 0.5, () => fillPath(c, () => { ctx.roundRect(x, y, 58, 60, 12); }));
        const s = clamp(sold - RANK[i]); if (s > 0.02) fillPath(COL.ink, () => { ctx.arc(x + 29, y + 30, 15 * s, 0, 7); });
        else if (kX > 0.01) { fade(kX, () => { pen(COL.hot, 8); ctx.beginPath(); ctx.moveTo(x + 14, y + 14); ctx.lineTo(x + 44, y + 46); ctx.moveTo(x + 44, y + 14); ctx.lineTo(x + 14, y + 46); ctx.stroke(); }); }
      }
    });
    if (cover) return;
    // 左边：每一档的名字，贴在那一档中间那一排
    if (kBand > 0.3) { let from = 0; al.forEach((n, b) => { const mid = from + n / 2, y = 420 + (mid / COLS - 0.5) * 82 + 30; from += n; tape(NAMES[b], 170, clamp(y, 440, 1220), cols[b], clamp(kBand * 3 - 1) * clamp(n - 2), 34); }); }
    // 右边：订票快慢的表
    fade(kG, () => {
      const gx = 920, g0 = 560, g1 = 1100, lv = clamp(0.5 + 0.08 * Math.sin(S.t * 2.2) * (1 - k4) + 0.4 * k4 - 0.8 * k5, 0.08, 0.92), gy = lerp(g1, g0, lv);
      fillPath(COL.panel, () => { ctx.roundRect(gx - 26, g0 - 20, 52, g1 - g0 + 40, 12); });
      fillPath(lv > 0.55 ? COL.hot : COL.blue, () => { ctx.roundRect(gx - 26, gy, 52, g1 + 20 - gy, 12); });
      fillPath(COL.ink, () => { ctx.moveTo(gx - 64, gy); ctx.lineTo(gx - 30, gy - 20); ctx.lineTo(gx - 30, gy + 20); });
      note('订票', gx, g0 - 86, COL.ink, 1, 36); note('快慢', gx, g0 - 44, COL.ink, 1, 36);
    });
    // 顶上的一条说明
    tape('起飞后：空座作废', 540, 290, COL.hot, kX, 42);
    tape('卖出去 · 卖上价', 540, 290, COL.sun, E.out(S.F(1, 0.4, 0.4)) * (1 - S.B(2, 0.4)), 42);
    tape('同一个舱，好几个价', 540, 290, COL.panel, E.out(S.F(2, 0.5, 0.4)) * (1 - S.B(3, 0.4)), 42);
    tape('每档几张，随时调', 540, 290, COL.panel, E.out(S.F(3, 0.3, 0.4)) * (1 - S.B(4, 0.4)), 42);
    tape('订的人多：便宜档关掉', 540, 290, COL.hot, E.out(S.F(4, 0.3, 0.4)) * (1 - S.B(5, 0.4)), 42);
    tape('订的人少：便宜档放出来', 540, 290, COL.mint, E.out(S.F(5, 0.25, 0.4)), 42);
  };

  // ======================================================================================= late：越晚越便宜吗
  const HT = [0.3, 0.3, 0.36, 0.42, 0.5, 0.62, 0.8, 1.0];
  HERO.late = S => {
    const k0 = E.out(S.B(0, 0.5)), no = E.back(clamp(S.F(0, 0.82, 0.35))), k1 = E.out(S.B(1, 0.5)), fly = E.io(S.F(1, 0.5, 1.4));
    const base = 1120, x0 = 119, cols = [COL.blue, COL.blue, COL.mint, COL.mint, COL.sun, COL.sun, COL.hot, COL.hot];
    fade(k0, () => { fillPath(COL.ink, () => { ctx.rect(90, base, 900, 14); }); });
    HT.forEach((h, i) => { const g = E.out(clamp(S.B(0, 2.2, 0.2) * 8 - i * 0.85)); if (g > 0.01) fillPath(cols[i], () => { ctx.rect(x0 + i * 108, base - 600 * h * g, 86, 600 * h * g); }); });
    tape('早订', 180, base + 80, COL.panel, k0, 42); tape('起飞', 900, base + 80, COL.panel, k0, 42);
    fade(k0, () => { pen(COL.ink, 8); ctx.beginPath(); ctx.moveTo(300, base + 80); ctx.lineTo(770, base + 80); ctx.stroke(); fillPath(COL.ink, () => { ctx.moveTo(800, base + 80); ctx.lineTo(764, base + 60); ctx.lineTo(764, base + 100); }); });
    note('票价（示意）', 110, 380, COL.ink, k0, 38, 'left');
    tape('最后一刻更便宜？', 430, 560, COL.panel, E.out(S.F(0, 0.2, 0.4)) * (1 - k1), 44);
    tape('通常不会', 430, 680, COL.hot, no * (1 - k1), 56);
    tape('按“提前几天买”分开乘客', 440, 470, COL.panel, k1, 40);
    tape('越晚订 · 通常越贵', 420, 600, COL.hot, E.back(clamp(S.F(1, 0.55, 0.4))), 48);
    fade(k1, () => plane(lerp(910, 1010, fly), lerp(400, 290, fly) + Math.sin(S.t * 3) * 6, 0.8, -0.5));
  };
})();
