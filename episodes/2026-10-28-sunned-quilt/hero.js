'use strict';
// 晒过的被子，香的是什么 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 kraft（牛皮纸）+ 画风 cutout（每个实心形状自带投影，像一层层纸叠着）。
// 结构：家庭裁判。奶奶说“螨虫晒死的味儿”，你说“阳光味”，片子给两边各一回合再判。
// 角色：被子里的一只尘螨“小螨”——被指认成香味的来源，一脸冤枉。比方：阳光像一把小剪刀，从布上剪下极小的碎屑，碎屑飘起来就是香。
//   round1：太阳一晒又干又烫，螨虫难熬（实拍：晒被子、尘螨电镜）→ 螨虫天天在死，被子却不是天天香 → 没螨虫的布晒完照样香（判）
//   round2：你赢一半（答案条）→ 但阳光本身没有味道（反转，一切停住）→ 闻到的是被子自己被剪掉的一丁点 → 紫外线剪刀咔嚓三下 → 醛和酮飘起来，像柠檬像花 → 三条毛巾对照（评论区）
// moment：傍晚，两只手把晒了一下午的厚被子抱进怀里，一团香气冒起来，奶奶探头说“螨虫晒死了”；结尾是同一个画面，小螨从被角探出头，得意。cover：封面海报。
(() => {
  const CX = W / 2;
  const QUILT = '#FFF4DC', QSTRIPE = '#E8743A', QSTRIPE2 = '#F2B04A', MITE = '#F1DDB8', MITE_DK = '#B8946A', SUNC = '#FFC93C', SKY0 = '#FF9F45', SKY1 = '#C8502A',
    SKIN = '#F6CFAE', SKIN2 = '#F0C29E', GREY = '#D9D6D0', YHAIR = '#3B2A20', SCENT = '#FFFFFF', UV = '#7B4FD6', LEMON = '#F7D52B', FLOWER = '#F27BA6', SLEEVE = '#3E7CC9', DARK = '#3A2C22';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const tape = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.8, padX: size * 0.6, alpha: clamp(a) });

  // ---------- 被子：一块鼓鼓的棉被，橙色格纹、绗缝线 ----------
  function quilt(x, y, w, h, o = {}) {
    const sq = o.squeeze || 0;
    ctx.save(); ctx.translate(x, y); ctx.scale(1 + sq * 0.06, 1 - sq * 0.1);
    ctx.fillStyle = QUILT;
    ctx.beginPath();
    const r = Math.min(w, h) * 0.18;
    ctx.moveTo(-w / 2 + r, -h / 2);
    for (let i = 0; i <= 4; i++) { const xx = -w / 2 + r + (w - 2 * r) * i / 4; ctx.quadraticCurveTo(xx - (w - 2 * r) / 8, -h / 2 - 22, xx, -h / 2); }
    ctx.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
    ctx.quadraticCurveTo(w / 2 + 18, 0, w / 2, h / 2 - r);
    ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    for (let i = 4; i >= 0; i--) { const xx = -w / 2 + r + (w - 2 * r) * i / 4; ctx.quadraticCurveTo(xx + (w - 2 * r) / 8, h / 2 + 22, xx, h / 2); }
    ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
    ctx.quadraticCurveTo(-w / 2 - 18, 0, -w / 2, -h / 2 + r);
    ctx.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    ctx.closePath(); ctx.fill();
    noArt(() => {
      ctx.save(); ctx.clip();
      ctx.globalAlpha *= 0.85;
      for (let i = -3; i <= 3; i++) { fillR({ x: i * w / 7 - 14, y: -h, w: 28, h: 2 * h }, i % 2 ? QSTRIPE2 : QSTRIPE, 0, 0.75); }
      for (let j = -2; j <= 2; j++) { fillR({ x: -w, y: j * h / 5 - 10, w: 2 * w, h: 20 }, QSTRIPE, 0, 0.45); }
      ctx.globalAlpha = 1;
      ctx.setLineDash([12, 10]); ctx.strokeStyle = 'rgba(150,80,30,0.45)'; ctx.lineWidth = 4;
      for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * w / 5 + w / 10, -h); ctx.lineTo(i * w / 5 + w / 10, h); ctx.stroke(); }
      ctx.setLineDash([]);
      ctx.restore();
    });
    ctx.restore();
  }
  // ---------- 小螨：圆滚滚的米色尘螨，八条小短腿 ----------
  function mite(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.tilt || 0);
    const wig = o.wig || 0;
    noArt(() => {
      ctx.strokeStyle = MITE_DK; ctx.lineWidth = R * 0.11; ctx.lineCap = 'round';
      for (let s of [-1, 1]) for (let i = 0; i < 4; i++) {
        const a = (-0.55 + i * 0.36) + Math.sin(wig + i) * 0.12, x0 = s * R * 0.78, y0 = R * (-0.2 + i * 0.22);
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0 + s * R * 0.42 * Math.cos(a), y0 + R * 0.42 * Math.sin(a) + R * 0.12); ctx.lineTo(x0 + s * R * 0.62 * Math.cos(a), y0 + R * 0.5 + R * 0.12 * i * 0.2); ctx.stroke();
      }
    });
    ctx.fillStyle = MITE; ell(0, -R * 0.9, R * 0.34, R * 0.24); ell(0, 0, R, R * 0.92);
    noArt(() => { ctx.strokeStyle = 'rgba(150,110,70,0.5)'; ctx.lineWidth = R * 0.04; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, R * 0.9, R * (0.55 + i * 0.16), Math.PI * 1.25, Math.PI * 1.75); ctx.stroke(); } });
    face(0, -R * 0.12, R * 0.62, mood, { look: o.look, talk: o.talk, seed: 9, ink: DARK });
    ctx.restore();
  }
  // ---------- 两个人：奶奶、你 ----------
  function granny(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = GREY; ell(0, -R * 1.02, R * 0.4, R * 0.34); ell(0, -R * 0.06, R * 1.04, R * 1.0);
    ctx.fillStyle = SKIN2; ell(0, R * 0.12, R * 0.88, R * 0.88);
    ctx.fillStyle = GREY; ctx.beginPath(); ctx.arc(0, -R * 0.02, R * 0.96, Math.PI * 1.1, Math.PI * 1.9); ctx.closePath(); ctx.fill();
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 11, ink: DARK });
    noArt(() => { ctx.strokeStyle = '#7A4B2A'; ctx.lineWidth = R * 0.055; for (const sg of [-1, 1]) { ctx.beginPath(); ctx.arc(sg * R * 0.27, R * 0.2, R * 0.21, 0, Math.PI * 2); ctx.stroke(); } });
    ctx.restore();
  }
  function you(x, y, R, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = YHAIR; ell(0, -R * 0.1, R * 1.02, R * 1.0);
    ctx.fillStyle = SKIN; ell(0, R * 0.12, R * 0.86, R * 0.86);
    ctx.fillStyle = YHAIR; ctx.beginPath(); ctx.moveTo(-R * 0.95, -R * 0.05); ctx.quadraticCurveTo(-R * 0.4, -R * 0.75, R * 0.2, -R * 0.4); ctx.quadraticCurveTo(R * 0.7, -R * 0.75, R * 0.95, -R * 0.05); ctx.lineTo(R * 0.9, -R * 0.7); ctx.lineTo(-R * 0.9, -R * 0.7); ctx.closePath(); ctx.fill();
    face(0, R * 0.26, R * 0.6, mood, { look: o.look, talk: o.talk, seed: 5, ink: DARK });
    ctx.restore();
  }
  // ---------- 太阳、香气、鼻子 ----------
  function sun(x, y, r, t, a = 1) {
    fade(a, () => {
      noArt(() => { ctx.strokeStyle = SUNC; ctx.lineWidth = r * 0.12; ctx.lineCap = 'round'; for (let i = 0; i < 12; i++) { const ang = i * Math.PI / 6 + t * 0.4, r1 = r * 1.22, r2 = r * (1.5 + 0.08 * Math.sin(t * 4 + i)); ctx.beginPath(); ctx.moveTo(x + Math.cos(ang) * r1, y + Math.sin(ang) * r1); ctx.lineTo(x + Math.cos(ang) * r2, y + Math.sin(ang) * r2); ctx.stroke(); } });
      ctx.fillStyle = SUNC; ell(x, y, r, r);
    });
  }
  // 一缕香气：从 (x, y) 往上卷的白色曲线；k 是冒出来的进度，ph 让几缕错开
  function wisp(x, y, len, k, ph, a = 0.95, col = SCENT, lw = 12) {
    if (k <= 0.01) return;
    noArt(() => {
      ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.globalAlpha *= a * clamp(k * 2);
      ctx.beginPath();
      const n = 26, L = len * E.out(clamp(k));
      for (let i = 0; i <= n; i++) { const f = i / n, yy = y - L * f, xx = x + Math.sin(f * 6.5 + ph) * 30 * f; if (i) ctx.lineTo(xx, yy); else ctx.moveTo(xx, yy); }
      ctx.stroke(); ctx.restore();
    });
  }
  function nose(x, y, s, sniff = 0) {
    at(x, y, 0, s * (1 + 0.05 * sniff), () => {
      ctx.fillStyle = SKIN; ctx.beginPath(); ctx.moveTo(-10, -90); ctx.quadraticCurveTo(10, -40, 52, 20); ctx.quadraticCurveTo(70, 50, 30, 56); ctx.lineTo(-40, 56); ctx.quadraticCurveTo(-74, 50, -56, 20); ctx.quadraticCurveTo(-30, -40, -10, -90); ctx.closePath(); ctx.fill();
      noArt(() => { ctx.fillStyle = '#B07C5C'; ell(-26, 44, 13, 7); ell(18, 44, 13, 7); });
    });
  }
  const BEAD = ['#E8743A', '#6FA8DC', '#E8743A', '#9C6ADE', '#E8743A', '#6FA8DC'];

  // ======================================================================================= round1：先听奶奶的
  // 0 先听奶奶的：太阳一晒，被子又干又烫，螨虫确实难熬  1 可螨虫天天在死，死了就香的话，被子该天天香  2 日本有人试过：一只螨虫都没有的布，晒完照样香
  HERO.round1 = S => {
    const t = S.t, b = E.io(S.B(1, 0.5)), c = E.io(S.B(2, 0.5));
    // ---- 0：实拍 + 被子表面被晒着的小螨
    fade(1 - b, () => {
      const ph = E.out(S.B(0, 0.5));
      ctx.save(); ctx.globalAlpha *= ph;
      const P = { x: 90, y: 262, w: 900, h: 520 };
      card({ x: P.x - 12, y: P.y - 12, w: P.w + 24, h: P.h + 24 }, {});
      img('quilt', P, { fit: 'cover', focus: [0.5, 0.45], rad: 6 });
      credit('quilt', P.x + P.w - 10, P.y + P.h - 12, { size: 20 });
      tape('实拍 · 晒被子', P.x + 190, P.y + 34, COL.hot, 1, 38);
      ctx.restore();
      const km = S.W(0, '螨虫', 0.4);
      popAt(800, 640, km, () => {
        const M = { x: 640, y: 520, w: 340, h: 262 };
        card({ x: M.x - 10, y: M.y - 10, w: M.w + 20, h: M.h + 20 }, {});
        img('mite', M, { fit: 'cover', rad: 4 });
        credit('mite', M.x + M.w - 6, M.y + M.h - 8, { size: 16 });
        tape('实拍 · 尘螨（电镜）', M.x + M.w / 2, M.y + M.h + 40, COL.ink, 1, 30, COL.bg);
      });
      // 下半：被子的剖面，太阳晒着表面，小螨满头大汗往里钻
      const sy = 930, heat = E.io(S.W(0, '又干又烫', 0.8));
      sun(170, 880, 56, t, 1);
      noArt(() => { for (let i = 0; i < 5; i++) { const x = 300 + i * 150, f = ((t * 0.9 + i * 0.23) % 1); line(x - 60 + f * 40, 850 + f * 60, x - 40 + f * 40, 870 + f * 60, SUNC, 10, 0.9 * (1 - f)); } });
      ctx.fillStyle = mix(QUILT, '#FFB06A', heat * 0.6); fillR({ x: 90, y: sy, w: 900, h: 110 }, mix(QUILT, '#FFB06A', heat * 0.6), 18);
      fillR({ x: 90, y: sy + 110, w: 900, h: 200 }, '#EAD9B8', 18);
      noArt(() => { ctx.strokeStyle = 'rgba(120,80,40,0.35)'; ctx.lineWidth = 3; for (let i = 0; i < 14; i++) { const yy = sy + 130 + (i % 4) * 44, xx = 110 + i * 64; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.bezierCurveTo(xx + 30, yy - 20, xx + 60, yy + 20, xx + 90, yy); ctx.stroke(); } });
      // 表面的水汽被晒走
      for (let i = 0; i < 4; i++) wisp(560 + i * 110, sy - 4, 90, heat, i * 1.7, 0.55, '#FFFFFF', 7);
      const dive = E.io(S.F(0, 0.75, 0.9));
      mite(330, sy + 20 + 150 * dive, 78, dive > 0.3 ? 'scared' : heat > 0.3 ? 'sad' : 'neutral', { look: [0.3, -0.6], wig: t * 12 });
      if (!S.cover) emote('sweat', 410, sy - 60 + 150 * dive, heat, { size: 70 });
      popAt(700, 1210, heat, () => { tape('干', 590, 1210, COL.hot, 1, 48); tape('烫', 720, 1210, COL.hot, 1, 48); tape('螨虫难熬', 900, 1210, COL.ink, 1, 40, COL.bg); });
    });
    // ---- 1：螨虫天天在死，被子却不是天天香
    fade(b * (1 - c), () => {
      const days = ['一', '二', '三', '四', '五', '六', '日'];
      tape('螨虫 · 天天都在死', CX, 330, COL.ink, E.out(S.B(1, 0.4)), 48, COL.bg);
      const nd = clamp(S.F(1, 0.05, S.cues[1].dur * 0.4)) * 7;
      days.forEach((d, i) => {
        const x = 150 + i * 130, y = 560;
        popAt(x, y, clamp(nd - i), () => {
          card({ x: x - 58, y: y - 130, w: 116, h: 250 }, {});
          txt('周' + d, x, y - 82, { size: 30, weight: 800, color: COL.ink, align: 'center' });
          mite(x, y - 10, 34, 'dizzy', { tilt: Math.PI * 0.95 });
          txt('不香', x, y + 90, { size: 30, weight: 800, color: COL.dim, align: 'center' });
        });
      });
      // 要是死了就香：那应该天天冒香气
      const k2 = S.W(1, '天天香', 0.6);
      quilt(CX, 990, 640, 300, {});
      for (let i = 0; i < 5; i++) wisp(CX - 240 + i * 120, 830, 150, k2, i * 1.3, 0.9 * k2);
      popAt(CX, 1230, k2, () => tape('真要那样 · 天天都该香', CX, 1230, COL.hot, 1, 46));
      popAt(CX, 720, S.F(1, 0.45, 0.4) * (1 - k2), () => tape('可被子 · 不是天天香', CX, 730, COL.hot, 1, 50));
      mite(880, 820, 70, 'sad', { look: [-0.6, 0.3], wig: t * 6 });
      if (!S.cover) emote('what', 950, 750, S.B(1, 0.4, 0.4), { size: 70 });
    });
    // ---- 2：一只螨虫都没有的布，晒完照样香
    fade(c, () => {
      const k0 = E.out(S.B(2, 0.5)), smell = S.W(2, '照样香', 0.8), stamp = S.W(2, '照样香', 0.35);
      sun(820, 380, 80, t, k0);
      noArt(() => { for (let i = 0; i < 4; i++) { const f = ((t * 0.8 + i * 0.25) % 1); line(760 - f * 260, 450 + f * 260, 740 - f * 260, 470 + f * 260, SUNC, 12, k0 * (1 - f)); } });
      // 一块干净的白布挂在绳上
      noArt(() => line(100, 560, 980, 560, DARK, 6, k0));
      ctx.save(); ctx.globalAlpha *= k0;
      ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.moveTo(200, 560); ctx.lineTo(760, 560); ctx.quadraticCurveTo(780 + Math.sin(t * 2) * 10, 800, 740, 1040); ctx.quadraticCurveTo(480, 1080, 220, 1040); ctx.quadraticCurveTo(180 + Math.sin(t * 2 + 1) * 10, 800, 200, 560); ctx.closePath(); ctx.fill();
      ctx.restore();
      // 放大镜：里面一只螨虫都没有
      const mg = S.W(2, '一只螨虫都没有', 0.5);
      popAt(400, 800, mg, () => {
        noArt(() => { ctx.strokeStyle = DARK; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(500, 900); ctx.lineTo(590, 990); ctx.stroke(); });
        ctx.fillStyle = '#FFFDF5'; ell(400, 800, 140, 140);
        noArt(() => { ctx.strokeStyle = DARK; ctx.lineWidth = 14; ctx.beginPath(); ctx.arc(400, 800, 140, 0, Math.PI * 2); ctx.stroke(); });
        txt('0', 400, 830, { size: 110, weight: 900, color: COL.hot, align: 'center', fam: F.disp });
        txt('只螨虫', 400, 900, { size: 32, weight: 800, color: COL.ink, align: 'center' });
      });
      for (let i = 0; i < 4; i++) wisp(300 + i * 130, 560, 200, smell, i * 1.5, 0.95);
      popAt(CX, 1200, stamp, () => at(CX, 1200, -0.06, 1, () => tape('没螨虫 · 照样香', 0, 0, COL.hot, 1, 60)));
      mite(860, 1000, 84, smell > 0.3 ? 'smug' : 'surprised', { look: [-0.6, -0.3], wig: t * 6 });
      if (!S.cover) bubble('*不是我*！', 850, 890, { k: E.out(S.W(2, '照样香', 0.35)), side: -1, size: 44 });
    });
    txt('示意', 100, 1300, { size: 26, color: COL.dim });
  };

  // ======================================================================================= round2：再听你的
  // 0 这一局你赢一半：香，确实是太阳晒出来的  1 但阳光本身，没有味道（反转）  2 你闻到的，是被子自己被剪掉的一丁点
  // 3 紫外线像把小剪刀，把纤维和布上沾的东西，剪下极小的碎屑  4 碎屑是醛和酮这些小分子，闻着像柠檬、像花  5 哥本哈根还试过：屋里晾干的毛巾，没这味。你家多久晒一回被子？
  HERO.round2 = S => {
    const t = S.t, b = E.io(S.B(1, 0.4)), c = E.io(S.B(2, 0.5)), d = E.io(S.B(5, 0.5));
    // ---- 0：你赢一半
    fade(1 - b, () => {
      granny(260, 640, 120, 'surprised', { look: [0.8, 0] });
      you(760, 600, 170, 'joy', { look: [-0.5, 0] });
      const win = S.W(0, '赢一半', 0.4);
      popAt(760, 360, win, () => {
        // 半顶王冠：左半边实心，右半边虚线
        ctx.save(); ctx.beginPath(); ctx.rect(640, 280, 120, 160); ctx.clip();
        ctx.fillStyle = '#FFD23F'; ctx.beginPath(); ctx.moveTo(640, 430); ctx.lineTo(640, 330); ctx.lineTo(700, 390); ctx.lineTo(760, 310); ctx.lineTo(820, 390); ctx.lineTo(880, 330); ctx.lineTo(880, 430); ctx.closePath(); ctx.fill();
        ctx.restore();
        noArt(() => { ctx.setLineDash([10, 8]); ctx.strokeStyle = DARK; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(760, 310); ctx.lineTo(820, 390); ctx.lineTo(880, 330); ctx.lineTo(880, 430); ctx.lineTo(760, 430); ctx.stroke(); ctx.setLineDash([]); });
      });
      popAt(CX, 930, win, () => tape('这一局 · 你赢一半', CX, 930, COL.accent, 1, 62));
      const sk = S.W(0, '太阳', 0.5);
      sun(250, 1130, 60, t, sk);
      noArt(() => arrow(340, 1130, 470, 1130, DARK, 10, sk, 26));
      popAt(560, 1130, sk, () => { quilt(620, 1150, 260, 130, {}); });
      for (let i = 0; i < 3; i++) wisp(560 + i * 70, 1080, 110, sk, i * 2, 0.95);
      popAt(870, 1130, sk, () => tape('晒出来的', 870, 1130, COL.hot, 1, 40));
    });
    // ---- 1：但阳光本身没有味道（反转：一切停住）
    fade(b * (1 - c), () => {
      const k = S.B(1, 0.4);
      sun(CX, 460, 120, S.beat(1), 1);
      // 光照到鼻子上：鼻子嗅了嗅，什么都没有
      noArt(() => { for (let i = 0; i < 3; i++) line(CX - 60 + i * 60, 640, CX - 140 + i * 140, 880, SUNC, 14, 0.8); });
      nose(CX, 1000, 1.7, 0);
      const no = S.W(1, '没有味道', 0.35);
      popAt(CX, 1230, no, () => tape('阳光 · 没有味道', CX, 1230, COL.ink, 1, 56, COL.bg));
      popAt(820, 820, no, () => { noArt(() => { ctx.strokeStyle = COL.hot; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(820, 820, 70, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(770, 870); ctx.lineTo(870, 770); ctx.stroke(); }); wisp(820, 860, 90, 1, 0.5, 0.9, '#FFFFFF', 10); });
      mite(230, 1000, 80, 'surprised', { look: [0.6, -0.3] });
      if (!S.cover) emote('bang', 300, 900, k, { size: 90 });
    });
    // ---- 2–4：放大到布上：紫外线剪刀剪下碎屑，碎屑就是香
    fade(c * (1 - d), () => {
      const z = E.io(S.B(2, 0.8));
      // 2：被子 → 放大镜里的一根纤维
      quilt(CX, 470, 560 - 200 * z, 240 - 80 * z, {});
      popAt(CX, 470, S.W(2, '被子自己', 0.4) * (1 - z * 0.3), () => tape('被子自己', CX, 300, COL.hot, 1, 44));
      // 放大圈
      const MZ = { x: 90, y: 640, w: 900, h: 560 };
      fade(z, () => {
        noArt(() => { line(CX - 40, 540, 200, 640, DARK, 4, 0.6, [10, 8]); line(CX + 40, 540, 880, 640, DARK, 4, 0.6, [10, 8]); });
        card({ x: MZ.x, y: MZ.y, w: MZ.w, h: MZ.h }, {});
        ctx.save(); rr(MZ, 6); ctx.clip();
        fillR(MZ, '#FDF7EA', 6);
        // 纤维（两根粗的棉纤维）
        noArt(() => { ctx.strokeStyle = '#EBDDBF'; ctx.lineWidth = 70; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(60, 1130); ctx.bezierCurveTo(400, 1080, 700, 1180, 1030, 1110); ctx.stroke(); ctx.lineWidth = 50; ctx.beginPath(); ctx.moveTo(60, 1190); ctx.bezierCurveTo(400, 1150, 700, 1220, 1030, 1180); ctx.stroke(); });
        // 3：一段分子链，被紫外线剪三刀
        const cuts = [{ at: 3, k: S.F(3, 0.3, 0.2) }, { at: 5, k: S.F(3, 0.55, 0.2) }, { at: 8, k: S.F(3, 0.8, 0.2) }];
        const sep = [0, S.F(3, 0.6, 2.0), S.F(3, 0.85, 2.0)];
        // 链：10 颗珠子，碎片 [3,4] 和 [8,9] 往上飘
        const n = 10, step = 82, x0 = 150, y0 = 1040;
        const pieceOf = i => (i >= 3 && i < 5 ? 0 : i >= 8 ? 2 : -1);
        const flyOf = p => p === 0 ? E.out(clamp(sep[1])) : p === 2 ? E.out(clamp(sep[2])) : 0;
        const cutAfter = i => (i === 2 && cuts[0].k > 0.5) || (i === 4 && cuts[1].k > 0.5) || (i === 7 && cuts[2].k > 0.5);
        const pos = i => { const p = pieceOf(i), f = flyOf(p); return [x0 + i * step + (p >= 0 ? f * (p === 0 ? -20 : 40) + Math.sin(t * 3 + p) * 14 * f : 0), y0 + Math.sin(i * 0.9 + t * 2) * 5 - f * 200]; };
        for (let i = 0; i < n - 1; i++) if (!cutAfter(i)) { const [xa, ya] = pos(i), [xb, yb] = pos(i + 1); noArt(() => line(xa, ya, xb, yb, DARK, 8, 1)); }
        for (let i = 0; i < n; i++) { const [x, y] = pos(i); ctx.fillStyle = BEAD[i % BEAD.length]; ell(x, y, 26, 26); }
        // 紫外线：紫色的光从上面打下来，剪刀在剪开的地方咔嚓一下
        const uv = S.B(3, 0.4);
        noArt(() => { for (let i = 0; i < 6; i++) { const x = 160 + i * 150, f = ((t * 1.1 + i * 0.37) % 1); line(x + 40, 660 + f * 300, x, 700 + f * 300, UV, 10, uv * (1 - f) * 0.9); } });
        cuts.forEach((cc, i) => {
          const x = x0 + (cc.at - 0.5) * step, k = cc.k, snip = Math.sin(clamp(k) * Math.PI);
          if (k > 0.01 && k < 1.4) fade(clamp(k * 3) * (1 - clamp((k - 0.9) * 2)), () => at(x, y0 - 80, 0, 1, () => {
            noArt(() => {
              ctx.strokeStyle = DARK; ctx.lineWidth = 9; ctx.lineCap = 'round';
              ctx.save(); ctx.rotate(-0.35 * (1 - snip)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 64); ctx.stroke(); ctx.restore();
              ctx.save(); ctx.rotate(0.35 * (1 - snip)); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 64); ctx.stroke(); ctx.restore();
              ctx.strokeStyle = UV; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-18, -28, 18, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.arc(18, -28, 18, 0, Math.PI * 2); ctx.stroke();
            });
          }));
        });
        // 4：飘起来的碎屑贴上名字：醛、酮；旁边一个柠檬、一朵花
        const k4 = S.W(4, '醛', 0.4), k4b = S.W(4, '柠檬', 0.4), k4c = S.W(4, '像花', 0.4);
        const p0x = x0 + 3.5 * step - 20 * flyOf(0), p0y = y0 - 200 * flyOf(0), p2x = x0 + 8.5 * step + 40 * flyOf(2), p2y = y0 - 200 * flyOf(2);
        popAt(p0x - 110, p0y, k4, () => tape('醛', p0x - 110, p0y, COL.hot, 1, 44));
        popAt(p2x - 130, p2y, k4, () => tape('酮', p2x - 130, p2y, COL.accent, 1, 44));
        popAt(p0x + 40, p0y - 150, k4b, () => { ctx.fillStyle = LEMON; ell(p0x + 40, p0y - 150, 52, 36); ctx.fillStyle = '#7BB33A'; ell(p0x + 84, p0y - 182, 16, 9); });
        popAt(p2x - 40, p2y - 150, k4c, () => { ctx.fillStyle = FLOWER; for (let j = 0; j < 5; j++) { const a = j * Math.PI * 2 / 5; ell(p2x - 40 + Math.cos(a) * 28, p2y - 150 + Math.sin(a) * 28, 24, 24); } ctx.fillStyle = '#FFD23F'; ell(p2x - 40, p2y - 150, 18, 18); });
        popAt(CX, 820, S.W(2, '一丁点', 0.4) * (1 - S.B(3, 0.3)), () => tape('被剪掉的一丁点', CX, 820, COL.hot, 1, 50));
        ctx.restore();
        popAt(CX, 1250, S.W(3, '小剪刀', 0.35) * (1 - k4), () => tape('紫外线 = 小剪刀', CX, 1250, UV, 1, 48));
        popAt(CX, 1250, k4, () => tape('醛和酮 = 香味小分子', CX, 1250, COL.hot, 1, 48));
      });
      // 小螨在一边看：反转后愣住，看到剪刀放心了，香气飘起来时高兴
      const md = S.B(3, 0.5) > 0.5 ? (S.B(4, 0.4) > 0.5 ? 'joy' : 'happy') : 'neutral';
      mite(900, 330, 62, md, { look: [-0.7, 0.4], wig: t * 6 });
      if (!S.cover) emote('spark', 960, 270, S.W(4, '柠檬', 0.4), { size: 70 });
      // 被剪掉的一丁点（2）：从被子上掉下一粒小屑
      const bit = S.W(2, '一丁点', 0.8);
      if (bit > 0.01 && z < 0.9) { ctx.fillStyle = QSTRIPE; ell(CX + 140, 520 + 120 * bit, 10, 10); }
    });
    // ---- 5：哥本哈根的对照：屋里、背阴、太阳下
    fade(d, () => {
      const cols = [['屋里', '#6E5A48', 0], ['背阴', '#8C8A86', 1], ['太阳下', SKY0, 2]];
      cols.forEach(([lab, bg, i]) => {
        const x = 230 + i * 310, k = S.F(5, 0.08 + i * 0.12, 0.4);
        popAt(x, 760, k, () => {
          card({ x: x - 140, y: 420, w: 280, h: 640 }, {});
          fillR({ x: x - 124, y: 436, w: 248, h: 320 }, bg, 4);
          if (i === 2) sun(x + 60, 520, 34, t, 1);
          if (i === 0) { ctx.fillStyle = '#FFE9A8'; ell(x, 470, 18, 18); }
          noArt(() => line(x - 120, 560, x + 120, 560, DARK, 4, 1));
          ctx.fillStyle = i === 2 ? '#7EC8E3' : '#9FC9DA'; ctx.beginPath(); ctx.moveTo(x - 80, 560); ctx.lineTo(x + 80, 560); ctx.lineTo(x + 76, 740); ctx.lineTo(x - 76, 740); ctx.closePath(); ctx.fill();
          txt(lab, x, 830, { size: 46, weight: 900, color: COL.ink, align: 'center' });
          if (i < 2) txt('没这味', x, 920, { size: 40, weight: 800, color: COL.dim, align: 'center' });
          else txt('香', x, 930, { size: 64, weight: 900, color: COL.hot, align: 'center' });
        });
      });
      const sm = S.F(5, 0.4, 0.8);
      for (let i = 0; i < 3; i++) wisp(790 + (i - 1) * 50, 560, 140, sm, i * 1.9, 0.95);
      popAt(CX, 1170, S.W(5, '哥本哈根', 0.4), () => tape('哥本哈根大学 · 毛巾对照', CX + 40, 1170, COL.ink, 1, 48, COL.bg));
      mite(150, 1170, 56, 'smug', { look: [0.7, -0.4], wig: t * 6 });
    });
    txt('示意', 100, 1300, { size: 26, color: COL.dim });
  };

  // ======================================================================================= moment：傍晚收被子，脸埋进去一闻
  // 开场（'open'）：一大床晒得鼓鼓的被子，两只手从下面伸进来一把抱住、往里一按，一团香气冒起来；奶奶从左边探出头说“螨虫晒死了”。
  // 结尾（'close'）：同一个画面，香气慢慢飘着，小螨从被角探出头，一脸得意；奶奶笑着。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, t = S.t;
    const hug = close ? 1 : E.out(clamp((u - 0.15) / 0.5)), press = close ? 0.3 : Math.sin(clamp((u - 0.55) / 0.7) * Math.PI) * 1.6 + 0.25 * Math.sin(clamp((u - 1.25) / 0.6) * Math.PI * 2) * (u > 1.25 ? 1 : 0);
    const puff = close ? 1 : clamp((u - 0.75) / 1.0), g = close ? 1 : clamp((u - 1.5) / 0.35);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 傍晚的阳台：橙色的天、窗框、斜进来的光
    const gr = ctx.createLinearGradient(0, 200, 0, 1340); gr.addColorStop(0, SKY0); gr.addColorStop(1, SKY1);
    noArt(() => { ctx.fillStyle = gr; ctx.fillRect(0, 0, W, 1340); });
    sun(820, 360, 70, t, 1);
    noArt(() => { fillR({ x: 0, y: 200, w: 40, h: 1140 }, '#7A4A2A', 0); fillR({ x: W - 40, y: 200, w: 40, h: 1140 }, '#7A4A2A', 0); fillR({ x: 0, y: 200, w: W, h: 30 }, '#7A4A2A', 0); });
    noArt(() => { ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#FFF2C0'; ctx.beginPath(); ctx.moveTo(700, 230); ctx.lineTo(1080, 230); ctx.lineTo(500, 1340); ctx.lineTo(120, 1340); ctx.closePath(); ctx.fill(); ctx.restore(); });
    // 被子：占满画面中间
    quilt(CX, 820 + 30 * press, 900, 620, { squeeze: press });
    // 小螨（结尾才露头）
    if (close) mite(830, 545, 70, 'smug', { look: [-0.6, 0.2], wig: t * 5 });
    // 香气：被一按就冒出一团
    for (let i = 0; i < 6; i++) wisp(260 + i * 115, 540, 230 + 30 * (i % 2), puff, i * 1.3 + t * (close ? 0.8 : 0.2), 0.95, SCENT, 13);
    if (!close && puff > 0 && puff < 1) noArt(() => { ctx.save(); ctx.globalAlpha = 0.8 * (1 - puff); ctx.fillStyle = '#FFFFFF'; const r = 160 + 300 * E.out(puff); ell(CX, 560 - 120 * puff, r, r * 0.45); ell(CX - r * 0.6, 600 - 90 * puff, r * 0.5, r * 0.3); ell(CX + r * 0.6, 600 - 90 * puff, r * 0.5, r * 0.3); ctx.restore(); });
    // 两只手：从画面下面伸上来，抱住被子
    const sh = (1 - hug) * 520 - 60 * press;
    fit({ x: 40, y: 760 + sh, w: 330, h: 620 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom');
    at(W, 0, 0, 1, () => { ctx.scale(-1, 1); fit({ x: 40, y: 760 + sh, w: 330, h: 620 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({ sleeve: SLEEVE }), 'bottom'); });
    // 奶奶探头
    popAt(170, 560, g, () => granny(170, 560 + 40 * (1 - g), 120, close ? 'joy' : 'neutral', { talk: close ? 0 : 0.6, look: [0.7, 0.4] }));
    if (!close) bubble('*螨虫*晒死了', 250, 430, { k: E.out(clamp((u - 1.8) / 0.3)), side: 1, size: 46 });
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一床晒得鼓鼓、正冒着香气的被子，小螨从被子上沿探出半个身子，一脸冤枉。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.52, k = Math.min(b.w / 900, b.h / 820);
    posterBg('#FFB23D', '#2A2F6B', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    for (let i = 0; i < 5; i++) wisp(-300 + i * 150, -150, 260, 1, i * 1.4, 0.95, SCENT, 18);
    mite(-250, -190, 120, 'scared', { look: [-0.4, 0.2], wig: 1 });
    quilt(0, 140, 860, 520, {});
    ctx.restore();
  };
})();
