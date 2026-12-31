// nx-gir web: a part in the reader: its pages, contents,
// where it was left, two versions side by side,
// and editing interpretations (/edit/, /new/).
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// -- pages of a part --

// ‹ n/N › in the tools: the page before and the page
// after, and the number of this one. Only when the
// part is in pages. (The other parts of the book are
// one step back: the back button.)
function pagesBtn() {
  const n = R.pages.length;
  if (n < 2) return null;
  const k = R.page;
  const arrow = (to, sign, label, off) => btn(sign,
    () => turnPage(to), {
      class: "icon-btn part-step" + (off ? " off" : ""),
      "aria-label": label, title: label });
  return h("span", { class: "part-tools" },
    arrow(k - 1, icon(ICONS.prev), t("r.prevpage"),
      k === 0),
    h("span", { class: "icon-btn",
      "aria-label": t("r.page", k + 1, n),
      title: t("r.page", k + 1, n) },
    (k + 1) + "/" + n),
    arrow(k + 1, icon(ICONS.next), t("r.nextpage"),
      k === n - 1));
}

// -- the contents: the chapters and sermons --

// the first word on the line or after it
function wordOfLine(line) {
  let lo = 0;
  let hi = R.wpos.length - 1;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (R.wpos[mid][0] < line) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function toggleContents() {
  if (R.panel && !R.panel.hidden &&
      R.panel.dataset.kind === "Contents") {
    closePanel();
  } else {
    showContents();
  }
}

// the label of an entry of the Contents: "Գլուխ
// Ա", or a chronicle's year with the year after
// Christ, "Թվական 413 (964)"
function tocLabel(c) {
  if (!c.year) {
    // an English text's chapters and sections in
    // English, with its own digits
    const en = textLang(R.opening) === "en";
    const n = en ? armNumber(c.n) || c.n : c.n;
    const kind = c.kind && !en ? c.kind
      : t(c.kind ? "r.section" : "r.chapter");
    return kind + " " + n;
  }
  const year = (y) => y > 0 ? y : t("r.bc", 1 - y);
  const ad = c.ad == null ? ""
    : " (" + year(c.ad)
      + (c.ad_end == null ? "" : " - " + year(c.ad_end))
      + ")";
  return t("r.year") + " " + c.n + ad;
}

// the value of a number in Armenian letters (Ա 1,
// ԺԲ 12, ՃԻԵ 125), or 0 if it is not one
const ARM_DIGITS = "ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌ";
function armNumber(s) {
  let n = 0;
  for (const ch of String(s || "")) {
    const i = ARM_DIGITS.indexOf(ch);
    if (i < 0) return 0;
    n += (i % 9 + 1) * 10 ** Math.floor(i / 9);
  }
  return n;
}

function showContents() {
  closePanel();
  // the heading the top of the page is under
  const top = R.spans.length
    ? R.wpos[topWord()][0] : 0;
  let here = -1;
  R.contents.forEach((c, k) => {
    if (c.line <= top) here = k;
  });
  const list = h("ul", { class: "items toc" });
  R.contents.forEach((c, k) => {
    const meta = c.level === 1 || !c.n ? ""
      : tocLabel(c) + " · ";
    const link = h("button", { type: "button",
      class: "item-main" },
    h("span", { class: "item-meta" },
      meta + t("r.line", c.line + 1)),
    quoteEl("span",
      c.title || (c.kind || "Գլուխ") + " " + c.n));
    link.addEventListener("click", () =>
      go(wordOfLine(c.line)));
    const li = h("li", { class: c.level === 1
      ? "group" : null }, link);
    if (k === here) {
      li.classList.add("here");
      link.setAttribute("aria-current", "true");
    }
    list.append(li);
  });
  openPanel(t("r.contents"), LANG, list);
  // the book's title under the heading, which
  // stays at the top while the list scrolls
  const head = R.panel.querySelector(".panel-head h2");
  const box = h("div", { class: "toc-head" });
  head.before(box);
  box.append(head, h("p", { class: "toc-book",
    lang: "hy" }, R.head || R.title));
  list.querySelector(".here")
    ?.scrollIntoView({ block: "center" });
}

// on the published copy: they stay in this browser
function localHint() {
  return STATIC ? h("p", { class: "local-hint" },
    t(signedIn() ? "r.synced" : "r.local")) : null;
}

// Bookmarks and notes share a panel: a switch on top
// between the two lists. The button on the bar opens
// the one used last (the bookmarks at first, the
// notes if only they have something), a second click
// shuts it.
let savedTab = "";

function savedOpen() {
  return !!R.panel && !R.panel.hidden
    && R.panel.dataset.kind === "saved";
}

function toggleSaved() {
  if (savedOpen()) {
    closePanel();
    return;
  }
  const notes = savedTab ? savedTab === "notes"
    : !R.marks.length && R.notes.length > 0;
  if (notes) showNotes();
  else showMarks();
}

// the panel with one list in it, and the switch
function openSaved(tab, ...body) {
  savedTab = tab;
  const seg = h("div", { class: "seg saved-tabs" });
  for (const [k, sign, name, n, show] of [
    ["marks", ICONS.star, t("r.marks"), R.marks.length,
      showMarks],
    ["notes", ICONS.note, t("r.notes"), R.notes.length,
      showNotes]]) {
    const b = h("button", { type: "button",
      "aria-pressed": String(k === tab) },
    icon(sign), name + " · " + n);
    b.addEventListener("click", show);
    seg.append(b);
  }
  // every book's: the page /bookmarks or /notes
  const marks = tab === "marks";
  const all = h("a", { class: "saved-all",
    href: marks ? "/bookmarks" : "/notes" },
  t(marks ? "nt.allmarks" : "nt.all") + " ›");
  openPanel(t("r.saved"), LANG, seg, ...body, all);
  R.panel.dataset.kind = "saved";
  tocOpen(false);
}

function showMarks() {
  closePanel();
  if (!R.marks.length) {
    openSaved("marks", h("p",
      { class: "none" }, t("r.nomarks")));
    return;
  }
  const list = h("ul", { class: "items" });
  for (const m of R.marks) {
    const link = h("button", { type: "button",
      class: "item-main" },
    h("span", { class: "item-meta" }, lineOf(m.at)),
    quoteEl("span",
      snippet(m.at)));
    link.addEventListener("click", () => go(m.at));
    const del = btn(t("remove"), async () => {
      try {
        R.marks = (await send("mark",
          { name: R.name, pos: m.pos })).marks;
      } catch (e) {
        return fail(e);
      }
      decorate();
      showMarks();
    }, { class: "link-btn" });
    list.append(h("li", {}, link, del));
  }
  openSaved("marks", localHint(), list);
}

function showNotes() {
  closePanel();
  if (!R.notes.length) {
    openSaved("notes", h("p",
      { class: "none" }, t("r.nonotes")));
    return;
  }
  const list = h("ul", { class: "items" });
  R.notes.forEach((n, i) => {
    const link = h("button", { type: "button",
      class: "item-main" },
    h("span", { class: "item-meta" },
      lineOf(n.at) + (n.date ? " · " + n.date : "")),
    quoteEl("span",
      "«" + n.quote + "»"),
    h("span", { class: "item-text" }, n.text));
    link.addEventListener("click", () => go(n.at));
    const edit = btn(t("edit"), () => {
      R.sel = -1;
      editNote(i);
    }, { class: "link-btn" });
    const del = btn(t("delete"), async () => {
      if (!confirm(t("r.delnote"))) return;
      try {
        R.notes = (await send("note", { name: R.name,
          i: i, delete: true })).notes;
      } catch (e) {
        return fail(e);
      }
      decorate();
      showNotes();
    }, { class: "link-btn" });
    list.append(h("li", {}, link,
      h("div", { class: "item-btns" }, edit, del)));
  });
  openSaved("notes", localHint(), list);
}

// write a new note on the chosen word's sentence
// (i = -1), or change note i
function editNote(i) {
  const old = i >= 0 ? R.notes[i] : null;
  const at = old ? old.at : R.sel;
  mark(false);
  sentence(true, at);
  const [lo, hi] = lit;
  const words = wordsOf(lo, hi);
  const box = h("textarea", { rows: "5",
    "aria-label": t("r.notebox") });
  box.value = old ? old.text : "";
  const save = btn(t("save"), async () => {
    const text = box.value.trim();
    if (!text) return box.focus();
    const body = old ? { name: R.name, i: i, text }
      : { name: R.name, pos: R.wpos[at], text };
    try {
      R.notes = (await send("note", body)).notes;
    } catch (e) {
      return fail(e);
    }
    decorate();
    showNotes();
  }, { class: "icon-btn primary" });
  const cancel = btn(t("cancel"), () => {
    if (old) showNotes();
    else closePanel();
  });
  openPanel(old ? t("r.editnote") : t("r.newnote"),
    LANG,
    quoteEl("p",
      "«" + (words.length > 120
        ? words.slice(0, 119) + "…" : words) + "»"),
    box, h("div", { class: "actions" }, save, cancel));
  reveal(spanOf(at));
  box.focus({ preventScroll: true });
}

// -- where the book was left --

// the first word at the top of the screen, not
// hidden under the toolbar
function topWord() {
  const edge = R.tools.getBoundingClientRect().bottom;
  let lo = Math.min(R.lo, R.spans.length - 1);
  let hi = Math.max(lo, R.hi - 1);
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    const r = wordRect(mid);
    if (r.bottom > edge) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

// How long readers stay with a book: the time a
// book is open, the page in front and the reader
// active (a scroll, tap or key in the last two
// minutes) is added up per browser and book; when
// it passes 1, 5, 15, 30, 60, 90, 120 or 150
// minutes, an event "/read/<book>/5min" is
// counted (titled "<title> · 5 min"), once each.
const MINUTES = [1, 5, 15, 30, 60, 90, 120,
  150];
const TICK = 10; // seconds
const IDLE = 120; // seconds without a sign of life
let alive = 0; // when the reader last did something
function stir() {
  alive = Date.now();
}
for (const ev of ["scroll", "pointerdown",
  "keydown"]) {
  window.addEventListener(ev, stir,
    { passive: true });
}
// The same time, exactly, to Firestore alone
// (readStat() in js/core.js): every READ_SEND
// minutes read, those minutes; what is left (a
// minute or more) when the page is hidden or left,
// or another part is opened. Less than a minute
// left is kept for the next. In minutes:
const READ_SEND = 10;
let unsent = { name: "", sec: 0 };
// all: send what is left, else only READ_SEND
function readFlush(all) {
  const min = Math.floor(unsent.sec / 60);
  if (!unsent.name || !min) return;
  if (!all && min < READ_SEND) return;
  readStat(unsent.name, min);
  unsent.sec -= min * 60;
}
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  readFlush(true);
  logFlush();
});
window.addEventListener("pagehide", () => {
  readFlush(true);
  logFlush();
});
function tick() {
  if (!R.name || document.hidden) return;
  if (Date.now() - alive > IDLE * 1000) return;
  if (unsent.name !== R.name) {
    readFlush(true);
    unsent = { name: R.name, sec: 0 };
  }
  unsent.sec += TICK;
  readFlush(false);
  logRead(R.name, TICK);
  const key = "nxgir-time:" + R.name;
  let was = 0;
  try {
    was = Number(localStorage.getItem(key)) || 0;
  } catch (e) {
    return; // nowhere to keep it
  }
  viewStat();
  const now = was + TICK;
  try {
    localStorage.setItem(key, String(now));
  } catch (e) {
    return;
  }
  for (const m of MINUTES) {
    if (was < m * 60 && now >= m * 60) {
      const t = R.title || R.name;
      beacon({ p: `/read/${R.name}/${m}min`,
        t: `${t} · ${m} min`, e: "true" });
    }
  }
}
// The reader's settings, once a day a browser,
// while a book is read (tick()): a count each in
// the map n of reader_settings/<YYYY-MM-DD> in
// Firestore, one document a day (viewBody(), the
// rules in firestore.rules), so the admin sees
// which settings readers use
// (/visits-firebase). The day last sent is kept
// in this browser.
const VIEW_STAT = "nxgir-viewstat";
// the maps (viewFields() in js/reader.js): s
// screen, th theme, la language, sz text size, ui
// interface size, ln line spacing, fo font, pa
// paper, di dim, ce centered, pl parallel, se
// sentences, fu full width, st stacked, pg pages,
// hb bars hidden, sd the side menu
const VIEW_MAPS = ["s", "th", "la", "sz", "ui",
  "ln", "fo", "pa", "di", "ce", "pl", "se", "fu",
  "st", "pg", "hb", "sd"];
// all the settings in one commit: [[map, value]]
// to reader_settings/<day>, n.<map>_<value> one
// more each; k names the key raised for each map,
// for the rules (they cannot split a name)
const VIEW_COLL = "reader_settings";
function viewBody(fields, day) {
  const k = {};
  const keys = fields.map(([m, v]) => {
    const key = statKey(m + "_" + v);
    k[m] = { stringValue: key };
    return key;
  });
  return { writes: [{
    update: { name: STAT_DOCS + "/" + VIEW_COLL
      + "/" + day,
      fields: { k: { mapValue: { fields: k } } } },
    updateMask: { fieldPaths: ["k"] },
    updateTransforms: keys.map((key) => ({
      fieldPath: "n.`" + key + "`",
      increment: { integerValue: "1" } })),
  }] };
}

function viewStat() {
  if (!ACCOUNTS || !STATIC || isBot()
    || notCounted()) return;
  const day = statDay(Date.now());
  try {
    if (localStorage.getItem(VIEW_STAT) === day) {
      return;
    }
    localStorage.setItem(VIEW_STAT, day);
  } catch (e) {
    return; // it would be sent on every tick
  }
  const html = document.documentElement;
  const side = html.classList.contains("wide")
    && matchMedia("(min-width: 60rem)").matches
    ? (html.classList.contains("side-rail")
      ? "rail" : "open") : "";
  const body = viewBody(viewFields(view, {
    w: screen.width, theme: themePicked(),
    lang: LANG, side }), day);
  try {
    fetch(STAT_URL, { method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      keepalive: true }).catch(() => {});
  } catch (e) {}
}

if (COUNTING) {
  setInterval(tick, TICK * 1000);
}

// the last word on the screen
function lastWord() {
  const edge = window.innerHeight;
  let lo = Math.min(R.lo, R.spans.length - 1);
  let hi = Math.max(lo, R.hi - 1);
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    const r = wordRect(mid);
    if (r.top < edge) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}

function savePos(keepalive) {
  clearTimeout(R.timer);
  R.timer = 0;
  if (!R.name || !R.spans.length) return;
  const top = topWord();
  const pos = R.wpos[top];
  const k = pos.join(",");
  if (k === R.saved) return;
  R.saved = k;
  if (STATIC) {
    depth(R.title);
    // as State.progress() counts it
    const pct = Math.min(100,
      Math.round(100 * (pos[0] + 1) / R.lines));
    try {
      localStorage.setItem("nxgir-read:" + R.name,
        JSON.stringify({ at: top, pct,
          t: Math.floor(Date.now() / 1000),
          title: R.head }));
    } catch (e) {}
    changed("nxgir-read:" + R.name);
    return;
  }
  send("position", { name: R.name, pos,
    lines: R.lines }, keepalive).catch(() => {
    R.saved = "";
  });
}

// the toolbar at the top of the screen: it shows
// the home button
function stick() {
  if (!R.tools) return;
  // where it is without the slide that hides it
  const m = new DOMMatrix(
    getComputedStyle(R.tools).transform);
  R.tools.classList.toggle("stuck",
    R.tools.getBoundingClientRect().top - m.m42
      < stickTop() + 1);
}

// the toolbar slid away (style.css): scrolling
// down with the bars not fixed
function toolsHidden() {
  const b = document.body.classList;
  return !b.contains("peek")
    && !b.contains("bars-fixed")
    && R.tools.classList.contains("stuck")
    && !R.tools.classList.contains("open");
}

// how much of the text has been scrolled past,
// in the bar above the reader's buttons: 100%
// once its end is on the screen
function progress() {
  if (!R.prog || !R.text?.isConnected) return;
  const r = R.text.getBoundingClientRect();
  const seen = window.innerHeight - r.top;
  const f = r.height > 0
    ? Math.min(1, Math.max(0, seen / r.height)) : 1;
  // of the page, then of the whole part
  const [a, b] = R.pages[R.page] || [0, R.lines];
  const all = R.lines > 0
    ? (a + f * (b - a)) / R.lines : f;
  const pct = Math.round(all * 100);
  R.prog.firstChild.firstChild.style.width =
    pct + "%";
  R.prog.setAttribute("aria-valuenow", pct);
}

window.addEventListener("resize", progress,
  { passive: true });

window.addEventListener("scroll", () => {
  stick();
  progress();
  if (!R.name) return;
  clearTimeout(R.timer);
  // the published copy only writes to this
  // browser: save at once; the server gets one
  // request once the scrolling stops
  R.timer = setTimeout(savePos, STATIC ? 0 : 200);
}, { passive: true });

document.addEventListener("visibilitychange", () => {
  if (document.hidden && R.timer) savePos(true);
});
window.addEventListener("pagehide", () => {
  if (R.timer) savePos(true);
});

document.addEventListener("keydown", (e) => {
  if (e.target.closest("textarea")) return;
  if (e.key === "Escape") closePanel();
  if (R.sel < 0) return;
  if (e.key === "n") step(1);
  else if (e.key === "N") step(-1);
});

// Text that starts `at` characters into its line,
// with the bold and italic parts of the line
// ([start, end, "b" or "i"], counted in characters
// as Python does, not in JS string units) wrapped in
// <strong> and <em>.
function styled(t, at, spans) {
  if (!spans.length) return [t];
  const chars = Array.from(t);
  const end = at + chars.length;
  const cuts = new Set([at, end]);
  for (const [a, b] of spans) {
    if (a > at && a < end) cuts.add(a);
    if (b > at && b < end) cuts.add(b);
  }
  const points = [...cuts].sort((x, y) => x - y);
  const out = [];
  for (let k = 0; k + 1 < points.length; k++) {
    const [a, b] = [points[k], points[k + 1]];
    const piece = chars.slice(a - at, b - at).join("");
    const sp = spans.find((x) => x[0] <= a && b <= x[1]);
    out.push(sp ? h(sp[2] === "b" ? "strong" : "em",
      {}, piece) : piece);
  }
  return out;
}

// -- two versions side by side: the other one
// (data.parallel, e.g. ashkharhabar/ beside
// grabar/) goes in a .par line after each line;
// the CSS puts it under its line on a phone and
// beside it on a wide screen --

// The version read beside the part open, of the
// others it has (data.parallel): the one the reader
// chose last (view.beside), else the Grabar beside a
// translation, else beside the Grabar the
// translation in LANG, or the Modern Armenian one;
// else the first. "" for none.
function besideOf(others) {
  const tops = others.map((n) => n.split("/")[0]);
  const own = PAGED_LANGS.indexOf(LANG, 1);
  const tr = R.opening.startsWith(PAGED[0] + "/")
    ? PAGED[own > 0 ? own : 1] : PAGED[0];
  for (const w of [view.beside, tr]) {
    const i = tops.indexOf(w);
    if (w && i >= 0) return others[i];
  }
  return others[0] || "";
}

// the name of a version (a folder of PAGED) in
// LANG
function parLabel(name) {
  const top = name.split("/")[0];
  return PAGED.includes(top) ? t("shelf." + top)
    : top;
}

// the names above the two columns; the other one
// opens that version
function parHead(name, other) {
  return [
    h("p", { class: "par par-head" },
      parLabel(name)),
    h("p", { class: "par par-head" },
      h("a", { href: "/read/" + enc(other) },
        parLabel(other))),
  ];
}

// -- pages: a long part is read a page at a time --
//
// Only the lines of one page are in the page (the
// DOM), so a phone with little memory holds a few
// MB for a part instead of hundreds. Everything else
// (R.keys, R.wpos, R.src) is data, for all the words
// of the part: R.spans has the word elements of the
// page only, at the index of the word in the part.

// the characters of a page
const PAGE_CHARS = 5000;

// Read in pages? Yes, unless the reader turned it
// off on the Settings page: a page at a time is in
// the browser, a few MB instead of hundreds
function paged() {
  return view.paged !== false;
}

// [first line, last line + 1] of each page; the whole
// part is one page when it is short or not in pages
function pagesOf() {
  const n = R.src.length;
  const size = R.src.map((parts) =>
    parts.join("").length);
  const total = size.reduce((x, y) => x + y, 0);
  if (!paged() || total < PAGE_CHARS * 1.5) {
    return [[0, n]];
  }
  const out = [];
  let from = 0;
  let sum = 0;
  size.forEach((c, line) => {
    sum += c;
    if (sum >= PAGE_CHARS && line + 1 < n) {
      out.push([from, line + 1]);
      from = line + 1;
      sum = 0;
    }
  });
  // not a last page of a few lines
  if (sum < PAGE_CHARS / 3 && out.length) {
    out[out.length - 1][1] = n;
  } else {
    out.push([from, n]);
  }
  return out;
}

// the page with word i
function pageOfWord(i) {
  let k = 0;
  while (k + 1 < R.pages.length
    && R.first[R.pages[k][1]] <= i) k++;
  return k;
}

// show the page with word i (before using its
// element)
function ensure(i) {
  if (i < R.lo || i >= R.hi) {
    showPage(pageOfWord(i), false);
  }
}

// the text of word i, from the data (its element may
// not be in the page)
function wordAt(i) {
  const [line, n] = R.wpos[i];
  return R.src[line][2 * n + 1];
}

function wordsOf(lo, hi) {
  const out = [];
  for (let j = lo; j < hi; j++) out.push(wordAt(j));
  return out.join(" ");
}

// ‹ 2 / 11 › above and under the text
function pager(where) {
  const n = R.pages.length;
  if (n < 2) return null;
  const k = R.page;
  const to = (d) => () => turnPage(k + d);
  return h("div", { class: "pager " + where,
    role: "navigation", "aria-label": t("r.pages") },
  btn(t("r.prev"), to(-1), {
    disabled: k === 0 ? "" : null }),
  h("span", {}, (k + 1) + " / " + n),
  btn(t("r.next"), to(1), {
    disabled: k === n - 1 ? "" : null }));
}

// to the top of another page
function turnPage(k) {
  showPage(k, false);
  const top = R.text.getBoundingClientRect().top
    + window.scrollY;
  window.scrollTo(0, top - bar() - 16);
  stick();
  progress();
}

// Build page k in .text. fresh: the book is being
// opened, its toolbar is not there yet.
function showPage(k, fresh) {
  mark(false);
  sentence(false);
  R.spans.fill(undefined, R.lo, R.hi);
  const [a, b] = R.pages[k];
  Object.assign(R, { page: k, lo: R.first[a],
    hi: R.first[b], lineEls: [], parBuilt: false });
  const frag = document.createDocumentFragment();
  if (k === 0 && R.credit) {
    frag.append(trCredit(R.credit, false));
  }
  frag.append(pager("top") || "");
  for (let line = a; line < b; line++) {
    const parts = R.src[line];
    const p = document.createElement("p");
    const f = R.format[line];
    if (f && f.h) p.className = "md-h md-h" + f.h;
    if (f && f.q) p.classList.add("md-q");
    markSyriac(p, parts.join(""));
    p.dataset.l = line;
    p.style.setProperty("--rows",
      rows(parts.join("").length));
    // plain text, unless the line has bold or italic
    if (f && f.spans.length) fillLine(p, line);
    else plainLine(p, line);
    frag.append(p);
    R.lineEls[line] = p;
  }
  frag.append(pager("end") || "");
  R.text.replaceChildren(frag);
  // the cards to the parts before and after: at the
  // end of the last page only
  if (R.end) {
    R.end.style.display = k < R.pages.length - 1
      ? "none" : "";
  }
  R.ready = true;
  syncPar();
  if (fresh) return;
  decorate();
  mark(true);
}

// A line as plain text, with no element for each
// word: about half the nodes of a page, so a page
// turn is quicker on a slow device. The words are
// made when one is needed (expandLine): a tap, a
// mark, a note, a jump to a word.
function plainLine(p, line) {
  let at = R.first[line];
  let text = "";
  R.src[line].forEach((t, j) => {
    if (j % 2) {
      if (j > 1 && R.startSet.has(at)) {
        if (text) p.append(text);
        p.append(cut());
        text = "";
      }
      at++;
    }
    text += t;
  });
  if (text) p.append(text);
  p.classList.add("pl");
}

// The line with an element for each word: R.spans
function fillLine(p, line) {
  const f = R.format[line];
  const spans = f ? f.spans : [];
  let at = R.first[line];
  let chars = 0; // characters before this part
  R.src[line].forEach((t, j) => {
    const nodes = styled(t, chars, spans);
    chars += Array.from(t).length;
    if (j % 2 === 0) {
      if (t) p.append(...nodes);
      return;
    }
    if (j > 1 && R.startSet.has(at)) {
      p.append(cut());
    }
    const s = document.createElement("span");
    s.className = "w";
    s.dataset.i = at;
    s.append(...nodes);
    R.spans[at++] = s;
    p.append(s);
  });
}

// a plain line of the page becomes its words; the
// text and its place stay the same
function expandLine(line) {
  const p = R.lineEls[line];
  if (!p || !p.classList.contains("pl")) return;
  p.classList.remove("pl");
  p.replaceChildren();
  fillLine(p, line);
}

// the element of word i (of the page), made if the
// line is still plain
function spanOf(i) {
  if (!R.spans[i] && i >= R.lo && i < R.hi) {
    expandLine(R.wpos[i][0]);
  }
  return R.spans[i];
}

// where word i is on the screen, without making
// its element: the range of its letters in a plain
// line; null when it is not on the page
function wordRect(i) {
  const s = R.spans[i];
  if (s) return s.getBoundingClientRect();
  if (i < R.lo || i >= R.hi) return null;
  const [line, k] = R.wpos[i];
  const p = R.lineEls[line];
  const parts = R.src[line];
  let from = 0;
  for (let j = 0; j < 2 * k + 1; j++) {
    from += parts[j].length;
  }
  const to = from + parts[2 * k + 1].length;
  let base = 0;
  for (const n of p.childNodes) {
    if (n.nodeType !== 3) continue;
    if (from < base + n.length) {
      const r = document.createRange();
      r.setStart(n, from - base);
      r.setEnd(n, Math.min(to, base + n.length) - base);
      return r.getBoundingClientRect();
    }
    base += n.length;
  }
  return p.getBoundingClientRect();
}

// Rows a paragraph of n characters takes, for the
// height the browser guesses before it is drawn
// (--rows, see content-visibility in style.css)
const ROW = 36;

function rows(n) {
  return String(Math.max(1, Math.ceil(n / ROW)));
}

// A line in Syriac (the Chronicle of Edessa) is
// read right to left, in the Syriac font
// (.text [lang="syr"] in style.css)
const SYRIAC_RE = /[܀-ݏ]/;

function markSyriac(p, text) {
  if (!SYRIAC_RE.test(text)) return;
  p.dir = "rtl";
  p.lang = "syr";
}

// a line of a book quoted in a list (Contents,
// bookmarks, notes): Armenian, or Syriac
function quoteEl(tag, ...kids) {
  const el = h(tag, { class: "item-quote",
    lang: "hy" }, ...kids);
  markSyriac(el, el.textContent);
  return el;
}

function parLine(line) {
  const parts = R.par.lines[line] || [""];
  const p = h("p", { class: "par",
    lang: textLang(R.par.name) });
  markSyriac(p, parts.join(""));
  p.style.setProperty("--rows",
    rows(parts.join("").length));
  let i = R.par.first[line] || 0;
  parts.forEach((t, k) => {
    if (k % 2 && k > 1 && R.par.starts.has(i)) {
      p.append(cut());
    }
    if (k % 2) i++;
    if (t) p.append(t);
  });
  return p;
}

// who made and reviewed a translation and its
// license (data.credit, books/TRANSLATIONS.tsv);
// of the other version (of), it hides with it
const HELP = "/contribute";

// Fetch the other version (R.par is only its name
// until then): a reader of one column never needs
// it. If it cannot be read, the part is read alone.
async function loadPar() {
  const par = R.par;
  if (!par || par.lines) return;
  try {
    const d = await api("book?name=" +
      encodeURIComponent(par.name));
    // the first word of each of its lines
    let n = 0;
    d.first = d.lines.map((parts) => {
      const at = n;
      n += (parts.length - 1) / 2;
      return at;
    });
    d.starts = new Set(d.starts || []);
    if (R.par === par) R.par = d;
  } catch (e) {
    if (R.par === par) R.par = null;
  }
}

// The other version is built only while it is
// shown (Side by side on): about 55,000 nodes and
// 30 MB of layout for a long part. Turning it off
// removes it again. Called by applyView() and once
// the lines are in the page.
function syncPar() {
  const want = Boolean(R.par && R.par.lines
    && view.parallel && R.ready);
  if (want === R.parBuilt) return;
  R.parBuilt = want;
  if (!want) {
    for (const e of R.text.querySelectorAll(
      ".par, .of-par")) e.remove();
    return;
  }
  // (R.lineEls has the lines of this page only)
  R.lineEls.forEach((p, line) => {
    p.after(parLine(line));
  });
  // lines the other version has more of: at the end
  // of the last page
  if (R.page === R.pages.length - 1) {
    const end = R.text.querySelector(".pager.end");
    for (let line = R.lines;
      line < R.par.lines.length; line++) {
      const more = [h("p", { class: "par" }),
        parLine(line)];
      if (end) end.before(...more);
      else R.text.append(...more);
    }
  }
  const of = R.page === 0 && !R.credited
    && R.par.credit;
  R.text.prepend(...parHead(R.opening, R.par.name),
    ...(of ? [trCredit(R.par.credit, true)] : []));
}

// the credit line of a translation in LANG: in
// Armenian as the server words it (TEXTS in
// nxgir_translations.py)
function creditText(c) {
  if (LANG === "hy" || !c.status) return c.text;
  const who = (c.reviewers || []).join(", ");
  return t("tr." + c.status, c.model || "Claude",
    who);
}

function trCredit(c, of) {
  return h("p", { class: "tr-credit"
    + (of ? " of-par" : "") },
    named(creditText(c)), " · ",
    h("a", { href: c.url, rel: "license" },
      c.license),
    " · ",
    h("a", { href: HELP }, t("r.help")));
}

// the end of a part of a long book (data.parts):
// the parts before and after it, and its folder
function partEnd(p) {
  if (!p || !(p.prev || p.next)) return null;
  const card = (q, cls, label) => q
    ? h("a", { class: cls,
      href: "/read/" + enc(q.name) },
    h("small", {}, label),
    q.title ? h("span", { lang: "hy" }, q.title)
      : null)
    : h("span");
  return h("div", { class: "part-end" },
    h("nav", { class: "part-nav",
      "aria-label": t("r.parts") },
    card(p.prev, "prev",
      t("r.partprev", p.n - 1, p.total)),
    card(p.next, "next",
      t("r.partnext", p.n + 1, p.total))),
    h("p", { class: "part-all" },
      h("a", { href: folderHref(p.folder) },
        t("r.allparts", p.total),
        h("span", { lang: "hy" }, p.book))));
}

// where a sentence starts inside a line: shown as
// a break when Sentences (¶) is on
function cut() {
  return h("span", { class: "cut" });
}

// the reader while a book's data comes (book()):
// the title, the toolbar and lines of the text in
// grey, at the size the text is read at; only when
// slow (LIB_WAIT ms), as on the Library
// the lengths of the grey lines, in %: the lines
// of the book, then its translation under them
const WAIT_LINES = [[[92], [64]], [[88, 96], [40]],
  [[97], [58]], [[90, 94], [72]], [[85], [50]]];

function readerWait() {
  const line = (w, cls) => {
    const el = skBar("sk-line" + cls);
    el.style.width = w + "%";
    return el;
  };
  const tool = (cls) => skBar("sk-tool" + cls);
  const tools = h("div",
    { class: "tools collapsed compact sk-tools" },
  h("div", { class: "readwho" }, skBar("sk-who")),
  tool(""), tool(" wide"), tool(""), tool(" wide"),
  tool(""), h("div", { class: "sk-tools-end" },
    tool(" small")));
  const text = h("div", { class: "text",
    "aria-busy": "true",
    "aria-label": t("r.loading") },
  WAIT_LINES.map(([own, tr]) => h("div",
    { class: "sk-par" },
  own.map((w) => line(w, "")),
  tr.map((w) => line(w, " tr")))));
  tools.inert = true;
  readingOn();
  applyView();
  // two columns, if Side by side is on: most
  // books have a translation, and the page would
  // widen when the text comes (applyView() sets it
  // right then)
  document.body.classList.toggle("parallel",
    view.parallel && !view.stacked && !view.full);
  show(h("nav", { class: "crumbs" },
    skBar("sk-crumb")),
  h("h1", {}, skBar("sk-title")),
  h("p", { class: "sub" }, skBar("sk-sub")),
  tools, h("div", { class: "reader" }, text));
}

async function book(name, line, found) {
  if (window.ttsStop) window.ttsStop();
  // slow: the reader in grey meanwhile
  const page = pageNow();
  const wait = setTimeout(() => {
    if (pageNow() === page) readerWait();
  }, LIB_WAIT);
  let data;
  try {
    data = await api("book?name=" +
      encodeURIComponent(name));
  } finally {
    clearTimeout(wait);
  }
  const title = name.split("/").pop();
  // the file's name until the book's own is known
  document.title = title + " · " + NAME;
  Object.assign(R, {
    name: "", lines: data.lines.length,
    spans: [], keys: [], wpos: [], lo: 0, hi: 0,
    starts: data.starts, marks: data.marks,
    notes: data.notes, sel: -1, refs: [],
    contents: data.contents || [],
    saved: "", editable: data.editable,
    opening: name, par: null, parts: data.parts,
    lineEls: [], ready: false, parBuilt: false,
    end: null,
    credited: Boolean(data.credit),
    credit: data.credit, src: data.lines,
    format: data.format || {},
    startSet: new Set(data.starts || []),
    found: found || null,
  });
  // every word as data; the elements are made a
  // page at a time (showPage)
  R.first = [];
  data.lines.forEach((parts, line) => {
    R.first.push(R.keys.length);
    for (let j = 1; j < parts.length; j += 2) {
      R.keys.push(wordKey(parts[j]));
      R.wpos.push([line, (j - 1) / 2]);
    }
  });
  R.first.push(R.keys.length);
  if (STATIC) {
    R.wsel = new Map(R.wpos.map((p, i) =>
      [p[0] + "," + p[1], i]));
    const own = localPlaces(name);
    R.marks = own.marks;
    R.notes = own.notes;
  }
  R.spans = new Array(R.keys.length);
  R.pages = pagesOf();
  // the other version, read beside it on a wide
  // screen
  R.others = data.parallel || [];
  const other = besideOf(R.others);
  if (other) {
    // its lines are fetched only when shown
    R.par = { name: other };
    if (view.parallel) await loadPar();
  }
  const text = h("div", { class: "text",
    lang: textLang(R.opening) });
  R.text = text;
  applyView();
  // the page with the line asked for, the saved
  // place, or the start
  const want = line >= 1 && R.keys.length
    ? Math.min(line, data.lines.length) - 1 : -1;
  const first = want >= 0 ? wordOfLine(want)
    : Math.max(0, data.at || 0);
  showPage(pageOfWord(first), true);
  text.addEventListener("click", (e) => {
    let s = e.target.closest(".w");
    const p = !s && e.target.closest("p.pl");
    if (p && text.contains(p) && e.detail > 0) {
      // a plain line: make its words, then see which
      // one is under the finger
      const sel = document.getSelection();
      if (sel && !sel.isCollapsed) return;
      expandLine(Number(p.dataset.l));
      s = document.elementFromPoint(e.clientX,
        e.clientY)?.closest(".w");
    }
    if (!s) return;
    const i = Number(s.dataset.i);
    if (i === R.sel) closePanel();
    else choose(i);
  });
  R.panel = h("aside", { class: "panel",
    "aria-label": t("r.word"), "aria-live": "polite" });
  R.panel.hidden = true;
  R.tools = h("div", { class: "tools" });
  // its height, for the panel beside the text
  // (--tools in style.css): it wraps and grows
  new ResizeObserver(() => {
    document.documentElement.style.setProperty(
      "--tools", R.tools.offsetHeight + "px");
  }).observe(R.tools);
  R.prog = h("div", { class: "readbar",
    role: "progressbar", "aria-label": t("r.read"),
    "aria-valuemin": "0", "aria-valuemax": "100" },
  h("span", { class: "track" }, h("span")));
  readingOn();
  const pt = data.parts;
  // author and book, in small type above the bar
  const trail = pt
    ? pt.up.slice(1).map((u) => u.label).concat(pt.book)
    : (data.crumbs || []).slice(1).map((c) => c.label)
      .concat(data.label || title);
  R.who = h("div", { class: "readwho", lang: "hy" },
    trail.join(" · "));
  // what the lock screen shows while it is read
  // aloud (js/tts.js)
  R.media = {
    title: pt ? pt.book + " · " + pt.n + "/" + pt.total
      : trail[trail.length - 1],
    artist: trail.length > 1 ? trail[0] : "" };
  // the tab: the book (and the part, if there are
  // more), then its author (or the Bible's part
  // and the Bible)
  const tab = trail.slice().reverse();
  if (pt && pt.total > 1) {
    tab.splice(1, 0, pt.n + "/" + pt.total);
  }
  document.title = tab.concat(NAME).join(" · ");
  R.end = partEnd(pt);
  if (R.end && R.page < R.pages.length - 1) {
    R.end.style.display = "none";
  }
  show(pt ? upLinks(pt.up.concat([{ label: pt.book,
    to: folderHref(pt.folder) }]))
    : crumbs(name, false, data.crumbs),
  h("h1", { lang: data.label !== title ? "hy"
    : null }, pt
    ? pt.book + " · " + pt.n + "/" + pt.total
    : data.label || title),
    h("p", { class: "sub" },
      plural(data.lines.length, "line") + t("r.tap")),
    R.tools,
    h("div", { class: "reader" }, text, R.panel,
      R.end));
  decorate();
  // a link to a line: open exactly there; a search's
  // result: its words marked
  if (want >= 0 && R.found) {
    const i = foundWord(want);
    go(i);
    R.sel = i;
    mark(true);
  } else if (want >= 0) {
    go(wordOfLine(want));
  } else if (data.at > 0 && wordRect(data.at)) {
    // the first word: stay at the top, title shown
    const top = wordRect(data.at).top + window.scrollY;
    window.scrollTo(0, top - bar() - 16);
  }
  stick();
  progress();
  // from now on scrolling is saved
  R.name = name;
  R.title = title;
  // the first line, for the list of readings
  R.head = (data.lines[0] || []).join("").trim();
  // wide screen: the Contents open beside the text
  // (not where the panel comes up from the bottom:
  // a phone, or a laptop with two versions)
  if (R.contents.length
    && getComputedStyle(R.panel).position
      === "sticky") {
    const y = window.scrollY;
    showContents();
    window.scrollTo(0, y);
  }
  stir();
  savePos();
  // the Listen button (js/tts.js)
  if (TTS_ON && view.tts) {
    need("tts").then(() => {
      if (R.name === name) ttsMount();
    }, () => {});
  }
}

// -- editing interpretations --

// the text being edited
const E = {
  dirty: false, // changed since the last save
  hash: "", // the editor's page, to go back to
  back: false, // going back after "stay"
  save: null, // what Ctrl+S does
};

function leaveOk() {
  return !E.dirty ||
    confirm(t("ed.leave"));
}

window.addEventListener("beforeunload", (e) => {
  if (E.dirty) e.preventDefault();
});

document.addEventListener("keydown", (e) => {
  if (!E.save) return;
  if ((e.ctrlKey || e.metaKey) && e.key === "s") {
    e.preventDefault();
    E.save();
  }
});

function textBox(value, placeholder) {
  const box = h("textarea", { class: "editor",
    spellcheck: "true", placeholder,
    "aria-label": t("r.text") });
  box.value = value;
  // the size chosen with A− / A+ in the reader
  box.style.setProperty("--text-size",
    textSize());
  box.style.setProperty("--text-line",
    LINES[view.line]);
  box.addEventListener("input", () => {
    E.dirty = true;
  });
  return box;
}

function status() {
  return h("span", { class: "status",
    role: "status" });
}

async function edit(name) {
  const src = await api("source?name=" +
    encodeURIComponent(name));
  let ver = src.version;
  const title = name.split("/").pop();
  document.title = t("ed.edit", title) + " · " + NAME;
  const box = textBox(src.text);
  const msg = status();
  const reload = btn(t("ed.reload"), () => {
    if (!leaveOk()) return;
    E.dirty = false;
    route();
  });
  reload.hidden = true;
  async function save() {
    msg.className = "status";
    msg.textContent = t("ed.saving");
    try {
      const r = await send("save", { name,
        text: box.value, version: ver });
      ver = r.version;
      E.dirty = false;
      msg.textContent = t("ed.saved") +
        new Date().toLocaleTimeString([],
          { hour: "2-digit", minute: "2-digit" });
    } catch (e) {
      msg.className = "status error";
      msg.textContent = e.status === 409
        ? t("ed.changed") : t("ed.not") + e.message;
      reload.hidden = e.status !== 409;
    }
  }
  E.save = save;
  show(crumbs(name, false),
    h("h1", {}, t("ed.edit", title)),
    h("p", { class: "sub" }, t("ed.md")),
    box,
    h("div", { class: "actions" },
      btn(t("save"), save,
        { class: "icon-btn primary" }),
      h("a", { class: "icon-btn",
        href: "/read/" + enc(name) }, t("ed.done")),
      reload, msg));
  box.focus({ preventScroll: true });
}

const TEXT_LANGS = {
  ru: "Русский",
  en: "English",
  hy: "Հայերեն",
};

async function newText(lang) {
  if (!TEXT_LANGS[lang]) lang = "ru";
  document.title = t("ed.new") + " · " + NAME;
  const file = h("input", { type: "text",
    class: "field", id: "file", autocomplete: "off",
    autocapitalize: "none", spellcheck: "false",
    placeholder: "ps-118-33-37-pustota-i-put" });
  const where = h("span", { class: "item-meta" });
  const langs = h("div", { class: "seg",
    role: "group", "aria-label": t("lang.pick") });
  const msg = status();
  function draw() {
    const f = file.value.trim() || "…";
    where.textContent = "interpretations/" + lang +
      "/" + f.replace(/\.md$/, "") + ".md";
    langs.replaceChildren(...Object.entries(TEXT_LANGS)
      .map(([l, label]) => btn(label, () => {
        lang = l;
        draw();
      }, { class: null, lang: l,
        "aria-pressed": String(l === lang) })));
  }
  file.addEventListener("input", () => {
    E.dirty = true;
    msg.textContent = "";
    draw();
  });
  draw();
  const box = textBox("", t("ed.title"));
  async function create() {
    msg.className = "status";
    msg.textContent = t("ed.saving");
    try {
      const r = await send("new", { lang,
        file: file.value.trim(), text: box.value });
      E.dirty = false;
      goTo("/read/" + enc(r.name));
    } catch (e) {
      msg.className = "status error";
      msg.textContent = t("ed.not") + e.message;
    }
  }
  E.save = create;
  // the language folder may have no texts yet
  show(crumbs("interpretations/new", false),
    h("h1", {}, t("ed.new")),
    h("p", { class: "sub" }, t("ed.one") + t("ed.md")),
    h("div", { class: "form" },
      langs,
      h("label", { for: "file" }, t("ed.file")),
      file, where),
    box,
    h("div", { class: "actions" },
      btn(t("ed.create"), create,
        { class: "icon-btn primary" }),
      h("a", { class: "icon-btn",
        href: "/f/interpretations" }, t("cancel")),
      msg));
  file.focus();
}

// -- pages --

function clearReading() {
  if (window.ttsStop) window.ttsStop();
  document.body.classList.remove("reading",
    "parallel", "full");
  document.documentElement.classList.remove(
    "to-read", "to-par");
}

// the reader's layout, on <body> from now on: the
// guess made before the page was drawn (theme.js)
// goes
function readingOn() {
  document.body.classList.add("reading");
  document.documentElement.classList.remove(
    "to-read", "to-par");
}
