"""The admin's mail (firebase/apps-script/Code.gs):
new messages and the readers' new messages in the
chat, run in Node with Google's services made up."""

import json
from pathlib import Path

from conftest import node

CODE = (
    Path(__file__).resolve().parent.parent
    / "firebase"
    / "apps-script"
    / "Code.gs"
).read_text("utf-8")

WORLD = r"""
const store = {};
const PropertiesService = { getScriptProperties: () => ({
  getProperty: (k) => k in store ? store[k] : null,
  setProperties: (o) => Object.assign(store, o) }) };
const mails = [];
const MailApp = { sendEmail: (m) => mails.push(m) };
const Session = { getEffectiveUser: () => ({
  getEmail: () => "me@x" }) };
const ScriptApp = { getOAuthToken: () => "tok" };
// a plain value as Firestore's REST API gives it
function fs(v) {
  if (Array.isArray(v)) {
    return { arrayValue: { values: v.map(fs) } };
  }
  if (typeof v === "number") {
    return { integerValue: String(v) };
  }
  if (v && typeof v === "object") {
    const fields = {};
    for (const k of Object.keys(v)) fields[k] = fs(v[k]);
    return { mapValue: { fields } };
  }
  return { stringValue: v };
}
function doc(c, id, o, times) {
  const fields = fs(o).mapValue.fields;
  for (const k of times) {
    fields[k] = { timestampValue: o[k] };
  }
  return { name: "p/" + c + "/" + id, fields };
}
const DB = { messages: [], chats: [] };
const UrlFetchApp = { fetch: (url, o) => {
  const q = JSON.parse(o.payload).structuredQuery;
  const f = q.where.fieldFilter;
  const k = f.field.fieldPath;
  const docs = DB[q.from[0].collectionId]
    .filter((d) => d.fields[k].timestampValue
      > f.value.timestampValue)
    .sort((a, b) => a.fields[k].timestampValue
      < b.fields[k].timestampValue ? -1 : 1);
  return { getContentText: () => JSON.stringify(
    [{ readTime: "x" }, ...docs.map((d) =>
      ({ document: d }))]) };
} };
const T = (m) => "2026-12-16T10:" + String(m)
  .padStart(2, "0") + ":00Z";
const P = (by, text) => ({ by, text, t: 1781604000000 });
const chat = (id, last, posts, seenAdmin) => doc(
  "chats", id, { uid: "ann", kind: "fix",
    title: "B, line 9", lang: "hy", last,
    seenAdmin, posts }, ["last"]);
"""

STEPS = r"""
store.last = T(0);
store.lastChat = T(0);
DB.messages.push(doc("messages", "m1", { kind: "wish",
  text: "a book please", t: T(1) }, ["t"]));
DB.chats.push(
  chat("c1", T(2), [P("user", "AAA"), P("site", "BBB"),
    P("user", "CCC")], 2),
  chat("c2", T(3), [P("user", "XXX")], 0),
  // the admin read it already
  chat("c3", T(1), [P("user", "YYY")], 1));
check();
const first = { mails: mails.slice(), store: { ...store } };
// a new message in c1, not yet read by the admin
DB.chats[0] = chat("c1", T(4), [P("user", "AAA"),
  P("site", "BBB"), P("user", "CCC"),
  P("user", "DDD")], 2);
check();
const second = mails.slice(1);
// nothing new: no mail
check();
console.log(JSON.stringify({ first, second,
  all: mails.length, store }));
"""


def test_mails_new_messages_and_chats():
    got = json.loads(node(WORLD + CODE + STEPS))
    first = got["first"]
    assert len(first["mails"]) == 1
    m = first["mails"][0]
    assert m["to"] == "me@x"
    assert m["subject"] == "nxGir: 3 new messages"
    body = m["body"]
    assert "a book please" in body
    # only the reader's messages the admin has not
    # read, each chat with its link
    assert "CCC" in body and "XXX" in body
    for old in ["AAA", "BBB", "YYY"]:
        assert old not in body
    assert "https://nxgir.am/en/chat/c1" in body
    assert "Chat: fix · B, line 9 (hy)" in body
    s = first["store"]
    assert s["last"] == "2026-12-16T10:01:00Z"
    assert s["lastChat"] == "2026-12-16T10:03:00Z"
    assert s["chat:c1"] == "3"
    assert s["chat:c2"] == "1"
    # then only the one new message
    assert len(got["second"]) == 1
    m = got["second"][0]
    assert m["subject"] == "nxGir: 1 new message"
    assert "DDD" in m["body"]
    assert "CCC" not in m["body"]
    assert got["all"] == 2
    assert got["store"]["chat:c1"] == "4"
