'use strict';
// 水煮蛋大头那个坑，是哪来的 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 kraft + 画风 comic（每块实心色外加一圈黑边，所以不用“填底色盖住”的画法）。
// 角色：一颗鸡蛋（egg，大头朝上，脸画在蛋黄的位置）。别的蛋都没有脸。比方：蛋壳是一面开着上万扇小窗的墙（strip 是把这面墙放大了看）。
//   shell：蛋壳上最多 17000 个小孔；刚生下约 40℃，一凉里面就缩，空气从小孔吸进来，在大头鼓出气室；照蛋的实拍
//   timer：水汽天天往外溜，气室越放越大（计时器）；放进水里：沉底 / 翘起 / 浮起；浮起来 ≠ 坏蛋，打进碗里看和闻
//   coat ：壳外有层膜把小窗糊上；膜溶于水，一冲窗就敞开；脏了干擦、下锅前再冲；大头朝上放
// moment：早上剥水煮蛋，大头瘪下去一块（开场）；结尾回到同一个画面，坑上多一圈虚线——原来那是一包空气。cover：封面海报。
(() => {
  const CX = W / 2, SHELL = '#F7E3C8', SHELL2 = '#E2A873', ALB = '#FFF6CF', YOLK = '#F5A623', AIRC = '#BFE6FF', BLUE = '#2E8BD8', WATER = '#6EC1F0', GERM = '#7BC96F', FILM = '#19B8DD', WHITE = '#FFFDF5', SKIN = '#F2C29B';
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const ring = (x, y, r, c, lw) => { pen(c, lw); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke(); };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || COL.ink, align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const cross = (x, y, d, k, c, lw = 18) => { if (k <= 0.01) return; pen(c, lw); const e = d * pop(k); ctx.beginPath(); ctx.moveTo(x - e, y - e); ctx.lineTo(x + e, y + e); ctx.moveTo(x + e, y - e); ctx.lineTo(x - e, y + e); ctx.stroke(); };

  // ---------- 蛋的轮廓：原点在中心，大头朝上；半高 170、最宽处半宽约 125 ----------
  const A = 170, BQ = 125;
  const ept = (t, k = 1) => [BQ * k * Math.sin(t) * (1 + 0.18 * Math.cos(t)), -A * k * Math.cos(t)];
  const eggPath = (k = 1, t0 = 0, t1 = Math.PI * 2) => { for (let i = 0; i <= 48; i++) { const [x, y] = ept(lerp(t0, t1, i / 48), k); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } };
  // 主角 / 普通的蛋。mood 不写就没有脸。o: cut 剖开 0..1, air 气室大小 0..1, cap 不剖开也透出气室, rot, film 壳外膜 0..1, shell 壳的颜色, look / talk 传给 face
  function egg(x, y, s, mood, o = {}) {
    const cut = clamp(o.cut || 0), air = clamp(o.air || 0), rot = o.rot || 0;
    const airShape = () => { const yA = -A * 0.9 + air * A * 0.8; ctx.moveTo(-220, -240); ctx.lineTo(220, -240); ctx.lineTo(220, yA); ctx.quadraticCurveTo(0, yA + 24, -220, yA); };
    const inner = (a, fn) => fade(a, () => { ctx.save(); ctx.beginPath(); eggPath(0.9); ctx.clip(); fn(); ctx.restore(); });
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
    fillPath(o.shell || SHELL, () => eggPath(1));
    if (cut > 0.01) inner(cut, () => { fillPath(ALB, () => eggPath(0.9)); circ(0, 38, 68, YOLK); if (air > 0.01) fillPath(AIRC, airShape); });
    else if (o.cap && air > 0.01) inner(0.55, () => fillPath(BLUE, airShape));
    if (o.film > 0.01) fade(o.film, () => { pen(FILM, 10, [30, 16]); ctx.beginPath(); eggPath(1.1); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]); });
    if (mood) { ctx.rotate(-rot); face(-38 * Math.sin(rot), 38 * Math.cos(rot), 58, mood, { look: o.look, talk: o.talk, seed: 3 }); }
    ctx.restore();
  }
  const germ = (x, y, r, a = 1) => fade(a, () => { for (let i = 0; i < 5; i++) circ(x + Math.cos(i * 1.257 + x) * r, y + Math.sin(i * 1.257 + x) * r, r * 0.38, GERM); circ(x, y, r, GERM); });

  // ---------- 把蛋壳放大了看：一截横着的壳，中间是一个个小孔（小窗）。上面是外面，下面是蛋里面 ----------
  // o: film 壳外膜 0..1, air 空气往里进 0..1, vapor 水汽往外走 0..1, germ 细菌的位置 0（在外面）..1（钻进去了）, germA 细菌的不透明度
  function strip(r, t, o = {}) {
    const n = 5, gap = 50, bw = (r.w - gap * n) / (n + 1), sy = r.y + r.h * 0.36, sh = r.h * 0.28, px = j => r.x + bw + gap / 2 + j * (bw + gap);
    ctx.save(); rr(r, 24); ctx.clip();
    fillR({ x: r.x, y: sy + sh, w: r.w, h: r.y + r.h - sy - sh }, ALB, 0, 0.55);
    for (let i = 0; i <= n; i++) fillR({ x: r.x + i * (bw + gap) - (i ? 0 : 20), y: sy, w: bw + (i && i < n ? 0 : 20), h: sh }, SHELL, 10);
    fade(o.film || 0, () => fillR({ x: r.x - 20, y: sy - 26, w: r.w + 40, h: 26 }, FILM, 0));
    for (let j = 0; j < n; j++) for (let m = 0; m < 2; m++) {
      const u = (t * 0.55 + j * 0.37 + m / 2) % 1, env = Math.sin(u * Math.PI);
      if (o.air > 0.01) fade(o.air * env, () => ring(px(j), lerp(r.y + 16, r.y + r.h - 16, u), 13, BLUE, 6));
      if (o.vapor > 0.01) fade(o.vapor * env * 0.58, () => { const v = (u + 0.5) % 1; circ(px(j), lerp(r.y + r.h - 16, r.y + 16, v), 12, BLUE); });
    }
    if (o.germA > 0.01) for (const j of [0, 2, 4]) germ(px(j) + Math.sin(t * 3 + j) * 4 * (1 - (o.germ || 0)), lerp(sy - 62 - (o.film || 0) * 14, sy + sh + 50, clamp(o.germ || 0)), 20, o.germA);
    txt('外', r.x + 22, r.y + 50, { size: 38, weight: 900, color: COL.ink }); txt('里', r.x + 22, r.y + r.h - 20, { size: 38, weight: 900, color: COL.ink });
    ctx.restore();
    strokeR(r, COL.ink, 6, 24);
  }
  const STRIP = { x: 110, y: 1010, w: 860, h: 290 };

  // ======================================================================================= shell：蛋壳会透气
  HERO.shell = S => {
    const k0 = E.out(S.B(0, 0.6)), zoom = E.out(S.F(0, 0.3, 0.5)), num = E.out(S.F(0, 0.62, 0.4)) * (1 - S.B(1, 0.4));
    const warm = E.out(S.B(1, 0.5)) * (1 - E.io(S.B(2, 0.7))), cold = E.io(S.B(2, 0.7)), cut = E.io(S.B(2, 0.7)), suck = E.io(S.F(2, 0.42, 1.6)), ph = E.out(S.B(3, 0.5, 0.5));
    const ex = CX, ey = 570, es = 1.32, air = 0.26 * suck;
    fade(k0, () => {
      fade(1 - ph, () => {
        const mood = suck > 0.85 ? 'neutral' : cold > 0.4 ? 'surprised' : warm > 0.5 ? 'joy' : 'happy';
        egg(ex, ey, es, mood, { cut, air, shell: mix(SHELL, '#FFB08A', warm * 0.8), look: suck > 0.05 && suck < 0.85 ? [0, -0.9] : null });
        // 一凉，空气从大头的小孔被吸进来
        fade(cold * (1 - suck * suck), () => { for (let i = 0; i < 5; i++) { const u = (S.t * 0.9 + i * 0.23) % 1; fade(Math.sin(u * Math.PI), () => ring(ex + (i - 2) * 46, lerp(ey - A * es - 110, ey - A * es + 30, u), 13, BLUE, 6)); } });
        if (!S.cover) {
          emote('what', ex + 220, ey - 230, E.out(S.F(2, 0.3, 0.4)) * (1 - suck), { size: 84 });
          for (let i = 0; i < 3; i++) fade(warm * 0.5, () => { pen('#E5484D', 9); const x = ex - 90 + i * 90, y0 = ey - A * es - 26, w = Math.sin(S.t * 4 + i) * 10; ctx.beginPath(); ctx.moveTo(x, y0); ctx.quadraticCurveTo(x + 24 + w, y0 - 28, x, y0 - 54); ctx.quadraticCurveTo(x - 24 - w, y0 - 80, x, y0 - 104); ctx.stroke(); });
        }
        chip('刚生下 ≈ 40℃', 250, 300, COL.hot, warm, 42, COL.on);
        chip('凉下来', 250, 300, WATER, cold * (1 - suck), 42);
        popAt(800, 300, S.F(2, 0.86, 0.4), () => chip('气室', 800, 300, AIRC, 1, 50));
        if (suck > 0.9) arrow(760, 340, ex + 40, ey - A * es + 62, COL.ink, 7, S.F(2, 0.86, 0.4), 22);
      });
      // 实拍：灯一照，大头的气室和壳上透光的小点都看得见
      fade(ph, () => {
        const r = { x: 290, y: 262, w: 500, h: 640 };
        img('candle', r, { fit: 'cover', rad: 24, focus: [0.5, 0.45], zoom: 1.0 + 0.06 * S.B(3, 3) });
        credit('candle', r.x + r.w - 12, r.y + r.h - 12, { size: 16 });
        chip('照蛋 · 实拍', 180, 330, COL.sun, 1, 36);
        popAt(905, 370, S.B(3, 0.4, 1.0), () => { chip('气室', 905, 370, AIRC, 1, 44); arrow(850, 392, 700, 380, COL.panel, 8, 1, 22); });
      });
      // 下半：把壳放大
      fade(zoom, () => {
        strip(STRIP, S.t, { air: clamp(cold * 1.2) });
        fade(1 - ph, () => { pen(COL.ink, 5, [10, 12]); ctx.beginPath(); ctx.moveTo(ex - 150, ey + 120); ctx.lineTo(STRIP.x + 30, STRIP.y); ctx.moveTo(ex + 150, ey + 120); ctx.lineTo(STRIP.x + STRIP.w - 30, STRIP.y); ctx.stroke(); ctx.setLineDash([]); });
        chip('空气进来', STRIP.x + STRIP.w - 150, STRIP.y + 46, AIRC, clamp(cold * 2 - 0.6), 36);
      });
      fade(num, () => { fillR({ x: 150, y: 868, w: 780, h: 124 }, COL.panel, 30); txt('最多', 190, 950, { size: 44, weight: 900, color: COL.ink }); txt('17000', 640, 968, { size: 108, weight: 900, fam: F.disp, color: COL.hot, align: 'right' }); txt('个小孔', 664, 952, { size: 56, weight: 900, color: COL.ink }); });
    });
  };

  // ======================================================================================= timer：气泡是计时器 → 放进水里 → 浮起来 ≠ 坏蛋
  function gauge(cx, cy, R, v) {
    const seg = (a0, a1, c) => { pen(c, 40); ctx.lineCap = 'butt'; ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI * a0, Math.PI * a1); ctx.stroke(); };
    seg(1.0, 1.34, COL.mint); seg(1.34, 1.67, COL.sun); seg(1.67, 2.0, COL.hot);
    const a = Math.PI * lerp(1.07, 1.93, clamp(v)), c = Math.cos(a), s = Math.sin(a);
    fillPath(COL.ink, () => { ctx.moveTo(cx + c * (R - 34), cy + s * (R - 34)); ctx.lineTo(cx - s * 16, cy + c * 16); ctx.lineTo(cx + s * 16, cy - c * 16); });
    circ(cx, cy, 28, COL.ink);
  }
  HERO.timer = S => {
    const k0 = E.out(S.B(0, 0.6)), leak = E.io(S.B(0, 0.8)), grow = E.io(S.B(1, 3.0, 0.2)), g1 = E.out(S.B(1, 0.5)), toTank = E.io(S.B(2, 0.7));
    const d1 = E.out(S.F(2, 0.2, 0.7)), d2 = E.out(S.F(2, 0.5, 0.7)), d3 = E.out(S.F(2, 0.76, 0.7)), bad = S.B(3, 0.4, 0.5), no = S.B(4, 0.3), bowl = E.io(S.F(4, 0.5, 0.6));
    const air = lerp(0.26, 0.34, leak) + 0.5 * grow;
    fade(k0, () => {
      // ---- 前半：剖开的蛋，水汽往外溜，气室长大；下面先是放大的壳，再换成计时器
      fade(1 - toTank, () => {
        const ex = CX, ey = 590, es = 1.42;
        egg(ex, ey, es, grow > 0.6 ? 'sleepy' : grow > 0.1 ? 'sad' : 'surprised', { cut: 1, air, look: grow < 0.1 ? [0.8, -0.3] : null });
        for (let i = 0; i < 10; i++) {                                      // 水汽：一滴滴从壳上往外飘
          const a0 = i * 0.628 + 0.3, u = (S.t * 0.45 + h1(i * 3.1)) % 1, [px, py] = ept(a0, 1.02 + u * 0.55);
          fade(leak * Math.sin(u * Math.PI) * 0.58, () => circ(ex + px * es, ey + py * es, 13, BLUE));
        }
        if (!S.cover) {
          emote('sweat', ex + 215, ey - 150, leak * (1 - grow), { size: 76 });
          bubble('别*走*啊', ex + 20, ey - A * es - 8, { k: E.out(S.F(0, 0.3, 0.4)) * (1 - S.F(0, 0.3, 0.4, 2.2)), side: 1, size: 46 });
        }
        fade(1 - g1, () => { strip(STRIP, S.t, { vapor: leak, air: leak * 0.8 }); chip('水汽出去', STRIP.x + STRIP.w - 150, STRIP.y + 46, WATER, leak, 36); });
        fade(g1, () => {
          gauge(CX, 1272, 250, 0.1 + 0.85 * grow);
          txt('新鲜', 200, 1310, { size: 40, weight: 900, color: COL.ink, align: 'center' }); txt('放久了', 890, 1310, { size: 40, weight: 900, color: COL.ink, align: 'center' });
          popAt(CX, 300, S.F(1, 0.55, 0.4), () => chip('自带计时器', CX, 300, COL.sun, 1, 48));
        });
      });
      // ---- 后半：一缸水，三颗蛋
      fade(toTank, () => {
        const tank = { x: 110, y: 430, w: 860, h: 860 }, wy = 520, by = tank.y + tank.h - 14;
        fade(1 - bowl, () => {
          fillR({ x: tank.x, y: wy, w: tank.w, h: by - wy + 14 }, WATER, 30, 0.5);
          const y1 = lerp(300, by - 86, d1), y2 = lerp(300, by - 150, d2);
          fade(clamp(d1 * 4), () => egg(300, y1, 0.66, null, { rot: Math.PI / 2 * clamp(d1 * 1.6), air: 0.2, cap: 1 }));
          fade(clamp(d2 * 4), () => egg(550, y2, 0.66, null, { rot: 0.5 * (1 - d2) + 0.22, air: 0.5, cap: 1 }));
          strokeR(tank, COL.ink, 8, 30);
          chip('新鲜：沉底', 300, by - 250, COL.panel, clamp(d1 * 2 - 1), 38); chip('放久：翘起', 550, by - 340, COL.sun, clamp(d2 * 2 - 1), 38);
        });
        // 主角：浮在水面上
        const fx = 800, fy = lerp(300, wy + 60, d3) + Math.sin(S.t * 2.4) * 10 * d3, mood = bowl > 0.5 ? 'smug' : no > 0.3 ? 'angry' : bad > 0.3 ? 'sad' : 'dizzy';
        fade(clamp(d3 * 4), () => egg(fx, fy, 0.95, mood, { rot: 0.12 * Math.sin(S.t * 1.7), air: 0.86, cap: 1, talk: no >= 1 && S.B(4, 0.3, 2.4) < 1 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 }));
        fade(1 - bowl, () => chip('更久：浮起', fx - 30, wy + 300, COL.hot, clamp(d3 * 2 - 1) * (1 - bad), 38, COL.on));
        popAt(360, 320, bad, () => chip('浮起来 = 坏蛋？', 360, 320, COL.panel, 1, 46));
        cross(360, 320, 62, no, COL.hot, 20);
        if (!S.cover) {
          emote('anger', fx + 130, fy - 150, clamp(no * 2) * (1 - bowl), { size: 76 });
          bubble('只是*老*了', fx - 30, fy - 172, { k: E.out(S.B(4, 0.35, 0.5)) * (1 - S.B(4, 0.35, 2.9)), side: -1, size: 46 });
        }
        // 打进碗里：看一眼，闻一下
        fade(bowl, () => {
          const bx = 430, byy = 1010;
          fillPath(COL.panel, () => { ctx.moveTo(bx - 300, byy - 40); ctx.lineTo(bx + 300, byy - 40); ctx.quadraticCurveTo(bx + 270, byy + 250, bx, byy + 250); ctx.quadraticCurveTo(bx - 270, byy + 250, bx - 300, byy - 40); });
          oval(bx, byy - 40, 300, 62, ALB); oval(bx + 10, byy - 38, 190, 40, WHITE); circ(bx - 10, byy - 48, 58, YOLK);
          popAt(250, 800, S.F(4, 0.66, 0.4), () => chip('看一眼', 250, 800, COL.sun, 1, 48));
          popAt(600, 800, S.F(4, 0.84, 0.4), () => chip('闻一下', 600, 800, COL.sun, 1, 48));
        });
      });
    });
  };

  // ======================================================================================= coat：壳外那层膜；先别急着洗；大头朝上
  const GERMS = [[-1, -0.5], [1, -0.3], [-1, 0.4], [1, 0.55], [-0.3, -1]];
  HERO.coat = S => {
    const k0 = E.out(S.B(0, 0.6)), come = E.io(S.B(0, 1.2, 0.2)), film0 = E.out(S.F(0, 0.56, 0.6)), wash = E.io(S.B(1, 0.6)), melt = E.io(S.F(1, 0.4, 1.0));
    const k2 = E.io(S.B(2, 0.6)), wipe = S.F(2, 0.4, 1.4), k3 = E.io(S.B(3, 0.7));
    const film = film0 * (1 - melt) + k2 * melt, gin = melt * (1 - k2), ex = CX, ey = 600, es = 1.42;
    fade(k0 * (1 - k3), () => {
      const mood = k2 > 0.5 ? 'happy' : melt > 0.3 ? 'scared' : wash > 0.3 ? 'surprised' : film0 > 0.5 ? 'smug' : 'surprised';
      egg(ex, ey, es, mood, { film, look: wash > 0.3 && k2 < 0.5 ? [0, -0.8] : null });
      // 细菌：凑过来，被膜挡在外面；膜没了就贴上来
      GERMS.forEach(([dx, dy], i) => { const d = lerp(lerp(560, 330, come), 215, gin) + Math.sin(S.t * 5 + i * 2) * 8 + film0 * (1 - melt) * 26 * Math.abs(Math.sin(S.t * 3 + i)); const l = Math.hypot(dx, dy); germ(ex + dx / l * d, ey + 30 + dy / l * d * 1.05, 26, 1 - k2); });
      // 水龙头冲下来
      fade(wash * (1 - k2), () => { for (let i = 0; i < 7; i++) { const u = (S.t * 1.6 + i / 7) % 1; fillPath(WATER, () => { ctx.roundRect(ex - 40 + (i % 3) * 34, lerp(240, ey - A * es - 10, u), 18, 54, 9); }); } for (let i = 0; i < 8; i++) { const u = (S.t * 1.1 + i / 8) % 1, sd = i % 2 ? 1 : -1, [px, py] = ept(sd * (0.4 + u * 2.2), 1.14); fade(Math.sin(u * Math.PI) * 0.58, () => circ(ex + px * es, ey + py * es, 13, BLUE)); } });
      // 干纸巾擦一擦
      fade(clamp(wipe * 5) * (1 - clamp(wipe * 5 - 4)), () => { const wx = ex + Math.sin(wipe * 9) * 150, wy = ey + 150; ctx.save(); ctx.translate(wx, wy); ctx.rotate(0.2); fillPath(WHITE, () => { ctx.roundRect(-110, -74, 220, 148, 20); }); pen(COL.dim, 5); for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-70, i * 34); ctx.lineTo(70, i * 34); ctx.stroke(); } ctx.restore(); });
      if (!S.cover) {
        emote('spark', ex + 230, ey - 220, film0 * (1 - wash), { size: 76 });
        emote('sweat', ex + 215, ey - 150, melt * (1 - k2), { size: 76 });
        bubble('别*冲*我', ex + 20, ey - A * es - 8, { k: E.out(S.B(1, 0.35, 0.3)) * (1 - S.B(1, 0.35, 2.4)), side: 1, size: 46 });
      }
      chip('壳外膜', 210, 300, FILM, film0 * (1 - wash), 46, COL.on);
      chip('膜溶于水', 210, 300, WATER, melt * (1 - k2), 46);
      popAt(CX, 296, S.B(2, 0.4, 0.1), () => chip('先别急着洗', CX, 296, COL.sun, 1, 54));
      popAt(790, 930, S.F(2, 0.7, 0.4), () => chip('下锅前再冲', 790, 930, COL.panel, 1, 42));
      strip(STRIP, S.t, { film, germ: gin, germA: come * (1 - k2) });
      chip('窗敞开了', STRIP.x + STRIP.w - 150, STRIP.y + 46, COL.hot, clamp(melt * 2 - 1) * (1 - k2), 36, COL.on);
    });
    // 冰箱里的蛋托：大头朝上
    fade(k3, () => {
      const ty = 880;
      fillR({ x: 110, y: 300, w: 860, h: 940 }, COL.panel, 36, 0.5); strokeR({ x: 110, y: 300, w: 860, h: 940 }, COL.ink, 7, 36);
      [220, 433, 860].forEach((x, i) => egg(x, ty - 150, 0.82, null, { air: 0.4 + i * 0.12, cap: 1 }));
      egg(648, ty - 185, 1.0, 'smug', { air: 0.5, cap: 1, look: [0, -0.7] });
      fillPath(mix(COL.dim, COL.panel, 0.45), () => { ctx.roundRect(134, ty, 812, 190, 30); });
      for (let i = 0; i < 4; i++) oval(220 + i * 213, ty + 4, 96, 22, mix(COL.dim, COL.ink, 0.25));
      const up = E.out(S.F(3, 0.5, 0.5));
      popAt(330, 430, up, () => chip('大头朝上', 330, 430, COL.sun, 1, 52));
      arrow(648, 560, 648, 440, COL.hot, 14, up, 34);
      popAt(CX, 1150, S.F(3, 0.8, 0.4), () => chip('蛋黄不贴壳', CX, 1150, COL.sun, 1, 48));
    });
  };

  // ---------- 剥了壳的水煮蛋：大头（上面）斜着瘪下去一块。原点在蛋的中心，尺寸同 egg ----------
  const DT0 = 0.5, DT1 = Math.PI * 2 - 0.8;
  const peeled = c => fillPath(c || WHITE, () => { eggPath(1, DT0, DT1); const [x0, y0] = ept(DT0), [x1, y1] = ept(DT1); ctx.quadraticCurveTo((x0 + x1) / 2 + 6, (y0 + y1) / 2 + 44, x0, y0); });
  const SHARDS = [[-150, -150, -0.9], [130, -190, 0.7], [-60, -230, 0.3], [180, -80, 1.4], [-200, -40, -1.6]];
  const shard = (x, y, r, s) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); fillPath(SHELL2, () => { ctx.moveTo(-34 * s, 20 * s); ctx.lineTo(-6 * s, -28 * s); ctx.lineTo(36 * s, -8 * s); ctx.lineTo(22 * s, 26 * s); }); ctx.restore(); };

  // ======================================================================================= moment：早上剥水煮蛋，大头瘪下去一块
  // 开场（'open'）：手里一颗带壳的蛋，壳从大头裂开、一片片掉下去，露出斜着瘪下去的那块。结尾（'close'）：同一个画面，坑上补一圈虚线——那是原来的一包空气。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, p = close ? 1 : E.io(clamp((u - 0.45) / 1.2));
    const ex = CX, ey = 760, es = 1.55;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#FFE2A8');
    // 窗：早上的太阳
    const win = { x: 70, y: 290, w: 330, h: 380 };
    fillR(win, '#9DD3F7', 18); circ(win.x + 220, win.y + 130, 62, '#FFD23F'); strokeR(win, WHITE, 14, 18); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, WHITE, 10);
    // 台面、盘子里还有一颗没剥的、一小碟壳
    fillR({ x: -20, y: 1060, w: W + 40, h: 320 }, '#B8743C');
    oval(850, 1090, 190, 46, WHITE); ctx.save(); ctx.translate(850, 1040); ctx.rotate(1.35); ctx.scale(0.62, 0.62); fillPath(SHELL2, () => eggPath(1)); ctx.restore();
    // 手里的蛋：先是白的蛋，再盖上还没剥掉的那截壳
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(-0.1); ctx.scale(es, es);
    peeled();
    const ta = lerp(0.02, 2.05, p);                                    // 壳的上沿退到哪儿
    fillPath(SHELL2, () => { eggPath(1.03, ta, Math.PI * 2 - ta); const [xr] = ept(ta, 1.03), [, yr] = ept(ta, 1.03); for (let i = 1; i < 6; i++) ctx.lineTo(lerp(-xr, xr, i / 6), yr + (i % 2 ? -22 : 14)); });
    SHARDS.forEach(([sx, sy, r], i) => { const q = clamp((p - 0.12 - i * 0.14) / 0.45); if (q > 0 && q < 1) fade(1 - q * q, () => shard(lerp(sx * 0.5, sx * 1.7, q), lerp(sy * 0.6, sy + 420 * q * q, q), r + q * 3, 1.1)); });
    if (close) { pen(BLUE, 8, [20, 16]); ctx.beginPath(); eggPath(1, -0.8, DT0); ctx.stroke(); ctx.setLineDash([]); }
    ctx.restore();
    if (!close) emote('what', ex + 250, ey - 300, clamp((u - 1.7) * 3), { size: 130 });
    // 你的手：从下面伸进来托着它
    const hr = { x: 290, y: 880, w: 500, h: 600 };
    fillR({ x: hr.x + 150, y: 1330, w: 200, h: 80 }, '#3D6FB6');
    fit(hr, ART.hand.w, ART.hand.h, () => ART.hand.draw({}), 'bottom');
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一颗剥好的水煮蛋，大头斜着缺了一块，一脸懵；四周是飞开的蛋壳。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#3FE0C8', '#075E78', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    for (const [x, y, r, s] of [[-380, -250, 0.4, 2.0], [-300, 250, -0.8, 1.6], [370, 280, 1.1, 1.9], [-420, 20, 1.6, 1.3], [400, -40, 0.2, 1.5], [250, -330, -0.4, 1.2]]) shard(x, y, r, s);
    oval(0, 372, 330, 40, '#04485C');
    ctx.save(); ctx.translate(S.wide ? 30 : 0, -10); ctx.rotate(-0.16); ctx.scale(2.2, 2.2);
    peeled();
    pen('#FFE23D', 7, [16, 13]); ctx.beginPath(); eggPath(1, -0.8, DT0); ctx.stroke(); ctx.setLineDash([]);
    ctx.rotate(0.16); face(0, 34, 62, 'surprised', { look: [0.5, -0.9], seed: 3 });
    ctx.restore();
    emote('what', 300, -300, 1, { size: 150 });
    ctx.restore();
  };

  // ---------- 片尾小图：蛋托里三颗大头朝上的蛋 ----------
  VIS.eggtray = (r, S, k) => {
    const s = Math.min(r.w / 560, r.h / 420), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.globalAlpha *= clamp(k);
    [-170, 0, 170].forEach((x, i) => egg(x, -30 + Math.sin(S.t * 2 + i) * 4, i === 1 ? 0.95 : 0.8, i === 1 ? 'happy' : null, { air: 0.3 + i * 0.2, cap: 1 }));
    fillPath(mix(COL.dim, COL.panel, 0.45), () => { ctx.roundRect(-270, 70, 540, 120, 26); });
    ctx.restore();
  };
})();
