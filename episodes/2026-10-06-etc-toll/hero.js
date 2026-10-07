'use strict';
// ETC 是怎么不停车就扣费的 —— 竖屏。gate：门架底下不到一秒的四步；route：一路上分段记账，摄像头兜底。
(() => {
  const CX = W / 2, ORG = COL.accent, SUN = COL.accent2, HOT = COL.hot, MINT = COL.mint, GREY = '#8792A8', ROAD = '#141821';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  function car(x, y, c, s = 1, o = {}) {                     // 俯视，车头朝上；挡风玻璃上有个小盒子
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillR({ x: -55, y: -85, w: 110, h: 170 }, c, 24);
    fillR({ x: -43, y: -52, w: 86, h: 36 }, 'rgba(7,8,12,0.6)', 8); fillR({ x: -40, y: 36, w: 80, h: 24 }, 'rgba(7,8,12,0.45)', 6);
    if (o.box != null) { ctx.shadowColor = SUN; ctx.shadowBlur = 26 * o.box; fillR({ x: -13, y: -50, w: 26, h: 18 }, mix('#5A6478', SUN, o.box), 4); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; }
    ctx.restore();
  }
  function gantry(y, x0, x1, lanes, lit = 0) {               // 横跨路面的门架，每条车道一根天线
    fillR({ x: x0 - 34, y: y - 16, w: 22, h: 120 }, '#3A4050', 4); fillR({ x: x1 + 12, y: y - 16, w: 22, h: 120 }, '#3A4050', 4);
    fillR({ x: x0 - 40, y: y - 22, w: x1 - x0 + 80, h: 26 }, '#56607A', 6);
    lanes.forEach((lx, i) => { fillR({ x: lx - 22, y: y + 4, w: 44, h: 22 }, mix('#8792A8', SUN, i === 1 ? lit : 0), 5); });
  }

  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'gate');
  if (SC1) {
    const X0 = 130, X1 = 670, LW = 180, LANES = [X0 + LW / 2, X0 + LW * 1.5, X0 + LW * 2.5], GY = 470, ZT = 520, ZB = 930;
    HERO.gate = S => {
      const a0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.6), k2 = S.B(2, 0.6), k3 = S.B(3, 0.6), k4 = S.B(4, 0.6), k5 = S.B(5, 0.5);
      // 车的位置：慢放。先在照射区外，然后一点点穿过，最后一脚油门出去
      const cy = 1190 - 240 * E.io(S.B(1, 1.4)) - 70 * E.io(S.B(2, 1.5)) - 90 * E.io(S.B(3, 1.6)) - 90 * E.io(S.B(4, 1.8)) - 900 * E.in(S.B(5, 1.1, 0.5));
      const cx = LANES[1], awake = E.out(k1), top = S.cover ? -300 : SAFE.y, bot = S.cover ? H + 300 : 1330;
      ctx.save(); ctx.globalAlpha *= a0;
      ctx.save(); ctx.beginPath(); ctx.rect(0, top, W, bot - top); ctx.clip();
      fillR({ x: X0, y: top, w: X1 - X0, h: bot - top }, ROAD, 0);
      const off = (S.t * 60) % 110;
      for (const lx of [X0 + LW, X0 + LW * 2]) for (let y = top - 110 + off; y < bot; y += 110) fillR({ x: lx - 3, y, w: 6, h: 52 }, 'rgba(241,238,230,0.3)', 3);
      line(X0, top, X0, bot, 'rgba(241,238,230,0.5)', 5); line(X1, top, X1, bot, 'rgba(241,238,230,0.5)', 5);
      // 天线照着的那一小段路
      const zone = E.out(S.B(0, 0.6, 1.4)), pulse = 0.5 + 0.5 * Math.sin(S.t * 4);
      const g = ctx.createLinearGradient(0, ZT, 0, ZB); g.addColorStop(0, rgba(SUN, 0.3 * zone)); g.addColorStop(1, rgba(SUN, 0.05 * zone));
      ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(cx - 26, ZT); ctx.lineTo(cx + 26, ZT); ctx.lineTo(cx + 84, ZB); ctx.lineTo(cx - 84, ZB); ctx.closePath(); ctx.fill();
      if (k2 > 0) { ctx.strokeStyle = rgba(SUN, 0.6 * E.out(k2) * (0.6 + 0.4 * pulse)); ctx.lineWidth = 3; ctx.setLineDash([10, 10]); ctx.strokeRect(cx - 90, ZT, 180, ZB - ZT); ctx.setLineDash([]); }
      // 旁边车道上别的车照常开
      for (let i = 0; i < 3; i++) { const yy = bot + 200 - ((S.t * (210 + i * 40) + i * 500) % (bot - top + 500)); car(LANES[i === 1 ? 0 : i], yy, '#4A5266', 0.82); }
      // 叫醒：天线往下喊一声
      if (k1 > 0 && k3 < 1) for (let i = 0; i < 3; i++) { const p = (S.t * 0.9 + i / 3) % 1; ctx.strokeStyle = rgba(SUN, 0.7 * (1 - p) * awake * (1 - E.sm(k3))); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(cx, GY + 20, 30 + p * 330, 0.25 * Math.PI, 0.75 * Math.PI); ctx.stroke(); }
      car(cx, cy, ORG, 1, { box: awake * (k5 > 0.5 ? 0.4 : 1) });
      gantry(GY, X0, X1, LANES, awake);
      ctx.restore();
      if (S.cover) { ctx.restore(); return; }
      // 盒子在睡觉
      if (k1 < 1) for (let i = 0; i < 3; i++) { const p = (S.t * 0.5 + i / 3) % 1; txt('z', cx + 36 + p * 46, cy - 70 - p * 80, { size: 30 + p * 26, weight: 900, fam: F.disp, color: GREY, alpha: (1 - p) * (1 - awake) * E.out(S.B(0, 0.5, 0.8)) }); }
      pill('电子标签', cx + 150, cy - 44, { size: 34, weight: 800, bg: COL.ink, color: COL.bg, h: 58, rad: 12, alpha: E.out(S.B(0, 0.5, 0.5)) * (1 - E.sm(k1)) });
      // 在天线和盒子之间来回的话
      const say = (k, label, down, c) => {
        if (k <= 0 || k >= 1) return;
        const y = down ? lerp(GY + 40, cy - 60, E.io(k)) : lerp(cy - 60, GY + 40, E.io(k));
        pill(label, cx, y, { size: 32, weight: 800, bg: c, color: COL.bg, align: 'center', h: 54, rad: 27, alpha: Math.sin(Math.PI * k) ** 0.5 });
      };
      say(S.B(3, 1.2, 0.3), '暗号？', true, SUN); say(S.B(3, 1.2, 1.5), '暗号！', false, MINT);
      say(S.B(4, 1.3, 0.3), '车牌 车型', false, MINT); say(S.F(4, 0.55, 1.3), '记一笔', true, SUN);
      // 右侧：四步，做完一步亮一个
      const steps = [['叫醒', k1], ['对暗号', S.B(3, 0.5, 2.6)], ['报车牌', S.B(4, 0.5, 1.5)], ['记一笔', S.F(4, 0.55, 0.5) * (S.F(4, 0.55, 1.2) >= 1 ? 1 : 0.999)]];
      steps.forEach(([label, k], i) => {
        const y = 560 + i * 130, on = E.out(clamp(k)), base = E.out(S.B(0, 0.5, 1.0 + i * 0.15));
        ctx.save(); ctx.globalAlpha *= base;
        fillR({ x: 750, y: y - 46, w: 262, h: 92 }, mix(COL.panel, MINT, 0.14 * on), 16); strokeR({ x: 750, y: y - 46, w: 262, h: 92 }, mix('#3A4050', MINT, on), 3, 16);
        ctx.fillStyle = mix('#3A4050', MINT, on); ell(796, y, 26, 26);
        txt(on > 0.5 ? '✓' : String(i + 1), 796, y + 2, { size: 30, weight: 900, fam: F.disp, color: COL.bg, align: 'center', base: 'middle' });
        txt(label, 840, y + 14, { size: 38, weight: 800, color: mix('#8A90A0', '#F1EEE6', on) });
        ctx.restore();
      });
      // 秒表：慢放里其实只过了不到一秒
      const sec = 0.9 * clamp((S.t - S.beat(1)) / (S.beat(5) + 0.6 - S.beat(1)));
      ctx.save(); ctx.globalAlpha *= E.out(S.B(1, 0.5));
      pill('慢放', 750, 330, { size: 28, weight: 800, bg: '#3A4050', color: COL.ink, h: 48, rad: 10 });
      const wn = txt(sec.toFixed(1), 750, 452, { size: 100, fam: F.disp, weight: 900, color: k5 > 0 ? SUN : COL.ink });
      txt('秒', 750 + wn + 10, 450, { size: 40, weight: 800, color: COL.dim });
      ctx.restore();
      if (k5 > 0) { ctx.save(); ctx.translate(880, 1150); ctx.rotate(-0.06); ctx.scale(pop(k5), pop(k5)); pill('不到 1 秒', 0, 0, { size: 44, weight: 900, bg: SUN, color: COL.bg, align: 'center', h: 78, rad: 16 }); ctx.restore(); }
      ctx.restore();
    };
  }

  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'route');
  if (SC2) {
    const RX = 300, Y0 = 1270, Y1 = 300, GS = [1090, 890, 690, 490];       // 路的 x，入口、出口的 y，四道门架
    HERO.route = S => {
      const a0 = E.out(S.B(0, 0.7));
      // 车沿路往上走：第 1 句过两道，第 2 句过第三道，第 3 句过第四道（拍照），第 4 句下高速
      const c1 = S.cues[1], c2 = S.cues[2], c3 = S.cues[3], c4 = S.cues[4];
      const key = [[S.t0, Y0 - 40], [c1.t0 + 0.3, GS[0]], [c1.t0 + c1.dur * 0.55, GS[1]], [c2.t0 + c2.dur * 0.45, GS[2]], [c3.t0 + c3.dur * 0.35, GS[3]], [c4.t0 + c4.dur * 0.5, Y1 + 40], [S.t1 + 2, Y1 + 30]];
      let cy = key[0][1]; for (let i = 0; i < key.length - 1; i++) if (S.t >= key[i][0]) cy = lerp(key[i][1], key[i + 1][1], E.sm(clamp((S.t - key[i][0]) / (key[i + 1][0] - key[i][0]))));
      const passed = GS.map((gy, i) => clamp((S.t - key[i + 1][0]) / 0.5 + 0.0001));
      ctx.save(); ctx.globalAlpha *= a0;
      fillR({ x: RX - 60, y: Y1 - 40, w: 120, h: Y0 - Y1 + 80 }, ROAD, 24);
      for (let y = Y1 - 20; y < Y0 + 20; y += 80) fillR({ x: RX - 3, y, w: 6, h: 40 }, 'rgba(241,238,230,0.28)', 3);
      // 出入口：路边岔出去的匝道
      [1180, 990, 790, 590, 390].forEach((y, i) => { ctx.strokeStyle = ROAD; ctx.lineWidth = 46; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(RX - 40, y); ctx.quadraticCurveTo(RX - 120, y - 10, RX - 170, y - 70); ctx.stroke(); ctx.fillStyle = COL.faint; ell(RX - 176, y - 78, 12, 12); });
      pill('入口', RX, Y0 + 28, { size: 30, weight: 800, bg: '#3A4050', color: COL.ink, align: 'center', h: 50, rad: 10 });
      pill('出口', RX, Y1 - 62, { size: 30, weight: 800, bg: '#3A4050', color: COL.ink, align: 'center', h: 50, rad: 10 });
      GS.forEach((gy, i) => {
        const k = E.out(S.B(0, 0.5, 0.6 + i * 0.35)), hit = passed[i], flash = hit > 0 && hit < 1 ? Math.sin(Math.PI * hit) : 0;
        ctx.save(); ctx.globalAlpha *= k;
        if (flash > 0) { ctx.shadowColor = SUN; ctx.shadowBlur = 40 * flash; }
        fillR({ x: RX - 96, y: gy - 9, w: 192, h: 18 }, mix('#56607A', SUN, Math.max(flash, hit >= 1 ? 0.35 : 0)), 6); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0;
        fillR({ x: RX - 104, y: gy - 9, w: 12, h: 46 }, '#3A4050', 3); fillR({ x: RX + 92, y: gy - 9, w: 12, h: 46 }, '#3A4050', 3);
        ctx.restore();
      });
      car(RX, cy, ORG, 0.62, { box: 1 });
      // 摄像头：第四道门架，头尾各拍一张
      const kc = S.B(3, 0.5, 0.2);
      if (kc > 0) {
        const f1 = S.p(key[4][0] - 0.25, 0.3), f2 = S.p(key[4][0] + 0.25, 0.3), fl = Math.max(f1 > 0 && f1 < 1 ? Math.sin(Math.PI * f1) : 0, f2 > 0 && f2 < 1 ? Math.sin(Math.PI * f2) : 0);
        if (fl > 0) { ctx.fillStyle = rgba('#FFFFFF', 0.55 * fl); ell(RX, GS[3], 150, 110); }
        for (const sx of [-1, 1]) { ctx.save(); ctx.translate(RX + sx * 150, GS[3] - 46); ctx.scale(pop(kc), pop(kc)); fillR({ x: -30, y: -20, w: 60, h: 40 }, COL.ink, 8); ctx.fillStyle = COL.bg; ell(0, 0, 13, 13); ctx.fillStyle = mix('#4DA3FF', '#FFFFFF', fl); ell(0, 0, 8, 8); ctx.restore(); }
        const kp = S.F(3, 0.5, 0.5);
        if (kp > 0) { ctx.save(); ctx.translate(RX, GS[3] + 96); ctx.scale(pop(kp), pop(kp)); fillR({ x: -92, y: -30, w: 184, h: 60 }, '#2B6CB0', 10); strokeR({ x: -86, y: -24, w: 172, h: 48 }, '#F1EEE6', 3, 7); txt('车 牌', 0, 13, { size: 34, weight: 900, align: 'center', ls: 8 }); ctx.restore(); }
      }
      // 开场先认一认：哪是门架，哪是出入口（账单出来就让位）
      const kl = E.out(S.B(0, 0.5, 1.0)) * (1 - E.sm(S.B(1, 0.4)));
      if (kl > 0.01) {
        ctx.save(); ctx.globalAlpha *= kl;
        line(RX + 110, GS[1], 560, GS[1], SUN, 3); pill('门架', 570, GS[1], { size: 40, weight: 800, bg: SUN, color: COL.bg, h: 68, rad: 14 });
        line(RX - 150, 590 - 78, 560, 590 - 78, COL.ink, 3, 0.5); pill('出入口', 570, 590 - 78, { size: 40, weight: 800, bg: '#3A4050', color: COL.ink, h: 68, rad: 14 });
        txt('每两个出入口之间一道', 540, 1010, { size: 40, weight: 700, color: COL.dim });
        ctx.restore();
      }
      // 右侧：一张越写越长的账单
      const bx = 520, bw = 490, by = 360, free = E.sm(S.B(4, 0.6, 0.9));
      ctx.save(); ctx.globalAlpha *= E.out(S.B(1, 0.5));
      fillR({ x: bx, y: by, w: bw, h: 760 }, COL.panel, 22); strokeR({ x: bx, y: by, w: bw, h: 760 }, COL.line, 2, 22);
      txt('这一趟', bx + 34, by + 70, { size: 40, weight: 900 });
      line(bx + 30, by + 100, bx + bw - 30, by + 100, COL.line, 2);
      GS.forEach((gy, i) => {
        const k = E.out(passed[i]); if (k <= 0) return;
        const y = by + 170 + i * 100;
        ctx.save(); ctx.globalAlpha *= k; ctx.translate((1 - k) * 40, 0);
        ctx.fillStyle = SUN; ell(bx + 56, y - 12, 20, 20); txt(String(i + 1), bx + 56, y - 10, { size: 26, weight: 900, fam: F.disp, color: COL.bg, align: 'center', base: 'middle' });
        txt('第 ' + (i + 1) + ' 段', bx + 96, y, { size: 38, weight: 700 });
        for (let c = 0; c < 2 + (i % 2); c++) { ctx.fillStyle = mix(SUN, '#3A4050', free); ell(bx + bw - 60 - c * 40, y - 12, 15, 15); }       // 这一段的钱：几枚硬币，不写具体金额
        ctx.restore();
      });
      const kt = E.out(S.B(4, 0.6, 0.2));
      if (kt > 0) {
        ctx.globalAlpha *= kt;
        line(bx + 30, by + 590, bx + bw - 30, by + 590, COL.line, 2);
        txt('出口合计', bx + 34, by + 668, { size: 40, weight: 800, color: COL.dim });
        if (free < 0.5) for (let c = 0; c < 6; c++) { ctx.fillStyle = SUN; ell(bx + bw - 60 - c * 34, by + 656, 15, 15); }
        else txt('0 元', bx + bw - 34, by + 676, { size: 76, weight: 900, fam: F.disp, color: MINT, align: 'right', alpha: free });
        if (free > 0.3) pill('国庆免费', bx + bw - 34, by + 728, { size: 28, weight: 800, bg: MINT, color: COL.bg, align: 'right', h: 46, rad: 10, alpha: free });
      }
      ctx.restore();
      ctx.restore();
    };
  }
})();
