'use strict';
// 3D main scene: the tilted Earth going round the Sun. Built once with G3, posed from the scene time on every frame.
(() => {
  const SC = TL.scenes.find(s => s.type === 'hero' && s.props.name === 'tilt');
  if (!SC) return;
  const R = 7, TILT = 23.5, ER = 1.25;
  const st = G3.stage(({ scene }) => {
    scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x10131c, 0.8));
    const sunLight = new THREE.PointLight(0xfff2d6, 3.4, 0, 0); scene.add(sunLight);          // the Sun is the only real light: it gives the Earth its day and night sides
    const sun = G3.sphere(1.45, '#FFD27A', { glow: true });
    const orbit = G3.ring(R, 'faint', 0.012);
    const earth = G3.globe(ER, 'blue', { map: G3.tex('earthmap'), tilt: TILT, shadow: false });
    const axis = G3.cyl(0.035, 0.035, ER * 3.1, 'accent', { glow: true }); earth.add(axis);   // child of the tilted group, so it leans with it
    const up = G3.cyl(0.02, 0.02, ER * 3.1, 'faint', { glow: true });                         // the upright reference the tilt is measured from
    const ghosts = [0, 1, 2, 3].map(i => {                                                    // the same axis, parked at four points of the orbit
      const g = new THREE.Group(), a = G3.cyl(0.03, 0.03, 2.4, 'accent', { glow: true, opacity: 0.85 }), ball = G3.sphere(0.3, 'blue', { opacity: 0.5 });
      g.add(a, ball); g.rotation.z = -TILT * G3.DEG; g.position.set(R * Math.cos(i * Math.PI / 2 + 0.6), 0, R * Math.sin(i * Math.PI / 2 + 0.6));
      scene.add(g); return g;
    });
    const rnd = mulberry(7), stars = G3.points(Array.from({ length: 500 }, () => { const u = rnd() * 2 - 1, a = rnd() * 6.283, s = Math.sqrt(1 - u * u); return [70 * s * Math.cos(a), 70 * u, 70 * s * Math.sin(a)]; }), 'ink', 0.5, { opacity: 0.8 });
    scene.add(sun, orbit, earth, up, stars);
    return { sun, earth, up, ghosts };
  }, { lights: false });

  HERO.tilt = S => {
    const o = st.o, travel = E.io(S.F(3, 0, S.cues[3].dur * 0.55));
    // angle along the orbit: drift to the "summer" side (x = -R, north pole leaning at the Sun) by cue 2, then half a turn during cue 3
    const phi = lerp(Math.PI - 1.9, Math.PI, E.io(prog(S.t, S.t0, S.beat(2)))) + Math.PI * travel;
    const pos = G3.v(R * Math.cos(phi), 0, R * Math.sin(phi));
    o.earth.position.copy(pos); o.up.position.copy(pos);
    o.earth.userData.body.rotation.y = S.u * 1.4;
    const gk = S.F(1, 0.25, 0.4);
    o.ghosts.forEach((g, i) => { const k = E.back(clamp((S.t - S.beat(1) - S.cues[1].dur * (0.25 + i * 0.15)) / 0.4)) * (1 - E.out(S.B(2, 0.6))); g.visible = k > 0.01; g.scale.setScalar(Math.max(0.01, k)); });
    // camera: the whole orbit at first, pushing in on the Earth for summer and winter (pulling back while it travels)
    const zk = E.io(S.B(2, 1.4)) * (1 - 0.8 * Math.sin(Math.PI * travel));
    G3.orbit(st, -8 + S.u * 0.9, lerp(26, 12, zk), lerp(21, 9.5, zk), [pos.x * 0.72 * zk, 0, pos.z * 0.72 * zk]);
    const r = { x: 0, y: 60, w: W, h: 880 };
    G3.aim(st, r);
    const sp = G3.project(st, [0, 0, 0]), halo = ctx.createRadialGradient(sp.x, sp.y, 0, sp.x, sp.y, 420);
    halo.addColorStop(0, 'rgba(255,210,122,0.5)'); halo.addColorStop(0.3, 'rgba(255,190,90,0.16)'); halo.addColorStop(1, 'rgba(255,190,90,0)');
    ctx.fillStyle = halo; ctx.fillRect(sp.x - 420, sp.y - 420, 840, 840);
    G3.draw(st, r);

    // ---- 2D labels pinned to the 3D scene
    const ep = G3.project(st, pos), top = G3.project(st, pos.clone().add(G3.v(Math.sin(TILT * G3.DEG) * ER * 1.6, Math.cos(TILT * G3.DEG) * ER * 1.6, 0)));
    const a0 = E.back(S.F(0, 0.5, 0.5)) * (1 - E.out(S.B(1, 0.4)));
    if (a0 > 0) { ctx.save(); ctx.translate(top.x + 26, top.y - 10); ctx.scale(a0, a0); pill('倾斜约 23.5°', 0, 0, { size: 30, weight: 800, bg: COL.accent, color: COL.bg, h: 56, rad: 10 }); ctx.restore(); }
    if (gk > 0 && S.t < S.beat(2) + 0.5) pill('指向始终不变', W / 2, 190, { size: 34, weight: 800, bg: COL.ink, color: COL.bg, align: 'center', h: 62, rad: 12, alpha: E.out(gk) * (1 - E.out(S.B(2, 0.5))) });
    // sunlight: rays from the Sun to the Earth while each season is explained
    const summer = E.out(S.F(2, 0.3, 0.6)) * (1 - E.out(S.B(3, 0.4))), winter = E.out(S.F(3, 0.6, 0.6));
    const rays = Math.max(summer, winter);
    if (rays > 0) {
      const dx = ep.x - sp.x, dy = ep.y - sp.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
      for (let i = -1; i <= 1; i++) {
        const u = (S.t * 0.6 + i * 0.2 + 2) % 1, x0 = sp.x + dx * 0.2 + nx * i * 46, y0 = sp.y + dy * 0.2 + ny * i * 46, x1 = sp.x + dx * 0.84 + nx * i * 46, y1 = sp.y + dy * 0.84 + ny * i * 46;
        line(x0, y0, x1, y1, COL.accent2, 3, 0.3 * rays, [14, 14]);
        ctx.fillStyle = rgba(COL.accent2, 0.9 * rays); ell(lerp(x0, x1, u), lerp(y0, y1, u), 7, 7);
      }
    }
    const tag = (s, k, c) => { if (k <= 0) return; ctx.save(); ctx.translate(ep.x, ep.y + 150); ctx.scale(0.6 + 0.4 * E.back(k), 0.6 + 0.4 * E.back(k)); pill(s, 0, 0, { size: 38, weight: 900, bg: c, color: COL.bg, align: 'center', h: 70, rad: 12, alpha: clamp(k * 2) }); ctx.restore(); };
    tag('北半球 · 夏天', summer, COL.accent2); tag('北半球 · 冬天', winter, COL.accent);
    // a daylight gauge (no numbers: it only shows longer / shorter)
    const ga = E.out(S.F(2, 0.45, 0.6));
    if (ga > 0) {
      const g = { x: 1330, y: 770, w: 470, h: 110 }, day = lerp(lerp(0.5, 0.78, E.io(S.F(2, 0.5, 1.2))), 0.26, E.io(S.F(3, 0.55, 1.2)));
      ctx.save(); ctx.globalAlpha *= ga; ctx.translate((1 - ga) * 40, 0);
      fillR(g, 'rgba(13,16,23,0.85)', 16); strokeR(g, COL.line, 2, 16);
      txt('北半球的白天', g.x + 24, g.y + 40, { size: 26, weight: 700, color: COL.dim });
      fillR({ x: g.x + 24, y: g.y + 62, w: g.w - 48, h: 26 }, '#1B2540', 13);
      fillR({ x: g.x + 24, y: g.y + 62, w: (g.w - 48) * day, h: 26 }, COL.accent2, 13);
      txt(day > 0.5 ? '长' : '短', g.x + g.w - 24, g.y + 42, { size: 32, weight: 900, color: day > 0.5 ? COL.accent2 : COL.accent, align: 'right' });
      ctx.restore();
    }
    txt('示意图，大小和距离未按比例', 110, 890, { size: 20, color: COL.faint, alpha: E.out(prog(S.u, 0.5, 1.2)) });
  };
})();
