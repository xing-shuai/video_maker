'use strict';
// 2026-11-27 飞机起飞前为什么要先洗个澡：机翼剖面气流 + 停机坪除冰作业
// night / flat：深色停机坪，实色块面，除冰液橙、防冰液绿为实物色。
(() => {
  const FLD = '#FF9A3E';      // 除冰液（加热、冲洗）
  const FLM = '#63D98C';      // 防冰液（粘稠、挂膜）
  const FROST = '#DCEBF5';    // 冰霜
  const STEEL = '#A9C0D1', STEEL_D = '#5C7789', NIGHT = '#0C1826';
  const SNOWC = 'rgba(233,243,251,0.9)';

  const lab = (s, x, y, c = COL.ink, size = 32, align = 'center') =>
    txt(s, x, y, { size, weight: 700, color: c, align, base: 'middle' });
  const fade = (a, f) => { if (a < 0.005) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const tagP = (s, x, y, bg, a, o = {}) => {
    if (a <= 0.01) return;
    pill(s, x, y, { size: o.size || 30, bg, color: o.color || COL.on, alpha: a, align: o.align || 'center' });
  };
  function grad(r, a, b, rad = 0, horiz = false) {
    const g = ctx.createLinearGradient(r.x, r.y, horiz ? r.x + r.w : r.x, horiz ? r.y : r.y + r.h);
    g.addColorStop(0, a); g.addColorStop(1, b);
    ctx.fillStyle = g; rr(r, rad); ctx.fill();
  }
  function snow(n, x0, y0, x1, y1, t, r = 3) {
    ctx.fillStyle = SNOWC;
    for (let i = 0; i < n; i++) {
      const p = (t * 0.09 + h1(i * 5.13)) % 1;
      const x = x0 + h1(i * 3.7) * (x1 - x0) + Math.sin(t * 1.1 + i) * 12;
      ctx.globalAlpha = 0.25 + 0.5 * h1(i * 7);
      ell(x, y0 + p * (y1 - y0), r * (0.6 + h1(i) * 0.7), r * (0.6 + h1(i) * 0.7));
    }
    ctx.globalAlpha = 1;
  }

  // ============================ 翼型（剖面） ============================
  // 归一化翼型：上翼面隆起、前缘圆头、后缘尖
  const AIR = (() => {
    const up = [], dn = [];
    for (let i = 0; i <= 30; i++) {
      const x = i / 30;
      const t = 0.115 * (x < 0.3 ? Math.sqrt(x / 0.3) : 1 - Math.pow((x - 0.3) / 0.7, 1.5));
      const cam = 0.03 * Math.sin(Math.PI * Math.pow(x, 0.9));
      up.push([x, -cam - t]); dn.push([x, -cam + t]);
    }
    return { up, dn };
  })();
  function airfoilPath(cx, cy, w) {
    ctx.beginPath();
    AIR.up.forEach(([x, y], i) => { const X = cx - w / 2 + x * w, Y = cy + y * w; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); });
    for (let i = AIR.dn.length - 1; i >= 0; i--) { const [x, y] = AIR.dn[i]; ctx.lineTo(cx - w / 2 + x * w, cy + y * w); }
    ctx.closePath();
  }
  // 翼面上一点（x 为弦向 0–1，surface 'up'|'dn'）
  const onWing = (cx, cy, w, x, s) => {
    const a = (s === 'up' ? AIR.up : AIR.dn)[Math.round(clamp(x, 0, 1) * 30)];
    return [cx - w / 2 + a[0] * w, cy + a[1] * w];
  };
  // 冰霜层：前缘+上翼面的毛糙白层，extent 0–1 从 LE 往 TE 爬
  function frostLayer(cx, cy, w, extent, alpha) {
    if (extent <= 0.01) return;
    ctx.save(); ctx.globalAlpha = alpha;
    ctx.fillStyle = FROST;
    ctx.beginPath();
    const n = 16;
    for (let i = 0; i <= n; i++) {
      const x = (i / n) * clamp(extent, 0, 1);
      const [wx, wy] = onWing(cx, cy, w, x, 'up');
      const jg = h1(i * 11.7) * w * 0.014;
      i ? ctx.lineTo(wx, wy - jg - w * 0.008) : ctx.moveTo(wx, wy - w * 0.008);
    }
    for (let i = n; i >= 0; i--) {
      const x = (i / n) * clamp(extent, 0, 1);
      const [wx, wy] = onWing(cx, cy, w, x, 'up');
      ctx.lineTo(wx, wy + w * 0.012);
    }
    ctx.closePath(); ctx.fill();
    // 前缘底面也挂一点
    ctx.beginPath();
    AIR.dn.slice(0, 6).forEach(([x, y], i) => { const X = cx - w / 2 + x * w, Y = cy + y * w; i ? ctx.lineTo(X, Y + h1(i) * w * 0.012) : ctx.moveTo(X, Y); });
    ctx.strokeStyle = FROST; ctx.lineWidth = w * 0.016; ctx.stroke();
    ctx.restore();
  }
  // 气流线：翼型上/下各几条，sep>0 时上翼面后半脱离
  function streamlines(cx, cy, w, t, sep) {
    const lines = [[-0.16, 0.9], [-0.25, 0.55], [-0.33, 0.3], [0.10, 0.8]];
    lines.forEach(([off, sp], j) => {
      const pts = [];
      for (let i = 0; i <= 46; i++) {
        const x = i / 46;
        const wx = cx - w * 0.68 + x * w * 1.36;
        const bump = Math.exp(-Math.pow((x - 0.42) / 0.24, 2));
        let y = cy + off * w - bump * (off < 0 ? w * 0.075 : w * 0.02);
        if (sep > 0 && off < 0) {                       // 分离点后向上翻起
          const d = Math.max(0, x - 0.44) / 0.56;
          y -= d * d * w * 0.13 * sep + Math.sin(d * 9 + j * 2) * w * 0.010 * sep;
        }
        pts.push([wx, y]);
      }
      const hot = sep > 0 && off < 0;
      ctx.strokeStyle = hot ? rgba(mix(COL.accent2, FLD, sep), 0.65) : rgba(COL.accent2, 0.55);
      ctx.lineWidth = 5; ctx.lineJoin = 'round';
      ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      for (let k = 0; k < 3; k++) {
        const p = (t * 0.13 * sp + k / 3 + j * 0.11) % 1;
        const [dx, dy] = pts[Math.min(46, Math.round(p * 46))];
        ctx.fillStyle = hot ? rgba(FLD, 0.9) : rgba(COL.accent2, 0.85);
        ell(dx, dy, 6, 6);
      }
    });
  }
  // 除冰车：车体+罐+两节臂+斗，boom 0 收起→1 高举；dir=1 臂朝右，-1 朝左
  function truck(cx, gy, k, boom, dir = 1) {
    ctx.save(); ctx.translate(cx, gy); ctx.scale(dir * k, k);
    fillR({ x: -150, y: -34, w: 300, h: 20 }, '#31485C', 8);                    // 底盘
    fillR({ x: -150, y: -60, w: 150, h: 46 }, '#DCE5EC', 6);                    // 驾驶室
    fillR({ x: -138, y: -52, w: 46, h: 24 }, '#22394D', 4);                     // 车窗
    grad({ x: -6, y: -76, w: 150, h: 62 }, '#E2B64C', '#C79A33', 14, true);     // 罐体
    for (const wx of [-95, 95]) { ctx.fillStyle = '#17222E'; ell(wx, -8, 22, 22); ctx.fillStyle = '#5B7288'; ell(wx, -8, 10, 10); }
    // 两节臂
    const a1 = -0.9 - boom * 0.85, a2 = a1 + 1.35;
    const jx = 60 + Math.cos(a1) * 190, jy = -60 + Math.sin(a1) * 190;
    const bx = jx + Math.cos(a2) * 150, by = jy + Math.sin(a2) * 150;
    line(60, -60, jx, jy, '#E8C96B', 16); line(60, -60, jx, jy, '#8A6E2A', 4);
    line(jx, jy, bx, by, '#E8C96B', 13); line(jx, jy, bx, by, '#8A6E2A', 4);
    fillR({ x: bx - 26, y: by - 20, w: 52, h: 34 }, '#C46A32', 6);              // 斗
    strokeR({ x: bx - 26, y: by - 44, w: 52, h: 40 }, '#C46A32', 5, 6);
    ctx.restore();
    return [cx + bx * dir * k, gy + (by - 34) * k];                             // 喷嘴世界坐标
  }
  // 喷流：从喷嘴向目标点的锥形液幕 + 溅点
  function spray(nx, ny, tx, ty, color, t, strength = 1) {
    if (strength <= 0.01) return;
    ctx.save(); ctx.globalAlpha = strength;
    const dx = tx - nx, dy = ty - ny, len = Math.hypot(dx, dy);
    const ux = dx / len, uy = dy / len, px = -uy, py = ux;
    for (let i = 0; i < 26; i++) {
      const s = h1(i * 3.1), sp = (t * (1.6 + h1(i)) + s) % 1;
      const wob = Math.sin(sp * 12 + i) * 0.5;
      const r = (s - 0.5) * 46 * (0.3 + sp) + wob * 8;
      ctx.fillStyle = rgba(color, 0.25 + 0.6 * (1 - sp));
      ell(nx + dx * sp + px * r, ny + dy * sp + py * r, 7 - sp * 4, 5 - sp * 2.5);
    }
    // 落点溅起
    for (let i = 0; i < 8; i++) {
      const s = (t * 2 + h1(i * 9)) % 1;
      ctx.fillStyle = rgba(color, 0.5 * (1 - s));
      ell(tx + (h1(i * 4) - 0.5) * 60, ty - s * 26, 4, 3);
    }
    ctx.restore();
  }

  // ============================ 生活里的那一刻 ============================
  // 舷窗里：雪夜停机坪，一台车举着臂往机翼上喷橙色的水
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const sweep = close ? 1 : E.sm(clamp((u - 0.6) / 2.4));   // 喷弧从翼根扫向翼尖
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 机舱内壁
    grad({ x: 0, y: 0, w: W, h: 1340 }, '#1B2B3D', '#0B1420');
    fillR({ x: 0, y: 1080, w: W, h: 260 }, '#0A121C');        // 窗下壁板
    // 舷窗
    const win = { x: 80, y: 290, w: 920, h: 780 };
    ctx.save(); rr(win, 130); ctx.clip();
    grad(win, '#22405C', '#070F1A');
    // 远处场灯与机库光斑
    for (let i = 0; i < 9; i++) {
      const lx = win.x + 40 + h1(i * 9) * (win.w - 80), ly = win.y + 240 + h1(i * 4) * 120;
      ctx.fillStyle = rgba('#FFD9A0', 0.25 + 0.2 * h1(i)); ell(lx, ly, 7 + h1(i) * 10, 7 + h1(i) * 10);
    }
    // 机坪地面
    grad({ x: win.x, y: win.y + 470, w: win.w, h: win.y + win.h - win.y - 470 }, '#1C2E40', '#0A1520');
    for (let i = 0; i < 6; i++) { ctx.fillStyle = rgba('#EAF2F8', 0.10); fillR({ x: win.x + h1(i) * win.w - 60, y: win.y + 480 + h1(i * 3) * 200, w: 120 + h1(i * 7) * 140, h: 14 }, 'rgba(0,0,0,0)', 7); }
    // 你的机翼：从右下往画面中部延伸的翼面
    const wy = win.y + 460;
    const wingPoly = [[win.x + 40, wy + 200], [win.x + 640, wy + 60], [win.x + 940, wy + 130], [win.x + 330, wy + 340]];
    ctx.save();
    ctx.beginPath(); wingPoly.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    const wg = ctx.createLinearGradient(win.x, wy, win.x + 800, wy + 260);
    wg.addColorStop(0, '#3D5468'); wg.addColorStop(1, '#1B2C3C'); ctx.fillStyle = wg; ctx.fill();
    ctx.clip();
    // 翼面上的残雪（被喷到的那一段变干净）
    for (let i = 0; i < 26; i++) {
      const px = win.x + 120 + h1(i * 3.3) * 640, py = wy + 90 + h1(i * 5.1) * 190;
      const cleared = (px - win.x) / 640 < sweep ? 0.12 : 0.75;
      ctx.fillStyle = rgba(FROST, cleared * (0.4 + h1(i) * 0.6));
      ell(px, py, 16 + h1(i) * 26, 8 + h1(i * 7) * 8);
    }
    // 冲洗液顺着翼面流下的湿痕
    ctx.fillStyle = rgba(FLD, 0.18);
    for (let i = 0; i < 7; i++) { const px = win.x + 140 + h1(i * 6.2) * 500; if ((px - win.x) / 640 < sweep) fillR({ x: px, y: wy + 110 + h1(i) * 120, w: 5, h: 90 }, rgba(FLD, 0.16), 2); }
    ctx.restore();
    // 除冰车的臂从右下探进来，喷嘴对着翼面扫
    const nx = win.x + 700 - sweep * 430, ny = win.y + 580;
    line(win.x + win.w + 60, win.y + 880, nx + 40, ny + 60, '#C79A33', 26);   // 臂（从右下延伸）
    fillR({ x: nx + 8, y: ny + 28, w: 64, h: 44 }, '#C46A32', 8);      // 斗
    // 喷弧
    const tx = nx - 120, ty = wy + 210 + (1 - sweep) * 30;
    spray(nx, ny, tx, ty, FLD, S.t, close ? 0.35 : 1);
    snow(40, win.x, win.y, win.x + win.w, win.y + win.h, S.t, 2.4);
    ctx.restore();
    // 窗框
    strokeR(win, '#5C7A92', 26, 130); strokeR({ x: win.x + 16, y: win.y + 16, w: win.w - 32, h: win.h - 32 }, '#0B1420', 8, 110);
    // 前排座椅靠背剪影：你坐在它后面
    fillR({ x: 690, y: 1130, w: 310, h: 220 }, '#081019', 70);
    strokeR({ x: 690, y: 1130, w: 310, h: 220 }, '#22374C', 5, 70);
    ctx.restore();
  };

  // ============================ 封面主体 ============================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#16405E', '#081A2B', { x: cx, y: cy, rays: 0 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    // 雪夜停机坪小画：机翼斜面 + 高举喷臂 + 橙色液幕
    fillR({ x: -430, y: 150, w: 860, h: 220 }, '#152939', 0);
    const wp = [[-400, 130], [60, -30], [430, 40], [-60, 220]];
    ctx.save(); ctx.beginPath(); wp.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    const g = ctx.createLinearGradient(-400, -40, 430, 220);
    g.addColorStop(0, '#4A657C'); g.addColorStop(1, '#22394E'); ctx.fillStyle = g; ctx.fill(); ctx.clip();
    for (let i = 0; i < 20; i++) { ctx.fillStyle = rgba(FROST, 0.5); ell(-360 + h1(i * 3) * 620, -10 + h1(i * 5) * 200, 20 + h1(i) * 30, 10 + h1(i) * 8); }
    ctx.restore();
    strokeR({ x: -430, y: -140, w: 860, h: 480 }, '#5C7A92', 8, 16);
    // 喷臂 + 斗 + 橙色扇形喷流
    line(330, 300, 240, 80, '#E8C96B', 20); line(240, 80, 60, -40, '#E8C96B', 16);
    fillR({ x: 34, y: -76, w: 60, h: 44 }, '#C46A32', 8); strokeR({ x: 34, y: -96, w: 60, h: 60 }, '#C46A32', 6, 8);
    for (let i = 0; i < 34; i++) {
      const s = h1(i * 3.1), sp = (0.55 + s) % 1;
      const tx = -60 + s * 220, ty = 30 + s * 90;
      ctx.fillStyle = rgba(FLD, 0.35 + 0.5 * (1 - sp));
      ell(64 + (tx - 64) * sp, -70 + (ty + 70) * sp + (h1(i * 7) - 0.5) * 40, 9 - sp * 4, 6 - sp * 2);
    }
    snow(30, -430, -160, 430, 300, 6, 3);
    ctx.restore();
  };

  // ============================ 场景1：一层霜有多坏 ============================
  HERO.wing = S => {
    const frost = E.io(S.W(2, '挂了一层霜', 1.0));       // 霜爬上翼面
    const sep = E.io(S.W(4, '脱开', 0.9));               // 气流分离
    const mag = E.out(S.W(3, '砂纸', 0.5));              // 放大镜看前缘
    const pre = E.out(S.B(5, 0.7));                      // 数字卡先出（空表）
    const heat = S.W(7, '热气', 0.8) * (1 - E.io(S.W(7, '只能', 0.6)));
    const need = S.W(7, '只能', 0.7);
    const gone = E.io(S.B(7, 0.6));                      // 句7 起，量表和放大镜收起
    const CX = 540, CY = 560, W2 = 720;
    // 翼型
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.4)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 12;
    airfoilPath(CX, CY, W2); ctx.fillStyle = '#233849'; ctx.fill(); ctx.restore();
    airfoilPath(CX, CY, W2);
    const wg = ctx.createLinearGradient(CX, CY - 90, CX, CY + 40);
    wg.addColorStop(0, '#7E9BAC'); wg.addColorStop(0.5, '#476072'); wg.addColorStop(1, '#2B4052');
    ctx.fillStyle = wg; ctx.fill(); ctx.strokeStyle = '#9FB7C8'; ctx.lineWidth = 4; ctx.stroke();
    frostLayer(CX, CY, W2, frost * 0.55, 0.95);
    // 热气防冰：前缘内部的加热通道亮起来（句4）
    if (heat > 0.01) {
      ctx.save(); ctx.globalAlpha = heat;
      ctx.strokeStyle = FLD; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.shadowColor = FLD; ctx.shadowBlur = 22;
      ctx.beginPath();
      for (let i = 2; i <= 9; i++) { const [x, y] = onWing(CX, CY, W2, i / 30, 'up'); i === 2 ? ctx.moveTo(x + 4, y + 26) : ctx.lineTo(x + 4, y + 26); }
      ctx.stroke(); ctx.restore();
    }
    streamlines(CX, CY, W2, S.t, sep);
    // 升力柱：托住机翼（句0起，气流分离时缩短、发橙、发抖；句5让位给读数卡）
    const liftA = 1 - E.io(S.B(5, 0.5));
    if (liftA > 0.01) {
      const base = 1250, top0 = 700;
      const lift = 1 - sep * 0.5;
      const top = base - (base - top0) * lift + Math.sin(S.t * 8) * 6 * sep;
      const acol = mix(COL.accent2, COL.hot, sep * 0.8);
      fade(liftA, () => {
        line(120, base + 8, 960, base + 8, '#37536A', 3, 0.7, [8, 10]);
        const g2 = ctx.createLinearGradient(0, top, 0, base);
        g2.addColorStop(0, rgba(acol, 0.5)); g2.addColorStop(1, rgba(acol, 0.07));
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.moveTo(CX - 180, base); ctx.lineTo(CX - 90, top); ctx.lineTo(CX + 90, top); ctx.lineTo(CX + 180, base); ctx.closePath(); ctx.fill();
        arrow(CX, top + 150, CX, top + 16, acol, 13, 1, 30);
        lab('升力托住机翼', CX, top + 200, acol, 32);
      });
    }
    // 句0/1 标签
    tagP('气流贴着翼面走', CX, 330, COL.accent2, E.out(S.W(1, '贴着它', 0.5)) * (1 - E.io(S.B(3, 0.4))), { color: NIGHT });
    arrow(CX - W2 / 2 + 60, CY + W2 * 0.20, CX - W2 / 2 + 60, CY + W2 * 0.02, COL.accent2, 7, E.out(S.W(0, '气流差', 0.5)) * (1 - E.io(S.B(3, 0.4))), 16);
    // 句2：雪变密
    snow(Math.round(12 + frost * 40), CX - W2 / 2 - 120, 280, CX + W2 / 2 + 120, 700, S.t, 2.2);
    tagP('停了一晚，挂霜', CX - W2 / 2 + 10, CY - 150, COL.blue, E.out(S.W(2, '一层霜', 0.4)) * (1 - E.io(S.B(3, 0.4))), { color: COL.on, align: 'left', size: 28 });
    // 句3/4：放大镜圈前缘毛糙 + 气流半路脱开（句7 收起）
    if (mag > 0.01 && gone < 1) {
      const [mx, my] = onWing(CX, CY, W2, 0.13, 'up');
      fade(mag * (1 - gone), () => {
        ctx.strokeStyle = COL.on; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(mx, my - 14, 62, 0, 7); ctx.stroke();
        line(mx + 44, my + 30, mx + 110, my + 96, COL.on, 7);
        ctx.save(); ctx.beginPath(); ctx.arc(mx, my - 14, 58, 0, 7); ctx.clip();
        for (let i = 0; i < 24; i++) { ctx.fillStyle = rgba(FROST, 0.9); ell(mx - 50 + h1(i * 3) * 100, my - 56 + h1(i * 5) * 84, 4 + h1(i) * 7, 3 + h1(i * 7) * 5); }
        ctx.restore();
        tagP('像砂纸', mx + 130, my + 120, COL.hot, 1, { color: COL.on });
      });
      tagP('气流半路脱开', CX + 210, 400, COL.hot, E.out(S.W(4, '脱开', 0.4)) * (1 - gone), { color: COL.on });
    }
    // 句5/6：下半屏读数——阻力 +40%、升力 −30%（句7 收起）
    const gy = 960;
    fade(pre * (1 - gone), () => {
      grad({ x: 90, y: gy, w: 900, h: 340 }, '#132433', '#0B1826', 26);
      strokeR({ x: 90, y: gy, w: 900, h: 340 }, '#37536A', 4, 26);
      // 阻力条上涨
      const bp = E.out(S.W(6, '四成', 0.8));
      lab('阻力', 210, gy + 60, COL.dim, 30);
      fillR({ x: 150, y: gy + 240 - bp * 170, w: 120, h: bp * 170 }, FLD, 12);
      line(150, gy + 240, 270, gy + 240, '#4A6478', 4);
      txt('+' + Math.round(bp * 40) + '%', 210, gy + 200 - bp * 170, { size: 56, weight: 900, fam: F.disp, color: FLD, align: 'center' });
      // 升力条下跌
      const lp = E.out(S.W(6, '三成', 0.8));
      lab('升力', 430, gy + 60, COL.dim, 30);
      fillR({ x: 370, y: gy + 240 - 170, w: 120, h: 170 - lp * 51 }, COL.accent2, 12);
      txt('−' + Math.round(lp * 30) + '%', 430, gy + 200 - 170 + lp * 60, { size: 56, weight: 900, fam: F.disp, color: COL.accent2, align: 'center' });
      // 硬币参照
      ctx.save(); ctx.translate(700, gy + 160);
      grad({ x: 0, y: -14, w: 150, h: 30 }, '#D8C27A', '#9C8445', 15, false);
      strokeR({ x: 0, y: -14, w: 150, h: 30 }, '#E9D696', 3, 15);
      ctx.restore();
      lab('比一枚硬币还薄', 790, gy + 220, COL.dim, 28);
      lab('冰霜的厚度', 790, gy + 90, COL.ink, 30);
      line(700, gy + 100, 700, gy + 130, COL.dim, 3, 0.6, [5, 5]);
      lab('前缘积冰约 1 毫米', 250, gy + 300, COL.dim, 26);
    });
    // 句7：天上热气 vs 地面靠洗
    tagP('天上：热气烤着前缘', CX, 300, FLD, E.out(S.W(7, '热气', 0.4)), { color: NIGHT });
    tagP('停在地面：只能靠人洗', CX, 300, COL.hot, E.out(S.W(7, '只能', 0.4)), { color: COL.on });
    // 句7 下半屏：发动机短舱引热气进前缘 → 地面等除冰车进场
    const show7 = Math.max(heat, need);
    fade(show7, () => {
      grad({ x: 210, y: 1090, w: 250, h: 130 }, '#7E96A9', '#3F5A70', 65);
      strokeR({ x: 210, y: 1090, w: 250, h: 130 }, '#9FB7C8', 3, 65);
      ctx.fillStyle = '#17293A'; ell(275, 1155, 44, 44);
      ctx.fillStyle = '#0A141F'; ell(275, 1155, 28, 28);
      if (heat > 0.01) {
        ctx.save(); ctx.globalAlpha = heat;
        ctx.strokeStyle = FLD; ctx.lineWidth = 9; ctx.lineCap = 'round';
        ctx.shadowColor = FLD; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(430, 1120); ctx.quadraticCurveTo(470, 960, 330, 700); ctx.stroke();
        ctx.restore();
      }
      lab('发动机', 335, 1265, COL.dim, 28);
    });
    fade(need, () => {
      const tx2 = 640 + (1 - need) * 300;
      truck(tx2, 1285, 0.55, 0.08, -1);
      lab('除冰车进场', tx2, 1160, COL.ink, 28);
    });
  };

  // ============================ 场景2：两道水，一次抢时间 ============================
  HERO.wash = S => {
    const wash = E.io(S.W(0, '冲下去', 1.0));            // 冲洗进度
    const sprayOn = E.io(S.W(0, '除冰液', 0.6));         // 开始喷
    const film = E.io(S.W(1, '防冰液', 0.9));            // 第二道
    const sched = E.io(S.B(5, 0.7));                     // 登机后才洗
    // 背景：停机坪夜
    grad({ x: 0, y: 240, w: W, h: 1090 }, '#16293C', '#070F19');
    // 远处航站楼剪影 + 一排窗灯
    for (let i = 0; i < 9; i++) {
      const bw = 70 + h1(i * 6) * 130, bh = 40 + h1(i * 9) * 60;
      fillR({ x: -20 + i * 118, y: 990 - bh, w: bw, h: bh }, '#122031', 4);
    }
    for (let i = 0; i < 22; i++) { ctx.fillStyle = rgba('#FFE9B0', 0.35 + 0.3 * h1(i)); ell(30 + i * 46 + h1(i * 3) * 20, 930 + h1(i * 5) * 40, 4, 4); }
    // 机坪高杆灯（避开机身遮挡，左右各一）
    for (const lx of [58, 985]) {
      line(lx, 990, lx, 560, '#2C4459', 9);
      line(lx - 34, 568, lx + 34, 568, '#2C4459', 8);
      const lg = ctx.createRadialGradient(lx, 560, 6, lx, 560, 110);
      lg.addColorStop(0, rgba('#FFE9B0', 0.30)); lg.addColorStop(1, rgba('#FFE9B0', 0));
      ctx.fillStyle = lg; ell(lx, 560, 110, 70);
      ctx.fillStyle = rgba('#FFE9B0', 0.95); ell(lx - 20, 560, 7, 6); ell(lx + 20, 560, 7, 6);
    }
    snow(46, 60, 250, 1020, 1010, S.t, 2.4);
    grad({ x: 0, y: 990, w: W, h: 340 }, '#1C2E3F', '#0B1623');
    line(0, 990, W, 990, '#37536A', 5);
    line(0, 1150, W, 1150, 'rgba(233,243,251,0.20)', 4, 0.8, [26, 34]);   // 滑行道虚线
    // 飞机侧视：机身+尾翼+靠近视角的机翼面
    const fy = 620;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
    grad({ x: 120, y: fy - 90, w: 740, h: 190 }, '#8CA6B8', '#4A6378', 95); ctx.restore();
    strokeR({ x: 120, y: fy - 90, w: 740, h: 190 }, '#9FB7C8', 4, 95);
    // 机头、驾驶舱窗
    ctx.save(); ctx.beginPath(); ctx.ellipse(160, fy + 5, 52, 80, -0.12, -1.7, 1.7); ctx.clip();
    grad({ x: 120, y: fy - 60, w: 90, h: 60 }, '#1B3044', '#0C1B2A', 0, true); ctx.restore();
    // 舷窗一排
    for (let i = 0; i < 9; i++) { fillR({ x: 250 + i * 58, y: fy - 34, w: 30, h: 20 }, '#12293C', 8); ctx.fillStyle = rgba('#FFE9B0', 0.5); ell(265 + i * 58, fy - 24, 5, 5); }
    // 尾翼
    ctx.save();
    ctx.beginPath(); ctx.moveTo(800, fy - 20); ctx.quadraticCurveTo(880, fy - 160, 900, fy - 210); ctx.lineTo(930, fy - 210); ctx.quadraticCurveTo(920, fy - 90, 872, fy - 6); ctx.closePath();
    const tg = ctx.createLinearGradient(800, fy - 210, 900, fy); tg.addColorStop(0, '#7E9BAC'); tg.addColorStop(1, '#42607A'); ctx.fillStyle = tg; ctx.fill();
    ctx.strokeStyle = '#9FB7C8'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
    // 发动机短舱
    grad({ x: 380, y: fy + 90, w: 150, h: 56 }, '#7E96A9', '#3F5A70', 26); strokeR({ x: 380, y: fy + 90, w: 150, h: 56 }, '#9FB7C8', 3, 26);
    // 翼面（朝观众这侧）：梯形斜置
    const wpts = [[300, fy + 60], [820, fy + 130], [860, fy + 210], [330, fy + 150]];
    ctx.save();
    ctx.beginPath(); wpts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath();
    const wg2 = ctx.createLinearGradient(300, fy + 60, 860, fy + 210);
    wg2.addColorStop(0, '#5B7488'); wg2.addColorStop(1, '#33485C'); ctx.fillStyle = wg2; ctx.fill();
    ctx.save(); ctx.clip();
    // 冰霜层：前缘一条白带，冲洗进度从左往右退掉
    const frostGone = wash;
    for (let i = 0; i < 22; i++) {
      const px = 300 + h1(i * 3.3) * 540, py = fy + 70 + ((px - 300) / 540) * 80 + h1(i * 5) * 60;
      const gone = (px - 300) / 540 < frostGone;
      ctx.fillStyle = rgba(FROST, gone ? 0.10 : 0.85);
      ell(px, py, 22 + h1(i) * 30, 10 + h1(i * 7) * 8);
    }
    // 湿痕
    for (let i = 0; i < 8; i++) { const px = 320 + h1(i * 6.1) * 460; if ((px - 300) / 540 < wash) fillR({ x: px, y: fy + 100 + h1(i) * 60, w: 6, h: 70 }, rgba(FLD, 0.2), 3); }
    // 防冰膜：整片挂一层薄薄的绿
    if (film > 0.01) { ctx.fillStyle = rgba(FLM, 0.30 * film); ctx.fillRect(280, fy + 40, 620, 200); }
    ctx.restore();
    ctx.strokeStyle = '#9FB7C8'; ctx.lineWidth = 4;
    ctx.beginPath(); wpts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.stroke();
    ctx.restore();
    // 膜上落雪：化掉、滑走
    if (film > 0.3) {
      for (let i = 0; i < 10; i++) {
        const p = (S.t * 0.35 + h1(i * 7.3)) % 1;
        const px = 340 + h1(i * 4.4) * 480;
        ctx.fillStyle = rgba(FLM, 0.9 * (1 - p));
        ell(px + p * 60, fy + 90 + p * 110, 8 * (1 - p * 0.6), 5 * (1 - p * 0.6));
      }
      tagP('雪花落上化掉流走', 560, fy + 260, FLM, E.out(S.W(2, '化掉流走', 0.4)) * (1 - E.io(S.B(3, 0.3))), { color: NIGHT });
    }
    // 除冰车 + 喷流（臂朝左越过翼面）
    const boom = Math.max(sprayOn, film * 0.85);
    const [nx, ny] = truck(830, 990, 0.9, boom, -1);
    const hitX = 300 + 540 * clamp(wash, 0, 1);
    spray(nx, ny, hitX, fy + 120 + (hitX - 300) / 540 * 80, FLD, S.t, sprayOn * (1 - film));
    if (film > 0.01) spray(nx, ny, 620, fy + 170, FLM, S.t, film);
    tagP('热除冰液冲掉冰霜', 300, 330, FLD, E.out(S.W(0, '除冰液', 0.4)) * (1 - E.io(S.B(1, 0.3))), { color: NIGHT, align: 'left' });
    tagP('稠防冰液挂一层膜', 560, 330, FLM, E.out(S.W(1, '防冰液', 0.4)) * (1 - E.io(S.B(3, 0.3))), { color: NIGHT, align: 'left' });
    // 实拍卡：喷嘴照片（句0 期间）
    const ph = E.out(S.W(0, '打到机翼上', 0.6)) * (1 - E.io(S.W(1, '防冰液', 0.5)));
    if (ph > 0.01) {
      ctx.save(); ctx.globalAlpha = ph;
      const pr = { x: 596, y: 262, w: 400, h: 240 };
      fillR({ x: pr.x - 8, y: pr.y - 8, w: pr.w + 16, h: pr.h + 62 }, COL.panel, 16);
      img('spray', pr, { fit: 'cover', rad: 12, focus: [0.5, 0.4] });
      lab('喷液 · 实拍', pr.x + pr.w / 2, pr.y + pr.h + 34, COL.ink, 28);
      credit('spray', pr.x + pr.w - 12, pr.y + pr.h - 12, { align: 'right', size: 20 });
      ctx.restore();
    }
    // 倒计时：膜的保鲜时间（句3 开流，句4 见底→超时重洗）
    const tq = Math.max(0.02, 1 - clamp(S.F(3, 0.2, 2.2)));
    fade(E.out(S.B(3, 0.5)) * (1 - E.io(S.B(5, 0.4))), () => {
      grad({ x: 90, y: 1090, w: 900, h: 190 }, '#132433', '#0B1826', 24);
      lab('膜的保鲜时间', 230, 1140, COL.ink, 32, 'left');
      strokeR({ x: 90, y: 1180, w: 900, h: 44 }, '#37536A', 4, 22);
      fillR({ x: 96, y: 1186, w: 888 * tq, h: 32 }, tq > 0.35 ? FLM : COL.hot, 16);
      lab('喷完就得赶时间起飞', 540, 1258, tq > 0.35 ? COL.ink : COL.hot, 30);
    });
    tagP('超时：拉回重洗', 760, 1040, COL.hot, E.out(S.W(4, '重洗', 0.4)) * (1 - E.io(S.B(5, 0.4))), { color: COL.on });
    // 句3：登机→洗→起飞 顺序
    fade(sched, () => {
      const steps = ['登机', '洗', '起飞'];
      steps.forEach((s, i) => {
        const x = 240 + i * 300;
        fillR({ x: x - 80, y: 1085, w: 160, h: 70 }, i === 1 ? rgba(FLD, 0.25) : '#132433', 18);
        strokeR({ x: x - 80, y: 1085, w: 160, h: 70 }, i === 1 ? FLD : '#37536A', 4, 18);
        lab(s, x, 1122, i === 1 ? FLD : COL.ink, 36);
        if (i < 2) arrow(x + 92, 1120, x + 198, 1120, COL.dim, 6, 1, 14);
      });
      lab('算好了时间，不是磨蹭', 540, 1218, COL.ink, 34);
      lab('所以你坐在窗边才看得见', 540, 1270, COL.dim, 28);
    });
  };
})();
