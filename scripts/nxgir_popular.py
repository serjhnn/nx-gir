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

A book's score is the time it was read: for
each of its parts, the minutes at least from
the minute marks (read_time(), as readTime() in
web/js/visits.js), added up. Its reads: for each
part, the browsers that read it a minute or saw
a quarter of it, whichever is more (both events
are sent once per browser and part: tick() in
web/js/part.js, depth() in web/js/core.js). Ties
go to the book with more reads, then more page
views. Books with at least LEAST reads are
listed (a single reader counts), TOP at most.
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
LEAST = 1
# the pages asked for at once, and at most
PAGE = 200
PAGES = 20
API = "https://{code}.goatcounter.com/api/v0"
AGENT = "nxgir-build"
TRIES = 5

# the folders of books, PARALLEL in nxgir_web.py
TOPS = ("grabar", "ashkharhabar", "english")
# a page or an event of a book: /en/read/<file>,
# read/<file>/1min, /hy/b/<folder>
PATH_RE = re.compile(
    r"/?(?:(?:hy|en|ru)/)?(read|b)/"
    r"(?:" + "|".join(TOPS) + r")/(.+?)"
    r"(?:/(\d+min|\d+%))?"
)
# the events that count as a read
READ = ("1min", "25%")
# the events sent (MINUTES in web/js/part.js,
# DEPTHS in web/js/core.js), and the languages
MINUTES = (1, 5, 15, 30, 60, 90, 120, 150)
DEPTHS = (25, 50, 75, 100)
LANGS = ("hy", "en", "ru")
EVENT_RE = re.compile(r"/(?:(\d+)min|(\d+)%)$")
# the tabs picked (tabEvent() in web/js/core.js):
# events, but not reading ones
TAB_RE = re.compile(r"/?[a-z]+/tab/[a-z]+")
LANG_RE = re.compile(r"/(hy|en|ru)(?:/|$)")
# the countries, screens and referrers kept
KEEP = 8
# the site's days, as GoatCounter counts them: in
# the time of Yerevan (its settings), no summer time
ZONE = dt.timezone(dt.timedelta(hours=4))
# the short span of the page /visits, in hours
HOURS = 24


def when(x):
    """A date, or a time (to GoatCounter in UTC), as
    the API takes it."""
    if isinstance(x, dt.datetime):
        x = x.astimezone(dt.timezone.utc)
        return x.strftime("%Y-%m-%dT%H:%M:%SZ")
    return x.isoformat()


def last_hours(now, hours=HOURS):
    """The last whole hours before now, in the time
    of the site: (their first hour, the hour after
    them). GoatCounter counts by the hour."""
    end = now.astimezone(ZONE).replace(
        minute=0, second=0, microsecond=0
    )
    return end - dt.timedelta(hours=hours), end


def hourly(stats, start, end):
    """The counts an hour each from start up to end,
    from the days of GoatCounter's total."""
    out = []
    for x in stats:
        day = dt.date.fromisoformat(x["day"])
        for h, n in enumerate(x["hourly"]):
            at = dt.datetime.combine(day, dt.time(h), ZONE)
            if start <= at < end:
                out.append(n)
    return out


def local(at):
    """A time of the site as "2026-12-05T06:00"."""
    return at.astimezone(ZONE).strftime("%Y-%m-%dT%H:%M")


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


def hits(code, token, start, end, fetch=get):
    """[(path, event, count)] of the days from start
    to end (dates, both in), from GoatCounter's
    API, page by page."""
    base = (
        API.format(code=code)
        + "/stats/hits?"
        + (
            urllib.parse.urlencode(
                {
                    "start": when(start),
                    "end": when(end),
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
    folder under one of TOPS belongs
    to: itself, or the nearest folder that is one;
    None for none."""
    rest = rest.removesuffix(".txt")
    while rest:
        if rest in ids:
            return rest
        rest = rest.rpartition("/")[0]
    return None


def read_time(marks):
    """The minutes at least that readers spent on a
    part, from {minute: browsers} of its marks: the
    readers at a mark at least those at any later
    one, each adding the minutes from the mark
    before (readTime() in web/js/visits.js)."""
    ms = sorted(marks)
    at = [marks[m] for m in ms]
    for i in range(len(at) - 2, -1, -1):
        at[i] = max(at[i], at[i + 1])
    total, last = 0, 0
    for m, n in zip(ms, at):
        total += n * (m - last)
        last = m
    return total


def rank(found, ids, top=TOP, least=LEAST):
    """The most read books of found [(path, event,
    count)]: [{"id", "minutes", "reads"}], the
    longest read first; ids, the books of the
    Library."""
    events = {}  # (book, file, kind) -> count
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
            if kind and what == "read":
                key = (book, rest, kind)
                events[key] = events.get(key, 0) + n
        elif not kind:
            views[book] = views.get(book, 0) + n
    files = {}  # (book, file) -> reads
    marks = {}  # (book, file) -> {minute: count}
    for (book, rest, kind), n in events.items():
        key = (book, rest)
        if kind in READ:
            files[key] = max(files.get(key, 0), n)
        if kind.endswith("min"):
            marks.setdefault(key, {})[int(kind[:-3])] = n
    reads, minutes = {}, {}
    for (book, _), n in files.items():
        reads[book] = reads.get(book, 0) + n
    for (book, _), by in marks.items():
        minutes[book] = minutes.get(book, 0) + read_time(by)
    best = sorted(
        (b for b in reads if reads[b] >= least),
        key=lambda b: (
            -minutes.get(b, 0),
            -reads[b],
            -views.get(b, 0),
            b,
        ),
    )
    return [
        {
            "id": b,
            "minutes": minutes.get(b, 0),
            "reads": reads[b],
        }
        for b in best
    ][:top]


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


def stat(code, token, what, start, end, fetch, limit=0):
    """One of GoatCounter's lists (stats/<what>)."""
    q = {
        "start": when(start),
        "end": when(end),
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


def summary(code, token, start, end, found, fetch):
    """The numbers of the days from start to end
    (found: their hits()): the page views and
    reading events, how long and how far parts were
    read (minutes, depth: the events of all parts
    added up), the language of the pages, the
    screens, countries and referrers; stats, the
    days of GoatCounter's total (each with its
    hours)."""
    total = stat(code, token, "total", start, end, fetch)
    minutes = {str(m): 0 for m in MINUTES}
    depth = {str(d): 0 for d in DEPTHS}
    langs = {lang: 0 for lang in LANGS}
    tabs = 0
    for path, event, n in found:
        if event and TAB_RE.fullmatch(path):
            tabs += n
        elif event:
            m = EVENT_RE.search(path)
            if m and m.group(1) in minutes:
                minutes[m.group(1)] += n
            elif m and m.group(2) in depth:
                depth[m.group(2)] += n
            continue
        m = LANG_RE.match(path)
        if m:
            langs[m.group(1)] += n

    def listed(what, n=0):
        return pairs(
            stat(code, token, what, start, end, fetch, n)
        )

    return {
        "views": total["total"] - total["total_events"],
        "events": total["total_events"] - tabs,
        "stats": total["stats"],
        "minutes": minutes,
        "depth": depth,
        "langs": langs,
        "sizes": listed("sizes"),
        "countries": listed("locations", KEEP),
        "refs": listed("toprefs", KEEP),
    }


def visits(code, token, today, now, found, ids, fetch=get):
    """data/visits.json, for the page /visits
    (visitsPage() in web/js/visits.js): the
    summary() of the last DAYS days (found: their
    hits()), with their counts a day each (daily);
    and in "day", that of the last HOURS whole
    hours before now (from start up to end, times
    of the site), with their counts an hour each
    (hourly) and their most read books (any read
    once)."""
    start = today - dt.timedelta(days=DAYS)
    out = summary(code, token, start, today, found, fetch)
    out["daily"] = [
        [x["day"], x["daily"]] for x in out.pop("stats")
    ]
    first, after = last_hours(now)
    # the end is in the range: its last second
    end = after - dt.timedelta(seconds=1)
    seen = hits(code, token, first, end, fetch)
    day = summary(code, token, first, end, seen, fetch)
    day["hours"] = HOURS
    day["start"] = local(first)
    day["end"] = local(after)
    day["hourly"] = hourly(day.pop("stats"), first, after)
    day["books"] = rank(seen, ids, least=1)
    return {
        "fetched": today.isoformat(),
        "days": DAYS,
        **out,
        "day": day,
    }


EMPTY = {
    "popular": {"fetched": "", "days": DAYS, "books": []},
    "visits": {"fetched": "", "days": DAYS, "daily": []},
}
# the list each file keeps (previous())
KEYS = {"popular": "books", "visits": "daily"}


def counted(
    ids, code, token, site, today, fetch=get, now=None
):
    """{"popular": data/popular.json, "visits":
    data/visits.json}. popular: {"fetched", "days",
    "books"}, fetched the day it was counted. Each
    is the one the site published last if it cannot
    be counted now, else an empty one. now: the
    time of the count (the last hours end there).
    """
    now = now or dt.datetime.now(dt.timezone.utc)
    out = {}
    if token:
        # each on its own: one may fail alone
        fail = (OSError, ValueError, KeyError, TypeError)
        try:
            found = hits(
                code,
                token,
                today - dt.timedelta(days=DAYS),
                today,
                fetch,
            )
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
                    code,
                    token,
                    today,
                    now,
                    found,
                    ids,
                    fetch,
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
