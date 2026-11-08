'use strict';
// 衣服阴干了，为什么有股馊味 —— 竖屏 1080×1920，paper + sketch（米色方格纸，墨蓝线条）。
// fiber：放大布面 → 纤维缝里的细菌 → 皮脂汗渍 → 湿着一分为二 → 湿得越久菌越多（下半屏生长曲线）
// smell：莫拉菌 → 吃皮脂放馊味脂肪酸 → 几微克 vs 一粒芝麻 → 鼻子闻到 → 湿了多久 → 快干 vs 闷着两件对比
// sun：晒一晒 → 晒干少长菌 → 镜头里菌歇着没死 → 出汗受潮又放味 → 氧系漂白剂泡、重洗
// moment：阴天屋里晾了两天的 T 恤，取下来一闻；结尾那次开着风扇吹
(() => {
  const CX = W / 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const SHIRT = '#5B8FB9', SHIRT_LT = '#8DB6D6', WET = '#2C5677', SEBUM = '#E3AE34', BACT = '#6F9C38', BACT_DK = '#46701F',
    STINK = '#7E9F2E', WALL = '#AFC1B4', FLOOR = '#B88C5F', SKIN = '#F0C29C', WATER = '#6FB3DA', SESAME = '#E9D3A1', GREY = '#9A968A';

  const tagP = (s, x, y, c, k, o = {}) => {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k));
    pill(s, 0, 0, { size: 36, weight: 800, bg: c, color: COL.on, align: 'center', h: 62, rad: 10, ...o });
    ctx.restore();
  };
  const fade = (a, f) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= a; f(); ctx.restore(); };

  // T 恤：x,y 为领口中点，s 比例；本地坐标宽约 520、高约 540
  function shirtPath() {
    ctx.beginPath();
    ctx.moveTo(-70, 0); ctx.lineTo(-175, 22); ctx.lineTo(-262, 96); ctx.lineTo(-206, 182); ctx.lineTo(-152, 146);
    ctx.lineTo(-156, 520); ctx.quadraticCurveTo(0, 534, 156, 520); ctx.lineTo(152, 146);
    ctx.lineTo(206, 182); ctx.lineTo(262, 96); ctx.lineTo(175, 22); ctx.lineTo(70, 0);
    ctx.quadraticCurveTo(0, 62, -70, 0); ctx.closePath();
  }
  function shirt(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    shirtPath(); ctx.fillStyle = o.col || SHIRT; ctx.fill();
    const damp = o.damp ?? 0;
    if (damp > 0) {                                                    // 没干透的深色湿块：腋下、下摆、领口
      ctx.save(); shirtPath(); ctx.clip(); ctx.globalAlpha = 0.55 * damp; ctx.fillStyle = WET;
      ell(-120, 200, 70, 90); ell(120, 210, 70, 90); ell(0, 470, 180, 70); ell(0, 40, 90, 34);
      ctx.restore();
    }
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round'; shirtPath(); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-58, 8); ctx.quadraticCurveTo(0, 74, 58, 8); ctx.stroke();   // 领口罗纹
    ctx.beginPath(); ctx.moveTo(-226, 150); ctx.lineTo(-180, 120); ctx.moveTo(226, 150); ctx.lineTo(180, 120); ctx.stroke();   // 袖口
    ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.moveTo(-40, 200); ctx.quadraticCurveTo(-60, 330, -30, 470); ctx.moveTo(60, 260); ctx.quadraticCurveTo(40, 360, 70, 480); ctx.stroke();  // 褶
    ctx.restore();
  }
  // 衣架：钩子挂在杆上，横梁撑住肩
  function hanger(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, -46, 22, Math.PI * 1.05, Math.PI * 2.2); ctx.lineTo(0, -8); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(-190, 32); ctx.moveTo(0, -8); ctx.lineTo(190, 32); ctx.stroke();
    ctx.restore();
  }
  // 馊味：三条绿色弯线往上飘，循环
  function stink(x, y, s, a, t, seed = 0) {
    if (a <= 0.01) return;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = STINK; ctx.lineWidth = 8 * s;
    for (let i = 0; i < 3; i++) {
      const p = (t * 0.55 + i / 3 + seed) % 1, dx = (i - 1) * 64 * s, yy = y - p * 150 * s;
      ctx.globalAlpha = a * Math.sin(Math.PI * p);
      ctx.beginPath();
      for (let k = 0; k <= 12; k++) { const f = k / 12, px = x + dx + Math.sin(f * 6.3 + t * 3 + i) * 16 * s, py = yy - f * 110 * s; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.stroke();
    }
    ctx.restore();
  }
  // 莫拉菌：两节相连的短杆（双杆菌）；o.dormant 灰色歇着
  function bact(x, y, r, rot, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= o.a ?? 1;
    const c = o.dormant ? mix(BACT, GREY, o.dormant) : BACT, d = o.dormant ? mix(BACT_DK, '#6E6B62', o.dormant) : BACT_DK;
    ctx.fillStyle = c; ctx.strokeStyle = d; ctx.lineWidth = Math.max(2, r * 0.09);
    [-1, 1].forEach(k => { ctx.beginPath(); ctx.ellipse(k * r * 0.62, 0, r * 0.66, r * 0.5, 0, 0, 7); ctx.fill(); ctx.stroke(); });
    if (r > 40) { ctx.fillStyle = rgba(d, 0.5); ell(-r * 0.7, -r * 0.08, r * 0.16, r * 0.12); ell(r * 0.55, r * 0.1, r * 0.14, r * 0.1); }
    ctx.restore();
  }
  // 皮脂：一团黄油滴
  function sebum(x, y, r, a = 1) {
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = SEBUM; ctx.strokeStyle = '#A97A14'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.78, 0.3, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba('#FFF3C9', 0.8); ell(x - r * 0.3, y - r * 0.25, r * 0.25, r * 0.16); ctx.restore();
  }
  // 馊味分子：一小段折线链（脂肪酸），末端一个红点（酸基）
  function acid(x, y, s, rot, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
    ctx.strokeStyle = STINK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); for (let i = 0; i < 6; i++) { const px = -40 + i * 16, py = i % 2 ? -8 : 8; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
    ctx.fillStyle = COL.hot; ell(50, 8, 7, 7);
    ctx.restore();
  }
  // 放大镜里的布：经纬交织的纱线；wet 时缝隙里是水
  const LX = CX, LY = 560, LR = 290;
  const GAP = [];                                                      // 纱线缝隙里能待细菌的点
  for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
    const gx = LX + i * 104 + 52, gy = LY + j * 104 + 52;
    for (let k = 0; k < 4; k++) GAP.push({ x: gx + (h1(i * 31 + j * 7 + k * 3.3) - 0.5) * 44, y: gy + (h1(i * 13 + j * 17 + k * 5.1) - 0.5) * 44, r: h1(i + j * 9 + k * 2.7) * 6.3 });
  }
  const inLens = (p, cx, cy, R) => Math.hypot(p.x - LX, p.y - LY) < LR - 30;
  const BUGS = GAP.filter(p => inLens(p)).sort((a, b) => h1(a.x * 0.37 + a.y) - h1(b.x * 0.37 + b.y));
  function lens(cx, cy, R, o = {}) {
    ctx.save(); ctx.translate(cx - LX * R / LR, cy - LY * R / LR); ctx.scale(R / LR, R / LR);
    ctx.beginPath(); ctx.arc(LX, LY, LR, 0, 7); ctx.save(); ctx.clip();
    ctx.fillStyle = mix(COL.panel, WATER, 0.25 * (o.wet ?? 0)); ctx.fillRect(LX - LR, LY - LR, LR * 2, LR * 2);
    if ((o.wet ?? 0) > 0) { ctx.fillStyle = rgba(WATER, 0.45 * o.wet); ctx.fillRect(LX - LR, LY - LR, LR * 2, LR * 2); }
    const th = 70;
    for (let i = -4; i <= 4; i++) {                                    // 竖纱
      const x = LX + i * 104;
      ctx.fillStyle = SHIRT_LT; ctx.strokeStyle = SHIRT; ctx.lineWidth = 3;
      rr({ x: x - th / 2, y: LY - LR - 20, w: th, h: LR * 2 + 40 }, th / 2); ctx.fill(); ctx.stroke();
    }
    for (let j = -4; j <= 4; j++) {                                    // 横纱：一上一下交错压过竖纱
      const y = LY + j * 104;
      for (let i = -4; i <= 4; i++) {
        if ((i + j) % 2 === 0) continue;
        ctx.fillStyle = SHIRT; ctx.strokeStyle = WET; ctx.lineWidth = 3;
        rr({ x: LX + i * 104 - 70, y: y - th / 2, w: 140, h: th }, th / 2); ctx.fill(); ctx.stroke();
      }
      ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = SHIRT_LT; ctx.lineWidth = 2;
      for (let i = -4; i <= 4; i++) if ((i + j) % 2) { ctx.beginPath(); ctx.moveTo(LX + i * 104 - 50, y - 14); ctx.lineTo(LX + i * 104 + 50, y - 10); ctx.stroke(); }
      ctx.restore();
    }
    if (o.inside) o.inside();
    ctx.restore();
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(LX, LY, LR, 0, 7); ctx.stroke();
    ctx.restore();
  }
  // 放大镜里的细菌：n 只，dormant 歇着，wake 抖动
  function bugs(n, t, o = {}) {
    const m = Math.min(BUGS.length, Math.floor(n));
    for (let i = 0; i < m; i++) {
      const p = BUGS[i], wob = o.dormant ? 0 : Math.sin(t * 2 + i) * 3;
      const a = clamp(n - i) * (o.a ?? 1);
      bact(p.x + wob, p.y, 22, p.r, { a, dormant: o.dormant });
    }
  }
  function smears(a) {                                                 // 皮脂、汗渍：缝隙里的黄团 + 浅黄水渍
    if (a <= 0.01) return;
    [[-1, -2], [1, 0], [-2, 1], [0, 2], [2, -1], [-1, 1]].forEach(([i, j], k) => {
      const x = LX + i * 104 + 52, y = LY + j * 104 + 52;
      sebum(x + 18, y - 12, 18 + (k % 3) * 4, clamp(a * 2 - k * 0.15));
    });
  }
  function sweat(a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a * 0.5; ctx.fillStyle = '#E8D27A';
    [[0, -1], [-2, 0], [1, 1], [2, 2]].forEach(([i, j]) => ell(LX + i * 104 + 40, LY + j * 104 + 60, 46, 30));
    ctx.restore();
  }
  // 风扇：网罩 + 三片叶 + 底座，叶片随时间转
  function fan(x, y, s, t, on = 1) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.fillStyle = COL.panel;
    ctx.beginPath(); ctx.moveTo(0, 90); ctx.lineTo(0, 210); ctx.stroke();
    rr({ x: -70, y: 200, w: 140, h: 30 }, 14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, 100, 0, 7); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.rotate(t * 9 * on); ctx.fillStyle = COL.accent;
    for (let i = 0; i < 3; i++) { ctx.rotate(Math.PI * 2 / 3); ctx.beginPath(); ctx.ellipse(0, -46, 26, 48, 0.25, 0, 7); ctx.fill(); }
    ctx.restore();
    ctx.fillStyle = COL.ink; ell(0, 0, 14, 14);
    ctx.globalAlpha = 0.4; ctx.lineWidth = 2; for (let r = 40; r < 100; r += 20) { ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); }
    ctx.restore();
  }
  function wind(x, y, len, t, a) {                                     // 风：几条往右的虚线
    if (a <= 0.01) return;
    for (let i = 0; i < 4; i++) {
      const p = (t * 0.9 + i * 0.27) % 1, yy = y - 90 + i * 60;
      line(x + p * len * 0.4, yy, x + p * len * 0.4 + len * 0.5, yy + Math.sin(t * 3 + i) * 6, COL.accent, 5, a * Math.sin(Math.PI * p), [18, 14]);
    }
  }
  // 太阳
  function sun(x, y, r, t, a = 1) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y);
    ctx.strokeStyle = '#E39A12'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const ang = i * Math.PI / 5 + t * 0.3; ctx.beginPath(); ctx.moveTo(Math.cos(ang) * r * 1.3, Math.sin(ang) * r * 1.3); ctx.lineTo(Math.cos(ang) * r * 1.65, Math.sin(ang) * r * 1.65); ctx.stroke(); }
    ctx.fillStyle = '#F5C342'; ctx.strokeStyle = '#C98200'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  // 鼻子（侧脸轮廓，朝左）
  function nose(x, y, s, wig = 0) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(wig * 20) * 0.04 * (wig > 0 && wig < 1 ? 1 : 0));
    ctx.fillStyle = SKIN; ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(120, -200); ctx.lineTo(40, -150); ctx.quadraticCurveTo(10, -60, -60, 10); ctx.quadraticCurveTo(-74, 34, -40, 44);
    ctx.quadraticCurveTo(-10, 50, 0, 70); ctx.quadraticCurveTo(-20, 100, -10, 120); ctx.lineTo(120, 160); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = rgba(COL.ink, 0.7); ell(-30, 36, 12, 6);
    ctx.restore();
  }
  // 芝麻：一头尖的扁籽
  function seed(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(-0.3);
    ctx.fillStyle = SESAME; ctx.strokeStyle = '#9C7B3C'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.bezierCurveTo(44, -40, 44, 50, 0, 62); ctx.bezierCurveTo(-44, 50, -44, -40, 0, -60); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.moveTo(0, -50); ctx.lineTo(0, 52); ctx.stroke();
    ctx.restore();
  }
  // 盆：泡着衣服的漂白水
  function basin(x, y, s, t, a) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = '#E07A4F'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-260, -40); ctx.lineTo(260, -40); ctx.lineTo(200, 120); ctx.quadraticCurveTo(0, 150, -200, 120); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = WATER; ctx.beginPath(); ctx.ellipse(0, -40, 260, 46, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -40, 254, 42, 0, 0, 7); ctx.clip();
    ctx.fillStyle = SHIRT; ell(-40, -30, 150, 30); ctx.fillStyle = WET; ell(60, -46, 90, 16);
    ctx.restore();
    ctx.strokeStyle = COL.panel; ctx.lineWidth = 3;
    for (let i = 0; i < 9; i++) { const p = (t * 0.7 + h1(i * 4.1)) % 1, bx = (h1(i * 7.7) - 0.5) * 400, by = -50 - p * 120; ctx.globalAlpha = a * (1 - p); ctx.beginPath(); ctx.arc(bx, by, 8 + h1(i) * 10, 0, 7); ctx.stroke(); }
    ctx.restore();
  }

  // ======================================================================
  // fiber：布里还剩什么（4 句）
  HERO.fiber = S => {
    const t = S.t;
    // 开头 0.9s：左上角一件小 T 恤，圈出一块，放大成大镜
    const zin = E.io(clamp(S.u / 0.9));
    fade(1 - zin * 0.4, () => shirt(170, 280, 0.28, { damp: 1 }));
    const cx = lerp(200, LX, zin), cy = lerp(330, LY, zin), R = lerp(30, LR, zin);
    if (zin < 1) line(200, 330, cx, cy, COL.ink, 4, 0.5, [10, 8]);
    // 湿度：一直湿着（句 0–3）
    const grow = E.io(clamp(prog(S.t, S.beat(2), S.beat(3)) * 0.6 + prog(S.t, S.beat(3), S.cues[3].t1) * 0.4));
    const nBug = 4 * S.F(0, 0.55, 0.6);
    const n = nBug + (BUGS.length - 4) * (Math.pow(2, grow * 5) - 1) / 31;
    lens(cx, cy, R, {
      wet: 1, inside: () => {
        if (zin < 1) return;
        smears(S.W(1, '皮脂', 0.6)); sweat(S.W(1, '汗渍', 0.6));
        bugs(n, t);
        // 一个变两个：句 2 放大其中一只的分裂
        const sp = S.W(2, '一个变两个', 0.8);
        if (sp > 0 && S.B(3, 0.4) < 1) {
          const p = BUGS[0];
          fade(1 - S.B(3, 0.4), () => { ctx.strokeStyle = COL.hot; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p.x, p.y, 50 + sp * 30, 0, 7); ctx.stroke(); });
        }
      }
    });
    if (zin >= 1) {
      tagP('细菌', LX - 170, LY - LR + 30, BACT_DK, S.F(0, 0.55, 0.35));
      tagP('皮脂', LX + 190, LY - LR + 60, '#A97A14', S.W(1, '皮脂', 0.35));
      tagP('一直湿着', LX, LY + LR + 6, WET, S.B(2, 0.4));
    }
    // 下半屏：湿着的时间 → 菌数（指数增长曲线）
    const g = { x: 140, y: 930, w: 800, h: 330 }, gk = S.B(2, 0.5);
    fade(gk, () => {
      line(g.x, g.y + g.h, g.x + g.w, g.y + g.h, COL.ink, 5);
      line(g.x, g.y + g.h, g.x, g.y - 10, COL.ink, 5);
      arrow(g.x + g.w - 30, g.y + g.h, g.x + g.w + 10, g.y + g.h, COL.ink, 5, 1, 18);
      arrow(g.x, g.y + 20, g.x, g.y - 20, COL.ink, 5, 1, 18);
      txt('湿着的时间', g.x + g.w, g.y + g.h + 50, { size: 34, weight: 700, color: COL.ink, align: 'right' });
      txt('菌数', g.x + 20, g.y + 10, { size: 34, weight: 700, color: COL.ink });
      const Y = f => g.y + g.h - (Math.pow(2, f * 5) - 1) / 31 * (g.h - 20);
      ctx.save(); ctx.strokeStyle = BACT_DK; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath();
      const end = Math.max(0.02, grow);
      for (let k = 0; k <= 60; k++) { const f = end * k / 60, x = g.x + f * g.w; k ? ctx.lineTo(x, Y(f)) : ctx.moveTo(x, Y(f)); }
      ctx.stroke(); ctx.restore();
      ctx.fillStyle = BACT; ell(g.x + end * g.w, Y(end), 14, 14);
      // 句 3：快干停在低处、阴干一路往上
      const fk = S.W(3, '干得慢', 0.4);
      if (fk > 0) {
        const fx = g.x + 0.3 * g.w;
        line(fx, g.y + g.h, fx, Y(0.3) - 30, COL.accent, 4, fk, [10, 8]);
        tagP('吹干', fx, Y(0.3) - 70, COL.accent, fk, { size: 32, h: 56 });
      }
      const sk = S.W(3, '越多', 0.4);
      if (sk > 0) tagP('阴干两天', g.x + g.w - 120, Y(0.95) + 10, WET, sk, { size: 32, h: 56 });
    });
  };

  // ======================================================================
  // smell：馊味哪来的（6 句）
  HERO.smell = S => {
    const t = S.t;
    const late = E.io(S.B(4, 0.6));                                   // 句 4 起上半屏换成“湿了多久”
    // 上半屏：一只放大的莫拉菌，吃皮脂、往外放馊味分子
    const bx = 330, by = 560;
    fade(1 - late, () => {
      for (let i = 0; i < 7; i++) bact(110 + h1(i * 3.1) * 860, 300 + h1(i * 5.3) * 520, 26, h1(i) * 6, { a: 0.35 * (1 - S.B(0, 0.6)) });
      const k = pop(S.B(0, 0.6));
      ctx.save(); ctx.translate(bx, by); ctx.scale(k, k); bact(0, 0, 130, -0.2 + Math.sin(t * 1.6) * 0.04); ctx.restore();
      tagP('莫拉菌', bx, by + 160, BACT_DK, S.W(0, '莫拉菌', 0.35), { size: 40, h: 66 });
      // 皮脂从右边被吞进去
      const eat = E.io(S.W(1, '吃下', 0.7));
      if (eat < 1) sebum(lerp(640, bx + 80, eat), lerp(640, by + 10, eat), 46 * (1 - eat * 0.8), 1 - eat * 0.6);
      if (S.B(1, 0.1) > 0 && eat < 1) tagP('皮脂', 640, 720, '#A97A14', S.B(1, 0.4) * (1 - eat));
      // 放出脂肪酸：一串分子往右上方的鼻子飘
      const em = S.W(1, '放出', 0.4);
      if (em > 0) for (let i = 0; i < 9; i++) {
        const p = (t * 0.32 + i / 9) % 1, x0 = bx + 150, y0 = by - 40;
        const x = lerp(x0, 760, p), y = lerp(y0, 400, p) + Math.sin(p * 9 + i) * 26;
        acid(x, y, 0.9, Math.sin(t + i) * 0.6, em * Math.sin(Math.PI * p));
      }
      tagP('馊味脂肪酸', 620, 300, STINK, S.W(1, '脂肪酸', 0.35));
      // 鼻子在右上，句 3 念到“闻得出来”时一皱
      const nk = S.B(2, 0.5);
      if (nk > 0) fade(nk, () => nose(940, 420, 0.95, S.W(3, '闻得出来', 1.0)));
      stink(790, 440, 0.6, S.W(3, '闻得出来', 0.4), t);
    });
    // 下半屏（句 0–1）：几种菌排一排，圈出莫拉菌；句 1 变成“皮脂 → 莫拉菌 → 馊味”
    fade(1 - S.B(2, 0.5), () => {
      const y = 1090, eq = E.io(S.W(1, '吃下', 0.6)), MUTE = '#A9B79C', MUTE_DK = '#77856A';
      fade(1 - eq, () => {
        ctx.fillStyle = MUTE; ctx.strokeStyle = MUTE_DK; ctx.lineWidth = 3;
        [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].forEach(([i, j]) => { ctx.beginPath(); ctx.arc(190 + i * 30, y + j * 30, 30, 0, 7); ctx.fill(); ctx.stroke(); });
        ctx.save(); ctx.translate(410, y); ctx.rotate(-0.4); rr({ x: -90, y: -26, w: 180, h: 52 }, 26); ctx.fill(); ctx.stroke(); ctx.restore();
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(570 + i * 40, y + Math.sin(i * 1.3) * 16, 20, 0, 7); ctx.fill(); ctx.stroke(); }
        bact(860, y, 70, 0.1);
        const ring = S.W(0, '莫拉菌', 0.35);
        if (ring > 0) { ctx.save(); ctx.strokeStyle = COL.hot; ctx.lineWidth = 7; ctx.globalAlpha = ring; ctx.beginPath(); ctx.arc(860, y, 110 * pop(ring), 0, 7); ctx.stroke(); ctx.restore(); }
      });
      fade(eq, () => {
        sebum(200, y, 56);
        arrow(290, y, 400, y, COL.ink, 7, 1, 22);
        bact(520, y, 70, 0);
        arrow(640, y, 750, y, COL.ink, 7, 1, 22);
        for (let i = 0; i < 3; i++) acid(860 + (i - 1) * 30, y - 40 + i * 40, 1.1, (i - 1) * 0.3, E.io(S.W(1, '放出', 0.5, 0)));
        tagP('皮脂', 200, y + 110, '#A97A14', eq, { size: 32, h: 56 });
        tagP('馊味', 860, y + 110, STINK, S.W(1, '馊味', 0.4), { size: 32, h: 56 });
      });
    });
    // 下半屏（句 2–3）：一大块布里只有几微克 vs 一粒芝麻
    const q = S.B(2, 0.5) * (1 - E.io(S.B(4, 0.5)));
    fade(q, () => {
      const r = { x: 110, y: 930, w: 400, h: 320 };
      ctx.save(); ctx.fillStyle = SHIRT; rr(r, 18); ctx.fill(); ctx.clip();
      ctx.strokeStyle = rgba(COL.panel, 0.35); ctx.lineWidth = 3;
      for (let x = r.x; x < r.x + r.w; x += 22) { ctx.beginPath(); ctx.moveTo(x, r.y); ctx.lineTo(x, r.y + r.h); ctx.stroke(); }
      ctx.fillStyle = STINK; for (let i = 0; i < 5; i++) ell(r.x + 60 + h1(i * 2.3) * 280, r.y + 60 + h1(i * 7.9) * 200, 3, 3);
      ctx.restore(); strokeR(r, COL.ink, 4, 18);
      tagP('一大块布', r.x + r.w / 2, r.y - 4, COL.panel, S.W(2, '一大块布', 0.35), { color: COL.ink, bg: COL.panel, border: COL.ink });
      tagP('只要几微克', r.x + r.w / 2, r.y + r.h + 8, STINK, S.W(2, '微克', 0.35));
      const sk = S.W(3, '芝麻', 0.4);
      if (sk > 0) {
        const k = pop(sk);
        ctx.save(); ctx.translate(780, 1080); ctx.scale(k, k); seed(0, 0, 1.6); ctx.restore();
        tagP('一粒芝麻≈3毫克', 780, 1250, '#9C7B3C', sk, { size: 32, h: 56 });
      }
    });
    // 句 4：馊不馊看湿了多久 —— 一只大钟，指针转一圈
    fade(late, () => {
      const cx = CX, cy = 520, R = 190;
      ctx.fillStyle = COL.panel; ctx.strokeStyle = COL.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(cx + Math.cos(a) * R * 0.82, cy + Math.sin(a) * R * 0.82, cx + Math.cos(a) * R * 0.94, cy + Math.sin(a) * R * 0.94, COL.ink, 5); }
      const sweep = prog(S.t, S.beat(4), S.cues[5].t1) * Math.PI * 4;
      ctx.save(); ctx.fillStyle = rgba(WATER, 0.45); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, R * 0.8, -Math.PI / 2, -Math.PI / 2 + Math.min(sweep, Math.PI * 2)); ctx.closePath(); ctx.fill(); ctx.restore();
      line(cx, cy, cx + Math.cos(sweep - Math.PI / 2) * R * 0.72, cy + Math.sin(sweep - Math.PI / 2) * R * 0.72, COL.hot, 9);
      line(cx, cy, cx + Math.cos(sweep / 12 - Math.PI / 2) * R * 0.5, cy + Math.sin(sweep / 12 - Math.PI / 2) * R * 0.5, COL.ink, 11);
      ctx.fillStyle = COL.ink; ell(cx, cy, 14, 14);
      tagP('湿了多久', cx, cy + R + 60, WET, S.W(4, '湿了多久', 0.35), { size: 40, h: 66 });
    });
    // 句 5：同一缸洗的两件 —— 左边风扇吹干，右边闷着发馊
    const ck = S.B(4, 0.6, 0.8);
    fade(ck, () => {
      const ly = 960;
      line(90, ly - 40, 990, ly - 40, COL.ink, 6);
      hanger(320, ly - 6, 0.55); shirt(320, ly + 16, 0.5, { damp: 1 - E.io(S.W(5, '干得快', 1.2)) });
      fan(140, ly + 140, 0.55, t); wind(170, ly + 120, 300, t, 0.9);
      hanger(760, ly - 6, 0.55); shirt(760, ly + 16, 0.5, { damp: 1 });
      stink(760, ly + 40, 0.8, S.W(5, '最容易馊', 0.5), t, 0.3);
      tagP('干得快', 320, 1290, COL.accent, S.W(5, '干得快', 0.35), { size: 32, h: 56 });
      tagP('闷着 → 馊', 760, 1290, STINK, S.W(5, '闷着', 0.35), { size: 32, h: 56 });
    });
  };

  // ======================================================================
  // sun：晒一晒行吗（5 句）
  HERO.sun = S => {
    const t = S.t;
    const sweatK = E.io(S.B(3, 0.6)), soak = E.io(S.B(4, 0.6));
    // 上半屏：晾衣绳上的 T 恤，太阳出来 → 水汽蒸走；句 3 出汗打湿；句 4 换成泡在盆里
    fade(1 - soak, () => {
      ctx.save(); ctx.fillStyle = mix(COL.bg, '#BFDDF0', 0.7 * (1 - sweatK * 0.6)); rr({ x: 80, y: 250, w: 920, h: 560 }, 24); ctx.fill(); ctx.restore();
      sun(850, 360, 64, t, S.B(0, 0.5) * (1 - sweatK));
      line(90, 330, 990, 330, COL.ink, 5, 1 - sweatK);
      const dry = E.io(S.B(1, 1.2));
      const damp = clamp(1 - dry + sweatK * 0.8);
      fade(1 - sweatK, () => hanger(450, 360, 0.7));
      if (sweatK > 0) fade(sweatK, () => {                              // 句 3：你穿上它——头、脖子、两只手臂
        ctx.fillStyle = SKIN; ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
        fillR({ x: 425, y: 340, w: 50, h: 50 }, SKIN, 10);
        ctx.beginPath(); ctx.arc(450, 300, 62, 0, 7); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#3B2A22'; ctx.beginPath(); ctx.arc(450, 290, 64, Math.PI * 1.05, Math.PI * 1.95); ctx.fill();
        [[-1], [1]].forEach(([k]) => { ctx.save(); ctx.translate(450 + k * 172, 470); ctx.rotate(k * 0.25); ctx.fillStyle = SKIN; rr({ x: -26, y: 0, w: 52, h: 230 }, 26); ctx.fill(); ctx.stroke(); ctx.restore(); });
      });
      shirt(450, 380, 0.75, { damp });
      if (S.B(1, 0.2) > 0 && sweatK < 1) for (let i = 0; i < 5; i++) {     // 水汽往上蒸
        const p = (t * 0.6 + i / 5) % 1;
        line(330 + i * 60, 620 - p * 220, 330 + i * 60 + Math.sin(t * 3 + i) * 12, 580 - p * 220, WATER, 6, (1 - dry * 0.6) * Math.sin(Math.PI * p) * (1 - sweatK));
      }
      tagP('晒一晒？', 220, 280, '#C98200', S.W(0, '晒一晒', 0.35) * (1 - S.B(1, 0.4)));
      tagP('干得快 菌少长', 450, 790, COL.accent, S.W(1, '干得快', 0.35) * (1 - sweatK));
      // 句 3：出汗——一串水滴落在衣服上
      if (sweatK > 0) for (let i = 0; i < 8; i++) {
        const p = (t * 0.9 + h1(i * 3.3)) % 1, x = 300 + h1(i * 5.7) * 300, y = 400 + p * 300;
        ctx.save(); ctx.globalAlpha = sweatK * (1 - p); ctx.fillStyle = WATER; ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.quadraticCurveTo(x + 12, y, x, y + 10); ctx.quadraticCurveTo(x - 12, y, x, y - 18); ctx.fill(); ctx.restore();
      }
      tagP('出汗、受潮', 760, 520, WET, S.W(3, '出汗', 0.35));
      stink(450, 520, 0.9, S.W(3, '放味', 0.5), t);
    });
    fade(soak, () => {
      basin(CX, 620, 1.3, t, 1);
      tagP('氧系漂白剂 泡一泡', CX, 360, COL.accent, S.W(4, '漂白剂', 0.35), { size: 38, h: 64 });
      tagP('再重新洗', CX, 830, COL.panel, S.W(4, '重新洗', 0.35), { color: COL.ink, border: COL.ink });
    });
    // 下半屏：放大镜看布里——句 2 菌歇着（灰）挨着晒；句 3 受潮又醒；句 4 被泡掉
    const lk = S.B(1, 0.5);
    fade(lk, () => {
      const cx = CX, cy = 1090, R = 200;
      const dorm = E.io(S.W(2, '歇着', 0.6)) * (1 - sweatK);
      const gone = E.io(S.W(4, '泡一泡', 1.0));
      lens(cx, cy, R, {
        wet: clamp((1 - E.io(S.B(1, 1.2))) + sweatK - gone * 0.4), inside: () => {
          if (sweatK > 0) smears(sweatK * (1 - gone));
          // UV 光线打在菌上（句 2）
          const uv = S.W(2, '耐晒', 0.5) * (1 - sweatK);
          if (uv > 0) for (let i = 0; i < 6; i++) {
            const p = (t * 0.8 + i / 6) % 1, x = LX - 200 + i * 80;
            line(x + 160 - p * 160, LY - LR + p * 260 - 40, x + 160 - p * 160 - 50, LY - LR + p * 260 + 30, '#E39A12', 7, uv * Math.sin(Math.PI * p));
          }
          bugs(30 * (1 - gone), t, { dormant: dorm });
          if (S.W(3, '放味', 0.4) > 0 && gone < 1) for (let i = 0; i < 4; i++) {
            const p = BUGS[i * 3], q = (t * 0.4 + i / 4) % 1;
            acid(p.x + 30, p.y - 30 - q * 120, 1.1, 0.3, Math.sin(Math.PI * q) * (1 - gone));
          }
        }
      });
      tagP('没被晒死', cx - 240, cy - R + 10, '#6E6B62', S.W(2, '晒死', 0.35) * (1 - sweatK));
      tagP('耐干 耐晒', cx + 250, cy - R + 10, '#C98200', S.W(2, '耐干', 0.35) * (1 - sweatK));
      tagP('又放味', cx + 250, cy - R + 10, STINK, S.W(3, '放味', 0.35) * (1 - soak));
      tagP('菌泡掉了', cx, cy + R + 10, COL.accent, S.W(4, '泡一泡', 0.35));
    });
  };

  // ======================================================================
  // 生活里的那一刻：阴天屋里晾了两天的 T 恤，取下来一闻
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, t = S.t;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.fillStyle = WALL; ctx.fillRect(0, 0, W, 1340);
    ctx.fillStyle = FLOOR; ctx.fillRect(0, 1170, W, 170);
    line(0, 1170, W, 1170, COL.ink, 5, 0.6);
    // 窗：灰天，飘着小雪
    const win = { x: 640, y: 250, w: 340, h: 420 };
    ctx.fillStyle = '#C9D1D6'; rr(win, 10); ctx.fill();
    ctx.save(); rr(win, 10); ctx.clip();
    ctx.fillStyle = rgba('#8E9AA3', 0.5); ell(760, 330, 160, 50); ell(900, 380, 140, 44);
    ctx.fillStyle = '#FFFFFF';
    for (let i = 0; i < 26; i++) { const p = (t * 0.12 + h1(i * 2.9)) % 1; ell(win.x + h1(i * 6.1) * win.w + Math.sin(t + i) * 8, win.y + p * win.h, 4, 4); }
    ctx.restore();
    strokeR(win, COL.ink, 8, 10); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, COL.ink, 6); line(win.x, win.y + win.h / 2, win.x + win.w, win.y + win.h / 2, COL.ink, 6);
    // 晾衣杆
    line(40, 330, 1040, 330, '#7A8288', 14); line(40, 330, 1040, 330, COL.ink, 3, 0.5);
    // T 恤：开场 0.3s 起被手捏住往前拎近（放大），1.1s 冒出馊味；结尾：风扇吹着、已干
    const lift = close ? 0 : E.io(clamp((u - 0.2) / 1.7));
    const sx = 470 - lift * 60, sy = 380 + lift * 90, s = 1.25 + lift * 0.38;
    if (!close) hanger(sx, sy - 18, s * 0.72);
    else hanger(sx, 362, 0.9);
    shirt(sx, close ? 380 : sy, close ? 1.25 : s, { damp: close ? 0 : 0.45, rot: close ? Math.sin(t * 2.4) * 0.03 : Math.sin(Math.max(0, u - 1.4) * 4) * 0.05 - lift * 0.03 });
    if (!close) {
      // 手从下方伸进来，捏住下摆
      const hy = 1340 - lift * 360;
      fit({ x: sx + 40, y: hy - 300, w: 220, h: 330 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#C0583A' }), 'bottom');
      ctx.fillStyle = '#C0583A'; fillR({ x: sx + 100, y: hy + 28, w: 110, h: 400 }, '#C0583A', 12);
      stink(sx, sy + 240, 1.3, E.out(clamp((u - 0.8) / 0.5)), t);
      stink(sx - 200, sy + 360, 0.9, E.out(clamp((u - 1.3) / 0.5)), t, 0.4);
    } else {
      fan(860, 960, 0.9, t); wind(560, 900, 260, t, 0.8);
    }
    // 地上的洗衣篮
    ctx.save(); ctx.fillStyle = '#E2C48C'; ctx.strokeStyle = COL.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(90, 1110); ctx.lineTo(330, 1110); ctx.lineTo(300, 1290); ctx.lineTo(120, 1290); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.globalAlpha = 0.5; for (let i = 0; i < 6; i++) line(120 + i * 36, 1130, 130 + i * 32, 1270, COL.ink, 3);
    ctx.restore();
    ctx.restore();
  };

  // ======================================================================
  // 封面主体：衣架上一件没干透的 T 恤，冒着馊味
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    posterBg('#B5D84A', '#3E6B1E', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); const k = Math.min(b.w / 960, b.h / 820); ctx.scale(k, k);
    hanger(0, -300, 1.0);
    shirt(0, -280, 1.12, { damp: 0.8 });
    stink(-60, -40, 1.8, 1, 0.6); stink(170, 60, 1.3, 1, 1.1, 0.4);
    ctx.fillStyle = WATER; [[-140, 330], [40, 350], [150, 320]].forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y - 22); ctx.quadraticCurveTo(x + 14, y, x, y + 12); ctx.quadraticCurveTo(x - 14, y, x, y - 22); ctx.fill(); });
    ctx.restore();
  };
})();
