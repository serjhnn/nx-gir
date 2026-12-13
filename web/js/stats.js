// nx-gir web: the Statistics page (/stats).
// Loaded when it opens (need("stats") in
// app.js, and for the Timeline's meter).
"use strict";

// -- statistics --

function secs(n) {
  return n < 120 ? Math.round(n) + " s"
    : (n / 60).toFixed(1) + " min";
}

// the limits explained (notes/limits.md)
const NOTES = "https://github.com/serjhnn/nx-gir/"
  + "blob/main/notes/limits.md";

// the levels of LIMITS in nxgir_limits.py, shown
// with a word, never by color alone

function amount(x, n) {
  return x.unit === "s" ? secs(n) : size(n);
}

// the filled part of a meter (the CSP forbids a
// style attribute: the width is set on the element)
function fillOf(pct) {
  const el = h("span");
  el.style.width = Math.max(pct, 0.8) + "%";
  return el;
}

function limitRow(x, closest) {
  const pct = Math.min(x.share, 100);
  const shown = x.share < 1 ? "<1%"
    : Math.round(x.share) + "%";
  const bar = h("span", { class: "meter",
      role: "meter", "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": String(Math.round(pct)),
      "aria-label": x.label },
    fillOf(pct));
  const notes = [x.by];
  if (x.where) notes.push(x.where);
  if (x.since) notes.push(t("st.measured") + day(x.since));
  return h("li", { class: "limit" +
      (x.key === closest ? " closest" : ""),
      "data-level": x.level },
    h("div", { class: "limit-head" },
      h("b", { lang: "en" }, x.label),
      h("span", { class: "pct" }, shown)),
    bar,
    h("div", { class: "limit-foot" },
      h("span", {}, amount(x, x.value) + t("st.of") +
        amount(x, x.limit)),
      h("span", { class: "level" },
        t("lv." + x.level))),
    h("p", { class: "limit-by", lang: "en" },
      notes.join(" · ")));
}

// the recorded measures, newest first, as a table
function historyTable(rows) {
  const cell = (v, f) => h("td", {},
    v === "" ? "–" : f(v));
  return h("div", { class: "table-wrap" },
    h("table", { class: "history" },
      h("thead", {}, h("tr", {},
        t("st.cols").map((x) => h("th", {}, x)))),
      h("tbody", {}, rows.map((r) => h("tr", {},
        h("td", {}, day(r.date, true)),
        h("td", {}, h("code", {}, r.commit)),
        cell(r.text, size), cell(r.site, size),
        cell(r.git, size), cell(r.build, secs),
        h("td", {}, r.grabar_words
          ? trShare(r) : "–"))))));
}

// a row's translated words, and their share
function trShare(r) {
  const pct = 100 * r.tr_words / r.grabar_words;
  return r.tr_words.toLocaleString("en") + " · " +
    (pct > 0 && pct < 1 ? "<1" : Math.round(pct)) +
    "%";
}

// the translation progress: one meter for all books
function translationBlock(tr) {
  const pct = tr.words ? 100 * tr.done_words / tr.words
    : 0;
  const shown = pct > 0 && pct < 1 ? "<1%"
    : Math.round(pct) + "%";
  const label = t("st.tr.all");
  return h("section", {},
    h("h2", { class: "tl-next" }, t("st.tr.title")),
    h("p", { class: "sub" }, t("st.tr.sub")),
    h("ul", { class: "limits" },
      h("li", { class: "limit",
        "data-level": "progress" },
        h("div", { class: "limit-head" },
          h("b", {}, label),
          h("span", { class: "pct" }, shown)),
        h("span", { class: "meter", role: "meter",
            "aria-valuemin": "0",
            "aria-valuemax": "100",
            "aria-valuenow": String(Math.round(pct)),
            "aria-label": label },
          fillOf(pct)),
        h("div", { class: "limit-foot" },
          h("span", {}, t("st.tr.parts", tr.done,
            tr.parts) + " · " + t("st.tr.words",
            tr.done_words.toLocaleString("en"),
            tr.words.toLocaleString("en")))))));
}

// what can be read aloud (notes/tts.md): the
// parts with a modern Armenian text, their words,
// the hours they take at 1x, the voice's download
function ttsBlock(x) {
  const stat = (n, label) => h("div", {},
    h("b", {}, n), h("span", {}, label));
  return h("section", {},
    h("h2", { class: "tl-next" }, t("st.tts.title")),
    h("p", { class: "sub" }, t("st.tts.sub")),
    h("div", { class: "stats" },
      stat(String(x.parts), t("st.tts.parts")),
      stat(x.words.toLocaleString("en"),
        t("st.tts.words")),
      stat(Math.round(x.minutes / 60)
        .toLocaleString("en"), t("st.tts.hours"))),
    x.voice ? h("p", { class: "sub" },
      t("st.tts.voice", size(x.voice))) : null);
}

async function statsPage() {
  const data = await api("stats");
  document.title = t("nav.stats") + " · " + NAME;
  const head = [
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home")),
      h("span", { class: "sep" }, "/"),
      h("a", { href: "/settings" },
        t("nav.settings"))),
    h("h1", {}, t("nav.stats")),
  ];
  if (data.error) {
    show(...head, h("p", { class: "empty" },
      t("st.none") + data.error + t("dot")));
    return;
  }
  const stat = (n, label) => h("div", {},
    h("b", {}, String(n)), h("span", {}, label));
  const f = data.folders || {};
  const near = data.limits.find((x) =>
    x.key === data.closest);
  // the folders of the library, as the top page
  // once listed them
  const top = await api("shelf?folder=")
    .catch(() => null);
  show(
    ...head,
    h("p", { class: "sub" },
      t("st.sub", day(data.date, true)),
      h("code", {}, data.commit), t("dot")),
    h("div", { class: "stats" },
      stat(data.books, t("st.files")),
      stat(size(data.text), t("st.text")),
      data.words ? stat(data.words.toLocaleString(
        "en"), t("st.words"))
        : stat(size(f.ashkharhabar || 0),
          t("st.tr"))),
    data.translation
      ? translationBlock(data.translation) : null,
    data.tts && data.tts.parts
      ? ttsBlock(data.tts) : null,
    near ? h("p", { class: "verdict",
        "data-level": near.level },
      t("st.closest"), h("b", { lang: "en" },
        near.label),
      t("st.at", Math.round(near.share))) : null,
    h("h2", { class: "tl-next" }, t("st.limits")),
    h("ul", { class: "limits" },
      data.limits.map((x) =>
        limitRow(x, data.closest))),
    data.history.length ? h("section", {},
      h("h2", { class: "tl-next" }, t("st.history")),
      historyTable(data.history)) : null,
    h("p", { class: "more-link" },
      t("st.what"),
      h("a", { href: NOTES }, "notes/limits.md")),
    top ? h("section", {},
      h("h2", { class: "tl-next" }, t("st.folders")),
      h("p", { class: "sub" }, plural(top.count,
        top.unit)),
      shelfList(top)) : null
  );
}
