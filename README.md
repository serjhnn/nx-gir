<p align="center">
  <img src="docs/logo-hy.svg" alt="նղ֊գիր logo">
</p>

# nx-gir

**A terminal book reader built for Grabar (Classical Armenian) texts.**

nx-gir, in Armenian **Նախագիր**, is a book reader that runs in the terminal.
The name is written the way a scribe would write it: *նխ՟* is the manuscript
abbreviation of *նախ*, "first", and *գիր* is "letter, script"; read in full,
*նխ՟գիր* is *Նախագիր*. Its main goal is to make old Armenian texts easier to read: Grabar
books, early printed editions, and scanned manuscripts. It also turns scanned
PDFs and images into plain text, so a page photo can be read like any other book.

> **Status:** early planning. This README describes what the project is meant to do.
> None of it is implemented yet.

## Goals

### 1. Terminal reader

- Read `.txt`, `.md`, `.epub`, and text-based `.pdf` files in the terminal
- Full Unicode Armenian rendering, including classical punctuation
  (`։ ՝ ՛ ՞ ՜`) and ligatures (`և`, `ﬓ ﬔ ﬕ ﬖ ﬗ`)
- Pagination, search, bookmarks, and remembering where you stopped
- Keyboard-driven navigation

### 2. Scan → text (OCR)

- Convert scanned PDFs and images (`.png`, `.jpg`, `.tiff`) to `.txt` files
- Uses [Tesseract](https://github.com/tesseract-ocr/tesseract) with Armenian
  (`hye`) language data
- Image cleanup before OCR (grayscale, binarization, deskew) for old, worn prints
- Post-OCR cleanup tuned for Armenian: normalizing ligatures and fixing common
  misread characters

### 3. Grabar reading aids (the main feature)

Tools that help a modern reader through a Classical Armenian text:

- **Abbreviation expansion.** Expand common abbreviations and *nomina sacra*
  marked with the abbreviation sign `՟` (e.g. `վ՟րդ` → `վարդապետ`, `թ՟գր` → `թագաւոր`).
- **Modern spelling view.** Show the text in reformed (modern Eastern Armenian)
  orthography next to the classical one (e.g. `յոյս` → `հույս`, `իւր` → `յուր`).
  This is approximate and rule-based, and the original text is always kept.
- **Transliteration.** Show the text in Latin script using the Hübschmann–Meillet
  scheme, the standard in Classical Armenian scholarship.
- **Glossary lookup.** Look up a Grabar word under the cursor, with basic
  handling of case endings and articles (`-ոյ`, `-աց`, `-ոց`, `-աւ`, `-ս/-դ/-ն`, …).
  Ships with a small starter glossary and can load your own dictionaries (TSV).
- **Armenian numerals.** Convert letter-numerals (`Ա`=1 … `Ք`=9000) to Arabic
  numbers, and convert dates in the Armenian era (*թուին*, +551) to AD years.
  Useful for chapter numbers, verses, and manuscript colophons.
- **Punctuation guide.** Explain classical punctuation marks inline.

## Planned usage

```sh
# open the interactive nxgir shell ('help' lists the
# commands, Tab completes them, 'exit' quits)
./nxgir

# or run a single command directly, e.g. browse the
# books in books/ and data/ by folder (Enter opens,
# h goes up, / searches, q quits)
./nxgir bookshelf

# print the book list instead of browsing it
./nxgir bookshelf --plain

# print the logo: hy (default), hy-upright, hy-block, en
./nxgir banner en

# read a book
./nxgir read book.txt

# OCR a scanned PDF or image into a text file
./nxgir ocr scan.pdf -o scan.txt --lang hye

# Grabar helpers: list the abbreviations of old
# manuscripts, or expand one (վրդ, ՎՐԴ and վ՟րդ all work);
# a joined յ-, ի-, զ- or ց- is split off: յա՟մ →
# յամենայն, իվ՟ր → ի վերայ
./nxgir grabar abbr
./nxgir grabar abbr վ՟րդ
./nxgir grabar abbr յա՟մ
./nxgir grabar abbr իվ՟ր

# what a word means, from the Old Armenian entries of
# Wiktionary; inflected forms, a joined զ-, յ-, ց- and
# the articles -ս, -դ, -ն work: լուսնի → լուսին
./nxgir grabar word զլուսինն

# the same in Armenian, from the Armenian Wiktionary
# (modern Armenian entries, matched to the Grabar
# spelling): թագաւոր (թագավոր) · գոյական
./nxgir grabar word --hy թագաւորի

# print the notes written in the reader (all books, or
# those whose path has the text given)
./nxgir notes
./nxgir notes matthew

# read in a web browser on this computer, at
# http://localhost:8088/ (see "Web reader" below)
./nxgir web
./nxgir web --port 8000
./nxgir grabar modernize text.txt
./nxgir grabar translit text.txt
./nxgir grabar numeral ՌՄԾ
```

## Books

The bookshelf shows the texts in three folders:

- `books/`: the library, in Grabar: the four Gospels
  and Psalm 118 from the Venice 1895 Bible
  (`books/grabar/bible/`) and three works
  of Grigor Tatevatsi from Digilib
  (`books/grabar/grigor-tatevatsi/`, in parts); and
  Psalm 118 in the Eastern Armenian translation of
  Holy Etchmiadzin, 1994
  (`books/ashkharhabar/bible/`); see
  `books/SOURCES.md`.
- `data/`: short test texts; see `data/SOURCES.md`.
- `interpretations/`: our own texts on the books, in
  Russian (`ru/`), English (`en/`) and Armenian
  (`hy/`); see
  `interpretations/README.md`. In `.md` files the
  reader hides the Markdown marks (`#`, `>`, `*`,
  links).

The bookshelf shows them as folders (`grabar/`,
`interpretations/`, `test/`, …), with the number of
books in each:

| Key | Action |
|-----|--------|
| `j` `k` / `↓` `↑`, `g` `G`, `PgUp` `PgDn` | move |
| `Enter` / `l` / `→` | open the folder or book |
| `h` / `←` / `Backspace`, or `..` | up one folder |
| `/` then `n` `N` | find a book by name in any folder |
| `T`, `d` | theme, dim (as in the reader) |
| `q` | quit |

Going up puts the cursor back on the folder you came
from, and the bookshelf reopens in the folder you were
last in. `./nxgir bookshelf --plain` prints every book
with its full path.

More books of the 1895 Bible can be added with
`scripts/fetch-bible.py` (see its help and
`books/SOURCES.md` for the commands used).

## Reader keys

<p align="center">
  <img src="docs/screen-list.png" width="340"
       alt="The bookshelf in the sepia theme">
  <img src="docs/screen-reader.png" width="340"
       alt="The reader on a phone-size screen, with the
            references panel for the word էր open below">
</p>

Pressing Enter on a book in the bookshelf opens it in
the reader.
The text wraps to the screen and re-wraps when the
window size changes. Lines are centered, in a column at
most 70 characters wide in the middle of the screen, with
an empty margin of 10% of the width on the left and right
(`z` changes it).
Lines are double-spaced (an empty row between them),
since a terminal can't change its own line height. One
word is under the cursor.

| Key | Action |
|-----|--------|
| `w` `b` / `l` `h` / `→` `←` | next / previous word |
| `j` `k` / `↓` `↑` | word on the next / previous line |
| `0` `$` | first / last word on the line |
| `g` `G` | first / last word of the book |
| `space` / `Ctrl-f` `Ctrl-b` / `PgDn` `PgUp` | page down / up |
| `/` then `n` `N` | find a word, next / previous match |
| `s` | references: every place the word appears |
| `a` | abbreviation: what the word may stand for (as `nxgir grabar abbr`); if it is none, what the word means (as `nxgir grabar word`) |
| `A` | the same, with the meaning in Armenian (as `nxgir grabar word --hy`); if there is no Armenian one, the English one. In the panel, `a` and `A` switch between English and Armenian |
| `p` | panel place: auto, always below, always beside |
| `c` | lines centered (default) or left-aligned |
| `L` | line spacing: double (default) → triple → single |
| `z` | margins: normal 10% (default) → wide 15% → widest 20% → narrow 5% → none; the 70-character column narrows or widens with them |
| `T` | choose a theme (`j`/`k` try it on the page, `Enter` keep, `q` cancel) |
| `d` | dim the text: normal → dim → dimmer (also in the bookshelf) |
| `m` | bookmark the word (again to remove); `*` in the top line marks it |
| `M` | list bookmarks (`j`/`k` preview, `Enter` go, `x` delete, `q` close) |
| `O` | add a note to the sentence under the cursor (the sentence is underlined; `Enter` saves, `Esc` cancels); `•` in the margin and the top line marks a sentence with notes |
| `o` | list the notes of the book (`j`/`k` preview, `Enter` go, `e` edit, `x` delete after a `y`/`n` question, `q` close) |
| `q` | back to the list |

A sentence ends at `։` (not at the middle stop `.`)
or at an empty line, so a heading is a sentence of its
own, and a sentence may run over several lines. A note
keeps the place of its sentence and its first words;
if the book file is changed later, the note finds its
sentence again by those words.

In the references panel, `j`/`k` move through the places
(the text follows), `Enter` goes there, and `q` returns
to where you were. The panel opens beside the text on
wide screens (90+ columns) and below it on narrow ones,
and moves when the window is resized or the phone is
rotated. Matching ignores case and the marks
`՛ ՜ ՞`, and treats `և` and `եւ` as the same.

<p align="center">
  <img src="docs/screen-wide.png"
       alt="The reader on a wide screen, with the
            references panel beside the text">
</p>

The reader remembers where you stopped in each book and
opens it there next time; the bookshelf shows how far
you've read (`37%`). Bookmarks, notes, the theme, the dim level,
centering, line spacing, margins and the panel place
are remembered too. All of
it is kept in `~/.local/state/nxgir/state.json` on your
device (not in the repo); set `NXGIR_STATE` to use
another file. If the file is damaged, nxgir starts fresh
and keeps the old one as `state.bad`.

Themes:

| Theme | Look |
|-------|------|
| sepia (default) | old book: cream paper, brown ink, red headings |
| night | dark page for the evening |
| gold | gold on deep red, like the logo |
| paper | black ink on white |
| tuff | pink Armenian tuff stone |
| ink | pale letters on deep blue |
| plain | the terminal's own colors |

<p align="center">
  <img src="docs/screen-themes.png"
       alt="The reader in the sepia, night, gold, paper,
            tuff and ink themes, with the theme list open">
</p>

The colored themes need a 256-color terminal, which
Termux and most terminals are; otherwise plain is used.
In the bookshelf, `T` steps to the next theme. To start
in another theme, set `NXGIR_THEME`, e.g.
`NXGIR_THEME=night ./nxgir`.

The font is chosen by the terminal, not by nx-gir. In
Termux, use the Termux:Styling add-on (long-press →
More → Style → Choose font) or copy a monospace `.ttf`
to `~/.termux/font.ttf` and run `termux-reload-settings`.
Pick a font that has Armenian letters, such as DejaVu
Sans Mono.

## Web reader

<p align="center">
  <img src="docs/web-light.png" width="300"
       alt="The web reader on a phone in the light
            theme, with the word է looked up">
</p>
<p align="center">
  <img src="docs/web-dark.png"
       alt="The web reader on a wide screen in the
            dark theme, with the notes beside the text">
</p>

`./nxgir web` opens the same library in a web browser:
the bookshelf, the reader, and the Grabar helpers. Open
the address it prints (`http://localhost:8088/`). On
Termux, run it there and open the address in the
phone's browser.

- **Tap a word** to see what it may be short for, its
  meaning in English or Armenian, and how many times it
  is in the book (‹ › or `n` / `N` step through them).
- **★ Bookmark** a word, or **✎ Add note** to its
  sentence; the bar at the top lists them.
- **Where you stopped** is saved as you scroll.
- **⇆ Parallel**: a book with a version in another
  language folder (the same path under `grabar/` and
  `ashkharhabar/`) is shown with it, line by line:
  beside it on a screen at least 640 pixels wide
  (a computer, an open folding phone, a phone on
  its side), each line under its pair on a phone. On a
  wide screen the button beside **Parallel** puts
  each line under its pair there too, as on a phone
  (tap again for side by side). The name of the
  other version, above the text, opens it.
- **A− / A+** make the text smaller or bigger; the
  buttons beside them center it and space the lines
  (each tap more, then back to normal), the
  **↔** button spreads the text across the whole
  width of the screen instead of a column (for an
  open folding phone; tap again for the column),
  and the **font list** picks the font of the text by name:
  Arian Grqi (the default) and Arian AMU Serif,
  Armenian book fonts; Noto Serif; the decorative
  old print face Faulmann; the calligraphic
  Geghagrutyun; Tumanian's Handwriting, made from
  Hovhannes Tumanyan's hand; or the old style book
  fonts EB
  Garamond and Old Standard (with the classical
  Armenian letters of FreeSerif). The rest of the
  page keeps its own font. The fonts come with the
  pages (`web/fonts/`), so they work offline. Each
  browser
  keeps its own choice, so a phone and a computer can
  differ. The editor uses the same size and spacing,
  and the word panel grows and shrinks with the text.
- **Your interpretations** can be written here:
  **Edit text** on a text in `interpretations/`, or
  **+ New text** in that folder (in Russian, English
  or Armenian). Texts are saved
  exactly as typed (Ctrl+S saves); a file changed on
  disk meanwhile (by a `git pull`, say) is never
  overwritten. Only `interpretations/` can be changed,
  and committing the changes is left to you.
- **Light, dark and black** themes: the button at
  the top right steps through them (black is dark on
  a fully black background, for OLED screens and
  reading at night); until you pick one, the page
  starts in your system's light or dark.

- **Phone view**: on a wide screen, the phone button
  at the top right shows the pages as on a phone, in
  a column a phone wide: parallel lines one under
  the other, the word panel at the bottom, the text
  tools behind the settings button. Tap it again for
  the wide view; each browser keeps its choice. On
  a phone the button is hidden.
- **Continue reading**: the top of the library
  shows the last three books you opened, newest
  first, with how far you got and when; tap one to
  go on where you stopped. **Readings** (the link
  under it and under the library, or `/recent`)
  lists all of them. The × of a book takes it off
  the list (where you stopped stays; reading it
  again brings it back). `nxgir web` takes them from
  the saved state, so the terminal reader's books
  are there too; on nxgir.am each browser keeps its
  own.
- **Timeline** (the link under the library, or
  `/timeline`): the main steps of the project,
  newest first, with filters by kind and what comes
  next; the newest three are also in the welcome
  above the library, under **Ի՞նչ փոփոխություններ կան
  կայքում։** They
  come from `timeline.tsv`, one line per event (its
  head explains the fields); add a line with every
  milestone.

<p align="center">
  <img src="docs/web-timeline.png" width="300"
       alt="The Timeline page on a phone">
</p>

- **Map** (the link under the library, or `/map`): a
  painted map of the Armenian Highland with a pin on
  each place a blog post or a comic is about, under
  its ancient Armenian name. Tap a pin for a small panel
  with links to its stories; zoom and drag, pinch on a
  phone. A post names its places on a `place:` line
  after the title, ids from `map/places.tsv`; the post
  page then links to them.

<p align="center">
  <img src="docs/web-map.jpg" width="300"
       alt="The Map page on a phone, a place opened">
</p>

Positions, bookmarks and notes are the same ones the
terminal reader keeps, so a book can be started in one
and finished in the other.

It needs nothing beyond Python, and works offline. It
is for this computer only: it listens on `127.0.0.1`
and does not answer to other machines. Ctrl-C stops it.

### Published copy (nxgir.am)

The published copy is at
**[nxgir.am](https://nxgir.am)** (served by GitHub
Pages). A read-only copy of the web reader can be
published as plain files, with no server: the
library, the books, word lookups and the text
settings. It has no editing; bookmarks, notes and
where you stopped are kept in each browser only. The test texts of `data/`,
your own texts in `interpretations/` and your saved
state are left out; the rest of the shelf goes in,
and a GitHub Pages site can be seen by anyone.

Visits to it can be counted with
[GoatCounter](https://www.goatcounter.com/): set
`GOATCOUNTER` in `scripts/build-site.py` to the
site's code (`CODE.goatcounter.com`). Each page
opened is sent there with its title, where the
visitor came from and the screen width; no cookies
and nothing about the visitor, and no script of
GoatCounter's is loaded. How far readers get is
counted too: the first time a browser shows the end
of a quarter of a book, an event
`/read/<book>/25%` (50%, 75%, 100%) is sent, once
per browser and book, so the events of a book show
how many readers got how far. So is how long they
read: the time a book is open, in front and in use
(a scroll, tap or key in the last two minutes) is
added up per browser and book, and passing 1, 5,
15, 30 and 60 minutes sends `/read/<book>/5min` and
so on, once each. The local `nxgir web` counts
nothing.

The pages are paths (`/library`, `/read/<book>`), not
`#/` addresses; an old `nxgir.am/#/library` link is
turned into its path. Search engines do not run the
app, so the copy has a folder with an `index.html`
for each page they should list (`read/<book>/`, the
blog posts, `library/`, `map/`, ...): the app with
its own title, description and words, and a
`sitemap.xml` that `robots.txt` names. Any other path
gets `404.html`, the plain app, which reads the
address. It is in Google: `nxgir.am` was added in
[Google Search Console](https://search.google.com/search-console)
(a domain property, proved with a DNS TXT record) on
2026-11-29, and `https://nxgir.am/sitemap.xml` was
submitted there. Keep the TXT record in the DNS.

`.github/workflows/pages.yml` builds and publishes it
on every push to `main`. Turn it on once: in the
repository's **Settings → Pages**, set **Source** to
**GitHub Actions**. The address nxgir.am is set
there too, under **Custom domain**. To build it here and look at it
(about a minute, 80 MB in `site/`):

```sh
scripts/build-site.py
python3 -m http.server -d site
```

## Requirements (planned)

- Python 3.10+
- A terminal with a font that covers Armenian (e.g. DejaVu Sans Mono, Noto Sans Mono)
- For OCR: Tesseract with Armenian data
  (`apt install tesseract-ocr tesseract-ocr-hye`)

## Code style

All code is limited to **60 characters per line**, so it
fits a phone screen. The limit is set in `pyproject.toml`
(ruff) and `.editorconfig`. Check with:

```sh
pip install ruff pytest
ruff format scripts/ tests/
ruff check scripts/ tests/
python3 -m pytest
```

The logo image at the top of this README is generated
from the logo in the CLI. After changing the logo,
regenerate it:

```sh
scripts/render-logo.py
```

The screenshots in this README are made by running
nxgir in a simulated terminal. After changing the
screens, regenerate them (needs `pip install pyte
pillow`):

```sh
scripts/render-screens.py
```

The web reader's screenshots are taken in a headless
browser. After changing the pages in `web/`, regenerate
them (needs Node.js and `npm install playwright`):

```sh
scripts/render-web.py
```

## Contributing

Grabar texts, glossaries, and lists of abbreviations are especially welcome,
along with test scans of old prints, and most of all people to review the
modern Armenian translations: see [CONTRIBUTING.md](CONTRIBUTING.md).

## License

- **Translations into modern Armenian** (`books/ashkharhabar/`, except
  `bible/`): [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/),
  Նախագիր (nxgir.am). First made by machine (Claude, GPT-6), now reviewed by people;
  who reviewed which part is in `books/TRANSLATIONS.tsv`, and the reader shows
  it above each part.
- **Grabar texts**: in the public domain (see `books/SOURCES.md`).
- **Psalm 118 in modern Armenian** (`books/ashkharhabar/bible/`): the 1994
  translation of the Mother See of Holy Etchmiadzin, not ours and not under
  CC BY-SA.
- **Code**: TBD.

<!-- test: push to main -->
