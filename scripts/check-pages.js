#!/usr/bin/env node
// Opens every kind of page of the web reader in each
// language, on a phone and a wide screen, and fails
// on a console error, an uncaught error or an empty
// #main. A safety net for changes to the scripts
// (notes/app-js-split.md). Run by
// scripts/check-pages.py, which starts the server.
//
//   node scripts/check-pages.js URL [path...]
//
// Prints one line per problem and a total; exit 1
// on any problem.

const { chromium, devices } = require("playwright");

const BASE = (process.argv[2] ||
  "http://localhost:8765").replace(/\/$/, "");
const BOOK = "grabar/agathangelos/" +
  "1-patmutiun-hayots/01.txt";
const PAGES = process.argv.length > 3
  ? process.argv.slice(3)
  : ["", "library", "library/agathangelos",
    "b/grabar/agathangelos/1-patmutiun-hayots",
    "read/" + BOOK, "read/" + BOOK + "?line=40",
    "search?q=թագաւոր", "reference", "timeline",
    "blog", "blog/welcome", "comics",
    "map", "map/bjni", "map3d", "3d/glakavank",
    "features", "about", "privacy", "contribute",
    "news", "stats", "offline", "settings", "recent",
    "visits", "nocount", "admin", "notes", "chat"];
// opened from another page (goTo() in js/core.js): a
// script loaded when needed (need()) loads then
const MOVES = [["", "/search?q=թագաւոր"],
  ["read/" + BOOK, "/search?q=արքայ"],
  ["", "/map/bjni"], ["library", "/map3d"],
  ["blog", "/3d/glakavank"]];
// not loaded at start (need() loads them), but on
// the pages that start so
const LATER = {
  "js/search.js": ["search"],
  "js/map.js": ["map", "3d/"],
  "js/visits.js": ["visits"],
};
const LANGS = ["hy", "en", "ru"];
// the first part of a page's path that route() in
// app.js opens; any other goes to the home page
const ROUTES = ["", "read", "edit", "new", "search",
  "timeline", "blog", "comics", "3d", "map3d", "map",
  "features", "reference", "contribute", "about",
  "privacy", "news", "stats", "offline", "settings", "recent",
  "library", "b", "f", "nocount", "visits", "admin",
  "notes", "chat", "me"];
// clicked, not opened: [page, a link on it]; the
// page must change without a reload
const CLICKS = [["", "library"],
  ["library",
    "b/grabar/agathangelos/1-patmutiun-hayots"],
  ["about", "timeline"],
  ["blog/glakavank-3d", "3d/glakavank"],
  ["blog", "blog/welcome"], ["about", "contribute"],
  ["about", "privacy"]];
const SCREENS = {
  phone: { ...devices["Pixel 7"] },
  tablet: { ...devices["iPad Mini"] },
  wide: { viewport: { width: 1400, height: 900 } },
};
// the menu of a width (style.css): the tab bar under
// 60rem (phones and tablets), the side menu from it
const MENUS = [[360, ".tabbar"], [800, ".tabbar"],
  [959, ".tabbar"], [960, ".sidenav"],
  [1400, ".sidenav"]];

// at each width of MENUS, a page has its menu, and
// not the other one
async function menus(browser) {
  const bad = [];
  for (const [w, want] of MENUS) {
    const ctx = await browser.newContext(
      { viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    try {
      await page.goto(`${BASE}/hy/library`,
        { waitUntil: "load" });
      await page.waitForTimeout(500);
      for (const sel of [".tabbar", ".sidenav"]) {
        const on = await page.locator(sel)
          .isVisible();
        if (on !== (sel === want)) {
          bad.push(`${w}px: ${sel} `
            + (on ? "shown" : "not shown"));
        }
      }
    } catch (e) {
      bad.push(e.message.split("\n")[0]);
    }
    await ctx.close();
  }
  return bad;
}

// old links, shared before pages were paths: the
// page they open, the language first (core.js)
const OLD = [["#/library", "/library"],
  ["#/read/" + BOOK + "?line=40",
    "/read/" + BOOK + "?line=40"],
  ["library", "/library"], ["#/", "/"],
  ["blog/welcome/en", "/blog/welcome", "en"],
  ["map/bjni/ru", "/map/bjni", "ru"]];

async function old(ctx) {
  const bad = [];
  for (const [from, to, lang] of OLD) {
    const page = await ctx.newPage();
    try {
      await page.goto(`${BASE}/${from}`,
        { waitUntil: "load" });
      const at = await page.evaluate(() =>
        location.pathname + location.search
        + location.hash);
      const m = /^\/(hy|en|ru)(\/.*)$/.exec(at);
      if (!m || (lang && m[1] !== lang)
        || decodeURI(m[2]) !== to) {
        bad.push(`/${from} opened ${at}`);
      }
    } catch (e) {
      bad.push(e.message.split("\n")[0]);
    }
    await page.close();
  }
  return bad;
}

// the links of a page: a link to a page is a path
// with its language (setRoute() in js/core.js),
// opened by the click handler (data-r); "/" (the
// logo in index.html) is the home page in LANG
async function links(page) {
  const bad = [];
  const all = await page.$$eval("a[href]",
    (as) => as.map((a) => [a.getAttribute("href"),
      a.hasAttribute("data-r")]));
  for (const [href, r] of all) {
    if (href.includes("#/")) {
      bad.push("a link with #/: " + href);
    } else if (r) {
      if (href === "/") continue;
      const m = /^\/(hy|en|ru)(?:\/([^/?#]*))?/
        .exec(href);
      if (!m) bad.push("a page link: " + href);
      else if (!ROUTES.includes(m[2] || "")) {
        bad.push("a link to no page: " + href);
      }
    } else if (/^\/(?!\/)/.test(href)) {
      bad.push("a path, not opened: " + href);
    }
  }
  return bad;
}

// click the link to `to` on page `from`: the page
// shown is `to`, and was not loaded again
async function click(ctx, lang, from, to) {
  const page = await ctx.newPage();
  const bad = [];
  page.on("pageerror", (e) => bad.push(e.message));
  try {
    await page.goto(`${BASE}/${lang}/${from}`,
      { waitUntil: "load" });
    await page.waitForLoadState("networkidle",
      { timeout: 8000 }).catch(() => {});
    await page.evaluate(() => { window.KEPT = 1; });
    const sel = `#main a[data-r][href="/${lang}/${to}"]`;
    const a = page.locator(sel + ":visible").first();
    if (!(await a.count())) {
      throw new Error("no link to " + to);
    }
    await a.click();
    await page.waitForLoadState("networkidle",
      { timeout: 8000 }).catch(() => {});
    await page.waitForTimeout(300);
    const at = await page.evaluate(
      () => location.pathname);
    if (at !== `/${lang}/${to}`) bad.push("at " + at);
    if (!(await page.evaluate(() => window.KEPT))) {
      bad.push("loaded again");
    }
    const text = await page.$eval("#main",
      (m) => m.innerText.trim().length);
    if (!text) bad.push("#main is empty");
  } catch (e) {
    bad.push(e.message.split("\n")[0]);
  }
  await page.close();
  return bad;
}

async function check(ctx, url, move) {
  const page = await ctx.newPage();
  const bad = [];
  page.on("console", (m) => {
    if (m.type() === "error") bad.push(m.text());
  });
  page.on("pageerror", (e) => bad.push(e.message));
  try {
    await page.goto(url, { waitUntil: "load" });
    await page.waitForLoadState("networkidle",
      { timeout: 8000 }).catch(() => {});
    const loaded = () => page.$$eval("script[src]",
      (ss) => ss.map((s) => s.getAttribute("src")));
    const first = await loaded();
    const path = url.replace(/^.*?\/\w\w\//, "");
    const opens = (f, p) => LATER[f]
      .some((x) => p.replace(/^\//, "").startsWith(x));
    for (const f of Object.keys(LATER)) {
      if (first.some((s) => s.startsWith(f))
        && !opens(f, path)) {
        bad.push(`${f} loaded at start`);
      }
    }
    if (move) {
      await page.evaluate((to) => goTo(to), move);
      await page.waitForLoadState("networkidle",
        { timeout: 8000 }).catch(() => {});
      await page.waitForTimeout(300);
    }
    const text = await page.$eval("#main",
      (m) => m.innerText.trim().length);
    if (!text) bad.push("#main is empty");
    // route() caught an error: showError()
    const err = await page.$eval("#main", (m) => {
      const e = m.querySelector(":scope > p.error");
      return e ? e.innerText : "";
    });
    if (err) bad.push("error shown: " + err);
    bad.push(...await links(page));
    if (move) {
      const now = await loaded();
      for (const f of Object.keys(LATER)) {
        if (opens(f, move)
          && !now.some((x) => x.startsWith(f))) {
          bad.push(`${f} not loaded`);
        }
      }
    }
  } catch (e) {
    bad.push(e.message.split("\n")[0]);
  }
  await page.close();
  return bad;
}

(async () => {
  const browser = await chromium.launch();
  let problems = 0;
  let pages = 0;
  if (process.argv.length <= 3) {
    for (const b of await menus(browser)) {
      problems++;
      console.log("menu: " + b);
    }
  }
  for (const [name, opts] of Object.entries(SCREENS)) {
    const ctx = await browser.newContext(opts);
    for (const lang of LANGS) {
      const todo = PAGES.map((p) => [p, null]);
      if (process.argv.length <= 3) todo.push(...MOVES);
      for (const [p, move] of todo) {
        const url = `${BASE}/${lang}/${p}`;
        const bad = await check(ctx, url, move);
        pages++;
        const what = p + (move ? " → " + move : "");
        for (const b of [...new Set(bad)].slice(0, 3)) {
          problems++;
          console.log(`${name} /${lang}/${what}: ${b}`
            .slice(0, 200));
        }
      }
      if (process.argv.length > 3) continue;
      if (lang === "hy") {
        for (const b of await old(ctx)) {
          problems++;
          console.log(`${name} old link: ${b}`);
        }
      }
      for (const [from, to] of CLICKS) {
        const bad = await click(ctx, lang, from, to);
        pages++;
        for (const b of [...new Set(bad)].slice(0, 3)) {
          problems++;
          console.log(`${name} /${lang}/${from} `
            + `click ${to}: ${b}`.slice(0, 200));
        }
      }
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`${pages} pages, ${problems} problems`);
  process.exit(problems ? 1 : 0);
})();
