'use strict';
// 切洋葱，为什么会流泪 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 storybook + 画风 crayon（实心形状上蜡、深紫描边）。
// 结构：角色自述。全片由一缕催泪因子“小呛”用第一人称讲：刀落下才出生，飘到你眼前，被眼泪冲、被油烟机抽走。
// 比方：洋葱细胞像一根没掰的荧光棒，两样东西隔着一层薄壁；一刀下去就是把荧光棒掰断。
//   born：实拍的洋葱细胞 → 两个小房间（原料 / 酶）→ 像没掰的荧光棒 → 一刀下去壁破了，一碰头我出生了（半分钟最多）→ 不靠溅，靠飘，飘到你眼前（揭晓）
//   eye ：眼睛的神经喊疼，大脑下令开闸放水 → 眼泪是来冲走我的（命苦）→ 钝刀溅得多、快刀溅得少（转给）→ 开着油烟机，我被抽走
// moment：第一视角看案板，一只手扶着半个洋葱，刀切下去，小呛从切口冒出来往上飘（开场）；结尾同一个画面，油烟机开着，它被抽走。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#F6CBA5', SLEEVE = '#5B8DEF', WALL = '#7FD3B4', TILE = '#9FE0C6', BOARD = '#E3A867', BOARD2 = '#C98A4B',
    PEEL = '#C9853A', PEEL2 = '#A86224', FLESH = '#FBF2D6', RING = '#E2D29A', WISP = '#B79CF2', WISP2 = '#D9CBFA', BLADE = '#D5DEE8', HANDLE = '#7A4B2E',
    TEAR = '#5FB8F0', RED = '#E5484D', OKC = '#1F9D63', SAC = '#BFE3FA', ENZ = '#F2879A', RAW = '#FFC94A', IRIS = '#7A4E2D', HOOD = '#C7CED8';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };

  // ---------- 小呛：一缕淡紫色的气，圆滚滚的一团带个小尾巴 ----------
  function wisp(x, y, r, mood, o = {}) {
    const t = S_t, wob = Math.sin(t * 3 + (o.seed || 0)) * 0.06;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(1 + wob, 1 - wob);
    ctx.fillStyle = WISP;
    ctx.beginPath(); ctx.moveTo(-r * 0.3, r * 0.7); ctx.quadraticCurveTo(-r * 0.2, r * 1.5, r * 0.35, r * 1.55); ctx.quadraticCurveTo(-r * 0.05, r * 1.25, r * 0.25, r * 0.75); ctx.closePath(); ctx.fill();
    for (const [dx, dy, s] of [[-0.55, 0.1, 0.55], [0.55, 0.12, 0.55], [-0.25, -0.45, 0.55], [0.3, -0.42, 0.58]]) ell(dx * r, dy * r, s * r, s * r);
    ell(0, 0.05 * r, r * 0.88, r * 0.82);
    ctx.restore();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = WISP2; ell(x - r * 0.35, y - r * 0.42, r * 0.22, r * 0.14); ctx.restore(); });
    if (mood) face(x, y + r * 0.08, Math.max(52, r * 0.62), mood, { seed: 3, look: o.look, talk: o.talk });
  }
  let S_t = 0;
  // ---------- 半个洋葱：切面朝前，一圈圈的瓣 ----------
  function tearPath(R, k, dy = 0) {                      // 纵切的洋葱：尖顶、圆肚、平底，k 是缩放，dy 让里层往根部靠
    ctx.beginPath(); ctx.moveTo(0, -R * 1.12 * k + dy);
    ctx.bezierCurveTo(R * 0.3 * k, -R * 0.7 * k + dy, R * 1.0 * k, -R * 0.45 * k + dy, R * 0.98 * k, R * 0.2 * k + dy);
    ctx.bezierCurveTo(R * 0.95 * k, R * 0.72 * k + dy, R * 0.4 * k, R * 0.86 * k + dy, 0, R * 0.86 * k + dy);
    ctx.bezierCurveTo(-R * 0.4 * k, R * 0.86 * k + dy, -R * 0.95 * k, R * 0.72 * k + dy, -R * 0.98 * k, R * 0.2 * k + dy);
    ctx.bezierCurveTo(-R * 1.0 * k, -R * 0.45 * k + dy, -R * 0.3 * k, -R * 0.7 * k + dy, 0, -R * 1.12 * k + dy); ctx.closePath();
  }
  function onionHalf(x, y, R, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = PEEL; tearPath(R, 1); ctx.fill();
    ctx.fillStyle = FLESH; tearPath(R, 0.9, R * 0.05); ctx.fill();
    noArt(() => {
      ctx.strokeStyle = RING; ctx.lineWidth = Math.max(5, R * 0.028);
      for (let i = 1; i <= 4; i++) { const k = 0.9 - i * 0.17; tearPath(R, k, R * (0.05 + (0.9 - k) * 0.85)); ctx.stroke(); }
      ctx.fillStyle = '#CFE39A'; tearPath(R, 0.14, R * 0.68); ctx.fill();
      ctx.strokeStyle = PEEL2; ctx.lineWidth = Math.max(4, R * 0.025); ctx.lineCap = 'round';
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * R * 0.06, R * 0.88); ctx.lineTo(i * R * 0.11, R * 1.02); ctx.stroke(); }
      if (o.cuts) { ctx.save(); tearPath(R, 0.92, R * 0.04); ctx.clip(); for (let i = 0; i < o.cuts; i++) { const xx = R * 0.55 - i * R * 0.22; ctx.beginPath(); ctx.moveTo(xx, -R * 1.1); ctx.lineTo(xx, R * 0.9); ctx.stroke(); } ctx.restore(); }
    });
    ctx.restore();
  }
  // 整颗洋葱（带尖尖的顶）
  function onionWhole(x, y, R) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = PEEL;
    ctx.beginPath(); ctx.moveTo(0, -R * 1.45); ctx.bezierCurveTo(R * 0.25, -R * 1.0, R * 1.05, -R * 0.75, R * 1.0, R * 0.05); ctx.bezierCurveTo(R * 0.95, R * 0.85, -R * 0.95, R * 0.85, -R * 1.0, R * 0.05); ctx.bezierCurveTo(-R * 1.05, -R * 0.75, -R * 0.25, -R * 1.0, 0, -R * 1.45); ctx.fill();
    noArt(() => { ctx.strokeStyle = PEEL2; ctx.lineWidth = Math.max(4, R * 0.04); for (const s of [-0.5, 0, 0.5]) { ctx.beginPath(); ctx.moveTo(0, -R * 1.3); ctx.quadraticCurveTo(s * R * 1.6, -R * 0.2, s * R * 0.6, R * 0.68); ctx.stroke(); } });
    ctx.restore();
  }
  // 菜刀：刀刃朝下，(x, y) 是刃口中点
  function knife(x, y, L, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    ctx.fillStyle = BLADE; ctx.beginPath(); ctx.moveTo(-L * 0.5, 0); ctx.lineTo(L * 0.42, 0); ctx.quadraticCurveTo(L * 0.5, -L * 0.05, L * 0.5, -L * 0.32); ctx.lineTo(-L * 0.5, -L * 0.32); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HANDLE; rr({ x: -L * 0.5 - L * 0.42, y: -L * 0.27, w: L * 0.46, h: L * 0.14 }, L * 0.05); ctx.fill();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFFFFF'; fillR({ x: -L * 0.4, y: -L * 0.12, w: L * 0.7, h: L * 0.04 }, '#FFFFFF', 6); ctx.restore(); });
    ctx.restore();
  }
  // 眼睛：杏仁形，cx/cy 中心，w 宽
  function eye(cx, cy, w, o = {}) {
    const h = w * 0.42 * (o.squint ?? 1);
    ctx.save();
    ctx.fillStyle = SKIN; ell(cx, cy, w * 0.7, w * 0.5);
    ctx.beginPath(); ctx.moveTo(cx - w / 2, cy); ctx.quadraticCurveTo(cx, cy - h * 1.3, cx + w / 2, cy); ctx.quadraticCurveTo(cx, cy + h * 1.1, cx - w / 2, cy); ctx.closePath();
    ctx.fillStyle = '#FFFFFF'; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = o.red ? '#F7C6C6' : '#FFFFFF'; ctx.fillRect(cx - w / 2, cy - h * 1.3, w, h * 2.5);
    ctx.fillStyle = IRIS; ell(cx + (o.lx || 0) * w * 0.12, cy, w * 0.19, w * 0.19);
    ctx.fillStyle = COL.ink; ell(cx + (o.lx || 0) * w * 0.12, cy, w * 0.09, w * 0.09);
    noArt(() => { ctx.fillStyle = '#FFFFFF'; ell(cx + (o.lx || 0) * w * 0.12 + w * 0.05, cy - w * 0.06, w * 0.035, w * 0.035); });
    ctx.restore();
    noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = w * 0.025; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - w / 2, cy); ctx.quadraticCurveTo(cx, cy - h * 1.3, cx + w / 2, cy); ctx.stroke();
      for (let i = 0; i < 5; i++) { const f = 0.2 + i * 0.15, px = cx - w / 2 + w * f, py = cy - h * 1.3 * 2 * f * (1 - f) * 1.0 - 4; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - w * 0.02, py - w * 0.06); ctx.stroke(); } });
    ctx.restore();
  }
  function drop(x, y, s, col = TEAR) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x, y - s * 1.4); ctx.quadraticCurveTo(x + s, y - s * 0.2, x + s * 0.9, y + s * 0.3); ctx.arc(x, y + s * 0.3, s * 0.9, 0, Math.PI); ctx.quadraticCurveTo(x - s, y - s * 0.2, x, y - s * 1.4); ctx.fill(); }
  // 上升的几缕气线（半透明，不上蜡）
  function fumes(x, y, w, hgt, a, t) {
    noArt(() => { ctx.save(); ctx.strokeStyle = WISP; ctx.lineWidth = 16; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) { const f = (t * 0.5 + i / 4) % 1, xx = x + (i - 1.5) * w / 4; ctx.globalAlpha = a * 0.55 * Math.sin(f * Math.PI); ctx.beginPath();
        for (let k = 0; k <= 12; k++) { const yy = y - f * hgt - k * 14; ctx.lineTo(xx + Math.sin(k * 0.7 + t * 3 + i) * 16, yy); } ctx.stroke(); }
      ctx.restore(); });
  }
  // 油烟机
  function hood(cx, y, w, on, t) {
    ctx.fillStyle = HOOD; ctx.beginPath(); ctx.moveTo(cx - w * 0.18, y - 120); ctx.lineTo(cx + w * 0.18, y - 120); ctx.lineTo(cx + w * 0.18, y - 60); ctx.lineTo(cx + w / 2, y + 40); ctx.lineTo(cx - w / 2, y + 40); ctx.lineTo(cx - w * 0.18, y - 60); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9AA4B2'; fillR({ x: cx - w / 2, y: y + 30, w, h: 34 }, '#9AA4B2', 10);
    if (on > 0.05) noArt(() => { ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const f = (t * 1.2 + i / 5) % 1, xx = cx + (i - 2) * w * 0.17; ctx.globalAlpha = on * 0.55 * (1 - f); ctx.beginPath(); ctx.moveTo(xx * 1, y + 260 - f * 200); ctx.lineTo(xx, y + 200 - f * 200); ctx.stroke(); }
      ctx.restore(); });
  }

  // ======================================================================================= moment：第一视角的案板
  // 开场（'open'）：半个洋葱在案板上，一只手扶着，刀切了两下；第二刀落下，小呛从切口冒出来，带着坏笑往上飘，冲着你的脸来。
  // 结尾（'close'）：同一个画面，上面多了一台开着的油烟机，小呛晕乎乎地被往上抽走。
  HERO.moment = S => {
    S_t = S.t;
    const close = S.moment === 'close', u = S.u;
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, WALL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    noArt(() => { ctx.strokeStyle = TILE; ctx.lineWidth = 6; for (let y = 160; y < 720; y += 140) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } for (let x = 0; x < W; x += 180) { ctx.beginPath(); ctx.moveTo(x, 160); ctx.lineTo(x, 720); ctx.stroke(); } });
    // 台面和案板
    fillR({ x: -20, y: 700, w: W + 40, h: 700 }, '#F1E4CC', 0);
    fillR({ x: 40, y: 760, w: 1000, h: 640 }, BOARD, 40);
    noArt(() => { ctx.strokeStyle = BOARD2; ctx.lineWidth = 5; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(90, 820 + i * 95); ctx.quadraticCurveTo(540, 800 + i * 95 + 20, 990, 820 + i * 95); ctx.stroke(); } });
    if (close) hood(CX, 300, 860, 1, S.t);
    // 刀：开场 0.35 秒、1.05 秒各切一下
    const chop = tt => { const k = clamp((u - tt) / 0.22); return k < 1 ? Math.sin(k * Math.PI) : 0; };
    const nCut = close ? 3 : (u > 0.45 ? 1 : 0) + (u > 1.15 ? 1 : 0);
    const R = 330, ox = CX - 40, oy = 960;
    onionHalf(ox, oy, R, { cuts: nCut });
    // 扶着洋葱的手（从左下伸进来）
    ctx.save(); ctx.translate(ox - R * 0.95, oy + 330); ctx.rotate(0.55);
    fit({ x: -130, y: -300, w: 260, h: 420 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE, skin: SKIN }), 'bottom');
    ctx.restore();
    fillR({ x: -60, y: 1240, w: 300, h: 200 }, SLEEVE, 30);
    const down = close ? 0.6 : Math.max(chop(0.25), chop(0.95));
    knife(ox + R * 0.5, lerp(oy - R * 1.05, oy - R * 0.25, down), 520, -0.08);
    // 小呛出生、往上飘
    if (!close) {
      const born = clamp((u - 1.2) / 0.45), rise = E.io(clamp((u - 1.45) / 1.6));
      fumes(ox + R * 0.2, oy - R * 0.3, 320, 420, clamp((u - 0.5) / 0.4) * 1.6, S.t);
      if (born > 0.01) { const wx = ox + R * 0.15 + rise * 60, wy = lerp(oy - R * 0.45, 430, rise) + Math.sin(S.t * 4) * 10;
        popAt(wx, wy, born, () => wisp(wx, wy, 150, rise > 0.3 ? 'smug' : 'joy', { look: [0, -0.4] })); }
      noArt(() => { for (let i = 0; i < 3; i++) { const k = chop(0.25 + (i ? 0.7 : 0)); if (k > 0.1) { ctx.globalAlpha = k * 0.8; drop(ox + R * 0.5 + 60 + i * 50, oy - R * 0.4 - k * 90 * (i + 1), 16, '#E9F5FB'); } } ctx.globalAlpha = 1; });
    } else {
      const f = (S.u * 0.35) % 1;
      fumes(ox + R * 0.2, oy - R * 0.3, 320, 300, 0.5, S.t);
      wisp(CX + 60 + Math.sin(S.t * 5) * 30, lerp(760, 420, E.io(clamp(S.u / 2.5))), 120, 'dizzy', { rot: S.t * 2 });
    }
    ctx.restore();
  };

  // ======================================================================================= born：一刀下去
  // 0 我叫催泪因子，原料和酶分住两个小房间（先放实拍的细胞，再换成画的）  1 像一根没掰的荧光棒  2 一刀下去，壁破了，一碰头我就出生了，半分钟最多  3 不靠溅，靠飘，飘到你眼前（揭晓）
  HERO.born = S => {
    S_t = S.t;
    const t = S.t, d0 = S.cues[0].dur;
    const photoOut = clamp((t - S.beat(0) - d0 * 0.55) / 0.5);            // 实拍停在 c0 前半
    const c1 = E.io(S.B(1, 0.5)), cut = clamp((t - S.beat(2)) / 0.7), burst = clamp((t - S.beat(2) - 0.6) / 0.6);
    const bornK = S.W(2, '出生', 0.4), c3 = E.io(S.B(3, 0.6));
    // ---------- 上：细胞（实拍 → 画的） ----------
    const cell = { x: 110, y: 290, w: 860, h: 560 };
    fade(1 - c3, () => {
      fade(1 - photoOut, () => {
        const zr = 1 + 0.08 * clamp((t - S.beat(0)) / 3);
        ctx.save(); rr({ x: 70, y: 260, w: 940, h: 620 }, 30); ctx.clip();
        img('cells', { x: 70 - 470 * (zr - 1), y: 260 - 310 * (zr - 1), w: 940 * zr, h: 620 * zr }, { fit: 'cover' });
        ctx.restore();
        chip('实拍 · 显微镜下的洋葱细胞', CX, 940, COL.panel, 1, 40, COL.ink);
        credit('cells', 1000, 900, { size: 20 });
      });
      fade(photoOut, () => {
        // 细胞壁
        ctx.fillStyle = '#E7F3C7'; rr(cell, 60); ctx.fill();
        noArt(() => { ctx.save(); ctx.strokeStyle = '#9CC46A'; ctx.lineWidth = 14; rr(cell, 60); ctx.stroke(); ctx.restore(); });
        // 液泡（一个大囊）：破了以后缩小、碎开
        const sx = 700, sy = 570, srx = 220 * (1 - 0.35 * burst), sry = 200 * (1 - 0.35 * burst);
        if (burst < 1) { ctx.save(); ctx.globalAlpha *= 1 - burst * 0.7; ctx.fillStyle = SAC; ell(sx, sy, srx, sry); ctx.restore(); }
        if (burst > 0 && burst < 1) noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.globalAlpha = 1 - burst; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(sx + Math.cos(a) * 160, sy + Math.sin(a) * 150); ctx.lineTo(sx + Math.cos(a) * (220 + burst * 120), sy + Math.sin(a) * (200 + burst * 110)); ctx.stroke(); } ctx.globalAlpha = 1; });
        // 酶（粉色小剪刀口）和原料（黄豆豆）：碰头前各在各的房间，碰头后往中间跑
        const mixK = E.io(burst);
        for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + 0.5, x0 = sx + Math.cos(a) * 110, y0 = sy + Math.sin(a) * 95, x1 = 470 + Math.cos(a) * 70, y1 = 570 + Math.sin(a) * 60;
          const x = lerp(x0, x1, mixK), y = lerp(y0, y1, mixK) + Math.sin(t * 3 + i) * 6;
          ctx.fillStyle = ENZ; ctx.beginPath(); ctx.moveTo(x, y); ctx.arc(x, y, 34, 0.5 + Math.sin(t * 8 + i) * 0.25, Math.PI * 2 - 0.5 - Math.sin(t * 8 + i) * 0.25); ctx.closePath(); ctx.fill(); }
        for (let i = 0; i < 6; i++) { const x0 = 200 + (i % 2) * 110, y0 = 400 + Math.floor(i / 2) * 140, a = i * 1.05, x1 = 470 + Math.cos(a) * 130, y1 = 570 + Math.sin(a) * 110;
          ctx.fillStyle = RAW; ell(lerp(x0, x1, mixK), lerp(y0, y1, mixK) + Math.sin(t * 2.6 + i) * 6, 30, 30); }
        // 标签
        if (bornK < 0.5) {
          popAt(255, 330, S.W(0, '原料', 0.3) * (1 - burst), () => chip('原料', 255, 330, RAW, 1, 42, COL.ink));
          popAt(sx, 330, S.W(0, '酶', 0.3) * (1 - burst), () => chip('酶 · 关在液泡里', sx, 330, ENZ, 1, 40, COL.ink));
        }
        // 刀切下来
        if (cut > 0 && cut < 1.6) { const ky = lerp(120, 900, E.in(Math.min(cut, 1))); fade(1 - clamp((t - S.beat(2) - 1.0) / 0.4), () => knife(CX + 40, ky, 560, -0.12)); }
        // 小呛出生
        if (bornK > 0.01) popAt(470, 570, bornK, () => { wisp(470, 560, 120, 'joy', { look: [0.3, -0.4] }); });
        if (!S.cover) bubble('我*出生*啦', 470, 420, { k: E.out(bornK) * (1 - S.B(3, 0.3)), side: 1, size: 44 });
      });
    });
    // ---------- 下：荧光棒 ----------
    const stickY = 1120;
    fade((1 - c3) * 1, () => {
      const snap = E.out(clamp((t - S.beat(2) - 0.5) / 0.5)), glow = snap * (0.75 + 0.25 * Math.sin(t * 6));
      fade(0.85 + 0.15 * c1, () => {
        for (const sg of [-1, 1]) { ctx.save(); ctx.translate(CX + sg * 10 * snap, stickY); ctx.rotate(sg * 0.22 * snap);
          ctx.fillStyle = glow > 0.1 ? mix('#E9F7D0', '#9BF05A', glow) : '#E9F7D0'; rr({ x: sg < 0 ? -400 : 0, y: -48, w: 400, h: 96 }, 48); ctx.fill();
          ctx.restore(); }
        if (snap < 0.5) { ctx.fillStyle = SAC; rr({ x: CX - 260, y: stickY - 22, w: 520, h: 44 }, 22); ctx.fill(); }
        popAt(CX, stickY - 120, S.W(1, '荧光棒', 0.35), () => chip(snap > 0.5 ? '掰断 · 一混就亮' : '没掰的荧光棒', CX, stickY - 120, snap > 0.5 ? COL.accent : COL.panel, 1, 44, snap > 0.5 ? COL.on : COL.ink));
        popAt(CX + 260, stickY + 110, S.W(1, '薄壁', 0.35) * (1 - snap), () => chip('隔着薄壁', CX + 260, stickY + 110, COL.panel, 1, 36, COL.ink));
      });
      popAt(260, stickY + 120, S.W(2, '半分钟', 0.35), () => chip('约半分钟 · 最多', 260, stickY + 120, COL.hot, 1, 40));
    });
    // ---------- 3：不靠溅，靠飘 ----------
    fade(c3, () => {
      eye(CX, 430, 620, { lx: 0.4 });
      onionHalf(CX - 40, 1080, 230, { cuts: 3 });
      fumes(CX - 20, 980, 260, 380, 1, t);
      const rise = E.io(clamp((t - S.beat(3)) / 2.4)), wy = lerp(950, 690, rise);
      wisp(CX + 80, wy, 110, rise > 0.6 ? 'smug' : 'happy', { look: [0, -0.6] });
      // 溅？打个叉
      popAt(230, 900, S.W(3, '溅', 0.3), () => { noArt(() => { drop(230, 880, 34, TEAR); ctx.strokeStyle = RED; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(180, 830); ctx.lineTo(280, 940); ctx.moveTo(280, 830); ctx.lineTo(180, 940); ctx.stroke(); }); chip('不靠溅', 230, 1010, COL.panel, 1, 38, RED); });
      popAt(860, 900, S.W(3, '靠飘', 0.3), () => chip('靠飘', 860, 900, COL.accent, 1, 56));
      popAt(CX, 270, S.W(3, '眼前', 0.3), () => chip('到你眼前', CX, 270, COL.ink, 1, 40, COL.bg));
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= eye：眼睛反击
  // 0 神经一碰到我就喊疼，大脑下令开闸放水  1 眼泪是派来冲走我的，命苦  2 刀磨快：钝刀溅的汁水珠更多更快（转给）  3 开着油烟机，我被抽走
  HERO.eye = S => {
    S_t = S.t;
    const t = S.t, c1 = E.io(S.B(1, 0.5)), c2 = E.io(S.B(2, 0.5)), c3 = E.io(S.B(3, 0.5));
    // ---- 0–1：大眼睛
    fade(1 - c2, () => {
      const pain = S.W(0, '喊疼', 0.3), water = S.W(0, '放水', 0.4);
      const ex = CX, ey = 560;
      eye(ex, ey, 760, { squint: 1 - 0.35 * pain, red: pain > 0.5, lx: -0.2 });
      // 泪腺在外眼角上方，眼泪顺着流下来
      if (water > 0.01) noArt(() => { for (let i = 0; i < 7; i++) { const f = ((t - S.beat(0)) * 0.9 + i / 7) % 1; ctx.globalAlpha = water; drop(ex + 300 - f * 40 + (i % 2) * 30, ey + 40 + f * 640, 24); } ctx.globalAlpha = 1; });
      // 神经：从眼球表面到大脑的一道闪
      popAt(220, 330, pain, () => { noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); for (let i = 0; i < 7; i++) ctx.lineTo(380 - i * 30, 520 - i * 30 + (i % 2 ? -18 : 18)); ctx.stroke(); }); chip('喊疼！', 210, 300, RED, 1, 48, '#FFFFFF'); });
      popAt(ex + 300, 300, water, () => chip('开闸放水', ex + 300, 300, TEAR, 1, 46, COL.ink));
      // 大脑：神经把“疼”传过去，它下令泪腺放水
      fade(clamp(pain * 2) * (1 - c1), () => {
        const bx = 300, by = 1110, sig = S.W(0, '大脑', 0.4);
        ctx.fillStyle = '#F7A8B8'; ell(bx, by, 170, 120); ell(bx - 70, by - 40, 90, 80); ell(bx + 70, by - 40, 90, 80);
        noArt(() => { ctx.strokeStyle = '#D9708A'; ctx.lineWidth = 8; ctx.lineCap = 'round'; for (const [x0, y0] of [[-90, -10], [10, -60], [60, 20], [-20, 50]]) { ctx.beginPath(); ctx.arc(bx + x0, by + y0, 34, 0.3, 2.6); ctx.stroke(); } });
        noArt(() => { ctx.save(); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 60; arrow(380, 520, bx - 20, by - 130, RED, 9, pain, 24); if (sig > 0.05) arrow(bx + 170, by - 40, ex + 290, ey + 120, TEAR, 11, sig, 28); ctx.restore(); });
        popAt(bx, by + 160, pain, () => chip('大脑', bx, by + 160, COL.panel, 1, 40, COL.ink));
        popAt(bx + 420, by + 40, sig, () => chip('下令：流泪！', bx + 420, by + 40, TEAR, 1, 44, COL.ink));
      });
      // 小呛：先贴着眼睛得意，眼泪来了就被冲下去
      const wash = E.io(clamp((t - S.beat(1) - 0.2) / 1.6));
      const wx = lerp(ex - 60, ex + 160, wash), wy = lerp(ey - 20, 1150, wash) + Math.sin(t * 4) * 8;
      wisp(wx, wy, 110, wash > 0.2 ? 'dizzy' : pain > 0.5 ? 'scared' : 'smug', { rot: wash * 1.5 });
      if (wash > 0.05 && !S.cover) noArt(() => { ctx.globalAlpha = 0.85; for (let i = 0; i < 5; i++) drop(wx - 120 + i * 60, wy - 120 - (i % 2) * 40, 20); ctx.globalAlpha = 1; });
      popAt(300, 1150, S.W(1, '冲走', 0.35), () => chip('眼泪 · 来冲走我的', 300, 1150, COL.accent, 1, 44));
      if (!S.cover) bubble('命苦…', wx + 40, wy - 130, { k: E.out(S.W(1, '命苦', 0.3)) * (1 - S.B(2, 0.3)), side: -1, size: 46 });
    });
    // ---- 2：钝刀 vs 快刀
    fade(c2 * (1 - c3), () => {
      const row = (y, sharp, label, k) => {
        onionHalf(CX + 40, y + 60, 190, { cuts: 2 });
        const kd = Math.sin(((t * 0.8) % 1) * Math.PI);
        knife(CX + 120, lerp(y - 120, y - 10, kd), 420, -0.1);
        if (!sharp) noArt(() => { ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(CX - 90, y - 10 + (kd - 1) * 110); ctx.lineTo(CX + 330, y - 10 + (kd - 1) * 110); ctx.stroke(); ctx.restore(); });
        const n = sharp ? 3 : 12;
        noArt(() => { for (let i = 0; i < n; i++) { const f = ((t * (sharp ? 0.8 : 1.6)) + h1(i + (sharp ? 50 : 0))) % 1, a = -Math.PI / 2 + (h1(i * 7 + 3) - 0.5) * 2.2, sp = (sharp ? 120 : 260) * (0.6 + h1(i * 3)); ctx.globalAlpha = k * (1 - f); drop(CX + 120 + Math.cos(a) * sp * f, y - 10 + Math.sin(a) * sp * f, sharp ? 12 : 16, TEAR); } ctx.globalAlpha = 1; });
        popAt(220, y - 40, k, () => chip(label, 220, y - 40, sharp ? OKC : RED, 1, 54, '#FFFFFF'));
      };
      row(520, false, '钝刀', S.W(2, '钝刀', 0.35));
      row(1020, true, '快刀', S.W(2, '磨快', 0.35));
      popAt(220, 650, S.W(2, '更多', 0.35), () => chip('溅得多', 220, 650, COL.panel, 1, 38, RED));
      popAt(220, 1150, S.W(2, '更快', 0.35), () => chip('溅得少', 220, 1150, COL.panel, 1, 38, OKC));
      const wy = 800 + Math.sin(t * 3) * 10;
      wisp(880, wy, 90, S.W(2, '磨快', 0.35) > 0.5 ? 'scared' : 'smug', { look: [-0.5, 0.4] });
    });
    // ---- 3：油烟机
    fade(c3, () => {
      hood(CX, 420, 900, 1, t);
      onionHalf(CX - 60, 1110, 220, { cuts: 4 });
      fumes(CX - 40, 1000, 260, 300, 0.8, t);
      const up = E.io(clamp((t - S.beat(3) - 0.3) / 2.2)), wy = lerp(950, 520, up), wx = CX + 60 + Math.sin(t * 6) * 30 * up;
      wisp(wx, wy, 110 * (1 - 0.4 * up), up > 0.3 ? 'dizzy' : 'surprised', { rot: up * t * 2 });
      popAt(250, 640, S.W(3, '油烟机', 0.35), () => chip('开着油烟机', 250, 640, COL.accent, 1, 50));
      popAt(810, 760, S.W(3, '抽走', 0.35), () => chip('被抽走了', 810, 760, COL.panel, 1, 44, COL.ink));
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：被切开的半个洋葱，切面上一张坏笑的脸，冒着紫色的气，旁边一把刀。
  HERO.cover = S => {
    S_t = 0.3;
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.52, k = Math.min(b.w / 1000, b.h / 1000);
    posterBg('#B8F0D8', '#139A73', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (!S.layout) knife(260, -210, 520, -0.5);
    if (S.layout) { ctx.translate(40, -150); ctx.scale(0.8, 0.8); }
    onionHalf(0, 60, 400, { cuts: S.layout ? 0 : 2 });
    face(0, 90, 210, 'smug', { seed: 2, look: [0.4, -0.3] });
    if (!S.layout) fumes(-60, -260, 380, 300, 0.9, 0.6);
    ctx.restore();
  };
})();
