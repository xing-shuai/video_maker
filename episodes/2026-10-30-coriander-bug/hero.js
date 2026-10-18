'use strict';
// 香菜和臭屁虫，为啥一个味 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 paper + 画风 sketch（线条轻轻抖）。
// 结构：一条主线（line）。具体问题 → 拆开香菜的味 → 拆开臭屁虫的味 → 两边那个相同的分子并到一起（停一拍）→ 才说名字 → 一句限定 → 回到指尖。
// 不用角色、比方和互动：画面从头到尾只有香菜、臭屁虫和它们的气味分子，分子不长脸。
//   herb：香菜实拍，一揉冒出一团味 → 团里的分子排进两行格子：上一行五个全是同一种（绿色长尾巴），下一行是别的几种 → 上一行亮起来，“约一半”
//   bug：左上香菜（带着它那颗绿分子），右上臭屁虫实拍，一碰喷出一团 → 分成两种：橙色短尾巴、绿色长尾巴 → 两颗绿的移到中间上下对齐、一模一样（停一拍）→ 并成一颗，这时才出名字 → 橙色那颗亮起来：多了一种
// moment：第一视角，晚上的纱窗上趴着一只臭屁虫，手指一弹它翻着跟头掉下去，指尖冒出一股绿色的味，桌上那碗面的香菜也冒着同一股，两股之间一个问号（开场）；结尾同一个画面，两股味在中间汇成那颗绿分子。
(() => {
  const CX = W / 2, SKIN = '#F4C7A1', SLEEVE = '#E2725B', WALL = '#F2D49B', SKY1 = '#8E9BD6', SKY2 = '#F3B07E', FRAME = '#FBF6EA',
    BUG = '#8B6A47', BUG2 = '#5E4630', BUGE = '#EADBB8', LEAF = '#4FA83D', LEAF2 = '#2F7D24', STEM = '#7DBA4F',
    MOL = '#BFE35A', MOL2 = '#8DB832', OXY = '#E5484D', SCENT = '#6CC24A', BOWL = '#F7F1E3', BOWL2 = '#3F7FBF', NOODLE = '#F2CF6B', WOOD = '#C98D57', WOOD2 = '#A9703F',
    GLASS = '#CFE9F5', CAP = '#E8A23A', RED = '#E5484D', OKC = '#1F9D63', DNA1 = '#5B8DEF', DNA2 = '#F2879A';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  let T = 0;

  // ---------- 小癸：圆脑袋（醛基那头）+ 头顶的氧 + 锯齿尾巴（碳链，靠近脑袋那一节是双键） ----------
  function mol(x, y, r, mood, o = {}) {
    const C1 = o.col || MOL, C2 = o.col2 || MOL2;
    const wob = Math.sin(T * 3 + (o.seed || 0)) * 0.05, dir = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    noArt(() => {
      ctx.strokeStyle = C2; ctx.lineWidth = Math.max(6, r * 0.11); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const seg = r * 0.42, pts = [];
      for (let i = 0; i <= (o.tail ?? 8); i++) pts.push([dir * (r * 0.75 + i * seg * 0.86), r * 0.35 + (i % 2 ? -seg * 0.5 : 0) + Math.sin(T * 4 + i * 0.8) * r * 0.04]);
      ctx.beginPath(); ctx.moveTo(dir * r * 0.55, r * 0.25); for (const [px, py] of pts) ctx.lineTo(px, py); ctx.stroke();
      // 双键：第一节旁边再一道
      ctx.lineWidth = Math.max(4, r * 0.07); ctx.beginPath(); ctx.moveTo(pts[0][0] + dir * r * 0.06, pts[0][1] + r * 0.16); ctx.lineTo(pts[1][0], pts[1][1] + r * 0.16); ctx.stroke();
      // 头顶到氧的双键
      ctx.strokeStyle = OXY; ctx.lineWidth = Math.max(5, r * 0.08);
      for (const dx of [-0.07, 0.07]) { ctx.beginPath(); ctx.moveTo(dx * r, -r * 0.8); ctx.lineTo(dx * r, -r * 1.12); ctx.stroke(); }
    });
    ctx.scale(1 + wob, 1 - wob);
    ctx.fillStyle = OXY; ell(0, -r * 1.26, r * 0.24, r * 0.24);
    ctx.fillStyle = C1; ell(0, 0, r * 0.95, r * 0.88);
    ctx.restore();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.55; ctx.fillStyle = '#FFFFFF'; ell(x - r * 0.4, y - r * 0.45, r * 0.22, r * 0.13); ell(x - r * 0.07, y - r * 1.33, r * 0.07, r * 0.05); ctx.restore(); });
    if (mood) face(x, y + r * 0.08, Math.max(52, r * 0.62), mood, { seed: o.seed || 2, look: o.look, talk: o.talk });
  }

  // ---------- 臭屁虫（茶翅蝽）：盾形的身子，边缘一圈浅色斑块，触角带白环。朝上爬，(x, y) 是身子中心，s 是身宽 ----------
  function bug(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s / 400, s / 400);
    noArt(() => {
      ctx.strokeStyle = BUG2; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const wig = Math.sin(T * 9) * (o.walk || 0) * 12;
      for (const sg of [-1, 1]) for (const [y0, a1, a2, l1, l2, w] of [[-80, -0.9, -0.3, 130, 120, 1], [0, -0.1, 0.25, 150, 120, -1], [80, 0.55, 0.95, 140, 140, 1]]) {
        const ax = sg * 150, ay = y0, bx = ax + sg * Math.cos(a1) * l1, by = ay + Math.sin(a1) * l1 + wig * w * sg, cx2 = bx + sg * Math.cos(a2) * l2, cy2 = by + Math.sin(a2) * l2 + wig * w * sg;
        ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.lineTo(cx2, cy2); ctx.stroke();
      }
      // 触角：五节，有一节是白的
      for (const sg of [-1, 1]) { const segs = [[0, -250], [sg * 40, -330], [sg * 80, -400], [sg * 105, -460], [sg * 125, -520], [sg * 140, -570]];
        for (let i = 0; i < segs.length - 1; i++) { ctx.strokeStyle = i === 3 ? '#F4EEDC' : BUG2; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(segs[i][0] + sg * 20, segs[i][1]); ctx.lineTo(segs[i + 1][0] + sg * 20, segs[i + 1][1]); ctx.stroke(); } }
    });
    // 身子：头 → 前胸背板（最宽）→ 收成盾形
    ctx.fillStyle = BUG;
    ctx.beginPath(); ctx.moveTo(-40, -270); ctx.lineTo(40, -270); ctx.lineTo(60, -180); ctx.lineTo(195, -120); ctx.lineTo(205, -60); ctx.quadraticCurveTo(190, 150, 120, 250); ctx.quadraticCurveTo(0, 330, -120, 250); ctx.quadraticCurveTo(-190, 150, -205, -60); ctx.lineTo(-195, -120); ctx.lineTo(-60, -180); ctx.closePath(); ctx.fill();
    noArt(() => {
      // 小盾片（中间的三角）和翅膀膜质的深色尾部
      ctx.fillStyle = BUG2; ctx.globalAlpha *= 0.55;
      ctx.beginPath(); ctx.moveTo(-110, -60); ctx.lineTo(110, -60); ctx.lineTo(0, 150); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-100, 200); ctx.quadraticCurveTo(0, 300, 100, 200); ctx.quadraticCurveTo(0, 250, -100, 200); ctx.fill();
      ctx.globalAlpha /= 0.55;
      // 大理石一样的小斑点
      ctx.fillStyle = '#B9946B'; for (let i = 0; i < 26; i++) { const a = h1(i * 3 + 1) * Math.PI * 2, rr2 = h1(i * 5 + 2); ell(Math.cos(a) * 150 * rr2, -20 + Math.sin(a) * 170 * rr2, 9, 7); }
      // 边缘一圈浅色斑块
      ctx.fillStyle = BUGE; for (let i = 0; i < 5; i++) for (const sg of [-1, 1]) { const f = i / 5, yy = -40 + f * 260, xx = sg * (205 - f * f * 90); ctx.save(); ctx.translate(xx, yy); ctx.rotate(sg * f * 0.6); ctx.fillRect(-14, -12, 28, 24); ctx.restore(); }
      // 前胸背板前缘两颗浅色小点
      ctx.fillStyle = '#F2E2A8'; ell(-70, -130, 12, 9); ell(70, -130, 12, 9);
      ctx.fillStyle = '#3B2A1C'; ell(-48, -255, 15, 15); ell(48, -255, 15, 15);   // 复眼
    });
    ctx.restore();
  }

  // ---------- 一枝香菜：茎 + 几片圆裂的叶子 ----------
  function leaf(x, y, s, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = LEAF;
    for (const [dx, dy, r] of [[0, -0.55, 0.42], [-0.45, -0.25, 0.36], [0.45, -0.25, 0.36], [-0.25, 0.1, 0.3], [0.25, 0.1, 0.3]]) ell(dx * s, dy * s, r * s, r * s * 0.9);
    noArt(() => { ctx.strokeStyle = LEAF2; ctx.lineWidth = Math.max(3, s * 0.05); ctx.lineCap = 'round'; for (const a of [-1.57, -2.3, -0.84]) { ctx.beginPath(); ctx.moveTo(0, 0.2 * s); ctx.lineTo(Math.cos(a) * s * 0.65, 0.2 * s + Math.sin(a) * s * 0.65); ctx.stroke(); } });
    ctx.restore();
  }
  function sprig(x, y, s, rot = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    noArt(() => { ctx.strokeStyle = STEM; ctx.lineWidth = Math.max(5, s * 0.06); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(0, s * 1.1); ctx.quadraticCurveTo(-s * 0.05, s * 0.3, 0, -s * 0.5); ctx.stroke();
      for (const [a, l] of [[-0.9, 0.6], [0.8, 0.55], [-0.5, 0.45]]) { ctx.beginPath(); ctx.moveTo(0, s * 0.3); ctx.lineTo(Math.sin(a) * s * l, s * 0.3 - Math.cos(a) * s * l); ctx.stroke(); } });
    leaf(0, -s * 0.55, s * 0.5, 0); leaf(-s * 0.55, -s * 0.15, s * 0.42, -0.9); leaf(s * 0.5, -s * 0.2, s * 0.42, 0.8); leaf(-s * 0.3, s * 0.05, s * 0.32, -0.5);
    ctx.restore();
  }

  // ---------- 一股味：几条往上飘的波浪线 ----------
  function scent(x, y, w, hgt, a, col = SCENT, n = 3) {
    if (a <= 0.01) return;
    noArt(() => { ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (let i = 0; i < n; i++) { const f = (T * 0.45 + i / n) % 1, xx = x + (i - (n - 1) / 2) * w / n; ctx.globalAlpha = a * 0.75 * Math.sin(f * Math.PI); ctx.beginPath();
        for (let k = 0; k <= 10; k++) { const yy = y - f * hgt * 0.4 - k * hgt * 0.06; ctx.lineTo(xx + Math.sin(k * 0.8 + T * 3 + i) * 18, yy); } ctx.stroke(); }
      ctx.restore(); });
  }
  // 小颗粒：从 (x0, y0) 飘到 (x1, y1)
  function drift(x0, y0, x1, y1, k, n, col, seed) {
    if (k <= 0.01) return;
    noArt(() => { ctx.save(); ctx.fillStyle = col;
      for (let i = 0; i < n; i++) { const f = clamp(k * 1.4 - h1(seed + i) * 0.4), sx = x0 + (h1(seed + i * 7) - 0.5) * 160, sy = y0 + (h1(seed + i * 11) - 0.5) * 80;
        const px = lerp(sx, x1, E.io(f)) + Math.sin(T * 3 + i) * 14 * (1 - f), py = lerp(sy, y1, E.io(f)) - Math.sin(f * Math.PI) * 80;
        ctx.globalAlpha = 0.55 * (1 - f * 0.7); ell(px, py, 13, 13); }
      ctx.restore(); });
  }
  // 一碗面，上面撒着香菜
  function bowl(x, y, w) {
    const h = w * 0.42;
    ctx.fillStyle = NOODLE; ell(x, y - h * 0.05, w * 0.47, h * 0.22);
    noArt(() => { ctx.strokeStyle = '#E2B44A'; ctx.lineWidth = 6; for (let i = 0; i < 7; i++) { ctx.beginPath(); ctx.arc(x - w * 0.3 + i * w * 0.1, y - h * 0.05, w * 0.06, 3.4, 6.0); ctx.stroke(); } });
    for (let i = 0; i < 6; i++) leaf(x - w * 0.3 + i * w * 0.12, y - h * 0.1 + (i % 2) * 14, w * 0.075, i * 0.9);
    ctx.fillStyle = BOWL; ctx.beginPath(); ctx.moveTo(x - w * 0.5, y); ctx.quadraticCurveTo(x - w * 0.46, y + h * 0.95, x, y + h); ctx.quadraticCurveTo(x + w * 0.46, y + h * 0.95, x + w * 0.5, y); ctx.closePath(); ctx.fill();
    noArt(() => { ctx.strokeStyle = BOWL2; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x - w * 0.47, y + h * 0.22); ctx.quadraticCurveTo(x, y + h * 0.4, x + w * 0.47, y + h * 0.22); ctx.stroke(); });
  }
  // 纱窗：傍晚的天 + 一层细格子
  function screen(r, a = 1) {
    const g = ctx.createLinearGradient(0, r.y, 0, r.y + r.h); g.addColorStop(0, SKY1); g.addColorStop(1, SKY2);
    ctx.save(); ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    noArt(() => { ctx.strokeStyle = 'rgba(70,70,90,0.28)'; ctx.lineWidth = 2; for (let x = r.x; x < r.x + r.w; x += 22) { ctx.beginPath(); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); ctx.stroke(); } for (let y = r.y; y < r.y + r.h; y += 22) { ctx.beginPath(); ctx.moveTo(r.x, y); ctx.lineTo(r.x + r.w, y); ctx.stroke(); }
      ctx.strokeStyle = FRAME; ctx.lineWidth = 26; ctx.strokeRect(r.x, r.y, r.w, r.h); });
    ctx.restore();
  }
  // 一只伸出食指的手：(tx, ty) 是指尖
  function finger(tx, ty, k, rot) {
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(rot); ctx.scale(k, k); ctx.translate(-37.5, -4);
    ART.point.draw({ sleeve: SLEEVE, skin: SKIN });
    ctx.fillStyle = SLEEVE; ctx.fillRect(30, 140, 48, 200);
    ctx.restore();
  }
  // 一颗分子，(cx, cy) 是它整体的中心。kind 0：香菜里最多的那种（绿，长尾巴）；kind 9：臭屁虫多出来的那种（橙，短尾巴）；1–4：香菜里别的几种（几颗球连在一起）
  const OCT = '#F2A24A', OCT2 = '#C9731E', OTHER = [null, ['#8FB3E8', '#5B7FC0'], ['#F2A7C3', '#C9668E'], ['#C9C2E8', '#8C82C2'], ['#F5D76E', '#C9A93A']];
  function kind(k, cx, cy, r, a = 1, o = {}) {
    if (a <= 0.01) return;
    fade(a, () => {
      if (k === 0) mol(cx - 1.34 * r, cy, r, null, { tail: 8, seed: o.seed || 0 });
      else if (k === 9) mol(cx - 1.0 * r, cy, r, null, { tail: 5, col: OCT, col2: OCT2, seed: o.seed || 0 });
      else {
        const [c1, c2] = OTHER[k], n = k + 1, pts = [];
        for (let i = 0; i < n; i++) { const ang = i * 2.1 + k; pts.push([cx + Math.cos(ang) * r * 0.9 * (i ? 1 : 0), cy + Math.sin(ang) * r * 0.7 * (i ? 1 : 0)]); }
        noArt(() => { ctx.strokeStyle = c2; ctx.lineWidth = Math.max(5, r * 0.14); for (let i = 1; i < n; i++) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[i][0], pts[i][1]); ctx.stroke(); } });
        pts.forEach(([px, py], i) => { ctx.fillStyle = i ? c2 : c1; ell(px, py, r * (i ? 0.42 : 0.7), r * (i ? 0.42 : 0.66)); });
      }
    });
  }
  // 一张实拍卡：一碰就抖一下（shake 0..1）
  function photo(r, key, a, zoom, focus, cap, capCol, shake = 0, below = false) {
    if (a <= 0.01) return;
    const jx = Math.sin(T * 60) * 10 * shake, jy = Math.cos(T * 47) * 6 * shake;
    ctx.save(); ctx.translate(jx, jy); ctx.globalAlpha *= clamp(a);
    card({ x: r.x - 10, y: r.y - 10, w: r.w + 20, h: r.h + 20 }, { bg: '#FFFFFF' });
    ctx.save(); rr(r, 18); ctx.clip(); img(key, r, { fit: 'cover', zoom, focus }); ctx.restore();
    credit(key, r.x + r.w - 8, below ? r.y + r.h + 44 : r.y + r.h - 10, { size: below ? 15 : 18 });
    if (cap) chip(cap, r.x + 20 + cap.length * 17, r.y + 44, capCol, 1, 32, '#FFFFFF');
    ctx.restore();
  }
  // 一团味：一圈淡淡的云，里面的分子在晃
  function cloud(x, y, w, h, a, col) {
    if (a <= 0.01) return;
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.22 * a; ctx.fillStyle = col;
      for (let i = 0; i < 7; i++) { const ang = i / 7 * Math.PI * 2; ell(x + Math.cos(ang) * w * 0.32, y + Math.sin(ang) * h * 0.28, w * 0.3, h * 0.32); }
      ell(x, y, w * 0.4, h * 0.38); ctx.restore(); });
  }

  // ======================================================================================= moment：纱窗上的臭屁虫
  // 开场（'open'）：纱窗上一只大臭屁虫，手指从右下伸过来，1.05 秒一弹，它翻着跟头掉下去；指尖冒出一股绿色的味，下面那碗面的香菜也冒着同一股，2 秒后两股之间冒出一个问号。
  // 结尾（'close'）：同一个画面，虫子回到纱窗角上，手不在，两股味在中间汇成那颗绿分子（不长脸）。
  HERO.moment = S => {
    T = S.t;
    const close = S.moment === 'close', u = S.u;
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, WALL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const win = { x: 60, y: 200, w: 960, h: 760 };
    screen(win);
    fillR({ x: -20, y: 1000, w: W + 40, h: 400 }, WOOD, 0);
    noArt(() => { ctx.strokeStyle = WOOD2; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 1060 + i * 80); ctx.quadraticCurveTo(540, 1040 + i * 80, W, 1070 + i * 80); ctx.stroke(); } });
    const bx = 330, by = 1110;
    bowl(bx, by, 520);
    scent(bx, by - 40, 260, 520, close ? 0.8 : clamp((u - 0.2) / 0.6));
    if (!close) {
      const reach = E.out(clamp((u - 0.05) / 0.95)), flick = E.out(clamp((u - 1.05) / 0.18)), back = E.io(clamp((u - 1.45) / 0.6));
      const tipX = lerp(1100, 700, reach) + flick * 60 + back * 260, tipY = lerp(1300, 720, reach) - flick * 70 + back * 300;
      const fly = clamp((u - 1.12) / 1.0), fx = 560 - E.in(fly) * 900, fy = 600 - Math.sin(fly * Math.PI) * 180 + E.in(fly) * 520;
      if (fly < 1) bug(fx, fy, 470 * (1 - fly * 0.35), { rot: -0.15 - fly * 7, walk: u < 1.05 ? 1 : 0 });
      noArt(() => { if (flick > 0 && flick < 1 || (u > 1.1 && u < 1.45)) { ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - clamp((u - 1.25) / 0.25);
        for (let i = 0; i < 3; i++) { const a = -2.2 + i * 0.45; ctx.beginPath(); ctx.moveTo(tipX - 40 + Math.cos(a) * 60, tipY + Math.sin(a) * 60); ctx.lineTo(tipX - 40 + Math.cos(a) * 110, tipY + Math.sin(a) * 110); ctx.stroke(); } ctx.restore(); } });
      scent(tipX - 20, tipY - 20, 160, 380, clamp((u - 1.3) / 0.5));
      finger(tipX, tipY, 3.1, -0.75 + flick * 0.35);
      const qk = clamp((u - 2.0) / 0.3) * (1 - clamp((u - 5.2) / 0.3));
      if (!S.cover) popAt(560, 560, qk, () => { noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5; ctx.strokeStyle = SCENT; ctx.lineWidth = 10; ctx.setLineDash([18, 14]); ctx.lineDashOffset = -T * 40;
        ctx.beginPath(); ctx.moveTo(380, 900); ctx.quadraticCurveTo(420, 640, 500, 600); ctx.stroke(); ctx.beginPath(); ctx.moveTo(760, 700); ctx.quadraticCurveTo(700, 600, 620, 590); ctx.stroke(); ctx.restore(); });
        txt('?', 560, 560, { size: 220, weight: 900, color: COL.hot, align: 'center', base: 'middle' }); });
      // 第二句“拆开来看”：两股味各自往中间飘出一串小点
      drift(bx + 40, by - 200, 520, 600, clamp((u - 4.4) / 1.6), 7, SCENT, 30);
      drift(760, 720, 620, 600, clamp((u - 4.5) / 1.6), 7, SCENT, 60);
      const gather = E.out(clamp((u - 5.4) / 0.8));
      cloud(560, 580, 620, 420, gather, SCENT);
      [[0, -170, -60], [1, 60, -110], [0, 120, 40], [2, -60, 90], [3, 220, 110], [0, -230, 120]].forEach(([k, dx, dy], i) =>
        popAt(560 + dx, 580 + dy, clamp(gather * 1.5 - i * 0.1), () => kind(k, 560 + dx + Math.sin(T * 1.6 + i) * 14, 580 + dy + Math.cos(T * 1.3 + i) * 10, k ? 34 : 26, 1, { seed: i })));
    } else {
      bug(860, 720, 190, { rot: 0.5, walk: 0.6 });
      scent(820, 640, 120, 260, 0.6);
      drift(bx + 40, by - 200, 560, 560, (S.u * 0.4) % 1, 6, SCENT, 50);
      drift(820, 600, 600, 560, (S.u * 0.4 + 0.5) % 1, 6, SCENT, 70);
      kind(0, 580, 540 + Math.sin(T * 2.5) * 10, 70, clamp(S.u * 3));
    }
    ctx.restore();
  };

  // ======================================================================================= herb：先拆香菜
  // 0 揉一片叶，叶子一破，分子跑出来（实拍一抖，冒出一团）  1 好几种混在一起（团里的分子排进两行格子）  2 最多的是这一种，约占一半（上一行亮起来）
  // 格子：上一行 5 个全是 kind 0；下一行是 1、2、3、4、1。一项分析里它约占叶子精油的 52%，所以是“十个里约五个”。
  const HERB_SLOTS = [0, 0, 0, 0, 0, 1, 2, 3, 4, 1];
  HERO.herb = S => {
    T = S.t;
    const rub = S.W(0, '揉一片', 0.5), out = S.W(0, '跑了出来', 0.8), sort = E.io(S.B(1, 0.9)), hi = E.io(S.W(2, '这一种', 0.5)), half = S.W(2, '有分析', 0.4);
    const P = { x: 170, y: 280, w: 740, h: 400 };
    photo(P, 'cilantro', 1, 1.15, [0.45, 0.5], '香菜叶 · 实拍', LEAF2, rub > 0 && rub < 1 ? 1 : 0);
    // 揉：一只手的拇指和食指在叶子上捏一下
    if (rub > 0.01 && out < 1) noArt(() => { ctx.save(); ctx.globalAlpha *= clamp(rub * 3) * (1 - out); ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) { const a = -0.6 + i * 0.6; ctx.beginPath(); ctx.arc(CX, 600, 70 + i * 26, a - 0.25 + Math.sin(T * 9) * 0.1, a + 0.25); ctx.stroke(); } ctx.restore(); });
    // 一团味从照片下沿冒出来
    const cy = 930, gx0 = 190, gy0 = 850, gw = 175, gh = 200;
    cloud(CX, cy, 760, 420, clamp(out * 2) * (1 - sort), SCENT);
    HERB_SLOTS.forEach((k, i) => {
      const seed = i * 13 + 5, born = clamp(out * 1.6 - h1(seed) * 0.6);
      if (born <= 0.01) return;
      const fx = CX + (h1(seed + 1) - 0.5) * 600 + Math.sin(T * 1.7 + i) * 24, fy = cy + (h1(seed + 2) - 0.5) * 300 + Math.cos(T * 1.3 + i) * 18;
      const sx0 = CX, sy0 = P.y + P.h + 10, px = lerp(sx0, fx, E.out(born)), py = lerp(sy0, fy, E.out(born));
      const tx = gx0 + (i % 5) * gw, ty = gy0 + Math.floor(i / 5) * gh;
      const x = lerp(px, tx + gw / 2 - 0, sort), y = lerp(py, ty + gh / 2, sort);
      const dim = k === 0 ? 1 : 1 - hi * 0.65;
      kind(k, x, y, k === 0 ? 30 : 40, dim * clamp(born * 2), { seed: i });
    });
    // 两行格子
    fade(sort, () => noArt(() => { ctx.save(); ctx.strokeStyle = COL.dim; ctx.lineWidth = 3; ctx.setLineDash([10, 10]);
      for (let r = 0; r < 2; r++) for (let c = 0; c < 5; c++) { rr({ x: gx0 + c * gw + 8, y: gy0 + r * gh + 10, w: gw - 16, h: gh - 20 }, 16); ctx.stroke(); }
      ctx.restore(); }));
    // 上一行亮起来：一个框 + “约一半”
    fade(hi, () => noArt(() => { ctx.save(); ctx.strokeStyle = OKC; ctx.lineWidth = 10; rr({ x: gx0 - 6, y: gy0 - 4, w: gw * 5 + 12, h: gh + 8 }, 24); ctx.stroke(); ctx.restore(); }));
    popAt(CX, gy0 - 50, half, () => chip('约占一半 · 一项分析', CX, gy0 - 50, OKC, 1, 40, '#FFFFFF'));
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= bug：再拆臭屁虫
  // 0 碰一下臭屁虫，喷出一股（实拍一抖，冒一团褐色的）  1 主要两种分子（橙短、绿长）  2 其中一种和香菜里最多的一模一样（两颗绿的移到中间上下对齐，虚线对上每个原子）
  // 3 同一种东西，叫反式-2-癸烯醛（并成一颗，名字这时才出）  4 臭屁虫多了另一种，很像但不完全一样（橙色那颗亮起来）
  HERO.bug = S => {
    T = S.t;
    const L = { x: 90, y: 280, w: 400, h: 300 }, R = { x: 590, y: 280, w: 400, h: 300 };
    const poke = S.W(0, '碰一下', 0.4), spray = S.W(0, '喷出', 0.7), two = E.out(S.B(1, 0.6));
    const align = E.io(S.W(2, '其中一种', 1.0)), same = S.W(2, '一模一样', 0.4), merge = E.io(S.B(3, 0.7)), named = S.W(3, '反式', 0.5), extra = E.io(S.B(4, 0.5));
    photo(L, 'cilantro', 1, 1.15, [0.45, 0.5], '香菜', LEAF2);
    photo(R, 'bug', 1, 1.45, [0.55, 0.45], '臭屁虫（茶翅蝽）', BUG2, poke > 0 && spray < 1 ? 1 : 0, true);
    // 香菜那颗：从上一场带过来，待在左边照片下面
    const hx0 = L.x + L.w / 2, hy0 = 690, bx0 = R.x + R.w / 2, by0 = 820, ox = R.x + R.w / 2, oy = 680;
    // 对齐：两颗绿的分别移到 (CX, 900) 和 (CX, 1040)；并成一颗：都到 (CX, 970)
    const hx = lerp(hx0, CX, align), hy = lerp(hy0, lerp(860, 970, merge), align);
    const bx = lerp(bx0, CX, align), by = lerp(by0, lerp(1080, 970, merge), align), r0 = lerp(34, 60, align);
    if (align < 0.5) popAt(hx0, hy0 + 70, 1 - align * 2, () => chip('香菜里最多的', hx0, hy0 + 70, OKC, 1, 30, '#FFFFFF'));
    // 喷：褐色的一团从照片下沿冒出来，里面先是乱晃的小点，再分出两颗
    cloud(bx0, 760, 420, 300, clamp(spray * 2) * (1 - two * 0.7), '#B08A5A');
    drift(bx0, R.y + R.h, bx0, 760, spray * (1 - two), 8, '#B08A5A', 90);
    kind(9, ox + (1 - two) * 30, oy, 34, two);
    // 对齐时两颗之间一个竖着的等号
    fade(clamp(align * 2 - 1) * (1 - merge), () => { ctx.fillStyle = COL.hot; rr({ x: CX - 60, y: 955, w: 120, h: 16 }, 8); ctx.fill(); rr({ x: CX - 60, y: 985, w: 120, h: 16 }, 8); ctx.fill(); });
    if (merge < 0.98) { kind(0, hx, hy, r0, 1, { seed: 1 }); kind(0, bx, by, r0, two, { seed: 3 }); }
    if (merge > 0.5) kind(0, CX, 970, 60, clamp((merge - 0.5) * 2), { seed: 2 });
    popAt(CX, 1200, same * (1 - merge), () => chip('一模一样', CX, 1200, COL.hot, 1, 46));
    // 并成一颗：两条箭头从两张照片指过来，名字这时才出
    fade(merge * (1 - extra * 0.5), () => noArt(() => { arrow(L.x + L.w / 2, L.y + L.h + 30, CX - 180, 900, OKC, 9, merge, 24); arrow(R.x + R.w / 2 - 60, R.y + R.h + 30, CX + 180, 900, BUG2, 9, merge, 24); }));
    popAt(CX, 1110, named, () => chip('反式-2-癸烯醛', CX, 1110, MOL2, 1, 44, '#FFFFFF'));
    // 4：橙色那颗亮起来
    fade(extra, () => noArt(() => { ctx.save(); ctx.strokeStyle = OCT2; ctx.lineWidth = 8; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -T * 30; ell2(ox, oy, 150, 70); ctx.restore(); }));
    popAt(ox, oy - 80, extra, () => chip('臭屁虫多一种', ox, oy - 80, OCT2, 1, 32, '#FFFFFF'));
    popAt(CX, 1230, S.W(4, '很像', 0.4), () => chip('很像 · 不完全一样', CX, 1230, COL.panel, 1, 42, COL.ink));
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };
  function ell2(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.stroke(); }

  // ======================================================================================= cover：封面海报
  // 一样东西：一只卡通臭屁虫抱着一枝香菜，一脸得意；身边飘着同一股绿色的味。
  HERO.cover = S => {
    T = 0.4;
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.52, k = Math.min(b.w / 1000, b.h / 1000);
    posterBg('#D6F59A', '#2E7D1F', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (S.layout) { ctx.scale(1.05, 1.05); }
    if (!S.layout) scent(-260, -150, 200, 420, 0.9);
    sprig(S.layout ? 300 : 250, S.layout ? -120 : -40, S.layout ? 380 : 300, 0.35);
    bug(-40, 80, 560, { rot: -0.12 });
    face(-50, -40, 120, 'smug', { seed: 2, look: [0.6, -0.2] });
    ctx.restore();
  };
})();
