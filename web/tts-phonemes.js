// Text to the voice's phonemes in the browser
// (notes/tts.md): eSpeak NG built for WebAssembly
// with only the Armenian data (web/vendor/espeak/,
// scripts/build-espeak.sh). Loaded by
// web/tts-worker.js; must give what
// nxgir_tts.sentences() gives (tests/test_tts.py).
"use strict";

// a reference, [Եզեկ. Գ 17] or [Ա Կոր. Զ 1]:
// not read (REF in nxgir_tts.py)
const TTS_REF = new RegExp(
  String.raw`\s*\[[^\][]*\.\s*[Ա-Ֆ]{1,4}\s+`
  + String.raw`\d[\d\s,.;–-]*\]`, "g");

// What of a line is read: no note marks, no
// references, no "· n/N" of a part's title; ""
// for a line with no Armenian word. Equal to
// spoken() in nxgir_tts.py.
function ttsSpoken(line) {
  const text = line.replace(/\s*·\s*\d+\/\d+\s*$/, "")
    .replace(/\[[^\]]{0,6}\]/g, "")
    .replace(TTS_REF, "")
    .split(/\s+/).filter(Boolean).join(" ");
  return /[\u0531-\u0587]/.test(text) ? text : "";
}

// eSpeak's clause ends (espeakbridge.c of
// piper-tts): the mark added after a clause
const TTS_SENT = 0x80000;
const TTS_ENDS = {
  [40 | TTS_SENT]: ".",
  [(40 | 0x2000) | TTS_SENT]: "?",
  [(45 | 0x3000) | TTS_SENT]: "!",
  [20 | 0x1000 | 0x40000]: ",",
  [30 | 0x40000]: ":",
  [30 | 0x1000 | 0x40000]: ";",
};

// the phonemes of each sentence of a text, as
// strings (NFD), as EspeakPhonemizer.phonemize()
// joins them; mod: the started eSpeak module
function ttsSentences(mod, text) {
  const raw = mod.ccall("nx_phonemes", "string",
    ["string"], [text]);
  const out = [];
  let now = "";
  for (const row of raw.split("\n")) {
    if (!row) continue;
    const tab = row.lastIndexOf("\t");
    const term = Number(row.slice(tab + 1));
    // words of another language: (en) marks out
    let ph = row.slice(0, tab)
      .replace(/\([^)]+\)/g, "");
    ph += TTS_ENDS[term] || "";
    const end = (term & TTS_SENT) === TTS_SENT;
    if (!end) ph += " ";
    now += ph.normalize("NFD");
    if (end) {
      out.push(now);
      now = "";
    }
  }
  if (now) out.push(now);
  return out.map((s) => s.trim()).filter(Boolean);
}

// eSpeak started with the Armenian voice
// (its notes, such as a missing English dictionary
// for the name of a mark, are not shown)
async function ttsEspeak(createEspeak, dir) {
  const mod = await createEspeak({
    locateFile: (f) => dir + f,
    print: () => {},
    printErr: () => {},
  });
  if (mod.ccall("nx_init", "number", ["string"],
    ["hy"]) !== 0) {
    throw new Error("eSpeak");
  }
  return mod;
}

if (typeof module === "object") {
  module.exports = { ttsSpoken, ttsSentences,
    ttsEspeak };
}
