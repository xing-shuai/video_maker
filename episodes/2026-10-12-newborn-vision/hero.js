'use strict';
// 宝宝眼里的你长什么样 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 sky + 画风 cutout。
// 角色：刚出生几天的宝宝“小镜头”。比方：他的眼睛是一台刚出厂、还没调好的相机，只对得准一把尺子那么远。
//   range：他看到的是一团光和轮廓 → 清楚的只有 20–30 厘米 → 正好是喂奶时你的脸
//   grow ：哪天看清床边的你：头两个月偶尔对眼（一只眼总歪要看医生）→ 3 个月追着看 → 5 个月颜色和远近
// moment：从他的眼睛看出去——你站在床边是一团影子，一凑近就清楚了（开场）；结尾回到同一个画面，你就在一尺远。cover：封面海报。
// 模糊用 ctx.filter 的 blur：每个色块各自被模糊，叠在一起就是他眼里的样子。
(() => {
  const CX = W / 2, SKIN = '#F9D3B4', BLUSH = '#F2877C', HAIR = '#8A5A3C', MOM = '#F6C9A8', MOMHAIR = '#4A2F28', SHIRT = '#FF8FA3', ROOM = '#BFE0F7', WALL = '#FFF3DC';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const blurred = (px, sat, fn) => { ctx.save(); ctx.filter = `blur(${Math.max(0, px).toFixed(1)}px) saturate(${sat.toFixed(2)})`; fn(); ctx.restore(); };

  // ---------- 角色：宝宝的头（有脸）；cross > 0 时两眼往中间凑（自己画眼睛），lazy = 只有左眼歪 ----------
  function baby(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SKIN; ell(-R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(R * 0.97, R * 0.06, R * 0.19, R * 0.23); ell(0, 0, R, R * 0.96);
    ctx.strokeStyle = HAIR; ctx.lineWidth = R * 0.075; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(R * 0.06, -R * 0.97, R * 0.16, Math.PI * 0.25, Math.PI * 1.75); ctx.stroke();
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.6, R * 0.32, R * 0.19, R * 0.13); ell(R * 0.6, R * 0.32, R * 0.19, R * 0.13); ctx.restore();
    if (o.cross == null) face(0, R * 0.06, R * 0.66, mood, { look: o.look, talk: o.talk, seed: o.seed ?? 7 });
    else {
      const ex = R * 0.3, ey = -R * 0.02, er = R * 0.17, c = o.cross;
      for (const s of [-1, 1]) {
        const turn = o.lazy ? (s < 0 ? 1 : 0.1 * Math.sin(G.t * 2)) : c;
        ctx.save(); ctx.globalAlpha *= 0.999; ctx.fillStyle = '#FFFFFF'; ell(s * ex, ey, er, er * 1.08); ctx.restore();
        ctx.save(); ctx.globalAlpha *= 0.999; ctx.fillStyle = '#1B1B25'; ell(s * ex - s * er * 0.52 * turn, ey + er * 0.1, er * 0.5, er * 0.5); ctx.restore();
      }
      ctx.strokeStyle = '#1B1B25'; ctx.lineWidth = R * 0.045; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, R * 0.36, R * 0.12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    }
    ctx.restore();
  }
  // ---------- 你：一张大人的脸（头发、脸、肩膀）。原点在脸的中心，R 是脸的半宽 ----------
  function parent(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    ctx.fillStyle = SHIRT; ctx.beginPath(); ctx.ellipse(0, R * 1.95, R * 1.5, R * 0.95, 0, 0, 7); ctx.fill();                 // 肩膀
    fillR({ x: -R * 0.3, y: R * 0.7, w: R * 0.6, h: R * 0.6 }, MOM, R * 0.2);                                                // 脖子
    ctx.fillStyle = MOMHAIR; ell(0, -R * 0.18, R * 1.18, R * 1.2); fillR({ x: -R * 1.18, y: -R * 0.2, w: R * 2.36, h: R * 1.25 }, MOMHAIR, R * 0.5);   // 头发
    ctx.fillStyle = MOM; ell(0, 0, R, R * 1.06);
    ctx.fillStyle = MOMHAIR; ctx.beginPath(); ctx.ellipse(-R * 0.1, -R * 0.78, R * 0.98, R * 0.52, -0.12, Math.PI, 0); ctx.closePath(); ctx.fill();   // 刘海
    ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = BLUSH; ell(-R * 0.56, R * 0.32, R * 0.2, R * 0.13); ell(R * 0.56, R * 0.32, R * 0.2, R * 0.13); ctx.restore();
    if (!o.noFace) face(0, R * 0.1, R * 0.62, mood || 'joy', { seed: 2, look: o.look });
    if (o.wave) { ctx.save(); ctx.translate(R * 1.55, R * 0.5); ctx.rotate(Math.sin(G.t * 7) * 0.35); fillR({ x: -R * 0.16, y: -R * 0.1, w: R * 0.32, h: R * 1.3 }, SHIRT, R * 0.16); ctx.fillStyle = MOM; ell(0, -R * 0.3, R * 0.3, R * 0.34); ctx.restore(); }   // 招手
    ctx.restore();
  }
  // 他看见的画面：一个圆角画框，里面是房间和你；far 0（一尺远）..1（站在床边），b 模糊多少像素，sat 颜色有多足
  function view(r, far, b, sat, mood, o = {}) {
    ctx.save(); rr(r, 34); ctx.clip();
    ctx.fillStyle = WALL; ctx.fillRect(r.x, r.y, r.w, r.h);
    blurred(b * 0.8 + 4, sat, () => { ctx.fillStyle = ROOM; fillR({ x: r.x + r.w * 0.08, y: r.y + r.h * 0.1, w: r.w * 0.3, h: r.h * 0.42 }, ROOM, 18); ctx.fillStyle = '#FFE08A'; ell(r.x + r.w * 0.8, r.y + r.h * 0.16, r.w * 0.07, r.w * 0.07); });
    const R = lerp(r.h * 0.4, r.h * 0.16, far), x = r.x + r.w * (0.5 + (o.dx || 0)), y = r.y + r.h * lerp(0.46, 0.5, far);
    blurred(b, sat, () => parent(x, y, R, mood, { wave: far > 0.6 && o.wave, noFace: b > 13 }));
    ctx.restore(); strokeR(r, COL.ink, 6, 34);
    // 取景框的四个角：对上焦时变成薄荷色
    const c = b < 2 ? COL.mint : COL.dim, L = 46, q = { x: r.x + 22, y: r.y + 22, w: r.w - 44, h: r.h - 44 };
    for (const [px, py, sx, sy] of [[q.x, q.y, 1, 1], [q.x + q.w, q.y, -1, 1], [q.x, q.y + q.h, 1, -1], [q.x + q.w, q.y + q.h, -1, -1]]) { line(px, py, px + sx * L, py, c, 7); line(px, py, px, py + sy * L, c, 7); }
  }
  function camera(x, y, s, shake) {                          // 一台小相机，镜头对不上焦时会抖
    ctx.save(); ctx.translate(x + shake, y);
    fillR({ x: -110 * s, y: -70 * s, w: 220 * s, h: 150 * s }, COL.accent, 26 * s); fillR({ x: -70 * s, y: -100 * s, w: 80 * s, h: 44 * s }, COL.accent, 12 * s);
    ctx.fillStyle = COL.panel; ell(0, 8 * s, 58 * s, 58 * s); ctx.fillStyle = COL.ink; ell(0, 8 * s, 40 * s, 40 * s); ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFFFFF'; ell(-14 * s, -6 * s, 12 * s, 9 * s); ctx.restore();
    ctx.fillStyle = COL.sun; ell(78 * s, -42 * s, 12 * s, 12 * s);
    ctx.restore();
  }

  // ======================================================================================= range：只对得准一尺
  // 0 一台刚出厂的相机  1 远处只有光、轮廓、脸的大概  2 清楚的只有 20–30 厘米（揭晓）  3 正好是喂奶时你的脸
  HERO.range = S => {
    const k0 = E.out(S.B(0, 0.6)), parts = S.B(1, 0.3), near = E.io(S.B(2, 1.3, 0.25)), feed = E.out(S.B(3, 0.6));
    const by = 470, bx = 215, ex = bx + 150, cm = 14, rx1 = ex + 30 * cm;            // 尺子：1 厘米 = 14 像素，30 厘米到 rx1
    fade(k0, () => {
      // 上半：侧面。宝宝在左，你从远处（画面右边）凑到一尺远
      baby(bx, by, 140, feed > 0.5 ? 'joy' : near > 0.6 ? 'happy' : 'neutral', { look: [0.9, -0.1] });
      fade(1 - near, () => camera(bx + 250, by + 10, 0.9, Math.sin(S.t * 31) * 5 * (1 - near)));
      if (!S.cover) {
        bubble('*对不上*焦', bx + 250, by - 120, { k: E.out(S.F(0, 0.35, 0.35)) * (1 - S.B(1, 0.3)), side: 1, size: 44 });
        emote('heart', bx + 120, by - 170, feed, { size: 90 });
      }
      const px = lerp(905, rx1 + 100, near), pr = lerp(74, 96, near);
      blurred(0, 1, () => parent(px, by - 10, pr, 'joy', { wave: near < 0.3 }));
      // 尺子
      fade(E.out(S.B(2, 0.5)), () => {
        const g = E.io(S.B(2, 1.1, 0.1)), y = by + 170;
        fillR({ x: ex, y, w: 30 * cm * g, h: 70 }, COL.sun, 12);
        for (let i = 0; i <= 30 * g; i += 5) line(ex + i * cm, y, ex + i * cm, y + (i % 10 ? 22 : 36), COL.ink, 5);
        ctx.save(); ctx.globalAlpha *= 0.22; fillR({ x: ex + 20 * cm, y: by - 150, w: 10 * cm * g, h: 320 }, COL.mint, 20); ctx.restore();     // 清楚的那一段
        line(ex, by, ex + 30 * cm * g, by, COL.ink, 5, 0.8, [14, 12]);
        popAt(ex + 15 * cm, y + 150, S.F(2, 0.35, 0.4), () => { txt('20–30', ex + 15 * cm - 60, y + 190, { size: 110, weight: 900, fam: F.disp, color: COL.hot, align: 'center' }); txt('厘米', ex + 15 * cm + 160, y + 186, { size: 48, weight: 800, color: COL.ink }); });
      });
      popAt(CX + 150, 290, feed, () => chip('喂奶时的距离', CX + 150, 290, COL.mint, 1, 44));
    });
    // 下半：他看见的画面
    fade(E.out(S.B(0, 0.6, 0.4)), () => {
      const r = { x: 170, y: 920, w: 740, h: 385 };
      view(r, 1 - near, lerp(22, 0, near), lerp(0.55, 1, near), 'joy', { wave: true });
      chip('他看到的', r.x + 110, r.y - 6, COL.ink, 1, 36, COL.bg);
      [['光', r.x + r.w - 60, r.y + 60], ['轮廓', r.x + r.w + 10, r.y + 200], ['脸的大概', r.x + r.w - 60, r.y + 340]].forEach(([s, x, y], i) => popAt(x, y, S.F(1, 0.3 + i * 0.22, 0.35) * (parts > 0 ? 1 : 0) * (1 - near), () => chip(s, x, y, COL.accent, 1, 40)));
      popAt(r.x + r.w - 70, r.y + 60, S.F(2, 0.8, 0.4), () => chip('清楚了', r.x + r.w - 70, r.y + 60, COL.mint, 1, 44));
    });
  };

  // ======================================================================================= grow：哪天看清你
  // 0 哪天才看清站在床边的你？  1 头两个月偶尔对眼，通常正常  2 一只眼总是歪 → 看医生  3 三个月追着看，五个月颜色和远近
  HERO.grow = S => {
    const k0 = E.out(S.B(0, 0.6)), eyes = E.io(S.B(1, 0.6)) * (1 - E.io(S.B(3, 0.5))), lazy = S.B(2, 0.3), later = E.io(S.B(3, 0.6));
    const m3 = E.io(S.B(3, 0.9, 0.2)), m5 = E.io(S.F(3, 0.45, 0.9));
    // 他看见的：站在床边的你。先是一团影子；三个月会追着看，五个月颜色和远近都清楚
    const r = { x: 150, y: 330, w: 780, h: 560 };
    fade(k0 * (1 - eyes), () => {
      const b = lerp(lerp(22, 9, m3), 0, m5), sat = lerp(lerp(0.5, 0.75, m3), 1, m5), sway = later > 0.5 ? Math.sin(S.t * 1.9) * 0.2 * m3 : 0;
      view(r, lerp(0.85, 0.7, m5), b, sat, 'joy', { wave: true, dx: sway });
      chip('他看到的 · 你站在床边', r.x + 210, r.y - 6, COL.ink, 1, 36, COL.bg);
      if (!S.cover) emote('what', CX, r.y + r.h * 0.5, E.out(S.F(0, 0.4, 0.4)) * (1 - later), { size: 220 });
      // 时间线
      const y = 1080, xs = [220, 540, 860], names = ['出生', '3 个月', '5 个月'], on = [1, m3, m5];
      line(xs[0], y, xs[2], y, COL.dim, 8);
      line(xs[0], y, lerp(lerp(xs[0], xs[1], m3), xs[2], m5), y, COL.accent, 8);
      xs.forEach((x, i) => { ctx.fillStyle = on[i] > 0.5 ? COL.accent : COL.panel; ell(x, y, 26, 26); txt(names[i], x, y + 80, { size: 40, weight: 800, color: COL.ink, align: 'center' }); });
      popAt(xs[1], y + 160, m3 > 0.6 ? S.B(3, 0.4, 0.9) : 0, () => chip('追着你看', xs[1], y + 160, COL.accent, 1, 42));
      popAt(xs[2] - 30, y + 160, m5 > 0.6 ? S.F(3, 0.6, 0.4) : 0, () => chip('颜色 · 远近', xs[2] - 30, y + 160, COL.mint, 1, 42));
    });
    // 头两个月：偶尔对眼
    fade(eyes, () => {
      const c = lazy > 0.5 ? 1 : 0.5 + 0.5 * Math.sin(S.t * 2.2);
      baby(CX, 610, 250, 'neutral', { cross: c, lazy: lazy > 0.5 });
      popAt(CX, 300, S.B(1, 0.4, 0.2), () => chip('头两个月', CX, 300, COL.ink, 1, 44, COL.bg));
      fade(1 - lazy, () => { popAt(CX - 190, 1000, S.F(1, 0.4, 0.4), () => chip('偶尔对眼', CX - 190, 1000, COL.accent, 1, 48)); popAt(CX + 190, 1000, S.F(1, 0.8, 0.4), () => chip('通常正常', CX + 190, 1000, COL.mint, 1, 48)); });
      fade(lazy, () => {
        popAt(CX, 1000, S.B(2, 0.4, 0.1), () => chip('一只眼总是歪着', CX, 1000, COL.hot, 1, 50));
        popAt(CX, 1130, S.F(2, 0.25, 0.4), () => chip('带去给医生看看', CX, 1130, COL.ink, 1, 46, COL.bg));
        if (!S.cover) emote('bang', CX - 330, 420, S.B(2, 0.4, 0.1), { size: 110 });
      });
    });
  };

  // ======================================================================================= moment：从他的眼睛看出去
  // 开场（'open'）：你站在床边招手，是一团影子；第一秒镜头想对焦、差一点、又糊回去；这句话快说完时你才凑近、变清楚。结尾（'close'）：你就在一尺远，清清楚楚。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, near = close ? 1 : E.io(clamp((u - 2.9) / 1.0));
    const hunt = close ? 0 : Math.exp(-Math.pow((u - 0.85) / 0.24, 2)), bl = lerp(24 - 13 * hunt, 0, near), shake = close ? 0 : Math.sin(S.t * 38) * 9 * hunt;     // 第一秒：镜头想对焦，差一点，又糊回去
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 天花板、窗和灯：远处的东西一直是糊的
    ctx.fillStyle = WALL; ctx.fillRect(0, 0, W, 1340);
    blurred(16, 0.6, () => { fillR({ x: 90, y: 300, w: 330, h: 420 }, ROOM, 24); ctx.fillStyle = '#FFE08A'; ell(850, 380, 90, 90); });
    // 你：从床边（小、糊、颜色淡）凑到一尺远（占满画面、清楚）
    const R = lerp(200, 330, near), x = lerp(CX + 40, CX, near) + Math.sin(S.t * 2.6) * 26 * (1 - near), y = lerp(650, 720, near) + Math.sin(S.t * 2) * 6;
    blurred(bl, lerp(0.5, 1, near), () => parent(x, y, R, 'joy', { wave: near < 0.35, noFace: bl > 14 }));
    // 小床的栏杆：就在他眼前，太近了，也是糊的
    blurred(14, 0.8, () => { fillR({ x: -40, y: 1210, w: W + 80, h: 46 }, '#FFFFFF', 20); for (let i = 0; i < 8; i++) fillR({ x: 40 + i * 145, y: 1230, w: 40, h: 160 }, '#FFFFFF', 16); });
    // 取景框的四个角
    const c = near > 0.92 ? '#12B58F' : '#FFFFFF', L = 90, q = { x: 110 + shake, y: 330, w: W - 220, h: 800 };
    for (const [px, py, sx, sy] of [[q.x, q.y, 1, 1], [q.x + q.w, q.y, -1, 1], [q.x, q.y + q.h, 1, -1], [q.x + q.w, q.y + q.h, -1, -1]]) { line(px, py, px + sx * L, py, c, 12); line(px, py, px, py + sy * L, c, 12); }
    if (close) emote('heart', CX + 330, 400, 1, { size: 120 });
    else emote('what', CX + 350, 420, clamp((u - 1.1) * 4) * (1 - near), { size: 150 });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：仰着脸的宝宝，和他眼前那张糊成一团的大人的脸。主体画在 S.box 里（竖版在标题下面，横版在右半边）。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.5, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#B9A2FF', '#4526B8', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    blurred(20 * k, 0.75, () => parent(170, -150, 250, 'joy', { noFace: true }));
    baby(-190, 190, 230, 'surprised', { tilt: -0.08, look: [0.7, -0.8] });
    emote('what', -400, -40, 1, { size: 170, color: '#FFE23D' });
    ctx.restore();
  };
})();
