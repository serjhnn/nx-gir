// nx-gir web: the top page (the bookshelf), the menus,
// the tab bar, the side menu and the banners.
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// -- bookshelf --

function bookRow(item) {
  const dot = item.label.lastIndexOf(".");
  const base = dot > 0 ? item.label.slice(0, dot)
    : item.label;
  const ext = dot > 0 ? item.label.slice(dot + 1)
    : "";
  const meta = h("span", { class: "meta" });
  const pct = item.progress;
  meta.append(pct == null ? size(item.size)
    : pct + "% · " + size(item.size));
  if (pct != null) {
    const fill = h("span");
    fill.style.width = pct + "%";
    meta.append(h("span", { class: "progress",
      role: "img",
      "aria-label": t("pct.read", pct) },
    fill));
  }
  return h("a", { class: "row",
    href: "/read/" + enc(item.name) },
  icon(ICONS.book, "ico"),
  h("span", { class: "name" }, base,
    ext ? h("span", { class: "ext" }, ext) : null),
  meta);
}

function folderRow(item) {
  return h("a", { class: "row",
    href: folderHref(item.name) },
  icon(ICONS.folder, "ico"),
  h("span", { class: "name" },
    item.label.replace(/\/$/, "")),
  h("span", { class: "meta" },
    plural(item.size, item.unit || "book")));
}

// the home page: a tile to ask for a book not in
// the Library, to /chat/new (the Chat page asks a
// guest to sign in and keeps wishBox()). None where
// nothing can be sent (no ACCOUNTS: the app, the
// offline copy)
function askChat() {
  if (!ACCOUNTS) return null;
  return h("a", { class: "lib-go",
    href: "/chat/new?kind=book" },
  icon(ICONS.chat),
  h("span", {}, t("home.askchat")),
  h("span", { class: "lib-go-arrow",
    "aria-hidden": "true" }, "→"));
}

// a box to ask for a book or a translation not in
// the Library, on the Chat page for a reader not
// signed in. A guest gives an e-mail to be told
// when it comes, if they like (sendWish() in
// js/core.js; read on /admin); a reader signed in
// starts a chat (chatStart() in js/chat.js),
// answered there
function wishBox() {
  if (!ACCOUNTS) return null;
  const inChat = signedIn();
  const text = h("textarea", { rows: "3",
    maxlength: String(MSG_MAX.text),
    "aria-label": t("wish.text"),
    placeholder: t("wish.textph") });
  const mail = h("input", { type: "email",
    autocomplete: "email",
    maxlength: String(MSG_MAX.email),
    "aria-label": t("wish.email"),
    placeholder: t("wish.emailph") });
  const send = h("button", { type: "submit",
    class: "icon-btn primary" }, t("wish.send"));
  const said = h("p", { class: "msg-said",
    role: "status" });
  const form = h("form", { class: "wish",
    lang: LANG },
  h("h2", {}, t("wish.title")),
  h("p", { class: "wish-how" }, t("wish.how")),
  // no label seen: the box's aria-label and
  // placeholder say what goes in it
  text,
  inChat ? null : h("label", { class: "rep-label" },
    t("wish.email"), mail),
  h("p", { class: "wish-note" },
    t(inChat ? "wish.chatnote" : "wish.note")),
  h("div", { class: "actions" }, send),
  said);
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const msg = text.value.trim();
    if (!msg) {
      said.textContent = t("wish.empty");
      text.focus();
      return;
    }
    if (!mail.checkValidity()) {
      said.textContent = t("wish.bad");
      mail.focus();
      return;
    }
    send.disabled = true;
    said.textContent = t("msg.sending");
    if (inChat) {
      const id = await need("chat").then(
        () => chatStart({ kind: "book",
          title: msg.split("\n")[0],
          text: msg, page: location.pathname }),
        () => "");
      send.disabled = false;
      said.replaceChildren(id ? t("chat.sent")
        : t("msg.fail"));
      if (id) {
        said.append(" ", h("a", { href: "/chat/" + id },
          t("chat.open")));
        text.value = "";
      }
      return;
    }
    const ok = await sendWish({ text: msg,
      email: mail.value.trim(),
      page: location.pathname });
    send.disabled = false;
    said.textContent = ok ? t("wish.thanks")
      : t("msg.fail");
    if (ok) {
      text.value = "";
      mail.value = "";
    }
  });
  return form;
}

// how many kinds have a shelf of their own on the
// home page, and how many translated books a kind
// needs for one
// the newest translated books on the home page,
// and the kinds of the shelf with switches, in its
// order (GROUPS in nxgir_authors.py)
const HOME_NEW = 7;
const HOME_SWITCH = ["science", "history", "law",
  "theology"];
const SWITCH_KEY = "nxgir.homeKind";

// the shelf of the most read books, most first,
// as the visit counter counted them
// (data/popular.json, nxgir_popular.py); none
// for fewer than POPULAR_MIN books, or a count
// older than POPULAR_AGE days (the build keeps the
// last one when the counter does not answer)
const POPULAR_MIN = 3;
const POPULAR_AGE = 60;
function popularRow(books, data) {
  if (!data || !data.fetched) return null;
  const age = (Date.now() - Date.parse(data.fetched))
    / 864e5;
  if (!(age <= POPULAR_AGE)) return null;
  const ofId = new Map(books.map((b) => [b.id, b]));
  const list = (data.books || [])
    .map((x) => ofId.get(x.id)).filter(Boolean);
  if (list.length < POPULAR_MIN) return null;
  return coverRow(t("home.popular"),
    list.map(bookTile));
}

// the shelves of the home page: the newest
// translations, the most read books (popular:
// data/popular.json), then a shelf of one kind at a
// time with switches (books: libraryBooks())
function coverRows(books, popular) {
  const done = books.filter((b) => b.done > 0)
    .sort((x, y) => (y.translated || "")
      .localeCompare(x.translated || ""));
  const rows = [];
  if (done.length) {
    rows.push(coverRow(t("home.new"),
      done.slice(0, HOME_NEW).map(bookTile),
      "/library"));
  }
  const most = popularRow(books, popular);
  if (most) rows.push(most);
  const kinds = kindShelf(books);
  if (kinds) rows.push(kinds);
  return rows;
}

// a link to the Library, a line of its own, then
// the search box, under the book being read
// (withSearch() leaves a page with a search-wrap
// as it is)
function homeFind() {
  const go = h("a", { class: "lib-go",
    href: "/library" }, icon(ICONS.book),
  h("span", {}, t("home.tolib")),
  h("span", { class: "lib-go-arrow",
    "aria-hidden": "true" }, "→"));
  return [go, searchBox("")];
}

// the site's Instagram, a tile as the Library's
// at the end of the top page
const NXGIR_INSTAGRAM =
  "https://www.instagram.com/nxgir.am";

function instaLink() {
  return h("a", { class: "lib-go ig-go",
    href: NXGIR_INSTAGRAM, rel: "noopener me" },
  icon(ICONS.camera),
  h("span", {}, t("home.insta")),
  h("span", { class: "lib-go-arrow" }, "@nxgir.am"));
}

// one shelf, the books of one kind: a switch for
// each kind of HOME_SWITCH that has books, the one
// picked last kept in the browser; the translated
// books first, each lot in a random order
function kindShelf(books) {
  const kinds = HOME_SWITCH.filter((k) =>
    books.some((b) => b.kind === k));
  if (!kinds.length) return null;
  let now = null;
  try {
    now = localStorage.getItem(SWITCH_KEY);
  } catch (e) {
    now = null;
  }
  if (!kinds.includes(now)) now = kinds[0];
  const slot = h("div", { class: "kind-slot",
    id: "kind-shelf", role: "tabpanel" });
  const btns = {};
  const draw = (k) => {
    now = k;
    const of = books.filter((b) => b.kind === k);
    const list = [
      ...shuffled(of.filter((b) => b.done > 0)),
      ...shuffled(of.filter((b) => !(b.done > 0)))];
    const row = coverRow(of[0].kindName,
      list.map(bookTile));
    // the switch picked names it: its heading is
    // for screen readers only
    row.querySelector(".shelf-head")
      .classList.add("sr-only");
    slot.replaceChildren(...row.childNodes);
    for (const [id, btn] of Object.entries(btns)) {
      btn.setAttribute("aria-selected",
        String(id === k));
      btn.tabIndex = id === k ? 0 : -1;
    }
    slot.setAttribute("aria-labelledby",
      "kind-" + k);
  };
  const tabs = h("div", { class: "kind-tabs",
    role: "tablist", "aria-label": t("home.kinds") });
  for (const k of kinds) {
    const b = books.find((x) => x.kind === k);
    const btn = h("button", { type: "button",
      role: "tab", id: "kind-" + k,
      "aria-controls": "kind-shelf" },
    b.kindName || k);
    btn.addEventListener("click", () => {
      try {
        localStorage.setItem(SWITCH_KEY, k);
      } catch (e) {
        // kept for this page only
      }
      draw(k);
    });
    btns[k] = btn;
    tabs.append(btn);
  }
  // the arrow keys move between the switches
  tabs.addEventListener("keydown", (e) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!d) return;
    const i = kinds.indexOf(now);
    const k = kinds[(i + d + kinds.length)
      % kinds.length];
    draw(k);
    btns[k].focus();
  });
  draw(now);
  return h("section", { class: "shelf-row kind-row",
    lang: LANG }, tabs, slot);
}

// a book on a shelf: its cover, a link to it, and
// its name and author under it in plain letters,
// readable where the gold on the cover is too small
function bookTile(b) {
  return h("a", { href: libraryHref(b),
    title: b.title,
    "aria-label": b.name + " · " + b.author },
  bookCover(b),
  h("span", { class: "tile-name",
    "aria-hidden": "true" }, b.name),
  b.author ? h("span", { class: "tile-by",
    "aria-hidden": "true" }, b.author) : null);
}

// the banners of the home page as cards the size
// of a book on a shelf of their own: the newest
// announcements, Join and the Map. Each is its
// picture, in colour (not the old plate of pic()),
// cut to a cover where it has no words drawn on it
// (card in NEWS), with its name over a shade at
// the bottom and its line under it (books:
// libraryBooks(), for a card of covers)
function bannerShelf(books) {
  const lang = newsLang();
  const items = NEWS.slice(0, 3).map((a) => {
    const w = (lang !== "hy" && a["banner_" + lang])
      || a.banner;
    const card = a.card || { pic: a.face };
    return { kind: NEWS_UI[lang].title,
      title: w[0], text: w[1], to: "/news/" + a.id,
      lang, pic: card.pic, at: card.at,
      books: (card.books || []).map((id) =>
        books.find((b) => b.id === id))
        .filter(Boolean) };
  });
  items.push({ kind: t("nav.contribute"),
    title: t("join.title"), text: t("join.text"),
    pic: "contribute.jpg", at: "38% 50%",
    to: "/contribute" },
  { kind: t("nav.map"), title: t("nav.map"),
    text: t("mapb.text"), pic: "img/map/base.webp",
    to: "/map", map3d: true });
  return coverRow(t("side.news"),
    items.map(bannerTile), null, "banner-row");
}

function bannerTile(it) {
  let art;
  if (it.books && it.books.length) {
    art = h("span", { class: "nb-books" },
      ...it.books.map((b) => bookCover(b)));
  } else {
    art = h("img", { src: it.pic, alt: "",
      loading: "lazy" });
    if (it.at) art.style.objectPosition = it.at;
  }
  // its longest word on one line: a letter is
  // about 0.65 em wide, the words 84% of the card
  const long = Math.max(...it.title.split(/\s+/)
    .map((w) => [...w].length));
  const face = h("span", { class: "nb-face" }, art,
    h("span", { class: "nb-words" },
      h("span", { class: "nb-kind" }, it.kind),
      h("b", {}, it.title)));
  face.style.setProperty("--tw",
    (84 / (long * 0.65)).toFixed(1) + "cqw");
  return h("div", { class: "banner-card",
    lang: it.lang || LANG },
  h("a", { href: it.to, "aria-label": it.title },
    face, h("span", { class: "nb-text" }, it.text)),
  // the 3D map: three.js is loaded only there
  it.map3d ? h("a", { class: "m3-badge",
    href: "/map3d", "aria-label": t("nav.map3d"),
    title: t("nav.map3d") }, t("m3.badge")) : null);
}

// a copy of a list in a random order, another each
// time the home page is drawn (Fisher-Yates)
function shuffled(list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// a shelf: its title, a link to all (to), and
// its tiles (bookTile(), bannerTile()) in a line to
// swipe, with ‹ › to scroll it on a wide screen;
// cls, a class of its own
function coverRow(title, tiles, to, cls) {
  const row = h("ul", { class: "cover-row" },
    ...tiles.map((el) => h("li", {}, el)));
  const step = (dir) => () => row.scrollBy({
    left: dir * row.clientWidth * 0.8,
    behavior: "smooth" });
  const arrow = (dir, ic, label) => {
    const btn = h("button", { type: "button",
      class: "row-arrow " + (dir < 0 ? "l" : "r"),
      "aria-label": t(label), title: t(label) },
    icon(ICONS[ic]));
    btn.addEventListener("click", step(dir));
    return btn;
  };
  const prev = arrow(-1, "prev", "home.prev");
  const next = arrow(1, "next", "home.next");
  // the arrows at the ends hidden: looked at once
  // a frame while it scrolls, changed only when
  // they change
  let asked = false;
  const update = () => {
    asked = false;
    const max = row.scrollWidth - row.clientWidth;
    const start = row.scrollLeft <= 1;
    const end = row.scrollLeft >= max - 1;
    if (prev.hidden !== start) prev.hidden = start;
    if (next.hidden !== end) next.hidden = end;
  };
  row.addEventListener("scroll", () => {
    if (asked) return;
    asked = true;
    requestAnimationFrame(update);
  }, { passive: true });
  watchShelf(row);
  flingRow(row);
  if (window.ResizeObserver) {
    new ResizeObserver(update).observe(row);
  }
  return h("section", { class: "shelf-row"
    + (cls ? " " + cls : ""), lang: LANG },
  h("div", { class: "shelf-head" },
    h("h2", {}, title),
    to ? h("a", { href: to }, t("home.all"))
      : null),
  h("div", { class: "row-wrap" }, row, prev, next));
}

// a shelf swiped with a finger is moved by the
// page, not the browser (touch-action: pan-y in
// style.css; the page still scrolls up and down by
// itself), so that a fast swipe glides on further
// than the browser's own and reaches the end of a
// long shelf: its speed times FLING_BOOST, of which
// FLING_KEEP is kept every 16 ms. A mouse and its
// wheel scroll it as the browser does
const FLING_BOOST = 1.3;
const FLING_KEEP = 0.985;

function flingRow(row) {
  let id = null;
  let x0 = 0;
  let left0 = 0;
  let moved = false;
  // [time, x] of the moves in the last 100 ms
  let track = [];
  let raf = 0;
  const calm = matchMedia(
    "(prefers-reduced-motion: reduce)");
  row.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    // a finger on a gliding shelf stops it
    cancelAnimationFrame(raf);
    id = e.pointerId;
    x0 = e.clientX;
    left0 = row.scrollLeft;
    moved = false;
    track = [[e.timeStamp, e.clientX]];
  });
  row.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    const dx = e.clientX - x0;
    if (!moved && Math.abs(dx) > 6) {
      moved = true;
      row.setPointerCapture(id);
    }
    if (!moved) return;
    row.scrollLeft = left0 - dx;
    track.push([e.timeStamp, e.clientX]);
    while (track.length > 2
      && e.timeStamp - track[0][0] > 100) {
      track.shift();
    }
  });
  const up = (e) => {
    if (e.pointerId !== id) return;
    id = null;
    if (!moved || e.type === "pointercancel"
      || calm.matches) return;
    const [t0, xa] = track[0];
    const dt = e.timeStamp - t0;
    // held still before it was lifted: no glide
    const still = e.timeStamp
      - track[track.length - 1][0] > 60;
    if (dt <= 0 || still) return;
    // px per ms, of scrollLeft
    let v = (xa - e.clientX) / dt * FLING_BOOST;
    let last = performance.now();
    const step = (now) => {
      const ms = Math.min(50, now - last);
      last = now;
      const before = row.scrollLeft;
      row.scrollLeft = before + v * ms;
      v *= Math.pow(FLING_KEEP, ms / 16);
      // slow enough, or at an end
      if (Math.abs(v) < 0.02
        || row.scrollLeft === before) return;
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  row.addEventListener("pointerup", up);
  row.addEventListener("pointercancel", up);
  // a swipe is not a tap on the cover it began on
  row.addEventListener("click", (e) => {
    if (!moved) return;
    moved = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
}

// where visitors can write: kept in parts and put
// together only in the page, so that programs
// gathering addresses from the files do not find it
const CONTACT = ["nxgir.lib", "gmail.com"];

// a link of the ☰ list: its address, icon and the
// key of its label (UI in i18n.js)
function menuLink([href, ic, label]) {
  return h("a", { class: "icon-btn", href },
    icon(ICONS[ic]), t(label));
}

// above the library: the newest steps of the
// timeline, with a link to all of them
function intro(news) {
  if (!news || !news.length) return null;
  return h("section", { class: "intro" },
    h("h3", {}, t("intro.q3")),
    newsList(news),
    h("p", { class: "more" },
      h("a", { href: "/timeline" },
        t("intro.all"))));
}

// a tip: a framed note with its label in a pill on
// the top line (.tip); kids are its words and icons
function tip(...kids) {
  return h("aside", { class: "tip" },
    h("span", { class: "tip-tag" },
      h("i", { class: "tip-dot" }), t("tip.label"),
      h("i", { class: "tip-dot" })),
    h("p", {}, ...kids),
    h("i", { class: "tip-dot tip-end" }));
}

// an icon inside a tip's sentence
function tipIcon(name) {
  return h("span", { class: "tip-ic" },
    icon(ICONS[name]));
}

// the newest steps of the timeline, in English
// for now (timeline.tsv)
function newsList(news) {
  const list = h("ul", { class: "news" });
  for (const e of news) {
    const to = eventHref(e);
    list.append(h("li", {},
      h("time", { datetime: e.date },
        day(e.date)),
      h("div", { lang: "en" },
        to ? h("a", { href: to }, named(e.title))
          : h("b", {}, named(e.title)),
        e.text ? h("span", {}, named(e.text))
          : null)));
  }
  return list;
}

// the contact address as a link, made in the page
function mail() {
  const at = CONTACT.join(String.fromCharCode(64));
  const a = h("a", { href: "#" }, at);
  // the mailto only when it is used
  const set = () => { a.href = "mailto:" + at; };
  a.addEventListener("pointerdown", set);
  a.addEventListener("focus", set);
  a.addEventListener("click", set);
  return a;
}

// the folders or books of a shelf as a list
function shelfList(data) {
  const list = h("ul", { class: "shelf" });
  for (const item of data.items) {
    list.append(h("li", {}, item.folder
      ? folderRow(item) : bookRow(item)));
  }
  return data.items.length ? list
    : h("p", { class: "empty" }, t("no.books"));
}

async function shelf(folder) {
  // an old link to a book's folder: its page
  const page = folderHref(folder);
  if (page.startsWith("/b/")) {
    goTo(page, true);
    return;
  }
  const q = encodeURIComponent(folder);
  // the top page, slow: shown with grey shelves
  // meanwhile (homeWait())
  const want = pageNow();
  const wait = folder ? 0 : setTimeout(() => {
    if (pageNow() === want) homeWait();
  }, LIB_WAIT);
  // the most read: only the published copy counts
  let data, lib, most;
  try {
    [data, lib, most] = await Promise.all([
      api("shelf?folder=" + q),
      folder ? null : api("library")
        .catch(() => null),
      folder || !STATIC ? null : api("popular")
        .catch(() => null)]);
  } finally {
    clearTimeout(wait);
  }
  const books = lib ? libraryBooks(lib) : [];
  const rows = folder ? [] : coverRows(books, most);
  // the top page: its top bar is pinned (CSS)
  document.body.classList.toggle("home", !folder);
  const title = folder
    ? data.title || folder.split("/").pop()
    : t("nav.library");
  document.title = folder
    ? title + " · " + NAME : topTitle();
  const lang = folder.split("/")[1];
  show(
    folder ? crumbs(folder, false, data.crumbs)
      : null,
    // the top page's heading, as in index.html, for
    // screen readers and search engines; not seen
    folder ? null : h("h1", { class: "sr-only" },
      "nxGir · ", h("span", { lang: "hy" },
        "Նախագիր")),
    // at the top: the map of the books (off for
    // now: BOARD_ON), the search box and the Library
    // (homeFind()), the tile to ask for a book in
    // Chat (askChat()), the shelves of covers, the
    // banners as books, the newest steps of the
    // timeline, then the Instagram
    folder || !BOARD_ON ? null
      : boardBanner(books) || topBanner(),
    ...(folder ? [] : homeFind()),
    folder ? null : askChat(),
    ...rows,
    folder ? null : bannerShelf(books),
    folder ? null : intro(data.news),
    folder ? null : instaLink(),
    // the top page has no list of folders: it is
    // at the bottom of /stats
    folder ? h("h1", { lang: data.title
      && data.title !== folder.split("/").pop()
      ? "hy" : null }, title) : null,
    folder ? h("p", { class: "sub" }, plural(
      data.count, data.unit)) : null,
    folder && data.editable ? h("div",
      { class: "actions" },
      h("a", { class: "icon-btn",
        href: "/new/" + (lang || "ru") },
      t("new.text"))) : null,
    folder ? shelfList(data) : null
  );
}

// the top page while its data comes (shelf()):
// the board's box, the Library and the search
// box, then shelves of grey covers under their
// headings, as they will be
function homeWait() {
  const tile = () => h("li", {}, h("a", {},
    h("span", { class: "cover sk" }),
    skBar("sk-tile"), skBar("sk-by")));
  const row = () => h("div",
    { class: "row-wrap" }, h("ul",
    { class: "cover-row" },
    Array.from({ length: 7 }, tile)));
  const shelves = h("div", {},
    h("section", { class: "shelf-row",
      lang: LANG },
    h("div", { class: "shelf-head" },
      h("h2", {}, t("home.new"))), row()),
    h("section", { class: "shelf-row kind-row" },
      h("div", { class: "kind-tabs" },
        HOME_SWITCH.map(() => skBar("sk-kind"))),
      row()));
  shelves.inert = true;
  shelves.setAttribute("aria-busy", "true");
  shelves.setAttribute("aria-label",
    t("home.loading"));
  document.body.classList.add("home");
  show(h("h1", { class: "sr-only" },
    "nxGir · ", h("span", { lang: "hy" },
      "Նախագիր")),
  // the board's dark box, empty (boardBanner())
  BOARD_ON ? h("div",
    { class: "top-banner board-banner" }) : null,
  ...homeFind(), shelves);
}

// the ☰ button in the top bar: it opens all the
// menu items in a list under the bar
function headerMenu() {
  const bar = topBar.parentNode;
  const panel = h("nav", { class: "menu-panel",
    id: "menu-panel", hidden: "" });
  const more = h("button", { class: "icon-btn menu-more",
    type: "button", "aria-expanded": "false",
    "aria-controls": "menu-panel" },
  icon(ICONS.menu));
  // its words, again when the language changes
  const draw = () => {
    panel.lang = LANG;
    panel.setAttribute("aria-label", t("nav.menu"));
    panel.replaceChildren(
      ...[["/library", "book", "nav.library"],
        ["/search", "search", "nav.search"],
        ...MORE.flat()].map(menuLink));
    more.title = t("nav.menu");
    more.setAttribute("aria-label", t("nav.menu"));
  };
  draw();
  window.addEventListener("langchange", draw);
  const open = (on) => {
    panel.hidden = !on;
    more.setAttribute("aria-expanded", String(on));
  };
  more.addEventListener("click",
    () => open(panel.hidden));
  panel.addEventListener("click", (e) => {
    if (e.target.closest("a")) open(false);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!bar.contains(e.target)) open(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      open(false);
      more.focus();
    }
  });
  window.addEventListener("navigate",
    () => open(false));
  topBar.append(more);
  bar.append(panel);
}

// the tab bar at the bottom of a phone or tablet
// (shown by style.css under 60rem, where the side
// menu is not; hidden in the reader):
// the main pages, and a sheet with all the others
// (labels: keys of UI in i18n.js)
const TABS = [
  ["/", "logo", "nav.home", "home"],
  ["/library", "book", "nav.library", "library"],
  ["/recent", "resume", "nav.continue", "continue"],
  ["/search", "search", "nav.search", "search"],
];
// the pages the More tab opens, in two groups:
// what to read, and the project. Pages of a kind
// share one link: the others are tabs of its page
// (HUBS). The chat only where readers sign in
// (ACCOUNTS: the published site)
const MORE = [
  [
    ["/me", "chart", "nav.me"],
    ["/reference", "cards", "nav.reference"],
    ["/map", "map", "nav.map"],
    ["/blog", "pen", "nav.blog"],
  ],
  [
    ["/news", "horn", "side.news"],
    ...(ACCOUNTS ? [["/chat", "chat", "nav.chat"]]
      : []),
    ["/about", "info", "nav.about"],
    ["/settings", "gear", "nav.settings"],
  ],
];

// the pages that share a link of MORE (the first),
// shown with a row of tabs at the top (withHub())
const HUBS = [
  [["/me", "hub.me"], ["/recent", "nav.recent"],
    ["/notes", "nav.notes"],
    ["/bookmarks", "r.marks"],
    ["/searches", "nt.searches"]],
  [["/news", "nav.news"],
    ["/timeline", "nav.timeline"]],
  [["/blog", "nav.blog"], ["/comics", "nav.comics"]],
  [["/about", "nav.about"],
    ["/features", "nav.features"],
    ["/contribute", "nav.contribute"]],
];

// the page of a path ("notes?tab=x": "notes")
function hubPage(path) {
  return path.replace(/^\//, "").split(/[/?]/)[0];
}

// the hub of a page, if it is one of its tabs: a
// book of the blog, an announcement (/news/x) are not
function hubOf(path) {
  const p = path.replace(/^\//, "");
  const top = hubPage(p);
  if (p.split("?")[0] !== top
    && p !== "about/contacts") return null;
  return HUBS.find((g) => g.some(
    ([href]) => href === "/" + top)) || null;
}

// a page's parts with its hub's tabs, after the
// links up (else first); in show()
function withHub(kids) {
  const hub = hubOf(pageNow());
  if (!hub) return kids;
  const top = "/" + hubPage(pageNow());
  const tabs = h("nav", { class: "hub-tabs",
    "aria-label": t(MORE.flat().find(
      ([href]) => href === hub[0][0])[2]) },
  hub.map(([href, label]) => h("a", { href,
    "aria-current": href === top ? "page" : null },
  t(label))));
  const out = kids.filter((k) => k != null);
  const up = out.findIndex((k) => k.classList
    && k.classList.contains("crumbs"));
  const first = out.findIndex((k) => k.tagName
    === "H1");
  const at = up >= 0 ? up + 1
    : first >= 0 ? first : 0;
  out.splice(at, 0, tabs);
  // a row wider than a phone: the page's tab in
  // sight, in the middle when it can be
  requestAnimationFrame(() => tabInSight(tabs));
  return out;
}

function tabInSight(tabs) {
  const now = tabs.querySelector("[aria-current]");
  if (!now || tabs.scrollWidth <= tabs.clientWidth) {
    return;
  }
  const a = now.getBoundingClientRect();
  const row = tabs.getBoundingClientRect();
  tabs.scrollLeft += a.left - row.left
    - (row.width - a.width) / 2;
}

// which tab a page belongs to: a TABS key, "more",
// or "" (the reader and the editor have no bar)
function tabFor(hash) {
  const top = hash.split(/[/?]/)[0];
  if (top === "read") return "continue";
  if (["edit", "new"].includes(top)) return "";
  if (top === "") return "home";
  if (["library", "b", "f"].includes(top)) {
    return "library";
  }
  if (top === "search") return "search";
  return "more";
}

// Each tab remembers its page and how far it was
// scrolled. A book's page is never remembered (it
// is to go), so Library opens the Library; it is
// marked as the tab it was opened from (pageTab()).
// The Continue tab
// opens the book read last; the reader keeps its own
// place. Tapping the tab shown scrolls to the top,
// and from the top goes to the tab's first page.
const REMEMBER = ["home", "library", "search"];
let tabPlace = {};
try {
  tabPlace = JSON.parse(
    sessionStorage.getItem("nxgir-tabs") || "{}");
} catch (e) {
  tabPlace = {};
}
let shownHash = null;
// the tab of the page shown (pageTab())
let tabNow = "";
// the page before this one (/settings leads back
// to the book it was opened from)
let prevHash = "";
let restoreY = 0;

// the tab of a page: a book's page (b/, f/) is in
// the tab it was opened from, Home, Library or
// Search; any other page in tabFor(). Kept in its
// entry of history, so Back finds it again
function pageTab(hash) {
  const st = history.state || {};
  if (st.tab && st.tabOf === hash) return st.tab;
  const top = hash.split(/[/?]/)[0];
  const tab = ["b", "f"].includes(top)
    && REMEMBER.includes(tabNow) ? tabNow
    : tabFor(hash);
  history.replaceState({ ...st, tab, tabOf: hash },
    "");
  return tab;
}

// a page kept as its tab's place (key: the tab it
// was shown in), if it is a page of that tab and
// not a book's page (b/, f/)
function rememberTab(hash, y, key) {
  const top = hash.split(/[/?]/)[0];
  if (!REMEMBER.includes(key)
    || tabFor(hash) !== key
    || ["b", "f"].includes(top)) return;
  tabPlace[key] = { hash, y };
  try {
    sessionStorage.setItem("nxgir-tabs",
      JSON.stringify(tabPlace));
  } catch (e) {
    // no storage: the tabs forget on reload
  }
}

// Continue: the book read last, else the readings
async function continueTo() {
  let to = "/recent";
  try {
    const data = await api("recent");
    const last = data.items[0];
    if (last) to = "/read/" + enc(last.name);
  } catch (err) {
    // the list of readings instead
  }
  goTo(to);
}

async function tabClick(e) {
  const a = e.target.closest("a[data-tab]");
  if (!a || e.defaultPrevented) return;
  const key = a.dataset.tab;
  const now = tabNow;
  if (key === "continue") {
    e.preventDefault();
    if (now === "continue") return; // already reading
    continueTo();
  } else if (key === now) {
    if (window.scrollY > 4) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  } else if (tabPlace[key]) {
    e.preventDefault();
    restoreY = tabPlace[key].y;
    goTo("/" + tabPlace[key].hash);
  }
}

// the logo of the header, as drawn, for the home tab
function logoMark() {
  const mark = document.querySelector(".brand-mark");
  return mark.cloneNode(true);
}

function tabBar() {
  const link = ([href, ic, label, key]) => h("a",
    { href, "data-tab": key },
    ic === "logo" ? logoMark() : icon(ICONS[ic]),
    t(label));
  const sheet = h("nav", { class: "more-sheet",
    id: "more-sheet", hidden: "" });
  const more = h("button", { type: "button",
    "data-tab": "more", "aria-expanded": "false",
    "aria-controls": "more-sheet" });
  const bar = h("nav", { class: "tabbar" });
  // its words and links, again when the language
  // changes
  const draw = () => {
    sheet.lang = LANG;
    sheet.setAttribute("aria-label", t("nav.more"));
    const groups = MORE;
    sheet.replaceChildren(...groups.map((g) =>
      h("div", { class: "more-group",
        role: "group" }, g.map(menuLink))));
    more.replaceChildren(icon(ICONS.menu),
      t("nav.more"));
    bar.lang = LANG;
    bar.setAttribute("aria-label", t("nav.main"));
    bar.replaceChildren(...TABS.map(link), more);
    if (bar.isConnected) markTab(tabNow);
  };
  draw();
  window.addEventListener("langchange", draw);
  bar.addEventListener("click", tabClick);
  const open = (on) => {
    sheet.hidden = !on;
    more.setAttribute("aria-expanded", String(on));
  };
  more.addEventListener("click",
    () => open(sheet.hidden));
  // a link to the page already open does not navigate,
  // so the sheet is shut by the click itself
  sheet.addEventListener("click", (e) => {
    if (e.target.closest("a")) open(false);
  });
  document.addEventListener("pointerdown", (e) => {
    if (!bar.contains(e.target)
      && !sheet.contains(e.target)) open(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !sheet.hidden) {
      open(false);
      more.focus();
    }
  });
  window.addEventListener("navigate",
    () => open(false));
  document.body.append(sheet, bar);
  return bar;
}
// the tab bar (tabBar(), in start())
let tabs = null;
// the ☰ menu of the wider pages: every page of the tab
// bar and its More sheet (MORE is defined above):
// headerMenu(), in start()

// the menu at the left of a wide screen (desktop
// mode, 60rem and more, not in the reader): the
// same pages as the ☰ list, in sections. Two
// states, on <html> and kept as nxgir-side: open,
// or a rail of icons (.side-rail); it is never
// hidden. The ☰ button in the upper left corner
// switches between them
const SIDE_HEADS = ["", "side.read",
  "side.project"];
function sideNav() {
  const html = document.documentElement;
  const state = () => html.classList.contains(
    "side-rail") ? "rail" : "open";
  try {
    // "0" and "off" were the hidden state: a rail now
    const k = localStorage.getItem("nxgir-side");
    if (["rail", "0", "off"].includes(k)) {
      html.classList.add("side-rail");
    }
  } catch (e) {}
  const nav = h("nav", { class: "sidenav" });
  const set = (to) => {
    html.classList.toggle("side-rail", to === "rail");
    try {
      localStorage.setItem("nxgir-side", to);
    } catch (e) {}
    toggle.setAttribute("aria-expanded",
      String(to === "open"));
  };
  const toggle = h("button", {
    class: "icon-btn side-toggle", type: "button",
    "aria-expanded": String(state() === "open") },
  icon(ICONS.menu));
  toggle.addEventListener("click", () => set(
    state() === "open" ? "rail" : "open"));
  const link = ([href, ic, label, key]) => {
    const a = ic !== "logo" ? menuLink(
      [href, ic, label]) : h("a", { class: "icon-btn",
      href }, logoMark(), t(label));
    // the name stays as a tip in the rail
    a.title = t(label);
    // Continue opens the book, not the readings
    if (key === "continue") a.dataset.continue = "1";
    else a.dataset.page = href.split("/")[1];
    return a;
  };
  const mark = () => {
    // a tab of a hub (and its pages): the hub's link
    const page = hubPage(pageNow());
    const hub = HUBS.find((g) => g.some(
      ([href]) => href === "/" + page));
    const top = hub ? hub[0][0].slice(1) : page;
    // runs before route(): its tab worked out here
    const now = pageTab(
      pageNow().replace(/^\//, ""));
    for (const a of nav.querySelectorAll("a")) {
      // reading a book is Continue
      const k = a.dataset.continue ? "read"
        : a.dataset.page || "-";
      const on = k === (top || "")
        || (k === "library" && now === "library");
      if (on) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    }
  };
  const draw = () => {
    nav.lang = LANG;
    nav.setAttribute("aria-label", t("nav.menu"));
    toggle.title = t("nav.menu");
    toggle.setAttribute("aria-label", t("nav.menu"));
    nav.replaceChildren(
      h("div", { class: "side-head" },
        h("span", {}, t("nav.menu"))),
      ...[[["/", "logo", "nav.home"],
        ["/library", "book", "nav.library"],
        ["/recent", "resume", "nav.continue",
          "continue"],
        ["/search", "search", "nav.search"]],
      ...MORE].map((g, i) => h("div",
        { class: "side-group" },
        SIDE_HEADS[i] ? h("div", { class: "side-sec" },
          t(SIDE_HEADS[i])) : null,
        g.map(link))));
    mark();
  };
  draw();
  nav.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-continue]");
    if (!a || e.defaultPrevented) return;
    e.preventDefault();
    if (pageNow().startsWith("/read/")) return;
    continueTo();
  });
  window.addEventListener("langchange", draw);
  window.addEventListener("navigate", mark);
  document.body.append(nav, toggle);
}

// in the reader the bars (the tab bar, the toolbar
// at the top) show on scrolling up, and go again on
// scrolling down (.peek, style.css), unless the
// settings fix them (.bars-fixed)
let lastY = 0;
// the very bottom of the page also shows the bar
function atEnd() {
  const de = document.documentElement;
  return window.scrollY > 50 && window.innerHeight
    + window.scrollY >= de.scrollHeight - 4;
}
// and so does the top, until the text of the book
// fills the screen: while the title and the tools
// above it are still in sight
function textBelow() {
  if (!R.text?.isConnected) return false;
  const tools = R.tools ? R.tools.offsetHeight : 0;
  return R.text.getBoundingClientRect().top
    > stickTop() + tools + 1;
}
function peekNow() {
  const y = window.scrollY;
  const body = document.body;
  if (!body.classList.contains("reading")) {
    body.classList.remove("peek");
  } else if (y < lastY - 8 || atEnd()
    || textBelow()) {
    body.classList.add("peek");
  } else if (y > lastY + 8) {
    body.classList.remove("peek");
  } else {
    return;
  }
  lastY = y;
}

// mark the tab of the page shown (now: a key of
// TABS, "more" or "")
function markTab(now) {
  for (const el of tabs.children) {
    if (el.dataset.tab === now) {
      el.setAttribute("aria-current", "page");
    } else {
      el.removeAttribute("aria-current");
    }
  }
}

// on scrolling, the top bar of the top page stays
// at the top, with a line under it (.scrolled)
window.addEventListener("scroll", () => {
  document.documentElement.classList.toggle(
    "scrolled", window.scrollY > 40);
}, { passive: true });

// the banners are plates from an old book everywhere
// but on black: x.jpg is shown as x-book.jpg, made
// once (scripts/render-banner.py), so the page does
// no filtering. An img with data-pic is redrawn when
// the theme or the paper changes (drawBanner())
function pic(name) {
  if (theme() === "black" && paperNow() === "plain") {
    return name;
  }
  return name.replace(/(\.\w+)$/, "-book$1");
}

function picImg(name, attrs) {
  return h("img", Object.assign(
    { src: pic(name), "data-pic": name }, attrs));
}

function drawBanner() {
  document.querySelectorAll("img[data-pic]")
    .forEach((im) => {
      const src = pic(im.dataset.pic);
      if (!im.src.endsWith(src)) im.src = src;
    });
}

// the picture at the very top of the top page,
// with a short line in its corner; a click on it
// leads to /about, the link in the other corner
// is for a keyboard
function topBanner() {
  return h("div", { class: "top-banner" },
    picImg("banner.jpg", { alt: "",
      width: "1600", height: "550",
      fetchpriority: "high" }),
    h("a", { class: "banner-all", href: "/about",
      tabindex: "-1", "aria-hidden": "true" }),
    h("div", { class: "top-corner" },
      h("a", { class: "top-about", href: "/about" },
        t("top.about")),
      h("p", { class: "top-text", lang: "hy" },
        "… ժամանակ ժողովելոյ քարինս")));
}

// the top of the home page: a map of
// all the Library's covers side by side, close,
// no two of a colour touching (mixKinds()): moved
// by a drag, zoomed by a pinch, ctrl + wheel or
// the keys; under the mouse a cover rises and a
// wave of covers runs out from it (boardWave());
// a cover opens its book, the untranslated ones
// dimmer; the books float, and in winter it snows
// (boardSnow()); the Library's link is under it
// (homeFind()); null with no books (books:
// libraryBooks()), then the picture (topBanner())
const BOARD_MAX = 2.5;
// the board is off for now: too heavy for a
// phone (Chrome drops the tab bar while it
// scrolls); kept to come back later
const BOARD_ON = false;
function boardBanner(books) {
  if (!books.length) return null;
  // about twice as wide as high: a cover is 2:3
  const cols = Math.ceil(Math.sqrt(books.length * 3));
  const list = mixKinds(books, cols);
  const rows = Math.ceil(list.length / cols);
  const board = h("div", { class: "board" });
  board.style.setProperty("--cols", String(cols));
  for (let i = 0; i < rows * cols; i++) {
    const b = list[i];
    if (!b) {
      board.append(h("span", { class: "square" }));
      continue;
    }
    const sq = h("a", { class: b.done > 0
      ? "square" : "square dim",
    href: libraryHref(b), title: b.title,
    tabindex: "-1", "aria-hidden": "true",
    draggable: "false" }, bookCover(b));
    // each floats in its own time (CSS .floating)
    const r = (i * 7919) % 97 / 97;
    sq.style.setProperty("--fl", (-r * 9).toFixed(2)
      + "s");
    sq.style.setProperty("--fd", (6 + r * 4)
      .toFixed(2) + "s");
    board.append(sq);
  }
  const view = h("div", { class: "board-view",
    tabindex: "0", role: "region",
    "aria-label": t("board.label") }, board);
  panZoom(view, board);
  boardWave(view, board);
  boardSnow(view, board);
  return h("div", { class:
    "top-banner board-banner floating", lang: LANG },
  view);
}

// waves on the map (boardBanner()): when the
// mouse comes onto a cover, it rises with its
// neighbours, as if joined (NEAR px); they sink
// back (LIFT s) and it stays up; and a wave runs out from it as a ring,
// slowly, fading in time and a little with
// distance; each cover is pushed by every wave
// passing it at once, so the waves overlap and meet like waves on water.
// On a touch screen the first tap on a cover
// raises it so, the second opens it. Drawn while
// any moves; not while dragging; with less motion
// asked for, no waves and the cover rises at once
const WAVE = {
  v: 160, // px a second
  len: 240, // px from crest to crest
  amp: 14, // px
  life: 3.5, // s, to fade to a third
  far: 4000, // px, to fade to a third
  start: 180, // px, the ring it is born as
};
const NEAR = 170;
const LIFT = 0.4;
function boardWave(view, board) {
  const calm = matchMedia(
    "(prefers-reduced-motion: reduce)").matches;
  const items = [...board.querySelectorAll(
    "a.square")].map((el) => ({ el,
    cover: el.firstChild, x: 0, y: 0, pop: 0 }));
  const waves = [];
  let hot = null;
  let hotAt = 0;
  let frame = 0;
  let placed = false;
  // the middles of the covers, on the unzoomed map
  const place = () => {
    for (const it of items) {
      it.x = it.el.offsetLeft + it.el.offsetWidth / 2;
      it.y = it.el.offsetTop + it.el.offsetHeight / 2;
    }
    placed = true;
  };
  const tick = (now) => {
    frame = 0;
    while (waves.length && (now - waves[0].t) / 1000
      > WAVE.life * 4) waves.shift();
    let busy = waves.length > 0;
    for (const it of items) {
      let vx = 0;
      let vy = 0;
      let up = 0;
      for (const w of waves) {
        const age = (now - w.t) / 1000;
        const dx = it.x - w.x;
        const dy = it.y - w.y;
        const d = Math.hypot(dx, dy);
        // born already past the nearest covers, so
        // they move as the cover rises
        const behind = WAVE.start + WAVE.v * age - d;
        if (behind <= 0 || !d) continue;
        const hgt = WAVE.amp
          * Math.sin(2 * Math.PI * behind / WAVE.len)
          * Math.exp(-age / WAVE.life)
          * Math.exp(-d / WAVE.far);
        vx += dx / d * hgt;
        vy += dy / d * hgt;
        up += hgt;
      }
      // the one raised, and those near it with it
      // at first, sinking back
      const near = !hot || it === hot || calm ? 0
        : 0.8 * Math.exp(-((it.x - hot.x) ** 2
          + (it.y - hot.y) ** 2) / NEAR ** 2
          - (now - hotAt) / 1000 / LIFT);
      const to = !hot ? 0 : it === hot ? 1 : near;
      it.pop += (to - it.pop) * (calm ? 1 : 0.25);
      if (Math.abs(to - it.pop) > 0.005
        || near > 0.005) busy = true;
      else it.pop = to;
      it.cover.style.transform = "translate("
        + vx.toFixed(1) + "px, " + vy.toFixed(1)
        + "px) scale(" + (1 + up * 0.006
        + it.pop * 0.45).toFixed(3) + ")";
    }
    if (busy) frame = requestAnimationFrame(tick);
  };
  const go = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };
  const itemAt = (e) => {
    const el = e.target.closest("a.square");
    return el && items.find((x) => x.el === el);
  };
  const raise = (it) => {
    if (!placed) place();
    if (hot) hot.el.classList.remove("up");
    hot = it;
    if (it) it.el.classList.add("up");
    hotAt = performance.now();
    if (it && !calm) {
      waves.push({ x: it.x, y: it.y,
        t: performance.now() });
      // a puff of air where it rose, in the
      // window (boardSnow())
      const r = it.cover.getBoundingClientRect();
      const v = view.getBoundingClientRect();
      view.dispatchEvent(new CustomEvent("puff",
        { detail: { x: r.left + r.width / 2 - v.left,
          y: r.top + r.height / 2 - v.top,
          size: Math.max(r.width, r.height) } }));
    }
    go();
  };
  view.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse"
      || view.classList.contains("dragging")) return;
    const it = itemAt(e);
    if (it && it !== hot) raise(it);
  });
  view.addEventListener("pointerleave", (e) => {
    if (e.pointerType === "mouse") raise(null);
  });
  // a tap: the first raises, the second opens
  let touch = false;
  view.addEventListener("pointerdown", (e) => {
    touch = e.pointerType !== "mouse";
  });
  view.addEventListener("click", (e) => {
    if (!touch) return;
    const it = itemAt(e);
    if (it && it === hot) return;
    e.preventDefault();
    raise(it || null);
  });
}

// snow in winter (December to February): falling
// past the window, over the map, on a canvas of
// the window's size; a flake that drifts over a
// gap between the covers may fall into it, into
// the dark, shrinking away (SNOW.sink a second),
// and a new one starts at the top. A cover that
// rises blows the flakes near it away (a "puff"
// from boardWave()), and they slow down again.
// Not with less motion asked for; nothing the
// rest of the year
const SNOW = {
  flakes: 90,
  fall: [18, 42], // px a second
  size: [1, 3], // px
  drift: 10, // px a second, side to side
  sink: 0.35, // chance a second, over a gap
  gone: 0.9, // s, to fall into the dark
  puff: 140, // px a second, the push of a puff
  calm: 1.6, // s, for a push to fade to a third
};
function boardSnow(view, board, now = new Date()) {
  if (![11, 0, 1].includes(now.getMonth())
    || matchMedia("(prefers-reduced-motion: reduce)")
      .matches) return;
  const cv = h("canvas", { class: "snow",
    "aria-hidden": "true" });
  view.append(cv);
  const g = cv.getContext("2d");
  const rnd = (a, b) => a + Math.random() * (b - a);
  const dpr = Math.min(2, devicePixelRatio || 1);
  let w = 0;
  let hh = 0;
  let rects = null;
  const flakes = [];
  const born = (f, top) => {
    f.x = rnd(0, w);
    f.y = top ? -4 : rnd(0, hh);
    f.v = rnd(...SNOW.fall);
    f.r = rnd(...SNOW.size) / 2;
    f.ph = rnd(0, 6.3);
    f.a = 0; // seconds alive
    f.sink = 0; // seconds sinking, 0 not
    f.vx = 0; // px a second, blown
    f.vy = 0;
    return f;
  };
  // the air a risen cover pushes out: the nearer
  // a flake, the harder, out and a little up
  view.addEventListener("puff", (e) => {
    const { x, y, size } = e.detail;
    const far = size * 1.6;
    for (const f of flakes) {
      const dx = f.x - x;
      const dy = f.y - y;
      const d = Math.hypot(dx, dy) || 1;
      if (d > far) continue;
      const push = SNOW.puff * (1 - d / far);
      f.vx += dx / d * push;
      f.vy += dy / d * push - push * 0.3;
    }
  });
  // is (x, y) of the window over a gap? The covers
  // where the map now is, moved and zoomed
  const gap = (x, y) => {
    const b = board.getBoundingClientRect();
    const v = view.getBoundingClientRect();
    const s = b.width / board.offsetWidth;
    const bx = (x + v.left - b.left) / s;
    const by = (y + v.top - b.top) / s;
    return !rects.some((r) => bx > r[0]
      && bx < r[2] && by > r[1] && by < r[3]);
  };
  let last = 0;
  const tick = (t) => {
    if (!view.isConnected) return;
    requestAnimationFrame(tick);
    const dt = Math.min(0.05, (t - last) / 1000);
    last = t;
    if (view.clientWidth !== w
      || view.clientHeight !== hh) {
      w = view.clientWidth;
      hh = view.clientHeight;
      if (!w) return;
      cv.width = w * dpr;
      cv.height = hh * dpr;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!flakes.length) {
        for (let i = 0; i < SNOW.flakes; i++) {
          flakes.push(born({}, false));
        }
      }
    }
    if (!rects) {
      rects = [...board.querySelectorAll(
        "a.square")].map((el) => [el.offsetLeft,
        el.offsetTop, el.offsetLeft + el.offsetWidth,
        el.offsetTop + el.offsetHeight]);
    }
    g.clearRect(0, 0, w, hh);
    g.fillStyle = "#fff";
    for (const f of flakes) {
      f.a += dt;
      const k = f.sink ? 1 - f.sink / SNOW.gone : 1;
      const calm = Math.exp(-dt / SNOW.calm);
      f.vx *= calm;
      f.vy *= calm;
      f.y += (f.v * k + f.vy) * dt;
      f.x += (Math.sin(f.a * 1.3 + f.ph)
        * SNOW.drift * k + f.vx) * dt;
      if (f.sink) {
        f.sink += dt;
        if (f.sink > SNOW.gone) born(f, true);
      } else if (f.y > hh + 4 || f.y < -30
        || f.x < -30 || f.x > w + 30) {
        // fallen, or blown out of the window
        born(f, true);
      } else if (Math.random() < SNOW.sink * dt
        && gap(f.x, f.y)) {
        f.sink = 0.001;
      }
      g.globalAlpha = 0.9 * k
        * Math.min(1, f.a / 0.5);
      g.beginPath();
      g.arc(f.x, f.y, f.r * Math.max(0.2, k), 0,
        6.2832);
      g.fill();
    }
  };
  requestAnimationFrame((t) => {
    last = t;
    tick(t);
  });
}

// books in rows of cols so that no two of a kind
// (the colour of a cover) are side by side or one
// over the other, and few across a corner: each
// square takes the kind left with the most books
// among those it may, the oldest first; then
// swaps of two books that leave fewer touching
// (MIX_TRIES, the same each time). A kind with
// more than half of the books would have to touch
const MIX_TRIES = 20000;
function mixKinds(books, cols) {
  const left = new Map();
  for (const b of books.slice().sort((x, y) =>
    (x.century || 99) - (y.century || 99)
    || x.name.localeCompare(y.name, "hy"))) {
    const k = b.kind || "";
    if (!left.has(k)) left.set(k, []);
    left.get(k).push(b);
  }
  const out = [];
  const n = books.length;
  const kindAt = (i) => (i >= 0 && i < n && out[i]
    ? out[i].kind || "" : null);
  // the squares that touch i: [side, corner]
  const near = (i) => {
    const c = i % cols;
    const l = c > 0;
    const r = c < cols - 1;
    return [[l ? i - 1 : -1, r ? i + 1 : -1,
      i - cols, i + cols],
    [l ? i - cols - 1 : -1, r ? i - cols + 1 : -1,
      l ? i + cols - 1 : -1, r ? i + cols + 1 : -1]];
  };
  // how badly i sits: 10 a side, 1 a corner
  const cost = (i) => {
    const k = kindAt(i);
    const [side, corner] = near(i);
    return side.filter((j) => kindAt(j) === k)
      .length * 10 + corner.filter((j) =>
      kindAt(j) === k).length;
  };
  for (let i = 0; i < n; i++) {
    const [side, corner] = near(i);
    const sk = side.map(kindAt);
    const ck = corner.map(kindAt);
    let best = null;
    let score = -Infinity;
    for (const [k, list] of left) {
      if (!list.length) continue;
      const v = (sk.includes(k) ? 0 : 1000)
        + list.length - (ck.includes(k) ? 1.5 : 0);
      if (v > score) {
        score = v;
        best = k;
      }
    }
    out.push(left.get(best).shift());
  }
  let seed = 7;
  const rand = () => {
    seed = (seed * 1103515245 + 12345) >>> 0;
    return seed % n;
  };
  for (let t = 0; t < MIX_TRIES; t++) {
    const i = rand();
    const j = rand();
    if (kindAt(i) === kindAt(j)) continue;
    const was = cost(i) + cost(j);
    [out[i], out[j]] = [out[j], out[i]];
    if (cost(i) + cost(j) > was) {
      [out[i], out[j]] = [out[j], out[i]];
    }
  }
  return out;
}

// a picture (stage) in a box (view) to
// move and zoom as a map: a drag, a pinch, ctrl +
// wheel (a trackpad's pinch; the plain wheel
// scrolls the page) and the keys; zoomed out to
// show it whole at least, to start just filling
// the box, in the middle; a click that ends a
// drag opens nothing
function panZoom(view, stage) {
  const st = { x: 0, y: 0, s: 1 };
  // its size unzoomed (a transform leaves it)
  let w = 1;
  let hh = 1;
  const least = () => Math.min(1,
    view.clientWidth / w, view.clientHeight / hh);
  // the picture covers the box, or in its middle
  const keep = () => {
    const vw = view.clientWidth;
    const vh = view.clientHeight;
    const pw = w * st.s;
    const ph = hh * st.s;
    st.x = pw <= vw ? (vw - pw) / 2
      : Math.min(0, Math.max(vw - pw, st.x));
    st.y = ph <= vh ? (vh - ph) / 2
      : Math.min(0, Math.max(vh - ph, st.y));
  };
  const apply = () => {
    keep();
    stage.style.transform = "translate(" + st.x
      + "px, " + st.y + "px) scale(" + st.s + ")";
  };
  const zoomAt = (cx, cy, s) => {
    const s2 = Math.min(BOARD_MAX,
      Math.max(least(), s));
    st.x = cx - (cx - st.x) * s2 / st.s;
    st.y = cy - (cy - st.y) * s2 / st.s;
    st.s = s2;
    apply();
  };
  const mid = (by) => zoomAt(view.clientWidth / 2,
    view.clientHeight / 2, st.s * by);
  // once it has a size: zoomed out to fill the
  // box, no more, in the middle
  const first = new ResizeObserver(() => {
    if (!view.clientWidth) return;
    first.disconnect();
    w = stage.offsetWidth;
    hh = stage.offsetHeight;
    st.s = Math.min(1, Math.max(
      view.clientWidth / w, view.clientHeight / hh));
    st.x = (view.clientWidth - w * st.s) / 2;
    st.y = (view.clientHeight - hh * st.s) / 2;
    apply();
  });
  first.observe(view);
  let moved = false;
  const ptrs = new Map();
  let start = null;
  let pinch = 0;
  const gap = () => {
    const [a, b] = [...ptrs.values()];
    return Math.hypot(a.clientX - b.clientX,
      a.clientY - b.clientY);
  };
  view.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button")) return;
    ptrs.set(e.pointerId, e);
    moved = false;
    start = { x: e.clientX, y: e.clientY };
    pinch = ptrs.size === 2 ? gap() : 0;
  });
  view.addEventListener("pointermove", (e) => {
    const prev = ptrs.get(e.pointerId);
    if (!prev) return;
    ptrs.set(e.pointerId, e);
    if (ptrs.size === 2) {
      const [a, b] = [...ptrs.values()];
      const r = view.getBoundingClientRect();
      const d = gap();
      if (pinch) {
        zoomAt((a.clientX + b.clientX) / 2 - r.left,
          (a.clientY + b.clientY) / 2 - r.top,
          st.s * d / pinch);
      }
      pinch = d;
      moved = true;
      return;
    }
    if (!moved && Math.hypot(e.clientX - start.x,
      e.clientY - start.y) < 6) return;
    if (!moved) {
      view.setPointerCapture(e.pointerId);
      view.classList.add("dragging");
    }
    moved = true;
    st.x += e.clientX - prev.clientX;
    st.y += e.clientY - prev.clientY;
    apply();
  });
  const lift = (e) => {
    ptrs.delete(e.pointerId);
    pinch = 0;
    if (!ptrs.size) view.classList.remove("dragging");
  };
  view.addEventListener("pointerup", lift);
  view.addEventListener("pointercancel", lift);
  view.addEventListener("click", (e) => {
    if (!moved) return;
    e.preventDefault();
    e.stopPropagation();
    moved = false;
  }, true);
  view.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const r = view.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top,
      st.s * Math.exp(-e.deltaY / 200));
  }, { passive: false });
  view.addEventListener("keydown", (e) => {
    const step = { ArrowLeft: [60, 0],
      ArrowRight: [-60, 0], ArrowUp: [0, 60],
      ArrowDown: [0, -60] }[e.key];
    if (e.key === "+" || e.key === "=") mid(1.5);
    else if (e.key === "-") mid(1 / 1.5);
    else if (step) {
      st.x += step[0];
      st.y += step[1];
      apply();
    } else return;
    e.preventDefault();
  });
}

// a note on the About page: the site is being
// built, with something new every day; it opens
// the timeline; and the contact address
function devBanner() {
  return h("div", { class: "dev-banner",
    role: "note", lang: LANG },
  h("span", { class: "dev-dot", "aria-hidden": "true" }),
  h("span", { class: "dev-text" },
    h("a", { class: "dev-go", href: "/timeline" },
      h("b", {}, t("dev.title")),
      h("span", {}, t("dev.text")),
      h("span", { class: "dev-more" },
        t("dev.more"))),
    h("span", { class: "dev-mail" },
      t("dev.mail"), mail(), t("dot"))));
}

// a narrow banner on the Announcements page, with
// the picture of an announcement. A click on it
// leads to the announcement; its two links, under
// the words, to the announcement and to the book
// itself (its own words in bookText, else "Read
// the book")
function newsBanner(a = NEWS[0],
  lang = newsLang()) {
  const en = lang !== "hy" && a["banner_" + lang];
  const ui = NEWS_UI[lang];
  const to = "/news/" + a.id;
  return h("div", { class: "join-banner news-banner",
    lang },
  picImg(a.face, { alt: "",
    width: "600", height: "400" }),
  // the whole banner, for a mouse or a finger; the
  // links below are for a keyboard
  h("a", { class: "banner-all", href: to,
    tabindex: "-1", "aria-hidden": "true" }),
  h("span", { class: "join-text" },
    h("b", {}, (en || a.banner)[0]),
    h("span", {}, (en || a.banner)[1]),
    h("span", { class: "join-go" },
      h("a", { href: to }, ui.read),
      a.book ? h("a", { href: a.book },
        a.bookText ? a.bookText[lang] : ui.book)
        : null)));
}
