'use strict';
// 回去的路，为什么总感觉比来时短 —— 竖屏。trip：去程和回程各三条线（以为 / 实际 / 感觉）；gauge：短了多少、什么时候消失。
(() => {
  const CX = W / 2, VIO = COL.accent, MINT = COL.accent2, HOT = COL.hot, SUN = COL.sun, GREY = '#8792A8';
  const pop = k => clamp(E.back(clamp(k)), 0, 1.2);
  const BX = 250, ACT = 500;                                  // 条的起点；“实际”的长度
  function bar(y, label, len, c, o = {}) {
    const k = o.k ?? 1; if (k <= 0) return;
    ctx.save(); ctx.globalAlpha *= clamp(k * 2);
    txt(label, 110, y + 12, { size: 36, weight: 700, color: o.dim ? COL.dim : COL.ink });
    if (o.dash) { ctx.setLineDash([14, 10]); strokeR({ x: BX, y: y - 22, w: Math.max(4, len * E.out(k)), h: 44 }, c, 4, 10); ctx.setLineDash([]); }
    else fillR({ x: BX, y: y - 22, w: Math.max(4, len * E.out(k)), h: 44 }, c, 10);
    ctx.restore();
  }
  const bubble = (x, y, face, s, c, k) => { if (k <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(pop(k), pop(k)); emoji(face, 0, -60, 96); pill(s, 0, 30, { size: 34, weight: 800, bg: c, color: COL.bg, align: 'center', h: 60, rad: 14 }); ctx.restore(); };

  const SC1 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'trip');
  if (SC1) {
    HERO.trip = S => {
      const a0 = E.out(S.B(0, 0.7)), k1 = S.B(1, 0.7), k2 = S.B(2, 0.8, 0.3), k3 = S.B(3, 1.6, 0.2), k4 = S.B(4, 0.6), k5 = S.B(5, 0.8, 0.3), k6 = S.B(6, 1.2, 0.3);
      const block = (y0, name, c, squig) => {
        pill(name, 110, y0, { size: 40, weight: 900, bg: c, color: COL.bg, h: 68, rad: 14 });
        // 这一趟走的路：去程是直的；回程在讲“换一条生路”时变成另一条弯路
        ctx.strokeStyle = rgba('#FFFFFF', 0.5); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath();
        for (let i = 0; i <= 40; i++) { const u = i / 40, x = 300 + u * 420, y = y0 + Math.sin(u * 9.4) * 22 * squig; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
        const u = (S.t * 0.16) % 1; ctx.fillStyle = c; ell(300 + u * 420, y0 + Math.sin(u * 9.4) * 22 * squig, 13, 13);
        ctx.fillStyle = COL.ink; ell(300, y0, 9, 9); ell(720, y0, 9, 9);
      };
      ctx.save(); ctx.globalAlpha *= a0;
      const Y1 = 330, Y2 = 800, sq = E.sm(k1);
      block(Y1, '去程', VIO, 0); block(Y2, '回程', MINT, sq);
      if (sq > 0.3 && k2 < 1) pill('换了条生路', 800, Y2, { size: 30, weight: 800, bg: '#3A4050', color: COL.ink, h: 50, rad: 10, alpha: E.out(S.B(1, 0.5, 0.6)) * (1 - E.sm(k2)) });
      // 实际：两趟一样长
      bar(Y1 + 190, '实际', ACT, COL.ink, { k: S.B(0, 0.8, 0.5) }); bar(Y2 + 190, '实际', ACT, COL.ink, { k: S.B(0, 0.8, 0.8) });
      // 以为：去程想得太近，回程调长了
      bar(Y1 + 110, '以为', ACT * 0.7, VIO, { k: k2, dash: true }); bar(Y2 + 110, '以为', ACT * 1.18, MINT, { k: k5, dash: true });
      // 感觉：去程被盼长了，回程显得短
      bar(Y1 + 270, '感觉', ACT * (1 + 0.12 * E.io(clamp(k3))), HOT, { k: clamp(k3 * 3) }); bar(Y2 + 270, '感觉', ACT * (1 - 0.09 * E.io(clamp(k6))), SUN, { k: clamp(k6 * 3) });
      line(BX + ACT, Y1 + 150, BX + ACT, Y1 + 310, rgba('#FFFFFF', 0.35), 3, E.out(clamp(k3 * 2)), [6, 8]); line(BX + ACT, Y2 + 150, BX + ACT, Y2 + 310, rgba('#FFFFFF', 0.35), 3, E.out(clamp(k6 * 2)), [6, 8]);
      bubble(900, Y1 + 190, k4 > 0.5 ? '🫖' : '😩', k4 > 0.5 ? '盯着等水开' : '怎么还没到', HOT, S.B(3, 0.5, 0.9));
      bubble(900, Y2 + 190, '😮', '这就到了', SUN, S.B(6, 0.5, 1.2));
      // 底部：先排除“路更熟”
      const y = 1250;
      if (k2 < 1) {
        ctx.save(); ctx.globalAlpha *= 1 - E.sm(k2);
        const w = pill('因为回来的路更熟？', CX, y, { size: 40, weight: 800, bg: '#27324A', color: COL.ink, align: 'center', h: 72, rad: 14, alpha: E.out(S.B(0, 0.5, 0.3)) });
        const kx = E.out(S.B(0, 0.4, 1.6)); if (kx > 0) line(CX - w / 2 - 14, y, CX - w / 2 - 14 + (w + 28) * kx, y, HOT, 7);
        ctx.restore();
      }
      const kz = S.B(6, 0.5, 1.8);
      if (kz > 0) { ctx.save(); ctx.translate(CX, y); ctx.scale(pop(kz), pop(kz)); pill('路一样长，预期不一样', 0, 0, { size: 40, weight: 900, bg: COL.ink, color: COL.bg, align: 'center', h: 72, rad: 14 }); ctx.restore(); }
      ctx.restore();
    };
  }

  const SC2 = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'gauge');
  if (SC2) {
    HERO.gauge = S => {
      const a0 = E.out(S.B(0, 0.6)), k1 = S.B(1, 1.0, 0.6), k2 = S.B(2, 0.7, 0.2);
      ctx.save(); ctx.globalAlpha *= a0;
      // 17%–22%
      const g = E.out5(S.B(0, 1.2, 0.3)), s1 = String(Math.round(17 * g)), s2 = String(Math.round(22 * g)), big = { size: 170, fam: F.disp, weight: 900, color: SUN };
      const w1 = tw(s1, big), w2 = tw(s2, big), tot = w1 + 70 + w2 + 90, x0 = CX - tot / 2;
      txt(s1, x0, 470, big); txt('–', x0 + w1 + 12, 452, { size: 110, weight: 900, color: SUN }); txt(s2, x0 + w1 + 70, 470, big); txt('%', x0 + w1 + 70 + w2 + 10, 470, { size: 76, weight: 900, color: SUN });
      txt('回程感觉起来短了这么多', CX, 548, { size: 40, weight: 700, color: COL.dim, align: 'center' });
      pill('350 人的实验', CX, 300, { size: 32, weight: 800, bg: '#27324A', color: COL.ink, align: 'center', h: 56, rad: 12, alpha: E.out(S.B(0, 0.5, 0.2)) * (1 - E.sm(S.B(1, 0.5))) });
      // 两条“感觉”：被提前告知“会显得很长”之后，差距没了
      const eq = E.io(clamp(k1)), goL = 600 * (1 - 0.1 * eq), reL = 600 * (0.81 + 0.09 * eq);
      txt('去程', 110, 692, { size: 38, weight: 800 }); fillR({ x: 250, y: 656, w: goL * E.out(S.B(0, 0.8, 0.8)), h: 52 }, HOT, 12);
      txt('回程', 110, 792, { size: 38, weight: 800 }); fillR({ x: 250, y: 756, w: reL * E.out(S.B(0, 0.8, 1.1)), h: 52 }, MINT, 12);
      if (eq < 0.9) { const gx0 = 250 + reL, gx1 = 250 + goL; ctx.globalAlpha *= (1 - eq) * E.out(S.B(0, 0.5, 1.8)); line(gx0, 830, gx1, 830, COL.ink, 4); line(gx0, 818, gx0, 842, COL.ink, 4); line(gx1, 818, gx1, 842, COL.ink, 4); txt('差的这一截', (gx0 + gx1) / 2, 880, { size: 30, color: COL.dim, align: 'center' }); ctx.globalAlpha = a0; }
      const kt = S.B(1, 0.5, 0.1);
      if (kt > 0) {
        ctx.save(); ctx.translate(CX, 960); ctx.scale(pop(kt), pop(kt));
        pill('出发前先说：这趟会很久', 0, 0, { size: 38, weight: 800, bg: VIO, color: COL.bg, align: 'center', h: 70, rad: 35, alpha: 1 - E.sm(S.B(2, 0.5)) });
        ctx.restore();
        pill('错觉消失', 880, 724, { size: 34, weight: 900, bg: COL.ink, color: COL.bg, align: 'center', h: 60, rad: 12, alpha: E.out(S.B(1, 0.5, 1.7)) });
      }
      // 什么时候觉得短：路上不明显，事后回想才明显
      if (k2 > 0) {
        ctx.save(); ctx.globalAlpha *= E.out(k2);
        const y = 1170, xa = 250, xb = 830, run = E.io(S.B(2, 1.6, 0.6));
        line(xa, y, xb, y, COL.line, 8); line(xa, y, xa + (xb - xa) * run, y, MINT, 8);
        ctx.fillStyle = mix('#3A4050', GREY, 1); ell(xa, y, 44, 44); emoji('🚗', xa, y, 52);
        const lit = E.out(S.B(2, 0.5, 2.0));
        ctx.shadowColor = SUN; ctx.shadowBlur = 40 * lit; ctx.fillStyle = mix('#3A4050', SUN, lit); ell(xb, y, 52, 52); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; emoji('💭', xb, y, 60);
        txt('路上', xa, y + 96, { size: 36, weight: 700, color: COL.dim, align: 'center' });
        txt('事后回想', xb, y + 96, { size: 38, weight: 900, color: mix('#8A90A0', '#FFD23F', lit), align: 'center' });
        ctx.restore();
      }
      ctx.restore();
    };
  }

  // 标题背后：两条一样长的路，上面的点走得“慢”，下面的走得“快”（感觉上的）
  VIS.twobars = (r, S, k) => {
    for (let i = 0; i < 2; i++) {
      const y = r.y + r.h * (0.21 + i * 0.66), x0 = r.x + r.w * 0.12, x1 = r.x + r.w * 0.88, u = (S.t * (i ? 0.2 : 0.11)) % 1;
      line(x0, y, x1, y, i ? MINT : VIO, 10, 0.9 * k);
      ctx.fillStyle = COL.ink; ell(x0 + (x1 - x0) * u, y, 20 * k, 20 * k);
    }
  };
})();
