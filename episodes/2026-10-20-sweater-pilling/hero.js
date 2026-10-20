'use strict';
// 毛衣为什么会起球 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 kraft（牛皮纸）+ 画风 pen（钢笔 + 马克笔）。
// 结构：rewind。先把“便宜货才起球”当真演一遍，喊停、倒回去，看同一件贵毛衣的纤维。
// 角色：一根被磨出来的纤维头，想抓住旁边的同伴抱成一团（探头 → 伸手 → 抱紧 → 得意）。
// 比方：毛衣的线像一小捆没扎紧的短头发，越搓越往外冒。反转：越贵越软的那件，反而更爱起球。
// 主场景 1 fiber：实拍毛衣 → 布面起球 → 放大到一根线 → 带子摩擦、纤维翘起 → 缠成球 → 根还扎着
// 主场景 2 why：羊毛 / 羊绒 / 腈纶混纺三块布同时起球，下面三根因素条；球磨不断的越积越多；价签被划掉
// 主场景 3 care：翻过来洗、少烘干；去球器剪，不要用手揪
(() => {
  const CX = W / 2;
  const WOOL = '#F3E4C6', WOOL_DK = '#C08B4A', WOOL_IN = '#DFC79E', WOOL_LT = '#FFFBF0', YARN = '#EACA97', YARN_DK = '#A97430',
    FUZZ = '#C58C42', PILLC = '#D9A45C', PILLD = '#54320D', STRAP = '#3E4C5C', SKIN = '#F7D2B0', SKIN_D = '#D9A87F',
    ROOM = '#3B2C24', SOFA = '#6F4B38', LAMP = '#FFC46B', DARK = '#2A1D11', NIGHT = '#1E2A3E';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  const pop = k => clamp(E.back(clamp(k)), 0, 1.15);
  const popAt = (x, y, k, fn) => { if (k <= 0.02) return; ctx.save(); ctx.translate(x, y); const s = pop(k); ctx.scale(s, s); ctx.globalAlpha *= clamp(k * 2.5); fn(); ctx.restore(); };
  const at = (x, y, rot, s, fn) => { ctx.save(); ctx.translate(x, y); ctx.rotate(rot || 0); ctx.scale(s || 1, s || 1); fn(); ctx.restore(); };
  const tag = (s, x, y, bg, a = 1, size = 38, fg) => { if (a <= 0.02) return; pill(s, x, y, { size, weight: 800, bg, color: fg || (bg === COL.panel ? COL.ink : (bg ? COL.on : COL.ink)), align: 'center', h: size * 1.8, padX: size * 0.55, alpha: clamp(a) }); };
  const popTag = (s, x, y, bg, k, size = 38, fg) => popAt(x, y, k, () => pill(s, 0, 0, { size, weight: 800, bg, color: fg || (bg === COL.panel ? COL.ink : (bg ? COL.on : COL.ink)), align: 'center', h: size * 1.8, padX: size * 0.55 }));

  // ---------- 一个毛球：一圈翘出来的绒 + 一颗结实的小球 ----------
  const fuzz = (x, y, r, k = 1, seed = 0) => {
    if (k <= 0.02) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
    noArt(() => {
      ctx.strokeStyle = PILLD; ctx.lineWidth = Math.max(3, r * 0.10); ctx.lineCap = 'round';
      for (let i = 0; i < 12; i++) {
        const a = i / 12 * 6.283 + seed, l = r * (1.0 + 0.3 * h1(i * 7 + seed * 13));
        ctx.beginPath(); ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
        ctx.quadraticCurveTo(Math.cos(a + 0.2) * l, Math.sin(a + 0.2) * l, Math.cos(a + 0.5) * l * 0.92, Math.sin(a + 0.5) * l * 0.92);
        ctx.stroke();
      }
    });
    ctx.fillStyle = PILLC; ell(0, 0, r, r * 0.96);
    noArt(() => { ctx.strokeStyle = PILLD; ctx.lineWidth = Math.max(3, r * 0.10); ctx.beginPath(); ctx.arc(0, 0, r * 0.8, 0.7, 2.6); ctx.stroke(); });
    ctx.restore();
  };

  // ---------- 一块针织布：一列列 V 形的线圈 ----------
  const knit = (cx, cy, w, h, o = {}) => {
    const cols = o.cols || 8, rows = o.rows || 5, rad = o.rad ?? 18;
    ctx.save();
    fillR({ x: cx - w / 2, y: cy - h / 2, w, h }, o.color || WOOL, rad);
    ctx.save(); ctx.beginPath(); rr({ x: cx - w / 2, y: cy - h / 2, w, h }, rad); ctx.clip();
    ctx.strokeStyle = o.line || WOOL_DK; ctx.lineWidth = o.lw || Math.max(5, w / 150); ctx.lineCap = 'round'; ctx.globalAlpha *= o.ink ?? 0.8;
    const dx = w / cols, dy = h / rows;
    for (let r0 = 0; r0 < rows; r0++) for (let c = 0; c < cols; c++) {
      const x = cx - w / 2 + dx * (c + 0.5), y = cy - h / 2 + dy * (r0 + 0.5);
      ctx.beginPath(); ctx.moveTo(x - dx * 0.3, y - dy * 0.26); ctx.quadraticCurveTo(x - dx * 0.16, y + dy * 0.12, x, y + dy * 0.26); ctx.quadraticCurveTo(x + dx * 0.16, y + dy * 0.12, x + dx * 0.3, y - dy * 0.26); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - dx * 0.3, y - dy * 0.26); ctx.lineTo(x - dx * 0.37, y + dy * 0.33); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + dx * 0.3, y - dy * 0.26); ctx.lineTo(x + dx * 0.37, y + dy * 0.33); ctx.stroke();
    }
    ctx.restore(); ctx.restore();
  };

  // ---------- 纤维头：从布里翘起来的一根，有脸 ----------
  const fiberHead = (x, y, r, mood, o = {}) => {
    noArt(() => {
      ctx.strokeStyle = o.color || FUZZ; ctx.lineWidth = r * 0.30; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y + r * 0.5);
      ctx.quadraticCurveTo(x + r * 1.2, y + r * 1.4, x + r * 0.5, y + r * 2.5);
      ctx.stroke();
    });
    ctx.fillStyle = o.color || PILLC; ell(x, y, r, r * 0.95);
    face(x, y, r * 0.66, mood, { look: o.look, ink: DARK, seed: 4, talk: o.talk, alpha: o.alpha });
  };

  // ======================================================================
  // 主场景 1：fiber —— 倒回去，看贵的那件
  // ======================================================================
  HERO.fiber = S => {
    const b = i => E.out(S.B(i, 0.5));
    const CXc = 540, CYc = 600, R = 320;

    // ---- 0：实拍毛衣 + 倒回 ----
    const a0 = 1 - b(1);
    fade(a0, () => {
      const r = { x: 110, y: 330, w: 860, h: 500 };
      card({ x: r.x - 18, y: r.y - 18, w: r.w + 36, h: r.h + 36 }, { bg: COL.panel, rad: 16 });
      img('sweaters', r, { fit: 'cover', rad: 10 });
      credit('sweaters', r.x + r.w, r.y + r.h + 2, { size: 20 });
      const k = E.out(prog(S.u, 0.05, 0.45));
      ctx.save(); ctx.globalAlpha *= k; ctx.fillStyle = COL.hot;
      for (let i = 0; i < 3; i++) {
        const x = 250 + i * 40 - (1 - k) * 34;
        tri(x, 268, x + 34, 240, x + 34, 296);
      }
      ctx.restore();
      tag('倒回去', 470, 268, COL.hot, k, 40, COL.on);
      popTag('贵的那件', 540, 910, COL.panel, b(0), 44);
    });

    // ---- 1：同一块布上，袖口和腋下先起球 ----
    const aB = b(1) * (1 - b(2));
    fade(aB, () => {
      knit(540, 590, 900, 560, { cols: 9, rows: 5 });
      [[250, 470], [820, 690], [640, 430]].forEach((p, i) => {
        const k = E.back(clamp((S.u - 0.25 - i * 0.14) / 0.45));
        fuzz(p[0], p[1], 44, k, i * 1.7);
      });
      popTag('袖口', 250, 370, COL.hot, b(1), 38, COL.on);
      popTag('腋下', 820, 800, COL.hot, b(1), 38, COL.on);
    });

    // ---- 2 以后：放大镜里的一根线 ----
    const aC = b(2);
    if (aC > 0.01) {
      fade(1, () => {
        ctx.save(); ctx.globalAlpha *= 0.5 * aC;
        fillR({ x: 70, y: 280, w: 940, h: 620 }, COL.bg, 0);
        ctx.restore();
      });
      const grow = E.out(S.B(2, 0.7));
      const Rg = R * grow;
      ctx.save();
      ctx.beginPath(); ctx.arc(CXc, CYc, Rg, 0, 7); ctx.clip();
      fillR({ x: CXc - Rg, y: CYc - Rg, w: 2 * Rg, h: 2 * Rg }, WOOL_LT, 0);
      // 放大的布纹
      ctx.save(); ctx.globalAlpha *= 0.22; knit(CXc, CYc, R * 2.4, R * 2.4, { cols: 7, rows: 7, rad: 0, lw: 7, color: WOOL_LT, line: WOOL_DK }); ctx.restore();
      const y0 = CYc + 130;
      noArt(() => {
        for (const ph of [0, Math.PI]) {
          ctx.strokeStyle = YARN; ctx.lineWidth = 74; ctx.lineCap = 'round';
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) { const t = i / 48, x = CXc - R + 2 * R * t, y = y0 + Math.sin(t * Math.PI * 6 + ph) * 44; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.stroke();
          ctx.strokeStyle = YARN_DK; ctx.lineWidth = 5;
          ctx.beginPath();
          for (let i = 0; i <= 48; i++) { const t = i / 48, x = CXc - R + 2 * R * t, y = y0 + Math.sin(t * Math.PI * 6 + ph) * 44; i ? ctx.lineTo(x, y + 26) : ctx.moveTo(x, y + 26); }
          ctx.stroke();
        }
      });

      // 摩擦：一条带子在线上来回蹭
      const rub = b(3) * (1 - b(4, 0.3));
      if (rub > 0.01) {
        const sx = CXc + Math.sin(S.u * 5.2) * 170, sy = y0 - 96;
        ctx.save(); ctx.globalAlpha *= rub;
        noArt(() => {
          ctx.strokeStyle = COL.dim; ctx.lineWidth = 6; ctx.lineCap = 'round';
          for (let i = 0; i < 3; i++) { const x = sx - 250 - i * 26; ctx.beginPath(); ctx.moveTo(x, sy - 20 + i * 22); ctx.lineTo(x - 44, sy - 20 + i * 22); ctx.stroke(); }
        });
        fillR({ x: sx - 210, y: sy - 34, w: 420, h: 68 }, STRAP, 22);
        noArt(() => { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(sx - 170, sy - 16); ctx.lineTo(sx + 160, sy - 16); ctx.stroke(); });
        ctx.restore();
      }

      // 纤维被拽出来，翘成一层绒毛
      noArt(() => {
        const rise = b(3);
        ctx.strokeStyle = FUZZ; ctx.lineWidth = 10; ctx.lineCap = 'round';
        for (let i = 0; i < 11; i++) {
          const t = (i + 0.5) / 11, x = CXc - R * 0.82 + R * 1.64 * t;
          const len = (56 + 78 * h1(i * 3.1)) * clamp((rise - i * 0.035) * 2.4);
          if (len < 5) continue;
          const bend = (h1(i * 9.7) - 0.5) * 80;
          ctx.beginPath(); ctx.moveTo(x, y0 - 20);
          ctx.quadraticCurveTo(x + bend * 0.4, y0 - 20 - len * 0.6, x + bend, y0 - 20 - len);
          ctx.stroke();
        }
      });

      // 缠成球：几根线收向中间
      const ballK = E.out(S.B(4, 0.7));
      const bx = CXc + 96, by = y0 - 196;
      if (ballK > 0.02) {
        noArt(() => {
          ctx.strokeStyle = FUZZ; ctx.lineWidth = 8; ctx.lineCap = 'round';
          for (let i = 0; i < 7; i++) {
            const t = (i + 0.5) / 7, x0 = CXc - R * 0.7 + R * 1.4 * t;
            const k = clamp((ballK - i * 0.06) * 2.2); if (k <= 0.02) continue;
            const x1 = lerp(x0, bx, k), y1 = lerp(y0 - 96, by, k);
            ctx.beginPath(); ctx.moveTo(x0, y0 - 20); ctx.quadraticCurveTo(x0 + (bx - x0) * 0.3, y0 - 150, x1, y1); ctx.stroke();
          }
        });
      }

      // 角色：一根纤维头（在线的左上方，不挡带子）
      const mood = b(5) > 0.55 ? 'smug' : b(4) > 0.2 ? 'joy' : b(3) > 0.15 ? 'surprised' : 'happy';
      fiberHead(CXc - 196, y0 - 330, 92, mood, { look: [0.85, 0.5] });
      if (ballK > 0.02) fuzz(bx, by, 24 + 62 * ballK + 22 * E.out(S.B(5, 0.5)), 1, 3.3);
      const bk = b(4) * (1 - b(5));
      if (!S.cover && bk > 0.02) bubble('抱住了!', CXc - 130, y0 - 500, { k: bk, side: 1, size: 42 });
      ctx.restore();

      // 放大镜的圈和柄
      ctx.save();
      noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(CXc, CYc, Rg, 0, 7); ctx.stroke(); });
      at(CXc - Rg * 0.72, CYc + Rg * 0.72, -0.75, 1, () => { fillR({ x: -22, y: 0, w: 44, h: 120 }, COL.ink, 16); });
      ctx.restore();

      popTag('一根线', 300, 960, COL.panel, b(2), 34);
      popTag('绒毛', 800, 330, COL.panel, b(3), 34);
    }

    // ---- 3–4：实拍，真正的绒毛长这样 ----
    const aP = b(3) * (1 - b(5));
    fade(aP, () => {
      const r = { x: 110, y: 1046, w: 860, h: 230 };
      card({ x: r.x - 14, y: r.y - 14, w: r.w + 28, h: r.h + 28 }, { bg: COL.panel, rad: 14 });
      img('knit', r, { fit: 'cover', rad: 8 });
      tag('实拍 · 绒毛', 540, 1000, COL.panel, b(3), 32);
      credit('knit', r.x + r.w, r.y + r.h + 4, { size: 18 });
    });

    // ---- 5：球根还扎在布里（截面） ----
    const aX = b(5);
    fade(aX, () => {
      const r = { x: 110, y: 1046, w: 860, h: 230 };
      card({ x: r.x - 14, y: r.y - 14, w: r.w + 28, h: r.h + 28 }, { bg: COL.panel, rad: 14 });
      const fy = r.y + 88;
      fillR({ x: r.x + 20, y: fy, w: r.w - 40, h: 116 }, WOOL, 14);
      noArt(() => {
        ctx.strokeStyle = WOOL_DK; ctx.lineWidth = 4; ctx.globalAlpha *= 0.5;
        for (let i = 0; i < 14; i++) { const x = r.x + 40 + i * 58; ctx.beginPath(); ctx.moveTo(x, fy + 10); ctx.lineTo(x + 24, fy + 106); ctx.stroke(); }
        ctx.globalAlpha /= 0.5;
        ctx.strokeStyle = COL.hot; ctx.lineWidth = 8; ctx.lineCap = 'round';
        for (const sg of [-1, 0, 1]) {
          ctx.beginPath(); ctx.moveTo(540 + sg * 26, fy + 6);
          ctx.quadraticCurveTo(540 + sg * 84, fy + 60, 540 + sg * 58, fy + 112); ctx.stroke();
        }
      });
      fuzz(540, fy - 10, 58, 1, 2.2);
      tag('根还扎着', 790, r.y + 70, COL.hot, aX, 34, COL.on);
    });
  };

  // ======================================================================
  // 主场景 2：why —— 三块布一起起球，价签不是原因
  // ======================================================================
  HERO.why = S => {
    const b = i => E.out(S.B(i, 0.5));
    const chips = [
      { x: 220, label: '羊毛', n: 3, seed: 1.1 },
      { x: 540, label: '羊绒', n: 8, seed: 2.3 },
      { x: 860, label: '腈纶混纺', n: 13, seed: 3.7 }
    ];
    const grow = 0.35 + 0.65 * b(1);
    chips.forEach((c, ci) => {
      const k = E.back(clamp((S.u - ci * 0.1) / 0.5));
      const n = Math.round(c.n * (0.4 + 0.6 * grow));
      at(c.x, 470, 0, pop(k) * 0.96, () => {
        knit(0, 0, 260, 300, { cols: 4, rows: 4, rad: 12 });
        const rd = mulberry(Math.round(c.seed * 1000));
        for (let i = 0; i < n; i++) {
          const px = (rd() - 0.5) * 196, py = (rd() - 0.5) * 226;
          fuzz(px, py, 20 + rd() * 12, 1, c.seed + i);
        }
      });
      txt(c.label, c.x, 690, { size: 42, weight: 800, align: 'center', color: COL.ink });
    });

    // 羊绒：细、软，更容易起球
    popTag('细软 = 更爱起球', 540, 286, COL.hot, b(2), 32, COL.on);
    // 化纤：磨不断，球不散
    if (b(3) > 0.05) {
      const gk = b(3);
      ctx.save(); ctx.globalAlpha *= gk;
      noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.setLineDash([14, 10]); ctx.beginPath(); ctx.arc(860, 470, 172, 0, 7); ctx.stroke(); ctx.setLineDash([]); });
      tag('磨不断', 860, 790, COL.ink, gk, 34, COL.on);
      ctx.restore();
    }

    // 三根因素条
    const rows = [
      { y: 880, label: '①纤维短', v: 0.82 },
      { y: 1010, label: '②捻得松', v: 0.68 },
      { y: 1140, label: '③磨得多', v: 0.9 }
    ];
    rows.forEach((r0, i) => {
      popAt(150, r0.y, E.out(clamp((S.u - 0.1 - i * 0.12) / 0.5)), () => {
        txt(r0.label, 0, 0, { size: 38, weight: 800, color: COL.ink });
      });
      const bar = { x: 340, y: r0.y - 22, w: 540, h: 30 };
      fillR(bar, COL.faint, 15, 0.5);
      const w = bar.w * clamp(r0.v * grow);
      if (w > 4) fillR({ x: bar.x, y: bar.y, w, h: bar.h }, i === 2 ? COL.hot : COL.accent, 15);
    });

    // 价签：划掉
    const pk = E.out(S.B(4, 0.7));
    if (pk > 0.02) {
      ctx.save(); ctx.globalAlpha *= clamp(pk * 1.5);
      at(790, 470, 0.16, pop(pk), () => {
        card({ x: -170, y: -110, w: 340, h: 220 }, { bg: COL.panel, rad: 10 });
        txt('￥', 0, -10, { size: 96, weight: 900, align: 'center', color: COL.ink });
        noArt(() => {
          ctx.strokeStyle = COL.hot; ctx.lineWidth = 14; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-150, 96); ctx.lineTo(150, -100); ctx.stroke();
        });
      });
      ctx.restore();
    }
  };

  // ======================================================================
  // 主场景 3：care —— 翻过来洗；剪，不要揪
  // ======================================================================
  HERO.care = S => {
    const b = i => E.out(S.B(i, 0.5));
    // ---- 上：一件毛衣，右半边翻出里子 ----
    const kA = clamp(0.45 + 0.55 * b(0));
    ctx.save(); ctx.globalAlpha *= kA;
    const shape = col => {
      fillR({ x: 360, y: 430, w: 280, h: 290 }, col, 26);
      fillR({ x: 250, y: 442, w: 140, h: 150 }, col, 34);
      fillR({ x: 610, y: 442, w: 140, h: 150 }, col, 34);
    };
    // 左半边：正面
    ctx.save(); ctx.beginPath(); ctx.rect(60, 380, 440, 400); ctx.clip();
    shape(WOOL);
    noArt(() => {
      ctx.strokeStyle = WOOL_DK; ctx.lineWidth = 5; ctx.globalAlpha *= 0.45;
      for (let i = 0; i < 7; i++) { const x = 380 + i * 36; ctx.beginPath(); ctx.moveTo(x, 435); ctx.lineTo(x + 6, 715); ctx.stroke(); }
      for (let i = 0; i < 4; i++) { const y = 470 + i * 34; ctx.beginPath(); ctx.moveTo(260, y); ctx.lineTo(385, y); ctx.stroke(); }
    });
    ctx.restore();
    // 右半边：里子
    ctx.save(); ctx.beginPath(); ctx.rect(500, 380, 460, 400); ctx.clip();
    shape(WOOL_IN);
    noArt(() => {
      ctx.strokeStyle = WOOL_DK; ctx.lineWidth = 4; ctx.globalAlpha *= 0.6;
      for (let i = 0; i < 46; i++) {
        const x = 520 + (i * 61) % 330, y = 450 + ((i * 97) % 250);
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 16, y + 12); ctx.stroke();
      }
    });
    ctx.restore();
    // 领口、折线
    noArt(() => {
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 5; ctx.setLineDash([16, 12]);
      ctx.beginPath(); ctx.moveTo(500, 425); ctx.lineTo(500, 725); ctx.stroke(); ctx.setLineDash([]);
      ctx.strokeStyle = WOOL_DK; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.moveTo(462, 434); ctx.quadraticCurveTo(500, 486, 538, 434); ctx.stroke();
    });
    // 翻面的箭头
    noArt(() => {
      ctx.strokeStyle = COL.hot; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(620, 340, 58, Math.PI * 1.15, Math.PI * 2.05); ctx.stroke();
      ctx.fillStyle = COL.hot; at(566, 336, 0.55, 1, () => tri(-16, -20, 20, 0, -16, 20));
    });
    tag('翻过来洗', 250, 320, COL.panel, 1, 38);
    tag('少烘干', 250, 392, COL.panel, clamp(b(0) * 1.5), 32);
    ctx.restore();

    // ---- 下：揪 vs 剪 ----
    const kB = E.out(S.B(1, 0.6));
    const r = { x: 110, y: 860, w: 860, h: 390 };
    card({ x: r.x - 14, y: r.y - 14, w: r.w + 28, h: r.h + 28 }, { bg: COL.panel, rad: 16 });
    // 左半边：揪
    knit(330, 1110, 380, 200, { cols: 4, rows: 2, rad: 10 });
    noArt(() => {
      ctx.strokeStyle = COL.hot; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const sg = i < 2 ? -1 : 1, x0 = 330 + sg * 20;
        ctx.beginPath(); ctx.moveTo(x0, 1050); ctx.quadraticCurveTo(x0 + sg * 26, 1090, x0 + sg * 14, 1130); ctx.stroke();
      }
    });
    // 手：从上方捏住一缕
    at(330, 930, 0, 1, () => {
      fillR({ x: -92, y: -74, w: 184, h: 150 }, SKIN, 52);
      at(-40, 66, 0.16, 1, () => fillR({ x: -23, y: -40, w: 46, h: 132 }, SKIN, 24));
      at(40, 66, -0.16, 1, () => fillR({ x: -23, y: -40, w: 46, h: 132 }, SKIN, 24));
    });
    // 被拉长的那颗球 + 新长出来的球
    ctx.save(); ctx.translate(330, 1040); ctx.scale(1, 1 + 0.7 * clamp(kB * 2)); fuzz(0, 0, 34, 1, 5.5); ctx.restore();
    fuzz(250, 1080, 24, clamp(kB * 1.4), 1.4);
    fuzz(400, 1084, 22, clamp(kB * 1.4), 2.6);
    tag('揪', 270, 1196, COL.hot, clamp(kB * 1.6), 34, COL.on);
    // 右半边：剪
    knit(750, 1110, 340, 200, { cols: 4, rows: 2, rad: 10 });
    const sx = lerp(700, 866, E.io(clamp(kB)));
    for (let i = 0; i < 4; i++) {
      const px = 716 + i * 60;
      if (px < sx - 34) noArt(() => { ctx.strokeStyle = COL.dim; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(px - 14, 1150); ctx.lineTo(px + 14, 1150); ctx.stroke(); });
      else fuzz(px, 1100, 24, 1, i * 1.3);
    }
    at(sx, 1084, 0, 1, () => {
      fillR({ x: -64, y: -50, w: 128, h: 88 }, COL.panel, 18);
      noArt(() => {
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 4;
        for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-48 + i * 24, -28); ctx.lineTo(-48 + i * 24, 12); ctx.stroke(); }
        ctx.strokeStyle = COL.dim; ctx.lineWidth = 6;
        for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-36 + i * 36, -50); ctx.lineTo(-36 + i * 36, -72); ctx.stroke(); }
      });
    });
    tag('剪', 810, 1196, COL.accent, clamp(kB * 1.6), 34, COL.on);
  };

  // ======================================================================
  // 生活里的那一刻：沙发上，抬胳膊看见袖口的球，伸手去揪
  // ======================================================================
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, W, 1340);
    g.addColorStop(0, '#4A382C'); g.addColorStop(1, ROOM);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1340);
    noArt(() => {
      ctx.fillStyle = 'rgba(255,196,107,0.18)'; ctx.beginPath(); ctx.arc(880, 210, 330, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,196,107,0.10)'; ctx.beginPath(); ctx.arc(880, 210, 560, 0, 7); ctx.fill();
    });
    // 台灯
    noArt(() => {
      ctx.fillStyle = LAMP; ctx.beginPath(); ctx.moveTo(790, 120); ctx.lineTo(970, 120); ctx.lineTo(930, 250); ctx.lineTo(830, 250); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = LAMP; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(880, 250); ctx.lineTo(880, 330); ctx.stroke();
    });
    // 夜窗
    fillR({ x: 60, y: 80, w: 190, h: 290 }, NIGHT, 18);
    noArt(() => {
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.moveTo(155, 80); ctx.lineTo(155, 370); ctx.moveTo(60, 225); ctx.lineTo(250, 225); ctx.stroke();
      ctx.fillStyle = 'rgba(255,240,190,0.8)'; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(88 + h1(i) * 140, 100 + h1(i + 9) * 110, 3 + h1(i + 3) * 3, 0, 7); ctx.fill(); }
    });
    // 沙发靠背和靠垫
    fillR({ x: -40, y: 340, w: W + 80, h: 720 }, SOFA, 40);
    noArt(() => { ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 6; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(60 + i * 300, 360); ctx.lineTo(40 + i * 300, 1020); ctx.stroke(); } });
    at(800, 600, 0.12, 1, () => { fillR({ x: -180, y: -140, w: 360, h: 280 }, '#C9B48E', 44); });

    // 毛衣袖子
    ctx.save();
    ctx.translate(470, 860); ctx.rotate(-0.24);
    const sw = 980, sh = 480;
    fillR({ x: -sw / 2, y: -sh / 2, w: sw, h: sh }, WOOL, 60);
    ctx.save(); ctx.beginPath(); rr({ x: -sw / 2, y: -sh / 2, w: sw, h: sh }, 60); ctx.clip();
    noArt(() => {
      ctx.strokeStyle = WOOL_DK; ctx.lineWidth = 6; ctx.globalAlpha *= 0.5;
      for (let i = 0; i < 24; i++) { const x = -sw / 2 + i * 42; ctx.beginPath(); ctx.moveTo(x, -sh / 2); ctx.lineTo(x + 10, sh / 2); ctx.stroke(); }
      ctx.globalAlpha /= 0.5;
      for (let i = 0; i < 13; i++) { const x = 260 + i * 24; ctx.beginPath(); ctx.moveTo(x, -sh / 2); ctx.lineTo(x, sh / 2); ctx.stroke(); }
    });
    const pills = [[-330, 60], [-250, 128], [-170, 40], [-90, 132], [-10, 66], [-300, -70], [-150, -80]];
    pills.forEach((p, i) => fuzz(p[0], p[1], 30 + h1(i) * 8, 1, i * 1.4));
    ctx.restore(); ctx.restore();

    // 手：从下方伸进来，两根手指捏住一颗球
    const pull = clamp((u - 0.35) / 1.0), back = clamp((u - 1.75) / 0.45);
    const hx = 320, hy = 1010 - 160 * E.out(pull) * (1 - E.out(back));
    const stretch = E.out(pull) * (1 - E.out(back));
    const px = hx + 74, py = hy - 104;
    // 被拉长的那颗球
    ctx.save(); ctx.translate(px, py); ctx.scale(1, 1 + stretch * 0.8);
    fuzz(0, 0, 38, 1, 5.5);
    ctx.restore();
    noArt(() => {
      ctx.strokeStyle = COL.hot; ctx.lineWidth = 5; ctx.lineCap = 'round';
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(px + sg * 8, py + 26); ctx.quadraticCurveTo(px + sg * 20, py + 70, px + sg * 10, py + 110); ctx.stroke(); }
    });
    // 袖口 + 手背
    fillR({ x: hx - 130, y: hy + 130, w: 320, h: 340 }, '#8C6548', 50);
    fillR({ x: hx - 104, y: hy + 40, w: 262, h: 320 }, SKIN, 70);
    // 两根手指，指尖在球上会合
    at(hx + 8, hy - 4, 0.56, 1, () => fillR({ x: -27, y: -108, w: 54, h: 216 }, SKIN, 26));
    at(hx + 150, hy + 2, -0.62, 1, () => fillR({ x: -27, y: -108, w: 54, h: 216 }, SKIN, 26));
    noArt(() => { ctx.strokeStyle = SKIN_D; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(hx + 6, hy + 96); ctx.quadraticCurveTo(hx + 74, hy + 128, hx + 136, hy + 92); ctx.stroke(); });

    if (close) {
      noArt(() => {
        ctx.strokeStyle = COL.hot; ctx.lineWidth = 7; ctx.lineCap = 'round';
        pills.forEach((p, i) => {
          const x = 470 + p[0] * Math.cos(-0.24) - p[1] * Math.sin(-0.24);
          const y = 860 + p[0] * Math.sin(-0.24) + p[1] * Math.cos(-0.24);
          for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x, y + 20); ctx.quadraticCurveTo(x + sg * 24, y + 56, x + sg * 12, y + 92); ctx.stroke(); }
        });
      });
    }
    ctx.restore();
  };

  // ======================================================================
  // 封面：漫画版式的主体 —— 一只起了球的袖口，被吓到的样子
  // ======================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h * 0.46, k = Math.min(b.w / 620, b.h / 600);
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    // 横版封面：给主体垫一块青蓝底，不然浅色针织摊在米色纸上糊成一片
    if (S.wide) {
      fillR({ x: -316, y: -296, w: 632, h: 632 }, '#0E4F5C', 60);
      noArt(() => {
        ctx.fillStyle = 'rgba(255,255,255,0.10)';
        for (let yy = -280; yy < 320; yy += 30) for (let xx = -300 + (yy % 60 ? 15 : 0); xx < 320; xx += 30) { ctx.beginPath(); ctx.arc(xx, yy, 4, 0, 7); ctx.fill(); }
      });
    }
    at(0, 20, -0.05, 1, () => {
      ctx.save(); ctx.beginPath(); rr({ x: -270, y: -270, w: 540, h: 540 }, 46); ctx.clip();
      fillR({ x: -270, y: -270, w: 540, h: 540 }, WOOL, 0);
      // 上半：针织线圈；下半：袖口的罗纹
      knit(0, -90, 540, 360, { cols: 5, rows: 4, rad: 0, lw: 10, color: WOOL, line: WOOL_DK, ink: 0.85 });
      fillR({ x: -270, y: 90, w: 540, h: 190 }, WOOL_IN, 0);
      noArt(() => {
        ctx.strokeStyle = WOOL_DK; ctx.lineWidth = 10; ctx.globalAlpha *= 0.7;
        for (let i = -6; i <= 6; i++) { const x = i * 42; ctx.beginPath(); ctx.moveTo(x, 96); ctx.lineTo(x + 12, 276); ctx.stroke(); }
        ctx.globalAlpha /= 0.7;
        ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(-270, 90); ctx.lineTo(274, 90); ctx.stroke();
      });
      ctx.restore();
      noArt(() => { ctx.strokeStyle = COL.ink; ctx.lineWidth = 8; ctx.beginPath(); ctx.roundRect(-270, -270, 540, 540, 46); ctx.stroke(); });
    });
    [[-186, -150], [-96, -190], [12, -206], [150, -150], [-206, -40], [186, -30], [-150, 20]].forEach((p, i) => fuzz(p[0], p[1], 42 + h1(i + 2) * 14, 1, i * 1.7));
    face(0, -60, 92, 'scared', { look: [-0.2, -0.8], ink: DARK, seed: 3 });
    emote('sweat', 130, -140, 1, { size: 74 });
    ctx.restore();
  };
})();
