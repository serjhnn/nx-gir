#!/usr/bin/env node
// The art of every book's cover, drawn by the
// site's own code (drawCover() in web/js/covers.js)
// in a browser, light and dark, as WebP: printed
// as JSON lines {theme, id, webp (base64)} for
// scripts/bake-covers.py, which writes the files.
// Needs Playwright with Chromium.
//
//   node scripts/bake-covers.js URL QUALITY
//
// URL: the published copy (build-site.py) served;
// QUALITY: of the WebP, 0 to 1.

const { chromium } = require("playwright");

const [url, quality] = process.argv.slice(2);
if (!url || !quality) {
  console.error("usage: bake-covers.js URL QUALITY");
  process.exit(2);
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url + "/hy/about/");
  await page.waitForFunction(() =>
    typeof drawCover === "function"
    && typeof libraryBooks === "function");
  const themes = ["light", "dark"];
  for (const theme of themes) {
    const out = await page.evaluate(
      async ([theme, q]) => {
        document.documentElement.dataset.theme = theme;
        const data = await api("library");
        const books = libraryBooks(data);
        // a place for one cover at a time, at the
        // size they are baked at
        const host = document.createElement("div");
        host.className = "library";
        Object.assign(host.style, { position: "fixed",
          left: "0", top: "0", zIndex: "99" });
        document.body.append(host);
        const got = [];
        for (const b of books) {
          const el = bookCover(b);
          // not baked by the page itself
          if (coverSeen) coverSeen.unobserve(el);
          el.classList.remove("wait");
          el.style.width = COVER_W + "px";
          host.replaceChildren(el);
          const c = await drawCover(el, el.clientWidth,
            el.clientHeight, COVER_PX);
          const u = c.toDataURL("image/webp", q);
          if (!u.startsWith("data:image/webp")) {
            throw new Error("no WebP for " + b.id);
          }
          got.push({ theme, id: b.id,
            webp: u.slice(u.indexOf(",") + 1) });
        }
        host.remove();
        return got;
      }, [theme, Number(quality)]);
    for (const x of out) console.log(JSON.stringify(x));
  }
  await browser.close();
  if (errors.length) {
    console.error(errors.join("\n"));
    process.exit(1);
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
