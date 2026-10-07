'use strict';
// 电车一上高速，续航为什么缩水 —— 竖屏。drag：风阻按速度的平方涨；cycle：标称续航的工况 vs 高速。
(() => {
  const CX = W / 2, MINT = COL.accent, SUN = COL.accent2, HOT = COL.hot, GREY = '#8792A8';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  // 一辆普通轿车的估算参数：风阻系数×迎风面积 0.6 m²，车重 2 吨，滚阻系数 0.01
  const dragN = v => 0.5 * 1.2 * 0.6 * (v / 3.6) ** 2, ROLL = 0.01 * 2000 * 9.8;

  function sedan(cx, by, s, spin) {                         // 侧视，车头朝右；by 是地面
    ctx.save(); ctx.translate(cx, by - 48 * s); ctx.scale(s, s);
    ctx.fillStyle = MINT; ctx.beginPath();
    ctx.moveTo(-285, 0); ctx.lineTo(-285, -62); ctx.quadraticCurveTo(-270, -92, -215, -98); ctx.lineTo(-120, -160); ctx.quadraticCurveTo(-30, -178, 70, -160);
    ctx.lineTo(165, -98); ctx.quadraticCurveTo(262, -90, 286, -52); ctx.lineTo(290, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(7,8,12,0.6)'; ctx.beginPath(); ctx.moveTo(-190, -100); ctx.lineTo(-112, -148); ctx.lineTo(-18, -152); ctx.lineTo(-18, -100); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(4, -152); ctx.lineTo(64, -148); ctx.lineTo(140, -100); ctx.lineTo(4, -100); ctx.closePath(); ctx.fill();
    for (const wx of [-175, 185]) {
      ctx.fillStyle = '#07080C'; ell(wx, 0, 52, 52); ctx.fillStyle = '#2A3040'; ell(wx, 0, 30, 30);
      ctx.strokeStyle = GREY; ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { const a = spin + i * 2.094; ctx.beginPath(); ctx.moveTo(wx, 0); ctx.lineTo(wx + Math.cos(a) * 28, Math.sin(a) * 28); ctx.stroke(); }
    }
    ctx.restore();
  }

  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'drag');
  if (SC1) {
    HERO.drag = S => {
      // 车速：先 60，讲“平方”时提到 80，再一口气提到 120
      const v = 60 + 20 * E.io(S.B(2, 1.6, 0.3)) + 40 * E.io(S.B(3, 2.4, 0.4)), by = 800, a0 = E.out(S.B(0, 0.7));
      const D = dragN(v), share = D / (D + ROLL);
      ctx.save(); ctx.globalAlpha *= a0;
      // 气流：从右往左，绕过车身
      const n = 11;
      for (let i = 0; i < n; i++) {
        const y0 = 500 + i * 30, lift = clamp(1 - Math.abs(y0 - 700) / 190) * 110 * (y0 < 760 ? 1 : 0.2);
        ctx.strokeStyle = rgba('#FFFFFF', 0.1 + 0.1 * (v / 120)); ctx.lineWidth = 3; ctx.beginPath();
        for (let x = 40; x <= 1040; x += 20) { const y = y0 - lift * Math.exp(-(((x - CX) / 300) ** 2)); x === 40 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.stroke();
        const cnt = 2 + Math.round(v / 30);
        for (let k = 0; k < cnt; k++) {
          const x = 1040 - (((S.t * v * 4.2 + h1(i * 3.7 + k * 9.1) * 1000) % 1000)), y = y0 - lift * Math.exp(-(((x - CX) / 300) ** 2));
          ctx.fillStyle = rgba('#FFFFFF', 0.75); fillR({ x: x - 16, y: y - 2.5, w: 32 + v / 5, h: 5 }, rgba('#FFFFFF', 0.55), 3);
        }
      }
      line(60, by + 4, 1020, by + 4, COL.faint, 4);
      sedan(CX - 90, by, 1, S.t * v / 14);
      // 风阻：顶在车头上的箭头，长度就是阻力
      const len = 36 + D / 400 * 200, ax = CX + 212, ay = by - 120;
      arrow(ax + len, ay, ax + 6, ay, HOT, 12, E.out(S.B(0, 0.6, 0.8)), 30);
      pill('风阻', ax + len / 2 + 20, ay - 56, { size: 36, weight: 800, bg: HOT, color: COL.bg, align: 'center', h: 60, rad: 12, alpha: E.out(S.B(0, 0.6, 1.0)) });
      // 车速读数
      const vs = String(Math.round(v)), wn = tw(vs, { size: 170, fam: F.disp, weight: 900 });
      txt(vs, CX - wn / 2 - 60, 420, { size: 170, fam: F.disp, weight: 900 }); txt('km/h', CX + wn / 2 - 44, 420, { size: 48, weight: 800, color: COL.dim });
      // 每公里花的力气：滚动阻力（不随速度变）+ 风阻
      const bx = 80, bw = 920, yb = 960, full = dragN(120) + ROLL, kb = E.out(S.B(1, 0.7, 0.2));
      ctx.globalAlpha *= kb;
      txt('每公里花的力气', bx, yb - 26, { size: 34, weight: 700, color: COL.dim });
      fillR({ x: bx, y: yb, w: bw, h: 76 }, COL.line, 14);
      const wr = bw * ROLL / full, wd = bw * D / full;
      fillR({ x: bx, y: yb, w: wr, h: 76 }, GREY, 14); fillR({ x: bx + wr, y: yb, w: wd, h: 76 }, HOT, 14);
      txt('轮胎', bx + 20, yb + 51, { size: 34, weight: 800, color: COL.bg });
      if (wd > 200) txt('风阻 ' + Math.round(share * 100) + '%', bx + wr + 20, yb + 51, { size: 34, weight: 900, color: COL.bg });
      else txt('风阻 ' + Math.round(share * 100) + '%', bx + wr + wd + 18, yb + 51, { size: 34, weight: 900, color: HOT });
      ctx.restore();
      if (S.cover) return;
      // 每秒撞上的空气：车速越高，这一排越长（讲到倍数时让位）
      const ka = E.out(S.B(1, 0.6, 0.2)) * (1 - E.sm(S.B(3, 0.5)));
      if (ka > 0.01) {
        ctx.save(); ctx.globalAlpha *= ka;
        txt('每秒撞上的空气', 80, 1150, { size: 34, weight: 700, color: COL.dim });
        const cnt = Math.round(v / 5);
        for (let i = 0; i < 24; i++) { ctx.fillStyle = i < cnt ? '#DCE7F5' : COL.line; ell(98 + i * 38, 1210 + Math.sin(S.t * 3 + i) * (i < cnt ? 5 : 0), 13, 13); }
        ctx.restore();
      }
      // 80 → 120：速度 ×1.5，风阻 ×2.25
      const k3 = S.B(3, 0.6, 0.2);
      if (k3 > 0) {
        const g = E.io(S.B(3, 2.4, 0.4)), row = (y, label, mult, c) => {
          ctx.save(); ctx.globalAlpha *= E.out(k3);
          txt(label, 80, y + 44, { size: 38, weight: 800 });
          fillR({ x: 220, y: y + 8, w: 240, h: 48 }, '#3A4050', 10);                                    // 时速 80 时
          fillR({ x: 220, y: y + 8, w: 240 * (1 + (mult - 1) * g), h: 48 }, c, 10);
          txt('×' + (1 + (mult - 1) * g).toFixed(2).replace(/0$/, ''), 240 + 240 * mult + 6, y + 48, { size: 46, fam: F.disp, weight: 900, color: c });
          ctx.restore();
        };
        row(1110, '速度', 1.5, MINT); row(1200, '风阻', 2.25, HOT);
      }
      const k4 = S.B(4, 0.5, 0.6);
      if (k4 > 0) { ctx.save(); ctx.translate(820, 880); ctx.rotate(-0.08); ctx.scale(pop(k4), pop(k4)); pill('约三分之二', 0, 0, { size: 40, weight: 900, bg: SUN, color: COL.bg, align: 'center', h: 70, rad: 14 }); ctx.restore(); }
    };
  }

  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'cycle');
  if (SC2) {
    // 示意的测试工况：很多低速的小起伏，几段中速，最后一段冲到 114（形状是示意，平均值和最高值取自标准）
    const SEG = [[0.02, 0.08, 22], [0.1, 0.17, 38], [0.19, 0.24, 18], [0.26, 0.34, 45], [0.36, 0.41, 26], [0.44, 0.55, 62], [0.57, 0.63, 40], [0.66, 0.96, 114]];
    const spd = x => { let v = 0; for (const [a, b, pk] of SEG) if (x > a && x < b) { const u = (x - a) / (b - a); v = pk * (pk > 100 ? E.sm(clamp(u * 3.2)) * (0.8 + 0.2 * E.sm(clamp(u * 2 - 0.6))) * E.sm(clamp((1 - u) * 5)) : Math.sin(Math.PI * u) ** 0.7); } return v; };
    HERO.cycle = S => {
      const P1 = { x: 150, y: 330, w: 840, h: 330 }, P2 = { x: 150, y: 900, w: 840, h: 330 };
      const Y = (P, v) => P.y + P.h - v / 125 * P.h, X = (P, u) => P.x + u * P.w;
      const axes = (P, title, a) => {
        ctx.save(); ctx.globalAlpha *= a;
        txt(title, P.x - 60, P.y - 36, { size: 38, weight: 800 });
        for (const v of [0, 60, 120]) { line(P.x, Y(P, v), P.x + P.w, Y(P, v), COL.line, v ? 2 : 4); txt(String(v), P.x - 14, Y(P, v) + 10, { size: 28, fam: F.mono, color: COL.dim, align: 'right' }); }
        ctx.restore();
      };
      // ---- 上：测试工况 ----
      const a1 = E.out(S.B(0, 0.6)), g1 = E.io(S.B(0, Math.max(2.5, S.cues[0].dur - 1.5), 0.5)), k1 = S.B(1, 0.6);
      axes(P1, '测标称续航', a1);
      ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      const N = 240;
      for (let i = 1; i <= Math.floor(N * g1); i++) {
        const u0 = (i - 1) / N, u1 = i / N, down = spd(u1) < spd(u0) - 0.05;
        ctx.strokeStyle = down && k1 > 0 ? mix('#F1EEE6', MINT, E.out(k1)) : COL.ink; ctx.lineWidth = down && k1 > 0 ? 7 + 5 * E.out(k1) : 7;
        ctx.beginPath(); ctx.moveTo(X(P1, u0), Y(P1, spd(u0))); ctx.lineTo(X(P1, u1), Y(P1, spd(u1))); ctx.stroke();
      }
      const ka = E.out(S.F(0, 0.55, 0.6));
      if (ka > 0) { line(P1.x, Y(P1, 28.96), P1.x + P1.w * ka, Y(P1, 28.96), SUN, 5, 1, [14, 10]); pill('平均 28.96', P1.x + P1.w - 10, Y(P1, 28.96) - 44, { size: 34, weight: 800, bg: SUN, color: COL.bg, align: 'right', h: 58, rad: 12, alpha: ka }); }
      if (k1 > 0) {                                           // 每次减速，往电池里回一点电
        for (const [a, b] of SEG) { const u = b - (b - a) * 0.22, p = (S.t * 0.9 + a * 7) % 1; ctx.globalAlpha = E.out(k1) * Math.sin(Math.PI * p); ctx.fillStyle = MINT; ell(X(P1, u), Y(P1, spd(u)) - 20 - p * 60, 9, 9); }
        ctx.globalAlpha = 1;
        ctx.save(); ctx.translate(P1.x + 160, P1.y + 34); ctx.scale(pop(k1), pop(k1)); pill('减速 = 回收电', 0, 0, { size: 36, weight: 800, bg: MINT, color: COL.bg, align: 'center', h: 62, rad: 12 }); ctx.restore();
      }
      // ---- 下：高速 ----
      const k2 = S.B(2, 0.6);
      if (k2 > 0) {
        const g2 = E.io(S.B(2, 2.2, 0.3)), hv = u => 120 * E.sm(clamp(u * 9));
        axes(P2, '高速上', E.out(k2));
        ctx.strokeStyle = HOT; ctx.lineWidth = 8; ctx.beginPath();
        for (let i = 0; i <= Math.floor(N * g2); i++) { const u = i / N; i ? ctx.lineTo(X(P2, u), Y(P2, hv(u))) : ctx.moveTo(X(P2, u), Y(P2, hv(u))); }
        ctx.stroke();
        for (let i = 0; i < 6; i++) { const p = (S.t * 0.8 + i / 6) % 1, x = X(P2, 0.2 + i * 0.13); arrow(x + 60 - p * 30, Y(P2, 120) + 60, x - p * 30, Y(P2, 120) + 60, rgba(HOT, 0.8), 6, E.out(S.F(2, 0.3, 0.5)) * Math.sin(Math.PI * p), 16); }
        pill('风阻大', P2.x + 200, Y(P2, 60) + 16, { size: 36, weight: 800, bg: HOT, color: COL.bg, align: 'center', h: 62, rad: 12, alpha: E.out(S.F(2, 0.3, 0.5)) });
        pill('不刹车，没得收', P2.x + 590, Y(P2, 60) + 16, { size: 36, weight: 800, bg: '#3A4050', color: COL.ink, align: 'center', h: 62, rad: 12, alpha: E.out(S.F(2, 0.62, 0.5)) });
      }
    };
  }
})();
