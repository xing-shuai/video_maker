'use strict';
// 霜打的菜，为什么更甜 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 ink + 画风 pen（sketch 会把文字一起扭歪，ink 默认宋体；本期用 pen 保文字端正、字体统一为黑体）。
// 结构：一条主线（line）。市场里的那一刻 → 叶肉细胞里淀粉变糖 → 糖让细胞液变甜、冰点略降 → 不是所有菜、也不是霜或冷冻 → 回到市场。
// 不用角色和比方；有一处反转：让菜变甜的不是霜，是低温本身（5℃、没有霜的实验室也能发生）。
(() => {
  // 本期局部：ink 风格默认把正文排成宋体，而 sketch 画风会把整幅画面（含文字）扭歪；用户要求正常字形，
  // 所以本期把字体统一成黑体，并把 episode.json 的 art 换成 pen（只扭线条，文字保持端正）。
  Object.assign(F, { sans: '"Noto Sans CJK SC"', serif: '"Noto Sans CJK SC"', disp: 'Montserrat,"Noto Sans CJK SC"' });
  const INK = COL.ink, DIM = COL.dim, HOT = COL.hot, BLU = COL.blue, GRN = COL.mint, GOLD = COL.sun, PANEL = COL.panel;
  const LEAF = '#6E8F5E', LEAF2 = '#45603C', LEAF3 = '#93AE78', RIB = '#F4ECD8', STARCH = '#E6D09B', STARCH2 = '#B89A5F',
    FROST = '#CFE9F2', ICE = '#8FC9E0', WOOD = '#B08A5E', PURPLE = '#6B4E8A', TOMATO = '#C94536', CUC = '#5F8C4A';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  let T = 0;

  // ---------- 一颗大白菜：外层绿叶、奶白叶帮、竖着的筋、霜点 ----------
  function cabbage(x, y, w, h, o = {}) {
    const rot = o.rot || 0, wilt = o.wilt || 0, frost = o.frost ?? 1, freeze = o.freeze || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (!o.noShadow) { ctx.save(); ctx.globalAlpha *= 0.16; ctx.fillStyle = INK; ell(0, h * 0.49, w * 0.38, h * 0.055); ctx.restore(); }

    const outer = (sx, k) => {
      const tipY = -h * (0.50 - 0.11 * wilt), tipX = sx * w * (0.10 + 0.10 * wilt);
      ctx.beginPath();
      ctx.moveTo(0, h * 0.46);
      ctx.bezierCurveTo(sx * w * 0.22 * k, h * 0.42, sx * w * 0.54 * k, h * 0.16, sx * w * 0.48 * k, -h * 0.10);
      ctx.bezierCurveTo(sx * w * 0.45 * k, -h * (0.34 - 0.05 * wilt), sx * w * 0.30 * k, tipY, tipX, tipY - h * 0.02);
      ctx.bezierCurveTo(sx * w * 0.02, -h * 0.36, 0, -h * 0.08, 0, h * 0.46);
      ctx.closePath();
      ctx.fillStyle = mix(LEAF, '#95844F', 0.35 * wilt); ctx.fill();
      ctx.strokeStyle = mix(LEAF2, '#6E5A32', 0.4 * wilt); ctx.lineWidth = 4; ctx.stroke();
    };
    outer(-1, 1); outer(1, 1);
    outer(-1, 0.72); outer(1, 0.72);

    // 奶白的叶帮
    ctx.beginPath();
    ctx.moveTo(-w * 0.10, h * 0.47);
    ctx.bezierCurveTo(-w * 0.30, h * 0.31, -w * 0.31, -h * 0.14, -w * 0.16, -h * 0.35);
    ctx.bezierCurveTo(-w * 0.08, -h * 0.43, w * 0.08, -h * 0.43, w * 0.16, -h * 0.35);
    ctx.bezierCurveTo(w * 0.31, -h * 0.14, w * 0.30, h * 0.31, w * 0.10, h * 0.47);
    ctx.closePath();
    ctx.fillStyle = RIB; ctx.fill();
    ctx.strokeStyle = mix(LEAF2, INK, 0.25); ctx.lineWidth = 3; ctx.stroke();

    // 顶上的三片嫩叶
    [[-0.17, -0.30, -0.38], [0, -0.38, 0], [0.17, -0.30, 0.38]].forEach(([dx, dy, r]) => {
      ctx.save(); ctx.translate(dx * w, dy * h); ctx.rotate(r + wilt * 0.18 * Math.sign(dx || 1));
      ctx.beginPath(); ctx.ellipse(0, 0, w * 0.145, h * 0.19, 0, 0, Math.PI * 2);
      ctx.fillStyle = mix(LEAF3, '#8E7C4C', 0.3 * wilt); ctx.fill();
      ctx.strokeStyle = mix(LEAF2, INK, 0.2); ctx.lineWidth = 3; ctx.stroke();
      noArt(() => line(0, h * 0.14, 0, -h * 0.12, mix(LEAF2, INK, 0.25), 2, 0.7));
      ctx.restore();
    });

    // 叶帮上的竖筋
    for (let i = -2; i <= 2; i++) {
      const xx = i * w * 0.065;
      ctx.beginPath(); ctx.moveTo(xx * 1.08, h * 0.44);
      ctx.bezierCurveTo(xx * 0.85, h * 0.20, xx * 0.85, -h * 0.04, xx * 0.62, -h * 0.31);
      ctx.strokeStyle = mix(RIB, LEAF2, 0.32); ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.stroke();
    }

    // 前面两片外叶，从两侧包住叶帮
    [-1, 1].forEach(sx => {
      ctx.beginPath();
      ctx.moveTo(sx * w * 0.02, h * 0.47);
      ctx.bezierCurveTo(sx * w * 0.30, h * 0.44, sx * w * 0.44, h * 0.10, sx * w * 0.34, -h * 0.20);
      ctx.bezierCurveTo(sx * w * 0.24, h * 0.02, sx * w * 0.20, h * 0.31, sx * w * 0.02, h * 0.47);
      ctx.closePath(); ctx.fillStyle = mix(LEAF, '#95844F', 0.28 * wilt); ctx.fill();
      ctx.strokeStyle = mix(LEAF2, '#6E5A32', 0.35 * wilt); ctx.lineWidth = 4; ctx.stroke();
      noArt(() => { ctx.beginPath(); ctx.moveTo(sx * w * 0.04, h * 0.44); ctx.bezierCurveTo(sx * w * 0.22, h * 0.30, sx * w * 0.30, h * 0.02, sx * w * 0.30, -h * 0.16); ctx.strokeStyle = mix(LEAF2, RIB, 0.25); ctx.lineWidth = 2.5; ctx.stroke(); });
    });

    if (freeze > 0) {
      ctx.save(); ctx.globalAlpha *= 0.30 * freeze; ctx.fillStyle = '#2C4B56';
      ell(-w * 0.20, h * 0.08, w * 0.16, h * 0.10); ell(w * 0.24, h * 0.20, w * 0.12, h * 0.08); ell(-w * 0.04, h * 0.30, w * 0.10, h * 0.06);
      ctx.restore();
    }

    if (frost > 0) {
      noArt(() => {
        for (let i = 0; i < 30; i++) {
          const fx = (h1(i * 7 + 1) - 0.5) * w * 0.82, fy = (h1(i * 7 + 2) - 0.5) * h * 0.82;
          if (Math.abs(fx) < w * 0.12 && Math.abs(fy) < h * 0.30) continue;
          const r = 3.5 + h1(i * 7 + 3) * 4.5, a = frost * (0.45 + h1(i * 7 + 4) * 0.5);
          ctx.save(); ctx.globalAlpha *= a;
          ctx.fillStyle = '#FFFFFF'; ell(fx, fy, r, r);
          ctx.strokeStyle = ICE; ctx.lineWidth = 1.4;
          for (let k = 0; k < 3; k++) { const an = k * Math.PI / 3; line(fx - Math.cos(an) * r * 2, fy - Math.sin(an) * r * 2, fx + Math.cos(an) * r * 2, fy + Math.sin(an) * r * 2, ICE, 1.2, 0.8); }
          ctx.restore();
        }
      });
    }
    ctx.restore();
  }

  // ---------- 一片叶子（冻伤那一拍用） ----------
  function singleLeaf(x, y, w, h, o = {}) {
    const droop = o.droop || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.beginPath(); ctx.moveTo(0, h * 0.48);
    ctx.bezierCurveTo(-w * 0.52, h * 0.34, -w * 0.48, -h * 0.20, -w * 0.10, -h * 0.46);
    ctx.bezierCurveTo(w * 0.02, -h * 0.52, w * 0.10, -h * 0.46, w * 0.16, -h * (0.40 - 0.10 * droop));
    ctx.bezierCurveTo(w * 0.50, -h * 0.16, w * 0.50, h * 0.32, 0, h * 0.48);
    ctx.closePath(); ctx.fillStyle = mix(LEAF, '#877845', 0.35 * droop); ctx.fill();
    ctx.strokeStyle = LEAF2; ctx.lineWidth = 5; ctx.stroke();
    noArt(() => {
      ctx.beginPath(); ctx.moveTo(0, h * 0.45); ctx.bezierCurveTo(w * 0.02, h * 0.10, w * 0.06, -h * 0.15, w * 0.07, -h * 0.42); ctx.strokeStyle = mix(RIB, LEAF2, 0.35); ctx.lineWidth = 4; ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const yy = h * (0.26 - i * 0.14), xx = w * (0.05 + i * 0.045);
        line(0, yy, xx, yy - h * 0.10, mix(RIB, LEAF2, 0.35), 2.5, 0.8);
        line(0, yy, -xx, yy - h * 0.10, mix(RIB, LEAF2, 0.35), 2.5, 0.8);
      }
    });
    if (o.freeze) {
      ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = '#2C4B56';
      ell(-w * 0.22, -h * 0.05, w * 0.18, h * 0.10); ell(w * 0.18, h * 0.16, w * 0.13, h * 0.08); ell(-w * 0.02, h * 0.30, w * 0.10, h * 0.06);
      ctx.restore();
    }
    if (o.frost !== false) {
      noArt(() => { for (let i = 0; i < 16; i++) { const fx = (h1(i * 5 + 31) - 0.5) * w * 0.8, fy = (h1(i * 5 + 32) - 0.5) * h * 0.75; ctx.save(); ctx.globalAlpha *= 0.7; ctx.fillStyle = '#FFFFFF'; ell(fx, fy, 3.5, 3.5); line(fx - 7, fy, fx + 7, fy, ICE, 1.2, 0.9); line(fx, fy - 7, fx, fy + 7, ICE, 1.2, 0.9); ctx.restore(); } });
    }
    ctx.restore();
  }

  function spinach(x, y, w, h, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    for (let i = -2; i <= 2; i++) {
      ctx.save(); ctx.translate(0, h * 0.30); ctx.rotate(i * 0.27 + (o.wilt || 0) * 0.10 * Math.sign(i || 1));
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.bezierCurveTo(-w * 0.14, -h * 0.16, -w * 0.10, -h * 0.55, 0, -h * 0.72);
      ctx.bezierCurveTo(w * 0.10, -h * 0.55, w * 0.14, -h * 0.16, 0, 0);
      ctx.closePath(); ctx.fillStyle = mix(LEAF3, '#8B7A44', 0.3 * (o.wilt || 0)); ctx.fill();
      ctx.strokeStyle = LEAF2; ctx.lineWidth = 3; ctx.stroke();
      noArt(() => line(0, -h * 0.02, 0, -h * 0.60, mix(LEAF2, RIB, 0.25), 2.5, 0.8));
      ctx.restore();
    }
    ctx.strokeStyle = '#B45B4A'; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, h * 0.32); ctx.lineTo(0, h * 0.46); ctx.stroke();
    ctx.restore();
  }

  function radish(x, y, w, h, o = {}) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    // 绿缨
    for (let i = -1; i <= 1; i++) {
      ctx.save(); ctx.translate(i * w * 0.12, -h * 0.18); ctx.rotate(i * 0.45);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-w * 0.12, -h * 0.10, -w * 0.08, -h * 0.30, 0, -h * 0.42);
      ctx.bezierCurveTo(w * 0.08, -h * 0.30, w * 0.12, -h * 0.10, 0, 0); ctx.closePath();
      ctx.fillStyle = LEAF; ctx.fill(); ctx.strokeStyle = LEAF2; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    }
    // 白根
    ctx.beginPath(); ctx.moveTo(0, h * 0.40);
    ctx.bezierCurveTo(-w * 0.28, h * 0.24, -w * 0.26, -h * 0.12, 0, -h * 0.24);
    ctx.bezierCurveTo(w * 0.26, -h * 0.12, w * 0.28, h * 0.24, 0, h * 0.40); ctx.closePath();
    ctx.fillStyle = mix(RIB, '#E8D5D8', 0.45); ctx.fill(); ctx.strokeStyle = mix(LEAF2, '#B07D84', 0.4); ctx.lineWidth = 3; ctx.stroke();
    noArt(() => { ctx.strokeStyle = 'rgba(120,90,90,0.35)'; ctx.lineWidth = 2; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-w * 0.12 + i * w * 0.12, h * 0.24); ctx.lineTo(-w * 0.10 + i * w * 0.12, h * 0.02); ctx.stroke(); } });
    ctx.restore();
  }

  function eggplant(x, y, w, h, o = {}) {
    const wilt = o.wilt || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) + wilt * 0.18);
    ctx.beginPath(); ctx.moveTo(0, -h * 0.34);
    ctx.bezierCurveTo(w * 0.30, -h * 0.22, w * 0.28, h * 0.24, 0, h * 0.40);
    ctx.bezierCurveTo(-w * 0.28, h * 0.24, -w * 0.30, -h * 0.22, 0, -h * 0.34); ctx.closePath();
    ctx.fillStyle = mix(PURPLE, '#6B5A45', 0.35 * wilt); ctx.fill();
    ctx.strokeStyle = mix('#3C2C55', INK, 0.2); ctx.lineWidth = 4; ctx.stroke();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.28; ctx.fillStyle = '#FFFFFF'; ell(-w * 0.10, -h * 0.10, w * 0.05, h * 0.16); ctx.restore(); });
    // 花萼
    ctx.fillStyle = mix(LEAF, '#8B7A44', 0.3 * wilt); tri(0, -h * 0.44, -w * 0.14, -h * 0.30, -w * 0.02, -h * 0.26); tri(0, -h * 0.44, w * 0.14, -h * 0.30, w * 0.02, -h * 0.26);
    ctx.strokeStyle = LEAF2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -h * 0.44); ctx.lineTo(0, -h * 0.52); ctx.stroke();
    if (wilt) { ctx.save(); ctx.globalAlpha *= 0.5 * wilt; ctx.fillStyle = '#6B4A2A'; ell(w * 0.12, h * 0.16, w * 0.08, h * 0.05); ctx.restore(); }
    ctx.restore();
  }

  function tomato(x, y, w, h, o = {}) {
    const wilt = o.wilt || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
    ctx.fillStyle = mix(TOMATO, '#8A5A3A', 0.3 * wilt); ell(0, 0, w * 0.30, h * 0.28);
    ctx.strokeStyle = mix('#7A2A20', INK, 0.2); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(0, 0, w * 0.30, h * 0.28, 0, 0, Math.PI * 2); ctx.stroke();
    noArt(() => { ctx.save(); ctx.globalAlpha *= 0.3; ctx.fillStyle = '#FFFFFF'; ell(-w * 0.10, -h * 0.10, w * 0.08, h * 0.05); ctx.restore(); });
    ctx.fillStyle = LEAF; for (let i = 0; i < 5; i++) { const an = -Math.PI / 2 + i * 1.25; tri(0, -h * 0.18, Math.cos(an) * w * 0.15, -h * 0.18 + Math.sin(an) * h * 0.06, Math.cos(an + 0.35) * w * 0.13, -h * 0.18 + Math.sin(an + 0.35) * h * 0.05); }
    ctx.strokeStyle = LEAF2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -h * 0.26); ctx.lineTo(0, -h * 0.34); ctx.stroke();
    if (wilt) { ctx.save(); ctx.globalAlpha *= 0.55 * wilt; ctx.fillStyle = '#6B4A2A'; ell(w * 0.10, h * 0.08, w * 0.07, h * 0.05); ctx.restore(); }
    ctx.restore();
  }

  function cucumber(x, y, w, h, o = {}) {
    const wilt = o.wilt || 0;
    ctx.save(); ctx.translate(x, y); ctx.rotate((o.rot || 0) - wilt * 0.15);
    ctx.beginPath(); ctx.moveTo(0, -h * 0.38);
    ctx.bezierCurveTo(w * 0.16, -h * 0.30, w * 0.16, h * 0.26, 0, h * 0.38);
    ctx.bezierCurveTo(-w * 0.16, h * 0.26, -w * 0.16, -h * 0.30, 0, -h * 0.38); ctx.closePath();
    ctx.fillStyle = mix(CUC, '#8A7A45', 0.35 * wilt); ctx.fill(); ctx.strokeStyle = mix('#365C2C', INK, 0.2); ctx.lineWidth = 3; ctx.stroke();
    noArt(() => { ctx.globalAlpha *= 0.55; for (let i = 0; i < 8; i++) { const yy = -h * 0.28 + i * h * 0.08, xx = (i % 2 ? 1 : -1) * w * 0.05; ctx.fillStyle = '#D7E3B0'; ell(xx, yy, 2.5, 3.5); } });
    ctx.strokeStyle = LEAF2; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -h * 0.38); ctx.lineTo(0, -h * 0.46); ctx.stroke();
    ctx.restore();
  }

  // ---------- 叶肉细胞：细胞壁、液泡、淀粉粒、糖 ----------
  const CELL = { x: 95, y: 285, w: 720, h: 585 };
  const VAC = { x: 235, y: 390, w: 520, h: 390 };
  const starchAt = [[178, 472], [196, 542], [180, 606], [300, 818], [520, 822], [706, 806], [350, 332], [610, 332], [770, 470]];
  const sugarTargets = [];
  for (let i = 0; i < 24; i++) {
    const col = i % 4, row = Math.floor(i / 4);
    sugarTargets.push([300 + col * 138 + (h1(i * 11 + 5) - 0.5) * 44, 442 + row * 54 + (h1(i * 11 + 6) - 0.5) * 28]);
  }
  const SUGAR_COL = [HOT, BLU, GOLD];

  function drawCell(S) {
    // 细胞壁
    ctx.fillStyle = mix(COL.bg, LEAF, 0.09); rr(CELL, 110); ctx.fill();
    ctx.strokeStyle = mix(LEAF2, INK, 0.25); ctx.lineWidth = 12; rr(CELL, 110); ctx.stroke();
    ctx.strokeStyle = mix(INK, LEAF, 0.4); ctx.lineWidth = 4; rr({ x: CELL.x + 17, y: CELL.y + 17, w: CELL.w - 34, h: CELL.h - 34 }, 98); ctx.stroke();
    // 液泡
    ctx.fillStyle = mix(COL.bg, BLU, 0.11); rr(VAC, 130); ctx.fill();
    ctx.strokeStyle = mix(BLU, INK, 0.3); ctx.lineWidth = 4; rr(VAC, 130); ctx.stroke();
    // 细胞核
    ctx.fillStyle = mix(PANEL, '#6B4E8A', 0.12); ell(208, 733, 44, 44);
    ctx.strokeStyle = mix('#6B4E8A', INK, 0.25); ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(208, 733, 44, 44, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = mix('#6B4E8A', INK, 0.1); ell(218, 742, 12, 12);
    // 叶绿体
    [[186, 382, -0.2], [748, 372, 0.3], [788, 646, 0.1], [198, 562, -0.5], [446, 322, 0.2]].forEach(([x, y, r]) => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.fillStyle = mix(GRN, LEAF, 0.5); ell(0, 0, 35, 18);
      ctx.strokeStyle = LEAF2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(0, 0, 35, 18, 0, 0, Math.PI * 2); ctx.stroke();
      noArt(() => { ctx.strokeStyle = mix(LEAF2, RIB, 0.3); ctx.lineWidth = 1.8; for (let i = -1; i <= 1; i++) { ctx.beginPath(); ctx.moveTo(-24, i * 6); ctx.lineTo(24, i * 6); ctx.stroke(); } });
      ctx.restore();
    });

    // 淀粉粒：随糖出现而缩小
    const shrink = E.io(S.B(1, 1.2));
    starchAt.forEach(([x, y], i) => {
      const a = 1 - 0.72 * shrink;
      ctx.save(); ctx.globalAlpha *= a;
      ctx.fillStyle = STARCH; ell(x, y, 34 - 10 * shrink, 27 - 8 * shrink);
      ctx.strokeStyle = STARCH2; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(x, y, 34 - 10 * shrink, 27 - 8 * shrink, 0, 0, Math.PI * 2); ctx.stroke();
      noArt(() => { ctx.strokeStyle = mix(STARCH2, '#FFFFFF', 0.25); ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(x, y, 16, 0, Math.PI * 1.5); ctx.stroke(); });
      ctx.restore();
      if (shrink > 0.05 && i < 4) noArt(() => { ctx.strokeStyle = STARCH2; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x - 20, y + 8); ctx.lineTo(x - 4, y - 2); ctx.lineTo(x + 8, y + 8); ctx.lineTo(x + 20, y - 5); ctx.stroke(); });
    });

    // 糖分子：从淀粉粒附近冒出来，飘进液泡
    for (let i = 0; i < sugarTargets.length; i++) {
      const src = starchAt[i % starchAt.length], dst = sugarTargets[i];
      const delay = (i % 8) * 0.10 + Math.floor(i / 8) * 0.06;
      const q = E.io(S.p(S.beat(1) + 0.55 + delay, 0.75));
      if (q <= 0.01) continue;
      const x = lerp(src[0] + (h1(i + 20) - 0.5) * 30, dst[0], q);
      const y = lerp(src[1] + (h1(i + 40) - 0.5) * 24, dst[1], q);
      const r = 10 + h1(i + 60) * 4;
      ctx.save(); ctx.globalAlpha *= clamp(q * 1.2);
      ctx.fillStyle = SUGAR_COL[i % 3]; ell(x, y, r, r);
      ctx.strokeStyle = mix(SUGAR_COL[i % 3], INK, 0.35); ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y, r, r, 0, 0, Math.PI * 2); ctx.stroke();
      noArt(() => { ctx.save(); ctx.globalAlpha *= 0.5; ctx.fillStyle = '#FFFFFF'; ell(x - r * 0.3, y - r * 0.35, r * 0.28, r * 0.2); ctx.restore(); });
      ctx.restore();
    }

    // 低温：先在细胞外结冰
    const iceP = E.out(S.B(3, 1.0));
    if (iceP > 0.01) {
      const spots = [[195, 268], [318, 262], [448, 266], [585, 262], [722, 270], [824, 372], [830, 512], [826, 648]];
      spots.forEach(([x, y], i) => {
        const k = iceP * (0.55 + 0.45 * h1(i + 90)), r = 20 * k;
        noArt(() => {
          ctx.save(); ctx.globalAlpha *= 0.8;
          for (let a = 0; a < 3; a++) { const an = a * Math.PI / 3; line(x - Math.cos(an) * r * 1.6, y - Math.sin(an) * r * 1.6, x + Math.cos(an) * r * 1.6, y + Math.sin(an) * r * 1.6, ICE, 3.5, 0.9); }
          ctx.fillStyle = '#FFFFFF'; ell(x, y, 4, 4); ctx.restore();
        });
      });
      // 膜边聚糖 + 一条亮边
      const mem = E.out(S.W(3, '扛冻', 0.5));
      if (mem > 0.01) {
        noArt(() => {
          ctx.save(); ctx.globalAlpha *= mem;
          ctx.setLineDash([16, 10]); ctx.strokeStyle = mix(HOT, INK, 0.1); ctx.lineWidth = 6; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(230, 323); ctx.lineTo(700, 323); ctx.stroke(); ctx.setLineDash([]);
          for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? HOT : GOLD; ell(250 + i * 55, 345, 8, 8); }
          ctx.restore();
        });
      }
    }

    // 淀粉标签 + 不甜
    const lab = E.out(S.W(0, '淀粉', 0.4));
    if (lab > 0.01) {
      popAt(300, 352, lab, () => {
        pill('淀粉粒', 300, 352, { size: 30, weight: 800, bg: COL.panel, border: STARCH2, color: COL.ink, align: 'center', h: 54, padX: 18 });
      });
      noArt(() => { ctx.save(); ctx.globalAlpha *= lab; line(346, 350, 374, 338, STARCH2, 3, 0.8); ctx.fillStyle = STARCH2; ell(378, 336, 5, 5); ctx.restore(); });
    }
    const notSweet = E.out(S.W(0, '不甜', 0.4));
    if (notSweet > 0.01) {
      popAt(530, 352, notSweet, () => pill('不甜', 530, 352, { size: 30, weight: 800, bg: COL.panel, border: INK, color: COL.dim, align: 'center', h: 54, padX: 18 }));
      noArt(() => { ctx.save(); ctx.globalAlpha *= notSweet; line(566, 350, 594, 340, INK, 2.5, 0.7); ctx.fillStyle = STARCH2; ell(598, 338, 5, 5); ctx.restore(); });
    }

    // 酶
    const enz = E.out(S.W(1, '酶', 0.4));
    if (enz > 0.01) {
      [[250, 500], [300, 560], [300, 780]].forEach(([x, y], i) => popAt(x, y, clamp(enz * 1.2 - i * 0.1), () => {
        noArt(() => {
          ctx.strokeStyle = mix(HOT, INK, 0.15); ctx.lineWidth = 4; ctx.lineCap = 'round';
          line(x - 18, y - 14, x + 16, y + 16, mix(HOT, INK, 0.15), 4); line(x - 18, y + 14, x + 16, y - 16, mix(HOT, INK, 0.15), 4);
          ctx.beginPath(); ctx.arc(x - 24, y - 18, 7, 0, Math.PI * 2); ctx.stroke();
          ctx.beginPath(); ctx.arc(x - 24, y + 18, 7, 0, Math.PI * 2); ctx.stroke();
        });
      }));
      popAt(390, 468, enz, () => pill('酶', 390, 468, { size: 30, weight: 800, bg: COL.panel, border: HOT, color: COL.ink, align: 'center', h: 50, padX: 16 }));
    }

    // 冰点低一点 / 更扛冻
    const memLab = E.out(S.W(3, '扛冻', 0.4));
    if (memLab > 0.01) popAt(704, 900, memLab, () => pill('更扛冻', 704, 900, { size: 28, weight: 800, bg: COL.panel, border: HOT, color: COL.ink, align: 'center', h: 48, padX: 16 }));
    const freezeLab = E.out(S.B(3, 0.6));
    if (freezeLab > 0.01) popAt(500, 252, freezeLab, () => pill('细胞外先结冰', 500, 252, { size: 26, weight: 800, bg: COL.panel, border: BLU, color: COL.ink, align: 'center', h: 46, padX: 14 }));

    // 温度计
    const ty0 = 350, ty1 = 735, tx = 884;
    const temp = 12 - 10 * E.io(S.B(1, 1.0)) - 4 * E.io(S.B(3, 1.0));
    txt('气温', tx + 20, 306, { size: 28, color: COL.dim, align: 'center' });
    ctx.fillStyle = COL.panel; fillR({ x: tx, y: ty0 - 10, w: 40, h: ty1 - ty0 + 10 }, COL.panel, 20, 1);
    strokeR({ x: tx, y: ty0 - 10, w: 40, h: ty1 - ty0 + 10 }, mix(INK, BLU, 0.2), 3, 20, 0.8);
    const ly = lerp(ty0, ty1 - 40, (12 - temp) / 16);
    ctx.fillStyle = mix(HOT, '#8A2A20', 0.2); fillR({ x: tx + 8, y: ly, w: 24, h: ty1 - ly + 8 }, HOT, 12, 0.95);
    ctx.fillStyle = HOT; ell(tx + 20, ty1 + 8, 25, 25);
    [10, 0, -5].forEach(v => { const y = lerp(ty0, ty1 - 40, (12 - v) / 16); line(tx - 8, y, tx, y, INK, 2, 0.7); txt(String(v), tx - 14, y + 8, { size: 26, color: COL.dim, align: 'right' }); });
    txt('℃', tx + 42, ty1 + 42, { size: 28, color: COL.dim });

    // 底部：糖的种类 + 甜度 + 冰点
    const legA = E.out(S.B(1, 0.6));
    if (legA > 0.01) {
      ctx.save(); ctx.globalAlpha *= legA;
      [['蔗糖', HOT, '蔗糖'], ['葡萄糖', BLU, '葡萄糖'], ['果糖', GOLD, '果糖']].forEach(([s, c], i) => {
        const x = 130 + i * 290, hk = E.out(S.W(1, s, 0.35));
        ctx.fillStyle = c; ell(x, 966, 13, 13);
        txt(s, x + 24, 978, { size: 32, weight: 700, color: COL.ink });
        if (hk > 0.01) { ctx.save(); ctx.globalAlpha *= hk; line(x - 4, 1004, x + 24 + tw(s, { size: 32, weight: 700 }), 1004, c, 5, 0.9); ctx.restore(); }
      });
      ctx.restore();
    }

    const barP = 0.22 * E.io(S.B(2, 0.9)) + 0.62 * E.out(S.W(2, '甜', 0.5));
    txt('甜度', 110, 1072, { size: 32, weight: 700, color: COL.dim });
    strokeR({ x: 220, y: 1044, w: 470, h: 44 }, INK, 3, 22, 0.7);
    if (barP > 0.01) fillR({ x: 226, y: 1050, w: 458 * clamp(barP), h: 32 }, HOT, 16, 0.9);
    txt('↑', 708, 1078, { size: 40, weight: 900, color: HOT });

    const fp = E.io(S.B(3, 1.0));
    txt('细胞液冰点', 110, 1184, { size: 32, weight: 700, color: COL.dim });
    line(250, 1170, 690, 1170, INK, 3, 0.65);
    [0, 1, 2].forEach(i => { const x = 250 + i * 220; line(x, 1158, x, 1182, INK, 2, 0.6); txt(i === 0 ? '0' : '-' + i + '°', x, 1212, { size: 28, color: COL.dim, align: 'center' }); });
    if (fp > 0.01) {
      const mx = lerp(250, 390, fp);
      ctx.fillStyle = HOT; ctx.beginPath(); ctx.moveTo(mx, 1150); ctx.lineTo(mx - 12, 1132); ctx.lineTo(mx + 12, 1132); ctx.closePath(); ctx.fill();
      txt('略低', 720, 1150, { size: 24, color: HOT });
    }
  }

  // ---------- 一只从画面下方伸进来、托住白菜的手 ----------
  function holdHand(x, y, w, h, dy = 0) {
    const skin = '#F2C29B', dk = '#D99F74', sleeve = mix(BLU, INK, 0.32);
    ctx.save(); ctx.translate(x, y - dy);
    // 袖子
    ctx.fillStyle = sleeve; fillR({ x: -w * 0.22, y: h * 0.60, w: w * 0.44, h: h * 0.48 }, sleeve, 18, 1);
    // 手腕
    ctx.fillStyle = skin; rr({ x: -w * 0.15, y: h * 0.50, w: w * 0.30, h: h * 0.22 }, 20); ctx.fill();
    // 手掌
    ctx.fillStyle = skin; ell(0, h * 0.55, w * 0.27, h * 0.17);
    ctx.strokeStyle = dk; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, h * 0.55, w * 0.27, h * 0.17, 0, 0, Math.PI * 2); ctx.stroke();
    // 四根手指，从下往上扣住白菜
    const fs = [-0.27, -0.09, 0.09, 0.27];
    fs.forEach((fx, i) => {
      const len = h * (0.40 - Math.abs(i - 1.5) * 0.035), fw = w * 0.135;
      ctx.fillStyle = skin;
      rr({ x: fx * w - fw / 2, y: h * 0.14, w: fw, h: len }, fw / 2); ctx.fill();
      ctx.strokeStyle = dk; ctx.lineWidth = 2; rr({ x: fx * w - fw / 2, y: h * 0.14, w: fw, h: len }, fw / 2); ctx.stroke();
      noArt(() => { line(fx * w, h * 0.32, fx * w, h * 0.27, dk, 1.8, 0.8); line(fx * w, h * 0.44, fx * w, h * 0.40, dk, 1.8, 0.8); });
    });
    // 拇指从左侧扣过来
    ctx.save(); ctx.translate(-w * 0.36, h * 0.38); ctx.rotate(-0.95);
    ctx.fillStyle = skin; rr({ x: -w * 0.075, y: -h * 0.02, w: w * 0.15, h: h * 0.28 }, w * 0.075); ctx.fill();
    ctx.strokeStyle = dk; ctx.lineWidth = 2; rr({ x: -w * 0.075, y: -h * 0.02, w: w * 0.15, h: h * 0.28 }, w * 0.075); ctx.stroke();
    ctx.restore();
    ctx.restore();
  }

  // ---------- 开场：霜降清早的菜市场 ----------
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const lift = close ? 1 : E.io(clamp((u - 0.25) / 2.0));
    const fall = close ? 1 : clamp((u - 0.55) / 2.2);
    const settle = close ? E.io(clamp(u / 2.4)) : 0;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();

    // 天光、远处摊子
    ctx.fillStyle = FROST; fillR({ x: 0, y: 0, w: W, h: 900 }, FROST, 0, 0.28);
    ctx.save(); ctx.globalAlpha *= 0.20; ctx.fillStyle = GOLD; ell(868, 290, 95, 95); ctx.restore();
    ctx.save(); ctx.globalAlpha *= 0.18;
    for (const [x, w, c] of [[80, 240, '#B45B4A'], [330, 190, '#6E8F5E'], [780, 230, '#B8862B']]) {
      fillR({ x, y: 560, w, h: 120 }, c, 6, 0.55);
      tri(x, 560, x + w, 560, x + w / 2, 520);
    }
    ctx.restore();
    line(0, 680, W, 680, mix(INK, DIM, 0.5), 2, 0.18);

    // 木桌
    fillR({ x: 0, y: 900, w: W, h: 440 }, mix(COL.bg, WOOD, 0.34), 0, 1);
    line(0, 900, W, 900, mix(WOOD, INK, 0.4), 4, 0.5);
    for (let i = 1; i < 4; i++) line(0, 900 + i * 110, W, 900 + i * 110, mix(WOOD, INK, 0.35), 2, 0.22);

    // 吊灯
    noArt(() => {
      line(824, 236, 824, 330, INK, 3, 0.5);
      ctx.fillStyle = mix(INK, WOOD, 0.2); tri(770, 380, 878, 380, 824, 318);
      ctx.fillStyle = '#F2D49B'; ell(824, 390, 15, 18);
    });

    // 筐和萝卜
    ctx.save(); ctx.translate(196, 1218);
    ctx.fillStyle = mix(WOOD, INK, 0.14); rr({ x: -95, y: -70, w: 190, h: 130 }, 16); ctx.fill();
    ctx.strokeStyle = mix(WOOD, INK, 0.45); ctx.lineWidth = 3; ctx.stroke();
    noArt(() => { ctx.strokeStyle = mix(WOOD, INK, 0.35); ctx.lineWidth = 2; for (let i = -3; i <= 3; i++) { line(i * 24, -64, i * 24, 54, mix(WOOD, INK, 0.35), 2, 0.5); } line(-88, -8, 88, -8, mix(WOOD, INK, 0.35), 2, 0.5); });
    radish(-45, -78, 90, 120, { rot: -0.15 }); radish(20, -88, 86, 120, { rot: 0.10 }); radish(65, -72, 80, 110, { rot: 0.25 });
    ctx.restore();

    // 后排白菜
    cabbage(878, 1006, 230, 270, { frost: 0.45, rot: 0.04 });
    cabbage(78, 902, 176, 214, { frost: 0.35, rot: -0.05 });

    // 主角：一棵挂霜的白菜
    const bob = Math.sin(u * 1.9) * 4 * lift;
    const cy = 790 - lift * 80 + settle * 10 + bob;
    cabbage(520, cy, 520, 570, { frost: 1, rot: -0.02 + lift * 0.035 + Math.sin(u * 2.2) * 0.012 * lift });

    // 手从画面下方伸进来，托住白菜
    holdHand(520, 1010, 330, 360, lift * 80 - settle * 10 - bob);

    // 霜渣往下掉；结尾是化在叶子上的水珠
    noArt(() => {
      if (close) {
        for (let i = 0; i < 12; i++) {
          const x = 340 + h1(i * 9 + 3) * 340, y = 640 + ((h1(i * 9 + 4) * 280 + u * 10 + i * 11) % 300);
          ctx.save(); ctx.globalAlpha *= 0.55; ctx.fillStyle = ICE; ell(x, y, 4, 7); ctx.restore();
        }
      } else if (fall > 0.01) {
        for (let i = 0; i < 22; i++) {
          const x = 330 + h1(i * 13 + 1) * 370 + fall * 30, y = 650 + h1(i * 13 + 2) * 250 + fall * 210;
          ctx.save(); ctx.globalAlpha *= (1 - fall) * 0.8; ctx.fillStyle = '#FFFFFF'; ell(x, y, 4.5, 4.5);
          line(x - 6, y, x + 6, y, ICE, 1.2, 0.9); line(x, y - 6, x, y + 6, ICE, 1.2, 0.9); ctx.restore();
        }
      }
    });

    // 冷空气里的白气
    ctx.save(); ctx.globalAlpha *= 0.10; ctx.fillStyle = '#FFFFFF';
    ell(250 + Math.sin(u * 0.8) * 18, 1180 - u * 20, 90, 34); ell(330 + Math.cos(u * 0.7) * 20, 1210 - u * 26, 70, 26);
    ctx.restore();
    ctx.restore();
  };

  // ---------- 主场景一：叶子里，淀粉变糖 ----------
  HERO.leaf = S => {
    T = S.t;
    drawCell(S);
    // 细胞液的“甜”在液泡里泛一点暖色
    const warm = E.out(S.W(2, '甜', 0.6));
    if (warm > 0.01) { ctx.save(); ctx.globalAlpha *= 0.10 * warm; ctx.fillStyle = HOT; rr(VAC, 130); ctx.fill(); ctx.restore(); }
  };

  // ---------- 主场景二：哪些菜行、霜是不是开关、冷冻行不行 ----------
  HERO.limit = S => {
    T = S.t;
    const vis = i => E.out(S.B(i, 0.45)) * (i === 4 ? 1 : 1 - E.out(S.B(i + 1, 0.35)));

    // 背景：一张摊开的纸，像市场里的记录
    ctx.save(); ctx.globalAlpha *= 0.5; strokeR({ x: 82, y: 258, w: 916, h: 1040 }, mix(INK, DIM, 0.5), 2.5, 8, 0.35); ctx.restore();

    // 0：耐寒菜，低温下攒糖
    fade(vis(0), () => {
      txt('耐寒菜', 112, 344, { size: 64, weight: 900, color: INK });
      txt('低温下会攒糖', 112, 400, { size: 32, color: mix(INK, COL.dim, 0.45) });
      pill('5℃', 892, 336, { size: 34, weight: 900, bg: COL.panel, border: BLU, color: COL.ink, align: 'center', h: 62, padX: 22 });
      line(110, 852, 970, 852, mix(INK, DIM, 0.4), 3, 0.6);
      cabbage(240, 668, 250, 330, { frost: 0.45 });
      spinach(500, 678, 235, 310);
      radish(760, 682, 210, 300);
      txt('白菜', 240, 902, { size: 30, color: mix(INK, COL.dim, 0.45), align: 'center' });
      txt('菠菜', 500, 902, { size: 30, color: mix(INK, COL.dim, 0.45), align: 'center' });
      txt('萝卜', 760, 902, { size: 30, color: mix(INK, COL.dim, 0.45), align: 'center' });
      // 糖往上冒
      for (let i = 0; i < 18; i++) {
        const base = [240, 500, 760][i % 3], q = E.out(clamp((S.u - 0.4 - (i % 6) * 0.12) / 1.2));
        if (q <= 0.01) continue;
        ctx.save(); ctx.globalAlpha *= q * 0.9; ctx.fillStyle = [HOT, BLU, GOLD][i % 3];
        ell(base + (h1(i + 7) - 0.5) * 130, 540 - q * (55 + h1(i + 9) * 35), 8, 8); ctx.restore();
      }
      arrow(906, 720, 906, 520, HOT, 6, 0.9, 16);
      txt('糖', 906, 490, { size: 32, weight: 800, color: HOT, align: 'center' });
      // 底部：细胞液里的糖，越来越多的点
      ctx.save(); ctx.globalAlpha *= 0.9;
      fillR({ x: 100, y: 962, w: 880, h: 292 }, mix(PANEL, COL.bg, 0.25), 14, 0.75);
      strokeR({ x: 100, y: 962, w: 880, h: 292 }, mix(INK, DIM, 0.5), 2, 14, 0.4);
      txt('细胞液里的糖', 140, 1022, { size: 34, weight: 800, color: INK });
      strokeR({ x: 140, y: 1064, w: 800, h: 84 }, INK, 3, 42, 0.6);
      const gp = E.io(S.B(0, 1.0));
      for (let i = 0; i < 20; i++) {
        const on = i < Math.round(20 * (0.25 + 0.6 * gp));
        ctx.save(); ctx.globalAlpha *= on ? 0.95 : 0.12; ctx.fillStyle = [HOT, BLU, GOLD][i % 3];
        ell(174 + i * 38, 1106 + (i % 2 ? -8 : 8), 10, 10); ctx.restore();
      }
      txt('低温下变多', 140, 1206, { size: 30, color: COL.dim });
      ctx.restore();
    });

    // 1：喜温菜，同样的低温先坏在膜上
    fade(vis(1), () => {
      txt('喜温菜', 112, 344, { size: 64, weight: 900, color: INK });
      txt('同样的低温，先坏在膜上', 112, 400, { size: 30, color: mix(INK, COL.dim, 0.45) });
      pill('5℃', 892, 336, { size: 34, weight: 900, bg: COL.panel, border: BLU, color: COL.ink, align: 'center', h: 62, padX: 22 });
      line(110, 852, 970, 852, mix(INK, DIM, 0.4), 3, 0.6);
      eggplant(240, 664, 240, 330, { wilt: 1, rot: -0.05 });
      tomato(500, 682, 230, 300, { wilt: 1 });
      cucumber(760, 676, 190, 320, { wilt: 1, rot: 0.08 });
      txt('茄子', 240, 902, { size: 28, color: COL.dim, align: 'center' });
      txt('番茄', 500, 902, { size: 28, color: COL.dim, align: 'center' });
      txt('黄瓜', 760, 902, { size: 28, color: COL.dim, align: 'center' });
      // 水珠
      noArt(() => { for (let i = 0; i < 12; i++) { const x = [240, 500, 760][i % 3] + (h1(i + 30) - 0.5) * 120, y = 820 + h1(i + 31) * 26; ctx.save(); ctx.globalAlpha *= 0.8; ctx.fillStyle = BLU; ell(x, y, 6, 10); ctx.restore(); } });
      // 底部：一个大细胞，膜破了
      ctx.save(); ctx.translate(120, 960);
      fillR({ x: 0, y: 0, w: 840, h: 272 }, mix(PANEL, COL.bg, 0.25), 14, 0.8);
      strokeR({ x: 0, y: 0, w: 840, h: 272 }, mix(INK, DIM, 0.5), 2, 14, 0.4);
      fillR({ x: 60, y: 40, w: 560, h: 192 }, mix(COL.bg, LEAF, 0.13), 80, 1);
      // 细胞核、叶绿体
      ctx.fillStyle = mix(PANEL, '#6B4E8A', 0.12); ell(170, 170, 28, 28);
      ctx.strokeStyle = mix('#6B4E8A', INK, 0.25); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.ellipse(170, 170, 28, 28, 0, 0, Math.PI * 2); ctx.stroke();
      [[400, 80], [500, 180], [260, 80]].forEach(([x, y]) => { ctx.fillStyle = mix(GRN, LEAF, 0.45); ell(x, y, 24, 12); });
      // 膜：右边缘留一个锯齿缺口
      ctx.strokeStyle = mix(LEAF2, INK, 0.2); ctx.lineWidth = 9; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(100, 40); ctx.lineTo(560, 40);
      ctx.quadraticCurveTo(620, 40, 620, 86); ctx.lineTo(620, 106);
      ctx.lineTo(604, 118); ctx.lineTo(622, 132); ctx.lineTo(606, 146); ctx.lineTo(620, 158);
      ctx.lineTo(620, 186); ctx.quadraticCurveTo(620, 232, 560, 232); ctx.lineTo(100, 232);
      ctx.quadraticCurveTo(60, 232, 60, 186); ctx.lineTo(60, 86); ctx.quadraticCurveTo(60, 40, 100, 40);
      ctx.stroke();
      // 漏出来的水
      noArt(() => { ctx.fillStyle = BLU; for (let i = 0; i < 7; i++) { ell(636 + i * 9, 72 + i * 10, 5, 8); } });
      ctx.restore();
      txt('膜先坏', 770, 1042, { size: 36, weight: 900, color: HOT });
      txt('出水、发蔫', 770, 1160, { size: 32, weight: 800, color: INK });
    });

    // 2：实验室：5℃、没有霜、14 天、糖 14–20 倍
    fade(vis(2), () => {
      txt('实验室', 112, 344, { size: 64, weight: 900, color: INK });
      txt('没有霜，也能发生', 112, 400, { size: 30, color: COL.dim });
      // 培养箱
      ctx.save(); ctx.translate(110, 430);
      ctx.fillStyle = mix(COL.bg, FROST, 0.20); rr({ x: 0, y: 0, w: 570, h: 470 }, 26); ctx.fill();
      ctx.strokeStyle = mix(BLU, INK, 0.35); ctx.lineWidth = 4; rr({ x: 0, y: 0, w: 570, h: 470 }, 26); ctx.stroke();
      spinach(150, 360, 200, 240); spinach(330, 370, 190, 230); spinach(480, 390, 150, 200);
      // 没有霜的标志
      noArt(() => {
        const x = 470, y = 96;
        for (let a = 0; a < 3; a++) { const an = a * Math.PI / 3; line(x - Math.cos(an) * 22, y - Math.sin(an) * 22, x + Math.cos(an) * 22, y + Math.sin(an) * 22, BLU, 4, 0.9); }
        line(x - 27, y + 27, x + 27, y - 27, HOT, 7, 1);
      });
      txt('没有霜', 470, 162, { size: 30, weight: 800, color: INK });
      ctx.restore();
      pill('5℃', 160, 850, { size: 30, weight: 900, bg: COL.panel, border: BLU, color: COL.ink, align: 'center', h: 52, padX: 16 });
      // 14 天卡片
      ctx.save(); ctx.translate(724, 342); ctx.rotate(0.03);
      fillR({ x: 0, y: 0, w: 246, h: 158 }, PANEL, 8, 1); strokeR({ x: 0, y: 0, w: 246, h: 158 }, INK, 3, 8, 0.8);
      txt('14', 22, 88, { size: 64, weight: 900, color: HOT });
      txt('天', 124, 88, { size: 36, weight: 800, color: INK });
      txt('5℃ 恒温', 22, 130, { size: 28, color: COL.dim });
      ctx.restore();
      // 底部：糖的柱状对比
      ctx.save(); ctx.globalAlpha *= 0.92;
      fillR({ x: 100, y: 950, w: 880, h: 300 }, mix(PANEL, COL.bg, 0.25), 14, 0.75);
      strokeR({ x: 100, y: 950, w: 880, h: 300 }, mix(INK, DIM, 0.5), 2, 14, 0.4);
      txt('糖', 140, 1010, { size: 30, weight: 800, color: COL.dim });
      line(170, 1190, 950, 1190, INK, 3, 0.7);
      fillR({ x: 270, y: 1138, w: 110, h: 52 }, DIM, 2, 0.65);
      fillR({ x: 620, y: 1010, w: 120, h: 180 }, HOT, 2, 0.9);
      txt('14–20×', 680, 986, { size: 38, weight: 900, color: HOT, align: 'center' });
      txt('开始时', 325, 1226, { size: 28, color: COL.dim, align: 'center' });
      txt('两周后', 680, 1226, { size: 28, color: COL.dim, align: 'center' });
      ctx.restore();
    });

    // 3：冻过了头，耐寒菜也会冻伤
    fade(vis(3), () => {
      txt('冻过了头', 112, 344, { size: 56, weight: 900, color: INK });
      txt('耐寒也不是无敌', 112, 400, { size: 30, color: COL.dim });
      singleLeaf(520, 620, 620, 620, { freeze: 1, droop: 0.7, frost: true, rot: -0.06 });
      // 底部：冰进到细胞里
      ctx.save(); ctx.translate(120, 968);
      fillR({ x: 0, y: 0, w: 480, h: 260 }, mix(PANEL, COL.bg, 0.25), 14, 0.8);
      strokeR({ x: 0, y: 0, w: 480, h: 260 }, mix(INK, DIM, 0.5), 2, 14, 0.4);
      fillR({ x: 34, y: 34, w: 412, h: 192 }, mix(COL.bg, LEAF, 0.12), 70, 1);
      ctx.strokeStyle = mix(LEAF2, INK, 0.2); ctx.lineWidth = 8; rr({ x: 34, y: 34, w: 412, h: 192 }, 70); ctx.stroke();
      noArt(() => {
        const pts = [[150, 110], [240, 80], [300, 150], [200, 170], [340, 90]];
        pts.forEach(([x, y], i) => {
          ctx.save(); ctx.fillStyle = mix(ICE, '#FFFFFF', 0.25); ctx.strokeStyle = BLU; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x, y - 24); ctx.lineTo(x + 17, y + 14); ctx.lineTo(x - 15, y + 10); ctx.closePath(); ctx.fill(); ctx.stroke();
          ctx.restore();
        });
        ctx.strokeStyle = mix(INK, BLU, 0.3); ctx.lineWidth = 3; line(70, 190, 130, 150, mix(INK, BLU, 0.3), 3, 0.8); line(130, 150, 118, 110, mix(INK, BLU, 0.3), 3, 0.8);
      });
      ctx.restore();
      txt('细胞里也结冰', 650, 1052, { size: 34, weight: 800, color: INK });
      txt('冻伤', 650, 1130, { size: 44, weight: 900, color: HOT });
    });

    // 4：冷冻室不等于霜打
    fade(vis(4), () => {
      txt('冷冻室', 112, 344, { size: 60, weight: 900, color: INK });
      txt('不等于霜打', 112, 400, { size: 30, color: COL.dim });
      ctx.save(); ctx.translate(160, 440);
      ctx.fillStyle = mix(COL.bg, FROST, 0.28); rr({ x: 0, y: 0, w: 760, h: 520 }, 18); ctx.fill();
      ctx.strokeStyle = mix(BLU, INK, 0.35); ctx.lineWidth = 5; rr({ x: 0, y: 0, w: 760, h: 520 }, 18); ctx.stroke();
      noArt(() => { for (let i = 0; i < 8; i++) { const x = 24 + i * 92, y = 18; line(x, y, x + 28, y + 28, ICE, 3, 0.7); line(x + 28, y, x, y + 28, ICE, 3, 0.7); } line(680, 260, 704, 260, INK, 5, 0.7); });
      // 冰里的白菜
      ctx.save(); ctx.globalAlpha *= 0.35; ctx.fillStyle = ICE; rr({ x: 190, y: 110, w: 380, h: 360 }, 30); ctx.fill(); ctx.restore();
      cabbage(380, 300, 300, 340, { frost: 0.2, freeze: 1 });
      noArt(() => { ctx.strokeStyle = HOT; ctx.lineWidth = 14; line(120, 130, 640, 490, HOT, 14, 0.95); line(120, 490, 640, 130, HOT, 14, 0.95); });
      ctx.restore();
      txt('冷冻 ≠ 霜打', 540, 1084, { size: 54, weight: 900, color: INK, align: 'center' });
      txt('细胞冻坏，不会变甜', 540, 1166, { size: 32, color: COL.dim, align: 'center' });
    });
  };

  // ---------- 封面：霜打的整棵白菜，叶上挂着霜，边上化出水珠 ----------
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#1B5A70', '#061A24', { x: cx, y: cy, rays: 0 });
    // 背景的霜花
    noArt(() => {
      for (let i = 0; i < 9; i++) {
        const x = cx + (h1(i * 17 + 1) - 0.5) * b.w * 1.2, y = cy + (h1(i * 17 + 2) - 0.5) * b.h * 1.2, r = 12 + h1(i * 17 + 3) * 26;
        ctx.save(); ctx.globalAlpha *= 0.20;
        for (let a = 0; a < 3; a++) { const an = a * Math.PI / 3; line(x - Math.cos(an) * r, y - Math.sin(an) * r, x + Math.cos(an) * r, y + Math.sin(an) * r, '#FFFFFF', 2, 0.9); }
        ctx.restore();
      }
    });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    if (S.layout) ctx.scale(0.96, 0.96);
    cabbage(0, -46, 800, 840, { frost: 1, rot: -0.02, noShadow: 1 });
    // 封面：几颗看得见的霜花
    noArt(() => {
      for (let i = 0; i < 7; i++) {
        const x = -250 + h1(i * 19 + 51) * 500, y = -210 + h1(i * 19 + 52) * 360, r = 12 + h1(i * 19 + 53) * 10;
        ctx.save(); ctx.globalAlpha *= 0.85;
        for (let a = 0; a < 3; a++) { const an = a * Math.PI / 3; line(x - Math.cos(an) * r, y - Math.sin(an) * r, x + Math.cos(an) * r, y + Math.sin(an) * r, '#FFFFFF', 2.4, 0.95); }
        ctx.fillStyle = '#FFFFFF'; ell(x, y, r * 0.28, r * 0.28); ctx.restore();
      }
    });
    // 叶片上化开的水珠
    noArt(() => {
      for (let i = 0; i < 8; i++) {
        const x = -250 + h1(i * 7 + 21) * 500, y = -80 + h1(i * 7 + 22) * 300;
        ctx.save(); ctx.globalAlpha *= 0.65; ctx.fillStyle = '#DFF4FA'; ell(x, y, 5, 8); ctx.strokeStyle = ICE; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(x, y, 5, 8, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
    });
    ctx.restore();
  };
})();
