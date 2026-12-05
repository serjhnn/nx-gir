"""The most read books (nxgir_popular.py) and their
shelf on the home page (popularRow() in
web/js/home.js)."""

import datetime as dt
import json
import re

import nxgir_popular as pop
from conftest import node, web_js

IDS = {
    "gosh/1-law",
    "gosh/2-fables",
    "tatev/3-winter",
    "tatev/one",
}
TODAY = dt.date(2026, 12, 5)


def test_book_of():
    f = pop.book_of
    assert f("gosh/1-law/01.txt", IDS) == "gosh/1-law"
    assert f("gosh/1-law", IDS) == "gosh/1-law"
    assert f("tatev/one.txt", IDS) == "tatev/one"
    assert f("tatev/3-winter/a/02.txt", IDS) == (
        "tatev/3-winter"
    )
    assert f("gosh", IDS) is None
    assert f("other/x.txt", IDS) is None


def test_rank():
    found = [
        # a part: the more of 1 min and 25%
        ("read/grabar/gosh/1-law/01.txt/1min", True, 4),
        ("read/grabar/gosh/1-law/01.txt/25%", True, 2),
        # another part adds to it
        ("read/grabar/gosh/1-law/02.txt/25%", True, 1),
        # longer reads count no more
        ("read/grabar/gosh/1-law/01.txt/5min", True, 9),
        # the translation is the same book
        (
            "read/ashkharhabar/tatev/one.txt/1min",
            True,
            3,
        ),
        ("read/grabar/tatev/3-winter/01.txt/1min", True, 3),
        # page views only break ties
        ("/en/read/grabar/tatev/one.txt", False, 1),
        ("/hy/b/grabar/tatev/3-winter", False, 5),
        ("/read/grabar/gosh/2-fables/01.txt", False, 50),
        # too few
        ("read/grabar/gosh/2-fables/01.txt/1min", True, 2),
        # not a book
        ("/library", False, 99),
        ("read/grabar/gone/01.txt/1min", True, 9),
    ]
    assert pop.rank(found, IDS) == [
        {"id": "gosh/1-law", "reads": 5},
        {"id": "tatev/3-winter", "reads": 3},
        {"id": "tatev/one", "reads": 3},
    ]
    assert len(pop.rank(found, IDS, top=1)) == 1
    assert len(pop.rank(found, IDS, least=1)) == 4


def test_rank_paths():
    # addresses with a question or escaped
    found = [
        ("/ru/read/grabar/tatev/one.txt?line=3", False, 2),
        (
            "read/grabar/tatev/%6Fne.txt/1min",
            True,
            3,
        ),
    ]
    assert pop.rank(found, IDS) == [
        {"id": "tatev/one", "reads": 3}
    ]


def page(hits, more=False):
    return {"hits": hits, "more": more}


def hit(i, path, n, event=False):
    return {
        "path_id": i,
        "path": path,
        "count": n,
        "event": event,
    }


def test_hits_pages():
    asked = []
    pages = [
        page([hit(1, "/library", 3)], more=True),
        page([hit(2, "read/x/1min", 2, True)]),
    ]

    def fetch(url, token=""):
        asked.append((url, token))
        return pages[len(asked) - 1]

    got = pop.hits("site", "key", TODAY, fetch=fetch)
    assert got == [
        ("/library", False, 3),
        ("read/x/1min", True, 2),
    ]
    first, second = asked
    assert first[1] == "key"
    assert first[0].startswith(
        "https://site.goatcounter.com/api/v0/stats/hits?"
    )
    assert "start=2026-11-05" in first[0]
    assert "end=2026-12-05" in first[0]
    assert "exclude_paths" not in first[0]
    assert second[0].endswith("&exclude_paths=1")


def test_popular_counted():
    def fetch(url, token=""):
        assert token == "key"
        return page(
            [
                hit(
                    1,
                    "read/grabar/tatev/one.txt/1min",
                    3,
                    True,
                )
            ]
        )

    got = pop.popular(
        IDS, "site", "key", "https://x", TODAY, fetch
    )
    assert got == {
        "fetched": "2026-12-05",
        "days": pop.DAYS,
        "books": [{"id": "tatev/one", "reads": 3}],
    }


OLD = {
    "fetched": "2026-11-01",
    "days": 30,
    "books": [{"id": "gosh/1-law", "reads": 9}],
}


def test_popular_kept():
    # the counter fails, or no token: the list the
    # site published last
    def fetch(url, token=""):
        if "goatcounter" in url:
            raise OSError("down")
        assert url == "https://x/data/popular.json"
        assert token == ""
        return OLD

    for token in ("key", ""):
        got = pop.popular(
            IDS, "site", token, "https://x", TODAY, fetch
        )
        assert got == OLD


def test_popular_none():
    def fetch(url, token=""):
        if "goatcounter" in url:
            return {"error": "no permission"}
        raise OSError("no site yet")

    got = pop.popular(
        IDS, "site", "key", "https://x", TODAY, fetch
    )
    assert got == {
        "fetched": "",
        "days": pop.DAYS,
        "books": [],
    }
    # nothing that looks like a list is kept
    for bad in ([], {"books": []}, {"fetched": "x"}):
        assert pop.previous("s", lambda u: bad) is None


def js_function(name):
    js = web_js()
    m = re.search(
        r"^function " + name + r"\(.*?^}\n",
        js,
        re.M | re.S,
    )
    assert m, name
    return m.group(0)


def popular_row(data, days_old):
    src = (
        "const POPULAR_MIN = 3, POPULAR_AGE = 60;\n"
        "const t = (k) => k;\n"
        "const bookTile = (b) => b.id;\n"
        "const coverRow = (title, tiles) =>"
        " ({ title, tiles });\n"
        + js_function("popularRow")
        + "const d = new Date(Date.now()"
        f" - {days_old} * 864e5);\n"
        "const data = JSON.parse(process.argv[1]);\n"
        "if (data) data.fetched ="
        " d.toISOString().slice(0, 10);\n"
        "const books = ['a', 'b', 'c', 'd']"
        ".map((id) => ({ id }));\n"
        "console.log(JSON.stringify("
        "popularRow(books, data)));\n"
    )
    return json.loads(node(src, None, json.dumps(data)))


def test_popular_row():
    most = {
        "books": [
            {"id": "c"},
            {"id": "gone"},
            {"id": "a"},
            {"id": "b"},
        ]
    }
    # in their order; a book no longer there left
    # out
    assert popular_row(most, 1) == {
        "title": "home.popular",
        "tiles": ["c", "a", "b"],
    }
    # too old
    assert popular_row(most, 61) is None
    # too few
    few = {"books": most["books"][:2]}
    assert popular_row(few, 1) is None
    # none counted
    assert popular_row(None, 1) is None
