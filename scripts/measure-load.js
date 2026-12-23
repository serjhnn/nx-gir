#!/usr/bin/env node
// How soon a page of the site shows its book covers
// (notes/perf-library.md): a phone (Pixel 7) and a
// desktop, network and CPU slowed, a first visit
// (empty browser) and a second one (the same
// browser, 1.5 s later); the median of RUNS runs.
// Sites in turn, run by run, so both see the same
// network. Needs Playwright with Chromium.
//
//   node scripts/measure-load.js
//   SITES=old=https://localhost:8443,new=https://
//     localhost:8444 PAGE=/hy/ RUNS=5 node ...
//
// SITES: name=url,... (nxgir.am by default; a copy
// served by scripts/serve-pages.js); PAGE: the path
// (/hy/library/); RUNS (5); PROFILES: some of
// desktop,phone,slow (all).
//
// Columns (ms from the start of the visit):
// fcp, the first paint (the header); list, the
// first cover in the page; screen, every cover on
// the screen baked (.baked); near, those up to
// 1000 px below it too; block, the long tasks
// summed (the page not answering); req, the
// requests; build, the site's NXGIR_BUILD.

const { chromium, devices } = require("playwright");

const SITES = Object.fromEntries((process.env.SITES
  || "live=https://nxgir.am").split(",")
  .map((x) => x.split(/=(.*)/s).slice(0, 2)));
const PAGE = process.env.PAGE || "/hy/library/";
const RUNS = Number(process.env.RUNS || 5);
// name: CPU slower by, latency ms, bytes a second
const ALL = {
  desktop: [1, 20, 50e6 / 8, null],
  phone: [4, 150, 9e6 / 8, "Pixel 7"],
  slow: [6, 400, 1.6e6 / 8, "Pixel 7"],
};
const PROFILES = (process.env.PROFILES
  || Object.keys(ALL).join(",")).split(",");

// in the page, before its scripts: the long tasks,
// and each frame where the covers stand
function watch() {
  window.__lt = 0;
  new PerformanceObserver((l) => {
    for (const e of l.getEntries()) {
      window.__lt += e.duration;
    }
  }).observe({ type: "longtask", buffered: true });
  const frame = () => {
    const now = performance.now() | 0;
    const cs = [...document.querySelectorAll(
      ".cover")].map((c) => [c,
      c.getBoundingClientRect()])
      .filter(([, r]) => r.width);
    if (cs.length && !window.__list) {
      window.__list = now;
    }
    const seen = cs.filter(([, r]) =>
      r.top < innerHeight && r.bottom > 0);
    const baked = ([c]) => c.classList
      .contains("baked");
    if (seen.length && !window.__screen
      && seen.every(baked)) window.__screen = now;
    if (window.__screen && !window.__near
      && cs.every((x) => baked(x)
        || x[1].top > innerHeight + 1000)) {
      window.__near = now;
    }
    if (!window.__near) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

async function visit(ctx, url, prof) {
  const [cpu, latency, speed] = prof;
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Network.enable");
  await cdp.send("Network.emulateNetworkConditions", {
    offline: false, latency,
    downloadThroughput: speed,
    uploadThroughput: speed / 4 });
  await cdp.send("Emulation.setCPUThrottlingRate",
    { rate: cpu });
  await page.addInitScript(watch);
  await page.goto(url);
  await page.waitForFunction(() => window.__near,
    null, { timeout: 90000 });
  await page.waitForTimeout(500);
  const m = await page.evaluate(() => {
    const fcp = performance.getEntriesByName(
      "first-contentful-paint")[0];
    return { fcp: fcp ? fcp.startTime | 0 : 0,
      list: window.__list, screen: window.__screen,
      near: window.__near, block: window.__lt | 0,
      req: performance.getEntriesByType("resource")
        .length,
      build: window.NXGIR_BUILD || "" };
  });
  await page.close();
  if (errors.length) console.error(url, errors);
  return m;
}

const median = (a) => a.slice().sort((x, y) => x - y)[
  a.length >> 1];
const COLS = ["fcp", "list", "screen", "near",
  "block", "req"];

(async () => {
  const browser = await chromium.launch({
    args: ["--ignore-certificate-errors"] });
  console.log(`${PAGE}, median of ${RUNS}`);
  for (const name of PROFILES) {
    const prof = ALL[name];
    const res = {};
    for (let i = 0; i < RUNS; i++) {
      for (const [site, base] of Object.entries(SITES)) {
        const ctx = await browser.newContext({
          ...(prof[3] ? devices[prof[3]] : {}),
          ignoreHTTPSErrors: true });
        const first = await visit(ctx, base + PAGE,
          prof);
        await new Promise((ok) => setTimeout(ok, 1500));
        const again = await visit(ctx, base + PAGE,
          prof);
        await ctx.close();
        for (const [run, m] of [["first", first],
          ["again", again]]) {
          const k = `${site} ${run} ${m.build}`;
          (res[k] = res[k] || []).push(m);
        }
      }
    }
    console.log(`\n## ${name}\n`
      + "visit".padEnd(32)
      + COLS.map((c) => c.padStart(7)).join(""));
    for (const [k, ms] of Object.entries(res).sort()) {
      console.log(`${k} (${ms.length})`.padEnd(32)
        + COLS.map((c) => String(median(
          ms.map((m) => m[c]))).padStart(7)).join(""));
    }
  }
  await browser.close();
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
