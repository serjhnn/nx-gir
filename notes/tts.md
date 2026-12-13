# Reading aloud (TTS)

Everything about reading aloud: what it does, why
it is built this way, where each piece is, how to
work on it, and what is left. Read this before
changing any of it.

## What the reader sees

- A setting, off by default: Settings → While
  reading → **Read aloud** (`set.tts`), and the
  same switch in the reader's ⚙ card, a row
  "🔈 Read aloud" under the text tiles
  (`ttsRow()`); in the one-line toolbar of a wide
  screen a round 🔈 button, orange when on. All
  set `view.tts` (`nxgir-view`, key `tts`).
- With it on, a part that has an Ashkharhabar
  translation (the part itself under
  `ashkharhabar/`, or the version beside a Grabar
  part) gets a **Listen** button at the bottom,
  above the tab bar. Parts without one get
  nothing, not even the switch in ⚙.
- Listen: the translation is read from the line
  at the top of the screen, sentence by sentence.
  The line heard is lit, its page turned to and
  kept in view (from the Grabar side, the
  translation's line under it).
- The player: ⏮ ⏸/▶ ⏭ (a sentence back, pause,
  on), which sentence ("12 / 340") or the voice's
  download ("Ձայնը՝ 45%"), speed (1×, 1.25×, 1.5×,
  0.8×), ✕ back to Listen.
- On a phone's lock screen and notifications: the
  part, its author, the nxGir icon, ⏮ ⏸ ⏭ and
  stop. It reads on with the screen off (seen on
  the user's phone, 2026-12-12).
- The first Listen downloads the voice (about
  75 MB) once; then it starts in about a second.
- Grabar is not read: the user listened to
  samples (2026-12-12) and found the voice
  "useless" for Grabar, as written and even
  respelled by hand into the traditional reading.

- How long readers listen is counted (for the
  admin only): the seconds of voice played, per
  translation, sent to Firestore as minutes in
  the map `a` of `stats/<day>`, as the time read
  is (`t`): `ttsHeard()`, `ttsFlush()` in
  `js/tts.js`, `readStat(part, min, "a")` in
  `js/core.js`. Shown on `/visits-firebase` as
  "Most listened books", with the time in all.
  Paused or waiting for a sentence is not
  counted.
- The Statistics page (`/stats`) has a Read
  aloud block: the parts that can be heard, their
  words, the hours at 1x (`TTS_WPM` = 140 words a
  minute, measured with piper-tts on 8 samples,
  2026-12-13) and the voice's download
  (`tts()` in `nxgir_limits.py`, `ttsBlock()` in
  `js/stats.js`).

## Why it is built this way

Decisions taken with the user, 2026-12-12:

- **Not OhanTTS** (Metric-AI/OhanTTS-v0.1 on
  Hugging Face, asked about first): 3.3 GB, needs
  a GPU and a server, gated, CC BY-NC.
- **Piper's Armenian voice** instead: 63 MB, runs
  on any CPU, in the browser. Sounds synthetic but
  clear (user: "perfect").
- **Ashkharhabar only**: see above. A Grabar voice
  of our own is the open idea (Plan).
- **No server, no files made by the build**: the
  user asked if the page could turn text into
  sounds itself, so eSpeak NG runs in the page
  too. (A first version had `/api/tts` in
  `nxgir web` and would have needed ~30 MB of
  phoneme files written by `build-site.py`; both
  are gone.)
- **Web Audio + a silent `<audio>` loop**: Web
  Audio plays the sentences without gaps; a phone
  does not count it as media, so a silent loop
  makes it show the lock-screen controls.
- **The switch in ⚙ is a row, not a tile**: the
  user saw variants (a tile, a filled tile, a
  wide button that starts reading, a row like
  Theme) and chose the row with a switch.

## How it works

```
js/tts.js (page)                tts-worker.js
  the translation's lines ──▶   ttsSpoken(): what
                                is read of a line
                                eSpeak NG (WASM):
                                text → phonemes
  [[line, phonemes]] ◀──────
  "say" a sentence ─────────▶   ids → the voice
                                (ONNX Runtime Web)
  plays it (Web Audio),  ◀───   PCM, 22 kHz
  lights its line
```

- **The voice**: davit312's piper-TTS-Armenian
  (GPL 2.0), published in Piper's voices as
  `hy_AM-gor-medium` (one male speaker, 22 kHz,
  63 MB ONNX). Fetched from
  `rhasspy/piper-voices`, pinned by commit and
  SHA-256 (`scripts/fetch-tts.py`).
- **Text to phonemes**: eSpeak NG's Armenian rules
  (`hy`), built for WebAssembly with only the
  Armenian data (`web/vendor/espeak/`: espeak.js
  64 KB, espeak.wasm 1 MB, 0.5 MB compressed).
  The voice was trained on these exact phonemes,
  so it must be the eSpeak commit piper-tts pins
  (`724808c5…`, 2026-04-06). About 1 million
  characters a second.
- **Phonemes to sound**: the voice in ONNX Runtime
  Web 1.22.0 (WebAssembly, one thread, no GPU).
- **One worker** (`web/tts-worker.js`) does both,
  so scrolling stays smooth. "split" (a part's
  lines to sentences) does not wait for the voice
  to download; "say" (a sentence to sound) goes
  one at a time, in order.
- **Ahead**: `TTS_AHEAD` (2) sentences are made
  while one plays; each sound message carries
  `key`, raised when what was made is dropped
  (speed changed, another part).
- **Speed** is the voice's `length_scale` (not a
  playback rate), so the pitch stays.

## Where things are

- `web/js/tts.js`: The player (lazy, `LAZY.tts`):
  bar, queue, highlight, Media Session, silent loop
- `web/tts-worker.js`: The worker: eSpeak + the
  voice; the voice's files kept in the Cache API
  `nxgir-tts-1`
- `web/tts-phonemes.js`: `ttsSpoken()`,
  `ttsSentences()`, `ttsEspeak()`: eSpeak's clauses
  read as piper-tts reads them; also `require()`d by
  the tests
- `web/vendor/espeak/`: eSpeak NG for the browser
  (in git), its README (license, source)
- `web/tts/`: The voice, its config, ONNX Runtime
  Web's 3 files, `VOICE.md`. **Not in git**
- `web/tts-silence.wav`: 6 s of silence, 8 kHz
  8-bit, 48 KB (lock-screen controls)
- `js/reader.js`: `view.tts`; `ttsRow()`,
  `ttsCan()`, `ttsToggle()` (the switch in ⚙)
- `js/part.js`: `book()`: `need("tts")` →
  `ttsMount()` when on; `window.ttsStop()` on
  another part and in `clearReading()`; `R.media`
  (lock screen's title, author)
- `js/core.js`: `TTS_ON`; icons `play`, `pause`,
  `skipback`, `skipnext` (`horn` = 🔈)
- `js/offline.js`: The switch in Settings (only if
  `TTS_ON`)
- `js/news.js`: About page credits: `ab.voice.*`,
  `VOICE_LINKS`
- `web/i18n.js`: `set.tts`, `set.ttsnote`, `tts.*`,
  `ab.voice.*` (hy, en, ru)
- `web/style.css`: `.tts` (bar), `.tts-now` (line
  lit), `.tts-row` (switch), `.ab-links`
- `web/sw.js`: `TTS`, `TTS_DIR`: leaves `tts/` and
  `nxgir-tts-…` alone
- `scripts/fetch-tts.py`: Fills `web/tts/` (pinned,
  checked by SHA-256)
- `scripts/build-espeak.sh`: Rebuilds
  `web/vendor/espeak/`
- `scripts/espeak/nxgir_espeak.c`: The C wrapper:
  `nx_init()`, `nx_phonemes()`
- `scripts/nxgir_tts.py`: The same in Python with
  piper-tts: the reference the tests compare with
- `tests/test_tts.py`: `spoken()` = `ttsSpoken()`;
  the browser's eSpeak = piper-tts on every 15th
  line of every Ashkharhabar book
- `scripts/build-site.py`: `NXGIR_TTS` in
  `static.js` when `tts/` has the voice; `tts/` in
  `NOT_OFFLINE`
- `.github/workflows/pages.yml`: Runs
  `fetch-tts.py`, `web/tts` kept by actions/cache
  (key: the script's hash)
- `features/features.*.md`: "Read aloud"

## Working on it

- **Set up** (once a session):
  `python3 scripts/fetch-tts.py` (75 MB into
  `web/tts/`), `pip install piper-tts` (for
  `tests/test_tts.py`; without it the comparison
  tests are skipped). Then `./nxgir web` works.
- **Try it in a browser**: Playwright, a phone
  (`devices['Pixel 7']`), set
  `localStorage["nxgir-view"] = '{"tts":true}'`,
  open a part with a translation, e.g. `/hy/read/`
  + `ashkharhabar/anania-shirakatsi/`
  + `2-ampoc-nshanac/01.txt`, click `.tts-listen`,
  wait for `.tts-at` to read "n / m". The page's
  state is the global `T`. Lock-screen buttons:
  wrap
  `navigator.mediaSession.setActionHandler` in an
  init script to catch the handlers, then call
  them. Headless Chromium plays the audio (no one
  hears it): the user is the judge of the sound.
- **Mock-ups** of a new look: inject DOM and CSS
  in Playwright with `bypassCSP: true` (the page's
  CSP blocks injected styles), no code changed.
- **The published copy**: `build-site.py <dir>`
  (about 430 MB with the voice) and
  `node scripts/serve-pages.js <dir> 8090`
  (HTTPS: start Chromium with
  `--ignore-certificate-errors`); the service
  worker runs there. `/hy/settings` gives a 404
  first: normal, `404.html` opens the page.
- **Rebuild eSpeak** (only to change the wrapper,
  the data or the commit):
  `sh scripts/build-espeak.sh [work dir]`. Needs
  piper-tts installed (its `espeak-ng-data` is
  copied), git, cmake, make and about 1.5 GB of
  disk for Emscripten 4.0.10. Then run
  `tests/test_tts.py`: it must still match.
- **Disk**: the container's disk is small; the
  site build, Emscripten and the voice fill it.
  Delete what is done with (a built site, the
  Emscripten work dir) before a full test run.

## Rules easy to break

- `web/tts/` stays out of git (`.gitignore`); the
  site gets it from `fetch-tts.py`. A new voice or
  ONNX Runtime: new URL and SHA-256 there (and the
  sizes in `SIZES` of `tts-worker.js`, for the
  progress), and the cache name `TTS_CACHE`
  raised so readers fetch the new one.
- eSpeak in the page must give exactly what
  piper-tts gives: same commit as piper-tts pins
  (`build-espeak.sh`), data from the installed
  piper-tts, and `tests/test_tts.py` passing.
  `ttsSpoken()` (JS) = `spoken()` (Python).
- `TTS_ON`: the switch, the row and the button
  only where the voice is (published site,
  `nxgir web`); not in the Android app or the
  offline zip, which leave `tts/` out.
- `sw.js` must neither keep `tts/` (75 MB twice)
  nor delete or "warm" the `nxgir-tts-…` cache on
  a new build (it would download the voice again).
- The silent loop and Media Session live in
  `ttsSession()`, called by every `ttsDraw()`:
  any new state must go through `ttsDraw()`.
- In the wide one-line toolbar the 🔈 button must
  stay as small as the other tools: a wider one
  folded the toolbar into the ⚙ card at 1400 px
  (`fit()` in `js/reader.js`).
- No words in the scripts: all in `UI` of
  `web/i18n.js` (names in `VOICE_LINKS` are names).
- eSpeak's `wctype.h` needs one patch for
  Emscripten (read `wchar.h` first), in
  `build-espeak.sh`.
- The lit line and the page turns assume the
  Grabar and Ashkharhabar parts are line for line
  (a rule of `books/` anyway).

## Licenses

- The voice: davit312/piper-TTS-Armenian, GPL 2.0
  (the voice itself, not only its data). Served
  unchanged, credited with a link (About page).
- eSpeak NG: GPL 3; built with a one-line change
  and only the Armenian data; the build and the
  source's address are in the repository
  (`web/vendor/espeak/README.md`).
- ONNX Runtime Web: MIT.
- The user was told this is not legal advice; it
  does not make the rest of nxGir GPL (separate
  files).

## Measured

- Headless Chromium, 4 CPUs, files local: first
  sentence ~3 s after Listen; a sentence is made
  several times faster than it is spoken.
- The live site (2026-12-12), first time, with the
  75 MB download: first sentence after 6.7 s.
- eSpeak in WASM: 637,000 characters in 0.6 s.
- Not measured yet: a real phone's download,
  first sentence, battery.

## Plan

1. [x] Engine and player in `nxgir web`.
2. [x] eSpeak in the page: no server, any text.
3. [x] The published site, credits, Features.
4. [x] Hidden under the More menu (it covered it).
5. [x] Lock-screen and notification controls. If a
   phone shows none: play each sentence through
   an `<audio>` instead of Web Audio.
6. [x] The switch in the reader's ⚙ card.
7. [ ] On to the next part at the end; the speed
   kept (now it resets to 1×).
8. [ ] The Android app (`app/`): the voice
   downloaded on first Listen, not in the APK.
9. [ ] Smaller: the voice in int8 (about 16 MB),
   only if it sounds as good (the user listens).
10. [ ] Count it: `tt` in `viewFields()`,
    `VIEW_MAPS` and the rules.
11. [ ] Word by word: light the words as they are
    read (the voice gives no timings; would need
    a voice with alignments).
12. [ ] Grabar: a voice of our own (a few hours of
    Grabar read by one reader with permission,
    fine-tuned once on a free GPU, then CPU only),
    or human recordings of chosen parts.
