'use strict';
// “最后 3 件”为什么卖不完 —— 竖屏（1080×1920），pop + comic。内容画在 SAFE 里：x 70..1010，y 240..1320。
// dial：你屏幕上那个“仅剩 3 件”= 后台可售库存（想填几填几），不是仓库余量；小批量放货憋人气。
// cycle：同一批货一轮一轮地“最后”；急是因为怕错过 + 从众两个开关；也有真回吐的边界；分辨办法。
(() => {
  const TAU = Math.PI * 2;
  const pop2 = k => clamp(E.back(clamp(k)), 0, 1.2);
  const fade = (a, f) => { if (a <= 0.001) return; ctx.save(); ctx.globalAlpha *= clamp(a); f(); ctx.restore(); };
  const L = (s, x, y, size = 32, color = COL.ink, align = 'center') => txt(s, x, y, { size, weight: 800, color, align, base: 'middle' });
  const tagP = (s, x, y, c, k, o = {}) => {
    if (k <= 0) return;
    ctx.save(); ctx.translate(x, y); ctx.scale(pop2(k), pop2(k));
    pill(s, 0, 0, { size: 32, weight: 800, bg: c, color: '#FFFFFF', align: 'center', h: 62, rad: 14, ...o });
    ctx.restore();
  };
  const INK = '#16161A', SKIN = '#F2C29B', SCREEN = '#2B2440', SCREEN2 = '#3A3160';

  // ---------- 小纸箱 ----------
  function parcel(x, y, w, h, c, a = 1) {
    fade(a, () => {
      fillR({ x, y, w, h }, c, 6);
      line(x, y + h * 0.36, x + w, y + h * 0.36, mix(c, INK, 0.4), 2.5);
      line(x + w / 2, y, x + w / 2, y + h * 0.36, mix(c, INK, 0.4), 2.5);
    });
  }
  // 一摞纸箱：rows 行，最多 n 个，从底部摞起
  function pile(cx, yBase, n, s = 1, a = 1) {
    const w = 96 * s, h = 60 * s, g = 8 * s;
    let left = n;
    for (let row = 0; left > 0; row++) {
      const cnt = Math.min(3, left), y = yBase - (row + 1) * (h + g * 0.4);
      for (let i = 0; i < cnt; i++) {
        const x = cx - (cnt * w + (cnt - 1) * g) / 2 + i * (w + g);
        parcel(x, y + (row % 2 ? g * 0.3 : 0), w, h, mix('#E09A00', '#C8801A', h1(row * 3 + i)));
      }
      left -= cnt;
    }
  }
  // 小人（观众 / 主播的剪影感）
  function person(x, y, s, c, a = 1) {
    fade(a, () => {
      ctx.fillStyle = c;
      ell(x, y - 26 * s, 15 * s, 15 * s);
      rr({ x: x - 20 * s, y: y - 6 * s, w: 40 * s, h: 46 * s }, 12 * s); ctx.fill();
    });
  }

  // ---------- 直播间的手机画面（340×640 设计尺寸，按 r 等比） ----------
  // o: { stock 显示数字, soldOut 0..1, danmu 弹幕进度, press 拇指按下, viewers 顶部在线条, dim }
  function livePhone(r, S, o = {}) {
    const k = r.w / 340;
    ctx.save(); ctx.translate(r.x, r.y); ctx.scale(k, k);
    // 机身 + 屏幕
    fillR({ x: 0, y: 0, w: 340, h: 640 }, INK, 44);
    const sc = { x: 15, y: 15, w: 310, h: 610 };
    fillR(sc, SCREEN, 30);
    ctx.save(); rr(sc, 30); ctx.clip();
    // 直播画面区
    const lv = { x: sc.x, y: sc.y, w: sc.w, h: 360 };
    fillR(lv, SCREEN2, 0);
    // 顶部条：直播中
    fillR({ x: lv.x + 14, y: lv.y + 16, w: 92, h: 34 }, '#E5302A', 17);
    L('● 直播中', lv.x + 60, lv.y + 34, 22, '#FFFFFF');
    // 主播：举手喊话的小人
    const hx = lv.x + lv.w / 2 + 20, hy = lv.y + 190;
    ctx.fillStyle = '#F0682E';
    rr({ x: hx - 62, y: hy + 30, w: 124, h: 130 }, 26); ctx.fill();                    // 上衣
    ctx.save(); ctx.translate(hx + 56, hy + 44); ctx.rotate(-0.5 - Math.sin(S.t * 6) * 0.18);
    rr({ x: -14, y: -96, w: 28, h: 100 }, 14); ctx.fillStyle = '#F0682E'; ctx.fill();   // 举起的手臂
    ell(0, -104, 16, 16); ctx.restore();                                              // 手
    ctx.fillStyle = SKIN; ell(hx, hy, 44, 44);                                        // 头
    ctx.fillStyle = INK; ell(hx - 16, hy - 8, 5, 6); ell(hx + 16, hy - 8, 5, 6);        // 眼
    ctx.beginPath(); ctx.arc(hx, hy + 14, 14, 0.15, Math.PI - 0.15); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); // 嘴（喊）
    ctx.fillStyle = INK; ell(hx, hy - 40, 40, 18);                                    // 头发
    // 弹幕：没抢到 / 还有吗
    const dm = o.danmu ?? 0;
    if (dm > 0) {
      const msgs = ['没抢到！', '还有吗'];
      msgs.forEach((m, i) => {
        const p = ((S.t * 0.24 + i * 0.31) % 1), y = lv.y + lv.h - 30 - p * 260, x = lv.x + 18 + (i % 2) * 12;
        ctx.globalAlpha = dm * Math.sin(Math.PI * Math.min(1, p * 1.25)) * 0.9;
        fillR({ x, y, w: 18 + m.length * 24, h: 40 }, i === 2 ? '#FFE3D6' : 'rgba(255,255,255,0.85)', 20);
        txt(m, x + 12, y + 20, { size: 22, weight: 700, color: i === 0 ? '#E5302A' : '#3A3A44' });
      });
      ctx.globalAlpha = 1;
    }
    // 商品卡
    const pc = { x: sc.x + 12, y: sc.y + 376, w: sc.w - 24, h: 222 };
    fillR(pc, '#FFFFFF', 20);
    fillR({ x: pc.x + 16, y: pc.y + 22, w: 120, h: 120 }, '#FFE3D6', 14);             // 商品图
    parcel(pc.x + 36, pc.y + 52, 80, 60, '#E09A00');
    for (let i = 0; i < 2; i++) fillR({ x: pc.x + 170, y: pc.y + 50 + i * 30, w: 110 - i * 40, h: 14 }, '#EDEAE0', 7);
    // 立即抢购按钮
    const buy = { x: pc.x + 170, y: pc.y + 150, w: 104, h: 52 }, pr = 1 - (o.press ?? 0) * 0.08;
    ctx.save(); ctx.translate(buy.x + buy.w / 2, buy.y + buy.h / 2); ctx.scale(pr, pr);
    fillR({ x: -buy.w / 2, y: -buy.h / 2, w: buy.w, h: buy.h }, '#E5302A', 26);
    txt('抢购', 0, 2, { size: 28, weight: 900, color: '#FFFFFF', align: 'center', base: 'middle' });
    ctx.restore();
    // 库存角标：仅剩 N 件 / 已抢光
    const so = o.soldOut ?? 0;
    if (o.stock != null && so < 1) {
      const pulse = 1 + Math.sin(S.t * 7) * 0.06, ba = { x: pc.x + 8, y: pc.y - 24, w: 136, h: 46 };
      ctx.save(); ctx.translate(ba.x + ba.w / 2, ba.y + ba.h / 2); ctx.scale(pulse, pulse);
      fillR({ x: -ba.w / 2, y: -ba.h / 2, w: ba.w, h: ba.h }, '#E5302A', 12);
      segsA([['仅剩 ', '#FFFFFF'], [String(o.stock), '#FFE08A'], [' 件', '#FFFFFF']], 0, 2, { size: 26, weight: 900 });
      ctx.restore();
    }
    fade(so, () => {
      fillR(pc, 'rgba(30,26,40,0.62)', 20);
      ctx.save(); ctx.translate(pc.x + pc.w / 2, pc.y + pc.h / 2); ctx.rotate(-0.16);
      strokeR({ x: -96, y: -34, w: 192, h: 68 }, '#FFFFFF', 5, 12);
      L('已抢光', 0, 2, 44, '#FFFFFF');
      ctx.restore();
    });
    ctx.restore();
    ctx.restore();
  }

  // ---------- 后台中控卡 ----------
  // o: { a, value, knob 0..1, note }
  function consolePanel(r, o) {
    fade(o.a, () => {
      card(r, { bg: COL.panel, rad: 18 });
      txt('后台', r.x + 26, r.y + 34, { size: 26, weight: 800, color: COL.dim });
      txt('可售库存', r.x + 28, r.y + 96, { size: 34, weight: 800, color: COL.ink });
      txt(String(Math.round(o.value)), r.x + r.w - 34, r.y + 92, { size: 74, weight: 900, color: COL.accent, fam: F.disp, align: 'right' });
      // 滑杆
      const sy = r.y + 150, x0 = r.x + 34, x1 = r.x + r.w - 34;
      strokeR({ x: x0, y: sy - 9, w: x1 - x0, h: 18 }, COL.faint, 4, 9);
      const kx = lerp(x0, x1, o.knob ?? 0.1);
      ctx.fillStyle = COL.accent; ell(kx, sy, 22, 22);
      ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(kx, sy, 22, 0, TAU); ctx.stroke();
      fade(o.note ?? 0, () => tagP('≠ 仓库总量', r.x + r.w / 2, r.y + r.h - 32, COL.hot, 1, { size: 28, h: 52 }));
    });
  }

  // ---------- 仓库卡 ----------
  function warehouse(r, n, a, label = '仓库') {
    fade(a, () => {
      card(r, { bg: COL.panel, rad: 18 });
      txt(label, r.x + 26, r.y + 32, { size: 26, weight: 800, color: COL.dim });
      pile(r.x + r.w / 2, r.y + r.h - 22, n, 1.05);
    });
  }

  // ---------- 同一批货的“切片”条 ----------
  // r 长条；served 已切走的片数（会带波次标签飘向手机）
  function sliceBar(r, served, a, S) {
    fade(a, () => {
      const N = 12, cw = (r.w - 20) / N;
      fillR(r, '#FFE3D6', 20);
      for (let i = 0; i < N; i++) {
        const x = r.x + 10 + i * cw;
        const gone = i < served;
        ctx.globalAlpha = gone ? 0.22 : 0.9;
        fillR({ x: x + 3, y: r.y + 12, w: cw - 6, h: r.h - 24 }, mix('#F2A900', '#E5302A', i / N), 8);
      }
      ctx.globalAlpha = 1;
      strokeR(r, COL.ink, 4, 20);
      // 已切的片：贴着切片口往上飘，一波接一波
      for (let i = 0; i < served; i++) {
        const x = r.x + 10 + i * cw + cw / 2;
        const fy = r.y - 30 - i * 46;
        fade(0.95, () => parcel(x - 20, fy, 46, 30, '#F2A900'));
      }
    });
  }

  // ---------- 在线人数条 ----------
  function meter(r, fill, pushed, a, S) {
    fade(a, () => {
      txt('在线人数', r.x, r.y - 12, { size: 28, weight: 800, color: COL.ink });
      strokeR(r, COL.ink, 4, 20);
      ctx.save(); rr(r, 20); ctx.clip();
      ctx.globalAlpha *= 0.9; fillR({ x: r.x + 6, y: r.y + 6, w: (r.w - 12) * clamp(fill), h: r.h - 12 }, COL.accent, 14);
      ctx.restore();
      // 平台推来的新人
      for (let i = 0; i < 6; i++) {
        const p = (S.t * 0.9 + i / 6) % 1, x = r.x + r.w + 60 - p * 90, y = r.y + r.h / 2 + Math.sin(i * 2.4) * 26;
        person(x, y + 12, 0.55, mix(COL.accent2, COL.accent, i / 5), pushed * Math.sin(Math.PI * p) * 0.9);
      }
      fade(pushed * 0.95, () => {
        arrow(r.x + r.w + 150, r.y + r.h / 2, r.x + r.w + 56, r.y + r.h / 2, COL.accent2, 7, 1, 22);
      });
    });
  }

  // =====================================================================================
  // moment：双十一晚上躺床上刷直播——第一视角的手举着手机，“仅剩 3 件”闪一下抢光、又闪回“仅剩 3 件”
  // =====================================================================================
  function bedAndPhone(S, open) {
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, 1340); ctx.clip();
    // 夜里的卧室：墙、床头、被子
    fillR({ x: 0, y: 0, w: W, h: 1340 }, '#2F2B4C');
    ctx.save(); ctx.globalAlpha = 0.5; fillR({ x: 120, y: 300, w: 300, h: 200 }, '#3B3560', 24); ctx.restore();
    fillR({ x: 0, y: 960, w: W, h: 380 }, '#5A5480', 40);                                // 被子
    for (let i = 0; i < 4; i++) line(0, 1010 + i * 70, W, 1000 + i * 76, '#6A6390', 4, 0.8);
    // 手机：从下方举进画面，屏幕的光打亮周围
    const py = lerp(1500, 560, open), px = W / 2 + 60, tilt = lerp(0.5, -0.06, open);
    const g = ctx.createRadialGradient(px, py + 260, 60, px, py + 260, 700);
    g.addColorStop(0, 'rgba(255,190,120,0.30)'); g.addColorStop(1, 'rgba(255,190,120,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 200, W, 1200);
    ctx.save(); ctx.translate(px, py + 320); ctx.rotate(tilt); ctx.translate(0, -320);
    livePhone({ x: -170, y: 0, w: 340, h: 640 }, S, { stock: 3, danmu: 0.9, soldOut: phoneCycle(S) });
    // 你的拇指：悬在“抢购”上方，随节奏往下点；手腕连着下面的袖子
    const tp = (S.t % 2.4) / 2.4, tap = clamp((tp - 0.55) / 0.1) * clamp((0.8 - tp) / 0.1);
    ctx.save(); ctx.translate(210 + tap * -10, 560 + tap * 26); ctx.rotate(-0.28);
    ctx.fillStyle = SKIN;
    rr({ x: -21, y: -12, w: 42, h: 200 }, 20); ctx.fill();                               // 拇指
    rr({ x: -32, y: 158, w: 66, h: 90 }, 26); ctx.fill();                                 // 手背
    ell(0, -14, 22, 24);                                                                  // 指尖
    ctx.restore();
    // 你的袖子接着画面下沿，和手背接上
    fillR({ x: 152, y: 720, w: 96, h: 240 }, '#3D6FB6', 30);
    ctx.restore();
    ctx.restore();
  }
  // 开场前三秒：仅剩3件 → 已抢光 → 又变回仅剩3件
  function phoneCycle(S) {
    const u = S.u % 2.4;
    if (S.moment === 'close') return u > 1.0 && u < 1.5 ? E.sm(clamp((u - 1.0) / 0.15)) * E.sm(clamp((1.5 - u) / 0.15)) : 0;
    return u > 1.0 && u < 1.6 ? E.sm(clamp((u - 1.0) / 0.15)) * E.sm(clamp((1.6 - u) / 0.15)) : 0;
  }
  HERO.moment = S => {
    const close = S.moment === 'close', u = S.u;
    const open = close ? 1 : E.out(clamp(u / 1.1));
    bedAndPhone(S, open);
  };

  // =====================================================================================
  // dial：屏幕上的数 = 后台放出来的数
  // =====================================================================================
  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'dial');
  if (SC1) {
    HERO.dial = S => {
      const ph = { x: 100, y: 300, w: 330, h: 616 };
      const cons = { x: 480, y: 310, w: 480, h: 250 };
      const ware = { x: 480, y: 606, w: 480, h: 290 };
      const mr = { x: 130, y: 990, w: 600, h: 96 };
      const sb = { x: 130, y: 1160, w: 660, h: 96 };

      const kStock = S.W(0, '仅剩三件', 0.5);
      const kWare = S.W(0, '仓库', 0.55);
      const kOut = S.W(0, '放出来', 0.55);
      const kSet = S.W(1, '可售库存', 0.5);
      const kDial = S.W(1, '想填几就填几', 0.7);
      const kMount = S.W(1, '堆成山', 0.5);
      const kSell = S.W(2, '秒光', 0.35);
      const kDm = S.W(2, '没抢到', 0.5);
      const kStay = S.W(3, '舍不得走', 0.5);
      const kPush = S.W(3, '更多人', 0.6);
      const kBie = S.W(4, '憋单', 0.45);
      const kSlice = S.W(5, '同一批货', 0.6);
      const kWaves = S.W(5, '第好几片', 0.6);

      // 后台旋钮把数字从 3 拧到 50 又拧回 3
      const dialVal = 3 + (kDial > 0 ? 47 * Math.sin(Math.PI * clamp(kDial)) : 0);
      const knob = 0.06 + (kDial > 0 ? 0.9 * Math.sin(Math.PI * clamp(kDial)) : 0);
      const soldOut = E.sm(clamp(kSell)) * (1 - E.sm(clamp(kBie)));

      // 手机（你看到的）
      ctx.save(); ctx.globalAlpha *= E.out(S.B(0, 0.8));
      livePhone(ph, S, { stock: 3, danmu: kDm * (1 - S.B(3, 1.2)), soldOut, press: 0 });
      ctx.restore();
      if (kStock > 0) {                                                                    // “仅剩 3 件”圈出来
        const p = pop2(kStock);
        ctx.save(); ctx.translate(ph.x + 104, ph.y + 375); ctx.scale(p, p);
        ctx.strokeStyle = COL.accent; ctx.lineWidth = 6; ctx.setLineDash([14, 10]);
        ctx.beginPath(); ctx.arc(0, 0, 88, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
        ctx.restore();
      }
      // 仓库（真货）先出现，被打上“≠”
      warehouse(ware, Math.round(3 + 8 * E.out(kMount)), Math.max(E.out(kWare), 0.001) * (kSet > 0 ? 1 : E.out(kWare)));
      // 中控：第 0 句末随“放出来”出现；第 1 句开始拧
      consolePanel(cons, { a: Math.max(E.out(kOut), E.out(kSet) * 0.001 + E.out(kOut)), value: dialVal, knob, note: E.out(kMount) });
      // 连线：屏幕上的数 ← 中控
      fade(Math.max(kOut, kSet) * 0.9, () => {
        const x0 = ph.x + ph.w, x1 = cons.x, y = ph.y + ph.h * 0.6 - 118;
        line(x0 + 8, y, x1 - 8, y + 40, COL.accent, 5, 0.9, [12, 10]);
        arrow(x0 + 8, y, x0 + 46, y + 4, COL.accent, 5, 0.9, 18);
      });
      // “憋单”盖章：盖在中控与手机之间
      if (kBie > 0) {
        ctx.save(); ctx.translate(cons.x + 60, cons.y + cons.h + 66); ctx.rotate(-0.12); ctx.scale(pop2(kBie), pop2(kBie));
        ctx.strokeStyle = COL.accent; ctx.lineWidth = 7; ctx.beginPath(); ctx.ellipse(0, 0, 108, 56, 0, 0, TAU); ctx.stroke();
        L('憋单', 0, 2, 56, COL.accent);
        ctx.restore();
      }
      // 下半：在线人数 + 切片
      meter(mr, 0.25 + 0.7 * E.sm(kStay), E.out(kPush), E.out(S.B(3, 0.8)), S);
      sliceBar(sb, Math.round(4 * E.out(kWaves)), Math.max(E.out(kSlice), E.out(S.B(4, 0.6)) * 0.001), S);
      if (kSlice > 0) L('同一批货', sb.x + sb.w / 2 + 60, sb.y - 34, 30, COL.ink);
    };
  }

  // =====================================================================================
  // cycle：一轮一轮地“最后”，和两个开关
  // =====================================================================================
  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'cycle');
  if (SC2) {
    function switchCard(r, label, on, a, iconFn) {
      fade(a, () => {
        card(r, { bg: COL.panel, rad: 18 });
        txt(label, r.x + r.w / 2, r.y + 46, { size: 36, weight: 900, color: on > 0.5 ? COL.accent : COL.dim, align: 'center' });
        iconFn(r.x + r.w / 2 - 62, r.y + 122);
        // 大号拨动开关 + 手指按下
        const sy = r.y + 122, x0 = r.x + r.w / 2 - 6, x1 = r.x + r.w / 2 + 118;
        fillR({ x: x0 - 30, y: sy - 24, w: (x1 - x0) + 60, h: 48 }, on > 0.5 ? COL.accent : '#D8D2C4', 24);
        const kx = lerp(x0, x1, E.out(on));
        ctx.fillStyle = '#FFFFFF'; ell(kx, sy, 30, 30);
        ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(kx, sy, 30, 0, TAU); ctx.stroke();
        // 按下时一根手指戳在开关上
        const pk = clamp(1.4 - Math.abs(on - 0.5) * 6);
        if (pk > 0.02) {
          ctx.save(); ctx.globalAlpha *= pk; ctx.translate(kx + 6, sy - 78); ctx.rotate(0.25);
          ctx.fillStyle = SKIN; rr({ x: -15, y: -40, w: 30, h: 120 }, 15); ctx.fill();
          ell(0, 76, 18, 14);
          ctx.restore();
        }
      });
    }
    HERO.cycle = S => {
      const wh = { x: 90, y: 330, w: 310, h: 430 };
      const lk = { x: 640, y: 330, w: 320, h: 430 };
      const P = 2.2, u = (S.u / P) % 1, round = Math.floor(S.u / P) + 1;
      const running = S.B(0, 1.2);

      // 仓库 → 链接：一小撮货周期性飞过去；链接里 3 件被抢空、再补上
      warehouse(wh, 9, 1);
      card(lk, { bg: COL.panel, rad: 18 });
      txt('链接', lk.x + 24, lk.y + 34, { size: 26, weight: 800, color: COL.dim });
      // 链接里的库存格：3 格
      const slots = [];
      for (let i = 0; i < 3; i++) slots.push({ x: lk.x + 40 + i * 82, y: lk.y + 110, w: 68, h: 50 });
      const empty = u > 0.42 && u < 0.82;                                                   // 中段：卖空
      slots.forEach((s2, i) => {
        strokeR(s2, COL.faint, 3, 8);
        if (!empty || i < 0) parcel(s2.x + 4, s2.y + 4, s2.w - 8, s2.h - 8, '#F2A900');
      });
      // 角标：仅剩 3 件 ⇄ 已抢光 循环闪
      const bd = { x: lk.x + 24, y: lk.y + 190, w: 150, h: 50 };
      if (!empty) { fillR(bd, '#E5302A', 12); L('仅剩 3 件', bd.x + bd.w / 2, bd.y + 27, 26, '#FFFFFF'); }
      else { strokeR(bd, COL.faint, 4, 12); L('已抢光', bd.x + bd.w / 2, bd.y + 27, 26, COL.dim); }
      // 抢走的件：从链接往下飞进一只购物袋
      if (u > 0.3 && u < 0.62) for (let i = 0; i < 3; i++) {
        const p = clamp((u - 0.3 - i * 0.06) / 0.22), x = lerp(slots[i].x + 34, lk.x + 160, E.io(p)), y = lerp(slots[i].y + 25, lk.y + 330, E.io(p));
        parcel(x - 22, y - 15, 44, 30, '#F2A900', Math.sin(Math.PI * p));
      }
      // 购物袋（你的手拎着）
      fillR({ x: lk.x + 96, y: lk.y + 330, w: 128, h: 86 }, '#2A66F5', 16);
      ctx.strokeStyle = '#2A66F5'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(lk.x + 160, lk.y + 330, 34, Math.PI, TAU); ctx.stroke();
      // 仓库→链接 的货撮：周期飞
      if (u > 0.7 && u < 0.98) {
        const p = clamp((u - 0.7) / 0.26), x = lerp(wh.x + wh.w - 30, lk.x + 20, E.io(p)), y = lerp(wh.y + 300, lk.y + 135, E.io(p));
        parcel(x - 26, y - 16, 52, 34, '#E5302A');
      }
      line(wh.x + wh.w, wh.y + 300, lk.x, lk.y + 135, COL.dim, 4, 0.7, [10, 12]);
      arrow(wh.x + wh.w, wh.y + 300, lk.x + 34, lk.y + 152, COL.dim, 4, 0.7, 20);
      L('再拨一小撮', (wh.x + wh.w + lk.x) / 2, lk.y + 92, 28, COL.dim);
      // 轮次和倒计时
      fade(running, () => {
        const rp = { x: 420, y: 300, w: 210, h: 70 };
        fillR(rp, COL.ink, 16);
        segsA([['第 ', '#FFFFFF'], [String(round), '#FFE08A'], [' 轮', '#FFFFFF']], rp.x + rp.w / 2, rp.y + 37, { size: 36, weight: 900 });
        // 倒计时小表
        const cx2 = 525, cy2 = 470, R2 = 66;
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx2, cy2, R2, 0, TAU); ctx.stroke();
        const a2 = -Math.PI / 2 + (1 - u) * TAU;
        line(cx2, cy2, cx2 + Math.cos(a2) * R2 * 0.7, cy2 + Math.sin(a2) * R2 * 0.7, COL.accent, 6);
        fade(S.W(1, '重新起跳', 0.5) * (1 - S.B(2, 1)), () => tagP('重新起跳', cx2 + 130, cy2 - 40, COL.accent2, 1, { size: 24, h: 46 }));
      });

      // ---------- 下半：两个开关 → 真回吐 → 十分钟回来 → 虚假宣传 ----------
      const swA = { x: 110, y: 890, w: 400, h: 210 }, swB = { x: 560, y: 890, w: 400, h: 210 };
      const kSw = S.W(2, '两个开关', 0.6);
      const kFomo = S.W(3, '怕错过', 0.5), kHerd = S.W(3, '差不了', 0.5);
      const dimLater = 1 - E.sm(S.B(4, 0.5)) * 0.75;
      switchCard(swA, '怕错过', kSw, dimLater, (x, y) => {
        ctx.strokeStyle = COL.hot; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(x, y, 26, 0, TAU); ctx.stroke();
        line(x, y, x, y - 16, COL.hot, 5); line(x, y, x + 11, y + 6, COL.hot, 5);
      });
      switchCard(swB, '抢的人多', kSw, dimLater, (x, y) => {
        person(x - 34, y + 16, 0.7, COL.accent); person(x, y + 10, 0.85, COL.accent2); person(x + 36, y + 16, 0.7, COL.hot);
      });

      // 真涨：未付款订单超时，件数吐回来
      const kTrue = S.W(4, '真涨', 0.5), kUnpaid = S.W(4, '没付款', 0.5), kBack = S.W(4, '吐回来', 0.6);
      const oc = { x: 150, y: 900, w: 750, h: 190 };
      fade(E.out(kTrue) * (1 - E.sm(S.B(5, 0.5))), () => {
        card(oc, { bg: COL.panel, rad: 18 });
        parcel(oc.x + 40, oc.y + 60, 96, 66, '#F2A900');
        tagP('待付款', oc.x + 88, oc.y + 40, COL.accent2, E.out(kUnpaid), { size: 24, h: 44 });
        // 订单倒计时 → 0
        const left = Math.max(0, 30 - 30 * E.io(kBack));
        txt('29:' + String(59 - Math.round(59 * E.io(kBack))).padStart(2, '0'), oc.x + 400, oc.y + 92, { size: 56, weight: 900, color: left < 1 ? COL.dim : COL.accent, fam: F.disp, align: 'center' });
        // 件数吐回链接
        if (kBack > 0) {
          const p = E.out(kBack), x = lerp(oc.x + 88, oc.x + 610, p), y = lerp(oc.y + 92, oc.y + 30, p);
          parcel(x - 22, y - 15, 44, 30, '#F2A900');
          tagP('+1 吐回来', oc.x + 640, oc.y + 66, COL.mint, E.out(clamp(kBack * 1.6 - 0.4)), { size: 24, h: 44 });
        }
      });
      // 十分钟后再回来：还在喊
      const kClock = S.W(5, '十分钟', 0.5), kPace = S.W(5, '节奏', 0.55);
      fade(E.out(kClock) * (1 - E.sm(S.B(6, 0.5))), () => {
        const cx3 = 250, cy3 = 990, R3 = 78;
        ctx.strokeStyle = COL.ink; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(cx3, cy3, R3, 0, TAU); ctx.stroke();
        const sp = S.t * 6;
        line(cx3, cy3, cx3 + Math.cos(-Math.PI / 2 + sp) * R3 * 0.55, cy3 + Math.sin(-Math.PI / 2 + sp) * R3 * 0.55, COL.accent, 7);
        line(cx3, cy3, cx3 + Math.cos(-Math.PI / 2 + sp / 12) * R3 * 0.72, cy3 + Math.sin(-Math.PI / 2 + sp / 12) * R3 * 0.72, COL.ink, 7);
        L('10 分钟后', cx3, cy3 + R3 + 40, 30, COL.ink);
        arrow(cx3 + R3 + 30, cy3, 570, cy3, COL.accent, 7, 1, 24);
        // 小手机：还是同一个直播画面，“仅剩 3 件”还在
        livePhone({ x: 590, y: 838, w: 150, h: 282 }, S, { stock: 3, danmu: 0, press: 0 });
        tagP('还是 3 件', 850, 950, COL.accent, E.out(kPace));
      });
      // 虚假宣传：大戳盖在循环机器上
      const kFake = S.W(6, '虚假宣传', 0.5);
      if (kFake > 0) {
        ctx.save(); ctx.translate(505, 600); ctx.rotate(-0.16); ctx.scale(pop2(kFake), pop2(kFake));
        ctx.strokeStyle = COL.hot; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(0, 0, 190, 84, 0, 0, TAU); ctx.stroke();
        L('虚假宣传', 0, 2, 64, COL.hot);
        ctx.restore();
      }
    };
  }

  // =====================================================================================
  // 封面海报：一部正在直播的手机，“仅剩 3 件”大标签，手指正要按下“抢购”
  // =====================================================================================
  HERO.cover = S => {
    const b = S.box, cx = b.x + b.w / 2, cy = b.y + b.h / 2, k = Math.min(b.w / 960, b.h / 820);
    posterBg('#FF8A5C', '#E5302A', { x: cx, y: cy });
    ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k);
    livePhone({ x: -180, y: -320, w: 360, h: 660 }, { t: 0 }, { stock: 3, danmu: 0.9, viewers: 1 });
    // 放大的“仅剩 3 件”贴纸压在手机角上
    ctx.save(); ctx.translate(150, -180); ctx.rotate(0.1);
    fillR({ x: -130, y: -52, w: 260, h: 104 }, '#FFE08A', 18);
    strokeR({ x: -130, y: -52, w: 260, h: 104 }, INK, 6, 18);
    L('仅剩 3 件', 0, 4, 52, '#E5302A');
    ctx.restore();
    // 正要戳下去的手指
    ctx.save(); ctx.translate(196, 296); ctx.rotate(-0.9);
    ctx.fillStyle = SKIN; rr({ x: -20, y: -16, w: 40, h: 170 }, 20); ctx.fill();
    ell(0, -20, 22, 24);
    ctx.restore();
    ctx.restore();
  };
})();
