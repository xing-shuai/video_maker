'use strict';
// Style check for the portrait format: one of every template. Not a real episode.
(() => {
  VIS.spin = (r, S, k) => {
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2, R = Math.min(r.w / 3.4, r.h / 1.5) * k;
    strokeR(r, COL.line, 1, 0, 0.6);
    ctx.strokeStyle = COL.faint; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, R * 1.5, R * 0.6, 0, 0, 7); ctx.stroke();
    ctx.fillStyle = COL.accent2; ell(cx, cy, R * 0.28, R * 0.28);
    const a = S.t * 0.8; ctx.fillStyle = COL.accent; ell(cx + Math.cos(a) * R * 1.5, cy + Math.sin(a) * R * 0.6, R * 0.14, R * 0.14);
  };
  const SC = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'g3test');
  if (!SC) return;
  const st = G3.stage(({ scene }) => {
    const sun = G3.sphere(1.1, 'accent2', { glow: true });
    const earth = G3.globe(0.7, 'accent', { tilt: 23.4 });
    scene.add(sun, earth, G3.ring(5, 'faint', 0.02), G3.ground(60, -0.02), G3.grid(30, 30, { opacity: 0.35 }));
    return { sun, earth };
  });
  HERO.g3test = S => {
    const o = st.o, a = S.u * 0.6;
    o.earth.position.set(Math.cos(a) * 5, 0.9, Math.sin(a) * 5);
    o.earth.userData.body.rotation.y = S.u * 2;
    o.sun.position.y = 1.2;
    G3.orbit(st, 20 + S.u * 6, 34, 24, [0, 0.8, 0]);
    G3.draw(st, { x: 0, y: SAFE.y, w: W, h: SAFE.h });
    strokeR(SAFE, COL.hot, 2, 0, 0.5);                       // the safe area, to check the subtitle and corner tags against
    const p = G3.project(st, o.earth.position.clone().add(G3.v(0, 1.1, 0)));
    pill('地球', p.x, p.y, { size: 30, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 54, rad: 10 });
  };
})();
