// nx-gir web: the page /visits-firebase, the
// second visit counter's numbers, for the admin
// only: stats/<day> in Firestore (stat() in
// js/core.js; firestore.rules lets only the admin
// read them), the last VF_DAYS days, read when the
// page opens; beside them GoatCounter's views a
// day (data/visits.json), to see how many each
// misses. Below them the reader's settings,
// views/<day>-<map> (viewStat() in js/part.js),
// the maps VIEW_MAPS. Countries from the time zone
// (zones.tsv, scripts/make-zones.py). Loaded when
// it opens (need("visitsfb")); it loads
// js/account.js and js/visits.js.
"use strict";

const VF_DAYS = 30;
const VF_TOP = 15;
const VF_MAPS = ["p", "e", "v", "c", "r", "s"];
// the cards folded or not, kept in this browser
// ("1" open, "0" folded): the days of both
// counters, the reader's settings
const VF_OPEN = "nxgir-vf-both";
const VF_SET = "nxgir-vf-settings";

// a card that folds: its heading (head, the kids
// of a summary) shows, the rest on a tap of it or
// its chevron; kept as left under key, else open
// or not as open says
function vfFold(key, open, head, ...kids) {
  const fold = h("details", { class: "vs-sec vs-fold" },
    h("summary", { class: "term-head" }, ...head,
      icon(ICONS.down, "chev")),
    ...kids);
  let kept = null;
  try {
    kept = localStorage.getItem(key);
  } catch (e) {}
  fold.open = kept === null ? open : kept === "1";
  fold.addEventListener("toggle", () => {
    try {
      localStorage.setItem(key, fold.open ? "1" : "0");
    } catch (e) {}
  });
  return fold;
}

// the last n days, as stat() names them, oldest
// first
function vfDays(n, now) {
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    out.push(statDay(now - i * 86400000));
  }
  return out;
}

// a document of stats/ (or views/, maps ["n"])
// as Firestore's REST API gives it:
// {p: {"/en/library": 3}, ...}, the names as they
// were (statKey() undone)
function vfRead(doc, maps = VF_MAPS) {
  const f = (doc && doc.fields) || {};
  const out = {};
  for (const m of maps) {
    out[m] = {};
    const x = f[m] && f[m].mapValue
      && f[m].mapValue.fields;
    for (const [k, v] of Object.entries(x || {})) {
      let name = k;
      try {
        name = decodeURIComponent(k);
      } catch (e) {}
      out[m][name] = (out[m][name] || 0)
        + (Number(v.integerValue) || 0);
    }
  }
  return out;
}

// the days added up: {p: {...}, ...}
function vfSum(days, maps = VF_MAPS) {
  const out = {};
  for (const m of maps) out[m] = {};
  for (const d of days) {
    for (const m of maps) {
      for (const [k, n] of Object.entries(d[m])) {
        out[m][k] = (out[m][k] || 0) + n;
      }
    }
  }
  return out;
}

function vfTotal(map) {
  return Object.values(map).reduce((s, n) => s + n,
    0);
}

// [[name, n]], the most first
function vfTop(map, n) {
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1] || (a[0] < b[0]
      ? -1 : 1))
    .slice(0, n);
}

// the reading events added up over the books:
// {"%": {25: n, ...}, min: {1: n, ...}}, and in
// books the same by book: {"%": {25: {book: n}}}
function vfFar(events) {
  const out = { "%": {}, min: {},
    books: { "%": {}, min: {} } };
  for (const [k, n] of Object.entries(events)) {
    const m = k.match(/\/(\d+)(%|min)$/);
    if (!m) continue;
    out[m[2]][m[1]] = (out[m[2]][m[1]] || 0) + n;
    const book = k.slice(0, m.index)
      .replace(/^\/read\//, "");
    const by = out.books[m[2]];
    by[m[1]] = by[m[1]] || {};
    by[m[1]][book] = (by[m[1]][book] || 0) + n;
  }
  return out;
}

// countries from time zones: {zone: n} and the
// text of zones.tsv to [[country code, n]], the
// most first ("" for a zone not known)
function vfCountries(zones, tsv) {
  const cc = new Map();
  for (const line of tsv.split("\n")) {
    const [z, c] = line.split("\t");
    if (z && c) cc.set(z, c);
  }
  const out = {};
  for (const [z, n] of Object.entries(zones)) {
    const c = cc.get(z) || "";
    out[c] = (out[c] || 0) + n;
  }
  return vfTop(out, Infinity);
}

function vfCountryName(code) {
  if (!code) return t("vs.size.unknown");
  try {
    const names = new Intl.DisplayNames([LANG],
      { type: "region" });
    return names.of(code) || code;
  } catch (e) {
    return code;
  }
}

async function vfZones() {
  try {
    const r = await fetch("zones.tsv"
      + (BUILD ? "?b=" + BUILD : ""));
    return r.ok ? await r.text() : "";
  } catch (e) {
    return "";
  }
}

// the days, from Firestore: [{day, p, e, ...,
// view: {s, th, ...}}]
async function vfLoad(days) {
  await need("account");
  const docs = days.flatMap((d) => [
    "stats/" + d,
    ...VIEW_MAPS.map((m) => "views/" + d + "-" + m)]);
  const by = new Map();
  // a few hundred: in batches
  for (let i = 0; i < docs.length; i += 100) {
    const got = await call("POST", ":batchGet", {
      documents: docs.slice(i, i + 100)
        .map((x) => DOCS + x) });
    for (const x of got) {
      if (x.found) {
        by.set(x.found.name.split("/").slice(-2)
          .join("/"), x.found);
      }
    }
  }
  const view = (d) => Object.fromEntries(
    VIEW_MAPS.map((m) => [m, vfRead(by.get(
      "views/" + d + "-" + m), ["n"]).n]));
  return days.map((d) => ({ day: d,
    ...vfRead(by.get("stats/" + d)),
    view: view(d) }));
}

// a value of a map of views/ as words
function vfViewLabel(m, v) {
  if (v === "on" || v === "off") {
    return t("vf." + v);
  }
  if (m === "s") return t("vs.size." + v);
  if (m === "th") return t("theme." + v);
  if (m === "pa") return t("paper." + v);
  if (m === "sd") return t("vf.sd." + v);
  if (m === "la") return LANG_FULL[v] || v;
  if (m === "fo") return FONT_NAMES[v] || v;
  if (m === "ui" || m === "di") return v + "%";
  return v;
}

// the reader's settings: a card, each setting its
// values in shares of the browsers counted (one a
// day each)
async function vfViews(days) {
  await need("visits");
  const all = vfSum(days.map((d) => d.view),
    VIEW_MAPS);
  const n = vfTotal(all.s);
  if (!n) return null;
  return vfFold(VF_SET, false,
    [h("h2", {}, t("vf.view")),
      h("span", {}, t("vf.viewn", n))],
    ...VIEW_MAPS.filter((m) => vfTotal(all[m]))
      .flatMap((m) => [
        h("h3", {}, t("vf.set." + m)),
        termRows(vfTop(all[m], Infinity).map(
          ([v, k]) => [vfViewLabel(m, v), k]),
        true)]));
}

async function vfCards(days, goat, tsv) {
  await need("visits");
  // as termRows() but each label (cut to fit on a
  // phone) a button: a tap shows more on a line
  // under it (rows of [label, n, more]), another
  // hides it
  const openRows = (rows) => {
    const max = Math.max(0, ...rows.map((r) => r[1]));
    return h("div", { class: "term-rows bars" },
      ...rows.flatMap(([label, n, more]) => {
        const full = h("div", { class: "term-full",
          hidden: "" }, more);
        const b = h("button", { type: "button",
          class: "term-label term-open",
          "aria-expanded": "false", title: label },
        label);
        b.addEventListener("click", () => {
          full.hidden = !full.hidden;
          b.setAttribute("aria-expanded",
            String(!full.hidden));
        });
        return [b, termBar(n, max),
          h("span", { class: "term-n" }, String(n)),
          full];
      }));
  };
  // a mark of how far ("5 min", "50%"): a tap
  // shows the books it was reached in, each path
  // whole on another tap
  const farRows = (far, kind, key) =>
    Object.entries(far[kind]).map(([x, n]) =>
      [t(key, x), n, openRows(vfTop(
        far.books[kind][x], Infinity).map(
        ([b, m]) => [b, m, b]))]);
  const all = vfSum(days);
  const views = days.map((d) => [d.day,
    vfTotal(d.p)]);
  const visits = vfTotal(all.v);
  const sec = (title, side, ...kids) => h("section",
    { class: "vs-sec" }, termHead(title, side),
    ...kids);
  const tile = (n, label) => h("div",
    { class: "vs-tile" },
    h("b", {}, String(n)), h("span", {}, label));
  const cards = [
    h("section", { class: "vs-sec vs-sum" },
      termHead(t("vf.sum", days.length)),
      h("div", { class: "vs-tiles" },
        tile(vfTotal(all.p), t("vs.views")),
        tile(visits, t("vf.visits")),
        tile(all.v.new || 0, t("vf.new")),
        tile(vfTotal(all.e), t("vs.events"))),
      h("p", { class: "term-spark",
        title: t("vs.day"), "aria-label": t("vs.day") },
      spark(views))),
  ];
  // the two counters, day by day, on the days both
  // counted
  const g = new Map((goat && goat.daily) || []);
  const both = views.filter(([d]) => g.has(d));
  if (both.length) {
    const fb = both.reduce((s, x) => s + x[1], 0);
    const gc = both.reduce((s, x) => s + g.get(x[0]),
      0);
    const max = Math.max(0, ...both.map((x) => x[1]));
    // folded at first
    const fold = vfFold(VF_OPEN, false,
      [h("h2", {}, t("vf.both")),
        fb ? h("span", {}, t("vf.share",
          Math.round(100 * gc / fb))) : null],
      h("div", { class: "term-rows bars" },
        ...both.slice().reverse().flatMap(([d, n]) => [
          h("span", {}, day(d)),
          termBar(n, max),
          h("span", { class: "term-n" },
            n + " / " + g.get(d))])));
    cards.push(fold);
  }
  const far = vfFar(all.e);
  cards.push(
    sec(t("vf.pages"), null,
      openRows(vfTop(all.p, VF_TOP).map(
        ([p, n]) => [p, n, p]))),
    sec(t("vs.far"), null,
      openRows(farRows(far, "min", "vs.min")),
      openRows(farRows(far, "%", "vs.pct"))),
    readTimeSec(readTimes(far.books.min)),
    sec(t("vs.countries"), t("vf.tz"),
      termRows(vfCountries(all.c, tsv).map(
        ([c, n]) => [vfCountryName(c), n]), false)),
    sec(t("vf.who"), null,
      termRows([[t("vf.isnew"), all.v.new || 0],
        [t("vf.isback"), all.v.back || 0]], false)),
    sec(t("vs.sizes"), null,
      termRows(vfTop(all.s, Infinity).map(
        ([s, n]) => [t("vs.size." + s), n]), false)),
    sec(t("vs.refs"), null,
      termRows([...vfTop(all.r, VF_TOP),
        [t("vs.direct"), Math.max(0,
          visits - vfTotal(all.r))]], false)));
  const set = await vfViews(days);
  if (set) cards.push(set);
  return cards;
}

async function visitsFbPage() {
  document.title = t("vf.h1") + " · " + NAME;
  const head = [
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home")),
      h("span", { class: "sep" }, "/"),
      h("a", { href: "/admin" }, t("ad.h1"))),
    h("h1", {}, t("vf.h1")),
  ];
  const note = (text) => h("p",
    { class: "empty" }, text);
  if (!ACCOUNTS) {
    show(...head, note(t("ad.site")));
    return;
  }
  show(...head, note(t("acc.wait")));
  let user = null;
  try {
    await need("account");
    await accountReady();
    user = acc.auth.currentUser;
  } catch (e) {
    show(...head, note(t("acc.nonet")));
    return;
  }
  if (!user || !ADMIN || user.uid !== ADMIN) {
    show(...head, note(t("ad.only")));
    return;
  }
  const names = vfDays(VF_DAYS, Date.now());
  let days;
  try {
    days = await vfLoad(names);
  } catch (e) {
    show(...head, note(t("ad.fail", e.message)));
    return;
  }
  const [goat, tsv] = await Promise.all([
    api("visits").catch(() => null), vfZones()]);
  const any = days.some((d) => vfTotal(d.p)
    || vfTotal(d.e));
  show(...head, any
    ? h("div", { class: "term" },
      ...await vfCards(days, goat, tsv))
    : note(t("vf.none")));
}
