'use strict';
// 发芽土豆，挖掉芽还能吃吗 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。storybook + crayon。
// 一条主线：一颗冒芽的土豆。橙色的雾 = 龙葵素的浓度。挖掉芽以后，橙雾还在整颗土豆里。
//   tuber：土豆剖面，平时几乎没有橙雾 → 发芽见光变绿，芽和绿皮橙得发红、条形图拉长 → 整颗都泛橙，挖掉的只是一小块
//   heat ：温度计 100 / 180 / 260（够不着）→ 三颗该扔的土豆进桶 + 发苦停 → 医院十字
// moment：厨房台面，手拿土豆，小刀挖掉最长的芽，芽弹进碗里，土豆surface泛起橙雾（开场）；结尾同一画面，橙雾一直在。
(() => {
  const CX = W / 2, SKIN = '#F6CBA5', SLEEVE = '#5B8DEF', WALL = '#F2B84B', TILE = '#F7CB73', BOARD = '#E3A867',
    SK = '#C79A5E', SK2 = '#8E6535', FLESH = '#F7EAC0', SPR = '#EDE6B0', SPR2 = '#9B6FD0', TOX = '#FF7A1A', GREEN = '#6FAE3E', RED = '#E5484D',
    BLADE = '#D5DEE8', HANDLE = '#7A4B2E', BIN = '#8FA3B8', OKC = '#1F9D63';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };

  // ---------- 土豆 ----------
  function body(R) {
    ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.1);
    ctx.bezierCurveTo(-R * 0.9, -R * 0.75, R * 0.3, -R * 0.85, R * 0.8, -R * 0.5);
    ctx.bezierCurveTo(R * 1.15, -R * 0.25, R * 1.05, R * 0.6, R * 0.45, R * 0.78);
    ctx.bezierCurveTo(-R * 0.1, R * 0.95, -R * 0.95, R * 0.8, -R * 0.95, -R * 0.1); ctx.closePath();
  }
  const EYES = [[-0.55, -0.42], [0.1, -0.5], [0.5, -0.2], [-0.2, 0.15], [0.25, 0.4], [-0.6, 0.35]];
  // 芽：从 (x,y) 朝 ang 方向长出 len，末端带紫色
  function sprout(x, y, len, ang, w = 24, t = 0) {
    if (len < 4) return;
    noArt(() => {
      ctx.save(); ctx.lineCap = 'round';
      const ex = x + Math.cos(ang) * len, ey = y + Math.sin(ang) * len, cxx = x + Math.cos(ang + 0.5) * len * 0.5, cyy = y + Math.sin(ang + 0.5) * len * 0.5;
      ctx.strokeStyle = SPR; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(cxx, cyy, ex, ey); ctx.stroke();
      ctx.strokeStyle = SPR2; ctx.lineWidth = w * 0.9; ctx.beginPath(); const f = 0.8; ctx.moveTo(lerp(lerp(x, cxx, f), lerp(cxx, ex, f), f), lerp(lerp(y, cyy, f), lerp(cyy, ey, f), f)); ctx.lineTo(ex, ey); ctx.stroke();
      ctx.restore();
    });
  }
  // 整颗土豆（外观）。o: sprouts [[eyeIdx,len,ang]], green 0..1, haze 0..1, wrinkle 0..1, hole [eyeIdx]
  function spud(x, y, R, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.fillStyle = SK; body(R); ctx.fill();
    noArt(() => {
      ctx.save(); body(R); ctx.clip();
      if (o.green) { ctx.globalAlpha *= 0.75 * o.green; ctx.fillStyle = GREEN; ctx.beginPath(); ctx.ellipse(R * 0.35, R * 0.35, R * 0.8, R * 0.55, 0.5, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      if (o.wrinkle) { ctx.strokeStyle = SK2; ctx.lineWidth = Math.max(5, R * 0.02); ctx.lineCap = 'round'; ctx.globalAlpha = 0.8 * o.wrinkle;
        for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.moveTo(-R * 0.8 + i * R * 0.25, -R * 0.6); ctx.quadraticCurveTo(-R * 0.6 + i * R * 0.25, -R * 0.1 + (i % 2) * R * 0.1, -R * 0.78 + i * R * 0.25, R * 0.55); ctx.stroke(); } ctx.globalAlpha = 1; }
      if (o.haze) { const g = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 1.1); g.addColorStop(0, 'rgba(255,122,26,' + (0.55 * o.haze) + ')'); g.addColorStop(1, 'rgba(255,60,10,' + (0.35 * o.haze) + ')'); ctx.fillStyle = g; ctx.fillRect(-R * 1.3, -R * 1.3, R * 2.6, R * 2.6); }
      ctx.restore();
      ctx.fillStyle = SK2; EYES.forEach(([ex, ey], i) => { const hole = (o.hole || []).includes(i); ctx.globalAlpha = 1; ctx.beginPath(); ctx.ellipse(ex * R, ey * R, R * (hole ? 0.1 : 0.045), R * (hole ? 0.08 : 0.03), 0.3, 0, 7); ctx.fill(); });
    });
    for (const [i, len, ang] of (o.sprouts || [])) sprout(EYES[i][0] * R, EYES[i][1] * R, len, ang, R * 0.07);
    ctx.restore();
  }
  // 剖面：皮 + 肉 + 橙雾。tox: {eye 0..1 眼周, skin 0..1 皮, all 0..1 整颗}
  function cut(x, y, R, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = SK; body(R); ctx.fill();
    ctx.save(); ctx.scale(0.9, 0.9); ctx.fillStyle = FLESH; body(R); ctx.fill(); ctx.restore();
    noArt(() => {
      ctx.save(); ctx.scale(0.9, 0.9); body(R); ctx.clip();
      ctx.strokeStyle = '#EAD79B'; ctx.lineWidth = 8; ctx.save(); ctx.scale(0.7, 0.7); body(R); ctx.stroke(); ctx.restore();
      const ex = EYES[0][0] * R / 0.9, ey = EYES[0][1] * R / 0.9;
      if (o.all) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 1.1); g.addColorStop(0, 'rgba(255,150,40,' + (0.45 * o.all) + ')'); g.addColorStop(1, 'rgba(255,100,20,' + (0.6 * o.all) + ')'); ctx.fillStyle = g; ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); }
      if (o.eye) { const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, R * 0.65); g.addColorStop(0, 'rgba(255,60,10,' + (0.9 * o.eye) + ')'); g.addColorStop(1, 'rgba(255,100,20,0)'); ctx.fillStyle = g; ctx.fillRect(-R * 1.2, -R * 1.2, R * 2.4, R * 2.4); }
      if (o.hole) { ctx.fillStyle = '#E4CF94'; ctx.beginPath(); ctx.arc(ex, ey, R * 0.13, 0, 7); ctx.fill(); }
      ctx.restore();
      if (o.green) { ctx.save(); body(R); ctx.clip(); ctx.strokeStyle = GREEN; ctx.lineWidth = R * 0.1; ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(0, 0, R * 1.0, R * 0.9, 0, -0.3, -0.3 + 3.6 * o.green); ctx.stroke(); ctx.restore(); }
      if (o.skinTox) { ctx.save(); body(R); ctx.clip(); ctx.strokeStyle = 'rgba(255,70,10,' + (0.8 * o.skinTox) + ')'; ctx.lineWidth = R * 0.12; body(R); ctx.stroke(); ctx.restore(); }
    });
    ctx.restore();
  }
  function knife(x, y, L, rot = 0) {                 // 小刀：刀尖在 (x,y)，朝左下
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = BLADE; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(L * 0.5, -L * 0.07); ctx.lineTo(L * 0.5, L * 0.05); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HANDLE; rr({ x: L * 0.48, y: -L * 0.07, w: L * 0.4, h: L * 0.12 }, L * 0.04); ctx.fill();
    ctx.restore();
  }
  function bowl(x, y, w) { ctx.fillStyle = '#E9F0F7'; ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.quadraticCurveTo(x - w * 0.45, y + w * 0.45, x, y + w * 0.45); ctx.quadraticCurveTo(x + w * 0.45, y + w * 0.45, x + w / 2, y); ctx.closePath(); ctx.fill(); }

  // ======================================================================================= moment
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, WALL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    noArt(() => { ctx.strokeStyle = TILE; ctx.lineWidth = 6; for (let y = 160; y < 720; y += 140) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } for (let x = 0; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x, 720); ctx.stroke(); } });
    fillR({ x: -20, y: 700, w: W + 40, h: 700 }, '#F1E4CC', 0);
    fillR({ x: 40, y: 780, w: 1000, h: 620 }, BOARD, 40);
    bowl(200, 1000, 300);
    const R = 270, px = CX + 20, py = 930;
    const k = close ? 1 : clamp((u - 0.9) / 0.5);                  // 最长的芽被挖掉的进度
    const sp = [[1, 260 * (1 - k), -1.6], [0, 170, -2.4], [2, 150, -0.7]];
    const hz = close ? 0.5 + 0.1 * Math.sin(S.t * 3) : clamp((u - 1.3) / 1.0) * 0.5;
    spud(px, py, R, { sprouts: sp, haze: hz, hole: k > 0.5 ? [1] : [] });
    // 刀：0.4 秒伸进来，1.0 秒一挑
    if (!close) {
      const come = E.out(clamp((u - 0.2) / 0.4)), flick = clamp((u - 0.85) / 0.25);
      const kx = px + EYES[1][0] * R, ky = py + EYES[1][1] * R;
      knife(lerp(kx + 300, kx, come) + flick * 40, lerp(ky - 260, ky, come) - flick * 60, 520, -0.7 - flick * 0.3);
      // 被挖掉的芽飞进碗里
      const fl = clamp((u - 1.0) / 0.7);
      if (fl > 0 && fl < 1) { const fx = lerp(kx, 200, E.io(fl)), fy = lerp(ky - 60, 940, fl) - Math.sin(fl * Math.PI) * 220; sprout(fx - 50, fy, 120, 0.4 + fl * 4, 24); }
      if (fl >= 1) sprout(150, 985, 110, 0.2, 24);
    } else sprout(150, 985, 110, 0.2, 24);
    // 手托着土豆（从下方伸进来）
    fit({ x: px - 280, y: 1020, w: 600, h: 340 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE, skin: SKIN }), 'bottom');
    ctx.restore();
  };

  // ======================================================================================= tuber：毒在哪儿
  HERO.tuber = S => {
    const t = S.t;
    const c1 = S.B(1, 0.6), c2 = S.B(2, 0.5);
    const grow = E.io(clamp(S.W(1, '发芽', 1.2))), green = E.io(clamp(S.W(1, '变绿', 1.0)));
    const total = E.io(S.W(2, '整颗', 0.9)), scoop = E.io(S.W(2, '挖掉', 0.7));
    const px = CX, py = 690, R = 330;
    // 太阳（见光）
    fade(green, () => { const sx = 900, sy = 330; ctx.fillStyle = '#FFD23F'; ell(sx, sy, 60, 60); noArt(() => { ctx.strokeStyle = '#FFB020'; ctx.lineWidth = 10; ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + t * 0.5; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 85, sy + Math.sin(a) * 85); ctx.lineTo(sx + Math.cos(a) * 115, sy + Math.sin(a) * 115); ctx.stroke(); } }); });
    // 芽
    const eyeX = px + EYES[0][0] * R * 0.95, eyeY = py + EYES[0][1] * R * 0.95;
    if (scoop < 0.5) { sprout(eyeX, eyeY, 40 + 170 * grow, -2.3, 24); sprout(px + EYES[1][0] * R, py + EYES[1][1] * R, 20 + 110 * grow, -1.5, 20); }
    cut(px, py, R, { eye: (0.25 + 0.75 * grow) * (scoop > 0.5 ? 0.8 : 1), skinTox: green * 0.8, green: green, all: total * 0.9, hole: scoop > 0.5 });
    // 挖下来的一小块飞走
    if (scoop > 0.01 && scoop < 1) { const q = scoop; ctx.save(); ctx.globalAlpha *= 1 - q * q; ctx.translate(eyeX - q * 120, eyeY - q * 160); ctx.fillStyle = '#FF7A1A'; ell(0, 0, 44, 36); ctx.restore(); sprout(eyeX - q * 120, eyeY - q * 160, 150, -2.3, 24); }
    // 标签
    popAt(px - 20, 290, S.W(0, '龙葵素', 0.4), () => chip('龙葵素 · 天然毒素', px - 20, 290, COL.panel, 1, 40, COL.ink));
    popAt(250, 1000, grow, () => chip('芽眼最浓', 250, 1000, TOX, 1, 40, '#FFFFFF'));
    fade(green * (1 - total), () => chip('变绿的皮', 840, 1000, GREEN, 1, 40, '#FFFFFF'));
    popAt(px, 560, total, () => chip('整颗都在涨', px, 560, TOX, 1, 56, '#FFFFFF'));
    popAt(px - 280, 380, S.W(2, '挖掉', 0.4), () => chip('挖掉的', px - 280, 380, COL.panel, 1, 40, COL.ink));
    // 条形图：每公斤毫克
    const bx = 120, bw = 840, by1 = 1130, by2 = 1230;
    fade(S.W(0, '十几二十', 0.4), () => {
      txt('每公斤里的毫克', bx, 1082, { size: 36, color: COL.dim, weight: 700 });
      noArt(() => { fillR({ x: bx, y: by1 - 28, w: Math.max(8, bw * 20 / 2200), h: 56 }, OKC, 8); });
      txt('正常 12–20', bx + 40, by1 + 12, { size: 38, weight: 800, color: COL.ink });
    });
    const barK = E.out(S.W(1, '一千五百', 1.2));
    fade(barK > 0.01 ? 1 : 0, () => {
      noArt(() => { fillR({ x: bx, y: by2 - 28, w: bw * 1500 / 2200 * barK, h: 56 }, TOX, 8); });
      txt('变绿的皮 1500+', bx + 20, by2 + 12, { size: 38, weight: 800, color: '#FFFFFF' });
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= heat：扔不扔
  HERO.heat = S => {
    const t = S.t, c1 = E.io(S.B(1, 0.5)), c2 = E.io(S.B(2, 0.5));
    // ---- 0：温度计
    fade(1 - c1, () => {
      const tx = 210, top = 340, bot = 1180, tmax = 300, Y = d => bot - (bot - top) * d / tmax;
      noArt(() => { fillR({ x: tx - 28, y: top - 20, w: 56, h: bot - top + 60, }, COL.panel, 28); });
      const level = Math.min(100, 100 * S.W(0, '煮', 0.6)) + 0; const lv2 = 100 + 80 * E.io(S.W(0, '炸', 0.7));
      const cur = S.W(0, '炸', 0.7) > 0 ? lv2 : level;
      noArt(() => { fillR({ x: tx - 16, y: Y(Math.max(cur, 8)), w: 32, h: bot - Y(Math.max(cur, 8)) + 20 }, RED, 16); ctx.fillStyle = RED; ell(tx, bot + 30, 44, 44); });
      for (const [d, lab, bg, k] of [[100, '煮 100℃', COL.panel, S.W(0, '煮', 0.4)], [180, '一般油炸 180℃', COL.panel, S.W(0, '炸', 0.4)], [260, '分解 260℃+', TOX, S.W(0, '二百六十', 0.4)]]) {
        noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(tx + 30, Y(d)); ctx.lineTo(tx + 90, Y(d)); ctx.stroke(); });
        popAt(tx + 330, Y(d), k, () => chip(lab, tx + 330, Y(d), bg, 1, 40, bg === TOX ? '#FFFFFF' : COL.ink));
      }
      // 够不着的缺口
      const gap = S.W(0, '去不干净', 0.5);
      fade(gap, () => { noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 8; ctx.setLineDash([16, 12]); ctx.beginPath(); ctx.moveTo(tx + 560, Y(185)); ctx.lineTo(tx + 560, Y(255)); ctx.stroke(); ctx.setLineDash([]); }); chip('差一大截', tx + 650, Y(220), RED, 1, 40, '#FFFFFF'); });
      // 锅里的土豆块，橙雾不散
      spud(800, 860, 140, { haze: 0.9, rot: 0.3 });
      popAt(800, 1060, S.W(0, '耐烫', 0.4), () => chip('毒还在', 800, 1060, TOX, 1, 44, '#FFFFFF'));
    });
    // ---- 1：三颗该扔的土豆进桶
    fade(c1 * (1 - c2), () => {
      const items = [
        { x: 200, o: { sprouts: [[0, 150, -2.3], [1, 110, -1.5]], haze: 0.6 }, lab: '芽长出来', w: S.W(1, '长出来', 0.4) },
        { x: 540, o: { wrinkle: 1, haze: 0.5 }, lab: '发软发皱', w: S.W(1, '发软', 0.4) },
        { x: 880, o: { green: 1, haze: 0.6 }, lab: '大片发绿', w: S.W(1, '发绿', 0.4) }];
      const toss = E.in(clamp(S.W(1, '整颗扔', 0.8)));
      for (const it of items) {
        const yy = lerp(500, 1000, toss);
        fade(it.w, () => { spud(it.x, yy, 120, it.o); chip(it.lab, it.x, 360, COL.panel, 1, 36, COL.ink); });
      }
      // 桶
      noArt(() => { ctx.fillStyle = BIN; ctx.beginPath(); ctx.moveTo(250, 1000); ctx.lineTo(830, 1000); ctx.lineTo(780, 1290); ctx.lineTo(300, 1290); ctx.closePath(); ctx.fill(); fillR({ x: 230, y: 975, w: 620, h: 40 }, '#6E8299', 16); });
      popAt(CX, 560, S.W(1, '整颗扔', 0.4), () => chip('整颗扔', CX, 560, RED, 1, 60, '#FFFFFF'));
      // 发苦就停
      const bt = S.W(1, '发苦', 0.4);
      popAt(CX, 700, bt, () => { chip('发苦 · 喉咙刺 → 别再吃', CX, 700, COL.panel, 1, 40, RED); });
    });
    // ---- 2：医院
    fade(c2, () => {
      const cx = CX, cy = 560;
      fillR({ x: cx - 150, y: cy - 150, w: 300, h: 300 }, '#FFFFFF', 40);
      noArt(() => { fillR({ x: cx - 40, y: cy - 110, w: 80, h: 220 }, RED, 12); fillR({ x: cx - 110, y: cy - 40, w: 220, h: 80 }, RED, 12); });
      popAt(250, 880, S.W(2, '恶心', 0.4), () => chip('恶心', 250, 880, COL.panel, 1, 52, COL.ink));
      popAt(540, 960, S.W(2, '呕吐', 0.4), () => chip('呕吐', 540, 960, COL.panel, 1, 52, COL.ink));
      popAt(830, 880, S.W(2, '肚子疼', 0.4), () => chip('肚子疼', 830, 880, COL.panel, 1, 52, COL.ink));
      popAt(CX, 1130, S.W(2, '医院', 0.4), () => chip('别硬扛 · 去医院', CX, 1130, RED, 1, 60, '#FFFFFF'));
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= cover
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.55, k = Math.min(b.w / 1000, b.h / 900);
    posterBg('#7EC8E3', '#2E8FB5', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    spud(0, 60, 380, { sprouts: [[0, 230, -2.3], [1, 190, -1.6], [2, 150, -0.8], [4, 110, 0.7]], haze: 0.35, rot: -0.1 });
    knife(300, -330, 560, -0.8);
    ctx.restore();
  };
})();
