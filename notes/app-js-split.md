# Splitting web/app.js

**Done (2026-12-04)**, all five steps: `app.js` is
~520 lines and the rest is in `web/js/`, one file per
area (the list: `notes/dev/web.md`). What follows is
how it was done, kept for the reasons and the checks.
"How it works now" below is the state before.

`web/app.js` is ~10,700 lines in one file. Every change
to the pages means searching it and reading pieces; a
session spends many tokens finding its way. The plan:
split it into plain scripts by area, in steps, each
step its own commit with the tests green and the site
checked in a browser. No build step, no modules:
nothing changes for the reader of the site.

## How it works now

- `index.html` loads `theme.js`, `i18n.js`, `app.js`
  as classic scripts; `build-site.py` puts
  `static.js` before `app.js` (it looks for the exact
  tag `<script src="app.js"></script>`) and adds a
  `?v=<hash>` to each name in `VERSIONED`.
- `sw.js` keeps the first screen's files (`SHELL`:
  `app.js` by name).
- `map3d.js`, `model3d.js` are already apart, loaded
  with `import()` on their pages.
- Tests read `app.js` as text to compare it with
  Python (`wordKey`, `loose`, `bucket`, `KINDS`,
  `MAP_UI`, `BLOG_THEMES`, i18n keys, `TABS`), and
  `test_search.py` cuts functions out of it to run
  them in Node (`js_function()`, `run_js()`, and a
  slice from `const SEARCH_WORD` to
  `let searchParts`).
- Code runs at load in many places, not only at the
  end: `langButton()` (l. 1112), `headerMenu()`,
  `sideNav()`, event listeners, `themeMenu` set-up,
  the install prompt, the worker. In one file a
  function can be called before its line (hoisting);
  across files it can't: a call at load to a
  function in a later file breaks the page.

## Why classic scripts, not ES modules

Classic scripts share one global scope: a top-level
`function`, `const` or `let` in one is seen by the
others, so the code moves with no `import`/`export`
lines and no renaming. Modules would need every name
the other files use exported, ~350 functions: a
rewrite, not a move. (Modules could come later, file
by file.)

## Done

- Step 0 (2026-12-04): `scripts/check-pages.py`
  (starts `nxgir web` with a throwaway state;
  `--site DIR` checks a copy built by
  `build-site.py` instead) runs
  `scripts/check-pages.js`: 24 kinds of page × 3
  languages × phone and wide, 144 pages, ~2 min.
  A page is bad on a console error, an uncaught
  error or an empty `#main`. Only paths:
  `scripts/check-pages.py library map`.
- Step 1 (2026-12-04): `index.html` lists the app's
  scripts between `<!-- app` and `<!-- /app -->`;
  `app_scripts()` in `nxgir_web.py` reads them.
  `build-site.py` puts `static.js` before the list,
  versions each script and writes `SCRIPTS` in
  `sw.js` (`SHELL` takes them). Tests read the
  scripts with `web_js()` (`tests/conftest.py`);
  `test_no_name_in_two_scripts` and
  `test_app_scripts_in_the_build` guard the list.
- Step 2 (2026-12-04): the rule is now checked:
  code that runs at load uses only names defined
  before it, in its file or an earlier one
  (`scripts/check-load-order.js`, TypeScript's
  parser, run by `test_load_order`; it follows the
  functions called, so it errs on the strict side).
  Five statements broke it (`langButton()`,
  `tabs = tabBar()`, `headerMenu()`, `sideNav()`,
  the `peekNow` listener): moved into `start()` at
  the end of `app.js`, with `body.append(selSearch)`
  so the page's elements keep their order (checked:
  the same tree on three pages, phone and wide).
  The rest of the load-time code stays where it is.
  When a split breaks the rule, the test names the
  statement and the name: move the statement into
  `start()`, or the name into an earlier file.
- Step 3 (2026-12-04): out of app.js (10,700 lines
  to ~8,000):
  - loaded when their page opens (`need()`, `LAZY`
    in app.js): `js/search.js` (the engine and the
    page; the search box, `lineText()` and small
    helpers stay in app.js) and `js/map.js` (map, 3D
    map, 3D models; `stopMap3d()` stays). The build
    writes their versions (`NXGIR_V`, static.js) and
    the worker keeps them at once (search works with
    no network).
  - loaded at start, before app.js:
    `js/offline.js` (its worker listener now runs
    from `start()`: `hearWorker()`). `js/blog.js`
    (blog, comics, features) and `js/stats.js` were
    too, now loaded when needed (`need("blog")`,
    `need("stats")`), for a quicker Library.
  - Found on the way: `size()` and `roman()` were
    declared twice in app.js (the later one won
    silently); one of each kept, the one in use.
    `test_no_name_in_two_scripts` now counts names
    in one file too.
  - `import()` reads a path from the script that
    calls it: from `js/` use `fromWeb()` (map.js).
  - Checked each time: tests, `check-load-order.js`,
    `check-pages.py` on `nxgir web` and on a build
    (`--site`; 174 pages, also search and map opened
    from other pages), and the text of the moved
    pages compared before and after (the same).
- Step 4 (2026-12-04): the rest of app.js in files
  of its sections, in the same order (`index.html`
  lists them): `js/core.js` (helpers, addresses,
  the published copy, theme, language; first),
  `home.js` (top page, menus, tab bar, side menu,
  banners), `library.js` (readings, a book's page,
  the Library), `covers.js`, `news.js` (timeline,
  contribute, about, announcements), `cards.js`
  (author and book cards, Reference), `reader.js`,
  `part.js` (a part's pages, contents, place, side
  by side, editing), then blog, stats, offline;
  `app.js` last (~520 lines: the search box, search
  from the reader, `route()`, `start()`). No file
  over ~1,200 lines. The load order needed no
  change (step 2 did it). Checked: no line lost
  (every line of the old file in one new file),
  tests, the load-order check, check-pages on both
  copies, and 13 pages on a phone and a wide screen
  the same as before, text and elements.
  `lazy_scripts()` reads `LAZY` from any script.
  Cutting: by whole lines (a cut that ended inside
  a line once ate the `//` of the next comment).
- Step 5 (2026-12-04): the docs. Every "X() in
  app.js" in comments, notes and tests that names a
  moved function or table points to its file now
  (96 by a script that looked each name up, a few
  by hand); `CLAUDE.md` says where the scripts are
  and that no words of the interface go in any of
  them; `notes/dev/web.md` lists the files. Left as
  they were: this file (it tells the past) and
  "app.js" meaning the web app as a whole.

## The steps

0. **A safety net.** A Playwright check,
   `scripts/check-pages.js` (with `nxgir web`
   running): opens every kind of page (top, library,
   a book, the reader, search, map, 3D map, blog,
   comics, reference, stats, offline, timeline,
   features, about) in hy, en and ru, on a phone and a
   wide screen, and fails on any console error or an
   empty `#main`. Run before and after each step.

1. **One list of the scripts, read by everyone.**
   No code moves yet.
   - `index.html` lists the scripts; `build-site.py`
     reads that list (in place of the one tag and
     `VERSIONED`'s `app.js`), versions each, and
     puts `static.js` before the first of them.
   - `sw.js` `SHELL`: written by the build from the
     same list (a placeholder line, like `BUILD`).
   - Tests: one helper, `web_js()` in
     `tests/conftest.py`, gives the text of all the
     scripts in order; every test reading
     `web/app.js` uses it. `run_js()` and the search
     slice take the functions by name from it.
   - `nxgir_web.py` already serves any file in
     `web/`: check, no change expected.

2. **Start last.** Move every call made at load
   (the list above: `grep -n '^[a-zA-Z]' web/app.js`
   that is not `function`/`const`/`let`) into one
   `start()` at the end of `app.js`, in the same
   order. `const`s whose value calls a function
   defined further down become `let` set in
   `start()`, or move below that function. Still one
   file: the site must work exactly as before. This
   step is what makes the split safe.

3. **Cut out the first files**, the areas with the
   fewest ties, one or two per commit, into `web/js/`:
   - `js/search.js` (l. 9159-10700, ~1,500 lines;
     the most tests, so it proves step 1), loaded
     when needed (below)
   - `js/map.js` (map, 3D map, 3D reconstructions),
     loaded when needed (below)
   - `js/blog.js` (blog, comics, features)
   - `js/stats.js`, `js/offline.js`
   Each in `index.html` before `app.js`.

4. **The rest**, by the `// -- name --` sections.
   A file loaded at start goes before app.js in
   `<!-- app -->` (app.js ends with `start()`, which
   needs every page); its code run at load may use
   only earlier files, so the core goes first:
   - `js/core.js`: helpers, addresses, the published
     copy, theme, language (l. 1-1125)
   - `js/shelf.js`: bookshelf, readings, a book's
     page, library, covers
   - `js/cards.js`: about an author, the Reference
   - `js/news.js`: timeline, announcements, about,
     contribute
   - `js/reader.js` (l. 6805-9150, ~2,300: maybe two
     files: the reader and its pages/contents)
   - `app.js` keeps `route()` and `start()`.
   Aim: no file over ~1,500 lines.

5. **Docs.** `notes/dev/web.md` and CLAUDE.md say
   which file holds what (a short table); comments
   in the code that say "in app.js" point to the new
   file; `notes/browser-memory.md` measured again
   only if asked.

## Loaded when their page opens (decided)

The user chose (2026-12-04): the big page-only files,
search and the map, are not loaded at start but when
their page opens, as `map3d.js` is. Less to parse on
a phone at start. How, in step 3:

- Not in the `<!-- app -->` list. `app.js` has
  `const LAZY = { search: "js/search.js", map:
  "js/map.js" }` and `need(name)`: adds a
  `<script>` once, a promise for its `load`.
- Every way into them waits for it: `route()` for
  `search`, `map`, `map3d`, `3d/`; the search box on
  every page, the reader's word and selection
  search, the search result in the reader;
  `selSearch` (the button for selected text) is
  added to the page at start, so it stays in the
  core and its click waits for `need("search")`; the home
  page's map banner stays in the core (only the
  pages go). Find them all with `grep` of the moved
  names in the other files: each call from outside
  goes through `need()`.
- A version for each: the build writes
  `window.NXGIR_V = {"js/search.js": "<hash>", ...}`
  in `static.js` and `need()` adds `?v=`. The worker
  keeps them like the other files it fetches (not in
  `SHELL`); the offline list has every file already.
- `app_scripts()` gets a sibling, `lazy_scripts()`
  (read from `LAZY`); `web_js()` and
  `test_no_name_in_two_scripts` take both;
  `test_load_order` passes the lazy files last, and
  no code of the core run at load may need them.
- `check-pages` opens the search and map pages
  directly and from another page (a first click),
  so both ways of loading are tried.
- Measure the first screen before and after
  (`scripts/measure-memory.js`, only if the user
  wants the numbers).

## Risks

- A function used at load from a later file: caught
  by step 2 and the check in step 0.
- Two files declaring the same top-level name: a
  `SyntaxError` that stops the second file. A test:
  no top-level name in two files.
- The Android app (`app/www/` from `build-site.py
  --app`) and the offline list take every file of
  the site: nothing to do but check one build.
- Old cached `app.js` with a new `index.html`: the
  `?v=` on every script, and a new `BUILD` in
  `sw.js`, keep them together.
