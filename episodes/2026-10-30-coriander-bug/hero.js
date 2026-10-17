'use strict';
// 香菜和臭屁虫，为啥一个味 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 paper + 画风 sketch（线条轻轻抖）。
// 结构：对号入座（你闻香菜是清香还是臭虫味）。角色：反式-2-癸烯醛分子“小癸”，黄绿圆脑袋顶着一颗红色的氧，拖一条锯齿尾巴。
// 比方：香菜和臭屁虫“撞香水”了——同一瓶，两个都喷了。
//   twins：香菜实拍，一揉飘出小癸 → 臭屁虫实拍，一吓喷出也是它 → 同一瓶香水喷向两边 → 两个小癸并成一个：被夸又挨骂（反转）
//   noses：两只鼻子闻同一个它，一个爱一个嫌，下面一条基因 → 五个人里一个嫌 → 古希腊的“臭虫” → 纱窗上的臭屁虫，用纸兜走
// moment：第一视角，晚上的纱窗上趴着一只臭屁虫，手指一弹它翻着跟头掉下去，指尖冒出一股绿色的味，桌上那碗面的香菜也冒着同一股（开场）；结尾同一个画面，小癸在两股味中间。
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
    const wob = Math.sin(T * 3 + (o.seed || 0)) * 0.05, dir = o.flip ? -1 : 1;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    noArt(() => {
      ctx.strokeStyle = MOL2; ctx.lineWidth = Math.max(6, r * 0.11); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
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
    ctx.fillStyle = MOL; ell(0, 0, r * 0.95, r * 0.88);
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
  // 香水瓶
  function bottle(x, y, s, label) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = GLASS; rr({ x: -s * 0.5, y: -s * 0.4, w: s, h: s * 0.9 }, s * 0.16); ctx.fill();
    ctx.fillStyle = MOL; rr({ x: -s * 0.42, y: -s * 0.05, w: s * 0.84, h: s * 0.48 }, s * 0.1); ctx.fill();
    ctx.fillStyle = CAP; rr({ x: -s * 0.18, y: -s * 0.62, w: s * 0.36, h: s * 0.24 }, s * 0.05); ctx.fill();
    ctx.fillStyle = '#D9D2C2'; ell(-s * 0.32, -s * 0.52, s * 0.1, s * 0.1);
    ctx.restore();
    if (label) txt(label, x, y + s * 0.2, { size: s * 0.2, weight: 800, color: COL.ink, align: 'center', base: 'middle' });
  }
  // 侧脸的人：朝 dir（1 朝右，-1 朝左）闻
  function head(x, y, s, dir, mood) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#5B4636'; ell(-dir * s * 0.1, -s * 0.28, s * 0.62, s * 0.5);
    ctx.fillStyle = SKIN; ell(0, 0, s * 0.55, s * 0.6);
    ctx.beginPath(); ctx.moveTo(dir * s * 0.45, -s * 0.1); ctx.quadraticCurveTo(dir * s * 0.82, s * 0.05, dir * s * 0.5, s * 0.18); ctx.closePath(); ctx.fill();   // 鼻子
    ctx.restore();
    face(x + dir * s * 0.14, y + s * 0.02, Math.max(52, s * 0.36), mood, { look: [dir, 0], seed: dir > 0 ? 4 : 6 });
  }

  // ======================================================================================= moment：纱窗上的臭屁虫
  // 开场（'open'）：纱窗上一只大臭屁虫，手指从右下伸过来，0.6 秒一弹，它翻着跟头掉下去；指尖冒出一股绿色的味，下面那碗面的香菜也冒着同一股，1.8 秒小癸在两股味的交汇处冒出来。
  // 结尾（'close'）：同一个画面，虫子回到纱窗角上，手不在，小癸笑眯眯地待在两股味中间。
  HERO.moment = S => {
    T = S.t;
    const close = S.moment === 'close', u = S.u;
    fillR({ x: -20, y: -20, w: W + 40, h: H + 40 }, WALL, 0);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const win = { x: 60, y: 200, w: 960, h: 760 };
    screen(win);
    // 桌子和碗
    fillR({ x: -20, y: 1000, w: W + 40, h: 400 }, WOOD, 0);
    noArt(() => { ctx.strokeStyle = WOOD2; ctx.lineWidth = 5; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(0, 1060 + i * 80); ctx.quadraticCurveTo(540, 1040 + i * 80, W, 1070 + i * 80); ctx.stroke(); } });
    const bx = 330, by = 1110;
    bowl(bx, by, 520);
    scent(bx, by - 40, 260, 520, close ? 0.8 : clamp((u - 0.2) / 0.6));
    if (!close) {
      // 手指：0.1–0.55 秒伸过来，0.55–0.75 秒一弹
      const reach = E.out(clamp((u - 0.05) / 0.95)), flick = E.out(clamp((u - 1.05) / 0.18)), back = E.io(clamp((u - 1.45) / 0.6));
      const tipX = lerp(1100, 700, reach) + flick * 60 + back * 260, tipY = lerp(1300, 720, reach) - flick * 70 + back * 300;
      // 虫子：被弹之前趴在纱窗上，之后翻着跟头往左下飞出画面
      const fly = clamp((u - 1.12) / 1.0), fx = 560 - E.in(fly) * 900, fy = 600 - Math.sin(fly * Math.PI) * 180 + E.in(fly) * 520;
      if (fly < 1) bug(fx, fy, 470 * (1 - fly * 0.35), { rot: -0.15 - fly * 7, walk: u < 1.05 ? 1 : 0 });
      noArt(() => { if (flick > 0 && flick < 1 || (u > 1.1 && u < 1.45)) { ctx.save(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.globalAlpha = 1 - clamp((u - 1.25) / 0.25);
        for (let i = 0; i < 3; i++) { const a = -2.2 + i * 0.45; ctx.beginPath(); ctx.moveTo(tipX - 40 + Math.cos(a) * 60, tipY + Math.sin(a) * 60); ctx.lineTo(tipX - 40 + Math.cos(a) * 110, tipY + Math.sin(a) * 110); ctx.stroke(); } ctx.restore(); } });
      // 指尖的味
      scent(tipX - 20, tipY - 20, 160, 380, clamp((u - 1.3) / 0.5));
      finger(tipX, tipY, 3.1, -0.75 + flick * 0.35);
      // 小癸：两股味在中间汇合的地方冒出来
      const born = clamp((u - 2.2) / 0.4);
      if (born > 0.01) { const mx = 610, my = 470 + Math.sin(T * 2.5) * 12; popAt(mx, my, born, () => mol(mx, my, 105, u > 3.1 ? 'smug' : 'joy', { look: [-0.5, 0.4] })); }
      drift(bx + 40, by - 200, 600, 520, clamp((u - 1.5) / 1.2), 7, SCENT, 30);
    } else {
      bug(860, 720, 190, { rot: 0.5, walk: 0.6 });
      scent(820, 640, 120, 260, 0.6);
      const my = 520 + Math.sin(T * 2.5) * 12;
      mol(590, my, 100, 'happy', { look: [-0.4, 0.3] });
      drift(bx + 40, by - 200, 590, my + 40, (S.u * 0.4) % 1, 6, SCENT, 50);
    }
    ctx.restore();
  };

  // ======================================================================================= twins：撞了香水
  // 0 香菜叶一揉，飘出来最多的分子，叫反式二癸烯醛  1 臭屁虫一受惊，喷出一股，主力里也有它  2 撞了同一瓶香水（各自造出来的）  3 你以为一香一臭？是同一个它，挺冤（反转）
  HERO.twins = S => {
    T = S.t;
    const t = S.t, c1 = E.out(S.B(1, 0.5)), c2 = E.io(S.B(2, 0.6)), c3 = E.io(S.B(3, 0.6));
    const L = { x: 90, y: 270, w: 430, h: 420 }, R = { x: 560, y: 270, w: 430, h: 420 };
    // ---------- 上：两张实拍 ----------
    const photo = (r, key, k, zoom, focus, cap, capCol) => {
      if (k <= 0.01) return;
      const sc = 0.85 + 0.15 * E.back(clamp(k));
      ctx.save(); ctx.translate(r.x + r.w / 2, r.y + r.h / 2); ctx.scale(sc, sc); ctx.translate(-(r.x + r.w / 2), -(r.y + r.h / 2)); ctx.globalAlpha *= clamp(k * 2);
      card({ x: r.x - 10, y: r.y - 10, w: r.w + 20, h: r.h + 20 }, { bg: '#FFFFFF' });
      ctx.save(); rr(r, 18); ctx.clip(); img(key, r, { fit: 'cover', zoom, focus }); ctx.restore();
      credit(key, r.x + r.w - 8, r.y + r.h - 10, { size: 18 });
      chip(cap, r.x + r.w / 2, r.y + r.h + 46, capCol, 1, 34, '#FFFFFF');
      ctx.restore();
    };
    photo(L, 'cilantro', S.B(0, 0.5), 1.15, [0.45, 0.5], '香菜 · 实拍', LEAF2);
    photo(R, 'bug', S.B(1, 0.5), 1.45, [0.55, 0.45], '臭屁虫（茶翅蝽）· 实拍', BUG2);
    // 反转时两张卡上各盖一个字：香 / 臭
    popAt(L.x + 70, L.y + 60, S.W(3, '一个香', 0.35), () => chip('香', L.x + 70, L.y + 60, OKC, 1, 56, '#FFFFFF'));
    popAt(R.x + R.w - 70, R.y + 60, S.W(3, '一个臭', 0.35), () => chip('臭', R.x + R.w - 70, R.y + 60, RED, 1, 56, '#FFFFFF'));

    // ---------- 下：小癸 ----------
    const rub = S.W(0, '一揉', 0.4), named = S.W(0, '反式', 0.4);
    const spray = S.W(1, '喷出', 0.4), also = S.W(1, '也有它', 0.35);
    const LX = 340, RX = 740, MY = 1010;
    // 香菜那边：一揉，颗粒飘下来聚成小癸
    if (c3 < 1) {
      drift(L.x + L.w / 2, L.y + L.h - 60, LX, MY, rub * (1 - c2), 9, SCENT, 3);
      drift(R.x + R.w / 2, R.y + R.h - 40, RX, MY, spray * (1 - c2), 9, '#B08A5A', 90);
    }
    const merge = c3, lx = lerp(LX, CX, merge), rx = lerp(RX, CX, merge);
    const born1 = clamp(rub * 1.3 - 0.3), born2 = clamp(spray * 1.3 - 0.3);
    const tw = S.W(3, '同一个', 0.5);
    const m1 = c3 > 0.5 ? (tw > 0.3 ? 'sad' : 'surprised') : c2 > 0.3 ? 'happy' : 'smug';
    if (born1 > 0.01 && merge < 0.98) popAt(lx, MY, born1, () => mol(lx, MY + Math.sin(T * 2.4) * 10, 92, born2 > 0.5 && c2 < 0.3 ? 'surprised' : m1, { look: [0.6, -0.2], seed: 2, flip: true, tail: 6 }));
    if (born2 > 0.01 && merge < 0.98) popAt(rx, MY, born2, () => mol(rx, MY + Math.sin(T * 2.4 + 1) * 10, 92, c2 > 0.3 ? 'happy' : 'surprised', { look: [-0.6, -0.2], seed: 5, tail: 6 }));
    if (merge > 0.6) { const k = clamp((merge - 0.6) / 0.4); popAt(CX, MY, k, () => mol(CX, MY + Math.sin(T * 2.4) * 10, 120, m1, { look: [0, -0.3], seed: 7 })); }
    if (tw > 0.3 && !S.cover) emote('sweat', CX + 120, MY - 120, clamp((tw - 0.3) * 3), { size: 70 });
    // 名字
    popAt(LX, MY + 175, named * (1 - c2), () => chip('反式-2-癸烯醛', LX, MY + 175, MOL2, 1, 36, '#FFFFFF'));
    popAt(RX, MY + 175, also * (1 - c2), () => chip('也是它', RX, MY + 175, BUG2, 1, 40, '#FFFFFF'));
    if (!S.cover) bubble('香吧～', LX + 20, MY - 150, { k: E.out(S.W(0, '癸烯醛', 0.35)) * (1 - S.B(1, 0.3)), side: 1, size: 44 });
    // 2：一瓶香水往两边喷
    fade(c2 * (1 - c3), () => {
      const sp = (S.u * 0.9) % 1;
      bottle(CX, 900, 150, 'C10');
      noArt(() => { ctx.save(); ctx.fillStyle = SCENT; for (let i = 0; i < 10; i++) { const f = (sp + i / 10) % 1, sg = i % 2 ? 1 : -1; ctx.globalAlpha = 0.6 * (1 - f); ell(CX + sg * (40 + f * 330), 760 - Math.sin(f * Math.PI) * 60 + (h1(i) - 0.5) * 40, 10 + f * 8, 10 + f * 8); } ctx.restore(); });
      popAt(CX, 1230, S.W(2, '同一瓶', 0.35), () => chip('撞了同一瓶香水', CX, 1230, COL.accent, 1, 44));
    });
    // 3：并成一个
    fade(c3, () => {
      noArt(() => { arrow(L.x + L.w / 2, L.y + L.h + 90, CX - 130, MY - 80, OKC, 10, 1, 26); arrow(R.x + R.w / 2, R.y + R.h + 90, CX + 130, MY - 80, RED, 10, 1, 26); });
      popAt(CX, 1230, S.W(3, '同一个', 0.35), () => chip('同一种分子', CX, 1230, COL.hot, 1, 50));
      if (!S.cover) bubble('冤啊！', CX + 40, MY - 170, { k: E.out(S.W(3, '挨骂', 0.35)) * (1 - S.F(3, 0.99, 0.3)), side: 1, size: 48 });
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

  // ======================================================================================= noses：两种鼻子
  // 0 有人爱有人恨？和一个闻这类分子的基因有关，但不全是它  1 一项调查里，东亚人约五个有一个讨厌；第二种不算挑食  2 古希腊：名字很可能来自“臭虫”  3 看一眼纱窗，它们正往屋里钻；用纸兜走，别捏
  HERO.noses = S => {
    T = S.t;
    const t = S.t, c1 = E.io(S.B(1, 0.5)), c2 = E.io(S.B(2, 0.5)), c3 = E.io(S.B(3, 0.5));
    // ---- 0–1：两个人闻同一个小癸
    fade(1 - c2, () => {
      const love = S.W(0, '爱', 0.35), hate = S.W(0, '恨', 0.35);
      const my = 520 + Math.sin(T * 2.5) * 10;
      noArt(() => { ctx.save(); ctx.strokeStyle = SCENT; ctx.lineWidth = 8; ctx.setLineDash([16, 14]); ctx.lineDashOffset = -T * 40; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.moveTo(CX - 110, my); ctx.lineTo(300, 540); ctx.stroke(); ctx.beginPath(); ctx.moveTo(CX + 110, my); ctx.lineTo(780, 540); ctx.stroke(); ctx.restore(); });
      head(200, 560, 240, 1, love > 0.3 ? 'joy' : 'neutral');
      head(880, 560, 240, -1, hate > 0.3 ? 'angry' : 'neutral');
      mol(CX, my - 40, 85, hate > 0.3 ? 'surprised' : 'happy', { look: [0, 0.3], seed: 8, tail: 3 });
      if (!S.cover) { emote('heart', 300, 380, love, { size: 70 }); emote('sweat', 990, 400, hate, { size: 70 }); }
      popAt(200, 790, love, () => chip('清香', 200, 790, OKC, 1, 44, '#FFFFFF'));
      popAt(880, 790, hate, () => chip('臭虫味', 880, 790, RED, 1, 44, '#FFFFFF'));
      // 基因：一段双螺旋，其中一格亮起来
      fade((1 - c1) * S.W(0, '基因', 0.4), () => {
        const gy = 1010, gx0 = 130, gx1 = 950;
        noArt(() => { ctx.save(); ctx.lineWidth = 10; ctx.lineCap = 'round';
          for (const [ph, col] of [[0, DNA1], [Math.PI, DNA2]]) { ctx.strokeStyle = col; ctx.beginPath(); for (let x = gx0; x <= gx1; x += 8) ctx.lineTo(x, gy + Math.sin((x - gx0) / 70 + ph + T * 1.2) * 60); ctx.stroke(); }
          for (let x = gx0 + 20, i = 0; x < gx1; x += 44, i++) { const y1 = gy + Math.sin((x - gx0) / 70 + T * 1.2) * 60, y2 = gy + Math.sin((x - gx0) / 70 + Math.PI + T * 1.2) * 60;
            ctx.strokeStyle = i === 9 ? COL.hot : 'rgba(80,80,80,0.35)'; ctx.lineWidth = i === 9 ? 14 : 6; ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); }
          ctx.restore(); });
        chip('一个嗅觉基因 OR6A2', CX, 1130, COL.panel, 1, 38, COL.ink);
        popAt(CX, 1230, S.W(0, '不全是', 0.35), () => chip('有关 · 但不全是它', CX, 1230, COL.hot, 1, 40));
      });
      // 1：五个人里一个
      fade(c1, () => {
        const y = 1060;
        for (let i = 0; i < 5; i++) { const x = 170 + i * 185, bad = i === 3, k = S.F(1, 0.1 + i * 0.06, 0.3);
          popAt(x, y, k, () => { ctx.fillStyle = bad ? RED : '#9AA88C'; ell(x, y - 70, 40, 40); rr({ x: x - 52, y: y - 20, w: 104, h: 120 }, 40); ctx.fill();
            if (bad) noArt(() => { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 16, y - 82); ctx.lineTo(x + 16, y - 58); ctx.moveTo(x + 16, y - 82); ctx.lineTo(x - 16, y - 58); ctx.stroke(); }); }); }
        popAt(CX, 1230, S.W(1, '五个', 0.35), () => chip('约 1/5 说讨厌 · 一项调查', CX, 1230, COL.panel, 1, 38, RED));
        popAt(CX, 900, S.W(1, '挑食', 0.35), () => chip('第二种 ≠ 挑食', CX, 900, COL.accent, 1, 44));
      });
    });
    // ---- 2：古希腊
    fade(c2 * (1 - c3), () => {
      const sx = 120, sy = 330, sw = 840, sh = 560, unroll = E.out(S.B(2, 0.8));
      ctx.fillStyle = '#F1DFB2'; rr({ x: sx, y: sy, w: sw * unroll, h: sh }, 20); ctx.fill();
      ctx.fillStyle = '#D9BE82'; ell(sx, sy + sh / 2, 34, sh / 2); ell(sx + sw * unroll, sy + sh / 2, 34, sh / 2);
      fade(clamp(unroll * 2 - 1), () => {
        txt('κόρις', sx + sw / 2, sy + 200, { size: 150, weight: 700, fam: F.serif, color: COL.ink, align: 'center', base: 'middle' });
        popAt(sx + sw / 2, sy + 400, S.W(2, '臭虫', 0.35), () => chip('古希腊语 · 臭虫', sx + sw / 2, sy + 400, BUG2, 1, 46, '#FFFFFF'));
      });
      sprig(280, 1120, 170, -0.2);
      noArt(() => arrow(400, 1080, 640, 1030, COL.ink, 8, S.W(2, '名字', 0.4), 24));
      chip('coriander 香菜', 790, 1030, LEAF2, S.W(2, '名字', 0.4), 38, '#FFFFFF');
      mol(860, 1200, 70, S.W(2, '早', 0.4) > 0.5 ? 'surprised' : 'neutral', { look: [-0.6, -0.3], seed: 9 });
    });
    // ---- 3：纱窗上的臭屁虫，用纸兜走
    fade(c3, () => {
      const win = { x: 90, y: 280, w: 900, h: 700 };
      screen(win);
      const crawl = clamp((t - S.beat(3)) / 2.6), scoop = S.W(3, '纸', 0.8);
      const bx = lerp(700, 560, crawl) - scoop * 120, by = lerp(780, 560, crawl) - scoop * 60;
      bug(bx, by, 260, { rot: -0.35 + scoop * 0.2, walk: 1 - scoop });
      // 纸巾从右边兜过来
      if (scoop > 0.01) { const px = lerp(1150, bx + 90, E.out(scoop)), py = by + 40;
        ctx.save(); ctx.translate(px, py); ctx.rotate(-0.25); ctx.fillStyle = '#FFFFFF'; rr({ x: -40, y: -170, w: 300, h: 300 }, 20); ctx.fill();
        noArt(() => { ctx.strokeStyle = '#D8D2C4'; ctx.lineWidth = 4; for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-40, -170 + i * 75); ctx.lineTo(260, -170 + i * 75); ctx.stroke(); } });
        ctx.restore(); }
      popAt(330, 1060, S.W(3, '往屋里钻', 0.35), () => chip('天凉了 · 往屋里钻', 330, 1060, COL.panel, 1, 40, COL.ink));
      popAt(CX, 1200, S.W(3, '别捏', 0.35), () => chip('用纸兜走 · 别捏', CX, 1200, COL.hot, 1, 46));
      // 捏它就喷：一个打叉的小捏手势
      popAt(860, 1060, S.W(3, '别捏', 0.35), () => noArt(() => { ctx.strokeStyle = RED; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(820, 1020); ctx.lineTo(900, 1100); ctx.moveTo(900, 1020); ctx.lineTo(820, 1100); ctx.stroke(); }));
    });
    txt('示意', 100, 1300, { size: 28, color: COL.dim });
  };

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
