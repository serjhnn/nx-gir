"""Noravank, built from 20 drone photographs (2025).

The photographs are strongly distorted wide-angle frames;
a sparse photogrammetry run (COLMAP) registered 19 of
them but gave no dense surface without a GPU, so the
buildings are modelled by script from the photographs,
as in glakavank.py. All sizes are estimates (metres),
good to about 10%.

    blender -b --factory-startup -P blender/noravank.py \
        -- [--no-render] [--glb] [--views=a,b] [--size=N]

x east, y north, z up. The cliff is to the west, the
gorge to the north and east.
"""

import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
ARGS = (
    sys.argv[sys.argv.index("--") + 1 :]
    if "--" in sys.argv
    else []
)


def arg(name, default=None):
    for a in ARGS:
        if a.startswith("--" + name + "="):
            return a.split("=", 1)[1]
    return default


# --- materials


def mat(
    name, color, rough=0.9, bump=0.0, scale=1.0, brick=0
):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Specular IOR Level"].default_value = 0.1
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    mp.inputs["Scale"].default_value = (scale,) * 3
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.0
    nz.inputs["Detail"].default_value = 8.0
    nt.links.new(mp.outputs[0], nz.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeMixRGB")
    ramp.blend_type = "MULTIPLY"
    ramp.inputs["Fac"].default_value = 0.55
    ramp.inputs["Color1"].default_value = (*color, 1)
    nt.links.new(nz.outputs["Fac"], ramp.inputs["Color2"])
    last = ramp.outputs[0]
    if brick:
        br = nt.nodes.new("ShaderNodeTexBrick")
        br.inputs["Scale"].default_value = brick
        br.inputs["Mortar Size"].default_value = 0.012
        br.inputs["Brick Width"].default_value = 1.6
        br.inputs["Row Height"].default_value = 0.35
        br.inputs["Color1"].default_value = (1, 1, 1, 1)
        br.inputs["Color2"].default_value = (
            0.8,
            0.8,
            0.8,
            1,
        )
        br.inputs["Mortar"].default_value = (
            0.5,
            0.5,
            0.5,
            1,
        )
        nt.links.new(mp.outputs[0], br.inputs["Vector"])
        mx = nt.nodes.new("ShaderNodeMixRGB")
        mx.blend_type = "MULTIPLY"
        mx.inputs["Fac"].default_value = 1.0
        nt.links.new(last, mx.inputs["Color1"])
        nt.links.new(
            br.outputs["Color"], mx.inputs["Color2"]
        )
        last = mx.outputs[0]
    nt.links.new(last, bsdf.inputs["Base Color"])
    if bump:
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs[0], bsdf.inputs["Normal"])
    return m


MATS = {}


def make_mats():
    MATS["stone"] = mat(
        "stone", (0.80, 0.52, 0.36), 0.9, 0.12, 1.0, 2.2
    )
    MATS["stone2"] = mat(
        "stone2", (0.62, 0.40, 0.28), 0.95, 0.15, 1.3, 1.6
    )
    MATS["roof"] = mat(
        "roof", (0.16, 0.15, 0.13), 0.8, 0.1, 2.0
    )
    MATS["earth"] = mat(
        "earth", (0.50, 0.30, 0.18), 1.0, 0.25, 0.7
    )
    MATS["grass"] = mat(
        "grass", (0.42, 0.34, 0.17), 1.0, 0.25, 0.9
    )
    MATS["cliff"] = mat(
        "cliff", (0.52, 0.24, 0.14), 1.0, 0.5, 0.35
    )
    MATS["paving"] = mat(
        "paving", (0.55, 0.50, 0.45), 0.9, 0.3, 1.0, 1.2
    )
    MATS["iron"] = mat("iron", (0.10, 0.10, 0.10), 0.4)


# --- shapes


def link(obj, m):
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(MATS[m])
    return obj


def from_data(name, verts, faces, m, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata(verts, [], faces)
    me.update()
    ob = bpy.data.objects.new(name, me)
    link(ob, m)
    for p in me.polygons:
        p.use_smooth = smooth
    return ob


def rot(p, a):
    c, s = math.cos(a), math.sin(a)
    return (p[0] * c - p[1] * s, p[0] * s + p[1] * c, p[2])


def place(vs, x, y, z, a=0.0):
    out = []
    for v in vs:
        r = rot(v, a)
        out.append((r[0] + x, r[1] + y, r[2] + z))
    return out


def box(name, x, y, z, w, d, h, m, a=0.0):
    """Box with its base centre at x, y, z."""
    hw, hd = w / 2, d / 2
    vs = [
        (-hw, -hd, 0),
        (hw, -hd, 0),
        (hw, hd, 0),
        (-hw, hd, 0),
        (-hw, -hd, h),
        (hw, -hd, h),
        (hw, hd, h),
        (-hw, hd, h),
    ]
    fs = [
        (0, 3, 2, 1),
        (4, 5, 6, 7),
        (0, 1, 5, 4),
        (1, 2, 6, 5),
        (2, 3, 7, 6),
        (3, 0, 4, 7),
    ]
    return from_data(name, place(vs, x, y, z, a), fs, m)


def gable(name, x, y, z, w, d, h, m, a=0.0, over=0.0):
    """Roof prism, ridge along the local y axis."""
    hw, hd = w / 2 + over, d / 2 + over
    vs = [
        (-hw, -hd, 0),
        (hw, -hd, 0),
        (hw, hd, 0),
        (-hw, hd, 0),
        (0, -hd, h),
        (0, hd, h),
    ]
    fs = [
        (0, 3, 2, 1),
        (0, 1, 4),
        (2, 3, 5),
        (1, 2, 5, 4),
        (3, 0, 4, 5),
    ]
    return from_data(name, place(vs, x, y, z, a), fs, m)


def cone(name, x, y, z, r1, r2, h, m, n=24, cap=True):
    vs, fs = [], []
    for i in range(n):
        t = 2 * math.pi * i / n
        vs.append((r1 * math.cos(t), r1 * math.sin(t), 0))
    for i in range(n):
        t = 2 * math.pi * i / n
        vs.append((r2 * math.cos(t), r2 * math.sin(t), h))
    for i in range(n):
        j = (i + 1) % n
        fs.append((i, j, n + j, n + i))
    if cap:
        fs.append(tuple(range(n - 1, -1, -1)))
        fs.append(tuple(range(n, 2 * n)))
    return from_data(name, place(vs, x, y, z), fs, m)


def cyl(name, x, y, z, r, h, m, n=24):
    return cone(name, x, y, z, r, r, h, m, n)


def cross(name, x, y, z, s=1.0):
    cyl(name + "a", x, y, z, 0.05 * s, 1.5 * s, "iron", 6)
    box(
        name + "b",
        x,
        y,
        z + 0.9 * s,
        0.9 * s,
        0.1 * s,
        0.1 * s,
        "iron",
    )


def rotunda(name, x, y, z, r, h, cols, roof_h):
    """Drum with a ring of columns and a ribbed cone."""
    cyl(name + "base", x, y, z, r, 0.45, "stone")
    for i in range(cols):
        t = 2 * math.pi * (i + 0.5) / cols
        cyl(
            f"{name}col{i}",
            x + (r - 0.22) * math.cos(t),
            y + (r - 0.22) * math.sin(t),
            z + 0.45,
            0.13,
            h,
            "stone",
            8,
        )
    cyl(name + "ring", x, y, z + 0.45 + h, r, 0.4, "stone")
    top = z + 0.85 + h
    cone(
        name + "roof",
        x,
        y,
        top,
        r + 0.15,
        0.12,
        roof_h,
        "roof",
        24,
    )
    cross(name + "x", x, y, top + roof_h - 0.05)
    return top + roof_h


# --- terrain


def ground(x, y):
    """Height of the land: a terrace by the cliff, the gorge
    falling away to the north and east."""
    z = 0.0
    if x > 12:
        z -= 0.55 * (x - 12) ** 1.25
    if y > 14:
        z -= 0.5 * (y - 14) ** 1.3
    if y < -12:
        z -= 0.25 * (-12 - y) ** 1.3
    if x < -22:
        z += 0.9 * (-22 - x) ** 1.15
    if y > 6 and x < -2:
        z += 0.12 * (y - 6) * max(0.0, (-2 - x)) * 0.12
    return z


def terrain():
    n, size = 110, 130.0
    bm = bmesh.new()
    vs = []
    for j in range(n + 1):
        for i in range(n + 1):
            x = -size / 2 + size * i / n - 8
            y = -size / 2 + size * j / n + 4
            z = ground(x, y)
            z += (
                0.25 * math.sin(x * 0.9) * math.cos(y * 0.7)
            )
            vs.append(bm.verts.new((x, y, z)))
    for j in range(n):
        for i in range(n):
            a = vs[j * (n + 1) + i]
            b = vs[j * (n + 1) + i + 1]
            c = vs[(j + 1) * (n + 1) + i + 1]
            d = vs[(j + 1) * (n + 1) + i]
            bm.faces.new((a, b, c, d))
    me = bpy.data.meshes.new("terrain")
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new("terrain", me)
    link(ob, "earth")
    return ob


def cliff():
    """The red rock wall behind the monastery."""
    vs, fs = [], []
    n = 14
    for i in range(n + 1):
        y = -30 + 70 * i / n
        w = math.sin(i * 1.7) * 2.5 + math.cos(i * 0.6) * 3
        for k, (dx, z) in enumerate(
            [
                (0, -4),
                (-1, 8),
                (-5, 22),
                (-9, 40),
                (-14, 60),
            ]
        ):
            vs.append(
                (
                    -30 + dx + w * (k > 0),
                    y,
                    z + 3.0 * (k > 0),
                )
            )
    m = 5
    for i in range(n):
        for k in range(m - 1):
            a = i * m + k
            fs.append((a, a + m, a + m + 1, a + 1))
    return from_data("cliff", vs, fs, "cliff")


# --- buildings


def walls_gabled(name, x, y, z, w, d, wall_h, rh, a=0.0):
    """Box walls, gabled roof along the length."""
    box(name + "w", x, y, z, w, d, wall_h, "stone", a)
    gable(
        name + "r",
        x,
        y,
        z + wall_h,
        d,
        w,
        rh,
        "roof",
        a + math.pi / 2,
        over=0.18,
    )


def window(name, x, y, z, a, w=0.35, h=0.9):
    c = rot((0, 0.02, 0), a)
    box(name, x + c[0], y + c[1], z, w, 0.2, h, "stone2", a)


def two_storey(x, y):
    """The two-storey church with the belfry (1339)."""
    L, W = 9.0, 7.0
    # plinth and steps
    box(
        "t_plinth", x, y, 0, L + 1.2, W + 1.2, 0.5, "stone2"
    )
    z = 0.5
    box("t_low", x, y, z, L, W, 4.4, "stone")
    z += 4.4
    box(
        "t_cornice",
        x,
        y,
        z,
        L + 0.3,
        W + 0.3,
        0.2,
        "stone2",
    )
    z += 0.2
    box("t_up", x, y, z, L - 0.8, W - 0.8, 3.8, "stone")
    zt = z + 3.8
    # roofs: main gable E-W, cross gable N-S
    gable(
        "t_roof1",
        x,
        y,
        zt,
        W - 0.8,
        L - 0.8,
        2.3,
        "roof",
        math.pi / 2,
        0.25,
    )
    gable(
        "t_roof2",
        x,
        y,
        zt,
        L - 3.2,
        W - 0.8,
        2.3,
        "roof",
        0.0,
        0.25,
    )
    # apse bump on the east
    cyl(
        "t_apse",
        x + L / 2 - 0.2,
        y,
        0.5,
        1.9,
        6.5,
        "stone",
        16,
    )
    cone(
        "t_apser",
        x + L / 2 - 0.2,
        y,
        7.0,
        2.0,
        0.1,
        1.6,
        "roof",
        16,
    )
    # drum and belfry
    cyl("t_drum", x, y, zt + 0.5, 2.0, 2.3, "stone", 24)
    top = rotunda(
        "t_bell", x, y, zt + 2.8, 2.0, 1.45, 12, 3.3
    )
    # west facade: relief panel, door, windows
    fx = x - L / 2 - 0.05
    box(
        "t_panel",
        fx - 0.05,
        y,
        0.5,
        0.15,
        3.6,
        7.2,
        "stone2",
    )
    box("t_door", fx - 0.15, y, 0.5, 0.2, 1.0, 2.0, "iron")
    box("t_win1", fx - 0.15, y, 5.2, 0.2, 0.7, 1.4, "iron")
    # outside stair to the upper floor (west side, north)
    for i in range(9):
        box(
            f"t_st{i}",
            fx - 0.8 - 0.35 * (8 - i) + 2.0 - 2.0,
            y + W / 2 + 0.7 + 0.5,
            0.5 + 0.3 * i,
            0.4,
            1.1,
            0.3,
            "stone2",
        )
    return top


def cruciform(x, y):
    """The older church, with a drum and a lower hall."""
    L, W = 8.6, 7.4
    box(
        "c_plinth", x, y, 0, L + 0.8, W + 0.8, 0.4, "stone2"
    )
    box("c_walls", x, y, 0.4, L, W, 5.9, "stone")
    zt = 6.3
    gable(
        "c_roof1",
        x,
        y,
        zt,
        W,
        L,
        2.3,
        "roof",
        math.pi / 2,
        0.22,
    )
    gable(
        "c_roof2",
        x,
        y,
        zt,
        L - 3.0,
        W,
        2.3,
        "roof",
        0.0,
        0.22,
    )
    cyl(
        "c_apse",
        x + L / 2 - 0.2,
        y,
        0.4,
        1.7,
        5.4,
        "stone",
        16,
    )
    cone(
        "c_apser",
        x + L / 2 - 0.2,
        y,
        5.8,
        1.8,
        0.1,
        1.5,
        "roof",
        16,
    )
    cyl("c_drum", x, y, zt + 0.3, 2.0, 2.6, "stone", 24)
    cone(
        "c_cone",
        x,
        y,
        zt + 2.9,
        2.15,
        0.12,
        3.6,
        "roof",
        24,
    )
    cross("c_x", x, y, zt + 6.45)
    # the lower hall on the west
    hx = x - L / 2 - 3.2
    walls_gabled(
        "c_hall",
        hx,
        y,
        0.0,
        6.4,
        7.0,
        4.6,
        1.9,
        math.pi / 2,
    )
    box(
        "c_door",
        x - L / 2 - 6.4,
        y,
        0.0,
        0.2,
        1.1,
        2.1,
        "iron",
    )
    return zt + 7.5


def small_house(name, x, y, a=0.0, w=3.2, d=4.6):
    walls_gabled(name, x, y, 0.0, d, w, 2.0, 1.1, a)


def wall_run(name, pts, h=1.3, t=0.7):
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        a = math.atan2(y1 - y0, x1 - x0)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        box(
            f"{name}{i}",
            cx,
            cy,
            ground(cx, cy) - 0.3,
            L,
            t,
            h + 0.3,
            "stone2",
            a,
        )


def paving():
    pts = [(-26, -9), (11, -9), (11, 9), (-26, 12)]
    vs = [(x, y, 0.02) for x, y in pts]
    from_data("paving", vs, [(0, 1, 2, 3)], "paving")


def build():
    make_mats()
    terrain()
    cliff()
    box("deep", -8, 4, -60, 1500, 1500, 20, "earth")
    paving()
    two_storey(0.0, 0.0)
    cruciform(-17.0, 3.0)
    small_house("h1", -9.0, 15.0, 0.1)
    small_house("h2", -17.0, 12.5, -0.2)
    wall_run("wallE", [(12, -10), (13, 4), (11, 14)], 1.4)
    wall_run(
        "wallS", [(-26, -10), (-8, -10.5), (12, -10)], 1.2
    )
    wall_run(
        "wallN",
        [(-26, 8.5), (-26, 18), (-12, 22)],
        1.6,
        0.9,
    )


# --- render

VIEWS = {
    "aerial": ((24, -26, 20), (-6, 3, 4), 28),
    "front": ((-6, -34, 8), (-6, 2, 6), 35),
    "gorge": ((30, 26, 16), (-6, 2, 5), 30),
    "top": ((-8, 3, 70), (-8, 3, 0), 40),
}


def setup_world():
    w = bpy.data.worlds.new("sky")
    w.use_nodes = True
    nt = w.node_tree
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "NISHITA"
    sky.sun_elevation = math.radians(30)
    sky.sun_rotation = math.radians(250)
    sky.sun_intensity = 0.7
    nt.links.new(
        sky.outputs[0], nt.nodes["Background"].inputs[0]
    )
    bpy.context.scene.world = w


def look(cam, target):
    d = Vector(target) - Vector(cam.location)
    cam.rotation_euler = d.to_track_quat(
        "-Z", "Y"
    ).to_euler()


def render(views, size):
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.exposure = -1.0
    sc.cycles.samples = 48
    sc.cycles.use_denoising = True
    sc.render.resolution_x = size
    sc.render.resolution_y = int(size * 0.875)
    cam = bpy.data.objects.new(
        "cam", bpy.data.cameras.new("cam")
    )
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    for v in views:
        loc, tgt, fov = VIEWS[v]
        cam.location = loc
        cam.data.angle = math.radians(fov * 2)
        look(cam, tgt)
        sc.render.filepath = os.path.join(OUT, v + ".png")
        bpy.ops.render.render(write_still=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    build()
    setup_world()
    bpy.ops.wm.save_as_mainfile(
        filepath=os.path.join(OUT, "noravank.blend")
    )
    if "--glb" in ARGS:
        bpy.ops.export_scene.gltf(
            filepath=os.path.join(OUT, "noravank.glb"),
            export_format="GLB",
        )
    if "--no-render" not in ARGS:
        views = arg("views", ",".join(VIEWS)).split(",")
        render(views, int(arg("size", 960)))


main()
