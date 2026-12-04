#!/usr/bin/env python3
"""Make the banners look like plates from an old book.

Each picture is faded to brown ink on yellowed paper:
grain, spots of age, browned edges. Done once here, so
the page does no filtering of its own. Needs Pillow
and numpy.

  render-banner.py             all the banners (BANNERS)
  render-banner.py a.jpg ...   only these pictures
  render-banner.py --out DIR   write there, not beside
                               the picture

web/x.jpg gives web/x-book.jpg. The page shows it in
place of x.jpg on every theme but black (pic() in
js/home.js). Run it again after a new banner picture, and
list the picture in BANNERS.
"""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

WEB = Path(__file__).resolve().parent.parent / "web"
# the pictures of the banners (the painted map's
# banner too; the Map page keeps the map as painted)
BANNERS = [
    "img/map/base.webp",
    "banner.jpg",
    "contribute.jpg",
    "zenob-glak-face.jpg",
    "smbat-sparapet-face.jpg",
    "new-translations-face.jpg",
]
INK = np.array([52, 32, 16], float)
PAPER = np.array([240, 222, 176], float)
EDGE = np.array([150, 100, 52], float)


def noise(rng, shape, blur):
    """Smooth noise in 0..1 of the given (h, w)."""
    h, w = shape
    a = rng.random((h, w)).astype(np.float32)
    im = Image.fromarray((a * 255).astype(np.uint8))
    im = im.filter(ImageFilter.GaussianBlur(blur))
    a = np.asarray(im, np.float32)
    a -= a.min()
    return a / max(a.max(), 1)


def make(src, out, seed=7):
    rng = np.random.default_rng(seed)
    im = Image.open(src).convert("RGB")
    w, h = im.size
    # sizes of the effects are for a picture 1600 wide
    sc = w / 1600
    rgb = np.asarray(im, np.float32)
    lum = rgb @ np.array([0.299, 0.587, 0.114])
    lum = (lum / 255) ** 0.8
    # pale: the dark ends lifted, less contrast
    lum = 0.12 + 0.88 * lum
    k = lum[..., None]
    out_rgb = INK + (PAPER - INK) * k
    # grain, fine and uneven
    fine = noise(rng, (h, w), 0.7 * sc)
    out_rgb *= (0.9 + 0.2 * fine)[..., None]
    # soft stains, a few darker spots of age
    cloud = noise(rng, (h, w), 40 * sc)
    out_rgb *= (0.82 + 0.3 * cloud)[..., None]
    spots = noise(rng, (h, w), 6 * sc)
    spots = np.clip((spots - 0.78) * 5, 0, 1)
    out_rgb *= (1 - 0.3 * spots)[..., None]
    # browned edges, more at the sides
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    dx = np.abs(x / w - 0.5) * 2
    dy = np.abs(y / h - 0.5) * 2
    d = np.maximum(dx**2.2, dy**3)
    d = np.clip((d - 0.25) / 0.75, 0, 1)[..., None]
    out_rgb = out_rgb * (1 - d) + (EDGE * out_rgb / 255) * d
    img = Image.fromarray(
        np.clip(out_rgb, 0, 255).astype(np.uint8)
    )
    img.save(
        out, quality=82, optimize=True, progressive=True
    )


def main():
    ap = argparse.ArgumentParser(
        description=__doc__,
        formatter_class=argparse.RawTextHelpFormatter,
    )
    ap.add_argument(
        "pictures",
        nargs="*",
        help="pictures to convert (default: BANNERS)",
    )
    ap.add_argument("--out", help="the folder to write")
    a = ap.parse_args()
    srcs = [Path(p) for p in a.pictures]
    if not srcs:
        srcs = [WEB / b for b in BANNERS]
    for src in srcs:
        dest = Path(a.out) if a.out else src.parent
        dest.mkdir(parents=True, exist_ok=True)
        out = dest / f"{src.stem}-book{src.suffix}"
        make(src, out)
        print("wrote", out)


if __name__ == "__main__":
    main()
