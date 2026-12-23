"""The saved and recent searches (web/app.js:
searchList() and the functions before it), run in
Node with a localStorage made up here."""

import json
import re

from conftest import node, web_js

WORLD = r"""
const store = new Map();
const localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
};
const t = (k, x) => x === undefined ? k
  : k + " " + x;
const synced = [];
const changed = (k) => synced.push(k);
let now = 0;
Date.now = () => ++now;
"""


def defs(js, kind, *names):
    out = []
    for name in names:
        pat = (
            r"^const " + name + r" = .*?;\n"
            if kind == "const"
            else r"^function " + name + r"\(.*?^}\n"
        )
        m = re.search(pat, js, re.M | re.S)
        assert m, name
        out.append(m.group(0))
    return "".join(out)


def run(steps):
    js = web_js()
    src = (
        WORLD
        + defs(
            js,
            "const",
            "SEARCH_IN",
            "SAVED_SEARCHES",
            "RECENT_SEARCHES",
            "RECENT_MAX",
            "SAVED_MAX",
        )
        + defs(
            js,
            "function",
            "searchInName",
            "searchHref",
            "searchesKept",
            "keepSearches",
            "searchFirst",
            "sameWords",
            "sameHref",
            "rememberSearch",
            "searchSaved",
            "toggleSavedSearch",
            "forgetSearch",
            "renameSearch",
            "searchAbout",
            "searchFits",
        )
        + "const R = () => searchesKept(RECENT_SEARCHES)"
        ".map((x) => x.href);\n"
        + "const S = () => searchesKept(SAVED_SEARCHES);\n"
        + steps
    )
    return json.loads(node(src))


def test_recent_one_for_the_same_words():
    got = run(
        "rememberSearch('թագաւոր',"
        " searchHref('թագաւոր'));\n"
        "rememberSearch('այր', searchHref('այր'));\n"
        "rememberSearch('Թագաւոր',"
        " searchHref('Թագաւոր', 'all'));\n"
        "for (let i = 0; i < 20; i++) {\n"
        "  rememberSearch('w' + i,"
        " searchHref('w' + i));\n"
        "}\n"
        "const all = R();\n"
        "console.log(JSON.stringify({ all, synced }));"
    )
    assert len(got["all"]) == 8
    assert got["all"][0] == "/search?q=w19"
    # the recent ones stay in this browser
    assert got["synced"] == []
    got = run(
        "rememberSearch('թագաւոր',"
        " searchHref('թագաւոր'));\n"
        "rememberSearch('այր', searchHref('այր'));\n"
        "rememberSearch('Թագաւոր',"
        " searchHref('Թագաւոր', 'all'));\n"
        "console.log(JSON.stringify(R()));"
    )
    # the same words once, with the last filters
    assert got == [
        "/search?q=%D4%B9%D5%A1%D5%A3%D5%A1%D6%82"
        "%D5%B8%D6%80&in=all",
        "/search?q=%D5%A1%D5%B5%D6%80",
    ]


def test_saved_by_address_and_synced():
    got = run(
        "const a = searchHref('այր');\n"
        "const b = searchHref('այր', 'all', null,"
        " false);\n"
        "const on = [toggleSavedSearch('այր', a),"
        " toggleSavedSearch('այր', b)];\n"
        "renameSearch(b, 'Men, all texts');\n"
        "const named = S()[0].name;\n"
        "renameSearch(b, '');\n"
        "const unnamed = 'name' in S()[0];\n"
        "const off = toggleSavedSearch('այր', a);\n"
        "console.log(JSON.stringify({ on, named,"
        " unnamed, off, isA: searchSaved(a),"
        " isB: searchSaved(b), n: S().length,"
        " synced: [...new Set(synced)] }));"
    )
    assert got == {
        "on": [True, True],
        "named": "Men, all texts",
        "unnamed": False,
        "off": False,
        "isA": False,
        "isB": True,
        "n": 1,
        "synced": ["nxgir-searches"],
    }


def test_forget_and_bad_data():
    got = run(
        "rememberSearch('a', '/search?q=a');\n"
        "rememberSearch('b', '/search?q=b');\n"
        "forgetSearch(RECENT_SEARCHES, '/search?q=a');\n"
        "const left = R();\n"
        "store.set(SAVED_SEARCHES, '{bad');\n"
        "const bad = S();\n"
        "store.set(SAVED_SEARCHES,"
        " JSON.stringify([null, { q: 1 },"
        " { q: 'x', href: '/search?q=x' }]));\n"
        "console.log(JSON.stringify({ left, bad,"
        " kept: S().length }));"
    )
    assert got == {
        "left": ["/search?q=b"],
        "bad": [],
        "kept": 1,
    }


def test_filters_in_words_and_find():
    got = run(
        "const x = { q: 'Թագաւոր այր',"
        " name: 'Kings' };\n"
        "console.log(JSON.stringify(["
        "searchAbout(searchHref('a')),"
        "searchAbout(searchHref('a', 'all', null,"
        " false, 'all', true, 'այր')),"
        "searchFits(x, ''),"
        "searchFits(x, 'թագ'),"
        "searchFits(x, 'kings այր'),"
        "searchFits(x, 'կին')]));"
    )
    assert got == [
        "shelf.grabar",
        "s.all · s.mall · s.noforms · s.spell այր · s.deep",
        True,
        True,
        True,
        False,
    ]
