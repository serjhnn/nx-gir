# Reading only the modern Armenian version

Status: proposal (nothing changed in the code yet).
Screens: `notes/screens-modern/` (phone, 390 px, and
one desktop).

## How it works today

- Every book lives under `books/grabar/X`; a translated
  book has the same lines under `books/ashkharhabar/X`.
  `volume()` gives a book page its `sides`.
- **Library** (`2-library.png`): a card shows only a red
  "translated" label. It opens the Grabar book
  (`libraryHref()` in `js/library.js`). There is no way to
  ask for the modern version here, and no "translated"
  filter (only kinds).
- **Book page** (`3-`, `4-`): a Grabar | Modern Armenian
  switch under the title (`sideSwitch()`). It works, but
  it looks like a heading decoration, and the page
  opens on Grabar. Grabar lists 4 parts, modern 2.
- **Reader** (`5-`, `7-`): a part under `ashkharhabar/`
  opens with the Grabar line under every modern line.
  `view.parallel` is one global setting, true by
  default (`js/reader.js`), for both sides. To see only
  modern text, tap a bare ⇄ icon (phone: no label, only
  the tooltip "Show the two versions"). On a wide screen
  (`9-`) it is a "Parallel" button.
- Home: the "New translations" shelf opens the
  Grabar book too (`libraryHref()`).

So a reader who wants modern text only has to find the
switch on the book page, press Start reading, and then
find the ⇄ icon to turn the Grabar off. Each step is
easy to miss, and the second one is invisible.

## Proposal

1. **Reader opens one side only (smallest, most
   effective).** Opening `ashkharhabar/...` shows modern
   only; opening `grabar/...` shows Grabar only. Side by
   side stays one tap away, and is remembered per
   reader as before. Today's `view.parallel` default
   becomes "both" only when the reader chose it.
2. **One labelled control instead of the ⇄ icon:**
   `Grabar | Modern | Both` in the reader's toolbar (and
   in settings on a phone). Modern and Grabar open the
   same place of the other version (the lines match one
   for one), so the reader keeps their position.
3. **A "Read in" preference** (Grabar / Modern
   Armenian / Both), set in one place at the top of the
   Library and saved in localStorage. When it is Modern,
   `libraryHref()`, `folderHref()`, Continue, Home and
   search results open the `ashkharhabar/` side for
   translated books and parts. Books with no
   translation open Grabar with a small "Grabar only"
   note, so nothing leads to a dead end.
4. **Library filter "Translated"** next to "All kinds",
   so the reader sees what exists in modern Armenian.
   A card label "Modern" (a chip, not the plain word
   "translated") that opens the modern side directly.
5. **Book page:** put the switch beside Start reading
   with the words "Read in", open on the saved
   preference, and say "2 of 4 parts in modern
   Armenian" so the shorter list is not a surprise.

Order: 1 and 2 (the reader) fix most of it. 3 is the
real "simpler for the user"; 4 and 5 are small.

## How it would look

Mockups: the real pages with the proposed controls
added to the DOM (same fonts, colors, `.side-switch`
style). Not code yet.

- `proposed/A1-reader-modern-only.png`: a modern part
  opens with modern text only; one labelled control
  replaces the ⇄ icon.
- `proposed/A2-reader-both.png`: "Both" gives today's
  two lines.
- `proposed/B-library.png`: "Read in" at the top, a
  "Translated" filter, a "Modern ›" chip on each card
  (it opens the modern side).
- `proposed/C-book-page.png`: "Read in" next to the
  start button, "2 of 4 parts in modern Armenian".

All under `notes/screens-modern/`.

### Scrolling in the reader

The toolbar (`.tools`) is sticky: it slides up out of
sight when scrolling down and comes back on scrolling
up (`.peek`, `app.js`). The new control goes inside it,
so it behaves the same: hidden while reading, there
again on the first scroll up. It makes the bar about
40 px taller. `proposed/S1-today-scrolled.png` is
today, `proposed/S2-scrolled-row-in-toolbar.png` is the
proposal. A label button in the row (`⇄ Modern`) does
not fit on a phone; the settings button drops to a
second row.

Narrower row: the switch is as wide as its words, not
the whole bar (`proposed/N-narrow-row-both-languages.png`):
English about 195 px, Armenian (Գրաբար | Աշխարհաբար |
Զուգահեռ, the last as in `r.par`) about 305 px.

## Where in the code

- Reader: `view.parallel` and `syncPar()`/`applyView()`
  in `web/js/reader.js` (~813, ~982), the ⇄ button
  (~640), `R.par` / `loadPar()`.
- Links: `libraryHref()`, `folderHref()`
  (`web/js/library.js`), `readingBooks()`, Home shelves
  (`web/js/home.js`), `partRow()`.
- Words: new keys in all three languages of `UI` in
  `web/i18n.js` (never in the scripts).
- Tests: keep `PAGED` and `PARALLEL` equal; add tests
  for the new default and the preference.
