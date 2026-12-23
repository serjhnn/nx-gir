# nx-gir notes for Claude

## Code style

- Max line width is 60 characters in all code
  (Python, shell, config). The code is read on a phone.
- Configured in `pyproject.toml` (ruff) and
  `.editorconfig`.
- Before committing, run:

  ```sh
  ruff format scripts/ tests/
  ruff check scripts/ tests/
  python3 -m pytest
  ```

- The tests run in parallel (`pytest-xdist`,
  `-n auto` in `pyproject.toml`); install it with
  `pip install pytest-xdist` if pytest says
  `unrecognized arguments: -n`.

- `ruff format` cannot split long strings, comments or
  docstrings; shorten or wrap those by hand.
- Text files in `data/`, `grabar/`, `blog/` and
  `interpretations/` are content, not code, and are
  exempt.

## The name

- **Նախագիր**: the Armenian name in all text
  people read (headings, titles, the blog, the
  welcome); inflected as usual (Նախագրի,
  Նախագրից, Նախագրում).
- **նխ՟գիր** (or նխ֊գիր): the short form, as a
  scribe writes it (`նխ` = `նախ` in
  `grabar/abbreviations.tsv`); only where the
  name is explained, beside Նախագիր, and not on
  the web pages (the README explains it); never
  inflected.
- **nxGir**: the English name in text people read
  on the site (pages, blog, timeline), beside
  Նախագիր in the header and footer; shown in the
  accent color (`named()` in `js/core.js` and
  `build-site.py`, class `nxgir`).
- **nx-gir** / **nxgir**: code, commands, file
  names, the repository, nxgir.am.
- The logo is art and stays as drawn (`նղ`);
  don't change it to match.

## Examples

- No sacred words in examples or screenshots
  (God, Jesus, Christ, Lord, holy, Israel,
  Jerusalem: the `sacred` kind in
  `grabar/abbreviations.tsv`, and their forms).
  This covers the README, the web pages, the
  Features page, the blog, help texts and the
  word looked up in `docs/` images. Take an
  everyday word: վրդ → վարդապետ, թգր → թագաւոր.
  The books themselves are quoted as they are,
  and the author cards (`authors/`) may use them.

## Saving tokens

- Detail is in `notes/dev/`: read the file for the
  area you work on before you change it (the table
  below). Don't read whole books, TSVs, minified JS
  or generated JSON: `grep`, `head`, `sed -n`.
- `.ignore` keeps `books/`, `sources/` and other
  bulk out of searches; search them by path when a
  task needs them.
- While working, run only the tests you touched
  (`python3 -m pytest -n 0 tests/test_x.py -x`); the
  whole suite before a commit.

## Layout

- `notes/dev/contents.md`: the reader's Contents
  (☰), `contents()`.
- `notes/dev/data.md`: `books/`, the `grabar/`
  data, Library, translations, authors, blog,
  features, timeline, the fetch scripts.
- `notes/dev/web.md`: `nxgir web`, `web/`,
  routing, languages (and `notes/i18n.md`),
  search (and `notes/search.md`), the book page,
  Reference, `build-site.py`.
- `notes/dev/map-3d.md`: the map, the 3D map, 3D
  models (and `notes/map.md`,
  `blender/README.md`, `notes/noravank.md`).
- `notes/dev/tools.md`: the terminal reader, OCR
  (and `ocr/README.md`), limits, render and
  record scripts, fonts, reel, the Android app
  (and `app/README.md`).
- `notes/tts.md`: reading aloud (the voice,
  eSpeak in the page, the player, the lock
  screen): why, where, how to test, what is open.
  `web/tts/` (the voice, 75 MB) is not in git:
  `python3 scripts/fetch-tts.py` fills it.

Rules that are easy to break:

- `scripts/`: the code (`nxgir-cli.py`, the
  `nxgir_*.py` modules), tested in `tests/`.
- **Never write words of the interface in the
  scripts** (`web/app.js`, `web/js/`): add a key to
  all three languages of `UI` in `web/i18n.js`. Never write
  `location.hash`. No style attributes (the CSP).
- `web/app.js` is split by area into `web/js/`
  (which file holds what: `notes/dev/web.md`); find
  a function with `grep -n "function name("
  web/app.js web/js/*.js`.
- `web/`: plain HTML, CSS, JS, no build step,
  nothing loaded from other sites (but a blog
  post's video, once played, and Google's
  sign-in, `js/account.js`).
- Pairs kept equal (tests check them): `wordKey()`
  and `normalize()`, `loose()` in JS and Python,
  `PAGED` and `PARALLEL`, `bucket()`/`BUCKETS`,
  `KINDS` of the timeline and map.
- `books/grabar/X` and `books/ashkharhabar/X`:
  lines one for one.
- `books/LIBRARY.tsv`: Շնորհալի, Շիրակացի,
  Աստվածաշունչ always last, in that order.
- Every new book: its Contents
  (`tests/test_contents.py`; never edit the text
  to fit), a `LIBRARY.tsv` name, a Timeline line, a
  limits record; a new translated part: a line in
  `books/TRANSLATIONS.tsv` as `machine`.
- `grabar/`: `vocabulary*.tsv` and `forms.tsv` are
  built by scripts, never edited by hand, except
  `vocabulary-claude.tsv` (see `data.md`). A new
  source: a copy in `sources/`, a note in
  `sources/README.md`.
- `interpretations/`: the user's texts, saved
  exactly as given.
- Armenian: what a reader sends the site is
  suggested, not asked: Առաջարկեք, առաջարկել,
  առաջարկ, never Խնդրեք, խնդրել, խնդրանք
  (`notes/i18n.md`).
- Claude's cards in `authors/` are
  `status: machine` until the user reviews them.
- A new feature on the site: a line in
  `features/`.
- Linux and Termux only, no Windows support for now.

## Git

- One developer, no pull requests. Commit and push
  to the session's own branch first, then ask before
  pushing the work to `main`.
