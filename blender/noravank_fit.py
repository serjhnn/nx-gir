"""Noravank: fit the model to the video reconstruction.

Needs numpy, scipy and pycolmap, and a COLMAP sparse model
of the flight video (sequential matching, OPENCV camera;
see blender/README.md). Not run by the Blender script.

    python3 blender/noravank_fit.py MODEL_DIR \\
        [--cams=f0090,f0112] [--out=blender/out]
    python3 blender/noravank_fit.py x --loc=WORK/loc.json \\
        --shift=2.13,1.62,1.0 [--out=blender/out]

Writes in the folder of this script:
  noravank_align.json    ground plane (made once, kept)
  noravank_terrain.npz   height field + colours (kept)
and in --out: cams.json, for `noravank.py --cams=`.
--loc turns the photo poses of noravank_sfm.py into the same
cams.json (--shift: the photos' frame sat that far east,
north and up of the video's church, by the walls). The other
modes (--rectify, --bake, --unroll) are told in
notes/noravank.md.

The frame: x, y on the ground, z up, metres; the cross
facade of the two-storey church faces -x. SCALE is not a
measurement: the cars, the footprint and the roof
heights agree on about 7.5 m per model unit (15%).
"""

import json
import os
import sys

import numpy as np
import pycolmap
from scipy import ndimage
from scipy.interpolate import griddata

HERE = os.path.dirname(os.path.abspath(__file__))
SCALE, YAW, A0 = 7.5, np.radians(44.0), (-2.2, 2.4)
EXT = (-110.0, -120.0, 1.0)  # x0, y0, step (m)


def arg(name, default=None):
    for a in sys.argv[1:]:
        if a.startswith("--" + name + "="):
            return a.split("=", 1)[1]
    return default


def ground_plane(rec):
    """Up vector and a point: RANSAC planes by the path."""
    ids = list(rec.points3D)
    P = np.array([rec.points3D[i].xyz for i in ids])
    cams = np.array(
        [i.projection_center() for i in rec.images.values()]
    )
    pool = P[
        np.linalg.norm(P - np.median(cams, 0), axis=1) < 14
    ]
    rng = np.random.default_rng(0)
    planes = []
    for _ in range(4):
        best, bn = None, 0
        for _ in range(3000):
            s = pool[
                rng.choice(len(pool), 3, replace=False)
            ]
            n = np.cross(s[1] - s[0], s[2] - s[0])
            if np.linalg.norm(n) < 1e-9:
                continue
            n /= np.linalg.norm(n)
            c = (np.abs((pool - s[0]) @ n) < 0.12).sum()
            if c > bn:
                bn, best = c, (n, s[0])
        n, p = best
        side = np.sign(((cams - p) @ n).mean())
        planes.append((n * side, p))
        pool = pool[np.abs((pool - p) @ n) >= 0.12]
    up = np.mean([n for n, _ in planes], 0)
    up /= np.linalg.norm(up)
    a = np.cross(up, [1, 0, 0])
    a /= np.linalg.norm(a)
    R = np.stack([a, np.cross(up, a), up])
    return R, planes[0][1]


def load_align(rec):
    path = os.path.join(HERE, "noravank_align.json")
    if not os.path.exists(path):
        R, p0 = ground_plane(rec)
        with open(path, "w") as f:
            json.dump(
                {"R": R.tolist(), "p0": p0.tolist()}, f
            )
    d = json.load(open(path))
    return np.array(d["R"]), np.array(d["p0"])


def to_model(X, R, p0):
    """Points in the COLMAP frame to model metres."""
    c, s = np.cos(YAW), np.sin(YAW)
    Rz = np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
    A = (X - p0) @ R.T - np.array([*A0, 0.0])
    return SCALE * A @ Rz.T, Rz


def terrain(rec, R, p0):
    ids = list(rec.points3D)
    X = np.array([rec.points3D[i].xyz for i in ids])
    C = (
        np.array([rec.points3D[i].color for i in ids])
        / 255.0
    )
    B, _ = to_model(X, R, p0)
    x0, y0, st = EXT
    nx, ny = 200, 180
    gx = x0 + st * np.arange(nx + 1)
    gy = y0 + st * np.arange(ny + 1)
    ix = np.clip(
        ((B[:, 0] - x0) / st).astype(int), -1, nx + 1
    )
    iy = np.clip(
        ((B[:, 1] - y0) / st).astype(int), -1, ny + 1
    )
    ok = (ix >= 0) & (ix <= nx) & (iy >= 0) & (iy <= ny)
    z = np.full((ny + 1, nx + 1), np.nan)
    rgb = np.zeros((ny + 1, nx + 1, 3))
    key = iy[ok] * (nx + 1) + ix[ok]
    for k in np.unique(key):
        m = ok.copy()
        m[ok] = key == k
        z.flat[k] = np.percentile(B[m, 2], 80)
        rgb.flat[k * 3 : k * 3 + 3] = C[m].mean(0)
    have = ~np.isnan(z)
    gxx, gyy = np.meshgrid(gx, gy)
    pts = np.stack([gxx[have], gyy[have]], 1)
    lin = griddata(pts, z[have], (gxx, gyy), "linear")
    near = griddata(pts, z[have], (gxx, gyy), "nearest")
    z = np.where(np.isnan(lin), near, lin)
    out = np.zeros_like(rgb)
    for k in range(3):
        v = rgb[..., k][have]
        lin = griddata(pts, v, (gxx, gyy), "linear")
        near = griddata(pts, v, (gxx, gyy), "nearest")
        out[..., k] = np.where(np.isnan(lin), near, lin)
    z = ndimage.median_filter(z, size=7)  # stray points
    z = ndimage.gaussian_filter(z, 1.5)
    out = ndimage.gaussian_filter(out, (1.0, 1.0, 0))
    np.savez_compressed(
        os.path.join(HERE, "noravank_terrain.npz"),
        z=z.astype(np.float16),
        rgb=(out * 255).astype(np.uint8),
        ext=np.array(EXT),
    )
    print(
        "terrain",
        z.shape,
        z.min().round(1),
        z.max().round(1),
    )


def cams(rec, R, p0, names, out):
    _, Rz = to_model(np.zeros((1, 3)), R, p0)
    frames, intr = {}, {}
    for im in rec.images.values():
        nm = im.name.split(".")[0]
        if nm not in names:
            continue
        c2w = im.cam_from_world().inverse()
        Rcw = c2w.rotation.matrix()
        pos, _ = to_model(c2w.translation[None], R, p0)
        ax = [Rz @ (R @ Rcw[:, k]) for k in range(3)]
        M = np.eye(4)
        M[:3, 0], M[:3, 1], M[:3, 2] = ax[0], -ax[1], -ax[2]
        M[:3, 3] = pos[0]
        frames[nm] = M.tolist()
        cam = rec.cameras[im.camera_id]
        intr[nm] = [cam.width, cam.height, cam.params[0]]
    data = {
        "size": [cam.width, cam.height],
        "fx": cam.params[0],
        "frames": frames,
        "intr": intr,
    }
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "cams.json"), "w") as f:
        json.dump(data, f)
    print(len(frames), "cameras")


def locs(path, R, p0, out, shift):
    """Photo poses (noravank_sfm.py locate) in model metres,
    each with its own focal length, moved by shift."""
    loc = json.load(open(path))
    _, Rz = to_model(np.zeros((1, 3)), R, p0)
    frames, intr = {}, {}
    for n, v in loc.items():
        Rwc = np.array(v["R"]).T
        C = -Rwc @ np.array(v["t"])
        pos, _ = to_model(C[None], R, p0)
        ax = [Rz @ (R @ Rwc[:, k]) for k in range(3)]
        M = np.eye(4)
        M[:3, 0], M[:3, 1], M[:3, 2] = ax[0], -ax[1], -ax[2]
        M[:3, 3] = pos[0] - np.array(shift)
        k = n.split(".")[0]
        frames[k] = M.tolist()
        intr[k] = [v["w"], v["h"], v["fx"]]
    w, h, fx = next(iter(intr.values()))
    data = {
        "size": [w, h], "fx": fx,
        "frames": frames, "intr": intr,
    }  # fmt: skip
    os.makedirs(out, exist_ok=True)
    with open(os.path.join(out, "cams.json"), "w") as f:
        json.dump(data, f)
    print(len(frames), "photo cameras")


# the belfry, in the church's frame (see noravank.py)
BELFRY = dict(
    world_axis=(3.36 + 0.5 * 0.515, 1.34 - 0.5 * 0.857),
    turn=-59.0,
    shift=(-2.75, -1.06, -0.18),  # the photos' own frame
    z0=9.2,
    z1=16.4,
    w=1440,
    ppm=150.0,
)


def belfry_radius(z):
    """Radius of the solid belfry parts at height z, or None
    where the arcade is open (the stack in noravank.py)."""
    if z < 9.5:
        return 1.9
    if z < 9.75:
        return 1.84
    if z < 12.3:
        return None
    if z < 13.3:
        return 1.8
    if z < 13.45:
        return 1.92
    if z < 16.35:
        return 1.95 - 1.85 * (z - 13.45) / 2.9
    return None


def unroll(cams_path, img_dir, out):
    """Unroll the belfry from the photos that see it:
    columns are the angle, rows the height."""
    import cv2

    d = json.load(open(cams_path))
    b = BELFRY
    ax = b["world_axis"][0] + b["shift"][0]
    ay = b["world_axis"][1] + b["shift"][1]
    w = b["w"]
    h = int((b["z1"] - b["z0"]) * b["ppm"])
    acc = np.zeros((h, w, 3))
    wsum = np.zeros((h, w))
    th = np.linspace(0, 2 * np.pi, w, endpoint=False)
    zs = b["z1"] - (np.arange(h) + 0.5) / b["ppm"]
    R = np.array([belfry_radius(z) or np.nan for z in zs])
    ang = th + np.radians(b["turn"])
    X = ax + R[:, None] * np.cos(ang)[None, :]
    Y = ay + R[:, None] * np.sin(ang)[None, :]
    Z = np.repeat(zs[:, None] + b["shift"][2], w, 1)
    P = np.stack([X, Y, Z], -1).reshape(-1, 3)
    # outward normal (slightly up on the cone)
    nz = np.where(zs > 13.45, 0.55, 0.0)
    N = np.stack(
        [
            np.cos(ang)[None, :] * np.ones((h, 1)),
            np.sin(ang)[None, :] * np.ones((h, 1)),
            np.repeat(nz[:, None], w, 1),
        ],
        -1,
    ).reshape(-1, 3)
    N /= np.linalg.norm(N, axis=1, keepdims=True)
    valid = ~np.isnan(P[:, 0])
    used = []
    for name, M in d["frames"].items():
        iw, ih, fx = d["intr"][name]
        img = cv2.imread(
            os.path.join(img_dir, name + ".jpg")
        )
        if img is None:
            continue
        M = np.array(M)
        cam = M[:3, 3]
        V = cam[None, :] - P
        dist = np.linalg.norm(V, axis=1)
        cosv = np.einsum("ij,ij->i", V, N) / dist
        c = (
            np.linalg.inv(M) @ np.c_[P, np.ones(len(P))].T
        ).T
        u = fx * c[:, 0] / -c[:, 2] + iw / 2
        v = -fx * c[:, 1] / -c[:, 2] + ih / 2
        ok = (
            valid & (cosv > 0.35) & (c[:, 2] < 0)
            & (u > 4) & (u < iw - 5)
            & (v > 4) & (v < ih - 5)
            & (dist < 40)
        )  # fmt: skip
        if ok.sum() < 500:
            continue
        wt = np.zeros(len(P))
        wt[ok] = cosv[ok] ** 2 * (fx / dist[ok])
        samp = cv2.remap(
            img.astype(np.float32),
            u.reshape(h, w).astype(np.float32),
            v.reshape(h, w).astype(np.float32),
            cv2.INTER_LINEAR,
        )
        acc += samp * wt.reshape(h, w, 1)
        wsum += wt.reshape(h, w)
        used.append((name, int(ok.sum())))
    print("photos used:", used)
    res = np.where(
        wsum[..., None] > 0,
        acc / np.maximum(wsum, 1e-9)[..., None],
        0,
    )
    cover = (wsum > 0) & ~np.isnan(R)[:, None]
    # fill holes from the nearest column (the far side)
    res[~cover] = 0
    cv2.imwrite(
        out,
        res.astype(np.uint8),
        [cv2.IMWRITE_JPEG_QUALITY, 88],
    )
    print(
        "saved",
        out,
        res.shape,
        "coverage",
        cover.mean().round(2),
    )


def hits_box(o, d, box, dist):
    """Which rays o + t d, 0 < t < dist, cross the box (c,
    half sizes, turned rot degrees about z)."""
    th = np.radians(box["rot"])
    c, s_ = np.cos(th), np.sin(th)
    R = np.array([[c, s_, 0], [-s_, c, 0], [0, 0, 1.0]])
    oc = (o - np.array(box["c"])) @ R.T
    dc = d @ R.T
    h = np.array(box["half"])
    with np.errstate(divide="ignore", invalid="ignore"):
        t1, t2 = (-h - oc) / dc, (h - oc) / dc
        tn = np.nanmax(np.minimum(t1, t2), axis=1)
        tf = np.nanmin(np.maximum(t1, t2), axis=1)
    return (tn < tf) & (tf > 0) & (tn < dist)


def bake(
    faces_path, cams_path, img_dir, out_dir, ppm=100.0
):
    """Paint each wall from the photographs: each pixel
    from the photo that sees it best (face-on, near, not
    hidden by the church itself)."""
    import cv2

    data = json.load(open(faces_path))
    d = json.load(open(cams_path))
    imgs = {}
    for name in d["frames"]:
        im = cv2.imread(
            os.path.join(img_dir, name + ".jpg")
        )
        if im is not None:
            imgs[name] = im
    os.makedirs(out_dir, exist_ok=True)
    for f in data["faces"]:
        o, u, n = (np.array(f[k]) for k in ("o", "u", "n"))
        w, h = f["w"], f["h"]
        nu, nv = int(w * ppm), int(h * ppm)
        a = (np.arange(nu) + 0.5) / ppm
        b = h - (np.arange(nv) + 0.5) / ppm
        P = (
            o[None, None, :]
            + a[None, :, None] * u[None, None, :]
            + b[:, None, None] * np.array([0, 0, 1.0])
        ).reshape(-1, 3)
        best = np.full(len(P), -1.0)
        out = np.zeros((len(P), 3), np.float32)
        for name, M in d["frames"].items():
            if name not in imgs:
                continue
            M = np.array(M)
            iw, ih, fx = d["intr"][name]
            cam = M[:3, 3]
            V = cam[None, :] - P
            dist = np.linalg.norm(V, axis=1)
            cosv = (V @ n) / dist
            c = (
                np.linalg.inv(M)
                @ np.c_[P, np.ones(len(P))].T
            ).T
            uu = fx * c[:, 0] / -c[:, 2] + iw / 2
            vv = -fx * c[:, 1] / -c[:, 2] + ih / 2
            ok = (
                (cosv > 0.3) & (c[:, 2] < 0) & (dist < 70)
                & (uu > 3) & (uu < iw - 4)
                & (vv > 3) & (vv < ih - 4)
            )  # fmt: skip
            score = np.where(ok, cosv**2 * fx / dist, -1.0)
            m = score > best
            idx = np.where(m)[0]
            if len(idx) == 0:
                continue
            dirs = V[idx] / dist[idx, None]
            hid = np.zeros(len(idx), bool)
            for bx in data["boxes"]:
                hid |= hits_box(
                    P[idx] + n * 0.05, dirs, bx, dist[idx]
                )
            m[idx[hid]] = False
            smp = cv2.remap(
                imgs[name].astype(np.float32),
                uu.reshape(nv, nu).astype(np.float32),
                vv.reshape(nv, nu).astype(np.float32),
                cv2.INTER_LINEAR,
            ).reshape(-1, 3)
            out[m] = smp[m]
            best[m] = score[m]
        missing = best < 0
        if missing.any() and (~missing).any():
            out[missing] = out[~missing].mean(0)
        img = out.reshape(nv, nu, 3)
        path = os.path.join(
            out_dir, "main-" + f["name"] + ".jpg"
        )
        cv2.imwrite(
            path,
            img.astype(np.uint8),
            [cv2.IMWRITE_JPEG_QUALITY, 86],
        )
        print(
            f["name"],
            img.shape,
            "unseen %.0f%%" % (100 * missing.mean()),
        )


# the church's place (noravank.py: bx, by, brot)
CHURCH = dict(x=0.2, y=-0.14, rot=-59.0)
# the walls that can be straightened: a point on the wall,
# the outward normal and "right" for a viewer outside, in
# the church's frame (x east, y north, z up)
WALLS = {
    "N": dict(p=(0, 3.0, 0), n=(0, 1, 0), r=(-1, 0, 0)),
    "S": dict(p=(0, -3.0, 0), n=(0, -1, 0), r=(1, 0, 0)),
}


def rectify(wall, cams_path, img_dir, name, out, ppm=100.0):
    """Straighten one photograph onto a wall plane of the
    church (10 x 10 m around the wall's middle, ppm pixels a
    metre): what lies on the plane is true to scale and in
    place; what stands off it (roofs, belfry) is smeared.
    A reference to check the model, not a texture."""
    import cv2

    w = WALLS[wall]
    th = np.radians(CHURCH["rot"])
    c, s_ = np.cos(th), np.sin(th)
    R = np.array([[c, -s_, 0], [s_, c, 0], [0, 0, 1.0]])
    t = np.array([CHURCH["x"], CHURCH["y"], 0.0])
    p0, n, r = (
        np.array(w[k], float) for k in ("p", "n", "r")
    )
    d = json.load(open(cams_path))
    M = np.array(d["frames"][name])
    iw, ih, fx = d["intr"][name]
    img = cv2.imread(os.path.join(img_dir, name + ".jpg"))
    nu = nv = int(10 * ppm)
    a = (np.arange(nu) + 0.5) / ppm - 5.0  # along "right"
    z = 10.0 - (np.arange(nv) + 0.5) / ppm
    P = (
        p0[None, None, :]
        + a[None, :, None] * r[None, None, :]
        + z[:, None, None] * np.array([0, 0, 1.0])
    )
    P[..., 2] = z[:, None]
    W = (R @ P.reshape(-1, 3).T).T + t
    cc = (np.linalg.inv(M) @ np.c_[W, np.ones(len(W))].T).T
    u = fx * cc[:, 0] / -cc[:, 2] + iw / 2
    v = -fx * cc[:, 1] / -cc[:, 2] + ih / 2
    out_img = cv2.remap(
        img,
        u.reshape(nv, nu).astype(np.float32),
        v.reshape(nv, nu).astype(np.float32),
        cv2.INTER_LANCZOS4,
        borderMode=cv2.BORDER_CONSTANT,
    )
    os.makedirs(out, exist_ok=True)
    path = os.path.join(out, f"ref-{wall}-{name}.jpg")
    cv2.imwrite(
        path, out_img, [cv2.IMWRITE_JPEG_QUALITY, 88]
    )
    print("saved", path, out_img.shape)


def main():
    if arg("loc"):
        R, p0 = load_align(None)
        shift = [
            float(v)
            for v in arg("shift", "0,0,0").split(",")
        ]
        out = arg("out", os.path.join(HERE, "out"))
        return locs(arg("loc"), R, p0, out, shift)
    if arg("rectify"):
        return rectify(
            arg("rectify"),
            arg("cams"),
            arg("imgs"),
            arg("photo"),
            arg("out"),
        )
    if arg("bake"):
        return bake(
            arg("bake"),
            arg("cams"),
            arg("imgs"),
            arg("out"),
        )
    if arg("unroll"):
        return unroll(
            arg("unroll"), arg("imgs"), arg("out")
        )
    rec = pycolmap.Reconstruction(sys.argv[1])
    R, p0 = load_align(rec)
    out = arg("out", os.path.join(HERE, "out"))
    if arg("cams"):
        cams(rec, R, p0, arg("cams").split(","), out)
    else:
        terrain(rec, R, p0)


main()
