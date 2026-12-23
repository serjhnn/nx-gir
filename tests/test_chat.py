"""The chat (/chat, web/js/chat.js): the requests
it sends to Firestore, run in Node, and the rules
of chats/ (firebase/firestore.rules) in
Firestore's emulator."""

import json
import re

from conftest import node, web_js
from test_stats import RULES, const, emulator, fn

assert emulator  # the fixture, used by name below

NAMES = [
    "fsValue",
    "fsFields",
    "fsPlain",
    "chatCut",
    "chatPost",
    "chatNewBody",
    "chatAddBody",
    "chatSetBody",
    "chatOf",
    "chatUnread",
]


def chat_src():
    js = web_js()
    return (
        "".join(
            const(js, n)
            for n in [
                "FB_PROJECT",
                "STAT_DOCS",
                "ADMIN",
                "CHAT_MAX",
                "CHAT_KINDS",
                "CHAT_BY",
                "CHAT_SITE",
            ]
        )
        + "".join(fn(js, n) for n in NAMES)
        + "const LIVE = (b) => JSON.parse("
        + "JSON.stringify(b));\n"
    )


def test_bodies():
    src = (
        chat_src()
        + r"""
const now = 1700000000000;
const a = chatNewBody({ kind: "fix",
  title: " Book, line 9 ", text: " wrong ",
  page: "/en/read/a?line=9", lang: "en" },
  "c1", "u1", now);
const b = chatNewBody({ kind: "spam",
  title: "x".repeat(300), text: "y" }, "c2", "u1",
  now);
const p = chatPost("admin", " hi ", " Ani ", now);
const add = chatAddBody("c1", p,
  { status: "answered", seenAdmin: 2 });
const doc = { name: "x/chats/c1", fields: {
  ...a.writes[0].update.fields,
  last: { timestampValue: "2026-12-16T10:00:00Z" },
  posts: { arrayValue: { values: [
    a.writes[0].update.fields.posts.arrayValue
      .values[0], fsValue(p)] } } } };
const c = chatOf(doc);
console.log(JSON.stringify({ a, b, add, c,
  bot: chatPost("bot", "x", "Ani", now),
  odd: chatPost("god", "x", "", now),
  noname: chatPost("admin", "x", " ", now),
  seen: chatSetBody("c1", { seenUser: 2 }),
  unreadMine: chatUnread(c, true),
  unreadAdmin: chatUnread(c, false),
}));
"""
    )
    got = json.loads(node(src))
    w = got["a"]["writes"][0]
    assert w["update"]["name"].endswith(
        "/documents/chats/c1"
    )
    assert w["currentDocument"] == {"exists": False}
    assert [
        x["fieldPath"] for x in w["updateTransforms"]
    ] == [
        "t",
        "last",
    ]
    f = w["update"]["fields"]
    assert f["uid"] == {"stringValue": "u1"}
    assert f["kind"] == {"stringValue": "fix"}
    assert f["title"] == {"stringValue": "Book, line 9"}
    assert f["status"] == {"stringValue": "open"}
    assert f["seenUser"] == {"integerValue": "1"}
    assert f["seenAdmin"] == {"integerValue": "0"}
    assert f["page"] == {"stringValue": "/en/read/a?line=9"}
    post = f["posts"]["arrayValue"]["values"][0]
    assert post["mapValue"]["fields"] == {
        "by": {"stringValue": "user"},
        "text": {"stringValue": "wrong"},
        "t": {"integerValue": "1700000000000"},
    }
    # a kind not known: other; cut to fit; no page
    f = got["b"]["writes"][0]["update"]["fields"]
    assert f["kind"] == {"stringValue": "other"}
    assert len(f["title"]["stringValue"]) == 200
    assert "page" not in f
    # added at the end, with the fields set only
    w = got["add"]["writes"][0]
    assert w["updateMask"] == {
        "fieldPaths": ["status", "seenAdmin"]
    }
    assert w["currentDocument"] == {"exists": True}
    t = w["updateTransforms"]
    assert t[0]["fieldPath"] == "posts"
    v = t[0]["appendMissingElements"]["values"][0]
    assert v["mapValue"]["fields"]["name"] == {
        "stringValue": "Ani"
    }
    assert t[1] == {
        "fieldPath": "last",
        "setToServerValue": "REQUEST_TIME",
    }
    # read back: plain values
    c = got["c"]
    assert c["id"] == "c1"
    assert c["last"] == 1797415200000
    assert c["posts"][1] == {
        "by": "admin",
        "name": "Ani",
        "text": "hi",
        "t": 1700000000000,
    }
    # the reader saw 1 of 2: the admin's is new;
    # the admin saw none: the reader's is new
    assert got["unreadMine"] == 1
    assert got["unreadAdmin"] == 1
    # only an admin's message has a name
    assert "name" not in got["bot"]
    assert got["odd"]["by"] == "user"
    assert got["noname"]["name"] == "nxGir"
    assert got["seen"]["writes"][0]["updateMask"] == {
        "fieldPaths": ["seenUser"]
    }


def test_same_limits_as_the_rules():
    js = web_js()
    rules = RULES.read_text("utf-8")
    part = rules.split("function chatNew(")[1]
    m = re.search(
        r"^const CHAT_MAX = (\{.*?\});", js, re.M | re.S
    )
    nums = dict(re.findall(r"(\w+): (\d+)", m.group(1)))
    assert f"d.title.size() <= {nums['title']}" in part
    assert f"p.text.size() <= {nums['text']}" in part
    assert f"p.name.size() <= {nums['name']}" in part
    assert f"n.posts.size() <= {nums['posts']}" in part
    assert f"short(d, 'page', {nums['page']})" in part
    kinds = re.search(
        r"^const CHAT_KINDS = \[(.*?)\];", js, re.M
    )
    want = re.findall(r'"(\w+)"', kinds.group(1))
    got = re.search(r"d\.kind in \[(.*?)\]", part, re.S)
    assert re.findall(r"'(\w+)'", got.group(1)) == want


RULES_JS = r"""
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
function head(uid) {
  return { "Content-Type": "application/json",
    ...(uid ? { Authorization: jwt(uid) } : {}) };
}
async function commit(b, uid = "ann") {
  const r = await fetch(B + ":commit", {
    method: "POST", headers: head(uid),
    body: JSON.stringify(b) });
  return r.status;
}
async function get(path, uid, method = "GET") {
  const r = await fetch(B + "/" + path,
    { method, headers: head(uid) });
  return r.status;
}
async function query(uid, of) {
  const r = await fetch(B + ":runQuery", {
    method: "POST", headers: head(uid),
    body: JSON.stringify({ structuredQuery: {
      from: [{ collectionId: "chats" }],
      where: { fieldFilter: {
        field: { fieldPath: "uid" }, op: "EQUAL",
        value: { stringValue: of } } } } }) });
  return r.status;
}
async function posts(id) {
  const r = await fetch(B + "/chats/" + id,
    { headers: head(ADMIN) });
  return chatOf(await r.json());
}
const c = { kind: "book", title: "A book",
  text: "please", lang: "en" };
const nb = (id, uid = "ann", x = {}) =>
  chatNewBody({ ...c, ...x }, id, uid);
const by = (who, text = "hi", name = "Ani") =>
  chatPost(who, text, name);
(async () => {
  const out = {};
  out.make = await commit(nb("c1"));
  out.again = await commit(nb("c1"));
  out.guest = await commit(nb("g1", ""), "");
  out.as = await commit(nb("x1", "bob"));
  out.kind = await commit((() => {
    const b = nb("x2");
    b.writes[0].update.fields.kind.stringValue = "x";
    return b; })());
  out.notitle = await commit(nb("x3", "ann",
    { title: "" }));
  out.notext = await commit(nb("x4", "ann",
    { text: "" }));
  out.long = await commit((() => {
    const b = nb("x5");
    b.writes[0].update.fields.posts.arrayValue
      .values[0].mapValue.fields.text.stringValue =
      "x".repeat(2001);
    return b; })());
  out.status = await commit((() => {
    const b = nb("x6");
    b.writes[0].update.fields.status.stringValue =
      "done";
    return b; })());
  out.asadmin = await commit((() => {
    const b = nb("x7");
    b.writes[0].update.fields.posts.arrayValue
      .values[0] = fsValue(by("admin"));
    return b; })());
  out.oldtime = await commit((() => {
    const b = nb("x8");
    b.writes[0].update.fields.posts.arrayValue
      .values[0].mapValue.fields.t.integerValue =
      "1000";
    return b; })());
  // the reader: their own message, how far read
  out.add = await commit(chatAddBody("c1",
    by("user", "more"), { status: "open",
      seenUser: 2 }));
  out.addbot = await commit(chatAddBody("c1",
    by("bot"), { status: "open", seenUser: 3 }));
  out.addbob = await commit(chatAddBody("c1",
    by("user"), { status: "open", seenUser: 3 }),
  "bob");
  out.done = await commit(chatSetBody("c1",
    { status: "done" }));
  out.seen = await commit(chatSetBody("c1",
    { seenUser: 1 }));
  out.seenbig = await commit(chatSetBody("c1",
    { seenUser: 9 }));
  out.seenadm = await commit(chatSetBody("c1",
    { seenAdmin: 2 }));
  out.rewrite = await commit({ writes: [{
    update: { name: STAT_DOCS + "/chats/c1",
      fields: { posts: fsValue([by("user", "new")]) } },
    updateMask: { fieldPaths: ["posts"] } }] });
  // the admin: as the site, themself, the bot
  let n = 2;
  for (const w of ["site", "admin", "bot"]) {
    n++;
    out["a_" + w] = await commit(chatAddBody("c1",
      by(w), { status: "answered", seenAdmin: n }),
    ADMIN);
  }
  out.a_seen = await commit(chatSetBody("c1",
    { seenAdmin: 5 }), ADMIN);
  out.a_user = await commit(chatAddBody("c1",
    by("user"), { status: "answered" }), ADMIN);
  out.a_noname = await commit((() => {
    const p = by("admin");
    delete p.name;
    return chatAddBody("c1", p,
      { status: "answered" }); })(), ADMIN);
  out.a_status = await commit(chatSetBody("c1",
    { status: "done" }), ADMIN);
  out.a_badst = await commit(chatSetBody("c1",
    { status: "lost" }), ADMIN);
  out.a_title = await commit(chatSetBody("c1",
    { title: "other" }), ADMIN);
  const got = await posts("c1");
  out.posts = got.posts.map((p) => p.by
    + (p.name ? ":" + p.name : ""));
  out.final = [got.status, got.seenUser,
    got.seenAdmin];
  // who reads
  out.r_own = await get("chats/c1", "ann");
  out.r_bob = await get("chats/c1", "bob");
  out.r_anon = await get("chats/c1", "");
  out.r_admin = await get("chats/c1", ADMIN);
  out.q_own = await query("ann", "ann");
  out.q_other = await query("bob", "ann");
  out.l_admin = await get("chats", ADMIN);
  out.l_ann = await get("chats", "ann");
  out.d_own = await get("chats/c1", "ann",
    "DELETE");
  out.d_admin = await get("chats/c1", ADMIN,
    "DELETE");
  console.log(JSON.stringify(out));
})();
"""


def test_rules(emulator):
    got = json.loads(
        node(chat_src() + RULES_JS, None, emulator)
    )
    good = ["make", "add", "seen", "a_site", "a_admin"]
    good += ["a_bot", "a_seen", "a_status", "r_own"]
    good += ["r_admin", "q_own", "l_admin", "d_admin"]
    for k in good:
        assert got[k] == 200, k
    bad = ["again", "guest", "as", "kind", "notitle"]
    bad += ["notext", "long", "status", "asadmin"]
    bad += ["oldtime", "addbot", "addbob", "done"]
    bad += ["seenbig", "seenadm", "rewrite", "a_user"]
    bad += ["a_noname", "a_badst", "a_title", "r_bob"]
    bad += ["r_anon", "q_other", "l_ann", "d_own"]
    for k in bad:
        assert got[k] in (400, 403, 409), k
    # the messages in the order written
    assert got["posts"] == [
        "user",
        "user",
        "site",
        "admin:Ani",
        "bot",
    ]
    assert got["final"] == ["done", 1, 5]


DOT_JS = r"""
const store = new Map();
const localStorage = {
  getItem: (k) => store.has(k) ? store.get(k) : null,
  setItem: (k, v) => store.set(k, String(v)),
};
let dot = null;
const document = { documentElement: { classList: {
  toggle: (c, on) => { dot = on; } } } };
const ACCOUNTS = true;
const syncState = () => ({ uid: "ann" });
const c = (id, uid, posts, seenUser, seenAdmin) =>
  ({ id, uid, posts: posts.map((by) => ({ by })),
    seenUser, seenAdmin });
const out = {};
// the welcome not yet read: the dot, with no
// message; read, none
chatDot();
out.hi = dot;
store.set(CHAT_HI, "1");
chatDot();
out.hiRead = dot;
const s0 = chatState();
out.fresh = [s0.at, s0.has, chatDue(s0, Date.now())];
chatSave("ann", [
  c("a", "ann", ["user", "site", "bot"], 1, 0),
  c("b", "ann", ["user"], 1, 0),
  // another reader's: the admin's view
  c("x", "bob", ["user", "user", "admin"], 3, 1),
], 5000);
out.saved = JSON.parse(store.get(CHAT_KEY));
out.dot = dot;
out.count = chatCount(chatState());
out.soon = chatDue(chatState(), 5000 + CHAT_EVERY - 1);
out.due = chatDue(chatState(), 5000 + CHAT_EVERY);
chatSeenHere("a");
out.after = [chatCount(chatState()), dot];
chatSeenHere("x");
out.none = [chatCount(chatState()), dot];
chatSave("ann", [], 9000);
out.empty = [chatDue(chatState(), 9000 + CHAT_EVERY),
  chatDue(chatState(), 9000 + CHAT_DAY)];
// another reader signed in here: not theirs
store.set(CHAT_KEY, JSON.stringify({ uid: "bob",
  at: 1, has: true, u: { z: 5 } }));
out.other = chatCount(chatState());
console.log(JSON.stringify(out));
"""


def test_the_dot():
    js = web_js()
    src = (
        "".join(
            const(js, n)
            for n in [
                "CHAT_KEY",
                "CHAT_EVERY",
                "CHAT_DAY",
                "CHAT_HI",
            ]
        )
        + "".join(
            fn(js, n)
            for n in [
                "chatState",
                "chatHiSeen",
                "chatCount",
                "chatDot",
                "chatDue",
                "chatUnread",
                "chatSave",
                "chatStore",
                "chatSeenHere",
            ]
        )
        + DOT_JS
    )
    got = json.loads(node(src))
    # never looked: due at once
    assert got["fresh"] == [0, False, True]
    # a: the site and the bot, new to the reader;
    # x: the reader's second message, new to the
    # admin; b: nothing new
    assert got["saved"] == {
        "uid": "ann",
        "at": 5000,
        "has": True,
        "u": {"a": 2, "x": 1},
    }
    assert got["dot"] is True
    assert got["count"] == 3
    assert not got["soon"] and got["due"]
    assert got["after"] == [1, True]
    assert got["none"] == [0, False]
    # no chats: once a day
    assert got["empty"] == [False, True]
    assert got["other"] == 0
    assert got["hi"] is True
    assert got["hiRead"] is False
