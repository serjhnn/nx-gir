"""Noravank: the photogrammetry steps, in order.

Needs ffmpeg, and pycolmap, opencv-python-headless, numpy
and Pillow (pip). Not run by the Blender script; its results
are read by noravank_fit.py. All files go in one work
folder WORK (not in git). How it fits together:
notes/noravank.md.

    python3 blender/noravank_sfm.py frames VIDEO WORK
    python3 blender/noravank_sfm.py video WORK
    python3 blender/noravank_sfm.py photos PHOTO_DIR WORK
    python3 blender/noravank_sfm.py locate WORK

frames  6 pictures a second from the flight video:
        WORK/frames/f0001.jpg ... (124 for the 20.7 s clip)
video   the video alone, in order: WORK/video/0 (all 124
        registered, 69k points, 0.55 px); about 7 minutes.
photos  the 20 stills (p00 ... p19: the files of PHOTO_DIR
        in name order, cut to 2400 px) added to the same
        model: WORK/all (144 images, 82k points, 0.73 px).
        Every image against every other: about 16 minutes
        on 4 cores.
locate  each photo on its own against the fixed video
        model (2D-3D matches through the video frames): the
        photo's pose in the video's frame and its own focal
        length: WORK/loc.json. The poses from `photos`
        drift a few metres near the church; these do not.

Then, in noravank_fit.py:
    --cams=f0090,...  poses of video frames (WORK/video/0)
    --loc=WORK/loc.json --shift=2.13,1.62,1.0  of photos
"""

import glob
import json
import os
import shutil
import subprocess
import sys

import numpy as np
import pycolmap
from PIL import Image


def frames(video, work):
    out = os.path.join(work, "frames")
    os.makedirs(out, exist_ok=True)
    subprocess.run(
        [
            "ffmpeg", "-v", "error", "-i", video,
            "-vf", "fps=6", "-qscale:v", "2",
            os.path.join(out, "f%04d.jpg"),
        ],
        check=True,
    )  # fmt: skip
    print(len(os.listdir(out)), "frames")


def video(work):
    db = os.path.join(work, "video.db")
    if os.path.exists(db):
        os.remove(db)
    ro = pycolmap.ImageReaderOptions()
    ro.camera_model = "OPENCV"
    img = os.path.join(work, "frames")
    pycolmap.extract_features(
        db, img, reader_options=ro,
        camera_mode=pycolmap.CameraMode.SINGLE,
    )  # fmt: skip
    po = pycolmap.SequentialPairingOptions()
    po.overlap = 15
    pycolmap.match_sequential(db, pairing_options=po)
    out = os.path.join(work, "video")
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    maps = pycolmap.incremental_mapping(db, img, out)
    for k, m in maps.items():
        print(k, m.num_reg_images(), m.num_points3D())


def photos(photo_dir, work):
    img = os.path.join(work, "all_img")
    os.makedirs(img, exist_ok=True)
    for f in glob.glob(
        os.path.join(work, "frames", "*.jpg")
    ):
        shutil.copy(f, img)
    files = sorted(
        glob.glob(os.path.join(photo_dir, "*.jpg"))
    )
    for i, f in enumerate(files):
        im = Image.open(f)
        im.thumbnail((2400, 2400))
        im.save(
            os.path.join(img, f"p{i:02d}.jpg"), quality=95
        )
    names = [f"p{i:02d}.jpg" for i in range(len(files))]
    db = os.path.join(work, "all.db")
    shutil.copy(os.path.join(work, "video.db"), db)
    ro = pycolmap.ImageReaderOptions()
    ro.camera_model = "OPENCV"
    pycolmap.extract_features(
        db, img, image_names=names, reader_options=ro,
        camera_mode=pycolmap.CameraMode.PER_IMAGE,
    )  # fmt: skip
    pycolmap.match_exhaustive(db)
    out = os.path.join(work, "all")
    shutil.rmtree(out, ignore_errors=True)
    os.makedirs(out)
    maps = pycolmap.incremental_mapping(
        db,
        img,
        out,
        input_path=os.path.join(work, "video", "0"),
    )
    for k, m in maps.items():
        print(k, m.num_reg_images(), m.num_points3D())
    # the model is written straight into WORK/all


def locate(work):
    rec = pycolmap.Reconstruction(
        os.path.join(work, "video", "0")
    )
    db = pycolmap.Database.open(
        os.path.join(work, "all.db")
    )
    imgs = {i.name: i for i in db.read_all_images()}
    vid = {
        n: i for n, i in imgs.items() if n.startswith("f")
    }
    kp3 = {}  # video keypoint -> 3D point
    for im in rec.images.values():
        kp3[im.image_id] = {
            k: p.point3D_id
            for k, p in enumerate(im.points2D)
            if p.has_point3D()
        }
    res = {}
    for n, pi in sorted(imgs.items()):
        if n[0] != "p":
            continue
        cam = db.read_camera(pi.camera_id)
        kpp = db.read_keypoints(pi.image_id)[:, :2]
        votes = {}
        for fi in vid.values():
            if fi.image_id not in kp3:
                continue
            try:
                tv = db.read_two_view_geometry(
                    pi.image_id, fi.image_id
                )
            except Exception:
                continue
            m = tv.inlier_matches
            if m is None or len(m) == 0:
                continue
            for r in np.asarray(m):
                p3 = kp3[fi.image_id].get(int(r[1]))
                if p3 is not None:
                    v = votes.setdefault(int(r[0]), {})
                    v[p3] = v.get(p3, 0) + 1
        pts2, pts3 = [], []
        for k, v in votes.items():
            pts2.append(kpp[k])
            pts3.append(rec.points3D[max(v, key=v.get)].xyz)
        print(n, "2D-3D", len(pts2), end=" ")
        if len(pts2) < 30:
            print("too few")
            continue
        w, h = cam.width, cam.height
        cam = pycolmap.Camera(
            model="OPENCV", width=w, height=h,
            params=[810, 810, w / 2, h / 2, 0, 0, 0, 0],
        )  # fmt: skip
        opts = pycolmap.AbsolutePoseEstimationOptions()
        opts.estimate_focal_length = True
        opts.ransac.max_error = 12.0
        r = pycolmap.estimate_and_refine_absolute_pose(
            np.array(pts2), np.array(pts3), cam, opts
        )
        if r is None:
            print("failed")
            continue
        print(
            "inliers",
            r["num_inliers"],
            "focal",
            cam.params[0],
        )
        pose = r["cam_from_world"]
        res[n] = dict(
            R=pose.rotation.matrix().tolist(),
            t=pose.translation.tolist(),
            w=w, h=h, fx=cam.params[0],
            inl=int(r["num_inliers"]),
        )  # fmt: skip
    path = os.path.join(work, "loc.json")
    with open(path, "w") as f:
        json.dump(res, f)
    print("saved", path, len(res), "photos")


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    step, a = sys.argv[1], sys.argv[2:]
    if step == "frames":
        frames(a[0], a[1])
    elif step == "video":
        video(a[0])
    elif step == "photos":
        photos(a[0], a[1])
    elif step == "locate":
        locate(a[0])
    else:
        sys.exit(__doc__)


main()
