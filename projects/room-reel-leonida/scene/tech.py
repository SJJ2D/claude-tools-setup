"""tech: monitor (Leonida title screen), console, controller (Poly Haven gamepad), keyboard, mouse, phone, LED strip, cable."""
import bpy, math, os
from common import *
from layout import *
IMG = os.path.join(ASSETS, "img")
def strip_cable(root):
    """The Poly Haven gamepad is one mesh including a long cord: split loose parts, keep the pad body and its buttons."""
    import mathutils
    meshes = [o for o in root.children_recursive if o.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for m in meshes:
        bpy.context.view_layer.objects.active = m; m.select_set(True)
        bpy.ops.object.mode_set(mode="EDIT"); bpy.ops.mesh.select_all(action="SELECT")
        bpy.ops.mesh.separate(type="LOOSE"); bpy.ops.object.mode_set(mode="OBJECT"); bpy.ops.object.select_all(action="DESELECT")
    parts = [o for o in root.children_recursive if o.type == "MESH"]
    def bb(o):
        pts = [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
        return mathutils.Vector(map(min, *pts)), mathutils.Vector(map(max, *pts))
    def vol(o):
        a, b = bb(o); d = b - a; return d.x * d.y * max(d.z, 1e-4)
    bpy.context.view_layer.update()
    cen = {o.name: (bb(o)[0] + bb(o)[1]) / 2 for o in parts}
    def crowd(o):   # the pad body is where the buttons cluster; the cord loops stand alone
        d = bb(o)[1] - bb(o)[0]
        if max(d.x, d.y) > 0.15: return -1
        return sum(1 for p in parts if (cen[p.name] - cen[o.name]).length < 0.06) * 10 + d.x * d.y
    body = max(parts, key=crowd)
    a, b = bb(body); pad = (b - a) * 0.15; a -= pad; b += pad
    for o in parts:
        lo, hi = bb(o); c = (lo + hi) / 2
        inside = all(a[i] <= c[i] <= b[i] for i in range(3)) and (hi - lo).length < (b - a).length
        if not inside and o != body: bpy.data.objects.remove(o, do_unlink=True)
    # re-centre the root's children on the pad body
    bpy.context.view_layer.update()
    a, b = bb(body); off = mathutils.Vector(((a.x + b.x) / 2, (a.y + b.y) / 2, a.z)) - root.matrix_world.translation
    for o in root.children: o.location -= off
def build():
    black = mat("tech_black", (0.015, 0.015, 0.018), rough=0.35)
    white = mat("tech_white", (0.85, 0.86, 0.88), rough=0.3, coat=0.3)
    # monitor (empty at its base so it grows from the desk)
    cx, cy, cz = MONITOR["center"]; pw, ph = MONITOR["panel"]
    root = empty("tech_monitor", (cx, cy, 0))
    tilt = math.radians(MONITOR["tilt_deg"])
    body = box("tech_monitor_body", (pw+0.02, 0.03, ph+0.02), (cx, cy+0.005, cz-(ph+0.02)/2), rot=(tilt, 0, 0), material=black, bevel=0.004)
    bpy.ops.mesh.primitive_plane_add(size=1); scr = bpy.context.object; scr.name = "tech_monitor_screen"
    scr.scale = (pw, ph, 1); bpy.ops.object.transform_apply(scale=True)
    scr.location = (cx, cy-0.0115, cz); scr.rotation_euler = (math.radians(90)+tilt, 0, 0)
    assign(scr, mat("tech_screen", image=os.path.join(IMG, "screen.png"), emit=2.6, rough=0.15))
    neck = box("tech_monitor_neck", (0.05, 0.03, cz-0.05), (cx, cy+0.04, 0.008), material=black)
    base = box("tech_monitor_base", (0.26, 0.17, 0.010), (cx, cy+0.02, 0), material=black, bevel=0.003)
    for o in (body, scr, neck, base): parent_keep(o, root)
    register(root, 1.20, grow=0.2)
    # LED strip behind the monitor (cyan) + its light
    led = box("tech_led", (0.62, 0.01, 0.008), (cx, LED_STRIP["y"], LED_STRIP["z"]), material=mat("tech_led_m", (0, 0.9, 1), emit=30, emit_color=(0.0, 0.85, 1.0)))
    register(led, 1.25)
    # console: two white shells around a black core, upright
    bx, by, _ = CONSOLE["base"]; sx, sy, sz = CONSOLE["size"]
    croot = empty("tech_console", (bx, by, 0))
    core = box("tech_console_core", (sx*0.55, sy*0.92, sz*0.94), (bx, by, 0.004), material=black, bevel=0.006)
    sl = box("tech_console_shell_l", (0.012, sy, sz), (bx-sx*0.30, by, 0.0), rot=(0, math.radians(-2), 0), material=white, bevel=0.01)
    sr = box("tech_console_shell_r", (0.012, sy, sz), (bx+sx*0.30, by, 0.0), rot=(0, math.radians(2), 0), material=white, bevel=0.01)
    blue = box("tech_console_light", (sx*0.56, 0.004, 0.006), (bx, by-sy*0.465, sz*0.80), material=mat("tech_blue", (0.2, 0.5, 1), emit=12, emit_color=(0.2, 0.45, 1.0)))
    for o in (core, sl, sr, blue): parent_keep(o, croot)
    register(croot, 1.60, grow=0.2)
    # controller: real model (Poly Haven 'gamepad', CC0)
    try:
        g = polyhaven("gamepad"); g.name = "tech_controller"
        strip_cable(g)
        fit(g, longest=0.16); g.location = (-0.10, -0.24, 0.0); g.rotation_euler = (0, 0, math.radians(12))
        register(g, 0.20)
    except Exception as e:
        print("[tech] gamepad failed", e)
    # keyboard: base + keys via array modifiers
    kroot = empty("tech_keyboard", (0.03, -0.12, 0))
    kb = box("tech_keyboard_base", (0.36, 0.12, 0.016), (0.03, -0.12, 0), rot=(math.radians(2), 0, 0), material=black, bevel=0.004)
    key = box("tech_keyboard_keys", (0.0175, 0.0175, 0.008), (0.03-0.165, -0.12-0.042, 0.015), material=mat("tech_key", (0.06, 0.05, 0.08), rough=0.4), bevel=0.002)
    a1 = key.modifiers.new("ax", "ARRAY"); a1.count = 16; a1.relative_offset_displace = (1.18, 0, 0)
    a2 = key.modifiers.new("ay", "ARRAY"); a2.count = 4; a2.relative_offset_displace = (0, 1.25, 0)
    glow = box("tech_keyboard_glow", (0.355, 0.115, 0.002), (0.03, -0.12, 0.0), material=mat("tech_kglow", (1, 0.2, 0.6), emit=6, emit_color=(1.0, 0.15, 0.6)))
    for o in (kb, key, glow): parent_keep(o, kroot)
    register(kroot, 0.45)
    # mouse + pad
    pad = box("tech_mousepad", (0.24, 0.20, 0.003), (0.36, -0.14, 0), material=mat("tech_pad", (0.12, 0.03, 0.12), rough=0.9))
    register(pad, 0.35)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=1, segments=32, ring_count=16); m = bpy.context.object; m.name = "tech_mouse"
    m.scale = (0.031, 0.058, 0.018); m.location = (0.38, -0.14, 0.0); bpy.ops.object.shade_smooth(); assign(m, black)
    register(m, 0.55)
    # phone face up with a lit screen
    ph_ = box("tech_phone", (0.074, 0.155, 0.008), (-0.33, -0.17, 0), rot=(0, 0, math.radians(-18)), material=black, bevel=0.006)
    register(ph_, 0.65)
    # cable from monitor down the back
    cu = bpy.data.curves.new("tech_cable", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = 0.003
    sp = cu.splines.new("BEZIER"); sp.bezier_points.add(2)
    for bp, co in zip(sp.bezier_points, [(cx+0.02, cy+0.07, 0.10), (cx+0.12, cy+0.12, 0.002), (bx-0.02, by+0.06, 0.004)]):
        bp.co = co; bp.handle_left_type = bp.handle_right_type = "AUTO"
    c = bpy.data.objects.new("tech_cable", cu); bpy.context.scene.collection.objects.link(c); c.data.materials.append(black)
