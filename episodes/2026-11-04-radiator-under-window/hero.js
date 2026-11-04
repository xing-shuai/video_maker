'use strict';
// 暖气片为啥都装在窗户底下 —— 竖屏（1080×1920）。内容画在 SAFE 里：x 70..1010，y 240..1320。
// 三个主场景共用同一间"窗边小屋"：上面一扇窗，窗下一片暖气片，下面是地板。
// coldwindow：冷空气顺着玻璃往下沉、铺在脚边；warmcurtain：暖气片接住下沉的冷气、升起热空气幕、带动全屋环流；
// blocked：窗户够好时内墙也行 + 沙发捂死等于白烧。moment：傍晚窗边摸还冰着的暖气片。cover：封面主体。
(() => {
  const CX = W / 2, COLD = () => COL.blue, WARM = () => COL.hot, SUN = () => COL.sun;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const INK = () => COL.ink;

  // ---------- 房间的几何 ----------
  const RM = {
    wx0: 200, wx1: 880, wy0: 300, wy1: 790,        // 窗框
    sillY: 790, sillH: 34,                        // 窗台
    rx0: 300, rx1: 790, ry0: 872, ry1: 1044,      // 暖气片
    floorY: 1120,                                 // 地板线
    px: 905,                                      // 人站的位置（x）
  };
  const WIN = { wx0: RM.wx0 + 16, wx1: RM.wx1 - 16, wy0: RM.wy0 + 16, wy1: RM.wy1 - 16, mid: 540 };

  // 折线路径：返回取点函数和总长度
  function mkPath(pts) {
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1];
    const at = u => {
      const d = clamp(u, 0, 1) * tot;
      let i = 1; while (i < L.length - 1 && L[i] < d) i++;
      const f = (d - L[i - 1]) / Math.max(1e-6, L[i] - L[i - 1]);
      return [lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)];
    };
    at.L = L; at.tot = tot;
    return at;
  }
  // 沿路径的一群粒子：u = (t*speed + phase) % 1，col(u) 由调用方给
  function flowDots(S, path, n, speed, o = {}) {
    for (let i = 0; i < n; i++) {
      const ph = h1(i * 7.31 + (o.seed || 0)), u = (S.t * speed + ph) % 1;
      const [x, y] = path(u), a = Math.sin(Math.PI * clamp(u / 0.06) * clamp((1 - u) / 0.08));
      ctx.globalAlpha = (o.alpha ?? 1) * clamp(a) * (0.5 + h1(i * 3.7) * 0.5);
      ctx.fillStyle = o.col ? o.col(u, i) : COLD();
      ell(x + Math.sin(S.t * 3 + i * 2.1) * 2.5, y, o.r || 7, o.r || 7);
    }
    ctx.globalAlpha = 1;
  }
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 34, weight: 800, bg: c, color: COL.bg, align: 'center', h: 60, rad: 12, ...o }); ctx.restore(); };
  // 波纹箭头（辐射）：p 是画出的比例
  function ray(x1, y1, x2, y2, p, t, color, a = 1, amp = 8, head = true) {
    if (p <= 0.02 || a <= 0.01) return;
    const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy), ux = dx / len, uy = dy / len, L = len * clamp(p), n = Math.max(2, Math.floor(L / 4));
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const d = i * L / n, taper = clamp(Math.min(d / 16, (L - d) / 16)), s = Math.sin(d / 30 * 6.283 - t * 8) * amp * taper;
      const x = x1 + ux * d - uy * s, y = y1 + uy * d + ux * s; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    if (head) { ctx.translate(x1 + ux * L, y1 + uy * L); ctx.rotate(Math.atan2(uy, ux)); tri(9, 0, -7, -9, -7, 9); }
    ctx.restore();
  }

  // ---------- 窗户 ----------
  // o: cold 玻璃有多冷 0..1, dbl 双层玻璃 0..1, snow 窗外飘雪 0..1, frame 窗框出现进度
  function windowFrame(S, o = {}) {
    const cold = o.cold ?? 0, kf = o.frame ?? 1;
    ctx.save(); ctx.globalAlpha *= kf;
    const r = { x: RM.wx0, y: RM.wy0, w: RM.wx1 - RM.wx0, h: RM.wy1 - RM.wy0 };
    // 窗外：傍晚的天 + 飘雪
    fillR({ x: WIN.wx0, y: WIN.wy0, w: WIN.wx1 - WIN.wx0, h: WIN.wy1 - WIN.wy0 }, mix(COL.panel, COL.blue, 0.16 + cold * 0.14), 6);
    ctx.save(); ctx.beginPath(); ctx.rect(WIN.wx0, WIN.wy0, WIN.wx1 - WIN.wx0, WIN.wy1 - WIN.wy0); ctx.clip();
    const snowA = (o.snow ?? 0);
    if (snowA > 0) {
      ctx.strokeStyle = rgba(COLD(), 0.55); ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let i = 0; i < 26; i++) {
        const sx = WIN.wx0 + h1(i * 3.3) * (WIN.wx1 - WIN.wx0), sp = 0.05 + h1(i * 5.9) * 0.05;
        const sy = WIN.wy0 + ((S.t * sp + h1(i * 9.2)) % 1) * (WIN.wy1 - WIN.wy0);
        ctx.globalAlpha = snowA * (0.3 + h1(i) * 0.5);
        line(sx, sy, sx - 4, sy + 12, COLD(), 3);
      }
      ctx.globalAlpha = 1;
    }
    // 玻璃上的冷：四角一点霜花笔触
    if (cold > 0.02) {
      ctx.strokeStyle = rgba(COLD(), 0.75 * cold); ctx.lineWidth = 2.5; ctx.lineCap = 'round';
      for (const [cx, cy, dx, dy] of [[WIN.wx0, WIN.wy0, 1, 1], [WIN.wx1, WIN.wy0, -1, 1], [WIN.wx0, WIN.wy1, 1, -1], [WIN.wx1, WIN.wy1, -1, -1]]) {
        for (let i = 0; i < 5; i++) {
          const a = h1(cx + cy + i * 7) * 1.2, l = 26 + h1(i * 3) * 40 * cold;
          line(cx + dx * 8, cy + dy * 8, cx + dx * (8 + Math.cos(a) * l), cy + dy * (8 + Math.sin(a) * l), COLD(), 2.5);
        }
      }
      ctx.globalAlpha = cold * 0.12; fillR({ x: WIN.wx0, y: WIN.wy0, w: WIN.wx1 - WIN.wx0, h: WIN.wy1 - WIN.wy0 }, COLD(), 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // 框和棂
    strokeR(r, INK(), 8, 6);
    line(WIN.mid, WIN.wy0, WIN.mid, WIN.wy1, INK(), 6);
    line(WIN.wx0, (WIN.wy0 + WIN.wy1) / 2, WIN.wx1, (WIN.wy0 + WIN.wy1) / 2, INK(), 5);
    // 双层玻璃：右边那扇内侧加一道
    if ((o.dbl ?? 0) > 0) { ctx.globalAlpha *= o.dbl; line(WIN.mid + 14, WIN.wy0, WIN.mid + 14, WIN.wy1, COLD(), 3); ctx.globalAlpha /= Math.max(0.01, o.dbl); }
    // 窗台
    fillR({ x: RM.wx0 - 16, y: RM.sillY, w: RM.wx1 - RM.wx0 + 32, h: RM.sillH }, COL.panel, 6);
    strokeR({ x: RM.wx0 - 16, y: RM.sillY, w: RM.wx1 - RM.wx0 + 32, h: RM.sillH }, INK(), 5, 6);
    ctx.restore();
  }

  // ---------- 暖气片（正面） ----------
  // o: heat 热不热 0..1, ghost 虚线轮廓 0..1, k 出现进度
  function radiator(S, x0, y0, x1, y1, o = {}) {
    const k = o.k ?? 1; if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= k; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const w = x1 - x0, h = y1 - y0, heat = o.heat ?? 0;
    if ((o.ghost ?? 0) > 0) {
      const ga = o.ghost;
      ctx.setLineDash([10, 10]); ctx.strokeStyle = rgba(INK(), 0.7 * ga); ctx.lineWidth = 5;
      strokeR({ x: x0, y: y0, w, h }, rgba(INK(), 0.7 * ga), 5, 18);
      for (let i = 1; i < 5; i++) line(x0 + w * i / 5, y0 + 12, x0 + w * i / 5, y1 - 12, rgba(INK(), 0.5 * ga), 4);
      for (const fx of [x0 + w * 0.22, x0 + w * 0.78]) line(fx, y1, fx, y1 + 20, rgba(INK(), 0.6 * ga), 5);
      ctx.setLineDash([]);
      ctx.restore(); return;
    }
    const body = { x: x0, y: y0, w, h };
    // 进出水管
    line(x0 + 34, y1, x0 + 34, RM.floorY, INK(), 7);
    fillR(body, mix(COL.panel, COL.hot, heat * 0.22), 20);
    strokeR(body, mix(INK(), COL.hot, heat), 7, 20);
    // 竖向散热片沟槽
    const nF = 11;
    for (let i = 1; i < nF; i++) {
      const fx = x0 + w * i / nF;
      line(fx, y0 + 16, fx, y1 - 16, mix(COL.faint, COL.hot, heat * 0.9), 4);
    }
    // 顶部出风格栅
    for (let i = 0; i < nF - 1; i++) line(x0 + w * (i + 0.5) / nF, y0 + 4, x0 + w * (i + 0.5) / nF, y0 + 12, mix(COL.faint, COL.hot, heat), 3);
    // 右侧温控旋钮
    const kx = x1 + 10, ky = y0 + 44;
    ctx.fillStyle = COL.panel; ell(kx, ky, 22, 22); ctx.strokeStyle = mix(INK(), COL.hot, heat); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(kx, ky, 22, 0, 7); ctx.stroke();
    line(kx + 12, ky - 12, kx + 18, ky - 20, COL.hot, 4, heat);
    // 两只脚
    for (const fx of [x0 + 70, x1 - 70]) { line(fx, y1, fx, y1 + 24, INK(), 6); line(fx - 14, y1 + 24, fx + 14, y1 + 24, INK(), 5); }
    // 热的时候顶上一片暖光
    if (heat > 0.02) {
      const g = ctx.createLinearGradient(0, y0 - 130, 0, y0);
      g.addColorStop(0, rgba(WARM(), 0)); g.addColorStop(1, rgba(WARM(), 0.16 * heat));
      ctx.fillStyle = g; ctx.fillRect(x0 - 60, y0 - 130, w + 120, 130);
    }
    ctx.restore();
  }

  // ---------- 地板和墙脚 ----------
  function floorLine(a = 1) {
    ctx.save(); ctx.globalAlpha *= a;
    line(SAFE.x - 10, RM.floorY, SAFE.x + SAFE.w + 10, RM.floorY, INK(), 6);
    ctx.globalAlpha *= 0.16; fillR({ x: SAFE.x - 10, y: RM.floorY + 4, w: SAFE.w + 20, h: 220 }, COL.panel, 0);
    ctx.restore();
  }
  // 脚边的冷空气层：贴地一条蓝色，厚度 thick
  function coldPool(S, thick, a) {
    if (a <= 0.02) return;
    ctx.save(); ctx.globalAlpha *= a;
    const top = RM.floorY - thick;
    for (let i = 0; i < 30; i++) {
      const x = SAFE.x + 20 + h1(i * 4.3) * (SAFE.w - 40), wob = Math.sin(S.t * 2 + i) * 4;
      ctx.fillStyle = rgba(COLD(), 0.25 + h1(i * 1.9) * 0.3);
      ell(x, top + h1(i * 8.8) * thick + wob, 16 + h1(i) * 14, 7 + h1(i * 2.2) * 5);
    }
    ctx.restore();
  }

  // ---------- 站着的人（侧脸朝窗） ----------
  // o: feetCold 脚被冷气浸到 0..1, s 缩放
  function person(S, x, feetY, o = {}) {
    const s = o.s || 1.55, fc = o.feetCold ?? 0, a = o.a ?? 1;
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = INK(); ctx.fillStyle = COL.panel; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const headY = feetY - 305 * s;
    ctx.lineWidth = 7;
    ell(x - 8 * s, headY, 21 * s, 23 * s);                                    // 头
    ctx.beginPath(); ctx.arc(x - 8 * s, headY, 21 * s, 0, 7); ctx.stroke();
    // 躯干：一件厚外套，从上到下略收的圆角块
    const ty = headY + 24 * s, bw = 30 * s, bh = 118 * s;
    fillR({ x: x - bw / 2 - 6 * s, y: ty, w: bw + 12 * s, h: bh }, COL.panel, 22 * s);
    strokeR({ x: x - bw / 2 - 6 * s, y: ty, w: bw + 12 * s, h: bh }, INK(), 7, 22 * s);
    line(x - bw / 2 - 6 * s, ty + bh * 0.55, x - bw / 2 - 20 * s, ty + bh * 0.9, INK(), 7);  // 垂着的手臂
    // 腿和拖鞋
    const hipY = ty + bh;
    for (const [dx, sw] of [[-9 * s, -1], [9 * s, 1]]) {
      line(x + dx, hipY - 6, x + dx + sw * 3 * s, feetY - 18 * s, INK(), 8);
      const sock = mix(INK(), COLD(), fc);
      ctx.fillStyle = COL.panel; ell(x + dx + sw * 6 * s, feetY - 10 * s, 17 * s, 9 * s);
      ctx.strokeStyle = sock; ctx.lineWidth = 6; ctx.beginPath(); ctx.ellipse(x + dx + sw * 6 * s, feetY - 10 * s, 17 * s, 9 * s, 0, 0, 7); ctx.stroke();
    }
    // 脚冷：拖鞋周围打几个哆嗦的小短线
    if (fc > 0.1) {
      ctx.strokeStyle = rgba(COLD(), 0.8 * fc); ctx.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        const fx = x - 30 * s + i * 13 * s, fy = feetY - 30 * s + Math.sin(S.t * 14 + i * 2) * 4;
        line(fx, fy, fx + 6, fy - 8, COLD(), 3);
      }
    }
    ctx.restore();
  }

  // ---------- 底排状态小条：窗面 / 脚边 / 全屋温差 ----------
  const CHIPY = 1210;
  function chips(S, states) {
    const items = [['玻璃', states.glass], ['脚边', states.feet], ['全屋温差', states.diff]];
    ctx.save(); ctx.globalAlpha *= states.a ?? 1;
    const cw = 300, gap = 18, x0 = CX - (cw * 3 + gap * 2) / 2;
    items.forEach(([label, v], i) => {
      const x = x0 + i * (cw + gap), r = { x, y: CHIPY, w: cw, h: 84 };
      card(r, { lw: 3 });
      txt(label, r.x + 22, r.y + 24, { size: 30, weight: 700, color: COL.dim });
      // 小温度计条：冷蓝 ←→ 暖橙
      const bx0 = r.x + 22, bw = r.w - 44, by = r.y + 56;
      line(bx0, by, bx0 + bw, by, COL.faint, 8);
      const warm = label === '全屋温差' ? COLD() : mix(COLD(), COL.hot, v);
      line(bx0, by, bx0 + bw * clamp(v), by, warm, 8);
      ctx.fillStyle = COL.bg; ell(bx0 + bw * clamp(v), by, 10, 10); ctx.fillStyle = warm; ell(bx0 + bw * clamp(v), by, 6, 6);
    });
    ctx.restore();
  }

  // ---------- 整间屋子（各场景共用） ----------
  function room(S, o = {}) {
    floorLine();
    windowFrame(S, { cold: o.cold, dbl: o.dbl, snow: o.snow, frame: o.frame });
    radiator(S, RM.rx0, RM.ry0, RM.rx1, RM.ry1, { heat: o.heat, k: o.rk ?? 1 });
  }

  // =====================================================================================
  // moment：来暖气前最难熬的傍晚——窗边、飘雪、毯子、伸手摸还冰着的暖气片
  // =====================================================================================
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const heat = close ? 1 : 0;                                    // 结尾那次：暖气是热的
    room(S, { cold: 1 - heat * 0.85, snow: 1, heat: heat * 0.85 });
    if (!close) coldPool(S, 46, 0.5 + 0.3 * Math.sin(S.t * 1.4));    // 开场：脚边已经一层冷
    else coldPool(S, 30, 0.18);
    person(S, 895, RM.floorY, { s: 1.5, feetCold: close ? 0 : 0.5 });
    // 裹着毯子的膝盖 + 从下面伸进来摸暖气片的手（第一视角）
    const touch = close ? 1 : E.io(clamp((u - 0.9) / 1.1));
    // 手的目标位置：暖气片顶上
    const hx = lerp(740, 640, touch), hy = lerp(1360, RM.ry0 + 40, touch);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.5 + touch * 0.18);
    const shiver = close ? 0 : Math.max(0, Math.sin(u * 26)) * (1 - touch) * 3;
    ctx.translate(0, shiver);
    const pal = { sleeve: '#5E6B8A' };
    ctx.scale(1.7, 1.7);
    ART.hand.draw(pal);
    // 袖子接到画面底
    ctx.fillStyle = pal.sleeve; ctx.fillRect(18, 130, 64, 90);
    ctx.restore();
    // 摸到的那一下：暖气片边上一圈很轻的"冰"反光 + 一个"还冰着"小签
    if (!close) {
      const k = Math.sin(Math.PI * clamp((u - 1.7) / 0.9));
      ctx.strokeStyle = rgba(COLD(), 0.5 * k); ctx.lineWidth = 4;
      strokeR({ x: RM.rx0 - 8, y: RM.ry0 - 8, w: RM.rx1 - RM.rx0 + 16, h: RM.ry1 - RM.ry0 + 16 }, rgba(COLD(), 0.5 * k), 4, 24);
      tagP('还冰着', RM.rx0 + 150, RM.ry0 - 46, COLD(), E.back(clamp((u - 1.9) / 0.5)));
    }
    ctx.restore();
  };

  // =====================================================================================
  // coldwindow：窗是散热最快的地方 → 贴窗空气下沉 → 铺在脚边 → 脚先凉
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'coldwindow');
  if (SC1) {
    // 下沉路径：玻璃顶 → 沿玻璃下到窗台 → 折向地板铺开
    const fallPaths = [];
    for (let i = 0; i < 22; i++) {
      const sx = WIN.wx0 + 30 + h1(i * 3.7) * (WIN.wx1 - WIN.wx0 - 60), dir = sx < 540 ? -1 : 1;
      const spread = 90 + h1(i * 6.1) * 160;
      fallPaths.push(mkPath([[sx, WIN.wy0 + 24], [sx + (h1(i) - 0.5) * 14, RM.sillY + 16], [sx + dir * 26, RM.floorY - 46], [sx + dir * spread, RM.floorY - 16]]));
    }
    HERO.coldwindow = S => {
      const k0 = S.B(0, 0.8), k1 = S.B(1, 0.9), k2 = S.B(2, 0.8);
      room(S, { cold: 0.4 + k0 * 0.6, snow: 0.8 });
      // c0：窗是散热最快的地方——框缝渗风的标记
      if (k0 > 0) {
        for (const [ex, dir] of [[RM.wx0, 1], [RM.wx1, -1]]) {
          for (let i = 0; i < 2; i++) {
            const ey = RM.wy0 + 120 + i * 240, p = (S.t * 0.7 + i * 0.5 + (ex > 500 ? 0.3 : 0)) % 1;
            ctx.globalAlpha = k0 * Math.sin(Math.PI * p) * 0.8;
            line(ex, ey, ex + dir * (24 + p * 30), ey + p * 8, COLD(), 5, 1, [8, 8]);
          }
        }
        ctx.globalAlpha = 1;
        tagP('全屋最冷', WIN.mid, WIN.wy0 - 34, COLD(), k0);
      }
      // c1：贴着玻璃的空气往下溜，铺在地上
      if (k1 > 0) fallPaths.forEach((p, i) => flowDots(S, p, 1, 0.12, { seed: i * 13.7, col: () => COLD(), alpha: E.out(k1), r: 7 }));
      coldPool(S, 34 + E.out(k1) * 26, 0.15 + E.out(k1) * 0.75);
      // c2：人来了，先凉的是脚
      person(S, RM.px, RM.floorY, { feetCold: E.out(k2), a: E.out(S.B(1, 0.6, 0.6)) });
      if (k2 > 0) tagP('脚先凉', RM.px - 20, RM.floorY - 380, COLD(), k2);
      chips(S, { a: E.out(k0), glass: 0.1 + 0.08 * k1, feet: 0.15 + 0.1 * k1, diff: 0.85 - 0.05 * k1 });
    };
  }

  // =====================================================================================
  // warmcurtain：暖气片接住下沉冷气 → 热空气幕 → 环流全屋；辐射那条也在这儿收口
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'warmcurtain');
  if (SC2) {
    // 掉进暖气片再升上来：顶 → 窗台 → 进暖气 → 出暖气 → 贴玻璃升到顶
    const rxC = (RM.rx0 + RM.rx1) / 2;
    const divePaths = [];
    for (let i = 0; i < 26; i++) {
      const sx = WIN.wx0 + 30 + h1(i * 4.1) * (WIN.wx1 - WIN.wx0 - 60), jx = (h1(i * 2.3) - 0.5) * 130, ex = WIN.wx0 + 30 + h1(i * 8.9) * (WIN.wx1 - WIN.wx0 - 60);
      divePaths.push(mkPath([[sx, WIN.wy0 + 24], [sx, RM.sillY + 18], [rxC + jx, RM.ry0 + 12], [rxC + jx * 0.7, RM.ry1 - 30], [ex, RM.sillY + 8], [ex, RM.wy0 - 20]]));
    }
    // 全屋环流（闭合）：暖气顶 → 沿窗升 → 过顶 → 右侧下 → 沿地板回 → 进暖气底
    const loopPath = mkPath([[rxC + 130, RM.ry0 - 10], [rxC + 150, RM.wy0 - 30], [WIN.wx1 + 60, RM.wy0 - 26], [RM.rx1 + 130, 320], [RM.rx1 + 140, RM.floorY - 40], [RM.rx0 - 60, RM.floorY - 24], [rxC - 90, RM.ry1 - 26], [rxC + 130, RM.ry0 + 20], [rxC + 130, RM.ry0 - 10]]);
    HERO.warmcurtain = S => {
      const k0 = S.B(0, 0.8), k1 = S.B(1, 0.9), k2 = S.B(2, 0.9), k3 = S.B(3, 0.9), k4 = S.B(4, 1.1);
      const heat = E.out(S.B(0, 0.8, 0.4));
      room(S, { cold: 1 - k2 * 0.75, snow: 0.5, heat });
      // c0：下沉的路正好过暖气片——画一条虚线轨迹 + 脉动圈
      if (k0 > 0) {
        ctx.save(); ctx.globalAlpha *= k0 * (1 - k1 * 0.8);
        ctx.setLineDash([8, 12]); ctx.strokeStyle = rgba(COLD(), 0.85); ctx.lineWidth = 5; ctx.lineDashOffset = -S.t * 40;
        ctx.beginPath(); ctx.moveTo(rxC, WIN.wy0 + 30); ctx.lineTo(rxC, RM.sillY + 16); ctx.lineTo(rxC, RM.ry0 + 10); ctx.stroke(); ctx.setLineDash([]);
        const pr = 26 + (S.t % 1) * 30, pa = 1 - (S.t % 1);
        ctx.strokeStyle = rgba(WARM(), 0.7 * pa); ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(rxC, RM.ry0 + 6, pr, 0, 7); ctx.stroke();
        ctx.restore();
        tagP('必经之路', rxC, RM.ry0 - 66, WARM(), k0 * (1 - E.out(k1)));
      }
      // c1：沉下去的冷气被暖气加热、掉头贴着玻璃升
      if (k1 > 0) divePaths.forEach((p, i) => {
        const uH = p.L[2] / p.tot, uOut = p.L[4] / p.tot;
        flowDots(S, p, 2, 0.14, { seed: i * 7.9, alpha: E.out(k1), r: 7, col: u => u < uH ? COLD() : u < uOut ? mix(COLD(), WARM(), clamp((u - uH) / (uOut - uH) * 1.4)) : WARM() });
      });
      coldPool(S, 60 * (1 - E.out(k2)), 0.9 * (1 - E.out(k2)));
      // c2：热空气幕贴着玻璃升起来
      if (k2 > 0) {
        const a = E.out(k2);
        for (let i = 0; i < 9; i++) {
          const x = WIN.wx0 + 40 + i * (WIN.wx1 - WIN.wx0 - 80) / 8, ph = S.t * 1.5 + i * 0.9;
          ctx.strokeStyle = rgba(WARM(), 0.5 * a); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath();
          for (let j = 0; j <= 14; j++) { const y = RM.sillY - 30 - j * (RM.sillY - RM.wy0 - 60) / 14, xx = x + Math.sin(j * 0.5 + ph) * (5 + j * 0.5); j ? ctx.lineTo(xx, y) : ctx.moveTo(xx, y); }
          ctx.stroke();
        }
        tagP('热空气幕', WIN.mid, WIN.wy0 - 34, WARM(), a * (1 - E.out(k4)));
      }
      // c3：辐射收口——人朝玻璃散的热，玻璃烘热了就省了（箭头 人 → 玻璃）
      person(S, RM.px, RM.floorY, { feetCold: 0, a: E.out(S.B(0, 0.6)) });
      if (k3 > 0) {
        const rays = 1 - E.sm(S.B(3, 3.2, 2.2));                       // 说着说着箭头缩掉
        for (let i = 0; i < 4; i++) {
          // 从人朝向玻璃散开的一组辐射：热从你身上跑到冷玻璃去
          ray(868, 700 + i * 60, 812 - i * 44, 545 + i * 60, 0.15 + 0.85 * rays, S.t, COL.sun, E.out(k3) * (0.15 + 0.85 * rays), 9);
        }
        tagP('少散点热', 740, 462, COL.sun, E.sm(S.B(3, 0.6, 2.0)) * (1 - E.out(k4)), { size: 30, h: 54 });
      }
      // c4：全屋环流一圈
      if (k4 > 0) {
        const a = E.out(k4);
        flowDots(S, loopPath, 16, 0.07, { alpha: a * 0.95, r: 6, col: u => mix(WARM(), COLD(), clamp((u - 0.45) / 0.5)) });
        for (let i = 0; i < 3; i++) {
          const u = (S.t * 0.07 + i / 3) % 1, [x, y] = loopPath(u), [x2, y2] = loopPath((u + 0.02) % 1);
          const ang = Math.atan2(y2 - y, x2 - x);
          ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.fillStyle = rgba(WARM(), a * 0.9); tri(16, 0, -10, -10, -10, 10); ctx.restore();
        }
        tagP('全屋转一圈', CX, 268, WARM(), a * S.B(4, 0.7, 1.2), { size: 32, h: 56 });
      }
      chips(S, { a: E.out(k0), glass: 0.15 + 0.7 * k2, feet: 0.2 + 0.6 * k2, diff: 0.8 - 0.6 * k4 });
    };
  }

  // =====================================================================================
  // blocked：宜≠必须（窗户好→内墙也行）+ 别捂死（沙发顶住等于白烧）
  // =====================================================================================
  const SC3 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'blocked');
  if (SC3) {
    const rxC = (RM.rx0 + RM.rx1) / 2;
    const trapPath = mkPath([[RM.rx0 + 60, RM.ry0 - 30], [RM.rx0 + 60, RM.ry0 - 60], [RM.rx1 - 60, RM.ry0 - 60], [RM.rx1 - 60, RM.ry0 - 30]]);
    HERO.blocked = S => {
      const k0 = S.B(0, 1.0), k1 = S.B(1, 0.9);
      const block = E.out(S.B(1, 0.7, 0.35));
      room(S, { cold: 0.25, snow: 0.35, heat: 0.7 * (1 - block * 0.5), dbl: E.out(k0) });
      // c0：窗户升级 → 没有那股下沉冷气；虚线暖气片搬到内墙也行；圈一个"宜"
      const ghostA = E.out(S.B(0, 0.7, 1.6)) * (1 - block);
      if (ghostA > 0) {
        radiator(S, 845, RM.ry0 + 20, 995, RM.ry1 + 20, { ghost: ghostA, k: ghostA });
        ctx.save(); ctx.globalAlpha *= ghostA;
        ctx.setLineDash([7, 9]); arrow(RM.rx1 + 30, RM.ry0 + 60, 960, RM.ry0 + 80, COLD(), 5, ghostA, 12); ctx.setLineDash([]);
        txt('内墙也暖', 920, RM.ry1 + 66, { size: 30, weight: 800, color: COL.dim, align: 'center' });
        // 红笔圈住的"宜"
        const kx = 200, ky = 340;
        txt('宜', kx, ky, { size: 92, fam: F.serif, weight: 900, color: COL.hot, align: 'center', base: 'middle' });
        ctx.strokeStyle = rgba(COL.hot, 0.9); ctx.lineWidth = 5;
        ctx.beginPath(); ctx.ellipse(kx, ky, 62, 72, -0.12, 0, 7); ctx.stroke();
        txt('规范只写这个', kx, ky + 110, { size: 30, color: COL.dim, align: 'center' });
        ctx.restore();
      }
      // c1：沙发滑过来顶住暖气片
      const sofaX = lerp(-560, 236, E.out(block));
      ctx.save(); ctx.globalAlpha *= clamp(k1 * 3);
      const sy = RM.floorY, sw = 560, sh = 300;
      // 沙发：靠背 + 座垫 + 扶手，挡在暖气片前面
      fillR({ x: sofaX, y: sy - sh, w: sw, h: sh * 0.62 }, COL.panel, 26);
      strokeR({ x: sofaX, y: sy - sh, w: sw, h: sh * 0.62 }, INK(), 7, 26);
      fillR({ x: sofaX - 26, y: sy - sh * 0.5, w: sw + 52, h: sh * 0.5 }, COL.panel, 22);
      strokeR({ x: sofaX - 26, y: sy - sh * 0.5, w: sw + 52, h: sh * 0.5 }, INK(), 7, 22);
      for (const lx of [sofaX + 30, sofaX + sw - 30]) line(lx, sy, lx, sy + 4, INK(), 8);
      txt('沙发', sofaX + sw / 2, sy - sh * 0.44, { size: 34, weight: 800, color: COL.dim, align: 'center' });
      ctx.restore();
      // 被捂住的热：在沙发背和暖气之间打转，上不去
      if (k1 > 0) {
        const a = E.out(S.B(1, 0.7, 0.8));
        for (let i = 0; i < 18; i++) {
          const u = (S.t * 0.55 + h1(i * 5.1)) % 1, [x, y] = trapPath(u);
          const jig = Math.sin(S.t * 9 + i * 3) * 6;
          ctx.globalAlpha = a * (0.35 + h1(i) * 0.4);
          ctx.fillStyle = WARM(); ell(x + jig, y - Math.abs(Math.sin(S.t * 5 + i)) * 26, 7, 7);
        }
        ctx.globalAlpha = 1;
        tagP('热气出不去', 620, RM.ry0 - 120, COL.hot, E.out(S.B(1, 0.6, 0.9)));
        // 脚边的冷又悄悄回来了
        coldPool(S, 34, E.out(S.B(1, 1.2, 1.6)) * 0.55);
      }
      chips(S, { a: E.out(k0), glass: 0.75, feet: 0.7 - 0.4 * block, diff: 0.2 + 0.55 * block });
    };
  }

  // =====================================================================================
  // cover：封面主体——窗下暖气片，左边冷气下沉、右边热气升起
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 900, b.h / 800);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    // 窗
    const wx0 = -330, wy0 = -400, ww = 660, wh = 330;
    fillR({ x: wx0 + 14, y: wy0 + 14, w: ww - 28, h: wh - 28 }, mix(COL.panel, COL.blue, 0.3), 8);
    ctx.save(); ctx.beginPath(); ctx.rect(wx0 + 14, wy0 + 14, ww - 28, wh - 28); ctx.clip();
    ctx.strokeStyle = rgba(COLD(), 0.6); ctx.lineWidth = 4;
    for (let i = 0; i < 14; i++) {
      const sx = wx0 + 30 + h1(i * 3.3) * (ww - 60), sy = wy0 + ((i * 0.37) % 1) * (wh - 60);
      line(sx, sy, sx - 5, sy + 14, COLD(), 4, 0.8);
    }
    ctx.restore();
    strokeR({ x: wx0, y: wy0, w: ww, h: wh }, INK(), 10, 8);
    line(0, wy0, 0, wy0 + wh, INK(), 8); line(wx0, wy0 + wh / 2, wx0 + ww, wy0 + wh / 2, INK(), 6);
    fillR({ x: wx0 - 20, y: wy0 + wh, w: ww + 40, h: 36 }, COL.panel, 8);
    strokeR({ x: wx0 - 20, y: wy0 + wh, w: ww + 40, h: 36 }, INK(), 7, 8);
    // 暖气片
    const rx0 = -250, ry0 = wy0 + wh + 90, rw = 500, rh = 210;
    line(rx0 + 40, ry0 + rh, rx0 + 40, ry0 + rh + 66, INK(), 9);
    fillR({ x: rx0, y: ry0, w: rw, h: rh }, mix(COL.panel, COL.hot, 0.3), 30);
    strokeR({ x: rx0, y: ry0, w: rw, h: rh }, mix(INK(), COL.hot, 0.85), 9, 30);
    for (let i = 1; i < 9; i++) line(rx0 + rw * i / 9, ry0 + 24, rx0 + rw * i / 9, ry0 + rh - 24, mix(COL.faint, COL.hot, 0.9), 6);
    ctx.fillStyle = COL.panel; ell(rx0 + rw + 12, ry0 + 50, 28, 28); ctx.strokeStyle = INK(); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(rx0 + rw + 12, ry0 + 50, 28, 0, 7); ctx.stroke();
    for (const fx of [rx0 + 80, rx0 + rw - 80]) { line(fx, ry0 + rh, fx, ry0 + rh + 30, INK(), 8); line(fx - 18, ry0 + rh + 30, fx + 18, ry0 + rh + 30, INK(), 7); }
    // 左半：冷空气顺玻璃往下扎（蓝色弯箭头），右半：热气贴着玻璃升（橙色弯箭头）
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const x = -250 + i * 82, top = wy0 + 40, bot = ry0 - 10;
      ctx.strokeStyle = rgba(COLD(), 0.95); ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(x, top); ctx.quadraticCurveTo(x + 8, (top + bot) / 2, x - 6, bot - 6); ctx.stroke();
      ctx.fillStyle = rgba(COLD(), 0.95); tri(x - 6, bot + 2, x - 20, bot - 22, x + 8, bot - 20);
    }
    for (let i = 0; i < 3; i++) {
      const x = 90 + i * 82, top = wy0 + 36, bot = ry0 - 4;
      ctx.strokeStyle = rgba(WARM(), 0.95); ctx.lineWidth = 11;
      ctx.beginPath(); ctx.moveTo(x, bot); ctx.quadraticCurveTo(x + 14, (top + bot) / 2 + 40, x + 4, top + 8); ctx.stroke();
      ctx.fillStyle = rgba(WARM(), 0.95); tri(x + 4, top - 2, x - 10, top + 26, x + 20, top + 22);
    }
    ctx.restore();
  };
})();
