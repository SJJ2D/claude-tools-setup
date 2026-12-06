"""look: dusk world, sun through the window, neon/LED fills, camera push-in, compositor (bloom + lens)."""
import bpy, math, mathutils
from layout import *
def light(name, kind, loc, energy, color, size=None, rot=None, point_to=None):
    l = bpy.data.lights.new(name, kind); l.energy = energy; l.color = color
    if size is not None:
        if kind == "AREA": l.size = size
        else: l.shadow_soft_size = size
    o = bpy.data.objects.new(name, l); bpy.context.scene.collection.objects.link(o); o.location = loc
    if point_to is not None:
        d = mathutils.Vector(point_to) - mathutils.Vector(loc); o.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    if rot: o.rotation_euler = rot
    return o
def build():
    sc = bpy.context.scene
    w = bpy.data.worlds.new("look_world"); sc.world = w; w.use_nodes = True
    w.node_tree.nodes["Background"].inputs[0].default_value = (0.09, 0.03, 0.14, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.6
    # low dusk sun through the window: warm pink-orange, raking across the desk
    d = mathutils.Vector((0.85, 0.30, -0.42)).normalized()
    s = bpy.data.lights.new("look_sun", "SUN"); s.energy = 4.5; s.color = (1.0, 0.45, 0.30); s.angle = math.radians(1.5)
    so = bpy.data.objects.new("look_sun", s); sc.collection.objects.link(so); so.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    light("look_window_fill", "AREA", (LEFT_WALL_X+0.05, 0.05, 1.0), 60, (0.85, 0.35, 0.75), size=1.2, point_to=(0.4, 0.05, 0.3))
    light("look_neon_spill", "AREA", (-0.09, BACK_WALL_Y-0.15, 1.30), 18, (1.0, 0.15, 0.55), size=0.5, point_to=(-0.09, 0.0, 0.6))
    light("look_led", "AREA", (MONITOR["center"][0], LED_STRIP["y"]-0.02, 0.06), 12, (0.0, 0.85, 1.0), size=0.6, point_to=(MONITOR["center"][0], BACK_WALL_Y, 0.6))
    light("look_screen_spill", "AREA", (MONITOR["center"][0], MONITOR["center"][1]-0.08, MONITOR["center"][2]), 8, (1.0, 0.55, 0.65), size=0.5, point_to=(MONITOR["center"][0], -0.5, 0.0))
    light("look_cam_fill", "AREA", (0.25, -0.95, 0.9), 10, (0.45, 0.55, 1.0), size=1.0, point_to=(0.0, 0.2, 0.2))
    light("look_console_kick", "POINT", (0.62, -0.05, 0.45), 6, (0.3, 0.9, 1.0), size=0.05)
def camera_move(cam, f0, f1):
    # slow push-in after the cut, slight rise, eased
    cam.location = CAM_LOC; cam.rotation_euler = CAM_ROT
    cam.keyframe_insert("location", frame=f0); cam.keyframe_insert("rotation_euler", frame=f0)
    cam.location = (CAM_LOC[0]+0.01, CAM_LOC[1]+0.13, CAM_LOC[2]+0.012); cam.rotation_euler = (CAM_ROT[0]-math.radians(0.6), 0, CAM_ROT[2]-math.radians(1.5))
    cam.keyframe_insert("location", frame=f1); cam.keyframe_insert("rotation_euler", frame=f1)
def render_setup(mode):
    sc = bpy.context.scene
    sc.view_settings.look = "AgX - Medium High Contrast"; sc.view_settings.exposure = 0.0
    sc.render.use_motion_blur = False
    sc.use_nodes = True; nt = sc.node_tree; nt.nodes.clear()
    rl = nt.nodes.new("CompositorNodeRLayers"); out = nt.nodes.new("CompositorNodeComposite")
    gl = nt.nodes.new("CompositorNodeGlare"); gl.glare_type = "FOG_GLOW"
    for attr, val in (("quality", "HIGH"), ("threshold", 0.9), ("size", 7)):
        if hasattr(gl, attr):
            try: setattr(gl, attr, val)
            except Exception: pass
    for nm, val in (("Threshold", 0.9), ("Strength", 0.7), ("Size", 0.7)):
        if nm in gl.inputs:
            try: gl.inputs[nm].default_value = val
            except Exception: pass
    ld = nt.nodes.new("CompositorNodeLensdist")
    for nm, val in (("Distort", 0.015), ("Distortion", 0.015), ("Dispersion", 0.012)):
        if nm in ld.inputs: ld.inputs[nm].default_value = val
    nt.links.new(rl.outputs["Image"], gl.inputs["Image"]); nt.links.new(gl.outputs["Image"], ld.inputs["Image"]); nt.links.new(ld.outputs["Image"], out.inputs["Image"])
