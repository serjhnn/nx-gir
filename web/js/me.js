// nx-gir web: the reader's own reading, /me: how
// long they read, which books, which days and
// hours (notes/dev/web.md). From the log of
// logRead() in js/core.js, joined over the
// reader's devices by the account; loaded when the
// page opens.
"use strict";

// the spans of the switch; the one picked is kept
// in the browser (ME_SPAN)
const ME_SPANS = ["day", "week", "month", "year",
  "all"];
const ME_SPAN = "nxgir-me-span";
const DAY_MS = 86400000;

// every count of the log: {at: Date of its hour,
// part, sec}; the devices added up
function meCells() {
  SY.used = true;
  const out = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith(LOG_PRE)) continue;
      const [y, m] = k.slice(LOG_PRE.length)
        .split("-").map(Number);
      const all = JSON.parse(localStorage.getItem(k));
      if (!y || !m || !all) continue;
      for (const days of Object.values(all)) {
        for (const [d, hours] of Object.entries(days)) {
          for (const [hr, parts]
            of Object.entries(hours)) {
            const at = new Date(y, m - 1, +d, +hr);
            for (const [part, sec]
              of Object.entries(parts)) {
              if (sec > 0) out.push({ at, part, sec });
            }
          }
        }
      }
    }
  } catch (e) {}
  return out;
}

// the reader's day: midnight of a Date
function dayOf(d) {
  return new Date(d.getFullYear(), d.getMonth(),
    d.getDate());
}

// Monday 0 ... Sunday 6
function weekday(d) {
  return (d.getDay() + 6) % 7;
}

function mondayOf(d) {
  const x = dayOf(d);
  x.setDate(x.getDate() - weekday(x));
  return x;
}

// the span picked, `back` spans before this one:
// {from, to} (to not in it), the bars of its
// chart (n, which(at), label(i)), its name, and
// the span before it to compare
function meSpan(span, back, first, now = new Date()) {
  const today = dayOf(now);
  const mon = (i) => t("me.mon", i);
  const dm = (d) => t("me.day", d.getDate(),
    d.getMonth());
  if (span === "day") {
    const from = new Date(today);
    from.setDate(from.getDate() - back);
    const to = new Date(from);
    to.setDate(to.getDate() + 1);
    return { from, to, n: 24,
      which: (at) => at.getHours(),
      label: (i) => i % 6 ? "" : String(i)
        .padStart(2, "0"),
      tip: (i) => String(i).padStart(2, "0") + ":00",
      name: back === 0 ? t("me.today")
        : back === 1 ? t("me.yesterday")
          : dm(from) };
  }
  if (span === "week") {
    const from = mondayOf(today);
    from.setDate(from.getDate() - 7 * back);
    const to = new Date(from);
    to.setDate(to.getDate() + 7);
    const last = new Date(to - DAY_MS);
    return { from, to, n: 7, which: weekday,
      label: (i) => t("me.wd", i),
      tip: (i) => {
        const d = new Date(from);
        d.setDate(d.getDate() + i);
        return dm(d);
      },
      name: back === 0 ? t("me.thisweek")
        : dm(from) + " – " + dm(last) };
  }
  if (span === "month") {
    const from = new Date(today.getFullYear(),
      today.getMonth() - back, 1);
    const to = new Date(from.getFullYear(),
      from.getMonth() + 1, 1);
    const n = Math.round((to - from) / DAY_MS);
    return { from, to, n,
      which: (at) => at.getDate() - 1,
      label: (i) => i % 7 ? "" : String(i + 1),
      tip: (i) => t("me.day", i + 1, from.getMonth()),
      name: t("me.month", from.getMonth())
        + " " + from.getFullYear() };
  }
  if (span === "year") {
    const from = new Date(today.getFullYear() - back,
      0, 1);
    const to = new Date(from.getFullYear() + 1, 0, 1);
    // its weeks, from the Monday of January 1
    const w0 = mondayOf(from);
    const n = Math.ceil((to - w0) / DAY_MS / 7);
    const wk = (i) => {
      const d = new Date(w0);
      d.setDate(d.getDate() + 7 * i);
      return d;
    };
    return { from, to, n,
      tip: (i) => dm(wk(i)),
      which: (at) => Math.floor(
        (dayOf(at) - w0) / DAY_MS / 7),
      // the week a quarter begins in: its month
      label: (i) => {
        const d = wk(i);
        d.setDate(d.getDate() + 6);
        const m = d.getMonth();
        return d.getDate() <= 7 && m % 3 === 0
          && d < to ? mon(m) : "";
      },
      name: String(from.getFullYear()) };
  }
  // all: by months, from the first
  const from = new Date(first.getFullYear(),
    first.getMonth(), 1);
  const to = new Date(today.getFullYear(),
    today.getMonth() + 1, 1);
  const months = (d) => d.getFullYear() * 12
    + d.getMonth();
  const n = months(to) - months(from);
  const every = Math.ceil(n / 6);
  return { from, to, n,
    tip: (i) => {
      const d = new Date(from.getFullYear(),
        from.getMonth() + i, 1);
      return t("me.month", d.getMonth()) + " "
        + d.getFullYear();
    },
    which: (at) => months(at) - months(from),
    label: (i) => i % every ? "" : mon(
      (from.getMonth() + i) % 12),
    name: t("me.since", t("me.month",
      from.getMonth()), from.getFullYear()) };
}

// the span before, to compare with (none for
// all); for the span now, only as far into it as
// this one is now (Monday morning with Monday
// morning)
function spanBefore(span, back, first, now) {
  if (span === "all") return null;
  const p = meSpan(span, back, first, now);
  const was = meSpan(span, back + 1, first, now);
  if (back === 0) {
    const to = new Date(+was.from + (now - p.from));
    if (to < was.to) was.to = to;
  }
  return was;
}

// seconds to "2 h 5 min"
function meTime(sec) {
  const m = Math.round(sec / 60);
  return t("vs.hm", Math.floor(m / 60), m % 60);
}

// the days in a row with reading, up to today (or
// yesterday, if not yet today)
function meStreak(days, now = new Date()) {
  const d = dayOf(now);
  if (!days.has(+d)) d.setDate(d.getDate() - 1);
  let n = 0;
  while (days.has(+d)) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

// how much of each book was read: its parts'
// places (nxgir-read:, savePos() in js/part.js),
// the parts not opened none
function meProgress(lib) {
  const got = new Map();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith("nxgir-read:")) continue;
      const b = bookOfPart(lib,
        k.slice("nxgir-read:".length));
      const r = readAt(k.slice("nxgir-read:".length));
      if (!b || !r || !(r.pct >= 0)) continue;
      got.set(b, (got.get(b) || 0) + r.pct);
    }
  } catch (e) {}
  for (const [b, sum] of got) {
    got.set(b, Math.min(100,
      Math.round(sum / Math.max(1, b.parts))));
  }
  return got;
}

// -- the charts: SVG, drawn at the page's width --
const SVG_NS = "http://www.w3.org/2000/svg";

function sv(tag, attrs, ...kids) {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    el.setAttribute(k, v);
  }
  el.append(...kids);
  return el;
}

// bars of vals (seconds), a label under some;
// the largest marked, and a line at the average
// of those with reading (avg)
function meBars(vals, label, o = {}) {
  const W = o.w || 340;
  const H = o.h || 110;
  const n = vals.length;
  const max = Math.max(...vals);
  const bw = W / n;
  const top = max || 1;
  const g = sv("svg", { viewBox: `0 0 ${W} ${H + 18}`,
    class: "me-chart", role: "img",
    "aria-label": o.title || "" });
  for (const f of [0, 0.5, 1]) {
    const y = H - (H - 6) * f;
    g.append(sv("line", { x1: 0, x2: W, y1: y, y2: y,
      class: "me-grid" }));
  }
  vals.forEach((v, i) => {
    const bh = v ? Math.max(2, (H - 6) * v / top) : 0;
    const gap = Math.min(bw * 0.2, 4);
    const r = sv("rect", { x: i * bw + gap / 2,
      y: H - bh, width: Math.max(1, bw - gap),
      height: bh, rx: Math.min(3, bw / 4),
      class: "me-bar" + (v && v === max ? " hi"
        : "") },
    sv("title", {}, (o.tip ? o.tip(i) + ": " : "")
      + meTime(v)));
    g.append(r);
    const l = label(i);
    if (l) {
      g.append(sv("text", { x: i * bw + bw / 2,
        y: H + 14, class: "me-lab" }, l));
    }
  });
  const on = vals.filter((v) => v > 0);
  if (o.avg && on.length > 1) {
    const a = on.reduce((x, y) => x + y) / on.length;
    const y = H - (H - 6) * a / top;
    g.append(sv("line", { x1: 0, x2: W, y1: y, y2: y,
      class: "me-avg" }));
  }
  return g;
}

// the days of the week by the hours: a cell each,
// darker the more read
function meHeat(grid, o = {}) {
  const W = o.w || 340;
  const left = 30;
  const cw = (W - left) / 24;
  const ch = Math.min(18, cw + 4);
  const max = Math.max(1, ...grid.flat());
  const g = sv("svg", { viewBox: `0 0 ${W} ${7 * ch
    + 18}`, class: "me-chart", role: "img",
  "aria-label": t("me.heat") });
  grid.forEach((row, d) => {
    g.append(sv("text", { x: 0, y: d * ch + ch * 0.7,
      class: "me-lab start" }, t("me.wd", d)));
    row.forEach((v, hr) => g.append(sv("rect", {
      x: left + hr * cw + 1, y: d * ch + 1,
      width: cw - 2, height: ch - 2, rx: 2,
      class: v ? "me-cell" : "me-cell none",
      "fill-opacity": v ? (0.18 + 0.82 * v / max)
        .toFixed(2) : 1 },
    sv("title", {}, t("me.wd", d) + " "
      + String(hr).padStart(2, "0") + ":00 · "
      + meTime(v)))));
  });
  for (const hr of [0, 6, 12, 18]) {
    g.append(sv("text", { x: left + hr * cw + cw / 2,
      y: 7 * ch + 14, class: "me-lab" },
    String(hr).padStart(2, "0")));
  }
  return g;
}

// -- the page --

async function mePage() {
  document.title = t("me.h") + " · " + NAME;
  const head = [
    h("p", { class: "crumbs" },
      h("a", { href: "/" }, t("home"))),
    h("h1", {}, t("me.h")),
  ];
  // signed out on the site: a card to sign in
  if (ACCOUNTS && !signedIn()) {
    const box = h("div", { class: "acc-box" });
    show(...head, h("div", { class: "term me" },
      h("section", { class: "vs-sec" },
        h("p", {}, t("me.signin")), box)));
    SY.used = true;
    need("account").then(() => accountPart(box),
      () => {});
    return;
  }
  const lib = await api("library").catch(() => null);
  const cells = meCells();
  const s = syncState();
  const sub = h("p", { class: "sub" },
    ACCOUNTS ? (s && s.name ? s.name + " · " : "")
      + t("me.synced") : t("me.local"));
  if (!cells.length) {
    show(...head, sub, h("p", { class: "empty" },
      t("me.none"), " ", h("a",
        { href: "/library" }, t("nav.library"))));
    return;
  }
  const bookOf = new Map();
  const book = (part) => {
    if (!bookOf.has(part)) {
      bookOf.set(part, lib && bookOfPart(lib, part));
    }
    return bookOf.get(part);
  };
  const first = cells.reduce((a, c) => c.at < a
    ? c.at : a, cells[0].at);
  const days = new Set(cells.map((c) => +dayOf(c.at)));
  const progress = lib ? meProgress(lib) : new Map();
  let span = "week";
  try {
    const v = localStorage.getItem(ME_SPAN);
    if (ME_SPANS.includes(v)) span = v;
  } catch (e) {}
  let back = 0;
  const body = h("div", { class: "term me" });
  const draw = () => {
    const now = new Date();
    const p = meSpan(span, back, first, now);
    const was = spanBefore(span, back, first, now);
    const inSpan = (c, x) => c.at >= x.from
      && c.at < x.to;
    const here = cells.filter((c) => inSpan(c, p));
    const sum = (list) => list.reduce(
      (a, c) => a + c.sec, 0);
    const total = sum(here);
    const W = Math.max(300, Math.min(640,
      (body.clientWidth || 360) - 34));
    // the switch, and the span's name between ‹ ›
    const seg = h("div", { class: "seg me-seg",
      role: "group", "aria-label": t("me.span") },
    ...ME_SPANS.map((k) => btn(t("me." + k), () => {
      span = k;
      back = 0;
      try {
        localStorage.setItem(ME_SPAN, k);
      } catch (e) {}
      draw();
    }, { "aria-pressed": String(k === span) })));
    const older = was && was.to > dayOf(first);
    const nav = h("div", { class: "me-nav" },
      btn(icon(ICONS.prev), () => {
        back++;
        draw();
      }, { "aria-label": t("me.older"),
        title: t("me.older"),
        disabled: older ? null : "" }),
      h("b", {}, p.name),
      btn(icon(ICONS.next), () => {
        back--;
        draw();
      }, { "aria-label": t("me.newer"),
        title: t("me.newer"),
        disabled: back > 0 ? null : "" }));
    // the numbers
    const daysIn = new Set(here.map(
      (c) => +dayOf(c.at)));
    const booksIn = new Map();
    for (const c of here) {
      const b = book(c.part) || c.part;
      booksIn.set(b, (booksIn.get(b) || 0) + c.sec);
    }
    const tile = (big, small, cls) => h("div",
      { class: "me-tile" + (cls ? " " + cls : "") },
      h("b", {}, big), h("span", {}, small));
    let diff = null;
    const before = was ? sum(cells.filter(
      (c) => inSpan(c, was))) : 0;
    if (before) {
      const d = Math.round((total - before) / 60);
      diff = d === 0 ? t("me.same")
        : d > 0 ? t("me.more", meTime(d * 60))
          : t("me.less", meTime(-d * 60));
    }
    const tiles = h("div", { class: "me-tiles" },
      tile(meTime(total), diff || t("me.read")),
      tile(String(daysIn.size), t("me.days",
        daysIn.size)),
      tile(String(meStreak(days, now)),
        t("me.streak", meStreak(days, now))),
      tile(String(booksIn.size), t("me.books",
        booksIn.size)));
    const card = (title, side, ...kids) => h("section",
      { class: "vs-sec" }, h("div",
        { class: "term-head" }, h("h2", {}, title),
        side ? h("span", {}, side) : null), ...kids);
    const by = (n, which, list = here) => {
      const out = new Array(n).fill(0);
      for (const c of list) {
        const i = which(c.at);
        if (i >= 0 && i < n) out[i] += c.sec;
      }
      return out;
    };
    const parts = [seg, nav, tiles];
    if (!total) {
      parts.push(h("p", { class: "empty" },
        t("me.nothing")));
    }
    // weeks: for a day, week or month, the twelve
    // weeks up to its end
    let weeksCard = null;
    if (["day", "week", "month"].includes(span)) {
      const end = mondayOf(new Date(p.to - 1));
      const w0 = new Date(end);
      w0.setDate(w0.getDate() - 7 * 11);
      const weeks = by(12, (at) => Math.floor(
        (dayOf(at) - w0) / DAY_MS / 7), cells);
      const wl = (i) => {
        if (i % 3) return "";
        const d = new Date(w0);
        d.setDate(d.getDate() + 7 * i);
        return t("me.day", d.getDate(), d.getMonth());
      };
      const wt = (i) => {
        const d = new Date(w0);
        d.setDate(d.getDate() + 7 * i);
        return t("me.day", d.getDate(), d.getMonth());
      };
      weeksCard = card(t("me.weeks"), t("me.last12"),
        meBars(weeks, wl, { w: W, h: 90,
          title: t("me.weeks"), tip: wt }));
    }
    if (!total && weeksCard) parts.push(weeksCard);
    if (total) {
      // the span's own chart
      const main = by(p.n, p.which);
      const on = main.filter((v) => v > 0).length;
      const title = { day: "me.byhour",
        week: "me.byday", month: "me.byday",
        year: "me.byweek", all: "me.bymonth" }[span];
      const avg = { week: "me.avg", month: "me.avg",
        year: "me.avgw", all: "me.avgm" }[span];
      parts.push(card(t(title), avg && on > 1
        ? t(avg, meTime(total / on)) : "",
      meBars(main, p.label, { w: W, avg: true,
        title: t(title), tip: p.tip })));
      // the books: covers, the time and how far
      const shelf = h("ul", { class: "cover-row me-row" });
      const sorted = [...booksIn].sort(
        (a, b) => b[1] - a[1]);
      for (const [b, sec] of sorted) {
        if (typeof b === "string") continue;
        const pct = progress.get(b);
        const bar = termBar(pct || 0, 100);
        shelf.append(h("li", {}, h("a",
          { href: libraryHref(b), title: b.title },
          bookCover(b),
          h("span", { class: "tile-name" }, b.name),
          h("span", { class: "me-time" }, meTime(sec)),
          pct >= 0 ? h("span", { class: "me-pct",
            title: t("me.pct", pct) }, bar,
          h("small", {}, pct + "%")) : null)));
      }
      if (shelf.children.length) {
        parts.push(card(t("me.bookh"), t("me.bytime"),
          shelf));
      }
      if (weeksCard) parts.push(weeksCard);
      // the hours of the day
      if (span !== "day") {
        const hours = by(24, (at) => at.getHours());
        const top = hours.indexOf(Math.max(...hours));
        const hl = (i) => i % 6 ? "" : String(i)
          .padStart(2, "0");
        parts.push(card(t("me.hours"), t("me.most",
          String(top).padStart(2, "0") + "–"
          + String(top + 1).padStart(2, "0")),
        meBars(hours, hl, { w: W, h: 90,
          title: t("me.hours"),
          tip: (i) => String(i).padStart(2, "0")
            + ":00" })));
      }
      // the days of the week, and by the hours
      if (["month", "year", "all"].includes(span)) {
        const grid = Array.from({ length: 7 },
          () => new Array(24).fill(0));
        for (const c of here) {
          grid[weekday(c.at)][c.at.getHours()] += c.sec;
        }
        const wd = grid.map((r) => r.reduce(
          (a, b) => a + b));
        const top = wd.indexOf(Math.max(...wd));
        parts.push(card(t("me.wdays"), t("me.mostday",
          top), meBars(wd, (i) => t("me.wd", i),
          { w: W, h: 80, title: t("me.wdays"),
            tip: (i) => t("me.wd", i) })));
        parts.push(card(t("me.heat"), "",
          meHeat(grid, { w: W })));
      }
    }
    body.replaceChildren(...parts);
  };
  show(...head, sub, body);
  draw();
  // drawn again at a new width (a phone turned)
  let wide = body.clientWidth;
  const resized = () => {
    if (!body.isConnected) {
      window.removeEventListener("resize", resized);
    } else if (Math.abs(body.clientWidth - wide) > 40) {
      wide = body.clientWidth;
      draw();
    }
  };
  window.addEventListener("resize", resized);
}
