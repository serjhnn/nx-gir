// nx-gir web: the chat, /chat (notes/dev/web.md):
// a reader signed in asks for a correction, a new
// book or a translation, and is answered there.
// A conversation is one document of Firestore,
// chats/<id>, its messages in posts; the rules
// are chatNew(), chatUser(), chatAdmin() in
// firebase/firestore.rules. The admin (ADMIN)
// answers on the same page, as the site, as
// themself or as nxBot. On the published site
// only (ACCOUNTS); loaded when the page opens.
"use strict";

// the longest of each, as in the rules; posts: the
// most messages in one conversation
const CHAT_MAX = { title: 200, text: 2000,
  page: 500, lang: 8, name: 60, posts: 200 };
// what a conversation is about, with its icon
const CHAT_KINDS = ["fix", "book", "tr", "other"];
const CHAT_ICON = { fix: "pen", book: "book",
  tr: "globe", other: "info" };
const CHAT_STATUS = ["open", "answered", "done"];
// who writes a message: the reader, the site, the
// admin by name, the bot
const CHAT_BY = ["user", "site", "admin", "bot"];
const CHAT_BOT = "nxBot";
const CHAT_SITE = "nxGir";
// how the admin last wrote, in this browser
const CHAT_AS = "nxgir-chat-as";

// a value as Firestore's REST API writes it
function fsValue(v) {
  if (Array.isArray(v)) {
    return { arrayValue: { values: v.map(fsValue) } };
  }
  if (typeof v === "number") {
    return { integerValue: String(Math.round(v)) };
  }
  if (v && typeof v === "object") {
    return { mapValue: { fields: fsFields(v) } };
  }
  return { stringValue: String(v) };
}

function fsFields(o) {
  const out = {};
  for (const [k, v] of Object.entries(o)) {
    if (v !== undefined) out[k] = fsValue(v);
  }
  return out;
}

// a value as the API gives it: plain
function fsPlain(v) {
  if (!v) return null;
  if ("arrayValue" in v) {
    return (v.arrayValue.values || []).map(fsPlain);
  }
  if ("mapValue" in v) {
    const out = {};
    const f = v.mapValue.fields || {};
    for (const k of Object.keys(f)) {
      out[k] = fsPlain(f[k]);
    }
    return out;
  }
  if ("integerValue" in v) return Number(v.integerValue);
  if ("timestampValue" in v) {
    return Date.parse(v.timestampValue);
  }
  if ("stringValue" in v) return v.stringValue;
  return null;
}

// text cut to most, trimmed
function chatCut(s, most) {
  return String(s || "").trim().slice(0, most);
}

// a message: {by, text, t}, an admin's with name
function chatPost(by, text, name, now) {
  const p = { by: CHAT_BY.includes(by) ? by : "user",
    text: chatCut(text, CHAT_MAX.text),
    t: now || Date.now() };
  if (p.by === "admin") {
    p.name = chatCut(name, CHAT_MAX.name)
      || CHAT_SITE;
  }
  return p;
}

// the request that starts a conversation chats/<id>
// of uid: c = {kind, title, text, page, lang}
function chatNewBody(c, id, uid, now) {
  const kind = CHAT_KINDS.includes(c.kind) ? c.kind
    : "other";
  const fields = fsFields({ uid, kind,
    title: chatCut(c.title, CHAT_MAX.title),
    status: "open",
    posts: [chatPost("user", c.text, "", now)],
    seenUser: 1, seenAdmin: 0 });
  for (const k of ["page", "lang"]) {
    const v = chatCut(c[k], CHAT_MAX[k]);
    if (v) fields[k] = { stringValue: v };
  }
  return { writes: [{
    update: { name: STAT_DOCS + "/chats/" + id,
      fields },
    currentDocument: { exists: false },
    updateTransforms: ["t", "last"].map((f) => ({
      fieldPath: f,
      setToServerValue: "REQUEST_TIME" })),
  }] };
}

// the request that adds message p to chats/<id>
// (at the end: appendMissingElements), with the
// fields set (status; seenUser or seenAdmin)
function chatAddBody(id, p, set) {
  return { writes: [{
    update: { name: STAT_DOCS + "/chats/" + id,
      fields: fsFields(set) },
    updateMask: { fieldPaths: Object.keys(set) },
    currentDocument: { exists: true },
    updateTransforms: [
      { fieldPath: "posts", appendMissingElements: {
        values: [fsValue(p)] } },
      { fieldPath: "last",
        setToServerValue: "REQUEST_TIME" }],
  }] };
}

// the request that changes only the fields set
function chatSetBody(id, set) {
  return { writes: [{
    update: { name: STAT_DOCS + "/chats/" + id,
      fields: fsFields(set) },
    updateMask: { fieldPaths: Object.keys(set) },
    currentDocument: { exists: true },
  }] };
}

// call() of js/account.js, loaded first
async function chatCall(...args) {
  await need("account");
  return call(...args);
}

// a document of chats/ as a plain object
function chatOf(doc) {
  const f = (doc && doc.fields) || {};
  const out = { id: doc.name.split("/").pop() };
  for (const k of Object.keys(f)) {
    out[k] = fsPlain(f[k]);
  }
  out.posts = Array.isArray(out.posts) ? out.posts
    : [];
  out.seenUser = out.seenUser || 0;
  out.seenAdmin = out.seenAdmin || 0;
  return out;
}

// the dot (chatDot() in js/core.js): the new
// messages of each chat in list, for uid (theirs
// as a reader, the others' as the admin)
function chatSave(uid, list, now) {
  const u = {};
  for (const c of list) {
    const n = chatUnread(c, c.uid === uid);
    if (n) u[c.id] = n;
  }
  chatStore({ uid, at: now || Date.now(),
    has: list.length > 0, u });
}

function chatStore(s) {
  try {
    localStorage.setItem(CHAT_KEY, JSON.stringify(s));
  } catch (e) {}
  chatDot();
}

// chat id read here: no longer new
function chatSeenHere(id) {
  const s = chatState();
  if (s && s.u[id]) {
    delete s.u[id];
    chatStore(s);
  }
}

// new messages looked for (chatDue() in
// js/core.js); failed, not again before it is
// time
let chatPolling = null;
function chatPoll() {
  if (!chatPolling) {
    chatPolling = (async () => {
      try {
        const user = await chatUser();
        if (!user) return;
        chatSave(user.uid, isAdmin()
          ? await chatAll() : await chatMine(user.uid));
      } catch (e) {
        const s = chatState();
        if (s) chatStore({ ...s, at: Date.now() });
      }
    })().finally(() => {
      chatPolling = null;
    });
  }
  return chatPolling;
}

// a conversation started from another page (the
// reader's report of an error, the wish for a
// book): c = {kind, title, text, page}; its id,
// or "" if it was not sent
async function chatStart(c) {
  try {
    const user = await chatUser();
    if (!user) return "";
    const id = msgId();
    await chatCall("POST", ":commit", chatNewBody({
      lang: LANG, ...c }, id, user.uid));
    const s = chatState();
    if (s) chatStore({ ...s, has: true });
    return id;
  } catch (e) {
    return "";
  }
}

// the reader's conversations (a query on their
// uid; sorted here, so Firestore needs no index),
// the newest first
async function chatMine(uid) {
  const rows = await chatCall("POST", ":runQuery",
    { structuredQuery: {
      from: [{ collectionId: "chats" }],
      where: { fieldFilter: {
        field: { fieldPath: "uid" },
        op: "EQUAL",
        value: { stringValue: uid } } } } });
  return chatSorted((Array.isArray(rows) ? rows : [])
    .filter((r) => r.document)
    .map((r) => chatOf(r.document)));
}

// every conversation, for the admin
async function chatAll() {
  const out = [];
  let page = "";
  do {
    const d = await chatCall("GET",
      "chats?pageSize=300" + (page
        ? "&pageToken=" + encodeURIComponent(page)
        : ""));
    for (const doc of d.documents || []) {
      out.push(chatOf(doc));
    }
    page = d.nextPageToken || "";
  } while (page);
  return chatSorted(out);
}

function chatSorted(list) {
  return list.sort((a, b) => (b.last || 0)
    - (a.last || 0));
}

// how many messages of c are new to the reader
// (the admin: mine false)
function chatUnread(c, mine) {
  const by = (p) => mine ? p.by !== "user"
    : p.by === "user";
  return c.posts.slice(mine ? c.seenUser
    : c.seenAdmin).filter(by).length;
}

// ms as the reader's local day, YYYY-MM-DD
function chatIso(ms) {
  const d = new Date(ms);
  const two = (n) => String(n).padStart(2, "0");
  return d.getFullYear() + "-"
    + two(d.getMonth() + 1) + "-" + two(d.getDate());
}

function chatTime(ms) {
  return new Date(ms).toTimeString().slice(0, 5);
}

// today: the time; else the day
function chatWhen(ms, now) {
  if (!ms) return "";
  return chatIso(ms) === chatIso(now || Date.now())
    ? chatTime(ms) : day(chatIso(ms));
}

// the line over a day's messages: today, or the
// day
function chatDayLine(ms, now) {
  return chatIso(ms) === chatIso(now || Date.now())
    ? t("chat.today") : day(chatIso(ms));
}

// who wrote p, as a row: a name and a badge
// (ADMIN, BOT); the reader's own: "You", or their
// name for the admin
function chatWho(p, reader) {
  if (p.by === "bot") {
    return [h("span", { class: "chat-av" }, "nx"),
      CHAT_BOT, h("span", { class: "chat-badge" },
        t("chat.bot"))];
  }
  if (p.by === "admin") {
    return [h("span", { class: "chat-av adm" },
      (p.name || "?").slice(0, 1)), p.name,
    h("span", { class: "chat-badge adm" },
      t("chat.admin"))];
  }
  if (p.by === "site") return named(CHAT_SITE);
  return [reader || t("chat.you")];
}

function chatHead(...rest) {
  return [h("p", { class: "crumbs" }, ...rest)];
}

// the user signed in (Firebase), or null
async function chatUser() {
  await need("account");
  await accountReady();
  return acc.auth.currentUser || null;
}

// /chat, /chat/new?kind=, /chat/<id>
async function chatPage(rest) {
  document.title = t("chat.h") + " · " + NAME;
  const [path, query] = rest.split("?");
  const home = chatHead(h("a", { href: "/" },
    t("home")));
  if (!ACCOUNTS) {
    show(...home, h("h1", {}, t("chat.h")),
      h("p", { class: "empty" }, t("chat.site")));
    return;
  }
  if (!signedIn()) {
    chatSignIn(home);
    return;
  }
  show(...home, h("h1", {}, t("chat.h")),
    h("p", { class: "empty" }, t("acc.wait")));
  let user = null;
  try {
    user = await chatUser();
  } catch (e) {
    show(...home, h("h1", {}, t("chat.h")),
      h("p", { class: "empty" }, t("acc.nonet")));
    return;
  }
  if (!user) {
    chatSignIn(home);
    return;
  }
  if (path === "new") {
    chatNewPage(user,
      new URLSearchParams(query || ""));
  } else if (path === CHAT_HI_ID) {
    chatWelcome();
  } else if (path) {
    await chatThread(user, path);
  } else {
    await chatList(user, home);
  }
}

// The welcome: a message of nxBot to everyone who
// opens the chat, not kept in Firestore (it costs
// nothing). Read once in this browser (CHAT_HI in
// js/core.js), the dot is gone. Signed in, the
// last of the list (the oldest), /chat/welcome;
// signed out, over the button to sign in
const CHAT_HI_ID = "welcome";

function chatHiRead() {
  try {
    localStorage.setItem(CHAT_HI, "1");
  } catch (e) {}
  chatDot();
}

// the welcome as nxBot's message
function chatHiMsg() {
  return h("div", { class: "chat-msgs chat-hi" },
    h("div", { class: "chat-msg them bot" },
      h("p", { class: "chat-who" },
        ...chatWho({ by: "bot" })),
      h("p", { class: "chat-text" },
        t("chat.hi.text"))));
}

// /chat/welcome
function chatWelcome() {
  document.title = t("chat.hi.title") + " · " + NAME;
  show(...chatHead(h("a", { href: "/chat" },
    t("chat.h"))),
  h("h1", {}, t("chat.hi.title")), chatHiMsg(),
  h("div", { class: "actions" },
    h("a", { class: "icon-btn primary",
      href: "/chat/new" }, t("chat.newh"))));
  chatHiRead();
}

// the welcome in the list: new until read
function chatHiRow() {
  const fresh = !chatHiSeen();
  return h("li", { class: fresh ? "is-new" : null },
    h("a", { href: "/chat/" + CHAT_HI_ID },
      h("span", { class: "chat-ico" },
        icon(ICONS.chat)),
      h("span", { class: "chat-body" },
        h("span", { class: "chat-row" },
          h("b", { class: "chat-title" },
            t("chat.hi.title"))),
        h("span", { class: "chat-last" },
          h("b", {}, CHAT_BOT + ": "),
          t("chat.hi.text"))),
      fresh ? h("span", { class: "chat-dot",
        title: t("chat.unread", 1) }) : null));
}

// signed out: the welcome, why to sign in, the
// button, and the wish for a book a guest may
// still send
function chatSignIn(head) {
  const box = h("div", { class: "acc-box" });
  show(...head, h("h1", {}, t("chat.h")),
    h("p", { class: "sub" }, t("chat.how")),
    chatHiMsg(),
    h("section", { class: "vs-sec chat-sign" },
      h("p", {}, t("chat.signin")), box),
    wishBox());
  SY.used = true;
  chatHiRead();
  need("account").then(() => accountPart(box),
    () => {});
}

// the reader's conversations
async function chatList(user, home) {
  let list;
  try {
    list = await chatMine(user.uid);
  } catch (e) {
    show(...home, h("h1", {}, t("chat.h")),
      h("p", { class: "empty" },
        t("chat.fail", e.message)));
    return;
  }
  // the admin's dot counts every chat (adminChats)
  if (!isAdmin()) chatSave(user.uid, list);
  const top = h("div", { class: "chat-top" },
    h("h1", {}, t("chat.h")),
    h("a", { class: "icon-btn primary",
      href: "/chat/new" }, t("chat.new")));
  show(...home, top,
    h("p", { class: "sub" }, t("chat.how")),
    isAdmin() ? h("p", {}, h("a",
      { href: "/admin" }, t("chat.all"))) : null,
    chatRows(list, true, null, chatHiRow()));
}

// a list of conversations, each a link to it;
// mine: the reader's (else the admin's, with who
// wrote each: names, by uid); last: a row after
// them (the welcome)
function chatRows(list, mine, names, last) {
  return h("ul", { class: "chat-list" },
    ...list.map((c) => {
      const p = c.posts[c.posts.length - 1];
      const n = chatUnread(c, mine);
      const who = !p ? "" : p.by === "user"
        ? (mine ? t("chat.you")
          : (names && names.get(c.uid))
            || t("chat.reader"))
        : p.by === "bot" ? CHAT_BOT
          : p.by === "admin" ? p.name : CHAT_SITE;
      return h("li", { class: n ? "is-new" : null },
        h("a", { href: "/chat/" + c.id },
          h("span", { class: "chat-ico" },
            icon(ICONS[CHAT_ICON[c.kind]
              || "info"])),
          h("span", { class: "chat-body" },
            h("span", { class: "chat-row" },
              h("b", { class: "chat-title" },
                t("chat.k." + c.kind) + " · "
                + c.title),
              h("small", {}, chatWhen(c.last))),
            p ? h("span", { class: "chat-last" },
              h("b", {}, who + ": "), p.text) : null,
            h("span", { class: "chat-tag "
              + c.status }, t("chat.st." + c.status))),
          n ? h("span", { class: "chat-dot",
            title: t("chat.unread", n) }) : null));
    }), last);
}

// a new conversation: what about (CHAT_KINDS),
// a subject, the message. The address may fill
// them: kind, title, text, page
function chatNewPage(user, q) {
  document.title = t("chat.newh") + " · " + NAME;
  let kind = CHAT_KINDS.includes(q.get("kind"))
    ? q.get("kind") : "fix";
  const title = h("input", { type: "text",
    maxlength: String(CHAT_MAX.title),
    value: q.get("title") || "" });
  const text = h("textarea", { rows: "5",
    maxlength: String(CHAT_MAX.text) },
  q.get("text") || "");
  const titleLabel = h("span", {});
  const textLabel = h("span", {});
  const kinds = h("div", { class: "chat-kinds",
    role: "group", "aria-label": t("chat.what") });
  const draw = () => {
    kinds.replaceChildren(...CHAT_KINDS.map((k) => {
      const b = h("button", { type: "button",
        class: "chat-kind",
        "aria-pressed": String(k === kind) },
      icon(ICONS[CHAT_ICON[k]]),
      h("b", {}, t("chat.k." + k)),
      h("span", {}, t("chat.kd." + k)));
      b.addEventListener("click", () => {
        kind = k;
        draw();
      });
      return b;
    }));
    titleLabel.textContent = t("chat.title." + kind);
    textLabel.textContent = t("chat.text." + kind);
    title.placeholder = t("chat.titleph." + kind);
  };
  draw();
  const send = h("button", { type: "submit",
    class: "icon-btn primary" }, t("chat.send"));
  const said = h("p", { class: "msg-said",
    role: "status" });
  const form = h("form", { class: "chat-form" },
    h("label", { class: "rep-label" }, titleLabel,
      title),
    h("label", { class: "rep-label" }, textLabel,
      text),
    h("div", { class: "actions" }, send,
      h("a", { class: "icon-btn", href: "/chat" },
        t("cancel"))),
    said);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!title.value.trim()) {
      said.textContent = t("chat.notitle");
      title.focus();
      return;
    }
    if (!text.value.trim()) {
      said.textContent = t("chat.empty");
      text.focus();
      return;
    }
    send.disabled = true;
    said.textContent = t("msg.sending");
    const id = msgId();
    try {
      await chatCall("POST", ":commit", chatNewBody({
        kind, title: title.value,
        text: text.value, page: q.get("page") || "",
        lang: LANG }, id, user.uid));
      goTo("/chat/" + id);
    } catch (err) {
      send.disabled = false;
      said.textContent = t("msg.fail");
    }
  });
  show(...chatHead(h("a", { href: "/chat" },
    t("chat.h"))),
  h("h1", {}, t("chat.newh")),
  h("p", { class: "sub" }, t("chat.what")),
  kinds, form);
}

// one conversation: its messages, a box to write;
// for the admin also who wrote, the status, the
// switch to write as the site, themself or the bot
async function chatThread(user, id) {
  const admin = isAdmin();
  const up = admin
    ? h("a", { href: "/admin" }, t("ad.h1"))
    : h("a", { href: "/chat" }, t("chat.h"));
  let c;
  let who = null;
  try {
    c = chatOf(await chatCall("GET", "chats/" + id));
    if (admin && c.uid !== user.uid) {
      await need("admin");
      who = await chatCall("GET", "profiles/" + c.uid)
        .then(adminProfile, () => null);
    }
  } catch (e) {
    show(...chatHead(up), h("h1", {}, t("chat.h")),
      h("p", { class: "empty" }, t("chat.gone")));
    return;
  }
  document.title = c.title + " · " + NAME;
  // the admin's side: their own messages, and
  // the reader's on the left
  const mineSide = (p) => admin && c.uid !== user.uid
    ? p.by !== "user" : p.by === "user";
  const reader = admin && c.uid !== user.uid
    ? (who && who.name) || t("chat.reader") : null;
  const msgs = h("div", { class: "chat-msgs" });
  let lastDay = "";
  for (const p of c.posts) {
    const d = chatIso(p.t);
    if (d !== lastDay) {
      msgs.append(h("p", { class: "chat-day" },
        chatDayLine(p.t)));
      lastDay = d;
    }
    msgs.append(h("div", { class: "chat-msg "
      + (mineSide(p) ? "me" : "them")
      + (p.by === "bot" ? " bot" : "") },
    h("p", { class: "chat-who" },
      ...chatWho(p, mineSide(p) ? null : reader)),
    h("p", { class: "chat-text" }, p.text),
    h("p", { class: "chat-at" }, chatTime(p.t))));
  }
  const status = h("span", { class: "chat-tag "
    + c.status }, t("chat.st." + c.status));
  const parts = [h("h1", {}, c.title),
    h("p", { class: "chat-tags" },
      h("span", { class: "chat-tag" },
        t("chat.k." + c.kind)), status,
      c.page && c.page.startsWith("/")
        ? h("a", { href: c.page }, t("chat.place"))
        : null)];
  if (admin && c.uid !== user.uid) {
    parts.push(chatAdminBar(c, who, status));
  }
  const full = c.posts.length >= CHAT_MAX.posts;
  const end = full ? h("p", { class: "empty" },
    t("chat.full"))
    : chatReply(c, user, admin && c.uid !== user.uid);
  show(...chatHead(up), ...parts, msgs, end);
  // the newest messages, and the box to write
  // clear of the tab bar
  end.scrollIntoView({ block: "center" });
  // seen: how many messages, once
  chatSeenHere(c.id);
  const key = admin && c.uid !== user.uid
    ? "seenAdmin" : "seenUser";
  if (c[key] < c.posts.length) {
    chatCall("POST", ":commit", chatSetBody(c.id,
      { [key]: c.posts.length })).catch(() => {});
  }
}

// the admin's bar: the reader, the status, delete
function chatAdminBar(c, who, tag) {
  const sel = h("select", { "aria-label":
    t("chat.status") }, CHAT_STATUS.map((s) =>
    h("option", { value: s, selected: s === c.status
      ? "" : null }, t("chat.st." + s))));
  sel.addEventListener("change", async () => {
    sel.disabled = true;
    try {
      await chatCall("POST", ":commit", chatSetBody(c.id,
        { status: sel.value }));
      c.status = sel.value;
      tag.className = "chat-tag " + c.status;
      tag.textContent = t("chat.st." + c.status);
    } catch (e) {
      sel.value = c.status;
    }
    sel.disabled = false;
  });
  const del = h("button", { type: "button",
    class: "icon-btn" }, t("delete"));
  del.addEventListener("click", async () => {
    if (!confirm(t("delete") + "?")) return;
    del.disabled = true;
    try {
      await chatCall("DELETE", "chats/" + c.id);
      goTo("/admin");
    } catch (e) {
      del.disabled = false;
    }
  });
  return h("div", { class: "chat-admin" },
    h("p", { class: "chat-from" },
      who ? [who.name, who.email, c.lang]
        .filter(Boolean).join(" · ")
        : c.uid),
    h("div", { class: "actions" }, sel, del));
}

// the box to write; the admin picks who writes:
// the site, themself (their Google name), the bot
function chatReply(c, user, admin) {
  const text = h("textarea", { rows: "2",
    maxlength: String(CHAT_MAX.text),
    "aria-label": t("chat.write"),
    placeholder: t("chat.write") });
  const send = h("button", { type: "submit",
    class: "icon-btn primary" }, t("chat.send"));
  const said = h("p", { class: "msg-said",
    role: "status" });
  const myName = chatCut(user.displayName
    || (syncState() || {}).name, CHAT_MAX.name);
  let as = "site";
  try {
    const v = localStorage.getItem(CHAT_AS);
    if (["site", "admin", "bot"].includes(v)) as = v;
  } catch (e) {}
  const seg = h("span", { class: "chat-seg",
    role: "group", "aria-label": t("chat.as") });
  const drawSeg = () => seg.replaceChildren(
    ...[["site", CHAT_SITE], ["admin",
      myName || t("chat.admin")],
    ["bot", CHAT_BOT]].map(([k, label]) => {
      const b = h("button", { type: "button",
        "aria-pressed": String(k === as) }, label);
      b.addEventListener("click", () => {
        as = k;
        try {
          localStorage.setItem(CHAT_AS, k);
        } catch (e) {}
        drawSeg();
      });
      return b;
    }));
  drawSeg();
  const form = h("form", { class: "chat-reply" },
    admin ? h("p", { class: "chat-as" },
      t("chat.as"), seg) : null,
    h("div", { class: "chat-box" }, text, send),
    said);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!text.value.trim()) {
      said.textContent = t("chat.empty");
      text.focus();
      return;
    }
    send.disabled = true;
    said.textContent = t("msg.sending");
    const p = chatPost(admin ? as : "user",
      text.value, myName);
    // the reader's message opens it again; the
    // admin's answers it, if it was open
    const set = admin
      ? { status: c.status === "open" ? "answered"
        : c.status, seenAdmin: c.posts.length + 1 }
      : { status: "open",
        seenUser: c.posts.length + 1 };
    try {
      await chatCall("POST", ":commit",
        chatAddBody(c.id, p, set));
      await chatThread(user, c.id);
    } catch (err) {
      send.disabled = false;
      said.textContent = t("msg.fail");
    }
  });
  return form;
}

// the admin's list of every conversation, on
// /admin; people: the profiles, for the names
async function adminChats(people) {
  await need("visits");
  let list;
  try {
    list = await chatAll();
  } catch (e) {
    return h("section", { class: "vs-sec" },
      termHead(t("chat.h")),
      h("p", { class: "empty" },
        t("ad.fail", e.message)));
  }
  const names = new Map(Array.isArray(people)
    ? people.map((p) => [p.uid, p.name]) : []);
  const me = (syncState() || {}).uid;
  if (me) chatSave(me, list);
  const fresh = list.filter((c) =>
    chatUnread(c, c.uid === me)).length;
  return h("section", { class: "vs-sec" },
    termHead(t("chat.h"), fresh
      ? t("chat.unread", fresh) : null),
    list.length ? chatRows(list, false, names)
      : h("p", { class: "empty" }, t("chat.none")));
}
