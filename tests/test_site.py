import importlib.util
import json
import re
import shutil
import subprocess
from pathlib import Path

import pytest
from conftest import node, web_js  # noqa: E402

ROOT = Path(__file__).parent.parent
path = ROOT / "scripts/build-site.py"
spec = importlib.util.spec_from_file_location("bs", path)
bs = importlib.util.module_from_spec(spec)
spec.loader.exec_module(bs)


@pytest.fixture
def files(tmp_path):
    books = tmp_path / "books" / "grabar"
    books.mkdir(parents=True)
    john = books / "john.txt"
    john.write_text(
        "Ի սկզբանէ էր Բանն, ած։\n", encoding="utf-8"
    )
    return [("grabar/john.txt", 1, john)]


@pytest.fixture(scope="module")
def built(tmp_path_factory):
    """One site built for the tests that only read
    it: a build takes seconds."""
    tmp = tmp_path_factory.mktemp("built")
    books = tmp / "books" / "grabar"
    books.mkdir(parents=True)
    john = books / "john.txt"
    john.write_text(
        "Ի սկզբանէ էր Բանն, ած։\n", encoding="utf-8"
    )
    tsv = tmp / "timeline.tsv"
    tsv.write_text(
        "2026-10-18\tBooks\t*\tJohn\t\tgrabar/john.txt\n",
        encoding="utf-8",
    )
    out = tmp / "site"
    bs.build(out, [("grabar/john.txt", 1, john)], tsv)
    return out


def test_build(tmp_path, files):
    out = tmp_path / "site"
    tsv = tmp_path / "timeline.tsv"
    tsv.write_text(
        "2026-10-18\tSite\t*\tJohn\t\tgrabar/john.txt\n",
        encoding="utf-8",
    )
    books, dirs, words = bs.build(out, files, tsv)
    assert (books, dirs) == (1, 2)
    html = (out / "index.html").read_text("utf-8")
    assert '<script src="static.js?v=' in html
    assert html.index("static.js") < html.index("app.js")
    # each file with the hash of its content, so a
    # browser never mixes old and new ones
    for name in bs.VERSIONED:
        m = re.search(
            rf'"{re.escape(name)}\?v=([0-9a-f]{{10}})"',
            html,
        )
        assert m, name
    # the fonts, in their folder
    assert (out / "fonts.css").is_file()
    assert list((out / "fonts").glob("*.woff2"))
    data = out / "data"
    top = json.loads(
        (data / "shelf/index.json").read_text("utf-8")
    )
    assert top["items"][0]["name"] == "grabar"
    assert not top["editable"]
    book = json.loads(
        (data / "book/grabar/john.txt.json").read_text(
            "utf-8"
        )
    )
    assert book["lines"][0][1] == "Ի"
    # the timeline, and its newest on the top page
    # the titles, for the list of readings
    titles = json.loads(
        (data / "titles.json").read_text("utf-8")
    )
    assert titles == {
        "grabar/john.txt": "Ի սկզբանէ էր Բանն, ած։"
    }
    # the Library page: john.txt has no author
    lib = json.loads(
        (data / "library.json").read_text("utf-8")
    )
    assert lib["authors"] == []
    assert lib["kinds"]
    # the blog, from blog/
    blog = json.loads(
        (data / "blog.json").read_text("utf-8")
    )
    assert blog["posts"][-1]["slug"] == "welcome"
    # the Comics page, from comics/
    comics = json.loads(
        (data / "comics.json").read_text("utf-8")
    )
    assert comics["series"][0]["slug"] == (
        "vasak-seven-wolves"
    )
    # the author cards, from authors/
    ids = json.loads(
        (data / "authors.json").read_text("utf-8")
    )
    assert "mkhitar-gosh" in ids["authors"]
    gosh = json.loads(
        (data / "author" / "mkhitar-gosh.json").read_text(
            "utf-8"
        )
    )
    assert gosh["post"]["slug"] == "mkhitar-gosh"
    # and the book cards, authors/<author>/<book>
    assert "mkhitar-gosh/1-datastanagirk-a" in ids["books"]
    card = json.loads(
        (
            data
            / "book"
            / "mkhitar-gosh"
            / "1-datastanagirk-a.json"
        ).read_text("utf-8")
    )
    assert card["versions"][0]["written"]
    # the Map page: the places, and their stories
    mp = json.loads((data / "map.json").read_text("utf-8"))
    assert mp["image"] == "img/map/base.webp"
    assert (out / mp["image"]).is_file()
    named = [p for p in mp["places"] if p["stories"]]
    assert {p["id"] for p in named} >= {"bjni", "gandzak"}
    # the Features page, from features/
    feats = json.loads(
        (data / "features.json").read_text("utf-8")
    )
    assert "en" in [v["lang"] for v in feats["versions"]]
    tl = json.loads(
        (data / "timeline.json").read_text("utf-8")
    )
    assert tl["events"][0]["to"] == "read"
    # the Statistics page, with this site's size
    st = json.loads(
        (data / "stats.json").read_text("utf-8")
    )
    got = {x["key"]: x for x in st["limits"]}
    assert 0 < got["site"]["value"]
    assert got["site"]["since"] == ""
    # git as recorded in notes/limits.tsv
    assert got["git"]["since"]
    assert st["words"] == words
    assert top["news"][0]["title"] == "John"
    assert book["pos"] is None and not book["editable"]
    # ած is an abbreviation: its file has it
    part = data / f"word/en/{bs.bucket('ած')}.json"
    abbr, _ = json.loads(part.read_text("utf-8"))["ած"]
    assert abbr[0] == "ած → Աստուած"
    for lang in ("en", "hy"):
        assert len(
            list((data / "word" / lang).iterdir())
        ) == (bs.BUCKETS)


def test_build_again_and_not_elsewhere(tmp_path, files):
    out = tmp_path / "site"
    bs.build(out, files)
    bs.build(out, files)  # its own folder: made again
    other = tmp_path / "mine"
    other.mkdir()
    with pytest.raises(SystemExit):
        bs.build(other, files)


def test_build_popular(tmp_path, files, built):
    # none counted: empty lists (the page shows no
    # shelf, /visits says there are none yet)
    data = built / "data"
    most = json.loads((data / "popular.json").read_text())
    assert most["books"] == [] and not most["fetched"]
    seen = json.loads((data / "visits.json").read_text())
    assert seen["daily"] == [] and not seen["fetched"]
    # counted for the books of the Library
    asked = []

    def counts(ids):
        asked.append(ids)
        return {
            "popular": {
                "fetched": "2026-12-05",
                "books": [],
            },
            "visits": {
                "fetched": "2026-12-04",
                "daily": [],
            },
        }

    out = tmp_path / "site"
    bs.build(out, files, counts=counts)
    assert asked == [set()]
    data = out / "data"
    most = json.loads((data / "popular.json").read_text())
    assert most["fetched"] == "2026-12-05"
    seen = json.loads((data / "visits.json").read_text())
    assert seen["fetched"] == "2026-12-04"


def test_pages_workflow_token():
    # the token goes to the build only; no daily
    # build (on push and by hand only)
    yml = (ROOT / ".github/workflows/pages.yml").read_text()
    assert "schedule:" not in yml
    assert yml.count("secrets.GOATCOUNTER_TOKEN") == 1
    run = yml.index("build-site.py --covers site")
    assert yml.index("GOATCOUNTER_TOKEN", run) > run


@pytest.mark.skipif(
    not shutil.which("node"), reason="needs Node.js"
)
def test_bucket_matches_app_js():
    js = web_js()
    start = js.index("function bucket(")
    end = js.index("\n}\n", start) + 3
    words = ["ած", "Բանն", "եւ", "x", "Ա𐀀"]
    src = (
        f"const BUCKETS = {bs.BUCKETS};\n"
        + js[start:end]
        + f"console.log(JSON.stringify("
        f"{json.dumps(words)}.map(bucket)))"
    )
    got = node(src, None)
    assert json.loads(got) == [bs.bucket(w) for w in words]


def test_test_texts_left_out(tmp_path):
    data = tmp_path / "data"
    (data / "test").mkdir(parents=True)
    t = data / "test" / "a.txt"
    t.write_text("x")
    b = tmp_path / "books" / "b.txt"
    b.parent.mkdir()
    b.write_text("x")
    assert bs.unpublished(t, data)
    assert not bs.unpublished(b, data)
    names = [n for n, _, _ in bs.shelf_files()]
    assert names
    assert not any(n.startswith("test/") for n in names)
    assert not any(
        n.startswith("interpretations/") for n in names
    )


def test_pages_count_visits(tmp_path):
    # with a GoatCounter code static.js says where
    # to count; without one, nothing is counted
    on = tmp_path / "on"
    on.mkdir()
    bs.pages(on, counter="nxgir")
    js = (on / "static.js").read_text("utf-8")
    # the build, which app.js puts after data/
    assert re.search(r'NXGIR_BUILD = "[0-9a-f]+"', js)
    assert "https://nxgir.goatcounter.com/count" in js
    off = tmp_path / "off"
    off.mkdir()
    bs.pages(off, counter="")
    js = (off / "static.js").read_text("utf-8")
    assert "NXGIR_COUNT" not in js


def test_searchable(built):
    # search engines see no pages of app.js: each
    # book is a folder of its own with index.html,
    # the app with its own words, in the sitemap
    out = built
    page = out / "hy/read/grabar/john.txt/index.html"
    html = page.read_text("utf-8")
    assert "<p>Ի սկզբանէ էր Բանն, ած։</p>" not in html
    assert "<h1>Ի սկզբանէ էր Բանն, ած։</h1>" in html
    canon = bs.SITE + "/hy/read/grabar/john.txt/"
    assert f'rel="canonical" href="{canon}"' in html
    assert f'property="og:url" content="{canon}"' in html
    assert (
        "Ի սկզբանէ էր Բանն, ած։ · Գրաբար · Նախագիր" in html
    )
    # the app itself is there, over a path
    assert '<base href="/">' in html
    assert 'src="app.js?v=' in html
    assert "style.css?v=" in html
    assert '<header class="bar" data-nosnippet>' in html
    assert "Grabar (Classical Armenian)" not in html
    sm = (out / "sitemap.xml").read_text("utf-8")
    assert f"<loc>{canon}</loc>" in sm
    robots = (out / "robots.txt").read_text("utf-8")
    assert f"Sitemap: {bs.SITE}/sitemap.xml" in robots
    index = (out / "index.html").read_text("utf-8")
    assert '<a href="/hy/read/grabar/john.txt/">' in index
    # its own words, which app.js replaces, and
    # the list among them
    about = index.index('id="about"')
    noscript = index.index("<noscript>")
    assert about < noscript < index.index("</main>")
    assert "Grabar (Classical Armenian)" in index
    # any other path: the plain app, which reads the
    # address
    nf = (out / "404.html").read_text("utf-8")
    assert "<noscript>" not in nf
    assert "canonical" not in nf
    assert 'src="app.js?v=' in nf
    # the lists: the library, with the books
    lib = (out / "hy/library/index.html").read_text("utf-8")
    assert "<h1>Գրադարան · Library" in lib
    assert f"{bs.SITE}/hy/library/" in sm
    # the top page in each language, naming the
    # others; the root opens the browser's
    for lang in bs.LANGS:
        home = out / lang / "index.html"
        top = home.read_text("utf-8")
        assert f'<html lang="{lang}">' in top
        assert 'hreflang="x-default"' in top
        assert f"<loc>{bs.SITE}/{lang}/</loc>" in sm
    assert 'hreflang="ru"' in index
    # the blog posts, each language on its own
    # page, with their dates
    post = out / "en/blog/welcome/index.html"
    html = post.read_text("utf-8")
    assert '<html lang="en">' in html
    assert (
        '<h1>Welcome to the <span class="nxgir">'
        "nxGir</span> blog</h1>"
    ) in html
    assert "<h2>The idea</h2>" in html
    # the other languages are named
    assert 'hreflang="hy"' in html
    assert 'hreflang="en"' in html
    assert (
        f'hreflang="hy" href="{bs.SITE}/hy/blog/welcome/"'
    ) in html
    canon = bs.SITE + "/en/blog/welcome/"
    row = sm.split(f"<url><loc>{canon}</loc>")[1]
    row = row.split("</url>")[0]
    assert row.startswith("<lastmod>2026-11-07</lastmod>")
    # with its versions in the other languages
    assert (
        f'hreflang="hy" href="{bs.SITE}/hy/blog/welcome/"'
    ) in row
    assert '<a href="/en/blog/welcome/">' in index
    assert (out / "hy/blog/welcome/index.html").exists()
    # the blog's list
    bl = (out / "en/blog/index.html").read_text("utf-8")
    assert '<a href="/en/blog/welcome/' in bl
    assert (out / "ru/blog/index.html").exists()
    # a comics series as a page too, in comics/, and
    # in the sitemap
    cpage = out / "en/comics/vasak-seven-wolves/index.html"
    chtml = cpage.read_text("utf-8")
    assert "<h1>Vasak and the Seven Wolves</h1>" in chtml
    assert (
        f"{bs.SITE}/en/comics/vasak-seven-wolves/"
    ) in sm
    # the Features page as a page too
    feat = out / "en/features/index.html"
    assert "<h1>Features</h1>" in feat.read_text("utf-8")
    assert f"{bs.SITE}/en/features/" in sm
    assert '<a href="/en/features/">' in index
    # the Map: a page of the places, and a page for
    # each place that a post or comic names
    mp = (out / "en/map/index.html").read_text("utf-8")
    assert "<h1>Map</h1>" in mp
    assert '<a href="/en/map/bjni/">Bjni</a>' in mp
    assert "<li>Ani · City</li>" in mp
    bj = (out / "en/map/bjni/index.html").read_text("utf-8")
    assert "<h1>Bjni</h1>" in bj
    assert "<p>Fortress</p>" in bj
    assert 'href="/en/comics/vasak-seven-wolves/"' in bj
    assert 'hreflang="ru"' in bj
    ru = (out / "ru/map/bjni/index.html").read_text("utf-8")
    assert "<h1>Бджни</h1>" in ru
    assert "<p>Крепость</p>" in ru
    # no page for a place nobody wrote about
    assert not (out / "en/map/ani").exists()
    assert f"{bs.SITE}/en/map/bjni/" in sm
    assert f"{bs.SITE}/hy/map/" in sm
    assert '<a href="/en/map/">' in index
    # the timeline
    tl = (out / "en/timeline/index.html").read_text("utf-8")
    assert "<h1>Timeline</h1>" in tl
    tl = (out / "ru/timeline/index.html").read_text("utf-8")
    assert "<h1>Хронология</h1>" in tl
    # the About page
    ab = (out / "en/about/index.html").read_text("utf-8")
    assert "Sergey Ohanyan" in ab
    ab = (out / "ru/about/index.html").read_text("utf-8")
    assert "Сергей Оганян" in ab
    assert f"{bs.SITE}/en/about/" in sm
    # the privacy policy, a page Google Play links
    for lang in ("hy", "en", "ru"):
        pv = out / lang / "privacy/index.html"
        assert 'hreflang="ru"' in pv.read_text("utf-8")
    assert f"{bs.SITE}/en/privacy/" in sm
    # none of these are saved for offline
    off = json.loads((out / "offline.json").read_text())
    saved = [f[0] for f in off["files"]]
    for lead in ("hy/", "en/", "ru/"):
        assert not [x for x in saved if x.startswith(lead)]
    assert "404.html" not in saved


def test_licensed():
    credit = {
        "text": "Թարգմանությունը՝ <Նախագիր>",
        "license": "CC BY-SA 4.0",
        "url": "https://example.org/by-sa/",
    }
    head, text = bs.licensed(credit, "<p>x</p>")
    assert head == (
        '<link rel="license"'
        ' href="https://example.org/by-sa/">\n'
    )
    assert text.startswith('<p class="tr-credit">')
    assert "&lt;Նախագիր&gt;" in text
    assert text.endswith("<p>x</p>")
    assert bs.licensed(None, "<p>x</p>") == (
        "",
        "<p>x</p>",
    )


def test_describe():
    lines = ["Title", "", "one two", "three four"]
    assert bs.describe(lines) == "one two three four"
    assert bs.describe(lines, 10) == "one two…"


def test_build_volumes(tmp_path):
    # a page for each folder in a book's folder
    d = tmp_path / "books/grabar/ann/1-book"
    d.mkdir(parents=True)
    one = d / "01.txt"
    one.write_text("Գիրք · 1/1\n\nտող\n", encoding="utf-8")
    files = [("grabar/ann/1-book/01.txt", 9, one)]
    out = tmp_path / "site"
    bs.build(out, files, None)
    data = out / "data"
    got = json.loads(
        (data / "volume/grabar/ann/1-book.json").read_text(
            "utf-8"
        )
    )
    assert got["groups"][0]["parts"][0]["n"] == 1
    # not for the top, or a folder of authors
    assert not (data / "volume/grabar.json").exists()
    # the book's page for search engines, linking
    # its part's page
    page = out / "hy/b/grabar/ann/1-book/index.html"
    html = page.read_text("utf-8")
    link = '<a href="/hy/read/grabar/ann/1-book/01.txt/">'
    assert link in html
    assert not (out / "hy/b/grabar/index.html").exists()
    # the author's page too, listing the book
    ann = (out / "hy/library/ann/index.html").read_text(
        "utf-8"
    )
    assert 'href="/hy/b/grabar/ann/1-book/"' in ann
    assert "/hy/library/ann/" in (
        out / "sitemap.xml"
    ).read_text("utf-8")
    assert "/hy/b/grabar/ann/1-book/" in (
        out / "sitemap.xml"
    ).read_text("utf-8")


def test_build_search(tmp_path):
    # the search index as files, as /api/search*
    d = tmp_path / "books/grabar/ann/1-book"
    d.mkdir(parents=True)
    one = d / "01.txt"
    text = "Գիրք · 1/1\n" + "տող\n" * 120
    text += "թագաւոր\n"
    one.write_text(text, encoding="utf-8")
    files = [("grabar/ann/1-book/01.txt", 9, one)]
    out = tmp_path / "site"
    bs.build(out, files, None)
    data = out / "data"

    def read(p):
        return json.loads((data / p).read_text("utf-8"))

    assert read("search/parts.json")["parts"] == [
        ["grabar/ann/1-book/01.txt", 0, 1]
    ]
    key = "թագավոր"
    found = read(f"search/{bs.bucket(key)}.json")
    assert found[key] == {"թագաւոր": [[0, 122]]}
    assert len(list((data / "search").glob("*.json"))) == (
        bs.BUCKETS + 2
    )
    assert read("search/lemmas.json") == {"groups": []}
    lines = "lines/grabar/ann/1-book/01.txt"
    assert read(f"{lines}/0.json")["lines"][0] == (
        "Գիրք · 1/1"
    )
    assert read(f"{lines}/1.json")["lines"][21] == (
        "թագաւոր"
    )


def test_offline_zip(tmp_path, files):
    import zipfile

    out = tmp_path / "site"
    tsv = tmp_path / "timeline.tsv"
    tsv.write_text(
        "2026-10-18\tBooks\t*\tJohn\t\tgrabar/john.txt\n",
        encoding="utf-8",
    )
    bs.build(out, files, tsv, zip_site=True)
    # the published pages offer it, and tell its size
    js = (out / "static.js").read_text("utf-8")
    assert f'NXGIR_DOWNLOAD = "{bs.ZIP}"' in js
    info = json.loads(
        (out / "download.json").read_text("utf-8")
    )
    assert info["file"] == bs.ZIP
    assert info["bytes"] == (out / bs.ZIP).stat().st_size
    names = zipfile.ZipFile(out / bs.ZIP).namelist()
    top = "nxgir-site/"
    for n in ("index.html", "app.js", "serve.py"):
        assert top + n in names
    assert top + "README.txt" in names
    assert top + "data/book/grabar/john.txt.json" in names
    # not in it: itself, the pages for search engines
    # and the size file
    assert not any(
        n.startswith(top + "read/") or "download.json" in n
        for n in names
    )
    assert top + bs.ZIP not in names
    assert top + "sitemap.xml" not in names
    # its static.js has no link to the zip and no
    # visit counter
    z = zipfile.ZipFile(out / bs.ZIP)
    inner = z.read(top + "static.js").decode("utf-8")
    assert "NXGIR_STATIC = true" in inner
    assert "NXGIR_BUILD" in inner
    assert "NXGIR_DOWNLOAD" not in inner
    assert "NXGIR_COUNT" not in inner
    # no worker and no list in the zip
    assert "NXGIR_SW" not in inner
    assert not any(
        n.endswith(("sw.js", "offline.json")) for n in names
    )


def test_no_zip_by_default(built):
    # the zip is kept for later, not built now
    out = built
    assert not (out / bs.ZIP).exists()
    assert not (out / "download.json").exists()
    js = (out / "static.js").read_text("utf-8")
    assert "NXGIR_DOWNLOAD" not in js
    # the saved copy and the install stay
    assert 'NXGIR_SW = "sw.js"' in js
    assert (out / "offline.json").is_file()


def test_service_worker(built):
    out = built
    js = (out / "static.js").read_text("utf-8")
    build = re.search(r'NXGIR_BUILD = "(\w+)"', js).group(1)
    assert 'NXGIR_SW = "sw.js"' in js
    # the worker names this build, so a new build is
    # a new cache
    sw = (out / "sw.js").read_text("utf-8")
    assert f'const BUILD = "{build}";' in sw
    assert 'BUILD = "dev"' not in sw
    # a new build waits, warmed, until the page
    # asks for it (takeBuild() in js/offline.js,
    # from route() in app.js)
    assert 'type === "take"' in sw
    assert "await warm(cache)" in sw
    js = (out / "js" / "offline.js").read_text("utf-8")
    assert '{ type: "take" }' in js
    app = (out / "app.js").read_text("utf-8")
    assert "takeBuild(" in app
    # the list of what "Save for offline" keeps
    info = json.loads(
        (out / "offline.json").read_text("utf-8")
    )
    assert info["build"] == build
    paths = [p for p, _ in info["files"]]
    assert "app.js" in paths
    assert "data/book/grabar/john.txt.json" in paths
    assert "data/stats.json" in paths
    assert not any(
        p.startswith(("read/", "blog/", "comics/", "sw.js"))
        or p.endswith((".zip", ".xml"))
        for p in paths
    )
    for p, n in info["files"]:
        assert (out / p).stat().st_size == n
    # the app can be installed
    assert (out / "manifest.webmanifest").is_file()
    manifest = json.loads(
        (out / "manifest.webmanifest").read_text("utf-8")
    )
    for icon in manifest["icons"]:
        assert (out / icon["src"]).is_file()
    html = (out / "index.html").read_text("utf-8")
    assert 'rel="manifest"' in html


def test_all_names():
    # an author in each language, for a search by the
    # English or Russian name
    names = {"a": {"hy": "Ա", "en": "A", "ru": "Б"}}
    assert bs.all_names(names, "a") == "Ա · A · Б"
    assert bs.all_names(names, "a", "Ա") == "Ա · A · Б"
    assert bs.all_names(names, "x", "Ք") == "Ք"


def ld_of(html):
    """The structured data of a page, as parsed."""
    m = re.search(
        r'<script type="application/ld\+json">'
        r"(.*?)</script>",
        html,
        re.S,
    )
    return json.loads(m.group(1))["@graph"]


def test_social_tags(built):
    # every page tells sites what it is: og: and
    # twitter: lines, its locale, structured data
    out = built
    page = out / "hy/read/grabar/john.txt/index.html"
    html = page.read_text("utf-8")
    assert 'name="twitter:card"' in html
    assert 'property="og:site_name"' in html
    assert 'property="og:locale" content="hy_AM"' in html
    assert 'content="en_US"' in html
    assert 'property="og:type" content="article"' in html
    title = "Ի սկզբանէ էր Բանն, ած։"
    head = f"{title} · Գրաբար"
    assert f'name="twitter:title" content="{head}"' in html
    node = ld_of(html)[0]
    assert node["@type"] == "CreativeWork"
    assert node["name"] == title
    assert node["inLanguage"] == "xcl"
    assert node["isPartOf"] == {"@id": bs.SITE_ID}
    # the top page of a language is the site
    for lang in bs.LANGS:
        home = out / lang / "index.html"
        graph = ld_of(home.read_text("utf-8"))
        kinds = [n["@type"] for n in graph]
        assert kinds == ["WebPage", "WebSite"]
        assert graph[1]["inLanguage"] == lang
    root = ld_of((out / "index.html").read_text("utf-8"))
    assert root[0]["@id"] == bs.SITE_ID
    assert "ld+json" not in (
        (out / "404.html").read_text("utf-8")
    )


def test_ld_script_escapes():
    text = bs.ld_script([{"name": "</script><b>"}])
    assert text.count("</script>") == 1
    assert "\\u003c/script>" in text
    got = json.loads(
        text.split(">", 1)[1].rsplit("<", 1)[0]
    )
    assert got["@graph"][0]["name"] == "</script><b>"


def test_nodes():
    names = {"a": {"hy": "Ա", "en": "A", "ru": "А"}}
    assert bs.person_node(names, "a") == {
        "@type": "Person",
        "name": "Ա",
        "alternateName": ["A", "А"],
    }
    # nothing known: no alternate names
    assert "alternateName" not in bs.person_node(
        {}, "b", "Բ"
    )
    trail = bs.crumb_node([("Blog", "en/blog")], "en")
    items = trail["itemListElement"]
    assert [i["position"] for i in items] == [1, 2]
    assert items[1]["item"] == bs.SITE + "/en/blog/"


def test_post_image():
    blocks = [
        ("p", "text"),
        ("video", "id", "A video", "still.webp"),
        ("img", "pic.jpg", "A pic"),
    ]
    assert bs.post_image(blocks) == (
        "img/still.webp",
        "A video",
    )
    assert bs.post_image(blocks[2:]) == (
        "img/pic.jpg",
        "A pic",
    )
    assert bs.post_image([("img", "a.svg", "x")]) is None
    assert bs.post_image([("p", "text")]) is None


def test_post_ld():
    for lang in bs.LANGS:
        ld = bs.post_ld(lang)
        who = ld["author"]
        assert who["name"] == bs.AUTHOR[lang]
        # the other names and the initials
        assert len(who["alternateName"]) == 3
        assert who["alternateName"][-1] == "S.O."
        assert who["url"] == bs.route_url(f"{lang}/about")
        assert who["sameAs"] == bs.AUTHOR_LINKS
        assert ld["publisher"]["name"] == "nxGir"


def test_post_byline():
    html = bs.post_byline("2026-11-10", "en")
    assert '<time datetime="2026-11-10">' in html
    assert 'rel="author" href="/en/about/"' in html
    assert ">Sergey Ohanyan</a>" in html
    assert "Սերգեյ Օհանյան" in bs.post_byline("", "hy")


WHO = {
    "@type": "Person",
    "name": "Ա Բ",
    "alternateName": ["A B", "А Б"],
}


def test_part_head():
    lines = [
        "Գիրք · 6/18",
        "ԳԼՈՒԽ [Ա] ***",
        "Գլուխ ԽԳ. Բանն էր։",
    ]
    title, desc = bs.part_head(
        "grabar/a/b/06.txt", lines, WHO
    )
    assert title == "Գիրք · 6/18 · Ա Բ · Գրաբար"
    assert desc == (
        "Գրաբար · Grabar. Ա Բ (A B, А Б), «Գիրք», "
        "մաս 6/18. Բանն էր։"
    )
    # a translation says so; no author, no title part
    title, desc = bs.part_head(
        "ashkharhabar/a/b/06.txt", lines[:1] + lines[2:]
    )
    assert title == "Գիրք · 6/18 · Աշխարհաբար"
    assert desc.startswith(
        "Աշխարհաբար թարգմանություն · Mod"
    )
    assert "A B" not in desc
    # a title that has the author already
    lines = ["Ա Բ, Գիրք · 1/2", "Տ"]
    title, _ = bs.part_head("grabar/a/b/1.txt", lines, WHO)
    assert title == "Ա Բ, Գիրք · 1/2 · Գրաբար"
    # a title with no number
    title, desc = bs.part_head(
        "grabar/b/1.txt", ["Գիրք", "Տ"]
    )
    assert title == "Գիրք · Գրաբար"
    assert "մաս" not in desc


def test_part_author():
    ids = {"a": "Ա", "bible": "Աստվածաշունչ"}
    assert bs.part_author("grabar/a/b/01.txt", ids) == "a"
    assert bs.part_author("grabar/z/b/01.txt", ids) == ""
    # a work with no one author, a single file
    path = "grabar/bible/new-testament/1-x.txt"
    assert bs.part_author(path, ids) == ""
    assert bs.part_author("grabar/a/1.txt", ids) == ""


def test_part_page_head(built):
    out = built
    page = out / "hy/read/grabar/john.txt/index.html"
    html = page.read_text("utf-8")
    title = "Ի սկզբանէ էր Բանն, ած։"
    assert f"<title>{title} · Գրաբար · Նախագիր" in html
    assert "<h1>" + title + "</h1>" in html


def git(root, *args, date="2026-01-02T12:00:00"):
    env = {
        "GIT_AUTHOR_DATE": date,
        "GIT_COMMITTER_DATE": date,
        "GIT_AUTHOR_NAME": "t",
        "GIT_AUTHOR_EMAIL": "t@t",
        "GIT_COMMITTER_NAME": "t",
        "GIT_COMMITTER_EMAIL": "t@t",
        "PATH": "/usr/bin:/bin:/usr/local/bin",
    }
    subprocess.run(
        ["git", "-C", str(root), *args],
        check=True,
        capture_output=True,
        env=env,
    )


def test_git_dates(tmp_path):
    # the day of the last commit that changed a file
    assert bs.git_dates(tmp_path) == {}
    git(tmp_path, "init", "-q")
    (tmp_path / "a.txt").write_text("1")
    (tmp_path / "b.txt").write_text("1")
    git(tmp_path, "add", ".")
    git(tmp_path, "commit", "-qm", "one")
    (tmp_path / "a.txt").write_text("2")
    git(
        tmp_path,
        "commit",
        "-qam",
        "two",
        date="2026-03-04T12:00:00",
    )
    got = bs.git_dates(tmp_path)
    assert got == {
        "a.txt": "2026-03-04",
        "b.txt": "2026-01-02",
    }


def test_git_dates_not_in_a_shallow_clone(tmp_path):
    src = tmp_path / "src"
    src.mkdir()
    git(src, "init", "-q")
    for i in (1, 2):
        (src / "a.txt").write_text(str(i))
        git(src, "add", ".")
        git(src, "commit", "-qm", str(i))
    clone = tmp_path / "clone"
    subprocess.run(
        [
            "git",
            "clone",
            "-q",
            "--depth",
            "1",
            f"file://{src}",
            str(clone),
        ],
        check=True,
        capture_output=True,
    )
    # every file would have the one commit's day
    assert bs.git_dates(clone) == {}


def test_lastmods(tmp_path):
    links = [
        ("hy/b/grabar/a/b", "B"),
        ("hy/library/a", "A"),
        ("hy/library", "Library"),
        ("en/blog", "Blog"),
    ]
    parts = {
        "grabar/a/b/01.txt": "2026-02-01",
        "ashkharhabar/a/b/01.txt": "2026-05-01",
        "grabar/a/c/01.txt": "2026-09-09",
        "grabar/x/b/01.txt": "2026-12-12",
    }
    dates = {"authors/a.hy.md": "2026-06-01"}
    got = bs.lastmods(links, parts, dates)
    assert got == {
        "hy/b/grabar/a/b": "2026-05-01",
        "hy/library/a": "2026-09-09",
    }


def test_sitemap_has_hreflang():
    u = bs.SITE + "/en/blog/x/"
    bs.ALTS.clear()
    bs.ALTS[u] = [
        ("en", u),
        ("hy", bs.SITE + "/hy/blog/x/"),
    ]
    xml = bs.sitemap(
        [(u, "2026-01-01"), (bs.SITE + "/en/about/", "")]
    )
    assert "xmlns:xhtml=" in xml
    assert (
        f"<loc>{u}</loc><lastmod>2026-01-01</lastmod>"
        in xml
    )
    assert (
        '<xhtml:link rel="alternate" hreflang="hy"'
        f' href="{bs.SITE}/hy/blog/x/"/>'
    ) in xml
    # a page with no other language: no links
    row = xml.split("<url>")[2]
    assert "xhtml:link" not in row
    bs.ALTS.clear()


def test_part_ld_translations():
    have = {
        "grabar/a/b/01.txt",
        "ashkharhabar/a/b/01.txt",
        "grabar/a/b/02.txt",
    }
    orig = bs.part_ld("grabar/a/b/01.txt", None, None, have)
    assert orig["workTranslation"]["url"] == (
        bs.route_url("hy/read/ashkharhabar/a/b/01.txt")
    )
    tr = bs.part_ld(
        "ashkharhabar/a/b/01.txt", None, None, have
    )
    assert tr["translationOfWork"]["url"] == (
        bs.route_url("hy/read/grabar/a/b/01.txt")
    )
    # no translation of this part
    alone = bs.part_ld(
        "grabar/a/b/02.txt", None, None, have
    )
    assert "workTranslation" not in alone


def test_volume_title_and_desc():
    who = [{"id": "a", "name": "Ա Բ"}]
    # two books of one name, and a book and its
    # translation, have titles of their own
    assert bs.volume_title("Պատմութիւն", who, "grabar") == (
        "Պատմութիւն · Ա Բ · Գրաբար"
    )
    assert bs.volume_title(
        "Պատմութիւն", who, "ashkharhabar"
    ) == ("Պատմութիւն · Ա Բ · Աշխարհաբար")
    # an author the title names is not said twice
    assert bs.volume_title(
        "Ա Բ, Տարեգիրք", who, "grabar"
    ) == ("Ա Բ, Տարեգիրք · Գրաբար")
    desc = bs.volume_desc(
        "Պատմութիւն", "Ա Բ · A B", "grabar"
    )
    assert desc == "Գրաբար · Grabar. Պատմութիւն: Ա Բ · A B"


def test_author_desc():
    got = bs.author_desc("Ա", ["Բանն էր։"], ["Գիրք"])
    assert got == "Ա: Բանն էր։"
    # no card: the books
    got = bs.author_desc("Ա", [], list("12345"))
    assert got == "Ա: Գրաբար · Grabar: 1, 2, 3, 4"


def test_place_desc():
    assert bs.place_desc("Բջնի", ["Բանն էր։"]) == (
        "Բջնի: Բանն էր։"
    )
    assert bs.place_desc("Բջնի", []) == "Բջնի"


def test_app_copy(tmp_path, built):
    # the web folder of the Android app: what the
    # zip holds, as files
    out = built
    app = tmp_path / "www"
    (app / "old").mkdir(parents=True)
    bs.app_copy(out, app)
    assert not (app / "old").exists()
    for n in ("index.html", "app.js"):
        assert (app / n).is_file()
    assert (
        app / "data/book/grabar/john.txt.json"
    ).is_file()
    for n in ("sw.js", "offline.json", "sitemap.xml"):
        assert not (app / n).exists()
    for x in bs.LANGS:
        assert not (app / x).exists()
    # edge to edge in the app only
    page = (app / "index.html").read_text("utf-8")
    assert "viewport-fit=cover" in page
    site = (out / "index.html").read_text("utf-8")
    assert "viewport-fit=cover" not in site
    js = (app / "static.js").read_text("utf-8")
    assert "NXGIR_STATIC = true" in js
    assert "NXGIR_BUILD" in js
    for x in ("NXGIR_COUNT", "NXGIR_SW"):
        assert x not in js


def test_app_scripts_in_the_build(built):
    # static.js first, each script with its ?v=,
    # and the worker keeps every one
    names = bs.web.app_scripts(built)
    html = (built / "index.html").read_text("utf-8")
    first = html.index(f'src="{names[0]}?v=')
    assert html.index('src="static.js?v=') < first
    for n in names:
        assert f'src="{n}?v=' in html, n
    sw = (built / "sw.js").read_text("utf-8")
    lazy = bs.web.lazy_scripts(built)
    want = json.dumps(names + lazy)
    want = "const SCRIPTS = " + want + ";"
    assert want in sw
    # those loaded later: their versions in static.js
    js = (built / "static.js").read_text("utf-8")
    v = json.loads(
        re.search(r"NXGIR_V = (\{.*\});", js).group(1)
    )
    assert v == {
        n: bs.version(built / n)
        for n in bs.web.lazy_scripts(built)
    }
    assert "js/search.js" in v


def test_pages_covers(tmp_path):
    # with --covers static.js names the folder of the
    # baked covers (bakeCover() in js/covers.js)
    on = tmp_path / "on"
    on.mkdir()
    bs.pages(on, covers=True)
    js = (on / "static.js").read_text("utf-8")
    assert 'NXGIR_COVERS = "covers/"' in js
    off = tmp_path / "off"
    off.mkdir()
    bs.pages(off)
    js = (off / "static.js").read_text("utf-8")
    assert "NXGIR_COVERS" not in js


def test_library_preloads(built):
    # the Library's pages ask for its data with
    # themselves, at the address json() asks for
    build = bs.build_of(built)
    for path in ("hy/library", "hy/library/john"):
        page = built / path / "index.html"
        if not page.exists():
            continue
        html = page.read_text("utf-8")
        for name in bs.LIBRARY_DATA:
            assert (
                '<link rel="preload" as="fetch"'
                f' crossorigin href="data/{name}.json'
                f'?b={build}">'
            ) in html, (path, name)
    about = (
        built / "hy" / "about" / "index.html"
    ).read_text("utf-8")
    assert 'as="fetch"' not in about


def bake_line(theme, bid, data=b"RIFF"):
    import base64

    return json.dumps(
        {
            "theme": theme,
            "id": bid,
            "webp": base64.b64encode(data).decode(),
        }
    )


def test_bake_write(tmp_path):
    # each cover in its theme's folder, by its id
    lines = [
        bake_line("light", "a/1-x", b"one"),
        bake_line("dark", "a/1-x", b"two!"),
        "",
    ]
    assert bs.BAKE.write(tmp_path, lines) == (2, 7)
    c = tmp_path / "covers"
    assert (c / "light/a/1-x.webp").read_bytes() == b"one"
    assert (c / "dark/a/1-x.webp").read_bytes() == b"two!"
    # nothing outside the folder, no other theme
    for bad in (
        bake_line("light", "../x"),
        bake_line("light", "/x"),
        bake_line("sepia", "a/1-x"),
    ):
        with pytest.raises(ValueError):
            bs.BAKE.write(tmp_path, [bad])


def has_playwright():
    if not shutil.which("node"):
        return False
    r = subprocess.run(
        ["node", "-e", "require('playwright')"],
        capture_output=True,
        cwd=ROOT / "scripts",
    )
    return r.returncode == 0


def test_bake_covers(tmp_path):
    # the covers drawn by the site's own code in a
    # browser, light and dark, as WebP; a book of
    # the Library (LIBRARY.tsv names it)
    if not has_playwright():
        pytest.skip("no node with Playwright")
    name = "grabar/smbat-sparapet/1-datastanagirk/01.txt"
    path = ROOT / "books" / name
    out = tmp_path / "site"
    bs.build(out, [(name, 1, path)], covers=True)
    lib = json.loads(
        (out / "data" / "library.json").read_text("utf-8")
    )
    ids = [
        b["id"] for a in lib["authors"] for b in a["books"]
    ]
    assert ids
    for theme in bs.BAKE.THEMES:
        for bid in ids:
            f = out / "covers" / theme / f"{bid}.webp"
            data = f.read_bytes()
            assert (
                data[:4] == b"RIFF"
                and data[8:12] == b"WEBP"
            )
    offline = (out / "offline.json").read_text("utf-8")
    assert f"covers/light/{ids[0]}.webp" in offline
