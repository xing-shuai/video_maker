'use strict';
// 三台取暖器谁更费电 —— 竖屏（1080×1920），pop + comic。内容画在 SAFE 里：x 70..1010，y 240..1320。
// bill：功率牌差近三倍，同开一小时电表多走近三倍。
// same：电阻加热 1 度电 = 1 度热，谁也变不出两度。
// paths：辐射定向 / 对流满屋 / 蓄热余温 → 看用途和时长；同开一整晚 6.4 / 16 / 17.6 度。
(() => {
  const TAU = Math.PI * 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const fade = (a, f) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const L = (s, x, y, size = 32, color = COL.ink, align = 'center') => txt(s, x, y, { size, weight: 800, color, align, base: 'middle' });
  const tagP = (s, x, y, c, k, o = {}) => {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k));
    pill(s, 0, 0, { size: 32, weight: 800, bg: c, color: '#FFFFFF', align: 'center', h: 62, rad: 14, ...o });
    ctx.restore();
  };
  const INK = '#16161A', STEEL = '#DDE3EC', ORANGE = '#FF8A2A', DEEP = '#E0531F';

  // ================= 三台机器 =================
  // 小太阳：碟形反光罩 + 石英发热管 + 网罩 + 支架。s 缩放，glow 0..1 亮度，t 供闪烁
  function littleSun(x, y, s, glow = 1, t = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    fillR({ x: -46, y: -14, w: 92, h: 16 }, INK, 8);
    fillR({ x: -9, y: -120, w: 18, h: 110 }, INK, 8);
    ctx.fillStyle = INK; ell(0, -124, 26, 10);
    ctx.save(); ctx.translate(0, -190); ctx.rotate(-0.22);
    ctx.beginPath(); ctx.ellipse(0, 0, 118, 74, 0, 0, TAU);
    ctx.fillStyle = mix(STEEL, '#FFFFFF', 0.4); ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 118, 74, 0, 0, TAU); ctx.clip();
    ctx.fillStyle = rgba(ORANGE, 0.35 * glow); ctx.fillRect(-118, -74, 236, 148);
    ctx.restore();
    ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(0, 0, 118, 74, 0, 0, TAU); ctx.stroke();
    const fl = 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23.7) * 0.07;
    ctx.fillStyle = mix('#7A3A12', ORANGE, glow * fl);
    rr({ x: -96, y: -13, w: 192, h: 26 }, 13); ctx.fill();
    ctx.fillStyle = rgba('#FFE9B0', 0.9 * glow * fl); rr({ x: -96, y: -9, w: 192, h: 10 }, 5); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 5;
    for (const dx of [-52, 0, 52]) {
      ctx.beginPath(); ctx.ellipse(dx * 0.4, -26, 40, 66, 0, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    }
    ctx.beginPath(); ctx.moveTo(-104, 30); ctx.quadraticCurveTo(0, -78, 104, 30); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }
  // 小太阳的定向红外线：几道波纹线从管口射向目标，到点为止
  function sunRays(x0, y0, tx, ty, p, t, a = 1) {
    if (p <= 0.01 || a <= 0.01) return;
    const dx = tx - x0, dy = ty - y0, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len;
    const Lr = len * clamp(p), n = 5;
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * 16;
      const sx = x0 + ux * 30 - uy * off, sy = y0 + uy * 30 + ux * off;
      const ex = x0 + ux * Lr - uy * off * (Lr / len), ey = y0 + uy * Lr + ux * off * (Lr / len);
      const rl = Math.hypot(ex - sx, ey - sy), m = Math.max(2, Math.floor(rl / 14));
      ctx.save(); ctx.globalAlpha *= a * (0.55 + 0.45 * Math.sin(t * 7 + i * 1.9));
      ctx.strokeStyle = i % 2 ? DEEP : ORANGE; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath();
      for (let j = 0; j <= m; j++) {
        const d = j * rl / m, taper = clamp(Math.min(d / 20, (rl - d) / 20));
        const wob = Math.sin(d / 30 * 6.28 - t * 8 + i) * 7 * taper;
        const px = sx + (ex - sx) * (d / rl) - (ey - sy) / rl * wob;
        const py = sy + (ey - sy) * (d / rl) + (ex - sx) / rl * wob;
        j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
      }
      ctx.stroke(); ctx.restore();
    }
  }
  // 暖风机：立式塔身 + 前面扇叶风口 + 顶部出风栅
  function fanHeater(x, y, s, on = 1, t = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.rotate(o.wobble ? Math.sin(t * 1.7) * 0.03 : 0);
    fillR({ x: -52, y: -16, w: 104, h: 18 }, INK, 9);
    fillR({ x: -58, y: -190, w: 116, h: 178 }, '#F4F1E8', 20);
    strokeR({ x: -58, y: -190, w: 116, h: 178 }, INK, 5, 20);
    for (let i = 0; i < 3; i++) fillR({ x: -40, y: -182 + i * 18, w: 80, h: 9 }, mix('#9FB6DA', '#DCE6F5', on * 0.5), 4);
    const fc = { x: 0, y: -96 }, fr = 52;
    ctx.fillStyle = INK; ell(fc.x, fc.y, fr + 6, fr + 6);
    ctx.fillStyle = '#22304A'; ell(fc.x, fc.y, fr, fr);
    const sp = on * t * 9;
    for (let i = 0; i < 3; i++) {
      ctx.save(); ctx.translate(fc.x, fc.y); ctx.rotate(sp + i * TAU / 3);
      ctx.fillStyle = mix('#8FA3C4', '#DCE6F5', 0.3 + 0.7 * on);
      ctx.beginPath(); ctx.ellipse(26, 0, 26, 12, 0, 0, TAU); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = COL.accent2; ell(fc.x, fc.y, 12, 12);
    for (let i = 0; i < 4; i++) fillR({ x: -40, y: -34 + i * 12, w: 80, h: 5 }, '#B9C2D4', 3);
    if (o.osc) {
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(0, -206, 16, -2.4, -0.7); ctx.stroke();
      arrow(Math.cos(-0.7) * 16, -206 + Math.sin(-0.7) * 16, Math.cos(-0.7) * 30, -206 + Math.sin(-0.7) * 30, COL.accent, 5, 1, 12);
    }
    ctx.restore();
  }
  // 电热油汀：一排竖片 + 上下连梁 + 双脚 + 底部旋钮。warmth 0..1 片身发热
  function oilRad(x, y, s, warmth = 1, t = 0, fins = 11) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    const fw = 14, gap = 7, total = fins * fw + (fins - 1) * gap, x0 = -total / 2;
    fillR({ x: x0 + 4, y: -12, w: 34, h: 14 }, INK, 6);
    fillR({ x: total / 2 - 38, y: -12, w: 34, h: 14 }, INK, 6);
    for (let i = 0; i < fins; i++) {
      const fx = x0 + i * (fw + gap);
      const g = warmth * (0.75 + 0.25 * Math.sin(t * 2.2 + i * 0.8));
      fillR({ x: fx, y: -196, w: fw, h: 186 }, mix('#F4F1E8', ORANGE, g * 0.55), 8);
      if (warmth > 0.05) {
        ctx.fillStyle = rgba(DEEP, 0.5 * g); ctx.fillRect(fx + 3, -190, fw - 6, 174);
      }
      fillR({ x: fx - 2, y: -204, w: fw + 4, h: 12 }, INK, 5);
    }
    fillR({ x: x0 - 6, y: -208, w: total + 12, h: 16 }, INK, 7);
    fillR({ x: x0 - 6, y: -26, w: total + 12, h: 16 }, INK, 7);
    ctx.fillStyle = INK; ell(0, -118, 15, 15);
    ctx.fillStyle = COL.accent2; ell(0, -118, 8, 8);
    fillR({ x: total / 2 - 34, y: -170, w: 22, h: 12 }, '#22304A', 4);
    ctx.restore();
  }
  // 一双拖鞋
  function slippers(x, y, s) {
    for (const dx of [-46, 46]) {
      ctx.save(); ctx.translate(x + dx, y); ctx.scale(s, s);
      ctx.fillStyle = '#E86A4A';
      fillR({ x: -44, y: -26, w: 88, h: 40 }, '#E86A4A', 18);
      ell(0, -26, 40, 22);
      ctx.fillStyle = '#F4F1E8'; ell(0, -14, 42, 14);
      ctx.restore();
    }
  }

  // =====================================================================================
  // moment：冬夜客厅，三台取暖器亮着；脚边小太阳烤着，手机弹出电费单
  // =====================================================================================
  function roomBg() {
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#2E3358');
    fillR({ x: 0, y: 980, w: W, h: 360 }, '#3D4270', 30);
    line(0, 982, W, 982, '#4C5284', 6);
    ctx.strokeStyle = '#C9D2EE'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(880, 380, 58, 0, TAU); ctx.stroke();
    const ha = -Math.PI / 2 + (21 / 12) * TAU, ma = -Math.PI / 2;
    line(880, 380, 880 + Math.cos(ha) * 30, 380 + Math.sin(ha) * 30, '#C9D2EE', 6);
    line(880, 380, 880 + Math.cos(ma) * 44, 380 + Math.sin(ma) * 44, '#C9D2EE', 4);
    const g = ctx.createRadialGradient(300, 780, 40, 300, 780, 640);
    g.addColorStop(0, rgba(ORANGE, 0.42)); g.addColorStop(1, rgba(ORANGE, 0));
    ctx.fillStyle = g; ctx.fillRect(0, 240, W, 1100);
  }
  function billPhone(x, y, s, show) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12); ctx.scale(s, s);
    fillR({ x: -80, y: -150, w: 160, h: 300 }, INK, 22);
    fillR({ x: -70, y: -140, w: 140, h: 280 }, '#1B2340', 14);
    fade(show, () => {
      fillR({ x: -58, y: -118, w: 116, h: 150 }, '#FFFFFF', 10);
      L('电费单', 0, -98, 22, INK);
      L('+18%', 0, -60, 36, COL.hot);
      L('本月', 0, -30, 18, '#6A7194');
      fillR({ x: -48, y: -14, w: 96, h: 8 }, '#E4E8F2', 4);
    });
    ctx.fillStyle = COL.accent2; ell(46, -126, 5, 5);
    ctx.restore();
  }
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    roomBg();
    const t = S.t;
    littleSun(300, 1020, 1.25, 1, t);
    fanHeater(600, 1040, 1.3, 0.9, t, { osc: true });
    oilRad(880, 1030, 1.15, 0.95, t);
    slippers(370, 1140, 1.15);
    // 手臂从右下角伸上来握手机
    const lift = close ? 1 : E.out(clamp((u - 0.4) / 1.0));
    const show = close ? 1 : E.out(clamp((u - 1.3) / 0.5));
    ctx.save(); ctx.translate(810, 1300); ctx.rotate(lerp(0.5, -0.3, lift));
    fillR({ x: -38, y: -330, w: 76, h: 340 }, '#4DA3FF', 30);
    ctx.restore();
    ctx.save(); ctx.translate(910, 975); ctx.rotate(-0.3);
    ctx.fillStyle = '#F2C29B'; ell(0, 0, 26, 30);
    ctx.restore();
    billPhone(800, lerp(1230, 910, lift), 1.0, show);
    ctx.restore();
  };

  // =====================================================================================
  // bill：功率牌 → 电费 = 功率 × 时间
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'bill');
  if (SC1) {
    const WATT = [800, 2000, 2200], XS = [235, 540, 845], Y = 810;
    HERO.bill = S => {
      const ks = [S.W(0, '小太阳', 0.45), S.W(0, '暖风机', 0.45), S.W(0, '油汀', 0.45)];
      const kw = [S.W(0, '八百瓦', 0.5), S.W(0, '两千瓦', 0.5), S.W(0, '两千二百瓦', 0.5)];
      fillR({ x: 0, y: Y + 2, w: W, h: 8 }, COL.line, 4);
      for (let i = 0; i < 3; i++) {
        const k = pop(ks[i]);
        ctx.save(); ctx.translate(XS[i], Y); ctx.scale(k, k); ctx.translate(-XS[i], -Y);
        ctx.globalAlpha *= clamp(k * 1.4);
        if (i === 0) littleSun(XS[i], Y, 1.05, 1, S.t);
        else if (i === 1) fanHeater(XS[i], Y, 1.12, 1, S.t, { osc: true });
        else oilRad(XS[i], Y, 1.0, 1, S.t);
        ctx.restore();
      }
      const vals = ['800W', '2000W', '2200W'], cols = [COL.mint, COL.blue, COL.hot];
      for (let i = 0; i < 3; i++) tagP(vals[i], XS[i], 400, cols[i], kw[i], { size: 40, h: 74 });
      // cue1：公式 + 三条“度数条”按功率不同速上涨
      const c1 = S.cues[1], grow = clamp((S.u - (c1.t0 - S.t0)) / (c1.dur * 0.75));
      fade(S.W(1, '功率乘时间', 0.5), () => L('电费 = 功率 × 时间', 540, 285, 62, COL.ink));
      const baseY = 1150, maxH = 210, p = E.out(grow);
      for (let i = 0; i < 3; i++) {
        const frac = (WATT[i] / 2200) * p, h = maxH * frac, bw = 120, bx = XS[i] - bw / 2;
        strokeR({ x: bx - 14, y: baseY - maxH - 20, w: bw + 28, h: maxH + 30 }, COL.faint, 4, 14);
        ctx.save(); rr({ x: bx, y: baseY - h, w: bw, h: h }, 10); ctx.clip();
        ctx.fillStyle = cols[i]; ctx.globalAlpha *= 0.9;
        ctx.fillRect(bx, baseY - maxH - 16, bw, maxH + 26);
        ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 3;
        for (let g = 1; g < 5; g++) line(bx, baseY - maxH - 16 + g * (maxH + 26) / 5, bx + bw, baseY - maxH - 16 + g * (maxH + 26) / 5, 'rgba(255,255,255,0.5)', 3);
        ctx.restore();
        fade(S.B(1, 0.8, 0.45), () => L((WATT[i] / 1000).toFixed(1) + '度', XS[i], baseY + 66, 36, COL.ink));
      }
      tagP('油汀 ≈ 小太阳 2.8 倍', 540, 1245, COL.hot, S.B(1, 0.8, 0.75), { size: 36, h: 70 });
    };
  }

  // =====================================================================================
  // same：功率拉平 → 1 度电 = 1 度热
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'same');
  if (SC2) {
    HERO.same = S => {
      const kSame = S.W(0, '功率拉到一样', 0.5);
      const kBook = S.W(0, '同一本账', 0.6);
      const old = ['800W', '2000W', '2200W'], nw = ['2000W', '2000W', '2000W'], xs = [250, 540, 830];
      for (let i = 0; i < 3; i++) {
        const flip = E.out(clamp(kSame * 1.4 - i * 0.12));
        fade(1 - flip, () => tagP(old[i], xs[i], 335, COL.faint, 1, { size: 34, h: 62 }));
        fade(flip, () => tagP(nw[i], xs[i], 335, COL.blue, 1, { size: 34, h: 62 }));
      }
      fade(kSame, () => { for (const ex of [395, 685]) L('＝', ex, 335, 52, COL.accent); });
      tagP('同一本账', 540, 420, COL.accent2, kBook, { size: 32, h: 58 });
      // cue1 上半：剖开的取暖器——电进、热出
      const kEl = S.W(1, '电阻加热', 0.5);
      const box = { x: 190, y: 480, w: 700, h: 320 };
      fade(Math.max(kEl, S.B(1, 0.4)), () => {
        card(box, { bg: COL.panel, rad: 24 });
        const ez = { x: box.x + 90, y: box.y + 80, w: box.w - 180, h: box.h - 160 };
        ctx.save(); rr(ez, 16); ctx.clip();
        const n = 8, seg = ez.w / n, glow = 0.4 + 0.6 * Math.abs(Math.sin(S.t * 5));
        const zig = () => {
          ctx.beginPath(); ctx.moveTo(ez.x, ez.y + ez.h / 2);
          for (let i = 0; i < n; i++) {
            ctx.lineTo(ez.x + seg * (i + 0.5), i % 2 ? ez.y + ez.h * 0.12 : ez.y + ez.h * 0.88);
            ctx.lineTo(ez.x + seg * (i + 1), ez.y + ez.h / 2);
          }
        };
        zig(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
        ctx.save(); ctx.globalAlpha *= 0.3 + 0.6 * glow;
        zig(); ctx.strokeStyle = ORANGE; ctx.lineWidth = 20; ctx.stroke(); ctx.restore();
        ctx.restore();
        const kin = S.B(1, 1.4);
        for (let i = 0; i < 8; i++) {
          const p = (S.t * 0.55 + i / 8) % 1;
          ctx.globalAlpha = kin * 0.9 * Math.sin(Math.PI * p);
          ctx.fillStyle = COL.blue; ell(lerp(box.x + 16, ez.x - 6, p), box.y + box.h / 2 + Math.sin(i * 2.1) * 14, 7, 7);
        }
        ctx.globalAlpha = 1;
        for (let i = 0; i < 4; i++) {
          const p = (S.t * 0.4 + i / 4) % 1;
          ctx.globalAlpha = kin * 0.8 * Math.sin(Math.PI * p);
          ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.arc(ez.x + ez.w + 30 + p * 80, box.y + 60 + i * 55 + Math.sin(p * 9 + i) * 8, 12 + p * 14, -0.6, 0.9); ctx.stroke();
        }
        ctx.globalAlpha = 1;
        fade(kin, () => {
          tagP('电进来', box.x + 80, box.y + 36, COL.blue, 1, { size: 28, h: 52 });
          tagP('热出去', box.x + box.w - 80, box.y + 36, COL.hot, 1, { size: 28, h: 52 });
        });
      });
      // cue1 下半：电、热两个度数罐同步上涨 + 一个空的“两度”虚线罐
      const c1 = S.cues[1], lvl = E.io(clamp((S.u - (c1.t0 - S.t0) - 0.3) / (c1.dur * 0.7)));
      const tw = 190, th = 240, ty = 1140, tb = ty - th;
      const tanks = [{ label: '电', x: 300, c: COL.blue }, { label: '热', x: 660, c: ORANGE }];
      for (const tk of tanks) {
        fade(S.B(1, 0.7), () => {
          strokeR({ x: tk.x - tw / 2, y: tb, w: tw, h: th }, COL.ink, 5, 18);
          const h = (th - 20) * lvl;
          ctx.save(); rr({ x: tk.x - tw / 2 + 8, y: tb + 10, w: tw - 16, h: th - 20 }, 12); ctx.clip();
          ctx.fillStyle = tk.c; ctx.globalAlpha *= 0.85;
          ctx.fillRect(tk.x - tw / 2 + 8, tb + th - h - 6, tw - 16, h + 6);
          ctx.restore();
          line(tk.x - tw / 2 - 14, tb + th - (th - 20) - 6, tk.x + tw / 2 + 14, tb + th - (th - 20) - 6, COL.faint, 3, 0.8, [8, 8]);
          L(tk.label + ' 1 度', tk.x, ty + 56, 36, COL.ink);
        });
      }
      fade(S.W(1, '一度热', 0.5), () => {
        L('＝', 480, 1120, 72, COL.accent);
        tagP('≈100%', 480, 1000, COL.accent2, S.W(1, '一度电', 0.4) * S.B(1, 0.6, 0.3), { size: 34, h: 62 });
      });
      fade(S.W(1, '两度', 0.5), () => {
        const gx = 890, gth = 300, gtb = ty - gth;
        ctx.save(); ctx.setLineDash([12, 10]); ctx.strokeStyle = COL.faint; ctx.lineWidth = 5;
        rr({ x: gx - tw / 2, y: gtb, w: tw, h: gth }, 18); ctx.stroke(); ctx.setLineDash([]);
        L('2 度？', gx, ty + 56, 34, COL.dim);
        const kx = S.B(1, 0.5, 0.3);
        fade(kx, () => {
          ctx.strokeStyle = COL.hot; ctx.lineWidth = 9; ctx.lineCap = 'round';
          line(gx - 16, gtb + 30, gx + 16, gtb + 66, COL.hot, 9); line(gx + 16, gtb + 30, gx - 16, gtb + 66, COL.hot, 9);
        });
      });
    };
  }

  // =====================================================================================
  // paths：三条热路 → 看用途和时长；同开一整晚的度数条
  // =====================================================================================
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'paths');
  if (SC3) {
    HERO.paths = S => {
      const ct = S.cues.map(c => c.t0 - S.t0), cd = S.cues.map(c => c.dur);
      const hi = S.u < ct[1] ? 0 : S.u < ct[2] ? 1 : S.u < ct[3] ? 2 : -1;
      const cols = [235, 540, 845];
      for (let i = 0; i < 3; i++) {
        const cx = cols[i], lit = i === hi ? 1 : 0.3;
        ctx.save(); ctx.globalAlpha *= lit;
        if (i === 0) littleSun(cx, 770, 0.95, 0.4 + 0.6 * (i === hi ? 1 : 0.3), S.t);
        else if (i === 1) fanHeater(cx, 770, 1.0, i === hi ? 1 : 0.15, S.t, { osc: true });
        else oilRad(cx, 770, 0.92, i === hi ? 1 : 0.3, S.t);
        ctx.restore();
      }
      fillR({ x: 0, y: 772, w: W, h: 8 }, COL.line, 4);

      // ---- cue0：小太阳的定向辐射 ----
      const w0 = E.out(S.W(0, '红外线', 0.4)) * (1 - E.out(S.B(1, 0.6)));
      fade(w0, () => {
        slippers(360, 788, 0.8);
        const g = ctx.createRadialGradient(360, 760, 10, 360, 760, 130);
        g.addColorStop(0, rgba(ORANGE, 0.4)); g.addColorStop(1, rgba(ORANGE, 0));
        ctx.fillStyle = g; ctx.fillRect(240, 660, 260, 160);
        sunRays(cols[0] + 40, 640, 365, 752, E.out(S.B(0, 0.8)), S.t, 1);
        tagP('辐射·定向', cols[0], 905, COL.hot, S.W(0, '定向', 0.5), { size: 30, h: 56 });
      });

      // ---- cue1：暖风机的对流 ----
      const w1 = E.out(S.W(1, '热风', 0.4)) * (1 - E.out(S.B(2, 0.6)));
      fade(w1, () => {
        const cx = cols[1];
        ctx.fillStyle = rgba(ORANGE, 0.16 + 0.1 * Math.sin(S.t * 2)); ctx.fillRect(cx - 150, 500, 300, 270);
        for (let i = 0; i < 3; i++) {
          const p = (S.t * 0.5 + i / 3) % 1, yy = 560 + p * 200;
          ctx.save(); ctx.globalAlpha *= 0.85 * Math.sin(Math.PI * p);
          ctx.strokeStyle = COL.accent2; ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx - 90 + Math.sin(p * 9 + i) * 20, yy);
          ctx.quadraticCurveTo(cx, yy - 26, cx + 90 - Math.sin(p * 9 + i) * 20, yy - 8);
          ctx.stroke();
          const hx = cx + 90 - Math.sin(p * 9 + i) * 20, hy = yy - 8;
          ctx.fillStyle = COL.accent2;
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(0.5); tri(12, 0, -8, -9, -8, 9); ctx.restore();
          ctx.restore();
        }
        for (let i = 0; i < 3; i++) {
          const p = (S.t * 0.33 + i / 3) % 1;
          ctx.globalAlpha = 0.5 * Math.sin(Math.PI * p);
          ctx.fillStyle = ORANGE; ell(cx - 40 + i * 40, 505 - p * 60, 8 + p * 8, 8 + p * 8);
        }
        ctx.globalAlpha = 1;
        tagP('对流·满屋跑', cx, 905, COL.accent, S.W(1, '满屋跑', 0.5), { size: 30, h: 56 });
      });

      // ---- cue2：油汀的蓄热与余温 ----
      const w2 = E.out(S.W(2, '导热油', 0.4)) * (1 - E.out(S.B(3, 0.6)));
      fade(w2, () => {
        const cx = cols[2], s = 0.92;
        // 片缝里的热油：暖色从缝里透出来
        for (let i = 0; i < 11; i++) {
          const g = 0.4 + 0.6 * Math.abs(Math.sin(S.t * 2 + i * 0.7));
          ctx.globalAlpha *= 0.55 * g;
          fillR({ x: cx - 95 + i * 19.5, y: 592, w: 8, h: 168 }, ORANGE, 4);
        }
        ctx.globalAlpha = 1;
        // 关机后余温：橙色波纹继续冒一阵
        const kOff = S.W(2, '关机', 0.55);
        const resid = E.out(kOff) * (1 - E.sm(clamp((S.u - ct[2] - cd[2] * 0.45) / 2.5)));
        if (resid > 0.02) {
          for (let i = 0; i < 3; i++) {
            const p = (S.t * 0.3 + i / 3) % 1;
            ctx.globalAlpha = resid * 0.7 * Math.sin(Math.PI * p);
            ctx.strokeStyle = ORANGE; ctx.lineWidth = 5; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.arc(cx - 30 + i * 30, 660 - p * 70, 10 + p * 10, 0.4, 2.2); ctx.stroke();
          }
          ctx.globalAlpha = 1;
        }
        tagP('蓄热·余温', cx, 905, COL.accent2, S.W(2, '蓄热', 0.5), { size: 30, h: 56 });
      });

      // ---- cue3：两派用法 ----
      fade(E.out(S.B(3, 0.8)) * (1 - E.out(S.B(4, 0.7))), () => {
        card({ x: 120, y: 950, w: 360, h: 190 }, { bg: COL.panel, rad: 18 });
        L('可以少开', 300, 1002, 36, COL.mint);
        L('蓄得住 · 烤得准', 300, 1054, 28, COL.dim);
        card({ x: 600, y: 950, w: 360, h: 190 }, { bg: COL.panel, rad: 18 });
        L('得一直开着', 780, 1002, 36, COL.hot);
        L('热风满屋跑 · 散得快', 780, 1054, 28, COL.dim);
      });

      // ---- cue4：同开一整晚，各走多少度 ----
      fade(E.out(S.B(4, 0.9)) * (1 - E.out(S.B(5, 0.7))), () => {
        const rows = [
          { name: '小太阳', v: 6.4, c: COL.mint },
          { name: '暖风机', v: 16, c: COL.blue },
          { name: '油汀', v: 17.6, c: COL.hot }
        ];
        const bx0 = 300, bwMax = 540, by = 1010, span = cd[4] * 0.6;
        rows.forEach((r, i) => {
          const y = by + i * 88;
          const p = E.out(clamp((S.u - ct[4] - 0.3 - i * 0.15) / span));
          L(r.name, bx0 - 110, y + 22, 32, COL.ink, 'right');
          const w = bwMax * (r.v / 17.6) * p;
          fillR({ x: bx0, y: y - 16, w: Math.max(8, w), h: 44 }, r.c, 10);
          ctx.globalAlpha *= 0.3; fillR({ x: bx0, y: y - 16, w: bwMax, h: 44 }, COL.faint, 10); ctx.globalAlpha /= 0.3;
          fade(p > 0.92 ? 1 : 0, () => L(r.v.toFixed(1) + ' 度', bx0 + bwMax * (r.v / 17.6) + 50, y + 14, 34, COL.ink, 'left'));
        });
        tagP('同样开一整晚（8 小时）', 540, 960, COL.ink, S.W(4, '一整晚', 0.4), { size: 30, h: 56, bg: COL.panel });
        tagP('最省', 190, 960, COL.mint, S.W(4, '最省', 0.55), { size: 30, h: 54 });
        tagP('反而最费', 900, 1245, COL.hot, S.W(4, '最费', 0.55), { size: 30, h: 54 });
      });

      // ---- cue5：还得看用途和时长 ----
      fade(E.out(S.B(5, 0.8)), () => {
        const cx = 540, cy = 1140, R = 74;
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.stroke();
        const sp = -Math.PI / 2 + S.t * 0.9;
        line(cx, cy, cx + Math.cos(sp) * R * 0.6, cy + Math.sin(sp) * R * 0.6, COL.accent, 7);
        line(cx, cy, cx + Math.cos(sp / 12) * R * 0.8, cy + Math.sin(sp / 12) * R * 0.8, COL.ink, 6);
        L('开机时长？', cx, cy + R + 44, 32, COL.ink);
        tagP('看用途', 330, 990, COL.blue, S.W(5, '干什么', 0.5), { size: 32, h: 60 });
        tagP('看时长', 750, 990, COL.accent2, S.W(5, '几个小时', 0.5), { size: 32, h: 60 });
      });
    };
  }

  // =====================================================================================
  // 封面（exam 试卷）：三台取暖器一字排开 + 各自瓦数价签，红笔圈住油汀
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const k = Math.min(b.w / 600, b.h / 540);
    posterBg('#FFE08A', '#E0531F', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    littleSun(-195, 140, 0.6, 1, 0);
    fanHeater(0, 150, 0.66, 1, 0, { osc: true });
    oilRad(195, 140, 0.6, 1, 0);
    const vals = [['≈800W', COL.mint, -195], ['≈2000W', COL.blue, 0], ['≈2200W', COL.hot, 195]];
    for (const [v, c, x] of vals) {
      ctx.save(); ctx.translate(x, 236); ctx.rotate(x === 0 ? -0.05 : x < 0 ? 0.07 : -0.07);
      fillR({ x: -84, y: -30, w: 168, h: 60 }, c, 12);
      strokeR({ x: -84, y: -30, w: 168, h: 60 }, INK, 5, 12);
      L(v, 0, 2, 38, '#FFFFFF');
      ctx.restore();
    }
    // 红笔圈住“最贵”的那张价签
    ctx.save(); ctx.translate(195, 236); ctx.rotate(-0.12);
    ctx.strokeStyle = COL.hot; ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(0, 0, 102, 48, 0, 0, TAU); ctx.stroke();
    ctx.restore();
    ctx.restore();
  };
})();
