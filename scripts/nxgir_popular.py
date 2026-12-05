"""The numbers of the published site's visit
counter (GoatCounter): data/popular.json, the most
read books, the shelf "Most read" on the home page
(popularRow() in web/js/home.js), and
data/visits.json, the page /visits (visits()).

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
import time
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
TRIES = 5

# a page or an event of a book: /en/read/<file>,
# read/<file>/1min, /hy/b/<folder>
PATH_RE = re.compile(
    r"/?(?:(?:hy|en|ru)/)?(read|b)/"
    r"(?:grabar|ashkharhabar)/(.+?)"
    r"(?:/(\d+min|\d+%))?"
)
# the events that count as a read
READ = ("1min", "25%")
# the events sent (MINUTES in web/js/part.js,
# DEPTHS in web/js/core.js), and the languages
MINUTES = (1, 5, 15, 30, 60)
DEPTHS = (25, 50, 75, 100)
LANGS = ("hy", "en", "ru")
EVENT_RE = re.compile(r"/(?:(\d+)min|(\d+)%)$")
LANG_RE = re.compile(r"/(hy|en|ru)(?:/|$)")
# the countries, screens and referrers kept
KEEP = 8


def get(url, token=""):
    """The JSON at url, with the token if given;
    tried TRIES times, waiting longer each time,
    and as long as the server asks when it says
    too many (429; GoatCounter limits how often
    its API is asked). Raises OSError or
    ValueError."""
    head = {
        "User-Agent": AGENT,
        "Content-Type": "application/json",
    }
    if token:
        head["Authorization"] = "Bearer " + token
    req = urllib.request.Request(url, headers=head)
    for n in range(TRIES):
        try:
            with urllib.request.urlopen(
                req, timeout=60
            ) as r:
                return json.load(r)
        except (OSError, ValueError) as e:
            if n == TRIES - 1:
                raise
            wait = 2**n
            if getattr(e, "code", 0) == 429:
                reset = e.headers.get(
                    "X-Rate-Limit-Reset", ""
                )
                if reset.isdigit():
                    wait = min(int(reset) + 1, 60)
            time.sleep(wait)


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


def previous(site, name="popular", key="books", fetch=get):
    """The data/<name>.json the site at site
    published last, or None: a dict counted on a
    day, with a list at key."""
    try:
        data = fetch(f"{site}/data/{name}.json")
    except (OSError, ValueError):
        return None
    if not isinstance(data, dict):
        return None
    if not isinstance(data.get(key), list):
        return None
    if not data.get("fetched"):
        return None
    return data


def stat(code, token, what, start, today, fetch, limit=0):
    """One of GoatCounter's lists (stats/<what>)."""
    q = {
        "start": start.isoformat(),
        "end": today.isoformat(),
    }
    if limit:
        q["limit"] = limit
    url = (
        API.format(code=code)
        + f"/stats/{what}?"
        + urllib.parse.urlencode(q)
    )
    return fetch(url, token)


def pairs(data, n=KEEP):
    """[[name, count]] of a list of GoatCounter's:
    its name (or id: the screen sizes), "" for
    none (no referrer)."""
    return [
        [x.get("name") or x.get("id") or "", x["count"]]
        for x in data["stats"]
        if x["count"]
    ][:n]


def visits(code, token, today, found, fetch=get):
    """data/visits.json, for the page /visits
    (visitsPage() in web/js/visits.js): the counts
    of the last DAYS days, a day each (daily), the
    page views and reading events, how long and how
    far parts were read (minutes, depth: the events
    of all parts added up), the language of the
    pages, the screens, countries and referrers."""
    start = today - dt.timedelta(days=DAYS)
    total = stat(code, token, "total", start, today, fetch)
    minutes = {str(m): 0 for m in MINUTES}
    depth = {str(d): 0 for d in DEPTHS}
    langs = {lang: 0 for lang in LANGS}
    for path, event, n in found:
        if event:
            m = EVENT_RE.search(path)
            if m and m.group(1) in minutes:
                minutes[m.group(1)] += n
            elif m and m.group(2) in depth:
                depth[m.group(2)] += n
            continue
        m = LANG_RE.match(path)
        if m:
            langs[m.group(1)] += n
    return {
        "fetched": today.isoformat(),
        "days": DAYS,
        "views": total["total"] - total["total_events"],
        "events": total["total_events"],
        "daily": [
            [x["day"], x["daily"]] for x in total["stats"]
        ],
        "minutes": minutes,
        "depth": depth,
        "langs": langs,
        "sizes": pairs(
            stat(code, token, "sizes", start, today, fetch)
        ),
        "countries": pairs(
            stat(
                code,
                token,
                "locations",
                start,
                today,
                fetch,
                KEEP,
            )
        ),
        "refs": pairs(
            stat(
                code,
                token,
                "toprefs",
                start,
                today,
                fetch,
                KEEP,
            )
        ),
    }


EMPTY = {
    "popular": {"fetched": "", "days": DAYS, "books": []},
    "visits": {"fetched": "", "days": DAYS, "daily": []},
}
# the list each file keeps (previous())
KEYS = {"popular": "books", "visits": "daily"}


def counted(ids, code, token, site, today, fetch=get):
    """{"popular": data/popular.json, "visits":
    data/visits.json}. popular: {"fetched", "days",
    "books"}, fetched the day it was counted. Each
    is the one the site published last if it cannot
    be counted now, else an empty one."""
    out = {}
    if token:
        # each on its own: one may fail alone
        fail = (OSError, ValueError, KeyError, TypeError)
        try:
            found = hits(code, token, today, fetch=fetch)
            out["popular"] = {
                "fetched": today.isoformat(),
                "days": DAYS,
                "books": rank(found, ids),
            }
        except fail:
            found = None
        if found is not None:
            try:
                out["visits"] = visits(
                    code, token, today, found, fetch
                )
            except fail:
                pass
    for name, key in KEYS.items():
        if name in out:
            continue
        old = (
            previous(site, name, key, fetch)
            if site
            else None
        )
        out[name] = old or dict(EMPTY[name])
    return out
