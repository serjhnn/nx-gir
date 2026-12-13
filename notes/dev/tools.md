# Terminal reader, OCR, fonts, media, app

Moved from `CLAUDE.md`, word for word.
The curses reader, OCR, limits, the render and
record scripts, the fonts, the reel and the Android
app.

- `scripts/nxgir-cli.py`: commands and the `nxgir>` shell
- `scripts/nxgir_browse.py`: `bookshelf`, a folder
  view of `books/`, `data/` and `interpretations/`
  (the shelves are `SHELVES` in `nxgir-cli.py`;
  curses); folder logic
  is tested in `tests/test_browse.py`
- `scripts/nxgir_reader.py`: the reader; text model at
  the top (tested in `tests/`), curses screen below
- `scripts/nxgir_state.py`: saved positions,
  bookmarks, notes and settings (JSON in
  `~/.local/state/nxgir/`; tests use `NXGIR_STATE`)
- `scripts/nxgir_ui.py`: shared curses helpers; read
  keys with `key()`, it handles terminal resizes
- `scripts/nxgir_logo.py`: logos and gradient colors
- `ocr/`: OCR tooling for scanned books, apart from the
  reader. **Read `ocr/README.md` first**: the commands,
  the results, how to pick it up again. Pillow, numpy and
  `tesseract` (+ `hye`) needed only there. `ocr/run.py`
  (`page`, `eval`, `samples`, `train`, `proxy`, `tune`), the
  package `ocr/nxocr/`, `ocr/results/` (scores and the LLM
  answers, kept), `ocr/models/` (only `hye_grabar`; others
  are made again, not committed); tested in
  `tests/test_ocr.py`. Code in it follows the same limits
  (`ruff format ocr/`); `ocr/cache/` is not in git.
  Rules: score every step with `eval` on held-out pages
  against typed text before keeping it; the word list and
  the LLM pass only suggest (a review list), never rewrite
  unless `--apply`; look at a bad page by eye before
  trusting a number
- `scripts/nxgir_limits.py`: how close the
  repository is to the limits of GitHub and of a
  phone (tested in `tests/test_limits.py`), shown by
  `scripts/check-limits.py` and on the Statistics
  page (`/stats`: `/api/stats`, and
  `data/stats.json` written by `build-site.py`
  with the site's size and build time; the git
  size there is the last in `notes/limits.tsv`). The
  limits, a dated state and a to-do list are in
  `notes/limits.md`.
  The page also shows what can be read aloud
  (`tts()`: the parts of `books/ashkharhabar/`,
  their words, the hours at `TTS_WPM`, the size of
  `web/tts/`; `ttsBlock()` in `js/stats.js`).
  After a new book or a few translated parts, run it
  with `--site --record` (adds a line to
  `notes/limits.tsv`) and update the notes.
  How much browser memory the web reader takes
  (and how to lower it) is in
  `notes/browser-memory.md`, measured with
  `scripts/measure-memory.js` (Playwright, with
  `nxgir web` running); measure it only when the
  user asks, not with every new book. Why the
  papers' texture is drawn once into a tile
  (`bakePaper()` in `js/reader.js`), and what scrolling
  costs with each paper: `notes/paper-texture.md`,
  measured with `scripts/measure-paper.js`
- `scripts/render-logo.py`, `scripts/render-screens.py`,
  `scripts/render-web.py`: regenerate the images in
  `docs/` (the README stays short; the terminal is in
  `docs/terminal.md`, publishing the site in
  `docs/development.md`) after changing the logo, the
  screens or the web pages
- `scripts/record-web.py`, `scripts/record.js`: record
  the video tutorial of the web reader (Playwright for
  Node, ffmpeg; a throwaway state, a fake cursor and
  captions); change the steps in `record.js` after the
  pages change. The video is not kept in git. How to
  run it and the pitfalls: `notes/video.md` (read it
  first)
- `scripts/measure-load.js`, `scripts/serve-pages.js`:
  how soon a page shows its covers, on a phone and a
  desktop (Playwright, network and CPU slowed), the
  real site or two built copies served as GitHub
  Pages does; the numbers so far and how to read
  them: `notes/perf-library.md`
- `scripts/render-font.py`: makes nxGir Bolorgir
  (`web/fonts/bolorgir-400-normal.woff2`), our own
  calligraphic font: Noto's letters written again
  with a broad pen and traced to curves (scipy,
  scikit-image, fonttools, brotli, potracer, only
  there; see `web/fonts/README.md`). OFL, like Noto.
  `bolorgir` in `FONTS` in `js/reader.js`
- `scripts/render-scan-font.py`: makes nxGir
  Dzeragir (`dzeragir` in `FONTS`), a scribe's
  hand: every letter traced from
  `sources/w541/letters/` (Walters Ms. W.541, how
  they were taken in `sources/w541/README.md`);
  capitals are his red initials
  (`sources/w541/capitals/`, step 10 of its
  README), scaled alike (`CAP_H`), widened to
  his weight and slanted to lean like his small
  letters (`LEAN`); small letters
  leaning apart from the rest set right
  (`SLANT`); the digits drawn with his nib by
  `scripts/render-scan-digits.py` (old-style,
  measured pen, rough edges, into `marks/`); those not found yet are the small
  letters bigger; no pen
  letters (`render-font.py`'s `save()` writes it).
  The same run makes nxGir Dzeragir Thin
  (`dzeragirthin`), the strokes `THIN` pixels
  thinner a side (`--thin PX` tries other weights),
  and heavy letters more (`THINNER`: ջ)
- `reel/`: the Instagram Reel on how the fonts
  were made (`nxgir-fonts-reel.mp4`, kept in git at
  the user's asking), drawn on a canvas and recorded
  by `reel/make.sh`; read `reel/README.md` first.
  Captions stay in the top band (Instagram's buttons
  cover the bottom and right). The Library reel
  (`reel/library.sh`, `library.js`: the real page
  recorded on a phone screen, a throwaway state)
  is not kept in git
- `scripts/render-og.py`: makes
  `web/og-image.jpg`, the link preview image
  (`og:image` in `web/index.html`, for LinkedIn
  and others), from the user's poster
  `docs/og-poster.png` (art: kept as given),
  scaled and cut to 1200x630
- `app/`: the Android app (read `app/README.md`
  first): the published site in a WebView
  (Capacitor), every book inside. `app/build.sh`
  builds `app/nxgir.apk` (Android SDK needed; not
  in git), and so does GitHub
  (`.github/workflows/app.yml`: a tag `app-v1.2`
  puts a signed release on the Releases page, the
  Run workflow button makes a test build); its web folder `app/www/` is written by
  `build-site.py --app` (`app_copy()`, tested in
  `tests/test_site.py`). Changed by hand in
  `app/android/`: the Back button
  and the screen's edges under the status bar
  (`MainActivity.java`; a new sticky or fixed bar
  at the top takes `var(--safe-top)` in its `top`,
  one at the bottom `var(--safe-bottom)`) and Auto
  Backup of the
  pages' storage to the user's Google Drive
  (`res/xml/`); icons by `app/icons.py`. The plan
  for a lighter app (books downloaded as needed)
  and its to-do list: `notes/app.md`
