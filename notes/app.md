# The Android app: to do

How the app is built: `app/README.md`.

## A lighter app, books downloaded as needed

Now (2026-12-02) the APK is about 90 MB, every book
inside (`app/www/` is about 270 MB before
compression). Of `data/`:

| folder         | size  | what                     |
|----------------|-------|--------------------------|
| `data/book/`   | 86 MB | the text of each part    |
| `data/word/`   | 62 MB | word meanings, buckets   |
| `data/lines/`  | 59 MB | lines for search results |
| `data/search/` | 44 MB | the search index         |
| the rest       | ~5 MB | shelf, volumes, cards... |

The plan:

1. The APK keeps only the pages, fonts, pictures
   and the small data (shelf, library, volumes,
   titles, authors, cards, blog, map): a few MB
   with the images and 3D models, maybe 15-20 MB.
2. A book's parts (`data/book/...`) are fetched
   from nxgir.am when opened, and kept on the
   phone. GitHub Pages answers other sites
   (`Access-Control-Allow-Origin: *`), so the app
   can read them.
3. A Downloads page: download a whole book or
   author, "everything" (as now), see the space
   taken, remove a book. Downloaded books read with
   no network, as now.
4. Word meanings and search: download them in one
   go on first use ("Download the dictionary, 60
   MB?"), or by bucket as words are looked up.
   Search over the network until downloaded.
5. Keep the files in the app's storage, not the
   WebView cache (Android may clear a cache):
   Capacitor's Filesystem plugin, or IndexedDB with
   `navigator.storage.persist()`.
6. New books and translations then come without a
   new app version: the app reads `titles.json`
   from nxgir.am to see what is new or changed (by
   build id, `NXGIR_BUILD`).
7. Maybe two builds: "full" (as now, for no
   network at all) and "light".

## Speed: keep the app fast

The user finds the app faster than the web site
(2026-12-02). Why: every file is read from the
phone, none from the network; no service worker in
between; the WebView starts with the app. A
downloaded book must stay as fast: read it from the
phone, never wait on the network for a book that is
saved, and check for updates after the page is
shown.

## Other

- Release builds on GitHub (Actions): on a tag
  `app-v*`, a signed APK on the Releases page; a
  button (`workflow_dispatch`) for a test build
- Play Store: signing key (owner only, never in
  git), privacy page, store listing
