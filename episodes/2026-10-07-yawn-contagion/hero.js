'use strict';
// 打哈欠为什么会传染：chain（一屋子人，一个传一片）/ urge（管动作的区域跟着兴奋，越憋越想）/ bond（谁最容易传给你）
// 风格 chalk + 画风 sketch：黑板上的粉笔画。脸自己描一圈边；打过哈欠的脸涂黄，五官改用底色。
(() => {
  const pen = (c, lw = 5, dash) => { ctx.strokeStyle = c; ctx.lineWidth = lw; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); };
  const fillPath = (c, fn) => { ctx.fillStyle = c; ctx.beginPath(); fn(); ctx.closePath(); ctx.fill(); };
  const note = (s, x, y, c, a = 1, size = 44, align = 'center') => { if (a > 0.01) txt(s, x, y, { size, weight: 500, color: c || COL.ink, align, alpha: clamp(a) }); };
  const big = (s, x, y, a = 1, size = 72) => { if (a > 0.01) { ctx.save(); ctx.globalAlpha *= clamp(a); segsA(rich(s), x, y, { size, weight: 500, align: 'center' }); ctx.restore(); } };
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const path = (pts, c, lw, dash) => { pen(c, lw, dash); ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); };
  const env = (dt, len = 1.9) => dt <= 0 || dt >= len ? 0 : Math.pow(Math.sin(Math.PI * dt / len), 0.6);
  // 一张脸：y = 哈欠张开的程度 0–1；caught = 打过了（涂黄）；o.kind: 'kid' 多一撮头发，'dog' 两只耷拉的耳朵
  const face = (x, y, r, yw, caught, o = {}) => {
    if (o.kind === 'dog') { fillPath(COL.ink, () => { ctx.ellipse(x - r * 0.95, y - r * 0.2, r * 0.3, r * 0.62, 0.35, 0, 7); }); fillPath(COL.ink, () => { ctx.ellipse(x + r * 0.95, y - r * 0.2, r * 0.3, r * 0.62, -0.35, 0, 7); }); }
    fillPath(caught ? COL.sun : COL.panel, () => { ctx.arc(x, y, r, 0, 7); });
    pen(COL.ink, Math.max(4, r * 0.06)); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    const FC = caught ? COL.bg : COL.ink;
    if (o.kind === 'kid') path([[x - r * 0.1, y - r * 0.98], [x, y - r * 1.35], [x + r * 0.22, y - r * 1.12]], COL.ink, Math.max(4, r * 0.07));
    const ey = y - r * 0.2, ex = r * 0.36, lw = Math.max(4, r * 0.075);
    if (yw > 0.3 || o.shut) { pen(FC, lw); [-1, 1].forEach(s => { ctx.beginPath(); ctx.arc(x + s * ex, ey + r * 0.06, r * 0.13, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }); }
    else { fillPath(FC, () => { ctx.arc(x - ex, ey, r * 0.075, 0, 7); }); fillPath(FC, () => { ctx.arc(x + ex, ey, r * 0.075, 0, 7); }); }
    if (o.kind === 'dog') fillPath(FC, () => { ctx.ellipse(x, y + r * 0.08, r * 0.13, r * 0.09, 0, 0, 7); });
    const my = y + r * (o.kind === 'dog' ? 0.5 : 0.42);
    if (yw > 0.08) fillPath(FC, () => { ctx.ellipse(x, my, r * (0.16 + 0.1 * yw), r * 0.36 * yw + 3, 0, 0, 7); });
    else if (o.press) path([[x - r * 0.3, my], [x - r * 0.1, my - r * 0.06], [x + r * 0.1, my + r * 0.06], [x + r * 0.3, my]], FC, lw);
    else path([[x - r * 0.2, my], [x + r * 0.2, my]], FC, lw);
  };

  // ======================================================================================= chain：一传一大片
  const R1 = mulberry(15), N = 20, ORD = Array.from({ length: N }, (_, i) => i).slice(1).sort(() => R1() - 0.5);
  const CATCH = new Set([0, ...ORD.slice(0, 9)]);           // 20 个里 10 个中招（实验里约四到六成）
  const P = Array.from({ length: N }, (_, i) => { const c = i % 5, r = Math.floor(i / 5); return { x: 150 + c * 195 + (R1() - 0.5) * 14, y: 350 + r * 165 + (R1() - 0.5) * 12, d: 0.35 + Math.hypot(c, r) * 0.62 + R1() * 0.25, on: CATCH.has(i) }; });
  HERO.chain = S => {
    const u = S.t - S.t0, k0 = E.out(S.B(0, 0.5)), k1 = E.io(S.B(1, 0.6)), k2 = E.io(S.B(2, 0.6)), loop = 7.2;
    if (S.cover) {      // 封面：九张大脸，放在标题下面
      [0.9, 0, 1, 0, 1, 0.75, 1, 0.5, 0].forEach((yw, i) => face(240 + (i % 3) * 300, 960 + Math.floor(i / 3) * 250, 108, yw, yw > 0));
      return;
    }
    let n = 0;
    fade(k0 * (1 - 0.45 * k2), () => P.forEach((p, i) => {
      const first = u - p.d, done = p.on && first > 0.5; if (done) n++;
      const yw = p.on ? env(((u - p.d) % loop + loop) % loop) * (u >= p.d ? 1 : 0) : 0;
      face(p.x, p.y + (yw > 0 ? -6 * yw : 0), 64, yw, done);
    }));
    if (S.cover || G.counting === false) return;      // 封面和冷开场预览里不画下半（会压在标题上）
    // 下半：数了多少人 → 听到、读到也行 → 缺氧说
    fade(k0 * (1 - k1), () => {
      big(n + ' / 20', 540, 1130, 1, 150);
      note('跟着打了', 540, 1225, COL.ink, 1, 46);
      fade(E.out(S.F(0, 0.55, 0.5)), () => big('实验里：*40%–60%*', 540, 1300, 1, 46));
    });
    fade(k1 * (1 - k2), () => {
      const yA = env(((S.t - S.beat(1) - 0.9) % 3.4 + 3.4) % 3.4), yB = env(((S.t - S.beat(1) - 2.4) % 3.4 + 3.4) % 3.4);
      // 听到
      pen(COL.blue, 6); for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(120, 1120, 40 + i * 34 + ((S.t * 30) % 34), -0.7, 0.7); ctx.stroke(); }
      face(380, 1120, 78, yA, yA > 0.2); note('听到', 250, 1265, COL.ink, 1, 46);
      // 读到
      pen(COL.ink, 5); ctx.strokeRect(590, 1040, 170, 160); note('哈欠', 675, 1136, COL.hot, 1, 58);
      face(900, 1120, 78, yB, yB > 0.2); note('读到', 790, 1265, COL.ink, 1, 46);
    });
    fade(k2, () => {
      const g = E.io(S.F(2, 0.5, 1.2)), base = 1290, x0 = 300;
      note('多吸二氧化碳', 540, 985, COL.ink, 1, 48);
      note('呼吸', 200, 1105, COL.ink, 1, 46); fillPath(COL.blue, () => { ctx.rect(x0, 1060, 230 + 420 * g, 70); });
      note('哈欠', 200, 1215, COL.ink, 1, 46); fillPath(COL.sun, () => { ctx.rect(x0, 1170, 230, 70); });
      fade(E.out(S.F(2, 0.8, 0.4)), () => big('*没变多*', 700, 1222, 1, 54));
      path([[x0, 1040], [x0, 1260]], COL.ink, 5);
    });
  };

  // ======================================================================================= urge：为什么忍不住
  HERO.urge = S => {
    const k0 = E.out(S.B(0, 0.5)), k1 = E.io(S.B(1, 0.6)), k2 = E.io(S.B(2, 0.6)), k3 = E.io(S.B(3, 0.6));
    const sy = env(((S.t - S.t0 - 0.4) % 3.2 + 3.2) % 3.2), BX = 640, BY = 640, BR = 240;
    const stif = S.F(2, 0.72, 0.01) > 0 ? env(S.t - (S.cues[2].t0 + S.cues[2].dur * 0.72), 1.6) : 0;
    fade(k0, () => {
      face(180, 400, 92, sy, true);
      path([[290, 440], [400, 500]], COL.ink, 5, [14, 12]); path([[378, 470], [400, 500], [366, 510]], COL.ink, 5);
      // 大脸：头顶一条“管动作的区域”
      const hot = E.out(S.F(0, 0.5, 0.5)) * (0.45 + 0.55 * sy);
      const yw = S.t < S.beat(2) ? 0.22 * sy * k0 : (k3 > 0.5 ? env(((S.t - S.beat(3) - 0.3) % 3 + 3) % 3) : 0.4 * stif);
      face(BX, BY, BR, yw, k3 > 0.5 || stif > 0.3, { press: S.t >= S.beat(2) && stif < 0.05 && k3 < 0.5, shut: stif > 0.05 });
      pen(COL.hot, 30 + 10 * hot); ctx.globalAlpha *= 0.35 + 0.65 * hot; ctx.beginPath(); ctx.arc(BX, BY, BR + 30, -2.25, -0.9); ctx.stroke(); ctx.globalAlpha /= 0.35 + 0.65 * hot;
      note('管动作的区域', BX + 40, 300, COL.hot, E.out(S.F(0, 0.5, 0.5)), 46);
    });
    // 下半：兴奋度的滑条 → 冲动条
    fade(k1 * (1 - k2), () => {
      path([[150, 1150], [930, 1150]], COL.ink, 6); path([[900, 1128], [930, 1150], [900, 1172]], COL.ink, 6);
      face(230, 1060, 70, 0, false); face(850, 1060, 70, env(((S.t - S.beat(1)) % 2.6 + 2.6) % 2.6), true);
      note('不易兴奋', 230, 1225, COL.ink, 1, 42); note('容易兴奋', 850, 1225, COL.ink, 1, 42);
      big('越兴奋，*越容易中招*', 540, 1300, E.out(S.F(1, 0.55, 0.5)), 48);
    });
    fade(k2 * (1 - k3), () => {
      const g = E.io(S.F(2, 0.1, 2.4)) * (1 - 0.5 * clamp(stif * 2));
      note('想打的冲动', 540, 1010, COL.ink, 1, 48);
      pen(COL.ink, 6); ctx.strokeRect(150, 1060, 780, 90);
      fillPath(COL.hot, () => { ctx.rect(158, 1068, 764 * (0.25 + 0.75 * g), 74); });
      big('越憋，*越想打*', 540, 1250, E.out(S.F(2, 0.35, 0.5)), 60);
    });
    fade(k3, () => big('不由自主的*模仿*', 540, 1120, 1, 76));
  };

  // ======================================================================================= bond：谁最容易传给你
  const ROW = [['家人', 640], ['朋友', 490], ['熟人', 340], ['陌生人', 200]];
  HERO.bond = S => {
    const k1 = E.out(S.B(1, 0.5)), k2 = E.out(S.B(2, 0.5)), k3 = E.out(S.B(3, 0.5));
    ROW.forEach(([name, len], i) => {
      const a = E.out(S.F(0, 0.42 + i * 0.13, 0.5)), g = E.io(S.F(0, 0.42 + i * 0.13, 0.8)), y = 340 + i * 132, x0 = 290;
      fade(a, () => {
        note(name, 260, y + 16, COL.ink, 1, 48, 'right');
        fillPath(i === 0 ? COL.hot : COL.blue, () => { ctx.rect(x0, y - 30, len * g, 60); });
        const yw = env(((S.t - S.t0 - 0.6 - i * 0.7) % 4.2 + 4.2) % 4.2);
        face(Math.min(960, x0 + len * g + 62), y, 46, yw, g > 0.9);
      });
    });
    path([[290, 290], [290, 800]], COL.ink, 5);
    note('越亲近，越容易传（示意）', 540, 850, COL.dim, E.out(S.F(0, 0.9, 0.5)), 38);
    fade(k1, () => { face(270, 1070, 105, 0, false, { kind: 'kid' }); note('4 岁前', 270, 1232, COL.ink, 1, 46); big('*不传*', 270, 1295, 1, 50); });
    fade(k2, () => { const yw = env(((S.t - S.beat(2) - 0.3) % 3 + 3) % 3); face(790, 1070, 105, yw, true, { kind: 'dog' }); note('狗', 790, 1232, COL.ink, 1, 46); big('*也会中招*', 790, 1295, 1, 50); });
    fade(k3, () => { pen(COL.hot, 6, [16, 12]); ctx.beginPath(); ctx.arc(530, 1070, 72, 0, 7); ctx.stroke(); ctx.setLineDash([]); note('共情？', 530, 1086, COL.hot, 1, 44); });
  };

  // 片尾右侧：一个一直在打哈欠的人
  VIS.yawner = (r, S, k) => { const yw = env(((S.t) % 3 + 3) % 3); fade(k, () => face(r.x + r.w / 2, r.y + r.h / 2, Math.min(r.w, r.h) * 0.36, yw, true)); };
})();
