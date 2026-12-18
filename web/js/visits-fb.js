// nx-gir web: the page /visits-firebase, the
// second visit counter's numbers, for the admin
// only: stats/<day> in Firestore (stat() in
// js/core.js; firestore.rules lets only the admin
// read them), the last VF_DAYS days, read when the
// page opens; beside them GoatCounter's views a
// day (data/visits.json), to see how many each
// misses. Below them the reader's settings,
// reader_settings/<day> (viewStat() in
// js/part.js), the maps VIEW_MAPS. Countries
// from the time zone (zones.tsv,
// scripts/make-zones.py). Loaded when
// it opens (need("visitsfb")); it loads
// js/account.js and js/visits.js.
"use strict";

const VF_DAYS = 30;
const VF_TOP = 15;
const VF_MAPS = ["p", "e", "v", "c", "r", "s",
  "b"];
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

// a document of stats/ (or reader_settings/,
// maps ["n"])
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
    const c = cc.get(z) || (vfUtc(z) ? "UTC" : "");
    out[c] = (out[c] || 0) + n;
  }
  return vfTop(out, Infinity);
}

// a zone of no country: UTC, GMT, Etc/...
function vfUtc(z) {
  return /^(Etc\/|UTC$|GMT$|UCT$|Universal$|Zulu$)/
    .test(z);
}

function vfCountryName(code) {
  if (!code) return t("vs.size.unknown");
  if (code === "UTC") return t("vf.utc");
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
// t (the minutes read: readStat()), a (the
// minutes heard read aloud), view: {s,
// th, ...}}]
// Each document asked for is a read (Firestore's
// limits), found or not: so the days before
// yesterday, which no longer change, are kept in
// this browser (VF_KEPT: {day: {name: fields}}),
// and only yesterday and today, or a day not yet
// kept, are read.
const VF_KEPT = "nxgir-vf-kept";
// Till VF_OLD_LAST the settings were kept in
// views/<day>-<map>, a document a setting a day:
// read for those days too and added. Once that
// day is VF_DAYS days back, drop it and views/
// (and its rules).
const VF_OLD_LAST = "2026-12-31";
async function vfLoad(days) {
  await need("account");
  const old = (d) => d > VF_OLD_LAST ? []
    : VIEW_MAPS.map((m) => "views/" + d + "-" + m);
  const names = (d) => ["stats/" + d,
    VIEW_COLL + "/" + d, ...old(d)];
  const done = statDay(Date.now() - 86400000);
  let kept = {};
  try {
    kept = JSON.parse(
      localStorage.getItem(VF_KEPT) || "{}") || {};
  } catch (e) {}
  const by = new Map();
  const docs = [];
  for (const d of days) {
    if (d < done && kept[d]) {
      for (const [n, f] of Object.entries(kept[d])) {
        by.set(n, { fields: f });
      }
    } else {
      docs.push(...names(d));
    }
  }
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
  const keep = {};
  for (const d of days) {
    if (d >= done) continue;
    keep[d] = {};
    for (const n of names(d)) {
      if (by.has(n)) keep[d][n] = by.get(n).fields;
    }
  }
  try {
    localStorage.setItem(VF_KEPT,
      JSON.stringify(keep));
  } catch (e) {}
  const view = (d) => {
    const out = Object.fromEntries(
      VIEW_MAPS.map((m) => [m, vfRead(by.get(
        "views/" + d + "-" + m), ["n"]).n]));
    const n = vfRead(by.get(VIEW_COLL + "/" + d),
      ["n"]).n;
    for (const [key, c] of Object.entries(n)) {
      const i = key.indexOf("_");
      const m = key.slice(0, i);
      if (!out[m]) continue;
      const v = key.slice(i + 1);
      out[m][v] = (out[m][v] || 0) + c;
    }
    return out;
  };
  return days.map((d) => ({ day: d,
    ...vfRead(by.get("stats/" + d)),
    ...vfRead(by.get("stats/" + d), ["t", "a"]),
    view: view(d) }));
}

// a value of a map of the settings as words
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

// the reader's settings as the reader starts
// with them (reader.js): marked on the card
const VF_DEFAULT = {
  sz: String(SIZES[SIZE]),
  ui: String(UI_SIZES[UI_SIZE]),
  ln: String(LINES[0]), di: "100",
  fo: FONTS[0], pa: PAPERS[0],
  ce: "off", pl: "on", se: "off", fu: "off",
  st: "off", pg: "on", hb: "off",
};
// the settings with an order, in their order
// (the dim slider in viewFields()'s steps)
const VF_ORDER = {
  sz: SIZES.map(String), ui: UI_SIZES.map(String),
  ln: LINES.map(String), di: ["40", "60", "80", "100"],
};
// the card's three parts: who reads, the text,
// the switches
const VF_WHO = ["s", "th", "la", "sd"];
const VF_TEXT = ["sz", "ui", "ln", "di", "fo", "pa"];
const VF_SWITCH = ["pl", "pg", "se", "ce", "fu", "st",
  "hb"];

// a map's values as [[value, n]]: in their order
// (VF_ORDER; others after them), else the most
// first
function vfOrdered(m, map) {
  const order = VF_ORDER[m];
  if (!order) return vfTop(map, Infinity);
  const rest = Object.keys(map)
    .filter((v) => !order.includes(v));
  return [...order, ...rest]
    .map((v) => [v, map[v] || 0]);
}

// the share of a map not at its default: "48%"
function vfChanged(m, map) {
  const all = vfTotal(map);
  return share(all - (map[VF_DEFAULT[m]] || 0), all);
}

// a setting with an order: a column a value, in
// that order, the default marked (▾); its count
// and share in its title
function vfCols(m, map) {
  const vals = vfOrdered(m, map);
  const all = vfTotal(map);
  const max = Math.max(0, ...vals.map((x) => x[1]));
  const def = (v) => v === VF_DEFAULT[m]
    ? " is-def" : "";
  return h("div", { class: "vf-cols-box" },
    h("div", { class: "vf-cols" },
      ...vals.map(([v, n]) => {
        const label = vfViewLabel(m, v) + ": " + n
          + " · " + share(n, all);
        const c = h("span", { class: "vf-col"
          + def(v), role: "img", title: label,
        "aria-label": label });
        c.style.setProperty("--h", max ? n / max : 0);
        return c;
      })),
    h("div", { class: "vf-ticks", "aria-hidden": "true" },
      ...vals.map(([v]) => h("span",
        { class: def(v).trim() || null },
      vfViewLabel(m, v)))));
}

// a setting without an order: rows, the most
// first, the default named
function vfRows(m, map) {
  const rows = termRows(vfTop(map, Infinity).map(
    ([v, n]) => [vfViewLabel(m, v), n]), true);
  const labels = rows.querySelectorAll(".term-label");
  vfTop(map, Infinity).forEach(([v, n], i) => {
    labels[i].title += ": " + n;
    if (v === VF_DEFAULT[m]) {
      labels[i].append(h("small", { class: "vf-def" },
        " · " + t("vf.default")));
    }
  });
  return rows;
}

// the switches: a row each, the share on, the
// default named; a share most readers moved away
// from the default in the accent
function vfSwitches(all) {
  return h("div", { class: "term-rows bars vf-sw" },
    ...VF_SWITCH.filter((m) => vfTotal(all[m]))
      .flatMap((m) => {
        const n = vfTotal(all[m]);
        const on = all[m].on || 0;
        const def = VF_DEFAULT[m];
        const odd = (on * 2 > n) !== (def === "on");
        const bar = termBar(on, n);
        bar.title = t("vf.set." + m) + ": "
          + t("vf.on") + " " + on + " / " + n;
        return [
          h("span", { class: "term-label" },
            t("vf.set." + m), " ",
            h("small", { class: "vf-def" },
              t("vf.defsw", t("vf." + def)))),
          bar,
          h("span", { class: "term-n"
            + (odd ? " vf-odd" : "") },
          share(on, n))];
      }));
}

// the reader's settings: a card, in the shares of
// the browsers counted (one a day each): four
// answers first, then who reads, the text, the
// switches
async function vfViews(days) {
  await need("visits");
  const all = vfSum(days.map((d) => d.view),
    VIEW_MAPS);
  const n = vfTotal(all.s);
  if (!n) return null;
  const tile = (m, x, label) => vfTotal(all[m])
    ? h("div", { class: "vs-tile" },
      h("b", {}, x), h("span", {}, t(label)))
    : null;
  const th = all.th;
  const tiles = h("div", { class: "vs-tiles vf-tiles" },
    tile("s", share(all.s.phone || 0, n), "vf.tphone"),
    tile("th", share((th.dark || 0) + (th.black || 0),
      vfTotal(th)), "vf.tdark"),
    tile("sz", vfChanged("sz", all.sz), "vf.tsize"),
    tile("fo", vfChanged("fo", all.fo), "vf.tfont"));
  const part = (title, maps) => {
    const kids = maps.filter((m) => vfTotal(all[m]))
      .flatMap((m) => [
        h("h3", {}, t("vf.set." + m),
          m === "sd" ? h("small", {},
            " · " + t("vf.sdonly")) : null,
          VF_ORDER[m] ? h("small", { class: "vf-mark" },
            "▾ " + t("vf.default")) : null),
        VF_ORDER[m] ? vfCols(m, all[m])
          : vfRows(m, all[m])]);
    return kids.length ? [h("h4", { class: "vf-part" },
      t(title)), ...kids] : [];
  };
  const sw = VF_SWITCH.some((m) => vfTotal(all[m]));
  return vfFold(VF_SET, false,
    [h("h2", {}, t("vf.view")),
      h("span", {}, t("vf.viewn", n))],
    tiles,
    ...part("vf.pwho", VF_WHO),
    ...part("vf.ptext", VF_TEXT),
    ...(sw ? [h("h4", { class: "vf-part" },
      t("vf.psw")), vfSwitches(all)] : []));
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
    await vfBooksSec(days),
    await vfBooksSec(days, "a"),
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
          visits - vfTotal(all.r))]], false)),
    sec(t("vf.bots"), null,
      termRows(vfTop(all.b, Infinity).map(
        ([b, n]) => [t("vf.bot." + b), n]), false)));
  const set = await vfViews(days);
  if (set) cards.push(set);
  return cards;
}

// the card of the books read longest, each a
// link to its book; null if none was read. The
// minutes sent (t) on the days that have them;
// on the days before them, the time at least from
// the marks (bookTimes()), as then marked
// m "a": the books listened to longest (read
// aloud), the minutes heard, in all beside it
async function vfBooksSec(days, m = "t") {
  await need("visits");
  const timed = days.filter((d) => d[m]
    && vfTotal(d[m]));
  // the time heard has no marks of time
  const old = m === "t"
    ? days.filter((d) => !timed.includes(d)) : [];
  const byMark = vfFar(vfSum(old, ["e"]).e).books.min;
  const exact = vfSum(timed, [m])[m];
  const lib = await api("library").catch(() => null);
  const books = new Map();
  for (const b of lib ? libraryBooks(lib) : []) {
    books.set(b.id, b);
  }
  const of = (p) => {
    const b = lib && bookOfPart(lib, p);
    return b ? b.id : null;
  };
  const rows = bookTimes(byMark, of, exact)
    .slice(0, VF_TOP);
  if (!rows.length) return null;
  const hm = (m) => t("vs.hm", Math.floor(m / 60),
    Math.round(m % 60));
  // heard: the time in all beside the title
  const side = m === "a"
    ? t("vf.heardall", hm(vfTotal(exact)))
    : Object.keys(byMark).length ? t("vs.least")
      : null;
  return h("section", { class: "vs-sec" },
    termHead(t(m === "a" ? "vf.heard"
      : "vf.books"), side),
    h("ol", { class: "vs-top" },
      ...rows.map(([id, m]) => {
        const b = books.get(id);
        const name = b
          ? [h("span", { class: "vs-book" }, b.name),
            h("span", { class: "vs-author" },
              " · " + b.author)]
          : [h("span", { class: "vs-book" }, id)];
        return h("li", {},
          b ? h("a", { href: libraryHref(b),
            lang: "hy" }, ...name)
            : h("span", { class: "vs-path" },
              ...name),
          h("span", { class: "term-n" }, hm(m)));
      })));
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
