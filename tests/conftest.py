"""Shared by the tests."""


def few(items, n=10):
    """A long list told short in a failure: its
    first n and how many there are."""
    items = sorted(items, key=str)
    more = len(items) - n
    head = ", ".join(map(str, items[:n]))
    return head + (f" (+{more} more)" if more > 0 else "")


def web_js():
    """The text of the app's scripts (web/app.js and
    those split from it), in the order index.html
    loads them, then those loaded when needed: what
    the tests read as app.js."""
    import nxgir_web as w

    names = w.app_scripts() + w.lazy_scripts()
    return "\n".join(
        (w.WEB_DIR / n).read_text("utf-8") for n in names
    )


def node(src, data=None, *args):
    """Run src in Node (node -e), data as JSON on its
    input: its output. A failure shows Node's error,
    not the whole program."""
    import json
    import subprocess

    r = subprocess.run(
        ["node", "-e", src, *args],
        input=None if data is None else json.dumps(data),
        capture_output=True,
        text=True,
    )
    assert r.returncode == 0, r.stderr[-1500:]
    return r.stdout
