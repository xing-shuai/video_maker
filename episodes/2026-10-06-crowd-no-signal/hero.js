'use strict';
// 景区人一多，手机为什么就没网了 —— 竖屏。cell：格数 vs 容量这块蛋糕怎么分；uplink：上传是手机在喊话，人多就听不清。
(() => {
  const CX = W / 2, ICE = COL.accent, LAV = COL.accent2, HOT = COL.hot, MINT = COL.mint, SUN = COL.sun, GREY = '#8792A8';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  function tower(x, by, h, lit = 0) {                        // 基站：一根杆、三块天线板
    ctx.save(); ctx.strokeStyle = GREY; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by - h); ctx.moveTo(x - h * 0.22, by); ctx.lineTo(x, by - h * 0.55); ctx.lineTo(x + h * 0.22, by); ctx.stroke();
    for (const dx of [-26, 0, 26]) fillR({ x: x + dx - 9, y: by - h - 4, w: 18, h: 52 }, mix('#B7C0D0', SUN, lit), 5);
    ctx.restore();
  }
  function bars(x, y, s, n = 4, c = MINT) { for (let i = 0; i < 4; i++) fillR({ x: x + i * 22 * s, y: y - (14 + i * 12) * s, w: 15 * s, h: (14 + i * 12) * s }, i < n ? c : COL.line, 3 * s); }
  function spinner(x, y, r, t, c = COL.ink) { ctx.save(); ctx.strokeStyle = COL.line; ctx.lineWidth = r * 0.28; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); ctx.strokeStyle = c; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x, y, r, t * 5, t * 5 + 1.6); ctx.stroke(); ctx.restore(); }

  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'cell');
  if (SC1) {
    const MAXN = 480, F = { x: 90, y: 790, w: 900, h: 480 }, pts = [];
    for (let i = 0; i < MAXN; i++) pts.push([F.x + 30 + h1(i * 3.71 + 1) * (F.w - 60), F.y + 30 + h1(i * 7.13 + 2) * (F.h - 60)]);
    pts[0] = [CX, F.y + F.h / 2];
    HERO.cell = S => {
      const a0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.7), k2 = S.B(2, 0.7), k3 = S.B(3, 0.5), k4 = S.B(4, 3.2, 0.3), k5 = S.B(5, 0.6), k6 = S.B(6, 0.6);
      const N = Math.round(1 + 11 * E.out(k2) + (MAXN - 12) * Math.pow(E.io(k4), 2.2));
      ctx.save(); ctx.globalAlpha *= a0;
      // 基站和它的信号
      tower(CX - 200, 520, 220, 1);
      for (let i = 0; i < 3; i++) { const p = (S.t * 0.6 + i / 3) % 1; ctx.strokeStyle = rgba(SUN, 0.5 * (1 - p)); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(CX - 200, 300, 40 + p * 150, -0.6, 0.6); ctx.stroke(); }
      // 你的手机：格数一直是满的
      const ph = { x: 640, y: 280, w: 330, h: 230 };
      fillR(ph, COL.panel, 26); strokeR(ph, k5 > 0 ? mix('#3A4050', HOT, E.out(k5)) : COL.faint, 3, 26);
      bars(ph.x + 34, ph.y + 96, 1.5); txt('你的手机', ph.x + 180, ph.y + 80, { size: 30, weight: 700, color: COL.dim });
      if (k5 > 0) { spinner(ph.x + 62, ph.y + 168, 24, S.t, HOT); txt('发送中…', ph.x + 110, ph.y + 182, { size: 38, weight: 800, color: HOT, alpha: E.out(k5) }); }
      else txt('满格', ph.x + 34, ph.y + 184, { size: 40, weight: 900, color: MINT, alpha: E.out(S.B(0, 0.5, 0.6)) });
      pill('格数 = 听得清不清', CX, 600, { size: 38, weight: 800, bg: MINT, color: COL.bg, align: 'center', h: 66, rad: 14, alpha: E.out(S.B(0, 0.5, 1.2)) * (1 - E.sm(k1)) });
      // 开场：基站的信号一圈圈传到你这儿
      if (k2 < 1) {
        ctx.save(); ctx.globalAlpha *= (1 - E.sm(k2)) * E.out(S.B(0, 0.6, 0.4));
        ctx.beginPath(); ctx.rect(0, 720, W, 600); ctx.clip();
        for (let i = 0; i < 4; i++) { const p = (S.t * 0.35 + i / 4) % 1; ctx.strokeStyle = rgba(SUN, 0.45 * (1 - p)); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(CX - 200, 300, 380 + p * 560, 0.5, 1.9); ctx.stroke(); }
        ctx.restore();
        ctx.save(); ctx.globalAlpha *= (1 - E.sm(k2)) * E.out(S.B(0, 0.6, 0.8));
        ctx.fillStyle = ICE; ell(pts[0][0], pts[0][1], 26, 26); pill('你', pts[0][0], pts[0][1] - 62, { size: 30, weight: 900, bg: ICE, color: COL.bg, align: 'center', h: 48, rad: 24 });
        ctx.restore();
      }
      // 蛋糕：这一刻的容量，固定这么长，N 个人平分
      if (k1 > 0) {
        const bx = 90, bw = 900, by = 620, bh = 86, g = E.out(k1);
        ctx.save(); ctx.globalAlpha *= g;
        txt('这一刻能收发的数据', bx, by - 20, { size: 34, weight: 700, color: COL.dim });
        fillR({ x: bx, y: by, w: bw * g, h: bh }, '#27324A', 14);
        const sw = bw / N;
        if (N <= 80) for (let i = 1; i < N; i++) fillR({ x: bx + i * sw - 1.5, y: by + 6, w: 3, h: bh - 12 }, COL.bg, 1);
        else { ctx.fillStyle = rgba(COL.bg, 0.5); for (let x = bx + sw; x < bx + bw; x += Math.max(sw, 4)) ctx.fillRect(x, by + 6, 1.5, bh - 12); }
        fillR({ x: bx, y: by, w: Math.max(3, sw), h: bh }, ICE, Math.min(14, sw / 2));                 // 你的那一块
        if (k3 > 0 && k4 <= 0) { const j = Math.floor(S.t * 14) % N; fillR({ x: bx + j * sw, y: by, w: sw, h: bh }, rgba('#FFFFFF', 0.55), 8); pill('每 1 毫秒重排一次', bx + bw, by - 32, { size: 32, weight: 800, bg: SUN, color: COL.bg, align: 'right', h: 54, rad: 12, alpha: E.out(k3) }); }
        const kp = E.out(S.B(2, 0.5, 0.4));
        if (kp > 0) { line(bx + Math.max(3, sw) / 2, by + bh + 4, bx + Math.max(3, sw) / 2, by + bh + 34, ICE, 4, kp); txt('你的一份：1/' + N, bx, by + bh + 74, { size: 40, weight: 900, color: ICE, alpha: kp }); }
        ctx.restore();
      }
      // 人：平时十来个，假期一下子几百个
      if (k2 > 0) {
        const r = lerp(17, 7.5, clamp((N - 12) / 300)), j = k3 > 0 && k4 <= 0 ? Math.floor(S.t * 14) % N : -1;
        for (let i = N - 1; i >= 0; i--) {
          const [x, y] = pts[i], born = i < 12 ? E.back(clamp(k2 * 2 - i * 0.08)) : 1;
          ctx.fillStyle = i === 0 ? ICE : i === j ? '#FFFFFF' : '#56607A'; ell(x, y, r * (i === 0 ? 1.5 : 1) * clamp(born), r * (i === 0 ? 1.5 : 1) * clamp(born));
        }
        ctx.strokeStyle = ICE; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], 34 + 5 * Math.sin(S.t * 4), 0, 7); ctx.stroke();
        pill('你', pts[0][0], pts[0][1] - 62, { size: 30, weight: 900, bg: ICE, color: COL.bg, align: 'center', h: 48, rad: 24 });
        if (k6 > 0) { spinner(pts[0][0] + 70, pts[0][1], 20, S.t, SUN); }
      }
      if (k5 > 0) { ctx.save(); ctx.translate(CX, 1300 - 30); ctx.rotate(-0.03); ctx.scale(pop(S.B(5, 0.5, 0.5)), pop(S.B(5, 0.5, 0.5))); pill('满格 ≠ 有网', 0, 0, { size: 44, weight: 900, bg: COL.ink, color: COL.bg, align: 'center', h: 76, rad: 16 }); ctx.restore(); }
      ctx.restore();
    };
  }

  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'uplink');
  if (SC2) {
    const NP = 70, ph = [];
    for (let i = 0; i < NP; i++) ph.push([110 + h1(i * 2.9 + 3) * 860, 900 + h1(i * 5.3 + 4) * 360]);
    ph[0] = [CX, 1080];
    HERO.uplink = S => {
      const a0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.6), k2 = S.B(2, 1.4, 0.2), k3 = S.B(3, 1.2, 0.4), TX = CX, TY = 330;
      const crowd = E.io(clamp(k2)), van = E.out(clamp(k3)), VX = lerp(W + 160, 820, van), VY = 720;
      ctx.save(); ctx.globalAlpha *= a0;
      tower(TX, 520, 210, 0.4); emoji('👂', TX + 78, 330, 84);
      // 每部手机往上喊：一串向上扩的弧
      const shout = (x, y, tx, ty, c, a, w) => { const ang = Math.atan2(ty - y, tx - x), d = Math.hypot(tx - x, ty - y); for (let i = 0; i < 3; i++) { const p = (S.t * 0.7 + i / 3 + h1(x + y)) % 1; ctx.strokeStyle = rgba(c, a * (1 - p)); ctx.lineWidth = w; ctx.beginPath(); ctx.arc(x, y, 20 + p * Math.min(d, 420), ang - 0.32, ang + 0.32); ctx.stroke(); } };
      for (let i = NP - 1; i >= 0; i--) {
        const [x, y] = ph[i], on = i === 0 ? 1 : clamp(crowd * 1.4 - h1(i * 1.3) * 0.4);
        if (on <= 0) continue;
        const toVan = i % 2 === 1 && i !== 0, tx = toVan ? lerp(TX, VX, van) : TX, ty = toVan ? lerp(TY, VY - 60, van) : TY;
        shout(x, y, tx, ty, i === 0 ? '#7DE3F4' : '#B7C0D0', (i === 0 ? 0.9 - 0.45 * E.out(k1) * (1 - crowd) : 0.3) * on, i === 0 ? 5 : 3);
        ctx.fillStyle = i === 0 ? ICE : '#56607A'; ell(x, y, i === 0 ? 20 : 11, i === 0 ? 20 : 11);
      }
      pill('你', ph[0][0], ph[0][1] + 52, { size: 30, weight: 900, bg: ICE, color: COL.bg, align: 'center', h: 48, rad: 24 });
      if (k1 > 0 && crowd < 0.5) pill('声音本来就小', CX + 220, 980, { size: 34, weight: 800, bg: '#3A4050', color: COL.ink, align: 'center', h: 58, rad: 12, alpha: E.out(k1) * (1 - crowd * 2) });
      // 基站那头的一团嘈杂
      const noise = crowd * (1 - 0.55 * van);
      for (let i = 0; i < 46; i++) { const a = h1(i * 3.3 + Math.floor(S.t * 12)) * 6.283, r = 60 + h1(i * 7.7 + Math.floor(S.t * 12)) * 170; ctx.strokeStyle = rgba('#FF6B6B', 0.5 * noise); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(TX + Math.cos(a) * r, TY + 20 + Math.sin(a) * r * 0.7); ctx.lineTo(TX + Math.cos(a) * (r + 26), TY + 20 + Math.sin(a) * (r + 26) * 0.7); ctx.stroke(); }
      // 听清的程度
      const clear = lerp(0.92, 0.14, crowd) + 0.5 * van * crowd, mx = 90, my = 640;
      txt('基站听清了多少', mx, my - 18, { size: 34, weight: 700, color: COL.dim });
      fillR({ x: mx, y: my, w: 520, h: 40 }, COL.line, 10); fillR({ x: mx, y: my, w: 520 * clear, h: 40 }, mix(HOT, MINT, clamp(clear * 1.3 - 0.15)), 10);
      // 应急通信车：多一口耳朵，一半的人改朝它喊
      if (k3 > 0) {
        ctx.save(); ctx.translate(VX, VY);
        fillR({ x: -110, y: -50, w: 220, h: 100 }, '#DCE7F5', 18); fillR({ x: 50, y: -34, w: 50, h: 40 }, '#27324A', 8);
        ctx.fillStyle = '#07080C'; ell(-60, 54, 26, 26); ell(60, 54, 26, 26);
        line(-70, -50, -70, -150, GREY, 7); for (const dx of [-16, 16]) fillR({ x: -70 + dx - 7, y: -176, w: 14, h: 36 }, SUN, 4);
        ctx.restore();
        pill('应急通信车', VX, VY + 124, { size: 34, weight: 800, bg: SUN, color: COL.bg, align: 'center', h: 58, rad: 12, alpha: E.out(S.B(3, 0.5, 1.4)) });
      }
      ctx.restore();
    };
  }

  // 标题画框里：格数是满的，圈却一直在转
  VIS.fullbars = (r, S, k) => {
    const s = r.h / 300, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    ctx.save(); ctx.globalAlpha *= k;
    bars(cx - 260 * s, cy + 40 * s, 3.2 * s);
    spinner(cx + 210 * s, cy - 10 * s, 60 * s, S.t, COL.hot);
    ctx.restore();
  };
})();
