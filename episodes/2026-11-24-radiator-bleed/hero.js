'use strict';
// 暖气不热放放水？— 竖屏 1080×1920，notebook + pen（实心色块自带描边，只管填色不描边）
// loop：楼剖面看封闭的一圈——换热站泵热水上立管 → 各层暖气片 → 回水管回站重烧，同一圈水
// airlock：暖气片剖面——顶上气泡堵住进水口 = 半凉；拧排气阀放气 → 热水灌满（排气阀实拍 key）
// drain：同一座楼——接着放水 → 压力表掉 → 换热站补冷水 → 整管变凉邻居遭殃（放水实拍 drain）
// moment：晚上回家，你的手摸上暖气片上半截——凉的；结尾整片热了
(() => {
  const CX = W / 2;
  const HOT = () => COL.accent, COLD = () => COL.blue, WAT = k => mix(COL.blue, COL.accent, clamp(k));
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const tagP = (s, x, y, c, k, o = {}) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); pill(s, 0, 0, { size: 33, weight: 800, bg: c, color: COL.bg, align: 'center', h: 56, rad: 10, ...o }); ctx.restore(); };
  const lab = (s, x, y, o = {}) => txt(s, x, y, { size: 33, weight: 700, color: COL.ink, ...o });
  const solid = (c, fn, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); ctx.restore(); };

  // ---------- 小零件 ----------
  // 暖气片剖面：x,y,w,h；lev=水位(从底)，warm=0凉→1热，pocket=顶部气囊高度比例，valveK=拧阀中，vented=气放掉多少
  function radiator(x, y, w, h, lev, warm, pocket, valveK = 0, vented = 0, mini = false) {
    const inX = x + 26, inY = y + 30, inW = w - 52, inH = h - 64;
    // 外壳
    solid(COL.panel, () => rr({ x, y, w, h }, 26));
    // 内腔底衬（冷色）
    solid(rgba(COL.blue, 0.28), () => rr({ x: inX, y: inY, w: inW, h: inH }, 14));
    // 水：从底灌到 lev
    const wl = inY + inH * (1 - lev);
    ctx.save(); rr({ x: inX, y: inY, w: inW, h: inH }, 14); ctx.clip();
    solid(WAT(warm), () => ctx.rect(inX, wl, inW, inY + inH - wl));
    // 顶部气囊：贴着内腔顶的一层气带（上浮的小泡还在往里聚）
    if (pocket > 0.02) {
      const ph = inH * pocket + 16;
      solid('#FBF8F0', () => rr({ x: inX + 6, y: inY + 8, w: inW - 12, h: ph }, Math.min(20, ph / 2)), 0.96);
      for (let i = 0; i < 4; i++) { const p = (S0t() * 0.6 + h1(i * 7)) % 1; ctx.globalAlpha = 0.5 * (1 - p); ctx.strokeStyle = COL.blue; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(inX + inW * (0.3 + h1(i * 3) * 0.4), inY + 30 + p * ph * 0.7, 7 - p * 3, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    ctx.restore();
    // 散热槽线（几条竖道）
    for (let i = 1; i < 6; i++) line(inX + inW * i / 6, inY + 10, inX + inW * i / 6, inY + inH - 10, rgba(COL.ink, 0.35), 5);
    // 进水管：左上进来；出水管：右下出去（mini 剖面不画）
    if (!mini) {
      line(x - 60, y + 58, inX + 40, y + 58, COL.ink, 10);
      line(x - 60, y + 58, x - 60, y + 130, COL.ink, 10);
      line(inX + inW - 40, y + h - 40, x + w + 60, y + h - 40, COL.ink, 10);
      line(x + w + 60, y + h - 40, x + w + 60, y + h + 30, COL.ink, 10);
    }
    // 排气阀：右上角六角螺母 + 钥匙孔；拧阀时整体轻转（mini 不画）
    const vx = x + w - 34, vy = y + 34;
    if (!mini) {
      ctx.save(); ctx.translate(vx, vy); ctx.rotate(valveK * 1.2);
      solid(COL.sun, () => { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const px = Math.cos(a) * 17, py = Math.sin(a) * 17; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } });
      ctx.restore();
      solid(COL.ink, () => ctx.arc(vx, vy, 5, 0, 7));
    }
    // 放气：阀口嘶出的气流（弯曲线 + 小涡）
    if (vented > 0.02) {
      ctx.save(); ctx.strokeStyle = COL.blue; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.globalAlpha = vented;
      for (let i = 0; i < 3; i++) {
        const p0 = (S0t() * 1.3 + i / 3) % 1;
        ctx.globalAlpha = vented * (1 - p0) * 0.9;
        ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const yy = vy - 12 - p0 * 120 - j * 8, xx = vx + 14 + Math.sin(j * 0.9 + i * 2 + p0 * 6) * (10 + p0 * 18); j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
      ctx.restore();
    }
    return { vx, vy, inX, inY, inW, inH };
  }
  const S0t = () => (G && G.t !== undefined ? G.t : 0);

  // 换热站小房子 + 泵
  function station(x, y, w, h, k, coldIn) {
    solid(COL.panel, () => rr({ x, y, w, h }, 18), k);
    // 房顶
    solid(COL.accent2, () => { ctx.moveTo(x - 14, y + 8); ctx.lineTo(x + w / 2, y - h * 0.42); ctx.lineTo(x + w + 14, y + 8); }, k);
    // 泵：转着的圆轮
    const px = x + w * 0.3, py = y + h * 0.56;
    ctx.save(); ctx.globalAlpha = k; ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(px, py, 26, 0, 7); ctx.stroke();
    const a = S0t() * 3;
    line(px, py, px + Math.cos(a) * 22, py + Math.sin(a) * 22, COL.ink, 6);
    line(px, py, px + Math.cos(a + 2.1) * 22, py + Math.sin(a + 2.1) * 22, COL.ink, 6);
    ctx.restore();
    // 补进冷水：左边一支蓝管往站内注水
    if (coldIn > 0.02) {
      solid(COL.blue, () => ctx.rect(x - 130, py - 12, 120 * coldIn, 24), coldIn);
      for (let i = 0; i < 4; i++) { const p = (S0t() * 1.4 + i / 4) % 1; ctx.globalAlpha = coldIn * (1 - p); ctx.fillStyle = COL.blue; ell(x - 130 + p * 115, py, 8, 8); }
      ctx.globalAlpha = 1;
      tagP('补冷水', x - 160, py - 54, COL.blue, coldIn, { color: COL.on });
    }
    lab('换热站', x + w * 0.62, y + h * 0.6, { align: 'center', alpha: k });
  }

  // 楼里一根立管串三层暖气片的剖面。k=出现的量；hotK 每层热度 [0..1]×3；drainAt=-1 或层号
  function building(b, fill, hotK, o = {}) {
    const { x, y, w } = b;
    const stY = y + b.stH;                       // 换热站顶
    const floors = [0.14, 0.44, 0.74].map(f => y + b.h * f);   // 三层暖气的 y
    const sx = x + w * 0.18, rx = x + w * 0.82;  // 供水管、回水管 x
    const radW = w * 0.3, radH = 96, radX = x + w * 0.35;
    // 楼框 + 地板
    ctx.save(); ctx.globalAlpha = 0.75;
    line(x, y, x + w, y, COL.ink, 5); line(x, y, x, stY + b.h2, COL.ink, 5); line(x + w, y, x + w, stY + b.h2, COL.ink, 5);
    floors.forEach(fy => line(x, fy + radH + 46, x + w, fy + radH + 46, rgba(COL.ink, 0.4), 4));
    ctx.restore();
    // 供水立管（热度随各层取平均）
    const supplyC = WAT(hotK.reduce((s, v) => s + v, 0) / 3);
    solid(supplyC, () => ctx.rect(sx - 15, y + 40, 30, stY - y - 30), fill);
    // 回水立管（总偏凉）
    solid(mix(supplyC, COL.blue, 0.55), () => ctx.rect(rx - 15, y + 40, 30, stY - y - 30), fill * (o.retA === undefined ? 1 : o.retA));
    // 每层的暖气片 + 连接管
    floors.forEach((fy, i) => {
      const wk = hotK[i];
      line(sx, fy + radH * 0.7, radX, fy + radH * 0.7, WAT(wk), 12, fill);
      line(radX + radW, fy + radH * 0.7, rx, fy + radH * 0.7, mix(WAT(wk), COL.blue, 0.5), 12, fill);
      radiator(radX, fy, radW, radH, 0.8, wk, 0, 0, 0, true);
      // 流动小点
      if (fill > 0 && wk > 0.15) {
        const n = 3;
        for (let d = 0; d < n; d++) {
          const p = (S0t() * 0.5 + d / n + i * 0.23) % 1;
          ctx.globalAlpha = 0.85 * fill;
          ctx.fillStyle = p < 0.5 ? WAT(wk) : mix(WAT(wk), COL.blue, 0.5);
          const dx = p < 0.5 ? lerp(sx, radX, p * 2) : lerp(radX + radW, rx, p * 2 - 1);
          ell(dx, fy + radH * 0.7, 7, 7);
        }
        ctx.globalAlpha = 1;
      }
    });
    // 立管里的上行 / 下行水纹（短划顺着流向走，不像圆孔）
    for (let d = 0; d < 6; d++) {
      const p = (S0t() * 0.4 + d / 6) % 1;
      ctx.globalAlpha = 0.8 * fill;
      ctx.fillStyle = supplyC; fillR({ x: sx - 4, y: stY - p * (stY - y - 70) - 10, w: 8, h: 20 }, supplyC, 4, 0.8 * fill);
      ctx.fillStyle = mix(supplyC, COL.blue, 0.55); fillR({ x: rx - 4, y: y + 40 + p * (stY - y - 70) - 10, w: 8, h: 20 }, mix(supplyC, COL.blue, 0.55), 4, 0.8 * fill);
    }
    ctx.globalAlpha = 1;
    return { sx, rx, floors, radX, radW, radH, stY };
  }

  // 压力表
  function gauge(x, y, r, p, k) {
    if (k <= 0) return;
    ctx.save(); ctx.globalAlpha = k;
    solid('#FBF8F0', () => ctx.arc(x, y, r, 0, 7));
    for (let i = 0; i <= 4; i++) { const a = Math.PI * (0.75 + i * 0.375); line(x + Math.cos(a) * r * 0.72, y + Math.sin(a) * r * 0.72, x + Math.cos(a) * r * 0.88, y + Math.sin(a) * r * 0.88, COL.ink, 4); }
    const a = Math.PI * (0.75 + p * 1.5);
    line(x, y, x + Math.cos(a) * r * 0.68, y + Math.sin(a) * r * 0.68, COL.hot, 7);
    ctx.fillStyle = COL.ink; ell(x, y, 6, 6);
    lab('压力', x, y + r + 30, { align: 'center', size: 28 });
    ctx.restore();
  }

  // ======================================================================
  // loop：封闭的一圈（2 句）
  HERO.loop = S => {
    const k0 = E.io(S.B(0, 0.9)), k1 = E.io(S.B(1, 0.9));
    const st = { x: 390, y: 1150, w: 300, h: 130 };
    const kst = E.out(S.W(0, '换热站', 0.5));
    station(st.x, st.y, st.w, st.h, kst, 0);
    // 楼：供水管先从站里长上去（句1），回水管句2再来
    const b = { x: 140, y: 300, w: 800, h: 1080, stH: 0, h2: 0 };
    b.stH = st.y - b.y; b.h2 = 20;
    const supK = E.io(clamp(S.F(0, 0.35, 1.0)));
    const hotK = [0.9, 0.9, 0.9].map((v, i) => v * E.io(clamp(S.F(0, 0.5 + i * 0.15, 0.6))));
    building(b, supK, hotK, { retA: k1 });
    tagP('热水压上去', b.x + 165, b.y + 470, HOT(), S.W(0, '热水', 0.4), { color: COL.on });
    tagP('暖气片', b.x + 435, b.y + 130, COL.panel, S.W(0, '暖气片', 0.4), { color: COL.ink });
    tagP('回水管', b.x + 700, b.y + 520, COLD(), S.W(1, '回水管', 0.4), { color: COL.on });
    // 句2：回去重新烧 + 同一圈水的圈标
    const badgeK = E.out(S.W(1, '重新烧', 0.6));
    if (badgeK > 0) {
      const bx2 = 850, by2 = 1090, br = 74;
      ctx.save(); ctx.globalAlpha = badgeK;
      ctx.strokeStyle = COL.accent; ctx.lineWidth = 8; ctx.setLineDash([26, 18]); ctx.lineDashOffset = -S.t * 40;
      ctx.beginPath(); ctx.arc(bx2, by2, br, 0, 7); ctx.stroke(); ctx.setLineDash([]);
      ctx.restore();
      tagP('同一圈水', bx2, by2 + 122, COL.accent, badgeK, { color: COL.on });
    }
  };

  // ======================================================================
  // airlock：顶住的是气（4 句）；上部留给 放大框→排气阀实拍
  HERO.airlock = S => {
    const R = radiator(160, 640, 760, 580,
      lerp(0.45, 1, E.io(S.W(2, '灌满', 1.2))),       // 水位：放气时灌满
      E.out(S.B(0, 0.8)) * (1 - 0) + 0,              // 底水温度
      lerp(0.42, 0, E.io(S.W(2, '嘶', 1.6))),        // 气囊：嘶一声后瘪掉
      S.W(2, '拧开', 0.6),                           // 拧阀
      S.W(2, '嘶', 1.8));                            // 气流
    // 热水只到下半截：下半暖光、上半冷光（放气后这两个标签要收）
    const coolFade = 1 - E.io(S.W(2, '嘶', 0.8));
    tagP('热水只到这', 300, 1100, HOT(), S.W(1, '下半截', 0.4) * coolFade, { color: COL.on });
    tagP('上半截凉', 700, 720, COLD(), S.W(1, '一半热一半凉', 0.5) * coolFade, { color: COL.on });
    // 句1：放大框——进气口被气泡顶住
    const zk = E.out(S.B(0, 0.5)) * (1 - E.io(S.B(2, 0.4)));
    if (zk > 0.01) {
      ctx.save(); ctx.globalAlpha = zk;
      const zc = { x: 150, y: 290, w: 460, h: 300 };
      card(zc, {});
      ctx.save(); rr({ x: zc.x + 14, y: zc.y + 14, w: zc.w - 28, h: zc.h - 28 }, 12); ctx.clip();
      ctx.translate(zc.x + 20, zc.y + 40);
      // 放大：进水口 + 大气泡压在上面
      solid(COL.blue, () => ctx.rect(30, 150, 90, 40), 0.5);          // 进水管口
      solid('#FBF8F0', () => ctx.ellipse(250, 120, 160, 84, 0, 0, 7));
      ctx.strokeStyle = COL.blue; ctx.lineWidth = 4;
      for (let i = 0; i < 3; i++) { const p = (S0t() * 0.8 + i / 3) % 1; ctx.globalAlpha = zk * (1 - p); ctx.beginPath(); ctx.arc(220 + i * 40, 150 + p * 60, 9 - p * 4, 0, 7); ctx.stroke(); }
      ctx.restore();
      lab('空气积在顶上', zc.x + zc.w / 2, zc.y + zc.h + 34, { align: 'center' });
      ctx.restore();
      tagP('气泡', 700, 330, COL.panel, S.W(0, '气泡', 0.4), { color: COL.ink });
      line(640, 380, 560, 700, rgba(COL.ink, 0.4), 4, zk, [10, 10]);
    }
    // 句2：进水口被堵——水想进进不来：红箭头沿进水管顶在气泡边上
    const bk = E.out(S.W(1, '堵住', 0.4)) * (1 - E.io(S.W(2, '嘶', 0.8)));
    if (bk > 0.01) {
      ctx.save(); ctx.globalAlpha = bk;
      arrow(60, 698, 150, 698, COL.hot, 10, 1, 18);          // 热水想往里走
      line(196, 678, 236, 718, COL.hot, 11); line(236, 678, 196, 718, COL.hot, 11);   // ✗ 顶在进水口
      ctx.restore();
      tagP('堵住进水口', 430, 695, COL.hot, bk, { color: COL.on });
    }
    // 句2起：排气阀实拍卡（上半），下半屏剖面继续演
    const pk = E.io(S.W(2, '排气阀', 0.7));
    if (pk > 0.01) {
      ctx.save(); ctx.globalAlpha = pk;
      const pr = { x: 110, y: 272, w: 560, h: 330 };
      fillR({ x: pr.x - 8, y: pr.y - 8, w: pr.w + 16, h: pr.h + 78 }, COL.panel, 18);
      img('key', pr, { fit: 'cover', rad: 12, focus: [0.5, 0.45] });
      lab('排气阀 · 实拍', pr.x + pr.w / 2, pr.y + pr.h + 42, { align: 'center' });
      credit('key', pr.x + pr.w - 14, pr.y + pr.h - 14, { align: 'right', size: 24 });
      ctx.restore();
      // 阀边的“嘶——”
      tagP('嘶——', R.vx + 60, R.vy - 110, COL.panel, S.W(2, '嘶', 0.3), { color: COL.ink });
    }
    // 句3：见稳水就关 + 整片热
    tagP('出稳水就关', 730, 320, COL.accent, S.W(3, '稳稳的水', 0.5), { color: COL.on });
    if (E.io(S.B(3, 0.5)) > 0) {
      const k = E.out(S.B(3, 0.5));
      ctx.save(); ctx.translate(540, 1260); ctx.scale(pop(k), pop(k));
      txt('整片都热了', 0, 0, { size: 40, weight: 900, color: HOT(), align: 'center' });
      ctx.restore();
    }
  };

  // ======================================================================
  // drain：越放越凉（5 句）
  HERO.drain = S => {
    const st = { x: 390, y: 1150, w: 300, h: 130 };
    const drop = E.io(S.B(1, 1.2));                       // 掉压
    const coldK = E.io(S.W(1, '冷自来水', 0.9));          // 补冷水
    // 各层热度：句2起被冷水一路顶凉（从下往上先凉）
    const cool = E.io(S.B(2, 1.6));
    const hotK = [0, 1, 2].map(i => 0.92 - clamp(cool * 1.5 - (2 - i) * 0.3));  // 冷水从立管底往上顶：下层先凉
    const coldIn = coldK * (drop > 0.3 ? 1 : drop / 0.3);
    station(st.x, st.y, st.w, st.h, 1, coldIn);
    const b = { x: 140, y: 300, w: 800, h: 1080, stH: st.y - 300, h2: 20 };
    const g = building(b, 1, hotK, {});
    // 句0：那户在放水——实拍卡（左上）+ 中间层暖气滴水进盆（句4 收掉）
    const pk = E.io(S.W(0, '接着放', 0.7)) * (1 - E.io(S.W(4, '热力公司', 0.5)));
    if (pk > 0.01) {
      ctx.save(); ctx.globalAlpha = pk;
      const pr = { x: 84, y: 268, w: 330, h: 300 };
      fillR({ x: pr.x - 8, y: pr.y - 8, w: pr.w + 16, h: pr.h + 74 }, COL.panel, 16);
      img('drain', pr, { fit: 'cover', rad: 12, focus: [0.5, 0.4] });
      lab('拧开阀接水 · 实拍', pr.x + pr.w / 2, pr.y + pr.h + 40, { align: 'center', size: 30 });
      credit('drain', pr.x + pr.w - 12, pr.y + pr.h - 12, { align: 'right', size: 20 });
      ctx.restore();
    }
    // 中层暖气片在滴水（句2 起收标签，滴水留到句3）
    const dk = S.W(0, '热水', 0.8) * (1 - E.io(S.B(3, 0.5)));
    if (dk > 0) {
      const fy = g.floors[1], dx0 = g.radX + g.radW - 20;
      for (let i = 0; i < 4; i++) { const p = (S0t() * 1.2 + i / 4) % 1; ctx.globalAlpha = dk * (1 - p) * 0.9; ctx.fillStyle = HOT(); ell(dx0, fy + g.radH + 20 + p * 60, 6, 10); }
      ctx.globalAlpha = 1;
      solid(COL.panel, () => rr({ x: dx0 - 50, y: fy + g.radH + 86, w: 100, h: 40 }, 10), dk);
      tagP('放走的是热水', dx0 - 130, fy + g.radH + 150, HOT(), S.W(0, '热水', 0.5) * (1 - E.io(S.B(2, 0.5))), { color: COL.on });
    }
    // 句1：压力表掉下来（装在换热站右边）
    gauge(st.x + st.w + 120, st.y + 66, 62, 1 - drop * 0.75, E.out(S.B(1, 0.5)));
    tagP('压力掉', st.x + st.w + 240, st.y + 30, COL.hot, S.W(1, '掉压', 0.4) * (1 - E.io(S.B(3, 0.5))), { color: COL.on });
    // 句2：整根立管变凉 + 邻居也凉（句4 收）
    tagP('整管变凉', 800, 330, COLD(), S.W(2, '拉低', 0.4), { color: COL.on });
    tagP('邻居也遭殃', 540, 390, COLD(), S.W(2, '邻居', 0.5) * (1 - E.io(S.B(4, 0.5))), { color: COL.on });
    // 句3：这盆水加过药，只能倒（句4 收）
    tagP('加药的水，只能倒', 620, 265, COL.hot, S.W(3, '药剂', 0.4) * (1 - E.io(S.B(4, 0.5))), { color: COL.on });
    // 句4：找热力公司——一张便签卡
    const pk4 = E.out(S.W(4, '热力公司', 0.5));
    if (pk4 > 0) {
      ctx.save(); ctx.translate(540, 960); ctx.scale(pop(pk4), pop(pk4)); ctx.rotate(-0.03);
      fillR({ x: -300, y: -80, w: 600, h: 160 }, COL.panel, 16);
      emoji('📞', -240, 8, 56);
      txt('还不热？找热力公司', 40, -12, { size: 40, weight: 900, color: COL.ink, align: 'center' });
      txt('别再放水', 40, 40, { size: 34, weight: 800, color: COL.hot, align: 'center' });
      ctx.restore();
    }
  };

  // ======================================================================
  // 生活里的那一刻：晚上回家，摸暖气片上半截是凉的
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const reach = close ? 1 : E.out(clamp((u - 0.5) / 1.0));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 窗：夜里，外面冷
    const win = { x: 590, y: 280, w: 380, h: 330 };
    fillR(win, '#22385C', 16);
    ctx.save(); rr(win, 16); ctx.clip();
    ctx.fillStyle = '#F4E9C8'; ell(win.x + 290, win.y + 80, 34, 34);          // 月亮
    for (let i = 0; i < 12; i++) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(S0t() * 2 + i); ctx.fillStyle = '#BCD2F0'; ell(win.x + 30 + h1(i * 7) * 320, win.y + 30 + h1(i * 13) * 250, 3, 3); }
    ctx.globalAlpha = 1;
    ctx.restore();
    strokeR(win, '#5B6B8C', 8, 16);
    line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#5B6B8C', 5);
    // 左墙一幅小画框，屋里有人住的样子
    const pic = { x: 170, y: 330, w: 250, h: 190 };
    solid('#F0EADC', () => rr(pic, 10)); strokeR(pic, '#8A8272', 8, 10);
    line(pic.x + 30, pic.y + 140, pic.x + 90, pic.y + 80, '#7A9A6E', 7); line(pic.x + 90, pic.y + 80, pic.x + 150, pic.y + 140, '#7A9A6E', 7); line(pic.x + 150, pic.y + 140, pic.x + 215, pic.y + 60, '#7A9A6E', 7);
    ctx.fillStyle = '#E8C85A'; ell(pic.x + 190, pic.y + 45, 18, 18);
    // 暖气片：窗下一大组，上半凉、下半温（结尾整片暖）
    const rx = 140, ry = 700, rw = 720, rh = 330;
    const topCold = close ? 0 : 1;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,0.12)'; ctx.shadowBlur = 24;
    solid('#F3EFE6', () => rr({ x: rx, y: ry, w: rw, h: rh }, 20));
    ctx.restore();
    // 暖从下半片透出来
    const wg = ctx.createLinearGradient(0, ry + rh, 0, ry);
    wg.addColorStop(0, rgba('#E8814A', 0.5)); wg.addColorStop(0.55, rgba('#E8814A', 0.18)); wg.addColorStop(1, rgba('#E8814A', 0));
    ctx.save(); rr({ x: rx, y: ry, w: rw, h: rh }, 20); ctx.clip(); ctx.fillStyle = wg; ctx.fillRect(rx, ry, rw, rh);
    if (topCold) { ctx.fillStyle = rgba('#5E82B4', 0.45); ctx.fillRect(rx, ry, rw, rh * 0.45); }
    // 竖棱
    for (let i = 1; i < 8; i++) line(rx + rw * i / 8, ry + 14, rx + rw * i / 8, ry + rh - 14, rgba('#8A8272', 0.5), 6);
    line(rx - 40, ry + 60, rx, ry + 60, '#8A8272', 8); line(rx + rw, ry + rh - 60, rx + rw + 40, ry + rh - 60, '#8A8272', 8);
    ctx.restore();
    // 顶上那颗小排气阀
    const vx = rx + rw - 30, vy = ry + 26;
    solid('#D9B34A', () => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, px = vx + Math.cos(a) * 13, py = vy + Math.sin(a) * 13; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } });
    // 地板
    fillR({ x: 0, y: 1030, w: W, h: 310 }, '#D8CDB8');
    line(0, 1030, W, 1030, '#B4A88E', 6);
    // 你的手：从下方伸上来，指尖碰到上半截（凉的）
    if (reach > 0.01) {
      const hx = rx + rw * 0.42;
      const bob = close ? 0 : (u > 1.5 ? Math.sin(u * 7) * 4 * Math.min(1, (u - 1.5) / 0.5) : 0);   // 碰上后手轻轻哆嗦（凉的）
      ctx.save(); ctx.translate(hx + 40, 1280 + (1 - reach) * 560 + bob); ctx.rotate(-0.1);
      fillR({ x: -80, y: -40, w: 160, h: 420 }, '#C96A3B', 26);
      fit({ x: -150, y: -500, w: 300, h: 470 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#C96A3B' }), 'bottom');
      ctx.restore();
      // 碰上那一下的小波纹（1.4s、2.2s 两圈）
      if (!close) for (const t0 of [1.4, 2.2]) if (u > t0) { const p = clamp((u - t0) / 0.8); ctx.strokeStyle = rgba('#5E82B4', 0.8 * (1 - p)); ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(hx + 60, ry + 50, 10 + p * 50, 0, 7); ctx.stroke(); }
    }
    // 结尾：整片暖 + 钥匙挂在阀上（做对的样子）
    if (close) {
      for (let i = 0; i < 3; i++) {
        const p0 = (S0t() * 0.5 + i / 3) % 1;
        ctx.strokeStyle = rgba('#E8814A', 0.7 * Math.sin(p0 * Math.PI)); ctx.lineWidth = 7; ctx.lineCap = 'round';
        ctx.beginPath();
        for (let j = 0; j <= 10; j++) { const yy = ry - 24 - p0 * 120 - j * 9, xx = rx + 200 + i * 160 + Math.sin(j * 0.8 + p0 * 5 + i) * 12; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
        ctx.stroke();
      }
      line(vx + 10, vy + 10, vx + 30, vy + 60, '#8A8272', 4);
      solid('#D9B34A', () => ctx.ellipse(vx + 36, vy + 78, 16, 24, 0.3, 0, 7));
    }
    ctx.restore();
  };

  // ======================================================================
  // 封面主体（chat 版式的贴纸）：半热半凉的暖气片，顶上憋着一泡气
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    posterBg('#1E3A5C', '#FF8A3D', { x: cx, y: cy, rays: 0 });
    ctx.save(); ctx.translate(cx, cy);
    const k = Math.min(b.w / 780, b.h / 640); ctx.scale(k, k);
    const rx = -340, ry = -230, rw = 680, rh = 460;
    // 半热半凉
    ctx.save(); rr({ x: rx, y: ry, w: rw, h: rh }, 30); ctx.clip();
    solid('#5E82B4', () => ctx.rect(rx, ry, rw, rh * 0.45));
    solid('#E8814A', () => ctx.rect(rx, ry + rh * 0.45, rw, rh * 0.55));
    // 憋在顶上的气泡
    for (let i = 0; i < 5; i++) { ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(rx + 130 + i * 100, ry + 74 - h1(i * 5) * 30, 20 - h1(i * 3) * 8, 0, 7); ctx.stroke(); }
    ctx.restore();
    // 竖棱 + 管子
    for (let i = 1; i < 7; i++) line(rx + rw * i / 7, ry + 20, rx + rw * i / 7, ry + rh - 20, 'rgba(60,60,70,0.4)', 8);
    line(rx - 60, ry + 90, rx, ry + 90, '#5B6B8C', 16); line(rx + rw, ry + rh - 90, rx + rw + 60, ry + rh - 90, '#5B6B8C', 16);
    // 排气阀
    const vx = rx + rw - 46, vy = ry + 40;
    solid('#F2C94C', () => { for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28, px = vx + Math.cos(a) * 22, py = vy + Math.sin(a) * 22; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } });
    solid('#5B6B8C', () => ctx.arc(vx, vy, 8, 0, 7));
    ctx.restore();
  };
})();
