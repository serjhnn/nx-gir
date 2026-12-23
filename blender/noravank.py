"""Noravank: the two-storey church with the belfry, the
older church, the court and the land, built by script.

Made from the user's drone photographs (p00 ... p19) and a
flight video, a drawing and a ground photograph. Sizes are
not measured: about 7.5 m per model unit, good to 15%. The
story, the numbers and the traps: notes/noravank.md.

    blender -b --factory-startup -P blender/noravank.py \
        -- [--no-render] [--glb] [--views=a,b] [--size=N]

x east, y north, z up, in the video's frame (the court is
flat, the cliff is west). Other flags are told in the note:
--cams --frames --only --tag --full (render from camera
poses, to lay the model over a photograph), --refs, --turn,
--score, --bx --by --brot, --kx --ky --krot --ksxy --ksz.
"""

import json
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
    m.diffuse_color = (*color, 1)
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Specular IOR Level"].default_value = 0.1
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    sc3 = (
        scale if isinstance(scale, tuple) else (scale,) * 3
    )
    mp.inputs["Scale"].default_value = sc3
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
        last = brick3(nt, mp, last, brick)
    nt.links.new(last, bsdf.inputs["Base Color"])
    if bump:
        bp = nt.nodes.new("ShaderNodeBump")
        bp.inputs["Strength"].default_value = bump
        nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
        nt.links.new(bp.outputs[0], bsdf.inputs["Normal"])
    return m


def brick3(nt, mp, base, scale):
    """Blocks on every wall: three brick projections, mixed
    by the surface normal (a brick node is flat)."""
    N = nt.nodes
    sep = N.new("ShaderNodeSeparateXYZ")
    nt.links.new(mp.outputs[0], sep.inputs[0])

    def proj(a, b):
        c = N.new("ShaderNodeCombineXYZ")
        nt.links.new(sep.outputs[a], c.inputs[0])
        nt.links.new(sep.outputs[b], c.inputs[1])
        br = N.new("ShaderNodeTexBrick")
        br.inputs["Scale"].default_value = scale
        br.inputs["Mortar Size"].default_value = 0.012
        br.inputs["Brick Width"].default_value = 1.6
        br.inputs["Row Height"].default_value = 0.35
        br.inputs["Color1"].default_value = (
            1,
            0.95,
            0.9,
            1,
        )
        br.inputs["Color2"].default_value = (
            0.8,
            0.7,
            0.64,
            1,
        )
        br.inputs["Mortar"].default_value = (
            0.5,
            0.5,
            0.5,
            1,
        )
        nt.links.new(c.outputs[0], br.inputs["Vector"])
        return br.outputs["Color"]

    top, sidex, sidey = proj(0, 1), proj(1, 2), proj(0, 2)
    tc = N.new("ShaderNodeNewGeometry")
    ns = N.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Normal"], ns.inputs[0])
    w = []
    for k in range(3):
        ab = N.new("ShaderNodeMath")
        ab.operation = "ABSOLUTE"
        nt.links.new(ns.outputs[k], ab.inputs[0])
        pw = N.new("ShaderNodeMath")
        pw.operation = "POWER"
        pw.inputs[1].default_value = 6.0
        nt.links.new(ab.outputs[0], pw.inputs[0])
        w.append(pw.outputs[0])

    def ratio(a, b):
        s_ = N.new("ShaderNodeMath")
        nt.links.new(a, s_.inputs[0])
        nt.links.new(b, s_.inputs[1])
        d = N.new("ShaderNodeMath")
        d.operation = "ADD"
        d.inputs[1].default_value = 1e-4
        nt.links.new(s_.outputs[0], d.inputs[0])
        r = N.new("ShaderNodeMath")
        r.operation = "DIVIDE"
        nt.links.new(a, r.inputs[0])
        nt.links.new(d.outputs[0], r.inputs[1])
        return r.outputs[0], s_.outputs[0]

    # x-facing vs z-facing, then y-facing
    f1, sxz = ratio(w[0], w[2])
    m1 = N.new("ShaderNodeMixRGB")
    nt.links.new(f1, m1.inputs["Fac"])
    nt.links.new(top, m1.inputs["Color1"])
    nt.links.new(sidex, m1.inputs["Color2"])
    f2, _ = ratio(w[1], sxz)
    m2 = N.new("ShaderNodeMixRGB")
    nt.links.new(f2, m2.inputs["Fac"])
    nt.links.new(m1.outputs[0], m2.inputs["Color1"])
    nt.links.new(sidey, m2.inputs["Color2"])
    mx = N.new("ShaderNodeMixRGB")
    mx.blend_type = "MULTIPLY"
    mx.inputs["Fac"].default_value = 1.0
    nt.links.new(base, mx.inputs["Color1"])
    nt.links.new(m2.outputs[0], mx.inputs["Color2"])
    return mx.outputs[0]


def terr_mat():
    """Ground coloured by the video points, with grain."""
    m = bpy.data.materials.new("terr")
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 1.0
    bsdf.inputs["Specular IOR Level"].default_value = 0.05
    vc = nt.nodes.new("ShaderNodeVertexColor")
    vc.layer_name = "Col"
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 1.2
    nz.inputs["Detail"].default_value = 10.0
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])
    mx = nt.nodes.new("ShaderNodeMixRGB")
    mx.blend_type = "MULTIPLY"
    mx.inputs["Fac"].default_value = 0.5
    nt.links.new(vc.outputs[0], mx.inputs["Color1"])
    nt.links.new(nz.outputs["Fac"], mx.inputs["Color2"])
    nt.links.new(mx.outputs[0], bsdf.inputs["Base Color"])
    bp = nt.nodes.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 0.4
    nt.links.new(nz.outputs["Fac"], bp.inputs["Height"])
    nt.links.new(bp.outputs[0], bsdf.inputs["Normal"])
    return m


def photo_mat(name, repeat=False):
    """A material of a photo from sources/noravank."""
    m = bpy.data.materials.new("photo_" + name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.95
    bsdf.inputs["Specular IOR Level"].default_value = 0.05
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = bpy.data.images.load(
        os.path.join(
            HERE, "..", "sources", "noravank", name
        )
    )
    tx.extension = "REPEAT" if repeat else "EXTEND"
    tx.image.pack()
    mx = nt.nodes.new("ShaderNodeMixRGB")
    mx.blend_type = "MULTIPLY"
    mx.inputs["Fac"].default_value = 1.0
    k = 0.5 if repeat else 0.8
    mx.inputs["Color2"].default_value = (k, k, k, 1)
    nt.links.new(tx.outputs["Color"], mx.inputs["Color1"])
    nt.links.new(mx.outputs[0], bsdf.inputs["Base Color"])
    return m


def carved_mat():
    """Stone with carved ornament: a lattice of small raised
    diamonds (sines turned 45 degrees across the wall plane,
    metres), as bump and as tone. For walls facing east."""
    m = bpy.data.materials.new("carved")
    m.use_nodes = True
    nt = m.node_tree
    N = nt.nodes
    bsdf = N["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = 0.9
    bsdf.inputs["Specular IOR Level"].default_value = 0.05
    tc = N.new("ShaderNodeTexCoord")
    sp = N.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Object"], sp.inputs[0])

    def op(kind, a, b=None, val=None):
        n = N.new("ShaderNodeMath")
        n.operation = kind
        nt.links.new(a, n.inputs[0])
        if b is not None:
            nt.links.new(b, n.inputs[1])
        elif val is not None:
            n.inputs[1].default_value = val
        return n.outputs[0]

    # along the east wall: the wall runs 31 degrees off the
    # y axis (the church is turned 59 degrees)
    lat = op(
        "ADD",
        op("MULTIPLY", sp.outputs["X"], val=0.857),
        op("MULTIPLY", sp.outputs["Y"], val=0.515),
    )
    zz = sp.outputs["Z"]
    k = 2 * math.pi / 0.31
    u = op("MULTIPLY", op("ADD", lat, zz), val=k)
    v = op("MULTIPLY", op("SUBTRACT", lat, zz), val=k)
    hgt = op("MULTIPLY", op("SINE", u), op("SINE", v))
    hgt = op("ADD", op("MULTIPLY", hgt, val=0.5), val=0.5)
    bp = N.new("ShaderNodeBump")
    bp.inputs["Strength"].default_value = 1.0
    bp.inputs["Distance"].default_value = 0.03
    nt.links.new(hgt, bp.inputs["Height"])
    nt.links.new(bp.outputs[0], bsdf.inputs["Normal"])
    mx = N.new("ShaderNodeMixRGB")
    mx.inputs["Color1"].default_value = (
        0.30,
        0.16,
        0.08,
        1,
    )
    mx.inputs["Color2"].default_value = (
        0.50,
        0.28,
        0.14,
        1,
    )
    nt.links.new(hgt, mx.inputs["Fac"])
    nt.links.new(mx.outputs[0], bsdf.inputs["Base Color"])
    return m


MATS = {}


def make_mats():
    MATS["stone"] = mat(
        "stone", (0.55, 0.29, 0.15), 0.9, 0.12, 1.0, 2.2
    )
    MATS["stone2"] = mat(
        "stone2", (0.44, 0.24, 0.12), 0.95, 0.15, 1.3, 1.6
    )
    MATS["roof"] = mat(
        "roof", (0.10, 0.075, 0.06), 0.8, 0.1, 2.0
    )
    MATS["earth"] = mat(
        "earth", (0.50, 0.30, 0.18), 1.0, 0.25, 0.7
    )
    MATS["grass"] = mat(
        "grass", (0.42, 0.34, 0.17), 1.0, 0.25, 0.9
    )
    MATS["cliff"] = mat(
        "cliff",
        (0.55, 0.26, 0.15),
        1.0,
        0.5,
        (0.3, 0.3, 0.9),
    )
    MATS["paving"] = mat(
        "paving", (0.20, 0.18, 0.16), 0.9, 0.3, 1.0, 1.2
    )
    MATS["iron"] = mat("iron", (0.10, 0.10, 0.10), 0.4)
    MATS["terr"] = terr_mat()
    MATS["facade"] = photo_mat("facade-west.jpg")
    MATS["belfry"] = photo_mat("belfry.jpg", True)
    MATS["carved"] = carved_mat()
    MATS["dark"] = mat("dark", (0.02, 0.015, 0.012), 1.0)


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


def gable(
    name, x, y, z, w, d, h, m, a=0.0, over=0.0, over_l=None
):
    """Roof prism, ridge along the local y axis."""
    ol = over if over_l is None else over_l
    hw, hd = w / 2 + over, d / 2 + ol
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
    ob = from_data(name, place(vs, x, y, z, a), fs, m)
    # the triangular ends are masonry, not roof
    ob.data.materials.append(MATS["stone"])
    ob.data.polygons[1].material_index = 1
    ob.data.polygons[2].material_index = 1
    return ob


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
    """A cross about 1.4 m tall, the arms 0.8 m wide."""
    cyl(name + "a", x, y, z, 0.045 * s, 1.4 * s, "iron", 6)
    box(
        name + "b",
        x,
        y,
        z + 0.9 * s,
        0.8 * s,
        0.08 * s,
        0.08 * s,
        "iron",
    )
    for k, (dx, dz) in enumerate(
        ((0, 1.4), (-0.4, 0.94), (0.4, 0.94))
    ):
        cyl(
            f"{name}r{k}",
            x + dx * s,
            y,
            z + dz * s - 0.04,
            0.07 * s,
            0.1 * s,
            "iron",
            8,
        )


def ngon_pts(r, n=16):
    return [
        (
            r * math.cos(2 * math.pi * i / n),
            r * math.sin(2 * math.pi * i / n),
        )
        for i in range(n)
    ]  # u, v of a disc


def stepped(hw, h):
    """A stepped (stair-edged) gable outline, base on 0."""
    st = [
        (1.0, 0.35),
        (0.72, 0.6),
        (0.45, 0.85),
        (0.2, 1.0),
    ]
    right = [(hw, 0.0)]
    for k, (fx, fh) in enumerate(st):
        right += [(hw * fx, h * fh)]
        if k + 1 < len(st):
            right += [(hw * st[k + 1][0], h * fh)]
    left = [(-u, v) for u, v in reversed(right)]
    return [(-hw, 0.0)] + right + left[:-1]


def rect_pts(u0, v0, u1, v1):
    return [(u0, v0), (u1, v0), (u1, v1), (u0, v1)]


def arch_pts(w, h, pointed=False, n=8):
    """Outline of an arched opening, base centred at 0."""
    rise = 0.866 * w if pointed else w / 2
    s = max(h - rise, 0.0)
    pts = [(-w / 2, 0.0), (w / 2, 0.0)]
    if pointed:
        for k in range(n + 1):
            t = math.radians(60 * k / n)
            pts.append(
                (
                    -w / 2 + w * math.cos(t),
                    s + w * math.sin(t),
                )
            )
        for k in range(1, n):
            t = math.radians(120 + 60 * k / n)
            pts.append(
                (
                    w / 2 + w * math.cos(t),
                    s + w * math.sin(t),
                )
            )
    else:
        for k in range(1, n):
            t = math.pi * k / n
            pts.append(
                (
                    w / 2 * math.cos(t),
                    s + w / 2 * math.sin(t),
                )
            )
    pts.append((-w / 2, s))
    return pts


def face(name, x, y, z, a, pts, d, m):
    """Outline pts (u, v) in a wall plane, d thick; the
    wall's outward normal is local -y (a turns it)."""
    n = len(pts)
    vs = [(u, 0.0, v) for u, v in pts]
    vs += [(u, -d, v) for u, v in pts]
    fs = [
        tuple(range(n - 1, -1, -1)),
        tuple(range(n, 2 * n)),
    ]
    for i in range(n):
        j = (i + 1) % n
        fs.append((i, j, n + j, n + i))
    return from_data(name, place(vs, x, y, z, a), fs, m)


WEST, SOUTH, EAST, NORTH = (
    -math.pi / 2,
    0.0,
    math.pi / 2,
    math.pi,
)


def opening(name, x, y, z, a, w, h, pointed=True, d=0.1):
    """An arched opening: frame round a dark hole."""
    fw = 0.14
    face(
        name + "f",
        x,
        y,
        z,
        a,
        arch_pts(w + 2 * fw, h + fw, pointed),
        d,
        "stone2",
    )
    face(
        name + "h",
        x,
        y,
        z,
        a,
        arch_pts(w, h, pointed),
        d + 0.05,
        "dark",
    )


def door(name, x, y, z, a, w, h, pointed=False, d=0.1):
    """A door: a stone frame and a dark panel in front of it
    (the opening sits in front of any arch behind it).
    pointed="rect" gives a rectangular opening."""
    if pointed == "rect":
        fp = rect_pts(
            -(w + 0.2) / 2, 0, (w + 0.2) / 2, h + 0.1
        )
        hp = rect_pts(-w / 2, 0, w / 2, h)
    else:
        fp = arch_pts(w + 0.2, h + 0.1, pointed)
        hp = arch_pts(w, h, pointed)
    face(name + "f", x, y, z, a, fp, d, "stone2")
    face(name + "h", x, y, z, a, hp, d + 0.015, "dark")


def fillet(name, x, y, sx, sy, r, z0, z1, m="stone"):
    """A quarter-round filling the inside corner at (x, y)
    where an arm meets the main wall (sx, sy point away from
    the building): the rounded bays of the photographs."""
    cx, cy = x + sx * r, y + sy * r
    arc = []
    for k in range(9):
        t = math.pi / 2 * k / 8
        arc.append(
            (
                cx - sx * r * math.cos(t),
                cy - sy * r * math.sin(t),
            )
        )
    ring = [(x, y)] + arc
    n = len(ring)
    vs = [(u, v, z0) for u, v in ring] + [
        (u, v, z1) for u, v in ring
    ]
    fs = [
        tuple(range(n - 1, -1, -1)),
        tuple(range(n, 2 * n)),
    ]
    for i in range(n):
        j = (i + 1) % n
        fs.append((i, j, n + j, n + i))
    return from_data(name, vs, fs, m, smooth=False)


def arm_gable(name, x, y, a, zu, zt, rh):
    """A cross-arm gable, measured on the drone photo p06
    of the north one (the south one is the same: the
    window is in the middle of both): one window in a
    stepped frame with a band below it, a large cross
    above it inside a round blind arch that follows the
    gable, two tall blind arches each side, and a pilaster
    at each edge. u runs along the face, 4.5 m wide, z from
    the ledge (zu) to the apex (zt + rh)."""

    def at(u):
        c = rot((u, 0, 0), a)
        return x + c[0], y + c[1]

    # the frame of the window: three steps and a band below
    for k, (hw, z0, z1, dd, mm) in enumerate(
        (
            (0.55, 3.7, 5.4, 0.05, "stone2"),
            (0.42, 3.8, 5.3, 0.09, "stone"),
            (0.18, zu, 3.75, 0.06, "stone2"),
        )
    ):
        face(
            name + f"f{k}", x, y, z0, a,
            rect_pts(-hw, 0, hw, z1 - z0), dd, mm,
        )  # fmt: skip
    door(name + "w", x, y, 4.0, a, 0.45, 1.0, "rect", 0.13)
    # the broad round arch (springing 6.0, crown 7.45), a
    # double moulding, and the raking moulding on the edge
    blind(name + "ba", x, y, 5.05, a, 2.4, 2.4)
    face(
        name + "bm", x, y, 5.05, a,
        arch_pts(2.55, 2.5), 0.03, "stone2",
    )  # fmt: skip
    hw = 2.25
    for sg in (-1, 1):
        for o1, o2, dd in (
            (0.1, 0.17, 0.05),
            (0.22, 0.27, 0.04),
        ):
            ax_, az_ = sg * hw, zt
            bx_, bz_ = 0.0, zt + rh
            dx, dz = bx_ - ax_, bz_ - az_
            ln = math.hypot(dx, dz)
            nx_, nz_ = -dz / ln, dx / ln
            if nz_ > 0:
                nx_, nz_ = -nx_, -nz_

            def cl(u):  # stop at the middle: a clean mitre
                return sg * max(sg * u, 0.0)

            q = [
                (ax_ + nx_ * o1, az_ + nz_ * o1),
                (cl(bx_ + nx_ * o1), bz_ + nz_ * o1),
                (cl(bx_ + nx_ * o2), bz_ + nz_ * o2),
                (ax_ + nx_ * o2, az_ + nz_ * o2),
            ]
            if sg < 0:
                q = q[::-1]
            face(
                name + f"r{sg}{o1}",
                x,
                y,
                0.0,
                a,
                q,
                dd,
                "stone2",
            )
    # the cross (photo p06): a thin double stem
    # from a pointed foot above the window frame, a narrow
    # top with a knob, arms ending in scrolls
    face(
        name + "xf", x, y, 5.42, a,
        [(-0.1, 0), (0.1, 0), (0.05, 0.16), (-0.05, 0.16)],
        0.15, "stone2",
    )  # fmt: skip
    for k, ux in enumerate((-0.04, 0.04)):
        face(
            name + f"xv{k}", x, y, 5.55, a,
            rect_pts(ux - 0.03, 0, ux + 0.03, 1.4),
            0.17, "stone2",
        )  # fmt: skip
    face(
        name + "xt", x, y, 6.6, a,
        rect_pts(-0.07, 0, 0.07, 0.3), 0.17, "stone2",
    )  # fmt: skip
    face(
        name + "xk", x, y, 6.88, a,
        [(u, v + 0.07) for u, v in ngon_pts(0.1, 10)],
        0.18, "stone2",
    )  # fmt: skip
    face(
        name + "xh", x, y, 6.28, a,
        rect_pts(-0.45, 0, 0.45, 0.2), 0.17, "stone2",
    )  # fmt: skip
    for sg in (-1, 1):
        ex, ey = at(sg * 0.46)
        face(
            name + f"xs{sg}", ex, ey, 6.2, a,
            [(u, v + 0.1) for u, v in ngon_pts(0.13, 12)],
            0.17, "stone2",
        )  # fmt: skip
        face(
            name + f"xs{sg}b", ex, ey, 6.2, a,
            [(u, v + 0.1) for u, v in ngon_pts(0.06, 10)],
            0.19, "stone",
        )  # fmt: skip
    # the plait under the window
    face(
        name + "kn", x, y, 3.1, a,
        [(0, 0), (0.12, 0.2), (0, 0.4), (-0.12, 0.2)],
        0.07, "stone2",
    )  # fmt: skip
    face(
        name + "kn2", x, y, 2.55, a,
        [(0, 0), (0.12, 0.2), (0, 0.4), (-0.12, 0.2)],
        0.07, "stone2",
    )  # fmt: skip
    # tall blind arches (two a side), edge pilasters
    for sg in (-1, 1):
        for k, u in enumerate((1.05, 1.65)):
            bx, by = at(sg * u)
            blind(
                name + f"t{sg}{k}", bx, by, zu, a, 0.45, 2.1
            )
        px, py = at(sg * 2.16)
        face(
            name + f"p{sg}", px, py, zu, a,
            rect_pts(-0.09, 0, 0.09, zt - zu),
            0.08,
            "stone2",
        )  # fmt: skip


def figure(name, x, y, z, a, r):
    """A small figure in low relief: body, head."""
    face(
        name + "b", x, y, z, a,
        rect_pts(-r * 0.8, 0, r * 0.8, r * 3.2),
        0.04,
        "stone2",
    )  # fmt: skip
    face(
        name + "h", x, y, z + r * 3.3, a,
        [(u, v + r * 0.65) for u, v in ngon_pts(r * 0.6)],
        0.05, "stone2",
    )  # fmt: skip


def blind(name, x, y, z, a, w, h, pointed=False):
    """A blind arch: a shallow carved recess."""
    face(
        name,
        x,
        y,
        z,
        a,
        arch_pts(w, h, pointed),
        0.06,
        "stone2",
    )
    face(
        name + "i",
        x,
        y,
        z,
        a,
        arch_pts(w - 0.2, h - 0.15, pointed),
        0.1,
        "stone",
    )


def arch_ring(name, x, y, z, a, w, h, t, d, m):
    """An arch band of width t (a round arch, open)."""
    po = arch_pts(w, h)[1:] + [arch_pts(w, h)[0]]
    pi = arch_pts(w - 2 * t, h - t)
    pi = pi[1:] + [pi[0]]
    n = len(po)
    vs = []
    for off in (0.0, -d):
        vs += [(u, off, v) for u, v in po]
        vs += [(u, off, v) for u, v in pi]
    fs = []
    for k in range(n - 1):
        a0, a1, b0, b1 = k, k + 1, n + k, n + k + 1
        fs.append((a0, a1, b1, b0))  # back
        fs.append(
            (2 * n + a0, 2 * n + b0, 2 * n + b1, 2 * n + a1)
        )  # front
        fs.append((a0, 2 * n + a0, 2 * n + a1, a1))  # outer
        fs.append((b0, b1, 2 * n + b1, 2 * n + b0))  # inner
    return from_data(name, place(vs, x, y, z, a), fs, m)


def rib_cone(name, x, y, z, r1, r2, h, m, n=24, rib=0.035):
    """A cone with a fluted (ribbed) surface."""
    vs, fs = [], []
    for k, r in enumerate((r1, r2)):
        for i in range(2 * n):
            t = math.pi * i / n
            f = 1 - rib * (i % 2)
            vs.append(
                (
                    r * f * math.cos(t),
                    r * f * math.sin(t),
                    k * h,
                )
            )
    for i in range(2 * n):
        j = (i + 1) % (2 * n)
        fs.append((i, j, 2 * n + j, 2 * n + i))
    fs.append(tuple(range(2 * n - 1, -1, -1)))
    fs.append(tuple(range(2 * n, 4 * n)))
    return from_data(name, place(vs, x, y, z), fs, m)


def seams(
    name,
    x,
    y,
    z,
    w,
    d,
    h,
    a=0.0,
    over=0.0,
    ol=None,
    gap=0.6,
):
    """Standing seams of a metal roof (ridge along y)."""
    ol = over if ol is None else ol
    hw, hd = w / 2 + over, d / 2 + ol
    sl = math.hypot(hw, h)
    vs, fs = [], []
    steps = int(2 * hd / gap)
    for k in range(steps + 1):
        yy = -hd + 0.15 + k * (2 * hd - 0.3) / steps
        for sg in (-1, 1):
            nx, nz = sg * h / sl * 0.04, hw / sl * 0.04
            b = len(vs)
            for dy in (-0.03, 0.03):
                vs.append((sg * hw, yy + dy, 0.0))
                vs.append((0.0, yy + dy, h))
            for dy in (-0.03, 0.03):
                vs.append((sg * hw + nx, yy + dy, nz))
                vs.append((nx, yy + dy, h + nz))
            fs.append((b + 4, b + 5, b + 7, b + 6))
            fs.append((b, b + 1, b + 5, b + 4))
            fs.append((b + 2, b + 6, b + 7, b + 3))
    return from_data(
        name, place(vs, x, y, z, a), fs, "roof"
    )


def rotunda(name, x, y, z, r, cols):
    """The belfry, from photos p06, p07 and p08: a moulded
    base ring, columns under round arches, a plain band, a
    cornice, a steep fluted cone (2.9 m on a 3.6 m drum),
    a ball and a cross. Returns the top."""
    cyl(name + "rb", x, y, z, r + 0.1, 0.3, "stone2", 32)
    cyl(
        name + "rc",
        x,
        y,
        z + 0.3,
        r + 0.04,
        0.25,
        "stone",
        32,
    )
    zc = z + 0.55
    colh, rise = 1.45, 0.6
    rc = r - 0.2
    chord = 2 * rc * math.sin(math.pi / cols)
    for i in range(cols):
        t = 2 * math.pi * (i + 0.5) / cols
        cx, cy = x + rc * math.cos(t), y + rc * math.sin(t)
        cyl(
            f"{name}c{i}",
            cx,
            cy,
            zc,
            0.14,
            colh,
            "stone",
            10,
        )
        cyl(
            f"{name}k{i}",
            cx,
            cy,
            zc + colh - 0.3,
            0.2,
            0.2,
            "stone2",
            10,
        )
        cyl(
            f"{name}n{i}",
            cx,
            cy,
            zc + colh - 0.12,
            0.24,
            0.07,
            "stone",
            10,
        )
        cyl(
            f"{name}q{i}",
            cx,
            cy,
            zc + colh - 0.05,
            0.27,
            0.1,
            "stone2",
            10,
        )
        cyl(
            f"{name}t{i}",
            cx,
            cy,
            zc + 0.12,
            0.17,
            0.08,
            "stone",
            10,
        )
        cyl(
            f"{name}s{i}",
            cx,
            cy,
            zc,
            0.19,
            0.12,
            "stone2",
            10,
        )
        tm = 2 * math.pi * (i + 1) / cols
        arch_ring(
            f"{name}a{i}",
            x + (rc + 0.04) * math.cos(tm),
            y + (rc + 0.04) * math.sin(tm),
            zc + colh - 0.05,
            tm + math.pi / 2,
            chord - 0.1,
            rise,
            0.1,
            0.18,
            "stone",
        )
        arch_ring(
            f"{name}m{i}",
            x + (rc + 0.12) * math.cos(tm),
            y + (rc + 0.12) * math.sin(tm),
            zc + colh - 0.05,
            tm + math.pi / 2,
            chord + 0.2,
            rise + 0.12,
            0.07,
            0.07,
            "stone2",
        )
    cyl(
        name + "sc",
        x,
        y,
        zc - 0.02,
        r + 0.02,
        0.06,
        "stone2",
        32,
    )
    zb = zc + colh + rise
    cyl(
        name + "cor", x, y, zb, r + 0.12, 0.15, "stone2", 32
    )
    top = zb + 0.15
    cone = rib_cone(
        name + "roof",
        x,
        y,
        top,
        r + 0.15,
        0.1,
        4.05,
        "belfry",
        24,
        0.03,
    )
    cyl_uv(cone, x, y, top, top + 4.05)
    tip = top + 4.05
    cyl(
        name + "ball",
        x,
        y,
        tip - 0.05,
        0.14,
        0.28,
        "iron",
        8,
    )
    cross(name + "x", x, y, tip + 0.2, 1.0)
    return tip + 1.6


def cyl_uv(ob, cx, cy, za, zb):
    """UVs for the unrolled belfry photo: u the angle round
    the axis (cx, cy); v the height, the cone's za..zb laid
    on the image rows of the cone (z 13.45 to 16.35 there,
    9.2 to 16.4 over the whole image)."""
    me = ob.data
    uv = me.uv_layers.new(name="UV")
    for poly in me.polygons:
        pts = [me.vertices[i].co for i in poly.vertices]
        us = [
            math.atan2(p.y - cy, p.x - cx) / (2 * math.pi)
            for p in pts
        ]
        if max(us) - min(us) > 0.5:
            us = [u + 1.0 if u < 0 else u for u in us]
        for li, u, p in zip(poly.loop_indices, us, pts):
            t = (p.z - za) / (zb - za)
            zi = 13.45 + t * (16.35 - 13.45)
            uv.data[li].uv = (u, (zi - 9.2) / 7.2)


# --- terrain


def grid(name, n, m, f, mat_name):
    """A mesh over an n x m grid; f(i, j) gives a point."""
    bm = bmesh.new()
    vs = [
        [bm.verts.new(f(i, j)) for i in range(n + 1)]
        for j in range(m + 1)
    ]
    for j in range(m):
        for i in range(n):
            bm.faces.new(
                (
                    vs[j][i],
                    vs[j][i + 1],
                    vs[j + 1][i + 1],
                    vs[j + 1][i],
                )
            )
    me = bpy.data.meshes.new(name)
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    link(ob, mat_name)
    return ob


def terrain():
    """Land from the video: a height field and colours made
    by noravank_fit.py from the reconstruction. The court is
    held flat, the slopes follow the cloud."""
    import numpy as np

    d = np.load(os.path.join(HERE, "noravank_terrain.npz"))
    z = d["z"].astype(float)
    rgb = d["rgb"].astype(float) / 255.0
    x0, y0, st = (float(v) for v in d["ext"])
    ny, nx = z.shape[0] - 1, z.shape[1] - 1

    def f(i, j):
        x, y = x0 + st * i, y0 + st * j
        dx = max(-14.0 - x, 0.0, x - 18.0)
        dy = max(-34.0 - y, 0.0, y - 14.0)
        w = min(1.0, math.hypot(dx, dy) / 12.0)
        return (x, y, -0.05 + w * (z[j, i] + 0.05))

    ob = grid("terrain", nx, ny, f, "terr")
    ca = ob.data.color_attributes.new(
        "Col", "FLOAT_COLOR", "POINT"
    )
    for j in range(ny + 1):
        for i in range(nx + 1):
            r, g, b = (0.7 * c**2.2 for c in rgb[j, i])
            ca.data[j * (nx + 1) + i].color = (r, g, b, 1.0)
    return ob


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
    seams(
        name + "s",
        x,
        y,
        z + wall_h,
        d,
        w,
        rh,
        a + math.pi / 2,
        0.18,
    )


def roofed(
    name, x, y, z, w, d, h, a=0.0, over=0.05, ol=0.0
):
    """A gable roof with standing seams; the gable ends
    stay flush with the wall."""
    gable(name, x, y, z, w, d, h, "roof", a, over, ol)
    seams(name + "s", x, y, z, w, d, h, a, over, ol)


FACADE_PX = 140.0  # photo pixels per metre
FACADE_ROW0 = 1470.0  # image row of the ground (v = 0)


def photo_face(name, x, y, a, pts):
    """A flat face in the wall plane, textured with the
    straightened photo of the west facade
    (sources/noravank/facade-west.jpg: 140 px per metre,
    the axis at column 500, the ground at row 1470).
    pts are (u, v) in the wall's frame; u grows to the
    viewer's left."""
    vs = [(u, 0.0, v) for u, v in pts]
    ob = from_data(
        name,
        place(vs, x, y, 0.0, a),
        [tuple(range(len(pts)))],
        "facade",
    )
    uv = ob.data.uv_layers.new(name="UV")
    for i, (u, v) in enumerate(pts):
        col = (500.0 - u * FACADE_PX) / 1000.0
        row = (FACADE_ROW0 - v * FACADE_PX) / 1512.0
        uv.data[i].uv = (col, 1.0 - row)
    return ob


# Walls and gables of the two-storey church, in its frame
# (x east, y north, z up): name, corner, direction along
# the base (the wall faces to the right of it), width,
# height, gable or not. noravank_fit.py --bake paints each
# from the photographs; MAIN_BOXES hide a wall from them.
MAIN_FACES = [
    ("lowS", (-5.35, -3, 0.4), (1, 0), 10.7, 2.6, 0),
    ("lowN", (5.35, 3, 0.4), (-1, 0), 10.7, 2.6, 0),
    ("lowE", (5.35, -3, 0.4), (0, 1), 6.0, 2.6, 0),
    ("upS", (-4.95, -2.25, 3.12), (1, 0), 9.9, 2.58, 0),
    ("upN", (4.95, 2.25, 3.12), (-1, 0), 9.9, 2.58, 0),
    ("upE", (4.95, -2.25, 3.12), (0, 1), 4.5, 2.58, 0),
    ("gabE", (4.95, -2.25, 5.7), (0, 1), 4.5, 2.8, 1),
    ("armS", (-1.75, -3, 3.12), (1, 0), 4.5, 2.58, 0),
    ("armN", (2.75, 3, 3.12), (-1, 0), 4.5, 2.58, 0),
    ("gabS", (-1.75, -3, 5.7), (1, 0), 4.5, 2.8, 1),
    ("gabN", (2.75, 3, 5.7), (-1, 0), 4.5, 2.8, 1),
]
MAIN_BOXES = [  # centre, half sizes
    ((0, 0, 1.7), (5.35, 3, 1.3)),
    ((0, 0, 4.41), (4.95, 2.25, 1.29)),
    ((0.5, 0, 4.41), (2.25, 3, 1.29)),
]


def baked(name):
    """True when the painted image of a wall is made."""
    return os.path.exists(
        os.path.join(
            HERE,
            "..",
            "sources",
            "noravank",
            f"main-{name}.jpg",
        )
    )


def baked_face(f):
    """Put a baked wall or gable on the church, 1 cm out."""
    name, o, u2, w, h, tri = f
    u = (u2[0], u2[1], 0)
    n = (u2[1], -u2[0], 0)
    o = [o[i] + n[i] * 0.012 for i in range(3)]
    if tri:
        pts = [(0, 0), (w, 0), (w / 2, h)]
    else:
        pts = [(0, 0), (w, 0), (w, h), (0, h)]
    vs = [
        (o[0] + u[0] * a, o[1] + u[1] * a, o[2] + b)
        for a, b in pts
    ]
    key = "main-" + name
    if key not in MATS:
        MATS[key] = photo_mat(f"main-{name}.jpg")
    ob = from_data(
        "m_" + name, vs, [tuple(range(len(vs)))], key
    )
    uv = ob.data.uv_layers.new(name="UV")
    for i, (a, b) in enumerate(pts):
        uv.data[i].uv = (a / w, b / h)
    return ob


def export_faces(path):
    """Write the faces and boxes (world metres)."""
    import numpy as np

    deg = float(arg("brot", -59.0))
    th = math.radians(deg)
    c, s_ = math.cos(th), math.sin(th)
    t = np.array(
        [
            float(arg("bx", 0.2)),
            float(arg("by", -0.14)),
            0.0,
        ]
    )
    R = np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1.0]])

    def pt(p):
        return (R @ np.array(p, float) + t).tolist()

    def vec(p):
        return (R @ np.array(p, float)).tolist()

    out = {"faces": [], "boxes": []}
    for name, o, u2, wd, h, tri in MAIN_FACES:
        u, n = (u2[0], u2[1], 0), (u2[1], -u2[0], 0)
        out["faces"].append(
            dict(
                name=name, o=pt(o), u=vec(u), n=vec(n),
                w=wd, h=h, tri=tri,
            )
        )  # fmt: skip
    for cen, half in MAIN_BOXES:
        out["boxes"].append(
            dict(c=pt(cen), half=list(half), rot=deg)
        )
    with open(path, "w") as fh:
        json.dump(out, fh)
    print("faces", len(out["faces"]))


def two_storey(x, y):
    """The two-storey church with the belfry (1339).

    Sizes from the straightened photo of the west facade
    (about 7.5 m per model unit, 15%): the lower wall 6.0
    wide to a ledge at 3.0 m; the upper wall 4.5 wide, set
    back, to eaves at 5.7 m; a steep gable to 8.5 m; the
    drum as wide as the upper wall."""
    # plan and levels from the measured elevation drawing:
    # 1.5 : 1, east and west arms equal (2.25 m each), the
    # north and south arms a third of that (0.75 m)
    L, W = 9.2, 6.0
    PL, LOW, UP, RH = 0.4, 2.6, 2.88, 2.45
    W2, L2 = 4.5, 9.0
    BX = 0.0  # the crossing, in the middle
    zc = PL + LOW  # the ledge
    zu = zc + 0.12
    zt = zu + UP  # eaves
    box("t_plinth", x, y, 0, L + 0.4, W + 0.4, PL, "stone2")
    box("t_low", x, y, PL, L, W, LOW, "stone")
    box(
        "t_cornice",
        x,
        y,
        zc,
        L + 0.3,
        W + 0.3,
        0.12,
        "stone2",
    )
    box("t_up", x, y, zu, L2, W2, UP, "stone")
    roofed("t_roof1", x, y, zt, W2, L2, RH, math.pi / 2)
    # the cross arm: equal gables north and south
    box("t_tr", x + BX, y, zu, W2, W, UP, "stone")
    roofed("t_roof2", x + BX, y, zt, W2, W, RH)
    # rounded bays in the crossing's four inside corners
    for sx in (-1, 1):
        for sy in (-1, 1):
            fillet(
                f"t_fb{sx}{sy}", x + BX + sx * W2 / 2,
                y + sy * W2 / 2, sx, sy, 1.0, zu, zu + 2.2,
            )  # fmt: skip
    # a little slab roof on each rounded bay, the tiny slit
    # in the north-west one (photo p06)
    for sx in (-1, 1):
        for sy in (-1, 1):
            gable(
                f"t_fr{sx}{sy}",
                x + BX + sx * (W2 / 2 + 0.55),
                y + sy * (W2 / 2 + 0.55),
                zu + 2.15, 1.3, 1.1, 0.5, "roof", 0.0,
            )  # fmt: skip
    opening(
        "t_sl",
        x + BX - 2.7,
        y + 3.0,
        4.2,
        NORTH,
        0.1,
        0.3,
        False,
    )
    # the four small gables in the valleys beside the drum
    # (the drawing's small triangles), ridge in the valley
    for sx in (-1, 1):
        for sy in (-1, 1):
            u = 1.5
            zv = zt + RH * (1 - u / (W2 / 2))
            gable(
                f"t_cg{sx}{sy}",
                x + BX + sx * u,
                y + sy * u,
                zv - 0.05, 1.1, 1.6, 1.25, "roof",
                math.atan2(-sx, sy),
            )  # fmt: skip
    # drum and belfry (the base ring at 9.2 m)
    cyl(
        "t_drum",
        x + BX,
        y,
        zt + 0.5,
        1.9,
        8.55 - zt - 0.5,
        "stone",
        32,
    )
    top = rotunda("t_bell", x + BX, y, 8.55, 2.0, 12)
    # west facade: the photo on the wall and the gable
    xl = x - L / 2
    xu = x - L2 / 2
    photo_face(
        "t_fl",
        xl - 0.01,
        y,
        WEST,
        rect_pts(-W / 2, PL, W / 2, zc),
    )
    gab = [
        (-W2 / 2, zu), (W2 / 2, zu), (W2 / 2, zt),
        (0.0, zt + RH), (-W2 / 2, zt),
    ]  # fmt: skip
    photo_face("t_fu", xu - 0.01, y, WEST, gab)
    # the long walls are plain (photos p06, p07, p17,
    # p18): a tiny slit low down, and a narrow one in
    # each cross-arm gable
    for sy, a in ((-W / 2, SOUTH), (W / 2, NORTH)):
        opening(
            f"t_s{a:.0f}", x, y + sy, 1.0, a,
            0.13, 0.35, False,
        )  # fmt: skip
        arm_gable(
            f"t_a{a:.0f}", x + BX, y + sy, a, zu, zt, RH
        )
    # --- the east end: the drawing and the ground photo
    # (positions in metres, measured on the straightened
    # photographs; the axis of the doors is the church's)
    xe = x + L / 2
    xu = x + L2 / 2
    # lower door: a round arch, a carved arched frame, and
    # three small figures in the arch
    face(
        "t_edf", xe, y, PL, EAST,
        arch_pts(1.3, 1.5), 0.07, "carved",
    )  # fmt: skip
    door("t_ed", xe, y, PL, EAST, 0.8, 1.15, False, 0.1)
    for k, dy in enumerate((-0.2, 0.0, 0.2)):
        figure(
            f"t_edg{k}",
            xe + 0.07,
            y + dy,
            PL + 1.2,
            EAST,
            0.07,
        )
    for sg in (-1, 1):
        cyl(
            f"t_edc{sg}", xe + 0.08, y + sg * 0.64,
            PL, 0.06, 1.2, "stone", 8,
        )  # fmt: skip
    # two flights from the corners to a landing (feet 2.3 m
    # from the middle, landing 0.8 m wide, 52 degrees)
    n, run = 12, 1.9 / 12
    top = zc - 0.2
    rise = (top - PL) / n
    for sg in (-1, 1):
        for i in range(n):
            hz = PL + rise * (i + 1)
            z0 = max(PL, hz - 0.45)
            box(
                f"t_es{sg}{i}", xe + 0.45,
                y + sg * (2.3 - run * (i + 0.5)),
                z0, 0.9, run, hz - z0, "stone2",
            )  # fmt: skip
    box(
        "t_el",
        xe + 0.45,
        y,
        top - 0.25,
        0.9,
        0.8,
        0.25,
        "stone2",
    )
    # upper door: stepped frames round a round-arched one;
    # the carved field fills the frames and the arch, the
    # door is a dark opening in front, three figures above
    zd = top
    for k, (hw, h1, tw, h2, dd, mm) in enumerate(
        (
            (1.1, 1.7, 0.55, 2.5, 0.05, "carved"),
            (0.95, 1.55, 0.42, 2.3, 0.09, "stone"),
            (0.75, 1.9, 0.0, 1.9, 0.13, "carved"),
        )
    ):
        pts = [(-hw, 0.0), (hw, 0.0), (hw, h1)]
        if tw:
            pts += [
                (tw, h1),
                (tw, h2),
                (-tw, h2),
                (-tw, h1),
            ]
        else:
            pts += [(0.0, h2)]
        pts += [(-hw, h1)]
        face(f"t_ef{k}", xu, y, zd, EAST, pts, dd, mm)
    face(
        "t_ea", xu, y, zd + 0.1, EAST,
        arch_pts(1.24, 1.8), 0.17, "carved",
    )  # fmt: skip
    door("t_eu", xu, y, zc, EAST, 0.76, 1.15, False, 0.2)
    for k, dy in enumerate((-0.22, 0.0, 0.22)):
        figure(
            f"t_eug{k}",
            xu + 0.17,
            y + dy,
            zc + 1.3,
            EAST,
            0.07,
        )
    for sg in (-1, 1):
        blind(
            f"t_eb{sg}",
            xu,
            y + sg * 1.6,
            zu,
            EAST,
            0.7,
            2.1,
        )
        for oy in (1.3, 1.9):
            cyl(
                f"t_ec{sg}{oy}", xu + 0.05, y + sg * oy, zu,
                0.06, 2.0, "stone", 8,
            )  # fmt: skip
    # the cross in the gable: a stepped base, flared ends
    face(
        "t_xb", xu, y, 5.45, EAST,
        rect_pts(-0.3, 0, 0.3, 0.12), 0.07, "stone2",
    )  # fmt: skip
    face(
        "t_xb2", xu, y, 5.57, EAST,
        rect_pts(-0.18, 0, 0.18, 0.1), 0.08, "stone2",
    )  # fmt: skip
    face(
        "t_xv", xu, y, 5.67, EAST,
        rect_pts(-0.09, 0, 0.09, 1.08), 0.08, "stone2",
    )  # fmt: skip
    face(
        "t_xh", xu, y, 6.2, EAST,
        rect_pts(-0.5, 0, 0.5, 0.17), 0.08, "stone2",
    )  # fmt: skip
    for oy, oz in ((-0.5, 6.17), (0.5, 6.17), (0.0, 6.72)):
        face(
            f"t_xe{oy}{oz}", xu, y + oy, oz, EAST,
            rect_pts(-0.12, 0, 0.12, 0.23), 0.08, "stone2",
        )  # fmt: skip
    # a carved panel on the lower wall by the north
    # flight, and little incised crosses left of the stairs
    face(
        "t_pn", xe, y + 2.5, 0.5, EAST,
        arch_pts(0.36, 1.0), 0.05, "carved",
    )  # fmt: skip
    for k, (cy, cz) in enumerate(
        ((-2.77, 1.78), (-2.2, 1.7))
    ):
        for dy, dz, w, h in (
            (0, 0, 0.03, 0.2),
            (0, 0.1, 0.16, 0.03),
        ):
            face(
                f"t_ix{k}{dz}", xe, y + cy + dy,
                cz + dz, EAST,
                rect_pts(-w / 2, 0, w / 2, h),
                0.02, "stone2",
            )  # fmt: skip
    # a carved stele on a block against the south wall
    box(
        "t_sb",
        xe - 1.5,
        y - W / 2 - 0.45,
        0.0,
        1.0,
        0.9,
        0.6,
        "stone2",
    )
    box(
        "t_ss",
        xe - 1.5,
        y - W / 2 - 0.45,
        0.6,
        0.18,
        0.5,
        1.15,
        "stone",
    )
    face(
        "t_sc", xe - 1.41, y - W / 2 - 0.45,
        0.85, EAST,
        arch_pts(0.38, 0.85), 0.03, "carved",
    )  # fmt: skip
    for f in MAIN_FACES:  # (only those made and checked)
        if baked(f[0]):
            baked_face(f)
    return top


def cruciform(x, y):
    """The older church, with a drum and a lower hall."""
    L, W = 8.6, 7.4
    box(
        "c_plinth", x, y, 0, L + 0.8, W + 0.8, 0.4, "stone2"
    )
    box("c_walls", x, y, 0.4, L, W, 5.9, "stone")
    box(
        "c_band", x, y, 5.9, L + 0.3, W + 0.3, 0.2, "stone2"
    )
    zt = 6.3
    roofed(
        "c_roof1", x, y, zt, W, L, 2.3, math.pi / 2, 0.22
    )
    roofed("c_roof2", x, y, zt, L - 3.0, W, 2.3, 0.0, 0.22)
    ax = x + L / 2 - 0.2
    cyl("c_apse", ax, y, 0.4, 1.7, 5.4, "stone", 16)
    rib_cone(
        "c_apser", ax, y, 5.8, 1.8, 0.1, 1.5, "roof", 16
    )
    cyl("c_drum", x, y, zt + 0.3, 2.0, 2.6, "stone", 32)
    cyl("c_drumb", x, y, zt + 2.7, 2.1, 0.2, "stone2", 32)
    rib_cone(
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
    for k in range(4):
        t = math.pi / 2 * k + math.pi / 4
        opening(
            f"c_dw{k}",
            x + 2.0 * math.cos(t),
            y + 2.0 * math.sin(t),
            zt + 1.0,
            t + math.pi / 2,
            0.3,
            1.0,
            False,
        )
    for sy, a in ((-W / 2, SOUTH), (W / 2, NORTH)):
        for k, ox in enumerate((-2.4, 0.0, 2.4)):
            opening(
                f"c_w{a:.0f}{k}",
                x + ox,
                y + sy,
                1.8,
                a,
                0.4,
                2.2,
                True,
            )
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
    opening(
        "c_door",
        x - L / 2 - 6.4,
        y,
        0.0,
        WEST,
        1.1,
        2.3,
        False,
    )
    for sy, a in ((-3.5, SOUTH), (3.5, NORTH)):
        opening(
            f"c_hw{a:.0f}",
            hx,
            y + sy,
            2.0,
            a,
            0.3,
            0.9,
            False,
        )
    return zt + 7.5


def small_house(name, x, y, a=0.0, w=3.2, d=4.6):
    walls_gabled(name, x, y, 0.0, d, w, 2.0, 1.1, a)
    c = rot((0, -w / 2, 0), a)
    opening(
        name + "d",
        x + c[0],
        y + c[1],
        0.0,
        a,
        0.7,
        1.5,
        False,
    )


def wall_run(name, pts, h=1.3, t=0.7):
    for i in range(len(pts) - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]
        L = math.hypot(x1 - x0, y1 - y0)
        a = math.atan2(y1 - y0, x1 - x0)
        cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
        z0 = -0.4
        box(
            f"{name}{i}",
            cx,
            cy,
            z0,
            L,
            t,
            h + 0.3,
            "stone2",
            a,
        )
        box(
            f"{name}c{i}",
            cx,
            cy,
            z0 + h + 0.3,
            L,
            t + 0.1,
            0.12,
            "stone",
            a,
        )


def paving():
    """Plaza round the churches and the paths."""

    lift = [0.0]

    def slab(n, x, y, w, d, a=0.0):
        # each slab a little higher: no coplanar overlaps
        lift[0] += 0.012
        box(
            n,
            x,
            y,
            -0.02,
            w,
            d,
            0.06 + lift[0],
            "paving",
            a,
        )

    slab("p_a", 0.0, 0.0, 12.5, 10.0)
    slab("p_c", -8.5, 1.5, 6.0, 6.0)
    slab("p_d", 6.0, -6.0, 9.0, 2.4, 0.5)
    slab("p_e", -4.0, -8.0, 18.0, 2.0, 0.05)


def ruins():
    """Low wall footprints, a well and grave slabs."""
    rooms = [
        (-6.0, 8.0, 3.2, 2.4),
        (-2.8, 8.4, 2.6, 3.0),
        (-5.6, 11.0, 3.6, 2.0),
        (-1.0, 11.6, 2.2, 2.4),
    ]
    for k, (x, y, w, d) in enumerate(rooms):
        for sx in (-1, 1):
            box(
                f"r{k}x{sx}",
                x + sx * w / 2,
                y,
                0.0,
                0.5,
                d,
                0.9,
                "stone2",
            )
        for sy in (-1, 1):
            box(
                f"r{k}y{sy}",
                x,
                y + sy * d / 2,
                0.0,
                w,
                0.5,
                0.7,
                "stone2",
            )
    cyl("well", -3.5, 5.2, 0.0, 0.7, 0.8, "stone2", 12)
    cyl("wellh", -3.5, 5.2, 0.79, 0.45, 0.02, "dark", 12)
    for r in range(3):
        for c in range(5):
            box(
                f"slab{r}{c}",
                -9.2 + c * 1.0,
                -6.6 - r * 1.1,
                0.0,
                0.6,
                1.5,
                0.1,
                "stone2",
                0.05,
            )
    for c in range(9):
        box(
            f"kh{c}",
            -14.0 + c * 1.5,
            -6.9,
            0.0,
            0.5,
            0.18,
            0.9 + 0.1 * (c % 3),
            "stone",
        )


def group(fn, tx, ty, deg, sxy=1.0, sz=1.0):
    """Build with fn() at the origin, then turn the new
    objects by deg about z and move them to tx, ty."""
    from mathutils import Matrix

    before = set(bpy.data.objects.keys())
    fn()
    m = (
        Matrix.Translation((tx, ty, 0))
        @ Matrix.Rotation(math.radians(deg), 4, "Z")
        @ Matrix.Diagonal((sxy, sxy, sz, 1.0))
    )
    for ob in bpy.data.objects:
        if ob.name not in before:
            ob.data.transform(m)


def older_church():
    cruciform(0.0, 0.0)
    box("p_k", 0.0, 0.0, -0.02, 13.5, 10.0, 0.07, "paving")


def build():
    make_mats()
    terrain()
    box("deep", -8, 4, -80, 1500, 1500, 20, "earth")
    paving()
    # the belfry church is turned 59 degrees against the
    # frame of the older church (walls fitted to the cloud)
    group(
        lambda: two_storey(0.0, 0.0),
        float(arg("bx", 0.2)),
        float(arg("by", -0.14)),
        float(arg("brot", -59.0)),
    )
    group(
        older_church,
        float(arg("kx", -7.4)),
        float(arg("ky", -26.1)),
        float(arg("krot", -65.0)),
        float(arg("ksxy", 1.2)),
        float(arg("ksz", 0.64)),
    )
    ruins()
    small_house("h1", -9.0, 15.0, 0.1)
    small_house("h2", -17.0, 12.5, -0.2)
    # the east wall of the court, with a gate (video frames)
    wall_run("wallE", [(15.5, -33), (16.3, -5)], 1.4)
    wall_run("wallF", [(16.3, -2), (14.5, 16)], 1.4)


# --- render

VIEWS = {
    "crossN": (
        (17.9, 10.6, 6.6),
        (2.77, 1.4, 6.6),
        3.4,
        4.0,
    ),
    "ortho_N": (
        (17.34, 10.16, 5.0),
        (2.77, 1.405, 5.0),
        10,
        10,
    ),
    "ortho_S": (
        (-16.94, -10.44, 5.0),
        (-2.37, -1.69, 5.0),
        10,
        10,
    ),
    "southgable": (
        (-5.8, -15.3, 2.5),
        (-2.37, -1.69, 5.0),
        16,
    ),
    "northgable": ((6.2, 15.0, 2.5), (2.77, 1.4, 5.0), 16),
    "eastdoor": ((6.4, -10.4, 3.4), (2.52, -4.0, 3.5), 13),
    "east_el": (
        (72.4, -120.1, 8.3),
        (0.2, -0.14, 8.3),
        4.0,
    ),
    "west_el": (
        (-72.0, 119.8, 8.3),
        (0.2, -0.14, 8.3),
        4.0,
    ),
    "aerial": ((22, -36, 22), (-4, -12, 5), 30),
    "west": ((-30, 3, 8), (0, 0, 7), 28),
    "gorge": ((36, 24, 15), (0, -8, 5), 30),
    "top": ((0, -10, 90), (0, -10, 0), 36),
    "facade": ((-8.8, 21.5, 7.0), (0.5, 6.1, 5.0), 24),
    "south": ((-12, -16, 6.0), (-0.1, 0.3, 4.0), 26),
    "east": ((9.5, -18.0, 6.5), (3.5, -5.0, 3.0), 28),
    "north": ((9, 16, 7.0), (-0.1, 0.3, 4.0), 26),
    "belfry": ((-4.5, 5.5, 13.5), (0.2, -0.1, 11.5), 22),
    "older": ((-22, -40, 9), (-7.4, -26.1, 5), 28),
    "stair": ((8, -16, 6), (0, -3.5, 3), 28),
}


def setup_world():
    w = bpy.data.worlds.new("sky")
    w.use_nodes = True
    nt = w.node_tree
    sky = nt.nodes.new("ShaderNodeTexSky")
    sky.sky_type = "NISHITA"
    sky.sun_elevation = math.radians(30)
    sky.sun_rotation = math.radians(250)
    sky.sun_intensity = 0.45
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
    sc.view_settings.view_transform = "Filmic"
    sc.view_settings.exposure = -0.6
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
        loc, tgt, fov, *extra = VIEWS[v]
        cam.location = loc
        if (
            extra
        ):  # a straight-on view: orthographic, square
            cam.data.type = "ORTHO"
            cam.data.ortho_scale = extra[0]
            sc.render.resolution_y = size
        else:
            cam.data.type = "PERSP"
            sc.render.resolution_y = int(size * 0.875)
        cam.data.angle = math.radians(fov * 2)
        look(cam, tgt)
        sc.render.filepath = os.path.join(OUT, v + ".png")
        bpy.ops.render.render(write_still=True)


def render_cams(path, size):
    """Render the buildings from camera poses (a json from
    noravank_fit.py) to compare with the video frames."""
    from mathutils import Matrix

    data = json.load(open(path))
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    full = "--full" in ARGS
    sc.cycles.samples = 40 if full else 6
    sc.cycles.use_denoising = full
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.exposure = -1.0 if full else 0.0
    sc.render.film_transparent = not full
    only = arg("only")
    for ob in bpy.data.objects:
        if not full and ob.name in ("terrain", "deep"):
            ob.hide_render = True
        if only and not ob.name.startswith(
            tuple(only.split(","))
        ):
            if ob.name != "cam":
                ob.hide_render = True
    cam = bpy.data.objects.new(
        "cam", bpy.data.cameras.new("cam")
    )
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    w, h = data["size"]
    sc.render.resolution_x, sc.render.resolution_y = w, h
    sc.render.resolution_percentage = 100
    cam.data.sensor_width = 36
    cam.data.lens = data["fx"] / w * 36
    pick = arg("frames", "")
    tag = arg("tag", "")
    for name, mw in data["frames"].items():
        if pick and name not in pick.split(","):
            continue
        cam.matrix_world = Matrix(mw)
        iw, ih, ifx = data.get("intr", {}).get(
            name, (w, h, data["fx"])
        )
        sc.render.resolution_x, sc.render.resolution_y = (
            iw,
            ih,
        )
        cam.data.lens = ifx / iw * 36
        sc.render.filepath = os.path.join(
            OUT, f"ov{tag}_{name}.png"
        )
        bpy.ops.render.render(write_still=True)


def score_church(path):
    """Fit the belfry church to cloud points (an .npy of x,
    y, z in model metres): the median distance from the
    points to the model's surface, over turn, shift and
    scale. Prints the best few."""
    import numpy as np
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree

    make_mats()
    before = set(bpy.data.objects.keys())
    (cruciform if arg("what") == "older" else two_storey)(
        0.0, 0.0
    )
    verts, tris = [], []
    for ob in bpy.data.objects:
        if ob.name in before:
            continue
        me = ob.data
        base = len(verts)
        verts += [tuple(v.co) for v in me.vertices]
        for poly in me.polygons:
            vi = [base + i for i in poly.vertices]
            for k in range(1, len(vi) - 1):
                tris.append((vi[0], vi[k], vi[k + 1]))
    bvh = BVHTree.FromPolygons(verts, tris)
    P = np.load(path)
    res = []

    def cost(rot, tx, ty, f, fz):
        a = math.radians(rot)
        c, s_ = math.cos(a), math.sin(a)
        d = []
        for x, y, z in P:
            x, y = x - tx, y - ty
            q = Vector(
                (
                    (c * x + s_ * y) / f,
                    (-s_ * x + c * y) / f,
                    z / fz,
                )
            )
            loc = bvh.find_nearest(q)[0]
            d.append(
                min((q - loc).length * f, 1.5)
                if loc
                else 1.5
            )
        return float(np.median(d)), float(np.mean(d))

    if arg("wide"):
        out = []
        for rot in range(-180, 180, 8):
            for f in (1.0, 1.2):
                for tx, ty in (
                    (0, 0),
                    (-2, 0),
                    (2, 0),
                    (0, -2),
                    (0, 2),
                ):
                    c = cost(rot, tx, ty, f, 1.0)
                    out.append(
                        (round(c[0], 3), rot, tx, ty, f)
                    )
        out.sort()
        print("wide", out[:6])
        return
    if arg("profile"):
        out = []
        for rot in range(-180, 180, 6):
            c = cost(rot, 2.5, 1.0, 1.05, 1.12)
            out.append(
                (rot, round(c[0], 3), round(c[1], 3))
            )
        print("profile", out)
        return
    res = []
    fixed = [float(arg("rot"))] if arg("rot") else None
    for rot in fixed or range(-65, -25, 4):
        for f in (1.0, 1.1, 1.2):
            for fz in (0.9, 1.0, 1.1):
                for tx in (0, 2, 4):
                    for ty in (-1, 1, 3):
                        c = cost(rot, tx, ty, f, fz)
                        res.append((*c, rot, tx, ty, f, fz))
    res.sort()
    print(
        "coarse",
        [[round(v, 2) for v in r] for r in res[:3]],
    )
    r0 = res[0]
    res = []
    for rot in fixed or np.arange(
        r0[2] - 4, r0[2] + 4.1, 2.0
    ):
        for f in np.arange(r0[5] - 0.1, r0[5] + 0.11, 0.05):
            for fz in np.arange(
                r0[6] - 0.1, r0[6] + 0.11, 0.05
            ):
                for tx in np.arange(
                    r0[3] - 1, r0[3] + 1.1, 0.5
                ):
                    for ty in np.arange(
                        r0[4] - 1, r0[4] + 1.1, 0.5
                    ):
                        c = cost(rot, tx, ty, f, fz)
                        res.append((*c, rot, tx, ty, f, fz))
    res.sort()
    for r in res[:5]:
        print("fine", [round(v, 3) for v in r])


def add_refs(img_dir, cam_json, plane_img):
    """The photographs laid on the model, to check it in
    Blender: a camera at the position solved for photo p06
    with the photo as its background (look through it, turn
    the background's opacity), and a plane on the north wall
    carrying the photo straightened onto that wall (hidden
    in renders). Not part of the model."""
    d = json.load(open(cam_json))
    iw, ih, fx = d["intr"]["p06"]
    mw = d["frames"]["p06"]
    from mathutils import Matrix

    cam = bpy.data.objects.new(
        "ref_cam_p06", bpy.data.cameras.new("ref_cam_p06")
    )
    bpy.context.collection.objects.link(cam)
    cam.matrix_world = Matrix(mw)
    cam.data.sensor_width = 36
    cam.data.lens = fx / iw * 36
    cam.data.clip_end = 400
    path = os.path.join(img_dir, "p06.jpg")
    if os.path.exists(path):
        img = bpy.data.images.load(path)
        img.pack()
        cam.data.show_background_images = True
        bg = cam.data.background_images.new()
        bg.image = img
        bg.alpha = 0.6
        bg.display_depth = "FRONT"
        bg.frame_method = "FIT"
    sc = bpy.context.scene
    sc.render.resolution_x, sc.render.resolution_y = iw, ih
    sc.render.resolution_percentage = 50
    sc.camera = cam
    # the plane on the north wall (local x east, y north)
    th = math.radians(float(arg("brot", -59.0)))
    c, s_ = math.cos(th), math.sin(th)
    t = (float(arg("bx", 0.2)), float(arg("by", -0.14)))

    def w(px, py, pz):
        return (
            c * px - s_ * py + t[0],
            s_ * px + c * py + t[1],
            pz,
        )

    yy = 3.0 + 0.04
    quad = [
        w(5, yy, 0),
        w(-5, yy, 0),
        w(-5, yy, 10),
        w(5, yy, 10),
    ]
    me = bpy.data.meshes.new("ref_N")
    me.from_pydata(quad, [], [(0, 1, 2, 3)])
    uv = me.uv_layers.new(name="UV")
    for i, (u, v) in enumerate(
        ((0, 0), (1, 0), (1, 1), (0, 1))
    ):
        uv.data[i].uv = (u, v)
    ob = bpy.data.objects.new("ref_N_wall", me)
    bpy.context.collection.objects.link(ob)
    ob.hide_render = True
    m = bpy.data.materials.new("ref_N")
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    tx = nt.nodes.new("ShaderNodeTexImage")
    tx.image = bpy.data.images.load(plane_img)
    tx.image.pack()
    em = nt.nodes.new("ShaderNodeEmission")
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = 0.6
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(tx.outputs["Color"], em.inputs["Color"])
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs["Surface"])
    try:
        m.surface_render_method = "BLENDED"
    except (AttributeError, TypeError):
        m.blend_method = "BLEND"
    ob.data.materials.append(m)


def turntable(n, size):
    """n frames of a camera circling the two-storey church
    (out/turn/NNN.png); join them with ffmpeg."""
    sc = bpy.context.scene
    sc.render.engine = "CYCLES"
    sc.view_settings.view_transform = "Filmic"
    sc.view_settings.exposure = -0.6
    sc.cycles.samples = int(arg("samples", 20))
    sc.cycles.use_denoising = True
    sc.render.resolution_x = size
    sc.render.resolution_y = int(size * 0.875)
    cam = bpy.data.objects.new(
        "cam", bpy.data.cameras.new("cam")
    )
    bpy.context.collection.objects.link(cam)
    sc.camera = cam
    cam.data.angle = math.radians(52)
    cx, cy = 0.2, -0.14
    r, h = float(arg("r", 27)), float(arg("h", 9.5))
    os.makedirs(os.path.join(OUT, "turn"), exist_ok=True)
    for i in range(n):
        t = 2 * math.pi * i / n + math.radians(100)
        cam.location = (
            cx + r * math.cos(t),
            cy + r * math.sin(t),
            h,
        )
        look(cam, (cx, cy, 8.2))
        sc.render.filepath = os.path.join(
            OUT, "turn", f"{i:03d}.png"
        )
        bpy.ops.render.render(write_still=True)


def main():
    os.makedirs(OUT, exist_ok=True)
    bpy.ops.wm.read_factory_settings(use_empty=True)
    if arg("faces"):
        return export_faces(arg("faces"))
    if arg("score"):
        return score_church(arg("score"))
    build()
    setup_world()
    if arg("refs"):
        add_refs(
            arg("refs"),
            os.path.join(HERE, "noravank_cam_p06.json"),
            os.path.join(
                HERE,
                "..",
                "sources",
                "noravank",
                "ref-N-p06.jpg",
            ),
        )
    bpy.ops.wm.save_as_mainfile(
        filepath=os.path.join(OUT, "noravank.blend")
    )
    if "--glb" in ARGS:
        bpy.ops.export_scene.gltf(
            filepath=os.path.join(OUT, "noravank.glb"),
            export_format="GLB",
            export_apply=True,
        )
    if arg("turn"):
        turntable(int(arg("turn")), int(arg("size", 640)))
    elif arg("cams"):
        render_cams(arg("cams"), 0)
    elif "--no-render" not in ARGS:
        views = arg("views", ",".join(VIEWS)).split(",")
        render(views, int(arg("size", 960)))


main()
