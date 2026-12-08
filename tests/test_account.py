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
            "SY",
            "FIREBASE",
            "DOCS",
            "STORE",
            "BATCH",
            "KEEP_MAX",
            "SEND_AFTER",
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
            "docId",
            "call",
            "takeAll",
            "mergeValue",
            "sync",
            "sendSoon",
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


def test_first_sign_in_puts_both_together():
    got = run(r"""
localStorage.setItem("nxgir-marks:a.txt",
  JSON.stringify({ marks: [[1, 0]], notes: [] }));
localStorage.setItem("nxgir-stars",
  JSON.stringify(["x"]));
localStorage.setItem("nxgir-read:here.txt",
  JSON.stringify({ at: 1, t: 5 }));
localStorage.setItem("nxgir-theme", "dark");
put("nxgir-marks:a.txt", { marks: [[0, 2]],
  notes: [{ pos: [3, 0], text: "n" }] }, 100);
put("nxgir-stars", ["y", "x"], 100);
put("nxgir-read:there.txt", { at: 9, t: 7 }, 100);
saveState({ uid: "u", t: {}, up: {},
  merge: true });
// the page shown reads what is synced
SY.used = true;
await sync();
console.log(JSON.stringify({
  marks: J("nxgir-marks:a.txt"),
  cloudMarks: C("nxgir-marks:a.txt"),
  stars: J("nxgir-stars"),
  cloudStars: C("nxgir-stars"),
  there: J("nxgir-read:there.txt"),
  here: C("nxgir-read:here.txt"),
  theme: cloud.has(docId("nxgir-theme")),
  merge: "merge" in syncState(),
  routed,
}));
""")
    both = {
        "marks": [[0, 2], [1, 0]],
        "notes": [{"pos": [3, 0], "text": "n"}],
    }
    assert got["marks"] == both
    assert got["cloudMarks"] == both
    assert got["stars"] == ["x", "y"]
    assert got["cloudStars"] == ["x", "y"]
    assert got["there"] == {"at": 9, "t": 7}
    assert got["here"] == {"at": 1, "t": 5}
    # only the reader's things go to the account
    assert got["theme"] is False
    assert got["merge"] is False
    assert got["routed"] == 1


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
