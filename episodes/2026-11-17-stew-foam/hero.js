'use strict';
// 炖肉的沫要不要撇 —— 竖屏（1080×1920）。风格 collage + 画风 cutout：每样东西是几块平涂彩纸叠在一起，实心色块自带软投影，不描边；
// 标签用 pill()（和纸胶带），说明文字用 COL.ink。SAFE：x 70..1010，y 240..1320。
// form：肉下锅，蛋白混进汤、气泡堆出头一批深色沫；skim：撇掉深色、白沫又起、按颜色办；purine：嘌呤溶在汤里不在沫上。
(() => {
  const POT = '#26282E', BROTH = '#E0A33E', SCUM = '#7A5A3C', SCUMD = '#5B4327', MEAT = '#A6463C', FAT = '#F2C84B', PUR = '#C77BE0';
  const INK = () => COL.ink, PAPER = () => COL.panel, RED = () => COL.hot, SUN = () => COL.sun, BLUE = () => COL.blue;
  const pen = (c, lw = 5) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const tape = (s, x, y, c, a = 1, size = 36) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a); pill(s, x, y, { bg: c, size, align: 'center' }); ctx.restore(); } };
  const note = (s, x, y, c, a = 1, size = 40, align = 'center', weight = 700) => { if (a > 0.01) txt(s, x, y, { size, weight, color: c, align, alpha: clamp(a) }); };

  // ---------- 锅：俯视 ----------
  // o: broth 汤色, wob 汤面微波相位来源
  function potTop(cx, cy, rx, ry) {
    fillPath(POT, () => ctx.roundRect(cx - rx - 96, cy - 26, 62, 56, 16));            // 左耳
    fillPath(POT, () => ctx.roundRect(cx + rx + 34, cy - 26, 62, 56, 16));            // 右耳
    fillPath(POT, () => ctx.ellipse(cx, cy + 6, rx + 40, ry + 34, 0, 0, 7));          // 锅沿
    fillPath(BROTH, () => ctx.ellipse(cx, cy, rx, ry, 0, 0, 7));                      // 汤面
    ctx.globalAlpha *= 0.4;
    fillPath(mix(BROTH, '#FFFFFF', 0.25), () => ctx.ellipse(cx - rx * 0.25, cy - ry * 0.35, rx * 0.45, ry * 0.3, -0.2, 0, 7));  // 汤面高光（淡，免得像一块东西）
    ctx.globalAlpha /= 0.4;
  }
  function meatPiece(x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0);
    fillPath(MEAT, () => { ctx.moveTo(-74 * s, 0); ctx.quadraticCurveTo(-64 * s, -52 * s, 0, -58 * s); ctx.quadraticCurveTo(66 * s, -52 * s, 72 * s, 0); ctx.quadraticCurveTo(62 * s, 48 * s, 0, 54 * s); ctx.quadraticCurveTo(-62 * s, 48 * s, -74 * s, 0); });
    fillPath(mix(MEAT, '#FFFFFF', 0.3), () => ctx.ellipse(-20 * s, -12 * s, 24 * s, 13 * s, -0.35, 0, 7));   // 肥边
    ctx.restore();
  }
  // 一圈浮沫：amount 0..1 长出来；col 颜色；seed 定布局；t 让它轻轻晃
  function foamRing(cx, cy, rx, ry, amount, col, seed, t = 0, blobN = 24) {
    if (amount <= 0.02) return;
    const r = mulberry(seed);
    for (let i = 0; i < blobN; i++) {
      const a0 = r() * 6.283, rr = 0.6 + r() * 0.34, s0 = 15 + r() * 24, stag = r();
      const k = E.out(clamp(amount * 1.35 - stag * 0.35));
      if (k <= 0.03) continue;
      const x = cx + Math.cos(a0) * rx * rr, y = cy + Math.sin(a0) * ry * rr + Math.sin(t * 1.6 + i) * 3;
      fillPath(col, () => ctx.arc(x, y, s0 * k, 0, 7));
      fillPath(col, () => ctx.arc(x + s0 * 0.55 * k, y - s0 * 0.32 * k, s0 * 0.62 * k, 0, 7));
    }
  }
  // 漏勺：(x,y) 是勺头中心；带汤里捞上来的一团沫
  function ladle(x, y, rot, sc, carry, carryCol) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
    pen(INK(), 18); ctx.beginPath(); ctx.moveTo(52, -30); ctx.lineTo(320, -190); ctx.stroke();          // 柄
    fillPath(PAPER(), () => ctx.ellipse(0, 0, 88, 62, -0.3, 0, 7));                                     // 勺头
    pen(COL.bg, 7); ctx.beginPath(); for (const [hx, hy] of [[-34, -14], [0, -22], [34, -12], [-22, 12], [12, 8], [-2, -2]]) { ctx.moveTo(hx - 5, hy); ctx.lineTo(hx + 5, hy); } ctx.stroke();
    if (carry > 0.02) {
      fillPath(carryCol || SCUM, () => ctx.ellipse(0, -10, 66 * carry, 40 * carry, -0.2, 0, 7));        // 舀上来的那团沫
      fillPath(carryCol || SCUM, () => ctx.ellipse(18, -26, 26 * carry, 18 * carry, 0, 0, 7));
    }
    ctx.restore();
  }
  const CX = W / 2;

  // ===================================================================================== form：沫是打哪来的
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'form');
  if (SC1) {
    const px = CX, py = 590, RX = 370, RY = 210;
    // 肌红蛋白从肉里渗出来的颗粒：方向、距离、错峰都是定好的
    const r0 = mulberry(11), prt = [];
    for (let i = 0; i < 20; i++) { const a = r0() * 6.283, d = 70 + r0() * 200; prt.push({ dx: Math.cos(a) * d, dy: Math.sin(a) * d * 0.55, st: r0(), sz: 9 + r0() * 8 }); }
    // 汤面上的气泡：冒出、长大、破掉（清水那样）还是留成沫（肉汤那样）
    const r1 = mulberry(23), bub = [];
    for (let i = 0; i < 26; i++) { const a = r1() * 6.283, rr = Math.sqrt(r1()); bub.push({ x: Math.cos(a) * rr * 0.88, y: Math.sin(a) * rr * 0.88, ph: r1(), sp: 0.5 + r1() * 0.6, sz: 7 + r1() * 9 }); }
    HERO.form = S => {
      const seep = E.sm(S.B(1, 1.6)), k1 = E.out(S.B(2, 0.7)), hold = E.io(S.B(2, 1.6)), foam = E.out(S.B(3, 1.4));
      potTop(px, py, RX, RY);
      // 肉块和渗出来的红
      ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, RX, RY, 0, 0, 7); ctx.clip();
      if (seep > 0) { ctx.globalAlpha = 0.3 * seep; fillPath(MEAT, () => ctx.ellipse(px, py + 60, 220 * seep, 120 * seep, 0, 0, 7)); ctx.globalAlpha = 1; }
      for (const p of prt) {
        const k = clamp(seep * 1.4 - p.st * 0.5); if (k <= 0) continue;
        fillPath(mix(MEAT, '#D96A5A', p.st * 0.6), () => ctx.arc(px + 30 + p.dx * k + Math.sin(S.t + p.st * 9) * 8, py + 50 + p.dy * k + Math.cos(S.t * 0.8 + p.st * 7) * 6, p.sz, 0, 7));
      }
      // 汤面的气泡：cue1 之前冒上来就破（小圈闪一下），cue1 起在边缘堆成沫
      for (const b of bub) {
        const u = (S.t * b.sp * 0.4 + b.ph) % 1, x = px + b.x * RX * 0.8, y = py + b.y * RY * 0.8;
        if (u < 0.75) { ctx.globalAlpha = 0.55 * Math.sin(Math.PI * u / 0.75); fillPath(mix(BROTH, '#FFFFFF', 0.5), () => ctx.arc(x, y, b.sz * E.out(u / 0.75), 0, 7)); }
        else if (hold < 0.5) { const q = (u - 0.75) / 0.25; ctx.globalAlpha = (1 - q) * 0.7; pen(PAPER(), 3); ctx.beginPath(); ctx.arc(x, y, b.sz * (1 + q * 1.6), 0, 7); ctx.stroke(); }
      }
      ctx.globalAlpha = 1;
      ctx.restore();
      meatPiece(px + 26, py + 66, 0.95, 0.18);
      foamRing(px, py, RX, RY, Math.max(0.45, foam), SCUM, 5, S.t);                 // 旁白说的“这层沫”一直在场，越讲越浓
      // 标签
      tape('肌红蛋白', px + 300, py - 150, MEAT, S.W(1, '肌红蛋白', 0.4) * (1 - E.sm(S.B(2, 0.6))), 42);
      tape('深色沫 · 腥', px - 300, py - 176, SCUM, S.W(4, '腥味', 0.4), 40);
      // 下半屏：清水 vs 肉汤，气泡的两种下场（cue2 出现，留到场景结束）
      const cmp = E.out(S.B(2, 0.8));
      if (cmp > 0.01) {
        const R = [{ x: 110, y: 960, w: 400, h: 300, kind: 0 }, { x: 570, y: 960, w: 400, h: 300, kind: 1 }];
        for (const rc of R) {
          ctx.save(); ctx.globalAlpha *= cmp;
          card(rc, {});
          const ly = rc.y + rc.h * 0.52, lw = rc.w - 60, lx = rc.x + 30;
          fillPath(rc.kind ? BROTH : '#6FB7D6', () => ctx.rect(lx, ly, lw, rc.y + rc.h - ly - 22));
          pen(INK(), 4); ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + lw, ly); ctx.stroke();
          for (let i = 0; i < 6; i++) {
            const u = (S.t * (0.35 + h1(i * 3.3) * 0.3) + h1(i * 8.8)) % 1, x = lx + 24 + h1(i * 5.7) * (lw - 48), y = lerp(rc.y + rc.h - 36, ly - 8, u);
            if (rc.kind === 0) {
              if (u < 0.86) { ctx.globalAlpha = cmp * 0.8; fillPath(PAPER(), () => ctx.arc(x, y, 9 + 6 * u, 0, 7)); }
              else { const q = (u - 0.86) / 0.14; pen(PAPER(), 3); ctx.globalAlpha = cmp * (1 - q); ctx.beginPath(); ctx.arc(x, ly - 4, 12 + q * 18, 0, 7); ctx.stroke(); }
            } else {
              if (u < 0.86) { ctx.globalAlpha = cmp * 0.8; fillPath(mix(BROTH, '#FFFFFF', 0.5), () => ctx.arc(x, y, 9 + 6 * u, 0, 7)); }
              else { fillPath(PAPER(), () => ctx.arc(x, ly - 12, 13, 0, 7)); }
            }
          }
          ctx.globalAlpha = cmp;
          tape(rc.kind ? '肉汤：堆得起' : '清水：兜不住', rc.x + rc.w / 2, rc.y - 6, rc.kind ? SUN() : BLUE(), cmp, 34);
          ctx.restore();
        }
      }
    };
  }

  // ===================================================================================== skim：撇深留白
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'skim');
  if (SC2) {
    const px = CX, py = 560, RX = 370, RY = 200;
    HERO.skim = S => {
      const sweep = E.io(S.W(0, '撇掉', 1.0)), white = E.io(S.W(0, '起沫', 1.4)), comp = E.out(S.B(1, 0.6)), rule = E.out(S.B(3, 0.5));
      const gone = E.sm(clamp(sweep * 1.15));
      potTop(px, py, RX, RY);
      ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, RX, RY, 0, 0, 7); ctx.clip();
      // 撇之前整圈深色沫；勺扫过的角度上的沫被带走
      if (gone < 1) {
        const r = mulberry(5);
        for (let i = 0; i < 24; i++) {
          const a0 = r() * 6.283, rr = 0.6 + r() * 0.34, s0 = 15 + r() * 24;
          const angN = (a0 + 6.283) % 6.283 / 6.283;
          const taken = clamp((sweep * 1.25 - angN * 0.9) * 4);
          const k = E.out(clamp(1 - taken)) * E.out(clamp((1 - gone * 0.15)));
          if (k <= 0.03) continue;
          const x = px + Math.cos(a0) * RX * rr, y = py + Math.sin(a0) * RY * rr + Math.sin(S.t * 1.6 + i) * 3;
          fillPath(SCUM, () => ctx.arc(x, y, s0 * k, 0, 7));
          fillPath(SCUM, () => ctx.arc(x + s0 * 0.55 * k, y - s0 * 0.32 * k, s0 * 0.62 * k, 0, 7));
        }
      }
      foamRing(px, py, RX, RY, white, PAPER(), 31, S.t, 20);
      meatPiece(px + 30, py + 70, 0.9, 0.18);
      ctx.restore();
      // 漏勺：扫过汤面把沫带走，提起来离开
      if (sweep > 0.02) {
        const lft = E.io(clamp(sweep * 1.6 - 0.9));
        const lx = lerp(px + RX * 0.9, px - RX * 0.75, E.io(clamp(sweep * 1.15))) + lft * 260;
        const ly = lerp(py - 30, py - 10, clamp(sweep * 1.15)) - lft * 330;
        ladle(lx, ly, -0.15 + lft * 0.3, 1, clamp(sweep * 1.4 - 0.2), SCUM);
      }
      // 下半屏：白沫的成分（cue1）→ 颜色口诀（cue2）
      const cr = { x: 580, y: 950, w: 390, h: 300 };
      if (comp > 0.01) {
        ctx.save(); ctx.globalAlpha *= comp;
        card(cr, {});
        for (let i = 0; i < 5; i++) {
          const x = cr.x + 70 + h1(i * 4.2) * (cr.w - 140), y = cr.y + 90 + h1(i * 7.9) * 120, s = 18 + h1(i * 2.2) * 14;
          fillPath(PAPER(), () => ctx.arc(x, y, s, 0, 7)); fillPath(PAPER(), () => ctx.arc(x + s * 0.5, y - s * 0.35, s * 0.55, 0, 7));
          if (i < 3) fillPath(FAT, () => ctx.arc(x - s * 0.4, y + s * 0.5, 7, 0, 7));
        }
        tape('蛋白 + 一点油', cr.x + cr.w / 2, cr.y - 6, SUN(), comp, 34);
        note('白沫，不脏', cr.x + cr.w / 2, cr.y + cr.h - 36, INK(), comp, 40);
        ctx.restore();
      }
      const dl = { x: 110, y: 950, w: 390, h: 300 };
      if (rule > 0.01) {
        ctx.save(); ctx.globalAlpha *= rule;
        card(dl, {});
        for (let i = 0; i < 4; i++) {
          const x = dl.x + 80 + h1(i * 6.1) * (dl.w - 160), y = dl.y + 100 + h1(i * 3.4) * 110, s = 20 + h1(i * 9.2) * 16;
          fillPath(SCUM, () => ctx.arc(x, y, s, 0, 7)); fillPath(SCUMD, () => ctx.arc(x + s * 0.4, y - s * 0.4, s * 0.5, 0, 7));
        }
        tape('深色沫 · 撇掉', dl.x + dl.w / 2, dl.y - 6, SCUM, rule, 34);
        note('腥味在这层', dl.x + dl.w / 2, dl.y + dl.h - 36, INK(), rule, 40);
        ctx.restore();
        tape('看颜色', 540, 872, SUN(), rule, 48);
      }
    };
  }

  // ===================================================================================== purine：嘌呤不在沫上
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'purine');
  if (SC3) {
    const cx = CX, sy = 480, pw = 660, ph = 400, x0 = cx - pw / 2, x1 = cx + pw / 2;
    const rp = mulberry(41), dots = [];
    for (let i = 0; i < 26; i++) dots.push({ x: x0 + 40 + rp() * (pw - 80), y: sy + 60 + rp() * (ph - 110), j: rp() * 9 });
    const rf = mulberry(9), fpos = [];
    for (let i = 0; i < 12; i++) fpos.push({ x: x0 + 30 + rf() * (pw - 60), s: 16 + rf() * 18 });
    HERO.purine = S => {
      const k0 = E.out(S.B(0, 0.6)), skim = E.io(S.B(1, 1.0)), stay = E.out(S.W(1, '没少', 0.5)), bowl = E.out(S.B(2, 0.7));
      // 锅：剖开看——锅身、锅耳和看得见的锅口沿、汤面（不是换了个浅盘）
      fillPath(POT, () => ctx.roundRect(x0 - 30, sy - 36, pw + 60, ph + 62, 30));
      fillPath(POT, () => ctx.roundRect(x0 - 92, sy + 40, 66, 54, 16));
      fillPath(POT, () => ctx.roundRect(x1 + 26, sy + 40, 66, 54, 16));
      fillPath(mix(POT, '#000000', 0.35), () => ctx.ellipse(cx, sy - 28, pw / 2 + 30, 46, 0, 0, 7));   // 锅口沿
      fillPath(BROTH, () => ctx.roundRect(x0, sy - 4, pw, ph + 4, [0, 0, 24, 24]));
      fillPath(mix(BROTH, '#FFFFFF', 0.32), () => ctx.ellipse(cx, sy - 2, pw / 2, 32, 0, 0, 7));     // 汤面
      tape('切开看', x0 + 84, sy - 108, PAPER(), k0, 32);
      ctx.save(); ctx.beginPath(); ctx.roundRect(x0, sy - 4, pw, ph + 4, [0, 0, 24, 24]); ctx.clip();
      // 嘌呤：溶在汤里的颗粒，撇沫之后还在原地晃
      for (const d of dots) {
        const pulse = 1 + 0.3 * Math.sin(S.t * 3 + d.j);
        ctx.globalAlpha = k0 * (0.75 + 0.25 * Math.sin(S.t * 2 + d.j)) * (stay > 0 ? 1 + 0.5 * Math.sin(S.t * 6 + d.j) : 1);
        fillPath(PUR, () => ctx.arc(d.x + Math.sin(S.t + d.j) * 6, d.y + Math.cos(S.t * 0.7 + d.j) * 5, 9 * pulse, 0, 7));
      }
      ctx.globalAlpha = 1;
      // 浮沫：贴在汤面上的一层，被撇走
      if (skim < 1) {
        for (const f of fpos) {
          const gone = E.sm(clamp(skim * 1.3 - (f.x - x0) / pw * 0.55));
          if (gone > 0.95) continue;
          const lift = gone * 90;
          ctx.globalAlpha = k0 * (1 - gone);
          fillPath(SCUM, () => ctx.arc(f.x, sy - lift, f.s * (1 - gone * 0.4), 0, 7));
          fillPath(SCUM, () => ctx.arc(f.x + f.s * 0.6, sy - lift - f.s * 0.2, f.s * 0.55 * (1 - gone * 0.4), 0, 7));
        }
        ctx.globalAlpha = 1;
      }
      ctx.restore();
      // 漏勺撇过去
      if (skim > 0.02 && skim < 1) ladle(lerp(x1 + 60, x0 + 40, E.io(clamp(skim * 1.1))), sy - 60 - E.io(clamp(skim * 1.4 - 0.9)) * 160, -0.2, 0.9, clamp(skim * 1.3), SCUM);
      tape('撇沫 = 去嘌呤？', cx, sy - 130, PAPER(), S.W(0, '嘌呤', 0.4) * (1 - E.sm(S.B(1, 0.5))), 44);
      tape('嘌呤：还在汤里', cx, sy + ph + 86, PUR, stay * (1 - bowl), 38);
      // cue2：真正的办法
      if (bowl > 0.01) {
        ctx.save(); ctx.globalAlpha *= bowl;
        card({ x: 110, y: 990, w: 860, h: 280 }, {});
        // 一碗汤
        const bx = 300, by = 1130;
        fillPath(PAPER(), () => { ctx.moveTo(bx - 130, by - 40); ctx.quadraticCurveTo(bx - 120, by + 90, bx, by + 96); ctx.quadraticCurveTo(bx + 120, by + 90, bx + 130, by - 40); });
        fillPath(BROTH, () => ctx.ellipse(bx, by - 40, 130, 34, 0, 0, 7));
        pen(PAPER(), 6); ctx.beginPath(); ctx.moveTo(bx - 60, by - 90); ctx.quadraticCurveTo(bx - 50, by - 130, bx - 64, by - 160); ctx.moveTo(bx + 20, by - 90); ctx.quadraticCurveTo(bx + 30, by - 130, bx + 16, by - 160); ctx.stroke();
        note('想少摄入嘌呤', 660, 1120, INK(), bowl, 44, 'center', 800);
        note('靠少喝这碗汤', 660, 1180, INK(), bowl, 44, 'center', 800);
        ctx.restore();
      }
    };
  }

  // ===================================================================================== 生活里的那一刻：灶台上那口锅，漏勺悬在沫上
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const grow = close ? 1 : E.io(clamp(u / 2.2));                        // 前两秒：沫一圈圈长起来
    const reach = close ? 1 : E.out(clamp((u - 1.2) / 0.9));              // 漏勺伸进来，悬在沫上
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 灶台和后面的墙
    fillPath('#1E2126', () => ctx.rect(0, 1060, W, 500));
    fillPath('#3A3E46', () => ctx.rect(0, 1040, W, 26));
    // 窗：入冬的傍晚，外面发蓝
    fillPath('#2C4A66', () => ctx.roundRect(96, 260, 300, 300, 16));
    pen('#1E2126', 10); ctx.beginPath(); ctx.moveTo(246, 260); ctx.lineTo(246, 560); ctx.moveTo(96, 410); ctx.lineTo(396, 410); ctx.stroke();
    for (let i = 0; i < 7; i++) fillPath(PAPER(), () => ctx.arc(130 + h1(i * 3.1) * 240, 290 + h1(i * 7.4) * 240, 5, 0, 7));   // 飘的雪点
    // 锅：俯视，深色沫已经浮了一圈
    const px = 500, py = 800, RX = 400, RY = 230;
    potTop(px, py, RX, RY);
    ctx.save(); ctx.beginPath(); ctx.ellipse(px, py, RX, RY, 0, 0, 7); ctx.clip();
    if (!close) {
      foamRing(px, py, RX, RY, grow, SCUM, 5, S.t);
    } else {
      foamRing(px, py, RX, RY, 0.35, SCUM, 5, S.t);                        // 结尾：撇过大半，剩几缕
      foamRing(px, py, RX, RY, 0.7, PAPER(), 31, S.t, 16);                 // 留下的是白沫
    }
    meatPiece(px + 40, py + 80, 1.0, 0.18); meatPiece(px - 120, py + 30, 0.8, -0.5);
    // 汤面一直在滚：小泡冒上来又破掉
    for (let i = 0; i < 14; i++) {
      const u = (S.t * (0.5 + h1(i * 3.1) * 0.4) + h1(i * 6.6)) % 1, x = px + (h1(i * 4.4) - 0.5) * RX * 1.3, y = py + (h1(i * 8.8) - 0.5) * RY * 1.3;
      if (u < 0.7) { ctx.globalAlpha = 0.5 * Math.sin(Math.PI * u / 0.7); fillPath(mix(BROTH, '#FFFFFF', 0.5), () => ctx.arc(x, y, 5 + 9 * E.out(u / 0.7), 0, 7)); }
      else { const q = (u - 0.7) / 0.3; ctx.globalAlpha = (1 - q) * 0.6; pen(PAPER(), 3); ctx.beginPath(); ctx.arc(x, y, 11 + q * 14, 0, 7); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
    // 热气
    pen(rgba('#FFFFFF', 0.55), 9);
    for (let i = 0; i < 3; i++) {
      const x = px - 120 + i * 120, ph = S.t * 0.9 + i * 1.9;
      ctx.globalAlpha = 0.4 + 0.2 * Math.sin(ph); ctx.beginPath();
      for (let j = 0; j <= 12; j++) { const y = py - 250 - j * 14, xx = x + Math.sin(j * 0.5 + ph) * (10 + j * 1.4); j ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    // 你的漏勺，悬在沫上拿不定主意（close：舀着一团深色沫）
    const bob = Math.sin(S.t * 2.2) * 8;
    if (reach > 0.01) ladle(lerp(1360, 780, reach), lerp(1340, 640, reach) + bob, -0.12 + bob * 0.004, 1.15, close ? 1 : 0, SCUM);
    ctx.restore();
  };

  // ===================================================================================== 封面（vs 版式：同一只锅，两种沫）
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, side = S.side || 0;
    const RX = Math.min(b.w, b.h * 1.6) * 0.42, RY = RX * 0.56;
    potTop(cx, cy, RX, RY);
    ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy, RX, RY, 0, 0, 7); ctx.clip();
    if (side === 0) {
      foamRing(cx, cy, RX, RY, 1, SCUM, 5, 0);
      foamRing(cx, cy, RX, RY, 0.8, SCUMD, 17, 0, 12);
    } else {
      foamRing(cx, cy, RX, RY, 0.85, PAPER(), 31, 0, 16);
      fillPath(mix(BROTH, '#FFFFFF', 0.4), () => ctx.ellipse(cx - RX * 0.2, cy - RY * 0.25, RX * 0.3, RY * 0.25, -0.2, 0, 7));
    }
    meatPiece(cx + RX * 0.1, cy + RY * 0.3, RX / 380, 0.2);
    ctx.restore();
  };
})();
