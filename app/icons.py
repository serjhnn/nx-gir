#!/usr/bin/env python3
"""Draw the app's launcher icons and start screens
(android/app/src/main/res/) from the site's icons in
web/: run after the logo changes (README.md).
Needs Pillow."""

import sys
from pathlib import Path

from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
WEB = HERE.parent / "web"
RES = HERE / "android/app/src/main/res"


def fit(im, p):
    """im at the size of the picture at p."""
    return im.resize(Image.open(p).size, Image.LANCZOS)


def round_icon(im, p):
    """im cut to a circle, at the size of p."""
    im = fit(im, p)
    mask = Image.new("L", im.size, 0)
    w, h = im.size
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, w - 1, h - 1), fill=255)
    out = Image.new("RGBA", im.size, (0, 0, 0, 0))
    out.paste(im, (0, 0), mask)
    return out


def splash(icon, bg, p):
    """The icon in the middle of a page of bg, at
    the size of p."""
    size = Image.open(p).size
    out = Image.new("RGB", size, bg)
    k = min(size) // 3
    i = icon.resize((k, k), Image.LANCZOS)
    w, h = size
    out.paste(i, ((w - k) // 2, (h - k) // 2), i)
    return out


def main():
    full = Image.open(WEB / "icon-maskable-512.png")
    full = full.convert("RGBA")
    icon = Image.open(WEB / "icon-512.png")
    icon = icon.convert("RGBA")
    bg = full.getpixel((2, 2))[:3]
    for p in RES.glob(
        "mipmap-*/ic_launcher_foreground.png"
    ):
        fit(full, p).save(p)
    for p in RES.glob("mipmap-*/ic_launcher.png"):
        fit(icon, p).save(p)
    for p in RES.glob("mipmap-*/ic_launcher_round.png"):
        round_icon(full, p).save(p)
    for p in RES.glob("drawable*/splash.png"):
        splash(icon, bg, p).save(p)
    color = "#%02X%02X%02X" % bg
    (RES / "values/ic_launcher_background.xml").write_text(
        '<?xml version="1.0" encoding="utf-8"?>\n'
        "<resources>\n"
        '    <color name="ic_launcher_background">'
        f"{color}</color>\n"
        "</resources>\n",
        "utf-8",
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
