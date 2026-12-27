// nx-gir web: the search box and searching from the
// reader, route() (which page an address opens) and
// start(). Loaded last: the other scripts are in
// js/ (index.html; notes/app-js-split.md).
"use strict";

// -- the 3D map --

// the 3D map in view ({ stop() } of web/map3d.js),
// let go when another page opens
let m3 = null;
function stopMap3d() {
  if (m3) m3.stop();
  m3 = null;
}

// -- search across the library (notes/search.md) --

// The index is nxgir_search.py's: /api/search gives
// a word's entry, {spelling: [[part, line, +line,
// ...]]}, or {"*": lines} for a word too common to
// search alone; /api/search-parts the parts, books
// and authors (in the Library's order); /api/lines
// 100 lines of a part, for the lines shown.

// the words of a search, as WORD_RE in the reader
const SEARCH_WORD = /\p{L}+(?:[՛՜՞՟'’]\p{L}*)*/gu;
// the texts a search shows: Grabar first
const SEARCH_IN = ["all", "grabar", "ashkharhabar"];
// their names, in LANG
function searchInName(w) {
  return w === "all" ? t("s.all") : t("shelf." + w);
}
// lines a part's file holds (CHUNK in Python)
const SEARCH_CHUNK = 100;
// the last results, for ‹ › in the reader (this tab)
const FOUND = "nxgir-found";
// line files kept (about 40 KB each)
const LINE_FILES = 60;
const searchCache = new Map();
const lineFiles = new Map();
let searchParts = null;

function searchHref(q, where, open, forms, mode, deep,
  spell) {
  const p = new URLSearchParams({ q });
  if (where && where !== "grabar") p.set("in", where);
  if (forms === false) p.set("forms", "0");
  if (mode === "all") p.set("m", "all");
  if (deep) p.set("deep", "1");
  if (spell) p.set("sp", spell);
  if (open && open.size) {
    p.set("open", [...open].join(","));
  }
  return "/search?" + p;
}

// -- searches kept --
// The saved ones (☆; in the account too: SYNCED)
// and the recent ones (this browser only), each
// {q, href, t} (and name, a saved one renamed):
// href is the search's address with its filters,
// without the authors opened. The newest first.
const SAVED_SEARCHES = "nxgir-searches";
const RECENT_SEARCHES = "nxgir-recent";
const RECENT_MAX = 8;
const SAVED_MAX = 200;
// saved ones shown under the search box
const SAVED_SHOWN = 5;

function searchesKept(key) {
  try {
    const s = JSON.parse(
      localStorage.getItem(key) || "[]");
    return Array.isArray(s) ? s.filter((x) => x
      && typeof x.q === "string"
      && typeof x.href === "string") : [];
  } catch (e) {
    return [];
  }
}

function keepSearches(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch (e) {}
  if (key === SAVED_SEARCHES) changed(key);
}

// x first, the others that are the same after it
// left out; at most max
function searchFirst(list, x, max, same) {
  return [x, ...list.filter((y) => !same(x, y))]
    .slice(0, max);
}

// the same words: one recent search for them, the
// last filters picked
function sameWords(x, y) {
  return x.q.toLowerCase() === y.q.toLowerCase();
}

function sameHref(x, y) {
  return x.href === y.href;
}

function rememberSearch(q, href) {
  keepSearches(RECENT_SEARCHES, searchFirst(
    searchesKept(RECENT_SEARCHES),
    { q, href, t: Date.now() }, RECENT_MAX,
    sameWords));
}

function searchSaved(href) {
  return searchesKept(SAVED_SEARCHES)
    .some((x) => x.href === href);
}

// saved, or no longer; true if it is now
function toggleSavedSearch(q, href) {
  const s = searchesKept(SAVED_SEARCHES);
  if (s.some((x) => x.href === href)) {
    keepSearches(SAVED_SEARCHES,
      s.filter((x) => x.href !== href));
    return false;
  }
  keepSearches(SAVED_SEARCHES, searchFirst(s,
    { q, href, t: Date.now() }, SAVED_MAX,
    sameHref));
  return true;
}

function forgetSearch(key, href) {
  keepSearches(key, searchesKept(key)
    .filter((x) => x.href !== href));
}

// a saved one's name; "" for none (its words)
function renameSearch(href, name) {
  keepSearches(SAVED_SEARCHES,
    searchesKept(SAVED_SEARCHES).map((x) => {
      if (x.href !== href) return x;
      const y = { q: x.q, href: x.href, t: x.t };
      if (name && name !== x.q) y.name = name;
      return y;
    }));
}

// the filters of a search, in words: "Grabar ·
// without word forms"
function searchAbout(href) {
  const p = new URLSearchParams(
    href.split("?")[1] || "");
  const w = p.get("in");
  const out = [searchInName(SEARCH_IN.includes(w)
    ? w : "grabar")];
  if (p.get("m") === "all") out.push(t("s.mall"));
  if (p.get("forms") === "0") {
    out.push(t("s.noforms"));
  }
  if (p.get("sp")) out.push(t("s.spell", p.get("sp")));
  if (p.get("deep") === "1") out.push(t("s.deep"));
  return out.join(" · ");
}

// does a kept search have the words typed
function searchFits(x, typed) {
  if (!typed) return true;
  const all = (x.q + " " + (x.name || ""))
    .toLowerCase();
  return typed.toLowerCase().split(/\s+/)
    .every((w) => all.includes(w));
}

// the list under the search box: the saved
// searches, then the recent ones, those with the
// words typed
function searchList(input) {
  const list = h("div", { class: "sbox-list",
    role: "group", "aria-label": t("s.kept") });
  list.hidden = true;
  const hide = () => {
    list.hidden = true;
  };
  const row = (x, saved) => {
    const go = h("a", { class: "sbox-go",
      href: x.href },
    // ★ is its button, at the end
    icon(saved ? ICONS.search : ICONS.clock),
    h("span", { class: "sbox-q", lang: "hy" },
      x.name || x.q),
    h("span", { class: "sbox-about" },
      (x.name ? x.q + " · " : "")
      + searchAbout(x.href)));
    go.addEventListener("click", hide);
    const star = btn(saved ? "★" : "☆", () => {
      toggleSavedSearch(x.q, x.href);
      draw();
    }, { class: "sbox-star",
      "aria-pressed": String(saved),
      "aria-label": t(saved ? "s.unsave" : "s.save"),
      title: t(saved ? "s.unsave" : "s.save") });
    const forget = saved ? null : btn("✕", () => {
      forgetSearch(RECENT_SEARCHES, x.href);
      draw();
    }, { class: "sbox-forget",
      "aria-label": t("s.forget"),
      title: t("s.forget") });
    return h("li", { class: saved ? "on" : null },
      go, star, forget);
  };
  const draw = () => {
    const typed = input.value.trim();
    const saved = searchesKept(SAVED_SEARCHES);
    const hrefs = new Set(saved.map((x) => x.href));
    const fit = saved.filter((x) =>
      searchFits(x, typed));
    const recent = searchesKept(RECENT_SEARCHES)
      .filter((x) => !hrefs.has(x.href)
        && searchFits(x, typed));
    if (!fit.length && !recent.length) return hide();
    const clear = recent.length && !typed
      ? btn(t("s.clearrecent"), () => {
        keepSearches(RECENT_SEARCHES, []);
        draw();
      }, { class: "link-btn" }) : null;
    const more = saved.length > SAVED_SHOWN
      || (saved.length && !typed)
      ? h("a", { href: "/searches" },
        t("s.allsaved")) : null;
    if (more) more.addEventListener("click", hide);
    list.replaceChildren(
      fit.length ? h("p", { class: "sbox-head" },
        t("s.savedh")) : null,
      fit.length ? h("ul", {}, fit.slice(0,
        SAVED_SHOWN).map((x) => row(x, true))) : null,
      recent.length ? h("p", { class: "sbox-head" },
        t("s.recent")) : null,
      recent.length ? h("ul", {}, recent.map((x) =>
        row(x, false))) : null,
      clear || more ? h("div", { class: "sbox-foot" },
        clear, more) : null);
    list.hidden = false;
  };
  // a tap in the list keeps the box focused, so the
  // list stays open (and the keyboard up)
  list.addEventListener("mousedown", (e) => {
    e.preventDefault();
  });
  // ↑ ↓ through the searches, Esc back to the box
  list.addEventListener("keydown", (e) => {
    const gos = [...list.querySelectorAll(".sbox-go")];
    const i = gos.indexOf(document.activeElement);
    if (e.key === "Escape") {
      // back in the box, which opens the list: then
      // closed
      input.focus();
      hide();
    } else if (e.key === "ArrowDown" && i >= 0) {
      if (gos[i + 1]) gos[i + 1].focus();
    } else if (e.key === "ArrowUp" && i >= 0) {
      if (i) gos[i - 1].focus();
      else input.focus();
    } else return;
    e.preventDefault();
  });
  return { list, draw, hide };
}

// 1 074: thousands apart, as in the mockups
function nf(n) {
  return String(n).replace(/\B(?=(\d{3})+$)/g, " ");
}

// the search box at the top of every page; it stays
// in view on scrolling (style.css)
function searchBox(value) {
  const input = h("input", { type: "search", name: "q",
    placeholder: t("s.box") + "…",
    "aria-label": t("s.box"),
    enterkeyhint: "search", autocomplete: "off",
    autocapitalize: "off", spellcheck: "false" });
  input.value = value || "";
  const clear = h("button", { type: "button",
    class: "sbox-x", "aria-label": t("clear"),
    title: t("clear") }, "✕");
  const kept = searchList(input);
  const showClear = () => {
    clear.hidden = !input.value;
  };
  showClear();
  input.addEventListener("input", () => {
    showClear();
    kept.draw();
  });
  clear.addEventListener("click", () => {
    input.value = "";
    showClear();
    input.focus();
    kept.draw();
  });
  // the saved and recent searches: on a tap in the
  // box, gone when the focus leaves
  input.addEventListener("focus", kept.draw);
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") kept.hide();
    if (e.key === "ArrowDown" && !kept.list.hidden) {
      e.preventDefault();
      const go = kept.list.querySelector(".sbox-go");
      if (go) go.focus();
    }
  });
  const form = h("form", { class: "sbox",
    role: "search" },
  icon(ICONS.search), input, clear);
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const q = input.value.trim();
    if (!q) return;
    kept.hide();
    input.blur();
    goTo(searchHref(q));
  });
  const wrap = h("div", { class: "search-wrap" },
    form, kept.list);
  wrap.addEventListener("focusout", (e) => {
    if (!wrap.contains(e.relatedTarget)) kept.hide();
  });
  stickBelow(wrap);
  return wrap;
}

// The height of what is stuck at the top: the top
// bar on the top page and the search box, as --stick;
// the Library's tabs and the reader's tools stick
// below it (style.css)
const stuckTop = new ResizeObserver(() => setStick());
let stuckBox = null;
function stickBelow(wrap) {
  if (stuckBox) stuckTop.unobserve(stuckBox);
  stuckBox = wrap;
  stuckTop.observe(wrap);
}
stuckTop.observe(topBar.parentNode);
function setStick() {
  const head = topBar.parentNode.offsetHeight;
  const root = document.documentElement.style;
  const home = document.body.classList.contains("home");
  root.setProperty("--head", head + "px");
  const box = stuckBox && stuckBox.isConnected
    ? stuckBox.offsetHeight : 0;
  root.setProperty("--stick",
    (home ? head : 0) + box + "px");
}

// a page's parts with the search box: under the
// first shelf on the top page, else first; the results
// page has its own
function withSearch(kids) {
  kids = kids.filter((k) => k != null);
  requestAnimationFrame(setStick);
  // not in the reader: its tools are at the top, and
  // a word or a selection is searched from there
  // (searchWordButton(), selection button)
  if (document.body.classList.contains("reading")) {
    return kids;
  }
  if (kids.some((k) => k.classList
    && k.classList.contains("search-wrap"))) {
    return kids;
  }
  const box = searchBox("");
  // on the top page: under its first shelf of
  // covers, else under its picture
  const at = ["shelf-row", "going", "top-banner"]
    .map((c) => kids.findIndex((k) => k.classList
      && k.classList.contains(c)))
    .find((i) => i >= 0);
  kids.splice(at == null ? 0 : at + 1, 0, box);
  return kids;
}

async function searchEntry(w) {
  const k = loose(w);
  if (!searchCache.has(k)) {
    searchCache.set(k, api("search?w="
      + encodeURIComponent(w)).catch((e) => {
      searchCache.delete(k);
      throw e;
    }));
  }
  return searchCache.get(k);
}

async function partsOf() {
  if (!searchParts) {
    searchParts = api("search-parts").catch((e) => {
      searchParts = null;
      throw e;
    });
  }
  return searchParts;
}

// line n (1-based) of a part, from its file of 100
async function lineText(name, n) {
  const k = Math.floor((n - 1) / SEARCH_CHUNK);
  const id = name + "|" + k;
  if (!lineFiles.has(id)) {
    lineFiles.set(id, api("lines?name="
      + encodeURIComponent(name) + "&k=" + k)
      .catch((e) => {
        lineFiles.delete(id);
        throw e;
      }));
  }
  // the oldest files go: a long search reads many
  if (lineFiles.size > LINE_FILES) {
    lineFiles.delete(lineFiles.keys().next().value);
  }
  const data = await lineFiles.get(id);
  return data.lines[(n - 1) % SEARCH_CHUNK] || "";
}

// {"part:line": [spelling, ...]} of an entry
function linesOf(entry) {
  const out = new Map();
  for (const [s, rows] of Object.entries(entry)) {
    for (const [p, ...ns] of rows) {
      let n = 0;
      ns.forEach((d, i) => {
        n = i ? n + d : d;
        const id = p + ":" + n;
        if (!out.has(id)) out.set(id, []);
        out.get(id).push(s);
      });
    }
  }
  return out;
}

function hitHref(q, name, line, r) {
  return "/read/" + enc(name) + "?" + new
  URLSearchParams({ line, q, r });
}

// a test of a name: has it every word of q, as the
// start of one of its words, in either spelling
function nameFits(q) {
  const want = q.split(/\s+/).map(loose)
    .filter(Boolean);
  return (name) => {
    const ws = String(name || "")
      .split(/[\s,.()-]+/).map(loose);
    return want.every((w) =>
      ws.some((x) => x.startsWith(w)));
  };
}

// -- searching the library from the reader --

// in the word panel: the word in the whole library,
// with how many Grabar lines have it
function searchWordButton(w) {
  const n = h("span", { class: "n" });
  const a = h("a", { class: "s-btn",
    href: searchHref(w) }, icon(ICONS.search),
  t("s.library"), n);
  Promise.all([partsOf(), searchEntry(w)])
    .then(([parts, f]) => {
      if (!f.entry || f.entry["*"]) return;
      let k = 0;
      for (const id of linesOf(f.entry).keys()) {
        const p = Number(id.split(":")[0]);
        if (parts.parts[p][0].startsWith("grabar/")) k++;
      }
      if (k) n.textContent = " · " + nf(k);
    }).catch(() => {});
  return a;
}

// text selected in the reader (a long press, or a
// drag over the words): a button at the bottom of
// the screen searches its words in the library
const selSearch = h("a", { class: "sel-search",
  hidden: "" });
// at most this many words: a few words, not a page
const SEL_WORDS = 6;
let selTimer = 0;
document.addEventListener("selectionchange", () => {
  clearTimeout(selTimer);
  selTimer = setTimeout(() => {
    const sel = document.getSelection();
    const text = sel && !sel.isCollapsed
      ? sel.toString() : "";
    const words = text.match(SEARCH_WORD) || [];
    const inText = R.text && R.text.isConnected
      && sel.rangeCount
      && R.text.contains(sel.getRangeAt(0)
        .commonAncestorContainer);
    if (!inText || !words.length
      || words.length > SEL_WORDS) {
      selSearch.hidden = true;
      return;
    }
    const q = words.join(" ");
    setRoute(selSearch, searchHref(q));
    selSearch.replaceChildren(icon(ICONS.search),
      h("span", {}, t("s.sel"),
        h("b", { lang: "hy" }, q)));
    selSearch.hidden = false;
  }, 250);
});
selSearch.addEventListener("click", () => {
  selSearch.hidden = true;
});
window.addEventListener("navigate", () => {
  selSearch.hidden = true;
});

// -- a result in the reader: the words marked, and
// ‹ › to the results before and after it --

// R.found from /read/...?q=&r=: the search, this
// result's number and the list, if this tab has it
function foundOf(q, r, name, line) {
  if (!q) return null;
  const f = { q, r: -1, list: null,
    back: searchHref(q),
    keys: new Set((q.match(SEARCH_WORD) || [])
      .map(loose)) };
  try {
    const s = JSON.parse(sessionStorage.getItem(FOUND)
      || "null");
    const x = s && s.q === q && s.list[r];
    if (x && x[0] === name && x[1] === line) {
      Object.assign(f, { r, list: s.list,
        back: s.back });
    }
  } catch (e) {}
  return f;
}

// the word searched on a line, or its first word
function foundWord(line) {
  R.refs = [];
  R.keys.forEach((k, j) => {
    if (R.found.keys.has(loose(k))) R.refs.push(j);
  });
  const i = R.refs.find((j) => R.wpos[j][0] === line);
  return i === undefined ? wordOfLine(line) : i;
}

// in the reader's tools: back to the results, and
// the result before and after
function foundStrip() {
  const f = R.found;
  const n = f.list ? f.list.length : 0;
  const to = (k, sign, label) => {
    const x = n && f.list[k];
    return x ? h("a", { class: "icon-btn",
      href: hitHref(f.q, x[0], x[1], k),
      "aria-label": label, title: label }, sign)
      : h("span", { class: "icon-btn off",
        "aria-hidden": "true" }, sign);
  };
  return h("div", { class: "found" },
    h("a", { class: "icon-btn", href: f.back,
      "aria-label": t("s.back"),
      title: t("s.back") }, icon(ICONS.back)),
    h("span", { class: "t" }, t("s.q"),
      h("b", { lang: "hy" }, f.q), n ? h("br") : null,
      n ? t("s.nth", f.r + 1, n) : null),
    n ? to(f.r - 1, "‹", t("prev")) : null,
    n ? to(f.r + 1, "›", t("next")) : null);
}

// pages that are wider on a large screen
const BROAD = ["", "reference"];

async function route() {
  clearTimeout(placeTimer);
  // unsaved text: ask before leaving the editor
  if (E.back) {
    E.back = false;
    return;
  }
  if (E.hash && pageNow() !== E.hash) {
    if (!leaveOk()) {
      E.back = true;
      goTo(E.hash);
      return;
    }
  }
  // a new build waiting: this page from it
  if (takeBuild(shownHash || "",
    pageNow().replace(/^\//, ""))) return;
  E.dirty = false;
  E.save = null;
  E.hash = "";
  stopMap3d();
  followLang();
  const hash = pageNow().replace(/^\//, "");
  const was = tabNow;
  tabNow = pageTab(hash);
  markTab(tabNow);
  if (shownHash !== null) {
    rememberTab(shownHash, window.scrollY, was);
  }
  if (shownHash !== hash) prevHash = shownHash || "";
  shownHash = hash;
  document.body.classList.remove("peek");
  if (R.timer) savePos(true);
  R.name = "";
  SY.used = false;
  SY.fn = null;
  closePanel();
  R.panel = null;
  R.par = null;
  R.others = [];
  // going to another part keeps the reading layout,
  // or the page would narrow and widen while it loads
  if (!hash.startsWith("read/")) clearReading();
  document.body.classList.remove("home");
  // the pages of shelves and cards: wider on a
  // computer (.broad, style.css)
  document.body.classList.toggle("broad",
    BROAD.includes(hash.split(/[/?]/)[0]));
  // back to the top bar from the reading tools
  // (in its place: before the language globe)
  if (themeMenu.parentNode !== topBar) {
    themeMenu.remove();
    topBar.insertBefore(themeMenu,
      topBar.querySelector(".lang-globe"));
  }
  // counted once drawn, or as it is left
  let counting = "/" + LANG + "/" + hash;
  try {
    counting = "/" + LANG + "/"
      + decodeURIComponent(hash);
  } catch (e) {}
  visitStart(counting);
  try {
    if (hash.startsWith("read/")) {
      // /read/<book>?line=N opens at line N; with
      // q=, a search's result (r= its number)
      const [path, query] = hash.split("?");
      const p = new URLSearchParams(query);
      const line = Number(p.get("line"));
      const name = decodeURIComponent(path.slice(5));
      await book(name, line, foundOf(p.get("q"),
        Number(p.get("r")), name, line));
      // opened at the top: the bars are there
      requestAnimationFrame(peekNow);
    } else if (hash.startsWith("edit/")) {
      E.hash = pageNow();
      await edit(decodeURIComponent(hash.slice(5)));
    } else if (hash.startsWith("new/")) {
      E.hash = pageNow();
      await newText(hash.slice(4));
    } else if (hash === "search"
      || hash.startsWith("search?")) {
      await need("search");
      await searchPage(hash.slice(7));
    } else if (hash === "timeline") {
      await timelinePage();
    } else if (hash === "blog"
      || hash.startsWith("blog/")) {
      await need("blog");
      await blogPage(decodeURIComponent(
        hash.slice(5)));
    } else if (hash === "comics"
      || hash.startsWith("comics/")) {
      await need("blog");
      await comicsPage(decodeURIComponent(
        hash.slice(7)));
    } else if (hash.startsWith("3d/")) {
      await need("map");
      await model3dPage(decodeURIComponent(
        hash.slice(3)));
    } else if (hash === "map3d"
      || hash.startsWith("map3d/")) {
      await need("map");
      await map3dPage(decodeURIComponent(
        hash.slice(6)));
    } else if (hash === "map"
      || hash.startsWith("map/")) {
      await need("map");
      await mapPage(decodeURIComponent(hash.slice(4)));
    } else if (hash === "features"
      || hash.startsWith("features/")) {
      await need("blog");
      await featuresPage(hash.slice(9));
    } else if (hash === "reference") {
      await referencePage();
    } else if (hash === "contribute") {
      contributePage();
    } else if (hash === "about"
      || hash === "about/contacts") {
      aboutPage(hash.slice(6));
    } else if (hash === "privacy") {
      privacyPage();
    } else if (hash === "news"
      || hash.startsWith("news/")) {
      newsPage(decodeURIComponent(hash.slice(5)));
    } else if (hash === "stats") {
      await need("stats");
      await statsPage();
    } else if (hash === "offline") {
      await offlinePage();
    } else if (hash === "settings") {
      settingsPage();
    } else if (hash === "nocount") {
      // the old hidden page: its switch is on
      // /admin now
      goTo("/admin", true);
    } else if (hash === "admin") {
      await need("admin");
      await adminPage();
    } else if (hash === "visits-firebase") {
      await need("visitsfb");
      await visitsFbPage();
    } else if (hash === "visits") {
      await need("visits");
      await visitsPage();
    } else if (hash === "chat"
      || hash.startsWith("chat/")) {
      await need("chat");
      await chatPage(hash.slice(5));
    } else if (hash === "me") {
      await need("me");
      await mePage();
    } else if (hash === "recent") {
      await recentPage();
    } else if (hash.startsWith("notes?")) {
      // the address before the tabs were pages
      const tab = new URLSearchParams(hash.slice(6))
        .get("tab");
      goTo({ marks: "/bookmarks",
        searches: "/searches" }[tab] || "/notes",
      true);
    } else if (["notes", "bookmarks", "searches"]
      .includes(hash)) {
      await need("notes");
      await notesPage(hash === "bookmarks" ? "marks"
        : hash);
    } else if (hash === "library"
      || hash.startsWith("library/")) {
      await libraryPage(decodeURIComponent(
        hash.slice(8)));
    } else if (hash.startsWith("b/")) {
      await bookPage(decodeURIComponent(hash.slice(2)));
    } else if (hash.startsWith("f/")) {
      await shelf(decodeURIComponent(hash.slice(2)));
    } else {
      await shelf("");
    }
    backToPlace(hash);
  } catch (e) {
    clearReading();
    showError(e.message || t("error"));
  }
  // counted when drawn, or failed (core.js)
  visit(counting);
  // the chat's dot, and new messages looked for
  // when it is time (js/chat.js)
  chatDot();
  if (chatDue(chatState(), Date.now())) {
    whenIdle(() => need("chat").then(
      () => chatPoll(), () => {}));
  }
}

// Back (the phone's back button too) returns to the
// place on the page left: each history entry keeps its
// scroll, written as the page scrolls; a new page has
// none and starts at the top. The reader keeps its own
// place (savePos), so not for read/.
if ("scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}

function reading(hash) {
  return hash.startsWith("read/");
}

let placeTimer = 0;
window.addEventListener("scroll", () => {
  clearTimeout(placeTimer);
  placeTimer = setTimeout(() => {
    const hash = pageNow().replace(/^\//, "");
    if (reading(hash)) return;
    history.replaceState(
      { ...(history.state || {}), y: window.scrollY },
      "");
    rememberTab(hash, window.scrollY, tabNow);
  }, 150);
}, { passive: true });

function backToPlace(hash) {
  const y = restoreY
    || (history.state && history.state.y);
  restoreY = 0;
  if (!reading(hash) && y) window.scrollTo(0, y);
}

// What runs at load and needs functions from all over
// the app: run last, once every script is loaded, so
// that app.js can be split (notes/app-js-split.md).
// Code above that runs at load uses only what is
// defined before it (tests/test_web.py checks).
function start() {
  langButton();
  tabs = tabBar();
  headerMenu();
  sideNav();
  window.addEventListener("scroll", peekNow,
    { passive: true });
  document.body.append(selSearch);
  hearWorker();
  window.addEventListener("navigate", route);
  drawTheme();
  drawAccButton();
  route();
  startWorker();
  // signed in here: the account is kept in step,
  // once the page is drawn (Firebase is big)
  if (signedIn()) {
    whenIdle(() => need("account").then(
      () => accountStart(), () => {}));
  }
}
start();
