'use strict';
// 天一冷，为什么就流清鼻涕 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 paper + 画风 flat。
// 前三秒：一张正脸的特写，门一开、冷风扑上来，鼻孔下面立刻长出一滴清鼻涕、嗒地掉下去（答案的一半：冷风一来就出水）。
// 全片围着一组对比：同一个鼻子，吸冷风（拼命出水、多的往外淌）↔ 吸屋里的暖空气（歇下来、不流了）。
// 结构：一条主线（line）。门一开就流 → 问：水从哪儿来 → 把鼻子从中间切开：几道肉褶、铺满湿黏膜 → 冷风贴着湿墙走
//   → 到最里头已经 34℃ 上下、吸饱水汽（停一拍）→ 水是鼻子自己掏的：神经给腺体下令、多出水 → 出得比带走的多，多的淌出来（停一拍）
//   → 进屋：空气暖了，鼻子歇下来，不流了 → 一句限定：进屋还流、变黄、发烧，可能是真感冒 → 回到门口：围巾拉上来挡住鼻子。
(() => {
  const SKIN = '#F6C9A4', SKIN_DK = '#D8996F', NOSE_RED = '#EE8A7E', HAT = '#E2533A', HAT_DK = '#B83A28', BAND = '#FCF9F0',
    SCARF = '#35A27A', SCARF_DK = '#23795A', WARM = '#F6C46A', WARM_DK = '#E8A23A', COLD = '#5BA7DE', COLD_LT = '#BFE0F6',
    MUC = '#F2A3A0', MUC_DK = '#D9707A', WATER = '#8FD0F4', AIR_C = '#3A8BCF', AIR_W = '#E8763A', NERVE = '#F0B02E', LEAF = '#E86A3A', YEL = '#E9C23A';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };

  // 一滴水（尖朝上的水滴），(x, y) 是圆肚子的中心，s 是半径
  function drop(x, y, s, col = WATER, a = 1) {
    if (s < 1 || a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = col; ctx.beginPath();
    ctx.moveTo(x, y - s * 1.9); ctx.bezierCurveTo(x + s * 0.5, y - s * 1.1, x + s, y - s * 0.6, x + s, y);
    ctx.arc(x, y, s, 0, Math.PI); ctx.bezierCurveTo(x - s, y - s * 0.6, x - s * 0.5, y - s * 1.1, x, y - s * 1.9); ctx.fill();
    ctx.globalAlpha *= 0.55; ctx.fillStyle = '#FFFFFF'; ell(x - s * 0.35, y - s * 0.25, s * 0.25, s * 0.32);
    ctx.restore();
  }
  // 风：几道往左吹的弯线，a 是浓淡
  function wind(x0, x1, y0, y1, t, a = 1, n = 7) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a * 0.85; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const y = y0 + (y1 - y0) * h1(i * 7.3), sp = 900 + 300 * h1(i * 3.1), len = 160 + 120 * h1(i * 1.7), span = x1 - x0 + len + 200;
      const hx = x1 + 100 - ((t * sp + h1(i * 9.1) * span) % span);
      ctx.beginPath(); for (let j = 0; j <= 12; j++) { const x = hx + len * j / 12; ctx.lineTo(x, y + Math.sin(j * 0.6 + i) * 10 - (j > 9 ? (j - 9) * 6 : 0)); } ctx.stroke();
    }
    ctx.restore();
  }
  function leaf(x, y, r, rot) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = LEAF; ctx.beginPath(); ctx.moveTo(-r, 0); ctx.quadraticCurveTo(0, -r * 0.7, r, 0); ctx.quadraticCurveTo(0, r * 0.7, -r, 0); ctx.fill();
    ctx.strokeStyle = '#B8481E'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r * 0.9, 0); ctx.lineTo(r * 0.9, 0); ctx.stroke(); ctx.restore();
  }

  // ======================================================================= 一张正脸（局部坐标：头的中心在原点，头宽 720、高 800）
  // o: cold 0..1（鼻尖冻红多少），mood，look，drops: [{y, s, a}]（右鼻孔下面挂的、掉下去的水滴，y 相对鼻孔），scarf 0..1（围巾拉上来挡住鼻子）
  const NOS = { x: 26, y: 46 };
  function person(o) {
    const cold = o.cold || 0;
    // 耳朵、脸
    ctx.fillStyle = SKIN; ell(-352, 10, 52, 80); ell(352, 10, 52, 80);
    ctx.fillStyle = SKIN; ell(0, 0, 360, 400);
    // 腮红（淡，不上蜡）
    ctx.save(); ctx.globalAlpha *= 0.32 + 0.2 * cold; ctx.fillStyle = NOSE_RED; ell(-190, 70, 70, 46); ell(190, 70, 70, 46); ctx.restore();
    face(0, -50, 300, o.mood || 'neutral', { look: o.look || [0, 0], seed: 3 });
    // 鼻子：鼻梁 + 圆鼻头 + 两个鼻孔
    ctx.fillStyle = SKIN_DK; rr({ x: -26, y: -90, w: 52, h: 100 }, 26); ctx.fill();
    ctx.fillStyle = mix(SKIN, NOSE_RED, 0.25 + cold * 0.6); ell(0, 12, 66, 50);
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFFFFF'; ell(-18, -4, 16, 11); ctx.restore();
    ctx.fillStyle = '#7A3E38'; ell(-NOS.x, NOS.y - 4, 13, 8); ell(NOS.x, NOS.y - 4, 13, 8);
    // 鼻涕
    (o.drops || []).forEach(d => drop(NOS.x + (d.dx || 0), NOS.y + d.y, d.s, WATER, d.a ?? 1));
    // 帽子
    ctx.fillStyle = HAT; ctx.beginPath(); ctx.moveTo(-380, -170); ctx.bezierCurveTo(-380, -520, 380, -520, 380, -170); ctx.closePath(); ctx.fill();
    ctx.fillStyle = BAND; rr({ x: -395, y: -215, w: 790, h: 88 }, 40); ctx.fill();
    ctx.strokeStyle = HAT_DK; ctx.lineWidth = 7; for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(i * 90, -230); ctx.lineTo(i * 70, -420 + Math.abs(i) * 30); ctx.stroke(); }
    ctx.fillStyle = BAND; ell(0, -450, 62, 58);
    // 围巾：平时绕在下巴下面；scarf = 1 时拉上来盖住鼻子和嘴
    const sy = lerp(330, -20, E.io(o.scarf || 0));
    ctx.fillStyle = SCARF; rr({ x: -330, y: sy, w: 660, h: 640 - sy + 330 }, 60); ctx.fill();
    ctx.fillStyle = SCARF_DK; for (let i = 0; i < 3; i++) { rr({ x: -330, y: sy + 50 + i * 70, w: 660, h: 24 }, 12); ctx.fill(); }
    ctx.fillStyle = SCARF; rr({ x: 120, y: sy + 120, w: 150, h: 420 }, 40); ctx.fill();
    ctx.fillStyle = SCARF_DK; rr({ x: 120, y: sy + 470, w: 150, h: 26 }, 12); ctx.fill();
  }
  // 鼻涕的节奏：第 k 滴从 tk 起在鼻孔下长出来，0.8 秒长大，再 0.3 秒滑到嘴唇上方，然后掉下去（0.45 秒）
  function dripsAt(u, first = 0.45, every = 2.1) {
    const out = [];
    for (let k = 0; k < 40; k++) {
      const tk = first + k * every, a = u - tk; if (a < 0) break;
      if (a < 0.8) out.push({ y: 6 + 22 * E.out(a / 0.8), s: 6 + 20 * E.out(a / 0.8) });
      else if (a < 1.1) out.push({ y: 28 + 26 * E.io((a - 0.8) / 0.3), s: 26 });
      else if (a < 1.6) { const f = (a - 1.1) / 0.5; out.push({ y: 54 + 700 * f * f, s: 26, a: 1 - clamp((f - 0.7) * 3) }); }
    }
    return out;
  }
  const dropFall = (u, first = 0.45, every = 2.1) => (u - first) % every;   // 这一滴长到哪儿了

  // ======================================================================= moment：推开单元门，冷风扑脸，鼻尖挂了一滴
  // 开场：屋里暖黄的灯光 → 0.2–0.7 秒门开、冷蓝从右边扫进来、风和落叶吹过 → 鼻孔下长出一滴、嗒地掉下去，又来一滴。
  // 结尾（'close'）：同一个门口、同样的冷风，围巾拉上来挡住了鼻子，没有鼻涕，笑着。
  HERO.moment = S => {
    const close = S.moment === 'close', u = close ? 6 : S.u, t = S.t;
    const open = close ? 1 : E.io(clamp((u - 0.15) / 0.55));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    ctx.fillStyle = WARM; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FCE3A8'; ell(300, 420, 260, 220); ctx.restore();
    // 门开：冷蓝从右往左扫过来，门框跟着走
    const bx = lerp(W + 40, -60, open);
    ctx.fillStyle = COLD; ctx.fillRect(bx, 0, W - bx + 60, H);
    ctx.save(); ctx.globalAlpha *= 0.6; ctx.fillStyle = COLD_LT; ell(bx + 500, 300, 380, 160); ctx.restore();
    if (open < 0.99) { ctx.fillStyle = '#9C6B3E'; ctx.fillRect(bx - 34, 0, 34, H); }
    ctx.save(); ctx.beginPath(); ctx.rect(bx, 0, W, H); ctx.clip(); wind(0, W, 300, 1250, t, 1, 9);
    for (let i = 0; i < 4; i++) { const sp = 700 + 200 * h1(i * 2.3), span = W + 300, x = W + 100 - ((t * sp + h1(i * 5.1) * span) % span); leaf(x, 330 + 900 * h1(i * 8.7) + Math.sin(t * 3 + i) * 40, 30, t * 4 + i); }
    ctx.restore();
    // 脸
    const cold = close ? 0.8 : clamp((u - 0.5) / 1.2);
    const df = dropFall(u), mood = close ? 'happy' : u < 0.6 ? 'happy' : u < 0.45 + 2.1 ? 'sad' : 'sad';
    const hit = close ? 0 : Math.sin(Math.PI * clamp((u - 0.35) / 0.9)), shiv = close ? 0 : clamp((u - 0.4) / 0.3) * (1 - clamp((u - 2.2) / 0.5));
    ctx.save(); ctx.translate(540 - 40 * hit + Math.sin(u * 45) * 9 * shiv, 720 + 30 * hit); ctx.rotate(-0.06 * hit); ctx.scale(1 + 0.05 * hit, 1 + 0.05 * hit);
    person({ cold, mood, look: close ? [0, 0] : u > 0.9 ? [0.15, 0.85] : [0, 0], drops: close ? [] : dripsAt(u), scarf: close ? 1 : 0 });
    ctx.restore();
    if (!close) emote('bang', 830, 360, clamp((u - 0.75) / 0.3) * (1 - clamp((u - 2.2) / 0.3)), { size: 84 });
    ctx.restore();
  };

  // ======================================================================= 鼻子的剖面（两个主场景共用）
  // 一个朝左的侧脸，从中间切开：鼻孔 → 鼻子里一大间湿乎乎的屋子（三道肉褶）→ 往下拐进嗓子。冷风沿三条缝往里走，越走越暖。
  const CAV = { x: 470, y: 730, rx: 280, ry: 170 };
  const floorY = x => CAV.y + CAV.ry * Math.sqrt(Math.max(0, 1 - ((x - CAV.x) / CAV.rx) ** 2));
  const TURB = [{ x: 500, y: 628, rx: 160, ry: 26 }, { x: 492, y: 727, rx: 180, ry: 28 }, { x: 500, y: 808, rx: 185, ry: 28 }];
  const LANES = [
    [[30, 905], [165, 872], [240, 830], [330, 688], [650, 680], [742, 760], [750, 1150]],
    [[30, 905], [165, 872], [245, 815], [330, 767], [660, 767], [745, 820], [750, 1150]],
    [[30, 905], [165, 872], [250, 860], [340, 852], [640, 846], [748, 880], [750, 1150]],
  ].map(pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1] }; });
  function along(lane, f) {
    const d = f * lane.len; let i = 1; while (i < lane.L.length - 1 && lane.L[i] < d) i++;
    const a = lane.pts[i - 1], b = lane.pts[i], g = (d - lane.L[i - 1]) / (lane.L[i] - lane.L[i - 1] || 1);
    return [lerp(a[0], b[0], g), lerp(a[1], b[1], g)];
  }
  const GLANDS = [[400, 755], [580, 757], [380, 838], [600, 838], [330, 880], [470, 898], [600, 868], [430, 600], [580, 598]];
  function headPath() {
    ctx.beginPath(); ctx.moveTo(1010, 330); ctx.bezierCurveTo(820, 200, 400, 230, 300, 420);
    ctx.bezierCurveTo(250, 500, 250, 560, 240, 600); ctx.bezierCurveTo(200, 680, 120, 750, 100, 815);
    ctx.bezierCurveTo(95, 860, 120, 878, 150, 880); ctx.lineTo(215, 888); ctx.bezierCurveTo(200, 910, 180, 925, 185, 945);
    ctx.bezierCurveTo(200, 975, 190, 990, 205, 1010); ctx.bezierCurveTo(200, 1060, 215, 1100, 270, 1120);
    ctx.bezierCurveTo(360, 1150, 430, 1150, 470, 1170); ctx.lineTo(490, 1400); ctx.lineTo(1100, 1400); ctx.lineTo(1100, 330); ctx.closePath();
  }
  // o: env 0..1（0 门外冷风，1 屋里暖空气），wet 0..1（腺体出水的劲头），level 0..1（多出来、积在底下的水），drip（鼻孔往外淌的那一串在不在），
  //    nerve 0..1，hiT 0..1（肉褶亮一下），t
  function section(o) {
    const t = o.t;
    // 背景：门外的冷蓝 ↔ 屋里的暖黄
    ctx.fillStyle = mix(COLD, WARM, o.env); ctx.fillRect(0, 0, W, 1340);
    if (o.env < 0.95) { ctx.save(); ctx.beginPath(); ctx.rect(0, 240, 260, 1100); ctx.clip(); wind(-100, 300, 780, 1000, t, 1 - o.env, 4); ctx.restore(); }
    // 头
    ctx.fillStyle = SKIN; headPath(); ctx.fill();
    ctx.fillStyle = HAT; ctx.beginPath(); ctx.moveTo(1010, 330); ctx.bezierCurveTo(820, 200, 400, 230, 300, 420); ctx.lineTo(330, 450); ctx.bezierCurveTo(500, 300, 820, 300, 1010, 420); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#FFFFFF'; ell(320, 520, 26, 16); ctx.fillStyle = COL.ink; ell(312, 522, 10, 10);   // 眼睛（侧面）
    ctx.strokeStyle = SKIN_DK; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(190, 985); ctx.lineTo(240, 990); ctx.stroke();   // 嘴
    // 剖面：鼻子里那间“屋子”、鼻孔进来的门厅、往下的嗓子
    ctx.fillStyle = MUC; ell(CAV.x, CAV.y, CAV.rx, CAV.ry);
    ctx.beginPath(); ctx.moveTo(140, 884); ctx.lineTo(220, 890); ctx.lineTo(290, 860); ctx.lineTo(270, 720); ctx.lineTo(205, 800); ctx.closePath(); ctx.fill();
    rr({ x: 690, y: 700, w: 120, h: 470 }, 50); ctx.fill();
    // 肉褶（鼻甲）
    TURB.forEach((b, i) => { ctx.fillStyle = mix(MUC_DK, '#F7C2BF', (o.hiT || 0) * 0.5 * (0.5 + 0.5 * Math.sin(t * 6 + i))); ell(b.x, b.y, b.rx, b.ry); });
    // 湿：黏膜上一点点反光（淡，不上蜡）
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFFFFF'; TURB.forEach((b, i) => { ell(b.x - 60 + 30 * i, b.y - b.ry * 0.45, 40, 6); }); ctx.restore();
    // 神经：从上面一路下来，一闪一闪往下传
    if (o.nerve > 0.01) fade(o.nerve, () => {
      ctx.strokeStyle = NERVE; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const P = [[560, 360], [540, 430], [580, 490], [530, 540], [560, 600]];
      ctx.beginPath(); P.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
      const f = (t * 1.6) % 1, i = Math.min(3, Math.floor(f * 4)), g = f * 4 - i;
      ctx.fillStyle = '#FFF3B0'; ell(lerp(P[i][0], P[i + 1][0], g), lerp(P[i][1], P[i + 1][1], g), 16, 16);
    });
    // 腺体：小鼓包，出水时一鼓一鼓地往外冒小水珠
    GLANDS.forEach(([x, y], i) => {
      const beat = o.wet * (0.5 + 0.5 * Math.sin(t * 7 + i * 1.7));
      ctx.fillStyle = mix(MUC_DK, '#B04A5A', o.wet * 0.5); ell(x, y, 16 + 5 * beat, 14 + 4 * beat);
      for (let j = 0; j < 2; j++) { const f = ((t * (0.9 + o.wet * 1.2) + h1(i * 3 + j)) % 1); if (o.wet < 0.05) continue;
        const up = y < 700 ? 1 : -1; drop(x + (j ? 14 : -14) * f, y + up * (14 + 46 * f), 10 * (1 - f * 0.4), WATER, o.wet * (1 - f)); }
    });
    // 积在底下、多出来的水：一层蓝，沿着屋底往前（往鼻孔）流
    if (o.level > 0.01) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(CAV.x, CAV.y, CAV.rx, CAV.ry, 0, 0, Math.PI * 2); ctx.rect(140, 720, 160, 180); ctx.clip();
      ctx.fillStyle = WATER; ctx.beginPath();
      for (let x = 160; x <= 700; x += 20) ctx.lineTo(x, (x < 260 ? 888 - (x - 160) * 0.3 : floorY(x)) - 26 * o.level * (0.8 + 0.2 * Math.sin(x * 0.05 - t * 5)));
      for (let x = 700; x >= 160; x -= 20) ctx.lineTo(x, (x < 260 ? 888 - (x - 160) * 0.3 : floorY(x)) + 6);
      ctx.closePath(); ctx.fill(); ctx.restore();
    }
    // 从鼻孔淌出去的一滴一滴
    if (o.drip > 0.01) for (let k = 0; k < 3; k++) { const f = ((t * 0.7 + k / 3) % 1); const y = 896 + 380 * f * f;
      drop(170, y, 18 + 6 * Math.min(1, f * 4), WATER, o.drip * (1 - clamp((f - 0.8) * 5))); }
  }
  // 空气：三条缝里一颗颗往里走的小球，走到哪就暖到哪（蓝 → 橙）；warm0 是一进门就有多暖（屋里那次是 1）
  function air(t, tA, a, warm0 = 0, rate = 0.3, travel = 2.6) {
    if (a <= 0.01) return;
    ctx.save(); ctx.globalAlpha *= a;
    LANES.forEach((ln, li) => {
      for (let k = 0; k < 400; k++) { const tk = tA + k * rate + li * 0.1; if (tk > t) break; const f = (t - tk) / travel; if (f >= 1) continue;
        const [x, y] = along(ln, f), w = clamp(warm0 + (f - 0.12) * 1.9);
        ctx.fillStyle = mix(AIR_C, AIR_W, w); ell(x, y, 15, 15);
        if (w > 0.6 && f > 0.4) { ctx.fillStyle = WATER; ell(x + 12, y - 12, 7, 7); } }
    });
    ctx.restore();
  }
  // 下面的一格：卡片 + 一根温度条 / 两根“出水 vs 带走”的条
  const BOX = { x: 90, y: 1170, w: 900, h: 140 };
  function tempCard(k, a) {
    fade(a, () => {
      card(BOX, { bg: COL.panel });
      txt('冷风', BOX.x + 40, BOX.y + 70, { size: 40, weight: 900, color: AIR_C, base: 'middle' });
      const b = { x: BOX.x + 160, y: BOX.y + 44, w: BOX.w - 380, h: 52 };
      strokeR(b, COL.ink, 5, 26);
      const g = ctx.createLinearGradient(b.x, 0, b.x + b.w, 0); g.addColorStop(0, AIR_C); g.addColorStop(1, AIR_W);
      ctx.save(); ctx.fillStyle = g; rr({ x: b.x + 6, y: b.y + 6, w: Math.max(40, (b.w - 12) * k), h: b.h - 12 }, 20); ctx.fill(); ctx.restore();
      popAt(BOX.x + BOX.w - 110, BOX.y + 70, clamp(k * 1.2 - 0.2), () => txt('34℃', BOX.x + BOX.w - 110, BOX.y + 70, { size: 58, weight: 900, color: AIR_W, align: 'center', base: 'middle' }));
    });
  }
  // out：腺体出的水（蓝条）相对“风带走的”（灰条，固定）有多长；1 = 一样多
  function flowCard(out, a, label) {
    fade(a, () => {
      card(BOX, { bg: COL.panel });
      const x0 = BOX.x + 200, full = BOX.w - 260;
      txt('风带走', BOX.x + 30, BOX.y + 42, { size: 32, weight: 800, color: COL.dim, base: 'middle' });
      txt('鼻子出水', BOX.x + 30, BOX.y + 100, { size: 32, weight: 800, color: AIR_C, base: 'middle' });
      fillR({ x: x0, y: BOX.y + 24, w: full * 0.6, h: 36 }, COL.faint, 16);
      fillR({ x: x0, y: BOX.y + 82, w: full * 0.6 * out, h: 36 }, AIR_C, 16);
      line(x0 + full * 0.6, BOX.y + 14, x0 + full * 0.6, BOX.y + 128, COL.ink, 4, 0.7, [8, 6]);
      if (label) popAt(x0 + full * 0.6 * out - 10, BOX.y + 100, label.k, () => chip(label.s, Math.min(BOX.x + BOX.w - 110, x0 + full * 0.6 * out + 60), BOX.y - 30, label.bg, 1, 30));
    });
  }

  // ======================================================================= inside：把鼻子切开看
  // 0 切开：肉褶亮一下、“湿黏膜”  1 冷风从鼻孔进来，贴着肉褶之间的缝往里走  2 越走越暖，到最里头 34℃、带上水汽（停一拍）
  // 3 神经一闪，腺体一鼓一鼓地多出水  4 出得比带走的多：水积在底下，顺着鼻孔淌出去（停一拍）
  HERO.inside = S => {
    const t = S.t;
    const wet = lerp(0.25, 1, E.io(S.W(3, '多出水', 0.8))), level = E.io(S.W(4, '多的那些', 1.2)), drip = S.W(4, '淌出来', 0.4);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    section({ env: 0, wet, level, drip, nerve: E.out(S.W(3, '神经', 0.4)), hiT: S.W(0, '肉褶', 0.3) * (1 - S.B(1, 0.5)), t });
    air(t, S.beat(1) - 0.2, E.out(S.B(1, 0.4)));
    ctx.restore();
    popAt(500, 520, S.W(0, '肉褶', 0.35) * (1 - S.B(2, 0.3)), () => chip('几道肉褶', 760, 470, COL.panel, 1, 38, COL.ink));
    if (S.W(0, '肉褶', 0.35) > 0 && S.B(2, 0.3) < 1) fade(S.W(0, '肉褶', 0.35) * (1 - S.B(2, 0.3)), () => arrow(690, 500, 600, 610, COL.ink, 6, 1, 18));
    popAt(420, 1060, S.W(0, '黏膜', 0.35) * (1 - S.B(3, 0.3)), () => chip('湿黏膜', 420, 1060, MUC_DK, 1, 40, '#FFFFFF'));
    popAt(120, 990, S.W(1, '冷风', 0.35) * (1 - S.B(2, 0.3)), () => chip('冷风', 130, 990, AIR_C, 1, 40, '#FFFFFF'));
    popAt(880, 650, S.W(2, '三十四度', 0.35), () => chip('34℃', 900, 650, AIR_W, 1, 46, '#FFFFFF'));
    popAt(900, 760, S.W(2, '水汽', 0.35), () => chip('吸饱水汽', 900, 760, AIR_C, 1, 34, '#FFFFFF'));
    popAt(700, 380, S.W(3, '神经', 0.35), () => chip('神经', 700, 380, NERVE, 1, 38, COL.ink));
    popAt(420, 1060, S.W(3, '腺体', 0.35) * (1 - S.B(4, 0.3)), () => chip('腺体：多出水', 420, 1060, AIR_C, 1, 38, '#FFFFFF'));
    popAt(250, 1080, S.W(4, '淌出来', 0.35), () => chip('多的淌出来', 290, 1060, AIR_C, 1, 38, '#FFFFFF'));
    // 下面一格：先是温度条（冷风 → 34℃），讲到出水时换成“出水 vs 带走”
    const swap = S.B(3, 0.4);
    tempCard(E.io(S.W(2, '三十四度', 1.2)) * 0.97 + 0.03 * S.B(1, 0.5), E.out(S.B(1, 0.5)) * (1 - swap));
    flowCard(lerp(0.75, 1.0, E.io(S.W(3, '多出水', 0.8))) + 0.5 * E.io(S.W(4, '还多', 1.0)), swap,
      { s: '多出来了', k: S.W(4, '多的那些', 0.35), bg: AIR_C });
  };

  // ======================================================================= indoor：进屋试试
  // 0 背景从冷蓝变成屋里的暖黄，进来的空气一进门就是暖的；腺体歇下来，积水退掉，鼻孔不淌了；下面两根条一样长
  // 1 一句限定：进屋还一直流、鼻涕变黄、发烧 —— 可能是真感冒（下面一格换成三张小卡）
  HERO.indoor = S => {
    const t = S.t;
    const env = E.io(S.W(0, '暖和屋', 1.0)), rest = E.io(S.W(0, '不用加班', 1.2)), stop = E.io(S.W(0, '停了', 0.8));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    section({ env, wet: lerp(1, 0.2, rest), level: 1 - stop, drip: 1 - Math.max(stop, rest * 0.7), nerve: 1 - rest, t });
    air(t, S.t0 - 3, 1, env * 0.85);
    ctx.restore();
    popAt(150, 330, S.W(0, '暖和屋', 0.35) * (1 - S.B(1, 0.3)), () => chip('进屋了', 170, 330, WARM_DK, 1, 40, COL.ink));
    popAt(420, 1060, S.W(0, '不用加班', 0.35) * (1 - S.B(1, 0.3)), () => chip('歇下来了', 420, 1060, SCARF, 1, 40, '#FFFFFF'));
    const swap = S.B(1, 0.4);
    flowCard(lerp(1.5, 1.0, rest), 1 - swap, { s: '刚刚好', k: S.W(0, '停了', 0.35), bg: SCARF });
    // 限定：三张小卡 + 结论
    fade(E.out(swap), () => {
      card(BOX, { bg: COL.panel });
      const items = [['进屋还流', '一直流'], ['鼻涕变黄', '变黄'], ['发烧', '发烧']];
      items.forEach(([s, w], i) => popAt(BOX.x + 120 + i * 230, BOX.y + 70, S.W(1, w, 0.35), () => chip(s, BOX.x + 120 + i * 230, BOX.y + 70, i === 1 ? YEL : COL.panel, 1, 34, COL.ink)));
      popAt(BOX.x + BOX.w - 110, BOX.y + 70, S.W(1, '真感冒', 0.35), () => chip('可能是感冒', BOX.x + BOX.w - 120, BOX.y + 70, HAT, 1, 32, '#FFFFFF'));
    });
  };

  // ======================================================================= cover：封面海报
  // 一样东西：那张冻红了鼻尖的正脸，鼻孔下面挂着一大滴清鼻涕，冷风正吹过来。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#7CC3F2', '#1E4FB8', { x: cx, y: cy });
    if (!S.layout) { ctx.save(); ctx.beginPath(); ctx.rect(b.x - 200, b.y, b.w + 400, b.h); ctx.clip(); wind(b.x - 200, b.x + b.w + 200, b.y + 60, b.y + b.h - 60, 0.6, 1, 6); ctx.restore(); }
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    const z = S.layout ? 0.8 : 0.95; ctx.scale(z, z); ctx.translate(0, S.layout ? -60 : 60);
    person({ cold: 1, mood: 'sad', look: [0.1, 0.9], drops: [{ y: 40, s: 34 }] });
    ctx.restore();
  };
})();
