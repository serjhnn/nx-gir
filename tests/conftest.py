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
    loads them: what the tests read as app.js."""
    import nxgir_web

    return "\n".join(
        (nxgir_web.WEB_DIR / n).read_text("utf-8")
        for n in nxgir_web.app_scripts()
    )
