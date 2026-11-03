'use strict';
// 「棉服」里面没有棉，是假货吗 —— 竖屏（1080×1920）。内容画在 SAFE 里：x 70..1010，y 240..1320。
// air：剪开棉服，暖的是絮棉锁住的不动的空气层；fibers：棉花扁带子（压塌、吸水、板结） vs 聚酯圆丝（卷曲中空、弹回来、不吸水）；
// moment：双十一快递拆箱，翻开内侧水洗标；cover：扒在“水洗标”卡上的棉服。
// 风格 kraft + 画风 cutout：每样东西画成几块平涂彩纸叠在一起（实心色自带软投影），不描边；
// 细节用压在上面的纸板色（COL.bg）细线；标签用 pill()（和纸胶带）；大字 *强调* 会变彩纸。
(() => {
  const INK = () => COL.ink, RED = () => COL.hot, SUN = () => COL.sun, TEAL = () => COL.mint, BLUE = () => COL.blue, PAPER = () => COL.panel;
  const JK = '#9DBFCE', JK2 = '#7FA6B8', JK3 = '#6E93A6';            // 棉服面料的灰蓝
  const BAT = '#F7F1E2', BAT2 = '#E4DAC2';                          // 絮棉的米白
  const pen = (c, lw = 5) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'left', weight = 700) => { if (a > 0.01) txt(s, x, y, { size, weight, color: c, align, alpha: clamp(a) }); };
  const big = (s, x, y, a, size = 72) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a); segsA(rich(s), x, y, { size, weight: 800, align: 'center' }); ctx.restore(); } };
  const tape = (s, x, y, c, a = 1, size = 36, align = 'center') => { if (a > 0.01) pill(s, x, y, { bg: c, size, align, alpha: clamp(a) }); };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.15);

  // ---------- 棉服（剪出来的灰蓝纸样）：(cx, cy) 是胸围中心，s 缩放 ----------
  function jacket(cx, cy, s = 1, o = {}) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    const c = o.color || JK;
    // 两只袖子
    fillPath(c, () => { ctx.moveTo(-196, -130); ctx.quadraticCurveTo(-316, -96, -330, 30); ctx.quadraticCurveTo(-334, 92, -286, 96); ctx.lineTo(-228, 92); ctx.quadraticCurveTo(-240, -20, -206, -96); });
    fillPath(c, () => { ctx.moveTo(196, -130); ctx.quadraticCurveTo(316, -96, 330, 30); ctx.quadraticCurveTo(334, 92, 286, 96); ctx.lineTo(228, 92); ctx.quadraticCurveTo(240, -20, 206, -96); });
    // 身片：圆肩、微收的摆
    fillPath(c, () => { ctx.moveTo(-200, -120); ctx.quadraticCurveTo(-206, -190, -110, -206); ctx.quadraticCurveTo(-40, -216, 0, -216); ctx.quadraticCurveTo(40, -216, 110, -206); ctx.quadraticCurveTo(206, -190, 200, -120); ctx.lineTo(196, 96); ctx.quadraticCurveTo(100, 116, 0, 114); ctx.quadraticCurveTo(-100, 116, -196, 96); });
    // 绗缝：四条横向的鼓棱（纸板色细线做细节）
    pen(COL.bg, 6); ctx.beginPath();
    for (let i = 0; i < 4; i++) { const y = -120 + i * 56; ctx.moveTo(-192 + i * 2, y); ctx.quadraticCurveTo(0, y + 18, 192 - i * 2, y); }
    ctx.stroke();
    for (let i = 0; i < 3; i++) { const y = -96 + i * 52; pen(COL.bg, 4); ctx.beginPath(); ctx.moveTo(-250, y + 20); ctx.quadraticCurveTo(-278, y + 26, -300, y + 18); ctx.moveTo(250, y + 20); ctx.quadraticCurveTo(278, y + 26, 300, y + 18); ctx.stroke(); }
    // 领口：翻开的小立领 + 中缝拉链
    pen(COL.bg, 7); ctx.beginPath(); ctx.moveTo(0, -204); ctx.lineTo(0, 108); ctx.stroke();
    fillPath(JK3, () => { ctx.moveTo(-70, -216); ctx.lineTo(-14, -190); ctx.lineTo(-14, -160); ctx.lineTo(-84, -186); });
    fillPath(JK3, () => { ctx.moveTo(70, -216); ctx.lineTo(14, -190); ctx.lineTo(14, -160); ctx.lineTo(84, -186); });
    ctx.restore();
  }

  // ---------- 水洗标：白纸小牌，(cx,cy) 中心，rot 旋转，big 内容行 ----------
  function washtag(cx, cy, w, h, rot, lines, o = {}) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot || 0);
    fillPath(PAPER(), () => ctx.roundRect(-w / 2, -h / 2, w, h, 10));
    ctx.fillStyle = COL.bg; ctx.beginPath(); ctx.arc(-w / 2 + 22, -h / 2 + 22, 8, 0, 7); ctx.fill();
    if (o.string !== false) { pen(COL.ink, 3); ctx.beginPath(); ctx.moveTo(-w / 2 + 22, -h / 2 + 22); ctx.quadraticCurveTo(-w / 2 - 30, -h / 2 - 30, -w / 2 - 66, -h / 2 - 10); ctx.stroke(); }
    lines.forEach((ln, i) => {
      const [s, sz, c, wgt] = ln;
      txt(s, -w / 2 + 28, -h / 2 + 66 + i * (sz + 16), { size: sz, weight: wgt || 600, color: c || INK(), align: 'left' });
    });
    ctx.restore();
  }

  // ---------- 一团圆纸似的絮棉团：(cx,cy)，rx/ry 半径，n 朵 ----------
  function batt(cx, cy, rx, ry, o = {}) {
    const n = o.n || 7, seed = o.seed || 3, r = mulberry(seed);
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = o.color || BAT;
    const puff = (x, y, pr) => { ctx.beginPath(); ctx.arc(x, y, pr, 0, 7); ctx.fill(); };
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2 + r() * 0.4;
      puff(Math.cos(a) * rx * 0.62, Math.sin(a) * ry * 0.62, Math.min(rx, ry) * (0.42 + r() * 0.2));
    }
    puff(0, 0, Math.min(rx, ry) * 0.62);
    ctx.restore();
  }

  // ---------- 一条棉纤维：压扁的带子，中间拧了一下 ----------
  function cottonFiber(cx, cy, len, w, o = {}) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(o.rot || 0);
    const c = o.color || BAT, L = len / 2, W2 = w / 2;
    ctx.fillStyle = c;
    ctx.beginPath();
    // 左段：平躺的宽带
    ctx.moveTo(-L, -W2); ctx.quadraticCurveTo(-L * 0.45, -W2 * 1.1, -L * 0.12, -W2 * 0.16);
    ctx.lineTo(-L * 0.12, W2 * 0.16); ctx.quadraticCurveTo(-L * 0.45, W2 * 1.1, -L, W2);
    ctx.fill();
    // 右段：拧过 90° 的窄带
    ctx.beginPath();
    ctx.moveTo(L * 0.12, -W2 * 0.16); ctx.quadraticCurveTo(L * 0.5, -W2 * 0.3, L, -W2 * 0.34);
    ctx.lineTo(L, W2 * 0.34); ctx.quadraticCurveTo(L * 0.5, W2 * 0.3, L * 0.12, W2 * 0.16);
    ctx.fill();
    // 拧折处 + 带面上的两条边线（纸板色细节）
    pen(mix(c, COL.bg, 0.55), 4); ctx.beginPath();
    ctx.moveTo(-L * 0.9, -W2 * 0.4); ctx.quadraticCurveTo(-L * 0.4, -W2 * 0.45, -L * 0.14, -W2 * 0.06);
    ctx.moveTo(-L * 0.9, W2 * 0.4); ctx.quadraticCurveTo(-L * 0.4, W2 * 0.45, -L * 0.14, W2 * 0.06);
    ctx.moveTo(L * 0.2, -W2 * 0.2); ctx.quadraticCurveTo(L * 0.55, -W2 * 0.24, L * 0.88, -W2 * 0.26);
    ctx.moveTo(L * 0.2, W2 * 0.2); ctx.quadraticCurveTo(L * 0.55, W2 * 0.24, L * 0.88, W2 * 0.26);
    ctx.stroke();
    ctx.restore();
  }

  // ---------- 一滴水 ----------
  function drop(cx, cy, s, c, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.fillStyle = c; ctx.beginPath();
    ctx.moveTo(0, -26); ctx.quadraticCurveTo(20, 2, 14, 16); ctx.quadraticCurveTo(8, 30, 0, 30);
    ctx.quadraticCurveTo(-8, 30, -14, 16); ctx.quadraticCurveTo(-20, 2, 0, -26);
    ctx.fill(); ctx.restore();
  }

  // ---------- 按压板：从上面压下来的一块厚纸板 ----------
  function press(cx, y, w, a, o = {}) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= clamp(a);
    fillPath(INK(), () => ctx.roundRect(cx - w / 2, y - 40, w, 40, 8));
    fillPath(INK(), () => ctx.roundRect(cx - 26, y - 108, 52, 70, 8));
    ctx.restore();
  }

  // ---------- 手（第一视角，从画面下方伸进来） ----------
  function hand(x, y, s, rot, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= clamp(a); ctx.translate(x, y); ctx.rotate(rot || 0);
    fit({ x: -150 * s, y: -430 * s, w: 300 * s, h: 440 * s }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#4A7BA6' }), 'bottom');
    ctx.restore();
  }

  // =====================================================================================
  // moment：双十一快递刚到——纸箱、拖出来一半的棉服、翻开的水洗标。open 时前两秒就有动作，close 停在最后。
  // =====================================================================================
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const open = close ? 1 : E.io(clamp(u / 1.4));              // 箱盖翻开
    const pull = close ? 1 : E.io(clamp((u - 0.4) / 1.0));      // 棉服从箱里被提出来
    const flip = close ? 1 : E.io(clamp((u - 1.2) / 0.9));      // 水洗标翻到正面
    const chip = close ? 1 : E.out(clamp((u - 1.9) / 0.6));     // 商品名纸条贴上
    const pat = close ? 0 : Math.sin(clamp((u - 2.2) / 0.7) * Math.PI); // 到手先捏一下、蓬回来
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const BX = 540, BY = 1010, BW = 640, BH = 300;
    // 快递箱：后帮 + 两个翻开的箱盖（牛皮纸深色块）
    fillPath('#8A5A28', () => ctx.roundRect(BX - BW / 2, BY - BH / 2, BW, BH, 16));
    fillPath('#7A4C1F', () => { ctx.moveTo(BX - BW / 2, BY - BH / 2); ctx.lineTo(BX - BW / 2 - 120, BY - BH / 2 - 90 - open * 60); ctx.lineTo(BX - BW / 2 - 30, BY - BH / 2 - 120 - open * 60); ctx.lineTo(BX - BW / 2 + 40, BY - BH / 2); });
    fillPath('#7A4C1F', () => { ctx.moveTo(BX + BW / 2, BY - BH / 2); ctx.lineTo(BX + BW / 2 + 120, BY - BH / 2 - 90 - open * 60); ctx.lineTo(BX + BW / 2 + 30, BY - BH / 2 - 120 - open * 60); ctx.lineTo(BX + BW / 2 - 40, BY - BH / 2); });
    // 棉服：从箱口被提出来（下半截还埋在箱里）
    const jy = lerp(BY + 150, 700, pull) + pat * 12;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, BY - 30); ctx.clip();
    jacket(BX, jy, 1.06, {});
    ctx.restore();
    // 快递单贴在箱子正面：印着商品名
    if (chip > 0.01) { ctx.save(); ctx.globalAlpha *= chip; ctx.translate(BX - 235, BY + 46); ctx.rotate(-0.05); fillPath(PAPER(), () => ctx.roundRect(-170, -44, 340, 88, 6)); note('冬季加厚棉服', 0, 14, INK(), 1, 40, 'center', 800); ctx.restore(); }
    // 水洗标：别在领口内侧的那张小白牌，翻到镜头前
    if (flip > 0.01) {
      const fx = BX + 175, fy = jy - 190;
      ctx.save(); ctx.translate(fx, fy); ctx.rotate(lerp(-1.5, 0.1, flip)); ctx.globalAlpha *= Math.min(1, flip * 2);
      ctx.scale(lerp(0.4, 1, flip), 1);
      const w = 330, h = 216;
      fillPath(PAPER(), () => ctx.roundRect(-w / 2, -h / 2, w, h, 10));
      note('填充物', -w / 2 + 26, -h / 2 + 58, INK(), 1, 40, 'left', 600);
      note('聚酯纤维 100%', -w / 2 + 26, -h / 2 + 118, INK(), 1, 46, 'left', 800);
      note('面料 聚酯纤维', -w / 2 + 26, -h / 2 + 176, COL.dim, 1, 30, 'left', 500);
      ctx.restore();
      // 翻过来的那根缝线
      pen(COL.ink, 4); ctx.beginPath(); ctx.moveTo(BX + 60, jy - 168); ctx.quadraticCurveTo(BX + 120, jy - 196, fx - 140, fy - 40); ctx.stroke();
    }
    // 你的手：托住衣服下摆
    hand(BX - 40, 1340 - pull * 240 + (1 - pull) * 500 + pat * 12, 1.1, -0.12, close ? 1 : E.out(clamp((u - 0.7) / 0.6)));
    ctx.restore();
  };

  // =====================================================================================
  // air：剪开棉服——暖的是絮棉锁住的那层不动的空气
  //   上半：衣片像书一样翻开，露出里面的絮棉，絮棉里一个个小空隙
  //   下半：放大看——身体的热撞在空气层上弹回去，外面的冷进不来；谁撑住这层空气谁暖
  // =====================================================================================
  HERO.air = S => {
    const k0 = E.out(S.B(0, 0.6));
    const cut = E.io(S.B(0, 1.0, 0.25));                       // 剪开、翻开
    const cells = E.out(S.W(0, '空气', 0.5));                  // “不动的空气”→ 空隙亮
    const zoom = E.io(S.B(1, 0.9, 0.2));                       // 下半屏放大
    const still = E.out(S.W(1, '不流动', 0.5));
    const slow = E.out(S.W(1, '热就散得慢', 0.6));
    const k2 = E.out(S.B(2, 0.6));
    const win = E.back(clamp(S.W(2, '撑得稳', 0.45)));
    if (S.cover) { /* 封面只画翻开的衣服和絮棉 */ }
    const JX = 540, JY = 560;
    // 外层衣片：左右两半向外翻开，蓝边把白絮棉框在中间
    ctx.save(); ctx.globalAlpha *= k0;
    const flap = cut * 0.42;
    ctx.save(); ctx.translate(JX, JY); ctx.rotate(-flap); jacket(-215, 70, 0.72, {}); ctx.restore();
    ctx.save(); ctx.translate(JX, JY); ctx.rotate(flap); jacket(215, 70, 0.72, {}); ctx.restore();
    ctx.restore();
    // 露出来的絮棉芯
    const coreA = clamp(cut * 1.4 - 0.2);
    if (coreA > 0.01) {
      ctx.save(); ctx.globalAlpha *= k0 * coreA;
      batt(JX, JY + 30, 185, 175, { n: 9, seed: 5 });
      // 絮棉里的空气小空隙
      const r = mulberry(11);
      for (let i = 0; i < 7; i++) {
        const a = r() * Math.PI * 2, d = r() * 0.62;
        const x = JX + Math.cos(a) * 185 * d, y = JY + 30 + Math.sin(a) * 170 * d, rr2 = 24 + r() * 16;
        ctx.save(); ctx.globalAlpha *= cells;
        ctx.fillStyle = SUN(); ctx.beginPath(); ctx.arc(x, y, rr2 * (0.8 + Math.sin(S.t * 2.4 + i) * 0.06), 0, 7); ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    tape('絮棉', JX - 300, JY + 150, PAPER(), k0 * coreA, 34);
    tape('不动的空气', JX + 255, JY - 90, SUN(), cells, 36);
    // 下半屏：放大一格——热撞在空气层上弹回去
    const P = { x: 110, y: 900, w: 860, h: 380 };
    if (zoom > 0.01) {
      ctx.save(); ctx.globalAlpha *= zoom;
      card(P, {});
      // 中间一堵“空气层”：一排小空隙
      const ax = P.x + P.w / 2 - 130, aw = 260;
      fillPath(BAT, () => ctx.roundRect(ax, P.y + 50, aw, P.h - 100, 24));
      for (let i = 0; i < 6; i++) { const yy = P.y + 96 + i * 46; ctx.fillStyle = SUN(); ctx.beginPath(); ctx.arc(ax + aw / 2, yy, 15, 0, 7); ctx.fill(); }
      // 左：身上的热，红箭头撞上来折回去；右：外面的冷，蓝箭头被挡在外面
      const bounce = (x0, y0, dir, c, p, on) => {
        if (on <= 0.01) return;
        const len = 130 * p;
        ctx.save(); ctx.globalAlpha *= on; pen(c, 9);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + dir * len, y0); ctx.stroke();
        if (p > 0.85) { const bx = x0 + dir * len; ctx.beginPath(); ctx.moveTo(bx, y0); ctx.quadraticCurveTo(bx + dir * 8, y0 - 26, bx - dir * 56, y0 - 34); ctx.stroke();
          ctx.fillStyle = c; ctx.save(); ctx.translate(bx - dir * 56, y0 - 34); ctx.rotate(dir > 0 ? Math.PI * 0.8 : Math.PI * 0.2); tri(0, 0, -14, -9, -14, 9); ctx.restore(); }
        ctx.restore();
      };
      const cyc = (S.t * 0.55) % 1;
      const pHot = slow > 0 ? Math.min(1, cyc * 1.5) : cyc;
      bounce(P.x + 66, P.y + 120, 1, RED(), still > 0 ? 1 : cyc, zoom);
      bounce(P.x + 66, P.y + 210, 1, RED(), Math.max(0, cyc - 0.25), zoom * (1 - slow * 0.0));
      bounce(P.x + P.w - 66, P.y + 140, -1, BLUE(), Math.max(0, cyc - 0.1), zoom);
      bounce(P.x + P.w - 66, P.y + 260, -1, BLUE(), Math.max(0, cyc - 0.4), zoom);
      ctx.restore();
      note('身上的热', P.x + 66, P.y + 66, RED(), zoom * still, 34, 'left');
      note('外面的冷', P.x + P.w - 66, P.y + 66, BLUE(), zoom * still, 34, 'right');
      note('被关住的空气跑不动', ax + aw / 2, P.y + P.h - 34, INK(), zoom * still, 34, 'center');
    }
    big('撑住空气层 ≈ *暖*', 540, 1335, win, 74);
  };

  // =====================================================================================
  // fibers：棉花（扁带子·吸水·塌成一块）vs 聚酯纤维（圆丝·小弹簧·中空·弹回来）
  //   cue0 上半放实拍棉花，下半摆好两列；cue1-2 左列：带子+吸水+压塌；cue3-4 右列：圆丝弹簧+回弹+水珠滚走
  // =====================================================================================
  HERO.fibers = S => {
    const k0 = E.out(S.B(0, 0.5));
    const phA = E.out(S.B(0, 0.6));                            // 实拍棉花
    const setup = E.out(S.B(0, 0.9, 0.5));
    const k1 = E.out(S.B(1, 0.6)), flat = E.out(S.W(1, '带子', 0.4)), wet = E.io(S.W(1, '吸水', 0.6));
    const k2 = E.out(S.B(2, 0.6)), squash = E.io(S.W(2, '塌', 0.7)), tan = E.out(S.W(2, '弹', 0.4));
    const k3 = E.out(S.B(3, 0.6)), spring = E.out(S.W(3, '小弹簧', 0.5)), hollow = E.out(S.W(3, '空的', 0.5));
    const k4 = E.out(S.B(4, 0.6)), reb = E.back(clamp(S.W(4, '弹得回来', 0.7))), dry = E.io(S.W(4, '不吸水', 0.5)), win = E.back(clamp(S.W(4, '稳', 0.45)));
    const phOut = clamp(1 - E.io(S.B(1, 0.9)) * 1.4);          // 讲完棉花那句，实拍退下让给纤维演示
    // ---- 上半：实拍棉花（第一次提到棉花的那句）----
    if (phA * phOut > 0.01) {
      const r = { x: 330, y: 262, w: 420, h: 540 };
      ctx.save(); ctx.globalAlpha *= phA * phOut;
      const rr = img('cotton_boll', r, { fit: 'cover', rad: 18 });
      tape('棉花 · 实拍', r.x + r.w / 2, r.y + r.h - 26, SUN(), 1, 34);
      credit('cotton_boll', r.x + r.w - 8, r.y + r.h + 30, { align: 'right', size: 24 });
      ctx.restore();
    }
    // ---- 两列对决台 ----
    const LY = phOut < 1 ? lerp(880, 330, 1 - phOut) : 330;    // 照片退下后台上移
    const LX = 295, RX = 785, CW = 360;
    if (setup > 0.01) {
      ctx.save(); ctx.globalAlpha *= setup;
      // 两列空台：照片在的时候先把对决的场子摆好
      const ch = Math.min(640, 1300 - LY);
      card({ x: LX - CW / 2, y: LY, w: CW, h: ch }, { alpha: 0.55 });
      card({ x: RX - CW / 2, y: LY, w: CW, h: ch }, { alpha: 0.55 });
      // 列名牌
      tape('棉花', LX, LY + 40, PAPER(), 1, 38);
      tape('聚酯纤维', RX, LY + 40, TEAL(), k3 > 0 ? 1 : 0.45, 38);
      ctx.restore();
    }
    // ===== 左列：棉 =====
    const fadeL = 1 - E.out(S.B(3, 0.5));                    // 右列开讲后，左列的字退下
    if (k1 > 0.01) {
      ctx.save(); ctx.globalAlpha *= setup * k1;
      // 一根棉纤维放大：扁带子
      const fy = LY + 150;
      ctx.save(); ctx.translate(LX, fy); ctx.scale(lerp(0.2, 1, flat), lerp(1, 1, flat));
      cottonFiber(0, 0, 300, 46, { tw: 1.6, rot: 0 });
      ctx.restore();
      tape('压扁的带子', LX, fy + 86, SUN(), flat * fadeL, 32);
      // 吸水：蓝水滴落进带子，洇开变深色
      const dy = lerp(fy - 240, fy - 20, clamp(wet * 1.6)), soak = clamp(wet * 1.6 - 1);
      drop(LX + 40, dy, 1.0, BLUE(), k1 * (1 - soak));
      if (soak > 0.01) { ctx.save(); ctx.globalAlpha *= soak * 0.85; ctx.fillStyle = mix(BAT, BLUE(), 0.45); ctx.beginPath(); ctx.ellipse(LX + 40, fy, 120 * soak, 34 * soak, 0, 0, 7); ctx.fill(); ctx.restore(); }
      tape('爱吸水', LX + 140, fy - 120, BLUE(), wet * fadeL, 30);
      ctx.restore();
    }
    // 压塌：左边那块絮棉一直摆着，压板下来时它塌掉、空隙挤没
    const by = LY + 445;
    if (setup > 0.01) {
      const bh = lerp(130, 34, squash);
      ctx.save(); ctx.globalAlpha *= setup;
      press(LX, lerp(by - bh - 150, by - bh - 2, squash), CW - 40, squash);
      ctx.save(); ctx.beginPath(); ctx.rect(LX - CW / 2, by - 170, CW, 310); ctx.clip();
      ctx.translate(LX, by); ctx.scale(1, lerp(1, 0.32, squash));
      batt(0, -lerp(60, 40, squash), 150, lerp(120, 46, squash), { n: 6, seed: 7 });
      ctx.restore();
      // 被挤出来的小空隙（消失）
      ctx.save(); ctx.globalAlpha *= 1 - squash; ctx.fillStyle = SUN();
      for (let i = 0; i < 4; i++) ctx.beginPath(), ctx.arc(LX - 90 + i * 60, by - 60 - h1(i * 3) * 60, 12, 0, 7), ctx.fill();
      ctx.restore();
      tape('塌成一块', LX, by + 105, RED(), squash * fadeL, 34);
      tape('老棉被得“弹”回来', LX, by + 168, PAPER(), tan * fadeL, 28);
      ctx.restore();
    }
    // ===== 右列：聚酯纤维 =====
    if (k3 > 0.01) {
      const structOut = 1 - E.out(S.B(4, 0.35));               // 结构讲完即退，给回弹演示让位
      ctx.save(); ctx.globalAlpha *= setup * k3 * structOut;
      const fy = LY + 150;
      // 圆丝：一小段直管 + 卷成小弹簧 + 中空剖面
      const sA = lerp(0.2, 1, spring);
      ctx.save(); ctx.translate(RX - 60, fy);
      ctx.fillStyle = TEAL();
      ctx.beginPath(); ctx.roundRect(-190, -16, 150 * sA, 32, 16); ctx.fill();           // 直管
      // 小弹簧：圆环排一串
      for (let i = 0; i < 5; i++) { ctx.save(); ctx.globalAlpha *= spring; ctx.beginPath(); ctx.arc(-10 + i * 34 * sA, Math.sin(i * 1.8 + S.t * 2) * 6 * sA, 17, 0, 7); ctx.stroke(); ctx.strokeStyle = TEAL(); ctx.lineWidth = 13; ctx.stroke(); ctx.restore(); }
      ctx.restore();
      // 中空剖面：一个圈里一圈空
      ctx.save(); ctx.globalAlpha *= hollow; ctx.translate(RX + 110, fy);
      ctx.fillStyle = TEAL(); ctx.beginPath(); ctx.arc(0, 0, 34, 0, 7); ctx.fill();
      ctx.fillStyle = SUN(); ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
      ctx.restore();
      tape('卷成小弹簧', RX - 60, fy + 86, SUN(), spring, 30);
      tape('圆丝·中空', RX + 110, fy + 86, SUN(), hollow, 30);
      ctx.restore();
    }
    // 右边那块絮棉也一直摆着：压板下来先压瘪，再“弹得回来”；水珠在顶上站住滚走
    if (setup > 0.01) {
      const pd = E.io(S.B(4, 0.5)), bh = lerp(lerp(130, 44, pd), 130, clamp(reb));
      ctx.save(); ctx.globalAlpha *= setup;
      press(RX, lerp(lerp(by - 300, by - bh - 2, pd), by - bh - 66, clamp(reb)), CW - 40, Math.max(pd, clamp(reb)));
      ctx.save(); ctx.beginPath(); ctx.rect(RX - CW / 2, by - 170, CW, 310); ctx.clip();
      ctx.translate(RX, by); ctx.scale(1, lerp(lerp(1, 0.4, pd), 1.04, clamp(reb)));
      batt(0, -70, 150, 110, { n: 6, seed: 9, color: '#EAF4EF' });
      ctx.restore();
      // 水珠在顶上站住、滚走
      const bd = (S.t * 0.5) % 1;
      drop(RX - 60 + bd * 120, by - bh - 56, 0.9, BLUE(), dry * (1 - bd));
      drop(RX + 20 + bd * 90, by - bh - 50, 0.7, BLUE(), dry * (1 - bd) * 0.7);
      tape('弹得回来', RX, by + 105, TEAL(), clamp(reb), 34);
      tape('不吸水', RX, by + 168, BLUE(), dry, 30);
      ctx.restore();
    }
  };

  // =====================================================================================
  // cover：扒在“水洗标”卡片上沿的棉服（card 版式的主体；S.box 内等比画）
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#1B6E7D', '#0E4A55', { x: cx, y: cy, rays: 12, rayAlpha: 0.12 });
    ctx.save(); ctx.translate(cx, cy - 30 * k); ctx.scale(k * 1.15, k * 1.15);
    // 棉服主体
    jacket(0, -60, 1.05, {});
    // 领口翻开的水洗标（小一点，吊在线上）
    ctx.save(); ctx.translate(120, -235); ctx.rotate(0.14);
    const w = 210, h = 130;
    fillPath(PAPER(), () => ctx.roundRect(-w / 2, -h / 2, w, h, 8));
    note('填充物', -w / 2 + 18, -h / 2 + 44, INK(), 1, 32, 'left', 600);
    note('聚酯纤维', -w / 2 + 18, -h / 2 + 92, INK(), 1, 36, 'left', 800);
    ctx.restore();
    // 捏着标的手指头（剪纸小手套形）
    ctx.save(); ctx.translate(190, -300); ctx.rotate(-0.5);
    ctx.fillStyle = '#F2C9A0'; ctx.beginPath(); ctx.roundRect(-26, -70, 52, 120, 24); ctx.fill();
    ctx.beginPath(); ctx.roundRect(-10, -20, 60, 40, 18); ctx.fill();
    ctx.restore();
    ctx.restore();
  };

  // =====================================================================================
  // VIS：compare 左卡——唬人的商品名，一层层贴上来
  // =====================================================================================
  VIS.namechips = (r, S, k) => {
    if (k <= 0.01) return;
    const s = Math.min(r.w / 520, r.h / 360), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const chips = [['羽绒棉', -0.08, -110, SUN()], ['云朵棉', 0.07, -20, PAPER()], ['空气棉', -0.05, 70, BLUE()]];
    ctx.save(); ctx.globalAlpha *= k;
    chips.forEach(([t, rot, dy, c], i) => {
      const p = clamp(S.t % 3 / 0.5 - i, 0, 1) || (S.t % 3 > 1.5 ? 1 : 0);
      const a = clamp((S.t % 3) * 2 - i * 0.4);
      ctx.save(); ctx.translate(cx, cy + dy * s); ctx.rotate(rot + Math.sin(S.t * 1.6 + i) * 0.02); ctx.scale(s * pop(a), s * pop(a));
      fillPath(c, () => ctx.roundRect(-160, -42, 320, 84, 8));
      note(t, 0, 12, INK(), 1, 44, 'center', 800);
      ctx.restore();
    });
    // 盖上去的“聚酯纤维”章
    const st = clamp((S.t % 3 - 1.6) * 2);
    if (st > 0.01) { ctx.save(); ctx.globalAlpha *= st; ctx.translate(cx + 30 * s, cy + 136 * s); ctx.rotate(-0.1); const pw = 300 * s * pop(st); fillPath(RED(), () => ctx.roundRect(-pw / 2, -34 * s, pw, 68 * s, 10)); note('聚酯纤维', 0, 13 * s, COL.on, 1, 44 * s, 'center', 800); ctx.restore(); }
    ctx.restore();
  };

  // =====================================================================================
  // VIS：compare 右卡——水洗标翻开，红圈圈住“填充物”
  // =====================================================================================
  VIS.carelabel = (r, S, k) => {
    if (k <= 0.01) return;
    const s = Math.min(r.w / 520, r.h / 360), cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const u = (S.t % 3) / 3;
    ctx.save(); ctx.globalAlpha *= k; ctx.translate(cx, cy); ctx.scale(s, s); ctx.rotate(-0.04);
    const w = 300, h = 300;
    fillPath(PAPER(), () => ctx.roundRect(-w / 2, -h / 2, w, h, 10));
    ctx.fillStyle = COL.bg; ctx.beginPath(); ctx.arc(-w / 2 + 20, -h / 2 + 20, 7, 0, 7); ctx.fill();
    // 第一行：填充物（红笔要圈的就是它）；下面几行只画字道
    note('填充物 聚酯纤维', -w / 2 + 26, -h / 2 + 110, INK(), 1, 34, 'left', 800);
    for (let i = 1; i <= 2; i++) { ctx.save(); ctx.globalAlpha *= 0.4; ctx.fillStyle = COL.ink; ctx.fillRect(-w / 2 + 26, -h / 2 + 140 + i * 68, w - 90 - i * 60, 16); ctx.restore(); }
    // 红笔圈
    const cp = clamp(u * 1.8 - 0.3);
    if (cp > 0.01) { ctx.save(); ctx.globalAlpha *= cp; pen(RED(), 7); ctx.setLineDash([]); ctx.beginPath(); ctx.ellipse(0, -h / 2 + 98, 190, 44, -0.03, 0, 6.283 * cp); ctx.stroke(); ctx.restore(); }
    ctx.restore(); ctx.restore();
  };
})();
