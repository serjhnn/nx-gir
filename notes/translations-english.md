# More translation languages: English first

Status: steps 1-5 done. Part 1 of the Summer Volume is
translated into English in full
(`books/english/grigor-tatevatsi/3-amaran-hator/01.txt`,
1222 lines, the check passes; `machine`, Claude Opus
5.5, in `books/TRANSLATIONS.tsv`). Names and terms:
`notes/english-names.tsv`. Step 5: a Features entry
(three languages), a Timeline line, a limits record
(`notes/limits.md`), and the Contents of an English
part number its chapters 1, 2, 3 (`armNumber()` in
`js/part.js`). Part 2 too (`02.txt`, 757 lines,
ԳԼՈՒԽ Զ-Ժ, the check passes; `machine`). Next: the
owner's reading, then `main`; then part 3.

Choices made in part 1: Bible quotations translated
from the Armenian as they stand; a slip in the Grabar
translated as it is (line 1191 "for years and six
months", the number of years missing; line 1174
183 000, as the Grabar's numerals read); Armenian
numerals of chapters kept in the marks `(Գլուխ Ա)`.

Choices made in part 2, the Grabar translated as it
stands: line 410 "Holy, holy" (two, though the next
words say three times); line 681 "the modes of
priesthood are three" (two are named); lines 303 and
304, nearly the same line twice, both kept; line 449
`(չ)Աստուածք`, "called gods (and are not)"; line 113
`երկինս` read as `երկիր`, "the land"; line 317 the
pun `աշխարհական` / `աշխարել` kept in transliteration
(`notes/english-names.tsv`).

The English text has a Latin face like each book
font (`--book-en`, `web/fonts/README.md`).

Screens: `notes/screens-english/` (phone, 390 px, and
one desktop; a mock drawn over the real reader, the
lists are the reader's own `listPick()` styles).

First text: Grigor Tatevatsi, Ամառան հատոր, part 1
(`3-amaran-hator/01.txt`, ԳԼՈՒԽ Ա-Ե, 1222 lines).

## Decided

- Folder: `books/english/X`, lines one for one with
  `books/grabar/X`, like `ashkharhabar/`. Locked
  lines (`[Ա]`, `ԳԼՈՒԽ Ա`) copied exactly, so the
  Contents and `?line=` work as they are.
- Translated from the Grabar, with the modern
  Armenian version as a help (not a translation of
  a translation).
- Names: the English form where one is in use
  (Wikipedia, English encyclopaedias and studies:
  Gregory of Tatev, John of Vorotn); else one fixed
  transliteration. A list of the names chosen is
  kept, so every part uses the same ones.
- The Bible: left out for now.
- A line in `books/TRANSLATIONS.tsv` for each part,
  `english/...` as `machine`, with the model.

## The reader's switch

With two versions (Grabar and one translation) the
switch stays as it is: Grabar | Modern | Both.

With three or more versions:

- A switch **Parallel** (`.par-switch`, a
  `role="switch"` button): the word on its track,
  the knob at its start when off and at its end,
  in the accent, when on (`E1`, `E3`).
- Under it two lists, drawn like the font list
  (`listPick()`: `.font-menu`, `.font-pick`,
  `.font-list`, `.font-opt`):
  - **Read in**: the version read (`E2`).
  - **Beside**: the version beside it, used only in
    Parallel; with Parallel off it is greyed and
    can't be opened (`E1`).
- Each list names the versions in their own
  language (Գրաբար, Աշխարհաբար, English), with the
  name in the interface's language under it when
  it is another (`E2-...-hy`: English, Անգլերեն).
- In **Beside**, the version chosen in **Read in**
  is greyed (`E4`); ⇆ between the lists swaps them.
- Phone: the switch in a row, the two lists side by
  side under it. Desktop (`E5`): all on one row of
  its own under the toolbar (not in the first row:
  it does not fit there).
- Only the versions a part has are listed.
- Saved like `view.parallel` today, plus the two
  versions chosen (`nxgir-view`). The default for
  Beside: the last one chosen, else the
  interface's language (English for `en`, Modern
  Armenian for `hy` and `ru`).
- New words: keys in all three languages of `UI`
  (`r.one`, `r.parallel`, `r.readin`, `r.beside`,
  `shelf.english`).

## The code

- One table of translations in Python, e.g.
  `TRANSLATIONS = {"ashkharhabar": "hy",
  "english": "en"}`, `PARALLEL = ("grabar",
  *TRANSLATIONS)`; JS gets the list from the API
  (or a constant a test keeps equal, like `PAGED`).
- Every `ashkharhabar` written in the code becomes
  "any translation": `nxgir_web.py` (`parallel()`
  gives all the others), `nxgir_search.py`
  (`TOPS`), `nxgir_limits.py`, `nxgir_popular.py`,
  `nxgir_translations.py`, `build-site.py`
  (`LANG_OF`, `PART_KIND`, JSON-LD); `library.js`
  (`PAGED`, `SHELF_LANGS`, the `^ashkharhabar/`
  replacements), `reader.js`, `search.js`,
  `stats.js`, `tts.js`, `reportText()`;
  `tests/test_translations.py`.
- Search: English left out of the index at first
  (it needs its own normalizing).
- Reading aloud: the voice is Armenian; it stays on
  `ashkharhabar/` only.
- The book page: one more side in `sideSwitch()`;
  progress counted per language.

## Order

1. The code for any number of translations, with a
   small `english/` fixture in the tests; nothing
   seen changes.
2. The reader's switch, as in the screens.
3. An English section in `TRANSLATION_GUIDE.md` and
   its check (lines, locked lines, no Armenian
   letters outside them); one chunk tried.
4. `01.txt` in chunks of 75-150 lines.
5. The site, a line in `features/`, limits, the
   whole suite; push to the session branch, then
   ask before `main`.
