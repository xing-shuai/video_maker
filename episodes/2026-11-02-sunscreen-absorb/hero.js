'use strict';
// 防晒霜是怎么挡住太阳的 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 sky + 画风 flat。
// 结构：一条主线（line）。具体问题（抹开就看不见的这一层，怎么挡的？）→ 钻进手背：没抹时紫外线钻进细胞、伤到基因（停一拍）
//   → 抹上一层，里面挤满小分子 → 紫外线撞上来被一个分子整个吞下（停一拍）→ 变成一丁点热散掉，又接下一束
//   → 反转：氧化锌、二氧化钛也不是镜子，弹回去的只有约 5%（停一拍）→ 一句限定：得抹够厚，按平常抹的量 SPF50 最多剩四成 → 回到手背那一刻。
// 角色：防晒霜里的一个小分子（六边形，有脸），吞下紫外线时一愣、热得发晕冒汗、缓过来又笑；抹太薄时它一个吞不过来，吓坏了。
// moment：手背特写（第一视角），一管防晒霜挤出一坨白的，另一只手的食指伸进来抹开，抹着抹着就看不见了；远处是山和太阳。
//   结尾：同一只手背上抹了厚厚一层（亮亮的），紫外线落下来，碰到这层就没了，冒一小团热气。
(() => {
  const CX = W / 2;
  const SKIN = '#F2C29B', SKIN_DK = '#D99F74', SKIN_EP = '#F6D2B4', DERM = '#EDB394', BURN = '#E8564A',
    SLEEVE = '#2E8C6A', SLEEVE2 = '#1F6E8C', UV = '#7B3FE4', UV2 = '#B99BFF', HEAT = '#FF7A2E', SUNC = '#FFC233',
    SKY1 = '#7DC3F0', SKY2 = '#DDF1FF', HILL1 = '#79BE86', HILL2 = '#4F9C6B', CREAM = '#FFFFFF', TUBE = '#F4F7FA', CAP = '#FF8A2A', ZNO = '#F4F6F8';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 36, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  let T = 0;

  // ---------- 一束紫外线：一段带箭头的紫色波浪，从 (x0,y0) 飞向 (x1,y1)，p 是飞到了哪儿 ----------
  function photon(x0, y0, x1, y1, p, a = 1, lw = 9, len = 150) {
    if (p <= 0 || a <= 0.01) return;
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux;
    const hx = x0 + dx * p, hy = y0 + dy * p, l = Math.min(len, L * p);
    ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = UV; ctx.fillStyle = UV; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) { const s = l * i / 28, amp = lw * 1.7 * Math.sin(Math.PI * i / 28), w = Math.sin(s * 0.11 + T * 9) * amp;
      const x = hx - ux * (s + lw) + nx * w, y = hy - uy * (s + lw) + ny * w; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
    ctx.stroke();
    const hs = lw * 2.4; ctx.beginPath(); ctx.moveTo(hx + ux * hs * 0.6, hy + uy * hs * 0.6); ctx.lineTo(hx - ux * hs + nx * hs * 0.8, hy - uy * hs + ny * hs * 0.8); ctx.lineTo(hx - ux * hs - nx * hs * 0.8, hy - uy * hs - ny * hs * 0.8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // 一小团往上飘的热气（橙色的弯线），k 0..1 是飘到了哪
  function heat(x, y, k, s = 1) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= Math.sin(k * Math.PI); ctx.strokeStyle = HEAT; ctx.lineWidth = 7 * s; ctx.lineCap = 'round';
    for (let j = -1; j <= 1; j++) { ctx.beginPath(); for (let i = 0; i <= 10; i++) { const yy = y - k * 90 * s - i * 7 * s; ctx.lineTo(x + j * 24 * s + Math.sin(i * 0.9 + k * 8 + j) * 9 * s, yy); } ctx.stroke(); }
    ctx.restore();
  }
  // 一个闪光：撞上的那一下
  function flash(x, y, k, col, r = 46) {
    if (k <= 0 || k >= 1) return;
    ctx.save(); ctx.globalAlpha *= (1 - k); ctx.strokeStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 + 0.3, r0 = r * (0.3 + k * 0.6), r1 = r * (0.7 + k); ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); ctx.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); ctx.stroke(); }
    ctx.restore();
  }
  // ---------- 防晒剂分子：一个六边形环带两根小尾巴；ex 0..1 是被紫外线“撑”起来多少（变紫、发亮） ----------
  function hexPath(x, y, r) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); }
  function mol(x, y, r, ex = 0, a = 1, rot = 0) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.rotate(rot);
    ctx.strokeStyle = mix('#8A7BB8', UV, ex); ctx.lineWidth = Math.max(4, r * 0.11); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(r * 0.87, -r * 0.5); ctx.lineTo(r * 1.45, -r * 0.85); ctx.moveTo(-r * 0.87, r * 0.5); ctx.lineTo(-r * 1.45, r * 0.85); ctx.stroke();
    if (ex > 0.05) { ctx.save(); ctx.globalAlpha *= ex * 0.45; ctx.fillStyle = UV2; ell(0, 0, r * 1.5, r * 1.5); ctx.restore(); }
    hexPath(0, 0, r); ctx.fillStyle = mix('#F3EEFF', UV2, ex); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ---------- 手背（第一视角）：ART.hand 放大，palm 中心在 (cx, cy)；burn 0..1 晒红 ----------
  function backHand(cx, cy, s, rot, burn = 0) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-50, -87);
    ctx.fillStyle = SLEEVE; rr({ x: 22, y: 112, w: 56, h: 300 }, 10); ctx.fill();
    ART.hand.draw({ skin: mix(SKIN, BURN, burn * 0.5), skinDk: SKIN_DK, sleeve: SLEEVE });
    ctx.fillStyle = SLEEVE2; ctx.globalAlpha *= 0.35; rr({ x: 22, y: 118, w: 56, h: 8 }, 4); ctx.fill();
    ctx.restore();
  }
  // 另一只手伸出食指，指尖在 (tx, ty)
  function pointHand(tx, ty, s, rot) {
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-37.5, -6);
    ctx.fillStyle = SLEEVE; rr({ x: 28, y: 112, w: 52, h: 300 }, 10); ctx.fill();
    ART.point.draw({ skin: SKIN, skinDk: SKIN_DK, sleeve: SLEEVE });
    ctx.restore();
  }
  // 一坨防晒霜：m 1 是刚挤出来的一坨，0 是抹开了；sheen 是抹开后那层亮光
  function creamBlob(x, y, m, sheen, rx = 150, ry = 110) {
    if (sheen > 0.01) { ctx.save(); ctx.globalAlpha *= sheen; ctx.fillStyle = CREAM; ell(x, y, rx, ry);
      ctx.globalAlpha *= 0.9; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(x - rx * 0.2, y - ry * 0.2, rx * 0.6, 3.6, 4.6); ctx.stroke(); ctx.restore(); }
    if (m > 0.01) { ctx.save(); ctx.fillStyle = CREAM; ctx.translate(x, y); ctx.scale(1 + (1 - m) * 0.8, m);
      ctx.beginPath(); ctx.moveTo(-70, 30); ctx.bezierCurveTo(-80, -30, -30, -60, 0, -86); ctx.bezierCurveTo(10, -60, 70, -40, 72, 26); ctx.bezierCurveTo(60, 56, -60, 56, -70, 30); ctx.fill();
      ctx.strokeStyle = '#D6E2EC'; ctx.lineWidth = 5; ctx.stroke();
      ctx.fillStyle = '#E6EEF5'; ell(26, 20, 26, 14); ctx.restore(); }
  }
  // 一管防晒霜（斜着，管口朝下指向 (nx, ny)）
  function tube(nx, ny, a = 1) {
    fade(a, () => { ctx.save(); ctx.translate(nx, ny); ctx.rotate(-0.55);
      ctx.fillStyle = CAP; rr({ x: -26, y: -70, w: 52, h: 70 }, 12); ctx.fill();
      ctx.fillStyle = TUBE; ctx.beginPath(); ctx.moveTo(-80, -70); ctx.lineTo(80, -70); ctx.lineTo(96, -420); ctx.lineTo(-96, -420); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#B8C8D6'; ctx.lineWidth = 6; ctx.stroke();
      ctx.fillStyle = SUNC; ell(0, -250, 46, 46); ctx.fillStyle = CAP; rr({ x: -60, y: -170, w: 120, h: 20 }, 10); ctx.fill();
      ctx.restore(); });
  }
  function sun(x, y, r, a = 1) {
    fade(a, () => { ctx.save(); ctx.strokeStyle = SUNC; ctx.lineWidth = 12; ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + T * 0.2, r0 = r * 1.25, r1 = r * (1.55 + 0.08 * Math.sin(T * 3 + i)); ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r0, y + Math.sin(an) * r0); ctx.lineTo(x + Math.cos(an) * r1, y + Math.sin(an) * r1); ctx.stroke(); }
      ctx.restore(); ctx.fillStyle = SUNC; ell(x, y, r, r); ctx.fillStyle = '#FFE08A'; ell(x - r * 0.25, y - r * 0.25, r * 0.45, r * 0.45); });
  }
  function landscape() {
    const g = ctx.createLinearGradient(0, 0, 0, 1340); g.addColorStop(0, SKY1); g.addColorStop(1, SKY2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = HILL1; ctx.beginPath(); ctx.moveTo(0, 1060); ctx.lineTo(220, 900); ctx.lineTo(420, 1010); ctx.lineTo(640, 860); ctx.lineTo(900, 1000); ctx.lineTo(W, 930); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = HILL2; ctx.beginPath(); ctx.moveTo(0, 1180); ctx.lineTo(300, 1080); ctx.lineTo(620, 1170); ctx.lineTo(W, 1060); ctx.lineTo(W, H); ctx.lineTo(0, H); ctx.closePath(); ctx.fill();
  }

  // ======================================================================================= moment：手背上抹防晒霜
  // 开场（'open'）：0–0.5 秒管子挤出一坨；0.6–1.0 秒食指伸进来；1.0–2.6 秒打圈抹开，越抹越看不见；2.6–3.1 秒手指缩走；3 秒以后几道淡紫的光落下来，碰到手背就没了。
  // 结尾（'close'）：同一只手背，抹了厚厚一层（亮亮的白），紫外线落下来碰到这层就没了，冒一小团热。
  const PALM = { x: 470, y: 820 }, HS = 5.6, HROT = 0.28;
  HERO.moment = S => {
    T = S.t;
    const close = S.moment === 'close', u = S.u;
    landscape();
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    sun(860, 380, 92);
    backHand(PALM.x, PALM.y + 120, HS, HROT);
    const bx = PALM.x + 14, by = PALM.y + 90;
    if (close) {
      creamBlob(bx, by, 0, 0.82, 190, 140);
      // 紫外线落下来，碰到这一层就没了
      for (let k = 0; k < 4; k++) { const f = ((u * 0.6 + k / 4) % 1), tx = bx - 120 + k * 80, ty = by - 60 + (k % 2) * 30;
        if (f < 0.7) photon(860 - 60, 380 + 70, tx, ty, f / 0.7, 0.9, 8, 120); else { heat(tx, ty - 10, (f - 0.7) / 0.3, 0.8); } }
    } else {
      const squeeze = E.out(clamp(u / 0.45)), tubeA = 1 - E.io(clamp((u - 1.3) / 0.4));
      const reach = E.out(clamp((u - 0.7) / 0.4)) * (1 - E.io(clamp((u - 2.6) / 0.5)));
      const rub = clamp((u - 1.0) / 1.6);
      const m = squeeze * (1 - E.io(rub)), sheen = clamp(rub * 2) * 0.5 * (1 - 0.7 * E.io(clamp((u - 1.6) / 1.0)));
      creamBlob(bx, by, m, sheen, 180, 130);
      if (tubeA > 0.01) tube(bx + 30 + (1 - tubeA) * 200, by - 110 - (1 - tubeA) * 300, tubeA);
      if (reach > 0.01) {
        const an = rub * Math.PI * 6, tx = bx + Math.cos(an) * 90 * (rub > 0 ? 1 : 0), ty = by + Math.sin(an) * 50 * (rub > 0 ? 1 : 0);
        pointHand(lerp(1250, tx, reach), lerp(1700, ty, reach), 5.2, -0.62);
      }
      // 3 秒以后：几道淡紫的光落下来，碰到手背就没了
      const late = clamp((u - 3.2) / 0.8);
      if (late > 0) for (let k = 0; k < 3; k++) { const f = ((u * 0.5 + k / 3) % 1), tx = bx - 100 + k * 100, ty = by - 40 + (k % 2) * 30;
        if (f < 0.75) photon(800, 450, tx, ty, f / 0.75, 0.55 * late, 7, 110); }
    }
    ctx.restore();
  };

  // ======================================================================================= eat：钻进手背看看
  // 上：太阳；中：皮肤表面（抹上以后多一层防晒霜，里面挤满小分子）；下：皮肤里的一排细胞，中间那个的细胞核里有一段基因（双螺旋）。
  // 0 紫外线从太阳飞下来，钻进皮肤（标签：紫外线 · 看不见）  1 打在细胞核的基因上，闪红；皮肤泛红（伤到基因 / 晒红）（停一拍）
  // 2 一层防晒霜铺上来，分子一个个冒出来，红退下去  3 一束紫外线扑向那个有脸的分子，被一口吞下：它变紫、愣住（停一拍）
  // 4 冒出一小团热、它晕乎乎冒汗，缓过来笑了，又一束飞来又被吞下
  const SURF = 780, LAY = 130, SUNP = { x: 200, y: 400 }, CELLS = [150, 345, 540, 735, 930], CY = SURF + 120, HM = { x: 540, y: SURF - 66 };
  const MOLS = []; for (let i = 0; i < 10; i++) { const x = 110 + i * 95; if (Math.abs(x - HM.x) < 110) continue; MOLS.push({ x, y: SURF - LAY / 2 + (i % 2 ? 26 : -26), r: 32, rot: h1(i * 5) * 1 }); }
  function skin(burn, y0 = SURF) {
    ctx.fillStyle = DERM; ctx.fillRect(0, y0 + 230, W, H);
    ctx.fillStyle = mix(SKIN_EP, BURN, burn * 0.45); ctx.fillRect(0, y0, W, 240);
    ctx.save(); ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 5; ctx.globalAlpha *= 0.5; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-20, y0 + 300 + i * 70); for (let x = 0; x <= W + 40; x += 60) ctx.lineTo(x, y0 + 300 + i * 70 + Math.sin(x * 0.01 + i) * 16); ctx.stroke(); } ctx.restore();
    ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, y0); ctx.lineTo(W, y0); ctx.stroke();
  }
  function cell(x, y, hurt, hot) {
    ctx.fillStyle = '#FBE3CF'; ell(x, y, 88, 74); ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(x, y, 88, 74, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = mix('#E8B49A', BURN, hot * 0.6); ell(x, y, 40, 36);
    // 细胞核里的一段基因：两条拧在一起的线；hurt 时中间断开、变红
    ctx.save(); ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const ph of [0, Math.PI]) { ctx.strokeStyle = mix('#5A3A8A', BURN, hurt); ctx.beginPath();
      for (let i = 0; i <= 20; i++) { const xx = x - 28 + i * 2.8, kink = hurt * (i > 8 && i < 12 ? 10 : 0), yy = y + Math.sin(i * 0.62 + ph) * 13 + kink * (ph ? 1 : -1); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
    ctx.restore();
  }
  // 一串定时飞下来的紫外线：从 tA 到 tB，每 every 秒一束，飞 fl 秒到 target(k)；落地后 hit(k, 0..1)
  function stream(t, tA, tB, every, fl, target, hit) {
    const k0 = Math.max(0, Math.floor((t - tA - fl - 0.8) / every)), k1 = Math.floor((Math.min(t, tB) - tA) / every);
    for (let k = k0; k <= k1; k++) { const tk = tA + k * every; if (tk > tB) break; const age = t - tk; if (age < 0) continue; const g = target(k);
      if (age < fl) photon(g.x0, g.y0, g.x, g.y, E.sm(age / fl), 1, 9, 140); else if (age < fl + 0.8) hit(k, (age - fl) / 0.8, g); }
  }
  HERO.eat = S => {
    T = S.t; const t = S.t;
    const layK = E.out(S.B(2, 0.9)), burn = clamp(S.B(1, 1.6)) * (1 - S.B(2, 1.0, 0.4));
    const hurt = S.W(1, '基因', 0.4) * (1 - S.B(2, 0.8, 0.6));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const g = ctx.createLinearGradient(0, 240, 0, SURF); g.addColorStop(0, SKY1); g.addColorStop(1, SKY2); ctx.fillStyle = g; ctx.fillRect(0, 0, W, SURF);
    sun(SUNP.x, SUNP.y, 90);
    skin(burn);
    CELLS.forEach((x, i) => cell(x, CY, i === 2 ? hurt : 0, i === 2 ? hurt : burn * 0.5));
    // 防晒霜那一层
    if (layK > 0.01) {
      ctx.save(); ctx.globalAlpha *= 0.85 * layK; ctx.fillStyle = CREAM; ctx.fillRect(0, SURF - LAY * layK, W, LAY * layK); ctx.restore();
      ctx.strokeStyle = '#C9D8E6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, SURF - LAY * layK); ctx.lineTo(W, SURF - LAY * layK); ctx.stroke();
      MOLS.forEach((m, i) => { const a = E.out(S.F(2, 0.25 + i * 0.06, 0.4)); mol(m.x, m.y, m.r * pop(a), 0, a > 0.01 ? 1 : 0, m.rot); });
    }
    // 没抹之前：紫外线钻进细胞
    stream(t, S.beat(0) + 0.5, S.beat(2) - 0.3, 0.6, 0.9, k => { const x = CELLS[(k * 2 + 2) % 5]; return { x0: SUNP.x + 80, y0: SUNP.y + 80, x, y: CY - 14 }; },
      (k, f, gg) => flash(gg.x, gg.y + 14, f, BURN, 50));
    // 抹上以后：落在别的分子上，分子一亮、冒热
    stream(t, S.beat(2) + 1.2, S.t1, 0.75, 0.85, k => { const m = MOLS[(k * 3 + 1) % MOLS.length]; return { x0: SUNP.x + 80, y0: SUNP.y + 80, x: m.x, y: m.y - m.r * 0.9 }; },
      (k, f, gg) => { const m = MOLS[(k * 3 + 1) % MOLS.length]; mol(m.x, m.y, m.r, (1 - f) * 0.9, 1, m.rot); heat(m.x, m.y - 30, f, 0.6); });
    // 主角分子
    const hA = E.out(S.F(2, 0.55, 0.5));
    const fly1 = clamp(S.B(3, 1.1, 0.1)), eat1 = S.W(3, '吞', 0.35);
    const hot = S.W(4, '热', 0.5), calm = S.W(4, '缓过来', 0.5);
    const fly2 = S.W(4, '接下一束', 0.7);
    let ex = eat1 * (1 - hot * 0.7 - calm * 0.3); if (fly2 >= 1) ex = Math.max(ex, 0.8);
    if (hA > 0.01) {
      mol(HM.x, HM.y, 70 * pop(hA), ex, 1, 0);
      let mood = 'neutral', talk = 0;
      if (fly1 > 0.6 && eat1 < 0.05) { mood = 'surprised'; talk = 0.9; }
      if (eat1 > 0.05) mood = 'surprised';
      if (hot > 0.1) mood = 'dizzy';
      if (calm > 0.3) mood = 'happy';
      if (fly2 > 0.7) { mood = 'surprised'; talk = 0.8; }
      face(HM.x, HM.y + 4, 54 * pop(hA), mood, { look: fly1 < 1 || (fly2 > 0 && fly2 < 1) ? [-0.7, -0.6] : [0, 0], talk, alpha: clamp(hA * 2) });
      if (!S.cover) {
        emote('bang', HM.x + 70, HM.y - 90, E.out(eat1) * (1 - hot), { size: 60 });
        emote('sweat', HM.x + 74, HM.y - 70, hot * (1 - calm), { size: 60 });
      }
      for (let j = 0; j < 3; j++) heat(HM.x - 40 + j * 40, HM.y - 70, clamp(hot * 1.4 - j * 0.15), 1);
    }
    if (fly1 > 0 && eat1 < 1) photon(SUNP.x + 90, SUNP.y + 90, HM.x - 10, HM.y - 40, E.io(fly1), 1 - eat1, 12, 180);
    if (fly2 > 0) photon(SUNP.x + 90, SUNP.y + 90, HM.x - 10, HM.y - 40, E.io(fly2), 1 - clamp((fly2 - 0.95) * 20), 12, 180);
    ctx.restore();
    // 标签
    popAt(560, 470, S.W(0, '紫外线', 0.35) * (1 - S.B(2, 0.4)), () => chip('紫外线 · 看不见', 600, 470, UV, 1, 36, '#FFFFFF'));
    popAt(870, 300, S.B(0, 0.4) * (1 - S.B(2, 0.4)), () => chip('手背 · 放大', 860, 300, COL.panel, 1, 30, COL.ink));
    popAt(780, SURF - 50, S.B(0, 0.4, 0.2) * (1 - S.B(2, 0.4)), () => chip('还没抹防晒', 800, SURF - 50, COL.panel, 1, 40, COL.ink));
    popAt(540, CY + 140, S.W(1, '基因', 0.35) * (1 - S.B(2, 0.4)), () => chip('伤到基因', 540, CY + 150, BURN, 1, 42, '#FFFFFF'));
    popAt(800, SURF + 330, S.W(1, '晒红', 0.35) * (1 - S.B(2, 0.4)), () => chip('晒红 · 晒伤', 800, SURF + 330, COL.panel, 1, 42, BURN));
    popAt(250, SURF - LAY - 50, S.W(2, '薄薄一层', 0.35), () => chip('防晒霜 · 薄薄一层', 300, SURF - LAY - 54, COL.panel, 1, 32, COL.ink));
    popAt(820, 560, S.W(3, '吞', 0.35) * (1 - S.B(4, 0.3)), () => chip('一口吞下', 830, 560, UV, 1, 38, '#FFFFFF'));
    popAt(830, 560, S.W(4, '热', 0.35), () => chip('→ 一丁点热', 830, 560, HEAT, 1, 38, '#FFFFFF'));
  };

  // ======================================================================================= mirror：氧化锌是镜子吗
  // 0 上：氧化锌粉的实拍；下：常听说的样子——一面镜子把紫外线弹回去（打问号）（停一拍）
  // 1 上：一条 100 份的条，弹回去的只占 5% 左右；下：镜子换成一层氧化锌颗粒，二十束里只有一束被弹回去，其余被吞掉（停一拍）
  // 2 上：抹太薄 / 抹够厚 两格对比，太薄的那格有几束漏到皮肤上，那个分子吓坏了；下：标着 SPF50 的一格电量，只剩四成
  function grain(x, y, r, ex = 0, seed = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(h1(seed) * 3);
    if (ex > 0.05) { ctx.save(); ctx.globalAlpha *= ex * 0.5; ctx.fillStyle = UV2; ell(0, 0, r * 1.5, r * 1.4); ctx.restore(); }
    ctx.fillStyle = mix(ZNO, UV2, ex * 0.8); ctx.beginPath();
    for (let i = 0; i < 9; i++) { const a = i / 9 * Math.PI * 2, rr_ = r * (0.85 + 0.2 * h1(seed * 13 + i)); ctx.lineTo(Math.cos(a) * rr_, Math.sin(a) * rr_ * 0.8); } ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#9AA8B6'; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  }
  HERO.mirror = S => {
    T = S.t; const t = S.t;
    const photoA = 1 - E.io(S.B(1, 0.6)), barA = E.out(S.B(1, 0.6)) * (1 - E.io(S.B(2, 0.5))), cmpA = E.out(S.B(2, 0.6));
    const mirA = 1 - E.io(S.B(1, 0.6)), zA = E.out(S.B(1, 0.6)) * (1 - E.io(S.B(2, 0.5)));
    // ---------- 上：实拍 ----------
    fade(photoA, () => {
      const r = { x: 110, y: 280, w: 860, h: 560 };
      card({ x: r.x - 10, y: r.y - 10, w: r.w + 20, h: r.h + 20 }, { bg: COL.panel });
      img('zno', r, { fit: 'cover', rad: 18, zoom: 1.05 + 0.05 * S.B(0, 4) });
      chip('氧化锌粉 · 实拍', r.x + 200, r.y + r.h - 50, COL.panel, 1, 34, COL.ink);
      credit('zno', r.x + r.w - 10, r.y + r.h + 30);
    });
    // ---------- 下：常听说的镜子 ----------
    const LY = 1150;
    fade(mirA, () => {
      ctx.fillStyle = SKIN_EP; ctx.fillRect(110, LY + 40, 860, 130);
      ctx.fillStyle = '#C9D6E2'; rr({ x: 160, y: LY - 10, w: 760, h: 50 }, 12); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ctx.globalAlpha *= 0.8; rr({ x: 200, y: LY - 2, w: 180, h: 14 }, 7); ctx.fill(); ctx.globalAlpha /= 0.8;
      for (let k = 0; k < 3; k++) { const f = ((S.u * 0.55 + k / 3) % 1), x = 330 + k * 210;
        if (f < 0.5) photon(x - 160, 920, x, LY - 14, f / 0.5, 0.9, 8, 110); else photon(x, LY - 14, x + 160, 920, (f - 0.5) / 0.5, 0.9, 8, 110); }
      popAt(540, 950, S.W(0, '像镜子', 0.35), () => chip('常听说：像镜子？', 540, 950, COL.panel, 1, 38, COL.ink));
    });
    // ---------- 1 上：100 份紫外线的去向 ----------
    fade(barA, () => {
      const r = { x: 110, y: 440, w: 860, h: 120 }, rp = 0.05, grow = E.io(S.B(1, 1.2, 0.3));
      txt('撞上来的紫外线', r.x, r.y - 60, { size: 40, weight: 800, color: COL.ink, base: 'middle' });
      fillR(r, '#E7E2F7', 20);
      fillR({ x: r.x, y: r.y, w: r.w * (1 - rp) * grow, h: r.h }, UV, 20);
      fillR({ x: r.x + r.w * (1 - rp), y: r.y, w: r.w * rp, h: r.h }, BURN, 8, grow);
      popAt(r.x + r.w * 0.45, r.y + r.h / 2, S.W(1, '大部分', 0.4), () => txt('大部分 · 吞掉', r.x + r.w * 0.45, r.y + r.h / 2, { size: 48, weight: 900, color: '#FFFFFF', align: 'center', base: 'middle' }));
      popAt(r.x + r.w - 40, r.y + r.h + 90, S.W(1, '百分之五', 0.35), () => { txt('≈5%', r.x + r.w - 10, r.y + r.h + 96, { size: 96, weight: 900, fam: F.disp, color: BURN, align: 'right', base: 'middle' });
        txt('弹回去', r.x + r.w - 260, r.y + r.h + 100, { size: 38, weight: 800, color: BURN, align: 'right', base: 'middle' }); });
      // 被划掉的小镜子
      popAt(220, 300, S.B(1, 0.4, 0.1), () => { ctx.fillStyle = '#C9D6E2'; rr({ x: 150, y: 270, w: 140, h: 60 }, 10); ctx.fill(); line(140, 260, 300, 340, BURN, 12, 1); line(300, 260, 140, 340, BURN, 12, 1); txt('不是镜子', 330, 300, { size: 40, weight: 900, color: BURN, base: 'middle' }); });
    });
    // ---------- 1 下：一层氧化锌颗粒，二十束里一束被弹回去 ----------
    fade(zA, () => {
      ctx.fillStyle = SKIN_EP; ctx.fillRect(110, LY + 40, 860, 130);
      const gs = []; for (let i = 0; i < 9; i++) gs.push({ x: 160 + i * 95, y: LY + (i % 2 ? 6 : -18), r: 44 });
      const tA = S.beat(1) + 0.3, every = 0.22, fl = 0.55;
      const glow = new Array(gs.length).fill(0);
      for (let k = 0; k < 40; k++) { const tk = tA + k * every, age = t - tk; if (age < 0 || tk > S.beat(2)) break; const gi = (k * 4) % gs.length, gg = gs[gi], bounce = k % 20 === 7;
        const x0 = gg.x - 120, y0 = 900;
        if (age < fl) photon(x0, y0, gg.x, gg.y - 40, age / fl, 1, 8, 100);
        else if (bounce) { if (age < fl * 2.2) photon(gg.x, gg.y - 40, gg.x + 160, 880, (age - fl) / (fl * 1.2), 1, 8, 100); }
        else if (age < fl + 0.6) { glow[gi] = Math.max(glow[gi], 1 - (age - fl) / 0.6); heat(gg.x, gg.y - 40, (age - fl) / 0.6, 0.5); } }
      gs.forEach((gg, i) => grain(gg.x, gg.y, gg.r, glow[i], i + 3));
      popAt(540, 900, S.W(1, '实验测过', 0.35), () => chip('氧化锌颗粒', 540, 890, COL.panel, 1, 34, COL.ink));
    });
    // ---------- 2 上：太薄 vs 够厚 ----------
    fade(cmpA, () => {
      const P = [{ x: 90, thin: true, lab: '抹太薄' }, { x: 560, thin: false, lab: '抹够厚' }], pw = 430, py = 300, ph = 560;
      P.forEach((p, pi) => {
        card({ x: p.x, y: py, w: pw, h: ph }, { bg: COL.panel });
        ctx.save(); rr({ x: p.x, y: py, w: pw, h: ph }, 22); ctx.clip();
        const g = ctx.createLinearGradient(0, py, 0, py + ph); g.addColorStop(0, SKY2); g.addColorStop(1, '#FFFFFF'); ctx.fillStyle = g; ctx.fillRect(p.x, py, pw, ph);
        const sy = py + ph - 120, th = p.thin ? 40 : 130;
        ctx.fillStyle = SKIN_EP; ctx.fillRect(p.x, sy, pw, 120);
        ctx.globalAlpha *= 0.9; ctx.fillStyle = CREAM; ctx.fillRect(p.x, sy - th, pw, th); ctx.globalAlpha /= 0.9;
        const ms = []; const n = p.thin ? 3 : 10;
        for (let i = 0; i < n; i++) ms.push({ x: p.x + 60 + (i % (p.thin ? 3 : 5)) * (p.thin ? 150 : 78), y: sy - (p.thin ? 20 : 30 + Math.floor(i / 5) * 62), r: p.thin ? 18 : 26 });
        const tA = S.beat(2) + 0.5, every = 0.35, fl = 0.7, burnHit = [];
        for (let k = 0; k < 40; k++) { const tk = tA + k * every, age = t - tk; if (age < 0) break; if (age > fl + 0.7) continue;
          const x = p.x + 50 + h1(k * 7 + pi) * (pw - 100), leak = p.thin && (k % 3 !== 0);
          const yEnd = leak ? sy + 40 : sy - th + 10;
          if (age < fl) photon(x - 60, py + 40, x, yEnd, age / fl, 1, 7, 90);
          else if (leak) flash(x, sy + 50, (age - fl) / 0.7, BURN, 34); else heat(x, yEnd - 10, (age - fl) / 0.7, 0.5); }
        ms.forEach((m, i) => { if (!(p.thin && i === 1)) mol(m.x, m.y, m.r, 0, 1, i); });
        ctx.restore();
        txt(p.lab, p.x + pw / 2 + 40, py + 50, { size: 44, weight: 900, color: p.thin ? BURN : COL.ink, align: 'center', base: 'middle' });
        if (p.thin) { const m = ms[1]; mol(m.x, m.y - 40, 56, 0.4, 1, 0); face(m.x, m.y - 36, 50, 'scared', { look: [0, -0.8] }); if (!S.cover) emote('sweat', m.x + 66, m.y - 110, cmpA, { size: 54 }); }
      });
    });
    // ---------- 2 下：标着 SPF50，效果最多剩四成 ----------
    fade(cmpA, () => {
      const r = { x: 150, y: 1060, w: 780, h: 110 }, k = E.io(S.W(2, '四成', 1.0));
      txt('标着 SPF50', r.x, r.y - 50, { size: 40, weight: 800, color: COL.ink, base: 'middle' });
      strokeR(r, COL.ink, 6, 22); fillR({ x: r.x + 6, y: r.y + 6, w: (r.w - 12) * lerp(1, 0.4, k), h: r.h - 12 }, UV, 16);
      fillR({ x: r.x + r.w, y: r.y + 30, w: 18, h: r.h - 60 }, COL.ink, 4);
      popAt(r.x + r.w * 0.4 + 30, r.y - 50, k, () => chip('最多剩四成', r.x + r.w * 0.62, r.y - 50, BURN, 1, 36, '#FFFFFF'));
      txt('平常抹的量', r.x + r.w, r.y + r.h + 46, { size: 30, color: COL.dim, align: 'right', base: 'middle' });
    });
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：手背上一坨防晒霜（有一张吃惊的脸），三道紫外线正扑向它。
  HERO.cover = S => {
    T = 0.4;
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FFD25A', '#F07F1A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); if (S.layout) { ctx.scale(1.3, 1.3); ctx.translate(0, -90); }
    if (!S.layout) sun(-330, -300, 80);
    backHand(0, 250, 5.4, 0.22);
    creamBlob(10, 210, 0, 0.6, 190, 130);
    ctx.save(); ctx.translate(10, 180); ctx.scale(2.2, 2.2); creamBlob(0, 0, 1, 0); ctx.restore();
    face(10, 175, 95, 'surprised', { look: [-0.6, -0.7], talk: 0.7, blink: false });
    photon(-420, -400, -110, 40, 1, 1, 16, 260);
    photon(-200, -460, -20, 0, 1, 1, 16, 260);
    photon(60, -470, 120, 10, 1, 1, 16, 240);
    ctx.restore();
  };
})();
