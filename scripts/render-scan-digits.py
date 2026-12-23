#!/usr/bin/env python3
"""Draw the digits of nxGir Dzeragir with the scribe's
pen (sources/w541/marks/0030.png ... 0039.png), and
ֆ Ֆ (0586.png, 0556.png), which he never wrote.

He wrote no digits (numbers are letters in his
Gospels), so they are drawn: old-style figures, 0 1 2
as tall as his small letters, 6 8 rising, 3 4 5 7 9
going below the line, as his letters do. Each stroke
is a middle line swept by a broad nib of his size and
angle (measured on his letters: the width of every
stroke against its direction, NIB_L by NIB_T at
NIB_ANGLE), slanted like his hand (SLANT), the pen
pressed a little unevenly and the edges moved a
little (ROUGH), as his ink is.

Needs numpy, scipy and Pillow:

    python3 scripts/render-scan-digits.py
    python3 scripts/render-scan-font.py
    python3 scripts/render-scan-digits.py \\
        --out /tmp/digits  # to look first
"""

import argparse
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "sources" / "w541" / "marks"

PX = 120  # pixels per x-height, as letters/
BASE = 288  # the baseline row
HEIGHT = 456  # rows of a picture
SS = 4  # drawn this many times larger, then shrunk
# his nib, in pixels of the pictures: long side,
# short side, the long side's angle (degrees up
# from the line)
NIB_L, NIB_T, NIB_ANGLE = 51, 21, 12
SLANT = 16  # degrees, his letters' lean
WIDE = 1.35  # the middle lines this much wider, so
# the bowls stay open under his wide nib
PRESS = 0.08  # the nib wider or narrower by this
ROUGH = 2.5  # the edges moved this many pixels
SMOOTH = 7  # over lengths of about this, pixels
SEED = 541

# middle lines of the strokes in x-heights, y up
# from the baseline, upright (slanted when drawn).
# The nib reaches about 0.13 above and below a
# line, 0.2 to the sides: tops of 0 2 at 0.8
# (his small letters, 0.9 tall), 1 a little
# taller (0.98), bottoms at 0.13,
# 6 8 up to 1.45, 3 4 5 7 9 down to -0.5
DIGITS = {
    "0": [
        [
            (0.42, 0.86),
            (0.70, 0.64),
            (0.66, 0.26),
            (0.40, 0.10),
            (0.14, 0.28),
            (0.18, 0.68),
            (0.42, 0.86),
        ]
    ],
    "1": [
        [(0.16, 0.80), (0.36, 0.98)],
        [(0.36, 0.98), (0.33, 0.50), (0.30, 0.13)],
    ],
    "2": [
        [
            (0.16, 0.62),
            (0.36, 0.80),
            (0.60, 0.70),
            (0.52, 0.42),
            (0.16, 0.13),
            (0.70, 0.15),
        ]
    ],
    "3": [
        [
            (0.16, 0.70),
            (0.38, 0.80),
            (0.60, 0.68),
            (0.38, 0.42),
        ],
        [
            (0.38, 0.42),
            (0.64, 0.20),
            (0.58, -0.28),
            (0.32, -0.48),
            (0.10, -0.38),
        ],
    ],
    "4": [
        [(0.50, 0.86), (0.12, 0.16), (0.80, 0.16)],
        [(0.56, 0.56), (0.54, -0.10), (0.52, -0.52)],
    ],
    "5": [
        [(0.72, 0.80), (0.26, 0.80)],
        [(0.26, 0.80), (0.20, 0.42)],
        [
            (0.20, 0.42),
            (0.46, 0.48),
            (0.66, 0.22),
            (0.58, -0.28),
            (0.32, -0.48),
            (0.10, -0.38),
        ],
    ],
    "6": [
        [
            (0.66, 1.46),
            (0.36, 1.16),
            (0.14, 0.64),
            (0.18, 0.22),
            (0.42, 0.10),
            (0.68, 0.26),
            (0.68, 0.58),
            (0.42, 0.76),
            (0.18, 0.58),
        ]
    ],
    "7": [
        [(0.12, 0.80), (0.72, 0.80)],
        [(0.72, 0.80), (0.46, 0.20), (0.32, -0.50)],
    ],
    "8": [
        [
            (0.42, 0.80),
            (0.64, 1.06),
            (0.62, 1.40),
            (0.42, 1.52),
            (0.20, 1.40),
            (0.20, 1.08),
            (0.42, 0.80),
            (0.72, 0.48),
            (0.66, 0.16),
            (0.42, 0.10),
            (0.16, 0.18),
            (0.14, 0.48),
            (0.42, 0.80),
        ]
    ],
    "9": [
        [
            (0.68, 0.46),
            (0.42, 0.32),
            (0.16, 0.46),
            (0.20, 0.78),
            (0.46, 0.88),
            (0.70, 0.70),
            (0.66, 0.06),
            (0.50, -0.30),
            (0.22, -0.52),
        ]
    ],
}


# ֆ and Ֆ, which he never wrote (the letter came
# later, for foreign words), drawn with the same
# nib in the modern form: an S through the stem, a
# small loop at the top left, the bowl at the right
# on the line, a hook back to the left at its foot;
# ֆ with the stem of his փ going below the line,
# Ֆ as tall as Օ, the stem on the line
LETTERS = {
    "ֆ": [
        [(0.46, 1.98), (0.45, 0.90), (0.42, -0.55)],
        [
            (0.62, 1.84),
            (0.24, 1.82),
            (-0.14, 1.50),
            (0.14, 1.10),
            (0.46, 0.92),
            (0.92, 0.72),
            (1.04, 0.40),
            (0.84, 0.15),
            (0.44, 0.12),
            (0.06, 0.18),
            (-0.08, 0.40),
        ],
    ],
    "Ֆ": [
        [(0.56, 2.04), (0.55, 1.00), (0.52, 0.13)],
        [
            (0.72, 1.92),
            (0.30, 1.90),
            (-0.10, 1.60),
            (0.20, 1.26),
            (0.56, 1.10),
            (1.06, 0.92),
            (1.20, 0.54),
            (0.98, 0.18),
            (0.54, 0.12),
            (0.12, 0.18),
            (-0.04, 0.44),
        ],
    ],
}


def smooth(pts, n=24):
    """Points along a Catmull-Rom curve through pts,
    n between each two."""
    p = np.array(pts, float)
    closed = np.allclose(p[0], p[-1]) and len(p) > 3
    if closed:
        p = np.vstack([p[-2], p, p[1]])
    else:
        p = np.vstack(
            [2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]
        )
    out = []
    for i in range(1, len(p) - 2):
        a, b, c, d = p[i - 1 : i + 3]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(
                0.5
                * (
                    2 * b
                    + (c - a) * t
                    + (2 * a - 5 * b + 4 * c - d) * t * t
                    + (3 * b - a - 3 * c + d) * t**3
                )
            )
    out.append(p[-2])
    return np.array(out)


def nib(press):
    """The nib's corners, pixels, about its middle."""
    a = np.radians(NIB_ANGLE)
    u = np.array([np.cos(a), np.sin(a)])
    v = np.array([-u[1], u[0]])
    lng = NIB_L * press / 2
    sht = NIB_T * press / 2
    return [
        lng * u + sht * v,
        -lng * u + sht * v,
        -lng * u - sht * v,
        lng * u - sht * v,
    ]


def hull(pts):
    """Convex hull, counter-clockwise."""
    pts = sorted(map(tuple, pts))

    def half(seq):
        h = []
        for q in seq:
            while (
                len(h) > 1
                and (
                    (h[-1][0] - h[-2][0])
                    * (q[1] - h[-2][1])
                    - (h[-1][1] - h[-2][1])
                    * (q[0] - h[-2][0])
                )
                <= 0
            ):
                h.pop()
            h.append(q)
        return h[:-1]

    return half(pts) + half(pts[::-1])


def draw(strokes, rng):
    """The ink of a digit: (rows, columns) bool, the
    baseline at row BASE, the ink from column 0."""
    t = np.tan(np.radians(SLANT))
    lines = []
    for s in strokes:
        p = smooth(s)
        x = (p[:, 0] * WIDE + p[:, 1] * t) * PX
        y = BASE - p[:, 1] * PX
        lines.append(np.column_stack([x, y]))
    allp = np.vstack(lines)
    pad = NIB_L
    ox = allp[:, 0].min() - pad
    w = int(allp[:, 0].max() - ox + pad)
    im = Image.new("L", (w * SS, HEIGHT * SS), 0)
    d = ImageDraw.Draw(im)
    for line in lines:
        k = len(line)
        # the pen pressed unevenly along the stroke
        wob = ndimage.gaussian_filter1d(
            rng.standard_normal(k), k / 6, mode="nearest"
        )
        wob = 1 + PRESS * wob / (np.abs(wob).max() + 1e-9)
        prev = None
        for (x, y), pr in zip(line, wob):
            c = [
                ((x - ox + q[0]) * SS, (y - q[1]) * SS)
                for q in nib(pr)
            ]
            if prev is not None:
                d.polygon(hull(prev + c), fill=255)
            prev = c
    ink = (
        np.array(im.resize((w, HEIGHT), Image.LANCZOS))
        / 255.0
    )
    return rough(ink, rng) > 0.5


def rough(ink, rng):
    """The edges moved a little, smoothly, as his
    ink: every pixel taken from a point up to ROUGH
    pixels away."""
    h, w = ink.shape
    dy, dx = (
        ndimage.gaussian_filter(
            rng.standard_normal((h, w)), SMOOTH
        )
        for _ in range(2)
    )
    k = ROUGH / max(np.abs(dy).max(), np.abs(dx).max())
    yy, xx = np.mgrid[0:h, 0:w]
    out = ndimage.map_coordinates(
        ink, [yy + dy * k, xx + dx * k], order=1
    )
    return ndimage.gaussian_filter(out, 1.0)


def picture(ink, margin=20):
    """Black ink on white, the ink's columns with a
    margin each side, as the pictures of letters/."""
    xs = np.nonzero(ink.any(0))[0]
    ink = ink[:, max(xs[0] - margin, 0) : xs[-1] + margin]
    return Image.fromarray(~ink).convert("1")


def main():
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--out", type=Path, default=OUT)
    a = ap.parse_args()
    a.out.mkdir(parents=True, exist_ok=True)
    for ch, strokes in {**DIGITS, **LETTERS}.items():
        # each its own wobble: one changed leaves
        # the others as they are
        rng = np.random.default_rng([SEED, ord(ch)])
        path = a.out / f"{ord(ch):04x}.png"
        picture(draw(strokes, rng)).save(path)
        print(path)


if __name__ == "__main__":
    main()
