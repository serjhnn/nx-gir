# Reading aloud (TTS)

The reader can read a part aloud: Settings → While
reading → **Read aloud** (off by default). With it
on, a part that has an Ashkharhabar translation
gets a **Listen** button at the bottom, above the
tab bar. Grabar is not read: the voice knows only
modern Armenian (samples, 2026-12-12: "useless"
for Grabar, even respelled).

## The engine

- Voice: Piper's `hy_AM-gor-medium` (one male
  speaker, 22 kHz, 63 MB ONNX), from
  `rhasspy/piper-voices` on Hugging Face, pinned by
  commit and SHA-256 in `scripts/fetch-tts.py`.
  Model card: `web/tts/VOICE.md` (its dataset,
  `davit312/piper-TTS-Armenian`, is GPL 2.0).
- Text to sounds (phonemes): eSpeak NG's Armenian
  rules, in the browser: eSpeak NG built for
  WebAssembly with only the Armenian data
  (`web/vendor/espeak/`, 1 MB, 0.5 MB compressed;
  `scripts/build-espeak.sh`, the commit piper-tts
  pins, so the sounds are the ones the voice was
  made for). `web/tts-phonemes.js` reads its
  clauses as piper-tts does; `scripts/nxgir_tts.py`
  does the same in Python, and
  `tests/test_tts.py` checks both give the same
  (every 15th line of every Ashkharhabar book).
  About 1 million characters a second.
- Sounds to audio: the voice, by ONNX Runtime Web
  1.22.0 (WebAssembly, one thread). No GPU, no
  server: both run in a worker,
  `web/tts-worker.js`.
- `web/tts/` is not in git: `python3
  scripts/fetch-tts.py` fills it (the voice, its
  config, ONNX Runtime's 3 files: about 75 MB).

```
js/tts.js (page)
  the translation's lines ──▶ tts-worker.js
                               eSpeak → phonemes
  plays, lights  ◀── PCM ───  voice (ONNX Runtime)
  the line
```

## The player (`web/js/tts.js`)

- Turned on in Settings, or by the switch Read
  aloud in the reader's ⚙ card (`ttsRow()`,
  `ttsCan()`, `ttsToggle()` in `js/reader.js`; on
  a wide screen's one-line toolbar a round 🔈
  button, no wider, or the line folds sooner): the
  same `view.tts`. It is there only where reading
  aloud can read.

- Loaded by `need("tts")` from `book()` when
  `view.tts` is on; `ttsMount()` draws the bar if
  the part, or the version beside it, is under
  `ashkharhabar/` (`ttsName()`).
- Listen: the translation's lines (the part's
  own, or the version beside it, `ttsLines()`) go
  to the worker, which gives back the sentences'
  phonemes (`ttsSplit()`). It reads from the line
  at the top of the
  screen (`ttsFrom()`), sentence by sentence;
  `TTS_AHEAD` (2) sentences are made ahead while
  one plays. The line heard is lit (`.tts-now`),
  its page turned to and kept in view; with the
  Grabar open, the translation's line under it.
- The bar: ⏮ ⏸/▶ ⏭, which sentence (or the
  voice's download in %), speed (1, 1.25, 1.5,
  0.8: the voice's `length_scale`), ✕ back to
  Listen. Above the tab bar while it is shown;
  hidden under the word panel, a selection's
  search and the keyboard.
- The voice is fetched once, with its progress,
  and kept in the Cache API (`nxgir-tts-1`), not
  in the service worker's caches.
- `nxgir web` allows WebAssembly in its CSP
  (`'wasm-unsafe-eval'`).

Measured here (headless Chromium, 4 CPUs): the
first sentence plays about 3 s after Listen with
the files local; a sentence is made several times
faster than it is spoken.

## Plan

1. [x] Engine and player in `nxgir web` (this).
2. [x] eSpeak in the page: no server, no files
   made by the build; any text can be read.
3. [x] The published site: `pages.yml` runs
   `fetch-tts.py` (kept by actions/cache), so the
   site gets `tts/`, and `static.js` gets
   `NXGIR_TTS` (`TTS_ON` in `js/core.js`: the
   switch and the button only where the voice is).
   `tts/` is out of `offline.json`, the zip and
   the app (`NOT_OFFLINE`). `sw.js` neither keeps
   `tts/` nor drops the cache `nxgir-tts-...` of
   the worker on a new build. Credits on the About
   page (`ab.voice.*`, `VOICE_LINKS` in
   `js/news.js`). Tested on a built copy with
   `scripts/serve-pages.js`. Still to do: measure
   on a real phone (download, the first sentence,
   a page of reading, battery).
4. [ ] The Android app (`app/`): the voice
   downloaded on first Listen, not in the APK.
5. [ ] Smaller: the voice in int8 (about 16 MB);
   only if it still sounds as good.
6. Better listening:
   - [x] Reading on with the screen off (seen on
     a phone, 2026-12-12).
   - [x] Lock-screen and notification controls
     (Media Session, `ttsSession()`): the part,
     its author, ⏮ ⏸ ⏭, stop. Web Audio is not
     media to a phone, so a silent loop
     (`web/tts-silence.wav`, 6 s, 48 KB) plays in
     an `<audio>` while reading. If a phone still
     shows nothing: play each sentence through an
     `<audio>` instead of Web Audio.
   - [ ] On to the next part at the end; the speed
     kept.
7. [ ] Count it: `tt` in `viewFields()`,
   `VIEW_MAPS` and the rules.
8. [x] Features page: "Read aloud".
9. [ ] Grabar: our own voice (a few hours of
   Grabar read by one reader, fine-tuned once on a
   free GPU, then CPU only), or recordings.
