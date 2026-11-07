'use strict';
// 摸着不烫，怎么睡一觉就烫出泡了 —— 竖屏 1080×1920，cream + cutout（彩纸叠贴，米色纸板底）。
// alarm：手碰开水 → 疼报警 → 缩手 → 热只停在表皮
// accumulate：44℃热水袋压皮肤 → 报警不响 → 热逐层渗 → 温度×时间 → 真皮坏死 → 就医 → 暖宝宝更快 → 睡着一整夜
// moment：深夜被窝，热水袋塞脚边；结尾那次把它从被窝里抽出去
(() => {
  const CX = W / 2;
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const SKIN = '#F0C29C', DERM = '#E7A684', DEEP = '#C97F66', NIGHT = '#3B3050', BED = '#DDE6E0';

  const paper = (r, color, rad = 14, alpha = 1) => { ctx.fillStyle = color; fillR(r, color, rad, alpha); };
  const lab = (s, x, y, o = {}) => txt(s, x, y, { size: 34, weight: 700, color: COL.ink, ...o });
  const tagP = (s, x, y, c, k, o = {}) => {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k));
    pill(s, 0, 0, { size: 34, weight: 800, bg: c, color: COL.bg, align: 'center', h: 58, rad: 10, ...o });
    ctx.restore();
  };
  // 橡胶热水袋：鼓起的椭圆身 + 竖棱纹 + 盖子。x,y 中心；s 比例
  function bottle(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    const body = o.col || '#E14B3B';
    ctx.fillStyle = body; ell(0, 0, 150, 120);                       // 袋身
    ctx.fillStyle = rgba('#F4E6C9', 0.55);                           // 棱纹：纸板色细条
    for (let i = -3; i <= 3; i++) fillR({ x: i * 38 - 5, y: -104 + Math.abs(i) * 8, w: 10, h: 208 - Math.abs(i) * 16 }, '#F4E6C9', 5, 0.5);
    ctx.fillStyle = body; ell(-118, -66, 56, 30);                    // 颈肩
    fillR({ x: -152, y: -118, w: 66, h: 56 }, body, 14);             // 瓶口
    fillR({ x: -152, y: -132, w: 66, h: 18 }, '#A93426', 8);         // 盖沿
    if (o.temp) {                                                   // 温度签
      ctx.save(); ctx.rotate(-0.08); ctx.globalAlpha = o.tempA ?? 1;
      fillR({ x: -70, y: -34, w: 150, h: 72 }, COL.panel, 10);
      txt(o.temp, 5, 18, { size: 52, weight: 900, fam: F.disp, color: COL.ink, align: 'center' });
      ctx.restore();
    }
    ctx.restore();
  }
  // 剪纸手：腕臂 + 掌 + 拇指；rot 绕腕部
  function hand(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
    const c = o.col || SKIN;
    fillR({ x: 0, y: -30, w: 190, h: 60 }, c, 22);                   // 臂
    ell(198, -2, 60, 52);                                            // 掌
    fillR({ x: 176, y: 38, w: 58, h: 22 }, c, 11);                   // 拇指
    ctx.restore();
  }
  // 皮肤剖面：表皮（薄）/ 真皮（中）/ 深层，热从上往下渗；hurt 到哪儿画坏死色
  function skin(r, o = {}) {
    const epi = 0.16, der = 0.5;                                     // 各层占高比例
    paper({ x: r.x, y: r.y, w: r.w, h: r.h * epi }, SKIN, 10);       // 表皮
    paper({ x: r.x, y: r.y + r.h * epi, w: r.w, h: r.h * (der - epi) }, DERM, 10);   // 真皮
    paper({ x: r.x, y: r.y + r.h * der, w: r.w, h: r.h * (1 - der) }, DEEP, 10);     // 深层
    const heat = o.heat || 0, hurt = o.hurt || 0;
    if (heat > 0) {                                                  // 热渗到的深度（热色半透明）
      ctx.save(); ctx.globalAlpha = 0.5;
      ctx.fillStyle = COL.hot;
      fillR({ x: r.x, y: r.y, w: r.w, h: r.h * epi + (r.h * 0.84) * heat * 0.4 }, COL.hot, 12, 1);
      ctx.restore();
    }
    if (hurt > 0) {                                                  // 坏死：暗色从下压到真皮
      ctx.save(); ctx.globalAlpha = 0.75; ctx.fillStyle = '#5E3A3A';
      fillR({ x: r.x, y: r.y + r.h * epi, w: r.w, h: r.h * (der - epi) * hurt }, '#5E3A3A', 12, 1);
      ctx.restore();
    }
    if (o.tag) {                                                     // 层名（热渗到哪层亮哪层的签）
      const tags = [['表皮', epi / 2], ['真皮', (epi + der) / 2], ['深层', (1 + der) / 2]];
      const hide = o.hideTag ?? 0;
      tags.forEach(([n, f], i) => { const k = clamp((o.tagP ?? 0) - i * 0.6) * (i === 1 ? 1 : 1 - hide); if (k > 0) tagP(n, r.x + r.w + 14, r.y + r.h * f, COL.panel, k, { color: COL.ink }); });
    }
  }
  // 蒸汽：三条弯细线（纸板色）
  function steam(x, y, s, a, S) {
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = COL.bg; ctx.lineWidth = 9; ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const dx = i * 34 - 34, wob = Math.sin(S.t * 2 + i * 1.9) * 10;
      ctx.beginPath(); ctx.moveTo(x + dx, y); ctx.bezierCurveTo(x + dx - 14 + wob, y - 44 * s, x + dx + 14 - wob, y - 92 * s, x + dx + wob * 0.6, y - 136 * s); ctx.stroke();
    }
    ctx.restore();
  }
  // 闹钟/警铃：纸铃 + 叉（不响）
  function bell(x, y, s, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.shake ? Math.sin(o.t * 18) * 0.12 * o.shake : 0);
    ctx.fillStyle = o.col || COL.sun;
    ell(0, 6, 34, 30);                                               // 铃身
    fillR({ x: -10, y: -34, w: 20, h: 14 }, o.col || COL.sun, 7);    // 顶
    ctx.fillStyle = '#F4E6C9'; ell(0, 30, 9, 9);                     // 铃锤
    ctx.restore();
  }

  // ======================================================================
  // alarm：皮肤怎么报警（2 句）
  HERO.alarm = S => {
    // 上：一杯开水，手伸过去碰到 → “缩手”时弹回
    const cupX = CX - 210, cupY = 560;
    paper({ x: cupX - 120, y: cupY - 10, w: 240, h: 280 }, COL.panel, 26);        // 杯身
    ctx.fillStyle = '#6FB0C7'; fillR({ x: cupX - 96, y: cupY + 26, w: 192, h: 200 }, '#6FB0C7', 18);  // 热水
    paper({ x: cupX + 96, y: cupY + 60, w: 60, h: 90 }, COL.panel, 24);           // 杯把
    steam(cupX, cupY - 26, 1, 0.85, S);
    tagP('开水', cupX - 150, cupY + 300, COL.panel, Math.min(S.B(0, 0.4), 1), { color: COL.ink });
    // 手：先慢慢靠近，念到“缩手”时猛地弹回
    const reach = E.io(clamp(S.B(0, 0.8))), back = E.out(S.W(0, '缩手', 0.35));
    const hx = cupX + 160 + 260 * (1 - reach) + 430 * back;
    const hy = cupY + 120 - 90 * back;
    hand(hx, hy, 1, { rot: -0.1 + back * 0.5 });
    // 接触点烫痕 + “疼！”
    if (S.W(0, '缩手', 0.3) > 0) tagP('疼！', cupX + 210, cupY - 60, COL.hot, S.W(0, '缩手', 0.3), { color: COL.on });
    bell(CX + 330, 340, 1.15, { shake: S.W(0, '报警', 0.4), t: S.t });
    tagP('皮肤报警', CX + 330, 430, COL.sun, S.W(0, '报警', 0.4), { color: COL.ink });
    // 下：皮肤剖面，热只在表层
    const r = { x: CX - 330, y: 960, w: 540, h: 280 };
    skin(r, { heat: 0.18 * E.io(S.B(1, 0.9)), tag: true, tagP: S.B(1, 0.4) });
    tagP('伤只在表面', r.x + 150, r.y - 60, COL.mint, S.W(1, '表面', 0.4), { color: COL.ink });
    lab('接触短，热进不去', r.x, r.y + r.h + 70, { size: 36, color: COL.dim });
  };

  // ======================================================================
  // accumulate：热量慢慢攒（6 句）
  HERO.accumulate = S => {
    const r = { x: CX - 300, y: 470, w: 600, h: 400 };
    const late = S.B(2, 0.8);                                        // 句3起：收掉前面讲过的签
    // 44℃ 热水袋压在皮肤上面
    bottle(CX - 170, r.y - 96, 0.9, { temp: '44℃', rot: -0.15, tempA: 1 - late });
    ctx.save(); ctx.globalAlpha = 1 - late;
    tagP('不烫，只暖', CX + 210, 330, COL.mint, S.B(0, 0.5), { color: COL.ink });
    ctx.restore();
    // 报警不响：叉掉的铃
    const bx0 = CX + 320;
    bell(bx0, 430, 1, { col: COL.faint, t: S.t });
    const noK = S.W(0, '不响', 0.4);
    if (noK > 0) {
      ctx.save(); ctx.globalAlpha = noK; ctx.strokeStyle = COL.hot; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(bx0 - 34, 396); ctx.lineTo(bx0 + 34, 464); ctx.moveTo(bx0 + 34, 396); ctx.lineTo(bx0 - 34, 464); ctx.stroke(); ctx.restore();
    }
    // 皮肤剖面：热逐层下渗（句2），真皮坏死（句3“坏死”时）
    const heat = E.io(S.B(1, 1.6));
    const hurt = E.io(S.W(2, '坏死', 0.8));
    skin(r, { heat: Math.min(heat * 1.1, 1), hurt, tag: true, tagP: S.B(1, 0.4), hideTag: late });
    tagP('真皮坏死', r.x + 120, r.y + r.h * 0.34, COL.hot, hurt, { color: COL.on });
    // 就医提醒（句4）：创可贴 + 签
    if (S.B(3, 0.4) > 0) {
      const k = pop(S.B(3, 0.4));
      ctx.save(); ctx.translate(CX - 380, 560); ctx.scale(k, k); ctx.rotate(-0.35);
      fillR({ x: -90, y: -24, w: 180, h: 48 }, COL.sun, 22);
      fillR({ x: -26, y: -24, w: 52, h: 48 }, '#F4E6C9', 4);
      ctx.restore();
      tagP('发白起泡→烧伤科', CX - 300, 680, COL.hot, S.B(3, 0.4), { color: COL.on });
    }
    // 睡着压住（句6）：夜暗 + 被子压下来（波浪下沿读得出是被子）
    const sleep = E.io(S.B(5, 0.9));
    if (sleep > 0) {
      ctx.save(); ctx.globalAlpha = sleep * 0.55; ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H); ctx.restore();
      const by = r.y - 176 - 30 * (1 - sleep);
      ctx.save(); ctx.globalAlpha = sleep;
      paper({ x: CX - 370, y: by, w: 740, h: 92 }, COL.mint, 30);
      for (let i = 0; i < 5; i++) ell(CX - 300 + i * 152, by + 92, 86, 30);
      ctx.restore();
      tagP('被子', CX - 300, by + 20, COL.panel, S.W(5, '压住', 0.4), { color: COL.ink });
      tagP('一整夜', CX + 180, by + 20, COL.blue, S.W(5, '一整夜', 0.4), { color: COL.on });
    }
    // 底部仪表：温度×时间 → 损伤深度
    const g = { x: CX - 380, y: 950, w: 760, h: 300 };
    ctx.fillStyle = COL.panel; card(g, {});
    // 44℃ 一根损伤条（慢）；句5 出第二根 55℃（快）
    const bar = (yy, label, temp, p, col) => {
      lab(label, g.x + 40, yy + 40, { size: 34 });
      const b0 = { x: g.x + 250, y: yy, w: 420, h: 52 };
      ctx.save(); ctx.beginPath(); ctx.rect(b0.x, b0.y, b0.w, b0.h); ctx.clip();
      paper(b0, '#EDE0CC', 10);
      paper({ x: b0.x, y: b0.y, w: b0.w * clamp(p), h: b0.h }, col, 10);
      ctx.restore();
      // 刻度：表面 / 真皮
      ['表面', '真皮', '深层'].forEach((n, i) => txt(n, b0.x + 6 + (b0.w - 24) * [0.12, 0.5, 0.88][i], yy - 12, { size: 24, weight: 700, color: COL.dim }));
      txt(temp, b0.x + b0.w + 20, yy + 40, { size: 44, weight: 900, fam: F.disp, color: col });
    };
    bar(g.y + 70, '热水袋', '44℃', E.io(S.B(2, 2.2)), '#E8833B');
    if (S.B(4, 0.3) > 0) bar(g.y + 190, '暖宝宝', '55℃', E.io(S.B(4, 0.9)), COL.hot);
    tagP('温度×时间', g.x + g.w - 140, g.y - 44, COL.panel, S.W(2, '温度乘时间', 0.5), { color: COL.ink });
  };

  // ======================================================================
  // 生活里的那一刻：深夜被窝，热水袋塞在脚边
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const dawn = close ? 1 : 0;                                      // 结尾：天微亮、热水袋被拿走
    // 夜屋：深紫墙 + 月亮窗
    ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, 1340);
    const wall = mix(NIGHT, '#6E5E8E', dawn * 0.5);
    paper({ x: 90, y: 150, w: 320, h: 420 }, '#2A2140', 16);         // 窗
    ctx.fillStyle = mix('#F2D98C', '#F8EDD2', dawn); ell(210, 280, 46, 46);   // 月/晨光
    paper({ x: 90, y: 560, w: 320, h: 26 }, '#241B38', 8);           // 窗台
    ctx.fillStyle = rgba('#F2D98C', 0.14 + dawn * 0.1); ell(210, 280, 90, 90);
    // 床：床头板 + 床垫 + 被子（脚那头鼓着），铺满下半幅
    paper({ x: 110, y: 560, w: 80, h: 480 }, '#5B3A2E', 26);         // 床头
    paper({ x: 110, y: 920, w: 900, h: 150 }, '#8A6A55', 34);        // 床垫
    paper({ x: 60, y: 720, w: 380, h: 160 }, COL.panel, 40);         // 枕头
    const k1 = E.io(clamp((u - 0.6) / 1.2));
    paper({ x: 110, y: 770 - k1 * 16, w: 830, h: 260 }, BED, 44);    // 被子
    ell(560, 880, 130, 80);                                          // 被子下腿脚的鼓包
    // 脚露出一截
    ctx.fillStyle = SKIN; ell(978, 890, 60, 52);
    // 第二句：脚背上冒出一个小泡
    if (!close && S.B(1, 0.5) > 0) {
      const bk = pop(S.B(1, 0.5));
      ctx.save(); ctx.translate(968, 856); ctx.scale(bk, bk);
      ctx.fillStyle = '#E77B6B'; ell(0, 0, 26, 20);
      ctx.fillStyle = '#F2B8A9'; ell(-6, -6, 10, 8);
      ctx.restore();
    }
    // 热水袋贴着脚——开场 0.2–1.4s 从右侧滑进被窝边；结尾被抽走
    const inK = close ? 0 : E.io(clamp((u - 0.2) / 1.2));
    const outK = close ? E.io(clamp(u / 1.4)) : 0;
    const bx2 = 930 + 340 * (1 - inK) + 380 * outK, by2 = 800 - 150 * outK;
    bottle(bx2, by2, 1.05, { rot: -0.9 });
    if (!close) steam(bx2 - 70, by2 - 80, 0.7, 0.5 * inK, S);
    // 睡着：Z 号
    if (!close && u > 2.2) tagP('z z', 800, 660 - (u % 2.4) * 30, COL.blue, Math.min((u - 2.2) / 0.5, 0.9) * (1 - (u % 2.4) / 2.4), { color: COL.on, size: 30, h: 50 });
    ctx.restore();
  };

  // ======================================================================
  // 封面主体：红胶热水袋扒在卡片上沿，旁边一条被子角
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    posterBg('#FF8A3C', '#B33A22', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy + 40);
    const k = Math.min(b.w / 960, b.h / 760); ctx.scale(k, k);
    paper({ x: -430, y: 180, w: 860, h: 150 }, BED, 40);             // 被子边
    ell(230, 190, 120, 66);                                          // 被下脚的鼓包
    bottle(-60, -30, 1.7, { rot: 0.55 });
    steam(60, -240, 0.9, 0.6, S);
    ctx.restore();
  };
})();
