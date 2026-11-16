'use strict';
// 一降温，胎压灯为什么突然亮了？ —— 竖屏 1080×2160，blueprint + line
// moment：清晨冷车启动，仪表盘亮起黄色 TPMS 报警灯
// molecules：轮胎内固定体积空气分子热运动随温度降低而减慢，碰撞胎壁变弱变少（每降10℃约-0.1bar），叠加慢渗触发报警
// coldcheck：跑热暂时升压灭灯→停凉复亮；欠压弯折发热；冷车照驾驶位 B 柱门框冷胎压补气
// cover：大幅降温温度计 + 汽车轮胎 + 亮起的黄色 (!) 胎压报警图标
(() => {
  const CX = W / 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const tagP = (s, x, y, c, k, o = {}) => {
    if (k <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k));
    pill(s, 0, 0, { size: 32, weight: 800, bg: c, color: COL.on, align: 'center', h: 58, rad: 8, ...o });
    ctx.restore();
  };

  // ---------- 共用组件：黄色 TPMS (!) 胎压报警灯图标 ----------
  const tpmsIcon = (cx, cy, r, col = COL.sun, glow = 1, alpha = 1) => {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha *= alpha;
    if (glow > 0.05) {
      const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.45);
      g.addColorStop(0, rgba(col, 0.42 * glow));
      g.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r * 1.45, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = col; ctx.lineWidth = Math.max(4, r * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // 胎截面外括号 U 形 + 顶部开口 + 底部胎面锯齿
    ctx.beginPath();
    ctx.moveTo(-r * 0.42, -r * 0.62);
    ctx.bezierCurveTo(-r * 0.88, -r * 0.35, -r * 0.88, r * 0.35, -r * 0.56, r * 0.62);
    ctx.lineTo(r * 0.56, r * 0.62);
    ctx.bezierCurveTo(r * 0.88, r * 0.35, r * 0.88, -r * 0.35, r * 0.42, -r * 0.62);
    ctx.stroke();
    // 底部防滑块齿
    for (let i = -2; i <= 2; i++) {
      line(i * r * 0.23, r * 0.62, i * r * 0.23, r * 0.82, col, Math.max(3, r * 0.11));
    }
    // 中间感叹号 !
    line(0, -r * 0.34, 0, r * 0.14, col, Math.max(5, r * 0.16));
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, r * 0.36, Math.max(3, r * 0.09), 0, 7); ctx.fill();
    ctx.restore();
  };

  // ---------- 共用组件：俯视简车 + 四轮读数 ----------
  const topCar = (cx, cy, sc, wheelCols, wheelVals, showVals = true, alpha = 1) => {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.globalAlpha *= alpha;
    // 车身轮廓
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-70, -130, 140, 260, 34);
    ctx.stroke();
    // 前后挡风玻璃
    ctx.strokeStyle = COL.dim; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(-50, -76, 100, 44, 10);
    ctx.roundRect(-46, 46, 92, 34, 8);
    ctx.stroke();
    // 四个车轮：FL, FR, RL, RR
    const pos = [[-82, -74], [82, -74], [-82, 74], [82, 74]];
    pos.forEach(([wx, wy], idx) => {
      const c = wheelCols[idx] || COL.accent;
      fillR({ x: wx - 16, y: wy - 30, w: 32, h: 60 }, c, 8, 0.48);
      strokeR({ x: wx - 16, y: wy - 30, w: 32, h: 60 }, c, 4, 8);
      if (showVals && wheelVals && wheelVals[idx]) {
        const align = idx % 2 === 0 ? 'right' : 'left';
        const tx = idx % 2 === 0 ? wx - 32 : wx + 32;
        txt(wheelVals[idx], tx, wy + 10, { size: 28, fam: F.mono, weight: 800, color: c, align });
      }
    });
    ctx.restore();
  };

  // ---------- 共用组件：温度计 ----------
  const thermometer = (cx, cy, h, frac, tempText, col, alpha = 1) => {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= alpha;
    const rTube = 16, rBulb = 32, top = cy - h / 2, bot = cy + h / 2 - rBulb;
    // 外管
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, top + rTube, rTube, Math.PI, 0);
    ctx.lineTo(cx + rTube, bot - rBulb * 0.45);
    ctx.arc(cx, bot, rBulb, -Math.PI * 0.35, Math.PI * 1.35);
    ctx.lineTo(cx - rTube, top + rTube);
    ctx.stroke();
    // 刻度
    for (let i = 0; i <= 4; i++) {
      const y = lerp(top + rTube + 16, bot - rBulb - 10, i / 4);
      line(cx + rTube + 6, y, cx + rTube + (i % 2 === 0 ? 22 : 14), y, COL.dim, 2.5);
    }
    // 液柱
    const fillTop = lerp(bot - rBulb - 8, top + rTube + 10, clamp(frac, 0.05, 1));
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(cx, bot, rBulb - 9, 0, 7); ctx.fill();
    fillR({ x: cx - 7, y: fillTop, w: 14, h: bot - fillTop }, col, 7);
    if (tempText) txt(tempText, cx, bot + rBulb + 44, { size: 34, fam: F.mono, weight: 800, color: col, align: 'center' });
    ctx.restore();
  };

  // ---------- 共用组件：圆盘压力表 ----------
  const pressureGauge = (cx, cy, r, valBar, alarmBar, col, alpha = 1) => {
    if (alpha <= 0.01) return;
    ctx.save(); ctx.translate(cx, cy); ctx.globalAlpha *= alpha;
    // 外圈底盘
    const bg = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    bg.addColorStop(0, rgba(COL.panel, 0.85)); bg.addColorStop(1, rgba(COL.bg, 0.92));
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
    // 表盘范围 1.4 .. 3.0 bar -> -210 deg .. +30 deg (共 240 deg)
    const angFor = b => (-210 + clamp((b - 1.4) / 1.6, 0, 1) * 240) * Math.PI / 180;
    // 危险欠压弧线
    ctx.strokeStyle = COL.hot; ctx.lineWidth = 11; ctx.lineCap = 'butt';
    ctx.beginPath(); ctx.arc(0, 0, r - 18, angFor(1.4), angFor(alarmBar)); ctx.stroke();
    // 正常绿/蓝弧线
    ctx.strokeStyle = COL.accent; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.arc(0, 0, r - 18, angFor(2.15), angFor(2.7)); ctx.stroke();
    // 报警阈值红线
    const aAl = angFor(alarmBar);
    line(Math.cos(aAl) * (r - 36), Math.sin(aAl) * (r - 36), Math.cos(aAl) * (r - 6), Math.sin(aAl) * (r - 6), COL.sun, 4);
    // 刻度
    for (let i = 0; i <= 8; i++) {
      const b = 1.4 + i * 0.2, a = angFor(b);
      line(Math.cos(a) * (r - 30), Math.sin(a) * (r - 30), Math.cos(a) * (r - 12), Math.sin(a) * (r - 12), COL.ink, i % 2 === 0 ? 3 : 1.5);
    }
    // 指针
    const aVal = angFor(valBar);
    line(-Math.cos(aVal) * 14, -Math.sin(aVal) * 14, Math.cos(aVal) * (r - 34), Math.sin(aVal) * (r - 34), col, 5.5);
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 9, 0, 7); ctx.fill();
    txt(valBar.toFixed(1) + ' bar', 0, r * 0.36, { size: r < 120 ? 26 : 32, fam: F.mono, weight: 800, color: col, align: 'center' });
    ctx.restore();
  };

  // =====================================================================================
  // moment：清晨冷车打火，仪表盘突然亮起黄色胎压报警灯
  // =====================================================================================
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const ign = close ? 1 : E.out(clamp(u / 1.1));
    // 1.5s 还在扫表自检，1.7s–2.4s 黄色 (!) 报警图标与四轮黄灯亮起，确保 1.5s 与 2.5s 动作分明
    const rpmSweep = close ? 0.26 : (u < 1.35 ? E.io(clamp(u / 1.35)) * 0.62 : lerp(0.62, 0.24, E.out(clamp((u - 1.35) / 0.85))));
    const alarmOn = close ? 1 : E.out(clamp((u - 1.65) / 0.55));
    const pulse = 0.7 + 0.3 * Math.sin(S.t * 4.5);

    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 挡风玻璃外：清晨冷天雪花微粒 + 路边地平线
    fillR({ x: 0, y: 0, w: W, h: 490 }, rgba('#0A1F47', 0.45));
    line(0, 460, W, 460, COL.faint, 3);
    for (let i = 0; i < 18; i++) {
      const x = (h1(i * 3.7) * W + S.t * 18) % W;
      const y = (h1(i * 5.9) * 410 + S.t * 28 * (0.6 + h1(i * 2.1))) % 430 + 20;
      ctx.strokeStyle = rgba(COL.accent, 0.42); ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, 4 + h1(i) * 4, 0, 7); ctx.stroke();
    }
    // 仪表台罩眉（宽拱形，干净包住三块仪表上方，不穿过表盘）
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(30, 990);
    ctx.bezierCurveTo(60, 440, W - 60, 440, W - 30, 990);
    ctx.stroke();

    // 左表盘：时速表 0 km/h（结尾当背景时隐去小数字，避免压住落点大字）
    const dial = (cx, cy, r, frac, label, big, col) => {
      ctx.save(); ctx.translate(cx, cy);
      ctx.strokeStyle = COL.dim; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
      for (let i = 0; i <= 10; i++) {
        const a = (-215 + i * 25) * Math.PI / 180;
        line(Math.cos(a) * (r - 22), Math.sin(a) * (r - 22), Math.cos(a) * (r - 6), Math.sin(a) * (r - 6), i >= 8 ? COL.hot : COL.ink, i % 2 === 0 ? 4 : 2);
      }
      const na = (-215 + frac * 250) * Math.PI / 180;
      line(0, 0, Math.cos(na) * (r - 30), Math.sin(na) * (r - 30), col, 6);
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
      if (!close) {
        txt(big, 0, r * 0.46, { size: 32, fam: F.mono, weight: 800, color: COL.ink, align: 'center' });
        txt(label, 0, r * 0.72, { size: 22, fam: F.mono, color: COL.dim, align: 'center' });
      }
      ctx.restore();
    };
    dial(240, 845, 130, close ? 0.02 : (u < 1.2 ? E.io(clamp(u / 1.2)) * 0.35 : lerp(0.35, 0.02, E.out(clamp((u - 1.2) / 0.7)))), 'km/h', '0', COL.accent);
    dial(840, 845, 130, rpmSweep * ign, '×1000', ign > 0.5 ? '0.8' : '0.0', COL.accent);

    // 中央行车电脑屏（TPMS 报警大框）
    const scr = { x: 405, y: 650, w: 270, h: 350 };
    card(scr, { border: alarmOn > 0.3 ? 'sun' : 'dim', lw: 4, rad: 16 });
    if (!close) txt('-2 ℃', CX, scr.y + 52, { size: 36, fam: F.mono, weight: 800, color: COL.accent, align: 'center' });
    line(scr.x + 24, scr.y + 72, scr.x + scr.w - 24, scr.y + 72, COL.line, 2);

    // 1.65s 前显示小车自检，之后黄色 (!) TPMS 图标与四轮黄灯弹亮
    if (alarmOn > 0.02) {
      tpmsIcon(CX, scr.y + 184, 70 * pop(alarmOn), COL.sun, pulse, alarmOn);
      topCar(CX, scr.y + 300, 0.24, [COL.sun, COL.sun, COL.sun, COL.sun], null, false, alarmOn * 0.9);
    } else {
      topCar(CX, scr.y + 210, 0.42, [COL.dim, COL.dim, COL.dim, COL.dim], null, false, ign * 0.75);
    }

    // 方向盘上弧 + 自然人手轮廓轻扶方向盘右侧
    ctx.strokeStyle = COL.faint; ctx.lineWidth = 22;
    ctx.beginPath(); ctx.arc(CX, 1390, 340, Math.PI * 1.18, Math.PI * 1.82); ctx.stroke();
    ctx.strokeStyle = COL.dim; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(CX, 1390, 328, Math.PI * 1.20, Math.PI * 1.80); ctx.stroke();
    const reach = close ? 1 : E.out(clamp(u / 0.9));
    ctx.save(); ctx.translate(745, 1145 + (1 - reach) * 240); ctx.rotate(-0.26);
    // 手背、弯曲四指、拇指（平滑有机曲线轮廓，不画方框）
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 4; ctx.fillStyle = rgba(COL.accent2, 0.14);
    ctx.beginPath();
    ctx.moveTo(-42, 42);
    ctx.bezierCurveTo(-50, 8, -46, -24, -56, -42);
    ctx.bezierCurveTo(-74, -52, -82, -32, -62, -10);
    ctx.bezierCurveTo(-50, -6, -46, -54, -40, -82);
    ctx.bezierCurveTo(-34, -96, -18, -94, -16, -78);
    ctx.bezierCurveTo(-12, -98, 6, -98, 10, -80);
    ctx.bezierCurveTo(16, -96, 32, -92, 34, -74);
    ctx.bezierCurveTo(44, -84, 54, -74, 52, -52);
    ctx.bezierCurveTo(50, -10, 44, 18, 38, 42);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // 拇指与指缝细节线
    for (const [fx, fy] of [[-16, -78], [10, -80], [34, -74]]) line(fx, fy + 4, fx - 2, fy + 34, COL.dim, 2.5, 0.8);
    // 腕部袖口
    fillR({ x: -50, y: 42, w: 96, h: 240 }, COL.accent, 14, 0.35);
    strokeR({ x: -50, y: 42, w: 96, h: 240 }, COL.accent, 4, 14);
    ctx.restore();
    ctx.restore();
  };

  // =====================================================================================
  // molecules：轮胎内固定体积空气分子热运动，降温撞壁变轻变少，叠加慢渗触发报警
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'molecules');
  if (SC1) {
    // 预生成 26 个密封胎腔内的气体分子（位置极坐标+速度方向，纯函数确定性）
    const rand = mulberry(42);
    const MOLS = Array.from({ length: 26 }, (_, i) => ({
      ang: (i / 26) * Math.PI * 2 + (rand() - 0.5) * 0.15,
      radPhase: rand(),
      angSpd: (rand() > 0.5 ? 1 : -1) * (0.28 + rand() * 0.45),
      radFreq: 0.75 + rand() * 0.85,
      size: 6.5 + rand() * 3,
    }));

    HERO.molecules = S => {
      const k0 = E.out(S.B(0, 0.7));                          // 句0：四轮微降→切入单胎
      const k1 = E.out(S.B(1, 0.8));                          // 句1：固定体积+撞击撑起
      const k2 = E.sm(S.B(2, 1.4));                           // 句2：气温骤降、分子变慢
      const k3 = E.out(S.B(3, 0.7));                          // 句3：每降10℃≈-0.1bar
      const k4 = E.out(S.B(4, 0.9));                          // 句4：平时橡胶慢渗
      const k5 = E.out(S.B(5, 0.8));                          // 句5：跌破推荐75%报警灯亮

      // 句0 前半展示四轮一起微降，句1起平滑收缩退居左上角或淡出，让大轮胎剖面占满舞台
      const carOut = 1 - E.sm(S.B(1, 0.5));
      if (carOut > 0.02) {
        const dropC = mix(COL.accent, COL.sun, E.sm(S.B(0, 0.8, 0.2)));
        const val = lerp(2.4, 2.2, E.sm(S.B(0, 0.9, 0.2))).toFixed(1) + ' bar';
        topCar(CX, 440, 1.05, [dropC, dropC, dropC, dropC], [val, val, val, val], true, k0 * carOut);
        tagP('四轮同步微降', CX, 640, COL.sun, S.W(0, '冷缩', 0.4) * carOut);
      }

      // 主体：大轮胎剖面（y 280..860）
      const tireIn = E.out(S.B(1, 0.6));
      if (tireIn > 0.01) {
        const tx = CX, ty = 565, rOuter = 265, rInner = 132, rRim = 112;
        const speedMul = lerp(1.0, 0.44, k2);                  // 降温后分子速度降到 0.44 倍
        const tempVal = Math.round(lerp(20, 0, k2));
        const barVal = 2.4 - k2 * 0.2 - k4 * 0.2 - k5 * 0.22;  // 2.4 -> 2.2(降温) -> 2.0(慢渗) -> 1.78(破75%线)
        const airCol = mix(COL.accent2, COL.accent, k2);

        ctx.save(); ctx.globalAlpha *= tireIn;
        // 轮胎外圈胎面锯齿块
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 3.5;
        for (let i = 0; i < 24; i++) {
          const a = (i / 24) * Math.PI * 2;
          const x1 = tx + Math.cos(a) * rOuter, y1 = ty + Math.sin(a) * rOuter;
          const x2 = tx + Math.cos(a) * (rOuter + 12), y2 = ty + Math.sin(a) * (rOuter + 12);
          line(x1, y1, x2, y2, COL.dim, 6);
        }
        // 轮胎橡胶厚壁外圈 & 内腔圈
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(tx, ty, rOuter, 0, 7); ctx.stroke();
        ctx.strokeStyle = COL.dim; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(tx, ty, rOuter - 28, 0, 7); ctx.stroke();
        // 轮毂内圈
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(tx, ty, rInner, 0, 7); ctx.stroke();
        ctx.strokeStyle = COL.faint; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(tx, ty, rRim, 0, 7); ctx.stroke();
        // 五辐轮毂
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          line(tx + Math.cos(a) * 28, ty + Math.sin(a) * 28, tx + Math.cos(a) * rRim, ty + Math.sin(a) * rRim, COL.faint, 9);
        }
        // 顶部气门嘴
        fillR({ x: tx - 8, y: ty - rInner - 28, w: 16, h: 28 }, COL.sun, 3, 0.55);
        strokeR({ x: tx - 8, y: ty - rInner - 28, w: 16, h: 28 }, COL.sun, 2.5, 3);

        // 胎腔内环空气底色（gradient 不被 line 拦截）
        const cg = ctx.createRadialGradient(tx, ty, rInner, tx, ty, rOuter - 28);
        cg.addColorStop(0, rgba(airCol, 0.06));
        cg.addColorStop(1, rgba(airCol, 0.22));
        ctx.fillStyle = cg;
        ctx.beginPath(); ctx.arc(tx, ty, rOuter - 28, 0, 7); ctx.arc(tx, ty, rInner, 0, 7, true); ctx.fill();

        // 空气分子在 [rInner+10, rOuter-38] 间往复弹跳撞击胎壁
        const rMin = rInner + 12, rMax = rOuter - 40;
        // 计算等效时间：随降温平滑降速（用分段积分近似纯函数：t_eff = S.u - k2_integral）
        const tSlow = S.u * lerp(1.0, 0.45, k2 * 0.85);
        MOLS.forEach((m, idx) => {
          // 慢渗时减少 3 颗分子透出胎壁
          const leakedOut = k4 > 0.2 && idx < 4;
          const a = m.ang + tSlow * m.angSpd;
          const cyc = (tSlow * m.radFreq + m.radPhase) % 2;
          const triWave = cyc < 1 ? cyc : 2 - cyc;     // 0..1..0 往返
          const rr_pos = lerp(rMin, rMax, triWave);
          const mx = tx + Math.cos(a) * rr_pos, my = ty + Math.sin(a) * rr_pos;

          if (leakedOut) {
            const pLeak = ((S.t * 0.35 + idx * 0.23) % 1) * k4;
            const lr = lerp(rOuter - 32, rOuter + 55, pLeak);
            ctx.globalAlpha = tireIn * (1 - pLeak) * 0.55;
            ctx.fillStyle = COL.hot;
            ctx.beginPath(); ctx.arc(tx + Math.cos(m.ang) * lr, ty + Math.sin(m.ang) * lr, 6, 0, 7); ctx.fill();
            return;
          }

          ctx.globalAlpha = tireIn * 0.55;
          ctx.fillStyle = airCol;
          ctx.beginPath(); ctx.arc(mx, my, m.size, 0, 7); ctx.fill();
          ctx.globalAlpha = tireIn * 0.9;
          ctx.strokeStyle = airCol; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.arc(mx, my, m.size, 0, 7); ctx.stroke();

          // 撞击外胎壁瞬间闪出向外支撑小箭头（降温后变小变少）
          if (triWave > 0.88) {
            const hitK = (triWave - 0.88) / 0.12;
            const vecLen = lerp(26, 11, k2) * hitK;
            const hx = tx + Math.cos(a) * (rOuter - 30), hy = ty + Math.sin(a) * (rOuter - 30);
            arrow(hx, hy, hx + Math.cos(a) * vecLen, hy + Math.sin(a) * vecLen, mix(COL.sun, COL.accent, k2), 3, tireIn * hitK * 0.85, 9);
          }
        });
        ctx.globalAlpha = tireIn;

        // 标注（贴近对象，不重叠）
        if (k1 > 0.2) tagP('容积≈固定', tx, ty - 28, COL.accent, S.W(1, '撞击', 0.4) * (1 - k4 * 0.5));
        if (k4 > 0.2) tagP('橡胶慢渗', tx + 245, ty - 235, COL.hot, S.W(4, '慢慢渗', 0.4));

        // 下半区（y 900..1260）：温度计 + 压力表 + 报警灯联动
        const tempCol = mix(COL.sun, COL.accent, k2);
        thermometer(210, 1085, 220, lerp(0.82, 0.22, k2), tempVal + '℃', tempCol, tireIn);
        const gaugeCol = barVal <= 1.85 ? COL.hot : barVal <= 2.1 ? COL.sun : COL.accent;
        pressureGauge(540, 1085, 138, barVal, 1.82, gaugeCol, tireIn);

        // 句3：降 10℃ ≈ -0.1 bar 标注卡
        if (k3 > 0.05 && k5 < 0.5) {
          const ka = S.W(3, '零点一', 0.4) * (1 - k5);
          if (ka > 0.02) {
            ctx.save(); ctx.globalAlpha *= ka;
            card({ x: 720, y: 990, w: 260, h: 170 }, { border: 'accent', lw: 3, rad: 10 });
            txt('每降 10℃', 850, 1055, { size: 32, weight: 800, color: COL.ink, align: 'center' });
            txt('≈ -0.1 bar', 850, 1118, { size: 36, fam: F.mono, weight: 900, color: COL.sun, align: 'center' });
            ctx.restore();
          }
        }

        // 句5：越过 75% 报警线时右侧亮起 TPMS (!) 警报
        if (k5 > 0.02) {
          const alPop = S.W(5, '亮了', 0.35);
          const pulse = 0.75 + 0.25 * Math.sin(S.t * 6);
          tpmsIcon(860, 1065, 84 * pop(Math.max(0.4, alPop)), COL.sun, pulse, k5);
          txt('跌破 75% 报警', 860, 1200, { size: 28, weight: 800, color: COL.sun, align: 'center', alpha: k5 });
        }
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // coldcheck：单轮慢漏排查；跑热暂时升压灭灯→停凉复亮；欠压弯折发热；门框冷胎压 + 实拍测压
  // =====================================================================================
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'coldcheck');
  if (SC3) {
    HERO.coldcheck = S => {
      const p0 = E.out(S.B(0, 0.6));                          // 句0：单轮明显低/发瘪→查扎钉慢漏
      const p1 = E.out(S.B(1, 0.6));                          // 句1：开几公里灯自己灭了
      const p2 = E.sm(S.B(2, 0.8));                           // 句2：滚热膨胀→停凉复亮
      const p2Cool = E.sm(S.W(2, '停凉', 0.8));               // 念到“停凉”时转回冷态
      const p3 = E.out(S.B(3, 0.7));                          // 句3：胎壁反复弯折发热
      const p4 = E.out(S.B(4, 0.7));                          // 句4：门框冷胎压贴纸 + 实拍测压

      // 阶段零（句0）：四轮里单轮明显低（1.3 bar 红闪）+ 扎钉漏气胎剖面
      const ph0Out = 1 - E.sm(S.B(1, 0.45));
      if (ph0Out > 0.01) {
        ctx.save(); ctx.globalAlpha *= p0 * ph0Out;
        const pulse = 0.7 + 0.3 * Math.sin(S.t * 6);
        const badC = COL.hot;
        topCar(CX, 470, 1.15, [COL.accent, badC, COL.accent, COL.accent], ['2.2 bar', '1.3 bar', '2.2 bar', '2.2 bar'], true, 1);
        tagP('单轮明显更低', CX + 225, 290, COL.hot, S.W(0, '更低', 0.4));

        // 下半（y 730..1240）：发瘪胎面扎钉渗气特写
        const wx = CX, wy = 980, r = 175, gY = wy + r - 38;
        line(140, gY, 940, gY, COL.ink, 5);
        ctx.strokeStyle = COL.hot; ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(wx, wy, r, Math.PI * 0.25, Math.PI * 0.75, true);
        ctx.lineTo(wx - r * 0.71, gY); ctx.lineTo(wx + r * 0.71, gY); ctx.closePath(); ctx.stroke();
        ctx.strokeStyle = COL.dim; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(wx, wy, 92, 0, 7); ctx.stroke();
        // 钉子从右肩扎入 + 气泡冒出
        line(wx + 125, wy - 85, wx + 175, wy - 125, COL.sun, 7);
        fillR({ x: wx + 170, y: wy - 134, w: 18, h: 18 }, COL.sun, 4, 0.9);
        for (let i = 0; i < 3; i++) {
          const lp = (S.t * 0.9 + i * 0.33) % 1;
          ctx.globalAlpha = p0 * ph0Out * (1 - lp) * 0.85;
          ctx.fillStyle = COL.hot;
          ctx.beginPath(); ctx.arc(wx + 160 + lp * 70, wy - 110 - lp * 40, 6, 0, 7); ctx.fill();
        }
        ctx.globalAlpha = p0 * ph0Out;
        tagP('✗ 别硬开 · 查扎钉慢漏', CX, gY + 68, COL.hot, S.W(0, '别硬开', 0.4) * (0.85 + 0.15 * pulse), { size: 32, h: 58 });
        ctx.restore();
      }

      // 阶段一（句1–2）：上半滚热→停凉，下半气压对比条
      const ph1In = E.out(S.B(1, 0.45)) * (1 - E.sm(S.B(3, 0.45)));
      if (ph1In > 0.01) {
        ctx.save(); ctx.globalAlpha *= ph1In;
        const rolling = 1 - p2Cool;
        const roadShift = (S.t * 320 * rolling) % 120;
        const wy = 650, wx = 340, r = 175;
        line(90, wy + r, 990, wy + r, COL.ink, 4);
        for (let x = 110 - roadShift; x < 980; x += 120) {
          if (x > 90) line(x, wy + r + 24, Math.min(980, x + 55), wy + r + 24, COL.dim, 4);
        }
        const rot = S.t * 4.2 * rolling;
        const rimCol = rolling > 0.4 && p2 > 0.1 ? COL.sun : COL.accent;
        ctx.save(); ctx.translate(wx, wy); ctx.rotate(rot);
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke();
        ctx.strokeStyle = rimCol; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, r * 0.56, 0, 7); ctx.stroke();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          line(Math.cos(a) * 20, Math.sin(a) * 20, Math.cos(a) * r * 0.54, Math.sin(a) * r * 0.54, COL.dim, 8);
        }
        ctx.restore();
        if (rolling > 0.15) {
          for (let i = 0; i < 3; i++) {
            const oy = wy + r - 18 - ((S.t * 50 + i * 26) % 75);
            line(wx - 45 + i * 45, oy, wx - 35 + i * 45, oy - 22, COL.hot, 4, rolling * 0.75);
          }
        }

        // 右侧：念到“开几公里”即熄灭报警灯，确保第11格75%帧与字幕“灯居然自己灭了”同步
        const sx = 610, sy = 360;
        const lightOff = E.sm(S.W(1, '开几公里', 0.5)) * (1 - E.sm(S.W(2, '再亮', 0.35)));
        const lightCol = lightOff > 0.5 ? COL.dim : COL.sun;
        card({ x: sx, y: sy, w: 340, h: 250 }, { border: lightOff > 0.5 ? 'dim' : 'sun', lw: 3, rad: 12 });
        tpmsIcon(sx + 170, sy + 100, 60, lightCol, lightOff > 0.5 ? 0 : 0.9, p1);
        txt(lightOff > 0.5 ? '暂时灭灯' : (p2Cool > 0.5 ? '明早再亮' : '冷车报警'), sx + 170, sy + 212, { size: 34, weight: 800, color: lightCol, align: 'center' });

        // 底部气压对比条（y 960..1240）
        const barX = 150, barW = 780, barY = 1040;
        line(barX, barY, barX + barW, barY, COL.faint, 4);
        const lineX = barX + barW * 0.45;
        line(lineX, barY - 48, lineX, barY + 48, COL.hot, 4, 0.9, [8, 6]);
        txt('报警线', lineX, barY - 64, { size: 28, weight: 700, color: COL.hot, align: 'center' });
        const curBar = lerp(1.78, 2.04, (lightOff > 0.4 ? 0.55 : p2 * 0.45) + p2 * 0.45) * (1 - p2Cool * 0.14);
        const dotX = barX + clamp((curBar - 1.5) / 1.0, 0.08, 0.92) * barW;
        fillR({ x: barX, y: barY - 14, w: dotX - barX, h: 28 }, curBar < 1.95 ? COL.sun : COL.accent, 6, 0.55);
        txt(p2Cool > 0.5 ? '停凉后回到低压区' : (lightOff > 0.5 || p2 > 0.3 ? '滚热胀气暂时越过线' : '冷车处于报警区'), CX, barY + 94, { size: 34, weight: 800, color: COL.ink, align: 'center' });
        ctx.restore();
      }

      // 阶段二（句3）：胎壁反复弯折发热示意图
      const ph2In = E.out(S.B(3, 0.45)) * (1 - E.sm(S.B(4, 0.45)));
      if (ph2In > 0.01) {
        ctx.save(); ctx.globalAlpha *= ph2In;
        const wx = CX, wy = 630, r = 240, groundY = wy + r - 34;
        line(90, groundY, 990, groundY, COL.ink, 5);
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(wx, wy, r, Math.PI * 0.22, Math.PI * 0.78, true);
        ctx.lineTo(wx - r * 0.77, groundY);
        ctx.lineTo(wx + r * 0.77, groundY);
        ctx.closePath();
        ctx.stroke();
        ctx.strokeStyle = COL.accent; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(wx, wy, 128, 0, 7); ctx.stroke();
        const flex = Math.sin(S.t * 7) * 8;
        for (const side of [-1, 1]) {
          const fx = wx + side * 202, fy = groundY - 46;
          fillR({ x: fx - 24, y: fy - 24, w: 48, h: 48 }, COL.hot, 24, 0.48);
          arrow(fx + side * (55 + flex), fy - 28, fx + side * 16, fy, COL.hot, 5, 0.95, 13);
        }
        tagP('胎壁弯折发热', CX, groundY - 120, COL.hot, S.W(3, '发热', 0.4));
        card({ x: 140, y: 970, w: 360, h: 150 }, { border: 'hot', lw: 3, rad: 10 });
        txt('滚阻增大 → 更费油', 320, 1055, { size: 32, weight: 800, color: COL.ink, align: 'center' });
        card({ x: 580, y: 970, w: 360, h: 150 }, { border: 'hot', lw: 3, rad: 10 });
        txt('胎体疲劳 → 易伤胎', 760, 1055, { size: 32, weight: 800, color: COL.ink, align: 'center' });
        ctx.restore();
      }

      // 阶段三（句4）：上排并列 门框贴纸 vs 胎侧最大值；下排大图 实拍冷车测压（署名清晰在框内）
      if (p4 > 0.01) {
        ctx.save(); ctx.globalAlpha *= p4;
        // 左上：驾驶位门框贴纸
        card({ x: 80, y: 290, w: 435, h: 350 }, { border: 'mint', lw: 4, rad: 12 });
        txt('门框贴纸 · 冷胎压', 297, 355, { size: 30, weight: 800, color: COL.accent, align: 'center' });
        line(120, 382, 475, 382, COL.line, 2.5);
        txt('2.4 bar', 297, 480, { size: 72, fam: F.disp, weight: 900, color: COL.mint, align: 'center' });
        tagP('✓ 照这补', 297, 578, COL.mint, S.W(4, '门框', 0.4));

        // 右上：胎侧 MAX 误区
        const badK = S.W(4, '胎侧', 0.4);
        card({ x: 545, y: 290, w: 455, h: 350 }, { border: 'hot', lw: 3, rad: 12 });
        txt('胎侧 MAX 压限', 772, 355, { size: 30, weight: 800, color: COL.dim, align: 'center' });
        line(585, 382, 960, 382, COL.line, 2.5);
        txt('3.5 bar', 772, 480, { size: 68, fam: F.disp, weight: 900, color: COL.dim, align: 'center' });
        if (badK > 0.02) {
          line(625, 462, lerp(625, 920, badK), 462, COL.hot, 7);
          tagP('✗ 极限别打', 772, 578, COL.hot, badK, { size: 30, h: 54 });
        }

        // 下方宽框实拍：凉透后量冷胎压（宽 840px，署名 17px 舒适放进框内）
        const pr = img('check_tire', { x: 120, y: 690, w: 840, h: 490 }, { fit: 'cover', rad: 14 });
        strokeR(pr, COL.ink, 3, 14);
        pill('实拍 · 冷车测压', 280, 740, { size: 28, weight: 800, bg: COL.panel, color: COL.ink, align: 'center', h: 48, rad: 8 });
        credit('check_tire', pr.x + pr.w - 12, pr.y + pr.h - 14, { size: 17 });
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // cover：专属海报 —— 大幅降温温度计 + 汽车轮胎 + 亮起的黄色 (!) 胎压报警图标
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const k = Math.min(b.w / 960, b.h / 820);
    // 饱和深钴蓝工程海报底，与白描边封面大字及亮黄 (!) 强对比
    posterBg('#124A94', '#081D45', { x: cx, y: cy, rays: 14, rayAlpha: 0.14 });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);

    // 背后冰蓝寒流环形光晕
    const halo = ctx.createRadialGradient(30, 10, 40, 30, 10, 390);
    halo.addColorStop(0, rgba(COL.accent, 0.36));
    halo.addColorStop(0.6, rgba(COL.accent, 0.10));
    halo.addColorStop(1, rgba(COL.accent, 0));
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(30, 10, 390, 0, 7); ctx.fill();

    // 大轮胎主体（居中偏右，占满主体框 > 2/3）
    const tx = 40, ty = 20, rOut = 295, rIn = 155;
    // 胎面咬花齿
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      line(tx + Math.cos(a) * rOut, ty + Math.sin(a) * rOut, tx + Math.cos(a) * (rOut + 16), ty + Math.sin(a) * (rOut + 16), COL.ink, 9);
    }
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(tx, ty, rOut, 0, 7); ctx.stroke();
    ctx.strokeStyle = COL.accent; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(tx, ty, rOut - 36, 0, 7); ctx.stroke();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(tx, ty, rIn, 0, 7); ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      line(tx + Math.cos(a) * 32, ty + Math.sin(a) * 32, tx + Math.cos(a) * (rIn - 16), ty + Math.sin(a) * (rIn - 16), COL.dim, 14);
    }
    // 轮毂中心深底托住黄色 (!) 报警图标，避免辐条交叉干扰
    const hubG = ctx.createRadialGradient(tx, ty, 10, tx, ty, rIn - 8);
    hubG.addColorStop(0, '#081D45'); hubG.addColorStop(0.85, rgba('#081D45', 0.92)); hubG.addColorStop(1, rgba('#081D45', 0));
    ctx.fillStyle = hubG; ctx.beginPath(); ctx.arc(tx, ty, rIn - 8, 0, 7); ctx.fill();

    // 轮胎底部略微承重接触地线（稳住重心，下方不空）
    line(-410, ty + rOut + 16, 410, ty + rOut + 16, COL.accent, 5, 0.8);

    // 轮胎中心亮起大号黄色 (!) TPMS 报警图标
    tpmsIcon(tx, ty, 128, COL.sun, 1.2, 1);

    // 左侧：冷空气温度计骤降箭头
    thermometer(-305, 10, 340, 0.24, null, COL.accent, 1);
    arrow(-305, -240, -305, -185, COL.accent, 8, 1, 18);

    // 右下角：低胎压表指示掉进红区
    pressureGauge(320, 155, 114, 1.75, 1.85, COL.sun, 1);

    ctx.restore();
  };
})();
