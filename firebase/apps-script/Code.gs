// Mails the admin each new message of messages/
// (sendMessage(), sendWish() in web/js/core.js)
// and each new message of a reader in the chat
// (chats/, web/js/chat.js). Runs in the admin's
// own Google account every 10 minutes: see
// firebase/README.md.

const PROJECT = "nxgir-b55d0";
const DOCS = "https://firestore.googleapis.com/v1/"
  + "projects/" + PROJECT
  + "/databases/(default)/documents";
const LAST = "last"; // the newest t mailed
// the newest last of a chat looked at
const LAST_CHAT = "lastChat";
// chat:<id>: how many of its messages were mailed
const CHAT = "chat:";
const SITE = "https://nxgir.am";

// run once by hand: the timer, and start from now
// (old messages are not mailed)
function setup() {
  ScriptApp.getProjectTriggers()
    .forEach((t) => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger("check")
    .timeBased().everyMinutes(10).create();
  const now = new Date().toISOString();
  PropertiesService.getScriptProperties()
    .setProperties({ [LAST]: now, [LAST_CHAT]: now });
}

// the messages newer than the last mailed, and
// the readers' new messages in the chat, in one
// mail to the account running the script
function check() {
  const props =
    PropertiesService.getScriptProperties();
  const now = new Date().toISOString();
  const last = props.getProperty(LAST) || now;
  const lastChat = props.getProperty(LAST_CHAT)
    || last;
  const msgs = newer("messages", "t", last);
  const chats = newer("chats", "last", lastChat);
  const blocks = msgs.map(text);
  const mailed = {};
  let posts = 0;
  for (const c of chats) {
    const done = Number(props.getProperty(CHAT
      + c.id)) || 0;
    const from = Math.max(done, c.seenAdmin || 0);
    const fresh = (c.posts || []).slice(from)
      .filter((p) => p.by === "user");
    mailed[CHAT + c.id] = String((c.posts || [])
      .length);
    if (!fresh.length) continue;
    posts += fresh.length;
    blocks.push(chatText(c, fresh));
  }
  if (blocks.length) {
    const n = msgs.length + posts;
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: "nxGir: " + n + " new message"
        + (n > 1 ? "s" : ""),
      body: blocks.join("\n\n-----\n\n")
        + "\n\n" + SITE + "/admin",
    });
  }
  // only once mailed: a failure mails them again
  const set = { ...mailed };
  if (msgs.length) set[LAST] = msgs[msgs.length - 1].t;
  if (chats.length) {
    set[LAST_CHAT] = chats[chats.length - 1].last;
  }
  props.setProperties(set);
}

// the documents of a collection with field after
// last, the oldest first
function newer(collection, field, last) {
  const q = { structuredQuery: {
    from: [{ collectionId: collection }],
    where: { fieldFilter: {
      field: { fieldPath: field },
      op: "GREATER_THAN",
      value: { timestampValue: last } } },
    orderBy: [{ field: { fieldPath: field },
      direction: "ASCENDING" }],
    limit: 50 } };
  const r = UrlFetchApp.fetch(DOCS + ":runQuery", {
    method: "post",
    contentType: "application/json",
    headers: {
      Authorization: "Bearer "
        + ScriptApp.getOAuthToken(),
      // bill the call to the Firebase project,
      // not to the script's own
      "x-goog-user-project": PROJECT },
    payload: JSON.stringify(q),
  });
  return JSON.parse(r.getContentText())
    .filter((x) => x.document)
    .map((x) => plain(x.document));
}

// a Firestore REST document as {id, k: v, ...}:
// texts and times as text, numbers, lists, maps
function plain(doc) {
  return { id: doc.name.split("/").pop(),
    ...value({ mapValue: doc }) };
}

function value(v) {
  if (!v) return null;
  if ("mapValue" in v) {
    const out = {};
    const f = v.mapValue.fields || {};
    for (const k of Object.keys(f)) {
      out[k] = value(f[k]);
    }
    return out;
  }
  if ("arrayValue" in v) {
    return (v.arrayValue.values || []).map(value);
  }
  if ("integerValue" in v) return Number(v.integerValue);
  return v.stringValue ?? v.timestampValue ?? null;
}

function text(m) {
  return [
    "Kind: " + m.kind + " (" + (m.lang || "?")
      + ")",
    m.page ? "Page: " + m.page : "",
    m.email ? "E-mail: " + m.email : "",
    m.uid ? "Reader: " + m.uid : "Reader: guest",
    "Time: " + m.t,
    "",
    m.text,
  ].filter((s, i) => s || i === 5).join("\n");
}

// a chat's new messages: what it is about, who
// wrote, the link to answer
function chatText(c, fresh) {
  const head = [
    "Chat: " + c.kind + " · " + c.title + " ("
      + (c.lang || "?") + ")",
    "Reader: " + c.uid,
    c.page ? "Page: " + c.page : "",
    SITE + "/en/chat/" + c.id,
  ].filter(Boolean).join("\n");
  return head + "\n\n" + fresh.map((p) =>
    new Date(p.t).toISOString() + "\n" + p.text)
    .join("\n\n");
}
