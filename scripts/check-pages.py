#!/usr/bin/env python3
"""Check every kind of page of the web reader in a
browser (scripts/check-pages.js): starts the server
on a free port with a throwaway state, so nothing of
yours is read or changed. Needs node and Playwright.

    scripts/check-pages.py [--site DIR] [path...]

With paths (as `library`, `read/<book>`), only
those. With --site, the published copy built by
build-site.py in DIR, served as GitHub Pages does
(scripts/offline/serve.py). Exit 1 on any problem.
"""

import functools
import importlib.util
import subprocess
import sys
import tempfile
import threading
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import nxgir_web as web  # noqa: E402
from nxgir_state import State  # noqa: E402


def files():
    """Every book on the shelf, as nxgir web has it."""
    path = ROOT / "scripts" / "nxgir-cli.py"
    spec = importlib.util.spec_from_file_location(
        "cli", path
    )
    cli = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(cli)
    return cli.shelf_files()


def site_server(site):
    """The published copy in site, on a free port."""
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


def main(argv):
    site = None
    if argv[:1] == ["--site"]:
        site, argv = argv[1], argv[2:]
    with tempfile.TemporaryDirectory() as tmp:
        state = Path(tmp) / "state.json"
        State(state).save()
        if site:
            srv = site_server(site)
        else:
            app = web.App(files(), state)
            srv = web.server(app, port=0)
        # a page closed mid-answer: no traceback
        srv.handle_error = lambda *a: None
        port = srv.server_address[1]
        t = threading.Thread(target=srv.serve_forever)
        t.start()
        try:
            js = ROOT / "scripts" / "check-pages.js"
            url = f"http://localhost:{port}"
            cmd = ["node", str(js), url, *argv]
            return subprocess.run(cmd).returncode
        finally:
            srv.shutdown()
            srv.server_close()


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
