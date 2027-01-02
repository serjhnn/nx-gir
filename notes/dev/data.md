# Books, Grabar data and content

Moved from `CLAUDE.md`, word for word.
The library, the Grabar data, translations, authors,
blog, features, timeline, and the scripts that fetch
them.

- `books/`: the library; `data/`: test texts.
  A book under `grabar/` and its translations at the
  same path under `ashkharhabar/` (and `english/`,
  coming: `notes/translations-english.md`) are read
  side by side in the web reader (`PARALLEL` in
  `nxgir_web.py`, from `TRANSLATIONS`: folder and
  language); keep their lines one for one. The
  meters (Statistics, Timeline, the Library's
  "translated", a book page's progress) count the
  Modern Armenian one only (`MODERN`,
  `App.translated()`). A new language: a line in
  `TRANSLATIONS`, `PAGED` in `js/library.js`,
  `TOPS` in `nxgir_popular.py`, the regex in
  `reportText()`, `shelf.<folder>` in `UI`, and
  `PART_KIND` in `build-site.py`
  (`test_paged_is_parallel`), and `lib.lang.<folder>`
  in `UI` (the mark on the Library's covers,
  `notes/dev/web.md`)
- `books/LIBRARY.tsv`: the Library page
  (`/library`, `/api/library`): author names and
  short book names for `books/grabar/` (content; a
  test checks every path and author). Authors are
  shown in its order. **Always last, in this order:**
  Շնորհալի (`nerses-shnorhali`), Շիրակացի
  (`anania-shirakatsi`), Աստվածաշունչ (`bible`): put a
  new author above them (a test checks it)
  A book's line may end with its co-authors
  (`zenob-glak`), each with a name line and no
  folder: shown before the author everywhere
  (`coauthors()` in `nxgir_web.py`,
  `authorNames()` in `js/library.js`)
- `books/TRANSLATIONS.tsv`: our translations in
  `books/ashkharhabar/` (all but `bible/`, which is
  not ours): their status (`machine`, `review`,
  `reviewed`), reviewers and date, read by
  `scripts/nxgir_translations.py` (tested in
  `tests/test_translations.py`, which checks every
  translation is listed). The web reader and the
  site's book pages show it with the license, CC
  BY-SA 4.0 (`CONTRIBUTING.md`, README). Add a line
  with every new translated part, as `machine`
- `scripts/nxgir_grabar.py`: Grabar helpers
  (`nxgir grabar abbr`, `nxgir grabar word`); the
  data is in `grabar/` (`abbreviations.tsv` names its
  sources in the header; add only entries from a
  source, or, when the user asks, readings of our own
  marked `N`; `vocabulary.tsv` and `forms.tsv` are
  built from Wiktionary by
  `scripts/fetch-vocabulary.py`, and
  `vocabulary-hy.tsv` (Armenian meanings) from the
  Armenian Wiktionary by
  `scripts/fetch-vocabulary-hy.py`; none of them is
  edited by hand). `vocabulary-claude.tsv` is
  different: meanings Claude wrote (English and
  Armenian, one line per word form; a headword's
  line also serves its forms in `forms.tsv`) for
  words the Wiktionary lists (or one of them) lack,
  most frequent first; shown
  only when Wiktionary has nothing, always marked
  `SOURCE_AI`. Add to it by hand, in batches; a test
  checks the format and that it never repeats a
  Wiktionary word
- `sources/`: copies of the sources (page scans, entry
  texts) behind the `grabar/` data; add the copy and a
  note in `sources/README.md` with every new source
- `scripts/fetch-bible.py`: downloads a book of the
  1895 Grabar Bible into `books/` (see
  `books/SOURCES.md`)
- `scripts/fetch-digilib.py`: downloads a book from
  digilib.am into `books/`, cut into parts. Digilib
  lists some books out of order: check the ☰ list and
  the first chapters, and fetch again with `--by-id`
  (the cache is kept); a section that only repeats the
  one before it is left empty
- `scripts/list-digilib.py`: lists every Digilib
  book in `notes/digilib.tsv`, with a link and a
  guess whether it is Grabar (tested in
  `tests/test_list_digilib.py`); a slow run (two
  requests a book), resumable from
  `.digilib-cache/list/`
- `blog/`: the Blog page (`/blog`, `/blog/<slug>`,
  `/api/blog`): one `YYYY-MM-DD-slug.LANG.md` per
  post and language (hy, en, ru; Armenian first),
  read by `scripts/nxgir_blog.py` (tested in
  `tests/test_blog.py`; the format is in
  `blog/README.md`); content, exempt from the line
  limit; on the site as `data/blog.json`
- `authors/`: the card about an author, opened by
  the scroll button (`ICONS.scroll`) beside the
  author's name on the Library, a book's page and
  the search page (`authorInfoBtn()`,
  `authorInfo()` in `js/cards.js`; `/api/authors`,
  `/api/author?id=`; on the site
  `data/authors.json` and `data/author/<id>.json`):
  one `<id>.LANG.md` per author and language (hy,
  en, ru), the id the author's folder in
  `books/grabar/`, read by
  `scripts/nxgir_authors.py` (tested in
  `tests/test_authors.py`; the format is in
  `authors/README.md`); content, exempt from the
  line limit. Claude writes them from a source,
  `status: machine` until the user reviews one.
  The button shows only for an author with a file.
  A book has a card too, opened by its icon on the
  Library (`bookItem()`, `bookInfo()` in `js/cards.js`;
  `/api/book-info?id=<author>/<book>`, ids in
  `/api/authors`; on the site
  `data/book/<author>/<book>.json`):
  `authors/<author>/<book>.LANG.md`, the book's
  path in `books/grabar/`, read by `read_books()`
  (`written` and `kind` in place of `years` and
  `role`)
- `features/`: the Features page (`/features`,
  `/api/features`): what the site can do, one
  `features.LANG.md` per language (drafts in
  `features/drafts/`), in the blog's format, read
  by `scripts/nxgir_features.py` (tested in
  `tests/test_features.py`; see
  `features/README.md`); on the site as
  `data/features.json` and
  `features/<lang>/`. Add a feature there
  with every new one on the site
- `timeline.tsv`: the main steps of the project
  (content, exempt from the line limit; its head
  explains the fields), read by
  `scripts/nxgir_timeline.py` (tested in
  `tests/test_timeline.py`); shown on the Timeline
  page (`/timeline`) and, the newest three, in the
  welcome. Add a line with every milestone, in
  English for now. `KINDS` must match `js/news.js` (a
  test checks it)
- `notes/`: working notes, e.g. what each part of a
  book covers (`notes/3-amaran-hator.md`,
  `notes/2-dzmeran-hator.md` and
  `notes/1-datastanagirk-a.md`, added to with
  every translated part); not on the shelf and
  not on the Pages site
- `TRANSLATION_GUIDE.md`: how a part is translated, for
  contributors and for any AI tool (the prompt, an
  example, a check that can be run). It holds the text
  of `benchmark/prompt.md`; `tests/test_guide.py`
  checks that, and that its check runs. Change the two
  together
- `benchmark/`: a benchmark of models translating
  Grabar (chunks from translated parts, frozen in
  `cases/`, a prompt, `score.py`, a blind human
  review in `review.py`; see `benchmark/README.md`,
  tested in `tests/test_benchmark.py`). Code in it
  follows the same limits (ruff:
  `ruff format benchmark/`). The model outputs go in
  `benchmark/runs/<model>/`
- `interpretations/`: the user's own texts on the
  books, in Russian (`ru/`), English (`en/`) and
  Armenian (`hy/`);
  content, not code: save them exactly as given
