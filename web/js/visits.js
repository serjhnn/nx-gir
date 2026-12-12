// nx-gir web: the page /visits, the visit
// counter's numbers (data/visits.json and
// data/popular.json, written once a day by
// build-site.py with nxgir_popular.py), each part
// on a card of its own. Linked from the admin's
// page (js/admin.js), which also uses spark() and
// termHead(). Loaded when it opens
// (need("visits")).
"use strict";

// the blocks of a day's bar, low to high
const SPARK = "▁▂▃▄▅▆▇█";

// a bar of n out of max, drawn by the style sheet
// from --w (the share of the longest, 0 to 1)
function termBar(n, max) {
  // none: an empty track, no sliver
  const el = h("span", { class: n ? "term-bar"
    : "term-bar none", "aria-hidden": "true" });
  el.style.setProperty("--w", max ? n / max : 0);
  return el;
}

// a day as one block, its height its count
function spark(days) {
  const max = Math.max(0, ...days.map((d) => d[1]));
  return days.map(([, n]) => n
    ? SPARK[Math.min(SPARK.length - 1,
      Math.floor(n / max * SPARK.length))]
    : " ").join("");
}

// n of all as a share: "65%", "<1%"
function share(n, all) {
  const p = all ? Math.round(100 * n / all) : 0;
  return p || !n ? p + "%" : "<1%";
}

// the choices of the switches at the top (counts
// or percentages; the last 30 days or the last
// 24 hours), kept in this browser
const TERM_KEYS = { pct: "nxgir-visits-pct",
  one: "nxgir-visits-day" };
function termKept(name) {
  try {
    return localStorage.getItem(TERM_KEYS[name]) === "1";
  } catch (e) {
    return false;
  }
}
function termKeep(name, on) {
  try {
    if (on) localStorage.setItem(TERM_KEYS[name], "1");
    else localStorage.removeItem(TERM_KEYS[name]);
  } catch (e) {}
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

// The time read, at least, from the marks of
// time (MINUTES in js/part.js: {"1": n, "5": n,
// ...}). A reader at a mark passed the ones
// before it too, even when those were sent
// before the days counted: so the readers at a
// mark are at least those at any later one, and
// each adds the minutes from the mark before.
// [minutes in all, readers (at the first mark)]
function readTime(marks) {
  const ms = Object.keys(marks || {}).map(Number)
    .sort((a, b) => a - b);
  // the readers at each mark or past it
  const at = ms.map((m) => marks[m] || 0);
  for (let i = at.length - 2; i >= 0; i--) {
    at[i] = Math.max(at[i], at[i + 1]);
  }
  let all = 0;
  ms.forEach((m, i) => {
    all += at[i] * (m - (i ? ms[i - 1] : 0));
  });
  return [all, at[0] || 0];
}

// as readTime(), each part apart ({mark: {part:
// n}}, as vfFar() gives them), added up: closer,
// as a part's marks are not mixed with another's
function readTimes(byMark) {
  const parts = {};
  for (const [m, by] of Object.entries(byMark)) {
    for (const [p, n] of Object.entries(by)) {
      parts[p] = parts[p] || {};
      parts[p][m] = n;
    }
  }
  return Object.values(parts).map(readTime)
    .reduce(([a, n], [b, k]) => [a + b, n + k],
      [0, 0]);
}

// the time read, book by book: readTime() of each
// part ({mark: {part: n}}, as vfFar() in
// js/visits-fb.js gives them), a book of many
// parts their sum; of(part) names its book
// (null: the part's own path).
// [[book, minutes]], the most first
function bookTimes(byMark, of) {
  const parts = {};
  for (const [m, by] of Object.entries(byMark)) {
    for (const [p, n] of Object.entries(by)) {
      parts[p] = parts[p] || {};
      parts[p][m] = n;
    }
  }
  const books = {};
  for (const [p, marks] of Object.entries(parts)) {
    const b = of(p) || p;
    books[b] = (books[b] || 0) + readTime(marks)[0];
  }
  return Object.entries(books)
    .filter(([, n]) => n > 0)
    .sort((a, b) => b[1] - a[1]
      || (a[0] < b[0] ? -1 : 1));
}

// a card of the time read: in all and the mean
// for a reader of a part; got: readTime()
function readTimeSec([all, n]) {
  const hm = (m) => t("vs.hm", Math.floor(m / 60),
    Math.round(m % 60));
  return h("section", { class: "vs-sec" },
    termHead(t("vs.time"), t("vs.least")),
    h("div", { class: "vs-tiles" },
      h("div", { class: "vs-tile" },
        h("b", {}, hm(all)),
        h("span", {}, t("vs.all"))),
      h("div", { class: "vs-tile" },
        h("b", {}, hm(n ? all / n : 0)),
        h("span", {}, t("vs.each")))));
}

function termHead(text, side) {
  return h("div", { class: "term-head" },
    h("h2", {}, text),
    side ? h("span", {}, side) : null);
}

// a switch of two: off (its first label) or on
function termSwitch(on, labels, label, flip) {
  const b = (v, text) => {
    const el = h("button", { type: "button",
      "aria-pressed": String(v === on) }, text);
    el.addEventListener("click", () => {
      if (v !== on) flip(v);
    });
    return el;
  };
  return h("div", { class: "seg", role: "group",
    "aria-label": label },
  b(false, labels[0]), b(true, labels[1]));
}

async function visitsPage() {
  document.title = t("vs.h1") + " · " + NAME;
  const head = [
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home")),
      h("span", { class: "sep" }, "/"),
      h("a", { href: "/admin" }, t("ad.h1"))),
    h("h1", {}, t("vs.h1")),
  ];
  const [v, most, lib] = await Promise.all([
    api("visits").catch(() => null),
    api("popular").catch(() => null),
    api("library").catch(() => null)]);
  if (!v || !v.fetched) {
    show(...head, h("p", { class: "empty" },
      t("vs.none")));
    return;
  }
  const books = new Map((lib ? libraryBooks(lib)
    : []).map((b) => [b.id, b]));
  const term = h("div", { class: "term" });
  // pct: percentages; one: the last hours (v.day,
  // in a file of a build that counts them)
  const now = { pct: termKept("pct"),
    one: termKept("one") && !!(v.day && v.day.end) };
  const flip = (name) => (on) => {
    termKeep(name, on);
    now[name] = on;
    draw();
  };
  const draw = () => {
    const { pct, one } = now;
    const P = one ? v.day : v;
    const read = ((one ? P.books : most && most.books)
      || []).filter((x) => books.has(x.id));
    const reads = read.reduce((s, x) => s + x.reads, 0);
    const bars = one
      ? (P.hourly || []).map((n, i) => [i, n])
      : v.daily || [];
    const each = t(one ? "vs.hour" : "vs.day");
    // a card: its heading, then its rows
    const sec = (title, ...kids) => h("section",
      { class: "vs-sec" }, termHead(title), ...kids);
    // a total, large, and what it counts
    const tile = (n, label) => h("div",
      { class: "vs-tile" },
      h("b", {}, String(n)), h("span", {}, label));
    term.replaceChildren(
      h("section", { class: "vs-sec vs-sum" },
        termHead(one ? t("vs.hours", P.hours)
          : t("vs.readers", v.days),
        one ? t("vs.until", day(P.end.slice(0, 10), true)
          + ", " + P.end.slice(11))
          : t("vs.counted", day(v.fetched, true))),
        h("div", { class: "vs-tiles" },
          tile(P.views, t("vs.views")),
          tile(P.events, t("vs.events"))),
        h("p", { class: "term-spark", title: each,
          "aria-label": each }, spark(bars)),
        h("div", { class: "term-switch" },
          v.day && v.day.end ? termSwitch(one,
            [t("vs.days", v.days),
            t("vs.last")], t("vs.when"), flip("one"))
            : null,
          termSwitch(pct, [t("vs.num"), "%"],
            t("vs.show"), flip("pct")))),
      read.length ? sec(t("home.popular"),
        h("ol", { class: "vs-top" },
          ...read.map((x) => {
            const b = books.get(x.id);
            return h("li", {},
              h("a", { href: libraryHref(b), lang: "hy" },
                h("span", { class: "vs-book" }, b.name),
                h("span", { class: "vs-author" },
                  " · " + b.author)),
              h("span", { class: "term-n" },
                pct ? share(x.reads, reads)
                  : String(x.reads)));
          }))) : null,
      sec(t("vs.far"),
        termRows(Object.entries(P.minutes || {}).map(
          ([m, n]) => [t("vs.min", m), n]), pct, "first"),
        termRows(Object.entries(P.depth || {}).map(
          ([p, n]) => [t("vs.pct", p), n]), pct, "first")),
      readTimeSec(readTime(P.minutes)),
      sec(t("vs.langs"),
        termRows(Object.entries(P.langs || {}).map(
          ([l, n]) => [LANG_FULL[l] || l, n]), pct)),
      sec(t("vs.sizes"),
        termRows((P.sizes || []).map(
          ([s, n]) => [t("vs.size." + s), n]), pct)),
      sec(t("vs.countries"),
        termRows(P.countries || [], pct)),
      sec(t("vs.refs"),
        termRows((P.refs || []).map(([r, n]) =>
          [r.replace(/^(www|l|m)\./, "")
            || t("vs.direct"), n]), pct)));
  };
  draw();
  show(...head, term);
}
