"""Master scene build. Owned by the lead.

Run headless:
  B=~/Applications/Blender.app/Contents/MacOS/Blender
  $B -b -P scene/build.py -- --mode clay   --frame 150 --pct 50 --out renders/test/clay.png
  $B -b -P scene/build.py -- --mode eevee  --frame 151 --pct 50 --only room,tech
  $B -b -P scene/build.py -- --mode cycles --frames 151-318
  $B -b -P scene/build.py -- --save renders/scene.blend      (just build + save, no render)

Timeline (one scene, 30 fps, 1440x2560):
  frames   1-150  clay shot  (0.00-4.97 s): camera LOCKED, objects grow in (Workbench, random colours)
  frames 151-318  final shot (5.00-10.60 s): same camera at frame 151, then the push-in (EEVEE/Cycles)
"""
import bpy, sys, os, importlib, argparse, math

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import common
importlib.reload(common)

MODULES = ["room", "tech", "clutter", "look"]   # look = lights, world, materials polish, camera move, compositor

argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
ap = argparse.ArgumentParser()
ap.add_argument("--mode", default="clay", choices=["clay", "eevee", "cycles", "none"])
ap.add_argument("--only", default="", help="comma list of modules to build (default all that exist)")
ap.add_argument("--frame", type=int, default=0)
ap.add_argument("--frames", default="", help="a-b range for animation")
ap.add_argument("--pct", type=int, default=100, help="resolution percentage")
ap.add_argument("--samples", type=int, default=0)
ap.add_argument("--out", default="")
ap.add_argument("--save", default="")
args = ap.parse_args(argv)

CLAY_END = 150
FINAL_START, FINAL_END = 151, 318

# ---------------------------------------------------------------- reset
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
sc.render.fps = common.FPS
sc.render.resolution_x, sc.render.resolution_y = 1440, 2560
sc.render.resolution_percentage = args.pct
sc.frame_start, sc.frame_end = 1, FINAL_END

# ---------------------------------------------------------------- camera (lead owns the base framing)
from layout import CAM_LOC, CAM_ROT, CAM_LENS
cam_data = bpy.data.cameras.new("Camera")
cam_data.lens = CAM_LENS
cam_data.sensor_fit = "AUTO"
cam_data.sensor_width = 36
cam_data.clip_start = 0.01
cam = bpy.data.objects.new("Camera", cam_data)
sc.collection.objects.link(cam)
sc.camera = cam
cam.location = CAM_LOC
cam.rotation_euler = CAM_ROT

# ---------------------------------------------------------------- modules
want = [m for m in (args.only.split(",") if args.only else MODULES) if m]
loaded = {}
for name in MODULES + [w for w in want if w not in MODULES]:
    if name not in want or not os.path.exists(os.path.join(HERE, name + ".py")):
        continue
    mod = importlib.import_module(name)
    importlib.reload(mod)
    loaded[name] = mod
    if hasattr(mod, "build"):
        mod.build()
    print(f"[build] module {name}: ok")

def action_fcurves(obj):
    """F-curves of obj's action; works on Blender 4 (action.fcurves) and 5 (layered/slotted actions)."""
    ad = obj.animation_data
    act = ad.action if ad else None
    if not act:
        return []
    if hasattr(act, "fcurves"):
        return list(act.fcurves)
    out = []
    for layer in act.layers:
        for strip in layer.strips:
            for cb in strip.channelbags:
                out += list(cb.fcurves)
    return out

# ---------------------------------------------------------------- grow-in animation (clay shot)
seen = set()
for item in sorted(common.BUILD, key=lambda i: i["order"]):
    o = bpy.data.objects.get(item["name"])
    if not o or o.name in seen:
        continue
    seen.add(o.name)
    full = tuple(o.scale)
    f0 = 1 + item["order"] * common.FPS
    f1 = f0 + max(2.0, item["grow"] * common.FPS)
    assert f1 <= CLAY_END, f"{o.name} finishes growing after the cut ({item['order']}s)"
    o.scale = (0, 0, 0); o.keyframe_insert("scale", frame=1)
    o.keyframe_insert("scale", frame=f0)
    o.scale = full; o.keyframe_insert("scale", frame=f1)
    for fc in action_fcurves(o):
        for kp in fc.keyframe_points:
            kp.interpolation = "CUBIC"
            kp.easing = "EASE_OUT"
print(f"[build] {len(seen)} grow-in objects registered")

# camera: locked through the clay shot; look.camera_move() animates frames FINAL_START..FINAL_END
from layout import CLAY_CAM_LOC, CLAY_CAM_ROT
from layout import CLAY_DRIFT_FROM, CLAY_DRIFT_END_FRAME
d = CLAY_DRIFT_FROM
cam.location = (CLAY_CAM_LOC[0] + d["dx"], CLAY_CAM_LOC[1] + d["dy"], CLAY_CAM_LOC[2])
cam.rotation_euler = (CLAY_CAM_ROT[0], CLAY_CAM_ROT[1], CLAY_CAM_ROT[2] + math.radians(d["yaw_deg"]))
cam.keyframe_insert("location", frame=1); cam.keyframe_insert("rotation_euler", frame=1)
cam.location, cam.rotation_euler = CLAY_CAM_LOC, CLAY_CAM_ROT
for f in (CLAY_DRIFT_END_FRAME, CLAY_END):
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
cam.location, cam.rotation_euler = CAM_LOC, CAM_ROT     # switch lands before the 151 shutter opens
for f in (CLAY_END + 0.55, FINAL_START):
    cam.keyframe_insert("location", frame=f); cam.keyframe_insert("rotation_euler", frame=f)
if "look" in loaded and hasattr(loaded["look"], "camera_move"):
    loaded["look"].camera_move(cam, FINAL_START, FINAL_END)

# the ref punches in ~30% on the cut (clay -> render). Same camera position, longer lens from frame 151.
from layout import CAM_LENS_FINAL
cam_data.lens = CAM_LENS; cam_data.keyframe_insert("lens", frame=CLAY_END)
cam_data.lens = CAM_LENS_FINAL; cam_data.keyframe_insert("lens", frame=CLAY_END + 0.55)  # before the 151 shutter opens (150.75)
for fc in action_fcurves(cam_data):
    if fc.data_path != "lens":      # Blender 5 shares one action between camera object + data: touch lens only
        continue
    for kp in fc.keyframe_points:
        kp.interpolation = "CONSTANT"
cam_data.lens = CAM_LENS

# ---------------------------------------------------------------- render setup
mode = args.mode
if mode == "clay":
    sc.render.engine = "BLENDER_WORKBENCH"
    sh = sc.display.shading
    sh.light = "STUDIO"
    sh.color_type = "RANDOM"
    sh.show_cavity = True
    sh.cavity_type = "BOTH"
    sh.show_object_outline = True
    sh.show_specular_highlight = True
    sc.display.render_aa = "16"
    sc.view_settings.view_transform = "Standard"
elif mode in ("eevee", "cycles"):
    if mode == "cycles":
        sc.render.engine = "CYCLES"
        sc.cycles.device = "CPU"   # container: no GPU
        sc.cycles.max_bounces = 4; sc.cycles.diffuse_bounces = 2; sc.cycles.glossy_bounces = 2; sc.cycles.transmission_bounces = 2
        sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = 0.03
        sc.render.use_persistent_data = True
        sc.cycles.samples = args.samples or 128
        sc.cycles.use_denoising = True; sc.cycles.denoiser = "OPENIMAGEDENOISE"
    else:
        engines = [e.identifier for e in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
        sc.render.engine = "BLENDER_EEVEE_NEXT" if "BLENDER_EEVEE_NEXT" in engines else "BLENDER_EEVEE"
        sc.eevee.taa_render_samples = args.samples or 64
        for attr, val in (("use_raytracing", True), ("use_shadows", True)):
            if hasattr(sc.eevee, attr):
                setattr(sc.eevee, attr, val)
    sc.view_settings.view_transform = "AgX"
    if "look" in loaded and hasattr(loaded["look"], "render_setup"):
        loaded["look"].render_setup(mode)

sc.render.image_settings.file_format = "PNG"

if args.save:
    bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.save))
    print("[build] saved", args.save)

if mode == "none":
    sys.exit(0)

if args.frames:
    a, b = map(int, args.frames.split("-"))
    sc.frame_start, sc.frame_end = a, b
    sc.render.filepath = args.out or os.path.join(common.ROOT, "renders", mode, "")
    bpy.ops.render.render(animation=True)
else:
    f = args.frame or (CLAY_END if mode == "clay" else FINAL_START)
    sc.frame_set(f)
    sc.render.filepath = args.out or os.path.join(common.ROOT, "renders", "test", f"{mode}_{f}.png")
    bpy.ops.render.render(write_still=True)
print("[build] wrote", sc.render.filepath)
