"""Search across the library: nxgir_search.py."""

import json
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import nxgir_search as srch  # noqa: E402
from nxgir_reader import WORD_RE  # noqa: E402


def test_loose_folds_the_two_spellings():
    assert srch.loose("թագաւոր") == "թագավոր"
    assert srch.loose("Թագավո՛ր") == "թագավոր"
    assert srch.loose("եւ") == "եվ"
    assert srch.loose("և") == "եվ"
    # ու stays
    assert srch.loose("ժողովուրդ") == "ժողովուրդ"
    assert srch.loose("իւր") == srch.loose("յուր")
    assert srch.loose("Եղիշէ") == "եղիշե"
    assert srch.loose("օր") == "որ"
    assert srch.loose("յորժամ") == "հորժամ"
    assert srch.loose("հույս") == srch.loose("յոյս")
    # յ inside a word stays
    assert srch.loose("Հայոց") == "հայոց"


def test_searched():
    assert srch.searched("grabar/a/b/01.txt")
    assert srch.searched("ashkharhabar/a/b.txt")
    assert not srch.searched("grabar/bible/x.txt")
    assert not srch.searched("ashkharhabar/bible/x.txt")
    assert not srch.searched("data/test/a.txt")
    assert not srch.searched("grabar/a.txt")


def lines_of(entry):
    """{(part, line)} of an entry, deltas undone."""
    out = set()
    for rows in entry.values():
        for p, *ns in rows:
            n = 0
            for i, d in enumerate(ns):
                n = d if i == 0 else n + d
                out.add((p, n))
    return out


def test_index_and_entry():
    idx = srch.build(
        [
            (
                "grabar/x/b/01.txt",
                "Բ · 1/2\nթագաւոր եւ թագաւոր\n\n"
                "Թագաւոր մեծ\n",
            ),
            ("grabar/bible/a.txt", "թագաւոր"),
            ("ashkharhabar/x/b/01.txt", "\nթագավոր\n"),
        ]
    )
    assert idx.parts == [
        "grabar/x/b/01.txt",
        "ashkharhabar/x/b/01.txt",
    ]
    e = idx.entry("թագավոր")
    # each spelling, its lines 1-based, the second
    # as the step from the first
    assert e == {
        "թագավոր": [[1, 2]],
        "թագաւոր": [[0, 2, 2]],
    }
    assert lines_of(e) == {(0, 2), (0, 4), (1, 2)}
    assert idx.entry("ոչինչ") is None


def test_common_words(monkeypatch):
    monkeypatch.setattr(srch, "COMMON", 2)
    idx = srch.build(
        [("grabar/x/b.txt", "եւ\nեւ\nեւ\nայլ")]
    )
    assert idx.entry("եվ") == {"*": 3}
    assert idx.entry("այլ") == {"այլ": [[0, 4]]}


def test_chunk():
    text = "\n".join(str(i) for i in range(1, 251))
    assert srch.chunk(text, 0)[0] == "1"
    assert len(srch.chunk(text, 0)) == srch.CHUNK
    assert srch.chunk(text, 2) == [
        str(i) for i in range(201, 251)
    ]


def test_parts_in_library_order():
    idx = srch.build(
        [
            ("grabar/zed/b/01.txt", "Բուն · 1/2\nա"),
            ("grabar/zed/b/02.txt", "Բուն · 2/2\nա"),
            ("grabar/abc/one.txt", "Մէկ\nա"),
            ("ashkharhabar/zed/b/01.txt", "Բուն · 1/2"),
        ]
    )
    first = {
        "grabar/zed/b/01.txt": "Բուն · 1/2",
        "grabar/zed/b/02.txt": "Բուն · 2/2",
        "grabar/abc/one.txt": "Մէկ",
        "ashkharhabar/zed/b/01.txt": "Բուն · 1/2",
    }
    names = {"zed": "Զեդ", "zed/b": "Գիրքը"}
    got = srch.parts(idx, first, names)
    # zed is in LIBRARY.tsv: first; abc after it
    assert got["authors"] == [
        ["zed", "Զեդ"],
        ["abc", "abc"],
    ]
    assert got["books"] == [
        ["zed/b", "Գիրքը", 0],
        ["abc/one.txt", "Մէկ", 1],
    ]
    # a translation is in the book of its original
    assert got["parts"] == [
        ["grabar/zed/b/01.txt", 0, 1],
        ["grabar/zed/b/02.txt", 0, 2],
        ["grabar/abc/one.txt", 1, 1],
        ["ashkharhabar/zed/b/01.txt", 0, 1],
    ]
    # a book's co-authors (LIBRARY.tsv), so that their
    # names find it
    names["ann"] = "Աննա"
    got = srch.parts(idx, first, names, {"zed/b": ["ann"]})
    assert got["with"] == {"0": [["ann", "Աննա"]]}


def js_function(js, name):
    start = js.index(f"function {name}(")
    return js[start : js.index("\n}\n", start) + 3]


@pytest.mark.skipif(
    not shutil.which("node"), reason="needs Node.js"
)
def test_loose_matches_app_js():
    js = (ROOT / "web/app.js").read_text("utf-8")
    words = set()
    for p in (ROOT / "books" / "grabar").rglob("*.txt"):
        words.update(WORD_RE.findall(p.read_text("utf-8")))
        if len(words) > 60000:
            break
    words = sorted(words) + [
        "իւր",
        "Յորժամ",
        "ւ",
        "ոււ",
        "Եօթն",
        "եաւ",
    ]
    src = (
        js_function(js, "wordKey")
        + js_function(js, "loose")
        + "const ws = JSON.parse(require('fs')"
        ".readFileSync(0, 'utf8'));\n"
        "console.log(JSON.stringify(ws.map(loose)))"
    )
    got = subprocess.run(
        ["node", "-e", src],
        input=json.dumps(words),
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    want = [srch.loose(w) for w in words]
    bad = [
        (w, a, b)
        for w, a, b in zip(words, json.loads(got), want)
        if a != b
    ]
    assert bad == []


@pytest.mark.skipif(
    not shutil.which("node"), reason="needs Node.js"
)
def test_name_hits_in_app_js():
    """The search finds authors and books by name:
    each word starts a word of the name, in either
    spelling, and an author by its English or
    Russian name too."""
    js = (ROOT / "web/app.js").read_text("utf-8")
    parts = {
        "authors": [
            ["mkhitar-gosh", "Մխիթար Գոշ"],
            ["yeghishe", "Եղիշէ"],
        ],
        "books": [
            [
                "mkhitar-gosh/1-a",
                "Դատաստանագիրք, Ա խմբ.",
                0,
            ],
            ["yeghishe/1-v", "Վասն Վարդանայ", 1],
        ],
        # a co-author, with no folder, of book 1
        "with": {"1": [["zenob-glak", "Զենոբ Գլակ"]]},
    }
    names = {
        "zenob-glak": {"en": "Zenob Glak"},
        "mkhitar-gosh": {
            "en": "Mkhitar Gosh",
            "ru": "Мхитар Гош",
        },
        "yeghishe": {"en": "Yeghishe", "ru": "Егише"},
    }
    queries = [
        "Գոշ",
        "եղիշե",
        "gosh",
        "Гош",
        "դատաստանագիրք ա",
        "վարդանա",
        "իշխան",
        "glak",
        "Գլակ",
        "taron",
    ]
    titles = {
        "yeghishe/1-v": {
            "hy": "Վարդանանց",
            "en": "History of Taron",
        }
    }
    src = (
        js_function(js, "wordKey")
        + js_function(js, "loose")
        + js_function(js, "nameFits")
        + js_function(js, "nameHits")
        + "const [qs, parts, names, titles] ="
        " JSON.parse(require('fs')"
        ".readFileSync(0, 'utf8'));\n"
        "console.log(JSON.stringify(qs.map((q) => {"
        " const r = nameHits(q, parts, names, titles);"
        " return [r.authors.map((a) => [a.id,"
        " a.also || null]), r.books.map((b) =>"
        " b.also ? [b.key, b.also] : b.key)];"
        " })))"
    )
    got = subprocess.run(
        ["node", "-e", src],
        input=json.dumps([queries, parts, names, titles]),
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    assert json.loads(got) == [
        [[["mkhitar-gosh", None]], []],
        [[["yeghishe", None]], []],
        [[["mkhitar-gosh", "Mkhitar Gosh"]], []],
        [[["mkhitar-gosh", "Мхитар Гош"]], []],
        [[], ["mkhitar-gosh/1-a"]],
        [[], ["yeghishe/1-v"]],
        [[], []],
        # a co-author is an author in the list too
        [[["zenob-glak", "Zenob Glak"]], ["yeghishe/1-v"]],
        [[["zenob-glak", None]], ["yeghishe/1-v"]],
        # a book by its card's title in English
        [[], [["yeghishe/1-v", "History of Taron"]]],
    ]


# -- the API of nxgir web --


@pytest.fixture
def app(tmp_path):
    import nxgir_web as web

    books = tmp_path / "books"
    files = []
    for name, text in [
        (
            "grabar/smbat/b/01.txt",
            "Տարեգիրք · 1/2\nԵւ նստաւ թագաւոր\n",
        ),
        (
            "grabar/smbat/b/02.txt",
            "Տարեգիրք · 2/2\nթագաւորն Հայոց\nթագաւոր\n",
        ),
        ("grabar/bible/x.txt", "թագաւոր\n"),
        (
            "ashkharhabar/smbat/b/01.txt",
            "Տարեգիրք · 1/2\nԵվ նստեց թագավոր\n",
        ),
    ]:
        p = books / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_text(text, encoding="utf-8")
        files.append((name, len(text), p))
    lib = tmp_path / "LIBRARY.tsv"
    lib.write_text("smbat\tՍմբատ\nsmbat/b\tՏարեգիրք\n")
    return web.App(files, tmp_path / "s.json", library=lib)


def test_api_search(app):
    import nxgir_web as web

    got = web.get(app, "/api/search", {"w": ["Թագավոր"]})
    assert got["key"] == "թագավոր"
    assert got["entry"] == {
        "թագավոր": [[2, 2]],
        "թագաւոր": [[0, 2], [1, 3]],
    }
    none = web.get(app, "/api/search", {"w": ["չկայ"]})
    assert none["entry"] is None
    with pytest.raises(web.ApiError):
        web.get(app, "/api/search", {"w": [" "]})


def test_api_search_parts(app):
    import nxgir_web as web

    got = web.get(app, "/api/search-parts", {})
    assert got == {
        "parts": [
            ["grabar/smbat/b/01.txt", 0, 1],
            ["grabar/smbat/b/02.txt", 0, 2],
            ["ashkharhabar/smbat/b/01.txt", 0, 1],
        ],
        "books": [["smbat/b", "Տարեգիրք", 0]],
        "authors": [["smbat", "Սմբատ"]],
        "with": {},
    }


def test_api_lines(app):
    import nxgir_web as web

    got = web.get(
        app,
        "/api/lines",
        {"name": ["grabar/smbat/b/02.txt"], "k": ["0"]},
    )
    assert got["lines"][1] == "թագաւորն Հայոց"
    with pytest.raises(web.ApiError):
        web.get(app, "/api/lines", {"name": ["no.txt"]})
    with pytest.raises(web.ApiError):
        web.get(
            app,
            "/api/lines",
            {"name": ["grabar/smbat/b/02.txt"], "k": ["x"]},
        )


def test_lemmas_group_the_forms_of_a_word():
    pairs = [
        ("յուսով", "յոյս"),
        ("յոյսն", "յոյս"),
        ("յուսալ", "յուսալ"),
    ]
    keys = [
        srch.loose(w)
        for w in ("յոյս", "յուսով", "յուսալ", "հոյսն")
    ]
    got = srch.lemmas(keys, pairs)
    assert got == [
        sorted(
            srch.loose(w)
            for w in ("յոյս", "յուսով", "հոյսն")
        )
    ]


def test_stripped_takes_off_article_and_preposition():
    got = set(srch.stripped("զթագավորն"))
    assert "թագավոր" in got
    assert "թագավորն" in got
    assert set(srch.stripped("հերկինս")) >= {"երկին"}
    # a short rest after հ is left alone
    assert "ամառ" not in set(srch.stripped("համառ"))


def test_lemmas_join_a_word_with_an_article():
    pairs = [("թագաւորի", "թագաւոր")]
    keys = [
        srch.loose(w)
        for w in (
            "թագաւոր",
            "թագաւորի",
            "թագաւորն",
            "զթագաւոր",
            "հարց",
        )
    ]
    got = srch.lemmas(keys, pairs)
    assert len(got) == 1
    assert srch.loose("թագաւորն") in got[0]
    assert srch.loose("զթագաւոր") in got[0]
    assert srch.loose("հարց") not in got[0]


# -- fuzzy shards, and the ranking in app.js --


def test_fuzz_bucket_is_the_same_in_js():
    assert 0 <= srch.fuzz_bucket("աս") < srch.FUZZ
    assert srch.fuzz_bucket("աս") == srch.fuzz_bucket("աս")


def fuzz_index():
    return srch.build(
        [
            (
                "grabar/x/b/01.txt",
                "Բ · 1/1\nպատերազմ պատերազմ\n"
                "պատերազմ ծով\nաստղ\n",
            )
        ]
    )


def test_fuzzy_shards_hold_keys_by_two_letters():
    idx = fuzz_index()
    got = {}
    for n in range(srch.FUZZ):
        got.update(idx.fuzzy("p", n))
    # keys under FUZZ_MIN letters (ծով) are left out
    assert got["պա"] == [["պատերազմ", 2]]
    assert got["աս"] == [["աստղ", 1]]
    assert "ծո" not in got
    ends = {}
    for n in range(srch.FUZZ):
        ends.update(idx.fuzzy("s", n))
    assert ends["զմ"] == [["պատերազմ", 2]]
    # a group is only in its own file
    n = srch.fuzz_bucket("պա")
    assert "պա" in idx.fuzzy("p", n)
    assert "պա" not in idx.fuzzy("p", (n + 1) % srch.FUZZ)


def test_api_search_fuzzy(app):
    import nxgir_web as web

    n = srch.fuzz_bucket("թա")
    got = web.get(
        app,
        "/api/search-fuzzy",
        {"k": ["p"], "n": [str(n)]},
    )
    assert got["թա"][0][0] == "թագավոր"
    with pytest.raises(web.ApiError):
        web.get(app, "/api/search-fuzzy", {"k": ["x"]})
    with pytest.raises(web.ApiError):
        web.get(
            app,
            "/api/search-fuzzy",
            {"k": ["p"], "n": [str(srch.FUZZ)]},
        )


def run_js(names, code, data):
    """Run functions of app.js in Node on data."""
    js = (ROOT / "web/app.js").read_text("utf-8")
    src = (
        "const SEARCH_WORD = /\\p{L}+(?:[՛՜՞՟'’]"
        "\\p{L}*)*/gu;\n"
        + "".join(js_function(js, n) for n in names)
        + "const d = JSON.parse(require('fs')"
        ".readFileSync(0, 'utf8'));\n" + code
    )
    got = subprocess.run(
        ["node", "-e", src],
        input=json.dumps(data),
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    return json.loads(got)


NODE = pytest.mark.skipif(
    not shutil.which("node"), reason="needs Node.js"
)


@NODE
def test_near1_one_edit():
    pairs = [
        ["պատերազմ", "պատրազմ"],  # left out
        ["պատերազմ", "պատերազմմ"],  # added
        ["պատերազմ", "պատերազմ"],  # same
        ["պատերազմ", "պատերազմն"],
        ["պատերազմ", "պատրեազմ"],  # two swapped
        ["պատերազմ", "պատարազմ"],  # changed
        ["պատերազմ", "պատրազ"],  # two edits
        ["աստղ", "աղստ"],  # two swapped, too far
    ]
    got = run_js(
        ["near1"],
        "console.log(JSON.stringify(d.map(([a, b]) =>"
        " near1(a, b))))",
        pairs,
    )
    assert got == [
        True,
        True,
        False,
        True,
        True,
        True,
        False,
        False,
    ]


@NODE
def test_parse_query_and_mode():
    qs = [
        "արքայ Հայոց",
        '"արքայ Հայոց" պատերազմ',
        "արքայ",
        "ա բ գ դ ե ը է թ ժ ի",
        "Արքայ արքայ",
        "„արքայ Հայոց“ եւ",
        "«արքայ Հայոց»",
        '"արքայ Հայոց',
        '"արքայ"',
    ]
    got = run_js(
        ["wordKey", "loose", "parseQuery", "searchMode"],
        "console.log(JSON.stringify(d.map((q) =>"
        " [parseQuery(q).words.length,"
        " parseQuery(q).phrase, searchMode(q, 'similar'),"
        " searchMode(q, 'all')])))",
        qs,
    )
    phrase = ["արքայ", "Հայոց"]
    assert got == [
        [2, None, "similar", "all"],
        [3, phrase, "phrase", "phrase"],
        [1, None, "all", "all"],
        # ten words are a similar search too (ե and է
        # are one word)
        [9, None, "similar", "all"],
        # a word once, however it is written
        [1, None, "all", "all"],
        [3, phrase, "phrase", "phrase"],
        [2, phrase, "phrase", "phrase"],
        # an open quote is no phrase
        [2, None, "similar", "all"],
        # one word in quotes is a word
        [1, None, "all", "all"],
    ]


@NODE
def test_need_of_words():
    got = run_js(
        ["needOf"],
        "console.log(JSON.stringify(d.map(needOf)))",
        [0, 1, 2, 3, 4, 5, 6, 10, 16],
    )
    # one of two, all but one of 3 or 4, then 3 in 5
    assert got == [1, 1, 1, 2, 3, 3, 4, 6, 10]


@NODE
def test_line_score_ranks_near_and_in_order():
    """All words together and in order beat all words
    far apart, which beat some of the words."""
    near = "Եւ արքայ Հայոց պատերազմ եղեւ"
    far = (
        "արքայ "
        + "բառ " * 30
        + "Հայոց "
        + "բառ " * 30
        + "պատերազմ"
    )
    swapped = "պատերազմ Հայոց արքայ"
    two = "արքայ Հայոց եղեւ"
    got = run_js(
        ["loose", "wordKey", "lineScore"],
        "const g = ['արքայ', 'հայոց', 'պատերազմ']"
        ".map((w) => new Set([loose(w)]));\n"
        "const wt = [3, 2, 4];\n"
        "console.log(JSON.stringify(d.map((t) =>"
        " lineScore(t, g, wt))))",
        [near, far, swapped, two, "ոչինչ"],
    )
    near, far, swapped, two, none = got
    assert near["m"] == 3 and near["inorder"]
    assert far["m"] == 3 and far["gap"] > 50
    assert swapped["m"] == 3 and not swapped["inorder"]
    assert two["m"] == 2 and two["gap"] == 0
    assert none["m"] == 0 and none["score"] == 0
    assert near["score"] > swapped["score"] > far["score"]
    assert near["score"] > two["score"]


@NODE
def test_has_phrase_needs_the_words_in_a_row():
    got = run_js(
        ["loose", "wordKey", "hasPhrase"],
        "const g = ['արքայ', 'հայոց']"
        ".map((w) => new Set([loose(w)]));\n"
        "console.log(JSON.stringify(d.map((t) =>"
        " hasPhrase(t, g))))",
        [
            "Տրդատ արքայ Հայոց մեծաց",
            "արքայ եւ Հայոց",
            "Հայոց արքայ",
            "արքայ",
        ],
    )
    assert got == [True, False, False, False]
