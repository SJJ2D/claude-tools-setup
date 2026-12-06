"""Shared helpers for every scene module. Owned by the lead (do not edit from a module agent).

World conventions (see SPEC.md):
  metres, Z up. Desk top surface is z = 0. Back wall face y = +0.60. Right wall face x = +0.62.
  Left (window) wall face x = -0.95. Camera looks toward +Y.
"""
import bpy, os, json, math, urllib.request, mathutils

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ASSETS = os.path.join(ROOT, "assets")
PH_DIR = os.path.join(ASSETS, "polyhaven")
TEX_DIR = os.path.join(ASSETS, "textures")
FPS = 30

# Every object that should "grow in" during the clay shot is registered here.
# order = time in seconds (within the 0-5 s clay shot) when it starts growing.
BUILD = []


def register(obj, order, grow=0.13):
    """Mark obj (a mesh or an empty that parents a multi-part prop) to grow in at `order` seconds.
    Origin must sit where the object should grow from (usually its base centre)."""
    BUILD.append({"name": obj.name, "order": float(order), "grow": float(grow)})
    return obj


def collection(name):
    col = bpy.data.collections.get(name) or bpy.data.collections.new(name)
    if col.name not in bpy.context.scene.collection.children:
        bpy.context.scene.collection.children.link(col)
    return col


def link(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)
    for ch in obj.children:
        link(ch, col)
    return obj


def mat(name, color=(0.8, 0.8, 0.8), rough=0.5, metal=0.0, emit=0.0, emit_color=None,
        transmission=0.0, ior=1.45, alpha=1.0, image=None, coat=0.0):
    """Principled material. `image` = path to a texture used as base colour (and emission if emit>0)."""
    m = bpy.data.materials.get(name)
    if m:
        return m
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    b.inputs["Transmission Weight"].default_value = transmission
    b.inputs["IOR"].default_value = ior
    b.inputs["Coat Weight"].default_value = coat
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    if image:
        tex = nt.nodes.new("ShaderNodeTexImage")
        tex.image = bpy.data.images.load(image, check_existing=True)
        nt.links.new(tex.outputs["Color"], b.inputs["Base Color"])
        if emit > 0:
            nt.links.new(tex.outputs["Color"], b.inputs["Emission Color"])
    if emit > 0:
        if not image:
            b.inputs["Emission Color"].default_value = (*(emit_color or color), 1)
        b.inputs["Emission Strength"].default_value = emit
    return m


def assign(obj, material):
    if obj.type == "MESH":
        obj.data.materials.clear()
        obj.data.materials.append(material)
    return obj


def box(name, size, loc, rot=(0, 0, 0), material=None, bevel=0.0, base_origin=True):
    """Box with dims `size`=(x,y,z). If base_origin, loc is the centre of its BOTTOM face."""
    bpy.ops.mesh.primitive_cube_add(size=1)
    o = bpy.context.object
    o.name = name
    o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    if base_origin:
        for v in o.data.vertices:
            v.co.z += size[2] / 2
    o.location = loc
    o.rotation_euler = rot
    if bevel > 0:
        md = o.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = 3
        md.limit_method = "ANGLE"
    if material:
        assign(o, material)
    return o


def empty(name, loc, rot=(0, 0, 0)):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    o.rotation_euler = rot
    bpy.context.scene.collection.objects.link(o)
    return o


def parent_keep(child, parent):
    child.parent = parent
    child.matrix_parent_inverse = parent.matrix_world.inverted()


def polyhaven(asset_id, res="1k"):
    """Download (cached) a Poly Haven model as glTF and import it. Returns an EMPTY parenting all imported
    objects, with its origin at the bottom-centre of the combined bounding box, placed at the world origin.
    Move/scale the returned empty to place the prop."""
    d = os.path.join(PH_DIR, asset_id)
    gltf_path = os.path.join(d, asset_id + ".gltf")
    if not os.path.exists(gltf_path):
        os.makedirs(d, exist_ok=True)
        req = urllib.request.Request(f"https://api.polyhaven.com/files/{asset_id}", headers={"User-Agent": "asset-fetch"})
        info = json.load(urllib.request.urlopen(req))["gltf"]
        info = info.get(res) or info[sorted(info.keys())[0]]
        g = info["gltf"]
        files = {asset_id + ".gltf": g["url"]}
        files.update({k: v["url"] for k, v in g.get("include", {}).items()})
        for rel, url in files.items():
            p = os.path.join(d, rel)
            os.makedirs(os.path.dirname(p), exist_ok=True)
            r = urllib.request.Request(url, headers={"User-Agent": "asset-fetch"})
            with open(p, "wb") as f:
                f.write(urllib.request.urlopen(r).read())
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=gltf_path)
    new = [o for o in bpy.data.objects if o not in before]
    roots = [o for o in new if o.parent is None or o.parent not in new]
    bpy.context.view_layer.update()
    mn = mathutils.Vector((1e9, 1e9, 1e9)); mx = -mn
    for o in new:
        if o.type == "MESH":
            for c in o.bound_box:
                w = o.matrix_world @ mathutils.Vector(c)
                mn = mathutils.Vector(map(min, mn, w)); mx = mathutils.Vector(map(max, mx, w))
    e = empty(asset_id, (0, 0, 0))
    e["bbox_size"] = list(mx - mn)
    offset = mathutils.Vector(((mn.x + mx.x) / 2, (mn.y + mx.y) / 2, mn.z))
    for r in roots:
        r.location -= offset
        parent_keep(r, e)
    return e


def bbox_size(obj):
    """World-space bbox size of an object and all its children."""
    bpy.context.view_layer.update()
    pts = []
    for o in [obj] + list(obj.children_recursive):
        if o.type == "MESH":
            pts += [o.matrix_world @ mathutils.Vector(c) for c in o.bound_box]
    if not pts:
        return mathutils.Vector((0, 0, 0))
    mn = mathutils.Vector(map(min, *pts)); mx = mathutils.Vector(map(max, *pts))
    return mx - mn


def fit(obj, longest=None, height=None):
    """Uniformly scale obj so its longest side (or height) equals the given metres."""
    s = bbox_size(obj)
    if height:
        k = height / max(s.z, 1e-6)
    else:
        k = longest / max(max(s), 1e-6)
    obj.scale = [c * k for c in obj.scale]
    return obj
