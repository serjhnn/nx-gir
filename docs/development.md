# Development

## Published copy (nxgir.am)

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
15, 30, 60, 90, 120 and 150 minutes sends
`/read/<book>/5min` and so on, once each. A tab
of the Library the reader picks sends
`/library/tab/<tab>` (all, starred, reading,
bookmarks) each time; the tab shown on opening is
not counted, and these are left out of the reading
events of `/visits`.
The local `nxgir web` counts nothing.

A second counter runs beside GoatCounter, in the
accounts' Firestore (`stat()` in
`web/js/core.js`): a document a day,
`stats/<YYYY-MM-DD>`, with counts of the pages,
the reading events and, once a visit, new or
returning, the time zone, the screen and the site
they came from; one write a page, no cookies, no
IP. Each page is counted once it is drawn, or as
it is left if that comes first, by both counters.
`/visits-firebase` (for the admin, signed in)
shows its last 30 days, the countries from the
time zones (`web/zones.tsv`, made by
`scripts/make-zones.py` from the tz database in
`sources/tz/`), and each day's Firebase count
beside GoatCounter's. `firebase/firestore.rules`
lets anyone raise a count by one and only the
admin read; deploy them after a change
(`firebase/README.md`).

The site's own people need not be counted: open
`/nocount` (linked from nowhere) once in each
browser you use, and visits from it are no longer
sent; its button starts the counting again. While
it is off, Settings says so, with a link back to
`/nocount`, and links the page `/visits`: the
counter's numbers of the last 30 days or of the
last 24 hours before the build (page
views and reading events, a bar a day, the most
read books, how long and how far parts are read,
the languages, screens, countries and referrers),
from `data/visits.json`, written with
`data/popular.json` (below). The file is public
like the rest of the site; only the link is
hidden.

The first shelf of the home page, Most read, comes
from these counts (`scripts/nxgir_popular.py`): a
book's reads are, for each part, the browsers that
read it a minute or reached 25%, over the last 30
days; the top 10 with at least 3. The Pages
workflow runs once a day as well as on each push,
and `build-site.py` asks GoatCounter's API with
the token in `GOATCOUNTER_TOKEN`, a repository
secret (GitHub: Settings, Secrets and variables,
Actions; a GoatCounter API token with Read
statistics only). The list is
`data/popular.json`; with no token, or when
GoatCounter does not answer, the build takes the
one the site published last, and the page hides a
list older than 60 days.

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

## Code style

All code is limited to **60 characters per line**, so it
fits a phone screen. The limit is set in `pyproject.toml`
(ruff) and `.editorconfig`. Check with:

```sh
pip install ruff pytest pytest-xdist
ruff format scripts/ tests/
ruff check scripts/ tests/
python3 -m pytest
```

The tests run in parallel on every core
(pytest-xdist, set in `pyproject.toml`): about 20 s
instead of 50 s on four cores. For one file, add
`-n 0` to skip starting the workers:
`python3 -m pytest -n 0 tests/test_timeline.py`.

The logo image at the top of the README is generated
from the logo in the CLI. After changing the logo,
regenerate it:

```sh
scripts/render-logo.py
```

The terminal screenshots in `docs/` are made by running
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

