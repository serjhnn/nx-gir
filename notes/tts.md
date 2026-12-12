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
  rules, run in Python by `piper-tts`
  (`scripts/nxgir_tts.py`): no eSpeak in the
  browser (it would add about 18 MB).
- Sounds to audio: the voice, in the browser, by
  ONNX Runtime Web 1.22.0 (WebAssembly, one
  thread) in a worker, `web/tts-worker.js`. No GPU,
  no server.
- `web/tts/` is not in git: `python3
  scripts/fetch-tts.py` fills it (the voice, its
  config, ONNX Runtime's 3 files: about 75 MB).

```
nxgir_tts.py            /api/tts?name=ashkharhabar/…
  line → spoken() → eSpeak → [[line, phonemes]…]
                               │
js/tts.js (page)  ── phonemes ─▶ tts-worker.js
  plays, lights  ◀── PCM ─────  ONNX Runtime + voice
  the line
```

## The player (`web/js/tts.js`)

- Loaded by `need("tts")` from `book()` when
  `view.tts` is on; `ttsMount()` draws the bar if
  the part, or the version beside it, is under
  `ashkharhabar/` (`ttsName()`).
- Listen: reads from the line at the top of the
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
2. [ ] The published site:
   - `build-site.py` writes
     `data/tts/<part>.json` for every
     `ashkharhabar/` part (`staticApi()` route
     `tts`); `pages.yml` installs `piper-tts` and
     runs `fetch-tts.py`, and the site gets
     `tts/`.
   - `tts/` out of `offline.json` and the
     zip (`NOT_SAVED`, `NOT_OFFLINE`): the worker
     keeps it itself.
   - GitHub Pages: no CSP header there, nothing to
     change; files up to 100 MB are fine.
   - Measure on a real phone: download, the first
     sentence, a page of reading, battery.
3. [ ] The Android app (`app/`): the voice
   downloaded on first Listen, not in the APK.
4. [ ] Smaller: the voice in int8 (about 16 MB);
   only if it still sounds as good.
5. [ ] Better listening: lock-screen controls
   (Media Session), on to the next part at the
   end, the speed kept, reading on with the screen
   off (phones may stop an AudioContext: then an
   `<audio>` element per sentence).
6. [ ] Count it: `tt` in `viewFields()`,
   `VIEW_MAPS` and the rules.
7. [ ] Features page: move
   `features/drafts/read-aloud.*.md` up once it is
   on the site.
8. [ ] Grabar: our own voice (a few hours of
   Grabar read by one reader, fine-tuned once on a
   free GPU, then CPU only), or recordings.
