'use strict';
// 桂花为什么憋到现在才开 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 ink + 画风 sketch（线条间距留 12 像素以上）。
// 角色：一粒桂花花苞“小苞”——夏天就把花做好了，一心想开，可发令枪迟迟不响。比方：蹲在起跑线上的选手，凉夜是那声发令枪。
//   wait ：实拍 + 花苞夏天就长 → 蹲在起跑线上等枪 → 不是日历、不是雨，是夜里凉下来（揭晓）→ 22℃ 上下 → 秋老虎不走就迟开
//   open ：枪响了也不马上开（反转）→ 再等 3 天到十来天，花瓣细胞一个个胀大 → 一树一起开 → 你那儿开了吗
// moment：晚上小区的桂花树下，一枝花在眼前接连撑开，甜香往下飘，一只手伸上来（开场）；结尾回到同一个画面。cover：封面的主体。
(() => {
  const CX = W / 2, GOLD = '#EDAA1E', GOLD2 = '#FFD45E', BUDC = '#C9C24A', LEAF = '#3E7A4A', LEAF2 = '#2C5C38', BRANCH = '#5A4632', SUN = '#D8402E', NIGHT = '#2B4C86', MOON = '#FFE27A', COOL = '#3C7F8F', CELL = '#F7DE8C', CELL2 = '#D99A1E', SKIN = '#F2C29B';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, sx, sy, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(sx || 1, sy || sx || 1); fn(); ctx.restore(); };

  // ---------- 桂花叶：长椭圆、两头尖，原点在叶柄，叶尖朝上 ----------
  function leaf(x, y, s, rot, col = LEAF) {
    at(x, y, rot, s, s, () => {
      ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-78, -120, 0, -270); ctx.quadraticCurveTo(78, -120, 0, 0); ctx.closePath(); ctx.fill();
      line(0, -14, 0, -236, LEAF2, 6, 0.8);
    });
  }
  // ---------- 角色：小苞。r 是半径，open 0..1 是开了多少（0 是鼓着的花苞，1 是四瓣全开的小花） ----------
  function bud(x, y, r, open, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(o.sx || 1, o.sy || 1);
    if (!o.noStalk) { fillR({ x: -r * 0.07, y: r * 0.6, w: r * 0.14, h: r * 0.8 }, LEAF, r * 0.05); ctx.fillStyle = LEAF; ell(0, r * 0.84, r * 0.4, r * 0.26); }
    if (open > 0.02) for (let i = 0; i < 4; i++) {
      ctx.save(); ctx.rotate(Math.PI / 4 + i * Math.PI / 2); ctx.fillStyle = GOLD2; ctx.beginPath(); ctx.ellipse(0, -r * 0.8 * open, r * 0.5 * (0.5 + 0.5 * open), r * 0.64 * open + 0.01, 0, 0, 7); ctx.fill(); ctx.restore();
    }
    ctx.fillStyle = mix(BUDC, GOLD, clamp(open * 1.6 + (o.ripe || 0))); ell(0, 0, r * lerp(0.82, 0.66, open), r * lerp(0.98, 0.66, open));
    if (open < 0.5) fade(1 - open * 2, () => {
      ctx.strokeStyle = LEAF2; ctx.lineWidth = Math.max(5, r * 0.035); ctx.lineCap = 'round'; ctx.globalAlpha *= 0.55;
      ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.96); ctx.quadraticCurveTo(-r * 0.62, -r * 0.5, -r * 0.7, -r * 0.05); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.96); ctx.quadraticCurveTo(r * 0.62, -r * 0.5, r * 0.7, -r * 0.05); ctx.stroke();
    });
    ctx.restore();
    if (mood) face(x, y + r * 0.08 * (o.sy || 1), o.fr || Math.max(52, r * 0.44), mood, { look: o.look, talk: o.talk, seed: 5 });
  }
  // ---------- 一小朵开了的桂花（没有脸，成群用） ----------
  const floret = (x, y, r, open, rot = 0) => at(x, y, rot, 1, 1, () => bud(0, 0, r, open, null, { noStalk: true }));
  // ---------- 香气：一股弯弯的金线，朝 (dx, dy) 方向飘 ----------
  function scent(x, y, len, a, ph = 0, dir = -1, lw = 13) {
    fade(a, () => {
      ctx.strokeStyle = GOLD; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x, y);
      const n = 3, w = len * 0.17, s = Math.sin(G.t * 2.6 + ph) * 0.35;
      for (let i = 0; i < n; i++) { const y0 = y + dir * len * i / n, y1 = y + dir * len * (i + 1) / n, d = (i % 2 ? -1 : 1) * w * (1 + s); ctx.quadraticCurveTo(x + d * 2, (y0 + y1) / 2, x, y1); }
      ctx.stroke();
    });
  }
  // ---------- 太阳 / 夜晚：同一个位置的一枚圆牌，night 0..1 从太阳翻成月夜 ----------
  function skyDisc(x, y, r, night, t) {
    fade(1 - night, () => {
      ctx.strokeStyle = SUN; ctx.lineWidth = 16; ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 + t * 0.5; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r * 0.92, y + Math.sin(a) * r * 0.92); ctx.lineTo(x + Math.cos(a) * r * 1.28, y + Math.sin(a) * r * 1.28); ctx.stroke(); }
      ctx.fillStyle = SUN; ell(x, y, r * 0.74, r * 0.74);
    });
    fade(night, () => {
      ctx.fillStyle = NIGHT; ell(x, y, r, r);
      ctx.fillStyle = MOON; ctx.beginPath(); ctx.arc(x - r * 0.08, y, r * 0.56, 0.5, Math.PI * 2 - 0.5 - 0.9, false); ctx.arc(x + r * 0.28, y - r * 0.1, r * 0.46, Math.PI * 1.25, Math.PI * 0.62, true); ctx.closePath(); ctx.fill();
      [[0.5, -0.55], [0.62, 0.4], [-0.1, 0.72]].forEach(([dx, dy], i) => { ctx.fillStyle = MOON; const s = 9 + 3 * Math.sin(t * 3 + i * 2); ell(x + dx * r, y + dy * r, s, s); });
    });
  }
  // ---------- 温度计：x 是管子中线，y0..y1 是刻度范围，lv 0..1 是水银高度 ----------
  function thermo(x, y0, y1, lv) {
    const yl = lerp(y1, y0, lv), col = mix(COOL, SUN, clamp((lv - 0.3) / 0.35));
    ctx.fillStyle = COL.panel; ell(x, y1 + 66, 62, 62); fillR({ x: x - 34, y: y0 - 40, w: 68, h: y1 - y0 + 90 }, COL.panel, 34);
    ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y1 + 66, 62, -Math.PI / 2 + 0.58, Math.PI * 1.5 - 0.58); ctx.lineTo(x - 34, y0 - 6); ctx.arc(x, y0 - 6, 34, Math.PI, 0); ctx.closePath(); ctx.stroke();
    ctx.fillStyle = col; ell(x, y1 + 66, 44, 44); fillR({ x: x - 17, y: yl, w: 34, h: y1 + 40 - yl }, col, 17);
    return yl;
  }
  const LV = T => (T - 14) / 20;      // 14℃..34℃ 映到 0..1，只用来摆 22 和 26 两条线

  // ======================================================================================= wait：它在等什么
  // 0 实拍 + 花苞夏天就开始长  1 蹲在起跑线上等发令枪  2 不是日历翻到八月，是夜里凉下来（揭晓）  3 22℃ 上下，比空调 26℃ 低  4 秋老虎不走就迟迟闻不到
  HERO.wait = S => {
    const k0 = E.out(S.B(0, 0.5)), grow = E.out(S.W(0, '夏天', 0.9)), up = E.io(S.B(1, 0.7)), kCal = S.W(2, '日历', 0.35), cool = E.io(S.W(2, '凉下来', 0.8)), k3 = E.out(S.B(3, 0.4)), k22 = S.W(3, '二十二度', 0.35), k26 = S.W(3, '二十六度', 0.35), tiger = E.io(S.B(4, 0.9));
    const night = cool * (1 - tiger), lv = lerp(lerp(0.74, 0.3, cool), 0.7, tiger) + Math.sin(S.t * 2) * 0.008;
    const bx = lerp(CX, 400, up), by = lerp(1040, 880, up) + Math.sin(S.t * 2.2) * 5, r = lerp(130, lerp(190, 205, up), grow);
    const TX = 850, TY0 = 380, TY1 = 960;
    fade(k0, () => {
      // ---- 0：实拍，占上半屏
      fade(1 - up, () => {
        const ph = { x: 110, y: 268, w: 860, h: 480 };
        img('osmanthus', ph, { fit: 'cover', rad: 6, focus: [0.5, 0.45], zoom: 1.1 + 0.08 * S.B(0, 4) }); credit('osmanthus', ph.x + ph.w - 14, ph.y + ph.h - 14, { size: 16 });
        chip('桂花 · 实拍', ph.x + 150, ph.y + 52, COL.ink, 1, 34, COL.bg);
        popAt(800, 810, S.W(0, '夏天', 0.35), () => chip('夏天就开始长', 800, 810, SUN, 1, 42, '#FFFFFF'));
      });
      // ---- 枝条和叶子：从左边伸进来，小苞长在枝上
      ctx.strokeStyle = BRANCH; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, by + r + 150); ctx.quadraticCurveTo(bx - 180, by + r + 150, bx, by + r * 1.3); ctx.stroke();
      leaf(bx - 150, by + r + 120, 0.9, -1.25); leaf(bx - 60, by + r + 150, 0.8, 2.3); leaf(bx + 40, by + r * 1.3, 0.75, 1.1);
      // ---- 1 起：太阳 / 月夜的圆牌、温度计
      fade(up, () => {
        skyDisc(260, 430, 135, night, S.t);
        fade((1 - night) * 0.9, () => { for (let i = 0; i < 3; i++) { ctx.strokeStyle = SUN; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); const x = 440 + i * 70, y = 590 + Math.sin(S.t * 3 + i) * 8; ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 26, y - 30, x, y - 60); ctx.quadraticCurveTo(x - 26, y - 90, x, y - 120); ctx.stroke(); } });
        const yl = thermo(TX, TY0, TY1, lv);
        chip('夜里', TX, TY0 - 90, COL.ink, 1, 36, COL.bg);
        // 22℃ 的线、26℃ 的线
        const y22 = lerp(TY1, TY0, LV(22)), y26 = lerp(TY1, TY0, LV(26));
        fade(k3, () => line(TX - 150, y22, TX + 60, y22, COL.ink, 8, 1, [18, 14]));
        popAt(TX - 190, y22, k22, () => txt('22℃', TX - 70, y22 - 22, { size: 92, weight: 900, fam: F.disp, color: COOL, align: 'right' }));
        popAt(TX - 150, y26, k26 * (1 - tiger), () => { line(TX - 60, y26, TX + 60, y26, COL.dim, 6); chip('空调 26℃', TX - 170, y26, COL.panel, 1, 34, COL.ink); });
        void yl;
      });
      // ---- 小苞
      const mood = tiger > 0.5 ? 'sad' : k22 > 0.5 ? 'joy' : cool > 0.4 ? 'surprised' : kCal > 0.3 ? 'neutral' : up > 0.5 ? 'angry' : grow > 0.6 ? 'happy' : 'sleepy';
      const squat = up * (1 - cool) * 0.06;
      bud(bx, by, r, 0, mood, { sx: 1 + squat, sy: 1 - squat, ripe: grow * 0.35, look: tiger > 0.5 ? [-0.6, -0.8] : cool > 0.4 ? [0.9, -0.2] : up > 0.5 ? [-0.5, -0.9] : null });
      if (!S.cover) {
        bubble('早就*蹲好*了', bx + 60, by - r - 6, { k: E.out(S.W(1, '蹲好', 0.4)) * (1 - S.F(1, 0.96, 0.2)), side: 1, size: 46 });
        emote('bang', bx + r * 0.8, by - r * 0.95, clamp(S.W(2, '凉下来', 0.3)) * (1 - k3), { size: 110 });
        emote('sweat', bx - r * 0.95, by - r * 0.7, tiger, { size: 96 });
      }
      // ---- 1：起跑线
      fade(up * (1 - kCal), () => popAt(bx, 1240, S.W(1, '起跑线', 0.35), () => { line(170, 1200, 640, 1200, COL.ink, 10); chip('各就各位', bx, 1256, COL.panel, 1, 42, COL.ink); }));
      // ---- 2：不是日历，不是雨；是夜里凉下来
      fade(1 - k3, () => {
        [['📅', 300, kCal]].forEach(([e, x, k], i) => popAt(x, 1215, k, () => {
          fillR({ x: x - 105, y: 1110, w: 210, h: 200 }, COL.panel, 0); card({ x: x - 105, y: 1110, w: 210, h: 200 }, {}); if (i) emoji(e, x, 1212, 130); else { fillR({ x: x - 105, y: 1110, w: 210, h: 56 }, SUN, 0); txt('八月', x, 1268, { size: 76, weight: 900, color: COL.ink, align: 'center' }); }
          const c = clamp(S.W(2, '八月', 0.3) * 2 - 0.3); fade(c, () => { line(x - 90, 1125, x + 90, 1295, SUN, 18); line(x + 90, 1125, x - 90, 1295, SUN, 18); });
        }));
        popAt(760, 1215, S.W(2, '凉下来', 0.35), () => chip('夜里凉下来', 760, 1215, COOL, 1, 50, '#FFFFFF'));
      });
      // ---- 3：研究里的银桂
      fade(k3 * (1 - tiger), () => popAt(CX, 1230, S.W(3, '银桂', 0.35), () => chip('研究里的银桂 · 夜里最低气温', CX, 1230, COL.panel, 1, 40, COL.ink)));
      // ---- 4：秋老虎不走 → 迟迟不开
      popAt(CX, 1230, S.W(4, '秋老虎', 0.35), () => chip('秋老虎不走 → 迟迟不开', CX, 1230, SUN, 1, 48, '#FFFFFF'));
    });
  };

  // ======================================================================================= open：凉了也不马上开
  // 0 枪响了也不马上开（反转）  1 再等 3 天到十来天：花瓣细胞一个个胀大，把花撑开  2 一树等同一声枪，一夜之间满街都香  3 你那儿的桂花开了吗
  const AROUND = [[-330, -250, 80, 0.3], [300, -300, 92, -0.4], [-360, 60, 96, 0.8], [350, 20, 84, -0.2], [-210, 330, 88, 0.5], [230, 350, 100, 0.1], [0, -400, 76, 0.6], [-40, 420, 72, -0.6], [400, -150, 64, 0.9], [-420, -100, 66, -0.9]];
  HERO.open = S => {
    const k0 = E.out(S.B(0, 0.5)), k1 = E.io(S.B(1, 0.7)), days = S.F(1, 0.1, 2.4), swell = S.F(1, 0.42, 2.6), k2 = E.io(S.B(2, 0.7)), burst = S.W(2, '一夜之间', 1.3), k3 = S.B(3, 0.4);
    const open = clamp(E.io(S.F(1, 0.6, 2.2)) * 0.7 + k2 * 0.3), strain = Math.sin(S.t * 22) * 6 * clamp(S.B(0, 0.3)) * (1 - k1);
    const r = lerp(lerp(240, 170, k1), 210, k2), bx = CX + strain, by = lerp(lerp(860, 620, k1), 760, k2) + Math.sin(S.t * 2.2) * 5;
    fade(k0, () => {
      // 凉夜的圆牌一直挂着：枪已经响了
      fade(1 - k1, () => { skyDisc(210, 390, 115, 1, S.t); popAt(680, 390, S.W(0, '枪响了', 0.35), () => chip('凉夜到了 ✓', 680, 390, COOL, 1, 52, '#FFFFFF')); });
      // ---- 2：一树的小花跟着一起开
      fade(k2, () => {
        ctx.strokeStyle = BRANCH; ctx.lineWidth = 24; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-20, 1180); ctx.quadraticCurveTo(300, 1100, bx, by + 120); ctx.stroke();
        leaf(190, 1150, 1.0, -0.9); leaf(820, 1010, 0.95, 1.2); leaf(140, 520, 0.9, 2.4); leaf(900, 520, 0.9, -2.3);
        AROUND.forEach(([dx, dy, rr, rot], i) => floret(CX + dx, 760 + dy, rr, clamp(E.back(clamp(burst * 2.4 - i * 0.14)), 0, 1.1), rot));
        for (let i = 0; i < 4; i++) { const f = (S.t * 0.3 + i / 4) % 1; scent(160 + i * 250, lerp(560, 300, f), 150, Math.sin(f * Math.PI) * clamp(burst * 2 - 1) * 0.9, i * 2); }
      });
      // ---- 1：一排夜晚，一个个亮起来（3 天到十来天）
      fade(k1 * (1 - k2), () => {
        for (let i = 0; i < 12; i++) { const x = 136 + i * 73.5, on = clamp(days * 12 - i); ctx.fillStyle = i < 3 ? COOL : NIGHT; ctx.globalAlpha = 0.22 + 0.78 * on; ell(x, 330, 28 + 4 * Math.sin(clamp(on) * Math.PI), 28 + 4 * Math.sin(clamp(on) * Math.PI)); ctx.globalAlpha = 1; }
        popAt(210, 420, S.W(1, '三天', 0.35), () => chip('3 天', 210, 420, COOL, 1, 46, '#FFFFFF'));
        popAt(830, 420, S.W(1, '十来天', 0.35), () => chip('十来天', 830, 420, NIGHT, 1, 46, '#FFFFFF'));
        // 放大镜：花瓣里的细胞一个个胀大
        const lx = CX, ly = 1040, lr = 196, kl = S.W(1, '细胞', 0.4);
        popAt(lx, ly, kl, () => {
          line(bx + r * 0.5, by + r * 0.6, lx + 120, ly - lr + 20, COL.ink, 7, 0.8, [16, 14]);
          ctx.fillStyle = COL.panel; ell(lx, ly, lr, lr);
          ctx.save(); ctx.beginPath(); ctx.arc(lx, ly, lr - 8, 0, 7); ctx.clip();
          for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
            const n = j * 3 + i, s = lerp(0.5, 1, E.out(clamp(swell * 9 * 1.15 - n))), w = 118, x = lx + (i - 1) * 124 + (j % 2 ? 30 : -30), y = ly + (j - 1) * 124;
            ctx.fillStyle = CELL; ctx.beginPath(); rr({ x: x - w * s / 2, y: y - w * s / 2, w: w * s, h: w * s }, 34 * s); ctx.fill();
            ctx.fillStyle = CELL2; ell(x + 14 * s, y + 10 * s, 15 * s, 15 * s);
          }
          ctx.restore();
          ctx.strokeStyle = COL.ink; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(lx, ly, lr, 0, 7); ctx.stroke();
          line(lx + lr * 0.72, ly + lr * 0.72, lx + lr * 1.25, ly + lr * 1.25, COL.ink, 26);
        });
        popAt(330, 1275, S.W(1, '胀大', 0.35), () => chip('花瓣细胞 · 胀大', 330, 1275, GOLD, 1, 42, COL.ink));
      });
      // ---- 小苞
      const mood = k3 > 0.5 ? 'happy' : k2 > 0.5 ? 'joy' : open > 0.3 ? 'surprised' : k1 > 0.5 ? 'neutral' : 'scared';
      bud(bx, by, r, open, mood, { ripe: 0.4, noStalk: k2 > 0.5, look: k3 > 0.5 ? [0, 0.2] : k1 > 0.5 && k2 < 0.5 ? [0, 0.9] : null });
      if (!S.cover) {
        emote('what', bx + r * 0.85, by - r * 0.9, S.B(0, 0.4) * (1 - k1), { size: 120 });
        bubble('还得*再等等*', bx - 60, by - r + 10, { k: E.out(S.F(0, 0.45, 0.4)) * (1 - k1), side: -1, size: 46 });
        bubble('*你那儿*呢？', bx + 40, by - r * 1.25, { k: E.out(S.B(3, 0.4)), side: 1, size: 48 });
      }
      popAt(CX, 1250, S.W(2, '同一声枪', 0.35) * (1 - k3), () => chip('同一声枪 · 一起开', CX, 1250, GOLD, 1, 48, COL.ink));
    });
  };

  // ======================================================================================= moment：晚上，眼前的一枝桂花接连撑开
  // 开场（'open'）：0.3 秒起花一朵朵撑开，0.5–0.95 秒正中那朵最大的张开，之后甜香往下飘、一只手伸上来；结尾（'close'）：停在全开的样子。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, main = close ? 1 : E.back(clamp((u - 0.45) / 0.5)), sm = close ? 1 : E.out(clamp((u - 1.0) / 0.8)), hand = close ? 1 : E.out(clamp((u - 1.3) / 0.8));
    const mx = CX - 30, my = 640;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: -20, y: 150, w: W + 40, h: 1200 }, '#34508F', 0);
    // 远处的楼和亮着的窗、一盏路灯
    fillR({ x: 640, y: 760, w: 470, h: 600 }, '#27407A', 0); fillR({ x: -20, y: 900, w: 300, h: 460 }, '#27407A', 0);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) if ((i + j * 2) % 3) fillR({ x: 700 + i * 120, y: 820 + j * 130, w: 70, h: 84 }, '#FFD98A', 6);
    fade(0.28, () => { ctx.fillStyle = '#FFE9A8'; ell(900, 330, 250, 250); });
    fillR({ x: 890, y: 330, w: 20, h: 1100 }, '#1B2C57', 0); ctx.fillStyle = '#FFE9A8'; ell(900, 330, 62, 62);
    // 枝和叶
    ctx.strokeStyle = BRANCH; ctx.lineWidth = 34; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-30, 300); ctx.quadraticCurveTo(300, 420, mx, my + 120); ctx.quadraticCurveTo(700, 900, 760, 1100); ctx.stroke();
    leaf(180, 380, 1.5, -2.2); leaf(330, 460, 1.4, 2.6); leaf(660, 880, 1.5, 2.0); leaf(250, 760, 1.4, -1.9); leaf(720, 1040, 1.3, 0.6); leaf(160, 1020, 1.5, -2.6); leaf(560, 330, 1.2, 0.5);
    // 一簇花：旁边的小花先后撑开，正中那朵最大、有脸
    AROUND.slice(0, 8).forEach(([dx, dy, rr, rot], i) => floret(mx + dx * 0.9, my + dy * 0.9, rr * 1.15, close ? 1 : clamp(E.back(clamp((u - 0.25 - i * 0.13) / 0.35)), 0, 1.1), rot));
    const mopen = clamp(main, 0, 1.08), wob = close ? 0 : Math.sin(u * 30) * 5 * clamp(1 - u / 0.5);
    bud(mx + wob, my, 215, mopen, mopen > 0.6 ? 'joy' : u > 0.3 ? 'surprised' : 'angry', { noStalk: true, ripe: 0.4, fr: 100 });
    if (!close) emote('spark', mx + 250, my - 290, clamp((u - 0.75) / 0.25) * (1 - clamp((u - 2.4) / 0.4)), { size: 130 });
    // 甜香往下飘
    for (let i = 0; i < 4; i++) { const f = (S.t * 0.32 + i / 4) % 1; scent(190 + i * 200 + (i % 2) * 40, lerp(900, 1220, f), 170, Math.sin(f * Math.PI) * sm * 0.95, i * 2, 1, 15); }
    // 一只手从下面伸上来
    at(lerp(330, 380, hand), lerp(1800, 1345, hand), 0.12, 1, 1, () => { fillR({ x: -82, y: -30, w: 164, h: 520 }, '#C9553D', 30); fit({ x: -165, y: -470, w: 330, h: 490 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#C9553D' }), 'bottom'); });
    ctx.restore();
  };

  // ======================================================================================= cover：封面的主体
  // 一样东西：枝头一粒鼓着腮帮子、憋着不开的花苞。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * (S.layout ? 0.47 : 0.52), k = Math.min(b.w / 960, b.h / 820) * (S.layout ? 0.95 : 1);
    posterBg('#2FA37A', '#0C4A3A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.strokeStyle = BRANCH; ctx.lineWidth = 44; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-470, 380); ctx.quadraticCurveTo(-150, 400, 0, 290); ctx.stroke();
    leaf(-190, 370, 1.5, -1.0, '#4E9A5A'); leaf(120, 330, 1.45, 1.05, '#4E9A5A');
    floret(-330, -250, 120, 1, 0.3); floret(340, -200, 105, 1, -0.4);
    bud(0, -40, 320, 0, 'angry', { ripe: 0.6, fr: 150, look: [0, -0.4] });
    ctx.restore();
  };
})();
