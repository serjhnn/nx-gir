// The Library reel: the shelf of covers, the kinds,
// the Starred and Reading tabs, on a phone screen,
// for Instagram (1080x1920). Run by reel/library.sh,
// which starts the server with a throwaway state:
//
//   node reel/library.js http://localhost:8099 out/
//
// The page is shot frame by frame at 2.5 pixels a
// point (432x768 points: 1080x1920): the scroll, the
// dot and the captions are set for each frame, so
// the motion is even (a screencast dropped frames
// and juddered); ffmpeg makes the frames a 30 fps
// video with a silent sound track (Instagram wants
// one). A dot shows the taps; the captions sit
// in the top band (Instagram covers the bottom and a
// column on the right). Read reel/README.md.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const [BASE, OUT] = process.argv.slice(2);
// a paper of the site (PAPERS in js/reader.js), e.g.
// PAPER=candle; none: the plain light page
const PAPER = process.env.PAPER || "";
// motion blur: BLUR shots a frame, averaged into one
// (a shutter open the whole frame); the page's own
// animations slowed as much, so they keep their pace
const BLUR = Math.max(1, Number(process.env.BLUR) || 1);
// the part of a frame the shutter is open, as a film
// camera's (half): fewer shots averaged, closer
const SHUTTER = Number(process.env.SHUTTER) || 0.5;
const OPEN = Math.max(1, Math.round(BLUR * SHUTTER));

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

const FPS = 30;
// the shots a second
const RATE = FPS * BLUR;

async function story(p, cdp, out) {
  let n = 0;
  // the frame on the page now, to the next file;
  // a caption hidden at its frame (hideAt)
  let hideAt = -1;
  const shot = async () => {
    if (n === hideAt) await setCap("");
    const s = await cdp.send("Page.captureScreenshot",
      { format: "jpeg", quality: 92 });
    n++;
    // to ffmpeg, waiting when it is behind
    if (!out.write(Buffer.from(s.data, "base64"))) {
      await new Promise((ok) => out.once("drain", ok));
    }
  };
  const hold = async (ms) => {
    for (let i = Math.round(ms * RATE / 1000); i > 0;
      i--) await shot();
  };
  const setCap = (t) => p.evaluate((x) => {
    const k = document.getElementById("rec-cap");
    if (!k) return;
    if (x) k.textContent = x;
    k.style.opacity = x ? "1" : "0";
  }, t);
  // a caption for a while, then gone, so the covers
  // under it show (ms 0: until the end)
  const cap = async (txt, ms = 2300) => {
    await setCap(txt);
    hideAt = ms ? n + Math.round(ms * RATE / 1000)
      : -1;
  };
  // the dot, from where it is, in frames
  let at = { x: 410, y: 560 };
  const move = async (x, y, ms) => {
    const k = Math.max(1, Math.round(ms * RATE / 1000));
    const from = at;
    for (let i = 1; i <= k; i++) {
      const e = ease(i / k);
      await p.mouse.move(from.x + (x - from.x) * e,
        from.y + (y - from.y) * e);
      await shot();
    }
    at = { x, y };
  };
  const tap = async (loc) => {
    const r = await loc.boundingBox();
    await move(r.x + r.width / 2, r.y + r.height / 2,
      450);
    await hold(100);
    await p.mouse.down();
    await hold(130);
    await p.mouse.up();
  };
  // the dot off to the side while it scrolls
  const rest = () => move(410, 560, 300);
  // scroll by dy in ms, eased at both ends, as a
  // finger does
  const scroll = async (dy, ms) => {
    const y0 = await p.evaluate(() => scrollY);
    const k = Math.round(ms * RATE / 1000);
    for (let i = 1; i <= k; i++) {
      await p.evaluate((y) => scrollTo(0, y),
        Math.round(y0 + dy * ease(i / k)));
      await shot();
    }
  };
  // a thing just under the stuck tabs
  const under = (sel, gap = 150) => p.evaluate(
    ([s, g]) => {
      const el = document.querySelector(s);
      scrollTo({ top: el.getBoundingClientRect().top
        + scrollY - g });
    }, [sel, gap]);
  const top = () => p.evaluate(() => scrollTo(0, 0));

  await cap("The Library: a shelf of old books");
  await hold(1600);
  await rest();
  await scroll(600, 1500);
  await cap("Each kind of book has its own leather");
  await scroll(1100, 2800);
  await cap("Its century is on the cover: " +
    "the older, the more worn");
  await scroll(1300, 3200);
  await hold(400);
  // the kinds
  await under(".kind-drop", 200);
  await hold(400);
  await cap("Choose a kind", 1800);
  await tap(p.locator(".kind-drop summary"));
  await hold(1000);
  await tap(p.locator(".kinds .kind[data-k=history]"));
  await hold(500);
  await rest();
  await scroll(800, 2000);
  await hold(300);
  await under(".kind-drop", 200);
  await hold(200);
  await tap(p.locator(".kind-drop summary"));
  await hold(600);
  await tap(p.locator(".kinds .kind:not([data-k])"));
  await hold(400);
  // the tabs, stuck at the top, the caption below
  await under(".author", 150);
  await hold(300);
  await cap("★ Starred: the books you keep");
  await tap(p.locator("#tab-starred"));
  await hold(2600);
  await cap("Reading: each opens where you stopped");
  await tap(p.locator("#tab-reading"));
  await hold(2800);
  // the list
  await tap(p.locator("#tab-all"));
  await hold(300);
  await top();
  await hold(200);
  await cap("Or as a list, with small covers");
  await tap(p.locator(".lib-view [data-v=rows]"));
  await hold(500);
  await rest();
  await scroll(900, 2000);
  await hold(500);
  await top();
  await hold(200);
  await tap(p.locator(".lib-view [data-v=covers]"));
  await hold(400);
  await under(".author", 150);
  await cap("nxgir.am · Նախագիր", 0);
  await rest();
  await scroll(500, 1600);
  await hold(1500);
  return n;
}

// slow at both ends
function ease(t) {
  return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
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
  const cdp = await ctx.newCDPSession(p);
  if (BLUR > 1) {
    await cdp.send("Animation.enable");
    await cdp.send("Animation.setPlaybackRate",
      { playbackRate: 1 / BLUR });
  }
  const mp4 = path.join(OUT, "nxgir-library-reel"
    + (PAPER ? "-" + PAPER : "")
    + (BLUR > 1 ? "-blur" : "") + ".mp4");
  // the shots go to ffmpeg as they are made (no
  // files: with BLUR 4, some 4000 of them); BLUR at
  // a time averaged into one frame
  const vf = (BLUR > 1 ? "tmix=frames=" + OPEN
    + ",select='eq(mod(n\\," + BLUR + ")\\,"
    + (OPEN - 1) + ")',"
    + "setpts=N/(" + FPS + "*TB)," : "")
    + "scale=1080:1920,format=yuv420p";
  const ff = spawn("ffmpeg", ["-y", "-loglevel",
    "error", "-f", "image2pipe", "-framerate",
    String(RATE), "-i", "-",
    "-f", "lavfi", "-i",
    "anullsrc=channel_layout=stereo:sample_rate=44100",
    "-vf", vf, "-r", String(FPS),
    "-c:v", "libx264", "-preset", "slow", "-crf",
    "20", "-c:a", "aac", "-shortest",
    "-movflags", "+faststart", mp4],
  { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => ff.on("close",
    (c) => (c ? no(new Error("ffmpeg " + c)) : ok())));
  const shots = await story(p, cdp, ff.stdin);
  ff.stdin.end();
  await b.close();
  await done;
  console.log(mp4, shots, "shots");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
