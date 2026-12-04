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
    href: "#/read/" + enc(item.name) },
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

// where visitors can write: kept in parts and put
// together only in the page, so that programs
// gathering addresses from the files do not find it
const CONTACT = ["nxgir.lib", "gmail.com"];

// the menu items: the row on the top page and the
// list the ☰ button of the top bar opens
// (labels: keys of UI in i18n.js)
const MENU = [
  ["#/library", "book", "nav.library"],
  ["#/reference", "cards", "nav.reference"],
  ["#/blog", "pen", "nav.blog"],
  ["#/comics", "panels", "nav.comics"],
  ["#/map", "map", "nav.map"],
  ["#/features", "tick", "nav.features"],
  ["#/contribute", "join", "nav.contribute"],
  ["#/news", "horn", "nav.news"],
  ["#/settings", "gear", "nav.settings"],
];

function menuLink([href, ic, label]) {
  return h("a", { class: "icon-btn", href },
    icon(ICONS[ic]), t(label));
}

// the welcome above the library: questions a
// first-time visitor may ask
function intro(news) {
  const qa = (q, ...a) => [h("h3", {}, t(q)),
    h("p", {}, ...a)];
  return h("section", { class: "intro" },
    h("h2", {}, t("intro.hi")),
    qa("intro.q1", t("intro.a1")),
    qa("intro.q2", t("intro.a2")),
    news && news.length ? [
      h("h3", {}, t("intro.q3")),
      newsList(news),
      h("p", { class: "more" },
        h("a", { href: "#/timeline" },
          t("intro.all")))] : null,
    qa("intro.q4", t("intro.a4")),
    qa("intro.q5", t("intro.a5"), mail(), t("dot")),
    h("p", { class: "more" },
      h("a", { href: "#/about/contacts" },
        t("intro.contacts"))));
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

// the tip under the menu of the top page: what the
// scroll and a cover's i of the Library open
function libraryTip() {
  return tip(t("tip.lib.a") + " ", tipIcon("scroll"),
    " " + t("tip.lib.b") + " ",
    h("span", { class: "tip-ic" }, infoMark()),
    " " + t("tip.lib.c"));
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
  if (page.startsWith("#/b/")) {
    goTo(page, true);
    return;
  }
  const q = encodeURIComponent(folder);
  const [data, last] = await Promise.all([
    api("shelf?folder=" + q),
    folder ? null : api("recent?n=" + RECENT)
      .catch(() => null)]);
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
    // at the top: the picture, the Library and the
    // other pages, what was read last, then the
    // welcome
    folder ? null : topBanner(),
    folder ? null : menuBar(...MENU.map(menuLink)),
    folder ? null : libraryTip(),
    ...(folder ? [] : NEWS.slice(0, 3).map(
      (a) => newsBanner(a))),
    folder ? null : joinBanner(),
    folder ? null : mapBanner(),
    last && last.items.length
      ? recentCard(last.items) : null,
    folder ? null : intro(data.news),
    // the top page has no list of folders: it is
    // at the bottom of #/stats
    folder ? h("h1", { lang: data.title
      && data.title !== folder.split("/").pop()
      ? "hy" : null }, title) : null,
    folder ? h("p", { class: "sub" }, plural(
      data.count, data.unit)) : null,
    folder && data.editable ? h("div",
      { class: "actions" },
      h("a", { class: "icon-btn",
        href: "#/new/" + (lang || "ru") },
      t("new.text"))) : null,
    folder ? shelfList(data) : null
  );
}

// the menu buttons of the top page. On a phone
// they are one line to swipe, with a dot per button
// under it (the one in view is filled); the dots
// are hidden when all the buttons fit
function menuBar(...links) {
  const row = h("p", { class: "lib-btn", lang: "hy" },
    ...links);
  const dots = h("div", { class: "menu-dots",
    "aria-hidden": "true" },
  ...links.map(() => h("span", {})));
  const update = () => {
    const max = row.scrollWidth - row.clientWidth;
    dots.hidden = max <= 1;
    const k = max > 0 ? Math.round(
      row.scrollLeft / max * (links.length - 1)) : 0;
    [...dots.children].forEach((d, i) =>
      d.classList.toggle("on", i === k));
  };
  row.addEventListener("scroll", update,
    { passive: true });
  if (window.ResizeObserver) {
    new ResizeObserver(update).observe(row);
  } else {
    window.addEventListener("resize", update);
  }
  return h("div", { class: "menu-bar" }, row, dots);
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
      ...[["#/library", "book", "nav.library"],
        ["#/search", "search", "nav.search"],
        ...MORE.flat()].map(menuLink),
      ...[sheetLinks()].filter(Boolean));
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

// the tab bar at the bottom of a phone (shown by
// style.css under 40rem; hidden in the reader):
// the main pages, and a sheet with all the others
// (labels: keys of UI in i18n.js)
const TABS = [
  ["#/", "logo", "nav.home", "home"],
  ["#/library", "book", "nav.library", "library"],
  ["#/recent", "resume", "nav.continue", "continue"],
  ["#/search", "search", "nav.search", "search"],
];
// the pages the More tab opens, in groups: what to
// read, what is new, the project and its people
const MORE = [
  [
    ["#/recent", "clock", "nav.recent"],
    ["#/reference", "cards", "nav.reference"],
    ["#/blog", "pen", "nav.blog"],
    ["#/comics", "panels", "nav.comics"],
    ["#/map", "map", "nav.map"],
  ],
  [
    ["#/news", "horn", "nav.news"],
    ["#/timeline", "scroll", "nav.timeline"],
    ["#/features", "tick", "nav.features"],
  ],
  [
    ["#/about", "info", "nav.about"],
    ["#/contribute", "join", "nav.contribute"],
    ["#/settings", "gear", "nav.settings"],
  ],
];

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
// scrolled (in the tab, one page deep as it goes:
// Library, a book's page, Readings, Library again
// returns to the book's page). The Continue tab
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
// the page before this one (#/settings leads back
// to the book it was opened from)
let prevHash = "";
let restoreY = 0;

function rememberTab(hash, y) {
  const key = tabFor(hash);
  if (!REMEMBER.includes(key)) return;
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
  let to = "#/recent";
  try {
    const data = await api("recent");
    const last = data.items[0];
    if (last) to = "#/read/" + enc(last.name);
  } catch (err) {
    // the list of readings instead
  }
  goTo(to);
}

async function tabClick(e) {
  const a = e.target.closest("a[data-tab]");
  if (!a || e.defaultPrevented) return;
  const key = a.dataset.tab;
  const now = tabFor(
    hashNow().replace(/^#\/?/, ""));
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
    goTo("#/" + tabPlace[key].hash);
  }
}

// the logo of the header, as drawn, for the home tab
function logoMark() {
  const mark = document.querySelector(".brand-mark");
  return mark.cloneNode(true);
}

// the end of the More sheet: Offline, the
// footer's link, which phones do not show
// (style.css; the license and credits stay)
function sheetLinks() {
  if (!hasWorker()) return null;
  return h("a", { class: "icon-btn",
    href: "#/offline" }, icon(ICONS.save),
  t("nav.offline"));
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
    sheet.replaceChildren(...MORE.map((g, i) =>
      h("div", { class: "more-group",
        role: "group" }, g.map(menuLink),
      i === MORE.length - 1 ? sheetLinks()
        : null)));
    more.replaceChildren(icon(ICONS.menu),
      t("nav.more"));
    bar.lang = LANG;
    bar.setAttribute("aria-label", t("nav.main"));
    bar.replaceChildren(...TABS.map(link), more);
    if (bar.isConnected) {
      markTab(hashNow().replace(/^#\/?/, ""));
    }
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
const SIDE_HEADS = ["", "side.read", "side.news",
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
    const top = hashNow().slice(1).split(/[/?]/)[1];
    const now = tabFor(hashNow().replace(/^#\/?/, ""));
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
      ...[[["#/", "logo", "nav.home"],
        ["#/library", "book", "nav.library"],
        ["#/recent", "resume", "nav.continue",
          "continue"],
        ["#/search", "search", "nav.search"]],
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
    if (hashNow().startsWith("#/read/")) return;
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

// mark the tab of the page shown
function markTab(hash) {
  const now = tabFor(hash);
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
// leads to #/about, the link in the other corner
// is for a keyboard
function topBanner() {
  return h("div", { class: "top-banner" },
    picImg("banner.jpg", { alt: "",
      width: "1600", height: "550",
      fetchpriority: "high" }),
    h("a", { class: "banner-all", href: "#/about",
      tabindex: "-1", "aria-hidden": "true" }),
    h("div", { class: "top-corner" },
      h("a", { class: "top-about", href: "#/about" },
        t("top.about")),
      h("p", { class: "top-text", lang: "hy" },
        "… ժամանակ ժողովելոյ քարինս")));
}

// a note on the About page: the site is being
// built, with something new every day; it opens
// the timeline; and the contact address
function devBanner() {
  return h("div", { class: "dev-banner",
    role: "note", lang: LANG },
  h("span", { class: "dev-dot", "aria-hidden": "true" }),
  h("span", { class: "dev-text" },
    h("a", { class: "dev-go", href: "#/timeline" },
      h("b", {}, t("dev.title")),
      h("span", {}, t("dev.text")),
      h("span", { class: "dev-more" },
        t("dev.more"))),
    h("span", { class: "dev-mail" },
      t("dev.mail"), mail(), t("dot"))));
}

// a narrow banner on the top page, with the
// picture of #/contribute, leading there
function joinBanner() {
  return h("a", { class: "join-banner",
    href: "#/contribute", lang: LANG },
  picImg("contribute.jpg", { alt: "",
    width: "1200", height: "675" }),
  h("span", { class: "join-text" },
    h("b", {}, t("join.title")),
    h("span", {}, t("join.text")),
    h("span", { class: "join-go" }, t("join.go"))));
}

// a narrow banner on the top page, with the
// painted map, leading to #/map
function mapBanner() {
  return h("div", { class: "m3-banner" },
    mapBannerLink(),
    // the 3D map: three.js is loaded only there
    h("a", { class: "m3-badge", href: "#/map3d",
      "aria-label": t("nav.map3d"),
      title: t("nav.map3d") }, t("m3.badge")));
}
function mapBannerLink() {
  return h("a", { class: "join-banner map-banner",
    href: "#/map", lang: LANG },
  picImg("img/map/base.webp", { alt: "",
    width: "1536", height: "1024",
    loading: "lazy" }),
  h("span", { class: "join-text" },
    h("b", {}, t("nav.map")),
    h("span", {}, t("mapb.text")),
    h("span", { class: "join-go" }, t("mapb.go"))));
}

// a narrow banner on the top page, with the
// picture of the newest announcement. A click on it
// leads to #/news; its two links, under the words,
// to the announcement and to the book itself (its
// own words in bookText, else "Read the book")
function newsBanner(a = NEWS[0],
  lang = newsLang()) {
  const en = lang !== "hy" && a["banner_" + lang];
  const ui = NEWS_UI[lang];
  const to = "#/news/" + a.id;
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
