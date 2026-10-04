'use strict';
(() => {
  VIS.spin = (r, S, k) => {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = Math.min(r.w, r.h) * 0.36 * k;
    ctx.strokeStyle = COL.faint; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.5, R * 0.6, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = COL.accent2; ell(cx, cy, R * 0.28, R * 0.28);
    const a = S.t * 0.8; ctx.fillStyle = COL.accent; ell(cx + Math.cos(a) * R * 1.5, cy + Math.sin(a) * R * 0.6, R * 0.14, R * 0.14);
  };
  const SC = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'g3test');
  if (!SC) return;
  const st = G3.stage(({ scene }) => {
    const sun = G3.sphere(1.1, 'accent2', { glow: true });
    const earth = G3.globe(0.7, 'accent', { tilt: 23.4 });
    const orbit = G3.ring(5, 'faint', 0.02);
    const bars = G3.bars(6, { gap: 0.8, w: 0.5, color: 'accent' }); bars.position.set(-6, 0, 3);
    const surf = G3.surface((x, z) => 0, { sx: 5, sz: 5, n: 40 }); surf.position.set(6.5, 0.2, 2);
    const path = G3.tube([[-3, 2, -3], [0, 3.4, -4], [3, 2, -3]], 0.05, 'hot');
    const arr = G3.arrow([0, 0, 0], [0, 1.6, 0], 'ink');
    scene.add(sun, earth, orbit, bars, surf, path, G3.ground(60, -0.02), G3.grid(30, 30, { opacity: 0.35 }), arr);
    return { sun, earth, bars, surf, path, arr };
  });
  HERO.g3test = S => {
    const o = st.o, a = S.u * 0.6;
    o.earth.position.set(Math.cos(a) * 5, 0.9, Math.sin(a) * 5);
    o.earth.userData.body.rotation.y = S.u * 2;
    o.arr.position.copy(o.earth.position);
    o.sun.position.y = 0.9 + 0.3;
    G3.setBars(o.bars, [1, 2, 3, 2.2, 1.4, 0.8], E.out(S.B(0, 1.2)));
    G3.setSurface(o.surf, (x, z) => 0.6 * Math.sin(Math.hypot(x, z) * 2 - S.u * 3) * Math.exp(-Math.hypot(x, z) * 0.4));
    G3.reveal(o.path, E.io(S.B(1, 1.5)));
    G3.orbit(st, 20 + S.u * 6, 24, 19, [0, 0.8, 0]);
    const r = { x: 60, y: 110, w: 1800, h: 800 };
    G3.draw(st, r);
    const p = G3.project(st, o.earth.position.clone().add(G3.v(0, 1.1, 0)));
    pill('地球', p.x, p.y, { size: 28, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 50, rad: 10 });
    const q = G3.project(st, [0, 2.8, 0]);
    pill('太阳', q.x, q.y, { size: 28, weight: 800, bg: COL.accent2, color: COL.bg, align: 'center', h: 50, rad: 10 });
  };
})();
