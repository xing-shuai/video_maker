'use strict';
// 红绿灯是怎么联网的 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 lineart + 画风 lineart（黑色钢笔线、方框带斜线阴影、橙色强调）。
// 结构：先讲错的再推翻（rewind）。开场把“红绿灯是个定好时的闹钟”当真演一遍，主场景第一句喊“停，倒回去看”。
// 比方：红绿灯像公交车——路边的信号机柜是司机，光纤是对讲机，交警指挥中心是调度室。
//   inside：实拍（路面上切开又补上的线圈印子）→ 剖面：线圈在路面下，车压上去数一辆；杆上的摄像头也在数 →
//           实拍（路边的信号机柜）→ 线连到柜子、柜子连到灯：它就是司机 → 柜子里一根光纤通到指挥中心（反转）
//   center：俯视的一条路、三个路口，光纤连到调度室 → 车多的路口多给几秒绿灯 → 错开几秒变绿：绿波（下半是时空图）→ 光纤断了，照存好的时间接着跳
// moment：第一视角，骑电动车停在停止线前，灯下的数字一秒一秒往下跳，路口有车横着开过（开场）；结尾同一个画面，灯绿了，灯杆脚下一根橙色光纤通向远处。
// 图形都按进度一笔一笔画出来（pl / pbox）。主角“小红”是灯头上的红灯，脸画在红灯上。
(() => {
  const CX = W / 2;
  const RED = () => COL.hot, GRN = () => COL.mint, ACC = () => COL.accent, INK = () => COL.ink;
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const chip = (s, x, y, o = {}) => pill(s, x, y, { size: o.size || 36, weight: 800, bg: o.bg || COL.panel, color: COL.ink, align: o.align || 'center', h: (o.size || 36) * 1.9, padX: (o.size || 36) * 0.6, alpha: o.alpha });
  const ramp = (t, a, d) => clamp((t - a) / d);

  // ---------- 一笔一笔画：折线画到 p，方框四条边依次画，画完再落斜线阴影 ----------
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
    return L;
  }
  const ring = (x, y, rx, ry = rx, n = 40, a0 = -Math.PI / 2) => Array.from({ length: n + 1 }, (_, i) => [x + Math.cos(a0 + i / n * Math.PI * 2) * rx, y + Math.sin(a0 + i / n * Math.PI * 2) * ry]);
  function pbox(r, p, o = {}) {
    if (p <= 0.001) return;
    if (o.shade !== false && p > 0.85) hatchShadow(r, o.d || 10, clamp((p - 0.85) / 0.15));
    if (o.fill !== false) noArt(() => fillR(r, o.fill || COL.panel, 0, clamp(p * 3)));
    const e = [[[r.x, r.y], [r.x + r.w, r.y]], [[r.x + r.w, r.y], [r.x + r.w, r.y + r.h]], [[r.x + r.w, r.y + r.h], [r.x, r.y + r.h]], [[r.x, r.y + r.h], [r.x, r.y]]];
    e.forEach((s, i) => pl(s, clamp(p * 4 - i), o.color, o.lw || 5));
  }
  // 一个实心的灯（画风不要把它变成空心）
  const disc = (x, y, r, c, a = 1) => noArt(() => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; ell(x, y, r, r); ctx.restore(); });

  // ---------- 红绿灯头：竖着三盏，s 缩放（s = 1 时 150×420，灯半径 60）。state: 'red' | 'green'；o.n 倒计时数字；o.face 小红的表情 ----------
  function lamp(x, y, s, state, o = {}) {
    const p = o.p ?? 1, w = 150 * s, h = 420 * s, r = 56 * s;
    pbox({ x: x - w / 2, y, w, h }, p, { lw: 6, d: 12 });
    const cy = [y + 72 * s, y + 210 * s, y + 348 * s];
    cy.forEach((yy, i) => {
      const lit = (state === 'red' && i === 0) || (state === 'green' && i === 2);
      const k = clamp(p * 3 - 1 - i * 0.3);
      if (lit && k > 0.3) { disc(x, yy, r, i === 0 ? RED() : GRN(), k); noArt(() => { ctx.save(); ctx.globalAlpha *= 0.18 * k; ctx.fillStyle = i === 0 ? RED() : GRN(); ell(x, yy, r * 1.6, r * 1.6); ctx.restore(); }); }
      pl(ring(x, yy, r), k, COL.ink, 5);
    });
    if (o.face && p > 0.8) {
      const fy = state === 'green' ? cy[2] : cy[0];
      face(x, fy + 4 * s, Math.max(50, r * 0.95), o.face, { look: o.look || [0, 0], seed: 3, ink: '#262626', alpha: clamp((p - 0.8) * 5) });
    }
    if (o.n != null && p > 0.6) {
      const bx = x - w / 2 - 20 * s - 130 * s, br = { x: bx, y: y + 20 * s, w: 130 * s, h: 110 * s };
      pbox(br, clamp((p - 0.6) * 2.5), { lw: 5, d: 8 });
      txt(String(o.n).padStart(2, '0'), bx + 65 * s, y + 77 * s, { size: 78 * s, weight: 900, color: state === 'green' ? GRN() : RED(), align: 'center', base: 'middle', fam: F.mono, alpha: clamp((p - 0.7) * 4) });
    }
    return { cy, w, h };
  }
  // 侧面的一辆小车（轮廓）。x 是车头的位置，y 是地面
  function carSide(x, y, s = 1, p = 1) {
    const b = [[x, y - 18 * s], [x - 10 * s, y - 50 * s], [x - 60 * s, y - 56 * s], [x - 90 * s, y - 92 * s], [x - 170 * s, y - 92 * s], [x - 200 * s, y - 56 * s], [x - 230 * s, y - 52 * s], [x - 232 * s, y - 18 * s], [x, y - 18 * s]];
    noArt(() => { ctx.save(); ctx.globalAlpha *= clamp(p * 3); ctx.fillStyle = COL.panel; ctx.beginPath(); b.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.fill(); ctx.restore(); });
    pl(b, p, COL.ink, 5);
    pl([[x - 85 * s, y - 86 * s], [x - 95 * s, y - 58 * s]], p, COL.ink, 4);
    for (const wx of [x - 50 * s, x - 180 * s]) { noArt(() => { ctx.fillStyle = COL.panel; ell(wx, y - 16 * s, 22 * s, 22 * s); }); pl(ring(wx, y - 16 * s, 22 * s), p, COL.ink, 5); }
  }
  // 路边的信号机柜（画的）
  function cabinet(r, p, o = {}) {
    pbox(r, p, { lw: 6, d: 12 });
    const k = clamp(p * 2 - 1);
    pl([[r.x + r.w * 0.5, r.y + 14], [r.x + r.w * 0.5, r.y + r.h - 14]], k, COL.ink, 4);
    pl([[r.x + r.w * 0.38, r.y + r.h * 0.45], [r.x + r.w * 0.38, r.y + r.h * 0.55]], k, COL.ink, 6);
    pl([[r.x + r.w * 0.62, r.y + r.h * 0.45], [r.x + r.w * 0.62, r.y + r.h * 0.55]], k, COL.ink, 6);
    for (let i = 0; i < 3; i++) pl([[r.x + 20, r.y + 30 + i * 18], [r.x + r.w * 0.5 - 20, r.y + 30 + i * 18]], k, COL.dim, 3);
    pl([[r.x - 10, r.y + r.h], [r.x + r.w + 10, r.y + r.h]], k, COL.ink, 6);
    if (o.n != null) txt(o.n, r.x + r.w * 0.75, r.y + 70, { size: 34, weight: 900, color: ACC(), align: 'center', alpha: k });
  }
  // 线圈：路面下一个扁扁的方框，里面绕几圈。glow 0..1：车压在上面时亮
  function loopCoil(x0, x1, y, p, glow = 0) {
    for (let i = 0; i < 3; i++) {
      const r = { x: x0 + i * 12, y: y + i * 6, w: x1 - x0 - i * 24, h: 34 - i * 12 };
      const pts = [[r.x, r.y], [r.x + r.w, r.y], [r.x + r.w, r.y + r.h], [r.x, r.y + r.h], [r.x, r.y]];
      pl(pts, clamp(p * 1.4 - i * 0.2), glow > 0.05 ? ACC() : COL.ink, glow > 0.05 ? 5 : 4);
    }
  }
  // 一个小人（线条），s = 1 约 220 高
  function stick(x, y, s = 1, p = 1) {
    pl(ring(x, y, 22 * s), clamp(p * 3), COL.ink, 5);
    pl([[x, y + 22 * s], [x, y + 110 * s]], clamp(p * 3 - 1), COL.ink, 5);
    pl([[x - 40 * s, y + 80 * s], [x, y + 50 * s], [x + 44 * s, y + 70 * s]], clamp(p * 3 - 1.5), COL.ink, 5);
    pl([[x - 30 * s, y + 190 * s], [x, y + 110 * s], [x + 30 * s, y + 190 * s]], clamp(p * 3 - 2), COL.ink, 5);
  }

  // ======================================================================================= moment：停在停止线前
  // 开场（'open'）：数字一秒一秒往下跳，一辆车横着开过路口，车把轻轻晃；结尾（'close'）：灯绿了，灯杆脚下一根橙色光纤通向远处。
  function street(S, close) {
    const u = S.u;
    const p = close ? 1 : E.out(clamp(u / 0.5 + 0.35));
    // 路：近大远小
    pl([[430, 930], [-120, 1340]], p, COL.ink, 6); pl([[690, 930], [1200, 1340]], p, COL.ink, 6);
    pl([[0, 960], [400, 960]], p, COL.ink, 4); pl([[720, 960], [1080, 960]], p, COL.ink, 4);
    // 停止线和斑马线
    pl([[150, 1180], [930, 1180]], p, COL.ink, 12);
    for (let i = 0; i < 7; i++) { const x0 = 205 + i * 100, x1 = x0 + 60; pl([[x0, 1085], [x1, 1085], [x1 + 12, 1150], [x0 - 4, 1150], [x0, 1085]], clamp(p * 2 - 0.4 - i * 0.05), COL.ink, 4); }
    // 横着开过路口的车（开场的第 0.2–1.8 秒）
    const cx = close ? -400 : lerp(-260, 1400, E.io(clamp((u - 0.5) / 2.2)));
    if (cx > -300 && cx < 1400) carSide(cx, 1060, 0.8, 1);
    // 灯杆和横臂
    pl([[960, 1190], [960, 330]], p, COL.ink, 10); pl([[960, 360], [720, 360]], p, COL.ink, 8);
    pl([[930, 1190], [990, 1190]], p, COL.ink, 8);
  }
  function handlebar(close, u) {
    const wob = close ? 0 : Math.sin(u * 5) * 4;
    ctx.save(); ctx.translate(0, wob);
    noArt(() => { ctx.fillStyle = COL.panel; ctx.beginPath(); ctx.moveTo(-20, 1340); ctx.quadraticCurveTo(540, 1180, 1100, 1340); ctx.fill(); });
    pl([[-20, 1335], [200, 1268], [540, 1236], [880, 1268], [1100, 1335]], 1, COL.ink, 8);
    // 两只手套握着车把
    for (const [x, d] of [[170, -1], [910, 1]]) {
      const g = [[x - 70, 1330], [x - 80, 1270], [x - 50, 1230], [x + 40, 1222], [x + 80, 1250], [x + 80, 1300], [x + 60, 1330]];
      noArt(() => { ctx.fillStyle = COL.panel; ctx.beginPath(); g.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](q[0], q[1])); ctx.fill(); });
      pl(g, 1, COL.ink, 6);
      pl([[x - 30, 1238], [x - 26, 1275]], 1, COL.ink, 4); pl([[x + 10, 1232], [x + 14, 1272]], 1, COL.ink, 4);
    }
    ctx.restore();
  }
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    street(S, close);
    const n = close ? 0 : Math.max(1, 9 - Math.floor(u));
    const state = close ? 'green' : 'red';
    lamp(610, 290, 1.45, state, { p: close ? 1 : E.out(clamp(u / 0.5 + 0.4)), n: close ? 30 : n, face: close ? 'happy' : 'smug', look: close ? [0, 0.5] : [-0.6, 0] });
    if (close) {
      // 灯杆脚下一根光纤，通向远处的调度室
      const k = E.io(clamp(u / 1.2));
      pl([[960, 1190], [1010, 1190], [1010, 900], [1080, 880]], k, ACC(), 7);
      for (let i = 0; i < 3; i++) { const q = (G.t * 0.7 + i / 3) % 1; const y = lerp(1190, 900, q); disc(1010, y, 9, ACC(), k * Math.sin(Math.PI * q)); }
    }
    handlebar(close, u);
    ctx.restore();
  };

  // ======================================================================================= inside：倒回去看
  // 0 实拍：路面上切开又补上的印子  1 剖面：线圈在路面下，车一压就数一辆；杆上的摄像头也在数  2 实拍：路边的信号机柜；线连过去，它就是司机
  // 3 柜子里一根光纤，像对讲机，通到交警指挥中心
  HERO.inside = S => {
    const t = S.t;
    const tC1 = S.beat(1), tCam = S.W(1, '摄像头', 0.5);
    const photoA = 1 - E.io(S.B(1, 0.6, 0.1));
    const diagA = E.io(S.B(1, 0.6, 0.1));
    // ---- 倒带：场景开头一秒多，画面上几道横纹往上刷，加一个大大的 ◀◀
    const rw = (1 - S.B(1, 0.4)) * clamp(S.u * 4), rwLines = (1 - S.B(0, 0.4, 1.1)) * clamp(S.u * 4);
    // ---- 上半 ①：实拍
    fade(photoA, () => {
      const r = { x: 110, y: 300, w: 860, h: 560 };
      const b = img('loops', r, { fit: 'cover', zoom: 1.85 + 0.12 * E.io(S.B(0, 3)), focus: [0.56, 0.74] });
      pbox(r, 1, { fill: false, lw: 6, shade: true });
      if (b) {
        const lx = b.x + b.w * 0.56, ly = b.y + b.h * 0.72;
        const k = E.out(S.W(0, '印子', 0.5));
        pl(ring(lx, ly, 300, 110, 48, Math.PI), k, ACC(), 9);
      }
      chip('路面下埋着线圈 · 实拍', CX, 300, { size: 34, bg: COL.panel });
      credit('loops', r.x + r.w - 14, r.y + r.h - 14);
    });
    // ---- 上半 ②：剖面，路面下的线圈 + 车 + 杆上的摄像头
    fade(diagA, () => {
      const road = 640, k0 = E.out(S.B(1, 1.0, 0.1));
      pl([[80, road], [1000, road]], k0, COL.ink, 7);
      // 路面下：几道斜线表示沥青
      noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5 * k0; ctx.beginPath(); ctx.rect(80, road + 4, 920, 70); ctx.clip(); ctx.strokeStyle = COL.dim; ctx.lineWidth = 2; for (let x = 60; x < 1040; x += 22) { ctx.beginPath(); ctx.moveTo(x, road + 80); ctx.lineTo(x + 70, road); ctx.stroke(); } ctx.restore(); });
      // 车：每隔 1.3 秒来一辆，车头过了线圈中心就数一辆
      const LX0 = 300, LX1 = 520, LC = (LX0 + LX1) / 2, sp = 300, gap = 1.3;
      let n = 0, glow = 0;
      for (let i = 0; i < 8; i++) {
        const st = tC1 + 0.3 + i * gap, x = -40 + (t - st) * sp;
        if (x < -40) continue;
        const mid = x - 116;
        if (mid > LC) n++;
        if (mid > LX0 - 40 && mid < LX1 + 40) glow = 1;
        if (x < 1300) carSide(x, road, 0.95, 1);
      }
      loopCoil(LX0, LX1, road + 14, E.out(S.B(1, 0.8, 0.3)), glow);
      if (glow) noArt(() => { ctx.save(); ctx.globalAlpha *= 0.25; ctx.fillStyle = ACC(); ell(LC, road + 30, 150, 30); ctx.restore(); });
      popAt(LC, road + 130, E.out(S.W(1, '线圈', 0.4)), () => chip('线圈', LC, road + 130, { size: 36 }));
      // 数到几辆
      // 数到几辆：先在左下大大地数（第 1 句），柜子出来以后缩到线圈上方
      const up = E.io(S.W(2, '铁皮柜', 0.6)), bxc = lerp(270, LC, up), byc = lerp(1110, 380, up), sc = lerp(1.5, 1, up);
      popAt(bxc, byc, E.out(S.W(1, '数一辆', 0.4)), () => {
        ctx.save(); ctx.translate(bxc, byc); ctx.scale(sc, sc);
        pbox({ x: -130, y: -60, w: 260, h: 120 }, 1, { lw: 5 });
        txt(`${n}`, -30, 2, { size: 84, weight: 900, color: ACC(), align: 'center', base: 'middle', fam: F.mono });
        txt('辆', 60, 6, { size: 44, weight: 800, align: 'center', base: 'middle' });
        ctx.restore();
      });
      // 杆上的摄像头和它看着的那一片路
      const kc = E.out(tCam);
      pl([[930, road], [930, 300]], kc, COL.ink, 8);
      if (kc > 0.05) {
        pbox({ x: 820, y: 300, w: 110, h: 56 }, kc, { lw: 5, d: 6 });
        pl([[820, 328], [790, 328]], kc, COL.ink, 5);
        noArt(() => { ctx.save(); ctx.globalAlpha *= 0.12 * kc; ctx.fillStyle = ACC(); ctx.beginPath(); ctx.moveTo(790, 328); ctx.lineTo(560, road); ctx.lineTo(860, road); ctx.closePath(); ctx.fill(); ctx.restore(); });
        pl([[790, 328], [560, road - 6]], kc, ACC(), 3, { dash: [10, 10] }); pl([[790, 328], [860, road - 6]], kc, ACC(), 3, { dash: [10, 10] });
        popAt(760, 260, kc, () => chip('摄像头也在数', 760, 262, { size: 32 }));
      }
    });
    // ---- 下半：小红（右）+ 柜子（左）
    const Y0 = 905;
    const mood = S.B(3, 0.2) > 0 ? 'surprised' : S.B(2, 0.2) > 0 ? 'happy' : S.B(1, 0.2) > 0 ? 'surprised' : 'dizzy';
    const lk = lamp(860, Y0, 0.95, 'red', { p: E.out(S.B(0, 0.8, 0.2)), face: mood, look: S.B(2, 0.2) > 0 ? [-0.8, 0.2] : [0, -0.8] });
    if (!S.cover) emote(S.B(3, 0.2) > 0 ? 'bang' : 'what', 960, Y0 + 20, S.B(3, 0.2) > 0 ? S.W(3, '指挥中心', 0.4) : E.out(S.B(0, 0.4, 0.6)) * (1 - S.B(1, 0.3)), { size: 64 });
    // 左下：开头的倒带符号 → 信号机柜（先实拍，再换成画的）
    const tCab = S.W(2, '铁皮柜', 0.5), cabPhoto = E.out(tCab) * (1 - E.io(S.B(3, 0.5)));
    fade(rw, () => {
      if (rwLines > 0.01) noArt(() => { ctx.save(); ctx.globalAlpha *= 0.7 * rwLines; for (let i = 0; i < 6; i++) { const y = 300 + ((1 - ((S.u * 1.8 + i / 6) % 1)) * 1000); ctx.fillStyle = COL.ink; ctx.fillRect(0, y, W, 5); } ctx.restore(); });
      for (const dx of [0, 110]) { const x = 180 + dx; pl([[x + 90, 1000], [x, 1080], [x + 90, 1160], [x + 90, 1000]], 1, COL.ink, 8); }
      txt('倒回去', 320, 1240, { size: 46, weight: 900, align: 'center' });
    });
    const CR = { x: 110, y: 930, w: 330, h: 380 };
    fade(cabPhoto, () => {
      const r = { x: 90, y: 920, w: 520, h: 400 };
      img('cabinet', r, { fit: 'cover', zoom: 1.35, focus: [0.62, 0.6] });
      pbox(r, 1, { fill: false, lw: 6 });
      chip('信号机柜 · 实拍', r.x + r.w / 2, r.y + 30, { size: 30 });
      credit('cabinet', r.x + r.w - 12, r.y + r.h - 12);
    });
    const drawnCab = E.io(S.B(3, 0.5));
    if (drawnCab > 0.01) cabinet(CR, drawnCab, { n: '' });
    // 线：线圈 → 柜子（第 2 句起），柜子 → 灯
    const wk = E.io(S.W(2, '报给', 0.9));
    pl([[410, 690], [410, 800], [590, 800], [590, 900]], wk * diagA, ACC(), 5, { dash: [12, 10] });
    pl([[615, 1120], [700, 1120], [700, 1040], [775, 1040]], E.io(S.W(2, '红绿灯', 0.6)), COL.ink, 6);
    popAt(330, 1290, E.out(S.W(2, '司机', 0.4)) * (1 - E.out(S.B(3, 0.3))), () => chip('司机', 330, 1290, { size: 38, bg: ACC() }));
    // 光纤：柜子 → 往上 → 出画面，去指挥中心
    const fk = E.io(S.W(3, '光纤', 1.2));
    if (fk > 0.01) {
      const path = [[200, CR.y], [200, 880], [80, 880], [80, 250]];
      pl(path, fk, ACC(), 9);
      for (let i = 0; i < 4; i++) { const q = (t * 0.8 + i / 4) % 1; const y = lerp(880, 250, q); if (fk > 0.95) disc(80, y, 11, ACC(), Math.sin(Math.PI * q)); }
      popAt(280, 845, E.out(S.W(3, '对讲机', 0.4)), () => chip('光纤 · 对讲机', 300, 845, { size: 32 }));
    }
    popAt(CX, 300, E.out(S.W(3, '指挥中心', 0.4)), () => chip('↑ 通到交警指挥中心', CX + 40, 290, { size: 36, bg: ACC() }));
  };

  // ======================================================================================= center：调度室
  // 0 三个路口，光纤连到调度室；车多的路口多给几秒绿灯  1 错开几秒变绿：绿波（下半是时空图）  2 光纤断了，照存好的时间接着跳
  const XS = [220, 540, 860], ROADY = 640, HQ = { x: 380, y: 270, w: 320, h: 170 };
  // 第 j 个路口的灯色：周期 8 秒、绿 4 秒，依次错开 1.4 秒（绿波）
  const CYC = 8, GRNL = 4, OFF = 1.4;
  let REF = 0;      // 电动车过路口一的全片时刻：它在每个路口都正好赶上绿灯的中间
  const isGreen = (j, tAbs) => ((tAbs - REF - j * OFF + GRNL / 2) % CYC + CYC) % CYC < GRNL;
  HERO.center = S => {
    const t = S.t, tw0 = S.beat(1), tCut = S.W(2, '断了', 0.4);
    REF = tw0 + 0.6;
    const k0 = E.out(S.B(0, 1.2, 0.0));
    // ---- 上半：俯视的路 + 调度室
    pl([[70, ROADY - 36], [1010, ROADY - 36]], k0, COL.ink, 5); pl([[70, ROADY + 36], [1010, ROADY + 36]], k0, COL.ink, 5);
    XS.forEach((x, j) => { pl([[x - 36, 500], [x - 36, ROADY - 36]], clamp(k0 * 2 - 0.5 - j * 0.1), COL.ink, 4); pl([[x + 36, 500], [x + 36, ROADY - 36]], clamp(k0 * 2 - 0.5 - j * 0.1), COL.ink, 4); pl([[x - 36, ROADY + 36], [x - 36, 820]], clamp(k0 * 2 - 0.5), COL.ink, 4); pl([[x + 36, ROADY + 36], [x + 36, 820]], clamp(k0 * 2 - 0.5), COL.ink, 4); });
    // 调度室：一间屋子，里面一个人对着屏幕
    pbox(HQ, k0, { lw: 6 });
    pl([[HQ.x - 14, HQ.y], [HQ.x + HQ.w / 2, HQ.y - 50], [HQ.x + HQ.w + 14, HQ.y]], k0, COL.ink, 6);
    pbox({ x: HQ.x + 150, y: HQ.y + 30, w: 140, h: 90 }, clamp(k0 * 1.5 - 0.3), { lw: 4, shade: false });
    stick(HQ.x + 80, HQ.y + 40, 0.55, clamp(k0 * 1.5 - 0.4));
    popAt(HQ.x + HQ.w / 2, HQ.y + HQ.h + 34, E.out(S.W(0, '调度室', 0.4)), () => chip('指挥中心 = 调度室', HQ.x + HQ.w / 2, HQ.y + HQ.h + 36, { size: 32 }));
    // 光纤：每个路口一根，通到调度室
    const cut = E.out(tCut);
    XS.forEach((x, j) => {
      const path = [[x + 50, ROADY - 50], [x + 50, 500], [HQ.x + 60 + j * 100, 500], [HQ.x + 60 + j * 100, HQ.y + HQ.h]];
      const broken = j === 2 && cut > 0;
      pl(path, clamp(k0 * 1.6 - 0.4 - j * 0.15), broken ? COL.faint : ACC(), broken ? 4 : 6, broken ? { dash: [10, 12] } : {});
      if (!broken && k0 > 0.95) for (let i = 0; i < 2; i++) { const q = (t * 0.6 + i / 2 + j * 0.3) % 1; const up = q < 0.5, qq = up ? q * 2 : (1 - q) * 2; const L = [[x + 50, ROADY - 50], [x + 50, 500], [HQ.x + 60 + j * 100, 500], [HQ.x + 60 + j * 100, HQ.y + HQ.h]]; const pt = along(L, qq); disc(pt[0], pt[1], 9, up ? ACC() : COL.ink, Math.sin(Math.PI * qq)); }
    });
    if (cut > 0.01) { const x = 860 + 50, y = 560; pl([[x - 26, y - 26], [x + 26, y + 26]], cut, RED(), 9); pl([[x + 26, y - 26], [x - 26, y + 26]], clamp(cut * 2 - 1), RED(), 9); }
    // 每个路口的灯（小的实心点）
    XS.forEach((x, j) => {
      const g = S.B(1, 0.1) > 0 || cut > 0 ? isGreen(j, t) : (j === 1 ? S.W(0, '多亮几秒', 0.3) > 0.5 : j === 0);
      disc(x - 52, ROADY - 52, 16, g ? GRN() : RED(), k0); pl(ring(x - 52, ROADY - 52, 16, 16, 20), k0, COL.ink, 3);
    });
    // 第 0 句：中间路口排着队，多给几秒绿灯后放走
    const c1 = S.B(1, 0.5);
    fade(1 - c1, () => {
      const go = E.io(S.W(0, '多亮几秒', 1.4));
      for (let i = 0; i < 6; i++) { const x = 470 - i * 60 + go * (700 + i * 30); if (x < 1040) { pbox({ x: x - 22, y: ROADY - 22, w: 44, h: 32 }, 1, { lw: 3, shade: false }); } }
      for (const [x, n] of [[XS[0], 2], [XS[2], 1]]) for (let i = 0; i < n; i++) pbox({ x: x - 100 - i * 60, y: ROADY - 22, w: 44, h: 32 }, 1, { lw: 3, shade: false });
      popAt(540, 760, E.out(S.W(0, '多亮几秒', 0.4)), () => chip('多给几秒绿灯', 540, 770, { size: 36, bg: GRN() }));
    });
    // 第 1 句：一辆电动车照着车速骑，一路碰上绿灯
    fade(c1, () => {
      const bx = lerp(XS[0], XS[2], (t - REF) / (2 * OFF));
      noArt(() => { ctx.fillStyle = ACC(); ell(bx, ROADY + 14, 14, 14); });
      pl(ring(bx, ROADY + 14, 14, 14, 20), 1, COL.ink, 3);
      popAt(540, 770, E.out(S.W(1, '一路绿', 0.4)) * (1 - cut), () => chip('一路都是绿灯', 540, 770, { size: 36, bg: GRN() }));
      popAt(860, 770, cut, () => chip('断了也照样跳', 760, 770, { size: 36 }));
    });

    // ---- 下半 ①：三个路口排队的长度（第 0 句）
    const Y0 = 900;
    fade(1 - c1, () => {
      txt('排队的车', 110, Y0 + 30, { size: 38, weight: 900 });
      const go = E.io(S.W(0, '多亮几秒', 1.4));
      [['路口一', 2], ['路口二', 6], ['路口三', 1]].forEach(([nm, q], j) => {
        const y = Y0 + 80 + j * 110, len = (q - (j === 1 ? go * 4.5 : 0)) * 110;
        txt(nm, 110, y + 40, { size: 34, weight: 800 });
        const kk = E.out(S.B(0, 0.8, 0.3 + j * 0.2));
        pbox({ x: 270, y, w: Math.max(20, len) * kk, h: 60 }, kk, { lw: 4, fill: j === 1 ? rgba(ACC(), 1) : COL.panel, d: 8 });
      });
    });
    // ---- 下半 ②：时空图——横轴是时间，三行是三个路口；绿条错开，电动车那条斜线一路穿过绿条（第 1 句起）
    fade(c1 * (1 - E.out(S.B(2, 0.5))), () => {
      const X0 = 230, X1 = 1000, T0 = tw0 - 1.0, T1 = tw0 + 7, X = τ => lerp(X0, X1, (τ - T0) / (T1 - T0));
      const rows = [Y0 + 330, Y0 + 210, Y0 + 90];
      txt('绿波', 110, Y0 + 20, { size: 44, weight: 900, color: GRN() });
      txt('时间 →', 1000, Y0 + 400, { size: 30, weight: 800, align: 'right', color: COL.dim });
      const shown = Math.min(t, T1), dk = E.out(S.B(1, 0.6));
      rows.forEach((y, j) => {
        txt(['路口一', '路口二', '路口三'][j], 110, y + 10, { size: 32, weight: 800 });
        pl([[X0, y], [X1, y]], dk, COL.faint, 3);
        noArt(() => {
          for (let τ = T0; τ < shown; τ += 0.1) { ctx.fillStyle = isGreen(j, τ) ? GRN() : RED(); ctx.globalAlpha = 0.85 * dk; ctx.fillRect(X(τ), y - 14, X(Math.min(τ + 0.1, shown)) - X(τ) + 0.5, 28); }
          ctx.globalAlpha = 1;
        });
      });
      // 电动车：在路口 j 的时刻 = 起步 + j * OFF（正好赶上每个路口的绿灯）
      const tb = REF, pts = [0, 1, 2].map(j => [X(tb + j * OFF), rows[j]]);
      const bp = clamp((Math.min(t, T1) - tb) / (2 * OFF));
      pl(pts, bp, ACC(), 8);
      popAt(860, Y0 + 20, E.out(S.W(1, '错开', 0.4)), () => chip('相邻路口错开几秒', 800, Y0 + 20, { size: 30 }));
    });
    // ---- 第 2 句：右下角小红（照存好的时间接着跳）
    const ck = E.out(S.B(2, 0.5));
    if (ck > 0.01) {
      fade(ck, () => {
        noArt(() => fillR({ x: 80, y: Y0 - 10, w: 940, h: 430 }, COL.bg, 0, 0.94));
        const st = isGreen(2, t) ? 'green' : 'red';
        lamp(300, Y0 + 5, 0.95, st, { p: ck, face: t > tCut + 1.2 ? 'smug' : 'surprised', look: [0.8, 0] });
        const r = { x: 500, y: Y0 + 60, w: 440, h: 300 };
        pbox(r, E.out(S.W(2, '自己存', 0.8)), { lw: 5 });
        txt('存好的时间', r.x + 30, r.y + 64, { size: 40, weight: 900, alpha: E.out(S.W(2, '自己存', 0.8)) });
        for (let i = 0; i < 3; i++) { const y = r.y + 130 + i * 56, kk = E.out(S.W(2, '自己存', 0.6 + i * 0.3)); pl([[r.x + 30, y], [r.x + 30 + 160, y]], kk, GRN(), 14); pl([[r.x + 200, y], [r.x + 400, y]], kk, RED(), 14); }
      });
      if (!S.cover) emote('spark', 420, Y0 + 30, S.W(2, '接着开', 0.4), { size: 60 });
    }
  };
  // 沿折线走到 q（0..1）的那个点
  function along(pts, q) {
    let L = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); L += d; }
    let left = L * clamp(q);
    for (let i = 1; i < pts.length; i++) { if (left <= seg[i - 1]) { const k = left / seg[i - 1]; return [lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]; } left -= seg[i - 1]; }
    return pts[pts.length - 1];
  }

  // ======================================================================================= cover：封面海报
  // 一样东西：一盏亮着红灯、长着脸的红绿灯，背后拖出一根橙色的光纤，插头甩在半空。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 900, b.h / 860);
    posterBg('#FFD23F', '#E8743B', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate(-0.06);
    // 光纤：从灯背后甩出来，绕一圈，插头朝外
    pl([[60, -40], [260, -120], [380, 40], [250, 200], [330, 330]], 1, ACC(), 18);
    pbox({ x: 300, y: 330, w: 60, h: 90 }, 1, { lw: 6, fill: COL.panel, d: 8 });
    pl([[315, 420], [315, 450]], 1, COL.ink, 6); pl([[345, 420], [345, 450]], 1, COL.ink, 6);
    lamp(-60, -400, 1.9, 'red', { p: 1, face: 'surprised', look: [0.7, 0.2] });
    ctx.restore();
  };
})();
