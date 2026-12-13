// The Read aloud reel: the switch in ⚙, Listen, the
// voice reading a translation with its line lit, on
// a phone screen, for Instagram (1080x1920), with
// the voice's own sound. Run by reel/tts.sh:
//
//   node reel/tts.js http://localhost:8099 out/
//
// As the Library reel (library.js), but the frames
// keep to the clock (the voice plays in real time):
// frame i is shot at i/30 s, and when a shot is
// late the last one is written again. The sound is
// the page's own: every sentence given to Web Audio
// (AudioBufferSourceNode.start) is kept with the
// time it started (and stopped), then laid on the
// video's time line. The page is 432x660 points (at
// 2.5: 1080x1650) on top of the frame, so the player
// sits above Instagram's caption; the band below is
// the paper, shot alone. PAPER: the paper (the Old
// book by default). Read reel/README.md.
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const { spawn } = require("child_process");

const [BASE, OUT] = process.argv.slice(2);
// a part with a translation, no sacred words in
// what is read (CLAUDE.md, Examples): Anania
// Shirakatsi on his own life, from LINE (counted
// from 0: the 8th line of the file), where he
// longs for numbers (the lines above it name
// Scripture); two sentences, about 16 s
const PART = "/en/read/ashkharhabar/anania-shirakatsi/"
  + "6-kenac-iuroc/01.txt";
const LINE = 7;
// the last line read: the reel ends as the line
// after it is lit (the page then turns to the next
// line, which names Christ)
const LAST = 8;
// a paper of the site (PAPERS in js/reader.js):
// the Old book by default; PAPER=plain for none
const PAPER = process.env.PAPER || "parchment";
const W = 432;
const H = 660;
const SCALE = 2.5;
const FPS = 30;

// the tap dot, the caption and the sound kept
// (el.style: the CSP forbids style attributes)
const INIT = `
(() => {
  window.__clips = [];
  const P = AudioBufferSourceNode.prototype;
  const start = P.start;
  const stop = P.stop;
  P.start = function (...a) {
    const b = this.buffer;
    this.__clip = { at: Date.now(), end: 0,
      rate: b.sampleRate,
      pcm: Array.from(b.getChannelData(0)) };
    window.__clips.push(this.__clip);
    return start.apply(this, a);
  };
  P.stop = function (...a) {
    if (this.__clip) this.__clip.end = Date.now();
    return stop.apply(this, a);
  };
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
      left: "50%", top: "110px",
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

async function story(p, cdp, out) {
  let n = 0;
  let hideAt = -1;
  let last = null;
  const t0 = Date.now();
  const write = async (buf) => {
    n++;
    if (!out.write(buf)) {
      await new Promise((ok) => out.once("drain", ok));
    }
  };
  // the frame due now; late shots written again
  const shot = async () => {
    if (n === hideAt) await setCap("");
    const due = t0 + n * 1000 / FPS;
    const wait = due - Date.now();
    if (wait > 0) await p.waitForTimeout(wait);
    const s = await cdp.send("Page.captureScreenshot",
      { format: "jpeg", quality: 92 });
    last = Buffer.from(s.data, "base64");
    await write(last);
    while (Date.now() > t0 + (n + 1) * 1000 / FPS) {
      if (n === hideAt) break;
      await write(last);
    }
  };
  const hold = async (ms) => {
    const end = n + Math.round(ms * FPS / 1000);
    while (n < end) await shot();
  };
  const setCap = (t) => p.evaluate((x) => {
    const k = document.getElementById("rec-cap");
    if (!k) return;
    if (x) k.textContent = x;
    k.style.opacity = x ? "1" : "0";
  }, t);
  // a caption for a while, then gone (ms 0: until
  // the end)
  const cap = async (txt, ms = 2600) => {
    await setCap(txt);
    hideAt = ms ? n + Math.round(ms * FPS / 1000)
      : -1;
  };
  let at = { x: 380, y: 420 };
  const move = async (x, y, ms) => {
    const end = n + Math.max(1,
      Math.round(ms * FPS / 1000));
    const from = at;
    const k0 = n;
    while (n < end) {
      const e = ease((n - k0 + 1) / (end - k0));
      await p.mouse.move(from.x + (x - from.x) * e,
        from.y + (y - from.y) * e);
      await shot();
    }
    // late shots can skip the last step
    await p.mouse.move(x, y);
    at = { x, y };
  };
  const tap = async (loc) => {
    const r = await loc.boundingBox();
    await move(r.x + r.width / 2, r.y + r.height / 2,
      500);
    await hold(100);
    await p.mouse.down();
    await hold(130);
    await p.mouse.up();
  };
  // the dot to the right edge, then hidden (no
  // mouse events come from off the page)
  // scroll by dy in ms, eased at both ends
  const scroll = async (dy, ms) => {
    const y0 = await p.evaluate(() => scrollY);
    const k0 = n;
    const end = n + Math.round(ms * FPS / 1000);
    while (n < end) {
      const e = ease((n - k0 + 1) / (end - k0));
      await p.evaluate((y) => scrollTo(0, y),
        Math.round(y0 + dy * e));
      await shot();
    }
    await p.evaluate((y) => scrollTo(0, y), y0 + dy);
  };
  const rest = async () => {
    await move(W - 4, 420, 500);
    await p.evaluate(() => {
      document.getElementById("rec-cur")
        .style.left = "-60px";
    });
  };
  // wait (shooting) until the page says so
  const until = async (fn, ms = 20000, arg) => {
    const end = n + ms * FPS / 1000;
    while (n < end && !(await p.evaluate(fn, arg))) {
      await shot();
    }
  };
  // the first sentence heard
  const at1 = () => window.__clips.length > 0;

  await cap("nxGir reads aloud now: a first, "
    + "simple step");
  await hold(2600);
  await cap("Turn on Read aloud in ⚙", 3200);
  await tap(p.locator(".icon-btn.more"));
  await hold(700);
  await tap(p.locator(".tts-row"));
  await hold(900);
  await tap(p.locator(".icon-btn.more"));
  await hold(400);
  // the line to start from, just under the tools
  // (measured with the tools stuck at the top,
  // then scrolled back)
  const dy = await p.evaluate((l) => {
    const el = document.querySelector(
      "p[data-l='" + l + "']");
    const y0 = scrollY;
    const at = () => el.getBoundingClientRect().top
      + scrollY;
    scrollTo(0, at() - 200);
    const bar = document.querySelector(".tools")
      .getBoundingClientRect().bottom;
    const y = at() - bar - 10;
    scrollTo(0, y0);
    return y - y0;
  }, LINE);
  await cap("It reads from the line at the top", 2600);
  await rest();
  await scroll(dy, 1800);
  await hold(700);
  await cap("Tap Listen", 1600);
  await tap(p.locator(".tts-listen"));
  await rest();
  await cap("The voice comes once, 75 MB", 0);
  await until(at1);
  await setCap("");
  hideAt = -1;
  // the captions in turn, the last one to the end
  await hold(1500);
  await cap("The modern Armenian translation, "
    + "sentence by sentence", 3000);
  await hold(3500);
  await cap("One voice, made in your browser: "
    + "no server", 3000);
  await hold(3500);
  await cap("Not Grabar yet: that needs a voice "
    + "of its own", 3000);
  await hold(3500);
  await cap("nxgir.am · Նախագիր", 0);
  await until((last) => {
    const e = document.querySelector(".tts-now");
    const l = e && e.closest("[data-l]");
    return l && +l.dataset.l > last;
  }, 25000, LAST);
  return { n, t0 };
}

// slow at both ends
function ease(t) {
  return t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2;
}

// the sentences heard, laid on the video's time
// line, as raw 32-bit floats at their rate
function sound(clips, t0, frames, file) {
  const rate = clips.length ? clips[0].rate : 22050;
  const all = new Float32Array(
    Math.ceil(frames / FPS * rate));
  for (const c of clips) {
    const from = Math.round((c.at - t0) / 1000 * rate);
    let k = c.pcm.length;
    if (c.end) {
      k = Math.min(k,
        Math.round((c.end - c.at) / 1000 * rate));
    }
    for (let i = 0; i < k; i++) {
      const j = from + i;
      if (j >= 0 && j < all.length) all[j] += c.pcm[i];
    }
  }
  fs.writeFileSync(file, Buffer.from(all.buffer));
  return rate;
}

function run(args) {
  return new Promise((ok, no) => {
    const ff = spawn("ffmpeg", args,
      { stdio: ["pipe", "inherit", "inherit"] });
    ff.on("close",
      (c) => (c ? no(new Error("ffmpeg " + c)) : ok()));
  });
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({
    args: ["--autoplay-policy=no-user-gesture-required"],
  });
  const ctx = await b.newContext({
    viewport: { width: W, height: H },
    deviceScaleFactor: SCALE,
    colorScheme: "light",
  });
  await ctx.addInitScript(INIT);
  await ctx.addInitScript((paper) => {
    try {
      localStorage.setItem("nxgir-view",
        JSON.stringify({ paper }));
    } catch (e) {}
  }, PAPER);
  // the paper alone, a phone's full height, from
  // a page of its own: the ground the page is laid
  // on (the band below it)
  const ground = path.join(OUT, "paper.png");
  const g = await ctx.newPage();
  await g.setViewportSize({ width: W,
    height: 1920 / SCALE });
  await g.goto(BASE + PART);
  await g.waitForSelector(".icon-btn.more");
  await g.evaluate(() => {
    for (const el of document.body.children) {
      el.style.visibility = "hidden";
    }
  });
  await g.waitForTimeout(1500);
  await g.screenshot({ path: ground });
  await g.close();
  const p = await ctx.newPage();
  await p.goto(BASE + PART);
  await p.waitForSelector(".icon-btn.more");
  await p.waitForTimeout(2000);
  const cdp = await ctx.newCDPSession(p);
  const video = path.join(OUT, "video.mp4");
  const ff = spawn("ffmpeg", ["-y", "-loglevel",
    "error", "-f", "image2pipe", "-framerate",
    String(FPS), "-i", "-", "-loop", "1", "-i",
    ground, "-filter_complex",
    "[0:v]scale=1080:" + H * SCALE + "[v];"
    + "[1:v]scale=1080:1920[g];"
    + "[g][v]overlay=0:0:shortest=1,format=yuv420p",
    "-c:v", "libx264", "-preset", "slow", "-crf",
    "20", video],
  { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((ok, no) => ff.on("close",
    (c) => (c ? no(new Error("ffmpeg " + c)) : ok())));
  const { n, t0 } = await story(p, cdp, ff.stdin);
  ff.stdin.end();
  const clips = await p.evaluate(() => window.__clips);
  await b.close();
  await done;
  const raw = path.join(OUT, "voice.f32");
  const rate = sound(clips, t0, n, raw);
  const mp4 = path.join(OUT, "nxgir-tts-reel.mp4");
  await run(["-y", "-loglevel", "error", "-i", video,
    "-f", "f32le", "-ar", String(rate), "-ac", "1",
    "-i", raw, "-af",
    "aresample=44100,pan=stereo|c0=c0|c1=c0,"
    + "afade=t=out:st=" + (n / FPS - 0.4).toFixed(2)
    + ":d=0.4",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "160k",
    "-shortest", "-movflags", "+faststart", mp4]);
  fs.rmSync(video);
  fs.rmSync(ground);
  fs.rmSync(raw);
  console.log(mp4, n, "frames,", clips.length,
    "sentences");
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
