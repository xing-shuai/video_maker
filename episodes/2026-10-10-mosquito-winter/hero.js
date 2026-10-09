'use strict';
// 天冷了蚊子去哪了 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 cream + 画风 cutout（每块实心色带软投影，不描边）。
// 角色：一只要过冬的库蚊雌蚊，围着红围巾（moz）。别的蚊子都没有脸（bug）。
//   cold ：外面几度它就几度；十度以下飞不动；冬天有好几个月，两种熬法
//   hide ：学熊——你以为它咬你是囤粮，其实改喝花蜜，喝成小胖子，钻进地下室开省电模式
//   eggs ：学草——花蚊子自己熬不过去，留下耐冷耐干的卵；秋天咬你的是忙着产卵的；倒掉花盆托盘里的水
// moment：降温那天晚上，你把电蚊拍收进柜子（开场）；结尾回到同一个画面，柜子边上趴着睡着的它。cover：封面海报。
(() => {
  const CX = W / 2, HEAD = '#E8C79E', BODY = '#B98A5C', DARK = '#6B4A33', DARK2 = '#3A302C', FAT = '#F5C24A', WATER = '#7DB7E8', SCARF = '#E5484D', SKIN = '#F2C29B', BLOOD = '#E5484D', POT = '#D9824F';
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const pen = (c, lw, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const circ = (x, y, r, c) => fillPath(c, () => { ctx.arc(x, y, r, 0, 7); });
  const oval = (x, y, rx, ry, c, rot = 0) => fillPath(c, () => { ctx.ellipse(x, y, rx, ry, rot, 0, 7); });
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || COL.ink, align: 'center', h: size * 1.9, padX: size * 0.75, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const big = (s, x, y, c, a = 1, size = 120, align = 'center') => txt(s, x, y, { size, weight: 900, fam: F.disp, color: c || COL.ink, align, alpha: a });
  const flake = (x, y, r, a = 1, c = WATER) => fade(a, () => { pen(c, r * 0.28); for (let i = 0; i < 3; i++) { const g = i * 1.047; ctx.beginPath(); ctx.moveTo(x - Math.cos(g) * r, y - Math.sin(g) * r); ctx.lineTo(x + Math.cos(g) * r, y + Math.sin(g) * r); ctx.stroke(); } });
  const snow = (x0, x1, y0, y1, n, t, a = 1, c) => { for (let i = 0; i < n; i++) flake(lerp(x0, x1, h1(i * 5.3 + 1)) + Math.sin(t * 1.3 + i) * 14, y0 + ((t * (50 + h1(i * 2.7) * 40) + h1(i * 9.1) * (y1 - y0)) % (y1 - y0)), 13 + (i % 3) * 5, a, c); };
  const flower = (x, y, s, gy, wilt = 0) => { pen(COL.mint, 12 * s); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, gy); ctx.stroke(); for (let i = 0; i < 6; i++) circ(x + Math.cos(i * 1.047) * 40 * s, y + Math.sin(i * 1.047) * 40 * s, 27 * s, mix(COL.hot, COL.dim, wilt * 0.7)); circ(x, y, 25 * s, COL.sun); };

  // ---------- 主角：围红围巾的库蚊雌蚊。原点在头的中心，头朝右，身体往左后方拖 ----------
  // o: flap 翅膀扇动 0..1, fat 肚子里的脂肪 0..1, rot 整体转角（脸始终是正的）, look / talk 传给 face, hat 毛线帽（封面用）, blood 肚子发红
  function moz(x, y, s, mood, o = {}) {
    const fat = clamp(o.fat || 0), fl = o.flap ? Math.sin(G.t * 55) * 0.42 * o.flap : 0, hang = o.flap ? Math.sin(G.t * 9) * 4 : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    pen(DARK, 6); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-104 + i * 22, 66); ctx.lineTo(-128 + i * 36, 112 + hang); ctx.lineTo(-140 + i * 44, 156 + hang); ctx.stroke(); }
    fade(o.wing || 0.58, () => { oval(-150, -36, 98, 27, o.wing ? '#FFFFFF' : '#CFE3F2', -0.5 + fl); oval(-128, -22, 86, 23, o.wing ? '#FFFFFF' : '#CFE3F2', -0.22 - fl); });
    const belly = o.blood ? mix(BODY, BLOOD, o.blood) : mix(BODY, FAT, fat * 0.9);
    oval(-188, 66, 92 + 12 * fat, 30 + 30 * fat, belly, 0.16);
    fade(0.4, () => { for (let i = 0; i < 3; i++) oval(-152 - i * 38, 60 + i * 6, 6, 22 + 24 * fat, DARK, 0.16); });
    circ(-84, 36, 48, BODY);
    pen(DARK, 7); ctx.beginPath(); ctx.moveTo(34, 52); ctx.lineTo(108, 128); ctx.stroke();
    if (!o.hat) { pen(DARK, 5); for (const d of [-1, 1]) { ctx.beginPath(); ctx.moveTo(d * 26 + 8, -62); ctx.quadraticCurveTo(d * 44 + 14, -104, d * 70 + 20, -108); ctx.stroke(); } }
    circ(0, 0, 70, HEAD);
    // 围巾：绕在头和胸之间，垂下一截
    ctx.save(); ctx.translate(-44, 50); ctx.rotate(0.62); fillPath(SCARF, () => { ctx.roundRect(-58, -19, 116, 38, 19); }); ctx.restore();
    ctx.save(); ctx.translate(-62, 62); ctx.rotate(0.12 + Math.sin(G.t * 3) * 0.06); fillPath(SCARF, () => { ctx.roundRect(-17, 0, 34, 86, 12); }); ctx.restore();
    if (o.hat) {                                             // 毛线帽
      fillPath(SCARF, () => { ctx.ellipse(0, -30, 72, 62, 0, Math.PI, 0); });
      fillPath('#FFFFFF', () => { ctx.roundRect(-80, -44, 160, 30, 15); }); circ(0, -98, 24, '#FFFFFF');
    }
    ctx.rotate(-(o.rot || 0));
    face(4, o.hat ? 12 : 2, o.hat ? 52 : 56, mood, { look: o.look, talk: o.talk, seed: 5 });
    ctx.restore();
  }
  // ---------- 没有脸的蚊子：原点在胸部，头朝右。o: flap, stripe（花蚊子的白条）, fat, blood, rot ----------
  function bug(x, y, s, o = {}) {
    const c = o.stripe ? DARK2 : DARK, fl = o.flap ? Math.sin(G.t * 60) * 0.5 * o.flap : 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot || 0);
    pen(c, 5); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-10 + i * 16, 14); ctx.lineTo(-40 + i * 34, 60); ctx.lineTo(-52 + i * 40, 104); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(52, -4); ctx.lineTo(112, 20); ctx.stroke();
    fade(0.55, () => { oval(-34, -40, 74, 20, '#CFE3F2', -0.5 + fl); oval(-20, -34, 66, 18, '#CFE3F2', -0.25 - fl); });
    oval(-66, 14, 62 + 8 * (o.fat || 0), 20 + 14 * (o.fat || 0), o.blood ? mix(c, BLOOD, o.blood) : o.fat ? mix(c, FAT, o.fat * 0.8) : c, 0.18);
    if (o.stripe) for (let i = 0; i < 4; i++) fillPath('#FFFFFF', () => { ctx.ellipse(-36 - i * 24, 8 + i * 4, 5, 18, 0.18, 0, 7); });
    circ(0, 0, 28, c); circ(38, -8, 17, c);
    ctx.restore();
  }

  // ======================================================================================= cold：外面几度，它就几度
  HERO.cold = S => {
    const k0 = E.out(S.B(0, 0.6)), warm = E.io(S.B(1, 0.8)), cool = E.io(S.F(1, 0.42, 1.2)), k2 = E.io(S.B(2, 0.8));
    const T = lerp(lerp(lerp(20, 28, warm), 8, cool), 2, k2), act = clamp((T - 10) / 16), gy = 838;
    const tc = mix(WATER, COL.hot, clamp((T - 6) / 20));
    fade(k0, () => {
      // 上半：它
      fillPath(COL.mint, () => { ctx.roundRect(70, gy, 940, 40, 20); });
      const mx = 590 + Math.sin(S.t * 2.1) * 130 * act, my = lerp(gy - 192, 560, act) + Math.sin(S.t * 3.6) * 50 * act;
      const mood = k2 > 0.3 ? 'scared' : T > 24 ? 'joy' : T > 12 ? 'happy' : cool > 0.9 ? 'sad' : 'surprised';
      moz(mx, my, 1.22, mood, { flap: act, look: k2 > 0.3 ? [0, -0.6] : null });
      if (!S.cover) {
        emote('spark', mx + 130, my - 100, warm * (1 - cool), { size: 70 });
        emote('sweat', mx + 120, my - 80, clamp(cool * 2 - 1) * (1 - k2), { size: 66 });
        bubble('怎么*熬*？', mx + 20, my - 100, { k: E.out(S.F(2, 0.5, 0.35)), side: 1, size: 46 });
      }
      chip('体温 = 气温', CX, 320, COL.sun, E.out(S.F(0, 0.5, 0.4)) * (1 - warm), 46);
      // 冬天有好几个月：三张月历 + 雪
      fade(k2, () => snow(90, 990, 440, gy - 10, 9, S.t));
      ['12 月', '1 月', '2 月'].forEach((s, i) => popAt(270 + i * 270, 340, S.B(2, 0.4, 0.25 + i * 0.3), () => {
        card({ x: 160 + i * 270, y: 280, w: 220, h: 120 }, {}); fillR({ x: 160 + i * 270, y: 280, w: 220, h: 30 }, WATER, 12);
        txt(s, 270 + i * 270, 382, { size: 52, weight: 900, color: COL.ink, align: 'center' });
      }));
      // 下半：一根横着的温度计
      const tr = { x: 110, y: 1090, w: 860, h: 56 }, xT = v => tr.x + tr.w * (v + 5) / 40;
      fade(0.5, () => fillR({ x: xT(25), y: tr.y - 16, w: xT(30) - xT(25), h: tr.h + 32 }, COL.hot, 14));
      fillR(tr, COL.panel, 28);
      ctx.save(); rr(tr, 28); ctx.clip(); ctx.fillStyle = tc; ctx.fillRect(tr.x, tr.y, xT(T) - tr.x, tr.h); ctx.restore();
      circ(xT(T), tr.y + tr.h / 2, 40, tc); circ(xT(T), tr.y + tr.h / 2, 16, COL.panel);
      pen(COL.ink, 6, [10, 12]); ctx.beginPath(); ctx.moveTo(xT(10), tr.y - 40); ctx.lineTo(xT(10), tr.y + tr.h + 40); ctx.stroke(); ctx.setLineDash([]);
      big(Math.round(T) + '℃', 110, 1030, tc, 1, 150, 'left');
      txt('10℃', xT(10) + 16, tr.y + tr.h + 92, { size: 44, weight: 900, color: COL.ink });
      chip('25–30℃ 最欢', xT(27.5) - 30, tr.y + tr.h + 78, COL.hot, warm, 40, COL.on);
      chip('飞不动了', 232, tr.y + tr.h + 78, WATER, clamp(cool * 2 - 1), 40);
      popAt(760, 1010, S.F(2, 0.72, 0.4), () => chip('两种熬法', 760, 1010, COL.sun, 1, 50));
    });
  };

  // ======================================================================================= hide：学熊——吃胖了，找个洞
  const BUGS = [[905, 950], [915, 1200], [520, 930], [250, 1170]];
  HERO.hide = S => {
    const k0 = E.out(S.B(0, 0.6)), ph = E.out(S.B(0, 0.4)) * (1 - S.F(0, 0.5, 0.45)), bear = E.out(S.F(0, 0.56, 0.5)) * (1 - S.B(1, 0.4));
    const arm = E.out(S.B(1, 0.6)), no = S.B(2, 0.3), armOut = E.io(S.B(2, 0.7, 1.1)), fl = E.out(S.B(2, 0.5, 1.3)), sip = E.io(S.B(2, 0.8, 1.6));
    const fat = E.io(S.B(3, 2.0, 0.2)), go = E.io(S.B(4, 1.3, 0.15)), sit = clamp(go * 3 - 2), save = S.F(4, 0.72, 0.4);
    const gy = 800, cellar = { x: 110, y: gy + 46, w: 860, h: 440 };
    fade(k0, () => {
      // 舞台：地面和地下室
      fillPath(COL.mint, () => { ctx.roundRect(70, gy, 940, 46, 20); });
      fillR(cellar, mix(COL.ink, COL.bg, 0.22), 26);
      BUGS.forEach(([x, y], i) => fade(clamp(go * 2 - 0.6 - i * 0.12) * 0.85, () => bug(x, y, 0.6, { fat: 1, rot: -1.2 })));
      txt('地下室 · 管道井', cellar.x + 40, cellar.y + cellar.h - 34, { size: 38, weight: 800, color: COL.on, alpha: go });
      fade(go, () => snow(90, 990, 270, gy - 10, 8, S.t));
      // 实拍：先让人认出是哪种蚊子
      fade(ph, () => { const r = { x: 300, y: 280, w: 480, h: 440 }; img('culex', r, { fit: 'cover', rad: 22, focus: [0.5, 0.55], zoom: 1.12 + 0.05 * S.B(0, 3) }); credit('culex', r.x + r.w - 10, r.y + r.h - 10, { size: 16 }); chip('库蚊 · 实拍', CX, 762, COL.sun, 1, 42); });
      // 熊：先吃胖，再找个洞
      popAt(800, 560, bear, () => {
        fillPath(mix(COL.ink, COL.bg, 0.3), () => { ctx.ellipse(800, 640, 170, 200, 0, Math.PI, 0); });
        circ(736, 500, 34, '#8A5A3C'); circ(864, 500, 34, '#8A5A3C'); circ(800, 560, 86, '#8A5A3C'); oval(800, 590, 40, 30, '#D9B38C'); circ(800, 578, 12, DARK2);
        pen(DARK2, 6); for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(800 + d * 36, 548, 13, 0.2, Math.PI - 0.2); ctx.stroke(); }
        emote('zzz', 900, 420, 1, { size: 76 });
      });
      // 你的胳膊：它凑过来，又走开
      const ax = lerp(1100, 640, arm) + armOut * 520;
      fade(arm * (1 - armOut), () => {
        fillR({ x: ax, y: 500, w: 520, h: 132 }, SKIN, 66); fillR({ x: ax + 330, y: 486, w: 240, h: 160 }, COL.blue, 30);
        fillPath(BLOOD, () => { const dy = Math.sin(S.t * 6) * 5; ctx.moveTo(ax + 96, 404 + dy); ctx.bezierCurveTo(ax + 166, 500 + dy, ax + 26, 500 + dy, ax + 96, 404 + dy); });
        chip('囤粮？', ax + 96, 330, COL.panel, 1 - no, 44);
        if (no > 0.01) { pen(COL.ink, 16); const d = 58 * pop(no), mx = ax + 96, my = 470; ctx.beginPath(); ctx.moveTo(mx - d, my - d); ctx.lineTo(mx + d, my + d); ctx.moveTo(mx + d, my - d); ctx.lineTo(mx - d, my + d); ctx.stroke(); }
      });
      // 花：从地里长出来
      const fx = 652, fy = 640;
      fade(fl, () => flower(fx, lerp(gy, fy, fl), 1, gy, go));
      // 主角
      fade(1 - ph, () => {
        const hov = Math.sin(S.t * 5) * 8 * (1 - sit);
        const x = lerp(lerp(lerp(430, 470, arm), 540, sip), 740, go), y = lerp(lerp(lerp(520, 400, arm), 510, sip), 1075, go) + hov;
        const mood = sit > 0.6 ? 'sleepy' : go > 0.05 ? 'happy' : fat > 0.7 ? 'joy' : sip > 0.5 ? 'happy' : no > 0.5 ? 'surprised' : arm > 0.5 ? 'smug' : 'happy';
        moz(x, y, 1, mood, { flap: 1 - sit, fat, look: arm > 0.5 && sip < 0.3 ? [0.9, 0.3] : sip > 0.5 && go < 0.05 ? [0.6, 0.7] : null, talk: no >= 1 && S.B(2, 0.3, 2.6) < 1 ? 0.5 + 0.5 * Math.sin(S.t * 14) : 0 });
        if (!S.cover) {
          bubble('我*吃素*', x + 10, y - 88, { k: E.out(S.B(2, 0.35, 1.9)) * (1 - S.B(3, 0.3)), side: -1, size: 46 });
          emote('bang', x + 120, y - 90, clamp(no * 2) * (1 - armOut), { size: 80 });
          emote('heart', x + 110, y - 80, clamp(fat * 2 - 1) * (1 - go), { size: 64 });
          emote('zzz', x + 96, y - 96, sit, { size: 84, color: COL.on });
        }
        // 省电模式：一节只剩一格的电池
        popAt(290, 960, save, () => { fillR({ x: 205, y: 915, w: 170, h: 90 }, COL.panel, 18); fillR({ x: 375, y: 940, w: 18, h: 40 }, COL.panel, 6); fillR({ x: 219, y: 929, w: 38, h: 62 }, FAT, 8); chip('省电模式', 290, 1062, FAT, 1, 40); });
      });
      // 脂肪：两根柱子
      fade(E.out(S.B(3, 0.5)) * (1 - go * 0.75), () => {
        const bx = 800, by = 770;
        fillR({ x: bx, y: by - 100, w: 70, h: 100 }, COL.dim, 14); fillR({ x: bx + 96, y: by - lerp(100, 200, fat), w: 70, h: lerp(100, 200, fat) }, FAT, 14);
        txt('平时', bx + 35, by - 112, { size: 30, weight: 800, color: COL.dim, align: 'center' });
        popAt(bx + 130, by - 280, S.F(3, 0.62, 0.4), () => big('×2', bx + 130, by - 236, COL.hot, 1, 110));
        chip('一周', bx + 82, 320, COL.panel, S.F(3, 0.4, 0.4), 40);
      });
    });
  };

  // ======================================================================================= eggs：学草——留下种子
  const R1 = mulberry(8), EGGS = Array.from({ length: 12 }, (_, i) => ({ x: 392 + (i % 2) * 300 + (R1() - 0.5) * 6, y: 880 + Math.floor(i / 2) * 34 + R1() * 10 }));
  HERO.eggs = S => {
    const k0 = E.out(S.B(0, 0.6)), ph = E.out(S.B(0, 0.4)) * (1 - S.F(0, 0.5, 0.45)), die = E.io(S.F(0, 0.74, 0.9)), lay = S.B(1, 1.8, 0.4);
    const dry = E.io(S.B(2, 0.8)), wet = E.io(S.F(2, 0.58, 1.4)), hatch = E.out(S.F(2, 0.86, 0.5)), k3 = E.io(S.B(3, 0.6)), k4 = E.io(S.B(4, 0.6));
    const jx = 360, jy = 800, jw = 360, jh = 420, wl = lerp(lerp(150, 40, dry), 310, wet);
    // 实拍
    fade(ph * (1 - k3), () => { const r = { x: 150, y: 280, w: 780, h: 440 }; img('aedes', r, { fit: 'cover', rad: 22, focus: [0.5, 0.4], zoom: 1.04 + 0.05 * S.B(0, 3) }); credit('aedes', r.x + r.w - 10, r.y + r.h - 10, { size: 16 }); chip('花蚊子 · 实拍', CX, 762, COL.sun, 1, 42); });
    // 花蚊子自己熬不过去；旁边一丛草，枯了，籽落下来
    fade(k0 * (1 - ph) * (1 - S.B(1, 0.5, 1.2)), () => {
      bug(430, lerp(470, 690, die), 1.5, { stripe: 1, flap: 1 - die, rot: die * 2.6 });
      snow(120, 960, 290, 760, 7, S.t, die);
      for (let i = 0; i < 5; i++) { pen(mix(COL.mint, FAT, die), 12); ctx.beginPath(); ctx.moveTo(800 + (i - 2) * 16, 770); ctx.quadraticCurveTo(800 + (i - 2) * 40, 620, 800 + (i - 2) * (70 + 20 * die), 520 + 60 * die); ctx.stroke(); }
      for (let i = 0; i < 4; i++) oval(740 + i * 44, lerp(540, 762, clamp(die * 1.4 - i * 0.12)), 9, 14, DARK, 0.3);
      chip('留下种子', 800, 420, COL.sun, clamp(die * 2 - 1), 42);
    });
    // 一只罐子的剖面：内壁上粘着卵
    fade(k0 * (1 - k3), () => {
      fillPath(COL.panel, () => { ctx.roundRect(jx - 24, jy, jw + 48, jh + 24, 30); });
      fillPath(COL.bg, () => { ctx.roundRect(jx, jy - 4, jw, jh, 16); });
      fillPath(WATER, () => { ctx.roundRect(jx, jy + jh - wl, jw, wl - 4, 14); });
      EGGS.forEach((e, i) => {
        const a = clamp(lay * EGGS.length - i), under = e.y > jy + jh - wl;
        if (!(under && hatch > 0.2)) fade(a, () => oval(e.x, e.y, 8, 14, DARK2, 0.2));
        else { const w = Math.sin(S.t * 8 + i) * 10, d = i % 2 ? -1 : 1; pen(DARK, 9); ctx.beginPath(); ctx.moveTo(e.x + d * 40, e.y + 10); ctx.quadraticCurveTo(e.x + d * 70 + w, e.y + 30, e.x + d * 96, e.y + 16 + w); ctx.stroke(); }
      });
      fade(S.B(1, 0.5, 1.2) * (1 - dry), () => { bug(540, 560 + Math.sin(S.t * 4) * 10, 1.3, { stripe: 1, flap: 1 }); chip('粘在内壁上的卵', CX, 720, COL.sun, clamp(lay * 2), 42); });
      fade(dry * (1 - wet), () => { snow(120, 960, 290, 700, 8, S.t); chip('耐冷 · 耐干', CX, 720, WATER, 1, 46); });
      fade(wet, () => {
        for (let i = 0; i < 9; i++) { const u = ((S.t * 1.3) + i / 9) % 1; fillPath(WATER, () => { ctx.roundRect(300 + i * 60, 300 + u * 380, 8, 36, 4); }); }
        circ(820, 420, 70, COL.sun); chip('春天：水一泡就孵', CX, 720, COL.mint, clamp(wet * 2), 42);
      });
    });
    // 秋天咬你的是谁：血 → 卵；主角在一边撇清
    fade(k3 * (1 - k4), () => {
      bug(300, 470, 1.6, { stripe: 1, flap: 1, blood: E.out(S.F(3, 0.3, 0.6)) });
      arrow(480, 500, 640, 500, COL.ink, 10, S.F(3, 0.62, 0.4), 28);
      popAt(800, 500, S.F(3, 0.72, 0.4), () => { circ(800, 500, 120, COL.panel); for (let i = 0; i < 9; i++) oval(740 + (i % 3) * 60, 448 + Math.floor(i / 3) * 52, 13, 22, DARK2, 0.2); });
      chip('血', 300, 660, BLOOD, S.F(3, 0.62, 0.4), 48, COL.on); chip('卵', 800, 680, COL.sun, S.F(3, 0.72, 0.4), 48);
      const x = 600, y = 1020;
      moz(x, y, 1.15, 'smug', { fat: 1, look: [0.4, -0.7] });
      if (!S.cover) bubble('不是*我*', x + 10, y - 100, { k: E.out(S.B(3, 0.4, 0.5)), side: 1, size: 48 });
    });
    // 花盆托盘里的水：倒掉它
    fade(k4, () => {
      const tip = E.io(S.F(4, 0.7, 0.8)), px = CX, ty = 1030;
      ctx.save(); ctx.translate(0, -160 * E.io(S.F(4, 0.55, 0.7)));                       // 花盆被端起来
      for (const [dx, a] of [[-80, -0.5], [0, 0], [80, 0.5]]) { ctx.save(); ctx.translate(px + dx * 0.4, 650); ctx.rotate(a); oval(0, -110, 54, 130, COL.mint); ctx.restore(); }
      fillPath(POT, () => { ctx.moveTo(px - 190, 650); ctx.lineTo(px + 190, 650); ctx.lineTo(px + 140, ty - 36); ctx.lineTo(px - 140, ty - 36); });
      fillR({ x: px - 210, y: 620, w: 420, h: 60 }, mix(POT, COL.ink, 0.15), 18);
      ctx.restore();
      ctx.save(); ctx.translate(px, ty); ctx.rotate(-tip * 0.35);
      fillR({ x: -250, y: -30, w: 500, h: 90 }, mix(POT, COL.ink, 0.15), 24);
      fade(1 - tip, () => { fillR({ x: -230, y: -18, w: 460, h: 44 }, WATER, 14); for (let i = 0; i < 6; i++) oval(-210 + i * 18, 2, 6, 10, DARK2, 0.2); });
      ctx.restore();
      fade(clamp(tip * 3) * (1 - tip * tip), () => { for (let d = 0; d < 5; d++) fillPath(WATER, () => { ctx.roundRect(px - 262 - d * 12, ty + 70 + d * 36 + ((S.t * 240) % 36), 12, 30, 6); }); });
      emote('what', px + 320, ty - 60, E.out(S.F(4, 0.3, 0.4)) * (1 - tip), { size: 90 });
      popAt(px, 1230, S.F(4, 0.86, 0.4), () => chip('倒掉的是明年的蚊子', px, 1230, COL.sun, 1, 44));
    });
  };

  // ======================================================================================= moment：降温那天晚上，把电蚊拍收进柜子
  // 开场（S.moment === 'open'）：手把电蚊拍举进柜子，柜门关上，窗外的叶子落着落着变成了雪。结尾（'close'）：同一个画面，柜子边上趴着睡着的它。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, lift = close ? 1 : E.io(clamp((u - 0.85) / 0.9)), away = close ? 1 : E.io(clamp((u - 1.8) / 0.5)), shut = close ? 1 : E.out(clamp((u - 2.15) / 0.4));
    const cold = close ? 1 : E.io(clamp((u - 2.6) / 2.4));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#F4E4CB'); fillR({ x: 0, y: 1210, w: W, h: 140 }, '#C99B6A');
    // 窗：傍晚的天，枯枝，落叶变成雪
    const win = { x: 70, y: 300, w: 330, h: 470 };
    fillR(win, mix('#8FB4E3', '#27365F', cold), 20);
    ctx.save(); rr(win, 20); ctx.clip();
    pen(DARK2, 12); ctx.beginPath(); ctx.moveTo(win.x - 10, win.y + 150); ctx.quadraticCurveTo(win.x + 150, win.y + 120, win.x + 290, win.y + 40); ctx.moveTo(win.x + 150, win.y + 124); ctx.lineTo(win.x + 210, win.y + 200); ctx.stroke();
    for (let i = 0; i < 7; i++) { const yy = win.y + ((S.t * (70 + h1(i) * 50) + h1(i * 3.3) * 470) % 470), xx = win.x + 30 + h1(i * 7.1) * 270 + Math.sin(S.t * 2 + i) * 20; fade(1 - cold, () => oval(xx, yy, 17, 10, i % 2 ? '#E8743B' : '#F5B041', S.t * 2 + i)); flake(xx, yy, 13, cold, '#FFFFFF'); }
    ctx.restore();
    strokeR(win, '#FFFFFF', 14, 20); line(win.x + win.w / 2, win.y, win.x + win.w / 2, win.y + win.h, '#FFFFFF', 10);
    // 柜子：两扇门，右边那扇一直关着，左边那扇开着等你放东西
    const cab = { x: 470, y: 340, w: 560, h: 1100 }, inr = { x: 494, y: 372, w: 262, h: 1000 };
    fillR(cab, '#B9783F', 14); fillR({ x: cab.x - 16, y: cab.y - 26, w: cab.w + 32, h: 40 }, '#9A5F2E', 12);
    fillR(inr, '#4A2F1C', 8); fillR({ x: inr.x, y: 1010, w: inr.w, h: 20 }, '#B9783F');
    fillR({ x: 530, y: 1085, w: 76, h: 120 }, '#5BB98C', 18); fillR({ x: 550, y: 1058, w: 36, h: 34 }, '#FFFFFF', 8); fillR({ x: 630, y: 1140, w: 104, h: 66 }, '#E5484D', 10);
    fillR({ x: 768, y: 372, w: 240, h: 1000 }, '#D9A066', 8); circ(800, 880, 18, '#FFFFFF');
    // 电蚊拍：从手里举进柜子
    const sx = lerp(250, 628, lift), sy = lerp(1180, 720, lift), sr = lerp(-0.3, 0.06, lift);
    ctx.save(); ctx.translate(sx, sy); ctx.rotate(sr); ctx.scale(0.8, 0.8);
    fillR({ x: -26, y: 60, w: 52, h: 300 }, '#FFC531', 22);
    fillPath('#FFC531', () => { ctx.ellipse(0, -110, 150, 190, 0, 0, 7); }); fillPath('#3A302C', () => { ctx.ellipse(0, -110, 122, 162, 0, 0, 7); });
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, -110, 122, 162, 0, 0, 7); ctx.clip(); pen('#C9CED6', 4); for (let i = -5; i <= 5; i++) { ctx.beginPath(); ctx.moveTo(i * 26, -290); ctx.lineTo(i * 26, 70); ctx.moveTo(-150, -110 + i * 34); ctx.lineTo(150, -110 + i * 34); ctx.stroke(); } ctx.restore();
    ctx.restore();
    // 左边的柜门：合上
    const dw = lerp(26, inr.w + 6, shut);
    fillR({ x: inr.x - 2, y: inr.y, w: dw, h: inr.h }, '#D9A066', 8); if (shut > 0.6) circ(inr.x + dw - 34, 880, 18, '#FFFFFF');
    if (!close) emote('puff', inr.x + inr.w, 1120, clamp((u - 2.5) * 4) * (1 - clamp((u - 3.2) * 2)), { size: 110 });
    // 你的手：握着拍柄，放好就收回去
    if (away < 0.99) {
      ctx.save(); ctx.translate(sx - Math.sin(sr) * 200, sy + 200 + away * 760); ctx.rotate(sr * 0.6);
      fillR({ x: -64, y: 150, w: 128, h: 760 }, '#4DA3FF', 30);
      fit({ x: -140, y: -150, w: 280, h: 420 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: '#4DA3FF' }), 'bottom');
      ctx.restore();
    }
    // 结尾：它就趴在窗台下面，睡着了
    if (close) { moz(320, 1050, 1.05, 'sleepy', { fat: 1 }); emote('zzz', 430, 940, 1, { size: 96, color: DARK2 }); }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一只戴毛线帽、围红围巾、喝胖了的蚊子，一脸得意地待在雪里。主体画在 S.box 里（竖版在标题下面，横版在右半边）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#C9A8FF', '#3A1C8C', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    for (const [x, y, r] of [[-400, -300, 34], [-250, 330, 26], [330, 300, 38], [-440, 60, 22], [60, -360, 24], [420, 40, 26]]) flake(x, y, r, 0.95, '#FFFFFF');
    oval(S.wide ? 60 : -40, S.wide ? 330 : 370, S.wide ? 360 : 420, 46, '#FFFFFF');
    moz(S.wide ? 250 : 190, S.wide ? 10 : -10, S.wide ? 1.9 : 2.25, 'smug', { fat: 1, hat: 1, wing: 0.82, look: [0.5, -0.3] });
    ctx.restore();
  };
})();
