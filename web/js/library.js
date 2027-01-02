// nx-gir web: the readings, a book's page (/b/) and
// the Library (/library).
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// -- readings --

// how many of the books read last the top page
// shows; /recent shows them all
const RECENT = 3;

// "seen" (seconds) as "how long ago", in LANG
function ago(seen) {
  if (!seen) return "";
  const s = Date.now() / 1000 - seen;
  const n = (k) => Math.max(1, Math.floor(s / k));
  if (s < 60) return t("ago.now");
  if (s < 3600) return t("ago.min", n(60));
  if (s < 86400) return t("ago.hour", n(3600));
  if (s < 2 * 86400) return t("ago.yesterday");
  if (s < 30 * 86400) return t("ago.days", n(86400));
  const d = new Date(seen * 1000);
  return day(d.toISOString().slice(0, 10), true);
}

// the folders of the Library: Grabar, then its
// translations at the same paths (PARALLEL in
// nxgir_web.py); a book in one has a page
// (volume()), and its folder names its language
// (shelf.<folder> in UI). An author's own folder,
// two levels down, stays on the shelf.
const PAGED = ["grabar", "ashkharhabar", "english"];
// the language of the text of each (TRANSLATIONS in
// nxgir_web.py; Grabar as Armenian)
const PAGED_LANGS = ["hy", "hy", "en"];

// the language of a book's text, from its folder
function textLang(name) {
  const i = PAGED.indexOf(name.split("/")[0]);
  return i >= 0 ? PAGED_LANGS[i] : "hy";
}

// a part of a translation as the Grabar part it
// translates; a Grabar part as it is
const TR_TOP = new RegExp(
  "^(?:" + PAGED.slice(1).join("|") + ")/");
function grabarOf(name) {
  return name.replace(TR_TOP, PAGED[0] + "/");
}

// a styled question before a reading is taken off
// the list: true when answered yes
function askForget(title) {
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
      class: "icon-btn danger" },
    t("remove"));
    no.addEventListener("click", () => end(false));
    yes.addEventListener("click", () => end(true));
    box.append(h("div", { class: "ask-card",
      lang: LANG },
    h("h2", {}, t("forget.q")),
    h("p", { class: "ask-book", lang: "hy" }, title),
    h("p", { class: "ask-note" }, t("forget.note")),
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

// take a book off the list of readings: where it
// was left stays, and reading it again brings it
// back
async function forget(name) {
  if (!STATIC) {
    await send("forget", { name });
    return;
  }
  const r = readAt(name);
  if (!r) return;
  r.hidden = true;
  try {
    localStorage.setItem("nxgir-read:" + name,
      JSON.stringify(r));
  } catch (e) {}
  changed("nxgir-read:" + name);
}

// books read, newest first (/api/recent)
function readingList(items) {
  const list = h("ul", { class: "readings" });
  for (const r of items) {
    const pct = r.progress || 0;
    const fill = h("span");
    fill.style.width = pct + "%";
    const top = r.name.split("/")[0];
    const lang = PAGED.includes(top)
      ? t("shelf." + top) : "";
    const when = ago(r.seen);
    const x = h("button", { type: "button",
      class: "forget",
      "aria-label": t("forget.title"),
      title: t("forget.title") },
    icon(ICONS.close));
    x.addEventListener("click", async () => {
      if (!await askForget(r.title)) return;
      x.disabled = true;
      try {
        await forget(r.name);
      } catch (e) {
        x.disabled = false;
        return;
      }
      route(); // the next one moves up
    });
    list.append(h("li", {},
      x,
      h("a", { href: "/read/" + enc(r.name),
        lang: "hy" }, r.title),
      h("div", { class: "meta" },
        lang ? h("span", { class: "tag" }, lang)
          : null,
        h("span", {}, pct + "%"),
        when ? h("span", {}, "· " + when) : null),
      h("span", { class: "progress", role: "img",
        "aria-label": pct + "%" }, fill)));
  }
  return list;
}

async function recentPage() {
  const data = await api("recent");
  document.title = t("nav.recent") + " · " + NAME;
  show(
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("h1", {}, t("recent.h1")),
    h("p", { class: "sub" },
      STATIC ? t("recent.static") : t("recent.local")),
    data.items.length
      ? h("section", { class: "recent all" },
        readingList(data.items))
      : h("p", { class: "empty" }, t("recent.none"),
        h("a", { href: "/" }, t("nav.library"))));
}

// -- a book's page --

function dirOf(name) {
  return name.split("/").slice(0, -1).join("/");
}

// where a folder opens: the page of a book (three
// levels down in grabar/), or the plain shelf
function folderHref(dir) {
  const [top, ...rest] = dir.split("/");
  if (rest.length > 1 && PAGED.includes(top)) {
    return "/b/" + enc(dir);
  }
  return dir ? "/f/" + enc(dir) : "/";
}

// the name of a link up: the Library in LANG, the
// authors and books in Armenian
function upLabel(u) {
  return u.to === "/library" ? t("nav.library")
    : u.label;
}

// links up: [{label, to}] as volume() gives them
function upLinks(up) {
  const nav = h("nav", { class: "crumbs",
    "aria-label": t("nav.library") });
  up.forEach((u, i) => {
    if (i) nav.append(h("span", { class: "sep" }, "/"));
    nav.append(h("a", { href: u.to,
      lang: u.to === "/library" ? null : "hy" },
    upLabel(u)));
  });
  return nav;
}

// one part of a book: its number, first heading,
// whether it is translated, and how far it is read
function partRow(p, here) {
  const meta = h("span", { class: "meta" });
  if (p.translated) {
    meta.append(h("span", { class: "done" }, "⇆"));
  }
  if (p.progress != null) {
    const fill = h("span");
    fill.style.width = p.progress + "%";
    meta.append(p.progress + "%",
      h("span", { class: "progress", role: "img",
        "aria-label": t("pct.read", p.progress) },
      fill));
  }
  const a = h("a", { class: "row part",
    href: "/read/" + enc(p.name) },
  h("span", { class: "num" }, String(p.n)),
  p.title ? h("span", { class: "name", lang: "hy" },
    p.title)
    : h("span", { class: "name" }, t("part.n", p.n)),
  meta);
  if (here) a.setAttribute("aria-current", "true");
  return a;
}

// the switch of a book's page between its text and
// its translation (volume()'s sides): the thumb
// slides over, then the other side's page opens
function sideSwitch(folder, sides) {
  const top = folder.split("/")[0];
  const box = h("div", { class: "side-switch",
    role: "group", "data-side": top,
    "aria-label": t("vol.side") },
  h("span", { class: "thumb", "aria-hidden": "true" }));
  // the thumb's place: --i of --n halves, thirds...
  const at = (i) => box.style.setProperty("--i", i);
  box.style.setProperty("--n", sides.length);
  for (const [i, to] of sides.entries()) {
    const side = to.split("/")[0];
    const b = h("button", { type: "button",
      "aria-pressed": String(side === top) },
    t("shelf." + side));
    if (side === top) at(i);
    b.addEventListener("click", () => {
      if (side === top) return;
      box.dataset.side = side;
      at(i);
      for (const o of box.querySelectorAll("button")) {
        o.setAttribute("aria-pressed",
          String(o === b));
      }
      const still = matchMedia(
        "(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => goTo("/b/" + enc(to), true),
        still ? 0 : 220);
    });
    box.append(b);
  }
  return box;
}

// /b/<folder>: a book, its parts in order; the
// button goes on from where it was left
async function bookPage(folder) {
  const data = await api("volume?folder=" +
    encodeURIComponent(folder));
  document.title = data.book + " · " + NAME;
  let last = null;
  for (const g of data.groups) {
    for (const p of g.parts) {
      if (p.progress != null && (!last
        || p.seen > last.seen)) last = p;
    }
  }
  const first = data.groups[0].parts[0];
  const go = last || first;
  const groups = data.groups.map((g) => {
    const list = h("ul", { class: "shelf" });
    for (const p of g.parts) {
      list.append(h("li", {}, partRow(p)));
    }
    return h("section", { class: "volume-group" },
      g.label ? h("h2", {}, g.label) : null, list);
  });
  // back up one level, as the Library's ← Home
  const up = data.up[data.up.length - 1];
  // the author under the title, when written
  // about; co-authors (LIBRARY.tsv) before it
  const people = data.authors || [];
  const by = h("p", { class: "by", hidden: "" });
  const own = folder.split("/").length === 2;
  if (!own && people.length > 1) {
    by.classList.add("co-names");
    by.append(...authorNames(people, by));
    watchNames(by);
  } else if (!own) {
    by.append(up.label, authorInfoBtn(
      folder.split("/")[1], up.label, by));
  }
  show(
    h("p", { class: "crumbs" },
      h("a", { href: up.to, lang: up.to
        === "/library" ? null : "hy" },
      "← " + upLabel(up))),
    h("div", { class: "volume" },
      h("h1", { lang: "hy" }, data.book,
        own ? authorInfoBtn(folder.split("/")[1],
          data.book) : null),
      own ? null : by,
      (data.sides || []).length > 1
        ? sideSwitch(folder, data.sides) : null,
      data.title !== data.book
        ? h("p", { class: "sub", lang: "hy" },
          data.title) : null,
      h("p", { class: "sub" }, plural(data.total,
        "part") + (data.done ? t("vol.done",
        data.done, data.total) : "")),

      h("p", { class: "intro-btn" },
        h("a", { class: "icon-btn primary",
          href: "/read/" + enc(go.name) },
        last ? [t("vol.go"), go.title
          ? h("span", { lang: "hy" }, go.title)
          : t("part.n", go.n)] : t("vol.start"))),
      groups));
}

// -- library --

// starred books of the Library, newest first:
// in the saved state on the local server, in this
// browser on the published copy
const STARS = "nxgir-stars";

function starsHere() {
  SY.used = true;
  try {
    const s = JSON.parse(
      localStorage.getItem(STARS) || "[]");
    return Array.isArray(s) ? s : [];
  } catch (e) {
    return [];
  }
}

// the tab of the Library last shown in this
// browser: "all", "starred" or "reading"
const LIB_TAB = "nxgir-library-tab";
const LIB_TABS = ["all", "starred", "reading",
  "bookmarks"];

function libraryTab() {
  try {
    const t = localStorage.getItem(LIB_TAB);
    return LIB_TABS.includes(t) ? t : "all";
  } catch (e) {
    return "all";
  }
}

// the books of the Library being read, last read
// first: [{b, by, at: the part read last, its
// progress, part ("3/12" for a book in parts) and
// seen}]. A translation read counts for its book.
function readingBooks(data, items) {
  const of = new Map();
  for (const a of data.authors) {
    for (const b of a.books) {
      const key = b.parts > 1 ? dirOf(b.first)
        : b.first;
      of.set(key, { b, by: a.name });
    }
  }
  const out = new Map();
  for (const r of items) {
    const name = grabarOf(r.name);
    const x = of.get(name) || of.get(dirOf(name));
    if (!x || out.has(x.b.first)) continue;
    const m = /· (\d+\/\d+)$/.exec(r.title || "");
    out.set(x.b.first, { ...x, at: r.name,
      names: [],
      progress: r.progress || 0,
      part: x.b.parts > 1 && m ? m[1] : "",
      seen: r.seen });
  }
  // every part read of a book, to take it off
  for (const r of items) {
    const name = grabarOf(r.name);
    const x = of.get(name) || of.get(dirOf(name));
    if (x && out.has(x.b.first)) {
      out.get(x.b.first).names.push(r.name);
    }
  }
  return [...out.values()];
}

// the book of the Library a part belongs to (a
// translation counts for its book), or null
function bookOfPart(data, part) {
  const name = grabarOf(part);
  for (const a of data.authors) {
    for (const b of a.books) {
      const key = b.parts > 1 ? dirOf(b.first)
        : b.first;
      if (key === name || key === dirOf(name)) {
        return b;
      }
    }
  }
  return null;
}

// star a book (named by its first file), or take
// the star off; the stars after it
async function toggleStar(name) {
  if (!STATIC) {
    return (await send("star", { name })).stars;
  }
  const s = starsHere();
  const i = s.indexOf(name);
  if (i >= 0) s.splice(i, 1);
  else s.unshift(name);
  try {
    localStorage.setItem(STARS, JSON.stringify(s));
  } catch (e) {}
  changed(STARS);
  return s;
}

// one book of /library: its short name, how many
// parts and how much is translated; by: its
// author, in the starred list
// a book's authors in one line: its co-authors
// first (LIBRARY.tsv), then its author
function byLine(co, name) {
  return (co || []).map((c) => c.name)
    .concat([name]).join(" · ");
}

// the names of authors [{id, name}] as elements,
// each with its scroll button; show is shown with
// the first known. When they do not fit on one
// line, the last goes on its own, smaller
// (fitNames()).
function authorNames(people, show) {
  const out = [];
  people.forEach((p, i) => {
    if (i) {
      out.push(h("span", { class: "co-sep" },
        " · "));
    }
    const last = i > 0 && i === people.length - 1;
    out.push(h("span", { class: last
      ? "co-name co-last" : "co-name" }, p.name,
    authorInfoBtn(p.id, p.name, show)));
  });
  return out;
}

// el holds authorNames(): "wrapped" when its
// names do not fit on one line
const namesFit = typeof ResizeObserver === "undefined"
  ? null : new ResizeObserver((all) => {
    for (const e of all) fitNames(e.target);
  });
function fitNames(el) {
  if (!el.isConnected) {
    if (namesFit) namesFit.unobserve(el);
    return;
  }
  const names = el.querySelectorAll(".co-name");
  if (names.length < 2) return;
  el.classList.remove("wrapped");
  const first = names[0].getBoundingClientRect();
  const last = names[names.length - 1]
    .getBoundingClientRect();
  if (last.top >= first.bottom - 1) {
    el.classList.add("wrapped");
  }
}
function watchNames(el) {
  if (namesFit) namesFit.observe(el);
  else requestAnimationFrame(() => fitNames(el));
  return el;
}

// where a book of the Library opens: a long one on
// its page, a short one in the reader
function libraryHref(b) {
  return b.parts > 1 ? folderHref(dirOf(b.first))
    : "/read/" + enc(b.first);
}

function libraryRow(b, by) {
  const meta = h("span", { class: "meta",
    lang: LANG });
  if (b.parts > 1) meta.append(plural(b.parts, "part"));
  if (b.done) {
    meta.append(h("span", { class: "done" },
      b.done === b.parts ? t("lib.done")
        : t("lib.done") + " " + b.done + "/"
          + b.parts));
  }
  const a = h("a", { class: "row",
    href: libraryHref(b) },
  bookCover(b),
  h("span", { class: "name" }, b.name,
    by ? h("span", { class: "by" }, by) : null),
  meta);
  // the full title, when the name is short
  if (b.title !== b.name) a.title = b.title;
  return a;
}

// a book's cover, as on a reader's shelf, made from
// its name: the leather's color is its kind's
// (b.kind, history, law...; style.css), in one of
// three shades, with one of GRAINS grains (0
// plain) and a gold frame (one of three); on it the
// kind (b.kindName) and century, the name and the
// author. The older the book (b.century), the more
// worn its cover (data-age, bookAge()). A book in
// parts is a stack. Small (in a row) only
// the first letter shows (a container query). Each
// is taken from the book's id, with its own salt,
// so they do not go together.
const GRAINS = 4;

// how worn a book of century c looks (data-age, 0
// to 3): all are old, 2, and those up to the 9th
// century the most, 3
function bookAge(c) {
  return c && c <= 9 ? 3 : 2;
}

// a number in Roman numerals (a century: XII)
function roman(n) {
  const rs = [[10, "X"], [9, "IX"], [5, "V"],
    [4, "IV"], [1, "I"]];
  let out = "";
  for (const [v, r] of rs) {
    while (n >= v) {
      out += r;
      n -= v;
    }
  }
  return out;
}

function bookCover(b) {
  const hash = (x) => [...x].reduce(
    (n, c) => (n * 31 + c.codePointAt(0)) >>> 0, 7);
  // the face inside: a container query measures
  // the cover's content box, so no padding on it
  // the art in a layer of its own, so the cover
  // (its size and shadow) stands while what is on
  // it is drawn only near the screen (style.css)
  const el = h("span", { class: "cover",
    "aria-hidden": "true" },
  h("span", { class: "cv-art" },
    h("span", { class: "cv-face" },
    b.kindName ? h("span", { class: "cv-kind",
      lang: LANG, title: b.kindShort ? b.kindName : null },
    b.kindShort || b.kindName, b.century
      ? h("span", { class: "cv-cent" },
        t("lib.century", b.century, roman(b.century)))
      : null) : null,
    h("span", { class: "cv-title" }, b.name),
    h("span", { class: "cv-orn" }),
    h("span", { class: "cv-by" }, b.author || ""),
    h("span", { class: "cv-cap" },
      [...b.name][0]))));
  el.dataset.k = b.kind || "none";
  el.dataset.s = String(hash(b.id) % 3);
  el.dataset.g = String(
    hash(b.id + "/grain") % GRAINS);
  el.dataset.o = String(hash(b.id + "/frame") % 3);
  const age = bookAge(b.century);
  el.dataset.age = String(age);
  // its own: where its textures start, its light,
  // its corners (rounder when older) and its wear
  const n = (salt, m) => hash(b.id + "/" + salt) % m;
  const set = (k, v) => el.style.setProperty(k, v);
  for (const [k, m] of [["gx", 240], ["gy", 240],
    ["mx", 300], ["my", 300], ["wx", 160],
    ["wy", 160]]) set("--" + k, n(k, m) + "px");
  set("--lx", 18 + n("lx", 30) + "%");
  set("--ly", 6 + n("ly", 20) + "%");
  set("--th", 45 + n("th", 25) + "%");
  set("--cs", (0.7 + n("cs", 60) / 100).toFixed(2));
  set("--r1", 3 + n("r1", 4) + age * 1.5 + "px");
  set("--r2", 3 + n("r2", 4) + age * 2 + "px");
  // the sheen of its gold, the tint of its dye and
  // its set of scratches
  set("--ga", 145 + n("ga", 60) + "deg");
  set("--tint", ["#b5773a", "#6a7f9a", "#8d8a6a",
    "#9a5a4a", "#8a8070"][n("tint", 5)]);
  el.dataset.x = String(n("x", 3));
  if (b.parts > 1) el.classList.add("stack");
  // the longest word on one line where it can: a
  // letter of Bolorgir is about 0.93 em wide, the
  // face 66% of the cover
  const long = Math.max(...b.name.split(/\s+/)
    .map((w) => [...w].length));
  const fs = Math.min(14, Math.max(7,
    66 / (long * 0.93)));
  el.style.setProperty("--fs", fs.toFixed(1) + "cqw");
  el.dataset.id = b.id;
  const langs = coverLangs(b);
  if (langs) el.append(langs);
  watchCover(el);
  return el;
}

// the marks of a book's translations in the foot of
// its cover, one for each language: its name in three
// letters, a bar under it for how many of the parts
// are translated (--p, 0 to 1) and its color for the
// state of the least reviewed part (data-st; .cv-lang
// in style.css). Its tooltip says all in words. null
// for a book with no translation
function coverLangs(b) {
  const box = h("span", { class: "cv-langs" });
  for (const folder of PAGED.slice(1)) {
    const x = b.tr && b.tr[folder];
    if (!x) continue;
    const n = b.parts > 1 ? " " + x.done + "/" + b.parts
      : "";
    const mark = h("span", { class: "cv-lang",
      "data-st": x.state || "other",
      title: t("shelf." + folder) + n
        + (x.state ? " · " + t("lib.st." + x.state) : "") },
    t("lib.lang." + folder));
    mark.style.setProperty("--p",
      Math.min(1, x.done / b.parts).toFixed(2));
    box.append(mark);
  }
  return box.firstChild ? box : null;
}
