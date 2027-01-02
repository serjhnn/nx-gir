# The reader's Contents (☰)

Moved from `CLAUDE.md`, word for word.
How `contents()` in `nxgir_reader.py` finds the
headings of a part, and what to do for a new book.

- The reader's Contents (☰ in the web reader): the
  sermons and chapters of the open part, found by
  `contents()` in `nxgir_reader.py` from the text
  itself: `ԳԼՈՒԽ ...` group lines, Digilib's
  `[Ա]` section lines (the title is the next
  line), a sermon's `(Գլուխ. X)` number (its
  heading is the paragraph above, or the same line
  when only the verse is before it) and `Գլուխ X`
  lines. A title must mean something: a chapter
  line that only points at a list (`ի մեծ ցանկէն`,
  `POINTER_RE`) takes what follows it, or the next
  line, as its title; a title that only
  numbers the chapter (`label_only()`, Վեցերորդ Պրակ
  Հատորիս։) takes the next two lines too, until it
  says what it is about (three lines at most; the
  label words are the `LABEL_*` tables, to add to for
  a book that numbers its chapters otherwise).
  When the first heading is not at the start of the
  part, the list begins with an entry for the start
  (its first line, `"start": true`). A `(Պրակ X)`
  heading (Գիրք հարցմանց, a book of questions) is an
  entry of its own, `"kind": "Պրակ"`, with its topic
  (on the line or below it, not Հարց։), the letter
  in a capital; running text after a chapter line that
  only points at a list is not its title. A
  translation keeps the `(Պրակ X)` line in that form
  (the letter in a capital) and translates the topic
  (`TRANSLATION_GUIDE.md`). Nothing to add by
  hand: keep these lines as they are in every book
  and translation, and check the list after a new
  part (step 3 in `notes/3-amaran-hator.md`).
  An English translation (a part with no Armenian
  letters but in `[Ա]` lines, `is_english()`) writes
  these marks in English with digits: `CHAPTERS 1-5`,
  `(Chapter 12)`, `(CHAPTER 20)`, `Chapter 1 ...`,
  `(Section 1)`, `1.`; `contents()` reads each as the
  Armenian mark it stands for (`arm_marks()`) and
  gives the titles back in English (`en_marks()`),
  "n" in Armenian letters as for the Grabar.
  A book of regions with none of these headings (the
  Աշխարհացոյց) takes its lines that start with an
  ordinal and ՝ (`Երկրորդ՝ Բրիտանացւոցն է`,
  `Երկրորդը՝ ...`; `ordinal_entries()`, at least 5)
  as entries, titled `Երկրորդ · Բրիտանացւոց`; a
  translation keeps the ՝ after each ordinal.
  Եղիշէ's `Առաջին յեղանակ՝ Ժամանակն` headings
  count too (three in a part are enough; the title
  is the whole line), and so do the translation's
  `Առաջին եղանակ՝ Ժամանակը`.
  A book with `Ա. Title` lines, each followed by
  the number alone (`titled_numbers()`, at least 5)
  is read too (Գրիգոր Լուսաւորիչ), and so is an
  `Ա. Title` line alone between blank lines with text
  after it (Եղիշէ, Խրատք).
  A critical edition (Եղիշէ, Մեկնութիւն Արարածոց)
  has `Ա (Ա II)` section lines, read like Digilib's
  `[Ա]`, and ԾԱՆՕԹԱԳՐՈՒԹԻՒՆՆԵՐ, ՅԱՒԵԼՈՒԱԾ as groups (the
  translation's ԾԱՆՈԹԱԳՐՈՒԹՅՈՒՆՆԵՐ, ՀԱՎԵԼՎԱԾ too).
  Its section sublabels may also use Arabic digits or
  lower-case Armenian numerals (for example
  `ԿԳ 1` or `Կէ`); `SECTION_RE` accepts these forms
  too, so the Contents works for both the source and
  translation. Roman numerals in translated labels are
  rendered as Armenian numerals.
  A `[Ա]` line followed by `ԳԼՈՒԽ Ա` is one entry,
  titled by the line after the ԳԼՈՒԽ line (Ուխտանէս).
  A chronicle in `[1]`, `[2]` sections with no other
  headings has no list (`NO_CONTENTS`).
  A chronicle whose paragraphs start with their year
  (`Ի թուին 413`, `Իսկ ի թուականին Հայոց 410`; at
  least 10) takes those paragraphs as entries, "n"
  the year (`year_entries()`; Սմբատ Սպարապետ's
  Տարեգիրք); its translation starts them with the
  year too (`413 թվականին`, `Իսկ Հայոց 410
  թվականին`).
  A chronicle that names the year inside the line, in
  letters after a hyphen, the thousand left out
  (`ի -ՆԱ թուականին Հայոց`, 401; Մատթէոս
  Ուռհայեցի), has an entry for each such line, "n"
  the letters as printed (`dash_year_entries()`, at
  least 10). A year starts with a hundred (Ճ to Ջ)
  and stands by a word of dating, so counts (`ջորիս
  -Յ`) and days (`ամսոյ -ԻԴ`) are none; without the
  hyphen only after `թուականութեան`, `թուականն` or
  before `թուական` (`dash_year()`). Its translation
  writes `Հայոց թվագրության ՆԱ թվականին` (or `ՇԽ-ի`
  after `թվագրությունը`), read the same way.
  These year entries (and the Syriac ones) have
  `"year": true`; given the book's era
  (`era_of()`: the Armenian + 551, Edessa's
  Seleucid - 311), `contents()` adds `"ad"`, the
  year after Christ (`year_ad()`; none for letters
  out of order, a misprint: `ԴՃԻ`). The reader
  shows them as `Թվական 413 (964)` (`tocLabel()`
  in `js/part.js`, `r.year`, `r.bc`). Titles that
  are only a year, a line between blank lines (at
  least 10; Digilib's Տարեգիրք: `410`, `642 - 643`;
  its translation `Թվական 410 (961)`),
  become such entries too (`year_heads()`), titled
  by the line below; a range has `n_end`,
  `ad_end`. The book page names such a part
  `ԹՎԱԿԱՆ 400-557 (951-1108)` (`part_title()` in
  `nxgir_web.py`, `is_year()`; the era from the
  entries' `ad`, so Edessa's is right).
  Homilies headed `ՃԱՌ ՀԻՆԳԵՐՈՐԴ` (three or
  more in a part; Սեբերիանոս Եմեսացի) are entries,
  titled with the subject line below
  (`homily_entries()`).
  A florilegium whose quotations are numbered afresh
  with each author (`1 * Երանելւոյն Երանոսի՝ ...`;
  Կոմիտաս Աղցեցի, Կնիք հաւատոյ) has an entry for
  each line that starts with `1`, titled by the
  line (`one_entries()`, at least 8).
  A long part (150 lines or more, no `[1]` sections)
  whose sections start with a title alone between blank
  lines, three or more, is read as that (`title_lines()`,
  the last rule; Ներսէս Լամբրոնացի).
  A book of songs or sermons numbered in letters
  with titles in capitals (`Ա. ՏԱՂ ՅԱՐՈՒԹԵԱՆ ...`,
  Narekatsi's Գանձեր եւ Տաղեր) takes those lines
  (`numbered_entries()`, at least 5; a heading
  written twice a few lines apart is one entry).
  A book of questions headed `Ա հարցումն ։` (a page
  mark may come before it; Անանիա Շիրակացի, Յաղագս
  հարցման եւ լուծման), or `Հարց Ա։` in its
  translation, takes those lines, titled by the line
  below (`question_entries()`, at least 5).
- **Every new book: fix its Contents.** After adding
  a book or a new work, check the ☰ list of its
  parts in the web reader, and run
  `python3 -m pytest tests/test_contents.py`: every
  part of 150 lines or more must have entries. If
  one has none, or the list is wrong (a heading
  missing, a line that is not a heading), teach
  `contents()` in `nxgir_reader.py` the form of its
  headings (a rule, as above, with a test in
  `tests/test_reader.py`); never edit the text to
  fit. Only a work with no headings at all goes in
  `NO_CONTENTS` in `tests/test_contents.py`, with the
  reason. Add the book's Library name
  (`books/LIBRARY.tsv`), a Timeline line and a
  limits record in the same change
