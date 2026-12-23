#!/usr/bin/env python3
"""Bake the art of every book's cover into files of
the published copy (build-site.py --covers):
covers/light/<id>.webp and covers/dark/<id>.webp,
drawn by the site's own code in a browser
(scripts/bake-covers.js), served as GitHub Pages
does. The page shows them in place of drawing each
cover (bakeCover() in web/js/covers.js); the words
stay text over them. Needs node and Playwright.

    scripts/bake-covers.py SITE
"""

import base64
import functools
import importlib.util
import json
import subprocess
import sys
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
# low: an old leather book, its grain a little
# softer (notes/covers.md)
QUALITY = 0.2
FOLDER = "covers"
THEMES = ("light", "dark")


def server(site):
    """The published copy in site, on a free port
    (scripts/offline/serve.py)."""
    path = ROOT / "scripts" / "offline" / "serve.py"
    spec = importlib.util.spec_from_file_location(
        "serve", path
    )
    serve = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(serve)

    class Quiet(serve.Handler):
        def log_message(self, *a):
            pass

    handler = functools.partial(Quiet, directory=site)
    return serve.http.server.ThreadingHTTPServer(
        ("127.0.0.1", 0), handler
    )


def write(site, lines):
    """Write the covers of lines (JSON, one each, from
    bake-covers.js) under site; returns
    (count, bytes)."""
    n = size = 0
    for line in lines:
        if not line.strip():
            continue
        x = json.loads(line)
        if x["theme"] not in THEMES:
            raise ValueError(f"theme {x['theme']}")
        rel = Path(x["id"])
        if rel.is_absolute() or ".." in rel.parts:
            raise ValueError(f"id {x['id']}")
        data = base64.b64decode(x["webp"])
        dest = (
            site / FOLDER / x["theme"] / (x["id"] + ".webp")
        )
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(data)
        n += 1
        size += len(data)
    return n, size


def bake(site):
    """Bake the covers of the published copy in site;
    returns (count, bytes). Raises SystemExit if the
    browser fails."""
    site = Path(site)
    srv = server(site)
    srv.handle_error = lambda *a: None
    t = threading.Thread(target=srv.serve_forever)
    t.start()
    try:
        url = f"http://localhost:{srv.server_address[1]}"
        js = ROOT / "scripts" / "bake-covers.js"
        r = subprocess.run(
            ["node", str(js), url, str(QUALITY)],
            capture_output=True,
            text=True,
        )
    finally:
        srv.shutdown()
        t.join()
    if r.returncode:
        raise SystemExit(
            "bake-covers.js failed:\n" + r.stderr[-2000:]
        )
    return write(site, r.stdout.splitlines())


def main(argv):
    if len(argv) != 1:
        print(__doc__.strip().splitlines()[-1].strip())
        return 2
    n, size = bake(argv[0])
    print(f"{n} covers, {size / 1024:.0f} KB")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
