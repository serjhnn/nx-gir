"""Local web reader: `nxgir web`.

A small HTTP server (standard library only) for the
web pages in web/ and a JSON API over the same books,
Grabar helpers and saved state as the terminal reader.

The API is plain functions over an App (tested in
tests/test_web.py); Handler only moves bytes.

  GET  /api/shelf?folder=      one folder of the shelf
  GET  /api/book?name=         a book, cut into words
  GET  /api/word?w=&lang=      abbreviation + meaning
  GET  /api/timeline           the main steps
  GET  /api/blog               the blog posts
  GET  /api/features           what the site can do
  GET  /api/authors            the authors written
                               about (their ids)
                               and the books
  GET  /api/author?id=         about one author
  GET  /api/book-info?id=      about one book
  GET  /api/book-cards?lang=   every book's card
  GET  /api/comics             the comics series
  GET  /api/map                the places and their stories
  GET  /api/bookmarks          every bookmark
  GET  /api/saved              every bookmark and note,
                               by book (the Notes page)
  GET  /api/recent?n=          the books read last
  GET  /api/stats              how close to the limits
  GET  /api/library            the Grabar books
                               and the starred ones
  GET  /api/volume?folder=     a book's page: its parts
  GET  /api/search?w=          the lines of a word
                               (nxgir_search.py)
  GET  /api/search-lemmas      forms of one word
  GET  /api/search-fuzzy?k=&n= keys by two letters
                               (a word with a slip)
  GET  /api/search-parts       the parts searched,
                               their books and authors
  GET  /api/lines?name=&k=     100 lines of a book
  POST /api/position           {name, pos, lines}
  POST /api/mark               {name, pos}
  POST /api/forget             {name}: off the list
  POST /api/star               {name}: star a book
  POST /api/note               {name, pos, text}
  GET  /api/source?name=       an interpretation as is
  POST /api/save               {name, text, version}
  POST /api/new                {lang, file, text}
                               {name, i, text}
                               {name, i, delete: true}

It is meant for this computer only: it listens on
127.0.0.1, answers only to a local Host name, and
writes only for JSON requests (which a web page from
another site cannot send without asking first). The
only files it changes are the texts in
interpretations/.
"""

import hashlib
import json
import mimetypes
import os
import re
import subprocess
import sys
import tempfile
import threading
from http.server import (
    BaseHTTPRequestHandler,
    ThreadingHTTPServer,
)
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

import nxgir_authors as author_info
import nxgir_blog as blog_posts
import nxgir_comics as comic_series
import nxgir_features as feature_list
import nxgir_grabar as grabar
import nxgir_limits as lim
import nxgir_map as place_map
import nxgir_search as srch
import nxgir_timeline as tl
import nxgir_translations as tr
from nxgir_browse import (
    folder_count,
    folder_exists,
    folder_items,
)
from nxgir_reader import (
    WORD_RE,
    contents,
    era_of,
    layout,
    markdown_line,
    note_start,
    plain_markdown,
    pos_of,
    quote,
    read_text,
    sentence_of,
    sentence_starts,
    sentence_text,
    word_at,
)
from nxgir_state import State

ROOT = Path(__file__).resolve().parent.parent
WEB_DIR = ROOT / "web"
# the Library page: authors and short book names
LIBRARY = ROOT / "books" / "LIBRARY.tsv"
HOST = "127.0.0.1"
PORT = 8088
LOCAL_HOSTS = {"127.0.0.1", "localhost", "[::1]"}
# a request body: room for a long interpretation
MAX_BODY = 1024 * 1024
# languages of interpretations/ (folders ru/, en/,
# hy/)
TEXT_LANGS = ("ru", "en", "hy")
# a new text's file name: passage and title in Latin
# letters, e.g. ps-118-33-37-pustota-i-put
SLUG_RE = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
LANGS = ("en", "hy")
# the folders of translations, beside grabar/, and
# the language of their text (BCP 47); keep
# PAGED in web/js/library.js equal to PARALLEL
TRANSLATIONS = {"ashkharhabar": "hy", "english": "en"}
# a book and its translations: the same path in each
# folder, e.g. grabar/bible/x.txt and
# ashkharhabar/bible/x.txt, read side by side
PARALLEL = ("grabar", *TRANSLATIONS)
# the translation the meters count (the Statistics
# page, the Timeline, the Library's "translated")
MODERN = "ashkharhabar"
# the first line of a part of a long book:
# "title · 2/24" (see fetch-digilib.py)
PART_RE = re.compile(r"^(.+) · (\d+)/(\d+)$")
# left out of the translation status: the Bible and the
# short works of Anania Shirakatsi (all but the
# Աշխարհացոյց, 15-)
SHIRAKATSI = "grabar/anania-shirakatsi/"
NOT_COUNTED = ("grabar/bible/",) + tuple(
    SHIRAKATSI + d + "-"
    for d in ("4", "7", "8", "13", "14", "16", "18")
)
# pages load only their own files: no inline scripts
# or styles, nothing from other sites, but for a
# YouTube video in a blog post, framed only when the
# reader plays it; WebAssembly for reading aloud
# (web/tts-worker.js)
CSP = (
    "default-src 'self'; img-src 'self' data:;"
    " script-src 'self' 'wasm-unsafe-eval';"
    " frame-src https://www.youtube-nocookie.com;"
    " frame-ancestors 'none'"
)


class ApiError(Exception):
    """An answer other than 200: status and message."""

    def __init__(self, status, msg):
        super().__init__(msg)
        self.status = status


class App:
    """The books and the state file the API works on.
    files is [(name, size, path)], as shelf_files()
    in nxgir-cli.py gives it."""

    def __init__(
        self,
        files,
        state_path=None,
        notes=None,
        timeline=tl.TIMELINE,
        library=LIBRARY,
        blog=blog_posts.BLOG,
        features=feature_list.FEATURES,
        comics=comic_series.COMICS,
        places=place_map.PLACES,
        translations=tr.TRANSLATIONS,
        authors=author_info.AUTHORS,
    ):
        self.files = list(files)
        self.paths = {n: p for n, _, p in self.files}
        self.state_path = state_path
        # (folder, shelf prefix) of the texts that
        # can be edited: interpretations/
        self.notes = notes
        # timeline.tsv, or None for no events
        self.timeline = timeline
        # LIBRARY.tsv, or None for no names
        self.library = library
        # blog/, or None for no posts
        self.blog = blog
        # features/, or None for an empty page
        self.features = features
        # comics/, or None for no series
        self.comics = comics
        # map/places.tsv, or None for no map
        self.places = places
        # TRANSLATIONS.tsv, or None for no credits
        self.translations = translations
        # authors/, or None for no author panels
        self.authors = authors
        # the search index, made on the first search
        self.found = None
        self.finding = threading.Lock()

    def events(self):
        """The events of the timeline, oldest first,
        their links checked (link_to())."""
        if not self.timeline:
            return []
        out = []
        for e in tl.read(self.timeline):
            e["to"] = link_to(self, e["link"])
            if not e["to"]:
                e["link"] = ""
            out.append(e)
        return out

    def state(self):
        """The state, read fresh: the terminal reader
        may have changed it since the last request."""
        return State.load(self.state_path)

    def path(self, name):
        """Path of a book on the shelf. Only names on
        the shelf are known, so a name can't reach
        other files (no ../)."""
        if name not in self.paths:
            raise ApiError(404, f"no such book: {name}")
        return self.paths[name]

    def parallel(self, name):
        """The other versions of a book on the shelf:
        its path in the other PARALLEL folders."""
        top, _, rest = name.partition("/")
        if top not in PARALLEL or not rest:
            return []
        return [
            f"{other}/{rest}"
            for other in PARALLEL
            if other != top
            and f"{other}/{rest}" in self.paths
        ]

    def translated(self, name):
        """True for a part of grabar/ with its Modern
        Armenian translation (MODERN) on the shelf, or
        a translation with its Grabar: what the meters
        count."""
        top, _, rest = name.partition("/")
        if not rest:
            return False
        if top == PARALLEL[0]:
            return f"{MODERN}/{rest}" in self.paths
        return (
            top in TRANSLATIONS
            and f"{PARALLEL[0]}/{rest}" in self.paths
        )

    def editable(self, name):
        """True for a .md text in interpretations/:
        the only files the web reader may change."""
        if not self.notes or name not in self.paths:
            return False
        root, prefix = self.notes
        path = Path(self.paths[name]).resolve()
        return (
            name.startswith(prefix)
            and path.suffix == ".md"
            and path.is_relative_to(Path(root).resolve())
        )

    def in_notes(self, folder):
        """True for interpretations/ or a folder in it,
        where new texts can be made."""
        if not self.notes:
            return False
        top = self.notes[1].rstrip("/")
        return folder == top or folder.startswith(top + "/")

    def resize(self, name):
        """Update a book's size after it was saved."""
        self.files = [
            (
                n,
                Path(p).stat().st_size
                if n == name
                else size,
                p,
            )
            for n, size, p in self.files
        ]

    def add(self, name, path):
        """Put a new text on the shelf, in order."""
        self.paths[name] = path
        self.files.append((name, path.stat().st_size, path))
        prefix = self.notes[1]
        rest = [
            f
            for f in self.files
            if not f[0].startswith(prefix)
        ]
        texts = sorted(
            f for f in self.files if f[0].startswith(prefix)
        )
        self.files = rest + texts


def split_words(line):
    """The line as [gap, word, gap, word, ..., gap]:
    words at odd places, the same words the terminal
    reader steps through (WORD_RE)."""
    parts, end = [], 0
    for m in WORD_RE.finditer(line):
        parts += [line[end : m.start()], m.group()]
        end = m.end()
    parts.append(line[end:])
    return parts


def shelf_crumbs(app, folder):
    """The folders above one, as [{label, folder}], and
    its own label: the names in LIBRARY.tsv under
    the PARALLEL folders, else the folder's name."""
    names = read_names(app.library)
    parts = folder.split("/") if folder else []
    labels = []
    for i, part in enumerate(parts):
        key = "/".join(parts[1 : i + 1])
        known = parts[0] in PARALLEL and key in names
        labels.append(names[key] if known else part)
    crumbs = []
    for i in range(len(parts) - 1):
        at = "/".join(parts[: i + 1])
        to = "/f/" + at
        if parts[0] in PARALLEL and i >= 1:
            # a book's page, or an author's if it is
            # Bible-like
            if i >= 2 or flat_author(
                app, parts[0], parts[1]
            ):
                to = "/b/" + at
        crumbs.append(
            {"label": labels[i], "folder": at, "to": to}
        )
    return crumbs, labels[-1] if labels else ""


def shelf(app, folder=""):
    """One folder: its sub-folders and books."""
    folder = folder.strip("/")
    if not folder_exists(app.files, folder):
        raise ApiError(404, f"no such folder: {folder}")
    st = app.state()
    items = []
    for item in folder_items(app.files, folder):
        if item.label == "..":
            continue
        row = {
            "label": item.label,
            "name": item.name,
            "folder": item.folder,
            "size": item.size,
        }
        if item.folder:
            row["unit"] = item.unit
        else:
            row["progress"] = st.progress(item.name)
        items.append(row)
    count, unit = folder_count(app.files, folder)
    crumbs, title = shelf_crumbs(app, folder)
    return {
        "folder": folder,
        "title": title,
        "crumbs": crumbs,
        "parent": folder.rpartition("/")[0],
        "count": count,
        "unit": unit,
        "items": items,
        "editable": app.in_notes(folder),
        "status": [] if folder else status(app),
        "news": [] if folder else tl.news(app.events()),
    }


def link_to(app, link):
    """What a timeline link opens: "read" for a book
    on the shelf, "folder" for a folder, "url" for
    an https:// address, "" for nothing (a book left
    out of this shelf, e.g. on the published copy)."""
    if link.startswith("https://"):
        return "url"
    if link in app.paths:
        return "read"
    if link and folder_exists(app.files, link):
        return "folder"
    return ""


def timeline(app):
    """The Timeline page: the events, newest first,
    the plans apart, and counts for its top: the
    Grabar books and the parts translated, and the
    translation meter of the Statistics page."""
    events = app.events()
    done = tl.done(events)
    books = 0
    if folder_exists(app.files, PARALLEL[0]):
        books = folder_count(app.files, PARALLEL[0])[0]
    # parts the same as the meter below them
    done_tr = translation(app)
    return {
        "start": done[0]["date"] if done else "",
        "books": books,
        "parts": done_tr["done"],
        "translation": done_tr,
        "events": done[::-1],
        "next": events[len(done) :],
    }


# words of a file, by (path, mtime): the Timeline
# counts them again only for a changed file
WORDS = {}


def words_in(path):
    key = (str(path), os.stat(path).st_mtime_ns)
    if key not in WORDS:
        with open(path, encoding="utf-8") as f:
            WORDS[key] = len(f.read().split())
    return WORDS[key]


def translation(app):
    """How much of grabar/ on the shelf is
    translated, as translation() in nxgir_limits.py
    counts it (the Statistics page): parts and words,
    the Bible left out."""
    out = dict(parts=0, done=0, words=0, done_words=0)
    top = PARALLEL[0] + "/"
    for name, _, path in app.files:
        if not name.startswith(top) or name.startswith(
            top + "bible/"
        ):
            continue
        words = words_in(path)
        done = app.translated(name)
        out["parts"] += 1
        out["done"] += done
        out["words"] += words
        out["done_words"] += words * done
    return out


def blog(app):
    """The Blog page: the posts, newest first
    (nxgir_blog.py)."""
    if not app.blog:
        return {"posts": []}
    return {"posts": blog_posts.read(app.blog)}


def authors(app):
    """The ids of the authors written about
    (nxgir_authors.py): the pages show the scroll
    button beside these only; their names in each
    language, which the search finds too; and the
    ids of the books written about (<author>/
    <book>), whose icon on the Library opens it,
    and their titles in each language ("titles"),
    which the search finds too."""
    if not app.authors:
        return {
            "authors": [],
            "names": {},
            "books": [],
            "titles": {},
        }
    found = author_info.read(app.authors)
    books = author_info.read_books(app.authors)
    return {
        "authors": sorted(found),
        "names": {
            aid: {
                v["lang"]: v["name"] for v in a["versions"]
            }
            for aid, a in sorted(found.items())
        },
        "books": sorted(books),
        "titles": {
            bid: {
                v["lang"]: v["name"] for v in b["versions"]
            }
            for bid, b in sorted(books.items())
        },
    }


def author(app, aid):
    """About one author: its versions, its places
    with their names (map/places.tsv) and its blog
    post with the post's title in each language."""
    found = (
        author_info.read(app.authors) if app.authors else {}
    )
    if aid not in found:
        raise ApiError(404, f"no author {aid!r}")
    return linked(app, found[aid])


def book_info(app, bid):
    """About one book (<author>/<book>), as about an
    author."""
    found = (
        author_info.read_books(app.authors)
        if app.authors
        else {}
    )
    if bid not in found:
        raise ApiError(404, f"no book {bid!r}")
    return linked(app, found[bid])


def book_cards(app, lang=None):
    """The Reference page: every book written about
    (authors/<author>/<book>), in the Library's
    order, in lang (else its first language): name,
    time of writing, kind, first paragraph, its
    authors, where it opens ("to"), its parts and
    how many are translated, its kind ("group",
    GROUPS in nxgir_authors.py) and century, both
    from its English card. A group (the Bible's
    Testaments) counts the books in it."""
    cards = (
        author_info.read_books(app.authors)
        if app.authors
        else {}
    )
    names = authors(app)["names"]

    def named(p):
        n = names.get(p["id"], {}).get(lang)
        return {**p, "name": n or p["name"]}

    out, seen = [], set()
    for a in library(app)["authors"]:
        who = a["folder"].rpartition("/")[2]
        for b in a["books"]:
            group = "/".join(b["id"].split("/")[:2])
            cid = b["id"] if b["id"] in cards else group
            if cid not in cards:
                continue
            if cid in seen:
                c = out[-1]
                c["parts"] += b["parts"]
                c["done"] += b["done"]
                continue
            seen.add(cid)
            card = cards[cid]
            v = next(
                (
                    x
                    for x in card["versions"]
                    if x["lang"] == lang
                ),
                card["versions"][0],
            )
            en = next(
                (
                    x
                    for x in card["versions"]
                    if x["lang"] == "en"
                ),
                v,
            )
            if cid != b["id"]:
                to = "/" + a["folder"].join(["b/", ""])
            elif b["parts"] > 1:
                to = "/b/" + b["first"].rpartition("/")[0]
            else:
                to = "/read/" + b["first"]
            people = b["with"] + [
                {"id": who, "name": a["name"]}
            ]
            hy = card["versions"][0]["name"]
            group = cid != b["id"]
            out.append(
                {
                    "id": cid,
                    "lang": v["lang"],
                    "name": v["name"],
                    "short": hy if group else b["name"],
                    "written": v["written"],
                    "kind": v["kind"],
                    "lead": v["text"][0],
                    "authors": [named(p) for p in people],
                    "to": to,
                    "parts": b["parts"],
                    "done": b["done"],
                    "status": card["status"],
                    "group": author_info.group_of(
                        en["kind"]
                    ),
                    "century": author_info.century_of(
                        en["written"]
                    ),
                }
            )
    return {
        "langs": list(author_info.LANGS),
        "groups": [
            {
                "id": gid,
                "name": names.get(lang, names["en"]),
            }
            for gid, names, _ in sorted(
                author_info.GROUPS,
                key=lambda g: g[0] == "bible",
            )
        ],
        "books": out,
    }


def linked(app, card):
    """A card with its places named (map/places.tsv)
    and its blog post titled in each language."""
    a = dict(card)
    names = {}
    if app.places and a["places"]:
        names = {
            p["id"]: p for p in place_map.read(app.places)
        }
    a["places"] = [
        {k: names[p][k] for k in ("id", "hy", "en", "ru")}
        for p in a["places"]
        if p in names
    ]
    if a["post"]:
        posts = (
            blog_posts.read(app.blog) if app.blog else []
        )
        post = next(
            (p for p in posts if p["slug"] == a["post"]),
            None,
        )
        a["post"] = post and {
            "slug": post["slug"],
            "titles": {
                v["lang"]: v["title"]
                for v in post["versions"]
            },
        }
    return a


def comics(app):
    """The Comics page: the series, newest first
    (nxgir_comics.py)."""
    if not app.comics:
        return {"series": []}
    return {"series": comic_series.read(app.comics)}


def map_data(app):
    """The map page: the places, each with the posts
    and comics that name it (nxgir_map.py)."""
    if not app.places:
        return {"image": "", "kinds": [], "places": []}
    return place_map.build(
        place_map.read(app.places),
        blog_posts.read(app.blog) if app.blog else [],
        comic_series.read(app.comics) if app.comics else [],
    )


def features(app):
    """The Features page: what the site can do, in
    each language it is written in
    (nxgir_features.py)."""
    if not app.features:
        return {"versions": []}
    return {"versions": feature_list.read(app.features)}


def stats(app, root=lim.ROOT):
    """The Statistics page: how close the repository
    at root is to its limits (nxgir_limits.py). The
    site is not built here: its size and build time
    are the last recorded in notes/limits.tsv."""
    try:
        m = lim.measure(root)
    except (OSError, subprocess.CalledProcessError):
        raise ApiError(500, "cannot measure: no git?")
    return lim.stats(m, lim.history(lim.HISTORY))


def first_line(path):
    """The first line of a file, read alone."""
    with open(path, encoding="utf-8") as f:
        return f.readline().strip()


def status(app):
    """How much of each long book in grabar/ is
    translated: its parts with a translation at the
    same path in the other PARALLEL folders. The
    Bible and short works are left out (NOT_COUNTED),
    and so are
    the books with no part translated. "name" is
    "author • book" from LIBRARY.tsv (or the
    folder and the title)."""
    top = PARALLEL[0] + "/"
    names = read_names(app.library)
    books = {}
    for name, _, path in app.files:
        if not name.startswith(top) or name.startswith(
            NOT_COUNTED
        ):
            continue
        m = PART_RE.match(first_line(path))
        if not m:
            continue
        folder = name.rpartition("/")[0]
        key = folder[len(top) :]
        if folder not in books:
            short = names.get(key) or m.group(1)
            who = author_label(coauthors(app, key))
            books[folder] = {
                "title": m.group(1),
                "name": who + " • " + short,
                "folder": folder,
                "parts": int(m.group(3)),
                "done": 0,
                "first": "",
            }
        b = books[folder]
        if app.translated(name):
            b["done"] += 1
            b["first"] = b["first"] or name
    return [b for b in books.values() if b["done"]]


def read_library(path):
    """LIBRARY.tsv as ({path: name}, {book: [co-author
    ids]}), names in its order; lines starting with #
    are comments. A book's line may end with a third
    field, its co-authors by commas, each with a
    name line of its own (zenob-glak)."""
    names, co = {}, {}
    if not path:
        return names, co
    with open(path, encoding="utf-8") as f:
        for n, line in enumerate(f, 1):
            line = line.rstrip("\n")
            if not line.strip() or line[0] == "#":
                continue
            key, tab, rest = line.partition("\t")
            name, _, more = rest.partition("\t")
            if not tab or not key or not name.strip():
                raise ValueError(
                    f"{path}:{n}: not path<TAB>name"
                )
            key = key.strip("/")
            names[key] = name.strip()
            ids = [
                x.strip()
                for x in more.split(",")
                if x.strip()
            ]
            if ids and "/" not in key:
                raise ValueError(
                    f"{path}:{n}: co-authors of a book only"
                )
            if ids:
                co[key] = ids
    for key, ids in co.items():
        for x in ids:
            if x not in names or "/" in x:
                raise ValueError(
                    f"{path}: {key}: no name for {x!r}"
                )
    return names, co


def read_names(path):
    """LIBRARY.tsv as {path: name}, in its order
    (read_library())."""
    return read_library(path)[0]


def coauthors(app, key):
    """The co-authors of a book (<author>/<book>, or
    a path below it) and its author, as [{id, name}]:
    the co-authors first, as LIBRARY.tsv names them,
    then the author. [] for a key with no author."""
    names, co = read_library(app.library)
    who = key.partition("/")[0]
    if not who:
        return []
    parts = key.split("/")
    ids = []
    for i in range(2, len(parts) + 1):
        ids = co.get("/".join(parts[:i]), ids)
    return [
        {"id": x, "name": names.get(x, x)}
        for x in ids + [who]
    ]


def author_label(people):
    """How a book's authors read in one line:
    their names joined by " · "."""
    return " · ".join(p["name"] for p in people)


def count_translations(app, table, name, out):
    """Count the translation of a part of grabar/ in
    each language: out[folder] is {"done": how many
    parts are translated, "state": the least reviewed
    of them (STATUSES), or "" for one not ours, as
    the Bible's}."""
    rest = name[len(PARALLEL[0]) :]
    for folder in TRANSLATIONS:
        other = folder + rest
        if other not in app.paths:
            continue
        e = tr.find(table, other)
        state = e["status"] if e else ""
        t = out.setdefault(
            folder, {"done": 0, "state": state}
        )
        t["done"] += 1
        # the least reviewed part names the book's
        # state; a part not ours (no line) is not one
        if e and (
            not t["state"]
            or tr.STATUSES.index(state)
            < tr.STATUSES.index(t["state"])
        ):
            t["state"] = state


def library(app):
    """The Library page: the books in grabar/ by
    author (the folder under grabar/). A book is a
    folder of parts ("title · n/N") or a single
    file; its name is the short one in LIBRARY.tsv,
    or its title. "done" counts the parts with a
    translation (PARALLEL), "translated" is the
    newest date of theirs in TRANSLATIONS.tsv (or
    ""); "tr" counts the parts translated into each
    language (count_translations()). "kind" and "century"
    are its card's (GROUPS in nxgir_authors.py; a
    file of a grouped book, the Bible's, has its
    group's), or None; "kinds" names the kinds."""
    top = PARALLEL[0] + "/"
    names = read_names(app.library)
    kinds = book_kinds(app)
    table = tr.read(app.translations)
    authors = {}
    for name, _, path in app.files:
        rest = name[len(top) :]
        if not name.startswith(top) or "/" not in rest:
            continue
        who = rest.partition("/")[0]
        line = first_line(path)
        m = PART_RE.match(line)
        key = rest.rpartition("/")[0] if m else rest
        a = authors.setdefault(
            who,
            {
                "name": names.get(who, who),
                "folder": top + who,
                "books": {},
            },
        )
        title = m.group(1) if m else line
        b = a["books"].setdefault(
            key,
            {
                "id": key.removesuffix(".txt"),
                "name": names.get(key) or title or key,
                "title": title or key,
                "first": name,
                "parts": 0,
                "done": 0,
                "translated": "",
                "tr": {},
            },
        )
        if "kind" not in b:
            group = "/".join(b["id"].split("/")[:2])
            b["kind"], b["century"] = kinds.get(
                b["id"]
            ) or kinds.get(group, (None, None))
        b["parts"] += 1
        if app.translated(name):
            b["done"] += 1
            other = MODERN + name[len(PARALLEL[0]) :]
            e = tr.find(table, other) or {}
            b["translated"] = max(
                b["translated"], e.get("date") or ""
            )
        count_translations(app, table, name, b["tr"])
    order = list(names)

    def place(who):
        if who in names:
            return (0, order.index(who), who)
        return (1, 0, who)

    out = []
    for who in sorted(authors, key=place):
        a = authors[who]
        a["books"] = list(a["books"].values())
        # co-authors (LIBRARY.tsv): a book's own, and
        # the author's when all its books have them
        common = None
        for b in a["books"]:
            b["with"] = coauthors(app, b["id"])[:-1]
            ids = [c["id"] for c in b["with"]]
            common = (
                ids
                if common is None
                else [x for x in common if x in ids]
            )
        a["with"] = [
            c
            for c in a["books"][0]["with"]
            if c["id"] in (common or [])
        ]
        # a page of its own, as the Bible's
        a["page"] = flat_author(app, PARALLEL[0], who)
        out.append(a)
    return {
        "authors": out,
        # the Bible last, as on the shelf
        "kinds": sorted(
            (
                {
                    "id": gid,
                    "name": name,
                    "short": author_info.SHORT.get(gid, {}),
                }
                for gid, name, _ in author_info.GROUPS
            ),
            key=lambda k: k["id"] == "bible",
        ),
    }


def book_kinds(app):
    """The kind (GROUPS) and the century of each
    book with a card, by id, from its English card:
    {id: (kind, century)}."""
    if not app.authors:
        return {}
    out = {}
    for cid, card in author_info.read_books(
        app.authors
    ).items():
        en = next(
            (
                v
                for v in card["versions"]
                if v["lang"] == "en"
            ),
            card["versions"][0],
        )
        out[cid] = (
            author_info.group_of(en["kind"]),
            author_info.century_of(en["written"]),
        )
    return out


# a group heading that is a range: ԳԼՈՒԽ Ա-Ե (in
# English CHAPTERS 1-5)
RANGE_RE = re.compile(r"^(?:ԳԼՈՒԽ|CHAPTERS) \S+-\S+$")
# the words of a part's name in English (part_title())
EN_WORDS = {
    "ԳԼՈՒԽ": ("CHAPTER", "CHAPTERS"),
    "ՊՐԱԿ": ("SECTION", "SECTIONS"),
    "ԹՈՒԱԿԱՆ": ("YEAR", "YEARS"),
}
# a number in Armenian letters in a part's name
ARM_NUM_RE = re.compile(r"[Ա-Ֆ]+")
# the letters of Armenian numbers and their values
NUM_LETTERS = "ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔ"
NUM_VALUES = {
    c: (i % 9 + 1) * 10 ** (i // 9)
    for i, c in enumerate(NUM_LETTERS)
}
# numbers written out in a heading
ORDINALS = {
    "ԱՌԱՋԻՆ": 1,
    "ԱՌԱՋՆԵՐՈՐԴ": 1,
    "ԵՐԿՐՈՐԴ": 2,
    "ԵՐՐՈՐԴ": 3,
    "ՉՈՐՐՈՐԴ": 4,
    "ՀԻՆԳԵՐՈՐԴ": 5,
    "ՎԵՑԵՐՈՐԴ": 6,
    "ԵՕԹՆԵՐՈՐԴ": 7,
    "ԵՒԹՆԵՐՈՐԴ": 7,
    "ԵԹՆԵՐՈՐԴ": 7,
    "ՅՈԹԵՐՈՐԴ": 7,
    "ՈՒԹԵՐՈՐԴ": 8,
    "ԻՆՆԵՐՈՐԴ": 9,
    "ՏԱՍՆԵՐՈՐԴ": 10,
    "ՄԵՏԱՍԱՆԵՐՈՐԴ": 11,
    "ԵՐԿՈՏԱՍԱՆԵՐՈՐԴ": 12,
    "ԵՐԵՔՏԱՍԱՆԵՐՈՐԴ": 13,
    "ՉՈՐԵՔՏԱՍԱՆԵՐՈՐԴ": 14,
    "ՀՆԳԵՏԱՍԱՆԵՐՈՐԴ": 15,
    "ՎԵՑԵՏԱՍԱՆԵՐՈՐԴ": 16,
    "ԵՒԹՆԵՏԱՍԱՆԵՐՈՐԴ": 17,
    "ՈՒԹԵՏԱՍԱՆԵՐՈՐԴ": 18,
    "ԻՆՆԵՏԱՍԱՆԵՐՈՐԴ": 19,
    "ՔՍԱՆԵՐՈՐԴ": 20,
}
# a heading that numbers itself: ԳԼՈՒԽ ԺԱ, ՃԱՌ
# ՀԻՆԳԵՐՈՐԴ · ..., [ՊՐԱԿՔ Ա], ՊՐԱԿՔՍ ԼԲ, 410
HEAD_NUM_RE = re.compile(
    r"^\[?(?:(ԳԼՈՒԽ|ՊՐԱԿՔ|ՃԱՌ|ՏԵՍՈՒԹԻՒՆ)Ս?\s+)?"
    r"([^\s\].:·]+)[\].:]?(?:\s|$)"
)
# Digilib's section marks, in a part with no
# headings: [12]
SECTION_MARK_RE = re.compile(r"^\[(\d+)\]$")
# the longest first line that names a part
INCIPIT = 60


def num_value(tok):
    """The value of a number in a heading: Ժէ, 410,
    ՀԻՆԳԵՐՈՐԴ; None if it is not one."""
    tok = tok.upper()
    if tok.isdigit():
        return int(tok)
    if tok in ORDINALS:
        return ORDINALS[tok]
    if tok and all(c in NUM_VALUES for c in tok):
        return sum(NUM_VALUES[c] for c in tok)
    return None


def num_letters(v):
    """A number in Armenian letters: 12 → ԺԲ."""
    out = ""
    for k in range(3, -1, -1):
        d = v // 10**k % 10
        if d:
            out += NUM_LETTERS[k * 9 + d - 1]
    return out


def numbered(e):
    """(word, shown, value) of a heading that has a
    number, or None: its kind and n, or a number in
    the heading itself."""
    tok, word = e.get("n", ""), e.get("kind")
    if not (tok and e["level"] == 2):
        m = HEAD_NUM_RE.match(e["title"].upper())
        if not m or e["level"] > 2:
            return None
        bare = m.group(2) == e["title"].strip()
        if not m.group(1) and not (
            bare and m.group(2).isdigit()
        ):
            return None
        word, tok = m.group(1), m.group(2)
    v = num_value(tok)
    if v is None:
        return None
    if tok.isdigit():
        shown = tok
    elif tok.upper() in ORDINALS:
        shown = num_letters(v)
    else:
        shown = tok.upper()
    return (word or "Գլուխ").upper(), shown, v


def incipit(lines):
    """What a part with no headings is named by: the
    range of its section marks ([1]-[29]), else its
    first line of words, cut short."""
    marks = [
        m.group(1)
        for m in map(SECTION_MARK_RE.match, lines)
        if m
    ]
    if marks:
        a, b = marks[0], marks[-1]
        return f"[{a}]" + (f"-[{b}]" if b != a else "")
    for line in lines[1:]:
        line = line.strip()
        if len(line.split()) < 2:
            continue
        if len(line) <= INCIPIT:
            return line
        cut = line[:INCIPIT].rpartition(" ")[0]
        return (cut or line[:INCIPIT]) + "…"
    return ""


# the Armenian era: its year 1 is 552 AD
ERA = 551
# a line that dates by it: ի թուականին, ի թուին,
# թվին
YEAR_WORD_RE = re.compile(r"թու|թվ", re.IGNORECASE)


def is_year(e):
    """True if a heading's number is a year, as in a
    chronicle: a heading that is only a number, or
    one that dates by the era with that number
    (ի -ՆԱ թուականին, Ի թուին 516), or one
    contents() marks as a year ("year")."""
    if e.get("year"):
        return True
    title = e["title"].strip()
    if title.isdigit():
        return True
    tok = e.get("n", "")
    if not tok or not YEAR_WORD_RE.search(title):
        return False
    return bool(
        re.search(
            rf"(?:^|[\s-]){re.escape(tok)}(?=[\s.:,՝]|$)",
            title,
            re.IGNORECASE,
        )
    )


def en_title(title):
    """A part's name (part_title()) in English:
    ԳԼՈՒԽ Ա-Ե is CHAPTERS 1-5, ՊՐԱԿ Ա SECTION 1,
    ԹՈՒԱԿԱՆ 400-557 (951-1108) YEARS 400-557
    (951-1108); any other name as it is."""
    word, _, rest = title.partition(" ")
    if word not in EN_WORDS or not rest:
        return title
    rest = ARM_NUM_RE.sub(
        lambda m: str(num_value(m[0]) or m[0]), rest
    )
    one, many = EN_WORDS[word]
    plural = "-" in rest.split("(")[0] or "," in rest
    return f"{many if plural else one} {rest}"


def part_title(
    entries, lines=(), modern=False, english=False
):
    """part_title_() of a part, in English for an
    English part (en_title())."""
    title = part_title_(entries, lines, modern)
    return en_title(title) if english else title


def part_title_(entries, lines=(), modern=False):
    """What a part is named on its book's page: its
    own range heading (ԳԼՈՒԽ Ա-Ե, as in the Ամառան
    հատոր), else the range of its numbered sermons or
    chapters (ԳԼՈՒԽ Ա-Զ; ՊՐԱԿ Բ-Զ for a book of
    questions; ԳԼՈՒԽ Ժ-ԻԹ, Ա-Բ where a new book
    starts the numbers again; ԹՈՒԱԿԱՆ 410-513
    (961-1064) for the years of a chronicle), else
    its first heading, else incipit() of its lines,
    or "" (entries: contents(); lines: the part's
    text; modern: a translation, ԹՎԱԿԱՆ)."""
    heads = [e for e in entries if not e.get("start")]
    if not heads:
        return incipit(lines)
    if RANGE_RE.match(heads[0]["title"]):
        return heads[0]["title"]
    kinds = [e for e in heads if e.get("kind")]
    pairs = [
        (e, x) for e in kinds or heads if (x := numbered(e))
    ]
    if not pairs:
        return heads[0]["title"]
    nums = [x for _, x in pairs]
    # most of its numbers are years: a chronicle
    years = 2 * sum(is_year(e) for e, _ in pairs) >= len(
        pairs
    )
    # a new run where the numbers start again at Ա
    # (a new book); a lower number that is not Ա is
    # a slip of the text, read on
    runs = []
    for x in nums:
        new = x[2] == 1 < (runs[-1][-1][2] if runs else 0)
        if runs and not (new and not years):
            runs[-1].append(x)
        else:
            runs.append([x])

    def ends(run):
        a, b = run[0], run[-1]
        if b[2] < a[2]:
            b = max(run, key=lambda x: x[2])
        return a, b

    def span(a, b, show=1):
        if b[show] == a[show]:
            return str(a[show])
        return f"{a[show]}-{b[show]}"

    # the era of its years: from the entries' "ad"
    # (contents() given the book's era), else ERA
    era = next(
        (
            e["ad"] - x[2]
            for e, x in pairs
            if e.get("ad") is not None
        ),
        ERA,
    )
    spans = []
    for a, b in map(ends, runs):
        r = span(a, b)
        if years:
            ad = [(0, x[2] + era) for x in (a, b)]
            r += f" ({span(*ad)})"
        # the same chapters again (another edition)
        if r not in spans:
            spans.append(r)
    text = ", ".join(spans)
    if years:
        word = "ԹՎԱԿԱՆ" if modern else "ԹՈՒԱԿԱՆ"
        return f"{word} {text}"
    return f"{nums[0][0]} {text}"


def flat_author(app, top, who):
    """True if no book of an author is in parts, as in
    the Bible: the author's folder is a page."""
    return not any(
        PART_RE.match(first_line(p))
        for n, _, p in app.files
        if n.startswith(f"{top}/{who}/")
    )


def up_links(app, folder):
    """The links above a book's folder: the Library,
    and its author (a page of its own only when all
    the author's books are single files, as in the
    Bible; else the author on the Library page), as
    [{label, to}]."""
    top, _, key = folder.partition("/")
    who = key.partition("/")[0]
    up = [{"label": "Գրադարան", "to": "/library"}]
    if "/" not in key:
        return up
    flat = flat_author(app, top, who)
    to = f"/b/{top}/{who}" if flat else f"/library/{who}"
    # a book's co-authors before its author
    people = coauthors(app, key)
    up.append({"label": author_label(people), "to": to})
    return up


def volume(app, folder):
    """The page of a book: a folder under one of
    PARALLEL at least two levels deep. {folder,
    book (its short name in LIBRARY.tsv, or its title,
    or the folder's name), title, up (links to the
    Library and the author), sides (the book's folder
    in each of PARALLEL that has parts), total, done
    (parts with a translation), groups}: groups are
    [{label, parts}], one per sub-folder (label ""
    for the folder's own files), each part {name, n,
    title (part_title(), or the book's name for a
    single file),
    translated, progress, seen}."""
    folder = folder.strip("/")
    top, _, key = folder.partition("/")
    if top not in PARALLEL or not key:
        raise ApiError(404, f"no such book: {folder}")
    prefix = folder + "/"
    mine = [
        (n, p)
        for n, _, p in app.files
        if n.startswith(prefix)
    ]
    if not mine:
        raise ApiError(404, f"no such book: {folder}")
    names = read_names(app.library)
    st = app.state()
    groups = {}
    book_name = ""
    for name, path in mine:
        sub = name[len(prefix) :].rpartition("/")[0]
        line = first_line(path)
        m = PART_RE.match(line)
        if m:
            book_name = book_name or m.group(1)
            lines = book_text(app, name).splitlines()
            n = int(m.group(2))
            title = part_title(
                contents(lines, era=era_of(name)),
                lines,
                modern=top == MODERN,
                english=top == "english",
            )
        else:
            file_key = name.partition("/")[2]
            n = len(groups.get(sub, ())) + 1
            title = names.get(file_key) or line
        row = {
            "name": name,
            "n": n,
            "title": title,
            "translated": app.translated(name),
            "progress": st.progress(name),
            "seen": st.books.get(name, {}).get("seen", 0),
        }
        groups.setdefault(sub, []).append(row)
    out = []
    for sub in sorted(groups):
        label = (
            names.get(f"{key}/{sub}", sub) if sub else ""
        )
        rows = sorted(groups[sub], key=lambda r: r["n"])
        out.append({"label": label, "parts": rows})
    rows = [r for g in out for r in g["parts"]]
    up = up_links(app, folder)
    return {
        "folder": folder,
        "book": names.get(key)
        or book_name
        or folder.rpartition("/")[2],
        "title": book_name or names.get(key) or key,
        "up": up,
        # its co-authors, then its author
        "authors": coauthors(app, key),
        # the book's folders that have parts: grabar/
        # and its translation, for the page's switch
        "sides": [
            f"{side}/{key}"
            for side in PARALLEL
            if any(
                n.startswith(f"{side}/{key}/")
                for n, _, _ in app.files
            )
        ],
        "total": len(rows),
        "done": sum(r["translated"] for r in rows),
        "groups": out,
    }


def book_title(app, name):
    """A book's title: its first line, without a
    Markdown heading mark."""
    try:
        line = first_line(app.path(name))
    except OSError:
        line = ""
    return line.lstrip("#").strip() or name


def recent(app, n=0):
    """The books read last, newest first ("seen" is
    when, in seconds): n of them, or all for 0.
    Only books on the shelf."""
    st = app.state()
    items = []
    for name, b in st.books.items():
        if (
            name not in app.paths
            or "pos" not in b
            or st.hidden(name)
        ):
            continue
        items.append(
            {
                "name": name,
                "title": book_title(app, name),
                "progress": st.progress(name),
                "seen": b.get("seen", 0),
            }
        )
    items.sort(key=lambda x: -x["seen"])
    return {"items": items[:n] if n > 0 else items}


def bookmarks(app):
    """Every bookmark, book by book (the books read
    last first), for the Library: {"items": [{"name",
    "title", "line" (1-based), "text": the start of
    the line}]}. Only books on the shelf."""
    st = app.state()
    books = sorted(
        st.books,
        key=lambda k: -st.books[k].get("seen", 0),
    )
    items = []
    for name in books:
        marks = st.marks(name)
        if name not in app.paths or not marks:
            continue
        lines = book_text(app, name).splitlines()
        title = book_title(app, name)
        for line in sorted({m[0] for m in marks}):
            text = lines[line] if line < len(lines) else ""
            items.append(
                {
                    "name": name,
                    "title": title,
                    "line": line + 1,
                    "text": quote(text.strip(), 90),
                }
            )
    return {"items": items}


def saved_all(app):
    """Every bookmark and note, book by book (the
    books read last first), for the Notes page:
    {"books": [{"name", "title", "seen", "marks":
    [{"pos", "line" (1-based), "text": the start of
    its line}], "notes": [{"i": its index in
    notes(), "pos", "line", "quote", "text",
    "date"}]}]}. Only books on the shelf."""
    st = app.state()
    names = sorted(
        st.books,
        key=lambda k: -st.books[k].get("seen", 0),
    )
    books = []
    for name in names:
        marks = st.marks(name)
        notes = st.notes(name)
        if name not in app.paths or not (marks or notes):
            continue
        lines = book_text(app, name).splitlines()

        def text_of(line):
            text = lines[line] if line < len(lines) else ""
            return quote(text.strip(), 90)

        books.append(
            {
                "name": name,
                "title": book_title(app, name),
                "seen": st.books[name].get("seen", 0),
                "marks": [
                    {
                        "pos": m,
                        "line": m[0] + 1,
                        "text": text_of(m[0]),
                    }
                    for m in marks
                ],
                "notes": [
                    dict(n, i=i, line=n["pos"][0] + 1)
                    for i, n in enumerate(notes)
                ],
            }
        )
    return {"books": books}


def book_text(app, name):
    """The text the reader shows: Markdown marks
    taken out of .md files."""
    path = app.path(name)
    text = read_text(path)
    if path.suffix.lower() == ".md":
        text = plain_markdown(text)
    return text


def book_words(app, name):
    """Layout of a book, unwrapped: its words in the
    same order as split_words() gives them, line by
    line, so a word's index is the same in the page."""
    return layout(book_text(app, name), 10**9)


def places(app, name, st, lay=None):
    """Bookmarks and notes, each with "at": the index
    of its word (of a note: the first word of its
    sentence), as the terminal reader finds them."""
    lay = lay or book_words(app, name)
    words = lay.words
    marks, notes = [], []
    if words:
        starts = sentence_starts(lay)
        marks = [
            {"pos": m, "at": word_at(words, m)}
            for m in st.marks(name)
        ]
        notes = [
            dict(n, at=note_start(lay, starts, n))
            for n in st.notes(name)
        ]
    return {"marks": marks, "notes": notes}


def md_format(app, name):
    """What the Markdown marks of a .md book said, for
    the lines that had any: {line: {"h": heading
    level, "q": a quote, "spans": [[start, end, "b"
    or "i"]]}}, places counted in the shown text."""
    path = app.path(name)
    if path.suffix.lower() != ".md":
        return {}
    out = {}
    for n, line in enumerate(read_text(path).splitlines()):
        m = markdown_line(line)
        if m.heading or m.quote or m.spans:
            out[n] = {
                "h": m.heading,
                "q": m.quote,
                "spans": m.spans,
            }
    return out


def book(app, name):
    """A book's lines, cut into words, with where it
    was left ("at": its word), the first word of every
    sentence, its bookmarks and notes, its contents
    (the chapters and sermons in it), the folders above
    it and its own name (shelf_crumbs()), for a .md
    book its bold, italic, headings and quotes, and
    for one of our translations who made and
    reviewed it and its license (credit), and for
    a part of a long book the parts beside it
    (parts())."""
    text = book_text(app, name)
    lay = layout(text, 10**9)
    st = app.state()
    pos = st.position(name)
    at = None
    if pos and lay.words:
        at = word_at(lay.words, pos)
    crumbs, label = shelf_crumbs(app, name)
    return {
        "name": name,
        "crumbs": crumbs,
        "label": label,
        "lines": [
            split_words(line) for line in text.splitlines()
        ],
        "pos": pos,
        "at": at,
        "starts": sentence_starts(lay),
        "editable": app.editable(name),
        "parallel": app.parallel(name),
        "format": md_format(app, name),
        "contents": contents(
            text.splitlines(), era=era_of(name)
        ),
        "credit": credit(app, name),
        "parts": parts(app, name),
        **places(app, name, st, lay),
    }


def parts(app, name):
    """For a part of a long book ("title · n/N" on
    its first line): {book (its short name in
    LIBRARY.tsv, or its title), folder, n, total,
    prev, next}, prev and next the parts n-1 and n+1 in
    the same folder as {name, n, title} (title: its
    first heading in contents(), or ""), or None.
    For any other book None."""
    m = PART_RE.match(first_line(app.path(name)))
    if not m:
        return None
    folder = name.rpartition("/")[0]
    by_n = {}
    for other, _, path in app.files:
        if other.rpartition("/")[0] != folder:
            continue
        o = PART_RE.match(first_line(path))
        if o and o.group(1) == m.group(1):
            by_n.setdefault(int(o.group(2)), other)
    n = int(m.group(2))

    def side(k):
        if k not in by_n:
            return None
        lines = book_text(app, by_n[k]).splitlines()
        return {
            "name": by_n[k],
            "n": k,
            "title": part_title(
                contents(lines, era=era_of(by_n[k])),
                lines,
                modern=by_n[k].startswith(MODERN + "/"),
                english=by_n[k].startswith("english/"),
            ),
        }

    # its short name in LIBRARY.tsv, for grabar/ and
    # its translations alike
    key = folder.partition("/")[2]
    short = read_names(app.library).get(key)
    return {
        "book": short or m.group(1),
        "folder": folder,
        "up": up_links(app, folder),
        "n": n,
        "total": int(m.group(3)),
        "prev": side(n - 1),
        "next": side(n + 1),
    }


def credit(app, name):
    """Who made and reviewed a translation, and its
    license (nxgir_translations.credit()); None for
    a book not in TRANSLATIONS.tsv."""
    table = tr.read(app.translations)
    return tr.credit(table, name)


def word(w, lang="en"):
    """What a word may stand for and what it means:
    the same lines as the reader's word panel."""
    w = w.strip()
    if not w:
        raise ApiError(400, "no word")
    if lang not in LANGS:
        raise ApiError(400, f"no such language: {lang}")
    return {
        "word": w,
        "abbr": grabar.explain(w),
        "meaning": grabar.define(w, lang=lang),
    }


def pos_arg(body):
    """body["pos"] checked: [line, n], both >= 0."""
    pos = body.get("pos")
    ok = (
        isinstance(pos, list)
        and len(pos) == 2
        and all(type(x) is int and x >= 0 for x in pos)
    )
    if not ok:
        raise ApiError(400, "pos must be [line, n]")
    return pos


def text_arg(body, key):
    t = body.get(key, "")
    if not isinstance(t, str):
        raise ApiError(400, f"{key} must be text")
    return t


def saved(st):
    if not st.save():
        raise ApiError(500, "cannot save the state")


def set_position(app, body):
    name = text_arg(body, "name")
    app.path(name)
    pos = pos_arg(body)
    lines = body.get("lines")
    if type(lines) is not int or lines < 1:
        raise ApiError(400, "lines must be a number")
    st = app.state()
    st.set_position(name, pos, lines)
    saved(st)
    return {"progress": st.progress(name)}


def forget(app, body):
    """Take a book off the list of readings."""
    name = text_arg(body, "name")
    app.path(name)
    st = app.state()
    st.hide(name)
    saved(st)
    return {"ok": True}


def star(app, body):
    """Star a book of the Library, or take its star
    off; a book is named by its first file."""
    name = text_arg(body, "name")
    app.path(name)
    st = app.state()
    added = st.toggle_star(name)
    saved(st)
    return {"starred": added, "stars": st.stars}


def toggle_mark(app, body):
    name = text_arg(body, "name")
    app.path(name)
    pos = pos_arg(body)
    st = app.state()
    added = st.toggle_mark(name, pos)
    saved(st)
    return {"added": added, **places(app, name, st)}


def note(app, body):
    """Add a note to the sentence of the word at
    "pos" (no "i"), or edit or delete note i: the
    i-th of notes()."""
    name = text_arg(body, "name")
    lay = book_words(app, name)
    st = app.state()
    if "i" not in body:
        pos = pos_arg(body)
        text = text_arg(body, "text").strip()
        if not text:
            raise ApiError(400, "empty note")
        words = lay.words
        if not words:
            raise ApiError(400, "no words to note")
        starts = sentence_starts(lay)
        i = word_at(words, pos)
        lo, hi = sentence_of(starts, i, len(words))
        q = quote(sentence_text(lay, lo, hi))
        st.add_note(name, pos_of(words, lo), q, text)
    else:
        i = body["i"]
        n = len(st.notes(name))
        if type(i) is not int or not 0 <= i < n:
            raise ApiError(404, f"no such note: {i}")
        if body.get("delete") is True:
            st.delete_note(name, i)
        else:
            text = text_arg(body, "text").strip()
            if not text:
                raise ApiError(400, "empty note")
            st.edit_note(name, i, text)
    saved(st)
    return places(app, name, st, lay)


# -- editing interpretations --


def version(data):
    """A short fingerprint of a file's bytes: saving
    is refused if the file changed since it was read."""
    return hashlib.sha256(data).hexdigest()[:16]


def write_file(path, text):
    """Write text atomically (a crash leaves the old
    file or the new one, never half of it)."""
    fd, tmp = tempfile.mkstemp(
        dir=path.parent, prefix=".nxgir-"
    )
    try:
        with os.fdopen(
            fd, "w", encoding="utf-8", newline=""
        ) as f:
            f.write(text)
        os.replace(tmp, path)
    except OSError as e:
        try:
            os.unlink(tmp)
        except OSError:
            pass
        raise ApiError(500, f"cannot save: {e}")


def editable_path(app, name):
    if not app.editable(name):
        raise ApiError(403, f"not editable: {name}")
    return Path(app.path(name))


def source(app, name):
    """The text of an interpretation as it is in the
    file (Markdown marks kept), to edit."""
    path = editable_path(app, name)
    data = path.read_bytes()
    return {
        "name": name,
        "text": data.decode("utf-8", errors="replace"),
        "version": version(data),
    }


def save_text(app, body):
    """Save an edited interpretation exactly as
    given, if the file is still the version that was
    read: {name, text, version}."""
    name = text_arg(body, "name")
    path = editable_path(app, name)
    text = text_arg(body, "text")
    if version(path.read_bytes()) != body.get("version"):
        raise ApiError(
            409,
            "the file changed since it was opened",
        )
    write_file(path, text)
    app.resize(name)
    return {"version": version(path.read_bytes())}


def new_text(app, body):
    """Make a new interpretation: {lang: ru, en or hy,
    file: a name like ps-118-33-37-pustota-i-put,
    text}. Never replaces a file."""
    if not app.notes:
        raise ApiError(403, "no interpretations folder")
    lang = text_arg(body, "lang")
    if lang not in TEXT_LANGS:
        raise ApiError(400, f"no such language: {lang}")
    slug = text_arg(body, "file").removesuffix(".md")
    if not SLUG_RE.fullmatch(slug):
        raise ApiError(
            400,
            "use small Latin letters, digits and -",
        )
    root, prefix = app.notes
    path = Path(root) / lang / f"{slug}.md"
    name = f"{prefix}{lang}/{slug}.md"
    if path.exists() or name in app.paths:
        raise ApiError(409, f"already there: {name}")
    path.parent.mkdir(parents=True, exist_ok=True)
    write_file(path, text_arg(body, "text"))
    app.add(name, path)
    return {"name": name}


def search_index(app):
    """(index, parts) for search, made on the first
    search (some seconds) and kept."""
    with app.finding:
        if app.found is None:
            index = srch.build(
                (n, book_text(app, n))
                for n, _, _ in app.files
                if srch.searched(n)
            )
            first = {
                n: first_line(app.path(n))
                for n in index.parts
            }
            parts = srch.parts(
                index, first, *read_library(app.library)
            )
            app.found = (index, parts)
        return app.found


def search_lemmas(app):
    """The lemma table of the index: [[key, ...]],
    the keys that are forms of one word."""
    index, _ = search_index(app)
    pairs = grabar.tsv(grabar.FORMS)
    return {"groups": srch.lemmas(index.keys(), pairs)}


def search(app, w):
    """A word's entry in the index: {"key": its loose
    key, "entry": see nxgir_search.py, or None}."""
    key = srch.loose(w.strip())
    if not key:
        raise ApiError(400, "no word to search")
    index, _ = search_index(app)
    return {"key": key, "entry": index.entry(key)}


def search_fuzzy(app, kind, n):
    """A fuzzy shard of the index (nxgir_search.py): the
    keys that start (p) or end (s) with two letters,
    for a word typed with a slip."""
    if kind not in ("p", "s") or not n.isdigit():
        raise ApiError(400, "no such shard")
    if int(n) >= srch.FUZZ:
        raise ApiError(400, "no such shard")
    index, _ = search_index(app)
    return index.fuzzy(kind, int(n))


def lines(app, name, k):
    """Lines k*100+1 to (k+1)*100 of a book, for the
    search results."""
    if not k.isdigit():
        raise ApiError(400, "k must be a number")
    text = book_text(app, name)
    return {"lines": srch.chunk(text, int(k))}


def get(app, route, query):
    """Answer a GET /api/... request."""

    def arg(k, default=""):
        return query.get(k, [default])[0]

    if route == "/api/shelf":
        return shelf(app, arg("folder"))
    if route == "/api/book":
        return book(app, arg("name"))
    if route == "/api/word":
        return word(arg("w"), arg("lang", "en"))
    if route == "/api/source":
        return source(app, arg("name"))
    if route == "/api/timeline":
        return timeline(app)
    if route == "/api/blog":
        return blog(app)
    if route == "/api/features":
        return features(app)
    if route == "/api/authors":
        return authors(app)
    if route == "/api/author":
        return author(app, arg("id"))
    if route == "/api/book-cards":
        return book_cards(app, arg("lang") or None)
    if route == "/api/book-info":
        return book_info(app, arg("id"))
    if route == "/api/comics":
        return comics(app)
    if route == "/api/map":
        return map_data(app)
    if route == "/api/bookmarks":
        return bookmarks(app)
    if route == "/api/saved":
        return saved_all(app)
    if route == "/api/recent":
        n = arg("n", "0")
        if not n.isdigit():
            raise ApiError(400, "n must be a number")
        return recent(app, int(n))
    if route == "/api/stats":
        return stats(app)
    if route == "/api/library":
        # the stars are this reader's, so not in
        # library() (the site's library.json)
        stars = app.state().stars
        return {**library(app), "stars": stars}
    if route == "/api/volume":
        return volume(app, arg("folder"))
    if route == "/api/search":
        return search(app, arg("w"))
    if route == "/api/search-lemmas":
        return search_lemmas(app)
    if route == "/api/search-fuzzy":
        return search_fuzzy(app, arg("k"), arg("n"))
    if route == "/api/search-parts":
        return search_index(app)[1]
    if route == "/api/lines":
        return lines(app, arg("name"), arg("k", "0"))
    raise ApiError(404, f"no such page: {route}")


POSTS = {
    "/api/position": set_position,
    "/api/mark": toggle_mark,
    "/api/forget": forget,
    "/api/star": star,
    "/api/note": note,
    "/api/save": save_text,
    "/api/new": new_text,
}


def post(app, route, body):
    """Answer a POST /api/... request."""
    if route not in POSTS:
        raise ApiError(404, f"no such page: {route}")
    if not isinstance(body, dict):
        raise ApiError(400, "send a JSON object")
    return POSTS[route](app, body)


APP_RE = re.compile(r"<!-- app\b(.*?)<!-- /app -->", re.S)


def app_scripts(web_dir=WEB_DIR):
    """The scripts of the app, in the order
    index.html loads them (between <!-- app -->
    and <!-- /app -->; notes/app-js-split.md)."""
    html = (Path(web_dir) / "index.html").read_text("utf-8")
    m = APP_RE.search(html)
    if not m:
        raise ValueError("index.html: no <!-- app -->")
    return re.findall(r'<script src="([^"?]+)["?]', m[1])


LAZY_RE = re.compile(r"const LAZY = \{(.*?)\};", re.S)


def lazy_scripts(web_dir=WEB_DIR):
    """The scripts loaded when their page opens
    (LAZY and need() in js/core.js), in its order."""
    js = "\n".join(
        (Path(web_dir) / n).read_text("utf-8")
        for n in app_scripts(web_dir)
    )
    m = LAZY_RE.search(js)
    if not m:
        raise ValueError("no const LAZY in the scripts")
    return re.findall(r'"([\w/.-]+\.js)"', m[1])


def static_file(route, web_dir=WEB_DIR):
    """Path of a file in web/ for a route ("/" is
    index.html), or None. Nothing outside web/."""
    rel = route.lstrip("/") or "index.html"
    root = Path(web_dir).resolve()
    path = (root / rel).resolve()
    if not path.is_relative_to(root):
        return None
    return path if path.is_file() else None


def page_request(accept):
    """True when a browser asks for a page (Accept
    has text/html): an address that is no file gets
    index.html then, not 404."""
    return "text/html" in (accept or "")


def local_host(host):
    """True for a Host header naming this computer.
    Stops other sites reaching the server through a
    name that points here (DNS rebinding)."""
    name = (host or "").strip().lower()
    if name.startswith("["):
        name = name.partition("]")[0] + "]"
    else:
        name = name.rpartition(":")[0] or name
    return name in LOCAL_HOSTS


class Handler(BaseHTTPRequestHandler):
    app = None  # set by serve()
    web_dir = WEB_DIR

    def log_message(self, fmt, *args):
        pass

    def send(self, status, data, ctype):
        self.send_response(status)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", len(data))
        self.send_header("Cache-Control", "no-store")
        self.send_header(
            "X-Content-Type-Options", "nosniff"
        )
        self.send_header("Content-Security-Policy", CSP)
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(data)

    def send_json(self, status, obj):
        data = json.dumps(obj, ensure_ascii=False)
        self.send(
            status,
            data.encode("utf-8"),
            "application/json; charset=utf-8",
        )

    def answer(self, fn):
        """Run fn and send its result as JSON."""
        if not local_host(self.headers.get("Host")):
            self.send_json(403, {"error": "not local"})
            return
        try:
            self.send_json(200, fn())
        except ApiError as e:
            self.send_json(e.status, {"error": str(e)})

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path.startswith("/api/"):
            query = parse_qs(url.query)
            self.answer(
                lambda: get(self.app, url.path, query)
            )
            return
        if not local_host(self.headers.get("Host")):
            self.send_json(403, {"error": "not local"})
            return
        path = static_file(url.path, self.web_dir)
        if path is None and page_request(
            self.headers.get("Accept")
        ):
            # a page of the app (/library, /read/...):
            # app.js reads the address
            path = static_file("/", self.web_dir)
        if path is None:
            self.send(
                404,
                b"not found\n",
                "text/plain; charset=utf-8",
            )
            return
        ctype = mimetypes.guess_type(path.name)[0]
        ctype = ctype or "application/octet-stream"
        if ctype.startswith("text/") or ctype in (
            "application/javascript",
            "application/json",
        ):
            ctype += "; charset=utf-8"
        self.send(200, path.read_bytes(), ctype)

    do_HEAD = do_GET

    def do_POST(self):
        url = urlsplit(self.path)
        self.answer(
            lambda: post(self.app, url.path, self.body())
        )

    def body(self):
        """The request's JSON body."""
        ctype = self.headers.get("Content-Type", "")
        if ctype.split(";")[0].strip() != (
            "application/json"
        ):
            raise ApiError(415, "send application/json")
        try:
            n = int(self.headers.get("Content-Length"))
        except (TypeError, ValueError):
            raise ApiError(411, "no Content-Length")
        if not 0 <= n <= MAX_BODY:
            raise ApiError(413, "request too large")
        try:
            return json.loads(self.rfile.read(n))
        except ValueError:
            raise ApiError(400, "not JSON")


def server(app, host=HOST, port=PORT, web_dir=WEB_DIR):
    """A server for app (not started yet)."""
    handler = type(
        "AppHandler",
        (Handler,),
        {"app": app, "web_dir": web_dir},
    )
    return ThreadingHTTPServer((host, port), handler)


def serve(files, host=HOST, port=PORT, notes=None):
    """Serve until Ctrl-C. Returns an exit code.
    notes: (folder, shelf prefix) of the texts that
    can be edited."""
    app = App(files, notes=notes)
    # the search index, made while the first pages
    # are read
    threading.Thread(
        target=search_index, args=(app,), daemon=True
    ).start()
    try:
        srv = server(app, host, port)
    except OSError as e:
        print(
            f"cannot listen on {host}:{port}: {e}",
            file=sys.stderr,
        )
        return 1
    name = "localhost" if host == HOST else host
    print(f"nx-gir web: http://{name}:{port}/")
    print("Ctrl-C stops it.")
    try:
        srv.serve_forever()
    except KeyboardInterrupt:
        print()
    finally:
        srv.server_close()
    return 0
