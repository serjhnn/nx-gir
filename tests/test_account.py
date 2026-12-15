"""The account's sync (web/js/account.js), run in
Node with a localStorage and a Firestore made up
here."""

import json
import re

from conftest import node, web_js

# a localStorage, Firestore's REST API as
# account.js calls it, and what account.js takes
# from the other scripts
WORLD = r"""
const store = new Map();
const localStorage = {
  get length() { return store.size; },
  key: (i) => [...store.keys()][i],
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};
const cloud = new Map();
const sent = [];
const calls = [];
async function fetch(url, o) {
  calls.push(o.method + " " + url.split("/").pop());
  const path = url.split("/documents/")[1];
  const ok = (body) => ({ ok: true,
    json: async () => body });
  if (url.endsWith(":runQuery")) {
    const q = JSON.parse(o.body).structuredQuery;
    const since = Number(
      q.where.fieldFilter.value.integerValue);
    return ok([...cloud.entries()]
      .filter(([, f]) => Number(f.t.integerValue)
        > since)
      .map(([id, f]) => ({ document: {
        name: "x/" + id, fields: f } })));
  }
  if (url.endsWith("/documents:commit")) {
    for (const w of JSON.parse(o.body).writes) {
      const name = w.update ? w.update.name
        : w.delete;
      const at = name.indexOf("/databases/"
        + "(default)/documents/users/u/data/");
      if (!name.startsWith("projects/") || at < 0) {
        throw new Error("bad name " + name);
      }
      const id = name.split("/").pop();
      if (w.delete) {
        cloud.delete(id);
        continue;
      }
      sent.push(w.update.fields.k.stringValue);
      cloud.set(id, w.update.fields);
    }
    return ok({});
  }
  if (o.method === "GET") {
    const docs = [...cloud.entries()].map(
      ([id, f]) => ({ name: "x/" + id, fields: f }));
    return ok({ documents: docs });
  }
  const id = path.split("/").pop();
  if (o.method === "PATCH") {
    const f = JSON.parse(o.body).fields;
    sent.push(f.k.stringValue);
    cloud.set(id, f);
  }
  if (o.method === "DELETE") cloud.delete(id);
  return ok({});
}
const ACCOUNTS = true;
const t = (k) => k;
const R = { name: "" };
let routed = 0;
const route = () => { routed++; };
let afterChange = null;
const drawAccount = () => {};
const accountStart = () => {};
const whenIdle = () => {};
"""


def functions(js, *names):
    out = []
    for name in names:
        m = re.search(
            r"^(async )?function " + name + r"\(.*?^}\n",
            js,
            re.M | re.S,
        )
        assert m, name
        out.append(m.group(0))
    return "".join(out)


def consts(js, *names):
    out = []
    for name in names:
        m = re.search(
            r"^const " + name + r" = .*?;\n",
            js,
            re.M | re.S,
        )
        assert m, name
        out.append(m.group(0))
    return "".join(out)


def run(steps):
    """Run steps (JS, in an async function) with
    account.js's sync; print what they log."""
    js = web_js()
    src = (
        WORLD
        + consts(
            js,
            "SYNCED",
            "SYNC_KEY",
            "GUEST_KEY",
            "SY",
            "FIREBASE",
            "DOCS",
            "STORE",
            "BATCH",
            "KEEP_MAX",
            "SEND_AFTER",
            "SEND_LAZY",
            "LAZY_EVERY",
            "HIDE_GAP",
            "FULL_EVERY",
            "SKEW",
            "acc",
        )
        + functions(
            js,
            "syncState",
            "signedIn",
            "changed",
            "saveState",
            "isSynced",
            "syncedHere",
            "takeSynced",
            "toAccount",
            "toGuest",
            "userChanged",
            "docId",
            "call",
            "docOf",
            "takeAll",
            "takeChanged",
            "mergeValue",
            "logJoin",
            "sync",
            "sendSoon",
            "isLazy",
            "lazyDue",
            "inBatches",
            "docName",
            "sendNow",
            "redraw",
            "setAccState",
            "stateText",
        )
        + "acc.auth = { currentUser: { uid: 'u',"
        " getIdToken: async () => 'tok' } };\n"
        + "const J = (k) => JSON.parse("
        "localStorage.getItem(k));\n"
        + "const C = (k) => JSON.parse(cloud.get("
        "docId(k)).v.stringValue);\n"
        + "const put = (k, v, tm) => cloud.set(docId(k),"
        " { k: { stringValue: k },"
        " v: { stringValue: JSON.stringify(v) },"
        " t: { integerValue: String(tm) } });\n"
        + "(async () => {\n"
        + steps
        + "\n})().catch((e) => {"
        " console.error(e); process.exit(1); });\n"
    )
    return json.loads(node(src))


GUEST = r"""
localStorage.setItem("nxgir-marks:a.txt",
  JSON.stringify({ marks: [[1, 0]], notes: [] }));
localStorage.setItem("nxgir-stars",
  JSON.stringify(["x"]));
localStorage.setItem("nxgir-read:here.txt",
  JSON.stringify({ at: 1, t: 5 }));
localStorage.setItem("nxgir-theme", "dark");
const before = JSON.stringify([...store].sort());
put("nxgir-marks:a.txt", { marks: [[0, 2]],
  notes: [{ pos: [3, 0], text: "n" }] }, 100);
put("nxgir-stars", ["y"], 100);
put("nxgir-read:there.txt", { at: 9, t: 7 }, 100);
const user = acc.auth.currentUser;
"""


def test_sign_in_keeps_account_and_browser_apart():
    got = run(
        GUEST
        + r"""
// the page shown reads what is synced
SY.used = true;
await userChanged(user);
const inAcc = {
  marks: J("nxgir-marks:a.txt"),
  stars: J("nxgir-stars"),
  there: J("nxgir-read:there.txt"),
  here: J("nxgir-read:here.txt"),
  theme: localStorage.getItem("nxgir-theme"),
  cloudHere: cloud.has(docId("nxgir-read:here.txt")),
  cloudStars: C("nxgir-stars"),
  sent: sent.length,
};
// a change while signed in stays in the account
localStorage.setItem("nxgir-stars",
  JSON.stringify(["y", "z"]));
changed("nxgir-stars");
await sendNow(false);
await userChanged(null);
console.log(JSON.stringify({ inAcc,
  cloudStars: C("nxgir-stars"),
  same: JSON.stringify([...store].sort()) === before,
  routed }));
"""
    )
    a = got["inAcc"]
    assert a["marks"] == {
        "marks": [[0, 2]],
        "notes": [{"pos": [3, 0], "text": "n"}],
    }
    assert a["stars"] == ["y"]
    assert a["there"] == {"at": 9, "t": 7}
    # nothing of the browser's in the account
    assert a["here"] is None
    assert a["cloudHere"] is False
    assert a["cloudStars"] == ["y"]
    assert a["sent"] == 0
    # what is not synced is shared
    assert a["theme"] == "dark"
    assert got["cloudStars"] == ["y", "z"]
    # signed out: the browser exactly as before
    assert got["same"] is True
    assert got["routed"] >= 2


def test_other_account_signed_in_here():
    got = run(
        GUEST
        + r"""
await userChanged(user);
// another account, with no signing out between
cloud.clear();
put("nxgir-stars", ["w"], 100);
user.uid = "u";
saveState({ ...syncState(), uid: "v" });
await userChanged(user);
const stars = J("nxgir-stars");
const marks = J("nxgir-marks:a.txt");
await userChanged(null);
console.log(JSON.stringify({ stars, marks,
  same: JSON.stringify([...store].sort()) === before }));
"""
    )
    # the first account's is not in the second
    assert got["stars"] == ["w"]
    assert got["marks"] is None
    assert got["same"] is True


def test_later_changes():
    got = run(r"""
saveState({ uid: "u", t: {}, up: {} });
afterChange = () => {};
// a change here is sent
localStorage.setItem("nxgir-stars",
  JSON.stringify(["a"]));
changed("nxgir-stars");
await sendNow(false);
const first = C("nxgir-stars");
// another device changes it: taken, as it is
const s = syncState();
put("nxgir-stars", ["b", "a"], s.t["nxgir-stars"] + 5);
sent.length = 0;
await sync();
const taken = J("nxgir-stars");
const quiet = sent.length;
// both change it before they meet: put together
put("nxgir-stars", ["c", "b", "a"],
  syncState().t["nxgir-stars"] + 5);
localStorage.setItem("nxgir-stars",
  JSON.stringify(["d", "b", "a"]));
changed("nxgir-stars");
await sync();
console.log(JSON.stringify({ first, taken, quiet,
  here: J("nxgir-stars"), there: C("nxgir-stars"),
  clean: Object.keys(syncState().t).every(
    (k) => syncState().t[k] === syncState().up[k]),
}));
""")
    assert got["first"] == ["a"]
    assert got["taken"] == ["b", "a"]
    # nothing sent back when only taken
    assert got["quiet"] == 0
    assert got["here"] == ["d", "b", "a", "c"]
    assert got["there"] == got["here"]
    assert got["clean"] is True


def test_signed_out_keeps_no_times():
    got = run(r"""
localStorage.setItem("nxgir-stars", "[]");
changed("nxgir-stars");
console.log(JSON.stringify([signedIn(),
  localStorage.getItem(SYNC_KEY)]));
""")
    assert got == [False, None]


def test_doc_id_has_no_slash():
    got = run(r"""
console.log(JSON.stringify(
  docId("nxgir-marks:hy/Book/1.txt")));
""")
    assert "/" not in got and "%" not in got


def test_redraw_only_when_shown():
    got = run(r"""
const keys = [];
put("nxgir-stars", ["a"], 100);
saveState({ uid: "u", t: {}, up: {} });
// a page that shows nothing of it: left as it is
await sync();
const quiet = routed;
// a page that puts it in place itself
put("nxgir-stars", ["b"], 200);
SY.fn = (k) => keys.push(...k);
SY.used = true;
await sync();
console.log(JSON.stringify({ quiet, keys,
  routed }));
""")
    assert got["quiet"] == 0
    assert got["keys"] == ["nxgir-stars"]
    assert got["routed"] == 0


def test_changes_sent_in_one_request():
    got = run(r"""
saveState({ uid: "u", t: {}, up: {} });
for (const k of ["nxgir-stars", "nxgir-read:a",
  "nxgir-marks:b"]) {
  localStorage.setItem(k, "[]");
  changed(k);
}
await sendNow(false);
const s = syncState();
console.log(JSON.stringify({ calls,
  sent: sent.sort(),
  clean: Object.keys(s.t).every(
    (k) => s.t[k] === s.up[k]) }));
""")
    assert got["calls"] == ["POST documents:commit"]
    assert got["sent"] == [
        "nxgir-marks:b",
        "nxgir-read:a",
        "nxgir-stars",
    ]
    assert got["clean"] is True


def test_batches_kept_small():
    got = run(r"""
const w = (n) => ({ v: "x".repeat(n) });
const many = Array.from({ length: BATCH + 1 },
  () => w(1));
console.log(JSON.stringify([
  inBatches(many, false).map((b) => b.length),
  inBatches([w(40000), w(40000), w(10)], true)
    .map((b) => b.length),
  inBatches([w(40000), w(40000)], false)
    .map((b) => b.length),
]));
""")
    assert got == [[500, 1], [1, 2], [2]]


def test_saved_searches_merged_by_address():
    got = run(r"""
const k = "nxgir-searches";
const here = [{ q: "a", href: "/search?q=a", t: 5,
  name: "A" }, { q: "b", href: "/search?q=b", t: 1 }];
const there = [{ q: "a", href: "/search?q=a", t: 5 },
  { q: "c", href: "/search?q=c", t: 9 }];
console.log(JSON.stringify([
  isSynced(k),
  JSON.parse(mergeValue(k, JSON.stringify(here),
    JSON.stringify(there))),
]));
""")
    assert got[0] is True
    assert got[1] == [
        {"q": "c", "href": "/search?q=c", "t": 9},
        {
            "q": "a",
            "href": "/search?q=a",
            "t": 5,
            "name": "A",
        },
        {"q": "b", "href": "/search?q=b", "t": 1},
    ]


def test_logs_joined_by_the_larger_count():
    got = run(r"""
const k = "nxgir-log:2026-12";
const here = { a: { 14: { 21: { p: 600 } } },
  b: { 1: { 8: { q: 60 } } } };
const there = { a: { 14: { 21: { p: 300, r: 10 },
  22: { p: 5 } } }, c: { 2: { 9: { p: 1 } } } };
console.log(JSON.stringify([
  isSynced(k),
  JSON.parse(mergeValue(k, JSON.stringify(here),
    JSON.stringify(there))),
]));
""")
    assert got[0] is True
    assert got[1] == {
        "a": {
            "14": {
                "21": {"p": 600, "r": 10},
                "22": {"p": 5},
            }
        },
        "b": {"1": {"8": {"q": 60}}},
        "c": {"2": {"9": {"p": 1}}},
    }


def test_only_changes_taken_between_full_ones():
    got = run(r"""
saveState({ uid: "u", t: {}, up: {} });
afterChange = () => {};
const old = Date.now() - 5 * SKEW;
for (let i = 0; i < 5; i++) {
  put("nxgir-read:p" + i + ".txt", { at: i }, old + i);
}
calls.length = 0;
await sync();
const first = calls.slice();
const seen = syncState().seen;
// another device changes one: only that one taken
put("nxgir-read:p1.txt", { at: 9 }, Date.now());
calls.length = 0;
await sync();
const second = calls.slice();
const taken = J("nxgir-read:p1.txt");
// a day later: all of it again
const s = syncState();
s.full -= FULL_EVERY + 1;
saveState(s);
calls.length = 0;
await sync();
console.log(JSON.stringify({ first, seen,
  old: old + 4, second, taken, third: calls }));
""")
    assert got["first"] == ["GET data?pageSize=300"]
    assert got["seen"] == got["old"]
    assert got["second"] == ["POST u:runQuery"]
    assert got["taken"] == {"at": 9}
    assert got["third"] == ["GET data?pageSize=300"]


def test_reading_sent_seldom():
    got = run(r"""
saveState({ uid: "u", t: {}, up: {} });
const at = (k, v) => {
  localStorage.setItem(k, JSON.stringify(v));
  changed(k);
};
// the first send: at once
at("nxgir-read:a", { at: 1 });
await sendNow(false);
const first = sent.length;
// the place again, soon after: kept, a timer set
at("nxgir-read:a", { at: 2 });
await sendNow(false);
const soon = sent.length;
const timer = acc.lazy !== 0;
// hidden less than HIDE_GAP after: kept
await sendNow(true);
const hidden = sent.length;
// hidden later: sent
acc.sent -= HIDE_GAP;
await sendNow(true);
const later = sent.length;
const cleared = acc.lazy === 0;
// a bookmark sends the place with it
at("nxgir-read:a", { at: 3 });
at("nxgir-marks:a", { marks: [], notes: [] });
await sendNow(false);
const withMark = sent.slice(later);
// the timer's send: however soon
at("nxgir-log:2026-12", { d: 1 });
await sendNow(false);
const kept = sent.length;
await sendNow(false, true);
clearTimeout(acc.lazy);
console.log(JSON.stringify({ first, soon, timer,
  hidden, later, cleared, withMark: withMark.sort(),
  kept: kept - later, forced: sent.length - later,
  lazy: [isLazy("nxgir-log:x"),
    isLazy("nxgir-stars")] }));
""")
    assert got["first"] == 1
    assert got["soon"] == 1
    assert got["timer"] is True
    assert got["hidden"] == 1
    assert got["later"] == 2
    assert got["cleared"] is True
    assert got["withMark"] == [
        "nxgir-marks:a",
        "nxgir-read:a",
    ]
    assert got["kept"] == 2
    assert got["forced"] == 3
    assert got["lazy"] == [True, False]
