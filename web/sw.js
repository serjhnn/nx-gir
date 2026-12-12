// The service worker of the published site: keeps
// the pages and files you open, so they open with no
// network, and, when asked (/offline), every file of
// the site. build-site.py puts the build in BUILD and
// writes offline.json, the list of files.
//
// One cache for each build: a new build makes a new
// cache, fills it again if you saved everything, and
// drops the old one. Files of one build go together,
// so the app and its data never mix.

const BUILD = "dev";
const NAME = "nxgir-" + BUILD;
const META = "nxgir-meta";
// not kept: these must always come from the network
const FRESH = ["sw.js", "offline.json", "download.json",
  "nxgir-site.zip"];
// reading aloud (web/tts-worker.js) keeps the
// voice in a cache of its own (nxgir-tts-...), kept
// from build to build; its files (tts/, 75 MB) are
// not kept here a second time
const TTS = "nxgir-tts-";
const TTS_DIR = "tts/";
// opened at once: what the first screen needs
// the app's scripts, those loaded later too (kept at
// once, so search opens with no network): the build
// writes them (app_scripts(), lazy_scripts())
const SCRIPTS = ["app.js"];
const SHELL = ["./", "index.html", "style.css",
  ...SCRIPTS, "i18n.js", "theme.js", "fonts.css",
  "static.js",
  "icon.svg", "manifest.webmanifest"];

// saving every book is switched off for now (app.js
// OFFLINE_SAVE must match)
const SAVE = false;

let busy = false;
let done = 0;
let total = 0;

function fresh(path) {
  return new Request(path, { cache: "reload" });
}

// a request that gives up after ms (a stalled
// connection must not keep the save busy for ever);
// the timer runs until use(response) is done too
async function load(path, ms, use) {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch(new Request(path,
      { cache: "reload" }), { signal: ctl.signal });
    if (!r.ok) throw new Error(r.status);
    return await use(r);
  } finally {
    clearTimeout(timer);
  }
}

async function tell(msg) {
  for (const c of await self.clients.matchAll()) {
    c.postMessage(msg);
  }
}

// what the user asked: {want, total, build,
// complete}; complete is for that build
async function meta(set) {
  const cache = await caches.open(META);
  if (set) {
    await cache.put("meta", new Response(
      JSON.stringify(set)));
    return set;
  }
  const r = await cache.match("meta");
  return r ? r.json() : { want: false, total: 0 };
}

async function state() {
  const m = await meta();
  const ok = m.want && m.complete && m.build === BUILD;
  const n = (await (await caches.open(NAME)).keys())
    .length;
  return { type: "state", want: m.want, busy,
    done: busy ? done : ok ? m.total
      : Math.min(n, m.total),
    total: busy ? total : m.total,
    complete: ok && !busy };
}

// A new build waits until the page asks for it
// ("take", takeBuild() in js/offline.js): a book
// being read goes on in the build it was opened
// in, the next page opens in the new one. While it
// waits it is warmed (warm()), so that page opens
// at once. A worker from before this (no "proto" in
// META) knows nothing of asking: the new build
// takes over at once, as it did then.
const PROTO = "2";
// the data of the home page and the Library,
// warmed even if not opened before
const WARM = ["data/library.json",
  "data/titles.json", "data/authors.json",
  "data/shelf/index.json", "data/popular.json"];

async function asks() {
  const r = await (await caches.open(META))
    .match("proto");
  return Boolean(r) && await r.text() === PROTO;
}

// what the build before kept, and WARM, into this
// build's cache, fetched again (asked "no-cache":
// a file not changed costs only a check); not the
// books, each fetched when opened. Six at a time;
// a file that fails is just not kept.
async function warm(cache) {
  const todo = new Set(WARM.map((p) =>
    new URL(p, self.registration.scope).href));
  for (const k of await caches.keys()) {
    if (k === NAME || k === META
      || !k.startsWith("nxgir-")
      || k.startsWith("nxgir-covers-")
      || k.startsWith(TTS)) continue;
    for (const req of await (await caches.open(k))
      .keys()) {
      if (!req.url.includes("/data/book/")) {
        todo.add(req.url);
      }
    }
  }
  const list = [...todo];
  const work = async () => {
    while (list.length) {
      const url = list.pop();
      try {
        if (await cache.match(url,
          { ignoreSearch: true })) continue;
        const r = await fetch(new Request(url,
          { cache: "no-cache" }));
        if (r.ok) await cache.put(url, r);
      } catch (err) {
        // offline or gone: fetched when asked
      }
    }
  };
  await Promise.all(Array.from({ length: 6 }, work));
}

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(NAME);
    await cache.addAll(SHELL.map(fresh));
    if (self.registration.active && await asks()) {
      await warm(cache);
    } else {
      await self.skipWaiting();
    }
  })());
});

self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k !== NAME && k !== META
        && !k.startsWith(TTS)) {
        await caches.delete(k);
      }
    }
    await (await caches.open(META)).put("proto",
      new Response(PROTO));
    await self.clients.claim();
    // saved everything before: fill the new build too
    if ((await meta()).want) await saveAll();
  })());
});

// every file of offline.json that is not kept yet,
// six at a time; stops quietly when a newer build is
// out (offline.json names another one)
async function saveAll() {
  if (!SAVE || busy) return;
  busy = true;
  await tell(await state());
  try {
    const info = await load("offline.json", 30000,
      (r) => r.json());
    if (info.build !== BUILD) return;
    const cache = await caches.open(NAME);
    const todo = [];
    for (const [path] of info.files) {
      if (!await cache.match(path,
        { ignoreSearch: true })) todo.push(path);
    }
    total = info.files.length;
    done = total - todo.length;
    await meta({ want: true, total, build: BUILD,
      complete: false });
    let bad = 0;
    let last = 0;
    const work = async () => {
      while (todo.length) {
        const path = todo.pop();
        let ok = false;
        for (let k = 0; k < 3 && !ok; k++) {
          try {
            await load(path, 60000,
              (r) => cache.put(path, r));
            ok = true;
          } catch (err) {
            // try again, then count it as missing
          }
        }
        if (ok) done++;
        else bad++;
        if (Date.now() - last > 200) {
          last = Date.now();
          await tell(await state());
        }
      }
    };
    await Promise.all(Array.from({ length: 6 }, work));
    if (bad) done = total - bad;
    await meta({ want: true, total, build: BUILD,
      complete: bad === 0 });
  } catch (err) {
    // offline now: the next try continues
  } finally {
    busy = false;
    await tell(await state());
  }
}

self.addEventListener("message", (e) => {
  const type = e.data && e.data.type;
  if (type === "take") {
    e.waitUntil(self.skipWaiting());
  } else if (type === "status") {
    e.waitUntil(state().then(tell));
  } else if (type === "save") {
    e.waitUntil(meta().then((m) => meta({
      ...m, want: true })).then(saveAll));
  } else if (type === "clear") {
    e.waitUntil((async () => {
      await caches.delete(NAME);
      await caches.delete(META);
      await (await caches.open(NAME)).addAll(
        SHELL.map(fresh));
      await tell(await state());
    })());
  }
});

async function answer(req) {
  const cache = await caches.open(NAME);
  const hit = await cache.match(req,
    { ignoreSearch: true });
  if (hit) return hit;
  try {
    // asked again, not from the browser's own cache:
    // a file kept here stays for the whole build, so a
    // copy from before it (a font of the same name)
    // must not get in; a page opened is fetched as is
    const res = await fetch(req.mode === "navigate"
      ? req : new Request(req, { cache: "no-cache" }));
    if (res.ok) {
      cache.put(req, res.clone()).catch(() => {});
    }
    return res;
  } catch (err) {
    if (req.mode === "navigate") {
      const home = await cache.match("./");
      if (home) return home;
    }
    throw err;
  }
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  const file = url.pathname.split("/").pop();
  if (FRESH.includes(file)) return;
  const tts = new URL(TTS_DIR, self.registration.scope);
  if (url.pathname.startsWith(tts.pathname)) return;
  e.respondWith(answer(req));
});
