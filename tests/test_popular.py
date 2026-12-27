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
        # longer reads count no more readers,
        # but more time: 9 readers 5 min
        ("read/grabar/gosh/1-law/01.txt/5min", True, 9),
        # the translation is the same book
        (
            "read/ashkharhabar/tatev/one.txt/1min",
            True,
            3,
        ),
        ("read/grabar/tatev/3-winter/01.txt/1min", True, 3),
        # page views break ties of time and reads
        ("/en/read/grabar/tatev/one.txt", False, 1),
        ("/hy/b/grabar/tatev/3-winter", False, 5),
        ("/read/grabar/gosh/2-fables/01.txt", False, 50),
        # few readers count too
        ("read/grabar/gosh/2-fables/01.txt/1min", True, 2),
        # not a book
        ("/library", False, 99),
        ("read/grabar/gone/01.txt/1min", True, 9),
    ]
    assert pop.rank(found, IDS) == [
        {"id": "gosh/1-law", "minutes": 45, "reads": 5},
        {
            "id": "tatev/3-winter",
            "minutes": 3,
            "reads": 3,
        },
        {"id": "tatev/one", "minutes": 3, "reads": 3},
        {"id": "gosh/2-fables", "minutes": 2, "reads": 2},
    ]
    assert len(pop.rank(found, IDS, top=1)) == 1
    assert len(pop.rank(found, IDS, least=3)) == 3


def test_rank_time():
    # fewer readers who read longer come first
    found = [
        ("read/grabar/gosh/1-law/01.txt/1min", True, 9),
        ("read/grabar/tatev/one.txt/1min", True, 3),
        ("read/grabar/tatev/one.txt/30min", True, 3),
        # a quarter seen: a read, but no time
        ("read/grabar/tatev/3-winter/01.txt/25%", True, 20),
    ]
    assert pop.rank(found, IDS) == [
        {"id": "tatev/one", "minutes": 90, "reads": 3},
        {"id": "gosh/1-law", "minutes": 9, "reads": 9},
        {
            "id": "tatev/3-winter",
            "minutes": 0,
            "reads": 20,
        },
    ]


def test_rank_parts():
    # a book of many parts: the time of each part,
    # added up (parts of a folder of the book too)
    found = [
        ("read/grabar/gosh/1-law/01.txt/1min", True, 3),
        ("read/grabar/gosh/1-law/01.txt/5min", True, 1),
        ("read/grabar/gosh/1-law/02.txt/1min", True, 2),
        ("read/grabar/gosh/1-law/02.txt/15min", True, 2),
        (
            "read/grabar/tatev/3-winter/a/01.txt/1min",
            True,
            3,
        ),
        (
            "read/grabar/tatev/3-winter/b/02.txt/30min",
            True,
            1,
        ),
    ]
    assert pop.rank(found, IDS, least=1) == [
        # 3 + 1*4, and 2*15
        {"id": "gosh/1-law", "minutes": 37, "reads": 5},
        # 3, and 1*30 (no 1 min mark: from 0)
        {
            "id": "tatev/3-winter",
            "minutes": 33,
            "reads": 3,
        },
    ]


def test_read_time():
    f = pop.read_time
    assert f({}) == 0
    # 2 read 1 min, 1 of them 5
    assert f({1: 2, 5: 1}) == 2 + 4
    # an early mark before the days counted
    assert f({1: 0, 15: 2}) == 2 + 2 * 14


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
        {"id": "tatev/one", "minutes": 3, "reads": 3}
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

    start = TODAY - dt.timedelta(days=30)
    got = pop.hits("site", "key", start, TODAY, fetch)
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


# what a GoatCounter would answer (fake())
HITS = [
    hit(1, "read/grabar/tatev/one.txt/1min", 3, True),
    hit(2, "read/grabar/tatev/one.txt/5min", 2, True),
    hit(3, "read/grabar/tatev/one.txt/25%", 2, True),
    hit(4, "/en/read/grabar/tatev/one.txt", 7),
    hit(5, "/hy/library", 4),
    hit(6, "/", 9),
    # a tab picked: an event, not a reading one
    hit(7, "/library/tab/starred", 4, True),
]
LISTS = {
    "total": {
        "total": 34,
        "total_events": 11,
        "stats": [
            {
                "day": "2026-12-04",
                "daily": 10,
                "hourly": [10] + [0] * 23,
            },
            {
                "day": "2026-12-05",
                "daily": 20,
                "hourly": [0] * 23 + [20],
            },
        ],
    },
    "sizes": {
        "stats": [
            {"id": "phone", "name": "", "count": 20},
            {"id": "desktop", "name": "", "count": 10},
            {"id": "unknown", "name": "", "count": 0},
        ]
    },
    "locations": {
        "stats": [{"name": "Armenia", "count": 29}]
    },
    "toprefs": {
        "stats": [
            {"name": "", "count": 25},
            {"name": "Google", "count": 5},
        ]
    },
}


def fake(down=(), site=None):
    """A fetch: GoatCounter's answers, but those in
    down fail; site, what the site published."""

    def fetch(url, token=""):
        if url.startswith("https://x/"):
            name = url.rsplit("/", 1)[1][:-5]
            if site and name in site:
                return site[name]
            raise OSError("no site")
        assert token == "key"
        what = url.split("/stats/")[1].split("?")[0]
        if what in down:
            raise OSError("down")
        if what == "hits":
            return page(HITS)
        return LISTS[what]

    return fetch


def test_counted():
    got = pop.counted(
        IDS, "site", "key", "https://x", TODAY, fake()
    )
    assert got["popular"] == {
        "fetched": "2026-12-05",
        "days": pop.DAYS,
        "books": [
            {"id": "tatev/one", "minutes": 11, "reads": 3}
        ],
    }
    got["visits"].pop("day")  # test_counted_day()
    assert got["visits"] == {
        "fetched": "2026-12-05",
        "days": pop.DAYS,
        "views": 23,
        "events": 7,
        "daily": [["2026-12-04", 10], ["2026-12-05", 20]],
        "minutes": {
            "1": 3,
            "5": 2,
            "15": 0,
            "30": 0,
            "60": 0,
            "90": 0,
            "120": 0,
            "150": 0,
        },
        "depth": {"25": 2, "50": 0, "75": 0, "100": 0},
        "langs": {"hy": 4, "en": 7, "ru": 0},
        "sizes": [["phone", 20], ["desktop", 10]],
        "countries": [["Armenia", 29]],
        "refs": [["", 25], ["Google", 5]],
    }


# a time of the count: half past midnight in
# Yerevan, on the day counted
NOW = dt.datetime(2026, 12, 5, 0, 30, tzinfo=pop.ZONE)


def test_counted_day():
    # the last 24 whole hours before the count
    asked = []
    fetch = fake()

    def spy(url, token=""):
        asked.append(url)
        return fetch(url, token)

    got = pop.counted(
        IDS, "site", "key", "https://x", TODAY, spy, NOW
    )
    day = got["visits"]["day"]
    assert day["hours"] == 24
    assert day["start"] == "2026-12-04T00:00"
    assert day["end"] == "2026-12-05T00:00"
    assert day["hourly"] == [10] + [0] * 23
    assert day["views"] == 23 and day["events"] == 7
    # a book read once is listed for the hours
    assert day["books"] == [
        {"id": "tatev/one", "minutes": 11, "reads": 3}
    ]
    span = "start=2026-12-03T20%3A00%3A00Z"
    span += "&end=2026-12-04T19%3A59%3A59Z"
    assert any(span in u for u in asked if "/hits" in u)
    assert any(span in u for u in asked if "/total" in u)


def test_when():
    assert pop.when(TODAY) == "2026-12-05"
    at = dt.datetime(2026, 12, 5, 6, 41, tzinfo=pop.ZONE)
    start, end = pop.last_hours(at)
    assert pop.when(start) == "2026-12-04T02:00:00Z"
    assert pop.when(end) == "2026-12-05T02:00:00Z"
    assert pop.local(end) == "2026-12-05T06:00"
    # the hours of two days, from start up to end
    stats = [
        {"day": "2026-12-04", "hourly": list(range(24))},
        {"day": "2026-12-05", "hourly": [99] * 24},
    ]
    got = pop.hourly(stats, start, end)
    assert got == list(range(6, 24)) + [99] * 6


OLD = {
    "popular": {
        "fetched": "2026-11-01",
        "days": 30,
        "books": [{"id": "gosh/1-law", "reads": 9}],
    },
    "visits": {
        "fetched": "2026-11-01",
        "days": 30,
        "daily": [["2026-11-01", 5]],
    },
}


def test_counted_kept():
    # the counter fails, or no token: what the site
    # published last
    for token in ("key", ""):
        got = pop.counted(
            IDS,
            "site",
            token,
            "https://x",
            TODAY,
            fake(down=("hits",), site=OLD),
        )
        assert got == OLD
    # one fails alone: only it is the old one
    got = pop.counted(
        IDS,
        "site",
        "key",
        "https://x",
        TODAY,
        fake(down=("sizes",), site=OLD),
    )
    assert got["popular"]["fetched"] == "2026-12-05"
    assert got["visits"] == OLD["visits"]


def test_counted_none():
    got = pop.counted(
        IDS,
        "site",
        "key",
        "https://x",
        TODAY,
        fake(down=("hits",)),
    )
    assert got == pop.EMPTY
    # nothing that looks like a list is kept
    for bad in ([], {"books": []}, {"fetched": "x"}):
        assert (
            pop.previous("s", fetch=lambda u: bad) is None
        )
    good = {"fetched": "x", "daily": []}
    assert (
        pop.previous("s", "visits", "daily", lambda u: good)
        == good
    )


def test_get_waits(monkeypatch):
    # too many asks (429): it waits as long as it is
    # told, then asks again
    import io
    import urllib.error

    slept, calls = [], []

    def urlopen(req, timeout):
        calls.append(req.full_url)
        if len(calls) == 1:
            raise urllib.error.HTTPError(
                req.full_url,
                429,
                "Too Many",
                {"X-Rate-Limit-Reset": "3"},
                None,
            )
        return io.BytesIO(b'{"ok": 1}')

    monkeypatch.setattr(
        pop.urllib.request, "urlopen", urlopen
    )
    monkeypatch.setattr(pop.time, "sleep", slept.append)
    assert pop.get("https://a/b", "key") == {"ok": 1}
    assert slept == [4] and len(calls) == 2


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


def test_term_helpers():
    # the sparkline and shares of the page /visits
    src = (
        'const SPARK = "▁▂▃▄▅▆▇█";\n'
        + js_function("spark")
        + js_function("share")
        + "console.log(JSON.stringify(["
        "spark([['a', 0], ['b', 1], ['c', 8]]),"
        " share(3, 4), share(1, 300),"
        " share(0, 0)]));\n"
    )
    got = json.loads(node(src))
    assert got == [
        " ▂█",
        "75%",
        "<1%",
        "0%",
    ]


def test_tops_are_parallel():
    import nxgir_web as web

    assert pop.TOPS == web.PARALLEL
    m = pop.PATH_RE.fullmatch("/en/read/english/a/b.txt")
    assert m and m[2] == "a/b.txt"
