"""The Library's filters (libraryFilters() in
web/js/covers.js): which books each choice of kind,
language and state lets through."""

import json
import re

from conftest import node, web_js


def fn(js, name):
    m = re.search(
        r"^function " + name + r"\(.*?^}\n",
        js,
        re.M | re.S,
    )
    assert m, name
    return m.group(0)


def test_shelf_fits():
    js = web_js()
    src = (
        fn(js, "trKey")
        + fn(js, "shelfFits")
        + r"""
const both = { tr: {
  ashkharhabar: { done: 2, state: "machine" },
  english: { done: 1, state: "reviewed" } } };
const bible = { tr: {
  ashkharhabar: { done: 1, state: "" } } };
const keys = [trKey(both), trKey(bible), trKey({})];
const fits = (f) => keys.map((k, i) =>
  shelfFits(i === 2 ? "law" : "history", k,
    { kind: "", lang: "", state: "", ...f }));
console.log(JSON.stringify({ keys,
  any: fits({}),
  hy: fits({ lang: "ashkharhabar" }),
  en: fits({ lang: "english" }),
  none: fits({ lang: "none" }),
  none_state: fits({ lang: "none", state: "machine" }),
  machine: fits({ state: "machine" }),
  en_machine: fits({ lang: "english",
    state: "machine" }),
  en_reviewed: fits({ lang: "english",
    state: "reviewed" }),
  other: fits({ state: "other" }),
  kind: fits({ kind: "law" }),
  kind_none: fits({ kind: "law", lang: "none" }),
  kind_en: fits({ kind: "law", lang: "english" }) }));
"""
    )
    got = json.loads(node(src))
    assert got["keys"] == [
        "ashkharhabar:machine english:reviewed",
        "ashkharhabar:other",
        "",
    ]
    # books: both languages, the Bible's (not ours), none
    assert got["any"] == [True, True, True]
    assert got["hy"] == [True, True, False]
    assert got["en"] == [True, False, False]
    assert got["none"] == [False, False, True]
    # no translation has no state
    assert got["none_state"] == [False, False, False]
    # a state of any language
    assert got["machine"] == [True, False, False]
    # a state of the language chosen
    assert got["en_machine"] == [False, False, False]
    assert got["en_reviewed"] == [True, False, False]
    assert got["other"] == [False, True, False]
    # the kind and the translation together
    assert got["kind"] == [False, False, True]
    assert got["kind_none"] == [False, False, True]
    assert got["kind_en"] == [False, False, False]
