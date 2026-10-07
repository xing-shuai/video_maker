'use strict';
// 宝宝为什么总吐奶 —— 竖屏。valve：胃口那道阀门，大人关得紧、宝宝还没长好；tilt：液体、胃小、躺着、吞了气；grow：一岁左右自己好。
(() => {
  const CX = W / 2, HOT = COL.hot, ORG = COL.accent, GOLD = COL.accent2;
  const MILK = '#FFF4DC', FOOD = '#E2A765', WALL = '#F3A9A0', INNER = '#2B1B22', AIR = '#9FD8FF', ET = 430;      // ET：食管画多长（胃的局部坐标）
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);

  // 胃的剖面（局部坐标，贲门在 (0,-150)，胃底在右上，幽门在左下）
  function stomachPath() {
    ctx.beginPath(); ctx.moveTo(-36, -150); ctx.lineTo(36, -150);
    ctx.bezierCurveTo(60, -265, 250, -275, 272, -120); ctx.bezierCurveTo(292, 40, 200, 232, 20, 262);
    ctx.bezierCurveTo(-110, 286, -232, 250, -292, 172); ctx.lineTo(-268, 102);
    ctx.bezierCurveTo(-180, 142, -72, 110, -52, 0); ctx.bezierCurveTo(-42, -60, -36, -110, -36, -150); ctx.closePath();
  }
  function tubePath() { ctx.beginPath(); ctx.rect(-36, -ET, 72, ET - 150 + 2); }
  // o：rot 整体转角；fill 奶面高度 0–1；amp 奶面晃多大；open 阀门张开 0–1；str 阀门力气 0–1；up 食管里倒流的奶柱 0–1；
  //    food 内容物颜色；bub 往阀门外冒的气泡 0–1；air 胃顶的气 0–1；burp 只有气往上走 0–1；hi 阀门高亮
  function organ(cx, cy, s, o = {}) {
    const rot = o.rot || 0, t = G.t, str = o.str ?? 1, open = clamp(o.open || 0), up = clamp(o.up || 0);
    const P = (lx, ly) => [cx + s * (lx * Math.cos(rot) - ly * Math.sin(rot)), cy + s * (lx * Math.sin(rot) + ly * Math.cos(rot))];
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= o.alpha ?? 1;
    ctx.fillStyle = INNER; stomachPath(); ctx.fill(); tubePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-268, 102); ctx.lineTo(-350, 80); ctx.lineTo(-376, 152); ctx.lineTo(-292, 172); ctx.closePath(); ctx.fill();      // 幽门后面的一小段
    // 胃里的奶：液面永远是水平的（跟着重力，不跟着胃转）
    ctx.save(); stomachPath(); ctx.clip(); ctx.rotate(-rot);
    const lvl = lerp(290, -280, clamp(o.fill ?? 0.5)), amp = o.amp ?? 6;
    if (o.air) { ctx.fillStyle = rgba(AIR, 0.22 * o.air); ctx.fillRect(-420, -420, 840, 840); }
    ctx.fillStyle = o.food || MILK; ctx.beginPath(); ctx.moveTo(-420, 520);
    for (let x = -420; x <= 420; x += 20) ctx.lineTo(x, lvl + amp * Math.sin(x * 0.028 + t * 3.1) + amp * 0.5 * Math.sin(x * 0.011 - t * 1.7));
    ctx.lineTo(420, 520); ctx.closePath(); ctx.fill();
    ctx.restore();
    // 往阀门外冒的气泡（带着奶）
    if (o.bub > 0) { ctx.save(); stomachPath(); ctx.clip(); for (let i = 0; i < 6; i++) { const ph = (t * 0.7 + i / 6) % 1, sx = 150 - 40 * h1(i * 7 + 1) * 3, sy = 120 - 200 * h1(i * 3 + 2); ctx.fillStyle = rgba(AIR, 0.85 * o.bub * Math.sin(ph * Math.PI)); ell(lerp(sx, 0, E.io(ph)), lerp(sy, -140, E.io(ph)), 14 + 8 * h1(i), 14 + 8 * h1(i)); } ctx.restore(); }
    // 食管里：倒流上来的奶柱
    if (up > 0.01) { ctx.save(); tubePath(); ctx.clip(); const top = lerp(-150, -ET - 30, up); ctx.fillStyle = MILK; ctx.beginPath(); ctx.moveTo(-36, -148); ctx.lineTo(-36, top + 30); ctx.quadraticCurveTo(0, top - 14 + 6 * Math.sin(t * 5), 36, top + 30); ctx.lineTo(36, -148); ctx.closePath(); ctx.fill();
      if (o.bub > 0) for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3) % 1; ctx.fillStyle = rgba(AIR, 0.9 * o.bub); ell(8 * Math.sin(i * 2 + t * 3), lerp(-160, top + 30, ph), 13, 13); }
      ctx.restore(); }
    // 只有气往上走（拍嗝）
    if (o.burp > 0) for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; ctx.fillStyle = rgba(AIR, 0.9 * o.burp * Math.sin(ph * Math.PI)); ell(10 * Math.sin(i * 2 + t * 2.4), lerp(-190, -ET - 10, ph), 17, 17); }
    // 壁
    ctx.strokeStyle = WALL; ctx.lineWidth = 11; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    stomachPath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-36, -150); ctx.lineTo(-36, -ET); ctx.moveTo(36, -150); ctx.lineTo(36, -ET); ctx.moveTo(-268, 102); ctx.lineTo(-350, 80); ctx.moveTo(-292, 172); ctx.lineTo(-376, 152); ctx.stroke();
    // 阀门：两团肌肉，关着时在中间碰上，力气越大越厚
    const vc = mix(HOT, GOLD, str), rx = 30 + 12 * str, ry = 20 + 14 * str, off = rx - 2 + 30 * open;
    if (o.hi) { ctx.strokeStyle = rgba(vc, 0.55 * o.hi); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, -150, 96 + 10 * Math.sin(t * 4), 0, 7); ctx.stroke(); }
    ctx.fillStyle = vc; ctx.shadowColor = vc; ctx.shadowBlur = 18 * (o.hi || 0.4); ell(-off, -150, rx, ry); ell(off, -150, rx, ry); ctx.shadowBlur = 0;
    ctx.restore();
    return { P };
  }
  // 从食管口溢出来的奶滴（屏幕坐标，往下掉）
  function spill(x, y, k, dir = 1) {
    if (k <= 0) return;
    for (let i = 0; i < 7; i++) { const ph = (G.t * 0.85 + i / 7) % 1, d = (i % 2 ? 1 : -1) * dir; ctx.fillStyle = rgba(MILK, k * (1 - ph * ph)); ell(x + d * (20 + 110 * ph), y - 40 * ph + 250 * ph * ph, 17 - 6 * ph, 20 - 6 * ph); }
  }
  // 一个小宝宝的示意：头 + 身子，跟着 rot 竖着或躺着
  function baby(x, y, s, rot, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.fillStyle = rgba(COL.ink, 0.07); ell(0, 0, 112 * s, 112 * s); ctx.strokeStyle = COL.line; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 112 * s, 0, 7); ctx.stroke();
    ctx.rotate(rot); ctx.scale(s, s);
    ctx.fillStyle = '#FFD9B8'; ell(0, -56, 34, 34); ctx.fillStyle = ORG; rr({ x: -36, y: -24, w: 72, h: 98 }, 32); ctx.fill();
    ctx.fillStyle = HOT; ell(4, 12, 9, 9);
    ctx.restore();
  }

  // ---------------- 主场景 1：那道阀门
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'valve');
  if (SC1) {
    HERO.valve = S => {
      const a0 = E.out(S.B(0, 0.7)), kV = S.F(0, 0.55, 0.6), kA = S.B(1, 0.6), kB = S.B(2, 0.7), kR = S.B(3, 0.9, 0.35), kN = S.B(4, 0.5, 0.2);
      const bb = E.io(clamp(kB)), str = lerp(1, 0.28, bb);
      // 大人：一口东西咽下去，阀门只在它经过时开一下
      const bp = S.B(1, 1.5, 0.5), pass = bp > 0 && bp < 1 ? Math.exp(-((bp - 0.6) ** 2) / 0.012) : 0;
      // 宝宝：时不时自己松开
      const tb = S.t - S.beat(2) - 1.0, flut = tb > 0 && kR <= 0 ? bb * 0.75 * Math.max(0, Math.sin(tb * 2.7)) ** 2 : 0;
      const ref = E.io(clamp(kR)), open = Math.max(pass, flut, ref * (0.8 + 0.2 * Math.sin(S.t * 3)));
      const cx = 600, cy = 850, s = 1.22;
      ctx.save(); ctx.globalAlpha *= a0;
      const O = organ(cx, cy, s, { fill: lerp(0.5, 0.64, bb) - 0.07 * ref, amp: 5 + 7 * bb + 6 * ref, food: mix(FOOD, MILK, bb), str, open, up: Math.max(ref, flut * 0.3), hi: Math.max(E.out(kV) * (1 - clamp(kA)), 0.5 * ref, S.cover ? 0.8 : 0) });
      if (bp > 0 && bp < 1) { const [bx, by] = O.P(0, lerp(-ET, -40, E.io(bp))); ctx.fillStyle = FOOD; ell(bx, by, 26, 32); }
      const [mx, my] = O.P(0, -ET);
      spill(mx, my, ref * (S.cover ? 0.9 : 1));
      // 标签
      if (!S.cover) {
        const [ex, ey] = O.P(-62, -372), [gx, gy] = O.P(296, 110);
        txt('食管', ex, ey, { size: 34, weight: 700, color: COL.dim, align: 'right', alpha: E.out(S.B(0, 0.5, 0.5)) * (1 - ref) });
        txt('胃', gx, gy, { size: 38, weight: 800, color: COL.dim, alpha: E.out(S.B(0, 0.5, 0.9)) });
      }
      const [vx, vy] = O.P(-66, -150), lx = 250, ly = vy - 86;
      if (kV > 0) {
        line(lx + 40, ly + 30, vx, vy, mix(HOT, GOLD, str), 4, E.out(kV));
        pill('阀门', lx, ly, { size: 42, weight: 900, bg: mix(HOT, GOLD, str), color: COL.bg, align: 'center', h: 72, rad: 16, alpha: E.out(kV) });
        if (!S.cover) {
          if (kA > 0 && bb < 1) txt('关得紧', lx, ly + 82, { size: 36, weight: 800, color: GOLD, align: 'center', alpha: E.out(kA) * (1 - bb) });
          if (bb > 0) txt('还没长好', lx, ly + 82, { size: 36, weight: 800, color: HOT, align: 'center', alpha: bb });
        }
      }
      if (!S.cover) {
        if (kA > 0) pill(bb < 0.5 ? '大人' : '宝宝', 100, 300, { size: 44, weight: 900, bg: bb < 0.5 ? GOLD : HOT, color: COL.bg, h: 78, rad: 16, alpha: E.out(kA) * (0.25 + 0.75 * Math.abs(bb * 2 - 1)) });
        if (ref > 0) { const [ax, ay] = O.P(118, -300), [ax2, ay2] = O.P(118, -300 - 130 * ref); arrow(ax, ay, ax2, ay2, HOT, 12, ref, 30); txt('倒流', ax + 28, (ay + ay2) / 2 + 12, { size: 40, weight: 900, color: HOT, alpha: ref }); }
        if (kN > 0) { ctx.save(); ctx.translate(CX, 1266); ctx.rotate(-0.04); ctx.scale(pop(kN), pop(kN)); pill('这就是吐奶', 0, 0, { size: 52, weight: 900, bg: COL.ink, color: COL.bg, align: 'center', h: 92, rad: 18 }); ctx.restore(); }
      }
      ctx.restore();
    };
  }

  // ---------------- 主场景 2：样样不利
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'tilt');
  if (SC2) {
    HERO.tilt = S => {
      const a0 = E.out(S.B(0, 0.7)), k0 = S.F(0, 0.45, 0.5), k1 = S.B(1, 0.9, 0.2), k2 = S.B(2, 1.0, 0.2), k3 = S.B(3, 0.8, 0.2), k3b = S.F(3, 0.5, 0.6), k4 = S.B(4, 1.0, 0.2), k4b = S.F(4, 0.62, 0.6);
      const lie = E.io(clamp(k2)) - E.io(clamp(k4)), shake = E.out(k0) * (1 - E.io(clamp(S.B(1, 0.5)))), gone = E.io(clamp(S.B(2, 0.4)));
      const rot = -Math.PI / 2 * lie + 0.075 * Math.sin(S.t * 5.2) * shake, out = E.io(clamp(k3b)) * (1 - E.io(clamp(k4))), burp = E.io(clamp(k4b));
      const cx = 570, cy = 770, s = 0.95;
      ctx.save(); ctx.globalAlpha *= a0;
      const O = organ(cx, cy, s, { rot, fill: 0.46 + 0.4 * E.io(clamp(k1)) - 0.1 * out - 0.12 * E.io(clamp(k4)), amp: 7 + 24 * shake + 6 * out, str: 0.28, open: Math.max(out * (0.8 + 0.2 * Math.sin(S.t * 3)), burp * 0.7 * Math.max(0, Math.sin(S.t * 3.8))), up: out * 0.92, bub: E.out(k3) * (1 - E.io(clamp(k4))), air: E.io(clamp(k4)), burp });
      const [mx, my] = O.P(0, -ET);
      spill(mx, my + 20, out, 0.5);
      baby(170, 380, 1, -Math.PI / 2 * lie, E.out(S.B(0, 0.5, 0.2)));
      // 第 0 句：全是液体
      if (k0 > 0 && gone < 1) pill('全是液体', 800, 330, { size: 42, weight: 900, bg: MILK, color: COL.bg, align: 'center', h: 74, rad: 16, alpha: E.out(k0) * (1 - gone) });
      // 第 1 句：满月的胃 ≈ 一个鸡蛋
      if (k1 > 0 && gone < 1) {
        ctx.save(); ctx.globalAlpha *= E.out(k1) * (1 - gone);
        const er = { x: 80, y: 1066, w: 400, h: 250 };
        img('egg', er, { fit: 'cover', zoom: 1.25, focus: [0.6, 0.42], rad: 22 }); strokeR(er, MILK, 4, 22);
        credit('egg', er.x + er.w - 12, er.y + er.h - 12, { size: 16 });
        txt('满月的胃', 520, 1150, { size: 44, weight: 800 });
        txt('≈ 一个鸡蛋', 520, 1218, { size: 56, weight: 900, color: GOLD });
        txt('一顿奶 80–150 毫升', 520, 1280, { size: 32, weight: 600, color: COL.dim });
        ctx.restore();
      }
      // 第 2 句：躺着，奶面贴着阀门
      const [vx, vy] = O.P(0, -150);
      if (lie > 0.05 && k3 <= 0.6) { const a = E.out(S.B(2, 0.5, 0.9)) * (1 - E.io(clamp(S.B(3, 0.4)))); line(330, 598, vx - 6, vy - 46, HOT, 4, a); pill('奶面贴着阀门', 330, 560, { size: 40, weight: 900, bg: HOT, color: COL.bg, align: 'center', h: 72, rad: 16, alpha: a }); }
      // 第 3 句：气泡把奶顶出来
      if (k3 > 0 && k4 < 1) pill('气泡把奶顶出来', CX, 1210, { size: 44, weight: 900, bg: AIR, color: COL.bg, align: 'center', h: 78, rad: 16, alpha: E.out(k3) * (1 - E.io(clamp(k4))) });
      // 第 4 句：竖着抱、拍嗝
      if (k4 > 0) {
        const pa = E.out(S.F(4, 0.42, 0.4));
        for (let i = 0; i < 3; i++) { const ph = (S.t * 1.6 + i * 0.33) % 1; ctx.strokeStyle = rgba(GOLD, pa * (1 - ph)); ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx + 300, cy - 20, 40 + 70 * ph, -0.55, 0.55); ctx.stroke(); }
        const hr = { x: 80, y: 1056, w: 470, h: 260 }, ha = E.out(S.B(4, 0.6, 0.3));
        ctx.save(); ctx.globalAlpha *= ha; ctx.translate(0, 24 * (1 - ha));
        clip('hold', hr, Math.max(0, S.t - S.beat(4)), { loop: 'bounce', fit: 'cover', rad: 22 }); strokeR(hr, GOLD, 4, 22);
        credit('hold', hr.x + hr.w - 12, hr.y + hr.h - 12, { size: 16 });
        ctx.restore();
        if (burp > 0) { ctx.save(); ctx.translate(790, 1186); ctx.scale(pop(S.F(4, 0.62, 0.5)), pop(S.F(4, 0.62, 0.5))); pill('气先出来，奶留下', 0, 0, { size: 40, weight: 900, bg: GOLD, color: COL.bg, align: 'center', h: 76, rad: 16 }); ctx.restore(); }
      }
      ctx.restore();
    };
  }

  // ---------------- 主场景 3：一岁左右自己好
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'grow');
  if (SC3) {
    const freq = m => 0.92 - 0.84 * E.sm(clamp((m - 3.5) / 8.5));      // 吐奶有多频繁（示意）：头几个月最多，之后一路少下去
    HERO.grow = S => {
      const a0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.5, 0.2), k2 = S.B(2, 0.6);
      const m = 12 * E.io(clamp((S.t - S.beat(0) - 1.6) / Math.max(1, S.beat(1) - S.beat(0) - 1.8))), warn = E.io(clamp(k2)), dimA = 1 - warn;
      ctx.save(); ctx.globalAlpha *= a0;
      if (dimA > 0.03) {
        ctx.save(); ctx.globalAlpha *= dimA;
        organ(300, 600, 0.6, { fill: 0.5, amp: 5, str: lerp(0.28, 1, m / 12), open: (1 - m / 12) * 0.6 * Math.max(0, Math.sin(S.t * 2.4)) ** 2, hi: 0.6 });
        baby(140, 392, 0.52, -Math.PI / 2 * (1 - E.io(clamp((m - 4) / 5))));
        // 三件事依次点亮
        const chips = [['阀门长结实', 0.28], ['会坐、会站', 0.55], ['开始吃辅食', 0.8]];
        chips.forEach(([s, f], i) => { const k = S.F(0, f, 0.5); if (k <= 0) return; ctx.save(); ctx.translate(760, 440 + i * 120); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 42, weight: 900, bg: i === 0 ? GOLD : COL.panel, border: i === 0 ? null : GOLD, lw: 3, color: i === 0 ? COL.bg : COL.ink, align: 'center', h: 78, rad: 16 }); ctx.restore(); });
        // 时间轴：0–12 个月，上面是吐奶的多少（示意）
        const gx = 130, gw = 820, gy = 1090, gh = 200, X = v => gx + v / 12 * gw;
        ctx.fillStyle = rgba(ORG, 0.3); ctx.beginPath(); ctx.moveTo(X(0), gy); for (let v = 0; v <= m + 1e-6; v += 0.1) ctx.lineTo(X(v), gy - freq(v) * gh); ctx.lineTo(X(m), gy); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = ORG; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); for (let v = 0; v <= m + 1e-6; v += 0.1) v ? ctx.lineTo(X(v), gy - freq(v) * gh) : ctx.moveTo(X(v), gy - freq(v) * gh); ctx.stroke();
        ctx.fillStyle = MILK; ell(X(m), gy - freq(m) * gh, 13, 13);
        line(gx, gy, gx + gw, gy, COL.line, 3);
        for (const v of [0, 3, 6, 9, 12]) txt(String(v), X(v), gy + 44, { size: 30, fam: F.mono, color: v === 12 ? GOLD : COL.dim, align: 'center' });
        txt('个月', X(12) + 30, gy + 44, { size: 26, color: COL.dim });
        txt('吐奶', gx, gy - gh - 22, { size: 34, weight: 800, color: ORG }); txt('（示意）', gx + 78, gy - gh - 22, { size: 26, color: COL.faint });
        if (k1 > 0) { ctx.save(); ctx.translate(716, gy - gh - 8); ctx.rotate(-0.04); ctx.scale(pop(k1), pop(k1)); pill('一岁左右，多数不吐了', 0, 0, { size: 40, weight: 900, bg: GOLD, color: COL.bg, align: 'center', h: 76, rad: 16 }); ctx.restore(); }
        ctx.restore();
      }
      // 最后一句：什么时候不算“普通的吐奶”
      if (warn > 0.03) {
        ctx.save(); ctx.globalAlpha *= warn;
        const row = (y, big, small, tag, c, k) => { if (k <= 0) return; ctx.save(); ctx.globalAlpha *= E.out(k); ctx.translate(0, 30 * (1 - E.out(k)));
          fillR({ x: 90, y: y - 150, w: 900, h: 300 }, COL.panel, 28); strokeR({ x: 90, y: y - 150, w: 900, h: 300 }, c, 4, 28);
          txt(big, 140, y - 14, { size: 64, weight: 900, color: COL.ink }); txt(small, 140, y + 74, { size: 40, weight: 600, color: COL.dim });
          pill(tag, 940, y - 40, { size: 44, weight: 900, bg: c, color: COL.bg, align: 'right', h: 80, rad: 16 }); ctx.restore(); };
        row(600, '轻轻溢出来', '照样吃，照样长', '常见', GOLD, S.B(2, 0.5, 0.1));
        row(960, '喷着吐', '很难受 · 不长体重', '问医生', HOT, S.F(2, 0.12, 0.5));
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // ---- 结尾右侧的小动画：竖着，气自己冒出来
  VIS.o_burp = (r, S, k) => { const s = Math.min(r.w / 700, r.h / 760); organ(r.x + r.w * 0.54, r.y + r.h * 0.6, s * k, { fill: 0.58, amp: 5, str: 0.5, open: 0.5 * Math.max(0, Math.sin(S.t * 2.2)), air: 0.8, burp: 1 }); };
})();
