'use strict';
// 抱娃做萝卜蹲为什么管用 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 sky + 画风 comic（每个实心形状自带黑边）。
// 角色：小警报（黄色小闹铃，「抱着走就不哭」那期的老朋友）——只认一上一下的颠，一停就响。比方：萝卜蹲像原地给计步器刷步数。
//   bob ：耳朵深处有个平衡器 → 抱着走路 = 一上一下的颠 → 信号一来少哭少动心跳慢 → 萝卜蹲一步没走，颠法一样（揭晓 / 反转）→ 老实验：上下比左右更安静，快比慢管用
//   stop：动着才有，一停就哭 → 动作要稳、托住头颈、绝不能使劲摇 → 动 5 分钟，睡着后再坐着抱 5–8 分钟再放
// moment：从你自己的眼睛看下去，怀里的他哭着，屋子一上一下——你在蹲（开场）；结尾是同一个画面，他睡着了。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#6B4630', SHIRT = '#4F8FE0', PANTS = '#3B4A6B', BLANKET = '#FFD98A', BELL = '#FFD23F', BELL2 = '#F2A93B', RED = '#E5484D', OKC = '#1F9D63', WALL = '#F6C56E', FLOOR = '#C98A4B', NIGHT = '#33407A', WOOD = '#B9783E';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };       // 细线、半透明的薄层不描黑边
  const limb = (x1, y1, x2, y2, w, c) => { const L = Math.hypot(x2 - x1, y2 - y1); ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(y2 - y1, x2 - x1)); fillR({ x: -w / 2, y: -w / 2, w: L + w, h: w }, c, w / 2); ctx.restore(); };
  const mark = (ok, x, y, s = 1) => noArt(() => {
    ctx.strokeStyle = ok ? OKC : RED; ctx.lineWidth = 18 * s; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (ok) { ctx.moveTo(x - 28 * s, y); ctx.lineTo(x - 6 * s, y + 24 * s); ctx.lineTo(x + 32 * s, y - 26 * s); }
    else { ctx.moveTo(x - 25 * s, y - 25 * s); ctx.lineTo(x + 25 * s, y + 25 * s); ctx.moveTo(x + 25 * s, y - 25 * s); ctx.lineTo(x - 25 * s, y + 25 * s); }
    ctx.stroke();
  });
  const dbl = (x, y, len, vert, c, lw = 14) => noArt(() => { if (vert) { arrow(x, y, x, y - len, c, lw, 1, 30); arrow(x, y, x, y + len, c, lw, 1, 30); } else { arrow(x, y, x - len, y, c, lw, 1, 30); arrow(x, y, x + len, y, c, lw, 1, 30); } });

  // ---------- 宝宝的头（有脸）；cry > 0 时张着嘴哭、掉眼泪 ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    noArt(() => {
      ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
      if (o.cry) { ctx.save(); ctx.globalAlpha *= 0.55 * o.cry; ctx.fillStyle = '#5FB6FF'; const d = (G.t * 1.6) % 1; ell(-R * 0.52, R * (0.2 + d * 0.5), R * 0.08, R * 0.12); ell(R * 0.52, R * (0.2 + ((d + 0.5) % 1) * 0.5), R * 0.08, R * 0.12); ctx.restore(); }
    });
    face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.cry ? 0.6 + 0.4 * Math.sin(G.t * 16) : o.talk, seed: o.seed ?? 7 });
    ctx.restore();
  }
  // 小警报：一只黄色的小闹铃。ring = 正在响
  function alarm(x, y, r, mood, ring = 0) {
    const sx = ring ? Math.sin(G.t * 42) * 7 * ring : 0;
    ctx.save(); ctx.translate(sx, 0);
    ctx.fillStyle = BELL2; ell(x - r * 0.62, y - r * 0.8, r * 0.34, r * 0.3); ell(x + r * 0.62, y - r * 0.8, r * 0.34, r * 0.3); ell(x - r * 0.5, y + r * 0.95, r * 0.2, r * 0.14); ell(x + r * 0.5, y + r * 0.95, r * 0.2, r * 0.14);
    ctx.fillStyle = BELL; ell(x, y, r, r);
    face(x, y + r * 0.04, Math.max(50, r * 0.64), mood, { seed: 9, look: [0.5, -0.3] });
    ctx.restore();
    if (ring > 0.3) noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 9; ctx.lineCap = 'round'; for (const sg of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(x + sg * r * 0.2, y - r * 0.2, r * (1.25 + i * 0.25), sg > 0 ? -0.9 : Math.PI - 0.1, sg > 0 ? 0.1 : Math.PI + 0.9); ctx.stroke(); } });
  }
  // 抱着娃的大人（正面）：原点在两脚中间的地面。q = 蹲下去多少（0..1），step = 走路时两脚交替抬起的相位（null = 不走），mood = 怀里宝宝的表情
  function parent(q, step, mood, o = {}) {
    const l = 150, h = 2 * l * (1 - 0.42 * q), hipY = -h;
    [-1, 1].forEach(sg => {
      const lift = step == null ? 0 : Math.max(0, Math.sin(step + (sg > 0 ? 0 : Math.PI))) * 34;
      const fx = sg * 74, fy = -lift, hx = sg * 46, mx = (fx + hx) / 2, my = (fy + hipY) / 2, half = Math.hypot(fx - hx, fy - hipY) / 2, d = Math.sqrt(Math.max(0, l * l - half * half));
      limb(hx, hipY, mx + sg * d, my, 60, PANTS); limb(mx + sg * d, my, fx, fy - 14, 54, PANTS);
      ctx.fillStyle = '#F4F1EA'; ell(fx + sg * 14, fy - 4, 52, 24);
    });
    fillR({ x: -100, y: hipY - 262, w: 200, h: 290 }, SHIRT, 64);
    ctx.fillStyle = BLANKET; ell(14, hipY - 150, 132, 84);
    baby(-74, hipY - 196, 70, mood, { tilt: -0.25, cry: o.cry, seed: 4 });
    limb(-96, hipY - 220, -40, hipY - 96, 52, SHIRT); limb(96, hipY - 220, 90, hipY - 110, 52, SHIRT); limb(90, hipY - 104, -10, hipY - 84, 50, SHIRT);
    ctx.fillStyle = SKIN; ell(0, hipY - 340, 80, 82);
    ctx.fillStyle = HAIR; ctx.beginPath(); ctx.arc(0, hipY - 356, 84, Math.PI * 1.02, Math.PI * 1.98); ctx.closePath(); ctx.fill();
    face(0, hipY - 326, 52, o.tired ? 'dizzy' : 'sleepy', { seed: 2 });
    return hipY;
  }
  // 平衡器收到的信号：一条一上一下的波；amp(τ) 给出那个时刻颠得多厉害
  function trace(r, t, amp, color) {
    card(r, {});
    noArt(() => {
      ctx.strokeStyle = COL.faint; ctx.lineWidth = 4; ctx.setLineDash([14, 14]); ctx.beginPath(); ctx.moveTo(r.x + 250, r.y + r.h / 2); ctx.lineTo(r.x + r.w - 40, r.y + r.h / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = color; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
      const x0 = r.x + 250, x1 = r.x + r.w - 50, v = 230;
      for (let x = x0; x <= x1; x += 8) { const tau = t - (x1 - x) / v, y = r.y + r.h / 2 - Math.sin(tau * 6.6) * 62 * amp(tau); x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
      ctx.stroke();
    });
  }
  // 摇篮：dx / dy 是它被晃到哪儿
  function cradle(x, y, dx, dy, mood, cry) {
    ctx.save(); ctx.translate(x + dx, y + dy);
    baby(0, -70, 92, mood, { cry, seed: x });
    ctx.fillStyle = BLANKET; ell(0, 30, 150, 70);
    ctx.fillStyle = WOOD; ctx.beginPath(); ctx.moveTo(-190, 0); ctx.lineTo(190, 0); ctx.quadraticCurveTo(170, 150, 0, 160); ctx.quadraticCurveTo(-170, 150, -190, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // ======================================================================================= bob：上下才算数
  // 0 耳朵深处有个平衡器  1 抱着走：一上一下的颠  2 信号一来：少哭少动心跳慢  3 萝卜蹲一步没走，可颠法一样（揭晓）  4 老实验：上下颠比左右晃更安静，快比慢管用
  HERO.bob = S => {
    const t = S.t, walk = E.io(S.B(1, 0.6)), lab = E.io(S.B(4, 0.6)), squatOn = S.B(3, 0.4), calm = S.B(2, 0.5);
    // ---- 0：他的头，耳朵里的平衡器
    fade(1 - walk, () => {
      baby(CX - 90, 650, 250, 'sad', { look: [0.6, 0.2] });
      const k = S.W(0, '平衡器', 0.4), bx = 800, by = 1010;
      noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(CX + 150, 690); ctx.lineTo(bx - 90, by - 110); ctx.stroke(); ctx.setLineDash([]); });
      popAt(bx, by, k, () => {
        ctx.fillStyle = COL.panel; ell(bx, by, 180, 180);
        const tilt = Math.sin(t * 3.2) * 0.28;
        at(bx, by, tilt, 1, () => { fillR({ x: -128, y: -34, w: 256, h: 68 }, COL.blue, 34); noArt(() => { fillR({ x: -44, y: -34, w: 8, h: 68 }, '#FFFFFF', 0, 0.8); fillR({ x: 36, y: -34, w: 8, h: 68 }, '#FFFFFF', 0, 0.8); }); ctx.fillStyle = '#FFFFFF'; ell(-tilt * 300, 0, 26, 26); });
        txt('像个水平仪', bx, by + 110, { size: 32, weight: 800, color: COL.dim, align: 'center' });
      });
      popAt(bx, by + 235, k, () => chip('平衡器', bx, by + 235, COL.ink, 1, 48, COL.bg));
      popAt(300, 1150, S.W(0, '知道', 0.4), () => chip('怎么动 · 它都知道', 300, 1150, COL.accent, 1, 44));
    });
    // ---- 1–3：抱着走 → 萝卜蹲，下面是平衡器收到的信号
    fade(walk * (1 - lab), () => {
      const sq = squatOn > 0, ph = t * 6.6, q = sq ? 0.5 - 0.5 * Math.cos(ph) : 0, bobY = sq ? 0 : -Math.abs(Math.sin(ph / 2)) * 26;
      // 地面：走路时地上的条纹往后退，蹲的时候不动
      const gx = sq ? 0 : (t * 260) % 180;
      noArt(() => { fillR({ x: 70, y: 880, w: 940, h: 26 }, COL.faint, 13); ctx.fillStyle = COL.dim; for (let i = -1; i < 7; i++) fillR({ x: 90 + i * 180 - gx + 180, y: 884, w: 70, h: 18 }, COL.dim, 9, 0.5); });
      at(CX + 130, 880 + bobY, 0, 0.8, () => parent(q, sq ? null : ph / 2, calm > 0.5 ? 'sleepy' : 'sad', { cry: calm > 0.5 ? 0 : 1, tired: sq }));
      dbl(250, 600, 100, true, COL.accent, 16);
      chip(sq ? '萝卜蹲 · 原地' : '抱着走', 250, 330, sq ? COL.hot : COL.ink, 1, 46, sq ? COL.on : COL.bg);
      popAt(250, 430, sq ? S.W(3, '一步', 0.35) : 0, () => chip('一步没走', 250, 430, COL.panel, 1, 40, COL.ink));
      // 信号面板
      const R = { x: 80, y: 930, w: 920, h: 380 };
      trace(R, t, () => 1, COL.accent);
      alarm(205, 1110, 86, calm > 0.5 ? 'sleepy' : 'surprised', 0);
      if (!S.cover) emote('zzz', 300, 1000, calm, { size: 70 });
      txt('平衡器收到的', 560, 985, { size: 34, weight: 800, color: COL.dim });
      popAt(780, 1060, S.W(1, '一上一下', 0.4) * (1 - calm), () => chip('一上一下', 780, 1060, COL.accent, 1, 46));
      popAt(650, 1255, S.W(2, '少哭', 0.4) * (1 - squatOn), () => chip('少哭 · 少动 · 心跳慢', 650, 1255, OKC, 1, 42, '#FFFFFF'));
      popAt(680, 1255, S.W(3, '以为', 0.35), () => chip('颠法一样 · 它当你在走', 680, 1255, COL.hot, 1, 42));
      if (!S.cover) bubble('在*赶路*吧', 230, 1010, { k: E.out(S.W(3, '以为', 0.4)) * (1 - S.W(3, '以为', 0.4, 0) * S.B(4, 0.3)), side: 1, size: 42 });
    });
    // ---- 4：老实验——上下颠 vs 左右晃
    fade(lab, () => {
      const w = Math.sin(t * 6.6), win = S.W(4, '更容易', 0.4), fast = S.W(4, '快一点', 0.4);
      chip('两个月的宝宝', CX, 320, COL.ink, 1, 44, COL.bg);
      cradle(300, 620, 0, w * 44, win > 0.3 ? 'sleepy' : 'neutral', 0); dbl(300, 880, 70, true, COL.accent, 16);
      cradle(780, 620, w * 44, 0, 'sad', 0.7); dbl(780, 880, 80, false, COL.dim, 16);
      chip('上下颠', 300, 1010, COL.accent, 1, 50); chip('左右晃', 780, 1010, COL.panel, 1, 50, COL.ink);
      popAt(300, 1110, win, () => { chip('更容易安静', 300, 1110, OKC, 1, 46, '#FFFFFF'); mark(true, 470, 1000, 1.3); });
      if (!S.cover) emote('zzz', 410, 470, win, { size: 80 });
      popAt(CX, 1215, fast, () => chip('颠快一点 · 比慢的管用', CX, 1215, COL.hot, 1, 46));
      txt('1969、1973 年的小样本实验', CX, 1295, { size: 30, color: COL.dim, align: 'center' });
    });
  };

  // ======================================================================================= stop：一停就哭
  // 0 动作要稳、托住头和脖子，绝不能使劲摇（转给）  1 动着才有，一停信号断了他又哭  2 动够 5 分钟，睡着后再坐着抱 5–8 分钟，再放下
  HERO.stop = S => {
    const t = S.t, halt = E.io(S.B(1, 0.6)), plan = E.io(S.B(2, 0.6));
    // ---- 1：动着才有，一停就哭
    fade(halt * (1 - plan), () => {
      const tStop = S.cues[1].t0 + S.cues[1].dur * 0.5, stopped = clamp((t - tStop) / 0.5), woke = clamp((t - tStop - 0.6) / 0.4), ph = Math.min(t, tStop) * 6.6, q = (0.5 - 0.5 * Math.cos(ph)) * (1 - stopped);
      noArt(() => fillR({ x: 70, y: 880, w: 940, h: 26 }, COL.faint, 13));
      at(CX + 130, 880, 0, 0.8, () => parent(q, null, woke > 0.5 ? 'sad' : 'sleepy', { cry: woke > 0.5 ? 1 : 0, tired: true }));
      chip(stopped > 0.5 ? '停了' : '萝卜蹲', 250, 330, stopped > 0.5 ? COL.ink : COL.hot, 1, 46, stopped > 0.5 ? COL.bg : COL.on);
      if (stopped < 0.5) dbl(250, 600, 100, true, COL.accent, 16);
      const R = { x: 80, y: 930, w: 920, h: 380 };
      trace(R, t, tau => clamp((tStop - tau) / 0.25), woke > 0.5 ? RED : COL.accent);
      alarm(205, 1110, 86, woke > 0.5 ? 'angry' : stopped > 0.5 ? 'surprised' : 'sleepy', woke);
      if (!S.cover) { emote('zzz', 300, 1000, 1 - stopped, { size: 70 }); emote('bang', 320, 990, woke, { size: 90 }); }
      txt('平衡器收到的', 350, 985, { size: 34, weight: 800, color: COL.dim });
      popAt(790, 1050, stopped, () => chip('不颠了', 790, 1050, COL.ink, 1, 40, COL.bg));
      popAt(680, 1255, woke, () => chip('一停 · 信号断了', 680, 1255, RED, 1, 46, '#FFFFFF'));
    });
    // ---- 1：稳，托住头和脖子；绝不能使劲摇
    fade(1 - halt, () => {
      const no = S.W(0, '绝不能', 0.4);
      // 他躺在你的臂弯里：一只手托在后脑勺和脖子下面
      ctx.fillStyle = BLANKET; ell(CX + 150, 800, 300, 170);
      ctx.fillStyle = SHIRT; ell(CX - 150, 880, 250, 120);
      ctx.fillStyle = SKIN; ell(CX - 235, 760, 150, 96);
      baby(CX - 190, 600, 190, 'sleepy', { tilt: -0.15 });
      noArt(() => { ctx.strokeStyle = OKC; ctx.lineWidth = 14; ctx.setLineDash([26, 16]); ctx.beginPath(); ctx.ellipse(CX - 215, 745, 200, 130, 0, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); });
      popAt(CX + 190, 400, S.W(0, '稳', 0.35), () => chip('稳稳地', CX + 190, 400, OKC, 1, 54, '#FFFFFF'));
      popAt(CX - 120, 1010, S.W(0, '托住', 0.35), () => chip('托住头和脖子', CX - 120, 1010, OKC, 1, 50, '#FFFFFF'));
      popAt(CX, 1190, no, () => { chip('绝不能使劲摇', CX - 40, 1190, RED, 1, 60, '#FFFFFF'); mark(false, CX + 300, 1190, 1.5); });
    });
    // ---- 2：三步
    fade(plan, () => {
      const K = [S.W(2, '五分钟', 0.4), S.W(2, '坐着', 0.4), S.W(2, '再放', 0.4)], NAME = ['稳稳地动', '坐着再抱', '再放下'], NUM = ['约 5 分钟', '睡着后 5–8 分钟', '太早放容易醒'];
      const ICON = [
        (x, y) => { alarm(x, y, 70, 'sleepy'); dbl(x + 120, y, 56, true, COL.accent, 12); },
        (x, y) => { fillR({ x: x - 70, y: y - 80, w: 30, h: 150 }, WOOD, 10); fillR({ x: x - 70, y: y + 10, w: 150, h: 34 }, WOOD, 12); fillR({ x: x + 50, y: y + 30, w: 28, h: 60 }, WOOD, 8); ctx.fillStyle = BLANKET; ell(x + 14, y - 26, 62, 42); },
        (x, y) => { fillR({ x: x - 100, y: y - 10, w: 200, h: 80 }, WOOD, 16); noArt(() => { ctx.strokeStyle = WOOD; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x - 80 + i * 40, y - 12); ctx.lineTo(x - 80 + i * 40, y - 70); ctx.stroke(); } }); },
      ];
      NAME.forEach((name, i) => {
        const y = 420 + i * 290;
        popAt(CX, y, K[i], () => { card({ x: 100, y: y - 120, w: 880, h: 240 }, {}); ICON[i](250, y); txt(name, 430, y - 8, { size: 62, weight: 900, color: COL.ink }); txt(NUM[i], 430, y + 62, { size: 44, weight: 800, color: i === 2 ? COL.dim : COL.accent }); });
        if (i < 2) noArt(() => arrow(CX, y + 128, CX, y + 164, COL.ink, 12, K[i + 1], 26));
      });
      txt('2022 年的研究（21 个宝宝）给的建议', CX, 1298, { size: 30, color: COL.dim, align: 'center' });
    });
  };

  // ======================================================================================= moment：你在蹲，怀里的他
  // 开场（'open'）：从你自己的眼睛看下去——怀里的他张着嘴哭，屋子一上一下地晃（你在蹲），一秒多以后他愣住、安静下来。结尾（'close'）：同一个画面，他睡着了，屋子不动了。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, cryK = close ? 0 : 1 - clamp((u - 2.0) / 0.3), calm = close ? 1 : clamp((u - 2.9) / 0.5);
    const bob = close ? 0 : Math.sin(u * 6.6) * 70;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 屋子：暖黄的墙、夜里的窗、地板——它在动，说明你在一上一下
    ctx.save(); ctx.translate(0, bob);
    fillR({ x: -20, y: -200, w: W + 40, h: 1100 }, WALL, 0); fillR({ x: -20, y: 880, w: W + 40, h: 800 }, FLOOR, 0);
    fillR({ x: 640, y: 250, w: 330, h: 400 }, NIGHT, 26); ctx.fillStyle = '#FFE9A3'; ell(880, 350, 46, 46);
    noArt(() => { ctx.fillStyle = '#FFFFFF'; fillR({ x: 796, y: 250, w: 14, h: 400 }, '#FFFFFF', 0); fillR({ x: 640, y: 440, w: 330, h: 14 }, '#FFFFFF', 0); });
    fillR({ x: 110, y: 300, w: 230, h: 230 }, '#FFFFFF', 115); txt(close ? '3:10' : '2:47', 225, 438, { size: 64, weight: 900, fam: F.disp, color: NIGHT, align: 'center' });
    ctx.restore();
    if (!close) noArt(() => { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.globalAlpha = 0.75; for (const x of [120, 200, 900, 980]) { ctx.beginPath(); ctx.moveTo(x, 700 - bob * 0.6); ctx.lineTo(x, 790 - bob * 0.6); ctx.stroke(); } ctx.globalAlpha = 1; });
    // 怀里的他，和你的两条胳膊（不动：你和他一起在动）
    ctx.fillStyle = BLANKET; ell(CX + 60, 1180, 470, 300);
    limb(-40, 1330, 380, 1130, 170, SHIRT); limb(W + 40, 1330, 700, 1150, 170, SHIRT);
    ctx.fillStyle = SKIN; ell(400, 1110, 110, 70); ell(690, 1130, 110, 70);
    baby(CX, 790, 290, calm > 0.5 ? 'sleepy' : cryK > 0.5 ? 'sad' : 'surprised', { cry: cryK > 0.5 ? 1 : 0, look: [0, -0.4] });
    if (!close) { emote('anger', CX + 360, 760, cryK > 0.5 ? 1 : 0, { size: 150 }); emote('what', CX + 360, 760, cryK > 0.5 ? 0 : 1 - calm, { size: 150 }); }
    emote('zzz', CX + 360, 740, calm, { size: 150 });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：蹲到一半、累得眼冒金星的大人，怀里的娃睡得正香。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#3CCFBE', '#075E6B', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    at(-40, 520, 0, 1.5, () => parent(0.8, null, 'sleepy', { tired: true }));
    noArt(() => { arrow(370, 80, 370, -150, '#FFE23D', 34, 1, 90); arrow(370, 80, 370, 310, '#FFE23D', 34, 1, 90); });
    emote('sweat', -300, -330, 1, { size: 150 }); emote('zzz', -360, -60, 1, { size: 140, color: '#FFFFFF' });
    ctx.restore();
  };
})();
