// nx-gir web: the reader (/read/): its text, the word
// panel, error reports, bookmarks and notes, how
// the text looks.
// Part of app.js, split (notes/app-js-split.md).
"use strict";

// -- reader --

// Key for comparing words: normalize() in
// nxgir_reader.py. Ignores case and the marks
// ՛ ՜ ՞, and ' ’ written for ՛; և is the same as
// եւ (tests/test_web.py checks this matches on
// the whole library).
function wordKey(w) {
  return w.toLowerCase().replace(/[՛՜՞'’]/g, "")
    .replace(/և/g, "եւ");
}

// Key of a word for search: the classical spelling
// folded into the reformed one, so թագավոր finds
// թագաւոր; as loose() in nxgir_search.py
function loose(w) {
  return wordKey(w).replace(/իւ/g, "յու")
    .replace(/եա/g, "յա").replace(/եօ/g, "յո")
    .replace(/(?<!ո)ւ/g, "վ").replace(/է/g, "ե")
    .replace(/օ/g, "ո").replace(/ույ/g, "ոյ")
    .replace(/^յ(?=[աեէըիոօ])/, "հ");
}

const LANG_NAMES = { en: "English", hy: "Հայերեն" };
const cache = new Map();

// The meanings of words have a language picker of
// their own; one picked there is kept until the
// language of the site changes. Every other page
// is in the language of the address (the language
// slider is the only picker).
const pagePick = {};

window.addEventListener("langchange", () => {
  for (const k of Object.keys(pagePick)) {
    delete pagePick[k];
  }
});

// the pickers' own languages once kept in the
// browser: the address says it now
try {
  for (const k of ["nxgir-blog-lang",
    "nxgir-author-lang", "nxgir-lang"]) {
    localStorage.removeItem(k);
  }
} catch (e) {}

// the language of the meanings of words: English
// or Armenian (no Russian yet: English); the one
// picked in the word panel, else the site's
function meaningLang() {
  return pagePick.meaning
    || (LANG === "hy" ? "hy" : "en");
}

// state of the open book
const R = {
  name: "",
  lines: 0, // lines in the file
  spans: [], // every word, in reading order
  keys: [], // wordKey of each
  wpos: [], // [line, n] of each, as saved
  starts: [], // first word of every sentence
  marks: [], // [{pos, at}]: at = word index
  notes: [], // [{pos, quote, text, date, at}]
  sel: -1, // the chosen word
  refs: [], // indexes of words with its key
  panel: null,
  tools: null,
  prog: null, // the bar of how far in the reader is
  title: "", // of the book open
  head: "", // its first line
  saved: "", // the position last saved
  timer: 0,
  par: null, // the other version: book() data
  // the part's versions beside the one open (names)
  others: [],
  lineEls: [], // the <p> of each line (not .par)
  ready: false, // the lines are in the page
  parBuilt: false, // the other version is in the page
  end: null, // the cards to the next part (partEnd)
  src: [], // the lines of the part: [text, word, ...]
  first: [], // the first word of each line (+ the end)
  pages: [], // [first line, last line + 1] of each page
  page: 0, // the page in the page now
  lo: 0, // words of that page: [lo, hi)
  hi: 0,
  credited: false, // the part has its own credit
  contents: [], // its chapters: [{line, n, title,
  // level}]
};

async function send(path, body, keepalive) {
  if (STATIC && (path === "mark" || path === "note")) {
    return localSend(path, body);
  }
  const r = await fetch("/api/" + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: !!keepalive,
  });
  const data = await r.json();
  if (!r.ok) {
    const e = new Error(data.error || r.status);
    e.status = r.status;
    throw e;
  }
  return data;
}

async function lookup(w) {
  const lang = meaningLang();
  const k = lang + "\n" + w;
  if (!cache.has(k)) {
    cache.set(k, api("word?w=" + encodeURIComponent(w)
      + "&lang=" + lang));
  }
  try {
    return await cache.get(k);
  } catch (e) {
    cache.delete(k);
    throw e;
  }
}

// Lines from the Grabar helpers as a list: a line
// at the left is a heading, an indented one is an
// item, "Source: ..." is a small note.
function helperLines(lines) {
  const box = h("div", { class: "entry",
    lang: "hy" });
  let list = null;
  for (const line of lines) {
    if (line.startsWith("Source:")) {
      box.append(h("p", { class: "source",
        lang: "en" }, line));
    } else if (line.startsWith(" ")) {
      if (!list) {
        list = h("ul");
        box.append(list);
      }
      list.append(h("li", {}, line.trim()));
    } else {
      list = null;
      box.append(h("p", { class: "head" }, line));
    }
  }
  return box;
}

function section(title, ...kids) {
  return h("section", { class: "part" },
    h("h3", {}, title), ...kids);
}

function btn(label, onClick, attrs) {
  const b = h("button", Object.assign(
    { type: "button", class: "icon-btn" }, attrs),
  label);
  b.addEventListener("click", onClick);
  return b;
}

// -- the panel: a word, the bookmarks, the notes,
// or a note being written --

function sheet() {
  return R.panel && !R.panel.hidden &&
    getComputedStyle(R.panel).position === "fixed";
}

// kind: what the panel shows, for the buttons that
// open it (the title is in LANG)
function openPanel(title, titleLang, ...body) {
  const close = btn(icon(ICONS.close), closePanel,
    { class: "icon-btn close",
      "aria-label": t("close") });
  R.panel.replaceChildren(
    h("div", { class: "panel-head" },
      h("h2", { lang: titleLang }, title), close),
    h("div", { class: "panel-body" }, ...body));
  R.panel.hidden = false;
  R.panel.dataset.kind = title === t("r.contents")
    ? "Contents" : title;
  document.body.classList.add("panel-open");
  tocOpen(R.panel.dataset.kind === "Contents");
}

function closePanel() {
  mark(false);
  sentence(false);
  R.sel = -1;
  R.refs = [];
  if (R.panel) R.panel.hidden = true;
  document.body.classList.remove("panel-open");
  tocOpen(false);
}

// A phone's keyboard covers the bottom of the page,
// and the panel with it. The visual viewport is the
// part left; lift the panel to its bottom, and keep
// the panel short enough to fit above the keyboard.
function lift() {
  const v = window.visualViewport;
  if (!v || !R.panel || R.panel.hidden) return;
  // measure where the panel really is: the sizes of
  // the window differ from the area a fixed box
  // sits in (the address bar), so they can't be
  // trusted. Only the panel moves: never scroll the
  // page here, it would raise another event, and
  // the text would creep upward.
  R.panel.style.bottom = "";
  R.panel.style.maxHeight = "";
  const shown = v.offsetTop + v.height;
  const kb = Math.round(Math.max(0,
    R.panel.getBoundingClientRect().bottom - shown));
  if (!kb) return;
  R.panel.style.bottom = kb + "px";
  R.panel.style.maxHeight =
    Math.max(120, v.height * 0.7) + "px";
}

// While the keyboard is up the tab bar is hidden (the
// body class "kbd", style.css): it would sit on top
// of the keyboard and take room from the text
function keyboardUp() {
  const v = window.visualViewport;
  const f = document.activeElement;
  const typing = f && f.matches?.("input, textarea");
  const up = !!(v && typing &&
    v.height < screen.height * 0.75);
  document.body.classList.toggle("kbd", up);
}

if (window.visualViewport) {
  visualViewport.addEventListener("resize", keyboardUp);
  addEventListener("focusout", () => setTimeout(
    keyboardUp, 50));
  visualViewport.addEventListener("resize", lift);
  visualViewport.addEventListener("scroll", lift);
}

// the Contents button shows whether its list is open
function tocOpen(open) {
  R.tools?.querySelector(".toc-btn")
    ?.setAttribute("aria-expanded", String(open));
  R.tools?.querySelector(".saved-btn")
    ?.setAttribute("aria-expanded",
      String(savedOpen()));
}

function langSwitch() {
  const box = h("div", { class: "seg",
    role: "group", "aria-label": t("r.meanin") });
  for (const l of ["en", "hy"]) {
    box.append(btn(LANG_NAMES[l], () => {
      if (l === meaningLang()) return;
      pagePick.meaning = l;
      drawWord();
    }, { class: null, lang: l,
      "aria-pressed": String(l === meaningLang()) }));
  }
  return box;
}

function placesNav() {
  const n = R.refs.length;
  const at = R.refs.indexOf(R.sel);
  const off = n < 2 ? "" : null;
  const label = n === 1 ? t("r.only")
    : t("r.places", at + 1, n);
  return section(t("r.inbook"),
    h("div", { class: "places" },
      h("span", {}, label),
      btn(icon(ICONS.prev), () => step(-1), {
        disabled: off,
        "aria-label": t("r.prevplace") }),
      btn(icon(ICONS.next), () => step(1), {
        disabled: off,
        "aria-label": t("r.nextplace") })));
}

function markAt(i) {
  return R.marks.find((m) => m.at === i);
}

// the address of the line of word i, to share
function lineLink(i) {
  return location.origin +
    pathOf("/read/" + enc(R.name)) +
    "?line=" + (R.wpos[i][0] + 1);
}

async function copyLink(b) {
  const link = lineLink(R.sel);
  try {
    await navigator.clipboard.writeText(link);
    b.replaceChildren(icon(ICONS.link),
      t("r.copied"));
  } catch (e) {
    // no clipboard: show it to copy by hand
    prompt(t("r.linkto"), link);
  }
}

function linkButton() {
  const b = btn([icon(ICONS.link), t("r.link")],
    () => copyLink(b));
  return b;
}

// -- reporting an error --
// A reader signed in sends it from the site as a
// chat about a correction (chatStart() in
// js/chat.js), answered on /chat/<id>; on the
// published site only (ACCOUNTS).

// the chat's title and message; info: {name, book,
// line, where, quote, fix, comment, cc}: book the
// book's name as the reader shows it, where the
// line in words, cc the licence's words (for a
// translation)
// REPORT-START
function reportText(info) {
  // a translation (PAGED after grabar)
  const tr = /^(?:ashkharhabar|english)\//
    .test(info.name);
  const quote = info.quote.length > 600
    ? info.quote.slice(0, 599) + "…" : info.quote;
  const text = [
    "«" + quote.replace(/\n+/g, " ") + "»",
    info.fix ? "→ " + info.fix : "",
    info.comment || "",
    "books/" + info.name + ":" + info.line,
    tr ? info.cc : "",
  ].filter(Boolean).join("\n\n");
  return {
    tr,
    title: ((info.book || info.name) + ", "
      + info.where).slice(0, 200),
    text: text.slice(0, 2000),
  };
}

// REPORT-END

// the panel for an error in the chosen sentence:
// signed in, boxes for the correction and a
// comment, and Send; else how to sign in
function reportError() {
  const at = R.sel;
  mark(false);
  sentence(true, at);
  const [lo, hi] = lit;
  const quote = wordsOf(lo, hi);
  const cancel = btn(t("cancel"), () => {
    sentence(false);
    choose(at);
  });
  const shown = quoteEl("p",
    "«" + (quote.length > 120
      ? quote.slice(0, 119) + "…" : quote) + "»");
  if (!signedIn()) {
    openPanel(t("r.report"), LANG, shown,
      h("p", { class: "none" }, t("r.signhow")),
      h("div", { class: "actions" }, cancel));
    reveal(spanOf(at));
    return;
  }
  const fix = h("textarea", { rows: "4",
    "aria-label": t("r.fix") });
  const note = h("textarea", { rows: "3",
    "aria-label": t("r.comment") });
  const send = h("button", { type: "button",
    class: "icon-btn primary" }, t("r.send"));
  const said = h("p", { class: "msg-said",
    role: "status" });
  send.addEventListener("click", async () => {
    const line = R.wpos[at][0] + 1;
    const info = {
      name: R.name, line, quote,
      book: (R.media && R.media.title) || "",
      where: t("chat.line", line),
      fix: fix.value.trim(),
      comment: note.value.trim(),
      cc: t("r.cc") };
    if (!info.fix && !info.comment) {
      said.textContent = t("msg.empty");
      fix.focus();
      return;
    }
    const r = reportText(info);
    const link = new URL(lineLink(at));
    send.disabled = true;
    said.textContent = t("msg.sending");
    const id = await need("chat").then(
      () => chatStart({ kind: "fix", title: r.title,
        text: r.text,
        page: link.pathname + link.search }),
      () => "");
    send.disabled = false;
    said.replaceChildren(id ? t("chat.sent")
      : t("msg.fail"));
    if (id) {
      said.append(" ", h("a", { href: "/chat/" + id },
        t("chat.open")));
      fix.value = "";
      note.value = "";
    }
  });
  openPanel(t("r.report"), LANG, shown,
    h("label", { class: "rep-label" },
      t("r.should"), fix),
    h("label", { class: "rep-label" },
      t("r.note"), note),
    h("p", { class: "none" }, t("r.sitehow")),
    h("div", { class: "actions" }, send, cancel),
    said);
  reveal(spanOf(at));
  fix.focus({ preventScroll: true });
}

// on the published site only: elsewhere a report
// has nowhere to go
function reportButton() {
  if (!ACCOUNTS) return null;
  return btn([icon(ICONS.flag), t("r.report")],
    reportError);
}

function wordActions() {
  const on = !!markAt(R.sel);
  return h("div", { class: "actions" },
    btn([icon(ICONS.star, on ? "on" : null),
      on ? t("r.marked") : t("r.mark")],
      toggleMark, { "aria-pressed": String(on) }),
    btn([icon(ICONS.pen), t("r.addnote")],
      () => editNote(-1)),
    linkButton(), reportButton());
}

// draw the panel for the chosen word
async function drawWord() {
  const at = R.sel;
  if (!R.panel || at < 0) return;
  const w = wordAt(at);
  openPanel(w, "hy",
    h("p", { class: "loading" }, t("r.looking")));
  let data;
  try {
    data = await lookup(w);
  } catch (e) {
    data = { error: e.message };
  }
  // a later word may have been chosen meanwhile
  if (R.sel !== at) return;
  const parts = [wordActions(),
    placesNav(), searchWordButton(w)];
  if (data.error) {
    parts.push(h("p", { class: "error" },
      t("r.failed") + data.error));
  } else {
    if (data.abbr.length) {
      parts.push(section(t("r.abbr"),
        helperLines(data.abbr)));
    }
    parts.push(section(t("r.meaning"), langSwitch(),
      data.meaning.length ? helperLines(data.meaning)
        : h("p", { class: "none" }, t("r.noword"))));
  }
  R.panel.querySelector(".panel-body")
    .replaceChildren(...parts.filter(Boolean));
}

function mark(on) {
  // only the words of the page in the page
  for (const i of R.refs) {
    (on ? spanOf(i) : R.spans[i])
      ?.classList.toggle("ref", on);
  }
  if (R.sel >= 0) {
    (on ? spanOf(R.sel) : R.spans[R.sel])
      ?.classList.toggle("sel", on);
  }
}

// [first, last + 1): the sentence with word i
function sentenceOf(i) {
  let k = 0;
  while (k + 1 < R.starts.length &&
    R.starts[k + 1] <= i) k++;
  const hi = k + 1 < R.starts.length
    ? R.starts[k + 1] : R.spans.length;
  return [R.starts[k] || 0, hi];
}

let lit = null; // the sentence shown for a note
function sentence(on, i) {
  if (lit) {
    for (let j = lit[0]; j < lit[1]; j++) {
      R.spans[j]?.classList.remove("sent");
    }
    lit = null;
  }
  if (!on) return;
  lit = sentenceOf(i);
  for (let j = lit[0]; j < lit[1]; j++) {
    spanOf(j)?.classList.add("sent");
  }
}

// where the toolbar sticks: below the search box
function stickTop() {
  return R.tools ? parseFloat(
    getComputedStyle(R.tools).top) || 0 : 0;
}

// the bottom of the toolbar stuck to the top
function bar() {
  if (!R.tools) return 0;
  return (toolsHidden() ? 0 : R.tools.offsetHeight)
    + stickTop();
}

// keep a word in view between the toolbar and the
// bottom sheet
function reveal(span) {
  if (!span) return;
  const r = span.getBoundingClientRect();
  const cover = sheet()
    ? R.panel.getBoundingClientRect().height : 0;
  const top = bar() + 16;
  const bottom = window.innerHeight - cover - 16;
  if (r.top < top || r.bottom > bottom) {
    const mid = (r.top + r.bottom) / 2;
    window.scrollBy({ top: mid - (top + bottom) / 2 });
  }
}

function choose(i) {
  mark(false);
  sentence(false);
  const key = R.keys[i];
  if (R.sel < 0 || R.keys[R.sel] !== key) {
    R.refs = [];
    R.keys.forEach((k, j) => {
      if (k === key) R.refs.push(j);
    });
  }
  ensure(i);
  R.sel = i;
  mark(true);
  drawWord().then(() => reveal(spanOf(i)));
}

function step(d) {
  const n = R.refs.length;
  if (n < 2) return;
  const at = R.refs.indexOf(R.sel);
  choose(R.refs[(at + d + n) % n]);
}

// scroll to word i and make it blink once
function go(i) {
  ensure(i);
  const s = spanOf(i);
  if (!s) return;
  if (sheet()) closePanel();
  const top = s.getBoundingClientRect().top;
  window.scrollBy({ top: top - bar() - 48 });
  s.classList.remove("flash");
  void s.offsetWidth; // restart the animation
  s.classList.add("flash");
}

// -- bookmarks and notes --

// the marks on the words, and the counts above
function decorate() {
  for (const s of main.querySelectorAll(
    ".w.noted")) {
    s.classList.remove("noted");
  }
  for (const p of main.querySelectorAll("p.bm")) {
    p.classList.remove("bm");
  }
  // a bookmark belongs to its line: the whole line
  for (const m of R.marks) {
    R.lineEls[R.wpos[m.at][0]]?.classList.add("bm");
  }
  for (const n of R.notes) {
    spanOf(n.at)?.classList.add("noted");
  }
  const saved = t("r.marks") + " · " + R.marks.length
    + ", " + t("r.notes") + " · " + R.notes.length;
  // back to the folder the book is in
  const dir = dirOf(R.name || R.opening);
  R.tools.replaceChildren(...[
    R.who,
    R.prog,
    // the site's mark, once the top bar has
    // scrolled away (see stick())
    h("a", { class: "icon-btn home", href: "/",
      "aria-label": t("nav.home"),
      title: t("nav.home") },
    document.querySelector(".brand-mark")
      .cloneNode(true)),
    h("a", { class: "icon-btn back",
      href: folderHref(dir),
      "aria-label": t("r.back"),
      title: t("r.backto", dir || t("nav.library")) },
    icon(ICONS.back)),
    pagesBtn(),
    // a second click hides the list again
    R.contents.length ? btn([icon(ICONS.toc), h("span",
      { class: "long" }, t("r.contents"))],
    toggleContents, { class: "icon-btn toc-btn",
      "aria-label": t("r.contents"),
      "aria-expanded": String(!!R.panel &&
        !R.panel.hidden &&
        R.panel.dataset.kind === "Contents"),
      title: t("r.contents") + ": "
        + plural(R.contents.length, "heading") })
      : null,
    // bookmarks and notes: one button, a panel
    // with the two lists as tabs
    btn([icon(ICONS.star), String(R.marks.length),
      h("span", { class: "sep",
        "aria-hidden": "true" }, "·"),
      icon(ICONS.note), String(R.notes.length)],
    toggleSaved, {
      class: "icon-btn saved-btn",
      "aria-label": saved, title: saved,
      "aria-expanded": String(savedOpen()) }),
    // Grabar | Modern | Both: in the row when it fits
    // (fit()), else a row of its own
    sideRow(),
    // on a phone the text tools hide behind this
    btn(icon(ICONS.sliders), () => settingsOpen(
      !R.tools.classList.contains("open")), {
      class: "icon-btn more",
      "aria-expanded": String(
        R.tools.classList.contains("open")),
      "aria-label": t("r.settings"),
      title: t("r.settings") }),
    viewTools(),
    R.found ? foundStrip() : null,
  ].filter(Boolean));
  fit();
}

// The text settings behind the settings button: open
// or shut. While open, a tap or the wheel on the text,
// or the page scrolling, shuts them; the listeners are
// there only while they are open.
let settingsOff = null;
function settingsOpen(on) {
  if (settingsOff) {
    settingsOff();
    settingsOff = null;
  }
  if (!R.tools) return;
  R.tools.classList.toggle("open", on);
  R.tools.querySelector(".more")
    ?.setAttribute("aria-expanded", String(on));
  if (!on) return;
  let y0 = scrollY;
  // the last time the settings themselves were used:
  // opening them, a bigger letter size, the font
  // panel may move the page, and that is no reason
  let used = Date.now();
  const away = (e) => {
    if (R.tools && R.tools.contains(e.target)) {
      used = Date.now();
    } else {
      settingsOpen(false);
    }
  };
  const key = (e) => {
    if (R.tools && R.tools.contains(e.target)) {
      used = Date.now();
    }
  };
  const moved = () => {
    if (Date.now() - used < 800) {
      y0 = scrollY;
    } else if (Math.abs(scrollY - y0) > 8) {
      settingsOpen(false);
    }
  };
  const opt = { capture: true, passive: true };
  document.addEventListener("pointerdown", away, opt);
  document.addEventListener("wheel", away, opt);
  document.addEventListener("keydown", key, opt);
  window.addEventListener("scroll", moved,
    { passive: true });
  settingsOff = () => {
    document.removeEventListener("pointerdown", away,
      opt);
    document.removeEventListener("wheel", away, opt);
    document.removeEventListener("keydown", key, opt);
    window.removeEventListener("scroll", moved);
  };
}

// Do all the buttons fit in one row? If not, the text
// settings hide behind the settings button (class
// collapsed); if they still do not, the names of the
// buttons go and only their icons stay (compact); if
// still not, the arrows that turn the pages go too
// (tight: the pager above and under the page turns
// them; all three in style.css). Measured with
// everything shown, so it follows the width of the
// window, the names and the counts, not a fixed
// breakpoint.
function fit() {
  const t = R.tools;
  if (!t || !t.isConnected) return;
  const one = () => {
    const kids = [...t.children].filter((e) =>
      e.offsetParent
      && !e.classList.contains("readbar")
      && !e.classList.contains("readwho")
      && (!e.classList.contains("read-side-row")
        || t.classList.contains("side-in"))
      && !e.classList.contains("found"));
    const edge = t.getBoundingClientRect().right;
    return !kids.some((e) =>
      e.offsetTop !== kids[0].offsetTop
      || e.getBoundingClientRect().right > edge + 1);
  };
  // the widest case: the home button shown too
  const stuck = t.classList.contains("stuck");
  t.classList.add("stuck");
  t.classList.remove("collapsed", "compact", "tight");
  // the version switch in the row, with the names of
  // the buttons kept: wide screens
  t.classList.add("side-in");
  if (t.querySelector(".read-side-note, .read-langs")) {
    // with its note, or as lists, a row of its own
    t.classList.remove("side-in");
  } else if (!one()) {
    t.classList.add("collapsed");
    if (!one()) {
      // not in the row: a row of its own
      t.classList.remove("side-in", "collapsed");
    }
  }
  if (!t.classList.contains("side-in") && !one()) {
    t.classList.add("collapsed");
    if (!one()) t.classList.add("compact");
    if (!one()) t.classList.add("tight");
  }
  t.classList.toggle("stuck", stuck);
  // the version lists (langRow()): the switch and
  // the two lists in one row if they fit, else the
  // lists under the switch
  const langs = t.querySelector(".read-langs");
  if (langs) {
    langs.classList.add("one-row");
    if (langs.scrollWidth > langs.clientWidth + 1) {
      langs.classList.remove("one-row");
    }
  }
}

let fitting = 0;
window.addEventListener("resize", () => {
  cancelAnimationFrame(fitting);
  fitting = requestAnimationFrame(fit);
}, { passive: true });

// -- how the text looks: size and alignment, kept
// in this browser (a phone and a computer may want
// different sizes) --

// text sizes in rem; SIZE is the default
const SIZES = [0.7, 0.8, 0.9, 1, 1.15, 1.3, 1.5, 1.75,
  2];
const SIZE = 4;
// the size of the whole interface, in percent of
// the browser's (data-ui on <html>, style.css; also
// set early by theme.js); 100 is the default
const UI_SIZES = [80, 90, 100, 115, 130];
const UI_SIZE = 2;
// space between lines, as line-height; the first is
// the default
const LINES = [1.75, 2.1, 2.5];
// the book fonts (fonts.css); the first is the
// default
const FONTS = ["grqi", "arianserif", "noto",
  "faulmann", "geghagrutyun", "tumanian",
  "garamond", "oldstandard", "bolorgir",
  "dzeragir", "dzeragirthin"];
const FONT_NAMES = { grqi: "Arian Grqi",
  noto: "Noto Serif",
  arianserif: "Arian AMU Serif",
  faulmann: "Faulmann",
  geghagrutyun: "Geghagrutyun",
  tumanian: "Tumanian's Hand",
  garamond: "EB Garamond",
  oldstandard: "Old Standard",
  bolorgir: "nxGir Bolorgir",
  dzeragir: "nxGir Dzeragir",
  dzeragirthin: "nxGir Dzeragir Thin" };
// the paper behind the pages (style.css,
// data-paper, also set early by theme.js); the
// first is none: the theme's own colors
// how strong the book's letters are, in percent:
// 100 is the default, DIM the faintest (a dim
// slider, for a bright screen at night)
const DIM = 40;
const PAPERS = ["plain", "papyrus", "parchment",
  "vellum", "candle", "darkbook"];
// the ink of the book's letters (style.css,
// data-ink on <html>, also set early by theme.js):
// the first is none, the paper's or theme's own;
// each has a shade for light pages and for dark
const INKS = ["paper", "brown", "blue", "green",
  "red", "violet", "gray"];
// the book's text size: A− / A+ alone, the same
// whatever the interface's size (rem follows it)
function textSize() {
  const k = 100 / UI_SIZES[view.ui];
  return +(SIZES[view.size] * k).toFixed(4) + "rem";
}
const view = { size: SIZE, ui: UI_SIZE,
  center: false, line: 0, dim: 100,
  font: 0, paper: 0, ink: 0, parallel: false,
  sentences: false,
  full: false, stacked: true,
  // read in pages: null = yes (the default)
  paged: null,
  // the reader's toolbar and the phone's tab bar
  // slide away on scrolling down; by default they
  // stay (/settings)
  hideBars: false,
  // reading aloud: the Listen button (js/tts.js)
  tts: false,
  // see-through, blurred bars and panels (data-glass
  // in style.css); off by default, as they cost
  // more to draw
  glass: false,
  // the version chosen to read beside (a folder of
  // PAGED; besideOf()), "" for none yet
  beside: "" };
try {
  const v = JSON.parse(
    localStorage.getItem("nxgir-view") || "{}");
  const i = SIZES.indexOf(v.rem);
  if (i >= 0) view.size = i;
  // saved before 0.7 and 0.8 came: the place in
  // the list, from 0.9
  else if (SIZES[v.size + 2]) view.size = v.size + 2;
  view.ui = Math.max(0, UI_SIZES.indexOf(v.ui));
  if (!UI_SIZES.includes(v.ui)) view.ui = UI_SIZE;
  view.center = v.center === true;
  if (Number.isFinite(v.dim)) {
    view.dim = Math.min(100,
      Math.max(DIM, Math.round(v.dim)));
  }
  view.line = Math.max(0, LINES.indexOf(v.line));
  view.font = Math.max(0, FONTS.indexOf(v.font));
  view.paper = Math.max(0, PAPERS.indexOf(v.paper));
  view.ink = Math.max(0, INKS.indexOf(v.ink));
  // "both" (the old "parallel" was on for everyone)
  view.parallel = v.both === true;
  view.sentences = v.sentences === true;
  view.full = v.full === true;
  view.stacked = v.stacked !== false;
  view.paged = typeof v.paged === "boolean"
    ? v.paged : null;
  // kept as bars: "hide"; an old hideBars was
  // saved without being chosen, so it is left
  view.hideBars = v.bars === "hide";
  view.tts = v.tts === true;
  view.glass = v.glass === true;
  view.beside = PAGED.includes(v.beside)
    ? v.beside : "";
} catch (e) {}

// The paper's texture is noise from SVG filters in
// layers (style.css), slow to draw: a phone draws
// it again for every new bit of page on scrolling.
// So it is drawn once, with the paper's color, into
// one opaque tile, which the page repeats; the
// gradient at the edge stays as it is. Kept for
// each paper; if the browser cannot, the SVG stays.
const baked = {};
let baking = "";

function svgLayers(css) {
  // url("data:image/svg+xml,...") layers, with the
  // line breaks of style.css taken out
  const re = /url\("(data:image\/svg\+xml[^"]*)"\)/g;
  const nl = String.fromCharCode(92, 10);
  return [...css.matchAll(re)].map(m => ({
    css: m[0],
    src: m[1].split(nl).join("")
      .replace(/#/g, "%23"),
  }));
}

async function bakeTile(root) {
  const css = getComputedStyle(root);
  const img = css.getPropertyValue("--paper-img");
  const sizes = css.getPropertyValue("--paper-size")
    .split(",").map(s => parseFloat(s));
  const layers = svgLayers(img);
  if (!layers.length) return null;
  // one tile as wide as the biggest layer, which
  // the smaller ones fill
  const side = Math.max(...layers.map(
    (l, i) => sizes[i] || 0));
  const px = Math.min(2, devicePixelRatio || 1);
  const c = document.createElement("canvas");
  c.width = c.height = Math.round(side * px);
  const g = c.getContext("2d");
  g.fillStyle = css.getPropertyValue("--bg");
  g.fillRect(0, 0, c.width, c.height);
  // the first layer is on top: draw from the last
  for (let i = layers.length - 1; i >= 0; i--) {
    const w = sizes[i];
    if (!w || side % w) return null;
    const im = new Image();
    im.src = layers[i].src;
    await im.decode();
    for (let x = 0; x < side; x += w) {
      for (let y = 0; y < side; y += w) {
        g.drawImage(im, x * px, y * px,
          w * px, w * px);
      }
    }
  }
  const url = c.toDataURL("image/webp", 0.92);
  // the rest of the layers (the gradient) after it
  let rest = img;
  layers.forEach(l => { rest = rest.replace(l.css,
    ""); });
  rest = rest.replace(/^[\s,]+/, "").trim();
  return {
    img: "url(" + url + ")" + (rest ? ", " + rest
      : ""),
    size: side + "px " + side + "px"
      + (rest ? ", auto" : ""),
  };
}

async function bakePaper() {
  const root = document.documentElement;
  const paper = root.dataset.paper || "";
  if (paper === baking) return;
  baking = paper;
  root.style.removeProperty("--paper-img");
  root.style.removeProperty("--paper-size");
  if (!paper) return;
  try {
    if (!(paper in baked)) {
      baked[paper] = await bakeTile(root);
    }
  } catch (e) {
    baked[paper] = null;
  }
  const b = baked[paper];
  if (!b || root.dataset.paper !== paper) return;
  root.style.setProperty("--paper-img", b.img);
  root.style.setProperty("--paper-size", b.size);
}

function applyView() {
  // on the page too: the word panel follows the size
  document.documentElement.style.setProperty(
    "--text-size", textSize());
  // on the page, as the font list is drawn before
  // the text; style.css gives it to the text only
  const root = document.documentElement;
  if (view.ui !== UI_SIZE) {
    root.dataset.ui = UI_SIZES[view.ui];
  } else delete root.dataset.ui;
  if (view.font) root.dataset.font = FONTS[view.font];
  else delete root.dataset.font;
  // the paper on every page, not only the text
  if (view.paper) {
    root.dataset.paper = PAPERS[view.paper];
  } else delete root.dataset.paper;
  // glass panels: see-through and blurred
  if (view.glass) root.dataset.glass = "1";
  else delete root.dataset.glass;
  // the ink: style.css gives it to the text only
  if (view.ink) root.dataset.ink = INKS[view.ink];
  else delete root.dataset.ink;
  bakePaper();
  drawBanner();
  // the bars in the reader: fixed, or hiding on
  // scrolling down (style.css, .bars-fixed)
  document.body.classList.toggle("bars-fixed",
    !view.hideBars);
  if (!R.text) return;
  R.text.style.setProperty("--text-size",
    textSize());
  R.text.style.setProperty("--text-line",
    LINES[view.line]);
  R.text.style.setProperty("--text-dim",
    view.dim + "%");
  R.text.classList.toggle("centered", view.center);
  R.text.classList.toggle("sentences",
    view.sentences);
  // the whole width of the screen, not a column
  R.text.classList.toggle("full", view.full);
  document.body.classList.toggle("full", view.full);
  syncPar();
  const par = Boolean(R.par && view.parallel);
  R.text.classList.toggle("parallel", par);
  R.text.classList.toggle("stacked",
    par && view.stacked);
  // the page widens for two columns only
  document.body.classList.toggle("parallel",
    par && !view.stacked);
}

// Which version the reader shows: the one opened
// ("grabar" or "ashkharhabar"), or "both" (side by
// side; view.parallel). One version is the default.
function readSide() {
  if (view.parallel) return "both";
  return R.opening.split("/")[0];
}

// Pick what to read. The version opened, or both, is
// the same page; the other one alone is its own page,
// opened at the line the reader is at (the lines of
// the two match one for one).
function pickSide(k) {
  const mine = R.opening.split("/")[0];
  if (k === "both") return setView({ parallel: true });
  if (k === mine) return setView({ parallel: false });
  const i = R.ready && R.hi > R.lo ? topWord() : -1;
  const line = i >= 0 ? R.wpos[i][0] + 1 : 0;
  view.parallel = false;
  saveView();
  goTo("/read/" + enc(R.par.name)
    + (line > 1 ? "?line=" + line : ""), true);
}

// Grabar | Modern Armenian | Both, in the toolbar, for
// a part with one other version; with more, lists
// (langRow()); for a Grabar part with no translation
// the two others are greyed, with a short note (no
// row for other texts)
function sideRow() {
  if (R.others.length > 1) return langRow();
  const none = !R.par;
  if (none && !R.opening.startsWith("grabar/")) {
    return null;
  }
  const now = none ? "grabar" : readSide();
  const row = h("div", { class: "read-side",
    role: "group", "aria-label": t("vol.side") });
  const wrap = h("div", { class: "read-side-row" },
    row);
  // the two versions in PAGED's order
  const two = none ? [PAGED[0], PAGED[1]]
    : versionTops();
  for (const [k, name] of [
    ...two.map((x) => [x, t("shelf." + x)]),
    ["both", t("r.both")]]) {
    const b = h("button", { type: "button",
      "aria-pressed": String(k === now) }, name);
    b.disabled = none && k !== "grabar";
    b.addEventListener("click", () => pickSide(k));
    row.append(b);
  }
  if (none) {
    wrap.append(h("p", { class: "read-side-note" },
      t("r.nopar")));
  }
  return wrap;
}

// the folders of the part's versions, in PAGED's
// order: the one open and those beside it
function versionTops() {
  const tops = [R.opening, ...R.others]
    .map((n) => n.split("/")[0]);
  return PAGED.filter((x) => tops.includes(x));
}

// the part open as it is in the version of folder top
function versionName(top) {
  return top + R.opening.slice(
    R.opening.indexOf("/"));
}

// a version's name in its own language (Գրաբար,
// English): the name its own interface gives it
function ownName(top) {
  const lang = PAGED_LANGS[PAGED.indexOf(top)];
  return (UI[lang] || UI.hy)["shelf." + top];
}

// Read the part in the version of folder top, at the
// line the reader is at; beside: the version to have
// beside it then (in Parallel)
function readVersion(top, beside) {
  const i = R.ready && R.hi > R.lo ? topWord() : -1;
  const line = i >= 0 ? R.wpos[i][0] + 1 : 0;
  view.beside = beside;
  saveView();
  goTo("/read/" + enc(versionName(top))
    + (line > 1 ? "?line=" + line : ""), true);
}

// Read another version beside this one: its lines
// fetched first if Parallel is on
async function setBeside(top) {
  const name = versionName(top);
  if (!R.par || R.par.name !== name) {
    if (R.parBuilt) {
      for (const e of R.text.querySelectorAll(
        ".par, .of-par")) e.remove();
      R.parBuilt = false;
    }
    R.par = { name };
    if (view.parallel) await loadPar();
  }
  setView({ beside: top });
}

// One language | Parallel, and two lists: the
// version read (Read in, a page of its own) and the
// one beside it (Beside, only in Parallel: greyed
// in One language); in Beside the one read is
// greyed; ⇆ swaps the two (notes/translations-
// english.md)
function langRow() {
  const tops = versionTops();
  const mine = R.opening.split("/")[0];
  const near = R.par ? R.par.name.split("/")[0]
    : tops.find((x) => x !== mine);
  const par = view.parallel;
  const seg = h("div", { class: "read-side",
    role: "group", "aria-label": t("vol.side") });
  for (const [on, name] of [[false, t("r.one")],
    [true, t("r.parallel")]]) {
    const b = h("button", { type: "button",
      "aria-pressed": String(on === par) }, name);
    b.addEventListener("click", () => {
      if (on !== view.parallel) {
        setView({ parallel: on });
      }
    });
    seg.append(b);
  }
  const pick = (label, now, set, o = {}) => listPick({
    items: tops, label, now: () => tops.indexOf(now),
    name: (x) => t("shelf." + x),
    // its own name, and LANG's under it if another
    sample: (x) => h("span", { class: "font-sample",
      lang: PAGED_LANGS[PAGED.indexOf(x)] },
    ownName(x)),
    sub: (x) => ownName(x) === t("shelf." + x)
      ? "" : t("shelf." + x),
    set: (i) => set(tops[i]),
    ...o });
  const swap = btn(icon(ICONS.swap),
    () => readVersion(near, mine), {
      class: "icon-btn lang-swap",
      "aria-label": t("r.swap"), title: t("r.swap") });
  swap.disabled = !par;
  const picks = h("div", { class: "lang-picks" },
    pick(t("r.readin"), mine, (x) => {
      if (x !== mine) {
        readVersion(x, x === near ? mine : near);
      }
    }, { cls: "lang-read" }),
    swap,
    pick(t("r.beside"), near, setBeside, {
      off: (i) => tops[i] === mine,
      disabled: !par, cls: "lang-near" }));
  return h("div", { class: "read-side-row read-langs" },
    seg, picks);
}

function setView(change) {
  // Side by side turned on: its lines first
  if (change.parallel && R.par && !R.par.lines) {
    loadPar().then(() => setView(change));
    return;
  }
  // keep the word at the top of the screen there
  const i = R.ready && R.hi > R.lo ? topWord() : -1;
  const before = i >= 0 ? wordRect(i).top : 0;
  Object.assign(view, change);
  saveView();
  applyView();
  if ("paged" in change) {
    R.pages = pagesOf();
    showPage(pageOfWord(Math.max(i, 0)), false);
  }
  if (i >= 0) {
    const r = wordRect(i);
    if (r) window.scrollBy(0, r.top - before);
  }
  decorate();
}

// the paper behind the pages, from the theme menu:
// on every page, the reader's or not
function setPaper(i) {
  view.paper = i;
  saveView();
  applyView();
  drawTheme();
}

function saveView() {
  try {
    localStorage.setItem("nxgir-view",
      JSON.stringify({ rem: SIZES[view.size],
        ui: UI_SIZES[view.ui],
        center: view.center,
        dim: view.dim,
        line: LINES[view.line],
        font: FONTS[view.font],
        paper: PAPERS[view.paper],
        ink: INKS[view.ink],
        both: view.parallel,
        sentences: view.sentences,
        full: view.full,
        stacked: view.stacked,
        paged: view.paged,
        bars: view.hideBars ? "hide" : "fixed",
        tts: view.tts,
        glass: view.glass,
        beside: view.beside }));
  } catch (e) {}
}

// the reader's settings as counts to raise, once a
// day (viewStat() in js/part.js): [[map, value]],
// the maps of VIEW_MAPS; only values of the lists
// here, nothing typed. v: view; o: {w, theme,
// lang, side} (side "" where the side menu is not
// shown)
function viewFields(v, o) {
  const yes = (b) => b ? "on" : "off";
  // the dim slider in steps: 40, 60, 80, 100
  const dim = v.dim >= 100 ? 100
    : Math.max(DIM, Math.floor(v.dim / 20) * 20);
  const out = [["s", screenKind(o.w)],
    ["th", o.theme], ["la", o.lang],
    ["sz", String(SIZES[v.size])],
    ["ui", String(UI_SIZES[v.ui])],
    ["ln", String(LINES[v.line])],
    ["fo", FONTS[v.font]], ["pa", PAPERS[v.paper]],
    ["di", String(dim)],
    ["ce", yes(v.center)], ["pl", yes(v.parallel)],
    ["se", yes(v.sentences)], ["fu", yes(v.full)],
    ["st", yes(v.stacked)],
    ["pg", yes(v.paged !== false)],
    ["hb", yes(v.hideBars)]];
  if (o.side) out.push(["sd", o.side]);
  return out;
}

// a toggle shown as a small tile in the settings
// panel: its icon over a short name (style.css)
function tile(k) {
  return { class: "icon-btn tile",
    "data-short": t("r.tile." + k) };
}

// reading aloud can be turned on here too (the
// switch Read aloud, ttsRow()) where it can read:
// the part, or the version beside it, is a
// translation and the voice is there (TTS_ON).
// js/tts.js draws the player.
function ttsCan() {
  const tr = "ashkharhabar/";
  const par = R.par && R.par.name;
  return TTS_ON && Boolean(R.opening)
    && (R.opening.startsWith(tr)
      || Boolean(par && par.startsWith(tr)));
}

function ttsToggle() {
  setView({ tts: !view.tts });
  if (view.tts) {
    need("tts").then(() => ttsMount(), () => {});
  } else if (window.ttsStop) window.ttsStop();
}

// Read aloud on or off, the switch of Settings: in
// the card a row with its name, in the tool row of
// a wide screen its icon and the switch (style.css)
function ttsRow() {
  return btn([icon(ICONS.horn),
    h("span", { class: "set-name" }, t("set.tts")),
    h("span", { class: "set-switch",
      "aria-hidden": "true" })], ttsToggle, {
    class: "tts-row", role: "switch",
    "aria-checked": String(view.tts),
    "aria-label": t("set.tts"), title: t("set.tts") });
}

function viewTools() {
  const n = view.size;
  return h("div", { class: "view",
    role: "group", "aria-label": t("r.text") },
  h("div", { class: "sizes" },
  btn("A−", () => setView({ size: n - 1 }), {
    class: "icon-btn size",
    "aria-label": t("r.smaller"),
    title: t("r.smaller"),
    disabled: n === 0 ? "" : null }),
  btn("A+", () => setView({ size: n + 1 }), {
    class: "icon-btn size",
    "aria-label": t("r.bigger"),
    title: t("r.bigger"),
    disabled: n === SIZES.length - 1 ? "" : null })),
  dimSlider(),
  h("div", { class: "tiles" },
  btn(icon(ICONS[view.center ? "center" : "left"]),
    () => setView({ center: !view.center }), {
      ...tile("center"),
      "aria-label": t("r.center"),
      "aria-pressed": String(view.center),
      title: view.center ? t("r.centered")
        : t("r.left") }),
  btn(icon(ICONS.spacing),
    () => setView({
      line: (view.line + 1) % LINES.length }), {
      ...tile("spacing"),
      "aria-label": t("r.spacing", view.line + 1,
        LINES.length),
      title: view.line === LINES.length - 1
        ? t("r.widest") : t("r.more") }),
  btn("¶", () => setView({
    sentences: !view.sentences }), {
    ...tile("sent"),
    "aria-label": t("r.sent"),
    "aria-pressed": String(view.sentences),
    title: view.sentences ? t("r.apart")
      : t("r.written") }),
  btn(icon(ICONS.width),
    () => setView({ full: !view.full }), {
      ...tile("width"),
      "aria-label": t("r.width"),
      "aria-pressed": String(view.full),
      title: view.full ? t("r.whole")
        : t("r.column") }),
  // on a wide screen, with the translation beside:
  // each line under its pair, as on a phone
  R.par && view.parallel ? btn(icon(ICONS[
    view.stacked ? "rows" : "columns"]),
  () => setView({ stacked: !view.stacked }), {
    ...tile("layout"),
    class: "icon-btn tile par-layout",
    "aria-label": t("r.under"),
    "aria-pressed": String(view.stacked),
    title: view.stacked ? t("r.stacked")
      : t("r.side") }) : null),
  ttsCan() ? ttsRow() : null,
  fontPick(),
  inkPick(),
  // the theme menu joins the row while reading
  themeMenu,
  // nxgir web only: the text of the part, to edit
  R.editable ? h("a", { class: "icon-btn edit",
    href: "/edit/" + enc(R.name || R.opening) },
  t("r.edit")) : null);
}

// the dim slider: fainter letters, from 100% down
// to DIM. Dragging changes the text at once and
// draws nothing again (which would drop the thumb);
// kept when let go. after(), if given, runs on each
// move (the sample on the Settings page).
function dimSlider(after) {
  const r = h("input", { type: "range",
    class: "dim-range", min: String(DIM),
    max: "100", step: "5", value: String(view.dim),
    "aria-label": t("r.dim"), title: t("r.dim") });
  const out = h("span", { class: "dim-val" },
    view.dim + "%");
  r.addEventListener("input", () => {
    view.dim = +r.value;
    out.textContent = view.dim + "%";
    applyView();
    if (after) after();
  });
  r.addEventListener("change", saveView);
  return h("label", { class: "dim" },
    icon(ICONS.sun), r, out);
}

// the book fonts: a button with the font's name and
// a few letters in it, and a panel of the fonts, each
// showing a line written in it (the faces are in
// style.css, .font-sample[data-font])
function fontPick() {
  const sample = (f, text) => h("span", {
    class: "font-sample", "data-font": f, lang: "hy" },
  text);
  return listPick({ items: FONTS, label: t("r.font"),
    name: (f) => FONT_NAMES[f],
    now: () => view.font,
    set: (i) => setView({ font: i }),
    face: (f) => sample(f, "Աա"),
    sample: (f) => sample(f, t("r.fontsample")) });
}

// the ink of the letters: a button with two letters
// in the ink, and a list of the inks, each with a
// line written in it (.ink-sample in style.css)
function inkPick() {
  const sample = (k, text) => h("span", {
    class: "font-sample ink-sample", "data-ink": k,
    lang: "hy" }, text);
  return listPick({ items: INKS, label: t("r.ink"),
    name: (k) => t("ink." + k),
    now: () => view.ink,
    set: (i) => setView({ ink: i }),
    face: (k) => sample(k, "Աա"),
    sample: (k) => sample(k, t("r.fontsample")) });
}

// a button that opens a list to pick one from (the
// fonts, the inks, the versions of a part).
// face(item), if given, is drawn on the button,
// sample(item) above the name in the list (sub(item)
// there instead, if given: "" for none); off(i) greys
// an item, disabled the button; cls a class for it.
function listPick(o) {
  const name = h("span", { class: "font-name" });
  const face = h("span", { class: "font-face" });
  // what it picks, small, over the chosen one's
  // name: two lists look alike without it
  const pick = h("button", { class: "font-pick",
    type: "button", "aria-haspopup": "listbox",
    "aria-expanded": "false", title: o.label,
    "aria-label": o.label }, face,
  h("span", { class: "font-text",
    "aria-hidden": "true" },
  h("span", { class: "font-label" }, o.label),
  name));
  const opts = o.items.map((f, i) => {
    const sub = o.sub ? o.sub(f) : o.name(f);
    const b = h("button", { class: "font-opt",
      type: "button", role: "option" },
    o.sample(f),
    sub ? h("span", { class: "font-name" }, sub)
      : null);
    b.disabled = Boolean(o.off && o.off(i));
    b.addEventListener("click", () => {
      o.set(i);
      show();
      open(false);
      pick.focus();
    });
    return b;
  });
  const list = h("div", { class: "font-list",
    role: "listbox", "aria-label": o.label,
    hidden: "" }, opts);
  const wrap = h("div", { class: "font-menu"
    + (o.cls ? " " + o.cls : "") }, pick, list);
  pick.disabled = Boolean(o.disabled);
  // the chosen one on the button and in the list
  const show = () => {
    const f = o.items[o.now()];
    name.textContent = o.name(f);
    face.replaceChildren(o.face ? o.face(f) : "");
    face.hidden = !o.face;
    opts.forEach((b, i) => b.setAttribute(
      "aria-selected", String(i === o.now())));
  };
  const away = (e) => {
    if (!wrap.contains(e.target)) open(false);
  };
  const keys = (e) => {
    const k = opts.indexOf(document.activeElement);
    if (e.key === "Escape") {
      open(false);
      pick.focus();
    } else if (e.key === "ArrowDown"
      || e.key === "ArrowUp") {
      e.preventDefault();
      const d = e.key === "ArrowDown" ? 1 : -1;
      let n = k < 0 ? o.now() : k;
      if (k >= 0) {
        // the next one not greyed
        do {
          n = (n + d + opts.length) % opts.length;
        } while (opts[n].disabled && n !== k);
      }
      opts[n].focus();
    }
  };
  // listeners only while open, so none are left
  // behind when the row is drawn again
  const open = (on) => {
    list.hidden = !on;
    pick.setAttribute("aria-expanded", String(on));
    const go = on ? "addEventListener"
      : "removeEventListener";
    document[go]("pointerdown", away);
    document[go]("keydown", keys);
    if (on) {
      opts[o.now()].focus({ preventScroll: true });
    }
  };
  pick.addEventListener("click",
    () => open(list.hidden));
  show();
  return wrap;
}

function fail(e) {
  alert(t("r.fail") + e.message);
}

async function toggleMark() {
  try {
    const r = await send("mark",
      { name: R.name, pos: R.wpos[R.sel] });
    R.marks = r.marks;
  } catch (e) {
    return fail(e);
  }
  decorate();
  if (R.sel >= 0) drawWord();
}

// the text of a line from word i on, cut to n
function snippet(i, n = 70) {
  const [line, k] = R.wpos[i];
  const t = R.src[line].slice(2 * k + 1).join("")
    .trim();
  return t.length > n
    ? t.slice(0, n - 1).trimEnd() + "…" : t;
}

function lineOf(i) {
  return t("r.line", R.wpos[i][0] + 1);
}
