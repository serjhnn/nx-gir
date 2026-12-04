#!/usr/bin/env node
// How costly the Library's book covers are to draw
// (bookCover() in js/library.js, .cover in style.css):
// notes/covers.md explains the numbers.
//
// Needs `nxgir web` running (another port: BASE=)
// and Playwright with Chromium.
//
//   node scripts/measure-covers.js [runs]
//
// For each view (covers, rows) and theme (light,
// dark) a phone screen opens the Library and, in a
// trace, sums the time (ms) of the browser's work:
// "open" from the start to the first screen drawn
// (style, layout, paint and raster), "scroll" for 8
// jumps of a screen and a half down the shelf
// (style, layout, paint and raster of what comes
// into view). The median of a few runs (default 3).
// STEPS=1 goes the same way down in steps of 260 px,
// each drawn (a screenshot makes the browser draw;
// headless, it skips frames no one asks for), in
// place of jumps, which give no time to bake covers
// ahead (bakeCover() in js/covers.js).

const { chromium, devices } = require("playwright");
const fs = require("fs");
const os = require("os");
const path = require("path");

const BASE = process.env.BASE ||
  "http://localhost:8765/";
const RUNS = Number(process.argv[2]) || 3;
const JUMP = 1300;
const WORK = new Set(["UpdateLayoutTree", "Layout",
  "Paint", "RasterTask", "PrePaint", "Layerize"]);

// the time of the work in a trace file, in ms
function work(file) {
  const events = JSON.parse(
    fs.readFileSync(file, "utf8")).traceEvents;
  let ms = 0;
  for (const e of events) {
    if (e.ph === "X" && WORK.has(e.name)) {
      ms += e.dur / 1000;
    }
  }
  return ms;
}

async function measure(browser, view, scheme) {
  const ctx = await browser.newContext({
    ...devices["Pixel 7"], colorScheme: scheme });
  await ctx.addInitScript((v) => {
    localStorage.setItem("nxgir-library-view", v);
    localStorage.setItem("nxgir-library-tab", "all");
  }, view);
  const page = await ctx.newPage();
  const file = path.join(os.tmpdir(),
    "nxgir-covers-trace.json");
  const cats = ["devtools.timeline",
    "disabled-by-default-devtools.timeline", "cc"];
  await browser.startTracing(page,
    { path: file, categories: cats });
  await page.goto(BASE + "en/library");
  await page.waitForSelector(".cover");
  await page.waitForTimeout(1500);
  // a screenshot makes the browser paint now
  await page.screenshot();
  await browser.stopTracing();
  const open = work(file);
  await browser.startTracing(page,
    { path: file, categories: cats });
  if (process.env.STEPS) {
    for (let y = 260; y <= 8 * JUMP; y += 260) {
      await page.evaluate((v) => scrollTo(0, v), y);
      await page.screenshot();
    }
  } else {
    for (let i = 1; i <= 8; i++) {
      await page.evaluate((y) => scrollTo(0, y),
        i * JUMP);
      await page.screenshot();
    }
  }
  await browser.stopTracing();
  const scroll = work(file);
  await ctx.close();
  return { open, scroll };
}

const median = (xs) => xs.sort((a, b) => a - b)[
  Math.floor(xs.length / 2)];

(async () => {
  const browser = await chromium.launch();
  for (const view of ["covers", "rows"]) {
    for (const scheme of ["light", "dark"]) {
      const runs = [];
      for (let i = 0; i < RUNS; i++) {
        runs.push(await measure(browser, view,
          scheme));
      }
      const open = median(runs.map((r) => r.open));
      const scroll = median(
        runs.map((r) => r.scroll));
      console.log(view.padEnd(7), scheme.padEnd(6),
        "open", String(Math.round(open))
          .padStart(5), "ms",
        " scroll", String(Math.round(scroll))
          .padStart(5), "ms");
    }
  }
  await browser.close();
})();
