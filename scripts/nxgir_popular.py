"""The most read books of the published site, from
its visit counter (GoatCounter): data/popular.json,
the shelf "Most read" on the home page
(popularRow() in web/js/home.js).

build-site.py asks GoatCounter for the last DAYS
days when GOATCOUNTER_TOKEN is set (the Pages
workflow has it as a secret, run once a day). If
there is no token or the counter does not answer,
it keeps the list the site published last
(previous()), so the shelf stays; the page hides
a list older than its limit (POPULAR_AGE).

A book's score is its reads: for each of its
parts, the browsers that read it a minute or saw
a quarter of it, whichever is more (both events
are sent once per browser and part: tick() in
web/js/part.js, depth() in web/js/core.js). Ties
go to the book with more page views. Only books
with at least LEAST reads are listed, TOP at
most.
"""

import datetime as dt
import json
import re
import urllib.error
import urllib.parse
import urllib.request

DAYS = 30
TOP = 10
LEAST = 3
# the pages asked for at once, and at most
PAGE = 200
PAGES = 20
API = "https://{code}.goatcounter.com/api/v0"
AGENT = "nxgir-build"

# a page or an event of a book: /en/read/<file>,
# read/<file>/1min, /hy/b/<folder>
PATH_RE = re.compile(
    r"/?(?:(?:hy|en|ru)/)?(read|b)/"
    r"(?:grabar|ashkharhabar)/(.+?)"
    r"(?:/(\d+min|\d+%))?"
)
# the events that count as a read
READ = ("1min", "25%")


def get(url, token=""):
    """The JSON at url, with the token if given;
    tried twice. Raises OSError or ValueError."""
    head = {
        "User-Agent": AGENT,
        "Content-Type": "application/json",
    }
    if token:
        head["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, headers=head)
    for left in (1, 0):
        try:
            with urllib.request.urlopen(
                req, timeout=60
            ) as r:
                return json.load(r)
        except (OSError, ValueError):
            if not left:
                raise


def hits(code, token, today, days=DAYS, fetch=get):
    """[(path, event, count)] of the last days days
    up to today (a date), from GoatCounter's API,
    page by page."""
    start = today - dt.timedelta(days=days)
    base = (
        API.format(code=code)
        + "/stats/hits?"
        + (
            urllib.parse.urlencode(
                {
                    "start": start.isoformat(),
                    "end": today.isoformat(),
                    "daily": "true",
                    "limit": PAGE,
                }
            )
        )
    )
    out, seen = [], []
    for _ in range(PAGES):
        url = base
        if seen:
            url += "&exclude_paths=" + ",".join(seen)
        data = fetch(url, token)
        for x in data["hits"]:
            out.append(
                (x["path"], bool(x["event"]), x["count"])
            )
            seen.append(str(x["path_id"]))
        if not data.get("more") or not data["hits"]:
            break
    return out


def book_of(rest, ids):
    """The book (an id of the Library) a file or
    folder under grabar/ or ashkharhabar/ belongs
    to: itself, or the nearest folder that is one;
    None for none."""
    rest = rest.removesuffix(".txt")
    while rest:
        if rest in ids:
            return rest
        rest = rest.rpartition("/")[0]
    return None


def rank(found, ids, top=TOP, least=LEAST):
    """The most read books of found [(path, event,
    count)]: [{"id", "reads"}], most first; ids,
    the books of the Library."""
    events = {}  # (file, kind) -> count
    views = {}
    for path, event, n in found:
        path = urllib.parse.unquote(path.split("?")[0])
        m = PATH_RE.fullmatch(path.rstrip("/"))
        if not m:
            continue
        what, rest, kind = m.groups()
        book = book_of(rest, ids)
        if not book:
            continue
        if event:
            if kind in READ and what == "read":
                key = (book, rest, kind)
                events[key] = events.get(key, 0) + n
        elif not kind:
            views[book] = views.get(book, 0) + n
    files = {}  # (book, file) -> reads
    for (book, rest, kind), n in events.items():
        key = (book, rest)
        files[key] = max(files.get(key, 0), n)
    reads = {}
    for (book, _), n in files.items():
        reads[book] = reads.get(book, 0) + n
    best = sorted(
        (b for b in reads if reads[b] >= least),
        key=lambda b: (-reads[b], -views.get(b, 0), b),
    )
    return [{"id": b, "reads": reads[b]} for b in best][
        :top
    ]


def previous(site, fetch=get):
    """The list the site at site published last, or
    None."""
    try:
        data = fetch(site + "/data/popular.json")
    except (OSError, ValueError):
        return None
    if not isinstance(data, dict):
        return None
    if not isinstance(data.get("books"), list):
        return None
    if not data.get("fetched"):
        return None
    return data


def popular(ids, code, token, site, today, fetch=get):
    """data/popular.json: {"fetched", "days",
    "books"}; fetched is the day it was counted.
    The last published list if it cannot be
    counted now, else an empty one."""
    if token:
        try:
            found = hits(code, token, today, fetch=fetch)
        except (OSError, ValueError, KeyError):
            found = None
        if found is not None:
            return {
                "fetched": today.isoformat(),
                "days": DAYS,
                "books": rank(found, ids),
            }
    if site:
        old = previous(site, fetch)
        if old:
            return old
    return {"fetched": "", "days": DAYS, "books": []}
