// nx-gir web: the page /admin, for the site's
// admin only (ADMIN in js/core.js). What really
// keeps the readers' profiles to the admin is
// firebase/firestore.rules (the same uid there);
// this page only hides itself from others. On it:
// the readers' chats (chats/, js/chat.js), the
// messages sent from the site (messages/),
// the visit counter's totals (data/visits.json),
// the readers who signed in (profiles/<uid>,
// written by profileSend() in js/account.js) and
// the switch that stops the counting in this
// browser. Loaded when it opens (need("admin"));
// it loads js/account.js and js/visits.js.
"use strict";

const AD_DAY = 86400000;
// "new" and "active": in the last this many days
const AD_RECENT = 7;

// every profile, the last seen first:
// [{uid, name, email, lang, first, last, days}]
async function adminProfiles() {
  await need("account");
  const out = [];
  let page = "";
  do {
    const d = await call("GET",
      "profiles?pageSize=300" + (page
        ? "&pageToken=" + encodeURIComponent(page)
        : ""));
    for (const doc of d.documents || []) {
      out.push(adminProfile(doc));
    }
    page = d.nextPageToken || "";
  } while (page);
  return out.sort((a, b) => b.last - a.last);
}

// a document of profiles/ as Firestore's REST API
// gives it
function adminProfile(doc) {
  const f = doc.fields || {};
  const s = (k) => (f[k] && f[k].stringValue) || "";
  const n = (k) => Number(f[k]
    && f[k].integerValue) || 0;
  return { uid: doc.name.split("/").pop(),
    name: s("name"), email: s("email"),
    lang: s("lang"), first: n("first"),
    last: n("last"), days: n("days") };
}

// how many of the profiles came first on each of
// the last n days: [[iso day, count]], oldest first
function adminJoined(list, n, now) {
  const days = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now - i * AD_DAY);
    days.push([d.toISOString().slice(0, 10), 0]);
  }
  const at = new Map(days.map((d, i) => [d[0], i]));
  for (const p of list) {
    if (!p.first) continue;
    const k = new Date(p.first).toISOString()
      .slice(0, 10);
    if (at.has(k)) days[at.get(k)][1]++;
  }
  return days;
}

// a time in ms as a day, with the year
function adminDay(ms) {
  return ms ? day(new Date(ms).toISOString()
    .slice(0, 10), true) : "–";
}

// a link to another site, in a new tab
function adminOut(href, name, note) {
  return h("a", { class: "set-row", href,
    target: "_blank", rel: "noopener" },
  h("span", { class: "set-name" }, name,
    note ? h("small", {}, note) : null),
  h("span", { "aria-hidden": "true" }, "↗"));
}

// the switch of the counter in this browser
// (notCounted(), NOCOUNT in js/core.js)
function adminCountSwitch() {
  const b = h("button", { type: "button",
    class: "set-row", role: "switch" });
  const draw = () => {
    const on = !notCounted();
    b.setAttribute("aria-checked", String(on));
    b.replaceChildren(
      h("span", { class: "set-name" },
        t("ad.count"), h("small", {},
          t(on ? "ad.counted" : "ad.notcounted"))),
      h("span", { class: "set-switch",
        "aria-hidden": "true" }));
  };
  b.addEventListener("click", () => {
    try {
      if (notCounted()) {
        localStorage.removeItem(NOCOUNT);
      } else {
        localStorage.setItem(NOCOUNT, "1");
      }
    } catch (e) {}
    draw();
  });
  draw();
  return b;
}

// a reader, one line: name, e-mail, when
function adminUser(p) {
  return h("li", {},
    h("span", { class: "ad-name" },
      p.name || p.email || p.uid),
    p.email && p.name ? h("small",
      { class: "ad-mail" }, p.email) : null,
    h("small", { class: "ad-when" },
      t("ad.since", adminDay(p.first))
      + " · " + t("ad.seen", adminDay(p.last))
      + " · " + t("ad.ndays", p.days)
      + (p.lang ? " · " + p.lang : "")));
}

// the readers' card: totals, sign-ups a day, the
// list with a box to find one in it
async function adminUsers(list) {
  await need("visits");
  const now = Date.now();
  const recent = (ms) => now - ms
    < AD_RECENT * AD_DAY;
  const tile = (n, label) => h("div",
    { class: "vs-tile" },
    h("b", {}, String(n)), h("span", {}, label));
  const joined = adminJoined(list, 30, now);
  const ol = h("ol", { class: "ad-users" });
  const find = h("input", { type: "search",
    class: "ad-find", placeholder: t("ad.find"),
    "aria-label": t("ad.find") });
  const fill = () => {
    const q = find.value.trim().toLowerCase();
    const got = list.filter((p) => !q
      || (p.name + " " + p.email).toLowerCase()
        .includes(q));
    ol.replaceChildren(...got.map(adminUser));
  };
  find.addEventListener("input", fill);
  fill();
  return h("section", { class: "vs-sec" },
    termHead(t("ad.users")),
    h("div", { class: "vs-tiles" },
      tile(list.length, t("ad.total")),
      tile(list.filter((p) => recent(p.first))
        .length, t("ad.new", AD_RECENT)),
      tile(list.filter((p) => recent(p.last))
        .length, t("ad.active", AD_RECENT))),
    h("p", { class: "term-spark",
      title: t("ad.joined"),
      "aria-label": t("ad.joined") },
    spark(joined)),
    list.length ? find : h("p", { class: "empty" },
      t("ad.nousers")),
    ol);
}

// -- messages --
// Write to us and the reader's error reports
// (sendMessage() in js/core.js): messages/<id>.
// The time this browser last showed them is kept
// in it, to mark the newer ones.
const AD_SEEN = "nxgir-ad-seen";

// every message, the newest first: [{id, text,
// page, lang, kind, uid, t}]
async function adminMessages() {
  await need("account");
  const out = [];
  let page = "";
  do {
    const d = await call("GET",
      "messages?pageSize=300" + (page
        ? "&pageToken=" + encodeURIComponent(page)
        : ""));
    for (const doc of d.documents || []) {
      out.push(adminMessage(doc));
    }
    page = d.nextPageToken || "";
  } while (page);
  return out.sort((a, b) => b.t - a.t);
}

// a document of messages/ as Firestore's REST API
// gives it
function adminMessage(doc) {
  const f = doc.fields || {};
  const s = (k) => (f[k] && f[k].stringValue) || "";
  const at = f.t && f.t.timestampValue;
  return { id: doc.name.split("/").pop(),
    text: s("text"), page: s("page"),
    lang: s("lang"), kind: s("kind") || "msg",
    uid: s("uid"), email: s("email"),
    t: at ? Date.parse(at) : 0 };
}

// who sent a message: their name and e-mail (a
// link to write back), else their uid; a guest's
// wish: the e-mail they gave, if any
function adminSender(uid, p, email) {
  const mail = (e) => h("a", { href: "mailto:"
    + e }, e);
  if (!uid) {
    return email ? h("p", { class: "ad-who" },
      mail(email)) : null;
  }
  return h("p", { class: "ad-who" },
    p && p.name ? h("b", {}, p.name) : null,
    p && p.name && p.email ? " · " : null,
    p && p.email ? h("a", { href: "mailto:"
      + p.email }, p.email) : null,
    !p ? h("code", {}, uid) : null);
}

// the messages' card: the new ones marked, each
// with who (their profile, by uid: people, a list
// of adminProfiles(), or an error), when, where
// from, and a button that deletes it
async function adminInbox(list, people) {
  await need("visits");
  let seen = 0;
  try {
    seen = Number(localStorage.getItem(AD_SEEN)) || 0;
    localStorage.setItem(AD_SEEN, String(Date.now()));
  } catch (e) {}
  const fresh = list.filter((m) => m.t > seen).length;
  const who = new Map(Array.isArray(people)
    ? people.map((p) => [p.uid, p]) : []);
  const ol = h("ol", { class: "ad-msgs" });
  const item = (m) => {
    const del = h("button", { type: "button",
      class: "icon-btn" }, t("delete"));
    const li = h("li", { class: m.t > seen
      ? "is-new" : null },
    h("p", { class: "ad-msg-head" },
      h("span", { class: "ad-kind" },
        t("ad.kind." + m.kind)),
      h("small", {}, adminDay(m.t) + " "
        + (m.t ? new Date(m.t).toTimeString()
          .slice(0, 5) : "")
        + (m.lang ? " · " + m.lang : ""))),
    adminSender(m.uid, who.get(m.uid), m.email),
    m.uid && m.email ? h("p", { class: "ad-who" },
      h("a", { href: "mailto:" + m.email },
        m.email)) : null,
    h("p", { class: "ad-msg-text" }, m.text),
    m.page ? h("p", {}, h("small", {},
      m.page.startsWith("http")
        ? h("a", { href: m.page }, m.page)
        : m.page)) : null,
    h("div", { class: "actions" }, del));
    del.addEventListener("click", async () => {
      if (!confirm(t("delete") + "?")) return;
      del.disabled = true;
      try {
        await call("DELETE", "messages/" + m.id);
        li.remove();
      } catch (e) {
        del.disabled = false;
      }
    });
    return li;
  };
  ol.append(...list.map(item));
  return h("section", { class: "vs-sec" },
    termHead(t("ad.msgs"), fresh
      ? t("ad.newmsgs", fresh) : null),
    list.length ? ol : h("p", { class: "empty" },
      t("ad.nomsgs")));
}

// the visits' card: the totals of data/visits.json
// and a link to all of it (/visits)
async function adminVisits(v) {
  await need("visits");
  const tile = (n, label) => h("div",
    { class: "vs-tile" },
    h("b", {}, String(n)), h("span", {}, label));
  const goat = window.NXGIR_COUNT
    ? new URL(window.NXGIR_COUNT).origin : "";
  return h("section", { class: "vs-sec" },
    termHead(t("ad.visits"), v && v.fetched
      ? t("vs.counted", day(v.fetched, true))
      : null),
    v && v.fetched ? h("div", { class: "vs-tiles" },
      tile(v.views, t("ad.views", v.days)),
      v.day && v.day.end ? tile(v.day.views,
        t("ad.views24", v.day.hours)) : null,
      tile(v.events, t("vs.events")))
      : h("p", { class: "empty" }, t("vs.none")),
    v && v.daily ? h("p", { class: "term-spark",
      title: t("vs.day"), "aria-label": t("vs.day") },
    spark(v.daily)) : null,
    h("a", { class: "set-row", href: "/visits" },
      h("span", { class: "set-name" },
        t("vs.h1"), h("small", {}, t("ad.vsnote"))),
      h("span", { "aria-hidden": "true" }, "›")),
    h("a", { class: "set-row",
      href: "/visits-firebase" },
    h("span", { class: "set-name" },
      t("vf.h1"), h("small", {}, t("vf.note"))),
    h("span", { "aria-hidden": "true" }, "›")),
    h("a", { class: "set-row", href: "/stats" },
      h("span", { class: "set-name" },
        t("nav.stats"),
        h("small", {}, t("set.statsnote"))),
      h("span", { "aria-hidden": "true" }, "›")),
    goat ? adminOut(goat, "GoatCounter",
      t("ad.goat")) : null);
}

async function adminPage() {
  document.title = t("ad.h1") + " · " + NAME;
  const head = [
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home")),
      h("span", { class: "sep" }, "/"),
      h("a", { href: "/settings" },
        t("nav.settings"))),
    h("h1", {}, t("ad.h1")),
  ];
  const note = (text) => h("p",
    { class: "empty" }, text);
  if (!ACCOUNTS) {
    show(...head, note(t("ad.site")));
    return;
  }
  show(...head, note(t("acc.wait")));
  let user = null;
  try {
    await need("account");
    await accountReady();
    user = acc.auth.currentUser;
  } catch (e) {
    show(...head, note(t("acc.nonet")));
    return;
  }
  if (!user || !ADMIN || user.uid !== ADMIN) {
    // whoever is signed in sees their own id: the
    // one to write as ADMIN
    show(...head, note(t("ad.only")),
      user ? h("p", { class: "acc-note" },
        t("ad.you"), " ",
        h("code", {}, user.uid)) : null);
    return;
  }
  const [v, list, msgs] = await Promise.all([
    api("visits").catch(() => null),
    adminProfiles().catch((e) => e),
    adminMessages().catch((e) => e)]);
  await need("chat");
  show(...head, h("div", { class: "term ad" },
    await adminChats(list),
    msgs instanceof Error
      ? h("section", { class: "vs-sec" },
        h("div", { class: "term-head" },
          h("h2", {}, t("ad.msgs"))),
        note(t("ad.fail", msgs.message)))
      : await adminInbox(msgs, list),
    await adminVisits(v),
    list instanceof Error
      ? h("section", { class: "vs-sec" },
        h("div", { class: "term-head" },
          h("h2", {}, t("ad.users"))),
        note(t("ad.fail", list.message)))
      : await adminUsers(list),
    h("section", { class: "vs-sec" },
      h("div", { class: "term-head" },
        h("h2", {}, t("ad.browser"))),
      adminCountSwitch()),
    h("section", { class: "vs-sec" },
      h("div", { class: "term-head" },
        h("h2", {}, t("ad.links"))),
      adminOut("https://console.firebase.google.com"
        + "/project/" + FIREBASE.projectId
        + "/authentication/users", "Firebase",
      t("ad.firebase")))));
}
