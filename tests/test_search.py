"""Search across the library: nxgir_search.py."""

import json
import re
import shutil
import subprocess
import sys
import threading
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))

import nxgir_search as srch  # noqa: E402
from conftest import few  # noqa: E402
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
    if js[:start].endswith("async "):
        start -= len("async ")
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
    assert not bad, few(bad)


@pytest.mark.skipif(
    not shutil.which("node"), reason="needs Node.js"
)
def test_modern_keys_in_app_js():
    """A word is found in the modern cases too: the
    key with a modern ending, and from a key with one
    its stem with the others."""
    js = (ROOT / "web/app.js").read_text("utf-8")
    start = js.index("const MODERN_ENDINGS")
    stop = js.index("const STEM_MIN")
    consts = js[start : js.index("\n", stop) + 1]
    keys = [
        "ոսրոյենեում",
        "ոսրոյենություն",
        "ուռհա",
        "ուռհայի",
        "ուռհայում",
        "քաղաք",
        "քաղաքի",
        "քաղաքներից",
        "քաղաքական",
        "մարկիոն",
        "մարկիոնը",
    ]
    queries = [
        "ոսրոյենե",
        "ուռհայում",
        "քաղաք",
        "մարկիոն",
        "քաղաքական",
        "ուռ",
    ]
    src = (
        consts
        + js_function(js, "modernKeys")
        + "const [qs, keys] = JSON.parse(require('fs')"
        ".readFileSync(0, 'utf8'));\n"
        "console.log(JSON.stringify(qs.map((q) =>"
        " modernKeys(q, keys))))"
    )
    got = subprocess.run(
        ["node", "-e", src],
        input=json.dumps([queries, keys]),
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    assert json.loads(got) == [
        ["ոսրոյենեում"],
        ["ուռհա", "ուռհայի"],
        ["քաղաքի", "քաղաքներից"],
        # a name ending in ն keeps its own forms
        ["մարկիոնը"],
        # no ending: another word is not a form
        [],
        # too short a stem
        [],
    ]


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


# -- the real search of app.js, on a small library --

# one Grabar part; line numbers are the ids "0:n"
LIB = [
    "եւ արքայ Հայոց պատերազմ եղեւ ընդ Պարսից",
    "արքայ եւ ի պատերազմ ընդ Հայոց",
    "եւ արքայ նստաւ ի քաղաքին",
    "պատերազմ եւ ի Վասակայ եւ եւ",
    "Հայոց արքայ",
    "զօրավարն Վասակ կոչէր եւ",
    "եւ եւ եւ եւ",
    "արքայ "
    + "բառ " * 30
    + "Հայոց "
    + "բառ " * 30
    + "պատերազմ",
    "Պատերազմ Հայոց արքայ",
    "ծառայ ծառայք ծառայից",
    "զայնու ժամանակաւ ապստամբեաց յարքայէն Հայոց ի"
    " ծառայից մեծ իշխանն",
    "եւ ծառայք",
    "եւ ծառայք եւ",
    "եւ ծառայք",
]


@pytest.fixture
def lib_url(tmp_path, monkeypatch):
    import nxgir_web as web

    # եւ is in more lines than this: too common
    monkeypatch.setattr(srch, "COMMON", 6)
    p = tmp_path / "books/grabar/smbat/b/01.txt"
    p.parent.mkdir(parents=True)
    text = "Տարեգիրք\n" + "\n".join(LIB) + "\n"
    p.write_text(text, encoding="utf-8")
    lib = tmp_path / "LIBRARY.tsv"
    lib.write_text("smbat\tՍմբատ\nsmbat/b\tՏարեգիրք\n")
    name = "grabar/smbat/b/01.txt"
    app = web.App(
        [(name, len(text), p)],
        tmp_path / "s.json",
        library=lib,
    )
    srv = web.server(app, port=0, web_dir=tmp_path)
    t = threading.Thread(target=srv.serve_forever)
    t.start()
    yield f"http://127.0.0.1:{srv.server_address[1]}"
    srv.shutdown()
    srv.server_close()


def find_lines(
    url,
    queries,
    mode="similar",
    forms=True,
    deep=False,
    consts=None,
):
    """app.js's findLines() for each query, against the
    server at url: the ids of its lines, in order, and
    the rest of what it found."""
    js = (ROOT / "web/app.js").read_text("utf-8")
    a = js.index("const SEARCH_WORD")
    b = js.index("let searchParts = null;")
    names = [
        "wordKey",
        "loose",
        "searchEntry",
        "lemmaMap",
        "formsEntry",
        "partsOf",
        "lineText",
        "linesOf",
        "fuzzyGroup",
        "fuzzyKeys",
        "modernKeys",
        "modernForms",
        "near1",
        "fuzzBucket",
        "wordHits",
        "byId",
        "lineScore",
        "hasPhrase",
        "textsOf",
        "similarLines",
        "parseQuery",
        "searchMode",
        "needOf",
        "findLines",
    ]
    head = js[a:b]
    # smaller limits, to try them on a small library
    for k, v in (consts or {}).items():
        head, n = re.subn(
            rf"const {k} = \d+;", f"const {k} = {v};", head
        )
        assert n == 1, k
    src = (
        head + "let searchParts = null;\n"
        "let searchLemmas = null;\n"
        + "const base = process.argv[1];\n"
        "async function api(path) {\n"
        "  const r = await fetch(base + '/api/' + path);\n"
        "  return r.json();\n}\n"
        + "".join(js_function(js, n) for n in names)
        + "(async () => {\n"
        "const [qs, mode, forms, deep] =\n"
        "  JSON.parse(require('fs')\n"
        "    .readFileSync(0, 'utf8'));\n"
        "const out = [];\n"
        "for (const q of qs) {\n"
        "  const f =\n"
        "    await findLines(q, forms, mode, deep);\n"
        "  out.push({ lines: f.lines, kind: f.kind,\n"
        "    cut: f.cut, first: f.first, read: f.read,\n"
        "    missing: f.missing,\n"
        "    near: f.near,\n"
        "    ranked: (f.ranked || []).map((x) =>\n"
        "      [x.id, x.m, x.of]) });\n"
        "}\n"
        "console.log(JSON.stringify(out));\n"
        "})();\n"
    )
    got = subprocess.run(
        ["node", "-e", src, url],
        input=json.dumps([queries, mode, forms, deep]),
        capture_output=True,
        text=True,
        check=True,
    ).stdout
    return json.loads(got)


def ids(*lines):
    return [f"0:{n}" for n in lines]


# Line numbers: the title is line 1, so LIB[i] is line
# i + 2.


@NODE
def test_similar_ranks_adjacent_in_order_first(lib_url):
    (r,) = find_lines(lib_url, ["արքայ Հայոց պատերազմ"])
    assert r["kind"] == "similar"
    got = r["lines"]
    # in a row and in order, then in a row reversed,
    # then near, then far apart
    assert got[:2] == ids(2, 10)
    assert got.index("0:3") < got.index("0:9")
    # the lines with all three words
    full = {x[0] for x in r["ranked"] if x[1] == x[2]}
    assert full == set(ids(2, 3, 9, 10))
    # two of three, near each other, are results too
    assert "0:6" in got
    # one word of three is not
    assert "0:4" not in got and "0:5" not in got


@NODE
def test_similar_slip_in_a_word(lib_url):
    (r,) = find_lines(lib_url, ["արքայ Հայոց պատրազմ"])
    assert r["lines"][0] == "0:2"
    assert r["near"] == [["պատրազմ", ["պատերազմ"]]]
    assert r["missing"] == []


@NODE
def test_word_found_nowhere_is_named(lib_url):
    (r,) = find_lines(lib_url, ["արքայ qqqqqqq"])
    assert r["missing"] == ["qqqqqqq"]
    # the other word is searched alone
    assert "0:2" in r["lines"]


@NODE
def test_common_word_counts_in_the_ranking(lib_url):
    """եւ is too common to pick lines, but եւ արքայ in a
    row comes before արքայ եւ."""
    (r,) = find_lines(lib_url, ["եւ արքայ"])
    got = r["lines"]
    assert got.index("0:2") < got.index("0:3")
    assert got.index("0:4") < got.index("0:3")
    # the tag counts the words that pick lines
    assert all(x[2] == 1 for x in r["ranked"])


@NODE
def test_long_line_with_a_word_changed(lib_url):
    """Ten words, one wrong: the line is still first."""
    q = (
        "զայնու ժամանակաւ ապստամբեցաւ յարքայէն Հայոց ի"
        " ծառայից մեծ իշխանն գայլ"
    )
    (r,) = find_lines(lib_url, [q])
    assert r["kind"] == "similar"
    assert r["lines"][0] == "0:12"
    # more words than SIM_MAX: the first ones
    many = " ".join(f"ա{'բ' * i}" for i in range(1, 25))
    (r,) = find_lines(lib_url, [many])
    assert r["first"] == 16


@NODE
def test_phrase_and_all_words_are_exact(lib_url):
    (ph,) = find_lines(lib_url, ['"արքայ Հայոց"'])
    assert ph["kind"] == "phrase"
    assert ph["lines"] == ids(2)
    (ph,) = find_lines(lib_url, ["„Հայոց արքայ“"])
    assert ph["lines"] == ids(6, 10)
    (al,) = find_lines(
        lib_url, ["արքայ Հայոց պատերազմ"], mode="all"
    )
    assert al["kind"] == "all"
    assert al["lines"] == ids(2, 3, 9, 10)
    # one word typed in two spellings is one word
    (one,) = find_lines(lib_url, ["Արքայ արքայ"])
    assert one["kind"] == "all"


@NODE
def test_search_deeper_reads_more_lines(lib_url):
    """With few lines read the rest is cut; deeper reads
    them (the limits are made small to try it)."""
    small = {
        "RANK_MAX": 3,
        "RANK_DEEP": 50,
        "PHRASE_MAX": 1,
        "PHRASE_DEEP": 50,
    }
    q = ["արքայ Հայոց"]
    (a,) = find_lines(lib_url, q, consts=small)
    (b,) = find_lines(lib_url, q, deep=True, consts=small)
    assert a["read"] == 3 and len(a["lines"]) <= 3
    assert a["cut"] > 3
    assert b["read"] == 50 and b["cut"] == 0
    assert len(b["lines"]) > len(a["lines"])
    # what the first read had is in the deeper one
    assert set(a["lines"]) <= set(b["lines"])
    # a phrase: the lines checked
    q = ['"Հայոց արքայ"']
    (a,) = find_lines(lib_url, q, consts=small)
    (b,) = find_lines(lib_url, q, deep=True, consts=small)
    assert a["read"] == 1 and a["cut"] > 1
    assert b["lines"] == ids(6, 10) and b["cut"] == 0
