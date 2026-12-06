"""room: desk, walls with window, outside view, polaroids, poster, shelf, neon sign (Leonida / Vice City dusk)."""
import bpy, math, os, random
from common import *
from layout import *
IMG = os.path.join(ASSETS, "img")
def img_plane(name, path, w, h, loc, rot, emit=0.0, rough=0.6):
    bpy.ops.mesh.primitive_plane_add(size=1); o = bpy.context.object; o.name = name
    o.scale = (w, h, 1); bpy.ops.object.transform_apply(scale=True)
    o.location = loc; o.rotation_euler = rot
    assign(o, mat(name + "_m", image=path, emit=emit, rough=rough)); return o
def build():
    random.seed(4)
    wood = mat("room_wood", (0.10, 0.05, 0.03), rough=0.35, coat=0.4)
    wall = mat("room_wall", (0.07, 0.055, 0.10), rough=0.85)
    trim = mat("room_trim", (0.02, 0.02, 0.025), rough=0.4, metal=0.6)
    box("room_desk", (DESK_X[1]-DESK_X[0], DESK_Y[1]-DESK_Y[0], 0.04), ((DESK_X[0]+DESK_X[1])/2, (DESK_Y[0]+DESK_Y[1])/2, -0.04), material=wood, bevel=0.004)
    box("room_back", (1.7, 0.03, CEILING_Z+0.2), (-0.03, BACK_WALL_Y+0.015, -0.1), material=wall)
    box("room_right", (0.03, 1.8, CEILING_Z+0.2), (RIGHT_WALL_X+0.015, -0.2, -0.1), material=wall)
    box("room_ceil", (1.7, 1.8, 0.03), (-0.03, -0.2, CEILING_Z), material=wall)
    # left wall with the window opening
    x = LEFT_WALL_X - 0.015; (y0, y1), (z0, z1) = WINDOW["y"], WINDOW["z"]
    box("room_left_low", (0.03, 1.8, z0+0.1), (x, -0.2, -0.1), material=wall)
    box("room_left_high", (0.03, 1.8, CEILING_Z-z1+0.1), (x, -0.2, z1), material=wall)
    box("room_left_front", (0.03, y0+1.1, z1-z0), (x, (y0-1.1)/2, z0), material=wall)
    box("room_left_back", (0.03, BACK_WALL_Y+0.05-y1, z1-z0), (x, (y1+BACK_WALL_Y+0.05)/2, z0), material=wall)
    for nm, sz, lc in [("room_mull_v", (0.03, 0.025, z1-z0), (x, (y0+y1)/2, z0)), ("room_mull_h", (0.03, y1-y0, 0.025), (x, (y0+y1)/2, 1.0)),
                       ("room_sill", (0.08, y1-y0+0.04, 0.02), (x+0.02, (y0+y1)/2, z0-0.02))]:
        box(nm, sz, lc, material=trim)
    # outside: Vice City dusk skyline (emissive, lights the room through the window)
    img_plane("room_view", os.path.join(IMG, "window_view.png"), 5.0, 5.0, (-2.6, 0.2, 0.9), (math.radians(90), 0, math.radians(90)), emit=1.6)
    # shelf (floating, on the back wall)
    sh = box("room_shelf", (SHELF["x"][1]-SHELF["x"][0], SHELF["y"][1]-SHELF["y"][0], 0.025),
             ((SHELF["x"][0]+SHELF["x"][1])/2, (SHELF["y"][0]+SHELF["y"][1])/2, SHELF["z"]-0.025), material=wood, bevel=0.003)
    register(sh, 1.70)
    # poster on the right wall
    p = img_plane("room_poster", os.path.join(IMG, "poster.png"), 0.36, 0.51, (RIGHT_WALL_X-0.003, 0.18, 0.80), (math.radians(90), 0, math.radians(-90)), rough=0.3)
    register(p, 1.10)
    # polaroids: cluster right of the monitor + a few left of it
    spots = [(0.36, 0.66), (0.46, 0.70), (0.56, 0.66), (0.40, 0.80), (0.51, 0.83), (0.62, 0.79), (-0.66, 0.70), (-0.56, 0.74), (-0.62, 0.86), (0.45, 0.94)]
    t = 1.15
    for i, (px, pz) in enumerate(spots):
        o = img_plane(f"room_polaroid_{i}", os.path.join(IMG, f"polaroid_{i}.png"), 0.085, 0.103,
                      (px, BACK_WALL_Y-0.002-i*0.0003, pz), (math.radians(90), 0, math.radians(random.uniform(-9, 9))), rough=0.25)
        register(o, t); t += random.uniform(0.03, 0.06)
        pin = box(f"room_pin_{i}", (0.008, 0.006, 0.008), (px, BACK_WALL_Y-0.006, pz+0.042), material=mat("room_pin", (0.9, 0.15, 0.4), rough=0.3), base_origin=False)
        register(pin, t)
    # neon sign above the shelf
    cu = bpy.data.curves.new("room_neon", "FONT"); cu.body = "Leonida"
    cu.font = bpy.data.fonts.load(os.path.join(ASSETS, "fonts", "Caveat.ttf"), check_existing=True)
    cu.size = 0.20; cu.align_x = "CENTER"; cu.align_y = "CENTER"; cu.extrude = 0.004; cu.bevel_depth = 0.004
    n = bpy.data.objects.new("room_neon", cu); bpy.context.scene.collection.objects.link(n)
    n.location = (-0.09, BACK_WALL_Y-0.03, 1.30); n.rotation_euler = (math.radians(90), 0, math.radians(0))
    n.data.materials.append(mat("room_neon_m", (1, 0.2, 0.6), emit=28, emit_color=(1.0, 0.12, 0.55)))
    register(n, 2.30)
    # neon backing plate (acrylic)
    plate = box("room_neon_plate", (0.62, 0.008, 0.24), (-0.09, BACK_WALL_Y-0.006, 1.18), material=mat("room_acrylic", (0.05, 0.05, 0.06), rough=0.15), bevel=0.004)
    register(plate, 2.25)
