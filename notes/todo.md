# To do

## Priority: TTS engine

As soon as possible: a text-to-speech engine, so the
reader can read a part aloud.

- [ ] Pick an engine (offline first; Grabar and
  Armenian voices) and note the choice here.
- [ ] A first working version in the reader.

## About page

Done: `/about` (`aboutPage()` in `web/app.js`, keys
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
