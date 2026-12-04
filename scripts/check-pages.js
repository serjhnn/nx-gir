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
    "features", "about", "contribute", "news",
    "stats", "offline", "settings", "recent"];
// opened from another page (goTo() in js/core.js): a
// script loaded when needed (need()) loads then
const MOVES = [["", "#/search?q=թագաւոր"],
  ["read/" + BOOK, "#/search?q=արքայ"],
  ["", "#/map/bjni"], ["library", "#/map3d"],
  ["blog", "#/3d/glakavank"]];
// not loaded at start (need() loads them), but on
// the pages that start so
const LATER = {
  "js/search.js": ["search"],
  "js/map.js": ["map", "3d/"],
};
const LANGS = ["hy", "en", "ru"];
const SCREENS = {
  phone: { ...devices["Pixel 7"] },
  wide: { viewport: { width: 1400, height: 900 } },
};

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
      .some((x) => p.replace(/^#\//, "").startsWith(x));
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
    }
    await ctx.close();
  }
  await browser.close();
  console.log(`${pages} pages, ${problems} problems`);
  process.exit(problems ? 1 : 0);
})();
