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

// rows of label, bar and number, aligned; with
// pct, the number as its share of them all
function termRows(rows, pct) {
  const max = Math.max(0, ...rows.map((r) => r[1]));
  const all = rows.reduce((s, r) => s + r[1], 0);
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
  const read = ((most && most.books) || [])
    .filter((x) => books.has(x.id));
  const term = h("div", { class: "term" },
    termHead(t("vs.readers", v.days),
      t("vs.counted", day(v.fetched, true))),
    h("p", {}, v.views + " " + t("vs.views")
      + " · " + v.events + " " + t("vs.events")),
    h("p", { class: "term-spark",
      title: t("vs.day"), "aria-label": t("vs.day") },
    spark(v.daily || [])),
    read.length ? termHead(t("home.popular")) : null,
    read.length ? h("div", { class: "term-rows" },
      ...read.flatMap((x, i) => {
        const b = books.get(x.id);
        return [
          h("span", {}, String(i + 1)),
          h("span", { class: "term-n" },
            String(x.reads)),
          h("a", { href: libraryHref(b), lang: "hy" },
            b.name + " · " + b.author)];
      })) : null,
    termHead(t("vs.far")),
    termRows([
      ...Object.entries(v.minutes || {}).map(
        ([m, n]) => [t("vs.min", m), n]),
      ...Object.entries(v.depth || {}).map(
        ([p, n]) => [t("vs.pct", p), n])]),
    termHead(t("vs.langs")),
    termRows(Object.entries(v.langs || {}).map(
      ([l, n]) => [LANG_FULL[l] || l, n]), true),
    termHead(t("vs.sizes")),
    termRows((v.sizes || []).map(
      ([s, n]) => [t("vs.size." + s), n]), true),
    termHead(t("vs.countries")),
    termRows(v.countries || [], true),
    termHead(t("vs.refs")),
    termRows((v.refs || []).map(([r, n]) =>
      [r.replace(/^(www|l|m)\./, "")
        || t("vs.direct"), n]), true));
  show(...head, term);
}
