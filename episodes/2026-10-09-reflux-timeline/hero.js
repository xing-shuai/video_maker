'use strict';
// 宝宝吐奶的时间线（「宝宝为什么总吐奶」的续集）—— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 dusk + 画风 cutout。
// 角色：胃口那道门 = 一个刚上岗的小门卫（戴帽子的圆塞子，塞在食管和胃之间）。
//   gate ：奶量一顿比一顿多，它越来越拦不住，四个月到顶
//   clash：两个月闹得最凶，不全怪它——哭闹的曲线和吐奶的曲线只是在两个月撞上了
//   fade ：四个月以后它追上来了；好转的迹象；哪些情况不能等
// moment：半夜喂完奶，宝宝一口吐在你肩上还在哭（开场）；结尾回到同一个画面，他睡着了。cover：封面海报。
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
    const k0 = E.out(S.B(0, 0.7)), ph = E.out(S.B(1, 0.45)) * (1 - S.F(1, 0.52, 0.45)), m1 = E.out(S.F(1, 0.55, 0.6)), m2 = E.io(S.B(2, 1.4, 0.2));
    const lie = E.io(S.B(3, 1.0, 0.25)), end = E.io(S.B(4, 0.8));
    // 满月：胃撑满，门卫松一下（一下就回去）；躺下以后又松，这次倒回去更多
    const o1 = sm(0, 0.35, S.F(2, 0.6, 1)) * (1 - sm(0.75, 1, S.F(2, 0.6, 2.2))), o2 = sm(0, 0.4, S.F(3, 0.55, 1)) * (1 - end);
    const open = Math.max(o1, o2), fill = lerp(lerp(0.22, 0.4, m1), 1, m2);
    const cfg = { k: lerp(0.85, 0.52, end), ang: -1.12 * lie * (1 - end), lv: lerp(lerp(440, 20, fill), -10, lie * (1 - end)), bulge: m2, open, spurt: Math.max(o1 * 0.55, o2 * 0.95),
      mood: end > 0.5 ? 'dizzy' : open > 0.3 ? 'scared' : m2 > 0.6 ? 'surprised' : 'happy', look: m2 > 0.3 && open < 0.3 ? [0, 0.8] : null, talk: S.F(0, 0.5, 0.2) > 0 && S.F(0, 0.5, 1.6) < 1 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 };
    const ox = CX + 40 * lie * (1 - end), oy = lerp(580, 450, end);
    fade(k0 * (1 - ph), () => {
      tummy(ox, oy, cfg);
      const [gx, gy] = gateXY(ox, oy, cfg);
      if (!S.cover) {
        bubble('我是*新来的*', gx + 20, gy - 84, { k: E.out(S.F(0, 0.5, 0.35)) * (1 - S.F(0, 0.5, 0.4) * (S.F(0, 0.5, 2.2) >= 1 ? 1 : 0)) * (1 - S.B(1, 0.3)), side: 1 });
        emote('sweat', gx + 104, gy - 50, clamp(open * 3) * (1 - end), { size: 70 });
        emote('bang', gx - 110, gy - 70, clamp(o1 * 3), { size: 80 });
      }
      chip('胃口那道门', CX - 300, 560, COL.accent, E.out(S.B(0, 0.5, 0.9)) * (1 - S.B(1, 0.3)), 36);
      chip('整天躺着', CX + 250, 330, COL.accent, E.out(S.B(3, 0.5, 0.2)) * (1 - end), 40);
    });
    // 实拍：喂奶
    fade(ph, () => {
      const r = { x: 110, y: 300, w: 860, h: 574 };
      img('feeding', r, { fit: 'cover', rad: 28, zoom: 1.04 + 0.05 * S.B(1, 4), focus: [0.45, 0.4] }); credit('feeding', r.x + r.w - 12, r.y + r.h - 12, { size: 16 });
      chip('喂奶 · 实拍', CX, 940, COL.sun, 1, 44);
    });
    // 下半：每顿的奶量
    fade(E.out(S.B(1, 0.5, 0.5)) * (1 - end), () => {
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
      xs.forEach((x, i) => popAt(x, 830, S.F(4, 0.55, 0.35) > 0 ? S.B(4, 0.4, S.cues[4].dur * 0.55 + i * 0.16) : 0, () => baby(x, 830, 78, i < 2 ? 'sad' : 'happy', { dribble: i < 2 ? 1 : 0, seed: i })));
      const r = { x: 150, y: 1000, w: 780, h: 220 };
      axis(r, 4, [[0, '出生'], [2, '2 个月'], [4, '4 个月']]);
      plot(r, 4, regurg, 0.75, COL.sun, 4 * E.io(S.B(4, 1.5, 0.3)));
      const [px, py] = at(r, 4, regurg, 0.75, 4);
      dot(px, py, COL.hot, S.B(4, 0.35, 1.75));
      popAt(px - 120, py - 4, S.B(4, 0.4, 1.9), () => chip('约 2/3', px - 150, py - 6, COL.hot, 1, 44));
      txt('天天吐奶的宝宝', r.x, r.y + 6, { size: 32, weight: 700, color: COL.dim });
    });
  };

  // ======================================================================================= clash：两个月为什么闹
  HERO.clash = S => {
    const k0 = E.out(S.B(0, 0.6)), tw = E.out(S.B(1, 0.4)), c1 = E.io(S.B(1, 1.6, 0.9)), c2 = E.io(S.B(2, 1.8, 0.3)), q = E.out(S.B(3, 0.5));
    const gx = 280, gy = 430, bx = 790, by = 430;
    fade(k0, () => {
      // 上面：宝宝在哭，手指着门卫
      baby(bx, by, 96, 'sad', { talk: 0.5 + 0.5 * Math.sin(S.t * 9), tears: 1 });
      guard(gx, gy, 84, tw > 0.5 ? (q > 0.5 ? 'smug' : 'angry') : 'scared', { look: [0.8, 0] });
      const blame = E.out(S.F(0, 0.5, 0.5));
      fade(blame, () => {
        arrow(bx - 140, by + 10, gx + 130, gy + 10, COL.hot, 9, 1, 26);
        if (tw > 0.01) { ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 14; ctx.lineCap = 'round'; const mx = (bx + gx) / 2 - 5, d = 44 * pop(tw); ctx.beginPath(); ctx.moveTo(mx - d, by + 10 - d); ctx.lineTo(mx + d, by + 10 + d); ctx.moveTo(mx + d, by + 10 - d); ctx.lineTo(mx - d, by + 10 + d); ctx.stroke(); ctx.restore(); }
      });
      if (!S.cover) {
        emote('sweat', gx + 110, gy - 50, blame * (1 - tw), { size: 70 });
        bubble('*冤枉*啊', gx + 10, gy - 100, { k: tw * (1 - S.B(1, 0.4, 2.6)), side: 1, size: 46 });
        emote('what', bx - 120, by - 90, q, { size: 86 });
      }
    });
    // 下面：两条线
    const r = { x: 130, y: 720, w: 820, h: 440 };
    const bandX = r.x + r.w * 2 / 6, ask = E.out(S.B(0, 0.5, 0.5)) * (1 - tw);
    fade(k0, () => axis(r, 6, [[0, '出生'], [2, '2 个月'], [4, '4 个月'], [6, '6 个月']]));
    fade(ask, () => {                                        // 先把问题摆在两个月上：这里为什么最闹？
      ctx.save(); ctx.globalAlpha *= 0.16 + 0.08 * Math.sin(S.t * 4); fillR({ x: bandX - 62, y: r.y - 40, w: 124, h: r.h + 40 }, COL.ink, 24); ctx.restore();
      chip('最闹的时候', bandX + 40, r.y - 90, COL.hot, 1, 42);
      if (!S.cover) emote('what', bandX, r.y + r.h * 0.5, 1, { size: 190 });
    });
    fade(tw, () => {
      // 两个月那一条：撞上了
      const hit = E.out(S.F(2, 0.25, 0.6));
      fade(hit * (0.75 + 0.25 * Math.sin(S.t * 5) * q), () => { ctx.save(); ctx.globalAlpha *= 0.22; fillR({ x: bandX - 62, y: r.y - 40, w: 124, h: r.h + 40 }, COL.ink, 24); ctx.restore(); });
      plot(r, 6, crying, 1, COL.hot, 6 * c1);
      plot(r, 6, regurg, 1, COL.sun, 6 * c2);
      const [cx1, cy1] = at(r, 6, crying, 1, 1.65), [cx2, cy2] = at(r, 6, regurg, 1, 4);
      popAt(cx1, cy1 - 78, S.B(1, 0.4, 1.9), () => chip('哭闹 · 6–8 周到顶', cx1 + 60, cy1 - 78, COL.hot, 1, 36));
      popAt(cx2, cy2 - 70, S.B(2, 0.4, 1.6), () => chip('吐奶 · 4 个月到顶', cx2 + 20, cy2 - 70, COL.sun, 1, 36));
      dot(cx1, cy1, COL.hot, S.B(1, 0.35, 1.8)); dot(cx2, cy2, COL.sun, S.B(2, 0.35, 1.5));
      popAt(bandX, r.y + r.h + 130, hit, () => chip('撞在一起', bandX, r.y + r.h + 130, COL.ink, 1, 42, COL.bg));
      txt('曲线形状为示意', r.x + r.w, r.y + r.h + 136, { size: 26, color: COL.dim, align: 'right' });
    });
  };

  // ======================================================================================= fade：多久能好
  HERO.fade = S => {
    const k0 = E.out(S.B(0, 0.6)), d1 = E.io(S.B(0, 2.4, 0.3)), d2 = E.io(S.B(1, 1.6, 0.1)), sg = S.B(2, 0.4), flag = E.io(S.B(3, 0.6));
    const strong = Math.max(d1 * 0.6, d2), gx = CX, gy = 440, gr = lerp(72, 98, strong);
    fade(k0, () => {
      guard(gx, gy, gr, flag > 0.5 ? 'surprised' : d2 > 0.6 ? 'smug' : 'happy', { arms: strong, look: flag > 0.5 ? [0, 0.8] : null });
      if (!S.cover) {
        emote('spark', gx - gr - 110, gy - gr * 0.5, S.F(0, 0.3, 0.4) * (1 - flag), { size: 70 });
        bubble('*追上*了', gx + gr + 60, gy - gr * 0.2, { k: E.out(S.F(0, 0.3, 0.35)) * (1 - S.B(1, 0.3)), side: 1, size: 46 });
      }
    });
    const r = { x: 130, y: 830, w: 820, h: 320 };
    fade(k0 * (1 - flag * 0.92), () => {
      axis(r, 12, [[0, '出生'], [4, '4 个月'], [7, '7 个月'], [12, '1 岁']]);
      plot(r, 12, regurg, 0.75, COL.sun, lerp(lerp(4, 7, d1), 12, d2));
      const p4 = at(r, 12, regurg, 0.75, 4), p7 = at(r, 12, regurg, 0.75, 7), p12 = at(r, 12, regurg, 0.75, 12);
      dot(p4[0], p4[1], COL.hot, 1); chip('约 2/3', p4[0], p4[1] - 60, COL.hot, k0, 36);
      dot(p7[0], p7[1], COL.sun, S.B(0, 0.35, 2.5)); popAt(p7[0], p7[1] - 62, S.B(0, 0.4, 2.6), () => chip('14%', p7[0] + 30, p7[1] - 62, COL.sun, 1, 44));
      dot(p12[0], p12[1], COL.mint, S.B(1, 0.35, 1.5)); popAt(p12[0], p12[1] - 62, S.B(1, 0.4, 1.6), () => chip('不到 5%', p12[0] - 70, p12[1] - 62, COL.mint, 1, 44));
      txt('天天吐奶的宝宝', r.x + r.w, r.y + 30, { size: 32, weight: 700, color: COL.dim, align: 'right' });
      // 好转看得见的三样：小图标 + 两三个字
      const icons = [
        (x, y) => { ctx.fillStyle = MILK; for (const [dx, a] of [[-34, 0.3], [0, 0.3], [34, 1]]) { ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(x + dx, y - 26); ctx.quadraticCurveTo(x + dx + 18, y + 6, x + dx, y + 22); ctx.quadraticCurveTo(x + dx - 18, y + 6, x + dx, y - 26); ctx.fill(); ctx.restore(); } },
        (x, y) => { ctx.fillStyle = SKIN; ell(x, y - 22, 20, 20); ctx.fillStyle = COL.blue; ctx.beginPath(); ctx.roundRect(x - 22, y, 44, 40, 14); ctx.fill(); ctx.strokeStyle = COL.blue; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 10, y + 34); ctx.lineTo(x + 44, y + 34); ctx.stroke(); },
        (x, y) => { ctx.fillStyle = COL.sun; ctx.beginPath(); ctx.ellipse(x - 6, y + 4, 36, 30, 0, 0, Math.PI); ctx.closePath(); ctx.fill(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + 14, y - 6); ctx.lineTo(x + 44, y - 36); ctx.stroke(); },
      ];
      ['吐得更少', '会坐了', '吃辅食了'].forEach((s, i) => {
        const x = 230 + i * 310, y = 640, kk = S.F(2, 0.25 + i * 0.22, 0.4);
        popAt(x, y, kk * (sg > 0 ? 1 : 0), () => { ctx.fillStyle = COL.panel; ell(x, y, 62, 62); icons[i](x, y); chip(s, x, y + 100, null, 1, 34); });
      });
      // 二十个里不到一个
      fade(E.out(S.B(1, 0.5, 0.3)) * (1 - sg), () => { for (let i = 0; i < 20; i++) { const x = 252 + (i % 10) * 64, y = 630 + Math.floor(i / 10) * 66, on = i === 13 && d2 < 0.999 ? 1 : i === 13 ? 1 : 0; ctx.save(); ctx.globalAlpha *= on ? 1 : 0.5; ctx.fillStyle = on ? COL.hot : COL.dim; ell(x, y, on ? 22 : 18, on ? 22 : 18); ctx.restore(); } });
    });
    // 哪些情况不能等
    fade(flag, () => {
      const rows = ['不长体重', '喷着吐', '吐出黄绿色或带血', '不肯吃奶'];
      rows.forEach((s, i) => {
        const y = 670 + i * 126, kk = S.F(3, 0.04 + i * 0.16, 0.35);
        popAt(CX, y, kk, () => { fillR({ x: 170, y: y - 52, w: 740, h: 104 }, COL.panel, 30); ctx.fillStyle = COL.hot; ell(240, y, 34, 34); txt('!', 240, y + 18, { size: 50, weight: 900, fam: F.disp, color: COL.on, align: 'center' }); txt(s, 300, y + 16, { size: 46, weight: 800, color: COL.ink }); });
      });
      popAt(CX, 1210, S.F(3, 0.72, 0.4), () => chip('别等了，去看医生', CX, 1210, COL.hot, 1, 48));
    });
  };

  // ======================================================================================= moment：半夜喂完奶，他又吐你一肩膀
  // 开场（S.moment === 'open'）：第 1 秒一口奶吐出来，然后哭；你的手伸上来拍。结尾（'close'）：同一个画面，他睡着了。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, spit = close ? 1 : E.out(clamp((u - 0.85) / 0.35)), cry = close ? 0 : clamp((u - 1.25) / 0.3), reach = close ? 1 : E.out(clamp((u - 1.5) / 0.7));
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
    const bob = Math.sin(S.t * (close ? 1.2 : 2.4)) * (close ? 5 : 3 + 8 * cry), hx = 560, hy = 770 + bob;
    ctx.save(); ctx.translate(690, 1130 + bob * 0.5); ctx.rotate(-0.42); ctx.fillStyle = '#FFC9B8'; ctx.beginPath(); ctx.roundRect(-170, -260, 340, 620, 150); ctx.fill(); ctx.restore();
    baby(hx, hy, 190, close ? 'sleepy' : cry > 0.5 ? 'sad' : spit > 0.2 ? 'surprised' : 'neutral', { tilt: -0.16, talk: cry > 0.5 ? 0.55 + 0.45 * Math.sin(S.t * 10) : 0, dribble: spit, tears: cry, look: close ? null : [-0.5, 0.5] });
    // 那一口奶：从嘴角落到口水巾上
    if (!close && spit > 0.01 && spit < 1) { const f = spit; ctx.fillStyle = MILK; ell(lerp(hx + 20, 330, f), lerp(hy + 120, 1150, f * f), 26, 34); }
    fade(spit, () => { ctx.fillStyle = MILK; ctx.beginPath(); ctx.ellipse(300, 1180, 86 * spit, 44 * spit, -0.15, 0, 7); ctx.fill(); ell(385, 1150, 20 * spit, 14 * spit); });
    if (close) emote('zzz', hx + 210, hy - 200, 1, { size: 110, color: COL.ink });
    else { emote('bang', hx - 250, hy - 190, clamp((u - 0.9) * 4) * (1 - cry), { size: 120 }); emote('anger', hx + 215, hy - 210, cry, { size: 80 }); }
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
    posterBg('#63D2FF', '#1B49B5', { x: cx, y: cy });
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
