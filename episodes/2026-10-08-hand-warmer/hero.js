'use strict';
// 暖宝宝为什么能热大半天：rust（生锈会放热，磨成粉才攒得住）/ pouch（一包里的分工，小孔管着快慢）/ end（锈完就凉，低温烫伤）
// 风格 white + 画风 comic：每块实心色自带一圈黑边；成片的小点把不透明度压到 0.6 以下。
(() => {
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center') => txt(s, x, y, { size, weight: 800, color: c || COL.ink, align, alpha: a });
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || COL.ink, align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const IRON = '#8A94A3', RUST = '#D2622A', WATER = '#58A8EC', O2 = '#3D7BE0', VERM = '#E2BC6E', SKIN = '#F4C7A6';
  const o2 = (x, y, r = 11) => { circ(x - r * 0.8, y, r, O2); circ(x + r * 0.8, y, r, O2); };
  const drop = (x, y, r) => fillPath(WATER, () => { ctx.moveTo(x, y - r * 1.7); ctx.quadraticCurveTo(x + r * 1.3, y, x, y + r); ctx.quadraticCurveTo(x - r * 1.3, y, x, y - r * 1.7); });
  // 往上冒的热气：几条波浪线
  const heat = (x, y, w, a, t, n = 4) => fade(a, () => { pen(RUST, 9); for (let i = 0; i < n; i++) { const u = (t * 0.45 + i / n) % 1, xx = x - w / 2 + (i + 0.5) * w / n, yy = y - u * 150; ctx.globalAlpha = clamp(a) * Math.sin(u * Math.PI) * 0.9; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.bezierCurveTo(xx + 26, yy - 26, xx - 26, yy - 52, xx, yy - 78); ctx.stroke(); } });

  // ======================================================================================= rust：生锈会放热
  HERO.rust = S => {
    const k0 = E.out(S.B(0, 0.5)), k1 = E.io(S.B(1, 0.6)), k2 = E.io(S.B(2, 0.6)), k3 = E.io(S.B(3, 0.6));
    // 实拍：铁粉
    fade(k0 * (1 - k1), () => {
      const r = { x: 110, y: 330, w: 860, h: 645 };
      img('ironpowder', r, { fit: 'cover', rad: 24, zoom: 1 + 0.06 * S.B(0, 5) }); credit('ironpowder', r.x + r.w - 10, r.y + r.h - 10, { size: 16 });
      chip('铁粉 · 实拍', 540, 1070, COL.sun, 1, 48);
    });
    // 一粒铁：氧气和水凑上来，外面长出一圈锈，往外放热
    fade(k1 * (1 - k2), () => {
      const cx = 540, cy = 780, R = 180, g = E.io(S.F(1, 0.3, 2.6));
      pen(RUST, 8);
      for (let i = 0; i < 3; i++) { const u = (S.t * 0.5 + i / 3) % 1; ctx.save(); ctx.globalAlpha *= g * (1 - u) * 0.55; ctx.beginPath(); ctx.arc(cx, cy, R + 30 + u * 170, 0, 7); ctx.stroke(); ctx.restore(); }
      circ(cx, cy, R, mix(IRON, RUST, g)); circ(cx, cy, R * (1 - 0.42 * g), IRON);
      note('铁', cx, cy + 22, COL.on, 1, 64);
      for (let i = 0; i < 6; i++) {
        const u = (S.t * 0.4 + i / 6) % 1, a = i * 1.047 + 0.5, d = lerp(440, R + 22, E.io(u)), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d;
        fade(Math.min(1, u * 5) * (1 - prog(u, 0.85, 1)), () => (i % 2 ? drop(x, y, 20) : o2(x, y, 17)));
      }
      chip('铁 + 氧气 + 水', 540, 350, COL.panel, 1, 46);
      chip('变成铁锈，放出热', 540, 1230, COL.hot, g, 46, COL.on);
    });
    // 实拍：生锈的铁钉
    fade(k2 * (1 - k3), () => {
      const r = { x: 110, y: 330, w: 860, h: 574 };
      img('nail', r, { fit: 'cover', rad: 24, zoom: 1 + 0.06 * S.B(2, 5) }); credit('nail', r.x + r.w - 10, r.y + r.h - 10, { size: 16 });
      chip('生锈的铁钉 · 实拍', 540, 990, COL.sun, 1, 44);
      chip('锈得太慢，热留不住', 540, 1140, COL.panel, E.out(S.F(2, 0.45, 0.4)), 46);
    });
    // 一块铁切成粉：切一刀，碰到空气的面就多一倍
    fade(k3, () => {
      const pr = S.F(3, 0.12, S.cues[3].dur * 0.8), lv = Math.min(3, Math.floor(pr * 4)), n = 1 << lv, op = E.out(clamp(pr * 4 - lv, 0, 1));
      const g = S.B(4, 2.2, 0.2), hot = E.io(S.B(4, 1.2, 1.2));
      const side = 560, gap = lv ? lerp(0, lv === 3 ? 12 : 18, op) : 0, s = (side - (n - 1) * gap) / n, x0 = 540 - side / 2, y0 = 440;
      heat(540, y0 - 20, 460, hot, S.t);
      for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
        const q = clamp(g * 2.2 - h1(r * 8 + c + 3) * 1.2);
        fillPath(mix(IRON, RUST, q), () => { ctx.roundRect(x0 + c * (s + gap), y0 + r * (s + gap), s, s, Math.min(14, s * 0.2)); });
      }
      const kb = S.B(4, 0.4);
      fade(1 - kb, () => { note('碰到空气的面', 540, 1120, COL.ink, 1, 44); big('×' + n, 540, 1270, COL.hot, 1, 150); });
      fade(kb, () => { chip('几小时就锈完', 540, 1110, COL.sun, 1, 48); chip('热攒得住了', 540, 1240, COL.hot, hot, 52, COL.on); });
    });
  };

  // ======================================================================================= pouch：一包里的分工
  const PX = 130, PY = 560, PW = 820, PH = 580, NP = 7;
  const R1 = mulberry(21);
  const GR = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 8; c++) GR.push({ x: PX + 70 + c * 97 + (r % 2) * 40 + (R1() - 0.5) * 26, y: PY + 90 + r * 105 + (R1() - 0.5) * 26, r: 26 + R1() * 8, h: R1() });
  const CB = Array.from({ length: 26 }, () => ({ x: PX + 50 + R1() * (PW - 100), y: PY + 60 + R1() * (PH - 110), r: 11 + R1() * 5 }));
  const VM = Array.from({ length: 13 }, () => ({ x: PX + 70 + R1() * (PW - 140), y: PY + 70 + R1() * (PH - 130), a: R1() * 3 }));
  const poreX = i => PX + PW * (i + 0.5) / NP;
  HERO.pouch = S => {
    const cover = S.cover;
    const k0 = E.out(S.B(0, 0.6)), kw = cover ? 1 : E.io(S.F(0, 0.4, 1)), kc = cover ? 1 : S.B(1, 0.8), kv = cover ? 1 : S.B(2, 0.9);
    const kp = E.io(S.B(3, 0.6)), kh = E.out(S.F(3, 0.6, 0.5)), ko = cover ? 1 : E.io(S.B(4, 0.6)), kt = E.io(S.B(5, 0.6));
    const rustP = cover ? 0.55 : clamp(S.B(4, 9, 0.6) * 0.75 + S.B(5, 6) * 0.2);
    fade(cover ? 1 : k0, () => {
      // 袋子：下面是不透气的底，上面那层带小孔
      fillPath(COL.panel, () => { ctx.roundRect(PX - 26, PY, PW + 52, PH + 30, 44); });
      VM.forEach((v, i) => fade(clamp(kv * VM.length - i), () => { ctx.save(); ctx.translate(v.x, v.y); ctx.rotate(v.a); fillPath(VERM, () => { ctx.roundRect(-34, -11, 68, 22, 8); }); ctx.restore(); }));
      GR.forEach(g => {
        const q = clamp(rustP * 2.4 - (g.y - PY) / PH * 1.1 - g.h * 0.35);
        circ(g.x, g.y, g.r, mix(IRON, RUST, q));
        if (kw > 0.01 && g.h > 0.35) fade(kw, () => drop(g.x + g.r * 0.75, g.y - g.r * 0.5, 10));
      });
      CB.forEach((c, i) => fade(clamp(kc * CB.length - i), () => circ(c.x, c.y, c.r, COL.ink)));
      // 透气层
      const seg = PW / NP, hole = lerp(26, 40, kh);
      for (let i = 0; i <= NP; i++) { const a = i === 0 ? PX - 26 : poreX(i - 1) + hole / 2, b = i === NP ? PX + PW + 26 : poreX(i) - hole / 2; fillPath(COL.accent, () => { ctx.roundRect(a, PY - 22, b - a, 30, 10); }); }
      if (!cover) fade(kh * (1 - ko), () => { pen(COL.hot, 6); for (let i = 0; i < NP; i++) { ctx.beginPath(); ctx.arc(poreX(i), PY - 7, 34 + Math.sin(S.t * 5 + i) * 4, 0, 7); ctx.stroke(); } });
      // 氧气：只能从小孔一点点挤进去
      fade(ko, () => { for (let i = 0; i < 14; i++) { const u = (S.t * 0.28 + h1(i + 40)) % 1, p = i % NP, x = poreX(p) + Math.sin(u * 9 + i) * 46 * Math.abs(u - 0.42) * 2, y = lerp(PY - 250, PY + 60 + h1(i + 7) * 300, u); fade(Math.min(1, u * 6) * (1 - prog(u, 0.82, 1)), () => o2(x, y, 11)); } });
      heat(540, PY - 60, 700, cover ? 0.9 : kt, S.t, 5);
    });
    if (cover) return;
    const top = (s, a, bg, fg) => chip(s, 540, 350, bg, a, 46, fg), bot = (s, a, bg, fg) => chip(s, 540, 1250, bg, a, 46, fg);
    top('铁粉', k0 * (1 - S.F(0, 0.4, 0.4)), IRON, COL.on); bot('盐水：锈得更快', E.out(S.F(0, 0.45, 0.4)) * (1 - S.B(1, 0.3)), WATER);
    bot('活性炭：吸水、匀热', S.B(1, 0.4, 0.2) * (1 - S.B(2, 0.3)), COL.ink, COL.bg);
    bot('蛭石：存水、隔开铁粉', S.B(2, 0.4, 0.2) * (1 - S.B(3, 0.3)), VERM);
    top('为什么不会越来越烫？', kp * (1 - ko), COL.sun); bot('袋子上全是小孔', kh * (1 - ko), COL.accent, COL.on);
    bot('氧气进多少，锈多少', ko * (1 - kt), O2, COL.on);
    fade(kt, () => { const T = Math.round(lerp(20, 60, E.io(S.F(5, 0.25, 2.2)))); big(T >= 60 ? '60+℃' : T + '℃', 540, 400, COL.hot, 1, 150); bot('约 20 分钟热到最高', 1, COL.sun); });
  };

  // ======================================================================================= end：锈完就凉，低温烫伤
  const curve = u => (u < 0.07 ? E.out(u / 0.07) : u < 0.74 ? 1 - 0.22 * (u - 0.07) / 0.67 : 0.78 * (1 - E.io((u - 0.74) / 0.26)));
  HERO.end = S => {
    const k0 = E.out(S.B(0, 0.5)), p = S.B(0, 3.2, 0.2), k1 = E.io(S.B(1, 0.6)), k2 = E.io(S.B(2, 0.6));
    const gx = 170, gy = 820, gw = 760, gh = 400, X = u => gx + u * gw, Y = v => gy - v * gh;
    fade(k0, () => {
      fade(k1, () => { ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = COL.hot; ctx.fillRect(gx, Y(1.05), gw, Y(0.52) - Y(1.05)); ctx.restore(); });
      pen(COL.ink, 6); ctx.beginPath(); ctx.moveTo(gx, gy - gh - 40); ctx.lineTo(gx, gy); ctx.lineTo(gx + gw + 30, gy); ctx.stroke();
      note('温度', gx + 6, gy - gh - 60, COL.dim, 1, 32, 'left'); note('时间', gx + gw + 30, gy + 50, COL.dim, 1, 32, 'right'); note('示意', gx + gw + 30, gy - gh - 60, COL.faint, 1, 28, 'right');
      pen(RUST, 12); ctx.beginPath(); for (let i = 0; i <= 120; i++) { const u = i / 120 * p; i ? ctx.lineTo(X(u), Y(curve(u))) : ctx.moveTo(X(u), Y(curve(u))); } ctx.stroke();
      circ(X(p), Y(curve(p)), 20, mix(RUST, IRON, prog(p, 0.74, 1)));
      fade(k1, () => { pen(COL.hot, 6, [16, 14]); ctx.beginPath(); ctx.moveTo(gx, Y(0.52)); ctx.lineTo(gx + gw, Y(0.52)); ctx.stroke(); ctx.setLineDash([]); chip('44℃', gx + gw - 70, Y(0.52), COL.hot, 1, 38, COL.on); });
    });
    // 下半：一片暖宝宝从铁灰变成铁锈色 → 低温烫伤 → 隔着衣服贴
    fade(k0 * (1 - k1), () => {
      fillPath(COL.panel, () => { ctx.roundRect(330, 960, 420, 230, 36); });
      for (let i = 0; i < 15; i++) circ(385 + (i % 5) * 78, 1015 + Math.floor(i / 5) * 62, 24, mix(IRON, RUST, clamp(p * 2.6 - h1(i + 5))));
      chip('铁粉都成了铁锈：凉了', 540, 1270, COL.sun, E.out(S.F(0, 0.5, 0.4)), 44);
    });
    fade(k1 * (1 - k2), () => { big('低温烫伤', 540, 1080, COL.hot, 1, 110); chip('四十多度 × 贴很久', 540, 1230, COL.sun, E.out(S.F(1, 0.45, 0.4)), 46); });
    fade(k2, () => {
      const y = 960, h = 200, s = E.out(S.F(2, 0.1, 0.6));
      fillPath(SKIN, () => { ctx.roundRect(150, y, 250, h, 24); }); note('皮肤', 275, y + h / 2 + 16, COL.ink, 1, 44);
      fillPath(COL.accent, () => { ctx.roundRect(430, y - 20, 90, h + 40, 20); }); note('衣服', 475, y - 44, COL.ink, s, 38);
      fillPath(RUST, () => { ctx.roundRect(lerp(760, 550, s), y + 10, 300, h - 20, 30); }); note('暖宝宝', lerp(760, 550, s) + 150, y + h / 2 + 16, COL.on, 1, 44);
      chip('隔着衣服贴', 330, 1260, COL.mint, s, 44); chip('别贴着睡觉', 750, 1260, COL.sun, E.out(S.F(2, 0.55, 0.4)), 44);
    });
  };
})();
