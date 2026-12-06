"""clutter: desk + shelf props. Poly Haven models are CC0 (credited in SPEC.md)."""
import bpy, math
from common import *
from layout import *
def ph(asset, name, longest=None, height=None, loc=(0, 0, 0), rz=0, t=None):
    try:
        e = polyhaven(asset); e.name = name
        fit(e, longest=longest, height=height); e.location = loc; e.rotation_euler = (0, 0, math.radians(rz))
        if t is not None: register(e, t)
        return e
    except Exception as ex:
        print("[clutter] failed", asset, ex)
def can(name, loc, color, t):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.0265, depth=0.135, vertices=48); o = bpy.context.object; o.name = name
    for v in o.data.vertices: v.co.z += 0.0675
    o.location = loc; bpy.ops.object.shade_smooth()
    assign(o, mat(name + "_m", color, rough=0.25, metal=0.7)); register(o, t); return o
def build():
    # desk, front to back (0.20-1.05 s)
    can("clutter_can", (0.22, -0.21, 0), (0.95, 0.15, 0.55), 0.25)
    ph("portable_cassette_player", "clutter_cassette", longest=0.14, loc=(-0.40, -0.02, 0), rz=-35, t=0.30)
    ph("cheiridopsis_succulent", "clutter_succulent", height=0.11, loc=(0.50, 0.08, 0), t=0.40)
    ph("spray_paint_bottles", "clutter_spray", longest=0.16, loc=(-0.50, 0.40, 0), rz=20, t=0.70)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.04, depth=0.095, vertices=48); mug = bpy.context.object; mug.name = "clutter_mug"
    for v in mug.data.vertices: v.co.z += 0.0475
    mug.location = (-0.26, 0.10, 0); bpy.ops.object.shade_smooth(); assign(mug, mat("clutter_mug_m", (0.0, 0.75, 0.8), rough=0.2, coat=0.6))
    register(mug, 0.85)
    ph("alarm_clock_01", "clutter_clock", height=0.09, loc=(-0.58, 0.32, 0), rz=25, t=1.00)
    # shelf items (1.80-2.10 s)
    z = SHELF["z"]
    ph("potted_plant_01", "clutter_plant", height=0.26, loc=(-0.40, 0.48, z), t=1.80)
    ph("decorative_book_set_01", "clutter_books", longest=0.22, loc=(-0.10, 0.49, z), t=1.90)
    ph("vintage_video_camera", "clutter_camcorder", longest=0.16, loc=(0.18, 0.47, z), rz=-30, t=2.05)
