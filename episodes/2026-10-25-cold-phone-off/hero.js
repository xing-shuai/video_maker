'use strict';
// 天一冷，手机还有电怎么就关机 —— 竖屏 1080×1920，内容画在 SAFE：x 70..1010，y 240..1320。风格 blueprint + 画风 line（实心形状只描边、里面淡底）。
// 结构：角色自述。全片由电池里的一个锂离子“小锂”用“我”来讲。
// 比方：电池里有一条从负极到正极的泳道，锂离子游过去，电就流出来；天冷时泳道里的清水像变成了冰箱里的蜂蜜。
//   inside：实拍（手机里的锂电池）→ 剖开的电池、泳道 → 变稠（温度计往下掉）→ 游不动（游过去的少一大截）→ 扫码、导航要大电流 →
//           电压掉过关机线、手机自己关机 → 关机以后电压又弹回来：电没少（反转、揭晓）
//   warm  ：揣进兜里捂热、开机，30% 又回来 → 冻透了先别充、别放暖气片 → 旧电池游得更慢、关得更早
// moment：第一视角，骑车时手机夹在车把上导航，冷风一道道刮过，屏幕上 30%，一下黑屏，你的手指戳了两下没反应（开场）；结尾同一个车把，手机亮着、30% 还在。
// 主角“小锂”和小离子都用 noArt 画实心的（线稿里它们会变成空心圈，认不出来）；电池、手机、温度计这些照画风走。
(() => {
  const CX = W / 2;
  const ION = '#FFC93C', CAP = '#E5484D', WATER = '#5FD0FF', HONEY = '#E9A23B', NEG = '#9FB3C8', POS = '#B48CFF',
    RED = '#FF5A5F', OK = '#3DDC97', WARMC = '#FF8A3D', SKY0 = '#7FC4EE', SKY1 = '#D6ECF8', BLD = '#4F79A6', BODY = '#1C2230', SCREEN = '#0B0E14';
  const fade = (a, fn) => { if (a <= 0.01) return; ctx.save(); ctx.globalAlpha *= clamp(a); fn(); ctx.restore(); };
  const chip = (s, x, y, bg, a = 1, size = 40, fg) => pill(s, x, y, { size, weight: 800, bg: bg || COL.panel, color: fg || '#0B1A2E', align: 'center', h: size * 1.9, padX: size * 0.7, alpha: a });
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const popAt = (x, y, k, fn) => { if (k <= 0.01) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); ctx.translate(-x, -y); ctx.globalAlpha *= clamp(k * 3); fn(); ctx.restore(); };
  const noArt = fn => { const a = G.art; G.art = false; try { fn(); } finally { G.art = a; } };
  // 第 i 句念到 word 的全片时刻（来自回听；没有就按字的位置估）
  const wt = (S, i, word) => { const c = S.cues[i], say = c.say || '', k = Math.max(0, say.indexOf(word)); return c.t0 + (c.ct && c.ct.length === say.length ? c.ct[k] : c.dur * k / Math.max(1, say.length)); };
  const ramp = (t, a, d) => clamp((t - a) / d);

  // ---------- 小锂：黄色小圆球 + 红泳帽 + 脸 ----------
  function liIon(x, y, r, mood, o = {}) {
    noArt(() => {
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0);
      ctx.fillStyle = ION; ell(0, 0, r, r);
      ctx.fillStyle = 'rgba(255,255,255,0.45)'; ell(-0.42 * r, -0.42 * r, 0.16 * r, 0.22 * r);
      ctx.fillStyle = CAP; ctx.beginPath(); ctx.arc(0, -0.08 * r, r * 1.02, Math.PI * 1.08, Math.PI * 1.92); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#FFFFFF'; ell(0, -0.82 * r, 0.14 * r, 0.1 * r);
      ctx.fillStyle = '#7A4A00'; txt('+', 0.62 * r, 0.62 * r, { size: r * 0.5, weight: 900, color: '#7A4A00', align: 'center', base: 'middle' });
      ctx.restore();
    });
    face(x, y + r * 0.18, Math.max(50, r * 0.7), mood, { look: o.look || [0.4, 0], seed: 5, ink: '#2A1A00' });
  }
  // 一个小离子（没有脸）
  const dot = (x, y, r, a = 1) => { ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = ION; ell(x, y, r, r); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ell(x - r * 0.35, y - r * 0.35, r * 0.25, r * 0.25); ctx.restore(); };

  // 手机（屏幕朝外）。o.screen: 'map' | 'off' | 'on' | 'qr'；o.pct 显示的电量
  function phone(x, y, w, h, o = {}) {
    const R = w * 0.12;
    noArt(() => {
      ctx.fillStyle = BODY; rr({ x: x - w / 2, y: y - h / 2, w, h }, R); ctx.fill();
      const sr = { x: x - w / 2 + w * 0.05, y: y - h / 2 + w * 0.05, w: w * 0.9, h: h - w * 0.1 };
      ctx.save(); rr(sr, R * 0.75); ctx.clip();
      ctx.fillStyle = SCREEN; ctx.fillRect(sr.x, sr.y, sr.w, sr.h);
      const on = o.screen && o.screen !== 'off';
      if (on) {
        ctx.globalAlpha *= o.bright ?? 1;
        if (o.screen === 'map' || o.screen === 'on') {
          ctx.fillStyle = '#EAF1F6'; ctx.fillRect(sr.x, sr.y, sr.w, sr.h);
          ctx.strokeStyle = '#C9D6E2'; ctx.lineWidth = sr.w * 0.035;
          for (let i = 0; i < 6; i++) { const yy = sr.y + sr.h * (0.15 + i * 0.16); ctx.beginPath(); ctx.moveTo(sr.x, yy); ctx.lineTo(sr.x + sr.w, yy + sr.h * 0.05); ctx.stroke(); }
          for (let i = 0; i < 4; i++) { const xx = sr.x + sr.w * (0.12 + i * 0.27); ctx.beginPath(); ctx.moveTo(xx, sr.y); ctx.lineTo(xx - sr.w * 0.06, sr.y + sr.h); ctx.stroke(); }
          ctx.fillStyle = '#BFE3C8'; rr({ x: sr.x + sr.w * 0.55, y: sr.y + sr.h * 0.2, w: sr.w * 0.3, h: sr.h * 0.14 }, 10); ctx.fill();
          ctx.strokeStyle = '#2F80ED'; ctx.lineWidth = sr.w * 0.05; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
          ctx.beginPath(); ctx.moveTo(sr.x + sr.w * 0.5, sr.y + sr.h * 0.95); ctx.lineTo(sr.x + sr.w * 0.47, sr.y + sr.h * 0.6); ctx.lineTo(sr.x + sr.w * 0.68, sr.y + sr.h * 0.42); ctx.lineTo(sr.x + sr.w * 0.66, sr.y + sr.h * 0.1); ctx.stroke();
          ctx.fillStyle = '#2F80ED'; ctx.beginPath(); const ax = sr.x + sr.w * 0.5, ay = sr.y + sr.h * 0.8; ctx.moveTo(ax, ay - sr.w * 0.09); ctx.lineTo(ax + sr.w * 0.07, ay + sr.w * 0.06); ctx.lineTo(ax - sr.w * 0.07, ay + sr.w * 0.06); ctx.closePath(); ctx.fill();
        } else if (o.screen === 'qr') {
          ctx.fillStyle = '#F4F6F8'; ctx.fillRect(sr.x, sr.y, sr.w, sr.h);
          const q = sr.w * 0.6, qx = sr.x + (sr.w - q) / 2, qy = sr.y + sr.h * 0.3;
          ctx.fillStyle = '#111'; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) if (h1(i * 7 + j + 3) > 0.45 || ((i < 2 || i > 4) && (j < 2 || j > 4))) ctx.fillRect(qx + i * q / 7, qy + j * q / 7, q / 7 - 1, q / 7 - 1);
        }
        // 状态栏：电量
        if (o.pct != null) {
          const bw = sr.w * 0.2, bh = bw * 0.48, bx0 = sr.x + sr.w - bw - sr.w * 0.06, by0 = sr.y + sr.h * 0.025;
          ctx.fillStyle = 'rgba(0,0,0,0.55)'; rr({ x: sr.x, y: sr.y, w: sr.w, h: bh * 2.2 }, 0); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = Math.max(2, bw * 0.06); rr({ x: bx0, y: by0 + bh * 0.3, w: bw, h: bh }, bh * 0.25); ctx.stroke();
          ctx.fillStyle = o.pctCol || '#FFFFFF'; rr({ x: bx0 + bw * 0.1, y: by0 + bh * 0.42, w: bw * 0.8 * o.pct / 100, h: bh * 0.76 }, bh * 0.15); ctx.fill();
          txt(`${o.pct}%`, bx0 - sr.w * 0.04, by0 + bh * 0.8, { size: bh * 1.1, weight: 800, color: '#FFFFFF', align: 'right', base: 'middle' });
        }
      } else {
        // 黑屏：一道斜的反光
        ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.beginPath(); ctx.moveTo(sr.x + sr.w * 0.55, sr.y); ctx.lineTo(sr.x + sr.w, sr.y); ctx.lineTo(sr.x + sr.w, sr.y + sr.h * 0.25); ctx.lineTo(sr.x + sr.w * 0.2, sr.y + sr.h * 0.62); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      if (o.frost) { ctx.save(); ctx.globalAlpha *= o.frost; ctx.strokeStyle = '#E6F6FF'; ctx.lineWidth = Math.max(2, w * 0.008); for (let i = 0; i < 14; i++) { const cx0 = h1(i * 3.1) > 0.5 ? x - w / 2 : x + w / 2, cy0 = h1(i * 5.3) > 0.5 ? y - h / 2 : y + h / 2, a = h1(i * 7.7) * 6.28, L = w * (0.05 + 0.08 * h1(i * 1.9)); ctx.beginPath(); ctx.moveTo(cx0, cy0); ctx.lineTo(cx0 + Math.cos(a) * L, cy0 + Math.sin(a) * L); ctx.stroke(); } ctx.restore(); }
    });
  }
  // 温度计。lv 0..1（汞柱高度），col 汞柱颜色
  function thermo(x, y0, y1, lv, col, label) {
    const w = 46;
    noArt(() => {
      ctx.strokeStyle = COL.ink; ctx.lineWidth = 6;
      rr({ x: x - w / 2, y: y0, w, h: y1 - y0 }, w / 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(x, y1 + 18, 44, 0, 7); ctx.stroke();
      ctx.fillStyle = col; ell(x, y1 + 18, 34, 34);
      const top = lerp(y1, y0 + 14, clamp(lv)); rr({ x: x - 13, y: top, w: 26, h: y1 + 18 - top }, 13); ctx.fill();
      for (let i = 1; i < 5; i++) line(x + w / 2 + 4, lerp(y1, y0, i / 5), x + w / 2 + 22, lerp(y1, y0, i / 5), COL.ink, 4);
    });
    if (label) txt(label, x, y1 + 100, { size: 36, weight: 900, color: COL.ink, align: 'center' });
  }
  function snowflake(x, y, r, a = 1) {
    noArt(() => { ctx.save(); ctx.globalAlpha *= a; ctx.strokeStyle = '#DDF3FF'; ctx.lineWidth = r * 0.16; ctx.lineCap = 'round'; for (let i = 0; i < 3; i++) { const an = i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r); ctx.lineTo(x - Math.cos(an) * r, y - Math.sin(an) * r); ctx.stroke(); } ctx.restore(); });
  }
  // 电压曲线面板：v(τ) 画到当前时刻；关机线在 0.5
  function vGraph(S, r, vfn, o = {}) {
    const t0 = S.t0 + 0.3, t1 = S.t1 - 0.2, X = τ => r.x + 70 + (r.w - 90) * (τ - t0) / (t1 - t0), Y = v => r.y + r.h - 30 - (r.h - 90) * v;
    txt(o.title || '电压', r.x + 10, r.y + 26, { size: 40, weight: 900, color: COL.ink });
    line(r.x + 60, r.y + 50, r.x + 60, r.y + r.h - 20, COL.dim, 4);
    line(r.x + 60, r.y + r.h - 20, r.x + r.w, r.y + r.h - 20, COL.dim, 4);
    const la = o.lineA ?? 1;
    if (la > 0.01) {
      line(r.x + 60, Y(0.5), r.x + r.w, Y(0.5), RED, 6, la, [18, 12]);
      popAt(r.x + 160, Y(0.5) + 40, o.lineLabel ?? 1, () => chip('关机线', r.x + 160, Y(0.5) + 40, RED, 1, 32, '#FFFFFF'));
    }
    const tn = Math.min(S.t, t1);
    if (tn > t0) noArt(() => {
      ctx.save(); ctx.lineWidth = 9; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      let prev = null;
      for (let τ = t0; τ <= tn + 1e-6; τ += 0.05) {
        const v = vfn(τ), p = [X(τ), Y(v)];
        if (prev) { ctx.strokeStyle = v < 0.5 ? RED : (o.col || WATER); ctx.beginPath(); ctx.moveTo(prev[0], prev[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); }
        prev = p;
      }
      ctx.fillStyle = COL.ink; ell(prev[0], prev[1], 12, 12);
      ctx.restore();
    });
    return { X, Y };
  }
  // 积分：0..t 的游动距离（速度随时间变），保证画面只由时间决定
  const integrate = (from, to, vfn) => { let s = 0; const n = 80, d = (to - from) / n; if (d <= 0) return 0; for (let i = 0; i < n; i++) s += vfn(from + (i + 0.5) * d) * d; return s; };

  // ---------- 剖开的电池：负极、泳道、正极 ----------
  const BX = { x: 90, y: 330, w: 900, h: 480 };
  function cell(cold, a = 1) {
    fade(a, () => {
      card({ x: BX.x - 10, y: BX.y - 10, w: BX.w + 20, h: BX.h + 20 }, { bg: COL.panel, border: COL.ink, lw: 5, rad: 30 });
      const lane = { x: BX.x + 150, y: BX.y + 20, w: BX.w - 300, h: BX.h - 40 };
      noArt(() => { ctx.fillStyle = rgba(mix(WATER, HONEY, cold), lerp(0.28, 0.6, cold)); rr(lane, 18); ctx.fill(); });
      // 蜂蜜的纹理：几道慢慢流的弧
      if (cold > 0.05) noArt(() => { ctx.save(); ctx.globalAlpha *= cold * 0.5; ctx.strokeStyle = '#FFD27A'; ctx.lineWidth = 6; for (let i = 0; i < 5; i++) { const yy = lane.y + 60 + i * 90 + Math.sin(G.t * 0.6 + i) * 8; ctx.beginPath(); ctx.moveTo(lane.x + 20, yy); ctx.bezierCurveTo(lane.x + lane.w * 0.3, yy - 30, lane.x + lane.w * 0.6, yy + 30, lane.x + lane.w - 20, yy); ctx.stroke(); } ctx.restore(); });
      // 负极（层层的石墨）和正极
      ctx.fillStyle = NEG; rr({ x: BX.x + 20, y: BX.y + 20, w: 120, h: BX.h - 40 }, 14); ctx.fill();
      for (let i = 0; i < 9; i++) line(BX.x + 30, BX.y + 60 + i * 48, BX.x + 130, BX.y + 60 + i * 48, '#55677D', 4);
      ctx.fillStyle = POS; rr({ x: BX.x + BX.w - 140, y: BX.y + 20, w: 120, h: BX.h - 40 }, 14); ctx.fill();
      line(CX, BX.y + 30, CX, BX.y + BX.h - 30, COL.dim, 4, 0.8, [14, 12]);
      txt('负极', BX.x + 80, BX.y - 36, { size: 38, weight: 900, color: COL.ink, align: 'center' });
      txt('正极', BX.x + BX.w - 80, BX.y - 36, { size: 38, weight: 900, color: COL.ink, align: 'center' });
    });
  }
  // 泳道里的小离子：dist 是游过的总距离（像素），density 每排的密度
  function swimmers(dist, a = 1, n = 12) {
    const L = BX.w - 300, x0 = BX.x + 150;
    noArt(() => {
      for (let i = 0; i < n; i++) {
        const ph = h1(i * 2.7), p = ((dist / L) + ph) % 1, x = x0 + 20 + p * (L - 40), y = BX.y + 60 + (i % 6) * 72 + Math.sin(dist * 0.02 + i) * 6;
        dot(x, y, 17, a * 0.9 * Math.sin(Math.PI * p) ** 0.3);
      }
    });
  }

  // ======================================================================================= inside：游不动了
  // 0 实拍：手机里的锂电池 → 剖开，我游到对面  1 天一冷，泳道变成蜂蜜  2 游不动，游过去的少一大截  3 扫码、导航要很多电
  // 4 电压掉过关机线，手机自己关了机  5 电其实没少（关机后电压弹回来）
  HERO.inside = S => {
    const t = S.t;
    const tPhoto = S.cues[0].t0, tSec = wt(S, 0, '你一用'), tCold = wt(S, 1, '天一冷'), tScan = wt(S, 3, '扫码'), tNav = wt(S, 3, '导航'), tOff = wt(S, 4, '关了机'), tBack = wt(S, 5, '没少');
    const coldAt = τ => E.io(ramp(τ, tCold, 1.4));
    const demandAt = τ => τ >= tOff ? 0 : Math.max(E.out(ramp(τ, tScan, 0.4)) * 0.8, E.out(ramp(τ, tNav, 0.4)));
    const tLine = wt(S, 4, '这条线');
    const voltAt = τ => { const c = coldAt(τ), d = demandAt(τ), off = τ >= tOff; if (off) return lerp(0.45, 0.82, E.out(ramp(τ, tOff + 0.3, 0.9))); const v = lerp(0.86, 0.8, c) - d * lerp(0.08, 0.42, c) - 0.012 * Math.sin(τ * 9) * d; return τ < tLine ? Math.max(v, 0.55 + 0.012 * Math.sin(τ * 9)) : v; };
    const cold = coldAt(t), off = t >= tOff;
    const sec = E.io(ramp(t, tSec - 0.3, 0.8));
    // ---- 上半：实拍 → 剖开的电池
    fade(1 - sec, () => {
      const r = { x: 110, y: 290, w: 860, h: 560 }, zk = 2.3 + 0.35 * E.io(ramp(t, tPhoto, 3));
      const b = img('battery', r, { fit: 'cover', rad: 22, zoom: zk, focus: [0.68, 0.2] }); strokeR(r, COL.ink, 6, 22);
      if (b) {
        const lx = b.x + b.w * 0.62, ly = b.y + b.h * 0.27;
        popAt(lx, ly, S.B(0, 0.5, 0.6), () => noArt(() => { ctx.strokeStyle = '#FFE23D'; ctx.lineWidth = 10; ctx.beginPath(); ctx.ellipse(lx, ly, 190, 120, -0.18, 0, 7); ctx.stroke(); }));
      }
      chip('手机里的锂电池 · 实拍', CX, 340, '#FFE23D', 1, 36);
      credit('battery', r.x + r.w - 14, r.y + r.h - 14);
    });
    fade(sec, () => {
      const zoomIn = 0.82 + 0.18 * E.out(sec);
      ctx.save(); ctx.translate(CX, BX.y + BX.h / 2); ctx.scale(zoomIn, zoomIn); ctx.translate(-CX, -(BX.y + BX.h / 2));
      cell(cold);
      // 游动：速度随冷变慢；关机后几乎停住
      const vAt = τ => (τ >= tOff ? 0.15 : 1) * lerp(260, 45, coldAt(τ)) * (1 + 0.6 * demandAt(τ));
      const dist = integrate(tSec - 0.3, t, vAt);
      swimmers(dist, 1, cold > 0.5 ? 7 : 12);
      // 小锂：从负极这头出发，暖的时候一下就游过去；冷了卡在中间
      const xs = BX.x + 220, xe = BX.x + BX.w - 220;
      const loopX = τ => xs + (integrate(tSec, τ, () => 360) % (xe - xs));
      const stuck = xs + 200 + integrate(tCold + 0.8, t, τ => (τ >= tOff ? 4 : 28));
      const px = t < tCold ? loopX(t) : lerp(loopX(tCold), stuck, E.io(ramp(t, tCold, 0.8)));
      const py = BX.y + BX.h / 2 + Math.sin(t * (cold > 0.5 ? 2 : 5)) * 14;
      const mood = t >= tBack ? 'smug' : off ? 'dizzy' : t >= tScan ? 'scared' : S.B(2, 0.2) > 0 ? 'sad' : cold > 0.3 ? 'surprised' : 'happy';
      liIon(clamp(px, xs, xe), py, 70, mood, { look: [0.6, 0], rot: Math.sin(t * 3) * 0.08 });
      if (!S.cover) {
        emote('sweat', clamp(px, xs, xe) + 70, py - 70, S.B(2, 0.4) * (1 - S.B(5, 0.3)), { size: 70 });
        bubble('游不动…', clamp(px, xs, xe) + 20, py - 100, { k: E.out(S.B(2, 0.4, 0.2)) * (1 - S.B(2, 0.4, 2.4)), side: 1, size: 42 });
        bubble('我*还在*！', clamp(px, xs, xe) + 20, py - 100, { k: E.out(ramp(t, tBack, 0.4)) * (1 - ramp(t, tBack + 2.4, 0.4)), side: 1, size: 44 });
      }
      // 标签
      popAt(CX, BX.y + 58, E.out(ramp(t, tSec + 0.6, 0.4)) * (1 - cold), () => chip('泳道 · 清水', CX, BX.y + 58, WATER, 1, 36));
      popAt(CX, BX.y + 58, E.out(ramp(t, wt(S, 1, '蜂蜜'), 0.4)), () => chip('像冰箱里的蜂蜜', CX, BX.y + 58, HONEY, 1, 36));
      popAt(clamp(px, xs, xe), py + 120, E.out(ramp(t, tSec + 0.3, 0.4)) * (1 - E.sm(ramp(t, tCold, 0.4))), () => chip('我 · 锂离子', clamp(px, xs, xe), py + 120, ION, 1, 34));
      ctx.restore();
    });
    // 关机后：顶上压一层“电没少”
    popAt(CX, 860, E.out(ramp(t, tBack, 0.4)), () => chip('电没少 · 一时送不出', CX, 860, OK, 1, 44));
    popAt(CX, 860, S.B(2, 0.4, 0.3) * (1 - ramp(t, tScan, 0.3)), () => chip('游过去的 · 少一大截', CX, 860, HONEY, 1, 40));

    // ---- 下半：温度计 + 电压曲线 + 小手机
    const Y0 = 930;
    fade(E.out(S.B(0, 0.6)), () => {
      const lv = lerp(0.75, 0.14, cold);
      thermo(150, Y0 + 20, Y0 + 240, lv, mix(WARMC, '#6FC3FF', cold), cold > 0.5 ? '冷' : '暖');
      snowflake(150, Y0 - 10, 30, cold);
      txt('温度', 150, Y0 - 50, { size: 34, weight: 900, color: COL.ink, align: 'center', alpha: 1 - cold });
      const lineA = E.out(ramp(t, wt(S, 4, '这条线') - 0.2, 0.4));
      vGraph(S, { x: 250, y: Y0, w: 520, h: 380 }, voltAt, { lineA: Math.max(0.25, lineA), lineLabel: lineA });
      // 小手机：扫码 → 导航 → 黑屏
      const ph = t >= tOff ? 'off' : t >= tNav ? 'map' : t >= tScan ? 'qr' : 'map';
      const pk = E.out(ramp(t, tScan - 0.3, 0.4));
      if (pk > 0.01) popAt(890, Y0 + 170, pk, () => { phone(890, Y0 + 170, 150, 280, { screen: ph, pct: ph === 'off' ? null : 30 }); });
      if (pk > 0.01 && !off) noArt(() => { const d = demandAt(t); for (let i = 0; i < 3; i++) { const p = (t * 1.6 + i / 3) % 1; arrow(890, Y0 + 340 - p * 30, 890, Y0 + 300 - p * 30 - 30, WARMC, 8, d * Math.sin(Math.PI * p), 18); } });
      popAt(890, Y0 + 350, E.out(ramp(t, tScan, 0.4)) * (1 - ramp(t, tOff, 0.2)), () => chip('要很多电', 890, Y0 + 350, WARMC, 1, 30));
      popAt(890, Y0 + 350, E.out(ramp(t, tOff, 0.3)), () => chip('自动关机', 890, Y0 + 350, RED, 1, 32, '#FFFFFF'));
    });
  };

  // ======================================================================================= warm：捂一捂
  // 0 揣进兜里捂热、开机，30% 又回来  1 冻透了先别充、别放暖气片  2 旧电池游得慢、关得更早
  HERO.warm = S => {
    const t = S.t;
    const tIn = wt(S, 0, '揣进'), tHeat = wt(S, 0, '捂热'), tOn = wt(S, 0, '开机'), tPct = wt(S, 0, '三成电');
    const c1 = E.io(S.B(1, 0.5)), c2 = E.io(S.B(2, 0.5));
    // ---- 0：外套的兜
    fade(1 - c1, () => {
      const out = E.io(ramp(t, tOn - 0.4, 0.7)), slide = E.io(ramp(t, tIn, 0.8)) * (1 - out);
      // 外套
      ctx.fillStyle = '#2E5E9C'; rr({ x: 120, y: 300, w: 840, h: 600 }, 60); ctx.fill();
      line(CX, 300, CX, 900, '#1C3E6E', 8);
      // 兜（盖住手机下半截：先画手机，再画兜面）
      const pr = { x: 300, y: 560, w: 480, h: 300 };
      const heat = E.io(ramp(t, tHeat, 1.2));
      noArt(() => { const g = ctx.createRadialGradient(CX, 700, 20, CX, 700, 420); g.addColorStop(0, rgba(WARMC, 0.55 * heat * (1 - out * 0.6))); g.addColorStop(1, rgba(WARMC, 0)); ctx.fillStyle = g; ctx.fillRect(80, 280, 920, 640); });
      const py = lerp(300, 650, slide) - out * 40, inPocket = slide > 0.5 && out < 0.5;
      const big = out > 0.01;
      if (!big) {
        ctx.save(); if (inPocket) { ctx.beginPath(); ctx.rect(0, 0, W, pr.y + 20); ctx.clip(); }
        phone(CX, py, 240, 440, { screen: 'off', frost: 1 - heat });
        ctx.restore();
      }
      ctx.fillStyle = '#3D74BA'; rr(pr, 30); ctx.fill(); line(pr.x + 30, pr.y + 40, pr.x + pr.w - 30, pr.y + 40, '#1C3E6E', 5, 1, [12, 10]);
      if (heat > 0.05 && !big) noArt(() => { for (let i = 0; i < 4; i++) { const p = (t * 0.8 + i / 4) % 1; ctx.strokeStyle = rgba(WARMC, heat * Math.sin(Math.PI * p)); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j <= 8; j++) { const yy = pr.y - 10 - p * 120 - j * 10, xx = 380 + i * 110 + Math.sin(j * 0.8 + t * 4 + i) * 10; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } });
      // 拿出来、开机：大手机压在前面，30% 回来
      if (big) {
        const on = E.out(ramp(t, tOn + 0.2, 0.5));
        ctx.save(); ctx.globalAlpha *= out;
        phone(CX, 600, 330 * (0.9 + 0.1 * out), 600 * (0.9 + 0.1 * out), { screen: on > 0.02 ? 'on' : 'off', bright: on, pct: 30, pctCol: OK });
        ctx.restore();
        popAt(CX, 600, E.out(ramp(t, tPct, 0.4)), () => { noArt(() => { ctx.fillStyle = rgba('#0B1A2E', 0.75); rr({ x: CX - 150, y: 530, w: 300, h: 140 }, 28); ctx.fill(); }); txt('30%', CX, 625, { size: 110, weight: 900, color: OK, align: 'center', fam: F.disp }); });
      }
      popAt(840, 330, E.out(ramp(t, tHeat, 0.4)), () => chip('贴身捂热', 840, 330, WARMC, 1, 38));
      // 下半：温度计往上走 + 小锂在清水里游
      const Y0 = 960;
      thermo(150, Y0, Y0 + 220, lerp(0.14, 0.7, heat), mix('#6FC3FF', WARMC, heat), heat > 0.5 ? '暖' : '冷');
      const lane = { x: 280, y: Y0 + 20, w: 720, h: 240 };
      noArt(() => { ctx.fillStyle = rgba(mix(HONEY, WATER, heat), lerp(0.55, 0.3, heat)); rr(lane, 24); ctx.fill(); });
      strokeR(lane, COL.ink, 5, 24);
      const d = integrate(S.t0, t, τ => lerp(40, 330, E.io(ramp(τ, tHeat, 1.2))));
      noArt(() => { for (let i = 0; i < 8; i++) { const p = ((d / 680) + h1(i * 1.3)) % 1; dot(lane.x + 30 + p * (lane.w - 60), lane.y + 40 + (i % 4) * 55, 14, 0.85); } });
      const mx = lane.x + 90 + ((d * 0.9) % (lane.w - 180));
      liIon(mx, lane.y + lane.h / 2, 62, heat > 0.6 ? 'joy' : heat > 0.2 ? 'surprised' : 'sad', { look: [0.7, 0] });
      if (!S.cover) bubble('又游得动了', mx + 10, lane.y + 10, { k: E.out(ramp(t, tPct, 0.4)) * (1 - ramp(t, tPct + 2.2, 0.4)), side: mx > 640 ? -1 : 1, size: 40 });
    });
    // ---- 1：先别充、别烤
    fade(c1 * (1 - c2), () => {
      const k1 = E.out(S.W(1, '充电器', 0.4)), k2 = E.out(S.W(1, '暖气片', 0.4));
      // 左：冻透的手机 + 充电线
      popAt(310, 560, k1, () => {
        phone(310, 540, 220, 400, { screen: 'off', frost: 1 });
        noArt(() => { ctx.strokeStyle = '#E8EEF4'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(310, 745); ctx.bezierCurveTo(310, 820, 180, 820, 160, 880); ctx.stroke(); ctx.fillStyle = '#E8EEF4'; rr({ x: 290, y: 735, w: 40, h: 40 }, 8); ctx.fill(); });
        cross(310, 560, 150, k1);
        chip('冻透先别充', 310, 900, RED, 1, 40, '#FFFFFF');
      });
      // 右：暖气片
      popAt(770, 560, k2, () => {
        noArt(() => { ctx.fillStyle = '#E8EEF4'; for (let i = 0; i < 6; i++) rr({ x: 630 + i * 48, y: 440, w: 38, h: 300 }, 16); ctx.fill(); });
        for (let i = 0; i < 6; i++) { ctx.fillStyle = '#E8EEF4'; rr({ x: 630 + i * 48, y: 440, w: 38, h: 300 }, 16); ctx.fill(); }
        noArt(() => { for (let i = 0; i < 3; i++) { const p = (t * 0.9 + i / 3) % 1; ctx.strokeStyle = rgba(WARMC, Math.sin(Math.PI * p)); ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); for (let j = 0; j <= 8; j++) { const yy = 420 - p * 90 - j * 9, xx = 690 + i * 80 + Math.sin(j * 0.8 + t * 4 + i) * 9; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); } });
        phone(770, 400, 110, 200, { screen: 'off' });
        cross(770, 560, 150, k2);
        chip('别放暖气片', 770, 900, RED, 1, 40, '#FFFFFF');
      });
      // 下半：小锂把手一摆（不）
      const Y0 = 1000;
      liIon(CX, Y0 + 130, 80, 'scared', { look: [0, -0.4] });
      if (!S.cover) emote('bang', CX + 90, Y0 + 40, S.B(1, 0.4), { size: 80 });
      popAt(CX - 300, Y0 + 130, S.W(1, '伤电池', 0.4), () => chip('伤电池', CX - 300, Y0 + 130, RED, 1, 40, '#FFFFFF'));
      popAt(CX + 300, Y0 + 130, S.W(1, '烤', 0.4), () => chip('也伤电池', CX + 300, Y0 + 130, RED, 1, 40, '#FFFFFF'));
    });
    // ---- 2：新电池 vs 旧电池
    fade(c2, () => {
      const rows = [['新电池', 520, 1, 0], ['旧电池', 830, 0.55, 1]];
      for (const [name, y, wid, old] of rows) {
        const k = old ? E.out(S.W(2, '旧电池', 0.5)) : 1;
        fade(k, () => {
          txt(name, 110, y - 120, { size: 40, weight: 900, color: COL.ink });
          const lane = { x: 110, y: y - 90, w: 860, h: 180 * wid + 20 };
          noArt(() => { ctx.fillStyle = rgba(old ? HONEY : WATER, 0.4); rr(lane, 22); ctx.fill(); });
          strokeR(lane, COL.ink, 5, 22);
          if (old) noArt(() => { ctx.fillStyle = 'rgba(120,90,60,0.55)'; for (let i = 0; i < 16; i++) ell(lane.x + 40 + h1(i * 3.3) * (lane.w - 80), lane.y + 15 + h1(i * 5.1) * (lane.h - 30), 14, 10); });
          const d = (t - S.t0) * (old ? 70 : 260);
          noArt(() => { for (let i = 0; i < 6; i++) { const p = ((d / 780) + h1(i * 2.1 + old)) % 1; dot(lane.x + 40 + p * (lane.w - 80), lane.y + lane.h / 2 + ((i % 3) - 1) * lane.h * 0.25, 13, 0.85); } });
          if (old) {
            const mx = lane.x + 150 + ((d * 0.6) % 300);
            liIon(mx, lane.y + lane.h / 2, 56, 'sad', { look: [0.7, 0] });
            if (!S.cover) emote('sweat', mx + 60, lane.y + lane.h / 2 - 60, k, { size: 60 });
          }
        });
      }
      popAt(780, 1000, S.W(2, '关得更早', 0.4), () => chip('天冷关得更早', 780, 1000, RED, 1, 42, '#FFFFFF'));
      // 下半：两条电压线，旧的先跌破关机线
      const Y0 = 1070, r = { x: 110, y: Y0, w: 860, h: 240 };
      const kk = E.io(S.W(2, '天冷', 0.8));
      fade(E.out(S.W(2, '旧电池', 0.5)), () => {
        const X = f => r.x + 40 + (r.w - 60) * f, Y = v => r.y + r.h - 20 - (r.h - 40) * v;
        line(r.x + 40, Y(0.4), r.x + r.w, Y(0.4), RED, 5, 1, [16, 12]);
        noArt(() => {
          for (const [col, drop, lab] of [[WATER, 0.25, '新'], [HONEY, 0.55, '旧']]) {
            ctx.strokeStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath();
            for (let i = 0; i <= 40; i++) { const f = i / 40, v = 0.85 - drop * E.io(clamp((f - 0.3) * 2.5)) * kk; i ? ctx.lineTo(X(f), Y(v)) : ctx.moveTo(X(f), Y(v)); }
            ctx.stroke();
            txt(lab, X(1) - 10, Y(0.85 - drop * kk) - 22, { size: 34, weight: 900, color: col, align: 'right' });
          }
        });
      });
    });
  };
  function cross(x, y, s, k) {
    noArt(() => { ctx.save(); ctx.globalAlpha *= clamp(k); ctx.strokeStyle = RED; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke(); ctx.restore(); });
  }

  // ======================================================================================= moment：车把上的手机
  // 开场（'open'）：冷风一道道刮过，手机在车把上导航、电量 30%；0.9 秒一闪，黑了；你的手指伸过来戳两下，没反应。
  // 结尾（'close'）：同一个车把，手机亮着，30% 还在。
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    noArt(() => {
      const g = ctx.createLinearGradient(0, 0, 0, 1340); g.addColorStop(0, SKY0); g.addColorStop(1, SKY1); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1400);
      // 远处的楼（往后退，表示在骑）
      const off = (u * 90) % 260;
      for (let i = -1; i < 7; i++) { const x = i * 260 - off, h = 260 + h1(i + 40 + Math.floor((u * 90) / 260)) * 0; ctx.fillStyle = BLD; ctx.fillRect(x, 980 - 200 - (i % 3) * 60, 200, 600); ctx.fillStyle = 'rgba(255,255,255,0.35)'; for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) ctx.fillRect(x + 30 + a * 55, 980 - 170 - (i % 3) * 60 + b * 70, 30, 34); }
      ctx.fillStyle = '#8FA3B5'; ctx.fillRect(0, 1100, W, 300);
      // 冷风
      ctx.lineCap = 'round';
      for (let i = 0; i < 10; i++) { const p = (u * 1.3 + h1(i * 3.3)) % 1, y = 300 + h1(i * 7.1) * 900, x = W + 200 - p * (W + 600); ctx.strokeStyle = `rgba(255,255,255,${0.75 * Math.sin(Math.PI * p)})`; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + 100, y - 20, x + 200, y + 20, x + 320, y); ctx.stroke(); }
      // 几片落叶飘过
      for (let i = 0; i < 4; i++) { const p = (u * 0.7 + i / 4) % 1, x = W + 100 - p * (W + 300), y = 380 + i * 210 + Math.sin(p * 9 + i) * 40; ctx.save(); ctx.translate(x, y); ctx.rotate(p * 8 + i); ctx.fillStyle = ['#E8A33A', '#D96B2B', '#F2C14E', '#C4552B'][i]; ctx.beginPath(); ctx.ellipse(0, 0, 26, 12, 0, 0, 7); ctx.fill(); ctx.restore(); }
    });
    // 车把
    noArt(() => {
      ctx.fillStyle = '#2B2F38'; rr({ x: -40, y: 1205, w: W + 80, h: 60 }, 30); ctx.fill();
      ctx.fillStyle = '#16181D'; rr({ x: -40, y: 1195, w: 230, h: 80 }, 36); ctx.fill(); rr({ x: W - 190, y: 1195, w: 230, h: 80 }, 36); ctx.fill();
      ctx.fillStyle = '#3A3F4A'; rr({ x: CX - 70, y: 1120, w: 140, h: 120 }, 20); ctx.fill();   // 手机支架的夹子
    });
    // 手机：镜头一开始就是特写，轻轻抖（路不平）
    const shake = close ? 0 : Math.sin(u * 23) * 4;
    const blink = close ? 1 : u < 1.4 ? 1 : u < 1.5 ? 0.3 : u < 1.55 ? 1 : 0;
    const scr = close ? 'map' : blink > 0.5 ? 'map' : 'off';
    phone(CX + shake, 680, 600, 960, { screen: scr, bright: close ? 1 : blink, pct: scr === 'off' ? null : 30, pctCol: close ? OK : '#FFFFFF', frost: close ? 0 : 0.8 });
    // 黑屏后：电源图标闪一下就没了
    if (!close && u > 1.55 && u < 1.9) noArt(() => { ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(CX, 680, 60, -Math.PI * 0.3, Math.PI * 1.3); ctx.stroke(); line(CX, 600, CX, 670, 'rgba(255,255,255,0.8)', 12); });
    // 你的手指：从右下伸进来，戳两下
    if (!close) {
      const inK = E.out(clamp((u - 1.7) / 0.4)), tap = Math.max(0, Math.sin(clamp((u - 2.1) / 0.8) * Math.PI * 2)) * 30;
      if (inK > 0.01) {
        ctx.save(); ctx.translate(lerp(1100, 700, inK), lerp(1500, 960, inK) + tap); ctx.rotate(-0.45);
        noArt(() => fillR({ x: -75, y: 140, w: 150, h: 500 }, '#E0703A', 26));
        noArt(() => fit({ x: -150, y: -210, w: 300, h: 450 }, ART.point.w, ART.point.h, () => ART.point.draw({ sleeve: '#E0703A' }), 'bottom'));
        ctx.restore();
      }
    } else {
      noArt(() => { const g = ctx.createRadialGradient(CX, 680, 100, CX, 680, 600); g.addColorStop(0, 'rgba(255,170,90,0.0)'); g.addColorStop(1, 'rgba(255,170,90,0.18)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1340); });
    }
    ctx.restore();
  };

  // ======================================================================================= cover：封面海报
  // 一样东西：一部冻上了霜、黑了屏的手机，屏幕上只剩一个红色的空电池框，小锂扒在手机边上发抖。
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 900, b.h / 860);
    posterBg('#45C8FF', '#2A1C8F', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    ctx.rotate(-0.08);
    phone(0, 0, 470, 820, { screen: 'off', frost: 1 });
    // 屏幕上的电池框（30% 的格子，红色的“关机”）
    noArt(() => { ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 14; rr({ x: -110, y: -60, w: 200, h: 100 }, 18); ctx.stroke(); ctx.fillStyle = '#FFFFFF'; rr({ x: 96, y: -30, w: 20, h: 40 }, 6); ctx.fill(); ctx.fillStyle = '#FFE23D'; rr({ x: -96, y: -46, w: 52, h: 72 }, 8); ctx.fill(); });
    for (let i = 0; i < 6; i++) snowflake(-180 + h1(i * 2.2) * 360, -340 + h1(i * 4.4) * 680, 26 + h1(i) * 16, 0.9);
    ctx.rotate(0.08);
    liIon(300, 260, 96, 'scared', { look: [-0.6, -0.2] });
    ctx.restore();
  };
})();
