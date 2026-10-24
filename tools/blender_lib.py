"""Runs inside Blender (imported by an episode's blender.py; tools/blender.py starts Blender and sets things up).

An episode's blender.py builds its 3D models once, then declares shots. A shot covers one scene of the film (the hero
scene that draws it, or the title / statement scene that draws HERO.moment); every frame of that scene is rendered
to a transparent PNG, posed by a function of the scene's time — the same rule as hero.js: pose everything from T,
never accumulate. The engine draws the frames back with render3d() and pins 2D labels to anchor() points.

    import vm
    gold = vm.mat('gold', (0.85, 0.55, 0.16), metal=0.8, rough=0.26)
    gear = vm.bevel_gear('ring', 37, cone=1.2, r=0.3, width=0.06, mat=gold)
    vm.studio()
    def pose(T):                       # T: the scene's clock (T.t, T.u, T.dur, T.beat(i), T.B(i), T.F(i, f), T.W(i, '词'))
        gear.rotation_euler.x = T.u * 2.0
        vm.look((4, -6, 3), (0, 0, 0), lens=50)
    vm.shot('axle', pose, anchors={'ring': gear})
    vm.still('cover', pose_cover, size=(1200, 1200))
    vm.run()

Output per shot: build/blender/<name>/f0001.png ... and meta.json {fps, t0, frames, w, h, rect, anchors, sig}.
"""
import bpy, math, json, os, sys, hashlib, time
from pathlib import Path
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view

ARGS = json.loads(os.environ['VM_BLENDER_ARGS'])
EP = Path(ARGS['ep'])
TL = json.loads((EP / 'build/timeline.json').read_text())
OUT = EP / 'build/blender'
FPS = TL['fps']
W, H = (1080, 1920) if TL['meta'].get('format', 'portrait') == 'portrait' else (1920, 1080)
SAFE_RECT = (0, 240, W, 1100) if H > W else (0, 0, W, 930)      # default rect a shot is drawn into (content area above the subtitles)
DRAFT = ARGS.get('draft', False)
SHOTS, STILLS = [], []

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE_NEXT'
scene.eevee.taa_render_samples = 12 if DRAFT else 32
scene.render.film_transparent = True
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.compression = 40
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.render.fps = FPS
try:
    scene.eevee.use_shadows = True; scene.eevee.use_raytracing = False
except AttributeError:
    pass


def raytrace(on=True):
    """Screen-space ray tracing (sharper reflections on glass and polished metal). Off by default: it roughly doubles the
    time per frame, more on big reflective floors."""
    scene.eevee.use_raytracing = on
bpy.context.preferences.edit.keyframe_new_interpolation_type = 'LINEAR'


# ---------------------------------------------------------------- materials and shapes
def mat(name, color, metal=0.0, rough=0.5, emission=0.0, alpha=1.0, coat=0.0):
    """Principled material. color: (r, g, b) in 0..1 (linear) or '#RRGGBB' (sRGB)."""
    if isinstance(color, str):
        c = color.lstrip('#'); color = tuple(((int(c[i:i + 2], 16) / 255) ** 2.2) for i in (0, 2, 4))
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Metallic'].default_value = metal
    b.inputs['Roughness'].default_value = rough
    b.inputs['Emission Color'].default_value = (*color, 1)
    b.inputs['Emission Strength'].default_value = emission
    b.inputs['Coat Weight'].default_value = coat
    if alpha < 1:
        b.inputs['Alpha'].default_value = alpha; m.surface_render_method = 'BLENDED'
    return m


def set_alpha(m, a):
    """Fade a material (call from pose). Blended rendering is switched on once, the first time it is needed."""
    b = m.node_tree.nodes['Principled BSDF']; b.inputs['Alpha'].default_value = max(0.0, min(1.0, a))
    if a < 0.999 and m.surface_render_method != 'BLENDED':
        m.surface_render_method = 'BLENDED'


def link(name, data=None, parent=None):
    o = bpy.data.objects.new(name, data); scene.collection.objects.link(o)
    if parent is not None: o.parent = parent
    return o


def empty(name, parent=None, loc=(0, 0, 0)):
    o = link(name, None, parent); o.location = loc; return o


def _mesh(name, verts, faces, m, parent):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    o = link(name, me, parent)
    if m: o.data.materials.append(m)
    return o


def bevel(o, width=0.01, segments=3):
    b = o.modifiers.new('bevel', 'BEVEL'); b.width = width; b.segments = segments; b.limit_method = 'ANGLE'
    o.modifiers.new('normals', 'WEIGHTED_NORMAL').keep_sharp = True
    return o


def smooth(o, angle=40):
    for p in o.data.polygons: p.use_smooth = True
    try:
        o.modifiers.new('autosmooth', 'NODES').node_group = bpy.data.node_groups['Smooth by Angle']
    except Exception:
        pass
    return o


def _add(op, name, m, parent, loc, rot, **kw):
    getattr(bpy.ops.mesh, op)(**kw)
    o = bpy.context.object; o.name = name
    if m: o.data.materials.append(m)
    if parent is not None: o.parent = parent
    o.location = loc; o.rotation_euler = rot
    return o


AXIS_ROT = {'X': (0, math.pi / 2, 0), 'Y': (math.pi / 2, 0, 0), 'Z': (0, 0, 0)}


def box(name, size, loc=(0, 0, 0), m=None, parent=None, bev=0.01):
    o = _add('primitive_cube_add', name, m, parent, loc, (0, 0, 0), size=1)
    o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return bevel(o, bev) if bev else o


def cyl(name, r, depth, loc=(0, 0, 0), m=None, axis='Z', parent=None, verts=64, r2=None, bev=0.004):
    if r2 is None:
        o = _add('primitive_cylinder_add', name, m, parent, loc, AXIS_ROT[axis], radius=r, depth=depth, vertices=verts)
    else:
        o = _add('primitive_cone_add', name, m, parent, loc, AXIS_ROT[axis], radius1=r, radius2=r2, depth=depth, vertices=verts)
    smooth(o)
    return bevel(o, bev) if bev else o


def sphere(name, r, loc=(0, 0, 0), m=None, parent=None, seg=64):
    return smooth(_add('primitive_uv_sphere_add', name, m, parent, loc, (0, 0, 0), radius=r, segments=seg, ring_count=seg // 2))


def torus(name, R, r, loc=(0, 0, 0), m=None, axis='Z', parent=None, seg=96):
    return smooth(_add('primitive_torus_add', name, m, parent, loc, AXIS_ROT[axis], major_radius=R, minor_radius=r, major_segments=seg, minor_segments=16))


def tube(name, points, r, m=None, parent=None, closed=False):
    """A round wire through `points` (a curve with a bevel)."""
    cu = bpy.data.curves.new(name, 'CURVE'); cu.dimensions = '3D'; cu.bevel_depth = r; cu.bevel_resolution = 4
    sp = cu.splines.new('POLY'); sp.points.add(len(points) - 1); sp.use_cyclic_u = closed
    for p, q in zip(sp.points, points): p.co = (*q, 1)
    o = link(name, cu, parent)
    if m: o.data.materials.append(m)
    return o


def lathe(name, profile, m=None, axis='Z', parent=None, seg=96, loc=(0, 0, 0)):
    """Revolve a (radius, height) profile about the local Z axis, then point that axis along `axis`."""
    verts, faces, n = [], [], len(profile)
    for i in range(seg):
        a = 2 * math.pi * i / seg
        verts += [(r * math.cos(a), r * math.sin(a), z) for r, z in profile]
    for i in range(seg):
        j = (i + 1) % seg
        for k in range(n - 1):
            faces.append((i * n + k, j * n + k, j * n + k + 1, i * n + k + 1))
    o = _mesh(name, verts, faces, m, parent); smooth(o); o.location = loc; o.rotation_euler = AXIS_ROT[axis]
    return o


def bevel_gear(name, teeth, cone, r, width, m=None, parent=None, phase=0.0, depth=None, bore=0.0):
    """A straight bevel gear on the local +Z axis, its cone apex at the origin (so meshing gears share the apex).

    cone:  pitch-cone half angle (radians). Two gears with t1, t2 teeth on perpendicular shafts mesh when
           cone1 = atan(t1 / t2) and cone2 = atan(t2 / t1).
    r:     pitch radius at the outer (heel) end; width: face width measured along the cone; phase: tooth phase (radians).
    The teeth sit on the cone surface and point toward the apex, tapering with it (a readable approximation of an
    octoid tooth, not a machining profile)."""
    L = r / math.sin(cone)                     # cone distance at the heel
    h = depth if depth is not None else 2.25 * (2 * math.pi * r / teeth) / math.pi / 2   # tooth depth at the heel (about one module)
    prof = [(0.0, -0.5), (0.16, -0.5), (0.34, 0.5), (0.66, 0.5), (0.84, -0.5)]          # (fraction of pitch, -0.5 root .. 0.5 tip)
    samp = len(prof) * teeth
    def pt(i, s, out):
        k, f = divmod(i, len(prof)); a = 2 * math.pi * (k + prof[f][0]) / teeth + phase
        d = s / L                               # tooth size shrinks toward the apex
        off = prof[f][1] * h * d if out else (-0.5 * h * d - 0.6 * h * d)   # tooth surface / back of the gear blank
        rr = s * math.sin(cone) + off * math.cos(cone)
        zz = s * math.cos(cone) - off * math.sin(cone)
        return (rr * math.cos(a), rr * math.sin(a), zz)
    rings = [(L, True), (L - width, True), (L - width, False), (L, False)]
    verts = [pt(i, s, o) for s, o in rings for i in range(samp)]
    faces = []
    for ring in range(4):
        nxt = (ring + 1) % 4
        for i in range(samp):
            j = (i + 1) % samp
            faces.append((ring * samp + i, ring * samp + j, nxt * samp + j, nxt * samp + i))
    o = _mesh(name, verts, faces, m, parent); bevel(o, 0.06 * h, 2)
    if bore:                                    # a hub sleeve on the shaft, behind the teeth
        hub = cyl(name + ' hub', bore, width * 0.9, (0, 0, (L - width * 0.55) * math.cos(cone)), m, 'Z', o, 48)
    return o


def spur_ring(name, teeth, r_in, r_out, thick, m=None, parent=None, phase=0.0):
    """A flat toothed ring in the local XY plane (a ring gear seen face-on), teeth on the outside."""
    prof = [(0.0, 0), (0.18, 0), (0.34, 1), (0.66, 1), (0.82, 0)]
    samp = len(prof) * teeth; h = (2 * math.pi * r_out / teeth) * 0.55
    outer = []
    for i in range(samp):
        k, f = divmod(i, len(prof)); a = 2 * math.pi * (k + prof[f][0]) / teeth + phase; rr = r_out - h + h * prof[f][1]
        outer.append((rr * math.cos(a), rr * math.sin(a)))
    inner = [(r_in * math.cos(2 * math.pi * i / samp + phase), r_in * math.sin(2 * math.pi * i / samp + phase)) for i in range(samp)]
    verts = [(*p, z) for z in (-thick / 2, thick / 2) for p in outer] + [(*p, z) for z in (-thick / 2, thick / 2) for p in inner]
    faces, n = [], samp
    for i in range(n):
        j = (i + 1) % n
        faces += [(i, j, n + j, n + i), (2 * n + j, 2 * n + i, 3 * n + i, 3 * n + j), (n + i, n + j, 3 * n + j, 3 * n + i), (j, i, 2 * n + i, 2 * n + j)]
    o = _mesh(name, verts, faces, m, parent); bevel(o, 0.08 * h, 2)
    return o


# ---------------------------------------------------------------- light and camera
cam = link('camera', bpy.data.cameras.new('camera')); scene.camera = cam
cam.data.lens = 50; cam.data.clip_start = 0.01; cam.data.clip_end = 400


def look(position, target, lens=None, ortho=None, roll=0.0):
    """Put the camera at `position` looking at `target`. lens in mm (perspective) or ortho = view height in scene units."""
    cam.location = position
    d = Vector(target) - Vector(position)
    cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
    if roll: cam.rotation_euler.rotate_axis('Z', roll)
    if ortho:
        cam.data.type = 'ORTHO'; cam.data.ortho_scale = ortho
    else:
        cam.data.type = 'PERSP'
        if lens: cam.data.lens = lens


def orbit(az, el, dist, target=(0, 0, 0), lens=None):
    """Camera on a sphere around target: azimuth from -Y toward +X, elevation in degrees (Blender is Z-up)."""
    a, e = math.radians(az), math.radians(el)
    p = (target[0] + dist * math.cos(e) * math.sin(a), target[1] - dist * math.cos(e) * math.cos(a), target[2] + dist * math.sin(e))
    look(p, target, lens)


def area(name, loc, power, size, color=(1, 1, 1), target=(0, 0, 0)):
    o = link(name, bpy.data.lights.new(name, 'AREA')); o.location = loc
    o.data.energy = power; o.data.shape = 'DISK'; o.data.size = size; o.data.color = color
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    return o


def studio(key=1000, warm=(1, 0.72, 0.45), cool=(0.4, 0.7, 1), ambient=0.35, target=(0, 0, 0), scale=1.0):
    """Soft key from the front-left above, a warm and a cool rim from behind, a dim even world light (no visible sky:
    the film is transparent, the episode's look shows through)."""
    t = Vector(target)
    area('key', t + Vector((-3, -4, 5)) * scale, key * scale ** 2, 5 * scale, (1, 0.97, 0.93), target)
    area('fill', t + Vector((4, -3, 1.5)) * scale, key * 0.35 * scale ** 2, 6 * scale, (0.85, 0.9, 1), target)
    area('rim warm', t + Vector((-4, 4, 3)) * scale, key * 0.9 * scale ** 2, 4 * scale, warm, target)
    area('rim cool', t + Vector((4, 4, 2)) * scale, key * 0.9 * scale ** 2, 4 * scale, cool, target)
    w = bpy.data.worlds.new('world'); w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.6, 0.65, 0.75, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = ambient
    scene.world = w


def shadow_catcher(size=40, z=0.0):
    """An invisible floor that only keeps the shadows falling on it. Cycles only: Eevee renders it as an ordinary
    (white) floor, so do not use it with the default Eevee renderer."""
    o = _add('primitive_plane_add', 'shadow catcher', None, None, (0, 0, z), (0, 0, 0), size=size)
    o.is_shadow_catcher = True
    return o


def show(o, visible):
    """Show / hide an object and its children (for this frame)."""
    for x in [o, *o.children_recursive]:
        if not x.get('helper'): x.hide_render = not visible


def helper(o):
    """Mark an object as a helper (a boolean cutter, a guide): never rendered, and show() leaves it alone."""
    o['helper'] = True; o.hide_viewport = False
    # not hide_render: an animation render builds its scene once without the hidden objects, so a cutter that moves would
    # stop driving its boolean. It stays in the render, invisible to the camera, shadows and reflections instead.
    o.hide_render = False
    for k in ('visible_camera', 'visible_shadow', 'visible_diffuse', 'visible_glossy', 'visible_transmission', 'visible_volume_scatter'):
        if hasattr(o, k): setattr(o, k, False)
    o.display_type = 'WIRE'
    return o


def apply_modifiers(o):
    """Bake an object's modifier stack into its mesh (do this for anything that does not change while animating)."""
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)
    return o


# ---------------------------------------------------------------- the scene clock (mirrors sceneContext in engine/main.js)
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def io(x): x = clamp(x); return 4 * x ** 3 if x < 0.5 else 1 - (-2 * x + 2) ** 3 / 2
def out(x): x = clamp(x); return 1 - (1 - x) ** 3
def lerp(a, b, t): return a + (b - a) * t
def mix(a, b, t): return tuple(lerp(x, y, t) for x, y in zip(a, b))


class Clock:
    def __init__(self, sc, t):
        self.sc, self.t = sc, t
        self.cues = [TL['cues'][c] for c in sc['cues']]
        self.u, self.dur, self.t0, self.t1 = t - sc['t0'], sc['t1'] - sc['t0'], sc['t0'], sc['t1']
    def cue(self, i): return self.cues[int(clamp(i, 0, len(self.cues) - 1))]
    def beat(self, i): return self.cue(i)['t0']
    def B(self, i, dur=0.5, delay=0.0): return clamp((self.t - self.beat(i) - delay) / dur)
    def F(self, i, f, dur=0.5): c = self.cue(i); return clamp((self.t - c['t0'] - c['dur'] * f) / dur)
    def p(self, time, dur=0.5): return clamp((self.t - time) / dur)
    def W(self, i, word, dur=0.5, nth=0):
        c = self.cue(i); say = c.get('say', ''); k = -1
        for _ in range(nth + 1):
            k = say.find(word, k + 1)
            if k < 0: raise ValueError(f'T.W: "{word}" is not in the say of scene {self.sc["idx"]} cue {i}: {say}')
        ct = c.get('ct'); at = ct[k] if ct and len(ct) == len(say) else c['dur'] * k / max(1, len(say))
        return clamp((self.t - c['t0'] - at) / dur)


def scene_of(which):
    """A scene by index, by hero name, or 'moment' / 'close' (the title / statement scene that draws HERO.moment)."""
    scs = TL['scenes']
    if isinstance(which, int): return scs[which]
    if which == 'moment': return next(s for s in scs if s['type'] == 'title')
    if which == 'close': return next(s for s in reversed(scs) if s['type'] == 'statement')
    return next(s for s in scs if s['type'] == 'hero' and s['props'].get('name') == which)


# ---------------------------------------------------------------- shots
def shot(name, pose, scene_ref=None, anchors=None, rect=None, step=1):
    """Render every frame of a scene. scene_ref: index, hero name, 'moment' or 'close' (default: the hero named `name`).
    anchors: {label: object or callable(T) -> (x, y, z)} whose screen positions are recorded per frame.
    rect: (x, y, w, h) in film pixels the frames are drawn into (default: the content area). step: render every n-th frame."""
    SHOTS.append(dict(name=name, pose=pose, sc=scene_of(scene_ref if scene_ref is not None else name), anchors=anchors or {}, rect=rect or SAFE_RECT, step=step))


def still(name, pose, size=(1200, 1200)):
    """One frame (a cover subject, a poster): pose(None) sets it up."""
    STILLS.append(dict(name=name, pose=pose, size=size))


def _project(a, T):
    p = a(T) if callable(a) else a.matrix_world.translation
    v = world_to_camera_view(scene, cam, Vector(p))
    return [round(v.x, 5), round(1 - v.y, 5), 1 if v.z < 0 else 0]


def _src():
    return hashlib.sha1(Path(ARGS['script']).read_bytes() + Path(__file__).read_bytes()).hexdigest()[:12]


def _timing(sc):
    return [round(sc['t0'], 3), round(sc['t1'], 3), [round(TL['cues'][c]['t0'], 3) for c in sc['cues']]]


def _sig(extra):
    src = Path(ARGS['script']).read_bytes() + Path(__file__).read_bytes()
    return hashlib.sha1(src + json.dumps(extra, sort_keys=True).encode() + (b'draft' if DRAFT else b'')).hexdigest()[:12]


def run():
    only = set(ARGS.get('only') or [])
    OUT.mkdir(parents=True, exist_ok=True)
    for s in SHOTS:
        if only and s['name'] not in only: continue
        sc = s['sc']; x, y, w, h = s['rect']
        t0 = max(0.0, sc['t0'] - 0.5); t1 = min(TL['total'], sc['t1'] + 0.6)
        n = int(math.ceil((t1 - t0) * FPS)) + 1
        timing = [sc['t0'], sc['t1'], [TL['cues'][c]['t0'] for c in sc['cues']], [TL['cues'][c]['dur'] for c in sc['cues']]]
        sig = _sig([s['name'], timing, s['rect'], s['step'], ARGS.get('stills')])
        d = OUT / s['name']; meta_f = d / 'meta.json'
        if meta_f.exists() and json.loads(meta_f.read_text()).get('sig') == sig and not ARGS.get('force'):
            print(f'SHOT {s["name"]}: up to date ({n} frames)', flush=True); continue
        d.mkdir(parents=True, exist_ok=True)
        for f in d.glob('f*.png'): f.unlink()
        scene.render.resolution_x, scene.render.resolution_y = (w // 2, h // 2) if DRAFT else (w, h)
        scene.render.resolution_percentage = 100
        frames = range(n)
        if ARGS.get('stills'): frames = sorted({int(clamp(round((tt - t0) * FPS), 0, n - 1)) for tt in ARGS['stills'] if t0 <= tt <= t1})
        anchors = {k: [None] * n for k in s['anchors']}
        t_start = time.time(); done = 0
        if ARGS.get('stills'):                                  # a handful of frames: pose and render each one
            for i in frames:
                T = Clock(sc, t0 + i / FPS); s['pose'](T); bpy.context.view_layer.update()
                for k, a in s['anchors'].items(): anchors[k][i] = _project(a, T)
                scene.render.filepath = str(d / f'f{i + 1:04d}.png'); bpy.ops.render.render(write_still=True); done += 1
        else:                                                   # the whole shot as one animation render: the scene stays on the GPU between frames
            clock = {}
            def pre(scn, *_):                                     # pose, then read the anchors off the posed (original) objects right away
                i = scn.frame_current - 1; T = Clock(sc, t0 + i / FPS); s['pose'](T)
                bpy.context.view_layer.update()
                for k, a in s['anchors'].items(): anchors[k][i] = _project(a, T)
                clock['i'] = i
            def post(scn, *_):
                i = clock['i']
                if (i + 1) % 150 == 0: print(f'SHOT {s["name"]}: {i + 1}/{n} frames, {time.time() - t_start:.0f}s', flush=True)
            bpy.app.handlers.frame_change_pre.append(pre); bpy.app.handlers.frame_change_post.append(post)
            scene.frame_start, scene.frame_end, scene.frame_step = 1, n, s['step']
            scene.render.filepath = str(d / 'f')
            try:
                assert bpy.ops.render.render(animation=True) == {'FINISHED'}
            finally:
                bpy.app.handlers.frame_change_pre.remove(pre); bpy.app.handlers.frame_change_post.remove(post)
            if (n - 1) % s['step']:                             # a draft still ends on the last frame
                T = Clock(sc, t0 + (n - 1) / FPS); s['pose'](T); bpy.context.view_layer.update()
                for k, a in s['anchors'].items(): anchors[k][n - 1] = _project(a, T)
                scene.render.filepath = str(d / f'f{n:04d}.png'); bpy.ops.render.render(write_still=True)
            done = len(list(d.glob('f*.png')))
        # frames skipped by `step` (drafts) reuse the previous rendered one
        have = sorted(int(p.stem[1:]) - 1 for p in d.glob('f*.png'))
        for k in anchors:
            last = None
            for i in range(n):
                if anchors[k][i] is None: anchors[k][i] = last
                else: last = anchors[k][i]
        meta = dict(fps=FPS, t0=t0, frames=n, have=have, w=w, h=h, rect=[x, y, w, h], draft=DRAFT, anchors=anchors, sig=sig if not ARGS.get('stills') else None,
                    scene=sc['idx'], src=_src(), timing=_timing(sc), partial=bool(ARGS.get('stills')))
        meta_f.write_text(json.dumps(meta))
        print(f'SHOT {s["name"]}: {done} frames rendered in {time.time() - t_start:.0f}s', flush=True)
    for s in STILLS:
        if only and s['name'] not in only: continue
        d = OUT / s['name']; d.mkdir(parents=True, exist_ok=True)
        w, h = s['size']; scene.render.resolution_x, scene.render.resolution_y = (w, h)
        s['pose'](None); bpy.context.view_layer.update()
        scene.render.filepath = str(d / 'f0001.png'); bpy.ops.render.render(write_still=True)
        (d / 'meta.json').write_text(json.dumps(dict(fps=FPS, t0=0, frames=1, have=[0], w=w, h=h, rect=None, still=True, anchors={}, sig=None, src=_src())))
        print(f'STILL {s["name"]}: done', flush=True)
    if ARGS.get('blend'):
        bpy.ops.wm.save_as_mainfile(filepath=str(EP / 'build/blender/scene.blend'))
    print('BLENDER_DONE', flush=True)
