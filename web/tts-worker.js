// Reading aloud (notes/tts.md), away from the page
// so scrolling stays smooth: eSpeak NG turns the
// text into phonemes (tts-phonemes.js), and Piper's
// Armenian voice, run by ONNX Runtime Web, turns
// them into sound. The voice's files (web/tts/,
// scripts/fetch-tts.py) are fetched once and kept
// in the cache TTS_CACHE.
//
// Messages in: {kind: "load"}, {kind: "split", id,
// lines: [[line, text]]}, {kind: "say", k, key, ph,
// speed}. Out: {kind: "progress", got, of},
// {kind: "ready", rate}, {kind: "split", id, s:
// [[line, phonemes]]}, {kind: "sound", k, key,
// pcm}, {kind: "error", msg}. Sentences are made
// one at a time, in the order asked; a split does
// not wait for the voice.
"use strict";

const DIR = new URL("tts/", self.location).href;
const VOICE = "hy_AM-gor-medium";
const TTS_CACHE = "nxgir-tts-1";
const ESPEAK = new URL("vendor/espeak/",
  self.location).href;
importScripts(DIR + "ort.wasm.min.js",
  ESPEAK + "espeak.js", "tts-phonemes.js");

let config = null;
let session = null;
let loading = null;

// a file of web/tts/, from the cache or the
// network; big ones tell their progress (done is
// what the files before it had)
async function file(name, done, total) {
  const url = DIR + name;
  let cache = null;
  try {
    cache = await caches.open(TTS_CACHE);
    const hit = await cache.match(url);
    if (hit) return hit.arrayBuffer();
  } catch (e) {
    cache = null;
  }
  const r = await fetch(url);
  if (!r.ok) throw new Error(name + ": " + r.status);
  const parts = [];
  let got = 0;
  const reader = r.body.getReader();
  for (;;) {
    const { done: end, value } = await reader.read();
    if (end) break;
    parts.push(value);
    got += value.length;
    if (total) {
      postMessage({ kind: "progress",
        got: done + got, of: total });
    }
  }
  const blob = new Blob(parts);
  if (cache) {
    try {
      await cache.put(url, new Response(blob));
    } catch (e) {}
  }
  return blob.arrayBuffer();
}

// the sizes of the two big files, for the progress
const WASM = "ort-wasm-simd-threaded.wasm";
const SIZES = { wasm: 11210254, onnx: 63511038 };

async function load() {
  const all = SIZES.wasm + SIZES.onnx;
  const json = await file(VOICE + ".onnx.json");
  config = JSON.parse(new TextDecoder()
    .decode(json));
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.wasmPaths = DIR;
  ort.env.wasm.wasmBinary = await file(WASM, 0, all);
  const model = await file(VOICE + ".onnx",
    SIZES.wasm, all);
  session = await ort.InferenceSession.create(
    new Uint8Array(model),
    { executionProviders: ["wasm"] });
  postMessage({ kind: "ready",
    rate: config.audio.sample_rate });
}

// phonemes to the voice's numbers: ^, then each
// phoneme and a pad, then $ (phonemes_to_ids() of
// piper)
function ids(ph) {
  const map = config.phoneme_id_map;
  const out = [...map["^"], ...map["_"]];
  for (const c of ph) {
    if (!map[c]) continue;
    out.push(...map[c], ...map["_"]);
  }
  out.push(...map["$"]);
  return out;
}

async function say(m) {
  const { ph, speed } = m;
  const x = ids(ph);
  const inf = config.inference;
  const feeds = {
    input: new ort.Tensor("int64",
      BigInt64Array.from(x, BigInt), [1, x.length]),
    input_lengths: new ort.Tensor("int64",
      BigInt64Array.from([BigInt(x.length)]), [1]),
    scales: new ort.Tensor("float32",
      Float32Array.from([inf.noise_scale,
        inf.length_scale / (speed || 1),
        inf.noise_w]), [3]),
  };
  const out = await session.run(feeds);
  const pcm = out[session.outputNames[0]].data;
  postMessage({ kind: "sound", k: m.k,
    key: m.key, pcm }, [pcm.buffer]);
}

// the lines of a part as sentences of phonemes
let espeak = null;
async function split(m) {
  espeak = espeak || ttsEspeak(createEspeak, ESPEAK);
  const mod = await espeak;
  const s = [];
  for (const [line, text] of m.lines) {
    const t = ttsSpoken(text);
    if (!t) continue;
    for (const ph of ttsSentences(mod, t)) {
      s.push([line, ph]);
    }
  }
  postMessage({ kind: "split", id: m.id, s });
}

let queue = Promise.resolve();
onmessage = (e) => {
  const m = e.data;
  if (m.kind === "split") {
    split(m).catch((err) => {
      espeak = null;
      postMessage({ kind: "error",
        msg: String(err && err.message || err) });
    });
    return;
  }
  queue = queue.then(async () => {
    if (m.kind === "load") {
      loading = loading || load();
      await loading;
    } else if (m.kind === "say") {
      await loading;
      await say(m);
    }
  }).catch((err) => {
    if (m.kind === "load") loading = null;
    postMessage({ kind: "error",
      msg: String(err && err.message || err) });
  });
};
