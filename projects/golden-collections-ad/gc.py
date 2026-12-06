# Golden Collections perfume promo — Blender 5.3, Cycles CPU
# blender -b -P gc.py -- [still F1,F2,...] | [anim START END PCT SAMPLES]
import bpy, math, sys, os
from mathutils import Vector
D = os.path.dirname(os.path.abspath(__file__)); A = os.path.join(D, 'assets')
argv = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = 30; sc.frame_start = 1; sc.frame_end = 600
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920

def mat(name, **kw):
    m = bpy.data.materials.new(name); nt = m.node_tree
    b = nt.nodes.get('Principled BSDF')
    for k, v in kw.items():
        b.inputs[k].default_value = v
    return m, nt, b

def obj_box(name, size, loc, bevel=0.03, seg=6, m=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    md = o.modifiers.new('bev', 'BEVEL'); md.width = bevel; md.segments = seg; md.limit_method = 'NONE'
    bpy.ops.object.shade_smooth()
    if m: o.data.materials.append(m)
    return o

GOLD = (1.0, 0.62, 0.20, 1)
# ---------- materials
glass, _, gb = mat('glass', **{'Base Color': (1, 1, 1, 1), 'Roughness': 0.015, 'IOR': 1.52, 'Transmission Weight': 1.0})
liq, _, lb = mat('liquid', **{'Base Color': (1.0, 0.62, 0.22, 1), 'Roughness': 0.0, 'IOR': 1.36, 'Transmission Weight': 1.0})
gold, gnt, gob = mat('gold', **{'Base Color': GOLD, 'Metallic': 1.0, 'Roughness': 0.16, 'Anisotropic': 0.5})
blackg, bnt, bb = mat('black_gloss', **{'Base Color': (0.006, 0.005, 0.005, 1), 'Roughness': 0.12, 'Coat Weight': 0.6})
floor_m, _, fb = mat('floor', **{'Base Color': (0.004, 0.004, 0.004, 1), 'Roughness': 0.28})
back_m, _, kb = mat('backdrop', **{'Base Color': (0.06, 0.035, 0.015, 1), 'Roughness': 0.9})
# subtle marble veins on plinth
n = bnt.nodes; tex = n.new('ShaderNodeTexNoise'); tex.inputs['Scale'].default_value = 6; tex.inputs['Detail'].default_value = 12
bump = n.new('ShaderNodeBump'); bump.inputs['Strength'].default_value = 0.05
bnt.links.new(tex.outputs['Fac'], bump.inputs['Height']); bnt.links.new(bump.outputs['Normal'], bb.inputs['Normal'])

def decal_mat(name, img, rough=0.2):
    m, nt, b = mat(name, **{'Base Color': GOLD, 'Metallic': 1.0, 'Roughness': rough})
    t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(os.path.join(A, img)); t.extension = 'CLIP'
    tr = nt.nodes.new('ShaderNodeBsdfTransparent'); mix = nt.nodes.new('ShaderNodeMixShader')
    out = nt.nodes.get('Material Output')
    nt.links.new(t.outputs['Alpha'], mix.inputs['Fac'])
    nt.links.new(tr.outputs[0], mix.inputs[1]); nt.links.new(b.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs['Surface'])
    return m

# ---------- bottle
obj_box('bottle', (0.62, 0.26, 0.78), (0, 0, 0.39), bevel=0.05, m=glass)
obj_box('liquid', (0.52, 0.17, 0.60), (0, 0, 0.36), bevel=0.035, m=liq)
bpy.ops.mesh.primitive_cylinder_add(radius=0.075, depth=0.06, location=(0, 0, 0.81), vertices=64)
c = bpy.context.object; c.data.materials.append(gold); bpy.ops.object.shade_smooth()
cap = obj_box('cap', (0.36, 0.21, 0.21), (0, 0, 0.945), bevel=0.02, m=gold)
cap2 = obj_box('cap_inner', (0.26, 0.215, 0.11), (0, 0, 0.945), bevel=0.01, m=blackg)
# gold monogram printed on the glass front
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.1312, 0.43), rotation=(math.radians(90), 0, 0))
p = bpy.context.object; p.scale = (0.30 * 344 / 440, 0.30, 1); p.data.materials.append(decal_mat('mono', 'mono_mask.png', 0.18))
# plinth + floor + backdrop
bpy.ops.mesh.primitive_cylinder_add(radius=0.62, depth=0.26, location=(0, 0, -0.13), vertices=128)
pl = bpy.context.object; pl.data.materials.append(blackg); bpy.ops.object.shade_smooth()
md = pl.modifiers.new('bev', 'BEVEL'); md.width = 0.012; md.segments = 4
bpy.ops.mesh.primitive_plane_add(size=40, location=(0, 0, -0.26)); bpy.context.object.data.materials.append(floor_m)
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 4.0, 2.0), rotation=(math.radians(90), 0, 0))
bk = bpy.context.object; bk.scale = (14, 8, 1); bk.data.materials.append(back_m)

# ---------- end card (far away, own little stage)
bpy.ops.mesh.primitive_plane_add(size=1, location=(30, 0, 1.0), rotation=(math.radians(90), 0, 0))
lg = bpy.context.object; lg.scale = (1.6, 1.6, 1); lg.data.materials.append(decal_mat('logo', 'logo_mask.png', 0.16))
bpy.ops.mesh.primitive_plane_add(size=1, location=(30, 0.02, 1.0), rotation=(math.radians(90), 0, 0))
bpy.context.object.scale = (8, 8, 1); bpy.context.object.data.materials.append(floor_m)

# ---------- world
w = bpy.data.worlds.new('w'); sc.world = w
w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.0015, 0.0012, 0.001, 1)

def area(name, loc, target, size, power, color, shape='RECTANGLE', size_y=None):
    l = bpy.data.lights.new(name, 'AREA'); l.energy = power; l.color = color; l.shape = shape
    l.size = size; l.size_y = size_y or size
    o = bpy.data.objects.new(name, l); sc.collection.objects.link(o); o.location = loc
    tr = o.constraints.new('TRACK_TO'); e = bpy.data.objects.new(name + '_t', None); sc.collection.objects.link(e); e.location = target
    tr.target = e; tr.track_axis = 'TRACK_NEGATIVE_Z'; tr.up_axis = 'UP_Y'
    o.visible_camera = False
    return o
area('rimL', (-1.3, 0.9, 0.7), (0, 0, 0.5), 0.12, 260, (1.0, 0.74, 0.42), size_y=2.2)
area('rimR', (1.3, 0.9, 0.7), (0, 0, 0.5), 0.12, 220, (1.0, 0.93, 0.84), size_y=2.2)
area('top', (0, 0.2, 2.6), (0, 0, 0.5), 1.2, 90, (1.0, 0.95, 0.88))
area('fill', (0.4, -2.5, 0.8), (0, 0, 0.5), 1.5, 14, (1.0, 0.9, 0.8))
sweep = area('sweep', (-2.0, -1.0, 0.6), (0, 0, 0.6), 0.06, 420, (1.0, 0.86, 0.62), size_y=2.6)
sweep.constraints.clear(); sweep.rotation_euler = (math.radians(90), 0, 0)
halo = bpy.data.lights.new('halo', 'SPOT'); halo.energy = 900; halo.color = (1.0, 0.62, 0.25); halo.spot_size = math.radians(70); halo.spot_blend = 1.0
ho = bpy.data.objects.new('halo', halo); sc.collection.objects.link(ho); ho.location = (0, 1.6, 1.0); ho.rotation_euler = (math.radians(-90), 0, 0)
# end-card sweep
es = area('endsweep', (28.5, -1.2, 1.0), (30, 0, 1.0), 0.08, 300, (1.0, 0.88, 0.66), size_y=3.0)
es.constraints.clear(); es.rotation_euler = (math.radians(90), 0, 0)
area('endfill', (30, -3, 2.0), (30, 0, 1.0), 2.0, 70, (1.0, 0.92, 0.8))

def kf(o, path, pairs, interp='BEZIER'):
    for f, v in pairs:
        setattr(o, path, v); o.keyframe_insert(path, frame=f)
# sweep passes: shot1, shot3, end card
kf(sweep, 'location', [(1, (-1.6, -1.0, 0.6)), (114, (1.6, -1.0, 0.6)), (241, (-1.4, -1.0, 0.7)), (348, (1.4, -1.0, 0.7)), (349, (0, -3, 3))])
kf(es, 'location', [(463, (28.4, -1.0, 1.0)), (560, (31.6, -1.0, 1.0))])

# ---------- gold dust (particles)
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.0035, location=(0, 0, -50))
dust = bpy.context.object
dm, dnt, db = mat('dust', **{'Base Color': GOLD, 'Emission Color': (1.0, 0.7, 0.3, 1), 'Emission Strength': 14.0})
dust.data.materials.append(dm)
bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.1, 0.7)); em = bpy.context.object; em.scale = (2.8, 1.6, 1.8)
ps = em.modifiers.new('ps', 'PARTICLE_SYSTEM').particle_system.settings
ps.count = 700; ps.frame_start = -200; ps.frame_end = -199; ps.lifetime = 2000; ps.emit_from = 'VOLUME'
ps.normal_factor = 0; ps.factor_random = 0.02; ps.brownian_factor = 0.08; ps.effector_weights.gravity = -0.004
ps.render_type = 'OBJECT'; ps.instance_object = dust; ps.particle_size = 1.0; ps.size_random = 0.7
em.show_instancer_for_render = False; em.show_instancer_for_viewport = False

# ---------- cameras + markers
def cam(name, lens, fstop, focus):
    c = bpy.data.cameras.new(name); c.lens = lens; c.dof.use_dof = True; c.dof.aperture_fstop = fstop; c.dof.focus_distance = focus
    c.sensor_width = 36
    o = bpy.data.objects.new(name, c); sc.collection.objects.link(o); return o
def look(o, loc, tgt, roll=0):
    o.location = loc; d = Vector(tgt) - Vector(loc)
    q = d.to_track_quat('-Z', 'Y'); o.rotation_euler = q.to_euler(); o.rotation_euler.rotate_axis('Z', math.radians(roll))
def keycam(o, f, loc, tgt, roll=0):
    look(o, loc, tgt, roll); o.keyframe_insert('location', frame=f); o.keyframe_insert('rotation_euler', frame=f)
c1 = cam('c1', 70, 2.0, 1.45); keycam(c1, 1, (0.95, -1.15, 0.82), (0.12, 0, 0.62), -4); keycam(c1, 114, (0.45, -1.38, 0.74), (0.08, 0, 0.6), 1)
c2 = cam('c2', 50, 2.8, 2.2)
for i, f in enumerate(range(115, 241, 21)):
    a = math.radians(-38 + 48 * (f - 115) / 125)
    keycam(c2, f, (2.2 * math.sin(a), -2.2 * math.cos(a), 0.62 - 0.12 * (f - 115) / 125), (0, 0, 0.48))
c3 = cam('c3', 85, 2.0, 0.7); keycam(c3, 241, (0.22, -1.62, 1.02), (0, 0, 0.80)); keycam(c3, 348, (0.05, -1.30, 0.92), (0, 0, 0.78))
c3.data.dof.keyframe_insert('focus_distance', frame=241); c3.data.dof.focus_distance = 1.48; c3.data.dof.keyframe_insert('focus_distance', frame=280)
c4 = cam('c4', 35, 4.0, 2.2); keycam(c4, 349, (0, -2.25, 0.10), (0, 0, 0.55)); keycam(c4, 462, (0, -1.72, 0.16), (0, 0, 0.57))
c5 = cam('c5', 50, 5.6, 4.6); keycam(c5, 463, (30, -4.8, 1.0), (30, 0, 1.0)); keycam(c5, 600, (30, -4.4, 1.0), (30, 0, 1.0))
for f, c in [(1, c1), (115, c2), (241, c3), (349, c4), (463, c5)]:
    m = sc.timeline_markers.new(c.name, frame=f); m.camera = c
sc.camera = c1

# ---------- render
r = sc.render; r.engine = 'CYCLES'
cy = sc.cycles; cy.device = 'CPU'; cy.samples = 48; cy.use_adaptive_sampling = True; cy.adaptive_threshold = 0.02
cy.use_denoising = True; cy.denoiser = 'OPENIMAGEDENOISE'
cy.max_bounces = 8; cy.transmission_bounces = 8; cy.glossy_bounces = 4; cy.diffuse_bounces = 2; cy.transparent_max_bounces = 8
cy.caustics_reflective = False; cy.caustics_refractive = False; cy.blur_glossy = 0.8
r.use_persistent_data = True
vs = sc.view_settings
try:
    vs.view_transform = 'AgX'; vs.look = 'AgX - Punchy'
except Exception:
    try: vs.look = 'Punchy'
    except Exception: pass
vs.exposure = 0.3
r.image_settings.file_format = 'PNG'

mode = argv[0] if argv else 'still'
if mode == 'still':
    r.resolution_percentage = int(argv[2]) if len(argv) > 2 else 75
    if len(argv) > 3: cy.samples = int(argv[3])
    for f in [int(x) for x in argv[1].split(',')]:
        sc.frame_set(f); r.filepath = os.path.join(D, 'stills', f'f{f:04d}.png'); bpy.ops.render.render(write_still=True)
else:
    s, e, pct, smp = int(argv[1]), int(argv[2]), int(argv[3]), int(argv[4])
    r.resolution_percentage = pct; cy.samples = smp
    sc.frame_start, sc.frame_end = s, e; r.filepath = os.path.join(D, 'frames', '')
    bpy.ops.render.render(animation=True)
