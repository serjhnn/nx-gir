// nx-gir web: the shared core: small helpers, addresses
// and the published copy (data/ in place of /api/),
// its bookmarks, the theme, the language.
// Loaded first.
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// Pages are / (top), /f/<folder>, /b/<book>
// (a book's parts), /read/<book>,
// /library, /reference (the book cards),
// /timeline, /blog, /comics,
// /features, /about,
// /contribute, /news and /stats; the
// data
// comes from
// /api/.

const main = document.getElementById("main");
// the words index.html has before the app draws
// the page: shown again under an error
const ABOUT = document.getElementById("about");

// -- small helpers --

// h("a", {href: "/"}, "text", child): an element.
// Text is always set as text, never as HTML. Kids
// may be lists; null kids are left out.
// text with each nxGir in the accent color (the
// name, as in the header): strings and spans for h()
function named(text) {
  return String(text).split(/(nxGir)/).map((t) =>
    t === "nxGir"
      ? h("span", { class: "nxgir" }, t) : t);
}

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null) continue;
    if (k === "class") el.className = v;
    else if (k === "href" && isPage(String(v))) {
      setRoute(el, v);
    } else el.setAttribute(k, v);
  }
  el.append(...kids.flat().filter((k) => k != null));
  return el;
}

// the bars of the pages of numbers (/visits,
// /visits-firebase, /admin; .term in style.css)

// a bar of n out of max, drawn by the style sheet
// from --w (the share of the longest, 0 to 1)
function termBar(n, max) {
  // none: an empty track, no sliver
  const el = h("span", { class: n ? "term-bar"
    : "term-bar none", "aria-hidden": "true" });
  el.style.setProperty("--w", max ? n / max : 0);
  return el;
}

// n of all as a share: "65%", "<1%"
function share(n, all) {
  const p = all ? Math.round(100 * n / all) : 0;
  return p || !n ? p + "%" : "<1%";
}

// rows of label, bar and number, aligned; with
// pct, each number as a percentage: of the first
// row (of, "first": how many of those who began
// got so far) or of them all
function termRows(rows, pct, of) {
  const max = Math.max(0, ...rows.map((r) => r[1]));
  const all = of === "first" ? (rows[0] || [0, 0])[1]
    : rows.reduce((s, r) => s + r[1], 0);
  return h("div", { class: "term-rows bars" },
    ...rows.flatMap(([label, n]) => [
      // a long one cut by the style sheet, whole
      // in its title
      h("span", { class: "term-label", title: label },
        label),
      termBar(n, max),
      h("span", { class: "term-n" },
        pct ? share(n, all) : String(n))]));
}

// -- addresses --
// A page is a path under its language (i18n.js):
// /hy/library, /en/read/<book>?line=3. The code
// names a page by its path without the language:
// "/library" (the top: "/"). setRoute() turns that
// into the path for a link, in LANG; pageNow()
// gives the page shown in that form; goTo() opens
// one without reloading. A path with its language
// (inLang()) is kept as it is.

// a page: a path ("/library", "/ru/map"), not a
// file ("img/x.jpg") or another site ("//x", "https:")
function isPage(to) {
  return /^\/(?!\/)/.test(to);
}

// the path of page "/library" in language l
function inLang(l, page) {
  return "/" + l + "/" + page.replace(/^\//, "");
}

// a page as a path with its language: "/library"
// in LANG, "/ru/map" as it is
function pathOf(to) {
  return langOf(to) ? to : inLang(LANG, to);
}

// the link of an <a> to a page: a path, opened by the
// click handler below, not by the browser
function setRoute(a, page) {
  a.setAttribute("href", pathOf(page));
  a.setAttribute("data-r", "");
}

// the page shown, as "/library" (the top: "/"), with
// its query
function pageNow() {
  const path = location.pathname
    .replace(/^\/[a-z]{2}(?=\/|$)/, "")
    .replace(/\/+$/, "");
  return (path || "/") + location.search;
}

// open a page: "/library" (or a path with its
// language); replace: the entry of history is
// replaced, not added to
function goTo(to, replace) {
  const url = pathOf(to);
  const now = location.pathname + location.search;
  if (url === now) return;
  if (replace) history.replaceState(null, "", url);
  else history.pushState(null, "", url);
  window.dispatchEvent(new Event("navigate"));
}

// back and forward
window.addEventListener("popstate", () => {
  window.dispatchEvent(new Event("navigate"));
});

// a link to a page: no reload
document.addEventListener("click", (e) => {
  const a = e.target.closest("a[data-r]");
  if (!a || e.defaultPrevented || e.button
    || e.metaKey || e.ctrlKey || e.shiftKey
    || e.altKey || a.target) return;
  e.preventDefault();
  goTo(a.getAttribute("href"));
});

// An old link: nxgir.am/#/library, /library, and
// the language at the end, /blog/<slug>/en,
// /map/<place>/ru, /features/hy: the same page with
// the language first
{
  let path = location.pathname;
  let search = location.search;
  if (location.hash.startsWith("#/")) {
    const [p, q] = location.hash.slice(1).split("?");
    path = p;
    search = q ? "?" + q : "";
  }
  if (!langOf(path)) {
    let l = LANG;
    const m = new RegExp("^/(blog|comics|features"
      + "|map)(/.*?)?/([a-z]{2})/?$").exec(path);
    if (m && LANGS.includes(m[3])) {
      l = m[3];
      path = "/" + m[1] + (m[2] || "");
    }
    history.replaceState(null, "",
      inLang(l, path) + search);
  }
  LANG = langOf(location.pathname);
  saveLang(LANG);
  document.documentElement.lang = LANG;
}

const SVG = "http://www.w3.org/2000/svg";

// An icon from SVG path data, 24x24, stroked.
function icon(paths, cls) {
  const s = document.createElementNS(SVG, "svg");
  s.setAttribute("viewBox", "0 0 24 24");
  s.setAttribute("fill", "none");
  s.setAttribute("stroke", "currentColor");
  s.setAttribute("stroke-width", "1.6");
  s.setAttribute("stroke-linecap", "round");
  s.setAttribute("stroke-linejoin", "round");
  s.setAttribute("aria-hidden", "true");
  if (cls) s.setAttribute("class", cls);
  for (const d of paths) {
    const p = document.createElementNS(SVG, "path");
    p.setAttribute("d", d);
    s.append(p);
  }
  return s;
}

const ICONS = {
  // contacts: an envelope, a branch (GitHub),
  // a camera (Instagram)
  mail: ["M4 6h16v12H4z", "M4 7l8 6 8-6"],
  // a speech bubble: the chat (/chat)
  chat: ["M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8"
    + "l-4 3v-3H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z",
  "M8 9.5h8M8 12.5h5"],
  branch: ["M7 4v12", "M17 8v1a4 4 0 0 1-4 4H9",
    "M7 20a2 2 0 1 0 0-.01", "M17 4a2 2 0 1 0 0 .01"],
  camera: [
    "M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7"
      + "a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4z",
    "M12 8a4 4 0 1 0 .01 0", "M17.2 6.8h.01"],
  // a soft cross, drawn like a pen stroke: take off
  // the list
  tick: ["M5 12.5l4.5 4.5L19 7.5"],
  close: ["M6.5 6c3.5 3 7 7 11 12",
    "M17.5 6c-3.5 3-7 7-11 12"],
  folder: [
    "M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8" +
      "a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z",
  ],
  book: [
    "M5 4h11a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2z",
    "M5 18a2 2 0 0 1 2-2h11",
  ],
  // three lines: the menu
  menu: ["M4 7h16", "M4 12h16", "M4 17h16"],
  // the Library's views: covers, rows
  covers: ["M4 4h6.5v8H4z", "M13.5 4H20v8h-6.5z",
    "M4 15h6.5v5H4z", "M13.5 15H20v5h-6.5z"],
  listview: ["M4 6h16", "M4 12h16", "M4 18h16"],
  // an open book: continue reading
  resume: [
    "M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2"
      + "c2-1.5 5-2 8-2V4c-3 0-6 .5-8 2z",
    "M12 6v14",
  ],
  // bars rising: the reader's own reading (/me)
  chart: ["M4 20h16", "M7 16v-3M12 16V7M17 16v-6"],
  // a clock: the readings
  clock: [
    "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18z",
    "M12 7v5l3 2",
  ],
  // a pen: the blog
  pen: [
    "M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z",
    "M13.5 6.5l4 4",
  ],
  // a sheet with a folded corner: the notes
  note: [
    "M5 4h14v11l-5 5H5z",
    "M14 20v-5h5",
    "M8 9h8M8 12.5h5",
  ],
  // a person: an author
  person: [
    "M12 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7z",
    "M5 20c0-4 3-6.5 7-6.5s7 2.5 7 6.5",
  ],
  // a circle with an i: about the project
  info: [
    "M12 21a9 9 0 1 0 0-18a9 9 0 0 0 0 18z",
    "M12 11v5M12 8h.01",
  ],
  // a rolled sheet with lines: about an author
  scroll: [
    "M7 4h11a2 2 0 0 1 0 4H7",
    "M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10"
      + "a2 2 0 0 0 2-2V8",
    "M9 12h7M9 15h5",
  ],
  // a pin: a place on the map
  pin: [
    "M12 21s-6-5.5-6-11a6 6 0 0 1 12 0"
      + "c0 5.5-6 11-6 11z",
    "M12 12a2 2 0 1 0 0-4a2 2 0 0 0 0 4z",
  ],
  // a person and a plus: become a contributor
  join: [
    "M9 11a3.5 3.5 0 1 0 0-7a3.5 3.5 0 0 0 0 7z",
    "M3 20a6 6 0 0 1 12 0",
    "M19 8v6M16 11h6",
  ],
  // two panels: the comics
  panels: [
    "M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4" +
      "a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
    "M3 12h18M12 4v8",
  ],
  // a card over another: the book cards
  cards: [
    "M8 7h11a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H8" +
      "a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z",
    "M4 16V5a1 1 0 0 1 1-1h11",
    "M10 11h7M10 14h7M10 17h4",
  ],
  // a folded map: the map
  map: [
    "M9 4L3 6v14l6-2l6 2l6-2V4l-6 2z",
    "M9 4v14M15 6v14",
  ],
  // a horn: the announcements
  horn: [
    "M4 10v4h3l7 4V6L7 10z",
    "M17.5 9a4 4 0 0 1 0 6",
  ],
  // a ticked box: the features
  tick: [
    "M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5" +
      "a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
    "M8 12l3 3l5-6",
  ],
  // a globe: the language slider shows or hides
  globe: [
    "M12 3a9 9 0 1 0 0 18a9 9 0 1 0 0-18z",
    "M3 12h18",
    "M12 3c3 2.5 3 15.5 0 18",
    "M12 3c-3 2.5-3 15.5 0 18",
  ],
  sun: [
    "M12 8a4 4 0 1 0 0 8a4 4 0 1 0 0-8z",
    "M12 2v2M12 20v2M2 12h2M20 12h2" +
      "M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4" +
      "M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  ],
  moon: [
    "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
  ],
  // the moon and a star: the black theme
  night: [
    "M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z",
    "M17 3v4M15 5h4",
  ],
  // the look menu: the system's (a screen), papyrus
  // (a reed), vellum (a quill), a candle
  screen: ["M4 5h16v11H4z", "M9 20h6M12 16v4"],
  reed: ["M12 22V3",
    "M12 9c-3 0-5-2-6-5c3 0 5 2 6 5z",
    "M12 14c3 0 5-2 6-5c-3 0-5 2-6 5z",
    "M12 19c-3 0-5-2-6-5c3 0 5 2 6 5z"],
  quill: ["M20 4c-8 0-13 5-14 13l-2 3",
    "M20 4c0 8-5 13-13 13", "M9 14h6"],
  candle: ["M9 12h6v9H9z", "M12 12v-2",
    "M12 3c2 2 2 4 0 6c-2-2-2-4 0-6z"],
  // a thick closed book with a clasp: the dark
  // old book
  tome: ["M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1"
    + "-2-2z", "M5 18a2 2 0 0 1 2-2h12",
    "M15 9h4v3h-4z"],
  left: ["M4 6h16M4 10h10M4 14h16M4 18h10"],
  // lines with an up-down arrow beside them
  spacing: ["M11 6h9M11 12h9M11 18h9",
    "M5 4v16M3 6l2-2l2 2M3 18l2 2l2-2"],
  center: ["M4 6h16M7 10h10M4 14h16M7 18h10"],
  back: ["M19 12H5M11 6l-6 6l6 6"],
  // two sliders: the text settings
  sliders: ["M4 7h9M17 7h3M4 17h3M11 17h9",
    "M15 5a2 2 0 1 0 0 4a2 2 0 1 0 0-4z",
    "M9 15a2 2 0 1 0 0 4a2 2 0 1 0 0-4z"],
  // two columns: the versions side by side
  columns: ["M4 5h7v14H4zM13 5h7v14h-7z"],
  // two rows: each line under its pair
  rows: ["M4 4h16v7H4zM4 13h16v7H4z"],
  // arrows out to both sides: full width
  width: ["M3 12h18M7 8l-4 4l4 4M17 8l4 4l-4 4"],
  // a cog wheel: all the settings
  gear: ["M18.9 10.0L21.4 10.2L21.4 13.8L18.9 14.0"
    + "L18.3 15.5L20.0 17.4L17.4 20.0L15.5 18.3"
    + "L14.0 18.9L13.8 21.4L10.2 21.4L10.0 18.9"
    + "L8.5 18.3L6.6 20.0L4.0 17.4L5.7 15.5"
    + "L5.1 14.0L2.6 13.8L2.6 10.2L5.1 10.0"
    + "L5.7 8.5L4.0 6.6L6.6 4.0L8.5 5.7"
    + "L10.0 5.1L10.2 2.6L13.8 2.6L14.0 5.1"
    + "L15.5 5.7L17.4 4.0L20.0 6.6L18.3 8.5z",
    "M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6z"],
  // a shield: the admin's page (in the menus,
  // for the admin only)
  shield: ["M12 3l8 3v6c0 5-3.4 8.2-8 9"
    + "c-4.6-.8-8-4-8-9V6z", "M9 12l2 2l4-4"],
  // a screen with a bar at the top and the
  // bottom: the bars hide on scrolling
  bars: ["M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1"
    + "H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z",
  "M4 8h16M4 16h16"],
  // a magnifying glass: search
  search: ["M11 4.5a6.5 6.5 0 1 0 0 13a6.5 6.5 0 1 0"
    + " 0-13z", "M16 16l4.5 4.5"],
  // an arrow head: a folded list
  fold: ["M9 6l6 6l-6 6"],
  // arrow heads to the sides: a shelf of covers
  // scrolled (coverRow())
  // reading aloud (js/tts.js): play, pause, a
  // sentence back and on
  play: ["M8 5.5v13l10.5-6.5z"],
  pause: ["M9 6v12", "M15 6v12"],
  skipback: ["M17 6l-8 6l8 6z", "M7 6v12"],
  skipnext: ["M7 6l8 6l-8 6z", "M17 6v12"],
  prev: ["M15 6l-6 6l6 6"],
  next: ["M9 6l6 6l-6 6"],
  // up and down: the found one before, after
  up: ["M6 15l6-6l6 6"],
  down: ["M6 9l6 6l6-6"],
  // an arrow into a tray: save for offline
  save: ["M12 4v11M7 10l5 5l5-5",
    "M4 17v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"],
  // a star: a bookmark (filled when set, .on)
  star: ["M12 3.5l2.6 5.4l5.9.8l-4.3 4.1l1 5.8"
    + "L12 16.8l-5.2 2.8l1-5.8l-4.3-4.1l5.9-.8z"],
  // lines with dots before them: the Contents
  toc: ["M9 6h11M9 12h11M9 18h11",
    "M4.5 6h.01M4.5 12h.01M4.5 18h.01"],
  // two links of a chain: a link to the line
  link: ["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0"
    + "-5.7-5.7l-1 1",
  "M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7"
    + " 5.7l1-1"],
  // arrows both ways, as ⇆: the two versions side
  // by side (the help texts name the button so)
  swap: ["M4 9h15M15 5l4 4l-4 4",
    "M20 15H5M9 11l-4 4l4 4"],
  // a flag: report an error
  flag: ["M5 21V4", "M5 4h11l-2 4l2 4H5"],
};

// 16490140 bytes: "15.7 MB"; as human() in
// nxgir_limits.py. (A second size(), 512 B to MB,
// was here once: the one further down won, so this
// is the one the pages always used.)
function size(n) {
  for (const [unit, k] of [["GB", 2 ** 30],
    ["MB", 2 ** 20], ["KB", 2 ** 10]]) {
    if (n >= k) return (n / k).toFixed(1) + " " + unit;
  }
  return n + " B";
}

// "3 books" in LANG: a count of a word that has a
// key "n.<word>" in i18n.js, else in English
function plural(n, word) {
  if (UI.en["n." + word]) return t("n." + word, n);
  return n + " " + word + (n === 1 ? "" : "s");
}

async function api(path) {
  if (STATIC) return staticApi(path);
  const r = await fetch("/api/" + path);
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || r.status);
  return data;
}

// scripts loaded when their page opens, not at start
// (notes/app-js-split.md); the published copy gives
// each its version (NXGIR_V, static.js)
const LAZY = {
  search: "js/search.js",
  map: "js/map.js",
  visits: "js/visits.js",
  account: "js/account.js",
  notes: "js/notes.js",
  blog: "js/blog.js",
  stats: "js/stats.js",
  admin: "js/admin.js",
  visitsfb: "js/visits-fb.js",
  tts: "js/tts.js",
  me: "js/me.js",
  chat: "js/chat.js",
};
const lazyLoads = {};
function need(name) {
  if (!lazyLoads[name]) {
    lazyLoads[name] = new Promise((ok, fail) => {
      const file = LAZY[name];
      const v = (window.NXGIR_V || {})[file];
      const s = document.createElement("script");
      s.src = file + (v ? "?v=" + v : "");
      s.onload = ok;
      s.onerror = () => {
        delete lazyLoads[name];
        s.remove();
        fail(new Error(t("error")));
      };
      document.head.append(s);
    });
  }
  return lazyLoads[name];
}

// -- the published copy (GitHub Pages) --
// No server there: scripts/build-site.py wrote the
// answers into files under data/, and sets
// NXGIR_STATIC (static.js). It only reads: no
// editing; bookmarks, notes (localSend()) and where
// you stopped are kept in this browser.

const STATIC = window.NXGIR_STATIC === true;
// accounts (js/account.js): on the published site
// only, not in the app or a copy read offline
const ACCOUNTS = STATIC
  && window.NXGIR_ACCOUNTS === true;
// reading aloud (js/tts.js): where the voice is,
// the published site (not the app) and nxgir web
const TTS_ON = !STATIC || window.NXGIR_TTS === true;
// this build of the published copy: after each
// file's address, so that a browser never mixes
// this app.js with data of another build
const BUILD = window.NXGIR_BUILD || "";

// Visits to the published copy are counted by
// GoatCounter (NXGIR_COUNT, set by static.js when
// build-site.py has a code): the page (its path
// starts with the language, /en/library) and its
// title, where the visitor came from and the screen
// width;
// no cookies, nothing about the visitor. Sent by
// sendBeacon() (or as an image where it is
// missing), as GoatCounter's own script does, so
// no script of theirs is loaded. And by Firebase
// (stat()). Not when a program drives the browser,
// and never on the local server.
//
// A page is counted once it is drawn (visit(),
// with its title), or, if the reader leaves it
// before that, as it is left (visitStart() of the
// next page, pagehide), with no title.
let counted = ""; // the page last counted
let waiting = ""; // opened, not yet counted
// the admin's own pages are not counted
const UNCOUNTED = /\/(admin|nocount|visits-firebase)$/;
function visitStart(path) {
  visitSend("");
  if (path === counted || UNCOUNTED.test(path)) {
    return;
  }
  waiting = path;
}

// the page opened is drawn (or failed): count it
function visit(path) {
  if (path === waiting) visitSend(document.title);
}

function visitSend(title) {
  if (!waiting) return;
  const q = { p: waiting };
  if (title) q.t = title;
  const first = counted === "";
  counted = waiting;
  waiting = "";
  // where they came from, on the first page only
  if (first && document.referrer) {
    q.r = document.referrer;
  }
  beacon(q, first);
}
addEventListener("pagehide", () => visitSend(""));

// q: GoatCounter's fields (p, t, r, e); first:
// the first page of this load
function beacon(q, first) {
  if (!STATIC || notCounted()) return;
  const bot = botKind(navigator.userAgent,
    navigator.webdriver);
  if (bot) {
    if (first) botStat(bot);
    return;
  }
  goat(q);
  stat(q, first);
}

// Crawlers that run the page's scripts (Google's,
// Bing's, link previews, headless browsers): a
// short name for one, from its user agent (ua)
// and navigator.webdriver (wd); "" for a reader.
// Counted apart, in the map b (botStat()), not as
// visits. BOTS: [kind, the words of its user
// agent]; the last, any other robot.
const BOTS = [
  ["google", "googlebot google-inspectiontool"
    + " adsbot google-"],
  ["bing", "bingbot bingpreview msnbot"],
  ["yandex", "yandex"],
  ["baidu", "baiduspider"],
  ["duckduckgo", "duckduckbot duckassistbot"],
  ["apple", "applebot"],
  ["meta", "facebookexternalhit facebot meta-"],
  ["preview", "telegrambot whatsapp discordbot"
    + " slackbot twitterbot linkedinbot"
    + " skypeuripreview vkshare"],
  ["ai", "gptbot chatgpt oai-search claudebot"
    + " claude- anthropic perplexity ccbot"
    + " bytespider amazonbot petalbot"],
  ["test", "lighthouse pagespeed gtmetrix"
    + " pingdom uptime"],
  ["headless", "headlesschrome phantomjs"
    + " puppeteer playwright selenium"],
  ["other", "bot/ bot; bot) crawl spider slurp"
    + " scrap fetch"],
].map(([kind, words]) => [kind, words.split(" ")]);
function botKind(ua, wd) {
  const u = String(ua || "").toLowerCase();
  for (const [kind, words] of BOTS) {
    if (words.some((w) => u.includes(w))) {
      return kind;
    }
  }
  return wd ? "headless" : "";
}

function isBot() {
  return !!botKind(navigator.userAgent,
    navigator.webdriver);
}

// a crawler's visit: one in b, by its kind
function botStat(kind) {
  if (!ACCOUNTS) return;
  statSend(statBody([["b", kind]],
    statDay(Date.now())));
}

function goat(q) {
  const url = window.NXGIR_COUNT;
  if (!url) return;
  const all = new URLSearchParams({ ...q,
    s: String(screen.width),
    rnd: Math.random().toString(36).slice(2) });
  const to = url + "?" + all;
  try {
    if (navigator.sendBeacon
      && navigator.sendBeacon(to)) return;
  } catch (e) {}
  new Image().src = to;
}

// -- the second counter: Firebase --
// Firestore (the accounts' project, as FIREBASE in
// js/account.js), a document a day (Yerevan's, as
// GoatCounter's): stats/<YYYY-MM-DD>, maps of
// counts, each one raised by one (a transform,
// firestore.rules allows nothing else):
//   p: pages, e: events (/read/<book>/50%), and
//   on the first page of a visit v: new or back,
//   c: time zone, s: phone, tablet or desktop,
//   r: the site they came from;
//   k: the names raised by the last write.
// One write a page. Read by /visits-firebase
// (js/visits-fb.js), for the admin only.
const FB_PROJECT = "nxgir-b55d0";
const STAT_DOCS = "projects/" + FB_PROJECT
  + "/databases/(default)/documents";
const STAT_URL = "https://firestore.googleapis.com"
  + "/v1/" + STAT_DOCS + ":commit";
// a browser seen before; a visit begun in this tab
const SEEN_KEY = "nxgir-seen";
const VISIT_KEY = "nxgir-visit";
// Yerevan: UTC+4, no summer time
const YEREVAN = 4 * 3600000;

// the day a time in ms is in, in Yerevan
function statDay(ms) {
  return new Date(ms + YEREVAN).toISOString()
    .slice(0, 10);
}

// a name in a map of counts: any text, kept short
function statKey(s) {
  return encodeURIComponent(String(s).slice(0, 200));
}

function screenKind(w) {
  return w < 600 ? "phone"
    : w < 1024 ? "tablet" : "desktop";
}

// the counts a hit raises: [[map, name]]; env, on
// the first page of a visit: {back, tz, w, ref}
function statFields(q, env) {
  const out = [[q.e ? "e" : "p", q.p]];
  if (env) {
    out.push(["v", env.back ? "back" : "new"],
      ["c", env.tz || "?"],
      ["s", screenKind(env.w)]);
    if (env.ref) out.push(["r", env.ref]);
  }
  return out;
}

// the first page of a visit (not a reload, not a
// new page of the same tab): what is known of it
function statEnv() {
  let back = false;
  let again = false;
  try {
    back = localStorage.getItem(SEEN_KEY) === "1";
    localStorage.setItem(SEEN_KEY, "1");
    again = sessionStorage.getItem(VISIT_KEY) === "1";
    sessionStorage.setItem(VISIT_KEY, "1");
  } catch (e) {}
  if (again) return null;
  let tz = "";
  try {
    tz = Intl.DateTimeFormat().resolvedOptions()
      .timeZone || "";
  } catch (e) {}
  let ref = "";
  try {
    const u = new URL(document.referrer);
    if (u.host !== location.host) {
      ref = u.hostname.replace(/^www\./, "");
    }
  } catch (e) {}
  return { back, tz, w: screen.width, ref };
}

// the request that raises the counts of a hit on
// a day (documents:commit, by Firestore's REST
// API); k names the count raised in each map, for
// firestore.rules; coll: stats, or views (day
// then <day>-<map>: viewBody() in js/part.js).
// fields: [[map, name]], each raised by one, or
// [[map, name, by]] (the minutes of t and a:
// readStat())
function statBody(fields, day, coll = "stats") {
  const k = {};
  for (const [m, name] of fields) {
    k[m] = { stringValue: statKey(name) };
  }
  return { writes: [{
    update: { name: STAT_DOCS + "/" + coll + "/"
      + day,
      fields: { k: { mapValue: { fields: k } } } },
    updateMask: { fieldPaths: ["k"] },
    updateTransforms: fields.map(([m, k, by]) => ({
      fieldPath: m + ".`" + statKey(k) + "`",
      increment: { integerValue: String(by || 1) } })),
  }] };
}

function stat(q, first) {
  if (!ACCOUNTS) return;
  const env = first ? statEnv() : null;
  statSend(statBody(statFields(q, env),
    statDay(Date.now())));
}

// The time read, to Firestore only (not
// GoatCounter: its plan counts each event): min
// minutes of the part read, added to its count in
// the map t of stats/<day> (READ_SEND in
// js/part.js; firestore.rules takes 1 to 10).
// m "a": the minutes heard, read aloud, in the
// map a (ttsFlush() in js/tts.js)
function readStat(part, min, m = "t") {
  if (!ACCOUNTS || !STATIC || isBot()
    || notCounted()) return;
  statSend(statBody([[m, part, min]],
    statDay(Date.now())));
}

function statSend(body) {
  try {
    fetch(STAT_URL, { method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true }).catch(() => {});
  } catch (e) {}
}

// A message to the site's author: the error
// report of the reader, sent from the site
// (reportError() in js/reader.js). A new document
// of messages/ in Firestore, its time set by the
// server, with the uid of the reader who sent it:
// only a reader signed in may write one, only the
// admin reads them (/admin; firestore.rules,
// message()). A wish (a book or translation a
// reader asks for, wishBox() in js/home.js) may
// come from a guest too, with no uid, and an
// e-mail to write back to. The longest each field
// may be, as in the rules:
const MSG_MAX = { text: 5000, page: 500, lang: 8,
  email: 200 };
const MSG_KINDS = ["msg", "error", "wish"];

// the request (documents:commit) that saves m
// ({text, page, kind, email}) as messages/<id>,
// sent by uid (none: a guest); only a new one
// (exists: false); an e-mail with a wish only
function msgBody(m, id, uid) {
  const fields = { kind: { stringValue:
    MSG_KINDS.includes(m.kind) ? m.kind : "msg" } };
  if (uid) fields.uid = { stringValue: uid };
  if (m.kind !== "wish") m = { ...m, email: "" };
  for (const [k, most] of Object.entries(MSG_MAX)) {
    const v = String(m[k] || "").trim()
      .slice(0, most);
    if (v) fields[k] = { stringValue: v };
  }
  return { writes: [{
    update: { name: STAT_DOCS + "/messages/" + id,
      fields },
    currentDocument: { exists: false },
    updateTransforms: [{ fieldPath: "t",
      setToServerValue: "REQUEST_TIME" }],
  }] };
}

// a new document's id: 20 letters and digits
function msgId() {
  const abc = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    + "abcdefghijklmnopqrstuvwxyz0123456789";
  const r = crypto.getRandomValues(new Uint8Array(20));
  return Array.from(r, (x) => abc[x % abc.length])
    .join("");
}

// send m as the reader signed in (call() in
// js/account.js); true once it is saved
async function sendMessage(m) {
  if (!signedIn()) return false;
  try {
    await need("account");
    await accountReady();
    const user = acc.auth.currentUser;
    if (!user) return false;
    await call("POST", ":commit", msgBody({
      lang: LANG, ...m }, msgId(), user.uid));
    return true;
  } catch (e) {
    return false;
  }
}

// send a wish: as the reader signed in, else as a
// guest (no account, no uid); true once saved
async function sendWish(m) {
  if (!ACCOUNTS) return false;
  m = { ...m, kind: "wish" };
  if (signedIn()) return sendMessage(m);
  try {
    const r = await fetch(STAT_URL, {
      method: "POST",
      headers: { "Content-Type":
        "application/json" },
      body: JSON.stringify(msgBody({ lang: LANG,
        ...m }, msgId(), "")) });
    return r.ok;
  } catch (e) {
    return false;
  }
}

// The site's own people are not counted: the
// admin's page (/admin, js/admin.js) has a switch
// that stops the counting in this browser (kept in
// it).
const NOCOUNT = "nxgir-nocount";
function notCounted() {
  try {
    return localStorage.getItem(NOCOUNT) === "1";
  } catch (e) {
    return false;
  }
}

// The site's admin: the uid of their Google
// account, signed in here. The same uid is in
// firebase/firestore.rules (a test checks it);
// that, not this, keeps the readers' profiles to
// the admin. Empty: no admin.
const ADMIN = "D6ruyYuQjFWTsGUIv1acZAJIrFb2";
function isAdmin() {
  const s = ACCOUNTS && syncState();
  return !!(ADMIN && s && s.uid === ADMIN);
}

// How far into a book readers get: the first time
// this browser sees the end of a quarter of it, an
// event "/read/<book>/50%" is counted (titled
// "<title> · 50%"). The part seen is the line of
// the last word on the screen. Kept per browser,
// so a reader who comes back is not counted again.
const DEPTHS = [25, 50, 75, 100];
// a counter to send to: GoatCounter or Firebase
const COUNTING = STATIC
  && (!!window.NXGIR_COUNT || ACCOUNTS);
function depth(title) {
  if (!COUNTING) return;
  const key = "nxgir-depth:" + R.name;
  let got = 0;
  try {
    got = Number(localStorage.getItem(key)) || 0;
  } catch (e) {}
  const line = R.wpos[lastWord()][0] + 1;
  const pct = 100 * line / R.lines;
  const now = DEPTHS.filter((d) => d <= pct + 0.5)
    .pop() || 0;
  if (now <= got) return;
  try {
    localStorage.setItem(key, String(now));
  } catch (e) {}
  for (const d of DEPTHS) {
    if (d <= got || d > now) continue;
    beacon({ p: "/read/" + R.name + "/" + d + "%",
      t: (title || R.name) + " · " + d + "%",
      e: "true" });
  }
}

// A tab picked by the reader (not one restored
// on opening the page): an event
// "/library/tab/starred", each time.
function tabEvent(page, tab) {
  beacon({ p: "/" + page + "/tab/" + tab,
    e: "true" });
}

// files the words are spread over, per language;
// as BUCKETS in build-site.py
const BUCKETS = 256;
const buckets = new Map();

// a file of the published copy; tried twice, as a
// network may drop a request
async function json(url) {
  if (BUILD) url += "?b=" + BUILD;
  let r;
  try {
    r = await fetch(url);
  } catch (e) {
    await new Promise((ok) => setTimeout(ok, 1000));
    r = await fetch(url);
  }
  if (!r.ok) {
    throw new Error(r.status === 404
      ? "Not in the published copy" : r.status);
  }
  return r.json();
}

// FNV-1a over the code points of a word: which file
// it is in; as bucket() in build-site.py
function bucket(w) {
  let x = 0x811c9dc5;
  for (const ch of w) {
    x = Math.imul(x ^ ch.codePointAt(0), 0x01000193);
  }
  return (x >>> 0) % BUCKETS;
}

function readAt(name) {
  SY.used = true;
  try {
    return JSON.parse(localStorage.getItem(
      "nxgir-read:" + name) || "null");
  } catch (e) {
    return null;
  }
}

// -- bookmarks and notes of the published copy --
// No server there: they are kept in this browser
// (localStorage), one entry a book, with the same
// answers as /api/mark and /api/note.

function localGet(name) {
  SY.used = true;
  try {
    const d = JSON.parse(localStorage.getItem(
      "nxgir-marks:" + name) || "null");
    return { marks: d?.marks || [],
      notes: d?.notes || [] };
  } catch (e) {
    return { marks: [], notes: [] };
  }
}

function localPut(name, d) {
  try {
    localStorage.setItem("nxgir-marks:" + name,
      JSON.stringify(d));
  } catch (e) {
    throw new Error(t("r.nosave"));
  }
  changed("nxgir-marks:" + name);
}

// -- the account --
// Signed in (js/account.js), what is kept in this
// browser is kept in the account too: bookmarks and
// notes, where each book was left, the starred
// books, the saved searches (SYNCED: the keys of
// localStorage). Only the reader's own reading,
// not settings: notes/dev/web.md.
// SYNC_KEY: who is signed in here, and when each
// key was changed here (t) and last sent or taken
// (up), times in ms.
const SYNCED = ["nxgir-marks:", "nxgir-read:",
  "nxgir-stars", "nxgir-searches", "nxgir-log:"];
const SYNC_KEY = "nxgir-sync";

function syncState() {
  try {
    const s = JSON.parse(
      localStorage.getItem(SYNC_KEY) || "null");
    if (s && s.uid) {
      return { t: {}, up: {}, ...s };
    }
  } catch (e) {}
  return null;
}

function signedIn() {
  return ACCOUNTS && syncState() !== null;
}

// The chat's dot (js/chat.js): how many messages
// are new to the reader (to the admin: in every
// chat), kept in the browser as CHAT_KEY = {uid,
// at, has, u: {id: n}}. Looked for again, by a
// query (a read for each chat), at most every
// CHAT_EVERY when the reader has chats (has),
// else once a day (chatDue(), at each page)
const CHAT_KEY = "nxgir-chats";
const CHAT_EVERY = 600000;
const CHAT_DAY = 86400000;

// the reader's, or a new one; null signed out
function chatState() {
  const s = ACCOUNTS ? syncState() : null;
  if (!s) return null;
  try {
    const c = JSON.parse(
      localStorage.getItem(CHAT_KEY) || "null");
    if (c && c.uid === s.uid) return { u: {}, ...c };
  } catch (e) {}
  return { uid: s.uid, at: 0, has: false, u: {} };
}

function chatCount(s) {
  return s ? Object.values(s.u)
    .reduce((a, n) => a + n, 0) : 0;
}

// the welcome (chatWelcome() in js/chat.js), read
// in this browser: until then, the dot for
// everyone, signed in or not
const CHAT_HI = "nxgir-chat-hi";
function chatHiSeen() {
  try {
    return localStorage.getItem(CHAT_HI) === "1";
  } catch (e) {
    return true;
  }
}

// the dot on More and on the links to /chat
function chatDot() {
  document.documentElement.classList.toggle(
    "chat-new", ACCOUNTS && (!chatHiSeen()
      || chatCount(chatState()) > 0));
}

function chatDue(s, now) {
  return !!s && now - (s.at || 0)
    >= (s.has ? CHAT_EVERY : CHAT_DAY);
}

// what js/account.js does after a change: sent
// soon (sendSoon())
let afterChange = null;

// The page shown and what is taken from the
// account (redraw() in js/account.js): used, it
// read a key of SYNCED (readAt(), localGet(),
// starsHere()), so it is drawn again; fn, it puts
// the keys taken in place itself (onSynced()).
// Both cleared by route().
const SY = { used: false, fn: null };

function onSynced(fn) {
  SY.fn = fn;
}

// f when the browser has a moment (or in 3 s at
// most), so it does not hold up the page drawn
function whenIdle(f) {
  if (window.requestIdleCallback) {
    requestIdleCallback(() => f(),
      { timeout: 3000 });
  } else {
    setTimeout(f, 200);
  }
}

// a key of SYNCED changed here: its time, and sent
// soon
function changed(key) {
  const s = ACCOUNTS ? syncState() : null;
  if (!s) return;
  s.t[key] = Math.max(Date.now(),
    (s.t[key] || 0) + 1);
  try {
    localStorage.setItem(SYNC_KEY,
      JSON.stringify(s));
  } catch (e) {}
  if (afterChange) afterChange();
}

// -- the reader's own log (/me, js/me.js) --
// The time read (tick() in js/part.js), by the
// reader's own day and hour and by part, a key a
// month: nxgir-log:2026-12 = {device: {day: {hour:
// {part: seconds}}}}. Each browser adds to its own
// device only (DEVICE_KEY, kept here, not synced),
// so the counts only grow and two copies are
// joined by the larger of each (mergeValue() in
// js/account.js). Marked changed every LOG_SEND
// seconds read and when the page is hidden
// (logFlush()); sent seldom (SEND_LAZY in
// js/account.js).
const LOG_PRE = "nxgir-log:";
const DEVICE_KEY = "nxgir-device";
const LOG_SEND = 300;
const logUnsent = new Set();
let logSec = 0;

function deviceId() {
  let id = localStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = Math.random().toString(36).slice(2, 10);
    localStorage.setItem(DEVICE_KEY, id);
  }
  return id;
}

// "2026-12": the month of a Date, in the
// reader's own time
function logMonth(d) {
  return d.getFullYear() + "-"
    + String(d.getMonth() + 1).padStart(2, "0");
}

function logRead(part, sec, now = new Date()) {
  const key = LOG_PRE + logMonth(now);
  try {
    const all = JSON.parse(
      localStorage.getItem(key) || "{}");
    const dev = deviceId();
    const days = all[dev] || (all[dev] = {});
    const d = now.getDate();
    const hours = days[d] || (days[d] = {});
    const hr = now.getHours();
    const parts = hours[hr] || (hours[hr] = {});
    parts[part] = (parts[part] || 0) + sec;
    localStorage.setItem(key, JSON.stringify(all));
  } catch (e) {
    return; // nowhere to keep it
  }
  logUnsent.add(key);
  logSec += sec;
  if (logSec >= LOG_SEND) logFlush();
}

function logFlush() {
  for (const k of logUnsent) changed(k);
  logUnsent.clear();
  logSec = 0;
}

// {marks, notes} of the open book, each with "at":
// the index of its word
function localPlaces(name) {
  const d = localGet(name);
  const at = new Map(R.wpos.map((p, i) =>
    [p[0] + "," + p[1], i]));
  const of = (pos) => at.get(pos[0] + "," + pos[1]);
  return {
    marks: d.marks.filter((m) => of(m) !== undefined)
      .map((m) => ({ pos: m, at: of(m) })),
    notes: d.notes.map((n) => ({ ...n,
      at: of(n.pos) ?? 0 })),
  };
}

// every bookmark kept in this browser, as
// /api/bookmarks gives them
async function localBookmarks() {
  const items = [];
  const names = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k.startsWith("nxgir-marks:")) {
        names.push(k.slice(12));
      }
    }
  } catch (e) {}
  for (const name of names.sort()) {
    const lines = new Set(
      localGet(name).marks.map((m) => m[0] + 1));
    for (const line of [...lines].sort((a, b) =>
      a - b)) {
      let text = "";
      let title = name.split("/").pop();
      try {
        text = await lineText(name, line);
        title = (await lineText(name, 1)) || title;
      } catch (e) {}
      items.push({ name, title, line,
        text: quoteOf(text.trim(), 90) });
    }
  }
  return { items };
}

// every bookmark and note kept in this browser, as
// /api/saved gives them; titles from
// data/titles.json, the books read last first
async function localSaved() {
  let titles = {};
  try {
    titles = await json("data/titles.json");
  } catch (e) {}
  const books = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith("nxgir-marks:")) continue;
      const name = k.slice(12);
      const d = localGet(name);
      if (!d.marks.length && !d.notes.length) continue;
      books.push({ name, d,
        seen: (readAt(name) || {}).t || 0 });
    }
  } catch (e) {}
  books.sort((a, b) => b.seen - a.seen
    || (a.name < b.name ? -1 : 1));
  const out = [];
  for (const { name, d, seen } of books) {
    const marks = [];
    for (const pos of d.marks) {
      let text = "";
      try {
        text = await lineText(name, pos[0] + 1);
      } catch (e) {}
      marks.push({ pos, line: pos[0] + 1,
        text: quoteOf(text.trim(), 90) });
    }
    out.push({ name, seen,
      title: titles[name] || name.split("/").pop(),
      marks,
      notes: d.notes.map((n, i) => ({ ...n, i,
        line: n.pos[0] + 1 })) });
  }
  return { books: out };
}

// the start of a text, cut at a space with …
function quoteOf(text, width = 50) {
  if (text.length <= width) return text;
  let cut = text.slice(0, width - 1);
  if (cut.includes(" ")) {
    cut = cut.slice(0, cut.lastIndexOf(" "));
  }
  return cut.replace(/[ ,.]+$/, "") + "…";
}

function localSend(path, body) {
  const d = localGet(body.name);
  if (path === "mark") {
    const k = JSON.stringify(body.pos);
    const i = d.marks.findIndex((m) =>
      JSON.stringify(m) === k);
    if (i >= 0) d.marks.splice(i, 1);
    else d.marks.push(body.pos);
    d.marks.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  } else if ("i" in body) {
    if (body.delete === true) d.notes.splice(body.i, 1);
    else d.notes[body.i].text = body.text;
  } else {
    const [lo, hi] = sentenceOf(R.wsel.get(
      body.pos[0] + "," + body.pos[1]));
    d.notes.push({ pos: R.wpos[lo],
      quote: quoteOf(wordsOf(lo, hi)),
      text: body.text,
      date: new Date().toISOString().slice(0, 10) });
    d.notes.sort((a, b) => a.pos[0] - b.pos[0]
      || a.pos[1] - b.pos[1]);
  }
  localPut(body.name, d);
  // from the Notes page no book is open
  return R.name === body.name
    ? localPlaces(body.name) : d;
}

// the books read in this browser, newest first, as
// /api/recent gives them: n of them, or all for 0;
// titles from data/titles.json
async function recentHere(n) {
  let titles = {};
  try {
    titles = await json("data/titles.json");
  } catch (e) {}
  const loaded = Object.keys(titles).length > 0;
  const pre = "nxgir-read:";
  const items = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith(pre)) continue;
      const r = readAt(k.slice(pre.length));
      if (!r || r.hidden) continue;
      const name = k.slice(pre.length);
      // a book no longer on the site
      if (loaded && !(name in titles)) continue;
      items.push({ name,
        title: titles[name] || r.title
          || name.split("/").pop(),
        progress: r.pct, seen: r.t || 0 });
    }
  } catch (e) {}
  items.sort((a, b) => b.seen - a.seen);
  return n > 0 ? items.slice(0, n) : items;
}

async function staticApi(path) {
  const [route, query] = path.split("?");
  const q = new URLSearchParams(query);
  if (route === "shelf") {
    const f = q.get("folder") || "";
    const data = await json("data/shelf/" +
      (f ? enc(f) + "/" : "") + "index.json");
    for (const item of data.items) {
      const r = item.folder ? null : readAt(item.name);
      if (r) item.progress = r.pct;
    }
    return data;
  }
  if (route === "saved") return localSaved();
  if (route === "bookmarks") {
    return localBookmarks();
  }
  if (route === "timeline") {
    return json("data/timeline.json");
  }
  if (route === "blog") {
    return json("data/blog.json");
  }
  if (route === "features") {
    return json("data/features.json");
  }
  if (route === "authors") {
    return json("data/authors.json");
  }
  if (route === "author") {
    return json("data/author/" + enc(q.get("id"))
      + ".json");
  }
  if (route === "book-cards") {
    return json("data/book-cards/"
      + (q.get("lang") || "hy") + ".json");
  }
  if (route === "book-info") {
    return json("data/book/" + q.get("id")
      .split("/").map(enc).join("/") + ".json");
  }
  if (route === "comics") {
    return json("data/comics.json");
  }
  if (route === "map") {
    return json("data/map.json");
  }
  if (route === "recent") {
    return { items: await recentHere(
      Number(q.get("n")) || 0) };
  }
  if (route === "stats") {
    return json("data/stats.json");
  }
  if (route === "popular") {
    return json("data/popular.json");
  }
  if (route === "visits") {
    return json("data/visits.json");
  }
  if (route === "library") {
    return { ...(await json("data/library.json")),
      stars: starsHere() };
  }
  if (route === "volume") {
    const data = await json("data/volume/" +
      enc(q.get("folder")) + ".json");
    for (const g of data.groups) {
      for (const p of g.parts) {
        const r = readAt(p.name);
        if (r) {
          p.progress = r.pct;
          p.seen = r.t || 0;
        }
      }
    }
    return data;
  }
  if (route === "book") {
    const name = q.get("name");
    const data = await json("data/book/" + enc(name)
      + ".json");
    const r = readAt(name);
    if (r) data.at = r.at;
    return data;
  }
  if (route === "word") {
    const w = q.get("w").trim();
    const k = q.get("lang") + "/" + bucket(w);
    if (!buckets.has(k)) {
      buckets.set(k, json("data/word/" + k + ".json")
        .catch((e) => {
          buckets.delete(k);
          throw e;
        }));
    }
    const e = (await buckets.get(k))[w];
    return { word: w, abbr: e ? e[0] : [],
      meaning: e ? e[1] : [] };
  }
  // search: the files of build-site.py
  if (route === "search") {
    const key = loose(q.get("w").trim());
    const k = "search/" + bucket(key);
    if (!buckets.has(k)) {
      buckets.set(k, json("data/" + k + ".json")
        .catch((e) => {
          buckets.delete(k);
          throw e;
        }));
    }
    const e = (await buckets.get(k))[key];
    return { key, entry: e || null };
  }
  if (route === "search-fuzzy") {
    const k = "search/fuzzy/" + q.get("k") + "/"
      + Number(q.get("n"));
    if (!buckets.has(k)) {
      buckets.set(k, json("data/" + k + ".json")
        .catch((e) => {
          buckets.delete(k);
          throw e;
        }));
    }
    return buckets.get(k);
  }
  if (route === "search-parts") {
    return json("data/search/parts.json");
  }
  if (route === "search-lemmas") {
    return json("data/search/lemmas.json");
  }
  if (route === "lines") {
    return json("data/lines/" + enc(q.get("name"))
      + "/" + Number(q.get("k")) + ".json");
  }
  throw new Error(t("err.static"));
}

// the end of every tab title
const NAME = "Նախագիր | nxGir";

// the top page's title, as in index.html: what
// search results show
function topTitle() {
  return NAME + " · " + t("title.top");
}

function enc(name) {
  return name.split("/").map(encodeURIComponent)
    .join("/");
}

function show(...kids) {
  // (replaceChildren would write null as "null")
  main.replaceChildren(
    ...withHub(withSearch(kids)), siteFooter());
  window.scrollTo(0, 0);
}

// a page without the footer (the Library: its
// lists go on to the bottom of the screen)
function showBare(...kids) {
  main.replaceChildren(
    ...withHub(withSearch(kids)));
  window.scrollTo(0, 0);
}

// the bottom of every page: the main pages, the
// license, how to help and who made it
const REPO = "https://github.com/serjhnn/nx-gir";
const BY_SA = "https://creativecommons.org/"
  + "licenses/by-sa/4.0/";

function siteFooter() {
  const pages = ["library", "search", "reference",
    "blog", "comics", "map", "features", "timeline",
    "about", "recent"];
  return h("footer", { class: "site-foot" },
    h("p", { class: "foot-name" },
      h("span", { lang: "hy" }, "Նախագիր"),
      h("span", { class: "foot-sep",
        "aria-hidden": "true" }),
      named("nxGir")),
    h("nav", { "aria-label": t("nav.pages") },
      pages.flatMap((p, i) => [
        i ? " · " : null,
        h("a", { href: "/" + p }, t("nav." + p))])),
    h("p", { class: "foot-keep" }, t("foot.tr"),
      h("a", { href: BY_SA, rel: "license" },
        "CC BY-SA 4.0"),
      t("foot.pd")),
    h("p", {},
      h("a", { href: "/contribute" },
        t("foot.join")),
      " · ",
      h("a", { href: "/news" }, t("nav.news")),
      " · ",
      h("a", { href: "/privacy" }, t("nav.privacy")),
      " · ",
      h("a", { href: REPO }, "GitHub"),
      offlineLink()),
    h("p", { class: "foot-keep" }, t("foot.by1"),
      h("a", { href: "/about/contacts" },
        t("foot.name")),
      t("foot.by2")));
}

// the published site only: a link to /offline
function offlineLink() {
  if (!hasWorker()) return null;
  return [" · ", h("a", { href: "/offline" },
    t("nav.offline"))];
}

// an error, and under it what the site is: a
// search engine that hits an error quotes that,
// not the error (data-nosnippet)
function showError(msg) {
  show(
    h("p", { class: "error", "data-nosnippet": "" },
      msg + ". ",
      h("a", { href: "/" }, t("back.library"))),
    ABOUT
  );
}

// Library / grabar / bible: links up the folders;
// above: [{label, folder}] from the API, with the
// names of LIBRARY.tsv, else the folder names.
function crumbs(path, last, above) {
  const nav = h("nav", { class: "crumbs",
    "aria-label": "Folders" });
  const parts = path ? path.split("/") : [];
  if (!last) parts.pop();
  nav.append(h("a", { href: "/" },
    t("nav.library")));
  parts.forEach((p, i) => {
    const to = parts.slice(0, i + 1).join("/");
    const a = above && above[i];
    nav.append(h("span", { class: "sep" }, "/"),
      h("a", { href: a ? a.to : folderHref(to),
        lang: a ? "hy"
        : null }, a ? a.label : p));
  });
  return nav;
}

// -- theme --

// The theme button opens a menu, one list: the
// themes (the system's, light, dark, black) and the
// papers behind the page (PAPERS, as in the text
// settings once, but not plain); one is picked: a
// theme clears the paper, a paper replaces it.
// themeMenu holds the button and the menu; it moves
// to the reading tools and back.
const button = document.getElementById("theme");
const topBar = button.parentNode;
const themeMenu = h("div",
  { class: "font-menu theme-menu" });
button.replaceWith(themeMenu);
themeMenu.append(button);
button.setAttribute("aria-haspopup", "menu");
button.setAttribute("aria-expanded", "false");

const THEMES = ["light", "dark", "black"];
const THEME_ICONS = {
  light: "sun", dark: "moon", black: "night",
  system: "screen" };
const PAPER_ICONS = {
  plain: "left", papyrus: "reed", parchment: "book",
  vellum: "quill", candle: "candle",
  darkbook: "tome" };

function theme() {
  const t = document.documentElement.dataset.theme;
  return THEMES.includes(t) ? t : "light";
}

// the one picked, or "system" if none was
function themePicked() {
  let t = null;
  try {
    t = localStorage.getItem("nxgir-theme");
  } catch (e) {}
  return THEMES.includes(t) ? t : "system";
}

function systemTheme() {
  return matchMedia("(prefers-color-scheme: dark)")
    .matches ? "dark" : "light";
}

function setTheme(t) {
  try {
    if (t === "system") {
      localStorage.removeItem("nxgir-theme");
    } else {
      localStorage.setItem("nxgir-theme", t);
    }
  } catch (e) {}
  document.documentElement.dataset.theme =
    t === "system" ? systemTheme() : t;
  drawTheme();
}

// the system's theme followed while none is picked
matchMedia("(prefers-color-scheme: dark)")
  .addEventListener("change", () => {
    if (themePicked() === "system") {
      setTheme("system");
    }
  });

function paperNow() {
  return document.documentElement.dataset.paper
    || "plain";
}

function drawTheme() {
  drawBanner();
  const p = paperNow();
  // a paper, if one is picked, else the theme
  button.replaceChildren(icon(ICONS[p === "plain"
    ? THEME_ICONS[theme()] : PAPER_ICONS[p]]));
  // one choice: the paper's name, else the theme's
  button.title = t("theme.pick", p === "plain"
    ? t("theme." + themePicked()) : t("paper." + p));
  button.setAttribute("aria-label", button.title);
  themeMenu.querySelectorAll("[data-pick]")
    .forEach((o) => o.setAttribute("aria-checked",
      String(p === "plain"
        ? o.dataset.pick === themePicked()
        : o.dataset.pick === "paper:" + p)));
}

// the menu, made when first opened (PAPERS and the
// words are not ready while this file loads), and
// again in another language
let themeList = null;
function themeItems() {
  const opt = (key, sample, name, pick) => {
    const o = h("button", { class: "font-opt",
      type: "button", role: "menuitemradio",
      "data-pick": key }, sample, h("span",
      { class: "font-name" }, name));
    o.addEventListener("click", () => {
      pick();
      themeOpen(false);
      button.focus();
    });
    return o;
  };
  const themes = ["system"].concat(THEMES)
    .map((k) => opt(k, h("span", {
      class: "theme-sample", "data-sample": k },
    icon(ICONS[THEME_ICONS[k]])), t("theme." + k),
    () => {
      setPaper(PAPERS.indexOf("plain"));
      setTheme(k);
    }));
  const papers = PAPERS.map((p, i) => p === "plain"
    ? null : opt("paper:" + p, h("span", {
      class: "paper-sample", "data-paper": p },
    icon(ICONS[PAPER_ICONS[p]])), t("paper." + p),
    () => setPaper(i))).filter(Boolean);
  // one list, one choice: a theme (on plain paper)
  // or a paper
  return [h("div", { class: "theme-group" },
    themes.concat(papers))];
}

function themeAway(e) {
  if (!themeMenu.contains(e.target)) {
    themeOpen(false);
  }
}

function themeKeys(e) {
  const opts = [...themeList.querySelectorAll(
    ".font-opt")];
  const k = opts.indexOf(document.activeElement);
  if (e.key === "Escape") {
    themeOpen(false);
    button.focus();
  } else if (e.key === "ArrowDown"
    || e.key === "ArrowUp") {
    e.preventDefault();
    const d = e.key === "ArrowDown" ? 1 : -1;
    const n = k < 0 ? 0
      : (k + d + opts.length) % opts.length;
    opts[n].focus();
  }
}

// listeners only while open
function themeOpen(on) {
  if (on && !themeList) {
    themeList = h("div", {
      class: "font-list theme-list", role: "menu",
      "aria-label": t("theme.menu") },
    themeItems());
    themeMenu.append(themeList);
    drawTheme();
  }
  if (!themeList) return;
  themeList.hidden = !on;
  button.setAttribute("aria-expanded", String(on));
  const go = on ? "addEventListener"
    : "removeEventListener";
  document[go]("pointerdown", themeAway);
  document[go]("keydown", themeKeys);
  if (on) {
    (themeList.querySelector(
      "[aria-checked='true']")
      || themeList.querySelector(".font-opt"))
      .focus({ preventScroll: true });
  }
}

button.addEventListener("click", () =>
  themeOpen(!themeList || themeList.hidden));

// -- the account button --
// On the published site (ACCOUNTS), before the
// theme button: a guest (a person) when signed out,
// the first letter of the reader's name when signed
// in. It opens the account's menu (accountMenu() of
// js/account.js, loaded on the first click).
const accMenu = h("div",
  { class: "font-menu acc-menu" });
const accButton = h("button", {
  class: "icon-btn acc-btn", type: "button",
  "aria-haspopup": "menu", "aria-expanded": "false",
});
accMenu.append(accButton);
if (ACCOUNTS) topBar.insertBefore(accMenu, themeMenu);

function drawAccButton() {
  if (!ACCOUNTS) return;
  const s = syncState();
  const name = (s && s.name) || "";
  accButton.classList.toggle("in", s !== null);
  accButton.replaceChildren(name
    ? h("span", { class: "acc-initial",
      "aria-hidden": "true" },
    [...name][0].toUpperCase())
    : icon(ICONS.person));
  accButton.title = s
    ? t("acc.h") + (name ? ": " + name : "")
    : t("acc.in");
  accButton.setAttribute("aria-label",
    accButton.title);
}

accButton.addEventListener("click", () => {
  need("account").then(() => accountMenu(),
    () => alert(t("acc.nonet")));
});
window.addEventListener("langchange",
  drawAccButton);

// another language: the menu is made again
window.addEventListener("langchange", () => {
  themeOpen(false);
  themeList?.remove();
  themeList = null;
});

// the pages are always the wide ones (.wide on
// <html>, set early by theme.js; a phone gets its
// layout from the media queries in style.css)
document.documentElement.classList.remove("phone");
document.documentElement.classList.add("wide");

// -- the language --
// A slider in the top bar (Հայ, Eng, Рус), opened by
// the globe button: the three languages, each a link
// to the page shown in it, the thumb under the
// current one. The names are short; the full name
// is the title and the aria-label. route() sees
// the new language in the address and sends
// "langchange": the thumb slides, the menus, the
// tab bar and the buttons draw their words again,
// then the page itself is drawn.

function langButton() {
  const nav = h("nav", { class: "lang-slider",
    id: "lang-slider", role: "group" });
  // hidden at first: the globe opens it; a language
  // picked, the globe again, Escape or a click
  // elsewhere close it
  const globe = h("button", {
    class: "icon-btn lang-globe", type: "button",
    "aria-controls": "lang-slider" }, icon(ICONS.globe));
  const show = (on) => {
    nav.hidden = !on;
    globe.setAttribute("aria-expanded", String(on));
  };
  globe.addEventListener("click",
    () => show(nav.hidden));
  nav.addEventListener("click", (e) => {
    if (e.target.closest("a")) show(false);
  });
  document.addEventListener("click", (e) => {
    if (nav.hidden) return;
    if (nav.contains(e.target)) return;
    if (globe.contains(e.target)) return;
    show(false);
  });
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || nav.hidden) return;
    show(false);
    globe.focus();
  });
  // short in the bar, the full name on a phone, where
  // the slider has a row of its own (style.css)
  const links = LANGS.map((l) => h("a",
    { lang: l, hreflang: l },
    h("span", { class: "ls" }, LANG_SHORT[l]),
    h("span", { class: "lf" }, LANG_FULL[l])));
  nav.append(...links);
  const draw = () => {
    nav.setAttribute("aria-label", t("lang.pick"));
    nav.title = t("lang.pick");
    globe.title = t("lang.pick");
    globe.setAttribute("aria-label", t("lang.pick"));
    nav.style.setProperty("--i", LANGS.indexOf(LANG));
    links.forEach((a, i) => {
      const l = LANGS[i];
      setRoute(a, inLang(l, pageNow()));
      a.title = LANG_FULL[l];
      a.setAttribute("aria-label", LANG_FULL[l]);
      if (l === LANG) {
        a.setAttribute("aria-current", "true");
      } else a.removeAttribute("aria-current");
    });
  };
  window.addEventListener("navigate", draw);
  // the language changes after "navigate": the links
  // in each language and the thumb, drawn again
  window.addEventListener("langchange", draw);
  draw();
  show(false);
  topBar.prepend(nav);
  topBar.append(globe);
}

// the language of the address, if it changed: kept,
// and every part drawn once (not the page) told
function followLang() {
  const l = langOf(location.pathname) || LANG;
  if (l === LANG) return;
  LANG = l;
  saveLang(l);
  document.documentElement.lang = l;
  drawTheme();
  window.dispatchEvent(new Event("langchange"));
}
