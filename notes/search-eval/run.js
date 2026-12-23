// Runs the cases of gen.py through findLines() of
// js/search.js in a browser, against a running
// `nxgir web`:
//
//   NODE_PATH=$(npm root -g) BASE=http://localhost:8088 \
//     node run.js
//
// Reads cases.json, writes out.json.
const { chromium } = require("playwright");
const fs = require("fs");
const BASE = process.env.BASE || "http://localhost:8088";

(async () => {
  const { cases } = JSON.parse(
    fs.readFileSync("cases.json", "utf8"));
  const b = await chromium.launch();
  const p = await b.newPage();
  p.on("pageerror", (e) => console.log("ERR", e));
  await p.goto(BASE + "/hy/search?q=x");
  await p.waitForTimeout(2000);
  const out = [];
  for (const c of cases) {
    const r = await p.evaluate(async (c) => {
      try {
        const all = c.kind === "all3";
        const f = await findLines(c.q, !all,
          all ? "all" : "similar");
        return {
          kind: f.kind,
          lines: f.lines.slice(0, 400),
          n: f.lines.length,
          cut: f.cut,
          common: f.common.length,
          near: f.near.length,
        };
      } catch (e) {
        return { err: String(e) };
      }
    }, c);
    out.push({ ...c, res: r });
    if (out.length % 100 === 0) console.log(out.length);
  }
  fs.writeFileSync("out.json", JSON.stringify(out));
  await b.close();
})();
