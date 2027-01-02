# The web reader and the site

Moved from `CLAUDE.md`, word for word.
`nxgir web`, the pages in `web/`, routing, languages,
search, the book page, the Reference page and the
static site.

- `scripts/nxgir_web.py`: `nxgir web`, the local web
  reader: a standard-library HTTP server and a JSON
  API (tested in `tests/test_web.py`); it reuses the
  reader's text model and state, so both readers
  share positions, bookmarks and notes. The only
  files it writes are `.md` texts in
  `interpretations/` (edited or new, saved exactly as
  given, never over a file changed on disk)
- The app's scripts: `index.html` lists them
  between `<!-- app` and `<!-- /app -->`
  (`app_scripts()`); `app.js` last, its `start()`
  runs what needs them all. Loaded when the page
  opens: `LAZY` and `need()` in `js/core.js`
  (`lazy_scripts()`). `js/core.js` is being split
  (`notes/app-js-split.md`). Where things are, in
  `web/js/`: `core.js` helpers, addresses
  (`goTo()`, `h()`, `api()`, `need()`), the
  published copy, theme, language; `home.js` top
  page (a map of all the covers to move and
  zoom, floating, with snow in winter,
  `boardBanner()`, `panZoom()`, `boardSnow()`,
  else the picture, `topBanner()`: both off
  for now, `BOARD_ON`, as the board made
  Chrome on a phone drop the tab bar while
  scrolling; under it
  a link to the Library above the search box,
  `homeFind()`; then a tile to ask for a book not
  in the Library, `askChat()`, to
  `/chat/new?kind=book` (on the published site
  only: `ACCOUNTS`; the form it was, `wishBox()`,
  is on the Chat page for a guest; the book read
  last, `continueCard()`, was here and is in the
  history); shelves of covers to swipe,
  `coverRows()`: the `HOME_NEW` newest translations
  (`translated`, the newest date in
  `TRANSLATIONS.tsv`, from `library()`), the most
  read, then one kind of `HOME_SWITCH` at a time
  with switches, `kindShelf()`, translated first,
  shuffled anew whenever drawn, `shuffled()`;
  while its data comes, slower than `LIB_WAIT`,
  the page with grey shelves, `homeWait()`; the
  banners as
  cards the size of a book, `bannerShelf()`,
  `card` in `NEWS`), menus, tab bar, side
  menu, banners;
  `library.js` readings, a book's page, Library;
  `covers.js`; `news.js` timeline, contribute,
  about, privacy (`/privacy`, `pv.*`, the page
  Google Play links; its site part is the About
  page's `ab.privacy.t`: change them together),
  announcements; `cards.js` author and book
  cards, Reference; `reader.js` the reader, word
  panel, reports, bookmarks, text look; `part.js`
  pages, contents, place, side by side, editing,
  the reader in grey while a book's data comes
  (slower than `LIB_WAIT`, `readerWait()`);
  `offline.js`; lazy: `tts.js` (reading aloud,
  `notes/tts.md`), `search.js`, `map.js`,
  `blog.js` blog, comics, features (the words and
  dates it shares with the map and announcements,
  `BLOG`, `longDay()`, in `news.js`), `stats.js`
  (also for the Timeline's meter). In
  `web/app.js`: the search box, search from the
  reader, `route()`, `start()`. To find a function:
  `grep -n "function name(" web/app.js
  web/js/*.js`. Code run at load uses only what is
  defined before it (`scripts/check-load-order.js`,
  a test). After a change to them,
  `scripts/check-pages.py` opens every kind of
  page in a browser and reports errors, links that
  are not a page path in its language (`links()`),
  links that reload the page when clicked
  (`CLICKS`) and old links that open the wrong page
  (`OLD`); `--site DIR` for a built copy.
- `web/`: the web pages (plain HTML, CSS, JS, no
  build step, nothing loaded from other sites but a
  blog post's YouTube video, only once it is played:
  `videoBlock()`, `blog/README.md`); the
  60-character limit applies here too. `wordKey()`
  in `js/reader.js` must match `normalize()` in the reader
  (a test checks it)
- Routing: a page is a path under its language
  (`/hy/library`, `/en/read/<book>?line=3`), opened
  with `pushState` (`goTo()`, `pageNow()`,
  `setRoute()`, `inLang()` in `js/core.js`; the code
  names a page by its path without the language,
  `"/library"` (the top: `"/"`), and `h()` turns an
  `href` that starts with `/` into the path in
  `LANG` and marks it `data-r`, which one click
  handler opens; a path with its language,
  `inLang("ru", "/map")`, is kept as it is; a file
  is named without the `/`, `img/x.jpg`). `index.html` has `<base href="/">`, so files
  are found from any path. An old link (`#/library`,
  `/library`, `/blog/<slug>/en`) is replaced by its
  path with the language first at start. `nxgir web`
  gives `index.html` for a path that is no file (a
  browser asking for a page). On the site,
  `build-site.py` writes `<lang>/<path>/index.html`
  for each page a search engine should list
  (`route_page()`; the pages of Armenian text, books,
  authors, the Library, under `hy/` only), and
  `404.html` for the rest; a new page of that kind
  goes in `searchable()`. Never write
  `location.hash`, and never name a page
  `"#/library"`: that is only an old link, read
  once at start (a test checks it). Blog posts
  link a page as `[text](/3d/id)` (the old
  `(#/3d/id)` still works).
- **Languages** (`notes/i18n.md`, read it first):
  every page is in Armenian, English and Russian.
  `web/i18n.js` (loaded before `app.js`) has `LANGS`,
  `LANG` (from the address; a first visit takes the
  browser's; kept as `nxgir-ui-lang`) and `UI`, the
  words of the pages, one table per language with
  the same keys; `t("key", ...)` gives one in
  `LANG` (else English, else Armenian). **Never
  write words of the interface in the scripts**
  (`web/app.js`, `web/js/`): add a key to all
  three languages of `UI`
  (`tests/test_i18n.py` checks the keys, and that
  every `t("...")` is there). `<html lang>` is
  `LANG`; text of the books, authors' and books'
  names keep `lang: "hy"`. The language slider
  (`langButton()`: Հայ · Eng · Рус, the thumb slides
  under the current one; on a phone a panel under
  the bar, as the More sheet, with the full names) links the page in each
  language; hidden at first, the globe button
  beside it opens it, and a language picked, the
  globe, Escape or a click elsewhere closes it;
  `route()` calls `followLang()`, which sends
  `langchange` for what is drawn once (menus, tab
  bar). The slider is the only language picker:
  the blog, comics, map, Features, cards, Reference
  and announcements are in `LANG` (a page falls back
  to a version it has). Only the word meanings have
  a picker of their own, which holds until the
  language changes (`pagePick`). Word meanings: Armenian for hy, English for en and ru
  (no Russian yet). The Timeline's events and the
  limits on Statistics stay in English.
- A book's page (`/b/<folder>`, `/api/volume`,
  `volume()` in `nxgir_web.py`; on the site
  `data/volume/<folder>.json`): the parts of a book
  under `grabar/` or `ashkharhabar/` in order, with
  a name (`part_title()`: its range heading, else
  the range of its numbered chapters, `ԳԼՈՒԽ Ժ-ԻԹ,
  Ա` where a new book starts again at Ա, `ՃԱՌ Ե-Թ`
  from the headings' own numbers, `ԹՈՒԱԿԱՆ 410-513
  (961-1064)` where most numbers are years
  (`is_year()`: Սմբատ, Մատթէոս Ուռհայեցի; AD is the
  era + 551, `ERA`; ԹՎԱԿԱՆ in a translation); else its first heading; with none, its
  `[1]-[29]` section marks or its first line), a ⇆
  mark and progress; a book with a translation
  has a Գրաբար | Աշխարհաբար switch under its
  author (`sideSwitch()` in `js/library.js`,
  `sides` of `volume()`: the thumb slides, then
  the other side's page replaces this one); a
  folder of single files (the Bible) is grouped by
  sub-folder, named in `LIBRARY.tsv`. The Library,
  the reader's back button and `folderHref()` in
  `js/library.js` lead there; `up`
  gives the links above it; the shelf's and the
  reader's breadcrumbs use the same names
  (`shelf_crumbs()`), and an old `/f/` link to a
  book's folder redirects there. Keep `PAGED` in
  `js/library.js` equal to `PARALLEL`
- The reader's version switch (`sideRow()`,
  `pickSide()`, `readSide()` in `js/reader.js`): in
  the toolbar, Grabar | Modern Armenian | Both, for a
  part with a translation: in the first row when it
  fits (`side-in`, decided by `fit()`), else in a
  row of its own, in the middle; a Grabar part with
  no translation shows it with Modern and Both
  greyed and the note `r.nopar` (always a row of its
  own). A
  part opens in the version of its address; Both is
  `view.parallel`, saved as `both` in `nxgir-view`
  (off by default; read by `theme.js` too); the other
  version alone is its own page, opened at the line
  the reader is at (`?line=`). `fit()` leaves the row
  out of its measure. A part with two versions or
  more beside it (`R.others`, from `data.parallel`)
  has instead `langRow()`: the switch Parallel
  (`.par-switch`, `role="switch"`, its word on the
  track, the knob at its end when on) and two
  `listPick()` lists, Read in (another
  version is its own page, `readVersion()`) and
  Beside (`setBeside()`, greyed with Parallel off; the
  version read greyed in it), ⇆ between them swaps
  the two; always a row of its own, with the lists
  beside the switch when they fit (`one-row`,
  measured by `fit()`; the lists narrow, but never
  cut a name), else under it. The version
  beside: `besideOf()` in `js/part.js`
  (`view.beside`, saved as `beside`, else the
  Grabar beside a translation, else the
  translation in `LANG`). Screens:
  `notes/screens-english/`. The Contents of an
  English part number its chapters in digits
  (`armNumber()` in `js/part.js`, from the Armenian
  letters of the `(Գլուխ Ա)` marks)
- Glass panels: the floating bars and panels of a
  phone or tablet (tab bar, top bar, search box,
  language and More sheets, the status-bar strip)
  are solid, with no blur, by default, as the blur
  costs more to draw. A switch in Settings (`set.glass`,
  `view.glass`, saved as `glass` in `nxgir-view`,
  also read by `theme.js`) sets `data-glass` on
  `<html>`: then `--panel-bg` is 94% see-through and
  `--blur` is `blur(10px)` (`style.css`). Not in the
  reader's stats (`VIEW_MAPS`)
- The Reference page, Տեղեկատու (`/reference`,
  `referencePage()`, `bookCard()` in `js/cards.js`;
  `/api/book-cards?lang=`, `book_cards()` in
  `nxgir_web.py`; on the site
  `data/book-cards/<lang>.json` and `reference/`):
  every book card, in the Library's order, with
  chips for its kind and century. The kind is
  `group_of()` of the English `kind` (`GROUPS` in
  `nxgir_authors.py`: a new book whose kind fits
  none fails a test, add a word there), the
  century `century_of()` of the English `written`.
  The kind is also the leather of the book's cover
  in the Library (`library()` gives each book its
  `kind`; `bookCover()` in `js/library.js`,
  `libraryFilters()` in `js/covers.js`):
  a new kind needs a `[data-k]` color in
  `style.css` (a test checks it). The century
  (`century_of()`) is written beside the kind and
  ages the cover (`bookAge()`, `data-age`: all look
  old, those up to the 9th century the most)
- What a cover says of the book's translations: a
  mark in its foot for each language (`coverLangs()`
  in `js/library.js`, `.cv-lang` in `style.css`): the
  language in three letters (`lib.lang.<folder>` in
  `UI`: ԱՇԽ, ԱՆԳ; HYE, ENG; АШХ, АНГ), a bar under
  it as long as the share of the parts translated,
  its color the state of the least reviewed part
  (`data-st`: machine, review, reviewed; `other` for
  a translation not ours, the Bible's). `library()`
  gives each book `tr`: `{folder: {done, state}}`
  (`count_translations()`); a new language needs its
  `lib.lang.<folder>` in `UI` with the rest of the
  list above (`data.md`). The marks are text over
  the art, so the baked covers stay as they are;
  small covers (rows, 64 px) have none, and the
  list keeps its "translated" caption (in the grid
  it is only for a screen reader). The star and the
  i are rounded squares of one size on the cover's
  left. A long kind name has a short one on the
  cover, `SHORT` in `nxgir_authors.py` (Armenian:
  the consonants as a scribe wrote them, `ՊՏՄԹՆ`;
  our own reading), the full name in its tooltip
- The Library's filters above the shelf
  (`libraryFilters()` in `js/covers.js`): two
  drop-downs side by side, the kinds (`kindChips()`)
  and the translations (`transChips()`: the language,
  or none yet, and the state). One state `{kind, lang,
  state}` and one `shelfFits()` (tested in
  `tests/test_library_filters.py`) decide which
  books show; a row carries `data-kind` and `data-tr`
  (`trKey()`), and `refilter()` runs again when
  `laterGroups()` adds books. The counts in the
  translations' panel are of the books the other
  group lets through, a choice with none is
  disabled, and none yet has no state. A drop-down
  shuts on a tap outside it (`dropDown()`: by the
  event's path, a chip drawn again is no longer in
  it)
- The Library opens quickly (measured on a
  phone): its page asks for `LIBRARY_DATA` with
  itself (`<link rel=preload>`, `preloads()` in
  `build-site.py`); while it comes (slower than
  `LIB_WAIT`, 120 ms) the page is shown at once
  with grey books in the view chosen
  (`libraryWait()`, `.sk` in `style.css`);
  `libraryPage()` builds about a
  screen of books (`LIB_FIRST`), the rest when idle
  after the covers on screen are baked
  (`laterGroups()`; all at once when a place in
  the list is to be shown); the published site
  shows the covers baked by the build
  (`--covers`, `covers/<theme>/<id>.webp`,
  `notes/covers.md`), a cover drawn in the page
  (none baked, the Library's rows) is kept for the
  next visit in the cache `nxgir-covers-<build>`
  (`keptCover()`, `keepCover()`). What was measured
  and tried, with the tools
  (`scripts/measure-load.js`,
  `scripts/serve-pages.js`): `notes/perf-library.md`
- `scripts/nxgir_search.py`: search across the
  library (`/search`; the search box at the top of
  every page but the reader, kept in view on
  scrolling: `searchBox()` in `app.js`,
  `searchPage()` in `js/search.js`; in the reader
  the word panel's button, `searchWordButton()`,
  and a button for selected text, `selSearch`): an
  index of `grabar/` and `ashkharhabar/` (not the
  Bible, `LEFT_OUT`) by `loose()` key, which folds
  the classical spelling into the reformed one
  (թագավոր finds թագաւոր). `nxgir web` serves it
  (`/api/search`, `/api/search-parts`,
  `/api/lines`; built at start, in a thread) and
  `build-site.py` writes it as `data/search/` and
  `data/lines/`; the search itself is in `js/search.js`.
  `loose()` in `js/reader.js` must match the Python one
  (a test checks it). Above the lines it lists the
  authors and books whose name the words start
  (`nameHits()`, `nameList()` in `js/search.js`), an
  author also by its English and Russian names from
  `authors/` (`/api/authors`); tested in
  `tests/test_search.py`. Searches kept: the
  saved ones (☆ Save search on the results page,
  `toggleSavedSearch()`; localStorage
  `nxgir-searches`, in `SYNCED`) and the recent
  ones (`rememberSearch()` in `searchPage()`;
  `nxgir-recent`, this browser only), each
  `{q, href, t, name?}`, href with the filters;
  listed under the box while it has the focus
  (`searchList()` in `app.js`: ↑ ↓, Esc, ☆, ✕),
  the saved ones also in the Notes page's Searches
  tab; `tests/test_saved_searches.py`. The plan,
  what is built and what is next:
  `notes/search.md`; similar lines,
  phrases and slips (the story, the numbers, how to test
  and the evaluation in `notes/search-eval/`):
  `notes/search-similar-lines.md`
- `scripts/build-site.py`: the read-only copy of the
  web reader for GitHub Pages (`site/`, published by
  `.github/workflows/pages.yml`): the answers of the
  API as files, read by `app.js` when `static.js`
  sets `NXGIR_STATIC`; for search engines, a page of
  its own for the top page in each language
  (`<lang>/`, `home_pages()`), each book
  (`hy/read/<book>/`), author (`hy/library/<id>/`,
  named in Armenian, English and Russian:
  `all_names()`), book (`hy/b/<folder>/`) and blog
  post (`<lang>/blog/<slug>/`), `sitemap.xml`
  and `robots.txt`; tested in
  `tests/test_site.py`. The sitemap names each
  page's other languages (hreflang, `ALTS`) and
  dates books, volumes and authors by the last git
  commit of their files (`git_dates()`; so the
  Pages workflow checks out the whole history, and
  a shallow clone gets no dates). Each page has
  JSON-LD, og: and twitter: lines (`route_page()`,
  `social_head()`); a part of a book names its
  author and its translation or original, and a
  blog post its author (`AUTHOR`, by line
  `postMeta()` in `js/blog.js`). `bucket()` and
  `BUCKETS` must match `js/core.js` (a test checks
  it). It also writes
  `nxgir-site.zip` only with `--zip` (not built now,
  kept for later: `offline_zip()`, the site without
  the pages for search engines and the visit counter,
  with `scripts/offline/`: `serve.py` and `README.txt`;
  the Offline page shows it when `static.js` has
  `NXGIR_DOWNLOAD`). The Offline page (`/offline`,
  footer link `offlineLink()` in `js/core.js`, a
  row of Settings,
  `offlinePage()` in `js/offline.js`) offers the
  install and the saved copy. The site is also an
  installable app: `manifest.webmanifest`
  (icons from `scripts/render-icons.py`) and the
  service worker `web/sw.js`, started by
  `startWorker()` on the published site only; the build
  writes its build id into it and `offline.json`, the
  files "Save for offline" keeps (`offline_list()`).
  A new build (looked for at start, every `LOOK`
  and when the tab is shown again) installs in the
  background and warms its cache (`warm()`: what
  the old build kept but the books, and `WARM`, the
  data of the home page and the Library), then
  waits: it takes over at once if the site was just
  opened out of the reader and nothing touched,
  else at the next page opened that is not the
  reader's next part (`takeBuild()` in `route()`),
  never offline; the page then loads anew. A reload
  in the reader stays in the old build (a waiting
  worker never takes over by itself while a page is
  open). The books are not warmed: after the switch
  a book is fetched anew (its new text), opened at
  the place kept for it in the browser. A worker
  from before (no `proto` in `nxgir-meta`) cannot
  ask: the new one takes over at once
- The menus (the phone's More sheet, the ☰ list,
  the side menu; `js/home.js`) show `MORE`: eight
  links in two groups, to read (My reading,
  Reference, Map, Blog) and the project (News,
  Chat, About, Settings; Chat on the published
  site only, `ACCOUNTS`, so seven elsewhere). Pages of a kind share one
  link, the first of its group in `HUBS`; the
  others are its tabs, a row under the links up
  (`.hub-tabs`, added by `withHub()` in `show()`
  on the top page of each, not on a post or an
  announcement): My reading · Readings · Notes ·
  Bookmarks · Searches;
  Announcements · Timeline; Blog · Comics;
  About · Features · Join. The side menu marks the
  hub's link on any of them. Offline and Admin are
  rows of Settings, not in the menus
- The pages Notes, Bookmarks and Searches
  (`/notes`, `/bookmarks`, `/searches`,
  `js/notes.js`, loaded by `need("notes")`; tabs
  of My reading, `notesPage(tab)`): every note or
  bookmark of every book, or the saved searches
  (`searchesKept()`), from `/api/saved`
  (`saved_all()` in `nxgir_web.py`; on the
  published copy `localSaved()` in `js/core.js`,
  from this browser). The old `/notes?tab=marks`
  and `?tab=searches` go to the new pages. A find
  box (`notesMatch()`), notes by book or the newest
  first, a note edited or deleted and a bookmark
  removed in place (the same `/api/note` and
  `/api/mark`; `localSend()` works with no book
  open), all of them as a .txt (`notesText()`).
  The reader's bookmarks and notes panel links to
  `/bookmarks` or `/notes` (`.saved-all`). Tested
  in `tests/test_notes_page.py` and `test_web.py`
- Accounts (`js/account.js`, loaded by `need()`;
  `firebase/README.md`): on the published site
  only (`ACCOUNTS`: `NXGIR_ACCOUNTS` in
  `static.js`, left out of the app and the offline
  copy by `offline_static()`). Sign in with Google
  from the account button of the bar, before the
  theme button (`accButton`, `drawAccButton()` in
  `js/core.js`: a guest, or the first letter of
  the name kept in `nxgir-sync`; its menu
  `accountMenu()`; the first click loads Firebase,
  the popup opens from the menu) or in Settings
  (`accountPart()`), Firebase
  Authentication from `vendor/firebase/` (the
  compat builds, not saved offline: `NOT_OFFLINE`).
  What is signed in, and the times of each change,
  are in localStorage `nxgir-sync` (`syncState()`
  in `js/core.js`). The keys of `SYNCED`
  (`nxgir-marks:`, `nxgir-read:`, `nxgir-stars`,
  `nxgir-searches`, `nxgir-log:`)
  go to Firestore by its REST API, one document
  each, `users/<uid>/data/<docId(key)>` =
  `{k, v, t}`; the rules are
  `firebase/firestore.rules` (a new key of
  `SYNCED`: add it to `valid()` there too, and
  deploy them). Each write of such a
  key calls `changed(key)` (core.js), so add it
  with any new one. `sync()` takes what changed in
  the account (each document taken is a read of
  Firestore's daily limit: all of them,
  `takeAll()`, only at the first sync and once a
  day, `FULL_EVERY`, which also finds keys gone
  from it; in between a query for `t` after the
  newest seen, `seen` in `nxgir-sync`, less `SKEW`
  for a clock behind, `takeChanged()`), puts together a key changed on both
  sides (`mergeValue()`: bookmarks, notes, stars
  and saved searches (one of each address)
  joined, the later reading place), and sends what
  changed here (`sendNow()`, also when the page is
  hidden: all in one `documents:commit`, split by
  `inBatches()`, under 64 KB for keepalive).
  Each document written counts in Firestore's
  daily limit, so the keys of the reading itself
  (`SEND_LAZY`: `nxgir-read:`, `nxgir-log:`,
  changed all the time while a book is read) are
  not sent 2 s after each change (`SEND_AFTER`)
  but at most every `LAZY_EVERY` (10 min, the
  timer `acc.lazy`), and on hiding the page only
  if `HIDE_GAP` (2 min) passed since the last
  send (`lazyDue()`); a change of any other key
  sends them along. The
  account and the browser are kept apart: on
  signing in, the keys of `SYNCED` here are set
  aside in `nxgir-guest` (`toAccount()`) and the
  account's are taken; on signing out (or Delete
  account) the account's are removed and the
  browser's put back exactly (`toGuest()`), the
  other keys (settings) shared by both.
  What goes to the account (`SYNCED`): only what is
  the reader's own and says something about them,
  their reading: bookmarks, notes, stars, where each
  book was left. Not the settings (theme,
  `nxgir-view`, language, the side menu, the tabs
  and views last picked): they say nothing about
  the reader, are often different on a phone and a
  computer, and kept apart they would change the
  look on signing in. Not what the browser keeps
  for itself (`nxgir-depth:`, `nxgir-time:`,
  `nxgir-viewstat`: so the
  counter counts a browser once; `nxgir-nocount`,
  the admin's switches). A new key of the reader's
  own reading: add it to `SYNCED`, call `changed()`
  on each write, and `mergeValue()` if it can
  change on two devices. Firebase is loaded and the first sync
  run when the browser is idle (`whenIdle()` in
  `js/core.js`), so the page is drawn first. Taken
  again when the page is shown (at most every
  30 s); what was taken redraws the open book's
  marks; the Library puts it in place itself
  (`onSynced()`: stars, readings, bookmarks);
  another page is drawn again only if it read a
  synced key (`SY.used`, set by `readAt()`,
  `localGet()`, `starsHere()`; `redraw()`).
  Tested in `tests/test_account.py`
  (Node, a made-up localStorage and Firestore)
- My reading (`/me`, `js/me.js`, loaded by
  `need()`): the reader's own time read. The log:
  `tick()` in `js/part.js` calls `logRead()`
  (`js/core.js`), which adds the seconds to a key
  a month, `nxgir-log:2026-12` = `{device: {day:
  {hour: {part: sec}}}}`, in the reader's own
  time; the device is `nxgir-device` (this
  browser's, not synced), so each browser adds to
  its own counts only, and two copies are joined
  by the larger of each count (`logJoin()` in
  `mergeValue()`). `changed()` only every
  `LOG_SEND` seconds read and when the page is
  hidden (`logFlush()`), not on every tick; sent
  seldom, a key of `SEND_LAZY`. The page: a switch Day / Week / Month / Year / All
  (kept, `nxgir-me-span`) with ‹ › to the spans
  before (`meSpan()`; the comparison with the span
  before only as far into it, `spanBefore()`),
  four tiles (time, days, days in a row
  `meStreak()`, books), then cards: the span's
  chart (hours, days, weeks or months), the books
  (covers, time, how much read from `nxgir-read:`,
  `meProgress()`), the last 12 weeks (day, week,
  month), hours of the day, days of the week and
  the days by the hours (month, year, all). Charts
  are SVG (`meBars()`, `meHeat()`), drawn at the
  card's width again on resize, a `<title>` on
  each bar. Signed out on the site: a card to sign
  in (`accountPart()`); with no `ACCOUNTS` (the
  app, `nxgir web`) this browser's own log. Linked
  from the account box (`.acc-me`) and More.
  Tested in `tests/test_me.py` and
  `test_account.py`
- Messages to the author (`sendMessage()`,
  `msgBody()`, `MSG_MAX` in `js/core.js`; the
  rules' `message()` in `firebase/firestore.rules`,
  equal lengths): a new document
  `messages/<id>` by `documents:commit` (`call()`
  in `js/account.js`), the time set by the
  server, the sender's `uid`: for a reader signed
  in only (`signedIn()`; the rules check the uid).
  A wish (`kind: wish`, `sendWish()`, from the
  Chat page's `wishBox()`) comes from a guest,
  with no uid and no auth, and an `email` (a wish
  only); shown on `/admin` as a mailto link. A
  reader signed in starts a chat instead (no
  e-mail box; `chatStart()`, kind `book`). The
  reader's error report (`reportError()`, the
  text of `reportText()`; the hint under the boxes
  `r.sitehow`; not signed in, only `r.signhow`,
  how to sign in) starts a chat too (kind `fix`,
  its page the line), and says where to open it;
  older reports are in `messages/` (kind `error`).
  Changing the rules: deploy them. No GitHub issue
  or e-mail any more; no report button where there
  is no `ACCOUNTS` (the app, the offline copy). A form Write
  to us on `/about` was made and left out
  (`messageForm()`, in the history). Read on `/admin`
  (`adminInbox()`: the newest first, who sent each
  from their profile (`adminSender()`), those newer
  than the last look in this browser marked,
  `AD_SEEN`; each can be deleted). Tested in
  `tests/test_stats.py` (the rules in the
  emulator)
- The chat (`/chat`, `js/chat.js`, loaded by
  `need("chat")`; on the published site only,
  `ACCOUNTS`): a reader signed in asks for a
  correction, a new book, a translation or other
  (`CHAT_KINDS`) and is answered there. Signed
  out: why to sign in, `accountPart()`, and the
  guest's `wishBox()`. `/chat` the reader's
  conversations (`chatMine()`: a query on `uid`,
  sorted here, so no index), `/chat/new?kind=`
  (also `title`, `text`, `page` from the
  address), `/chat/<id>` one. A conversation is
  one document, `chats/<id>` = `{uid, kind,
  title, page, lang, status, t, last, posts,
  seenUser, seenAdmin}`, its messages in `posts`
  (`{by, name, text, t}`; `by`: `user`, `site`
  (shown as nxGir), `admin` (with the admin's
  Google name, an ADMIN badge) or `bot` (nxBot,
  a BOT badge; the bot itself comes later): one
  read for a whole conversation. A message is
  added at the end by `appendMissingElements`
  (`chatAddBody()`), so two writers do not undo
  each other; its `t` is the sender's clock, `last`
  the server's. `seenUser`/`seenAdmin`: how many
  messages each has seen (`chatUnread()`, the
  dot). Status `open` (a reader's message opens
  it again), `answered` (the admin's reply, when
  open), `done`. The rules (`chatNew()`, `post()`,
  `added()`, `chatUser()`, `chatAdmin()` in
  `firebase/firestore.rules`; `CHAT_MAX`,
  `CHAT_KINDS` the same, a test checks): the
  reader creates and adds as `user` only; only
  `ADMIN` reads every chat, writes as `site`,
  `admin` or `bot`, sets the status, deletes; no
  message is changed. The admin answers on the
  same page (`chatAdminBar()`, the switch Write as
  in `chatReply()`, kept as `nxgir-chat-as`); every
  chat is listed on `/admin` (`adminChats()`).
  Changing the rules: deploy them. The dot on
  More and on the links to `/chat` (`chatDot()`,
  `html.chat-new`): the new messages of each chat
  kept in the browser (`CHAT_KEY` in
  `js/core.js`, `chatSave()`), looked for again
  by `route()` when due (`chatDue()`, `chatPoll()`:
  a query, a read a chat; every `CHAT_EVERY` with
  chats, else once a day; the admin's counts every
  chat), set from the list and cleared by reading
  one (`chatSeenHere()`). The welcome
  (`chatWelcome()`, `/chat/welcome`, `chat.hi.*`):
  nxBot's message to everyone, not in Firestore;
  the last row of the list, over the sign-in card
  signed out; the dot until it is read in this
  browser (`CHAT_HI`, `chatHiSeen()`,
  `chatHiRead()`). Started from another page:
  `chatStart()` (the error report, the wish box).
  The Apps Script mails the admin a reader's new
  messages (`firebase/README.md`). Tested in
  `tests/test_chat.py` (the bodies and the dot in
  Node, the rules in the emulator) and
  `tests/test_mail_script.py`
- The admin's page (`/admin`, `js/admin.js`,
  loaded when it opens; it loads `account.js` and
  `visits.js`): for `ADMIN` only (a uid, in
  `js/core.js` and `firebase/firestore.rules`,
  equal: `tests/test_admin.py`; `isAdmin()`), linked
  from Settings, for the admin only; anyone else
  signed
  in sees their own uid. On it: the visits'
  totals and a link to `/visits`, `/stats`,
  GoatCounter; the readers who signed in
  (`profiles/<uid>` = name, email, lang, first,
  last, days; sent once a day from each browser by
  `profileSend()` in `account.js`, with Firestore
  transforms `minimum`, `maximum`, `increment`;
  deleted with the account), new and active in 7
  days, sign-ups a day, a box to find one; the
  switch of the counter here; the Firebase
  console. The rules let only the admin list
  profiles; the page itself hides nothing that
  matters (`data/visits.json` is public anyway)
- The visit counters (GoatCounter, `goat()`, and
  Firestore, `stat()`; `visitStart()`, `visit()`,
  `beacon()`, `depth()` in `js/core.js`, `tick()`
  in `js/part.js`; `docs/development.md`): a page
  is counted once drawn (`visit()` at the end of
  `route()`) or, if left first, as it is left
  (the next `visitStart()`, `pagehide`), with no
  title. A Library tab picked (`pick()` in
  `js/covers.js`, not one restored) is an event
  `/library/tab/<tab>` (`tabEvent()`), taken out
  of the reading events by `summary()` in
  `nxgir_popular.py` (`TAB_RE`).
  GoatCounter by `sendBeacon()`, an image
  where it is missing. Firestore: a document a
  day (Yerevan's), `stats/<day>`, maps of counts
  (`statFields()`, names by `statKey()`), raised
  by one with transforms; `k` names the count
  raised in each map, for the rules
  (`firestore.rules` cannot take a name out of a
  set). Read by `/visits-firebase`
  (`js/visits-fb.js`, the admin only, linked from
  `/admin`): the last 30 days by `:batchGet`
  (18 documents a day, each a read: the days
  before yesterday kept in the browser,
  `nxgir-vf-kept`, so only yesterday and today are
  read again),
  GoatCounter's day by day beside them; the
  minutes read (`t`) and heard read aloud (`a`,
  `js/tts.js`, `notes/tts.md`), book by book
  (`vfBooksSec()`);
  (`data/visits.json`), countries from time zones
  (`zones.tsv`, `scripts/make-zones.py`; UTC,
  GMT and `Etc/` apart, `vfUtc()`). Crawlers
  (`botKind()` in `js/core.js`, by the user
  agent, `BOTS`, or `navigator.webdriver`) are
  not counted, in GoatCounter nor Firestore; only
  their first page, by kind, in the map `b`
  (`botStat()`), shown in the card of crawlers.
  Tested
  in `tests/test_stats.py`, the rules in
  Firestore's emulator when it is installed
  (`npx firebase-tools setup:emulators:firestore`;
  skipped if not). The reader's settings: once a
  day a browser, while a book is read (`tick()`
  in `js/part.js` calls `viewStat()`; the day
  sent in localStorage `nxgir-viewstat`), each
  setting a count in `reader_settings/<day>`,
  one document a day: `n`, one map of counts
  named `<map>_<value>` (`th_dark`), and `k`, the
  key raised in each map, for the rules
  (`view()`, `key()`: one map, as 17 maps checked
  as `stats/` pass the rules' 1000 expressions),
  all in one commit (`viewBody()`); the values by
  `viewFields()` in `js/reader.js`, only from its
  lists (`SIZES`, `FONTS`, ...), the maps
  `VIEW_MAPS`, equal to `view()` in the rules
  (`tests/test_stats.py`). Till `VF_OLD_LAST`
  (`js/visits-fb.js`) they were in
  `views/<day>-<map>`, a document a setting a
  day: `vfLoad()` reads those days there too and
  adds them; the rules only let the admin read
  `views/`. Once that day is past the 30 days
  shown, drop both and the old documents. Shown on
  `/visits-firebase` as shares (`vfViews()`), on
  a card: four answers first (phone, dark theme,
  text size and font changed), then who reads,
  the text (a setting with an order a column a
  value, `VF_ORDER`, `vfCols()`; the others rows,
  the most first) and the switches (the share
  on), each default marked (`VF_DEFAULT`, equal to
  what `viewFields()` sends for a reader who
  changed nothing: `test_settings_card`); it
  folds by its chevron, folded at
  first (`vfFold()`,
  as the card of both counters; kept in the
  browser). The
  switch on `/admin` stops it in that browser
  (`NOCOUNT`; the old `/nocount` opens `/admin`).
  `/visits`
  (`js/visits.js`, loaded when it opens) shows
  `data/visits.json` and `data/popular.json`, each
  part on a card (`.vs-sec`): the totals large,
  most read a line a book, and bars on a track
  (`termBar()` sets `--w`) in each theme's and
  paper's own ink (`--bar`, `.term` in
  `style.css`); two switches (`termSwitch()`,
  kept in the browser): the last 30 days or the
  last 24 whole hours before the build (`day` in
  the file, `last_hours()`; GoatCounter's days
  and hours are Yerevan's), counts or
  percentages The time read
  (`readTimeSec()`, on `/visits-firebase` too):
  at least, from the minute marks: the readers
  at a mark at least those at any later one (the
  early marks may be before the days counted),
  each adding the minutes from the mark before
  (`readTime()`; on `/visits-firebase` part by
  part, `readTimes()`), in all and a reader a
  part. The time read exactly, to Firestore
  only (GoatCounter's plan counts events): the
  minutes of a part in the map `t` of
  `stats/<day>` (`readStat()` in `js/core.js`),
  sent every `READ_SEND` (10) minutes read and
  the rest, a whole minute, when the page is
  hidden or left or another part opened
  (`readFlush()` in `js/part.js`, counted by
  `tick()`); the rules take 1 to 10 a write. On
  `/visits-firebase` the books read longest
  (`vfBooksSec()`): a book of many parts their
  sum (`bookTimes()`, the book by
  `bookOfPart()`), the minutes of `t` on the
  days that have them, else the time at least
  from the marks.
  Most
  read, the second shelf of the home page
  (`popularRow()` in `js/home.js`), is
  `data/popular.json`, written by `build-site.py`
  with `scripts/nxgir_popular.py` (the score,
  `rank()`: the minutes read at least, from the
  minute marks, part by part, `read_time()`, as
  `readTime()`; ties by the readers, then page
  views; `LEAST` (1) reader enough; tested in
  `tests/test_popular.py`; `/visits` shows the
  minutes):
  counted from GoatCounter's API when the Pages
  workflow (on push or by hand) has the
  `GOATCOUNTER_TOKEN` secret, else the list the
  site published last; the page hides one older
  than `POPULAR_AGE` days, and `nxgir web` has none
