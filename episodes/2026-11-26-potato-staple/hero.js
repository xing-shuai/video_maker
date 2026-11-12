'use strict';
// 土豆当主食能减重吗 —— 竖屏（1080×1920），画在 SAFE：x 70..1010，y 240..1320。
// 风格 collage + 画风 cutout：每样东西都是几块平涂的彩纸叠在一起，实心色块自己带软投影，不描边；
// 细节用压在上面的另一块纸或 COL.bg 细线做。标签用 pill()（和纸胶带），小字 ≥34。
// 场景：bowls（一百克对一百克，87 vs 130，近八成是水）/ fry（油锅里水走油进，87→312）/ onrice（盖饭=两份主食，替饭=一份）。
// 颜色：土豆 COL.sun，油炸 mix(SUN,RED)，米饭/纸 COL.panel，水 COL.blue，对的 COL.mint，错的 COL.hot。
(() => {
  const INK = () => COL.ink, RED = () => COL.hot, SUN = () => COL.sun, MINT = () => COL.mint, BLUE = () => COL.blue, PAPER = () => COL.panel;
  const FRIED = () => mix(COL.sun, COL.hot, 0.45), OIL = () => mix(COL.sun, COL.hot, 0.35);
  const pen = (c, lw = 5) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 40, align = 'left', weight = 700) => { if (a > 0.01) txt(s, x, y, { size, weight, color: c, align, alpha: clamp(a) }); };
  const big = (s, x, y, a, size = 72) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a); segsA(rich(s), x, y, { size, weight: 800, align: 'center' }); ctx.restore(); } };
  const tape = (s, x, y, c, a = 1, size = 36, align = 'center') => { if (a > 0.01) pill(s, x, y, { bg: c, size, align, alpha: clamp(a) }); };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);

  // ---------- 零件 ----------
  // 土豆块：一个椭圆块茎加几颗芽眼；(x,y) 是中心
  function potato(x, y, rx, ry, rot = 0, c = null) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    fillPath(c || SUN(), () => ctx.ellipse(0, 0, rx, ry, 0, 0, 7));
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 3; i++) fillPath(mix(COL.sun, COL.ink, 0.25), () => ctx.arc((-0.5 + i * 0.45) * rx, (i % 2 ? -0.3 : 0.32) * ry, rx * 0.07, 0, 7));
    ctx.restore();
  }
  // 一碗米饭：蓝纸碗 + 白纸米堆 + 热气；hot 0..1 控制热气
  function riceBowl(x, y, w, hot = 1, S = null) {
    const t = S ? S.t : 0;
    fillPath(PAPER(), () => ctx.ellipse(x, y, w * 0.52, w * 0.3, 0, 0, 7));           // 米堆
    fillPath(BLUE(), () => { ctx.moveTo(x - w * 0.62, y + w * 0.06); ctx.ellipse(x, y + w * 0.06, w * 0.62, w * 0.16, 0, 0, 3.1416); ctx.lineTo(x - w * 0.62, y + w * 0.06); ctx.closePath(); });
    fillPath(BLUE(), () => { ctx.moveTo(x - w * 0.62, y + w * 0.06); ctx.lineTo(x - w * 0.4, y + w * 0.62); ctx.quadraticCurveTo(x, y + w * 0.74, x + w * 0.4, y + w * 0.62); ctx.lineTo(x + w * 0.62, y + w * 0.06); ctx.ellipse(x, y + w * 0.06, w * 0.62, w * 0.16, 0, 3.1416, 0, true); });
    if (hot > 0.02) {
      ctx.save(); pen(PAPER(), 7); ctx.globalAlpha *= 0.7;
      for (let i = 0; i < 3; i++) {
        const p0 = (t * 0.5 + i / 3) % 1, x0 = x - w * 0.24 + i * w * 0.24;
        ctx.globalAlpha = 0.7 * hot * Math.sin(Math.PI * p0); ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const yy = y - w * 0.2 - p0 * w * 0.5 - j * 8, xx = x0 + Math.sin(j * 0.6 + t * 2 + i * 2) * w * 0.05; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  // 一盘酸辣土豆丝：白盘 + 黄色细条 + 红椒绿葱；pour 0..1 时盘子倾斜、条滑出去
  function shredPlate(x, y, w, pour = 0, S = null) {
    const t = S ? S.t : 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(pour * 0.62); ctx.translate(-x, -y - pour * 30);
    fillPath(PAPER(), () => ctx.ellipse(x, y, w * 0.62, w * 0.24, 0, 0, 7));
    const slip = E.io(clamp((pour - 0.45) / 0.5));
    for (let i = 0; i < 7; i++) {
      const sx = x - w * 0.4 + i * w * 0.13, sy = y - w * 0.14 + (i % 3) * w * 0.05, L = w * 0.42;
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(0.25 + (i % 4) * 0.35);
      ctx.globalAlpha *= 1 - slip;
      fillPath(i === 3 ? RED() : i === 5 ? MINT() : SUN(), () => ctx.roundRect(-L * 0.18, -w * 0.025, L * (0.5 + (i % 3) * 0.2), w * 0.05, w * 0.025));
      ctx.restore();
    }
    ctx.restore();
    return slip;                                              // 滑出去的比例
  }
  // 掉到饭上的土豆丝堆：一堆黄条压在米堆上
  function shredPile(x, y, w, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.translate(x + ((i % 4) - 1.5) * w * 0.14, y + Math.floor(i / 4) * w * 0.07); ctx.rotate(-0.5 + i * 0.35);
      fillPath(i === 6 ? RED() : SUN(), () => ctx.roundRect(-w * 0.16, -w * 0.03, w * 0.4, w * 0.06, w * 0.03));
      ctx.restore();
    }
    ctx.restore();
  }
  // 土豆剖面：椭圆 + 水位线；w0 是水的比例 0..1
  function potatoSection(cx, cy, rx, ry, w0) {
    fillPath(SUN(), () => ctx.ellipse(cx, cy, rx, ry, 0, 0, 7));
    if (w0 > 0.01) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.clip();
      ctx.globalAlpha *= 0.85;
      ctx.fillStyle = BLUE();
      ctx.fillRect(cx - rx, cy + ry - ry * 2 * w0, rx * 2, ry * 2 * w0);
      ctx.restore();
    }
    ctx.globalAlpha *= 0.55;
    for (let i = 0; i < 3; i++) fillPath(mix(COL.sun, COL.ink, 0.25), () => ctx.arc(cx + (-0.5 + i * 0.5) * rx, cy + (i % 2 ? -0.34 : 0.3) * ry * (w0 > 0.5 ? -1 : 1), rx * 0.06, 0, 7));
    ctx.globalAlpha /= 0.55;
  }
  // 薯条截面：圆角长条；pore 0..1 出蜂窝孔
  function fryStick(x, y, w, h, pore = 0) {
    fillPath(FRIED(), () => ctx.roundRect(x - w / 2, y - h / 2, w, h, h * 0.32));
    if (pore > 0.01) {
      for (let i = 0; i < 14; i++) {
        const px = x - w * 0.38 + h1(i * 3.3) * w * 0.76, py = y - h * 0.28 + h1(i * 7.1) * h * 0.56, r = (5 + h1(i * 5.7) * 9) * pore;
        fillPath(COL.bg, () => ctx.arc(px, py, r, 0, 7));
      }
    }
  }

  // ===================================================================================== bowls：一百克对一百克
  const SC_B = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'bowls');
  if (SC_B) {
    HERO.bowls = S => {
      const k0 = E.out(S.B(0, 0.7)), photo = E.out(S.B(0, 0.5)) * (1 - E.sm(S.B(1, 0.6)));
      const xsec = E.out(S.B(1, 0.7)), w0 = E.io(S.W(1, '八成', 0.9)), belly = E.out(S.W(2, '占肚子', 0.5));
      // ---- 上半：先实拍，再剖面 ----
      if (photo > 0.01) {
        ctx.save(); ctx.globalAlpha *= photo;
        const r = { x: 110, y: 280, w: 860, h: 520 };
        card({ x: r.x - 16, y: r.y - 16, w: r.w + 32, h: r.h + 96 }, {});
        img('boiled_pot', r, { fit: 'cover', rad: 14, focus: [0.5, 0.55] });
        tape('煮土豆 · 实拍', r.x + 130, r.y + r.h + 34, PAPER(), photo, 34);
        credit('boiled_pot', r.x + r.w - 10, r.y + r.h + 48, { align: 'right', size: 26 });
        ctx.restore();
      }
      if (xsec > 0.01) {
        const a = xsec;
        potatoSection(540, 545, 310, 205, w0 * 0.78);
        if (w0 > 0.01) {
          ctx.save(); ctx.globalAlpha *= w0 * a; pen(PAPER(), 4); ctx.setLineDash([12, 10]);
          ctx.beginPath(); ctx.moveTo(540 - 310, 545 + 205 - 410 * 0.78); ctx.lineTo(540 + 310, 545 + 205 - 410 * 0.78); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
          tape('快八成是水', 770, 470, BLUE(), w0 * a, 38);
          tape('水', 540, 660, BLUE(), w0 * a, 34);
        }
        tape('蒸土豆 · 剖开', 330, 330, SUN(), a * (1 - w0 * 0.5), 36);
        if (belly > 0.01) {                                   // 占肚子：一圈虚线圈住它
          ctx.save(); ctx.globalAlpha *= belly; pen(PAPER(), 7); ctx.setLineDash([22, 16]);
          ctx.beginPath(); ctx.ellipse(540, 545, 390, 285, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
          tape('先把胃占住', 540, 250, SUN(), belly, 38);
        }
      }
      // ---- 下半：两张热量卡 ----
      const cards = [{ x: 120, l: '蒸土豆', v: 87, c: SUN(), ic: 'potato' }, { x: 570, l: '米饭', v: 130, c: PAPER(), ic: 'rice' }];
      const cnt = E.io(S.F(0, 0.35, 1.4));
      for (const cd of cards) {
        ctx.save(); ctx.globalAlpha *= k0;
        card({ x: cd.x, y: 950, w: 420, h: 330 }, {});
        if (cd.ic === 'potato') potato(cd.x + 90, 1075, 68, 48, -0.2); else riceBowl(cd.x + 90, 1050, 150, 0, S);
        tape(cd.l, cd.x + 300, 1010, cd.c, k0, 38);
        note(String(Math.round(cd.v * cnt)), cd.x + 210, 1185, INK(), k0, 96, 'center', 800);
        note('千卡 / 100 克', cd.x + 210, 1240, INK(), k0, 32, 'center', 500);
        ctx.restore();
      }
      tape('少的是水', 330, 1305, BLUE(), E.back(clamp(S.W(1, '水', 0.4) - w0 * 0.5)), 36);
    };
  }

  // ===================================================================================== fry：一进油锅，水走油进
  const SC_F = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'fry');
  if (SC_F) {
    HERO.fry = S => {
      const k0 = E.out(S.B(0, 0.7)), inn = E.io(S.B(0, 1.0, 0.3));
      const boil = E.out(S.W(1, '轰成汽', 0.7)), out = E.io(S.B(2, 0.9, 0.2)), pore = E.out(S.W(2, '蜂窝', 0.6)), suck = E.io(S.W(2, '吸回去', 0.9));
      const photo = E.out(S.B(3, 0.6));
      const PAN = { x: 90, y: 320, w: 900, h: 400 }, oilY = PAN.y + 120;
      // ---- 上半：油锅（到 cue3 换成实拍） ----
      const panA = k0 * (1 - photo);
      if (panA > 0.01) {
        ctx.save(); ctx.globalAlpha *= panA;
        card({ x: PAN.x - 24, y: PAN.y - 24, w: PAN.w + 48, h: PAN.h + 70 }, {});
        fillPath(INK(), () => ctx.rect(PAN.x, PAN.y, PAN.w, PAN.h));
        fillPath(OIL(), () => ctx.rect(PAN.x + 14, oilY, PAN.w - 28, PAN.y + PAN.h - oilY - 14));
        tape('180℃ 油锅', 190, PAN.y + 62, PAPER(), panA, 34);
        // 油面的小波纹
        ctx.save(); ctx.globalAlpha *= 0.5 + boil * 0.5; pen(COL.sun, 5);
        for (let i = 0; i < 6; i++) { const wx = PAN.x + 80 + i * 150, wob = Math.sin(S.t * 4 + i * 1.4) * 8; ctx.beginPath(); ctx.moveTo(wx, oilY + 6 + wob * 0.2); ctx.quadraticCurveTo(wx + 40, oilY - 6, wx + 80, oilY + 6); ctx.stroke(); }
        ctx.restore();
        // 土豆条：先下锅，后提起
        const sy = lerp(PAN.y - 160, oilY + 130, inn) - out * 130, sx = 450;
        // 蜂窝孔 + 提起后截面
        fryStick(sx, sy, 500, 150, Math.max(pore, out * 0.4));
        tape('一块土豆', sx, oilY - 50, PAPER(), panA * inn * (1 - out * 0.6), 34);
        // 被轰出来的水汽：往上跑的小白点
        if (boil > 0.01 && out < 1) {
          for (let i = 0; i < 16; i++) {
            const p = (S.t * (0.35 + h1(i * 2.1) * 0.4) + h1(i * 6.7)) % 1, bx = sx - 220 + h1(i * 4.3) * 440;
            ctx.globalAlpha = panA * boil * (1 - out) * Math.sin(Math.PI * p) * 0.5;
            ctx.fillStyle = PAPER(); ell(bx + Math.sin(p * 9 + i) * 12, sy - 60 - p * (oilY - sy + 60 + 150), 7 + p * 8, 7 + p * 8);
          }
          ctx.globalAlpha = panA;
          tape('水 → 汽 跑掉', 800, PAN.y + 70, BLUE(), boil * (1 - out), 34);
        }
        // 出锅：油顺着孔被吸回去
        if (suck > 0.01) {
          for (let i = 0; i < 12; i++) {
            const p = (S.t * 0.55 + i / 12) % 1, tx = sx - 200 + h1(i * 8.9) * 400, ty = lerp(oilY + 30, sy + 40, E.io(p));
            ctx.globalAlpha = panA * suck * Math.sin(Math.PI * p) * 0.9;
            ctx.fillStyle = FRIED(); ell(tx, ty, 9, 12);
          }
          ctx.globalAlpha = panA;
          tape('水走留孔', 300, PAN.y + 380, BLUE(), pore, 34);
          tape('油被吸回去', 720, PAN.y + 380, SUN(), suck, 34);
        }
        ctx.restore();
      }
      // 实拍薯条
      if (photo > 0.01) {
        ctx.save(); ctx.globalAlpha *= photo;
        const r = { x: 110, y: 300, w: 860, h: 460 };
        card({ x: r.x - 16, y: r.y - 16, w: r.w + 32, h: r.h + 92 }, {});
        img('fries', r, { fit: 'cover', rad: 14, focus: [0.5, 0.5] });
        tape('炸薯条 · 实拍', r.x + 135, r.y + r.h + 36, PAPER(), photo, 34);
        credit('fries', r.x + r.w - 10, r.y + r.h + 50, { align: 'right', size: 26 });
        ctx.restore();
      }
      // ---- 下半：热量读数 + 顶饱 ----
      ctx.save(); ctx.globalAlpha *= k0;
      card({ x: 110, y: 880, w: 860, h: 420 }, {});
      tape('每 100 克', 300, 930, PAPER(), k0, 34);
      const heat = lerp(87, 312, E.io(S.W(3, '三百一十二', 1.0)));
      const hv = Math.round(heat), hc = hv > 200 ? RED() : INK();
      note(String(hv), 430, 1050, hc, k0, 130, 'center', 800);
      note('千卡', 560, 1050, INK(), k0, 44, 'left', 700);
      if (suck > 0.01 && photo < 1) {
        // 吸油进度：小油滴排一行
        const n = Math.floor(suck * 12);
        for (let i = 0; i < 12; i++) { ctx.globalAlpha = k0 * (i < n ? 0.9 : 0.25); ctx.fillStyle = i < n ? FRIED() : INK(); ell(180 + i * 62, 1160, 16, 20); }
        ctx.globalAlpha = k0;
        note('吸进去的油', 180, 1230, INK(), suck, 34);
      }
      const si = E.back(clamp(S.W(3, '一百一十六', 0.5)));
      tape('顶饱指数 323 → 116', 620, 1180, BLUE(), si, 38);
      big('*翻了三倍半*', 540, 1270, E.out(S.F(3, 0.55, 0.5)), 64);
      ctx.restore();
    };
  }

  // ===================================================================================== onrice：盖饭=两份主食，替饭=一份
  const SC_O = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'onrice');
  if (SC_O) {
    HERO.onrice = S => {
      const k0 = E.out(S.B(0, 0.7)), pour = E.io(S.W(1, '一盖', 1.2)), stamp = E.back(clamp(S.W(1, '两碗', 0.4)));
      const swap = E.sm(S.B(2, 0.6)), guide = E.out(S.B(3, 0.7));
      // ---- 上半：先是餐桌（cue0-1），再是两碗对照（cue2 起） ----
      const table = k0 * (1 - swap);
      if (table > 0.01) {
        ctx.save(); ctx.globalAlpha *= table;
        fillPath(mix(COL.bg, COL.ink, 0.25), () => ctx.rect(60, 640, 960, 200));          // 桌面
        riceBowl(430, 620, 340, 1, S);
        shredPlate(750, 480 - pour * 40, 300, pour, S);
        shredPile(430, 560, 300, pour);
        tape('一盘菜', 750, 300, SUN(), E.out(S.F(0, 0.4, 0.5)) * (1 - pour * 0.5), 36);
        tape('一碗主食', 430, 850, PAPER(), k0 * (1 - pour * 0.5), 36);
        if (stamp > 0.01) {
          ctx.save(); ctx.translate(540, 470); ctx.rotate(-0.12); ctx.scale(stamp, stamp);
          card({ x: -230, y: -90, w: 460, h: 180 }, {});
          txt('主食 ×2', 0, 18, { size: 96, weight: 900, color: RED(), align: 'center', fam: F.disp });
          ctx.restore();
        }
        ctx.restore();
      }
      // 两碗对照：加饭 vs 替饭
      if (swap > 0.01) {
        const a = swap;
        ctx.save(); ctx.globalAlpha *= a;
        const ly = 560;
        card({ x: 110, y: 300, w: 400, h: 560 }, {});
        riceBowl(310, ly, 300, 0, S); shredPile(310, ly - 40, 260, a);
        tape('土豆丝盖饭', 310, 360, SUN(), a, 36);
        note('主食 ×2', 310, 800, RED(), a, 60, 'center', 800);
        txt('✗', 310, 700, { size: 90, color: RED(), align: 'center' });
        card({ x: 570, y: 300, w: 400, h: 560 }, {});
        riceBowl(770, ly, 300, 0, S);
        potato(700, ly - 60, 60, 42, -0.2); potato(830, ly - 40, 52, 38, 0.3);
        tape('蒸土豆替半碗', 770, 360, MINT(), a, 36);
        note('主食 ×1', 770, 800, MINT(), a, 60, 'center', 800);
        txt('✓', 770, 700, { size: 90, color: MINT(), align: 'center' });
        ctx.restore();
      }
      // ---- 下半：一句等式 → 膳食指南卡 ----
      const eqA = k0 * (1 - guide);
      if (eqA > 0.01) {
        const g = clamp(S.W(1, '两碗', 0.4) + swap);
        big('不是替饭，是*加饭*', 540, 990, eqA * clamp(S.B(1, 0.5) - swap), 62);
        big('蒸煮替饭，才算数', 540, 990, eqA * swap * (1 - E.sm(S.B(2, 0.5, 1.2))), 62);
      }
      if (guide > 0.01) {
        ctx.save(); ctx.globalAlpha *= guide;
        card({ x: 160, y: 960, w: 760, h: 340 }, {});
        tape('中国居民膳食指南', 540, 1025, PAPER(), guide, 38);
        note('薯类 50–100 克/天', 540, 1130, INK(), guide, 72, 'center', 800);
        tape('替一部分 · 不是全换', 540, 1230, MINT(), E.out(S.W(3, '替一部分', 0.5)), 38);
        ctx.restore();
      }
    };
  }

  // ===================================================================================== moment：冬天晚饭，把酸辣土豆丝往饭上盖
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const pour = close ? 1 : E.io(clamp((u - 1.6) / 1.1));
    const reach = close ? 1 : E.out(clamp((u - 0.6) / 0.9));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 窗：冬夜，深蓝窗外飘雪
    const win = { x: 90, y: 280, w: 380, h: 420 };
    fillR(win, '#182B4A', 18); strokeR(win, mix(COL.bg, COL.ink, 0.4), 8, 18);
    ctx.save(); rr(win, 18); ctx.clip();
    for (let i = 0; i < 26; i++) { const sx = win.x + h1(i * 7.3) * win.w, sy = win.y + ((S.t * (12 + h1(i * 3.1) * 16) + h1(i * 5.9) * win.h) % win.h); ctx.globalAlpha = 0.75; ctx.fillStyle = '#E8F0FA'; ell(sx, sy, 3.5, 3.5); }
    ctx.globalAlpha = 1; ctx.restore();
    line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, mix(COL.bg, COL.ink, 0.4), 5);
    // 挂钟：19:00 出头
    const cx = 780, cy = 420, R = 110;
    fillPath(PAPER(), () => ctx.arc(cx, cy, R, 0, 7));
    pen(INK(), 6); ctx.beginPath(); ctx.arc(cx, cy, R - 12, 0, 7); ctx.stroke();
    line(cx, cy, cx + Math.sin(7.1 / 12 * 6.283) * R * 0.5, cy - Math.cos(7.1 / 12 * 6.283) * R * 0.5, INK(), 11);
    line(cx, cy, cx + Math.sin(0.1 * 6.283) * R * 0.72, cy - Math.cos(0.1 * 6.283) * R * 0.72, INK(), 6);
    // 吊灯：一圈暖光罩着桌面
    fillPath(SUN(), () => { ctx.moveTo(470, 240); ctx.lineTo(610, 240); ctx.lineTo(660, 330); ctx.lineTo(420, 330); });
    ctx.globalAlpha = 0.16; fillPath(SUN(), () => { ctx.moveTo(430, 330); ctx.lineTo(650, 330); ctx.lineTo(950, 1150); ctx.lineTo(130, 1150); }); ctx.globalAlpha = 1;
    line(540, 240, 540, 200, INK(), 8);
    // 桌面 + 米饭碗 + 正往下倒的酸辣土豆丝
    fillPath(mix(COL.bg, COL.ink, 0.3), () => ctx.rect(0, 1020, W, 320));
    riceBowl(430, 1010, 400, 1, S);
    shredPile(430, 940, 340, E.out(pour));
    const ph = pour;
    ctx.save(); ctx.translate(300, 640); ctx.rotate(ph * 0.7);
    shredPlate(0, 0, 330, 0, S);
    ctx.restore();
    tape('酸辣土豆丝', 650, 585, SUN(), E.out(clamp(u / 0.7)) * (1 - pour * 0.4), 34);
    // 手：从底下伸进来端着那盘菜（手腕在盘底）
    if (reach > 0.01) {
      ctx.save(); ctx.translate(260, 1080 + (1 - reach) * 460); ctx.rotate(0.12);
      fillR({ x: -70, y: -40, w: 150, h: 500 }, '#C4583B', 26);
      fit({ x: -150, y: -460, w: 300, h: 430 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#C4583B' }), 'bottom');
      ctx.restore();
    }
    ctx.restore();
  };

  // ===================================================================================== cover：同一个土豆，煮的一半、炸的一半
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const k = Math.min(b.w / 880, b.h / 760);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    // 盘子
    fillPath(PAPER(), () => ctx.ellipse(0, 130, 420, 160, 0, 0, 7));
    // 左半：一颗带皮整土豆 + 煮好的土豆块
    potato(-290, 70, 105, 72, -0.4, mix(COL.sun, '#7a4a20', 0.5));
    potato(-150, 10, 170, 115, -0.15);
    potato(-40, -70, 145, 100, 0.3);
    // 右半：薯条
    for (let i = 0; i < 5; i++) {
      ctx.save(); ctx.translate(140 + (i % 3) * 70, -40 - Math.floor(i / 3) * 70); ctx.rotate(-0.35 + i * 0.42);
      fillPath(FRIED(), () => ctx.roundRect(-26, -110, 52, 220, 16));
      ctx.restore();
    }
    // 几滴油
    ctx.globalAlpha = 0.85; for (const [dx, dy] of [[260, 140], [330, 170], [200, 180]]) fillPath(FRIED(), () => ctx.ellipse(dx, dy, 18, 26, 0, 0, 7));
    ctx.restore();
  };
})();
