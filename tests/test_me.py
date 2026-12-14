"""The reader's own reading: the log of the time
read (logRead() in web/js/core.js) and the spans
of the page /me (web/js/me.js), run in Node."""

import json

from conftest import node, web_js
from test_account import consts, functions

WORLD = r"""
const store = new Map();
const localStorage = {
  get length() { return store.size; },
  key: (i) => [...store.keys()][i],
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
};
const done = [];
const changed = (k) => done.push(k);
const SY = { used: false };
const t = (k, ...a) => k + (a.length ? "("
  + a.join(",") + ")" : "");
"""


def run(steps):
    js = web_js()
    src = (
        WORLD
        + consts(js, "LOG_PRE", "DEVICE_KEY", "LOG_SEND")
        + "const logUnsent = new Set();\n"
        + "let logSec = 0;\n"
        + consts(js, "DAY_MS")
        + functions(
            js,
            "deviceId",
            "logMonth",
            "logRead",
            "logFlush",
            "meCells",
            "dayOf",
            "weekday",
            "mondayOf",
            "meSpan",
            "spanBefore",
            "meStreak",
        )
        + "const D = (s) => new Date(s);\n"
        + "const iso = (d) => d.getFullYear() + '-'"
        " + (d.getMonth() + 1) + '-' + d.getDate()"
        " + ' ' + d.getHours();\n" + steps
    )
    return json.loads(node(src))


def test_log_by_month_day_hour_and_part():
    got = run(r"""
localStorage.setItem("nxgir-device", "dev");
const at = D("2026-12-14T21:30:00");
logRead("grabar/a/01.txt", 10, at);
logRead("grabar/a/01.txt", 10, at);
logRead("grabar/b/01.txt", 10, D("2027-01-01T08:00"));
const before = done.length;
logFlush();
console.log(JSON.stringify({
  dec: JSON.parse(localStorage.getItem(
    "nxgir-log:2026-12")),
  jan: JSON.parse(localStorage.getItem(
    "nxgir-log:2027-01")),
  before, sent: done.sort(),
  cells: meCells().map((c) => [iso(c.at), c.part,
    c.sec]),
}));
""")
    assert got["dec"] == {
        "dev": {"14": {"21": {"grabar/a/01.txt": 20}}}
    }
    assert got["jan"] == {
        "dev": {"1": {"8": {"grabar/b/01.txt": 10}}}
    }
    # sent only when flushed (or every LOG_SEND s)
    assert got["before"] == 0
    assert got["sent"] == [
        "nxgir-log:2026-12",
        "nxgir-log:2027-01",
    ]
    assert sorted(got["cells"]) == [
        ["2026-12-14 21", "grabar/a/01.txt", 20],
        ["2027-1-1 8", "grabar/b/01.txt", 10],
    ]


def test_devices_added_up():
    got = run(r"""
localStorage.setItem("nxgir-log:2026-12",
  JSON.stringify({ a: { 3: { 9: { p: 60 } } },
    b: { 3: { 9: { p: 120 } } } }));
console.log(JSON.stringify(meCells().reduce(
  (n, c) => n + c.sec, 0)));
""")
    assert got == 180


def test_spans():
    # Monday, December 14, 2026, at 10:00
    got = run(r"""
const now = D("2026-12-14T10:00:00");
const first = D("2026-03-05T12:00:00");
const out = {};
for (const s of ["day", "week", "month", "year",
  "all"]) {
  for (const back of [0, 1]) {
    const p = meSpan(s, back, first, now);
    const w = spanBefore(s, back, first, now);
    out[s + back] = [iso(p.from), iso(p.to), p.n,
      w ? [iso(w.from), iso(w.to)] : null];
  }
}
const y = meSpan("year", 0, first, now);
out.weekOf = [y.which(D("2026-01-01T09:00")),
  y.which(D("2026-12-31T09:00"))];
console.log(JSON.stringify(out));
""")
    assert got["day0"] == [
        "2026-12-14 0",
        "2026-12-15 0",
        24,
        # yesterday up to the same hour
        ["2026-12-13 0", "2026-12-13 10"],
    ]
    assert got["day1"][:2] == [
        "2026-12-13 0",
        "2026-12-14 0",
    ]
    assert got["day1"][3] == [
        "2026-12-12 0",
        "2026-12-13 0",
    ]
    assert got["week0"] == [
        "2026-12-14 0",
        "2026-12-21 0",
        7,
        ["2026-12-7 0", "2026-12-7 10"],
    ]
    assert got["week1"][:3] == [
        "2026-12-7 0",
        "2026-12-14 0",
        7,
    ]
    assert got["month0"][:3] == [
        "2026-12-1 0",
        "2027-1-1 0",
        31,
    ]
    assert got["month1"][:3] == [
        "2026-11-1 0",
        "2026-12-1 0",
        30,
    ]
    assert got["month0"][3] == [
        "2026-11-1 0",
        "2026-11-14 10",
    ]
    assert got["year0"][:2] == ["2026-1-1 0", "2027-1-1 0"]
    # the weeks of 2026, from Monday December 29
    assert got["year0"][2] == 53
    assert got["weekOf"] == [0, 52]
    assert got["all0"] == [
        "2026-3-1 0",
        "2027-1-1 0",
        10,
        None,
    ]


def test_streak():
    got = run(r"""
const now = D("2026-12-14T10:00:00");
const days = (...ds) => new Set(ds.map(
  (d) => +D(d + "T00:00:00")));
console.log(JSON.stringify([
  meStreak(days("2026-12-14", "2026-12-13",
    "2026-12-11"), now),
  // not yet today: from yesterday
  meStreak(days("2026-12-13", "2026-12-12"), now),
  meStreak(days("2026-12-12"), now),
]));
""")
    assert got == [2, 2, 0]
