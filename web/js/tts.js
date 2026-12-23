// -- reading aloud (notes/tts.md) --
// With Read aloud on in Settings (view.tts), a part
// that has an Ashkharhabar translation gets a
// Listen button at the bottom, above the tab bar.
// The translation is read sentence by sentence from
// the line at the top of the screen; the line read
// is lit (.tts-now), its page turned to and kept in
// view. The text is turned into sounds and the
// sounds into speech in the browser, by
// web/tts-worker.js (eSpeak NG and the voice).
// Loaded by need("tts") from book() in js/part.js.

// the speeds the speed button goes through
const TTS_SPEEDS = [1, 1.25, 1.5, 0.8];
// sentences made ahead of the one heard
const TTS_AHEAD = 2;
const T = {
  bar: null, // the bar at the bottom
  label: null, // its words: where, or loading
  name: "", // the translation read
  s: null, // [[line, phonemes]] from the worker
  split: null, // {id, ok, fail} of the split asked
  at: 0, // the sentence heard
  open: false, // the player shown, not Listen
  on: false, // playing (not paused)
  wait: false, // the sentence heard not made yet
  failed: false,
  worker: null,
  ready: false, // the voice loaded
  got: -1, // the voice's download, in %
  rate: 22050,
  ctx: null, // the AudioContext
  node: null, // the sentence playing
  sounds: new Map(), // sentence -> its sound
  asked: new Set(), // sentences being made
  speed: 0, // in TTS_SPEEDS
  key: 0, // raised when what was made is dropped
  keep: null, // the silent loop (ttsSession())
  meta: "", // the part the lock screen names
};

// the translation read for the part open, or ""
function ttsName() {
  if (!TTS_ON || !view.tts || !R.opening) return "";
  const tr = "ashkharhabar/";
  if (R.opening.startsWith(tr)) return R.opening;
  const p = R.par && R.par.name;
  return p && p.startsWith(tr) ? p : "";
}

// the bar for the part just opened (or none)
function ttsMount() {
  ttsStop();
  T.name = ttsName();
  if (!T.name || !R.name) return;
  T.bar = h("div", { class: "tts", role: "group" });
  document.body.append(T.bar);
  ttsDraw();
}

// away from the reader, or another part: all
// stops; the voice stays loaded
function ttsStop() {
  ttsHalt();
  ttsFlush(true);
  ttsLight(-1);
  T.bar?.remove();
  Object.assign(T, { bar: null, label: null,
    name: "", s: null, at: 0, open: false,
    failed: false, wait: false });
  ttsDrop();
  ttsSession();
}

// what was made goes (another speed, another part)
function ttsDrop() {
  T.sounds.clear();
  T.asked.clear();
  T.key++;
}

// stop the sound now
function ttsHalt() {
  T.on = false;
  const n = T.node;
  T.node = null;
  if (n) {
    ttsHeard(n);
    try {
      n.stop();
    } catch (e) {}
  }
}

function ttsDraw() {
  ttsSession();
  const b = T.bar;
  if (!b) return;
  b.lang = LANG;
  b.setAttribute("aria-label", t("tts.h"));
  b.classList.toggle("open", T.open);
  if (!T.open) {
    b.replaceChildren(btn([icon(ICONS.play),
      h("span", {}, t("tts.listen"))], ttsPlay,
    { class: "icon-btn tts-listen" }));
    return;
  }
  const sp = TTS_SPEEDS[T.speed];
  T.label = h("span", { class: "tts-at",
    "aria-live": "polite" });
  b.replaceChildren(
    btn(icon(ICONS.skipback), () => ttsSkip(-1), {
      "aria-label": t("tts.prev"),
      title: t("tts.prev") }),
    btn(icon(T.on ? ICONS.pause : ICONS.play),
      () => (T.on ? ttsPause() : ttsPlay()), {
        class: "icon-btn tts-main",
        "aria-label": t(T.on ? "tts.pause"
          : "tts.listen"),
        title: t(T.on ? "tts.pause"
          : "tts.listen") }),
    btn(icon(ICONS.skipnext), () => ttsSkip(1), {
      "aria-label": t("tts.next"),
      title: t("tts.next") }),
    T.label,
    btn(sp + "×", ttsSpeed, {
      class: "icon-btn tts-speed",
      "aria-label": t("tts.speed"),
      title: t("tts.speed") }),
    btn(icon(ICONS.close), ttsClose, {
      "aria-label": t("tts.close"),
      title: t("tts.close") }));
  ttsLabel();
}

// The lock screen and the notification (Media
// Session): the part read, its author, and ⏮ ⏸ ⏭
// (a sentence back, pause, a sentence on), while
// the player is open. The sound is Web Audio, which
// a phone does not count as media: a silent loop
// in an <audio> (TTS_SILENCE) plays along so that
// it shows the controls. Called by ttsDraw().
const TTS_SILENCE = "tts-silence.wav";
const TTS_ACTIONS = ["play", "pause",
  "previoustrack", "nexttrack", "stop"];
function ttsSession() {
  const ms = navigator.mediaSession;
  if (T.open && T.on) {
    if (!T.keep) {
      T.keep = new Audio(TTS_SILENCE);
      T.keep.loop = true;
    }
    T.keep.play().catch(() => {});
  } else if (T.keep) T.keep.pause();
  if (!ms) return;
  if (!T.open) {
    ms.metadata = null;
    ms.playbackState = "none";
    T.meta = "";
    ttsActions(null);
    return;
  }
  if (T.meta !== T.name && window.MediaMetadata) {
    const m = R.media || {};
    T.meta = T.name;
    ms.metadata = new MediaMetadata({
      title: m.title || "", artist: m.artist || "",
      album: NAME,
      artwork: [192, 512].map((n) => ({
        src: "icon-" + n + ".png",
        sizes: n + "x" + n, type: "image/png" })),
    });
  }
  ms.playbackState = T.on ? "playing" : "paused";
  ttsActions({ play: ttsPlay, pause: ttsPause,
    previoustrack: () => ttsSkip(-1),
    nexttrack: () => ttsSkip(1), stop: ttsClose });
}

// the lock screen's buttons (none: null)
function ttsActions(fns) {
  for (const a of TTS_ACTIONS) {
    try {
      navigator.mediaSession.setActionHandler(a,
        fns ? fns[a] : null);
    } catch (e) {
      // a button this browser does not have
    }
  }
}

// the words in the bar: the voice loading, the
// sentence being made, or which sentence
function ttsLabel() {
  if (!T.label) return;
  let s;
  if (T.failed) s = t("tts.err");
  else if (!T.ready && T.got >= 0) {
    s = t("tts.load", T.got);
  } else if (!T.s || T.wait) s = t("tts.wait");
  else s = t("tts.at", T.at + 1, T.s.length);
  T.label.textContent = s;
}

function ttsFail() {
  ttsHalt();
  T.failed = true;
  ttsDraw();
}

// the worker with the voice, started once
function ttsWorker() {
  if (T.worker) return;
  const w = new Worker("tts-worker.js");
  T.worker = w;
  T.got = 0;
  w.onmessage = (e) => {
    const m = e.data;
    if (m.kind === "progress") {
      T.got = Math.floor(m.got * 100 / m.of);
      ttsLabel();
    } else if (m.kind === "ready") {
      T.ready = true;
      T.rate = m.rate;
      ttsLabel();
    } else if (m.kind === "split") {
      if (T.split && T.split.id === m.id) {
        T.split.ok(m.s);
        T.split = null;
      }
    } else if (m.kind === "sound") {
      if (m.key !== T.key) return;
      T.asked.delete(m.k);
      T.sounds.set(m.k, m.pcm);
      if (T.wait && m.k === T.at) ttsNext();
    } else if (m.kind === "error") {
      if (!T.ready) {
        T.worker = null;
        w.terminate();
      }
      T.split?.fail(new Error(m.msg));
      T.split = null;
      ttsFail();
    }
  };
  // its scripts could not be read
  w.onerror = () => {
    if (T.worker === w) T.worker = null;
    w.terminate();
    T.split?.fail(new Error("worker"));
    T.split = null;
    ttsFail();
  };
  w.postMessage({ kind: "load" });
}

// the lines of the translation read, [[line,
// text]]: the part's own, or those of the version
// beside it (fetched if not shown)
async function ttsLines() {
  const of = (lines) => lines.map((parts, i) =>
    [i, parts.join("")]);
  if (T.name === R.opening) return of(R.src);
  await loadPar();
  if (!R.par || !R.par.lines) throw new Error("par");
  return of(R.par.lines);
}

// the sentences' phonemes, made by the worker
function ttsSplit(lines) {
  return new Promise((ok, fail) => {
    const id = (T.split ? T.split.id : 0) + 1;
    T.split = { id, ok, fail };
    T.worker.postMessage({ kind: "split", id,
      lines });
  });
}

// the first sentence of the line at the top of the
// screen
function ttsFrom() {
  const w = R.wpos[topWord()];
  const line = w ? w[0] : 0;
  const k = T.s.findIndex((x) => x[0] >= line);
  return Math.max(0, k);
}

async function ttsPlay() {
  // made in the click, as a phone wants it
  if (!T.ctx) {
    const AC = window.AudioContext
      || window.webkitAudioContext;
    T.ctx = new AC();
  }
  T.ctx.resume();
  T.open = true;
  T.on = true;
  T.failed = false;
  ttsDraw();
  ttsWorker();
  if (!T.s) {
    const name = T.name;
    let s;
    try {
      s = await ttsSplit(await ttsLines());
    } catch (e) {
      if (T.name === name) ttsFail();
      return;
    }
    if (T.name !== name) return;
    T.s = s;
    T.at = ttsFrom();
  }
  if (!T.node) ttsNext();
}

function ttsPause() {
  T.on = false;
  T.ctx?.suspend();
  ttsFlush(true);
  ttsDraw();
}

// play sentence T.at if it is made, ask for the
// next ones
function ttsNext() {
  if (!T.on || !T.s) return;
  if (T.at >= T.s.length) {
    ttsClose();
    return;
  }
  const last = Math.min(T.s.length,
    T.at + 1 + TTS_AHEAD);
  for (let k = T.at; k < last; k++) ttsAsk(k);
  const pcm = T.sounds.get(T.at);
  T.wait = !pcm;
  ttsLight(T.s[T.at][0]);
  ttsLabel();
  if (!pcm) return;
  const buf = T.ctx.createBuffer(1, pcm.length,
    T.rate);
  buf.copyToChannel(pcm, 0);
  const src = T.ctx.createBufferSource();
  src.buffer = buf;
  src.connect(T.ctx.destination);
  src.onended = () => {
    if (T.node !== src) return;
    ttsHeard(src);
    T.node = null;
    T.sounds.delete(T.at);
    T.at++;
    ttsNext();
  };
  T.node = src;
  src.t0 = T.ctx.currentTime;
  src.start();
}

// How long readers listen: the seconds of voice
// played (not paused, not made and waited for),
// per translation read, sent to Firestore as the
// time read is (readFlush() in js/part.js), in
// the map a (readStat() in js/core.js): every
// READ_SEND minutes, and what is left (a minute
// or more) on pause, close, another part, the
// page hidden or left.
let heard = { name: "", sec: 0 };

// src (a sentence, started at src.t0) ended or
// stopped: the time it played
function ttsHeard(src) {
  if (!T.name || !T.ctx) return;
  const sec = Math.min(src.buffer.duration,
    T.ctx.currentTime - src.t0);
  if (!(sec > 0)) return;
  if (heard.name !== T.name) {
    ttsFlush(true);
    heard = { name: T.name, sec: 0 };
  }
  heard.sec += sec;
  ttsFlush(false);
}

// all: send what is left, else only READ_SEND
function ttsFlush(all) {
  const min = Math.floor(heard.sec / 60);
  if (!heard.name || !min) return;
  if (!all && min < READ_SEND) return;
  readStat(heard.name, min, "a");
  heard.sec -= min * 60;
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) ttsFlush(true);
});
window.addEventListener("pagehide",
  () => ttsFlush(true));

function ttsAsk(k) {
  if (T.sounds.has(k) || T.asked.has(k)) return;
  T.asked.add(k);
  T.worker.postMessage({ kind: "say", k,
    key: T.key, ph: T.s[k][1],
    speed: TTS_SPEEDS[T.speed] });
}

// a sentence back or on
function ttsSkip(d) {
  if (!T.s) return;
  const on = T.on;
  ttsHalt();
  T.on = on;
  T.at = Math.max(0, Math.min(T.s.length - 1,
    T.at + d));
  if (on) ttsNext();
  else {
    ttsLight(T.s[T.at][0]);
    ttsLabel();
  }
}

function ttsSpeed() {
  T.speed = (T.speed + 1) % TTS_SPEEDS.length;
  ttsDrop();
  const on = T.on;
  ttsHalt();
  T.on = on;
  ttsDraw();
  if (on) ttsNext();
}

// back to the Listen button
function ttsClose() {
  ttsHalt();
  ttsFlush(true);
  T.open = false;
  T.wait = false;
  ttsLight(-1);
  ttsDraw();
}

// light line (-1: none), its page shown and the
// line kept in view, above the bar
function ttsLight(line) {
  for (const e of document.querySelectorAll(
    ".tts-now")) e.classList.remove("tts-now");
  if (line < 0 || !R.lineEls) return;
  if (!R.lineEls[line] && R.first) {
    showPage(pageOfWord(R.first[line]), false);
    progress();
  }
  let p = R.lineEls[line];
  if (!p) return;
  // the translation's line under the Grabar's, if
  // it is shown there: that is the one heard
  const par = p.nextElementSibling;
  if (T.name !== R.opening && par
    && par.classList.contains("par")) p = par;
  p.classList.add("tts-now");
  const r = p.getBoundingClientRect();
  const top = r.top;
  const cover = T.bar ? window.innerHeight
    - T.bar.getBoundingClientRect().top : 0;
  const lo = bar() + 16;
  const hi = window.innerHeight - cover - 16;
  if (top < lo || r.bottom > hi) {
    window.scrollBy({ top: top - lo - 24,
      behavior: "smooth" });
  }
}
