// nx-gir web: the page /visits, the visit
// counter's numbers (data/visits.json and
// data/popular.json, written once a day by
// build-site.py with nxgir_popular.py), in the
// look of a terminal. Linked only from Settings,
// while /nocount stops the counting in this
// browser. Loaded when it opens (need("visits")).
"use strict";

// the blocks of a day's bar, low to high
const SPARK = "▁▂▃▄▅▆▇█";
// the longest bar, in blocks
const BAR = 14;

// a bar of n out of max: at least a sliver
function termBar(n, max) {
  const k = max ? Math.round(BAR * n / max) : 0;
  return k ? "█".repeat(k) : n ? "▏" : "";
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

// a long name cut to LABEL letters
const LABEL = 16;
function termCut(s) {
  return s.length > LABEL
    ? s.slice(0, LABEL - 1) + "…" : s;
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
      h("span", {}, termCut(label)),
      h("span", { class: "term-bar",
        "aria-hidden": "true" }, termBar(n, max)),
      h("span", { class: "term-n" },
        pct ? share(n, all) : String(n))]));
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
      h("a", { href: "/settings" },
        t("nav.settings"))),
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
    term.replaceChildren(
      termHead(one ? t("vs.hours", P.hours)
        : t("vs.readers", v.days),
      one ? t("vs.until", day(P.end.slice(0, 10), true)
        + ", " + P.end.slice(11))
        : t("vs.counted", day(v.fetched, true))),
      h("p", {}, P.views + " " + t("vs.views")
        + " · " + P.events + " " + t("vs.events")),
      h("p", { class: "term-spark", title: each,
        "aria-label": each }, spark(bars)),
      h("div", { class: "term-switch" },
        v.day && v.day.end ? termSwitch(one,
          [t("vs.days", v.days),
          t("vs.last")], t("vs.when"), flip("one"))
          : null,
        termSwitch(pct, [t("vs.num"), "%"],
          t("vs.show"), flip("pct"))),
      read.length ? termHead(t("home.popular")) : null,
      read.length ? h("div", { class: "term-rows" },
        ...read.flatMap((x, i) => {
          const b = books.get(x.id);
          return [
            h("span", {}, String(i + 1)),
            h("span", { class: "term-n" },
              pct ? share(x.reads, reads)
                : String(x.reads)),
            h("a", { href: libraryHref(b), lang: "hy" },
              b.name + " · " + b.author)];
        })) : null,
      termHead(t("vs.far")),
      termRows(Object.entries(P.minutes || {}).map(
        ([m, n]) => [t("vs.min", m), n]), pct, "first"),
      termRows(Object.entries(P.depth || {}).map(
        ([p, n]) => [t("vs.pct", p), n]), pct, "first"),
      termHead(t("vs.langs")),
      termRows(Object.entries(P.langs || {}).map(
        ([l, n]) => [LANG_FULL[l] || l, n]), pct),
      termHead(t("vs.sizes")),
      termRows((P.sizes || []).map(
        ([s, n]) => [t("vs.size." + s), n]), pct),
      termHead(t("vs.countries")),
      termRows(P.countries || [], pct),
      termHead(t("vs.refs")),
      termRows((P.refs || []).map(([r, n]) =>
        [r.replace(/^(www|l|m)\./, "")
          || t("vs.direct"), n]), pct));
  };
  draw();
  show(...head, term);
}
