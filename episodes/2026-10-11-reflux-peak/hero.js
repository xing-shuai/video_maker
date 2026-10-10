'use strict';
// 宝宝吐奶为什么越长大越凶（2026-10-09 那期的 60 秒重做版，只答这一个问题）—— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 dusk + 画风 cutout。
// 角色：胃口那道门 = 一个刚上岗的小门卫（戴帽子的圆塞子，塞在食管和胃之间）。
//   gate ：奶量一顿比一顿多，它越来越拦不住，四个月到顶
//   fade ：这么多宝宝都吐，什么样的不正常（四条）；其余的过了四个月反过来，门卫追上来了
// moment：半夜喂完奶，宝宝一口吐在你肩上还在哭（开场，第一秒就吐）；结尾回到同一个画面，他睡着了。cover：封面海报。
(() => {
  const CX = W / 2, MILK = '#FFF4DC', SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', FLESH = '#F28B82', CAVITY = '#3A1B48', GUARD = '#FFB347', CAP = '#4E7BE0', CAP_DK = '#2F55B0';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const sm = (a, b, x) => E.sm(clamp((x - a) / (b - a)));

  // ---------- 角色：小门卫 ----------
  function guard(x, y, r, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    if (o.arms) {                                            // 举起两只小胳膊
      ctx.strokeStyle = GUARD; ctx.lineWidth = r * 0.28; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.8, r * 0.15); ctx.lineTo(s * r * 1.38, -r * 0.05); ctx.lineTo(s * r * 1.3, -r * (0.45 + 0.35 * o.arms)); ctx.stroke(); }
    }
    ctx.fillStyle = GUARD; ell(0, 0, r, r);
    ctx.fillStyle = CAP; ctx.beginPath(); ctx.ellipse(0, -r * 0.6, r * 0.8, r * 0.52, 0, Math.PI, 0); ctx.closePath(); ctx.fill();      // 帽子
    fillR({ x: -r * 0.88, y: -r * 0.68, w: r * 1.76, h: r * 0.17 }, CAP_DK, r * 0.08);
    ctx.fillStyle = '#FFE08A'; ell(0, -r * 0.88, r * 0.11, r * 0.11);
    face(0, r * 0.14, r * 0.74, mood, { look: o.look, talk: o.talk, seed: 3 });
    ctx.restore();
  }
  // ---------- 宝宝的头 ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    if (o.dribble) { ctx.fillStyle = MILK; ell(R * 0.27, R * 0.6, R * 0.09 * o.dribble, R * 0.17 * o.dribble); }
    if (o.tears) for (const s of [-1, 1]) emote('sweat', s * R * 0.62, R * 0.22, o.tears, { size: R * 0.42, t: G.t + (s > 0 ? 0.5 : 0) });
    ctx.restore();
  }

  // ---------- 胃和食管的剖面，门卫塞在两者之间 ----------
  // 原点在“那道门”。o: k 缩放, ang 整体转过去多少（躺下）, lv 奶面在原点下方多少像素（世界坐标里永远是水平的）, bulge 胃被撑大,
  //    open 门卫松开 0..1, spurt 顺着食管倒回去多远 0..1, mood / gr 门卫的表情和个头, guardFx 额外画在门卫旁边的东西
  const bag = () => { ctx.beginPath(); ctx.moveTo(-62, 0); ctx.bezierCurveTo(-200, 40, -270, 190, -230, 330); ctx.bezierCurveTo(-190, 470, 60, 500, 190, 400); ctx.bezierCurveTo(300, 310, 290, 130, 180, 60); ctx.bezierCurveTo(130, 30, 80, 20, 62, 0); ctx.closePath(); };
  function tummy(ox, oy, o = {}) {
    const k = o.k ?? 0.85, ang = o.ang || 0, open = clamp(o.open || 0), spurt = clamp(o.spurt || 0), b = 1 + 0.06 * (o.bulge || 0);
    ctx.save(); ctx.translate(ox, oy); ctx.scale(k, k); ctx.rotate(ang);
    // 壁
    fillR({ x: -88, y: -330, w: 176, h: 345 }, FLESH, 30);
    ctx.save(); ctx.translate(0, 250); ctx.scale(1.1 * b, 1.1 * b); ctx.translate(0, -250); ctx.fillStyle = FLESH; bag(); ctx.fill(); ctx.restore();
    // 腔
    ctx.save(); ctx.globalAlpha *= 0.999; ctx.fillStyle = CAVITY; ctx.beginPath(); ctx.rect(-58, -330, 116, 345); ctx.fill();
    ctx.translate(0, 250); ctx.scale(b, b); ctx.translate(0, -250); bag(); ctx.fill(); ctx.restore();
    // 奶：先按胃腔裁剪，再把旋转退回去，奶面就是水平的
    ctx.save(); ctx.translate(0, 250); ctx.scale(b, b); ctx.translate(0, -250); bag(); ctx.clip(); ctx.translate(0, 250); ctx.scale(1 / b, 1 / b); ctx.translate(0, -250);
    ctx.rotate(-ang); ctx.fillStyle = MILK; ctx.globalAlpha *= 0.96; ctx.fillRect(-700, o.lv ?? 300, 1400, 1400); ctx.restore();
    // 倒回食管的那一股
    if (spurt > 0.01) { ctx.save(); ctx.globalAlpha *= 0.96; ctx.fillStyle = MILK; ctx.beginPath(); ctx.roundRect(-52, -spurt * 300, 104, spurt * 300 + 30, 40); ctx.fill(); ctx.restore(); }
    // 门卫：塞在门口；松开时歪到一边。脸始终是正的
    const gr = o.gr || 96;
    ctx.save(); ctx.translate(open * 78, -6 - open * 56); ctx.rotate(-ang);
    guard(0, 0, gr / k * 0.85, o.mood || 'happy', { tilt: open * 0.5, look: o.look, talk: o.talk, arms: o.arms });
    ctx.restore();
    ctx.restore();
  }
  // 把门卫旁边的东西（气泡、符号）放到世界坐标里：门口在 (ox, oy)
  const gateXY = (ox, oy, o) => { const k = o.k ?? 0.85, a = o.ang || 0, op = clamp(o.open || 0), lx = op * 78, ly = -6 - op * 56; return [ox + k * (lx * Math.cos(a) - ly * Math.sin(a)), oy + k * (lx * Math.sin(a) + ly * Math.cos(a))]; };

  // ---------- 两条曲线（都归一到 0..1） ----------
  // 吐奶：只有三个点是有出处的数字（4 个月约 2/3，7 个月 14%，10–14 个月不到 5%），其余是把它们连起来的示意
  const RP = [[0, 0.3], [1, 0.42], [2, 0.5], [3, 0.56], [4, 0.67], [5, 0.44], [6, 0.26], [7, 0.14], [9, 0.08], [11, 0.05], [12, 0.04]];
  const rawR = m => { m = clamp(m, 0, 12); for (let i = 1; i < RP.length; i++) if (m <= RP[i][0]) { const [a, b] = [RP[i - 1], RP[i]]; return lerp(a[1], b[1], (m - a[0]) / (b[0] - a[0])); } return 0.04; };
  const regurg = m => { let v = 0; for (let i = -4; i <= 4; i++) v += rawR(m + i * 0.11); return v / 9; };      // 抹平折角
  // 哭闹：2–3 周起增多，6–8 周到顶，约 12 周回落（形状是示意，没有纵轴数字）
  const crying = m => 0.12 + 0.8 * Math.exp(-Math.pow((m - 1.65) / 0.78, 2));
  function plot(r, mMax, fn, yMax, color, upTo, lw = 10) {
    if (upTo <= 0) return; ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= 80; i++) { const m = upTo * i / 80, x = r.x + r.w * m / mMax, y = r.y + r.h * (1 - fn(m) / yMax); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke(); ctx.restore();
  }
  const at = (r, mMax, fn, yMax, m) => [r.x + r.w * m / mMax, r.y + r.h * (1 - fn(m) / yMax)];
  function axis(r, mMax, ticks, a = 1) {
    fade(a, () => {
      line(r.x, r.y + r.h, r.x + r.w, r.y + r.h, COL.dim, 4);
      for (const [m, s] of ticks) { const x = r.x + r.w * m / mMax; line(x, r.y + r.h, x, r.y + r.h + 14, COL.dim, 4); txt(s, x, r.y + r.h + 56, { size: 32, weight: 700, color: COL.dim, align: 'center' }); }
    });
  }
  const dot = (x, y, c, k) => popAt(x, y, k, () => { ctx.fillStyle = COL.bg; ell(x, y, 22, 22); ctx.fillStyle = c; ell(x, y, 15, 15); });

  // ======================================================================================= gate：奶量越来越大，门卫拦不住
  HERO.gate = S => {
    const k0 = E.out(S.B(0, 0.7)), m1 = E.out(S.F(0, 0.5, 0.6)), m2 = E.io(S.B(1, 1.4, 0.2));
    const lie = E.io(S.B(2, 1.0, 0.25)), end = E.io(S.B(3, 0.8));
    // 满月：胃撑满，门卫松一下（一下就回去）；躺下以后又松，这次倒回去更多
    const o1 = sm(0, 0.35, S.F(1, 0.6, 1)) * (1 - sm(0.75, 1, S.F(1, 0.6, 2.2))), o2 = sm(0, 0.4, S.F(2, 0.55, 1)) * (1 - end);
    const open = Math.max(o1, o2), fill = lerp(lerp(0.22, 0.4, m1), 1, m2);
    const cfg = { k: lerp(0.85, 0.52, end), ang: -1.12 * lie * (1 - end), lv: lerp(lerp(440, 20, fill), -10, lie * (1 - end)), bulge: m2, open, spurt: Math.max(o1 * 0.55, o2 * 0.95),
      mood: end > 0.5 ? 'dizzy' : open > 0.3 ? 'scared' : m2 > 0.6 ? 'surprised' : 'happy', look: m2 > 0.3 && open < 0.3 ? [0, 0.8] : null, talk: S.F(0, 0.2, 0.2) > 0 && S.F(0, 0.2, 1.4) < 1 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 };
    const ox = CX + 40 * lie * (1 - end), oy = lerp(580, 450, end);
    fade(k0, () => {
      tummy(ox, oy, cfg);
      const [gx, gy] = gateXY(ox, oy, cfg);
      if (!S.cover) {
        bubble('我是*新来的*', gx + 20, gy - 84, { k: E.out(S.F(0, 0.2, 0.35)) * (1 - S.F(0, 0.75, 0.3)), side: 1 });
        emote('sweat', gx + 104, gy - 50, clamp(open * 3) * (1 - end), { size: 70 });
        emote('bang', gx - 110, gy - 70, clamp(o1 * 3), { size: 80 });
      }
      chip('胃口那道门', CX - 300, 560, COL.accent, E.out(S.B(0, 0.5, 0.5)) * (1 - S.B(1, 0.3)), 36);
      chip('整天躺着', CX + 250, 330, COL.accent, E.out(S.B(2, 0.5, 0.2)) * (1 - end), 40);
    });
    // 下半：每顿的奶量
    fade(E.out(S.F(0, 0.45, 0.5)) * (1 - end), () => {
      const big = m2 > 0.5, y = 1175;
      // 一只奶瓶，奶面跟着涨
      const bx = 250, bw = 150, bh = 250, by = y - bh / 2, lvl = lerp(0.2, 0.5, m2);
      fillR({ x: bx - 34, y: by - 62, w: 68, h: 40 }, COL.sun, 14); fillR({ x: bx - bw / 2 - 6, y: by - 26, w: bw + 12, h: 34 }, COL.accent, 10);
      ctx.save(); ctx.globalAlpha *= 0.5; fillR({ x: bx - bw / 2, y: by, w: bw, h: bh }, COL.ink, 26); ctx.restore();
      ctx.save(); rr({ x: bx - bw / 2, y: by, w: bw, h: bh }, 26); ctx.clip(); ctx.fillStyle = MILK; ctx.fillRect(bx - bw / 2, by + bh * (1 - lvl), bw, bh); ctx.restore();
      for (let i = 1; i < 5; i++) line(bx + bw / 2 - 34, by + bh * i / 5, bx + bw / 2 - 8, by + bh * i / 5, COL.bg, 4, 0.7);
      txt(big ? '90–120' : '30–60', 640, y + 30, { size: 150, weight: 900, fam: F.disp, color: big ? COL.hot : COL.ink, align: 'center', alpha: m1 });
      txt('毫升 / 顿', 640, y + 104, { size: 42, weight: 700, color: COL.dim, align: 'center' });
      chip(big ? '满月' : '第 1 周', 860, y - 130, big ? COL.hot : COL.accent, 1, 40);
    });
    // 收尾：一路往上，四个月到顶
    fade(end, () => {
      const xs = [300, 540, 780];
      xs.forEach((x, i) => popAt(x, 830, S.F(3, 0.55, 0.35) > 0 ? S.B(3, 0.4, S.cues[3].dur * 0.55 + i * 0.16) : 0, () => baby(x, 830, 78, i < 2 ? 'sad' : 'happy', { dribble: i < 2 ? 1 : 0, seed: i })));
      const r = { x: 150, y: 1000, w: 780, h: 220 };
      axis(r, 4, [[0, '出生'], [2, '2 个月'], [4, '4 个月']]);
      plot(r, 4, regurg, 0.75, COL.sun, 4 * E.io(S.B(3, 1.5, 0.3)));
      const [px, py] = at(r, 4, regurg, 0.75, 4);
      dot(px, py, COL.hot, S.B(3, 0.35, 1.75));
      popAt(px - 120, py - 4, S.B(3, 0.4, 1.9), () => chip('约 2/3', px - 150, py - 6, COL.hot, 1, 44));
      txt('天天吐奶的宝宝', r.x, r.y + 6, { size: 32, weight: 700, color: COL.dim });
    });
  };

  // ======================================================================================= fade：什么样的不正常；其余的什么时候到头
  // 0 这么多都吐，什么样的不正常？  1 四条  2 转给一起带娃的人  3 过了四个月反过来  4 七个月、一岁
  HERO.fade = S => {
    const k0 = E.out(S.B(0, 0.6)), ask = E.out(S.F(0, 0.45, 0.4)), flag = E.io(S.B(1, 0.5)) * (1 - E.io(S.B(3, 0.5)));
    const rec = E.out(S.B(3, 0.6)), d1 = E.io(S.F(3, 0.3, 2.2)), d2 = E.io(S.F(4, 0.45, 1.4)), twenty = E.out(S.F(4, 0.5, 0.5));
    const strong = Math.max(d1 * 0.6, d2), gx = CX, gy = 440, gr = lerp(72, 98, strong);
    // 上面：三个宝宝里两个在吐（接着上一场），问号落在他们身上；讲到“反过来”时换成门卫
    fade(k0 * (1 - Math.max(flag, rec)), () => {
      [300, 540, 780].forEach((x, i) => baby(x, 520, 100, i < 2 ? 'sad' : 'happy', { dribble: i < 2 ? 1 : 0, seed: i }));
      if (!S.cover) emote('what', CX, 830, ask, { size: 260 });
      chip('三个里两个天天吐', CX, 1090, COL.hot, 1 - ask * 0.6, 44);
    });
    // 哪些情况不能等
    fade(flag, () => {
      const rows = ['不长体重', '喷着吐', '吐出黄绿色或带血', '不肯吃奶'];
      rows.forEach((s, i) => {
        const y = 420 + i * 150, kk = S.F(1, 0.02 + i * 0.17, 0.35);
        popAt(CX, y, kk, () => { fillR({ x: 150, y: y - 60, w: 780, h: 120 }, COL.panel, 34); ctx.fillStyle = COL.hot; ell(230, y, 38, 38); txt('!', 230, y + 20, { size: 56, weight: 900, fam: F.disp, color: COL.on, align: 'center' }); txt(s, 296, y + 18, { size: 52, weight: 800, color: COL.ink }); });
      });
      popAt(CX, 1100, S.F(1, 0.74, 0.4), () => chip('别等，去看医生', CX, 1100, COL.hot, 1, 56));
    });
    // 其余的：门卫追上来了，曲线从四个月一路往下
    fade(rec, () => {
      guard(gx, gy, gr, d2 > 0.6 ? 'smug' : 'happy', { arms: strong });
      if (!S.cover) {
        emote('spark', gx - gr - 110, gy - gr * 0.5, S.F(3, 0.3, 0.4), { size: 70 });
        bubble('*追上*了', gx + gr + 60, gy - gr * 0.2, { k: E.out(S.F(3, 0.35, 0.35)) * (1 - S.B(4, 0.3)), side: 1, size: 46 });
      }
      const r = { x: 130, y: 830, w: 820, h: 320 };
      axis(r, 12, [[0, '出生'], [4, '4 个月'], [7, '7 个月'], [12, '1 岁']]);
      plot(r, 12, regurg, 0.75, COL.sun, lerp(lerp(4, 7, d1), 12, d2));
      const p4 = at(r, 12, regurg, 0.75, 4), p7 = at(r, 12, regurg, 0.75, 7), p12 = at(r, 12, regurg, 0.75, 12);
      dot(p4[0], p4[1], COL.hot, 1); chip('约 2/3', p4[0], p4[1] - 60, COL.hot, rec, 36);
      dot(p7[0], p7[1], COL.sun, S.F(4, 0.1, 0.35)); popAt(p7[0], p7[1] - 62, S.F(4, 0.12, 0.4), () => chip('14%', p7[0] + 30, p7[1] - 62, COL.sun, 1, 44));
      dot(p12[0], p12[1], COL.mint, S.F(4, 0.62, 0.35)); popAt(p12[0], p12[1] - 62, S.F(4, 0.64, 0.4), () => chip('不到 5%', p12[0] - 70, p12[1] - 62, COL.mint, 1, 44));
      txt('天天吐奶的宝宝', r.x + r.w, r.y + 30, { size: 32, weight: 700, color: COL.dim, align: 'right' });
      // 二十个里不到一个
      fade(twenty, () => { for (let i = 0; i < 20; i++) { const x = 252 + (i % 10) * 64, y = 630 + Math.floor(i / 10) * 66, on = i === 13; ctx.save(); ctx.globalAlpha *= on ? 1 : 0.5; ctx.fillStyle = on ? COL.hot : COL.dim; ell(x, y, on ? 22 : 18, on ? 22 : 18); ctx.restore(); } });
    });
  };

  // ======================================================================================= moment：半夜喂完奶，他又吐你一肩膀
  // 开场（S.moment === 'open'）：第 1 秒一口奶吐出来，然后哭；你的手伸上来拍。结尾（'close'）：同一个画面，他睡着了。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, spit = close ? 1 : E.out(clamp((u - 0.45) / 0.35)), cry = close ? 0 : clamp((u - 0.9) / 0.3), reach = close ? 1 : E.out(clamp((u - 1.2) / 0.7));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 夜里的房间：窗和月亮，一盏小夜灯
    const win = { x: 640, y: 290, w: 330, h: 380 };
    fillR(win, '#16224A', 22); ctx.fillStyle = '#FFE9A8'; ell(win.x + 215, win.y + 120, 52, 52); ctx.fillStyle = '#16224A'; ell(win.x + 240, win.y + 104, 46, 46);
    for (let i = 0; i < 7; i++) { ctx.save(); ctx.globalAlpha *= 0.4 + 0.5 * Math.abs(Math.sin(S.t * 1.3 + i * 2.1)); ctx.fillStyle = '#FFFFFF'; ell(win.x + 40 + h1(i * 3.1) * 250, win.y + 40 + h1(i * 7.7) * 290, 4, 4); ctx.restore(); }
    strokeR(win, COL.faint, 10, 22); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, COL.faint, 6);
    const gl = ctx.createRadialGradient(190, 430, 10, 190, 430, 300); gl.addColorStop(0, 'rgba(255,214,107,0.5)'); gl.addColorStop(1, 'rgba(255,214,107,0)'); ctx.fillStyle = gl; ctx.fillRect(0, 240, 560, 520);
    ctx.fillStyle = COL.sun; ell(190, 430, 42, 42); fillR({ x: 168, y: 470, w: 44, h: 60 }, COL.faint, 8);
    // 你的肩膀（画面左下）和搭在上面的口水巾
    ctx.fillStyle = '#5B8DEF'; ctx.beginPath(); ctx.ellipse(250, 1420, 470, 330, -0.12, 0, 7); ctx.fill();
    ctx.fillStyle = '#F4F1FF'; ctx.beginPath(); ctx.roundRect(120, 1090, 330, 250, 40); ctx.fill();
    // 宝宝：裹着小被子，趴在你肩上
    const bob = Math.sin(S.t * (close ? 1.2 : 2.4)) * (close ? 5 : 3 + 8 * cry), hx = 540, hy = 750 + bob;
    ctx.save(); ctx.translate(690, 1130 + bob * 0.5); ctx.rotate(-0.42); ctx.fillStyle = '#FFC9B8'; ctx.beginPath(); ctx.roundRect(-170, -260, 340, 620, 150); ctx.fill(); ctx.restore();
    baby(hx, hy, 232, close ? 'sleepy' : cry > 0.5 ? 'sad' : spit > 0.2 ? 'surprised' : 'neutral', { tilt: -0.16, talk: cry > 0.5 ? 0.55 + 0.45 * Math.sin(S.t * 10) : 0, dribble: spit, tears: cry, look: close ? null : [-0.5, 0.5] });
    // 那一口奶：从嘴角落到口水巾上
    if (!close && spit > 0.01 && spit < 1) { const f = spit; ctx.fillStyle = MILK; ell(lerp(hx + 30, 330, f), lerp(hy + 150, 1150, f * f), 26, 34); }
    fade(spit, () => { ctx.fillStyle = MILK; ctx.beginPath(); ctx.ellipse(300, 1180, 86 * spit, 44 * spit, -0.15, 0, 7); ctx.fill(); ell(385, 1150, 20 * spit, 14 * spit); });
    if (close) emote('zzz', hx + 250, hy - 240, 1, { size: 110, color: COL.ink });
    else { emote('bang', hx - 290, hy - 230, clamp((u - 0.5) * 4) * (1 - cry), { size: 120 }); emote('anger', hx + 262, hy - 250, cry, { size: 80 }); }
    // 你的手：从下面伸上来拍他的背
    if (reach > 0.01) {
      const pat = close ? 0 : Math.abs(Math.sin(S.t * 5.5)) * 26;
      ctx.save(); ctx.translate(820, 1420 + (1 - reach) * 520 - pat); ctx.rotate(-0.3);
      fillR({ x: -84, y: -60, w: 168, h: 520 }, '#5B8DEF', 30);
      fit({ x: -170, y: -500, w: 340, h: 510 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#5B8DEF' }), 'bottom');
      ctx.restore();
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一个正吐着奶、一脸懵的宝宝。主体画在 S.box 里（竖版在标题下面，横版在右半边）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#7CF0C4', '#0B7A63', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    // 围兜
    ctx.fillStyle = '#FFF4DC'; ctx.beginPath(); ctx.ellipse(-30, 330, 300, 190, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#FF8FA3'; ctx.beginPath(); ctx.ellipse(-30, 330, 300, 190, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.lineTo(-30, 250); ctx.closePath(); ctx.fill();
    baby(-30, 20, 300, 'surprised', { tilt: -0.06, look: [0.6, -0.5] });
    // 喷出来的一道奶
    ctx.fillStyle = MILK; for (let i = 0; i <= 18; i++) { const u = i / 18, x = (1 - u) * (1 - u) * -18 + 2 * u * (1 - u) * 300 + u * u * 400, y = (1 - u) * (1 - u) * 172 + 2 * u * (1 - u) * 240 + u * u * -30, r = lerp(42, 18, u); ell(x, y, r, r); }      // 一股越来越细的奶
    ctx.fillStyle = MILK; for (const [x, y, r] of [[430, -130, 46], [370, -220, 30], [455, -250, 24], [330, -300, 18]]) ell(x, y, r, r * 1.15);
    emote('bang', -330, -270, 1, { size: 150, color: '#FFE23D' });
    ctx.restore();
  };

  // ---------- 片尾三格回顾用不到的小动画留空；模板用图标 ----------
})();
