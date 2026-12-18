"""The second visit counter: stat() in
web/js/core.js, stats/<day> in firestore.rules,
the page /visits-firebase (web/js/visits-fb.js)
and web/zones.tsv (scripts/make-zones.py)."""

import glob
import importlib.util
import json
import os
import re
import shutil
import socket
import subprocess
import time
from pathlib import Path

import pytest
from conftest import node, web_js

ROOT = Path(__file__).resolve().parent.parent
RULES = ROOT / "firebase" / "firestore.rules"
JAR = os.path.expanduser(
    "~/.cache/firebase/emulators/"
    "cloud-firestore-emulator-*.jar"
)


def fn(js, name):
    m = re.search(
        r"^(async )?function " + name + r"\(.*?^}\n",
        js,
        re.M | re.S,
    )
    assert m, name
    return m.group(0)


def const(js, name):
    m = re.search(
        r"^const " + name + r" = .*?;\n", js, re.M | re.S
    )
    assert m, name
    return m.group(0)


def stat_src():
    js = web_js()
    return "".join(
        const(js, n)
        for n in ["FB_PROJECT", "STAT_DOCS", "YEREVAN"]
    ) + "".join(
        fn(js, n)
        for n in [
            "statDay",
            "statKey",
            "screenKind",
            "statFields",
            "statBody",
        ]
    )


def test_stat_body():
    src = (
        stat_src()
        + r"""
const env = { back: false, tz: "Asia/Yerevan",
  w: 400, ref: "google.com" };
console.log(JSON.stringify({
  page: statFields({ p: "/en/library" }, null),
  event: statFields({ p: "/read/x/50%", e: "true" },
    null),
  first: statFields({ p: "/hy/" }, env),
  back: statFields({ p: "/hy/" },
    { back: true, tz: "", w: 1500, ref: "" }),
  day: statDay(Date.UTC(2026, 11, 9, 21, 0)),
  body: statBody([["p", "/en/a b"]], "2026-12-09"),
  time: statBody([["t", "a/01.txt", 7]],
    "2026-12-09"),
}));
"""
    )
    got = json.loads(node(src))
    assert got["page"] == [["p", "/en/library"]]
    assert got["event"] == [["e", "/read/x/50%"]]
    assert got["first"] == [
        ["p", "/hy/"],
        ["v", "new"],
        ["c", "Asia/Yerevan"],
        ["s", "phone"],
        ["r", "google.com"],
    ]
    assert got["back"] == [
        ["p", "/hy/"],
        ["v", "back"],
        ["c", "?"],
        ["s", "desktop"],
    ]
    # 21:00 UTC is 01:00 the next day in Yerevan
    assert got["day"] == "2026-12-10"
    w = got["body"]["writes"][0]
    assert w["update"]["name"].endswith(
        "/documents/stats/2026-12-09"
    )
    k = w["update"]["fields"]["k"]["mapValue"]["fields"]
    assert k == {"p": {"stringValue": "%2Fen%2Fa%20b"}}
    assert w["updateMask"] == {"fieldPaths": ["k"]}
    assert w["updateTransforms"] == [
        {
            "fieldPath": "p.`%2Fen%2Fa%20b`",
            "increment": {"integerValue": "1"},
        }
    ]
    w = got["time"]["writes"][0]
    assert w["updateTransforms"] == [
        {
            "fieldPath": "t.`a%2F01.txt`",
            "increment": {"integerValue": "7"},
        }
    ]


def test_read_flush():
    # the minutes read sent: every READ_SEND, the
    # rest (a whole minute) when left
    js = web_js()
    src = (
        const(js, "READ_SEND")
        + "let unsent = { name: '', sec: 0 };\n"
        + "const sent = [];\n"
        + "const readStat = (p, m) => sent.push([p, m]);\n"
        + fn(js, "readFlush")
        + r"""
const out = {};
unsent = { name: "a", sec: 590 };
readFlush(false);
out.early = sent.length;
unsent.sec = 610;
readFlush(false);
out.ten = sent.slice();
out.left = unsent.sec;
unsent.sec = 130;
readFlush(true);
unsent.sec += 30;
readFlush(true);
out.all = sent.slice(1);
out.rest = unsent.sec;
console.log(JSON.stringify(out));
"""
    )
    got = json.loads(node(src))
    assert got["early"] == 0
    assert got["ten"] == [["a", 10]]
    assert got["left"] == 10
    # 130 s: 2 min sent, 10 s kept; +30: 40 s, kept
    assert got["all"] == [["a", 2]]
    assert got["rest"] == 40


def test_tts_heard():
    # the seconds of voice played, per part, sent
    # as the minutes read are, in the map a
    js = web_js()
    src = (
        const(js, "READ_SEND")
        + "let heard = { name: '', sec: 0 };\n"
        + "const sent = [];\n"
        + "const readStat = (p, m, k) =>"
        + " sent.push([p, m, k]);\n"
        + "const T = { name: 'a', ctx:"
        + " { currentTime: 0 } };\n"
        + fn(js, "ttsHeard")
        + fn(js, "ttsFlush")
        + r"""
const out = {};
const src = (len, t0) => ({ buffer:
  { duration: len }, t0 });
// a sentence of 8 s played whole, ended late
T.ctx.currentTime = 9;
ttsHeard(src(8, 0));
// one of 5 s stopped after 2 s
T.ctx.currentTime = 11;
ttsHeard(src(5, 9));
out.sec = heard.sec;
// 9 min 59 s: not yet; past 10 min: sent
heard.sec = 599;
ttsFlush(false);
out.early = sent.length;
T.ctx.currentTime = 20;
ttsHeard(src(4, 16));
out.ten = sent.slice();
// another part: the first's rest is sent
heard.sec = 70;
T.name = "b";
ttsHeard(src(3, 17));
out.other = sent.slice(1);
out.now = [heard.name, heard.sec];
// a stop before it began counts nothing
ttsHeard(src(3, 20));
out.none = heard.sec;
console.log(JSON.stringify(out));
"""
    )
    got = json.loads(node(src))
    assert got["sec"] == 10
    assert got["early"] == 0
    assert got["ten"] == [["a", 10, "a"]]
    assert got["other"] == [["a", 1, "a"]]
    assert got["now"] == ["b", 3]
    assert got["none"] == 3


def test_same_project_and_maps():
    js = web_js()
    m = re.search(r'projectId: "([^"]+)"', js)
    assert m and f'FB_PROJECT = "{m[1]}"' in js
    rules = RULES.read_text("utf-8")
    maps = re.search(
        r"const VF_MAPS = \[(.*?)\];", js, re.S
    ).group(1)
    maps = re.findall(r'"(\w)"', maps)
    assert maps == ["p", "e", "v", "c", "r", "s", "b"]
    part = rules.split("function stats(n, o)")[1]
    part = part.split("function one(")[0]
    for x in maps:
        assert f"one(n, o, '{x}')" in part
    part = rules.split("match /stats/{day}")[1]
    assert "allow get, list: if admin();" in part


def test_page_sums():
    js = web_js()
    src = (
        "const VF_MAPS = "
        '["p", "e", "v", "c", "r", "s", "b"];\n'
        + "".join(
            fn(js, n)
            for n in [
                "vfRead",
                "vfSum",
                "vfTotal",
                "vfTop",
                "vfFar",
                "vfUtc",
                "vfCountries",
            ]
        )
        + r"""
const n = (x) => ({ integerValue: String(x) });
const doc = { fields: {
  p: { mapValue: { fields: {
    "%2Fen%2Flibrary": n(3), "%2Fhy%2F": n(1) } } },
  e: { mapValue: { fields: {
    "%2Fread%2Fa%2F50%25": n(2),
    "%2Fread%2Fb%2F50%25": n(1),
    "%2Fread%2Fa%2F5min": n(4) } } },
  c: { mapValue: { fields: {
    "Asia%2FYerevan": n(5), "Europe%2FKiev": n(1),
    "Mars%2FBase": n(2), "Etc%2FUTC": n(3),
    "UTC": n(1) } } },
  k: { mapValue: { fields: {} } } } };
const a = vfRead(doc);
const sum = vfSum([a, vfRead(null), a]);
const tsv = "Asia/Yerevan\tAM\nEurope/Kiev\tUA\n";
console.log(JSON.stringify({ a, sum,
  top: vfTop(sum.p, 1),
  far: vfFar(sum.e),
  cc: vfCountries(sum.c, tsv) }));
"""
    )
    got = json.loads(node(src))
    assert got["a"]["p"] == {"/en/library": 3, "/hy/": 1}
    assert got["a"]["v"] == {}
    assert got["sum"]["p"] == {"/en/library": 6, "/hy/": 2}
    assert got["top"] == [["/en/library", 6]]
    assert got["far"] == {
        "%": {"50": 6},
        "min": {"5": 8},
        "books": {
            "%": {"50": {"a": 4, "b": 2}},
            "min": {"5": {"a": 8}},
        },
    }
    assert got["cc"] == [
        ["AM", 10],
        ["UTC", 8],
        ["", 4],
        ["UA", 2],
    ]


def test_read_time():
    # the time read, at least: a part at a mark
    # passed the ones before, though their events
    # were sent before the days counted
    js = web_js()
    src = (
        fn(js, "readTime")
        + fn(js, "readTimes")
        + r"""
console.log(JSON.stringify({
  // a reader each to 1, 5, 15 min; one at 1 min
  each: readTime({ 1: 4, 5: 3, 15: 2 }),
  // three at 30, two of them at 60, the early
  // marks of some sent before
  gap: readTime({ 1: 3, 5: 2, 15: 2, 30: 3,
    60: 2 }),
  none: readTime({}),
  parts: readTimes({ 1: { c: 1 },
    30: { a: 1, b: 1, c: 1 }, 60: { a: 1, b: 1 },
    5: { d: 1 } }),
}));
"""
    )
    got = json.loads(node(src))
    assert got["each"] == [4 + 3 * 4 + 2 * 10, 4]
    assert got["gap"] == [150, 3]
    assert got["none"] == [0, 0]
    # a, b: 60; c: 30; d: 5
    assert got["parts"] == [155, 4]


def test_book_times():
    # the time read a book: its parts' times added
    # up, each part's marks apart (readTime())
    js = web_js()
    src = (
        fn(js, "readTime")
        + fn(js, "bookTimes")
        + r"""
const of = (p) => p.startsWith("x/") ? "x"
  : p === "y" ? "y" : null;
console.log(JSON.stringify(bookTimes({
  1: { "x/1": 1, "x/2": 1, y: 2, z: 1 },
  5: { "x/1": 1, "x/2": 1, y: 1 },
  15: { "x/2": 1 } }, of)),
  JSON.stringify(bookTimes({}, of,
    { "x/1": 30, "x/3": 4, y: 50, w: 2 })));
"""
    )
    marks, exact = node(src).split()
    # x/1: 5; x/2: 15; y: 2 + 4; z: 1
    assert json.loads(marks) == [
        ["x", 20],
        ["y", 6],
        ["z", 1],
    ]
    # the minutes sent, added up by book
    assert json.loads(exact) == [
        ["y", 50],
        ["x", 34],
        ["w", 2],
    ]


def load_zones():
    spec = importlib.util.spec_from_file_location(
        "make_zones", ROOT / "scripts" / "make-zones.py"
    )
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def test_zones():
    mod = load_zones()
    z = mod.zones(
        "# c\nAM\t+4011+04430\tAsia/Yerevan\n"
        "UA\t+5026+03031\tEurope/Kyiv\tmost\n",
        "L Europe/Kyiv Europe/Kiev\nL Nowhere/X Y/Z\n",
    )
    assert z == {
        "Asia/Yerevan": "AM",
        "Europe/Kyiv": "UA",
        "Europe/Kiev": "UA",
    }
    # web/zones.tsv as the script makes it
    text = (ROOT / "web" / "zones.tsv").read_text("utf-8")
    assert text == mod.text()
    assert "Asia/Yerevan\tAM\n" in text


# -- the rules, in Firestore's emulator --


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


@pytest.fixture(scope="module")
def emulator(tmp_path_factory):
    """Firestore's emulator with firestore.rules:
    its address. Skipped when it is not here
    (npx firebase-tools setup:emulators:firestore
    downloads it)."""
    jars = sorted(glob.glob(JAR))
    if not jars or not shutil.which("java"):
        pytest.skip("no Firestore emulator")
    port = free_port()
    log = tmp_path_factory.mktemp("emu") / "log"
    with open(log, "w") as out:
        p = subprocess.Popen(
            [
                "java",
                "-jar",
                jars[-1],
                "--host",
                "127.0.0.1",
                "--port",
                str(port),
                "--rules",
                str(RULES),
            ],
            stdout=out,
            stderr=subprocess.STDOUT,
        )
    try:
        for _ in range(60):
            if "API endpoint" in log.read_text():
                break
            time.sleep(0.5)
        else:
            pytest.skip("the emulator did not start")
        yield f"http://127.0.0.1:{port}"
    finally:
        p.terminate()
        p.wait()


RULES_JS = r"""
const B = process.argv[1]
  + "/v1/" + STAT_DOCS;
const today = statDay(Date.now());
function body(fields, day = today, by = 1) {
  const b = statBody(fields, day);
  for (const x of b.writes[0].updateTransforms) {
    x.increment.integerValue = String(by);
  }
  return b;
}
async function commit(b) {
  const r = await fetch(B + ":commit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(b) });
  return r.status;
}
function jwt(uid) {
  const e = (o) => Buffer.from(JSON.stringify(o))
    .toString("base64url");
  return "Bearer " + e({ alg: "none" }) + "."
    + e({ sub: uid, user_id: uid, iat: 1,
      exp: 9e9, aud: FB_PROJECT,
      iss: "https://securetoken.google.com/"
        + FB_PROJECT }) + ".";
}
async function read(uid) {
  const r = await fetch(B + "/stats/" + today,
    uid ? { headers: { Authorization: jwt(uid) } }
      : {});
  return [r.status, r.ok ? (await r.json()).fields
    : null];
}
(async () => {
  const out = {};
  const lie = body([["p", "/a"]]);
  lie.writes[0].update.fields.k.mapValue.fields
    .p.stringValue = "zz";
  out.page = await commit(body([["p", "/en/x"]]));
  out.again = await commit(body([["p", "/en/x"]]));
  out.visit = await commit(body(statFields(
    { p: "/hy/" }, { back: false,
      tz: "Asia/Yerevan", w: 400,
      ref: "google.com" })));
  out.event = await commit(body([["e", "/read/a/50%"]]));
  out.by2 = await commit(body([["p", "/en/x"]],
    today, 2));
  out.two = await commit(body([["p", "/a"],
    ["p", "/b"]]));
  out.map = await commit(body([["x", "a"]]));
  out.old = await commit(body([["p", "/a"]],
    "2020-01-01"));
  out.lie = await commit(lie);
  const part = "grabar/a/01.txt";
  out.t10 = await commit(statBody([["t", part, 10]],
    today));
  out.t3 = await commit(statBody([["t", part, 3]],
    today));
  out.t11 = await commit(statBody([["t", part, 11]],
    today));
  out.tneg = await commit(statBody([["t", part, -1]],
    today));
  out.t2 = await commit(statBody([["t", part, 2],
    ["t", "b", 1]], today));
  // the minutes heard (read aloud): as t
  out.a5 = await commit(statBody([["a", part, 5]],
    today));
  out.a11 = await commit(statBody([["a", part, 11]],
    today));
  // a crawler, by its kind
  out.bot = await commit(body([["b", "google"]]));
  out.set = await commit({ writes: [{ update: {
    name: STAT_DOCS + "/stats/" + today,
    fields: { p: { mapValue: { fields: {} } } } } }] });
  out.anon = (await read(""))[0];
  out.other = (await read("someone"))[0];
  const [st, f] = await read(ADMIN);
  out.admin = st;
  out.p = f.p.mapValue.fields;
  out.t = f.t.mapValue.fields;
  out.a = f.a.mapValue.fields;
  console.log(JSON.stringify(out));
})();
"""


def test_rules(emulator):
    js = web_js()
    src = stat_src() + const(js, "ADMIN") + RULES_JS
    got = json.loads(node(src, None, emulator))
    ok = ["page", "again", "visit", "event", "admin", "bot"]
    for k in ok + ["t10", "t3", "a5"]:
        assert got[k] == 200, k
    bad = ["by2", "two", "map", "old", "lie", "set"]
    for k in bad + ["t11", "tneg", "t2", "a11"]:
        assert got[k] == 403, k
    # the minutes read: 10 and 3
    assert got["t"] == {
        "grabar%2Fa%2F01.txt": {"integerValue": "13"}
    }
    assert got["a"] == {
        "grabar%2Fa%2F01.txt": {"integerValue": "5"}
    }
    assert got["anon"] == got["other"] == 403
    assert got["p"] == {
        "%2Fen%2Fx": {"integerValue": "2"},
        "%2Fhy%2F": {"integerValue": "1"},
    }


def test_bot_kind():
    # crawlers by their user agent, counted apart
    js = web_js()
    src = (
        const(js, "BOTS")
        + fn(js, "botKind")
        + r"""
const chrome = "Mozilla/5.0 (Linux; Android 14)"
  + " AppleWebKit/537.36 (KHTML, like Gecko)"
  + " Chrome/131.0 Mobile Safari/537.36";
console.log(JSON.stringify([
  botKind(chrome, false),
  botKind("Mozilla/5.0 (Windows NT 10.0)"
    + " Firefox/133.0", undefined),
  botKind(chrome, true),
  botKind("Mozilla/5.0 (compatible;"
    + " Googlebot/2.1; +http://www.google.com/"
    + "bot.html)", false),
  botKind(chrome.replace("Chrome",
    "HeadlessChrome"), false),
  botKind("Mozilla/5.0 (compatible;"
    + " YandexBot/3.0)", false),
  botKind("TelegramBot (like TwitterBot)", false),
  botKind("Mozilla/5.0 AppleWebKit/537.36;"
    + " compatible; GPTBot/1.2", false),
  botKind("SomeCrawler/1.0", false),
  botKind("", false),
]));
"""
    )
    assert json.loads(node(src)) == [
        "",
        "",
        "headless",
        "google",
        "headless",
        "yandex",
        "preview",
        "ai",
        "other",
        "",
    ]


def test_bot_keys():
    js = web_js()
    ui = (ROOT / "web" / "i18n.js").read_text("utf-8")
    kinds = re.findall(
        r'^  \["(\w+)", "', const(js, "BOTS"), re.M
    )
    assert "google" in kinds and "other" in kinds
    keys = ["vf.bots", "vf.utc"]
    keys += ["vf.bot." + k for k in kinds]
    for key in keys:
        assert ui.count(f'"{key}":') == 3, key


def test_visit_counted_once_drawn_or_left():
    js = web_js()
    src = (
        "let sent = [];\n"
        "const document = { title: 'T', referrer: '' };\n"
        "function addEventListener() {}\n"
        "function beacon(q, first) {\n"
        "  sent.push([q.p, q.t || '', first]);\n"
        "}\n"
        + re.search(
            r"^let counted = .*?^const UNCOUNTED = .*?;\n",
            js,
            re.M | re.S,
        ).group(0)
        + fn(js, "visitStart")
        + fn(js, "visit")
        + fn(js, "visitSend")
        + r"""
visitStart("/en/a");
visit("/en/a");      // drawn: counted, with title
visit("/en/a");      // once only
visitStart("/en/a"); // the same page again: no
visit("/en/a");
visitStart("/en/b"); // left before drawn...
visitStart("/en/c"); // ...counted, no title
visit("/en/b");      // drawn too late: no
visitStart("/en/admin");
visit("/en/admin");  // the admin's: no
visitSend("");       // nothing waits
console.log(JSON.stringify(sent));
"""
    )
    got = json.loads(node(src))
    assert got == [
        ["/en/a", "T", True],
        ["/en/b", "", False],
        ["/en/c", "", False],
    ]


def test_tab_event():
    # a tab the reader picks is sent as an event;
    # one restored on opening the page is not
    js = web_js()
    src = (
        "let sent = [];\n"
        "function beacon(q, first) {\n"
        "  sent.push([q.p, q.e, !!first]);\n"
        "}\n"
        + fn(js, "tabEvent")
        + 'tabEvent("library", "starred");\n'
        "console.log(JSON.stringify(sent));\n"
    )
    got = json.loads(node(src))
    assert got == [["/library/tab/starred", "true", False]]
    pick = re.search(
        r"const pick = .*?\n  };\n", js, re.S
    ).group(0)
    keep = pick.index("if (!keep) return;")
    assert keep < pick.index("tabEvent(")


# -- the reader's settings: reader_settings/<day> --


def view_src():
    js = web_js()
    return (
        "".join(
            const(js, n)
            for n in [
                "SIZES",
                "SIZE",
                "UI_SIZES",
                "UI_SIZE",
                "LINES",
                "FONTS",
                "DIM",
                "PAPERS",
                "VIEW_MAPS",
                "VIEW_COLL",
            ]
        )
        + fn(js, "screenKind")
        + fn(js, "viewFields")
        + fn(js, "viewBody")
    )


def test_view_fields():
    src = (
        view_src()
        + r"""
const v = { size: SIZE, ui: UI_SIZE, center: false,
  line: 0, dim: 100, font: 0, paper: 0,
  parallel: true, sentences: false, full: false,
  stacked: false, paged: null, hideBars: false };
const o = { w: 400, theme: "system", lang: "hy",
  side: "" };
const dims = [40, 59, 60, 99, 100].map((d) =>
  viewFields({ ...v, dim: d }, o)
    .find((x) => x[0] === "di")[1]);
console.log(JSON.stringify({
  plain: viewFields(v, o),
  other: viewFields({ ...v, size: 0, font: 2,
    paged: false, center: true },
  { ...o, w: 1500, side: "rail" }),
  dims, maps: VIEW_MAPS }));
"""
    )
    got = json.loads(node(src))
    plain = dict(got["plain"])
    assert plain == {
        "s": "phone",
        "th": "system",
        "la": "hy",
        "sz": "1.15",
        "ui": "100",
        "ln": "1.75",
        "fo": "grqi",
        "pa": "plain",
        "di": "100",
        "ce": "off",
        "pl": "on",
        "se": "off",
        "fu": "off",
        "st": "off",
        "pg": "on",
        "hb": "off",
    }
    other = dict(got["other"])
    assert other["sz"] == "0.7"
    assert other["fo"] == "noto"
    assert other["pg"] == "off"
    assert other["ce"] == "on"
    assert other["s"] == "desktop"
    assert other["sd"] == "rail"
    assert got["dims"] == ["40", "40", "60", "80", "100"]
    # each map once, all of VIEW_MAPS
    names = [m for m, _ in got["other"]]
    assert names == got["maps"]


def test_view_maps():
    js = web_js()
    maps = re.findall(r'"(\w+)"', const(js, "VIEW_MAPS"))
    rules = RULES.read_text("utf-8")
    part = rules.split("function view(n, o)")[1]
    part = part.split("function key(")[0]
    listed = re.search(r"let maps = \[(.*?)\];", part, re.S)
    assert re.findall(r"'(\w+)'", listed[1]) == maps
    # each map checked, once
    checked = re.findall(
        r"key\(a, b, n\.k, '(\w+)'\)", part
    )
    assert checked == maps
    part = rules.split("match /reader_settings/{day}")[1]
    part = part.split("match /")[0]
    assert "allow get, list: if admin();" in part
    # the old views/: read only
    part = rules.split("match /views/{id}")[1]
    part = part.split("match /")[0]
    assert "allow get, list: if admin();" in part
    assert "create" not in part and "update" not in part
    # a name for each, in each language
    ui = (ROOT / "web" / "i18n.js").read_text("utf-8")
    for x in maps:
        assert ui.count(f'"vf.set.{x}":') == 3, x


def test_settings_card():
    """The card's defaults are what a reader who
    changed nothing sends; its three parts show
    each setting once; the values in order."""
    js = web_js()
    src = (
        view_src()
        + "".join(
            const(js, n)
            for n in [
                "VF_DEFAULT",
                "VF_ORDER",
                "VF_WHO",
                "VF_TEXT",
                "VF_SWITCH",
            ]
        )
        + "".join(
            fn(js, n)
            for n in [
                "vfTotal",
                "vfTop",
                "share",
                "vfOrdered",
                "vfChanged",
            ]
        )
        + r"""
const v = { size: SIZE, ui: UI_SIZE, center: false,
  line: 0, dim: 100, font: 0, paper: 0,
  parallel: true, sentences: false, full: false,
  stacked: false, paged: null, hideBars: false };
const plain = Object.fromEntries(viewFields(v,
  { w: 400, theme: "system", lang: "hy", side: "" }));
console.log(JSON.stringify({
  plain, def: VF_DEFAULT, maps: VIEW_MAPS,
  parts: [...VF_WHO, ...VF_TEXT, ...VF_SWITCH],
  sz: vfOrdered("sz", { "2": 1, "1.15": 5, "9": 2 }),
  fo: vfOrdered("fo", { noto: 1, grqi: 5 }),
  changed: [vfChanged("sz", { "1.15": 3, "1": 1 }),
    vfChanged("fo", { noto: 2 })] }));
"""
    )
    got = json.loads(node(src))
    for m, d in got["def"].items():
        assert got["plain"][m] == d, m
    assert sorted(got["parts"]) == sorted(got["maps"])
    assert len(set(got["parts"])) == len(got["parts"])
    sz = got["sz"]
    assert [x[0] for x in sz][:9] == [
        "0.7",
        "0.8",
        "0.9",
        "1",
        "1.15",
        "1.3",
        "1.5",
        "1.75",
        "2",
    ]
    assert sz[4] == ["1.15", 5] and sz[9] == ["9", 2]
    assert got["fo"] == [["grqi", 5], ["noto", 1]]
    assert got["changed"] == ["25%", "100%"]


VIEWS_JS = r"""
const B = process.argv[1] + "/v1/" + STAT_DOCS;
const today = statDay(Date.now());
async function commit(b) {
  const r = await fetch(B + ":commit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(b) });
  return r.status;
}
const v = { size: SIZE, ui: UI_SIZE, center: false,
  line: 0, dim: 100, font: 0, paper: 0,
  parallel: true, sentences: false, full: false,
  stacked: false, paged: null, hideBars: false };
const all = viewFields(v, { w: 1500,
  theme: "dark", lang: "en", side: "open" });
// b with the raise of its first key changed
function bent(b, f) {
  const w = b.writes[0];
  w.updateTransforms = f(w.updateTransforms);
  return b;
}
(async () => {
  const out = {};
  out.all = await commit(viewBody(all, today));
  out.again = await commit(viewBody(all, today));
  out.one = await commit(viewBody([["fo", "x"]],
    today));
  // each font the reader offers
  out.fonts = [];
  for (const f of FONTS) {
    out.fonts.push(await commit(viewBody(
      [["fo", f]], today)));
  }
  // a map not known; two in a map; a key of
  // another map; by two; a key not named in k;
  // an old day
  out.map = await commit(viewBody([["xx", "a"]],
    today));
  out.two = await commit(viewBody([["fo", "a"],
    ["fo", "b"]], today));
  const b = viewBody([["fo", "a"]], today);
  b.writes[0].update.fields.k.mapValue.fields
    .fo.stringValue = "th_a";
  b.writes[0].updateTransforms[0].fieldPath =
    "n.`th_a`";
  out.other = await commit(b);
  out.by2 = await commit(bent(viewBody(
    [["fo", "a"]], today), (t) => [{ ...t[0],
    increment: { integerValue: "2" } }]));
  out.extra = await commit(bent(viewBody(
    [["fo", "a"]], today), (t) => [...t,
    { ...t[0], fieldPath: "n.`th_z`" }]));
  out.old = await commit(viewBody([["fo", "a"]],
    "2020-01-01"));
  const r = await fetch(B + "/" + VIEW_COLL + "/"
    + today);
  out.read = r.status;
  const o = await fetch(B + "/views/" + today
    + "-fo");
  out.views = o.status;
  console.log(JSON.stringify(out));
})();
"""


def test_view_rules(emulator):
    src = view_src() + stat_src() + VIEWS_JS
    got = json.loads(node(src, None, emulator))
    assert got["all"] == got["again"] == 200
    assert got["one"] == 200
    assert got["fonts"] == [200] * len(got["fonts"])
    fonts = re.findall(r'"(\w+)"', const(web_js(), "FONTS"))
    assert len(got["fonts"]) == len(fonts)
    for k in [
        "map",
        "two",
        "other",
        "by2",
        "extra",
        "old",
        "read",
        "views",
    ]:
        assert got[k] == 403, k


# -- messages (sendMessage() in web/js/core.js) --


def msg_src():
    js = web_js()
    return (
        stat_src()
        + const(js, "ADMIN")
        + const(js, "MSG_MAX")
        + const(js, "MSG_KINDS")
        + fn(js, "msgBody")
    )


def test_message_body():
    src = (
        msg_src()
        + r"""
const long = "x".repeat(6000);
console.log(JSON.stringify([
  msgBody({ text: " hi ", page: "", kind: "msg",
    lang: "en", name: "x" }, "a1", "u1"),
  msgBody({ text: long, kind: "spam" }, "a2", "u1"),
  msgBody({ text: "a book", kind: "wish",
    email: " a@b.c " }, "a3", ""),
  msgBody({ text: "x", email: "a@b.c" }, "a4",
    "u1"),
]));
"""
    )
    a, b, c, d = json.loads(node(src))
    w = a["writes"][0]
    assert w["update"]["name"].endswith(
        "/documents/messages/a1"
    )
    # trimmed; an empty field or one not known
    # left out; the sender's uid
    assert w["update"]["fields"] == {
        "kind": {"stringValue": "msg"},
        "uid": {"stringValue": "u1"},
        "text": {"stringValue": "hi"},
        "lang": {"stringValue": "en"},
    }
    assert w["currentDocument"] == {"exists": False}
    assert w["updateTransforms"] == [
        {
            "fieldPath": "t",
            "setToServerValue": "REQUEST_TIME",
        }
    ]
    f = b["writes"][0]["update"]["fields"]
    # a kind not known is a message; cut to fit
    assert f["kind"] == {"stringValue": "msg"}
    assert len(f["text"]["stringValue"]) == 5000
    # a guest's wish: no uid, the e-mail given
    assert c["writes"][0]["update"]["fields"] == {
        "kind": {"stringValue": "wish"},
        "text": {"stringValue": "a book"},
        "email": {"stringValue": "a@b.c"},
    }
    # an e-mail with a wish only
    f = d["writes"][0]["update"]["fields"]
    assert "email" not in f


MSG_JS = r"""
const B = process.argv[1] + "/v1/" + STAT_DOCS;
function jwt(uid) {
  const e = (o) => Buffer.from(JSON.stringify(o))
    .toString("base64url");
  return "Bearer " + e({ alg: "none" }) + "."
    + e({ sub: uid, user_id: uid, iat: 1,
      exp: 9e9, aud: FB_PROJECT,
      iss: "https://securetoken.google.com/"
        + FB_PROJECT }) + ".";
}
async function commit(b, uid = "ann") {
  const r = await fetch(B + ":commit", {
    method: "POST",
    headers: { "Content-Type": "application/json",
      ...(uid ? { Authorization: jwt(uid) } : {}) },
    body: JSON.stringify(b) });
  return r.status;
}
async function get(path, uid, method = "GET") {
  const r = await fetch(B + "/" + path, { method,
    headers: uid ? { Authorization: jwt(uid) }
      : {} });
  return r.status;
}
const m = { text: "hello", page: "/en/read/a",
  lang: "en", kind: "error" };
const body = (id, uid = "ann") => msgBody(m, id, uid);
(async () => {
  const out = {};
  out.ok = await commit(body("m1"));
  out.msg = await commit(msgBody({ ...m,
    kind: "msg" }, "m2", "ann"));
  // not signed in; as another reader
  out.guest = await commit(body("m8"), "");
  out.as = await commit(body("m9", "bob"));
  // the same id again: not over another
  out.again = await commit(body("m1"));
  out.empty = await commit(msgBody({ kind: "msg" },
    "m3", "ann"));
  const big = body("m4");
  big.writes[0].update.fields.text.stringValue =
    "x".repeat(5001);
  out.big = await commit(big);
  const extra = body("m5");
  extra.writes[0].update.fields.reply =
    { stringValue: "a@b.c" };
  out.extra = await commit(extra);
  const when = body("m6");
  when.writes[0].updateTransforms = [];
  when.writes[0].update.fields.t =
    { timestampValue: "2020-01-01T00:00:00Z" };
  out.when = await commit(when);
  const kind = body("m7");
  kind.writes[0].update.fields.kind.stringValue =
    "x";
  out.kind = await commit(kind);
  // a wish: from a guest, with an e-mail or not;
  // signed in, as themself only
  const w = { text: "a book", kind: "wish",
    email: "a@b.c" };
  out.wish = await commit(msgBody(w, "w1", ""),
    "");
  out.wish2 = await commit(msgBody({ ...w,
    email: "" }, "w2", ""), "");
  out.wishme = await commit(msgBody(w, "w3",
    "ann"));
  out.wishas = await commit(msgBody(w, "w4",
    "bob"));
  const long = msgBody(w, "w5", "");
  long.writes[0].update.fields.email.stringValue =
    "x".repeat(201);
  out.wishbig = await commit(long, "");
  const mail = body("w6");
  mail.writes[0].update.fields.email =
    { stringValue: "a@b.c" };
  out.mail = await commit(mail);
  out.anon = await get("messages/m1", "");
  out.own = await get("messages/m1", "ann");
  out.list = await get("messages", "ann");
  out.admin = await get("messages/m1", ADMIN);
  out.alist = await get("messages", ADMIN);
  out.odel = await get("messages/m2", "ann",
    "DELETE");
  out.adel = await get("messages/m2", ADMIN,
    "DELETE");
  console.log(JSON.stringify(out));
})();
"""


def test_message_rules(emulator):
    got = json.loads(
        node(msg_src() + MSG_JS, None, emulator)
    )
    good = ["ok", "msg", "admin", "alist", "adel"]
    good += ["wish", "wish2", "wishme"]
    for k in good:
        assert got[k] == 200, k
    bad = ["guest", "as", "again", "empty", "big"]
    bad += ["wishas", "wishbig", "mail"]
    bad += ["extra", "when", "kind", "anon", "own"]
    bad += ["list", "odel"]
    for k in bad:
        assert got[k] in (403, 409), k


def test_finished_days_kept_in_the_browser():
    from test_account import consts, functions

    js = web_js()
    src = (
        r"""
const store = new Map();
const localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
};
const asked = [];
const need = async () => {};
const counts = (o) => ({ mapValue: { fields:
  Object.fromEntries(Object.entries(o).map(
    ([k, n]) => [k, { integerValue: String(n) }])) } });
async function call(method, path, body) {
  asked.push(...body.documents);
  return body.documents.map((name) =>
    name.includes("stats/") ? { found: { name,
      fields: { p: counts({ "%2F": 3 }) } } }
    : name.includes("reader_settings/")
      ? { found: { name, fields: { n: counts({
        th_dark: 2, "fo_a_b": 1, xx_y: 5 }) } } }
    : name.endsWith("-th") ? { found: { name,
      fields: { n: counts({ dark: 1 }) } } }
    : { missing: name });
}
let VF_OLD_LAST = "2000-01-01";
"""
        + consts(js, "YEREVAN", "VIEW_MAPS", "VF_MAPS")
        + consts(js, "VIEW_COLL")
        + "const DOCS = 'D/';\n"
        + "const VF_KEPT = 'nxgir-vf-kept';\n"
        + functions(js, "statDay", "vfRead", "vfLoad")
        + r"""
(async () => {
  const day = (n) => statDay(Date.now() - n * 864e5);
  const days = [day(5), day(4), day(1), day(0)];
  const one = await vfLoad(days);
  const first = asked.length;
  asked.length = 0;
  const two = await vfLoad(days);
  const second = asked.length;
  // a day of the old views/ too: added
  VF_OLD_LAST = "2999-12-31";
  store.clear();
  asked.length = 0;
  const old = await vfLoad([day(0)]);
  console.log(JSON.stringify({ first, second,
    same: JSON.stringify(one) === JSON.stringify(two),
    p: two[0].p, view: two[0].view,
    oldAsked: asked.length, old: old[0].view }));
})();
"""
    )
    got = json.loads(node(src))
    maps = re.findall(
        r'"(\w+)"',
        re.search(
            r"const VIEW_MAPS = \[(.*?)\]", js, re.S
        ).group(1),
    )
    # stats/ and reader_settings/ a day
    assert got["first"] == 4 * 2
    # yesterday and today only
    assert got["second"] == 2 * 2
    assert got["same"] is True
    assert got["p"] == {"/": 3}
    view = got["view"]
    assert sorted(view) == sorted(maps)
    assert view["th"] == {"dark": 2}
    # split at the first _ only; xx not a map
    assert view["fo"] == {"a_b": 1}
    assert got["oldAsked"] == 2 + len(maps)
    assert got["old"]["th"] == {"dark": 3}
