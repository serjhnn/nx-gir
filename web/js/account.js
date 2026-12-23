// nx-gir web: accounts. Sign in with Google
// (Firebase Authentication, vendor/firebase/), and
// what this browser keeps of the reader (SYNCED in
// js/core.js: bookmarks and notes, where each book
// was left, the starred books) is kept in Firestore
// too, one document a key of localStorage:
// users/<uid>/data/<key> = {k: key, v: its JSON
// text, t: when it was changed, ms}. The rules are
// firestore.rules: each reader reads and writes only
// their own. Firestore by its REST API, so its SDK
// is not loaded. Loaded when Settings opens or the
// reader is signed in here (need("account")); on the
// published site only (ACCOUNTS). notes/dev/web.md.
"use strict";

const FIREBASE = {
  apiKey: "AIzaSyCwP9wiOuII-ROfLJh2Kd98nFP52Ajig_I",
  authDomain: "nxgir-b55d0.firebaseapp.com",
  projectId: "nxgir-b55d0",
  appId: "1:372826009034:web:7fd035e6d9b797dd38b333",
};
const FB_FILES = [
  "vendor/firebase/firebase-app-compat.js",
  "vendor/firebase/firebase-auth-compat.js",
];
// the documents, as named in a write
const DOCS = "projects/" + FIREBASE.projectId
  + "/databases/(default)/documents/";
const STORE = "https://firestore.googleapis.com/v1/"
  + DOCS;
// the keys of SYNCED as they were before signing
// in (JSON {key: value}), put back on signing out
const GUEST_KEY = "nxgir-guest";
// the most writes in one request (documents:commit)
const BATCH = 500;
// and the most bytes in one sent as the page is
// left (fetch keepalive: 64 KB in all)
const KEEP_MAX = 60000;
// a change is sent this long after the last one
const SEND_AFTER = 2000;
// Keys of the reading itself (where each book was
// left, the log of /me) change all the time while
// a book is read: not sent on each change, but at
// most every LAZY_EVERY, and when the page is
// hidden if HIDE_GAP has passed since the last
// send (a change of any other key sends them
// too). Each document written counts in
// Firestore's daily limit.
const SEND_LAZY = ["nxgir-read:", "nxgir-log:"];
const LAZY_EVERY = 600000;
const HIDE_GAP = 120000;
// taken again from the account when the page is
// shown, at most this often
const TAKE_EVERY = 30000;
// every document of the account taken at most this
// often (and at the first sync), which also finds
// those gone from it; in between only those
// changed since the newest seen (seen), less SKEW
// for a device whose clock is a little behind
const FULL_EVERY = 86400000;
const SKEW = 600000;

const acc = {
  auth: null, // firebase.auth(), once loaded
  ready: null, // its promise
  state: "", // "busy", "ok", "fail"
  timer: 0,
  lazy: 0, // the timer of the keys of SEND_LAZY
  sent: 0, // when last sent
  started: false, // accountStart() done
  taken: 0, // when last taken from the account
  box: null, // the part of Settings shown
  list: null, // the menu of the account button
};

function loadScript(src) {
  return new Promise((ok, fail) => {
    const s = document.createElement("script");
    s.src = src;
    s.onload = ok;
    s.onerror = () => {
      s.remove();
      fail(new Error(t("error")));
    };
    document.head.append(s);
  });
}

// Firebase loaded, and who is signed in known
function accountReady() {
  if (!acc.ready) {
    acc.ready = (async () => {
      for (const f of FB_FILES) await loadScript(f);
      firebase.initializeApp(FIREBASE);
      acc.auth = firebase.auth();
      await new Promise((ok) => {
        const off = acc.auth.onAuthStateChanged(
          () => {
            off();
            ok();
          });
      });
      acc.auth.onAuthStateChanged(userChanged);
    })().catch((e) => {
      acc.ready = null;
      throw e;
    });
  }
  return acc.ready;
}

// at the start of the app, when signed in here,
// or when signed in now
function accountStart() {
  accountReady().catch(() => {});
  if (acc.started) return;
  acc.started = true;
  afterChange = sendSoon;
  document.addEventListener("visibilitychange",
    () => {
      if (document.visibilityState === "hidden") {
        sendNow(true);
      } else if (Date.now() - acc.taken
        > TAKE_EVERY) {
        whenIdle(sync);
      }
    });
  window.addEventListener("online",
    () => whenIdle(sync));
}

function saveState(s) {
  try {
    if (s) {
      localStorage.setItem(SYNC_KEY,
        JSON.stringify(s));
    } else {
      localStorage.removeItem(SYNC_KEY);
    }
  } catch (e) {}
}

// the keys of SYNCED here, removed: {key: value}
function takeSynced() {
  const out = {};
  for (const k of syncedHere()) {
    try {
      out[k] = localStorage.getItem(k);
      localStorage.removeItem(k);
    } catch (e) {}
  }
  return out;
}

// Signed in: what the browser has is set aside
// (GUEST_KEY) and the account's is taken in its
// place (sync()). Set aside already (another
// account was signed in here): what is here is
// that account's, dropped. False if there was no
// room to set it aside: all left as it was.
function toAccount() {
  let kept = null;
  try {
    kept = localStorage.getItem(GUEST_KEY);
  } catch (e) {}
  const had = takeSynced();
  if (kept === null) {
    try {
      localStorage.setItem(GUEST_KEY,
        JSON.stringify(had));
    } catch (e) {
      for (const k of Object.keys(had)) {
        try {
          localStorage.setItem(k, had[k]);
        } catch (e2) {}
      }
      return false;
    }
  }
  redraw(Object.keys(had));
  return true;
}

// Signed out: the account's is removed and what
// the browser had before is put back, as it was
// (GUEST_KEY kept if any of it could not be)
function toGuest() {
  let kept = {};
  try {
    kept = JSON.parse(
      localStorage.getItem(GUEST_KEY) || "{}")
      || {};
  } catch (e) {}
  const keys = Object.keys(takeSynced());
  let all = true;
  for (const k of Object.keys(kept)) {
    if (!isSynced(k)) continue;
    try {
      localStorage.setItem(k, kept[k]);
      keys.push(k);
    } catch (e) {
      all = false;
    }
  }
  if (all) {
    try {
      localStorage.removeItem(GUEST_KEY);
    } catch (e) {}
  }
  saveState(null);
  redraw([...new Set(keys)]);
}

async function userChanged(user) {
  const s = syncState();
  if (!user) {
    // signed out, here or by Firebase
    if (s) toGuest();
    drawAccount();
    return;
  }
  const name = user.displayName || user.email || "";
  if (!s || s.uid !== user.uid) {
    // new here: the account's alone, what the
    // browser had set aside
    if (!toAccount()) {
      alert(t("acc.fail"));
      await acc.auth.signOut();
      return;
    }
    saveState({ uid: user.uid, name, t: {}, up: {} });
  } else if (s.name !== name) {
    saveState({ ...s, name });
  }
  drawAccount();
  accountStart();
  await sync();
  whenIdle(() => profileSend(user));
}

// -- the reader's profile --

// profiles/<uid>, for the admin's list of readers
// (js/admin.js; firestore.rules lets only the
// admin read it): the name, e-mail and language
// of the site; when first and last seen (ms), and
// on how many days. Sent once a day from each
// browser; PROFILE_SENT keeps the uid and the day.
const PROFILE_SENT = "nxgir-profile";
async function profileSend(user) {
  const today = new Date().toISOString()
    .slice(0, 10);
  const mark = user.uid + " " + today;
  try {
    if (localStorage.getItem(PROFILE_SENT)
      === mark) return;
  } catch (e) {}
  const now = { integerValue: String(Date.now()) };
  const str = (v) => ({ stringValue: v || "" });
  try {
    await call("POST", ":commit", { writes: [{
      update: { name: DOCS + "profiles/" + user.uid,
        fields: { name: str(user.displayName),
          email: str(user.email),
          lang: str(LANG) } },
      updateMask: { fieldPaths:
        ["name", "email", "lang"] },
      // kept the smallest, the largest, one more
      updateTransforms: [
        { fieldPath: "first", minimum: now },
        { fieldPath: "last", maximum: now },
        { fieldPath: "days",
          increment: { integerValue: "1" } }],
    }] });
    localStorage.setItem(PROFILE_SENT, mark);
  } catch (e) {
    // tried again on the next page loaded
  }
}

// -- the sync --

// is k one of the keys kept in the account
function isSynced(k) {
  return SYNCED.some((p) => p.endsWith(":")
    ? k.startsWith(p) : k === p);
}

function syncedHere() {
  const keys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (isSynced(k)) keys.push(k);
    }
  } catch (e) {}
  return keys;
}

// the id of the document of a key: no "/" in it
function docId(k) {
  return encodeURIComponent(k).replace(/%/g, "~");
}

async function call(method, path, body, keep) {
  const user = acc.auth && acc.auth.currentUser;
  if (!user) throw new Error(t("error"));
  const token = await user.getIdToken();
  // documents:commit, or a document
  const url = path.startsWith(":")
    ? STORE.slice(0, -1) + path : STORE + path;
  const r = await fetch(url, {
    method,
    headers: { Authorization: "Bearer " + token,
      "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
    keepalive: !!keep,
  });
  if (!r.ok) throw new Error(String(r.status));
  return r.json();
}

// a document of the account as {k, v, t, id}, or
// null
function docOf(doc) {
  const f = (doc && doc.fields) || {};
  if (!f.k || !f.v || !f.t) return null;
  return { k: f.k.stringValue, v: f.v.stringValue,
    t: Number(f.t.integerValue),
    id: doc.name.split("/").pop() };
}

// every document of the account: [{k, v, t}].
// Each one is a read (Firestore's limits): so only
// at the first sync and once a day (FULL_EVERY);
// in between, takeChanged()
async function takeAll(uid) {
  const out = [];
  let page = "";
  do {
    const d = await call("GET", "users/" + uid
      + "/data?pageSize=300"
      + (page ? "&pageToken="
        + encodeURIComponent(page) : ""));
    for (const doc of d.documents || []) {
      const x = docOf(doc);
      if (x) out.push(x);
    }
    page = d.nextPageToken || "";
  } while (page);
  return out;
}

// the documents changed after since (t, ms): a
// read each, and one if none
async function takeChanged(uid, since) {
  const rows = await call("POST", "users/" + uid
    + ":runQuery", { structuredQuery: {
    from: [{ collectionId: "data" }],
    where: { fieldFilter: {
      field: { fieldPath: "t" },
      op: "GREATER_THAN",
      value: { integerValue: String(since) } } },
  } });
  return (Array.isArray(rows) ? rows : [])
    .map((r) => docOf(r.document)).filter(Boolean);
}

// Two values of key k, here and in the account,
// both changed since they were last the same: put
// together (JSON texts). Bookmarks, notes and
// stars: all of both; where a book was left: the
// later.
function mergeValue(k, here, there) {
  let a;
  let b;
  try {
    a = JSON.parse(here);
    b = JSON.parse(there);
  } catch (e) {
    return there;
  }
  const both = (x, y) => {
    const seen = new Set();
    return x.concat(y).filter((i) => {
      const s = JSON.stringify(i);
      if (seen.has(s)) return false;
      seen.add(s);
      return true;
    });
  };
  if (k.startsWith("nxgir-marks:")) {
    const pos = (p, q) => p[0] - q[0] || p[1] - q[1];
    return JSON.stringify({
      marks: both(a?.marks || [], b?.marks || [])
        .sort(pos),
      notes: both(a?.notes || [], b?.notes || [])
        .sort((p, q) => pos(p.pos, q.pos)),
    });
  }
  if (k === "nxgir-stars") {
    return JSON.stringify(both(
      Array.isArray(a) ? a : [],
      Array.isArray(b) ? b : []));
  }
  // the log (logRead() in js/core.js): each
  // count the larger, as counts only grow
  if (k.startsWith("nxgir-log:")) {
    return JSON.stringify(logJoin(a, b));
  }
  // saved searches: both, one of each address
  // (this browser's, if renamed), the newest first
  if (k === "nxgir-searches") {
    const out = new Map();
    for (const x of [].concat(
      Array.isArray(a) ? a : [],
      Array.isArray(b) ? b : [])) {
      if (x && x.href && !out.has(x.href)) {
        out.set(x.href, x);
      }
    }
    return JSON.stringify([...out.values()]
      .sort((x, y) => (y.t || 0) - (x.t || 0)));
  }
  return (a?.t || 0) >= (b?.t || 0) ? here : there;
}

// two copies of a month's log joined: each count
// the larger of the two (the counts only grow)
function logJoin(a, b) {
  const num = (x) => typeof x === "number";
  if (num(a) || num(b)) {
    return Math.max(num(a) ? a : 0, num(b) ? b : 0);
  }
  const obj = (x) => x && typeof x === "object"
    && !Array.isArray(x) ? x : {};
  const out = {};
  for (const k of new Set([...Object.keys(obj(a)),
    ...Object.keys(obj(b))])) {
    out[k] = logJoin(obj(a)[k], obj(b)[k]);
  }
  return out;
}

// Take what changed in the account, put together
// what changed on both sides, then send what
// changed here. Each key: t, changed here; up, as
// it was last in the account (s in js/core.js).
async function sync() {
  const user = acc.auth && acc.auth.currentUser;
  const s0 = syncState();
  if (!user || !s0 || s0.uid !== user.uid) return;
  acc.taken = Date.now();
  setAccState("busy");
  const full = !s0.full || !s0.seen
    || Date.now() - s0.full > FULL_EVERY;
  let docs;
  try {
    docs = full ? await takeAll(user.uid)
      : await takeChanged(user.uid, s0.seen - SKEW);
  } catch (e) {
    setAccState("fail");
    return;
  }
  // changes made here while it was taken count
  const s = syncState();
  if (!s || s.uid !== user.uid) return;
  const touched = [];
  const there = new Set();
  const put = (k, v) => {
    try {
      localStorage.setItem(k, v);
      touched.push(k);
    } catch (e) {}
  };
  for (const d of docs) {
    if (!isSynced(d.k)) continue;
    there.add(d.k);
    s.seen = Math.max(s.seen || 0, d.t);
    if (d.t === s.up[d.k]) continue;
    let here = null;
    try {
      here = localStorage.getItem(d.k);
    } catch (e) {}
    const dirty = here !== null
      && (s.t[d.k] || 0) !== (s.up[d.k] || 0);
    if (!dirty) {
      if (here !== d.v) put(d.k, d.v);
      s.t[d.k] = s.up[d.k] = d.t;
      continue;
    }
    const v = mergeValue(d.k, here, d.v);
    if (v !== here) put(d.k, v);
    s.up[d.k] = d.t;
    s.t[d.k] = v === d.v ? d.t
      : Math.max(Date.now(), d.t + 1);
  }
  // kept here and not in the account: sent (known
  // only from all of it)
  if (full) {
    for (const k of syncedHere()) {
      if (there.has(k)) continue;
      delete s.up[k];
      if (!s.t[k]) s.t[k] = Date.now();
    }
    s.full = Date.now();
    if (!s.seen) s.seen = 1;
  }
  saveState(s);
  if (touched.length) redraw(touched);
  await sendNow(false);
}

// changes made here: sent a little later, all
// together
function sendSoon() {
  clearTimeout(acc.timer);
  acc.timer = setTimeout(() => sendNow(false),
    SEND_AFTER);
}

// writes in groups for documents:commit: at most
// BATCH each, and with keep under KEEP_MAX bytes
function inBatches(writes, keep) {
  const out = [];
  let cur = [];
  let size = 0;
  const bytes = new TextEncoder();
  for (const w of writes) {
    const n = bytes.encode(JSON.stringify(w))
      .length + 1;
    if (cur.length && (cur.length >= BATCH
      || (keep && size + n > KEEP_MAX))) {
      out.push(cur);
      cur = [];
      size = 0;
    }
    cur.push(w);
    size += n;
  }
  if (cur.length) out.push(cur);
  return out;
}

// the name of a key's document, in a write
function docName(uid, k) {
  return DOCS + "users/" + uid + "/data/"
    + docId(k);
}

function isLazy(k) {
  return SEND_LAZY.some((p) => k.startsWith(p));
}

// only keys of SEND_LAZY changed: sent now (due), or
// later, by the timer acc.lazy
function lazyDue(keep, force) {
  const gap = Date.now() - acc.sent;
  if (force || gap >= (keep ? HIDE_GAP : LAZY_EVERY)) {
    return true;
  }
  if (!acc.lazy) {
    acc.lazy = setTimeout(() => {
      acc.lazy = 0;
      sendNow(false, true);
    }, LAZY_EVERY - gap);
  }
  return false;
}

// send each key changed here since it was last in
// the account, all in one request (or a few:
// inBatches()); keep: the page is being left;
// force: the keys of SEND_LAZY too, however soon
async function sendNow(keep, force) {
  clearTimeout(acc.timer);
  const user = acc.auth && acc.auth.currentUser;
  const s = syncState();
  if (!user || !s || s.uid !== user.uid) return;
  const out = [];
  for (const k of Object.keys(s.t)) {
    if (s.t[k] === s.up[k]) continue;
    let v = null;
    try {
      v = localStorage.getItem(k);
    } catch (e) {}
    if (v !== null) out.push({ k, v, t: s.t[k] });
  }
  if (!out.length) {
    setAccState("ok");
    return;
  }
  if (out.every((w) => isLazy(w.k))
    && !lazyDue(keep, force)) {
    return;
  }
  clearTimeout(acc.lazy);
  acc.lazy = 0;
  acc.sent = Date.now();
  setAccState("busy");
  let failed = false;
  let gone = false;
  const send = async (part) => {
    try {
      await call("POST", ":commit", {
        writes: part.map((w) => ({ update: {
          name: docName(user.uid, w.k),
          fields: {
            k: { stringValue: w.k },
            v: { stringValue: w.v },
            t: { integerValue: String(w.t) },
          } } })),
      }, keep);
    } catch (e) {
      failed = true;
      return;
    }
    // what changed here while it was sent is sent
    // next time
    const now = syncState();
    if (!now || now.uid !== user.uid) {
      gone = true;
      return;
    }
    for (const w of part) now.up[w.k] = w.t;
    saveState(now);
  };
  // all at once: the page may be going
  await Promise.all(inBatches(out, keep).map(send));
  if (gone) return;
  setAccState(failed ? "fail" : "ok");
  if (failed && !keep) {
    acc.timer = setTimeout(
      () => sendNow(false, true), 30000);
  }
}

// what was taken from the account shown: the open
// book's bookmarks and notes; a page that puts it
// in place itself (the Library: onSynced()); else
// the page drawn again, if it shows any of it
// (SY in js/core.js)
function redraw(keys) {
  if (R.name) {
    if (keys.includes("nxgir-marks:" + R.name)
      && R.wsel) {
      const own = localPlaces(R.name);
      R.marks = own.marks;
      R.notes = own.notes;
      decorate();
    }
    return;
  }
  if (SY.fn) SY.fn(keys);
  else if (SY.used) route();
}

// -- the part of Settings, the menu --

function setAccState(st) {
  acc.state = st;
  for (const box of [acc.box, acc.list]) {
    const el = box && box.querySelector(
      ".acc-state");
    if (el) el.textContent = stateText();
  }
}

function stateText() {
  return acc.state ? t("acc." + acc.state) : "";
}

// the part "Account" of Settings, in box: filled
// when Firebase is loaded
function accountPart(box) {
  acc.box = box;
  box.replaceChildren(h("p", { class: "acc-note" },
    t("acc.wait")));
  accountReady().then(drawAccount, () => {
    box.replaceChildren(h("p",
      { class: "acc-note" }, t("acc.nonet")));
  });
}

// the menu of the account button (drawAccButton()
// in js/core.js): sign in, or who is signed in,
// sign out and delete; Firebase is loaded on the
// first click, so the popup of Google opens on the
// second, from the menu
function accountMenu() {
  if (!acc.list) {
    acc.list = h("div", {
      class: "font-list acc-list", role: "menu",
      "aria-label": t("acc.h"), hidden: "" });
    accMenu.append(acc.list);
    window.addEventListener("langchange", () => {
      menuOpen(false);
      drawAccount();
    });
  }
  menuOpen(acc.list.hidden);
}

function menuAway(e) {
  if (!accMenu.contains(e.target)) menuOpen(false);
}

function menuKeys(e) {
  if (e.key === "Escape") {
    menuOpen(false);
    accButton.focus();
  }
}

// listeners only while open
function menuOpen(on) {
  const list = acc.list;
  if (!list) return;
  if (on && !acc.auth) {
    list.replaceChildren(h("p",
      { class: "acc-note" }, t("acc.wait")));
    accountReady().then(drawAccount, () => {
      list.replaceChildren(h("p",
        { class: "acc-note" }, t("acc.nonet")));
    });
  } else if (on) {
    drawAccount();
  }
  list.hidden = !on;
  accButton.setAttribute("aria-expanded",
    String(on));
  const go = on ? "addEventListener"
    : "removeEventListener";
  document[go]("pointerdown", menuAway);
  document[go]("keydown", menuKeys);
  if (on) {
    const first = list.querySelector("button");
    if (first) first.focus({ preventScroll: true });
  }
}

function drawAccount() {
  drawAccButton();
  if (!acc.auth) return;
  for (const box of [acc.box, acc.list]) {
    if (box && box.isConnected) drawAccountIn(box);
  }
}

function drawAccountIn(box) {
  const user = acc.auth.currentUser;
  if (!user) {
    const b = h("button", { type: "button",
      class: "set-row acc-in" },
    h("span", { class: "set-name" }, t("acc.in"),
      h("small", {}, t("acc.why"))),
    h("span", { "aria-hidden": "true" }, "›"));
    b.addEventListener("click", signIn);
    box.replaceChildren(b,
      h("p", { class: "acc-note" }, t("acc.note")));
    return;
  }
  const out = btn(t("acc.out"), signOut,
    { class: "link-btn" });
  const del = btn(t("acc.del"), deleteAccount,
    { class: "link-btn danger" });
  const me = h("a", { href: "/me",
    class: "set-row acc-me" },
  h("span", { class: "set-name" }, t("nav.me"),
    h("small", {}, t("me.why"))),
  h("span", { "aria-hidden": "true" }, "›"));
  me.addEventListener("click", () => menuOpen(false));
  box.replaceChildren(
    h("div", { class: "set-line acc-who" },
      h("span", { class: "set-name" },
        user.displayName || user.email || "",
        h("small", {}, user.email || "")),
      h("small", { class: "acc-state",
        "aria-live": "polite" }, stateText())),
    me,
    h("p", { class: "acc-note" }, t("acc.kept")),
    h("div", { class: "acc-btns" }, out, del));
}

// the popup opens from the click itself: Firebase
// is loaded by then (accountPart())
function signIn() {
  if (!acc.auth) return;
  const p = new firebase.auth.GoogleAuthProvider();
  acc.auth.signInWithPopup(p).catch((e) => {
    if (e && e.code === "auth/popup-closed-by-user") {
      return;
    }
    alert(t("acc.fail"));
  });
}

async function signOut() {
  await sendNow(false);
  await acc.auth.signOut();
}

// yes or no, before the account is deleted
function askDelete() {
  return new Promise((done) => {
    const box = h("dialog", { class: "ask" });
    const end = (yes) => {
      box.close();
      box.remove();
      done(yes);
    };
    const no = h("button", { type: "button",
      class: "icon-btn" }, t("cancel"));
    const yes = h("button", { type: "button",
      class: "icon-btn danger" }, t("acc.del"));
    no.addEventListener("click", () => end(false));
    yes.addEventListener("click", () => end(true));
    box.append(h("div", { class: "ask-card",
      lang: LANG },
    h("h2", {}, t("acc.delq")),
    h("p", { class: "ask-note" }, t("acc.delnote")),
    h("div", { class: "ask-btns" }, no, yes)));
    box.addEventListener("click", (e) => {
      if (e.target === box) end(false);
    });
    box.addEventListener("cancel", (e) => {
      e.preventDefault();
      end(false);
    });
    document.body.append(box);
    box.showModal();
    no.focus();
  });
}

// everything in the account, then the account;
// the browser back to what it had before (toGuest())
async function deleteAccount() {
  const user = acc.auth.currentUser;
  if (!user || !(await askDelete())) return;
  setAccState("busy");
  try {
    const docs = (await takeAll(user.uid)).map(
      (d) => ({ delete: DOCS + "users/" + user.uid
        + "/data/" + d.id }));
    // and the profile (profileSend())
    docs.push({ delete: DOCS + "profiles/"
      + user.uid });
    for (const part of inBatches(docs, false)) {
      await call("POST", ":commit",
        { writes: part });
    }
    try {
      await user.delete();
    } catch (e) {
      if (e.code !== "auth/requires-recent-login") {
        throw e;
      }
      const p = new firebase.auth.GoogleAuthProvider();
      await user.reauthenticateWithPopup(p);
      await user.delete();
    }
  } catch (e) {
    setAccState("fail");
    alert(t("acc.fail"));
    return;
  }
  // unless Firebase's signing out did it
  if (syncState()) toGuest();
  acc.state = "";
  drawAccount();
}
