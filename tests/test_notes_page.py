"""The page /notes (web/js/notes.js): what its find
box finds and the .txt file of all notes, run in
Node."""

import json
import re

from conftest import node, web_js


def functions(*names):
    js = web_js()
    out = []
    for name in names:
        m = re.search(
            r"^function " + name + r"\(.*?^}\n",
            js,
            re.M | re.S,
        )
        assert m, name
        out.append(m.group(0))
    return "".join(out)


BOOK = {
    "name": "grabar/a.txt",
    "title": "Պատմութիւն",
    "notes": [
        {
            "line": 7,
            "date": "2026-12-06",
            "quote": "Ի ժամանակս",
            "text": "Compare with the Greek",
        }
    ],
    "marks": [{"line": 3, "text": "Եւ էր այր"}],
}


def run(src):
    head = (
        'const NAME = "nxGir";\n'
        "const t = (k, n) => n === undefined ? k"
        ' : k + " " + n;\n'
        + functions("notesMatch", "notesText")
        + f"const b = {json.dumps(BOOK)};\n"
    )
    return json.loads(node(head + src))


def test_find():
    got = run(
        "const n = b.notes[0], m = b.marks[0];\n"
        "console.log(JSON.stringify(["
        "notesMatch(n, b, ''),"
        "notesMatch(n, b, 'greek compare'),"
        "notesMatch(n, b, 'ժամանակս'),"
        "notesMatch(n, b, 'Պատմութիւն'),"
        "notesMatch(n, b, 'latin'),"
        "notesMatch(m, b, 'այր'),"
        "notesMatch(m, b, 'undefined')]));"
    )
    assert got == [
        True,
        True,
        True,
        True,
        False,
        True,
        False,
    ]


def test_text_file():
    got = run(
        "console.log(JSON.stringify(notesText([b])));"
    )
    lines = got.split("\n")
    assert lines[0].startswith("nxGir · nav.notes · ")
    assert "## Պատմութիւն" in lines
    assert "r.line 7 · 2026-12-06" in lines
    assert "«Ի ժամանակս»" in lines
    assert "Compare with the Greek" in lines
    assert "☆ r.line 3 · Եւ էր այր" in lines


def test_text_file_has_saved_searches():
    got = run(
        "const searchAbout = (href) => 'in ' + href;\n"
        "const s = [{ q: 'այր', href: '/search?q=x' },"
        " { q: 'թագ', href: '/search?q=y',"
        " name: 'Kings' }];\n"
        "console.log(JSON.stringify(notesText([b], s,"
        " 'https://nxgir.am')));"
    )
    lines = got.split("\n")
    at = lines.index("## nt.searches")
    assert lines[at + 2 :] == [
        "այր · in /search?q=x",
        "https://nxgir.am/search?q=x",
        "",
        "Kings · թագ · in /search?q=y",
        "https://nxgir.am/search?q=y",
        "",
    ]


def test_my_reading_tabs_have_pages():
    """Every tab of My reading (HUBS in
    js/home.js) is a page route() opens; notes,
    bookmarks and searches each a page of its own,
    the old /notes?tab= sent on to them."""
    js = web_js()
    m = re.search(
        r'\[\["/me", "hub\.me"\](.*?)\]\],', js, re.S
    )
    assert m
    tabs = re.findall(r'"/(\w+)"', m.group(0))
    assert tabs == [
        "me",
        "recent",
        "notes",
        "bookmarks",
        "searches",
    ]
    for tab in ["me", "recent"]:
        assert f'hash === "{tab}"' in js
    assert (
        '["notes", "bookmarks", "searches"]\n'
        "      .includes(hash)" in js
    )
    assert 'marks: "/bookmarks",' in js
    assert 'searches: "/searches" }[tab]' in js
    for key in ["notes", "marks", "searches"]:
        assert f"  {key}: [" in js
    assert "nt-tabs" not in js
    assert "nxgir-notes-tab" not in js
