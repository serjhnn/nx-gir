# To do

## Priority: TTS engine

As soon as possible: a text-to-speech engine, so the
reader can read a part aloud.

- [x] Pick an engine: Piper's Armenian voice,
  run in the browser (`notes/tts.md`). OhanTTS was
  looked at: 3.3 GB, needs a GPU, non-commercial.
- [x] A first working version in the reader
  (`nxgir web`; Ashkharhabar only).
- [ ] The published site and the app: the plan in
  `notes/tts.md`.
- [ ] Grabar: no voice reads it yet.

## About page

Done: `/about` (`aboutPage()` in `web/js/news.js`, keys
`ab.*` in `web/i18n.js`), linked from the footer and
from the author's name there.

- [ ] The author's bio and a photo, if wanted.
- [x] The Instagram profile (srg77.h) is linked
  on the page, beside the GitHub link.

## Chapters inside a book

Seen in Google (2026-11-29): its answer on Smbat
Sparapet's Taregirk spoke of "chapters 410-513 and
516-775". Those are the year entries of the Contents
(`year_entries()`), not chapters of the book.

- [ ] Hide the Contents entries that are not chapters
  from search engines and from the book's page, or
  make them explicit where they are right: say "year"
  for a chronicle, "sermon", "section" and so on
  (the `kind` of an entry), in the pages written by
  `build-site.py` too.
- [ ] Look at each rule in `contents()` and decide:
  chapters, or only a way to move about the part.

## Web worker for search

Idea (2026-11-29): build the search index and run
queries in a Web Worker, so typing stays smooth.
Not sure it pays; measure first.

- [ ] Measure the index build and a typical query
  with the CPU slowed 4-6x (Chrome DevTools). If a
  query takes under about 50 ms, a worker is not
  worth the extra memory and code.
- [ ] If it is: a classic worker from a real file
  (`web/search-worker.js`, `importScripts()`; no
  blob: URL, no module worker, for old browsers and
  the CSP), started on the first search, not at
  page load.
- [ ] Keep the index only in the worker; send back
  the results, not the index (memory).
- [ ] Fall back to the search on the main thread
  when `window.Worker` is missing or fails.
- [ ] Add the file to `offline_list()` and `sw.js`;
  check the CSP allows `worker-src 'self'`.

## Foreign literature

Idea (2026-12-09): books by foreign authors in
Armenian, beside the Armenian ones. First wish: the
Brothers Grimm (Գրիմ եղբայրներ), the user's favourite.

- [ ] Find Armenian translations of the Grimms' tales
  that are free to use (old Grabar or Ashkharhabar
  editions, public domain); note them in `sources/`.
- [ ] Decide how the Library shows them: a part of
  its own ("Foreign literature") or among the rest.
- [ ] Add the Grimms first, with all a new book needs
  (Contents, `LIBRARY.tsv`, Timeline, limits).
- [ ] Then other authors worth having.

## Proofread Ոսկեփորիկ

The book is in the Library
(`books/grabar/grigor-tatevatsi/4-oskeporik/`), built
from the page files in `sources/oskeporik-1746/`
(`books/SOURCES.md`). Pages 3-269 are typed or
corrected by hand; pages 507-584 are the OCR model's
output with only the worst lines fixed (about one word
in ten to fifteen is still wrong, most often the first
letters of a line). Pages 270-506 (parts 03 and
04) are proofread.

- [ ] Proofread pages 507-584 against the scan, ten
  pages at a time, as pages 60-269 were; fix the page
  files in `sources/oskeporik-1746/ocr/`, then build
  the book again from them.
- [ ] Read the headings left unread or cut short:
  chapters Թ (p96) and ԺԴ (p142), the two title lines
  above Հատոր Առաջին (p11), the ends of the headings on
  p297, p509 and p563, the first word on p211.
- [ ] Check the words joined at line ends where the
  print has no `-` (joined by how often the words
  occur in the library).
- [ ] Commit the build script to `scripts/`, so the
  book can be rebuilt after the proofreading.
