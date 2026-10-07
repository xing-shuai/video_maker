'use strict';
// 收假第一天，为什么这么困 —— 竖屏。drift：身体里的钟天生偏慢，假期没了晨光就一天天往后溜；monday：闹钟 7:00，身体才 5:30。
(() => {
  const CX = W / 2, RED = COL.accent, GOLD = COL.accent2, HOT = COL.hot, BLUE = '#4DA3FF', GREY = '#8792A8', NIGHT = '#1B2238';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  function sun(x, y, r, a = 1) { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = GOLD; ctx.shadowColor = GOLD; ctx.shadowBlur = r * 0.9; ell(x, y, r, r); ctx.shadowBlur = 0; ctx.strokeStyle = GOLD; ctx.lineWidth = r * 0.14; ctx.lineCap = 'round'; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 + G.t * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r * 1.35, y + Math.sin(an) * r * 1.35); ctx.lineTo(x + Math.cos(an) * r * 1.75, y + Math.sin(an) * r * 1.75); ctx.stroke(); } ctx.restore(); }
  // 一个表盘：一圈 24 小时，0 点在正上方；白点是钟表时间，红点是身体里的钟（落后 lag 小时）
  function dial(cx, cy, R, hour, lag, o = {}) {
    ctx.save();
    ctx.fillStyle = NIGHT; ell(cx, cy, R, R);
    ctx.fillStyle = rgba(GOLD, 0.16); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R, -Math.PI / 2 + 6 / 24 * 6.283, -Math.PI / 2 + 18 / 24 * 6.283); ctx.closePath(); ctx.fill();      // 白天的半边
    ctx.strokeStyle = COL.faint; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
    for (let h = 0; h < 24; h += 3) { const a = -Math.PI / 2 + h / 24 * 6.283; line(cx + Math.cos(a) * (R - 16), cy + Math.sin(a) * (R - 16), cx + Math.cos(a) * R, cy + Math.sin(a) * R, COL.dim, h % 6 ? 3 : 5); }
    const P = h => { const a = -Math.PI / 2 + (((h % 24) + 24) % 24) / 24 * 6.283; return [cx + Math.cos(a) * (R - 44), cy + Math.sin(a) * (R - 44)]; };
    if (lag > 0.02) { ctx.strokeStyle = rgba(HOT, 0.9); ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, R - 44, -Math.PI / 2 + (hour - lag) / 24 * 6.283, -Math.PI / 2 + hour / 24 * 6.283); ctx.stroke(); }
    const [wx, wy] = P(hour), [bx, by] = P(hour - lag);
    ctx.fillStyle = COL.ink; ell(wx, wy, 17, 17);
    ctx.fillStyle = RED; ctx.shadowColor = RED; ctx.shadowBlur = 24; ell(bx, by, 22, 22); ctx.shadowBlur = 0;
    ctx.restore();
    return { P };
  }

  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'drift');
  if (SC1) {
    HERO.drift = S => {
      const a0 = E.out(S.B(0, 0.7)), k2 = S.B(2, 0.7), k3 = S.B(3, 0.8), k4 = S.B(4, 0.6), k5 = S.B(5, 0.6);
      // 假期第几天：第 3 句起一天天数到第 7 天；每天不校准就慢 0.2 小时
      const day = k3 <= 0 ? 0 : clamp(1 + 6 * E.io(clamp((S.t - S.beat(3)) / (S.beat(5) - S.beat(3) - 0.6))), 0, 7), lag0 = 0.2 * day;
      const hour = (S.u * 3.2) % 24, light = k3 <= 0, m3 = E.io(clamp(k3)), cy = lerp(730, 560, m3), R = lerp(310, 250, m3);      // 前三句表盘居中放大，睡眠条出现时让到上半
      // 有晨光的时候：每圈在早上 7 点前攒下的一点点落后，被拨回去
      const tiny = light && k2 > 0 ? 0.9 * (((hour - 7 + 24) % 24) / 24) : 0, lag = lag0 + tiny * 0.9;
      ctx.save(); ctx.globalAlpha *= a0;
      const D = dial(CX, cy, R, hour, lag);
      const [sx, sy] = [CX + Math.cos(-Math.PI / 2 + 7 / 24 * 6.283) * (R + 86), cy + Math.sin(-Math.PI / 2 + 7 / 24 * 6.283) * (R + 86)];
      const near = Math.exp(-(((hour - 7 + 36) % 24 - 12) ** 2) / 1.2);
      sun(sx, sy, 36, E.out(S.B(1, 0.6, 1.2)) * (light ? 0.75 + 0.25 * near : 0.14));
      txt('早上 7 点', sx, sy + 96, { size: 30, weight: 700, color: light ? GOLD : COL.faint, align: 'center', alpha: E.out(S.B(1, 0.6, 1.4)) });
      txt('0', CX, cy - R - 20, { size: 28, fam: F.mono, color: COL.dim, align: 'center' }); txt('12', CX, cy + R + 44, { size: 28, fam: F.mono, color: COL.dim, align: 'center' });
      // 图例
      ctx.fillStyle = COL.ink; ell(120, 300, 14, 14); txt('钟表', 146, 312, { size: 34, weight: 700 });
      ctx.fillStyle = RED; ell(120, 356, 17, 17); txt('身体里的钟', 146, 368, { size: 34, weight: 800, color: RED });
      if (k2 > 0 && light) pill('一圈约 24.2 小时', CX, cy, { size: 38, weight: 900, bg: COL.ink, color: COL.bg, align: 'center', h: 68, rad: 14, alpha: E.out(k2) });
      if (!light) { const s = lag0.toFixed(1); ctx.save(); ctx.globalAlpha *= E.out(k3); txt('慢了', CX, cy - 34, { size: 36, weight: 700, color: COL.dim, align: 'center' }); const wn = tw(s, { size: 110, fam: F.disp, weight: 900 }); txt(s, CX - wn / 2 - 34, cy + 66, { size: 110, fam: F.disp, weight: 900, color: HOT }); txt('小时', CX + wn / 2 - 26, cy + 62, { size: 38, weight: 800, color: COL.dim }); ctx.restore(); }
      // 下半：假期七天的睡眠条，一天比一天靠后
      const gx = 250, gw = 700, gy = 940, rh = 44, H0 = 21, H1 = 34, X = h => gx + (h - H0) / (H1 - H0) * gw;      // 横轴：晚上 9 点到第二天上午 10 点
      ctx.save(); ctx.globalAlpha *= E.out(S.B(3, 0.6)) ;
      for (const h of [24, 28, 32]) { line(X(h), gy - 16, X(h), gy + 7 * rh + 6, COL.line, 2); txt(String(h % 24) + ':00', X(h), gy - 30, { size: 26, fam: F.mono, color: COL.dim, align: 'center' }); }
      for (let d = 0; d < 7; d++) {
        const shown = clamp(day - d); if (shown <= 0) continue;
        const s0 = 23 + 0.2 * (d + 1), y = gy + d * rh;
        if (d === 0 || d === 6) txt('第 ' + (d + 1) + ' 天', 90, y + 30, { size: 28, weight: 600, color: COL.dim, alpha: shown });
        fillR({ x: X(s0), y: y + 6, w: (X(s0 + 8) - X(s0)) * E.out(shown), h: rh - 12 }, mix('#4A5A8A', RED, d / 6), 8, shown);
      }
      if (k5 > 0) { const y = gy + 7 * rh + 6; line(X(23.2), y + 8, X(24.4), y + 8, HOT, 6, E.out(k5)); ctx.save(); ctx.translate(CX + 40, 1290); ctx.scale(pop(k5), pop(k5)); pill('社交时差', 0, 0, { size: 44, weight: 900, bg: HOT, color: COL.bg, align: 'center', h: 76, rad: 16 }); ctx.restore(); }
      ctx.restore();
      ctx.restore();
    };
  }

  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'monday');
  if (SC2) {
    HERO.monday = S => {
      const a0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.6), k2 = S.B(2, 0.6), k3 = S.B(3, 0.7), k4 = S.B(4, 1.4, 0.4);
      const back = 0.5 * E.io(clamp(k4)), LAG = 1.5 - back;                // 晨光帮它拨回一点
      ctx.save(); ctx.globalAlpha *= a0;
      // 两只钟：闹钟 7:00，身体 5:30
      const face = (cx, cy, hh, title, c, ring) => {
        fillR({ x: cx - 210, y: cy - 170, w: 420, h: 300 }, COL.panel, 28); strokeR({ x: cx - 210, y: cy - 170, w: 420, h: 300 }, c, 4, 28);
        txt(title, cx, cy - 104, { size: 36, weight: 800, color: c, align: 'center' });
        const h = Math.floor(hh), m = Math.round((hh - h) * 60);
        txt(h + ':' + String(m).padStart(2, '0'), cx, cy + 56, { size: 150, fam: F.disp, weight: 900, align: 'center' });
        if (ring) for (const sx of [-1, 1]) { ctx.strokeStyle = rgba(GOLD, 0.8); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx + sx * 232, cy - 150, 26 + 8 * Math.sin(S.t * 22), sx > 0 ? -1.2 : 1.94, sx > 0 ? 0.1 : 3.24); ctx.stroke(); }
      };
      face(300, 470, 7, '闹钟', GOLD, S.B(0, 0.4, 0.6) > 0 && k1 < 1);
      face(780, 470, 7 - LAG * E.out(S.F(0, 0.45, 0.8)), '身体里的钟', RED, false);
      // 一天里的清醒程度（示意）：钟表上的 7 点，落在身体曲线的谷底附近
      const gx = 100, gw = 880, gy0 = 760, gh = 300, X = h => gx + h / 24 * gw, alert = h => 0.5 - 0.5 * Math.cos((h - 4.5) / 24 * 6.283);      // 谷底在凌晨 4:30
      ctx.save(); ctx.globalAlpha *= E.out(k1);
      txt('清醒程度', gx, gy0 - 26, { size: 34, weight: 700, color: COL.dim });
      line(gx, gy0 + gh, gx + gw, gy0 + gh, COL.line, 3);
      for (const h of [0, 6, 12, 18, 24]) txt(String(h), X(h), gy0 + gh + 40, { size: 26, fam: F.mono, color: COL.dim, align: 'center' });
      const curve = (shift, c, lw, a) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.globalAlpha = a0 * E.out(k1) * a; ctx.beginPath(); for (let i = 0; i <= 96; i++) { const h = i / 4, y = gy0 + gh - 20 - alert(h - shift) * (gh - 50); i ? ctx.lineTo(X(h), y) : ctx.moveTo(X(h), y); } ctx.stroke(); };
      curve(0, GREY, 5, 0.5); curve(LAG, RED, 8, 1);
      ctx.globalAlpha = a0 * E.out(k1);
      const y7 = gy0 + gh - 20 - alert(7 - LAG) * (gh - 50), y7n = gy0 + gh - 20 - alert(7) * (gh - 50);
      line(X(7), gy0 + 6, X(7), gy0 + gh, GOLD, 4, 1, [10, 8]);
      ctx.fillStyle = GREY; ell(X(7), y7n, 11, 11); ctx.fillStyle = RED; ell(X(7), y7, 16, 16);
      pill('7:00', X(7), gy0 - 12, { size: 30, weight: 800, bg: GOLD, color: COL.bg, align: 'center', h: 50, rad: 10 });
      pill('还在谷底', X(7) + 150, y7 + 8, { size: 34, weight: 800, bg: RED, color: COL.bg, align: 'center', h: 58, rad: 12, alpha: E.out(S.B(1, 0.5, 0.8)) * (1 - 0.0) });
      ctx.restore();
      // 往后拖容易，往前拨难
      if (k3 > 0) {
        ctx.save(); ctx.globalAlpha *= E.out(k3) * (1 - E.sm(S.B(4, 0.5)));
        const y = 1210;
        arrow(CX + 30, y, CX + 30 + 380 * E.out(k3), y, GREY, 12, 1, 30); txt('往后拖：容易', CX + 40, y - 34, { size: 34, weight: 700, color: COL.dim });
        arrow(CX - 30, y + 80, CX - 30 - 130 * E.out(S.B(3, 0.7, 0.8)), y + 80, HOT, 12, 1, 30); txt('往前拨：难', CX - 44, y + 46, { size: 34, weight: 800, color: HOT, align: 'right' });
        ctx.restore();
      }
      if (k4 > 0) { sun(180, 1230, 46, E.out(clamp(k4 * 2))); arrow(250, 1230, 250 + 300 * E.out(clamp(k4)), 1230, GOLD, 10, E.out(clamp(k4 * 2)), 28); txt('早上的光：帮它往前拨', 276, 1300, { size: 36, weight: 800, color: GOLD, alpha: E.out(S.B(4, 0.5, 0.8)) }); }
      ctx.restore();
    };
  }

  // ---- 结尾三格
  VIS.r_slow = (r, S, k) => { const cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = Math.min(r.w, r.h) * 0.36, a = S.t * 1.4; ctx.strokeStyle = COL.faint; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.fillStyle = COL.ink; ell(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 10 * k, 10 * k); ctx.fillStyle = RED; ell(cx + Math.cos(a - 0.5) * R, cy + Math.sin(a - 0.5) * R, 13 * k, 13 * k); };
  VIS.r_drift = (r, S, k) => { const n = 5, rh = r.h * 0.13; for (let i = 0; i < n; i++) { const g = E.out(clamp(((S.t * 0.5) % 2) * 3 - i * 0.4)); fillR({ x: r.x + r.w * (0.1 + i * 0.07), y: r.y + r.h * 0.14 + i * rh * 1.25, w: r.w * 0.5 * g * k, h: rh }, mix('#4A5A8A', RED, i / (n - 1)), 6); } };
  VIS.r_light = (r, S, k) => { const cy = r.y + r.h / 2, p = (S.t * 0.45) % 1; sun(r.x + r.w * 0.24, cy, r.h * 0.17, k); arrow(r.x + r.w * 0.42, cy, r.x + r.w * (0.42 + 0.42 * E.out(p)), cy, GOLD, 8, k * (1 - p * 0.6), 20); };
})();
