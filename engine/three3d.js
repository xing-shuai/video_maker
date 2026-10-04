'use strict';
// 3D for hero scenes and VIS visuals. three.js (engine/vendor/three.min.js, r159) renders into an off-screen
// WebGL canvas with a transparent background; G3.draw() composites it into the 2D frame, so 2D text, labels
// and charts can sit on top of or beside it. Loaded only when the episode's hero.js mentions G3 or THREE.
//
//   const st = G3.stage(({ scene }) => { const ball = G3.sphere(1, 'accent'); scene.add(ball); return { ball }; });
//   HERO.x = S => { st.o.ball.position.y = Math.sin(S.u); G3.orbit(st, S.u * 20, 25, 9); G3.draw(st, { x: 100, y: 120, w: 1100, h: 800 }); };
//
// Same rule as everything else: build objects once at load, and set every position / rotation / scale from
// the scene time on each frame. Never accumulate (no `rotation.y += ...`).

const G3 = (() => {
  const MAXW = 1920, MAXH = 1080, DEG = Math.PI / 180;
  let renderer = null, glc = null;
  const col = c => new THREE.Color(COL[c] || c);
  const v = (x, y, z) => (x && x.isVector3 ? x : Array.isArray(x) ? new THREE.Vector3(x[0], x[1], x[2]) : new THREE.Vector3(x, y, z));

  function ensure() {
    if (renderer) return;
    glc = document.createElement('canvas'); glc.width = MAXW; glc.height = MAXH;
    renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    renderer.setPixelRatio(1); renderer.setSize(MAXW, MAXH, false);
    renderer.setClearColor(0x000000, 0);
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setScissorTest(true);
  }
  // which GPU (or software rasteriser) WebGL ended up on; throws when WebGL is unavailable
  function info() {
    ensure();
    const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
    return String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
  }

  // ---------- stage ----------
  // key light (casts shadows) + soft sky fill + a rim light in the episode's accent colour
  function lights(scene, o = {}) {
    const hemi = new THREE.HemisphereLight(0xffffff, col('bg'), o.fill ?? 1.1);
    const key = new THREE.DirectionalLight(0xffffff, o.key ?? 2.6);
    key.position.set(...(o.keyPos || [6, 10, 7]));
    key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.radius = 4;
    const sc = key.shadow.camera, e = o.shadowExtent || 12; sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 0.5; sc.far = 60;
    const rim = new THREE.DirectionalLight(col(o.rimColor || 'accent'), o.rim ?? 1.6);
    rim.position.set(...(o.rimPos || [-7, 4, -8]));
    scene.add(hemi, key, rim);
    return { hemi, key, rim };
  }
  // build(st) runs once; whatever it returns is kept as st.o for the per-frame code. o: fov, lights: false, key, fill, rim ...
  function stage(build, o = {}) {
    if (typeof THREE === 'undefined') throw new Error('three.js is not loaded');
    const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(o.fov || 35, 16 / 9, 0.1, 4000);
    const st = { scene, camera, o: {}, rect: { x: 0, y: 0, w: W, h: H } };
    orbit(st, 30, 25, 12);
    if (o.lights !== false) st.lights = lights(scene, o);
    st.o = (build && build(st)) || {};
    return st;
  }
  // camera on a sphere around `target`: azimuth and elevation in degrees, distance in scene units
  function orbit(st, az, el, dist, target = [0, 0, 0]) {
    const t = v(target), a = az * DEG, e = clamp(el, -89, 89) * DEG;
    st.camera.position.set(t.x + dist * Math.cos(e) * Math.sin(a), t.y + dist * Math.sin(e), t.z + dist * Math.cos(e) * Math.cos(a));
    st.camera.lookAt(t);
  }
  // render the stage into rect r of the 2D frame. o: alpha, bg (css colour painted behind it)
  // point the stage at rect r without rendering, so project() can be used for things drawn underneath the 3D layer
  function aim(st, r) { st.rect = r; st.camera.aspect = r.w / r.h; st.camera.updateProjectionMatrix(); st.camera.updateMatrixWorld(); st.scene.updateMatrixWorld(); }
  function draw(st, r, o = {}) {
    ensure();
    const w = Math.round(clamp(r.w, 2, MAXW)), h = Math.round(clamp(r.h, 2, MAXH));
    aim(st, r);
    renderer.setViewport(0, 0, w, h); renderer.setScissor(0, 0, w, h);
    renderer.clear();
    renderer.render(st.scene, st.camera);
    ctx.save(); ctx.globalAlpha *= o.alpha ?? 1;
    if (o.bg) { ctx.fillStyle = o.bg; ctx.fillRect(r.x, r.y, r.w, r.h); }
    ctx.drawImage(glc, 0, MAXH - h, w, h, r.x, r.y, r.w, r.h);
    ctx.restore();
  }
  // where a 3D point (or an object's centre) lands in the 2D frame, after draw() or aim(): { x, y, behind } — for 2D labels
  function project(st, p, r = st.rect) {
    const q = (p && p.isObject3D ? p.getWorldPosition(new THREE.Vector3()) : v(p).clone()).project(st.camera);
    return { x: r.x + (q.x + 1) / 2 * r.w, y: r.y + (1 - q.y) / 2 * r.h, behind: q.z > 1 };
  }

  // ---------- materials ----------
  // matte, lit material. color: a COL key or css colour. o: rough, metal, opacity, emissive (0..1), flat, side: 'double'
  function mat(color = 'ink', o = {}) {
    const c = col(color);
    return new THREE.MeshStandardMaterial({
      color: c, roughness: o.rough ?? 0.62, metalness: o.metal ?? 0.05, flatShading: !!o.flat,
      transparent: o.opacity != null && o.opacity < 1, opacity: o.opacity ?? 1, emissive: c, emissiveIntensity: o.emissive ?? 0,
      side: o.side === 'double' ? THREE.DoubleSide : THREE.FrontSide, map: o.map || null, wireframe: !!o.wire,
    });
  }
  // unlit, flat colour (lines, glows, data marks that must read as the theme colour exactly)
  function glow(color = 'accent', o = {}) {
    return new THREE.MeshBasicMaterial({ color: col(color), transparent: (o.opacity ?? 1) < 1 || !!o.add, opacity: o.opacity ?? 1, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !o.add, side: o.side === 'double' ? THREE.DoubleSide : THREE.FrontSide });
  }
  const asMat = (m, o) => (m && m.isMaterial ? m : o && o.glow ? glow(m, o) : mat(m, o));
  const mesh = (geo, m, o = {}) => { const x = new THREE.Mesh(geo, asMat(m, o)); x.castShadow = o.shadow !== false && !o.glow; x.receiveShadow = !o.glow; return x; };
  // a photo fetched by tools/assets.mjs as a texture: G3.mat('#ffffff', { map: G3.tex('earth') })
  function tex(key) {
    if (!ASSETS[key] || ASSETS[key].kind !== 'image') throw new Error('no image asset "' + key + '"');
    const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    MEDIA.ready.then(() => { if (IMG[key]) { t.image = IMG[key]; t.needsUpdate = true; } });      // photos finish decoding after hero.js has run
    return t;
  }

  // ---------- shapes (all return a Mesh or Group; add them to st.scene) ----------
  const sphere = (r = 1, c = 'accent', o = {}) => mesh(new THREE.SphereGeometry(r, o.seg || 48, o.seg ? Math.ceil(o.seg / 2) : 32), c, o);
  const box = (w = 1, h = 1, d = 1, c = 'accent', o = {}) => mesh(new THREE.BoxGeometry(w, h, d), c, o);
  const cyl = (rTop = 0.5, rBot = 0.5, h = 1, c = 'accent', o = {}) => mesh(new THREE.CylinderGeometry(rTop, rBot, h, o.seg || 40, 1, !!o.open), c, o);
  const cone = (r = 0.5, h = 1, c = 'accent', o = {}) => mesh(new THREE.ConeGeometry(r, h, o.seg || 40), c, o);
  const torus = (R = 1, r = 0.1, c = 'accent', o = {}) => mesh(new THREE.TorusGeometry(R, r, 20, o.seg || 96, o.arc ?? Math.PI * 2), c, o);
  const plane = (w = 1, h = 1, c = 'panel', o = {}) => mesh(new THREE.PlaneGeometry(w, h, o.segW || 1, o.segH || 1), c, { side: 'double', ...o });
  const disc = (rIn = 0, rOut = 1, c = 'accent', o = {}) => mesh(new THREE.RingGeometry(rIn, rOut, o.seg || 96), c, { side: 'double', ...o });
  // a thick line through points (WebGL lines are always 1px, so paths are thin tubes). reveal() can draw it progressively.
  function tube(points, radius = 0.03, c = 'accent', o = {}) {
    const curve = new THREE.CatmullRomCurve3(points.map(p => v(p)), !!o.closed, 'catmullrom', o.tension ?? 0.5);
    const seg = o.seg || Math.max(24, points.length * 6), rad = o.sides || 8;
    const m = mesh(new THREE.TubeGeometry(curve, seg, radius, rad, !!o.closed), c, { glow: true, ...o });
    m.userData.step = rad * 6; m.userData.curve = curve;
    return m;
  }
  // a circle in the XZ plane (an orbit, a rim): a thin torus so it has real thickness
  function ring(R = 1, c = 'faint', thick = 0.012, o = {}) { const m = torus(R, thick, c, { glow: true, seg: 128, ...o }); m.rotation.x = Math.PI / 2; return m; }
  function arrow(from, to, c = 'accent', o = {}) {
    const a = v(from), b = v(to), dir = b.clone().sub(a), len = dir.length(), head = Math.min(o.head || 0.3, len * 0.5), rad = o.radius || 0.035, g = new THREE.Group();
    const shaft = cyl(rad, rad, len - head, c, { glow: true, ...o }); shaft.position.y = (len - head) / 2;
    const tip = cone(rad * 3.2, head, c, { glow: true, ...o }); tip.position.y = len - head / 2;
    g.add(shaft, tip); g.position.copy(a); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
    return g;
  }
  // a cloud of round sprites. positions: [[x, y, z], ...]; update with G3.setPoints(pts, i, x, y, z) per frame if they move
  function points(positions, c = 'accent', size = 0.08, o = {}) {
    const geo = new THREE.BufferGeometry(), arr = new Float32Array(positions.length * 3);
    positions.forEach((p, i) => { arr[i * 3] = p[0]; arr[i * 3 + 1] = p[1]; arr[i * 3 + 2] = p[2]; });
    geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
    const dot = new OffscreenCanvas(64, 64), g = dot.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, '#fff'); gr.addColorStop(0.5, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const m = new THREE.PointsMaterial({ color: col(c), size, map: new THREE.CanvasTexture(dot), transparent: true, depthWrite: false, opacity: o.opacity ?? 1, blending: o.add ? THREE.AdditiveBlending : THREE.NormalBlending, sizeAttenuation: true });
    return new THREE.Points(geo, m);
  }
  function setPoint(pts, i, x, y, z) { const a = pts.geometry.attributes.position; a.setXYZ(i, x, y, z); a.needsUpdate = true; }
  // floor grid in the theme's colours, centred on the origin
  function grid(size = 20, div = 20, o = {}) {
    const g = new THREE.GridHelper(size, div, col(o.major || 'faint'), col(o.minor || 'line'));
    g.material.transparent = true; g.material.opacity = o.opacity ?? 0.9; return g;
  }
  // an invisible floor that only shows the shadows falling on it — grounds objects over the 2D background
  function ground(size = 40, y = 0, opacity = 0.35) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(size, size), new THREE.ShadowMaterial({ opacity }));
    m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; return m;
  }
  // a planet: lit sphere + optional latitude / longitude lines. o: map (G3.tex), grid: false, gridColor, tilt (degrees)
  function globe(r = 1, c = 'blue', o = {}) {
    const g = new THREE.Group(), body = sphere(r, o.map ? '#ffffff' : c, { rough: 0.85, seg: 64, map: o.map, ...o });
    g.add(body); g.userData.body = body;
    if (o.grid !== false && !o.map) {
      const lm = glow(o.gridColor || 'ink', { opacity: 0.22 });
      for (let lat = -60; lat <= 60; lat += 30) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * Math.cos(lat * DEG) * 1.002, r * 0.004, 6, 96), lm); t.rotation.x = Math.PI / 2; t.position.y = r * Math.sin(lat * DEG); g.add(t); }
      for (let lon = 0; lon < 180; lon += 30) { const t = new THREE.Mesh(new THREE.TorusGeometry(r * 1.002, r * 0.004, 6, 96), lm); t.rotation.y = lon * DEG; g.add(t); }
    }
    if (o.tilt) g.rotation.z = -o.tilt * DEG;
    return g;
  }
  // point on a globe of radius r at latitude / longitude (degrees), in the globe's own coordinates
  const latLon = (r, lat, lon) => new THREE.Vector3(r * Math.cos(lat * DEG) * Math.sin(lon * DEG), r * Math.sin(lat * DEG), r * Math.cos(lat * DEG) * Math.cos(lon * DEG));
  // height-field surface y = fn(x, z) over [-sx/2, sx/2] × [-sz/2, sz/2], coloured from `lo` to `hi` by height
  function surface(fn, o = {}) {
    const n = o.n || 60, sx = o.sx || 8, sz = o.sz || 8, geo = new THREE.PlaneGeometry(sx, sz, n, n); geo.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7, metalness: 0.02, side: THREE.DoubleSide, flatShading: !!o.flat }));
    m.castShadow = m.receiveShadow = true; m.userData = { fn, lo: col(o.lo || 'blue'), hi: col(o.hi || 'accent') };
    geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3), 3));
    setSurface(m, fn);
    return m;
  }
  // re-evaluate a surface (call per frame with a time-dependent fn to animate it)
  function setSurface(m, fn = m.userData.fn) {
    const p = m.geometry.attributes.position, c = m.geometry.attributes.color, { lo, hi } = m.userData, tmp = new THREE.Color();
    let a = Infinity, b = -Infinity;
    for (let i = 0; i < p.count; i++) { const y = fn(p.getX(i), p.getZ(i)); p.setY(i, y); if (y < a) a = y; if (y > b) b = y; }
    for (let i = 0; i < p.count; i++) { tmp.copy(lo).lerp(hi, b > a ? (p.getY(i) - a) / (b - a) : 0); c.setXYZ(i, tmp.r, tmp.g, tmp.b); }
    p.needsUpdate = c.needsUpdate = true; m.geometry.computeVertexNormals();
  }
  // a row (or rows × cols block) of bars standing on y = 0. Returns a Group; set heights per frame with G3.setBars(g, values, k)
  function bars(count, o = {}) {
    const g = new THREE.Group(), cols = o.cols || count, gap = o.gap || 1, w = o.w || 0.6;
    g.userData.bars = [];
    for (let i = 0; i < count; i++) {
      const b = box(w, 1, o.d || w, (o.colors && o.colors[i]) || o.color || 'accent', o);
      b.geometry.translate(0, 0.5, 0);                      // scale from the base
      b.position.set((i % cols - (cols - 1) / 2) * gap, 0, (Math.floor(i / cols) - (Math.ceil(count / cols) - 1) / 2) * gap);
      g.add(b); g.userData.bars.push(b);
    }
    return g;
  }
  function setBars(g, values, k = 1) { g.userData.bars.forEach((b, i) => { b.scale.y = Math.max(0.001, (values[i] || 0) * k); }); }
  // show only the first k (0..1) of a tube / line — "drawing" a path
  function reveal(m, k) {
    const geo = m.geometry, n = geo.index ? geo.index.count : geo.attributes.position.count, step = m.userData.step || 1;
    geo.setDrawRange(0, Math.floor(n * clamp(k) / step) * step);
  }
  // point at fraction u (0..1) along a tube's path
  const along = (m, u) => m.userData.curve.getPointAt(clamp(u));

  return { stage, lights, orbit, aim, draw, project, info, col, v, mat, glow, tex, sphere, box, cyl, cone, torus, plane, disc, tube, ring, arrow, points, setPoint, grid, ground, globe, latLon, surface, setSurface, bars, setBars, reveal, along, DEG };
})();
