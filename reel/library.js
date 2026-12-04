// The Library reel: the shelf of covers, the kinds,
// the Starred and Reading tabs, on a phone screen,
// for Instagram (1080x1920). Run by reel/library.sh,
// which starts the server with a throwaway state:
//
//   node reel/library.js http://localhost:8099 out/
//
// The page is captured by Chrome's screencast at 2.5
// pixels a point (432x768 points: 1080x1920), each
// frame with its time, and ffmpeg makes them a 30
// fps video with a silent sound track (Instagram
// wants one). A dot shows the taps; the captions sit
// in the top band (Instagram covers the bottom and a
// column on the right). Read reel/README.md.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const [BASE, OUT] = process.argv.slice(2);
// a paper of the site (PAPERS in app.js), e.g.
// PAPER=candle; none: the plain light page
const PAPER = process.env.PAPER || "";
const FRAMES = path.join(OUT, "frames");

// a few books starred and read, so the tabs are not
// empty: [file, line read to] (no sacred words in
// their names: CLAUDE.md, Examples)
const STARS = [
  "grabar/smbat-sparapet/2-taregirk/01.txt",
  "grabar/hovhan-mamikonean/1-patmutiun-taronoy/" +
    "01.txt",
  "grabar/koriun/1-vark-mashtotsi/01.txt",
  "grabar/grigor-narekatsi/2-gandzer-tagher/01.txt",
];
const READ = [
  ["grabar/smbat-sparapet/1-datastanagirk/01.txt",
    0.62],
  ["grabar/grigor-tatevatsi/3-amaran-hator/03.txt",
    0.35],
  ["grabar/eznik-koghbatsi/1-yeghts-aghandots/" +
    "01.txt", 0.8],
];

// the tap dot and the caption, made in the page
// (el.style: the CSP forbids style attributes)
const INIT = `
(() => {
  const mk = () => {
    if (!document.documentElement ||
        document.getElementById("rec-cur")) return;
    const c = document.createElement("div");
    c.id = "rec-cur";
    Object.assign(c.style, {
      position: "fixed", zIndex: 2147483647,
      width: "26px", height: "26px",
      borderRadius: "50%", left: "-60px",
      top: "-60px", border: "2px solid #fff",
      background: "rgba(214,90,50,.5)",
      boxShadow: "0 0 8px rgba(0,0,0,.45)",
      pointerEvents: "none",
      transform: "translate(-50%,-50%)",
      transition: "width .12s,height .12s",
    });
    const k = document.createElement("div");
    k.id = "rec-cap";
    Object.assign(k.style, {
      position: "fixed", zIndex: 2147483646,
      left: "50%", top: "128px",
      transform: "translateX(-50%)",
      width: "84%", padding: "12px 16px",
      borderRadius: "14px", color: "#fff",
      background: "rgba(20,16,14,.86)",
      font: "600 19px/1.3 Inter,system-ui,sans-serif",
      textAlign: "center", opacity: "0",
      transition: "opacity .35s",
      pointerEvents: "none",
    });
    document.documentElement.append(c, k);
    addEventListener("mousemove", (e) => {
      c.style.left = e.clientX + "px";
      c.style.top = e.clientY + "px";
    }, true);
    addEventListener("mousedown", () => {
      c.style.width = c.style.height = "38px";
    }, true);
    addEventListener("mouseup", () => {
      c.style.width = c.style.height = "26px";
    }, true);
  };
  document.addEventListener("DOMContentLoaded", mk);
  setInterval(mk, 300);
})();
`;

// the number of lines of a file of the library
function lines(file) {
  const p = path.join(__dirname, "..", "books", file);
  return fs.readFileSync(p, "utf8").split("\n").length;
}

async function seed(req) {
  const post = async (route, data) => {
    const r = await req.post(BASE + "/api/" + route,
      { data });
    if (!r.ok()) {
      throw new Error(route + ": " + await r.text());
    }
  };
  for (const name of STARS) {
    await post("star", { name });
  }
  for (const [name, part] of READ) {
    const n = lines(name);
    await post("position", { name, lines: n,
      pos: [Math.round(n * part), 0] });
  }
}

async function story(p) {
  const wait = (ms) => p.waitForTimeout(ms);
  // a caption for a while, then gone, so the covers
  // under it show (ms 0: until the next)
  const cap = async (txt, ms = 2300) => {
    await p.evaluate((t) => {
      const k = document.getElementById("rec-cap");
      if (!k) return;
      if (t) k.textContent = t;
      k.style.opacity = t ? "1" : "0";
    }, txt);
    if (ms) {
      setTimeout(() => p.evaluate(() => {
        const k = document.getElementById("rec-cap");
        if (k) k.style.opacity = "0";
      }).catch(() => {}), ms);
    }
  };
  const tap = async (loc) => {
    const r = await loc.boundingBox();
    await p.mouse.move(r.x + r.width / 2,
      r.y + r.height / 2, { steps: 14 });
    await wait(150);
    await p.mouse.down();
    await wait(110);
    await p.mouse.up();
  };
  // a slow scroll, as a finger does
  const scroll = async (dy, ms) => {
    const n = Math.round(ms / 33);
    for (let i = 0; i < n; i++) {
      await p.mouse.wheel(0, dy / n);
      await wait(33);
    }
  };
  // the dot off to the side while it scrolls
  const rest = () => p.mouse.move(410, 560,
    { steps: 8 });
  // a thing just under the stuck tabs
  const under = (sel, gap = 150) => p.evaluate(
    ([s, g]) => {
      const el = document.querySelector(s);
      scrollTo({ top: el.getBoundingClientRect().top
        + scrollY - g });
    }, [sel, gap]);

  await cap("The Library: a shelf of old books");
  await wait(1600);
  await rest();
  await scroll(600, 1300);
  await cap("Each kind of book has its own leather");
  await scroll(1100, 2400);
  await cap("Its century is on the cover: " +
    "the older, the more worn");
  await scroll(1300, 2800);
  await wait(400);
  // the kinds
  await under(".kind-drop", 200);
  await wait(400);
  await cap("Choose a kind", 1800);
  await tap(p.locator(".kind-drop summary"));
  await wait(1000);
  await tap(p.locator(".kinds .kind[data-k=history]"));
  await wait(500);
  await rest();
  await scroll(800, 1800);
  await wait(300);
  await under(".kind-drop", 200);
  await wait(200);
  await tap(p.locator(".kind-drop summary"));
  await wait(600);
  await tap(p.locator(".kinds .kind:not([data-k])"));
  await wait(400);
  // the tabs, stuck at the top, the caption below
  await under(".author", 150);
  await wait(300);
  await cap("★ Starred: the books you keep");
  await tap(p.locator("#tab-starred"));
  await wait(2600);
  await cap("Reading: each opens where you stopped");
  await tap(p.locator("#tab-reading"));
  await wait(2800);
  // the list
  await tap(p.locator("#tab-all"));
  await wait(300);
  await p.evaluate(() => scrollTo({ top: 0 }));
  await wait(200);
  await cap("Or as a list, with small covers");
  await tap(p.locator(".lib-view [data-v=rows]"));
  await wait(500);
  await rest();
  await scroll(900, 1800);
  await wait(500);
  await p.evaluate(() => scrollTo({ top: 0 }));
  await wait(200);
  await tap(p.locator(".lib-view [data-v=covers]"));
  await wait(400);
  await under(".author", 150);
  await cap("nxgir.am · Նախագիր", 0);
  await rest();
  await scroll(500, 1500);
  await wait(1500);
}

(async () => {
  fs.rmSync(FRAMES, { recursive: true, force: true });
  fs.mkdirSync(FRAMES, { recursive: true });
  const b = await chromium.launch();
  const ctx = await b.newContext({
    viewport: { width: 432, height: 768 },
    deviceScaleFactor: 2.5,
    colorScheme: "light",
  });
  await ctx.addInitScript(INIT);
  await ctx.addInitScript(() => {
    try {
      localStorage.setItem("nxgir-library-view",
        "covers");
      localStorage.setItem("nxgir-library-tab", "all");
    } catch (e) {}
  });
  if (PAPER) {
    await ctx.addInitScript((paper) => {
      try {
        localStorage.setItem("nxgir-view",
          JSON.stringify({ paper }));
      } catch (e) {}
    }, PAPER);
  }
  const p = await ctx.newPage();
  await seed(p.request);
  await p.goto(BASE + "/en/library");
  await p.waitForSelector(".cover.baked");
  // start with the tabs stuck at the top and the
  // first covers in view
  await p.evaluate(() => {
    const el = document.querySelector(".author");
    scrollTo({ top: el.getBoundingClientRect().top
      + scrollY - 150 });
  });
  await p.waitForTimeout(1500);
  // the frames, each with its time
  const cdp = await ctx.newCDPSession(p);
  const got = [];
  cdp.on("Page.screencastFrame", async (f) => {
    const file = path.join(FRAMES,
      String(got.length).padStart(5, "0") + ".jpg");
    fs.writeFileSync(file,
      Buffer.from(f.data, "base64"));
    got.push({ file, t: f.metadata.timestamp });
    await cdp.send("Page.screencastFrameAck",
      { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send("Page.startScreencast", {
    format: "jpeg", quality: 92,
    maxWidth: 1080, maxHeight: 1920,
  });
  await story(p);
  await cdp.send("Page.stopScreencast");
  await b.close();
  // each frame as long as until the next one
  const list = got.map((g, i) => {
    const next = got[i + 1] ? got[i + 1].t
      : g.t + 1;
    return "file '" + path.resolve(g.file) +
      "'\nduration " + (next - g.t).toFixed(4);
  });
  list.push("file '" +
    path.resolve(got[got.length - 1].file) + "'");
  const txt = path.join(OUT, "frames.txt");
  fs.writeFileSync(txt, list.join("\n") + "\n");
  const mp4 = path.join(OUT, "nxgir-library-reel"
    + (PAPER ? "-" + PAPER : "") + ".mp4");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error",
    "-f", "concat", "-safe", "0", "-i", txt,
    "-f", "lavfi", "-i",
    "anullsrc=channel_layout=stereo:sample_rate=44100",
    "-vf", "scale=1080:1920,fps=30,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf",
    "20", "-c:a", "aac", "-shortest",
    "-movflags", "+faststart", mp4]);
  console.log(mp4, got.length, "frames");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
