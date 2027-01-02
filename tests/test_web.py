import http.client
import json
import math
import re
import shutil
import subprocess
import threading

import nxgir_translations as tr
import nxgir_web as web
import pytest
from conftest import few, web_js
from nxgir_web import ApiError, App


@pytest.fixture
def app(tmp_path):
    books = tmp_path / "books"
    (books / "grabar").mkdir(parents=True)
    john = books / "grabar" / "john.txt"
    john.write_text(
        "Ի սկզբանէ էր Բանն։\nԵւ Բանն էր առ ա՟ծ։\n",
        encoding="utf-8",
    )
    notes = books / "notes.md"
    notes.write_text("# Title\n> **quote**\n")
    secret = tmp_path / "secret.txt"
    secret.write_text("not on the shelf")
    files = [
        ("grabar/john.txt", 50, john),
        ("notes.md", 20, notes),
    ]
    return App(files, tmp_path / "state.json")


def test_split_words_keeps_the_text():
    parts = web.split_words("Ի սկզբանէ, ա՟ծ։")
    assert parts[1::2] == ["Ի", "սկզբանէ", "ա՟ծ"]
    assert parts[::2] == ["", " ", ", ", "։"]
    parts = web.split_words("ա՟ծ։")
    assert parts == ["", "ա՟ծ", "։"]
    assert web.split_words("") == [""]
    line = "  Եւ Բանն էր։ "
    assert "".join(web.split_words(line)) == line


def test_shelf_top_and_folder(app):
    top = web.shelf(app)
    assert top["folder"] == ""
    assert [i["label"] for i in top["items"]] == [
        "grabar/",
        "notes.md",
    ]
    assert top["items"][1]["progress"] is None
    assert (top["count"], top["unit"]) == (2, "book")
    assert top["items"][0]["unit"] == "book"
    sub = web.shelf(app, "grabar/")
    assert sub["parent"] == ""
    assert [i["name"] for i in sub["items"]] == [
        "grabar/john.txt"
    ]
    with pytest.raises(ApiError) as e:
        web.shelf(app, "nope")
    assert e.value.status == 404


def test_book_words_and_markdown(app):
    b = web.book(app, "grabar/john.txt")
    assert len(b["lines"]) == 2
    assert b["lines"][1][1::2] == [
        "Եւ",
        "Բանն",
        "էր",
        "առ",
        "ա՟ծ",
    ]
    assert b["pos"] is None and b["notes"] == []
    md = web.book(app, "notes.md")
    assert "".join(md["lines"][0]) == "Title"
    assert "".join(md["lines"][1]) == "quote"


def test_parallel(tmp_path):
    files = []
    for top in ("grabar", "ashkharhabar"):
        for name in ("ps.txt", "only-" + top + ".txt"):
            p = tmp_path / top / name
            p.parent.mkdir(exist_ok=True)
            p.write_text("Սաղմոս\n")
            files.append((f"{top}/{name}", 7, p))
    app = App(files, tmp_path / "state.json")
    ps = web.book(app, "grabar/ps.txt")
    assert ps["parallel"] == ["ashkharhabar/ps.txt"]
    back = web.book(app, "ashkharhabar/ps.txt")
    assert back["parallel"] == ["grabar/ps.txt"]
    one = "grabar/only-grabar.txt"
    assert web.book(app, one)["parallel"] == []
    assert app.parallel("grabar") == []
    assert app.parallel("notes/grabar/ps.txt") == []


def test_parallel_three_versions(tmp_path):
    # Grabar and two translations: each lists the
    # others in PARALLEL's order; the meters count
    # the Modern Armenian one only (MODERN)
    files = []
    for name in (
        "grabar/a/b/01.txt",
        "ashkharhabar/a/b/01.txt",
        "english/a/b/01.txt",
        "grabar/a/b/02.txt",
        "english/a/b/02.txt",
    ):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        n = name[-6:-4].lstrip("0")
        p.write_text(f"Գ · {n}/2\nտեքստ\n", "utf-8")
        files.append((name, 7, p))
    app = App(files, tmp_path / "state.json")
    one = "grabar/a/b/01.txt"
    assert web.book(app, one)["parallel"] == [
        "ashkharhabar/a/b/01.txt",
        "english/a/b/01.txt",
    ]
    en = web.book(app, "english/a/b/01.txt")
    assert en["parallel"] == [
        "grabar/a/b/01.txt",
        "ashkharhabar/a/b/01.txt",
    ]
    two = "grabar/a/b/02.txt"
    assert web.book(app, two)["parallel"] == [
        "english/a/b/02.txt"
    ]
    assert app.translated(one)
    assert not app.translated(two)
    assert app.translated("english/a/b/02.txt")
    assert not app.translated("english")
    assert web.translation(app)["done"] == 1
    vol = web.volume(app, "grabar/a/b")
    assert vol["done"] == 1
    assert vol["sides"] == [
        "grabar/a/b",
        "ashkharhabar/a/b",
        "english/a/b",
    ]
    assert web.volume(app, "english/a/b")["done"] == 2


def test_paged_is_parallel():
    # the folders of the Library in JS and Python
    src = (web.WEB_DIR / "js" / "library.js").read_text(
        "utf-8"
    )
    m = re.search(r"^const PAGED = \[(.*?)\];", src, re.M)
    assert m
    assert re.findall(r'"(\w+)"', m[1]) == list(
        web.PARALLEL
    )
    # and the language of each: Grabar as Armenian
    m = re.search(
        r"^const PAGED_LANGS = \[(.*?)\];", src, re.M
    )
    assert m
    assert re.findall(r'"(\w+)"', m[1]) == [
        "hy",
        *web.TRANSLATIONS.values(),
    ]
    # the translations the error report knows
    src = (web.WEB_DIR / "js" / "reader.js").read_text(
        "utf-8"
    )
    m = re.search(r"/\^\(\?:([\w|]+)\)", src)
    assert m and m[1].split("|") == list(web.TRANSLATIONS)
    # each one named in all the languages of UI
    ui = (web.WEB_DIR / "i18n.js").read_text("utf-8")
    for top in web.PARALLEL:
        assert ui.count(f'"shelf.{top}":') == 3, top
    # and its mark on a cover, and the states
    for top in web.TRANSLATIONS:
        assert ui.count(f'"lib.lang.{top}":') == 3, top
    for state in tr.STATUSES:
        assert ui.count(f'"lib.st.{state}":') == 3, state


def test_credit(tmp_path):
    # our translations: who made and reviewed them,
    # and their license
    tsv = tmp_path / "t.tsv"
    tsv.write_text(
        "ashkharhabar\treview\tAni\t2026-11-10\n",
        encoding="utf-8",
    )
    files = []
    for top in ("grabar", "ashkharhabar"):
        p = tmp_path / top / "ps.txt"
        p.parent.mkdir()
        p.write_text("Սաղմոս\n")
        files.append((f"{top}/ps.txt", 7, p))
    app = App(files, translations=tsv)
    c = web.book(app, "ashkharhabar/ps.txt")["credit"]
    assert c["license"] == "CC BY-SA 4.0"
    assert c["reviewers"] == ["Ani"]
    assert web.book(app, "grabar/ps.txt")["credit"] is None
    none = App(files, translations=None)
    assert web.credit(none, "ashkharhabar/ps.txt") is None


def test_only_shelf_books_are_read(app):
    for name in (
        "../secret.txt",
        "grabar/../../secret.txt",
        "/etc/passwd",
        "",
    ):
        with pytest.raises(ApiError) as e:
            web.book(app, name)
        assert e.value.status == 404


def test_word(app):
    w = web.word("ա՟ծ")
    assert any("Աստուած" in t for t in w["abbr"])
    assert w["meaning"] == [] or w["meaning"][-1]
    with pytest.raises(ApiError):
        web.word("  ")
    with pytest.raises(ApiError):
        web.word("ած", lang="fr")


def test_position_round_trip(app):
    name = "grabar/john.txt"
    r = web.post(
        app,
        "/api/position",
        {"name": name, "pos": [1, 2], "lines": 2},
    )
    assert r == {"progress": 100}
    assert web.book(app, name)["pos"] == [1, 2]
    # the terminal reader sees it too
    st = app.state()
    assert st.position(name) == [1, 2]


def test_marks_toggle(app):
    name = "grabar/john.txt"
    body = {"name": name, "pos": [1, 1]}
    r = web.post(app, "/api/mark", body)
    assert r["added"] is True
    # word 1 of line 1 is the 6th word of the book
    assert r["marks"] == [{"pos": [1, 1], "at": 5}]
    assert web.book(app, name)["marks"] == r["marks"]
    r = web.post(app, "/api/mark", body)
    assert r["added"] is False and r["marks"] == []


def test_bookmarks_of_all_books(app):
    assert web.bookmarks(app) == {"items": []}
    name = "grabar/john.txt"
    for pos in ([1, 1], [1, 3], [0, 0]):
        web.post(
            app, "/api/mark", {"name": name, "pos": pos}
        )
    items = web.bookmarks(app)["items"]
    # two lines, the first one first
    assert [x["line"] for x in items] == [1, 2]
    assert items[0]["name"] == name
    assert items[1]["text"] == "Եւ Բանն էր առ ա՟ծ։"


def test_saved_all_books(app):
    assert web.get(app, "/api/saved", {}) == {"books": []}
    name = "grabar/john.txt"
    for pos in ([1, 1], [0, 0]):
        web.post(
            app, "/api/mark", {"name": name, "pos": pos}
        )
    web.post(
        app,
        "/api/note",
        {"name": name, "pos": [1, 2], "text": "a note"},
    )
    (b,) = web.get(app, "/api/saved", {})["books"]
    assert b["name"] == name
    assert [m["line"] for m in b["marks"]] == [1, 2]
    assert b["marks"][1]["text"] == "Եւ Բանն էր առ ա՟ծ։"
    (n,) = b["notes"]
    assert n["i"] == 0 and n["line"] == 2
    assert n["text"] == "a note" and n["quote"]


def test_book_position_and_sentences(app):
    name = "grabar/john.txt"
    b = web.book(app, name)
    assert b["at"] is None
    # two sentences, one per line
    assert b["starts"] == [0, 4]
    web.post(
        app,
        "/api/position",
        {"name": name, "pos": [1, 3], "lines": 2},
    )
    assert web.book(app, name)["at"] == 7


def test_book_contents(app):
    # the test book has no headings
    assert (
        web.book(app, "grabar/john.txt")["contents"] == []
    )


def test_notes_add_edit_delete(app):
    name = "grabar/john.txt"
    # a word in the middle of the second sentence
    r = web.post(
        app,
        "/api/note",
        {"name": name, "pos": [1, 2], "text": " hi "},
    )
    (n,) = r["notes"]
    assert n["text"] == "hi"
    # kept at the sentence's first word, like the
    # terminal reader does it
    assert n["pos"] == [1, 0] and n["at"] == 4
    assert n["quote"] == "Եւ Բանն էր առ ա՟ծ"
    assert app.state().notes(name)[0]["pos"] == [1, 0]
    r = web.post(
        app,
        "/api/note",
        {"name": name, "i": 0, "text": "edited"},
    )
    assert r["notes"][0]["text"] == "edited"
    r = web.post(
        app,
        "/api/note",
        {"name": name, "i": 0, "delete": True},
    )
    assert r["notes"] == []


@pytest.mark.parametrize(
    "route,body",
    [
        ("/api/position", {"pos": [0, 0], "lines": 1}),
        (
            "/api/position",
            {"name": "notes.md", "pos": [0], "lines": 1},
        ),
        (
            "/api/position",
            {"name": "notes.md", "pos": [-1, 0]},
        ),
        (
            "/api/position",
            {"name": "notes.md", "pos": [0, 0]},
        ),
        ("/api/mark", {"name": "notes.md", "pos": "0"}),
        (
            "/api/note",
            {"name": "notes.md", "pos": [0, 0]},
        ),
        ("/api/note", {"name": "notes.md", "i": 0}),
        ("/api/note", {"name": "notes.md", "i": True}),
        ("/api/nope", {}),
    ],
)
def test_bad_posts(app, route, body):
    with pytest.raises(ApiError):
        web.post(app, route, body)
    assert not app.state_path.exists()


def test_post_wants_an_object(app):
    with pytest.raises(ApiError):
        web.post(app, "/api/mark", [1, 2])


def test_static_file(tmp_path):
    (tmp_path / "index.html").write_text("<p>hi")
    (tmp_path.parent / "out.txt").write_text("x")
    assert web.static_file("/", tmp_path).name == (
        "index.html"
    )
    assert web.static_file("/nope.css", tmp_path) is None
    assert web.static_file("/../out.txt", tmp_path) is None
    assert web.static_file("/%2e%2e/x", tmp_path) is None


def test_page_request():
    assert web.page_request("text/html,*/*;q=0.8")
    assert not web.page_request("*/*")
    assert not web.page_request(None)


def test_page_address_gets_the_app(url):
    # a page of the app (a path, not a file): a
    # browser gets index.html, anything else 404
    page = "/read/grabar/x/1.txt"
    r, data = request(url, "GET", page, Accept="text/html")
    assert r.status == 200 and b"nx-gir" in data
    r, _ = request(url, "GET", page)
    assert r.status == 404
    r, _ = request(
        url, "GET", "/api/nope", Accept="text/html"
    )
    assert r.status == 404


def test_local_host():
    for h in (
        "localhost:8080",
        "127.0.0.1:8080",
        "LOCALHOST",
        "[::1]:8080",
    ):
        assert web.local_host(h), h
    for h in (None, "", "evil.example:8080", "10.0.0.2"):
        assert not web.local_host(h), h


@pytest.fixture
def url(app, tmp_path):
    """A running server on a free port."""
    site = tmp_path / "site"
    site.mkdir()
    (site / "index.html").write_text("<p>nx-gir")
    srv = web.server(app, port=0, web_dir=site)
    t = threading.Thread(target=srv.serve_forever)
    t.start()
    yield srv.server_address[1]
    srv.shutdown()
    srv.server_close()


def request(port, method, path, body=None, **headers):
    c = http.client.HTTPConnection("127.0.0.1", port)
    c.request(method, path, body=body, headers=headers)
    r = c.getresponse()
    data = r.read()
    c.close()
    return r, data


def test_http_get(url):
    r, data = request(url, "GET", "/")
    assert r.status == 200 and data == b"<p>nx-gir"
    assert "text/html" in r.getheader("Content-Type")
    r, data = request(
        url, "GET", "/api/shelf?folder=grabar"
    )
    assert r.status == 200
    items = json.loads(data)["items"]
    assert items[0]["name"] == "grabar/john.txt"
    r, data = request(url, "GET", "/api/book?name=x")
    assert r.status == 404
    assert json.loads(data)["error"]


def test_http_post(url):
    body = json.dumps(
        {"name": "notes.md", "pos": [0, 0]}
    ).encode()
    r, data = request(
        url,
        "POST",
        "/api/mark",
        body,
        **{"Content-Type": "application/json"},
    )
    assert r.status == 200
    assert json.loads(data)["added"] is True
    # a form post, as another site's page could send
    r, _ = request(
        url,
        "POST",
        "/api/mark",
        body,
        **{"Content-Type": "text/plain"},
    )
    assert r.status == 415


def test_http_foreign_host(url):
    r, _ = request(
        url, "GET", "/api/shelf", Host="evil.example"
    )
    assert r.status == 403
    r, _ = request(url, "GET", "/", Host="evil.example")
    assert r.status == 403


def test_http_security_headers(url):
    r, _ = request(url, "GET", "/")
    csp = r.getheader("Content-Security-Policy")
    assert "default-src 'self'" in csp
    r, _ = request(url, "GET", "/api/shelf")
    assert r.getheader("Content-Security-Policy")


def test_web_dir_has_the_pages():
    for name in ("index.html", "app.js", "style.css"):
        assert web.static_file("/" + name), name
    html = web.static_file("/").read_text()
    # the page works under the CSP: no inline code
    assert "<script>" not in html
    assert "style=" not in html


def test_fonts_are_there():
    css = web.static_file("/fonts.css").read_text()
    urls = re.findall(r'url\("([^"]+)"\)', css)
    assert urls
    for u in urls:
        assert web.static_file("/" + u), u
    html = web.static_file("/").read_text()
    assert html.index("fonts.css") < html.index("style.css")


def test_fonts_match_app_js():
    js = web_js()
    names = re.search(
        r"const FONTS = \[([^\]]*)\]", js
    ).group(1)
    fonts = re.findall(r'"(\w+)"', names)
    assert fonts[0] == "grqi"  # the default: no CSS
    css = web.static_file("/style.css").read_text()
    for f in fonts[1:]:
        assert f'[data-font="{f}"]' in css, f
    # each one's sample in the font panel
    for f in fonts:
        assert f'.font-sample[data-font="{f}"]' in css, f
    # and the CSS default is that font, its Latin
    # letters in Libre Baskerville
    root = css[css.index(":root {") :]
    book = root[root.index("--book:") :]
    names = book.split(",")
    assert names[0].endswith('"nx Libre Baskerville"')
    assert names[1].strip() == '"nx Arian Grqi"'


def test_bolorgir_font():
    """Our own font (scripts/render-font.py): every
    Armenian letter, and a name of its own, not
    Noto's (the OFL asks a changed font to be
    renamed)."""
    pytest.importorskip("brotli")
    ttlib = pytest.importorskip("fontTools.ttLib")
    f = ttlib.TTFont(
        web.static_file("/fonts/bolorgir-400-normal.woff2")
    )
    cmap = f.getBestCmap()
    letters = [
        *range(0x531, 0x557),
        *range(0x561, 0x588),
        0x589,
        0x55D,
    ]
    missing = [chr(c) for c in letters if c not in cmap]
    assert not missing, missing
    name = f["name"].getDebugName(1)
    assert name == "nxGir Bolorgir"
    assert "Noto" not in name
    assert "Open Font License" in f["name"].getDebugName(13)


def test_dzeragir_font():
    """The scribe's font: every Armenian letter of
    the manuscript, and only those (no pen letters:
    nothing Latin)."""
    pytest.importorskip("brotli")
    ttlib = pytest.importorskip("fontTools.ttLib")
    f = ttlib.TTFont(
        web.static_file("/fonts/dzeragir-400-normal.woff2")
    )
    cmap = f.getBestCmap()
    # օ and ֆ are not in the manuscript
    letters = [
        c
        for c in [
            *range(0x531, 0x557),
            *range(0x561, 0x587),
        ]
        if c not in (0x555, 0x556, 0x585, 0x586)
    ]
    missing = [chr(c) for c in letters if c not in cmap]
    assert not missing, missing
    assert f["name"].getDebugName(1) == "nxGir Dzeragir"
    tsv = web.ROOT / "sources" / "w541" / "letters.tsv"
    for line in tsv.read_text().splitlines():
        if line and not line.startswith("#"):
            ch, name = line.split("\t")[:2]
            assert ord(ch) in cmap, ch
            assert (tsv.parent / "letters" / name).exists()
    # the capitals found: his red initials
    caps = tsv.with_name("capitals.tsv")
    found = [
        line.split("\t")[:2]
        for line in caps.read_text().splitlines()
        if line and not line.startswith("#")
    ]
    assert len(found) >= 35
    for ch, name in found:
        assert ord(ch) in cmap, ch
        assert (caps.parent / "capitals" / name).exists()
    assert ord("a") not in cmap
    # the scribe's և for a typed ե ւ
    assert 0x587 in cmap
    # heavy marks of its own, not Noto's, and the
    # letters he never wrote, drawn: օ Օ ֆ Ֆ
    for ch in "՝՛՞՜,;«»-֊():։0123456789օՕֆՖ":
        assert ord(ch) in cmap, ch
    tags = [
        r.FeatureTag
        for r in f["GSUB"].table.FeatureList.FeatureRecord
    ]
    assert "liga" in tags


def test_dzeragir_thin_font():
    """The thin one: the same letters as the regular,
    a name of its own, and less ink."""
    pytest.importorskip("brotli")
    ttlib = pytest.importorskip("fontTools.ttLib")
    pens = pytest.importorskip("fontTools.pens.areaPen")
    reg = ttlib.TTFont(
        web.static_file("/fonts/dzeragir-400-normal.woff2")
    )
    thin = ttlib.TTFont(
        web.static_file(
            "/fonts/dzeragirthin-400-normal.woff2"
        )
    )
    assert set(thin.getBestCmap()) == set(reg.getBestCmap())
    name = thin["name"].getDebugName(1)
    assert name == "nxGir Dzeragir Thin"

    def ink(f, ch):
        g = f.getGlyphSet()[f.getBestCmap()[ord(ch)]]
        p = pens.AreaPen(f.getGlyphSet())
        g.draw(p)
        return abs(p.value)

    for ch in "աբնր":
        assert ink(thin, ch) < 0.85 * ink(reg, ch), ch


def test_own_fonts_side_bearings():
    """Our fonts (scripts/render-font.py, save()):
    each glyph's lsb is its left edge, as the
    OpenType spec asks. Browsers ignore it for CFF,
    but other apps, and a .ttf made from the font,
    move the glyph to sit there: with 0, a letter
    with a tail to the left (յ, ք) ran into the one
    before."""
    pytest.importorskip("brotli")
    ttlib = pytest.importorskip("fontTools.ttLib")
    for n in ("bolorgir", "dzeragir", "dzeragirthin"):
        f = ttlib.TTFont(
            web.static_file(f"/fonts/{n}-400-normal.woff2")
        )
        top = f["CFF "].cff.topDictIndex[0]
        cs = top.CharStrings
        bad = []
        for g in f.getGlyphOrder():
            b = cs[g].calcBounds(cs)
            want = math.floor(b[0]) if b else 0
            if f["hmtx"][g][1] != want:
                bad.append(g)
        assert not bad, (n, bad[:5])


def js_key(w):
    """wordKey() in web/js/reader.js."""
    return (
        w.lower()
        .translate(str.maketrans("", "", "՛՜՞'’"))
        .replace("և", "եւ")
    )


def test_js_word_key_matches_normalize():
    from nxgir_reader import WORD_RE, normalize

    root = web.ROOT
    words = set()
    for d in ("books", "data", "interpretations"):
        for p in (root / d).rglob("*"):
            if p.suffix in (".txt", ".md"):
                text = p.read_text(encoding="utf-8")
                words.update(WORD_RE.findall(text))
    assert words
    bad = [w for w in words if js_key(w) != normalize(w)]
    assert not bad, few(bad)
    assert "wordKey" in web_js()


# -- editing interpretations --


@pytest.fixture
def notes_app(tmp_path):
    books = tmp_path / "books"
    books.mkdir()
    book = books / "john.txt"
    book.write_text("Ի սկզբանէ էր Բանն։\n")
    notes = tmp_path / "interpretations"
    (notes / "ru").mkdir(parents=True)
    ps = notes / "ru" / "ps-1.md"
    ps.write_text("# Пс 1\n\nТекст.\n", encoding="utf-8")
    txt = notes / "ru" / "plain.txt"
    txt.write_text("not markdown")
    files = [
        ("john.txt", 1, book),
        ("interpretations/ru/plain.txt", 1, txt),
        ("interpretations/ru/ps-1.md", 1, ps),
    ]
    return App(
        files,
        tmp_path / "state.json",
        notes=(notes, "interpretations/"),
    )


def test_only_interpretations_are_editable(notes_app):
    a = notes_app
    assert a.editable("interpretations/ru/ps-1.md")
    assert not a.editable("john.txt")
    assert not a.editable("interpretations/ru/plain.txt")
    assert not a.editable("interpretations/ru/nope.md")
    assert web.book(a, "interpretations/ru/ps-1.md")[
        "editable"
    ]
    assert not web.book(a, "john.txt")["editable"]
    assert web.shelf(a, "interpretations")["editable"]
    assert web.shelf(a, "interpretations/ru")["editable"]
    assert not web.shelf(a)["editable"]
    for name in ("john.txt", "../x.md"):
        with pytest.raises(ApiError):
            web.source(a, name)
        with pytest.raises(ApiError):
            web.post(
                a,
                "/api/save",
                {"name": name, "text": "x", "version": ""},
            )
    # no notes folder given: nothing is editable
    plain = App(a.files, a.state_path)
    assert not plain.editable("interpretations/ru/ps-1.md")


def test_save_exactly_as_given(notes_app):
    name = "interpretations/ru/ps-1.md"
    src = web.source(notes_app, name)
    assert src["text"] == "# Пс 1\n\nТекст.\n"
    # kept as is: spaces, no final newline, \r\n
    text = "# Пс 1  \n\n  Новый текст.\r\nконец"
    r = web.post(
        notes_app,
        "/api/save",
        {
            "name": name,
            "text": text,
            "version": src["version"],
        },
    )
    path = notes_app.path(name)
    assert path.read_bytes() == text.encode("utf-8")
    assert (
        r["version"]
        == web.source(notes_app, name)["version"]
    )
    size = dict((n, s) for n, s, _ in notes_app.files)
    assert size[name] == len(text.encode("utf-8"))
    # no temporary files left behind
    assert sorted(
        p.name for p in path.parent.iterdir()
    ) == [
        "plain.txt",
        "ps-1.md",
    ]


def test_save_refuses_a_changed_file(notes_app):
    name = "interpretations/ru/ps-1.md"
    src = web.source(notes_app, name)
    path = notes_app.path(name)
    path.write_text("changed elsewhere", encoding="utf-8")
    with pytest.raises(ApiError) as e:
        web.post(
            notes_app,
            "/api/save",
            {
                "name": name,
                "text": "mine",
                "version": src["version"],
            },
        )
    assert e.value.status == 409
    assert path.read_text() == "changed elsewhere"


def test_new_text(notes_app):
    a = notes_app
    r = web.post(
        a,
        "/api/new",
        {"lang": "en", "file": "ps-118-a", "text": "# A\n"},
    )
    name = "interpretations/en/ps-118-a.md"
    assert r == {"name": name}
    assert a.path(name).read_text() == "# A\n"
    assert a.editable(name)
    # on the shelf, in order, after the books
    assert [n for n, _, _ in a.files] == [
        "john.txt",
        name,
        "interpretations/ru/plain.txt",
        "interpretations/ru/ps-1.md",
    ]
    items = web.shelf(a, "interpretations")["items"]
    assert [i["label"] for i in items] == ["en/", "ru/"]
    # never replaces a file
    with pytest.raises(ApiError) as e:
        web.post(
            a,
            "/api/new",
            {"lang": "en", "file": "ps-118-a", "text": ""},
        )
    assert e.value.status == 409
    assert a.path(name).read_text() == "# A\n"


@pytest.mark.parametrize(
    "body",
    [
        {"lang": "fr", "file": "a", "text": ""},
        {"lang": "ru", "file": "../x", "text": ""},
        {"lang": "ru", "file": "a/b", "text": ""},
        {"lang": "ru", "file": "Ps 1", "text": ""},
        {"lang": "ru", "file": "", "text": ""},
        {"lang": "ru", "file": "-a", "text": ""},
        {"lang": "ru", "file": "a", "text": 5},
    ],
)
def test_new_text_bad(notes_app, body):
    with pytest.raises(ApiError):
        web.post(notes_app, "/api/new", body)
    assert not (notes_app.notes[0] / "ru" / "a.md").exists()


def test_new_text_in_armenian(notes_app):
    r = web.post(
        notes_app,
        "/api/new",
        {
            "lang": "hy",
            "file": "ps-1",
            "text": "# Սաղմոս Ա\n",
        },
    )
    name = "interpretations/hy/ps-1.md"
    assert r == {"name": name}
    path = notes_app.path(name)
    assert path.read_text(encoding="utf-8") == (
        "# Սաղմոս Ա\n"
    )
    assert notes_app.editable(name)


def test_book_format(app):
    md = web.book(app, "notes.md")
    # notes.md is "# Title\n> **quote**\n"
    assert md["format"] == {
        0: {"h": 1, "q": False, "spans": []},
        1: {"h": 0, "q": True, "spans": [[0, 5, "b"]]},
    }
    line = "".join(md["lines"][1])
    assert line[0:5] == "quote"
    assert web.book(app, "grabar/john.txt")["format"] == {}


def test_status_counts_translated_parts(tmp_path):
    files = []

    def add(name, first):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(first + "\nտեքստ\n", encoding="utf-8")
        files.append((name, 10, p))

    d = "grabar/author/book/"
    add(d + "01.txt", "Գիրք · 1/3")
    add(d + "02.txt", "Գիրք · 2/3")
    add(d + "03.txt", "Գիրք · 3/3")
    add("ashkharhabar/author/book/02.txt", "Գիրք · 2/3")
    # a book with nothing translated is left out
    add("grabar/author/other/01.txt", "Այլ · 1/2")
    add("grabar/author/other/02.txt", "Այլ · 2/2")
    # the Bible and books not in parts don't count
    add("grabar/bible/ps/01.txt", "Սաղմոս · 1/1")
    add("ashkharhabar/bible/ps/01.txt", "Սաղմոս · 1/1")
    add("grabar/john.txt", "Ի սկզբանէ էր Բանն։")
    app = App(files, tmp_path / "state.json")
    assert web.status(app) == [
        {
            "title": "Գիրք",
            "name": "author • Գիրք",
            "folder": "grabar/author/book",
            "parts": 3,
            "done": 1,
            "first": d + "02.txt",
        }
    ]
    assert web.shelf(app)["status"] == web.status(app)
    assert web.shelf(app, "grabar")["status"] == []


def test_status_names_author_and_book(tmp_path):
    lib = tmp_path / "LIBRARY.tsv"
    lib.write_text(
        "author\tՀեղինակ\nauthor/book\tԿարճ\n",
        encoding="utf-8",
    )
    files = []
    for name in (
        "grabar/author/book/01.txt",
        "ashkharhabar/author/book/01.txt",
    ):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text("Գիրք · 1/2\n", encoding="utf-8")
        files.append((name, 10, p))
    app = App(files, library=lib)
    names = [b["name"] for b in web.status(app)]
    assert names == ["Հեղինակ • Կարճ"]


def test_wide_rules_start_with_wide():
    # every selector in a min-width block starts
    # with .wide (set on <html> by theme.js)
    css = (web.WEB_DIR / "style.css").read_text()
    blocks = re.findall(
        r"@media \(min-width[^{]*\{(.*?)\n\}",
        css,
        re.S,
    )
    assert blocks
    for block in blocks:
        block = re.sub(r"/\*.*?\*/", "", block, flags=re.S)
        for sel in re.findall(
            r"\n  ([^ \n}][^{}]*)\{", block
        ):
            for one in sel.split(","):
                assert one.strip().startswith(".wide "), one


def test_stats(app):
    s = web.get(app, "/api/stats", {})
    keys = [x["key"] for x in s["limits"]]
    assert {"git", "file", "part"} <= set(keys)
    assert s["closest"] in keys
    assert s["words"] is None
    assert "done_words" in s["translation"]
    for x in s["limits"]:
        assert x["level"] in ("ok", "watch", "near")


def test_stats_without_git(app, tmp_path):
    with pytest.raises(ApiError) as e:
        web.stats(app, root=tmp_path)
    assert e.value.args[0] == 500 or "git" in str(e.value)


def test_recent(app):
    assert web.recent(app) == {"items": []}
    st = app.state()
    st.set_position("grabar/john.txt", [1, 0], 2)
    st.set_position("notes.md", [0, 0], 2)
    st.books["notes.md"]["seen"] -= 60
    # a book no longer on the shelf is left out
    st.set_position("gone.txt", [0, 0], 1)
    st.save()
    got = web.recent(app)["items"]
    assert [x["name"] for x in got] == [
        "grabar/john.txt",
        "notes.md",
    ]
    assert got[0]["title"] == "Ի սկզբանէ էր Բանն։"
    assert got[0]["progress"] == 100
    assert got[1]["title"] == "Title"
    one = web.get(app, "/api/recent", {"n": ["1"]})
    assert len(one["items"]) == 1
    with pytest.raises(web.ApiError):
        web.get(app, "/api/recent", {"n": ["x"]})


def test_forget(app):
    st = app.state()
    st.set_position("grabar/john.txt", [1, 0], 2)
    st.save()
    web.post(
        app, "/api/forget", {"name": "grabar/john.txt"}
    )
    assert web.recent(app)["items"] == []
    # where it was left stays
    st = app.state()
    assert st.position("grabar/john.txt") == [1, 0]
    # reading it again brings it back
    st.books["grabar/john.txt"]["hidden"] -= 1
    st.save()
    assert len(web.recent(app)["items"]) == 1
    with pytest.raises(web.ApiError):
        web.post(app, "/api/forget", {"name": "x"})


def test_star(app):
    name = "grabar/john.txt"
    got = web.post(app, "/api/star", {"name": name})
    assert got == {"starred": True, "stars": [name]}
    lib = web.get(app, "/api/library", {})
    assert lib["stars"] == [name]
    # not in the site's library.json
    assert "stars" not in web.library(app)
    got = web.post(app, "/api/star", {"name": name})
    assert got == {"starred": False, "stars": []}
    with pytest.raises(web.ApiError):
        web.post(app, "/api/star", {"name": "x"})


def test_library(tmp_path):
    files = []

    def add(name, first):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(first + "\nտեքստ\n", encoding="utf-8")
        files.append((name, 10, p))

    d = "grabar/ann/1-book/"
    add("grabar/bible/nt/1-mt.txt", "Աւետարան")
    add(d + "01.txt", "Գիրք քարոզութեան · 1/2")
    add(d + "02.txt", "Գիրք քարոզութեան · 2/2")
    add("ashkharhabar/ann/1-book/02.txt", "Գիրք · 2/2")
    add("grabar/ann/2-poem.txt", "Տաղ")
    # an author of one-part books, as Digilib's
    add("grabar/mam/1-ch/01.txt", "Ճառք · 1/1")
    # not in an author's folder, or not Grabar
    add("grabar/john.txt", "Ի սկզբանէ")
    add("ashkharhabar/ann/x.txt", "Թարգմանություն")
    names = tmp_path / "LIBRARY.tsv"
    names.write_text(
        "# comment\n\nann\tԱննա\n"
        "ann/1-book/\tՔարոզ\nbible\tԱստվածաշունչ\n",
        encoding="utf-8",
    )
    tsv = tmp_path / "TRANSLATIONS.tsv"
    tsv.write_text(
        "ashkharhabar/ann\tmachine\t\t2026-11-01\n"
        "ashkharhabar/ann/1-book/02.txt\tmachine"
        "\t\t2026-12-06\n",
        encoding="utf-8",
    )
    app = App(
        files,
        tmp_path / "s.json",
        library=names,
        translations=tsv,
    )
    got = web.get(app, "/api/library", {})["authors"]
    # authors in the order of LIBRARY.tsv, then the
    # ones not listed
    assert [a["name"] for a in got] == [
        "Աննա",
        "Աստվածաշունչ",
        "mam",
    ]
    assert got[0]["books"] == [
        {
            "id": "ann/1-book",
            "name": "Քարոզ",
            "title": "Գիրք քարոզութեան",
            "first": d + "01.txt",
            "parts": 2,
            "done": 1,
            # its newest translated part's date
            "translated": "2026-12-06",
            # the parts in each language, with the
            # least reviewed one's state
            "tr": {
                "ashkharhabar": {
                    "done": 1,
                    "state": "machine",
                }
            },
            "kind": None,
            "century": None,
            "with": [],
        },
        # no short name: its first line
        {
            "id": "ann/2-poem",
            "name": "Տաղ",
            "title": "Տաղ",
            "first": "grabar/ann/2-poem.txt",
            "parts": 1,
            "done": 0,
            "translated": "",
            "tr": {},
            "kind": None,
            "century": None,
            "with": [],
        },
    ]
    assert got[1]["books"][0]["name"] == "Աւետարան"
    # only an author of grouped single files (the
    # Bible) has a page of its own
    assert {a["folder"]: a["page"] for a in got} == {
        "grabar/ann": False,
        "grabar/bible": True,
        "grabar/mam": False,
    }
    # an author not listed: the folder's name, last
    app = App(files, tmp_path / "s.json", library=None)
    got = web.library(app)["authors"]
    assert [a["name"] for a in got] == [
        "ann",
        "bible",
        "mam",
    ]
    names.write_text("ann Աննա\n", encoding="utf-8")
    app = App(files, tmp_path / "s.json", library=names)
    with pytest.raises(ValueError):
        web.library(app)


def test_library_translations_by_language(tmp_path):
    """A book's "tr" counts its parts in each
    translation folder, and its state is the least
    reviewed part's; a translation not ours (the
    Bible's) has no state."""
    files = []
    for name in (
        "grabar/ann/1-b/01.txt",
        "grabar/ann/1-b/02.txt",
        "grabar/ann/1-b/03.txt",
        "ashkharhabar/ann/1-b/01.txt",
        "ashkharhabar/ann/1-b/02.txt",
        "english/ann/1-b/01.txt",
        "grabar/bible/nt/1-mt.txt",
        "ashkharhabar/bible/nt/1-mt.txt",
    ):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text("Գիրք · 1/3\nտեքստ\n", "utf-8")
        files.append((name, 10, p))
    tsv = tmp_path / "TRANSLATIONS.tsv"
    tsv.write_text(
        "ashkharhabar/ann/1-b/01.txt\treview\tX"
        "\t2026-11-01\n"
        "ashkharhabar/ann/1-b/02.txt\tmachine\t"
        "\t2026-11-02\n"
        "english/ann/1-b/01.txt\treviewed\tX"
        "\t2026-11-03\n",
        encoding="utf-8",
    )
    app = App(files, tmp_path / "s.json", translations=tsv)
    books = {
        b["id"]: b
        for a in web.library(app)["authors"]
        for b in a["books"]
    }
    assert books["ann/1-b"]["tr"] == {
        "ashkharhabar": {"done": 2, "state": "machine"},
        "english": {"done": 1, "state": "reviewed"},
    }
    assert books["bible/nt"]["tr"] == {
        "ashkharhabar": {"done": 1, "state": ""}
    }


def test_library_names_are_on_the_shelf():
    """Every path in books/LIBRARY.tsv is a folder or
    file in books/grabar/, and every author there has
    a name."""
    grabar = web.ROOT / "books" / "grabar"
    names, co = web.read_library(web.LIBRARY)
    # co-authors have a name and no folder
    others = {x for ids in co.values() for x in ids}
    for key in names:
        if key in others:
            assert not (grabar / key).exists(), key
            continue
        assert (grabar / key).exists(), key
    for d in grabar.iterdir():
        if d.is_dir():
            assert d.name in names, d.name


def test_coauthors(tmp_path):
    """A book's co-authors (the third field of
    LIBRARY.tsv) come before its author: on the
    Library, the book's page, its links up and the
    status of translations."""
    files = []

    def add(name, text):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        files.append((name, 9, p))

    d = "grabar/hov/1-tar/"
    add(d + "01.txt", "Պատմութիւն · 1/2\n")
    add(d + "02.txt", "Պատմութիւն · 2/2\n")
    add("ashkharhabar/hov/1-tar/01.txt", "Պ · 1/2\n")
    add("grabar/ann/1-a.txt", "Ա\n")
    add("grabar/ann/2-b.txt", "Բ\n")
    lib = tmp_path / "LIBRARY.tsv"
    lib.write_text(
        "zen\tԶենոբ\nhov\tՅովհան\n"
        "hov/1-tar\tՏարօն\tzen\n"
        "ann\tԱննա\nann/2-b\tԲ\tzen, hov\n",
        "utf-8",
    )
    app = App(files, tmp_path / "s.json", library=lib)
    zen = {"id": "zen", "name": "Զենոբ"}
    hov = {"id": "hov", "name": "Յովհան"}
    got = web.library(app)["authors"]
    # a co-author with no folder is no author of
    # its own on the Library
    assert [a["name"] for a in got] == ["Յովհան", "Աննա"]
    # all the books of Յովհան have Զենոբ: so has he
    assert got[0]["with"] == [zen]
    assert got[0]["books"][0]["with"] == [zen]
    # one book of Աննա only: not the author
    assert got[1]["with"] == []
    assert [b["with"] for b in got[1]["books"]] == [
        [],
        [zen, hov],
    ]
    vol = web.volume(app, "grabar/hov/1-tar")
    assert vol["authors"] == [zen, hov]
    assert vol["up"][-1]["label"] == "Զենոբ · Յովհան"
    # a translation too
    vol = web.volume(app, "ashkharhabar/hov/1-tar")
    assert vol["authors"] == [zen, hov]
    assert web.status(app)[0]["name"] == (
        "Զենոբ · Յովհան • Տարօն"
    )
    # a co-author with no name line, or of an author
    for bad in (
        "hov/1-tar\tՏ\tzen\n",
        "zen\tԶ\nhov\tՅ\tzen\n",
        "zen/x\tԶ\nhov/1-tar\tՏ\tzen/x\n",
    ):
        lib.write_text(bad, "utf-8")
        with pytest.raises(ValueError):
            web.read_library(lib)


def test_library_last_authors():
    """Շնորհալի, Շիրակացի and Աստվածաշունչ are always
    the last authors, in this order."""
    names = web.read_names(web.LIBRARY)
    authors = [k for k in names if "/" not in k]
    assert authors[-3:] == [
        "nerses-shnorhali",
        "anania-shirakatsi",
        "bible",
    ]


def test_parts(tmp_path):
    # a part of a long book knows the parts beside
    # it, with their first heading
    files = []

    def add(name, text):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        files.append((name, 9, p))

    d = "grabar/ann/1-book/"
    add(d + "01.txt", "Գիրք · 1/3\n\nԳԼՈՒԽ Ա-Բ\n")
    add(d + "02.txt", "Գիրք · 2/3\n\nԳԼՈՒԽ Գ\n")
    add(d + "03.txt", "Գիրք · 3/3\n\nտող\n")
    add("grabar/ann/x.txt", "Մեկ գիրք\n")
    names = tmp_path / "LIBRARY.tsv"
    names.write_text("ann/1-book\tԳիրքը\n", "utf-8")
    app = App(files, library=names)
    two = web.book(app, d + "02.txt")["parts"]
    assert two["book"] == "Գիրքը"
    assert (two["n"], two["total"]) == (2, 3)
    assert two["folder"] == "grabar/ann/1-book"
    assert two["prev"] == {
        "name": d + "01.txt",
        "n": 1,
        "title": "ԳԼՈՒԽ Ա-Բ",
    }
    # no heading: no title
    assert two["next"]["title"] == ""
    one = web.parts(app, d + "01.txt")
    assert one["prev"] is None
    assert web.parts(app, d + "03.txt")["next"] is None
    assert web.parts(app, "grabar/ann/x.txt") is None
    # no LIBRARY.tsv: the title of the part
    app = App(files, library=None)
    assert web.parts(app, d + "01.txt")["book"] == "Գիրք"


def test_volume(tmp_path):
    # a book's page: its parts in order, by sub-folder
    files = []

    def add(name, text):
        p = tmp_path / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        files.append((name, 9, p))

    d = "grabar/ann/1-book/"
    add(d + "02.txt", "Գիրք · 2/2\n\nԳԼՈՒԽ Գ\n")
    add(d + "01.txt", "Գիրք · 1/2\n\nտող\n")
    add("ashkharhabar/ann/1-book/02.txt", "Գիրք · 2/2\n")
    add("grabar/bib/nt/1-mt.txt", "Աւետարան Մատթէոսի\n")
    add("grabar/bib/ot/1-ps.txt", "Սաղմոս\n")
    names = tmp_path / "LIBRARY.tsv"
    names.write_text(
        "ann\tԱննա\nann/1-book\tԳիրքը\n"
        "bib\tԲիբլիա\nbib/nt\tՆոր\n"
        "bib/nt/1-mt.txt\tՄատթէոս\n",
        encoding="utf-8",
    )
    app = App(files, tmp_path / "s.json", library=names)
    got = web.get(app, "/api/volume", {"folder": [d]})
    assert got["book"] == "Գիրքը"
    assert got["title"] == "Գիրք"
    assert (got["total"], got["done"]) == (2, 1)
    # the switch: both sides of the book; one side
    # for a book with no translation
    assert got["sides"] == [
        "grabar/ann/1-book",
        "ashkharhabar/ann/1-book",
    ]
    mod = web.volume(app, "ashkharhabar/ann/1-book")
    assert mod["sides"] == got["sides"]
    assert mod["total"] == 1
    # in order, whatever the order of the files
    parts = got["groups"][0]["parts"]
    assert [p["n"] for p in parts] == [1, 2]
    assert parts[1]["title"] == "ԳԼՈՒԽ Գ"
    assert parts[0]["title"] == ""
    assert parts[1]["translated"]
    assert parts[0]["progress"] is None
    assert [u["label"] for u in got["up"]] == [
        "Գրադարան",
        "Աննա",
    ]
    # an author with part-books: no page of its own,
    # the author on the Library page
    assert got["up"][1]["to"] == "/library/ann"
    # single files: groups, a short name as the title,
    # and the author has a page
    bib = web.volume(app, "grabar/bib")
    assert [g["label"] for g in bib["groups"]] == [
        "Նոր",
        "ot",
    ]
    assert (
        bib["groups"][0]["parts"][0]["title"] == "Մատթէոս"
    )
    assert bib["up"] == [
        {"label": "Գրադարան", "to": "/library"}
    ]
    nt = web.volume(app, "grabar/bib/nt")
    assert nt["up"][1] == {
        "label": "Բիբլիա",
        "to": "/b/grabar/bib",
    }
    # the book page links up from a part too
    two = web.parts(app, d + "02.txt")
    assert two["up"] == got["up"]
    for bad in ("", "grabar", "grabar/none", "x/y"):
        with pytest.raises(web.ApiError):
            web.volume(app, bad)


def test_shelf_crumbs(tmp_path):
    # the folders above a folder or book, with the
    # names of LIBRARY.tsv under grabar/
    names = tmp_path / "LIBRARY.tsv"
    names.write_text(
        "ann\tԱննա\nann/1-book\tԳիրքը\n"
        "ann/1-book/01.txt\tԱռաջին\n",
        encoding="utf-8",
    )
    part = tmp_path / "01.txt"
    part.write_text("Գիրք · 1/1\n", encoding="utf-8")
    one = tmp_path / "mt.txt"
    one.write_text("Աւետարան\n", encoding="utf-8")
    files = [
        ("grabar/ann/1-book/01.txt", 9, part),
        ("grabar/bib/nt/mt.txt", 9, one),
    ]
    app = App(files, library=names)
    d = "grabar/ann/1-book"
    # an author of single files has a page of its own
    bib = web.shelf_crumbs(app, "grabar/bib/nt/mt.txt")
    assert bib[0][1]["to"] == "/b/grabar/bib"
    got = web.shelf_crumbs(app, d)
    assert got == (
        [
            {
                "label": "grabar",
                "folder": "grabar",
                "to": "/f/grabar",
            },
            {
                "label": "Աննա",
                "folder": "grabar/ann",
                "to": "/f/grabar/ann",
            },
        ],
        "Գիրքը",
    )
    # a book: its own name
    assert (
        web.shelf_crumbs(app, d + "/01.txt")[1] == "Առաջին"
    )
    # other folders keep their names
    other = web.shelf_crumbs(app, "notes/ann")
    assert other[1] == "ann"
    assert web.shelf_crumbs(app, "") == ([], "")
    app = App([], library=None)
    assert web.shelf_crumbs(app, d)[1] == "1-book"


def test_part_title():
    def e(title, n="", level=2, **kw):
        return {
            "title": title,
            "n": n,
            "level": level,
            **kw,
        }

    start = e("Գիրք · 1/3", level=1, start=True)
    # its own range heading, as in the Ամառան հատոր
    one = [start, e("ԳԼՈՒԽ Ա-Ե", level=1), e("x", "Ա")]
    assert web.part_title(one) == "ԳԼՈՒԽ Ա-Ե"
    # else the range of its numbered chapters
    two = [
        start,
        e("x", "առաջին"),
        e("y", "Բ"),
        e("z", "Զ"),
    ]
    assert web.part_title(two) == "ԳԼՈՒԽ Ա-Զ"
    # one chapter: no range
    assert web.part_title([start, e("x", "Է")]) == "ԳԼՈՒԽ Է"
    # a book of questions: its Պրակ entries only
    qs = [
        start,
        e("a", "Ա"),
        e("b", "Բ", kind="Պրակ"),
        e("c", "Գ", kind="Պրակ"),
        e("d", "Դ"),
    ]
    assert web.part_title(qs) == "ՊՐԱԿ Բ-Գ"
    # no numbers: the first heading, or nothing
    assert (
        web.part_title([start, e("տող", level=1)]) == "տող"
    )
    assert web.part_title([start]) == ""
    assert web.part_title([]) == ""


def test_part_title_more():
    def e(title, n="", level=2):
        return {"title": title, "n": n, "level": level}

    # a new book starts the numbers again at Ա
    two = [e("x", "Ժ"), e("y", "ԻԹ"), e("z", "Ա")]
    assert web.part_title(two) == "ԳԼՈՒԽ Ժ-ԻԹ, Ա"
    # a lower number not Ա is a slip: read on
    slip = [e("x", "ՀԵ"), e("y", "ԶԷ"), e("z", "ՂԵ")]
    assert web.part_title(slip) == "ԳԼՈՒԽ ՀԵ-ՂԵ"
    # the same chapters again: once
    eds = [e("a", "Ա"), e("b", "Բ"), e("c", "Ա")]
    eds += [e("d", "Բ")]
    assert web.part_title(eds) == "ԳԼՈՒԽ Ա-Բ"
    # numbers in the headings themselves
    heads = [
        e("[ՊՐԱԿՔ Ա]"),
        e("ՊՐԱԿՔՍ ԼԱ"),
    ]
    assert web.part_title(heads) == "ՊՐԱԿՔ Ա-ԼԱ"
    words = [
        e("ՃԱՌ ՀԻՆԳԵՐՈՐԴ · Վասն Զատկի"),
        e("ՃԱՌ ԻՆՆԵՐՈՐԴ · Ի բանն"),
    ]
    assert web.part_title(words) == "ՃԱՌ Ե-Թ"
    one = [e("ԳԼՈՒԽ ԵՐԿՐՈՐԴ", level=1)]
    assert web.part_title(one) == "ԳԼՈՒԽ Բ"
    # years, as in a chronicle: the era and AD
    years = [e("400"), e("557")]
    assert (
        web.part_title(years)
        == "ԹՈՒԱԿԱՆ 400-557 (951-1108)"
    )
    assert (
        web.part_title(years, modern=True)
        == "ԹՎԱԿԱՆ 400-557 (951-1108)"
    )
    dated = [
        e("Իսկ ի -ՆԱ թուականին Հայոց", "ՆԱ"),
        e("Ի թուին ՆԸ եղեւ", "ՆԸ"),
        e("Յաղագս սովոյ", "Շ"),
    ]
    assert (
        web.part_title(dated) == "ԹՈՒԱԿԱՆ ՆԱ-Շ (952-1051)"
    )
    # years contents() marks ("year"), titled by the
    # text below (Digilib's Տարեգիրք), and the era
    # from their "ad" (Edessa's Seleucid years)
    marked = [
        dict(e("Իսկ եղեւ շարժ", "400"), year=True),
        dict(e("Մեռաւ թագաւորն", "557"), year=True),
    ]
    assert (
        web.part_title(marked, modern=True)
        == "ԹՎԱԿԱՆ 400-557 (951-1108)"
    )
    seleucid = [
        dict(e("Ծնաւ", "513"), year=True, ad=202),
        dict(e("Եղեւ", "842"), year=True, ad=531),
    ]
    assert (
        web.part_title(seleucid)
        == "ԹՈՒԱԿԱՆ 513-842 (202-531)"
    )
    # a year now and then: still chapters
    some = [e("Ի թուին Ա", "Ա"), e("x", "Բ")]
    some += [e("y", "Գ")]
    assert web.part_title(some) == "ԳԼՈՒԽ Ա-Գ"
    # a heading that only starts with a number
    assert web.part_title([e("1 Եւ")]) == "1 Եւ"


def test_part_title_no_headings():
    # Digilib's section marks
    lines = ["Գիրք · 2/3", "", "[30]", "տող", "[54]"]
    assert web.part_title([], lines) == "[30]-[54]"
    # else its first line of words, cut short
    lines = ["Գիրք · 2/2", "", "Ա.", "Հրատարակութիւն Գ."]
    assert web.part_title([], lines) == "Հրատարակութիւն Գ."
    long = "բառ " * 30
    got = web.part_title([], ["Գիրք · 1/2", long])
    assert got.endswith("…")
    assert len(got) <= web.INCIPIT + 1


def test_report_text(tmp_path):
    """reportText() in web/js/reader.js: the chat
    an error report starts from the reader."""
    node = shutil.which("node")
    if not node:
        pytest.skip("no node")
    src = web_js()
    code = src[
        src.index("// REPORT-START") : src.index(
            "// REPORT-END"
        )
    ]
    js = (
        code + "\nconst a = reportText({name:"
        ' "ashkharhabar/b/01.txt", book: "B",'
        ' line: 3, where: "line 3",'
        ' quote: "ab\\ncd", fix: "x y",'
        ' comment: "", cc: "CC BY-SA"});\n'
        "const b = reportText({name: 'grabar/b/01.txt',"
        " line: 4, where: 'line 4',"
        " quote: 'q'.repeat(900), fix: '',"
        " comment: 'c', cc: 'CC BY-SA'});\n"
        "const e = reportText({name: 'english/b/01.txt',"
        " line: 1, where: 'line 1', quote: 'q',"
        " fix: '', comment: '', cc: 'CC BY-SA'});\n"
        "console.log(JSON.stringify([a, b, e]));"
    )
    f = tmp_path / "t.js"
    f.write_text(js, encoding="utf-8")
    out = subprocess.run(
        [node, str(f)], capture_output=True, text=True
    )
    assert out.returncode == 0, out.stderr
    import json

    a, b, e = json.loads(out.stdout)
    assert a["tr"] and not b["tr"] and e["tr"]
    assert a["title"] == "B, line 3"
    # no book's name: its file
    assert b["title"] == "grabar/b/01.txt, line 4"
    assert a["text"].startswith("«ab cd»")
    assert "→ x y" in a["text"]
    assert "books/ashkharhabar/b/01.txt:3" in a["text"]
    assert "CC BY-SA" in a["text"]
    assert "CC BY-SA" not in b["text"]
    assert "q" * 601 not in b["text"]
    assert "\n\nc\n\n" in b["text"]
    assert "→" not in b["text"]


def test_status_leaves_out_short_shirakatsi_works(tmp_path):
    files = []
    base = "anania-shirakatsi/"
    for d in ("4-a", "13-b", "15-c"):
        for top in ("grabar/", "ashkharhabar/"):
            name = top + base + d + "/01.txt"
            p = tmp_path / name
            p.parent.mkdir(parents=True, exist_ok=True)
            p.write_text("Գիրք · 1/1\n", encoding="utf-8")
            files.append((name, 10, p))
    got = [b["folder"] for b in web.status(App(files))]
    assert got == ["grabar/anania-shirakatsi/15-c"]


# -- the app's scripts (notes/app-js-split.md) --


def test_app_scripts():
    names = web.app_scripts()
    assert names and names[-1] == "app.js"
    for n in names:
        assert web.static_file("/" + n), n
    assert "i18n.js" not in names
    lazy = web.lazy_scripts()
    assert lazy == [
        "js/search.js",
        "js/map.js",
        "js/visits.js",
        "js/account.js",
        "js/notes.js",
        "js/blog.js",
        "js/stats.js",
        "js/admin.js",
        "js/visits-fb.js",
        "js/tts.js",
        "js/me.js",
        "js/chat.js",
    ]
    for n in lazy:
        assert web.static_file("/" + n), n
        assert n not in names


TOP_NAME = re.compile(
    r"^(?:async\s+)?(?:function\*?|const|let|class)"
    r"\s+(\w+)",
    re.M,
)


def test_no_name_in_two_scripts():
    """Classic scripts share one scope: a name
    declared in two of them stops the second one (a
    function: the last one wins, in one file too)."""
    seen = {}
    twice = []
    for n in web.app_scripts() + web.lazy_scripts():
        text = web.static_file("/" + n).read_text("utf-8")
        for name in TOP_NAME.findall(text):
            if name in seen:
                twice.append(f"{name} ({seen[name]}, {n})")
            seen[name] = n
    assert not twice, few(twice)


def test_load_order():
    """Code that runs at load uses only what is
    defined before it (scripts/check-load-order.js):
    the scripts can be split and loaded in order."""
    if not shutil.which("node"):
        pytest.skip("no node")
    js = web.ROOT / "scripts" / "check-load-order.js"
    names = web.app_scripts() + ["--"]
    names += web.lazy_scripts()
    files = [
        n if n == "--" else str(web.WEB_DIR / n)
        for n in names
    ]
    r = subprocess.run(
        ["node", str(js), *files],
        capture_output=True,
        text=True,
    )
    if r.returncode == 2:
        pytest.skip("no typescript")
    assert r.returncode == 0, r.stdout[-2000:]


def test_pages_are_paths_not_hashes():
    """A page is named by its path, "/library"
    (setRoute() in js/core.js); "#/library" is only
    an old link, read once at start."""
    hashed = re.compile(r"""(^|[\s"'`(])#\\?/""")
    for line in web_js().splitlines():
        if hashed.search(line):
            assert "location.hash" in line, line
    # check-pages.js opens old links on purpose (OLD)
    mem = web.ROOT / "scripts" / "measure-memory.js"
    assert '"#/' not in mem.read_text()


def test_arm_number():
    # Armenian letter numbers, for the chapters of
    # an English text in the Contents (js/part.js)
    node = shutil.which("node")
    if not node:
        pytest.skip("no node")
    src = (web.WEB_DIR / "js" / "part.js").read_text(
        "utf-8"
    )
    start = src.index("const ARM_DIGITS")
    end = src.index("function showContents")
    js = (
        src[start:end]
        + "console.log(JSON.stringify(['Ա', 'ԺԲ',"
        " 'ՃԻԵ', 'ՃՁԸ', 'Ռ', 'x', ''].map(armNumber)))"
    )
    out = subprocess.run(
        [node, "-e", js], capture_output=True, text=True
    )
    assert out.returncode == 0, out.stderr
    assert json.loads(out.stdout) == [
        1,
        12,
        125,
        188,
        1000,
        0,
        0,
    ]


def test_part_title_in_english():
    # an English part's name on its book's page
    assert web.en_title("ԳԼՈՒԽ Ա-Ե") == "CHAPTERS 1-5"
    assert web.en_title("ՊՐԱԿ Ա") == "SECTION 1"
    assert web.en_title("ԳԼՈՒԽ Ժ-ԻԹ, Ա-Բ") == (
        "CHAPTERS 10-29, 1-2"
    )
    assert web.en_title("ԹՈՒԱԿԱՆ 400-557 (951-1108)") == (
        "YEARS 400-557 (951-1108)"
    )
    assert web.en_title("The History") == "The History"
    one = [
        {
            "line": 2,
            "n": "",
            "title": "CHAPTERS 1-5",
            "level": 1,
        },
    ]
    assert (
        web.part_title(one, english=True) == "CHAPTERS 1-5"
    )
