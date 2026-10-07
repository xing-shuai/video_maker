'use strict';
// 排队时，为什么一条蛇形长队反而更快 —— 竖屏。queues：同一批人，上面各排各的、下面排一条队；tally：把等待时间算出来。
(() => {
  const CX = W / 2, GRN = COL.accent, SUN = COL.accent2, HOT = COL.hot, GREY = '#8792A8';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  // ---- 模拟：4 个窗口，110 个人，约 15% 的人办得慢，窗口几乎一直有人。两种排法用同一批人、同样的到达时间和办理时间（时间单位：分钟）
  const C = 4, NP = 110, r = mulberry(19), arr = [], svc = [];
  { const mean = 0.85 * 1 + 0.15 * 4, lam = 0.95 * C / mean; let t = 0; for (let i = 0; i < NP; i++) { t += -Math.log(1 - r()) / lam; arr.push(t); svc.push(r() < 0.15 ? 3 + r() * 2 : 0.6 + r() * 0.8); } }
  const B = { s: [], e: [], k: [] }, A = { s: [], e: [], k: [] };
  { const free = new Array(C).fill(0); for (let i = 0; i < NP; i++) { let k = 0; for (let j = 1; j < C; j++) if (free[j] < free[k]) k = j; const s = Math.max(arr[i], free[k]); B.s.push(s); B.k.push(k); free[k] = s + svc[i]; B.e.push(free[k]); } }
  { const q = Array.from({ length: C }, () => []), fr = new Array(C).fill(0);
    for (let i = 0; i < NP; i++) {
      for (let j = 0; j < C; j++) q[j] = q[j].filter(d => d > arr[i]);
      let k = 0; const ties = []; for (let j = 0; j < C; j++) if (q[j].length < q[k].length) k = j; for (let j = 0; j < C; j++) if (q[j].length === q[k].length) ties.push(j); k = ties[Math.floor(r() * ties.length)];
      const s = Math.max(arr[i], fr[k]); A.s.push(s); A.k.push(k); fr[k] = s + svc[i]; A.e.push(fr[k]); q[k].push(fr[k]);
    } }
  const stat = X => { const w = X.s.map((s, i) => s - arr[i]); return { mean: w.reduce((a, b) => a + b, 0) / NP, max: Math.max(...w) }; }, SA = stat(A), SB = stat(B);
  const PERQ = [0, 1, 2, 3].map(k => { const w = A.s.map((x, i) => (A.k[i] === k ? x - arr[i] : null)).filter(x => x != null); return w.reduce((a, b) => a + b, 0) / Math.max(1, w.length); });      // 各排各的时，四个队各自的平均等待
  const END = Math.max(...A.e, ...B.e), slow = i => svc[i] > 2.5, WX = [190, 423, 657, 890];
  const PAL = ['#DCE7F5', '#8BE06A', '#7DE3F4', '#C4B5FD', '#FFD23F', '#F1EEE6'];
  function person(x, y, i, a = 1, rad = 25) {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha *= a;
    ctx.fillStyle = slow(i) ? HOT : PAL[i % PAL.length]; ell(x, y, rad * (slow(i) ? 1.15 : 1), rad * (slow(i) ? 1.15 : 1));
    if (slow(i)) txt('慢', x, y + 9, { size: 26, weight: 900, color: COL.bg, align: 'center' });
    ctx.restore();
  }
  function windows(y, X, tau) {                              // 一排窗口：有人在办是亮的，空着就闪
    for (let k = 0; k < C; k++) {
      let cur = -1; for (let i = 0; i < NP; i++) if (X.k[i] === k && tau >= X.s[i] && tau < X.e[i]) cur = i;
      const idle = cur < 0 && tau > 0.3;
      fillR({ x: WX[k] - 84, y: y - 40, w: 168, h: 80 }, idle ? mix(COL.panel, SUN, 0.25 + 0.2 * Math.sin(G.t * 7)) : COL.panel, 14);
      strokeR({ x: WX[k] - 84, y: y - 40, w: 168, h: 80 }, idle ? SUN : COL.faint, 3, 14);
      if (cur >= 0) { person(WX[k] - 34, y, cur, 1, 22); const p = (tau - X.s[cur]) / (X.e[cur] - X.s[cur]); fillR({ x: WX[k], y: y - 8, w: 66, h: 16 }, COL.line, 8); fillR({ x: WX[k], y: y - 8, w: 66 * p, h: 16 }, slow(cur) ? HOT : GRN, 8); }
      else if (idle) txt('空', WX[k], y + 12, { size: 34, weight: 900, color: SUN, align: 'center' });
    }
  }

  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'queues');
  if (SC1) {
    const dur = SC1.t1 - SC1.t0;
    HERO.queues = S => {
      const tau = clamp(S.u - 1.2, 0, dur) * (arr[NP - 1] + 0.5) / (dur - 1.6), a0 = E.out(S.B(0, 0.7));
      const YA = 360, YB = 880;
      ctx.save(); ctx.globalAlpha *= a0;
      pill('各排各的', 70, 284, { size: 36, weight: 900, bg: HOT, color: COL.bg, h: 60, rad: 12 });
      pill('只排一条队', 70, 804, { size: 36, weight: 900, bg: GRN, color: COL.bg, h: 60, rad: 12 });
      line(70, 762, 1010, 762, COL.line, 3);
      windows(YA, A, tau); windows(YB, B, tau);
      // 上：每个窗口一队，位置 = 同一队里排在前面、还没轮到的人数
      for (let i = 0; i < NP; i++) {
        if (tau < arr[i] - 0.4 || tau >= A.s[i]) continue;
        let ahead = 0; for (let j = 0; j < i; j++) if (A.k[j] === A.k[i]) ahead += clamp((A.s[j] - tau) / 0.25);
        const inn = E.out(clamp((tau - arr[i] + 0.4) / 0.4)), y = YA + 84 + ahead * 58 + (1 - inn) * 90;
        if (y < 740) person(WX[A.k[i]], y, i, inn * clamp((740 - y) / 30));
      }
      // 下：一条蛇形队，谁空了队头去谁那儿
      const snake = n => { const row = Math.floor(n / 11), c = n % 11, x = row % 2 ? 110 + c * 86 : 970 - c * 86; return [x, YB + 110 + row * 76]; };
      for (let i = 0; i < NP; i++) {
        if (tau < arr[i] - 0.4 || tau >= B.s[i]) continue;
        let ahead = 0; for (let j = 0; j < i; j++) ahead += clamp((B.s[j] - tau) / 0.25);
        const f = Math.floor(ahead), [x0, y0] = snake(f), [x1, y1] = snake(f + 1), u = ahead - f, inn = E.out(clamp((tau - arr[i] + 0.4) / 0.4));
        person(lerp(x0, x1, u), lerp(y0, y1, u) + (1 - inn) * 60, i, inn);
      }
      for (let rw = 0; rw < 3; rw++) line(100, YB + 148 + rw * 76, 980, YB + 148 + rw * 76, 'rgba(241,238,230,0.12)', 3);       // 围栏
      ctx.restore();
    };
  }

  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'tally');
  if (SC2) {
    HERO.tally = S => {
      const a0 = E.out(S.B(0, 0.6)), scale = 720 / SA.max;
      const group = (y, title, va, vb, k, kb) => {
        if (k <= 0) return;
        ctx.save(); ctx.globalAlpha *= E.out(k);
        txt(title, 90, y, { size: 46, weight: 900 });
        const row = (yy, v, c, g) => { fillR({ x: 90, y: yy, w: Math.max(6, v * scale * g), h: 64 }, c, 14); txt((v * g).toFixed(1), 90 + v * scale * g + 18, yy + 50, { size: 64, fam: F.disp, weight: 900, color: c }); };
        row(y + 30, va, HOT, E.out5(clamp(k))); row(y + 116, vb, GRN, E.out5(clamp(kb)));
        ctx.restore();
      };
      ctx.save(); ctx.globalAlpha *= a0;
      pill('各排各的', 90, 290, { size: 34, weight: 800, bg: HOT, color: COL.bg, h: 56, rad: 12 }); pill('只排一条队', 290, 290, { size: 34, weight: 800, bg: GRN, color: COL.bg, h: 56, rad: 12 });
      group(410, '平均每人等（分钟）', SA.mean, SB.mean, S.B(0, 1.0, 0.4), S.B(0, 1.0, 1.0));
      group(690, '最倒霉的人等', SA.max, SB.max, S.B(1, 1.0, 0.2), S.B(1, 1.0, 0.9));
      const kx = S.B(1, 0.5, 2.2);
      if (kx > 0) { ctx.save(); ctx.translate(850, 850); ctx.rotate(-0.07); ctx.scale(pop(kx), pop(kx)); pill((SA.max / SB.max).toFixed(1) + ' 倍', 0, 0, { size: 52, weight: 900, bg: SUN, color: COL.bg, align: 'center', h: 86, rad: 18 }); ctx.restore(); }
      // 每个人各等了多久：一人一个点。各排各的拖出一条长尾巴，一条队的挤在前面
      const k2 = S.B(2, 0.6);
      if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= E.out(k2);
        txt('每个人等了多久', 90, 1010, { size: 40, weight: 800 });
        const strip = (y, X, c, d) => { for (let n = 0; n < NP; n++) { const w = X.s[n] - arr[n], a = E.out(S.B(2, 0.4, d + n * 0.012)); ctx.fillStyle = rgba(c, 0.8 * a); ell(90 + 14 + w * scale, y + (h1(n * 7.3 + y) - 0.5) * 76, 11, 11); } };
        strip(1100, A, HOT, 0.2); strip(1230, B, GRN, 0.5);
        line(90, 1290, 90 + SA.max * scale + 30, 1290, COL.line, 3);
        ctx.restore();
      }
      ctx.restore();
    };
  }
  window.__queueStats = { A: SA, B: SB };
})();
