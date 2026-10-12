'use strict';
// 切开的苹果为什么会变黄 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 kraft + 画风 comic。
// 角色：细胞里的一个酶“小酶”（橙色小圆球）——天天隔着墙眼馋隔壁的多酚。比方：果肉是一间间小房间，酶和多酚各关一间，刀把墙切破了。
//   cell ：果肉放大是小房间 → 多酚和酶隔着墙 → 刀一切墙破了，加上氧气，多酚变褐（揭晓）→ 先黄的是切面（实拍），和铁生锈没关系
//   stop ：它不是在变坏，是自保（反转）→ 刚变黄的能吃 → 保鲜膜挡氧气 → 柠檬汁让酶干不动
// moment：案板上一刀切开苹果，手机在旁边响，切面一点点变黄，你的手伸回来（开场）；结尾回到同一个画面。cover：封面海报。
(() => {
  const CX = W / 2, SKIN = '#D8322F', FLESH = '#FFF4CF', BROWN = '#B5803F', SEED = '#5A3317', LEAF = '#5FA63A', WALL = '#8DB255', ROOM = '#FFF8DE',
    VAC = '#CFE6F5', PLA = '#CDE8B5', PHEN = '#9B6BD1', ENZ = '#FF9F3D', O2 = '#4DA3FF', BOARD = '#D99A52', BOARD2 = '#B87834', STEEL = '#C9CED8', LEMON = '#FFE04A', GERM = '#6FB36A';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 38, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || (bg ? COL.on : COL.ink), align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };

  // ---------- 苹果的一半（切面朝外）：s 是半宽，k 是切面变褐的程度 0..1 ----------
  function appleP(s) {
    ctx.beginPath(); ctx.moveTo(0, -0.74 * s);
    ctx.bezierCurveTo(-0.45 * s, -1.12 * s, -1.16 * s, -0.72 * s, -1.0 * s, 0.06 * s);
    ctx.bezierCurveTo(-0.9 * s, 0.76 * s, -0.42 * s, 1.1 * s, 0, 0.9 * s);
    ctx.bezierCurveTo(0.42 * s, 1.1 * s, 0.9 * s, 0.76 * s, 1.0 * s, 0.06 * s);
    ctx.bezierCurveTo(1.16 * s, -0.72 * s, 0.45 * s, -1.12 * s, 0, -0.74 * s); ctx.closePath();
  }
  function apple(x, y, s, k = 0, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    fillR({ x: -s * 0.04, y: -s * 1.12, w: s * 0.08, h: s * 0.42 }, SEED, s * 0.03);
    ctx.fillStyle = LEAF; ctx.beginPath(); ctx.ellipse(s * 0.24, -s * 1.0, s * 0.24, s * 0.1, -0.5, 0, 7); ctx.fill();
    ctx.fillStyle = SKIN; appleP(s); ctx.fill();
    ctx.fillStyle = mix(FLESH, BROWN, clamp(k)); ctx.save(); ctx.translate(0, s * 0.02); appleP(s * 0.88); ctx.fill(); ctx.restore();
    if (!o.plain) {
      ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = mix('#F3E3A8', '#8E5E2A', clamp(k)); ctx.beginPath(); ctx.ellipse(0, s * 0.1, s * 0.3, s * 0.42, 0, 0, 7); ctx.fill(); ctx.restore();
      ctx.fillStyle = SEED; ctx.beginPath(); ctx.ellipse(-s * 0.1, s * 0.1, s * 0.055, s * 0.11, 0.25, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(s * 0.1, s * 0.1, s * 0.055, s * 0.11, -0.25, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  // ---------- 角色：小酶 ----------
  function enzyme(x, y, r, mood, o = {}) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = ENZ; ell(-r * 0.92, r * 0.25, r * 0.24, r * 0.2); ell(r * 0.92, r * 0.25, r * 0.24, r * 0.2); ell(0, 0, r, r * 0.94);
    face(0, 0, r * 0.7, mood, { look: o.look, talk: o.talk, seed: 5 });
    ctx.restore();
  }
  const o2 = (x, y, r, a = 1) => fade(a, () => { ctx.fillStyle = O2; ell(x, y, r, r); txt('O₂', x, y + r * 0.3, { size: r * 0.85, weight: 900, color: '#FFFFFF', align: 'center' }); });
  const germ = (x, y, r, rot) => at(x, y, rot, 1, () => { ctx.fillStyle = GERM; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ell(Math.cos(a) * r, Math.sin(a) * r, r * 0.26, r * 0.26); } ell(0, 0, r, r); });
  function knife(x, y, rot, s) {                              // 原点在刀刃中点，刀尖朝左
    at(x, y, rot, s, () => {
      ctx.fillStyle = STEEL; ctx.beginPath(); ctx.moveTo(-330, 20); ctx.quadraticCurveTo(-250, -78, -60, -84); ctx.lineTo(210, -84); ctx.lineTo(210, 20); ctx.closePath(); ctx.fill();
      fillR({ x: 200, y: -78, w: 250, h: 70 }, '#3D3A36', 26);
    });
  }

  // ======================================================================================= cell：一刀切破了墙
  // 0 果肉放大是一间间小房间  1 多酚和酶，隔着墙  2 刀一切墙破了，加上氧气，多酚变褐  3 先黄的是切面（实拍），不是铁生锈
  const PH = [[250, 700], [400, 660], [520, 760], [290, 860], [440, 900], [250, 1020], [410, 1060], [530, 990]];
  HERO.cell = S => {
    const k0 = E.out(S.B(0, 0.6)), zoom = E.io(S.F(0, 0.3, 0.8)), lab = S.B(1, 0.4), cut = clamp(S.B(2, 0.35)), broke = E.out(S.B(2, 0.3, 0.3)),
      rush = E.io(S.F(2, 0.25, 0.7)), air = E.out(S.F(2, 0.45, 0.6)), k3 = E.io(S.B(3, 0.5));
    fade(k0 * (1 - k3), () => {
      // 顶上：半个苹果，一个圈指向下面放大的房间
      apple(lerp(CX, 210, zoom), lerp(700, 390, zoom), lerp(300, 105, zoom), 0.04 + 0.5 * E.io(S.F(2, 0.5, 2)));
      fade(zoom, () => {
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(250, 420, 44, 0, 7); ctx.stroke(); line(282, 452, 360, 520, COL.ink, 8);
        chip('果肉放大 · 示意', 660, 390, COL.ink, 1, 36, COL.bg);
        // 房间（细胞）：墙、两个小间
        fillR({ x: 100, y: 520, w: 880, h: 720 }, WALL, 70); fillR({ x: 126, y: 546, w: 828, h: 668 }, mix(ROOM, '#E5C690', 0.7 * E.io(S.F(2, 0.6, 1.6))), 50);
        const inner = 1 - 0.62 * broke;
        fade(inner, () => { fillR({ x: 160, y: 590, w: 460, h: 580 }, VAC, 130); fillR({ x: 670, y: 690, w: 260, h: 360 }, PLA, 110); });
        // 多酚：八颗紫色小珠，墙破后一颗颗变褐
        PH.forEach(([x, y], i) => { const b = E.io(S.F(2, 0.55 + i * 0.045, 0.5)); ctx.fillStyle = mix(PHEN, BROWN, b); ell(x + Math.sin(S.t * 2 + i) * 6, y + Math.cos(S.t * 1.7 + i * 2) * 6, 36, 36); });
        // 刀口：一道从上到下的裂缝
        if (broke > 0.01) { ctx.strokeStyle = COL.ink; ctx.lineWidth = 10; ctx.lineJoin = 'round'; ctx.beginPath(); const n = 9; for (let i = 0; i <= n * broke; i++) { const y = 530 + i * 78, x = 645 + (i % 2 ? 26 : -26); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); }
        // 小酶：先在自己那间里眼馋，墙破了扑过去
        const ex = lerp(800, 400, rush), ey = lerp(870, 800, rush) + Math.sin(S.t * 5) * 6, r = 92;
        enzyme(ex, ey, r, rush > 0.5 ? 'joy' : broke > 0.3 ? 'surprised' : lab > 0.5 ? 'sad' : 'neutral', { look: rush > 0.5 ? null : [-0.9, 0] });
        if (!S.cover) {
          emote('heart', ex - 120, ey - 110, E.out(S.F(1, 0.55, 0.4)) * (1 - broke), { size: 80 });
          emote('bang', ex + 110, ey - 120, broke * (1 - rush), { size: 90 });
          bubble('终于*见面*了', ex + 60, ey - r - 10, { k: E.out(S.F(2, 0.4, 0.4)) * (1 - S.F(2, 0.85, 0.3)), side: 1, size: 44 });
        }
        popAt(390, 1170, lab * (1 - broke), () => chip('多酚', 390, 1170, PHEN, 1, 42, '#FFFFFF'));
        popAt(800, 1100, S.F(1, 0.3, 0.4) * (1 - broke), () => chip('酶', 800, 1100, ENZ, 1, 42, COL.ink));
        // 氧气从刀口进来
        [[850, 640], [760, 1130], [880, 1010]].forEach(([x, y], i) => { const a = E.out(S.F(2, 0.45 + i * 0.07, 0.5)); o2(lerp(x + 260, x, a), lerp(300, y, a), 46, a); });
        popAt(CX, 1170, S.F(2, 0.78, 0.4), () => chip('多酚 + 氧气 → 褐色', CX, 1170, BROWN, 1, 42, '#FFFFFF'));
        // 刀：一闪而过
        if (cut > 0 && cut < 1) knife(lerp(1300, 300, cut), lerp(300, 1300, cut), -0.9, 1.5);
      });
    });
    // ---- 3：实拍 + 不是铁生锈
    fade(k3, () => {
      const r = { x: 110, y: 270, w: 860, h: 540 };
      img('apple', r, { fit: 'cover', rad: 28, focus: [0.62, 0.6], zoom: 1.0 + 0.06 * S.B(3, 3) }); credit('apple', r.x + r.w - 14, r.y + r.h - 14, { size: 16 });
      chip('切开的苹果 · 实拍', r.x + 200, r.y + 50, COL.ink, 1, 34, COL.bg);
      apple(300, 1070, 180, 0.15 + 0.7 * E.io(S.B(3, 2.2, 0.2)));
      popAt(300, 1290, S.B(3, 0.4, 0.4), () => chip('先黄的是切面', 300, 1290, BROWN, 1, 38, '#FFFFFF'));
      const no = S.F(3, 0.55, 0.4);
      popAt(760, 960, no, () => { chip('铁生锈', 760, 960, null, 1, 50); line(640, 990, 880, 930, COL.hot, 12); });
      enzyme(760, 1150, 84, no > 0.5 ? 'smug' : 'happy', { look: [-0.8, 0] });
    });
  };

  // ======================================================================================= stop：它没在变坏
  // 0 不是变坏，是自保：褐色那层病菌不爱碰（反转）  1 刚变黄的照样能吃  2 保鲜膜挡氧气  3 柠檬汁让酶干不动
  HERO.stop = S => {
    const k0 = E.out(S.B(0, 0.5)), eat = S.B(1, 0.4), swap = E.io(S.B(2, 0.6)), wrap = E.out(S.B(2, 0.5, 0.35)), lem = E.io(S.B(3, 0.5)), ax = CX, ay = 720, s = 280;
    fade(k0, () => {
      // 旧的那一半滑走，换一半新切的
      fade(1 - swap, () => apple(ax - swap * 700, ay, s, 0.78));
      fade(swap, () => apple(ax + (1 - swap) * 700, ay, s, 0.06 + 0.05 * lem));
      // 0：病菌过来又弹回去
      fade((1 - swap) * (1 - eat * 0.6), () => {
        [[-1, 520], [1, 640], [1, 900]].forEach(([d, y], i) => { const f = clamp(S.F(0, 0.5 + i * 0.1, 1.1)), b = f < 0.5 ? E.in(f * 2) : 1 - E.out((f - 0.5) * 2) * 0.75; germ(ax + d * lerp(520, s + 30, b), y + Math.sin(f * 6) * 20, 46, f * 5 * d); });
        popAt(ax, 330, S.B(0, 0.4, 0.1), () => chip('不是在变坏', ax, 330, COL.hot, 1, 52));
        popAt(ax, 1130, S.F(0, 0.62, 0.4), () => chip('褐色那层 · 病菌不爱碰', ax, 1130, COL.ink, 1, 40, COL.bg));
      });
      popAt(ax, 1250, eat * (1 - swap), () => chip('刚变黄 · 照样能吃', ax, 1250, COL.mint, 1, 48, COL.ink));
      if (!S.cover) emote('spark', ax + 330, 1170, eat * (1 - swap), { size: 90 });
      // 2：保鲜膜，氧气被挡在外面
      fade(wrap * (1 - lem), () => {
        ctx.save(); ctx.globalAlpha *= 0.4; ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(ax, ay + 10, s * 1.28, s * 1.3, 0, 0, 7); ctx.fill(); ctx.restore();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(ax, ay + 10, s * 1.1, -2.2, -1.5); ctx.stroke(); ctx.beginPath(); ctx.arc(ax, ay + 10, s * 1.1, -1.3, -1.1); ctx.stroke();
        [[-330, 300], [400, 640], [-400, 760]].forEach(([dx, y], i) => { const f = clamp(S.F(2, 0.45 + i * 0.1, 0.9)), b = f < 0.5 ? E.in(f * 2) : 1 - E.out((f - 0.5) * 2) * 0.5, d = Math.sign(dx); o2(ax + d * lerp(Math.abs(dx) + 160, s * 1.28 + 50, b), y + (1 - b) * -60, 44, clamp(f * 4)); });
        popAt(ax, 1200, S.F(2, 0.4, 0.4), () => chip('保鲜膜 · 挡住氧气', ax, 1200, O2, 1, 46, '#FFFFFF'));
      });
      // 3：柠檬汁
      fade(lem, () => {
        at(ax - 250, 370, 0.5, 1, () => { ctx.fillStyle = LEMON; ell(0, 0, 130, 104); ctx.fillStyle = '#FFF6B8'; ell(0, 24, 100, 62); });
        for (let i = 0; i < 4; i++) { const f = ((S.t * 1.3 + i * 0.25) % 1); fade(Math.sin(f * Math.PI) * 0.95, () => { ctx.fillStyle = LEMON; ell(ax - 190 + i * 46, lerp(450, ay - 60, f), 15, 22); }); }
        popAt(ax, 1200, S.F(3, 0.2, 0.4), () => chip('柠檬汁 · 酶干不动', ax, 1200, LEMON, 1, 46, COL.ink));
      });
      // 小酶：坐在苹果右上
      const ex = ax + 300, ey = 440 + Math.sin(S.t * 4) * 5 * (1 - lem), mood = lem > 0.5 ? 'dizzy' : wrap > 0.5 ? 'sad' : eat > 0.5 ? 'happy' : 'smug';
      enzyme(ex, ey, 88, mood, { look: wrap > 0.5 && lem < 0.5 ? [-0.6, -0.8] : null });
      if (!S.cover) {
        emote('what', ex + 100, ey - 120, wrap * (1 - lem), { size: 84 });
        emote('sweat', ex + 105, ey - 100, lem, { size: 84 });
        bubble('没劲了…', ex - 40, ey - 100, { k: E.out(S.F(3, 0.25, 0.4)) * (1 - S.F(3, 0.75, 0.3)), side: -1, size: 44 });
      }
    });
  };

  // ======================================================================================= moment：案板上刚切开的苹果，转头就黄
  // 开场（'open'）：0.8 秒刀落下，苹果分成两半；1.2 秒起手机响、切面一点点变黄；2.2 秒你的手伸回来。结尾（'close'）：同一个画面，切面是黄的。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u, chop = close ? 1 : E.in(clamp((u - 0.45) / 0.35)), split = close ? 1 : E.out(clamp((u - 0.78) / 0.4)),
      brown = close ? 0.8 : E.io(clamp((u - 1.3) / 2.2)) * 0.8, ring = close ? 0 : clamp((u - 1.2) / 0.2) * (1 - clamp((u - 2.3) / 0.3)), reach = close ? 1 : E.out(clamp((u - 2.2) / 0.6));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    fillR({ x: -20, y: 200, w: W + 40, h: 1200 }, BOARD, 0);
    ctx.save(); ctx.globalAlpha *= 0.4; for (let i = 0; i < 6; i++) fillR({ x: -20, y: 300 + i * 190, w: W + 40, h: 16 }, BOARD2, 0); ctx.restore();
    // 手机：在左上角响
    at(190 + Math.sin(S.t * 60) * 7 * ring, 400, -0.18 + Math.sin(S.t * 55) * 0.03 * ring, 1, () => { fillR({ x: -105, y: -180, w: 210, h: 360 }, '#2B2E3A', 34); fillR({ x: -88, y: -150, w: 176, h: 300 }, ring > 0.3 ? '#3BC46B' : '#555B70', 18); ctx.fillStyle = '#FFFFFF'; ell(0, 0, 44 * (ring > 0.3 ? 1 : 0.01), 44 * (ring > 0.3 ? 1 : 0.01)); });
    if (!close) emote('bang', 360, 250, ring, { size: 100 });
    // 两半苹果：右边那半倒向一边（露出红皮），左边这半切面朝你
    at(lerp(CX + 60, CX + 330, split), lerp(760, 820, split), lerp(0, 0.5, split), 1, () => { ctx.fillStyle = SKIN; appleP(250); ctx.fill(); ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = '#FFFFFF'; ell(-90, -90, 50, 80); ctx.restore(); });
    apple(lerp(CX, CX - 110, split), 760, 330, brown, { rot: lerp(0, -0.12, split) });
    // 刀：落下，然后躺在案板右下
    if (!close && u < 0.95) knife(CX + 120, lerp(120, 760, chop), -Math.PI / 2 + 0.06, 1.5);
    else knife(760, 1240, 0.12, 1.15);
    // 你的手：从下面伸回来
    if (reach > 0.01) { ctx.save(); ctx.translate(300 + (1 - reach) * -80, 1320 + (1 - reach) * 480); ctx.rotate(0.3); fillR({ x: -84, y: -40, w: 168, h: 520 }, '#3D6FB6', 30); fit({ x: -170, y: -480, w: 340, h: 500 }, ART.hand.w, ART.hand.h, () => ART.hand.draw({}), 'bottom'); ctx.restore(); }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：半个苹果，切面一半已经黄了，一脸吃惊。主体画在 S.box 里。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.52, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#6FD3F2', '#0B5A94', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    apple(0, 20, 360, 0, { plain: true });
    // 右半边切面已经变黄：裁出右半再涂一遍
    ctx.save(); ctx.beginPath(); ctx.moveTo(-40, -420); ctx.lineTo(60, -100); ctx.lineTo(-50, 120); ctx.lineTo(40, 430); ctx.lineTo(420, 430); ctx.lineTo(420, -420); ctx.closePath(); ctx.clip();
    ctx.translate(0, 20 + 360 * 0.02); ctx.fillStyle = BROWN; appleP(360 * 0.88); ctx.fill(); ctx.restore();
    face(0, 60, 150, 'surprised', { look: [0.8, 0.1] });
    emote('bang', 330, -330, 1, { size: 150, color: '#FFE23D' });
    ctx.restore();
  };
})();
