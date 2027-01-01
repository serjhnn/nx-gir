# Sources of the books in books/

## grabar/bible/new-testament/

The four Gospels in Grabar, from the Armenian Bible,
Venice 1895, edited by Arsen Bagratuni (public domain),
as published at <https://bible.armeniancathedral.org/>.

| File | Book | Chapters | Verses |
|------|------|---------:|-------:|
| `1-matthew.txt` | Աւետարան ըստ Մատթէոսի | 28 | 1068 |
| `2-mark.txt` | Աւետարան ըստ Մարկոսի | 16 | 675 |
| `3-luke.txt` | Աւետարան ըստ Ղուկասու | 24 | 1153 |
| `4-john.txt` | Աւետարան ըստ Յովհաննու | 21 | 877 |

Downloaded with `scripts/fetch-bible.py`, which also
documents the cleanup:

```sh
D=books/grabar/bible/new-testament
scripts/fetch-bible.py Mt 28 "Աւետարան ըստ Մատթէոսի" $D/1-matthew.txt
scripts/fetch-bible.py Mk 16 "Աւետարան ըստ Մարկոսի" $D/2-mark.txt
scripts/fetch-bible.py Lk 24 "Աւետարան ըստ Ղուկասու" $D/3-luke.txt
scripts/fetch-bible.py Jn 21 "Աւետարան ըստ Յովհաննու" $D/4-john.txt
```

Changes made when copying:

- The site writes `:` and `` ` `` in place of the Armenian
  full stop and comma; they were replaced with `։` and `՝`.
- Footnote markers like `[12]` and the ``` `` ``` that
  close a footnoted passage were removed (107 in Matthew,
  110 in Mark, 151 in Luke, 91 in John). The footnotes
  themselves are not included.
- Where a full stop stood on both sides of a footnote
  marker, one was kept (Matthew 1×, Mark 2×, John 1×).
- One verse per line, without verse numbers; each
  chapter starts with a heading `Գլուխ Ա`, `Գլուխ Բ`, ….

How this edition differs from the usual verse list:

- Matthew 16:3 has a number but no text, and Matthew
  23:14 is not in the edition. Both passages are also
  missing from several old manuscripts.
- Mark 9 numbers its verses 42, 44, 46 where other
  editions use 43–47; the text (hand, foot, eye) is all
  there.
- Luke has 1153 verses against the usual 1151 because
  of different verse division.
- John 14:14 is not in the edition.

## grabar/bible/old-testament/

Psalm 118 from the same Venice 1895 Bible and site.
The edition numbers the Psalms as the Greek and
Armenian Bibles do, so this is the long psalm
"Երանեալ են ամբիծք" (Psalm 119 in Hebrew numbering).

| File | Book | Verses |
|------|------|-------:|
| `psalm-118.txt` | Սաղմոս ՃԺԸ | 176 |

Downloaded on 2026-11-05 with the same cleanup as the
Gospels (47 footnote markers removed):

```sh
D=books/grabar/bible/old-testament
scripts/fetch-bible.py Ps 118-118 "Սաղմոս ՃԺԸ" $D/psalm-118.txt
```

The first line after the title is the heading
`Ալէլուիա։` (verse 0 on the site); then one verse per
line, without verse numbers or chapter heading.

## ashkharhabar/anania-shirakatsi/

Nine works of `grabar/anania-shirakatsi/`
translated into modern Eastern Armenian, one part
each, line for line with the Grabar (`01.txt`):
`2-ampoc-nshanac/`, `4-`, `7-`, `8-`, `13-`,
`14-`, `15-` (the Աշխարհացոյց, 471 lines), `16-`
and `18-`. The eight earlier translations were made
by Claude (Sonnet 5.5) on 2026-11-13; `2-ampoc-nshanac`
was translated by ChatGPT (GPT-6) on 2026-12-01,
from the Grabar only. All are machine translations,
not human-reviewed.

The Grabar files of these nine were cut into
sentences first (a line after each `։`; a blank line
where a Digilib paragraph ended); only line breaks
changed. For `2-ampoc-nshanac/01.txt`, the split file
has 164 lines, including the title, section heading
and blank lines, with 83 text sentences. None of its
Armenian full stops lacked a following space. Page
marks remain in the Grabar and are omitted from the
translation. Choices and doubts: `notes/anania-shirakatsi.md`.

## ashkharhabar/bible/old-testament/

Psalm 118 in the Eastern Armenian translation of
the Mother See of Holy Etchmiadzin (Աստուածաշունչ
մատեան, Էջմիածին, 1994), as published on the same
site (its "Eastern Armenian 1994" text), in the
classical spelling the site uses. This translation
is not in the public domain; only this psalm is
included, for reading beside the Grabar.

| File | Book | Verses |
|------|------|-------:|
| `psalm-118.txt` | Սաղմոս ՃԺԸ | 176 |

Downloaded on 2026-11-05:

```sh
D=books/ashkharhabar/bible/old-testament
scripts/fetch-bible.py --1994 Ps 118-118 "Սաղմոս ՃԺԸ" $D/psalm-118.txt
```

The site's `:` was replaced with `։`; nothing else was
changed. The lines match
`grabar/bible/old-testament/psalm-118.txt` one for one
(title, `Ալէլուիա`, verses 1–176), so the web reader
can show the two side by side.

## grabar/grigor-tatevatsi/

Three works of Grigor Tatevatsi (Գրիգոր Տաթեւացի,
1346–1409) in Grabar, from Digilib, the digital library
of Armenian literature of the American University of
Armenia (<https://www.digilib.am>). Digilib typed the
texts from old printed editions; the texts themselves
are centuries old and in the public domain. Digilib
does not state a license for its typed copies.

| Folder | Work | Digilib | Sections | Parts |
|--------|------|---------|---------:|------:|
| `1-girk-harcmanc/` | Գիրք հարցմանց (Book of Questions) | [1477](https://www.digilib.am/book/1477/) | 511 | 12 |
| `2-dzmeran-hator/` | Գիրք քարոզութեան որ կոչի Ձմեռան հատոր (winter sermons) | [1476](https://www.digilib.am/book/1476/) | 164 | 18 |
| `3-amaran-hator/` | Գիրք քարոզութեան որ կոչի Ամառան հատոր (summer sermons) | [3409](https://www.digilib.am/book/3409/) | 38 | 24 |

Downloaded on 2026-10-21 with `scripts/fetch-digilib.py`:

```sh
D=books/grabar/grigor-tatevatsi
scripts/fetch-digilib.py 1477 "Գիրք հարցմանց" $D/1-girk-harcmanc
scripts/fetch-digilib.py 1476 "Գիրք քարոզութեան որ կոչի Ձմեռան հատոր" $D/2-dzmeran-hator
scripts/fetch-digilib.py 3409 "Գիրք քարոզութեան որ կոչի Ամառան հատոր" $D/3-amaran-hator
```

How the files are made:

- Each Digilib section becomes a heading line followed
  by its paragraphs, one per line. Runs of spaces
  become one space, and a heading repeated as the
  first paragraph is kept once; otherwise spelling,
  punctuation and the stress marks (՛) are as on
  Digilib.
- Each work is cut into parts of about 150,000
  characters (`01.txt`, `02.txt`, …) between sections,
  so the reader stays quick on a phone. The first line
  of a part is the title and `n/total`.
- In Գիրք հարցմանց, 42 sections are only group headings
  (e.g. `Գլուխ Ա ի մեծ ցանկէն`, `Երկրորդ Հատոր`) and
  have no text of their own.
- Some paragraphs are very long (a whole sermon in the
  summer volume can be one paragraph), as on Digilib.
- `3-amaran-hator/01.txt` to `24.txt` are cut
  further: one sentence per line (a sentence ends
  at `։`, as the reader counts them), with a blank
  line where a Digilib paragraph ended, to be read
  beside its translation in `ashkharhabar/`. The
  words are as on Digilib; where a `։` had no space
  after it (6 times in part 1, 5 in part 2, 7 in
  part 3, 6 in part 4, 9 in part 5, 4 in part
  6, 11 in part 7, none in parts 8 and 9, 1 in
  part 10, none in part 11, 2 in part 12, none
  in part 13, 3 in part 14, none in part 15,
  1 in part 16, none in parts 17 and 18, 1
  in part 19, 1 in part 20, none in parts
  21 and 22, 1 in part 23, 1 in part 24),
  the line break now stands there. The one in
  part 23 is a misprint inside a word
  («յորժա։մ», line 258): that line is kept
  whole. The one in part 24 is «237։՞՞՞» in
  the index (line 374), also kept whole. Part
  24 is the volume's back matter: Grigor's
  colophon, the list of sermons and the index
  keep one entry a line, as on Digilib (no
  blank lines between them); line 897 holds
  two index entries, as on Digilib.
- `2-dzmeran-hator/01.txt` is cut the same way
  (no `։` without a space after it).
- `2-dzmeran-hator/02.txt` is split further into
  1,254 sentence-level reader lines, with blank lines
  at paragraph breaks; no `։` lacked a following
  space before splitting.
- `2-dzmeran-hator/04.txt` is cut the same way
  (1,369 sentence-level lines; no `։` without a
  space after it).
- `2-dzmeran-hator/05.txt` is cut the same way
  (1,299 sentence-level lines; no `։` without a
  space after it).
- `2-dzmeran-hator/06.txt` is also split into
  sentence-level lines: 1,217 lines; no `։` lacked a
  following space before the split.
- `2-dzmeran-hator/07.txt` is split into 1,311
  sentence-level lines; one `։` lacked a following space
  before the split (original Digilib line 64, before `Գ`).
  The stray page number `303` at reader line 924 is kept.
- `2-dzmeran-hator/08.txt` is split into 1,356
  sentence-level lines; one `։` lacked a following space
  before the split (original Digilib line 66, before
  `Եւ ճշմարիտ`).
- `2-dzmeran-hator/09.txt` is split into 1,279
  sentence-level lines; three `։` lacked a following
  space before the split (original Digilib lines 20, 38
  and 49).
- `2-dzmeran-hator/10.txt` is split into 1,267
  sentence-level lines, with blank lines at paragraph
  breaks; three `։` lacked a following space before
  the split (original Digilib lines 27, 82 and 94).
- `2-dzmeran-hator/11.txt` is split into 1,314
  sentence-level lines, with blank lines at paragraph
  breaks; three `։` lacked a following space before
  the split (original Digilib lines 34 (twice) and 35
  (once)).
- `2-dzmeran-hator/12.txt` is split into 1,335
  sentence-level lines, with blank lines at paragraph
  breaks; one `։` lacked a following space before
  the split (original Digilib line 20, before `եւ`).
- `2-dzmeran-hator/14.txt` is split into 1,142
  sentence-level lines, with blank lines at paragraph
  breaks; one `։` lacked a following space before
  the split (original Digilib line 26, before `Ս`).
- `2-dzmeran-hator/15.txt` is split into 1,234
  sentence-level lines, with blank lines at paragraph
  breaks; one `։` lacked a following space before
  the split (original Digilib line 17, before `Ե`).
- `2-dzmeran-hator/16.txt` is split into 1,316
  sentence-level lines, with blank lines at paragraph
  breaks; one `։` lacked a following space before
  the split (original Digilib line 38, before `Ե`).
- `2-dzmeran-hator/17.txt` is split into 1,437
  sentence-level lines, with blank lines at paragraph
  breaks; one `։` lacked a following space before
  the split (original Digilib line 22, before `Ն`).
- `2-dzmeran-hator/18.txt` is split into 1,432
  sentence-level lines, with blank lines at paragraph
  breaks; no `։` lacked a following space. The two
  indexes at the end (the list of chapters and the
  alphabetical index, Digilib lines 34–711) keep
  their lines as they were, one entry to a line,
  without blank lines between them.
- `1-girk-harcmanc/01.txt`, `02.txt` and `03.txt`
  are cut the same way (no `։` without a space after
  it in any of them; `03.txt` went from 1,344 to
  3,513 lines).
- `1-girk-harcmanc/04.txt` went from 1,585 to 3,962
  lines. Four `։` have no space after them, and
  stay on their line: `։՝` (Digilib line 210),
  `։.` (629, 653) and `։՞` (678). A run `։։` at the
  end of a paragraph (733) also stays whole.
  Line 348 is a bare `207`, as on Digilib.
- `1-girk-harcmanc/05.txt` went from 1,597 to 3,825
  lines. No `։` has no space after it. Digilib
  655-656 is an OCR break inside a sentence
  (`Եւ Մովսէս զի։` / `նչ էր բարձեալ.`), kept as it
  is; line 836 begins with a stray `լ `.
- `1-girk-harcmanc/06.txt` went from 1,557 to 3,761
  lines. No `։` has no space after it, and no line
  is a stray fragment.
- `1-girk-harcmanc/07.txt` went from 1,209 to 3,643
  lines. Two `։` have no space after them
  (`սուզեաց։Եւ Տէր`, `…վրդեանն։Եւ այս`) and were
  cut there. No line is a stray fragment. The
  title line is `Գիրք հարցմանց · 7/12`.
- `1-girk-harcmanc/08.txt` went from 834 to 2,810
  lines. No `։` has no space after it. One line that
  was only `։` (2065) was joined back to the line
  before, which now ends `Քրիստոսի։։`. The title line
  is `Գիրք հարցմանց · 8/12`.
- `1-girk-harcmanc/09.txt` went from 904 to 2,864
  lines. No `։` has no space after it, and no line
  is a stray fragment. The title line is
  `Գիրք հարցմանց · 9/12`.
- `1-girk-harcmanc/10.txt` went from 1,054 to 3,213
  lines. No `։` has no space after it. Seven lines
  are only `Հարց։` or `Հարց` (1144, 1204, 1993, 2000,
  2488, 3086, 3132): real question markers, kept as
  lines. The title line is `Գիրք հարցմանց · 10/12`.
- `1-girk-harcmanc/11.txt` went from 818 to 2,672
  lines. Two `։` have no space after them, both
  after a broken character of the OCR (`�։ե`,
  `�։Ե`), and were cut there. The lines that are
  only `Հարց։` (153, 197, 207 and more) are question
  markers, kept. Line 647 is only `Ա`, and 1608 /
  1610 and 2016 / 2018 are Digilib breaks inside a
  sentence: kept as they are. The title line is
  `Գիրք հարցմանց · 11/12`.
- `1-girk-harcmanc/12.txt` went from 30 to 86
  lines. No `։` has no space after it. The title
  line is `Գիրք հարցմանց · 12/12`. The Digilib text
  of the book ends here, in the middle of the
  questions on hell (after Պրակ ԼԸ, on the
  winepresses).


## grabar/grigor-tatevatsi/4-oskeporik/

Գիրք որ կոչի Ոսկեփորիկ (the Golden Pouch), read from
the scan of the Constantinople printing of 1746 in
`sources/oskeporik-1746/` (where the scan comes from
and how the pages were read: `sources/README.md`).
Five parts, one per volume (Հատոր), as the book
divides itself:

| Part | Volume | PDF pages | Chapters |
|------|--------|-----------|----------|
| `01.txt` | the title, the preface, the list, Հատոր Ա | 3-145 | Ա-ԺԴ |
| `02.txt` | Հատոր Բ | 146-207 | ԺԵ-ԻԳ |
| `03.txt` | Հատոր Գ | 208-361 | ԻԴ-ԼԳ |
| `04.txt` | Հատոր Դ | 362-506 | ԼԴ-ԽԵ |
| `05.txt` | Հատոր Ե, the colophon | 507-584, 594 | ԽԶ-Ծ |

How the files are made from the page files:

- The letters as on the pages: the abbreviations
  with their mark (ա՟ծ, ս՟բ, վ՟ս), ՚ի, եւ.
- The page number, signature and catchword at the
  foot of each page are left out; the subject index
  (pages 584-593) is left out, as its page numbers
  point to the printed pages.
- The printed lines are joined into paragraphs; a
  paragraph ends where the print ends a short line
  with ։, and a numbered point (Երկրորդ՝ ...) after a
  ։ starts a new one. A word broken at a line end
  (with or without `-`) is joined again; where the
  print gives no `-`, the join was chosen by how
  often the whole word and the two halves occur in
  the library, so a few joins may be wrong.
- The chapter headings, left out of the page files,
  are put back from the scan: a heading line, then
  `(Գլուխ Գ)`, as the print has them (`Գլուխ Բ։`
  alone where the print has no heading, or where
  it could not yet be read: Թ, ԺԴ). Each volume
  begins with `Հատոր Առաջին։` and so on.
- The poems (the acrostics before volumes 2, 3 and
  5, and at the end) and the title page keep their
  lines.

The state of the text: pages 3-269 were typed or
corrected by hand from the scan and are clean;
pages 270-584 (the rest of `03.txt`, `04.txt`
and `05.txt`) were proofread line by line against
the scan.

`01.txt` is cut into sentences for its translation
(the script of `notes/3-amaran-hator.md`, step 1,
with two changes): it went from 241 to 1,421 lines;
the title page was then joined into sentences by
hand (1,411 lines).
A blank line stands where a paragraph ended, but
not inside the title page and the poem, whose
lines run on without `։`, and not between a
chapter heading and its `(Գլուխ X)`. No `։` has no
space after it. The page files are not built into
the parts again without the cut.
`02.txt` is cut the same way, from 137 to 790
lines.
`03.txt` likewise, from 415 to 2,081 lines,
after the labels of the Revelation chapter (ԼԲ:
`N գլուխն։`, `Մեկնիչ։`) were put on lines of
their own.
`04.txt` likewise, to 1,777 lines, after the
subheadings (Հարց։, Հակառակն ասէ։, Վասն
Իւղաբեր Կանանցն։ ...) were put on lines of their
own; the two chapter titles of two sentences (ԼԴ,
ԽԲ) were joined again on one line.
`05.txt` likewise, from 164 to 643 lines.

## ashkharhabar/grigor-tatevatsi/4-oskeporik/

`01.txt`: a translation into modern Eastern
Armenian of `grabar/grigor-tatevatsi/4-oskeporik/01.txt`
(the title page, the preface, the list of
chapters, the poem on the author and Հատոր Ա,
Գլուխ Ա-ԺԴ: on God and the Trinity), line for line
(1,411 lines). A machine translation (Claude),
not yet reviewed; the choices and doubts are in
`notes/4-oskeporik.md`.

`02.txt`: the same for `02.txt` (Հատոր Բ, Գլուխ
ԺԵ-ԻԳ: on the Incarnation, Christ against the
angels, Adam, the prophets and the priests), line
for line (790 lines), a machine translation not
yet reviewed.

`03.txt`: the same for `03.txt` (Հատոր Գ, Գլուխ
ԻԴ-ԼԳ: the witnesses about Christ from the Old
Testament, the Gospels, Acts, the letters, the
death of John, Revelation with its commentary,
and the Fathers), line for line (2,081 lines), a
machine translation not yet reviewed.

`04.txt`: the same for `04.txt` (Հատոր Դ, Գլուխ
ԼԴ-ԽԵ: Christ against the unbelievers, his birth,
baptism, sufferings, death, burial and
resurrection, and against the two-nature
churches), line for line (1,777 lines), a machine
translation not yet reviewed.

`05.txt`: the same for `05.txt` (Հատոր Ե, Գլուխ
ԽԶ-Ծ: Vahram's words on the Trinity, the
confession of faith, truth, faith, hope and love,
faith and works, the closing letter, the poem on
the author and the printer's colophon), line for
line (643 lines), a machine translation not yet
reviewed.

## ashkharhabar/grigor-tatevatsi/3-amaran-hator/

`01.txt` to `24.txt`: a translation into modern
Eastern Armenian of the same files in
`grabar/grigor-tatevatsi/3-amaran-hator/` (all 24
parts of Ամառան հատոր: the sermons on Psalm
118:35 and on the Ten Commandments, Գլուխ Ա–Ե; on
visions and dreams, on Deuteronomy 15:9, on the Holy
Trinity and on the Lord's Prayer, Գլուխ Զ–ԺԱ; on
faith, hope, love, virtue, prudence and wisdom,
Գլուխ ԺԲ–Ի; on courage and work, sloth, sleep,
marriage and justice, Գլուխ ԻԱ–Լ; on wrongs, on
the sacraments of baptism, communion and
ordination, and on monks, Գլուխ ԼԱ–Խ; on
priests and confessors, on marriage and on sin,
Գլուխ ԽԱ–Ծ; on mortal and venial sin, sinful
thoughts, the tongue, slander, anger, patience
and laughter, Գլուխ ԾԱ–Կ; on pride and humility,
envy, greed, love of money, gluttony,
drunkenness, fornication, the yoke of the law
and idolatry, Գլուխ ԿԱ–Հ; on untimely death,
the evil day, affliction, chastisement and
repentance, Գլուխ ՀԱ–ՀԵ; on repentance, remorse
and confession, Գլուխ ՀԶ–Ձ; on prayer, the hours
of prayer, grace at table, the voice in prayer,
joy and sorrow, and fasting, Գլուխ ՁԱ–ՂԵ; on the
poor and on almsgiving, Գլուխ ՂԶ–Ճ; on the
consecration of a church, its door and its
people, and on the woman of Revelation 12,
Գլուխ ՃԱ–ՃԵ; on the woman on the scarlet beast,
on virgins and virginity, and on Saint Gregory
the Illuminator, Գլուխ ՃԶ–ՃԺ; on rulers, on the
rich and the poor, and on the deceit of
demons, Գլուխ ՃԺԱ–ՃԺԵ; on patriarchs and
leaders, on teachers and their counsel, and on
the young and the discipline of children,
Գլուխ ՃԺԶ–ՃԻ; on judges, on the twelve
apostles and the seventy-two disciples, on
Saint Bartholomew, and on the ark of the
covenant, Գլուխ ՃԻԱ–ՃԻԵ; on gifts to God and
to the priests, on the Transfiguration
(Vardavar) and on the Dormition of the Mother
of God, Գլուխ ՃԻԶ–ՃԼ; on the Mother of God as a
ship, a garden and a spring, on her Dormition
and on her Nativity, Գլուխ ՃԼԱ–ՃԼԵ; on the Holy
Cross, on the Church and on Jacob's ladder, Գլուխ
ՃԼԶ–ՃԽ; on the martyrs and Saint George, on All
Saints and on the archangels, Գլուխ ՃԽԱ–ՃԽԵ;
on angels and devils, on the archangels and on
death, Գլուխ ՃԽԶ–ՃԾ; on death, on the dead and
on consolation, Գլուխ ՃԾԱ–ՃԾԵ; on consolation
and on the death of children and the young,
Գլուխ ՃԾԶ–ՃԿ; on the death of the old, on
consolation, on the Antichrist and on the
resurrection, Գլուխ ՃԿԱ–ՃԿԵ; on the Second
Coming, the day of judgement and the saints,
Գլուխ ՃԿԶ–ՃՀ; on the glory of the Kingdom,
on the feasts of David, James and the apostles
before Christmas, and on Psalm 151, Գլուխ
ՃՀԱ–ՃՀԵ; on Saint Stephen, on Peter and Paul
and on Paul, Գլուխ ՃՀԶ–ՃՁ; on John and James,
on monks, on the church, Grigor's eulogy of his
teacher Hovhan Vorotnetsi, and Arakel's eulogy
and Mesrop's verses on Grigor himself, Գլուխ
ՃՁԱ–ՃՁԷ; Grigor's colophon, Գլուխ ՃՁԸ, the
list of sermons, the index, Petros's sermon on
the greeting and the printers' colophon of
1741),
made by Claude
(Anthropic's AI model) on 2026-11-06,
2026-11-07, 2026-11-09, 2026-12-12 and
2026-12-18 at the
user's request. It is a machine translation, not a
published or reviewed one: read it as a help to
the Grabar, not in its place.

## ashkharhabar/grigor-tatevatsi/2-dzmeran-hator/

`01.txt`: a translation into modern Eastern
Armenian of `grabar/grigor-tatevatsi/2-dzmeran-hator/01.txt`
(part 1 of 18 of Ձմեռան հատոր: the preface of the
1740 edition and praise of Grigor, the preludes to
the readings, and the sermons on the New Year, on
the Annunciation and on the Nativity, Գլուխ Ա–Զ),
made by Claude (Anthropic's AI model) on
2026-11-10 at the user's request, the same way as
the translation of Ամառան հատոր above. It is a
machine translation, not a published or reviewed
one: read it as a help to the Grabar, not in its
place.

`02.txt`: a translation into modern Eastern
Armenian of `grabar/grigor-tatevatsi/2-dzmeran-hator/02.txt`
(part 2 of 18 of Ձմեռան հատոր: the sermons on the
Nativity, the Lord's baptism, circumcision and the
Presentation in the Temple, Գլուխ Է–ԺԳ; 1,254
reader lines), made by ChatGPT (GPT-6) on
2026-12-07 at the user's request. It is a machine
translation, not a published or reviewed one: read
it as a help to the Grabar, not in its place.

`03.txt`: a translation into modern Eastern
Armenian of `grabar/grigor-tatevatsi/2-dzmeran-hator/03.txt`
(part 3 of 18 of Ձմեռան հատոր: sermons on the
Presentation of the Lord, John the Baptist, monastic
life and fasting, Գլուխ ԺԴ–ԻԲ; 1,492 reader lines).
The Digilib source was split into sentences; one `։`
had no following space in original line 51. The source
has a conflicting age for Simeon (lines 67, 69) and
repeats an ordinal in the baptism section (lines 546,
548); see the work notes. Made by ChatGPT (GPT-6) on
2026-12-07 at the user's request. It is a machine
translation, not a published or reviewed one: read it
as a help to the Grabar, not in its place.

`04.txt`: a translation into modern Eastern
Armenian of `grabar/grigor-tatevatsi/2-dzmeran-hator/04.txt`
(part 4 of 18 of Ձմեռան հատոր: ten sermons on
fasting and Christ's temptations, human trials,
fasting days, martyrs and St Sargis, the
Translators, the Church's teachers and bishops,
and the investiture and duties of a vardapet),
made by GPT-6 on 2026-12-07 at the user's request,
following the same line-by-line method. It is a
machine translation, not a published or reviewed
one: read it as a help to the Grabar, not in its
place.

`05.txt`: a translation into modern Eastern
Armenian of `grabar/grigor-tatevatsi/2-dzmeran-hator/05.txt`
(part 5 of 18 of Ձմեռան հատոր: nine sermons on
wisdom and practical virtue, spiritual overseers
and their duties, the light of wisdom and good
works, the wise and the young, the remembrance of
the Creator, angels and demons, and the praise of
wisdom and the martyrs, Գլուխ ԼԴ–ԽԲ), made by GPT-6
on 2026-12-07 at the user's request, following the
same line-by-line method. It is a machine
translation, not a published or reviewed one: read
it as a help to the Grabar, not in its place.

`12.txt`: a translation into modern Eastern
Armenian of
`grabar/grigor-tatevatsi/2-dzmeran-hator/12.txt`
(part 12 of 18 of Ձմեռան հատոր: sermons ՃԷ–ՃԺԴ
on Palm Sunday and Christ's entry into Jerusalem,
the Great Week, creation and Noah's flood, the ten
virgins, the anointing at Bethany, and repentance;
1,335 reader lines), made by ChatGPT (GPT-6) on
2026-12-10 at the user's request, following the
same line-by-line method. It is a machine
translation, not a published or human-reviewed
text: read it as a help to the Grabar, not in its
place.

`14.txt`: a translation into modern Eastern
Armenian of
`grabar/grigor-tatevatsi/2-dzmeran-hator/14.txt`
(part 14 of 18 of Ձմեռան հատոր: sermons ՃԻԴ–ՃԼԳ
on the blessing of the chrism, the washing of the
feet on Great Thursday, the font, Good Friday and
the cross; 1,142 reader lines), made by Claude
(Claude Opus 5.5) on 2026-12-19 at the user's
request, following the same line-by-line method.
The Grabar repeats two sentences (lines 243–246
and 866–867); see the work notes. It is a machine
translation, not a published or human-reviewed
text: read it as a help to the Grabar, not in its
place.

`15.txt`: a translation into modern Eastern
Armenian of
`grabar/grigor-tatevatsi/2-dzmeran-hator/15.txt`
(part 15 of 18 of Ձմեռան հատոր: sermons ՃԼԴ–ՃԽ
on Holy Saturday and the descent into hell, the
blessing of God at Easter, going up to Jerusalem,
the paschal lamb and the resurrection; 1,234
reader lines), made by Claude (Claude Opus 5.5)
on 2026-12-19 at the user's request, following the
same line-by-line method. The Grabar repeats one
sentence (lines 672–673); see the work notes. It
is a machine translation, not a published or
human-reviewed text: read it as a help to the
Grabar, not in its place.

`16.txt`: a translation into modern Eastern
Armenian of
`grabar/grigor-tatevatsi/2-dzmeran-hator/16.txt`
(part 16 of 18 of Ձմեռան հատոր: sermons ՃԽԱ–ՃԽԸ
on Easter Sunday, New Sunday and Thomas, the
church and its blessing, the Ascension, the
Second Palm Sunday and Pentecost; 1,316 reader
lines), made by Claude (Claude Opus 5.5) on
2026-12-22 at the user's request, following the
same line-by-line method. The Grabar repeats a
few words (lines 94–95, 171, 359, 363); see the
work notes. It is a machine translation, not a
published or human-reviewed text: read it as a
help to the Grabar, not in its place.

`17.txt`: a translation into modern Eastern
Armenian of
`grabar/grigor-tatevatsi/2-dzmeran-hator/17.txt`
(part 17 of 18 of Ձմեռան հատոր: sermons ՃԽԹ–ՃԾԵ
on the Ascension, the Holy Spirit and Pentecost;
1,437 reader lines), made by Claude (Claude Opus
5.5) on 2026-12-22 at the user's request,
following the same line-by-line method. The
Grabar repeats a few words and passages (lines
91, 386, 814, 1159 and 1162); see the work
notes. It is a machine translation, not a
published or human-reviewed text: read it as a
help to the Grabar, not in its place.

`18.txt`: a translation into modern Eastern
Armenian of
`grabar/grigor-tatevatsi/2-dzmeran-hator/18.txt`
(part 18 of 18 of Ձմեռան հատոր: sermons ՃԾԶ–ՃԿ
on the coming of the Holy Spirit, chapter ՃԿԱ on
bishop Hovhannes and the building of Tatev, the
list of chapters, the alphabetical index and the
colophon of the 1740 edition; 1,432 reader lines),
made by Claude (Claude Opus 5.5) on 2026-12-22 at
the user's request, following the same
line-by-line method. The index entries keep their
page numbers and their Grabar order; see the work
notes. It is a machine translation, not a
published or human-reviewed text: read it as a
help to the Grabar, not in its place.

## ashkharhabar/mkhitar-gosh/1-datastanagirk-a/

`01.txt`: a translation into modern Eastern
Armenian of `grabar/mkhitar-gosh/1-datastanagirk-a/01.txt`
(part 1 of 2 of Գիրք Դատաստանի, Ա խմբագրութիւն:
the preface in eleven chapters, with the colophon
of 1184, and laws Ա–ՃԷ: on judges, kings, monks,
teachers and priests, marriage and divorce,
children, serfs, finds, church property and
bishops, slaves, wounds, animals, theft, fire,
deposits, pledges, loans, sales and inheritance),
made by Claude (Anthropic's AI model) on
2026-11-11 at the user's request, the same way as
the translation of Ամառան հատոր above. It is a
machine translation, not a published or reviewed
one: read it as a help to the Grabar, not in its
place.

`02.txt`: the same for
`grabar/mkhitar-gosh/1-datastanagirk-a/02.txt`
(part 2 of 2, laws ՃԸ–ՄԾԱ: more laws from
Deuteronomy, on witnesses, lost things, pledges
and wages; the canons of the councils and of the
fathers on bishops, priests, marriage and
divorce, questions and answers; inheritance and
wills; kinship in marriage; the nine orders of
angels, of the church and of the Byzantine
palace; killing with and without intent,
physicians, craftsmen, herdsmen, millers, trade
and prices, boundaries and places of pilgrimage,
to the closing line of the book), made by Claude
on 2026-11-12 at the user's request, the same
way. With it the whole of redaction Ա is
translated. It is a machine translation too.

## ashkharhabar/mkhitar-gosh/2-datastanagirk-b/

`01.txt`: a translation into modern Eastern Armenian of
`grabar/mkhitar-gosh/2-datastanagirk-b/01.txt`
(part 1 of 2 of Գիրք Դատաստանի, Բ խմբագրութիւն:
the preface and the first part of the laws and canons,
through item 108 at the end), made by ChatGPT (GPT-6)
on 2026-11-12 at the user's request, following the
method recorded for Mkhitar Gosh's redaction Ա.
It is a machine translation, not a published or
human-reviewed text: read it as a help to the Grabar,
not in its place.

`02.txt`: a translation into modern Eastern Armenian of
`grabar/mkhitar-gosh/2-datastanagirk-b/02.txt`
(part 2 of 2, continuing with item 109 and ending at
item 130 and the colophon: the remaining canons,
the nine orders of angels, church and palace,
and secular laws on kingship, inheritance, property,
trade, labor, injury and homicide), made by ChatGPT
(GPT-6) on 2026-11-12 at the user's request, following
the same method. The source was split into 1,369
reader lines; there were no instances of `։` without
a following space. The translation is a machine
translation, not a published or human-reviewed text.

## ashkharhabar/grigor-tatevatsi/1-girk-harcmanc/

`01.txt`: a translation into modern Eastern Armenian of
`grabar/grigor-tatevatsi/1-girk-harcmanc/01.txt`
(part 1 of 12 of Գիրք հարցմանց, 2,865 lines), made
by ChatGPT (GPT-6) on 2026-11-12 at the user's
request. Passages that are uncertain or damaged in
the source are marked `*` (78 lines) for review.
It is a machine translation, not a published or
human-reviewed text: read it as a help to the Grabar,
not in its place.

`02.txt`: the same for part 2 of 12 (3,439 lines, the
Questions against the two-natures teachers, the
proofs from Scripture, and the third volume, on the
theology of Dionysius, as far as the angels),
made by Claude (Sonnet 5.5) on 2026-11-13 at the
user's request. Passages that are uncertain or
damaged in the source (the Digilib text has broken
words) are marked with a trailing `*` (63 lines).
Machine translation, not human-reviewed.

`03.txt`: the same for part 3 of 12 (3,513 lines: the
end of the third volume, on the orders of angels and
on the demons, and the fourth volume's table of
contents and its first questions, on God's work, the
elements, the heavens, the luminaries, the calendar
and the months), made by Claude (Opus 5.5) on
2026-12-13 at the user's request, in chunks of
190–250 lines, each checked. Uncertain or damaged
passages are marked with a trailing `*` (46 lines).
Machine translation, not human-reviewed.

`04.txt`: the same for part 4 of 12 (3,962 lines: the
end of the fourth volume, on the elements, the
weather, water, earth, plants, animals and Paradise,
and the fifth volume's table of contents and its
first questions, on man's body, soul, conception,
ages, dreams and wisdom, and man as the image of
God), made by Claude on 2026-12-13 at the user's
request, in chunks of about 200 lines, each checked.
Uncertain or damaged passages are marked with a
trailing `*` (133 lines). Machine translation, not
human-reviewed.

`11.txt` and `12.txt`: the same for parts 11 and 12
of 12 (2,672 and 86 lines: the end of the tenth
volume, on the third, seventh and later days after a
death, the souls after death, their abodes, the
purgatory of the Franks and the answers to it, the
Antichrist, the resurrection, the end of the world,
the Second Coming, the Cross, the Judgement and its
scales; and the last questions, on the winepresses,
the smoke and the fire without end), made by Claude
on 2026-12-25 at the user's request, in chunks of
about 150 lines, each checked. Uncertain or damaged
passages are marked with a trailing `*` (68 and 1
lines). Parts 5 to 10 are described in
`notes/1-girk-harcmanc.md`. Machine translation, not
human-reviewed.

## ashkharhabar/hovhan-mamikonean/1-patmutiun-taronoy/

`01.txt`: a translation into modern Eastern Armenian
of `grabar/hovhan-mamikonean/1-patmutiun-taronoy/01.txt`,
line for line, made by Claude (Anthropic's AI model)
on 2026-11-22 at the user's request, in chunks of
80–110 lines, each checked against the Grabar
(section 6 of `TRANSLATION_GUIDE.md`): first the part
attributed to Zenob Glak, lines 1–654 (sections
[Ա]–[Դ]: Grigor's letter to Caesarea and its answer,
the letters of the Syrian bishops, and Zenob's
answer with the first and second battles at Արձան),
then Hovhan Mamikonean's, lines 655–1704 ([Ե]–[ԺԱ]:
the abbots of Glak, the wars of Մուշեղ, Վահան,
Սմբատ and Տիրան against the Persians, the Ծիծառնէ
cross, and the colophon). It is a machine
translation, not yet read by a person. The `Ç…È`
quotations are `«…»` in the translation. Choices
and doubts: `notes/hovhan-mamikonean.md`.

## ashkharhabar/yeghishe/1-vasn-vardanay/

`01.txt`: a translation into modern Eastern Armenian
of `grabar/yeghishe/1-vasn-vardanay/01.txt`, the
first of two parts (the preface and chapters 1-4:
the time, Yazdegerd's deeds, the union of the Church
and the revolt, Vasak's betrayal), line for line,
made by Claude (Anthropic's AI model) on 2026-12-18
at the user's request, in fifteen chunks of 36-80
lines, each checked against the Grabar (section 6 of
`TRANSLATION_GUIDE.md`). It is a machine
translation, not yet read by a person. `02.txt`:
the second and last part (chapters 5-7: the battle of
Avarayr, Vasak's fall, the martyrdom of the priests,
the prisoners and the women), made the same way on
2026-12-18 in twenty chunks of 55-70 lines. Choices
and doubts: `notes/yeghishe-vasn-vardanay.md`.

## ashkharhabar/smbat-sparapet/1-datastanagirk/

`01.txt`: a translation into modern Eastern
Armenian of `grabar/smbat-sparapet/1-datastanagirk/01.txt`
(Սմբատ Սպարապետ, Դատաստանագիրք: the law book of
the Cilician Armenian kingdom, 1265, in his own
words "moved from the old and hard language into
ours": the rights of kings, princes, spoils and
taxes; the church, its orders, bishops, priests and
monks; marriage and divorce; murder and wounds;
inheritance, slaves, pledges, sales, damages and
wages), made by Claude (Anthropic's AI model) on
2026-11-15 at the user's request, in chunks of about
100 lines, each checked against the Grabar before
the next (section 6 of `TRANSLATION_GUIDE.md`). It is
a machine translation, not a published or reviewed
one: read it as a help to the Grabar, not in its
place. The Grabar is in the Middle Armenian of the
13th century, full of words from French, Greek,
Arabic and Persian that no list of ours covers;
the words that stay unclear, and the guesses, are
in `notes/smbat-sparapet.md`.

## ashkharhabar/smbat-sparapet/2-taregirk/

`01.txt` and `02.txt`: a translation into modern
Eastern Armenian of `grabar/smbat-sparapet/2-taregirk/`
(Սմբատ Սպարապետ, Տարեգիրք: the chronicle of Armenia,
Byzantium and Cilicia from the Armenian year 400
(951) to 779 (1330), with the lists at the end of
the edition: the sees of Antioch, the princes and
kings of Cilicia, the Roman emperors, the patriarchs
of Constantinople, the eras), made by Claude
(Anthropic's AI model) on 2026-11-16 at the user's
request, in chunks of 20–60 lines, each checked
against the Grabar (section 6 of
`TRANSLATION_GUIDE.md`). It is a machine translation,
not a published or reviewed one: read it as a help to
the Grabar, not in its place. The later entries,
Smbat's own and those of his continuators, are in the
Middle Armenian of Cilicia, with Arabic, Persian,
Turkish and French words; the words that stay unclear,
and the guesses, are in
`notes/smbat-sparapet-taregirk.md`. Each year entry
starts with its year (`413 թվականին`, `Իսկ Հայոց 410
թվականին`), so the Contents list of the translation
is the same as the Grabar's.

## All translations

- License: CC BY-SA 4.0 (see `CONTRIBUTING.md`).
  Who reviews each part, and how far, is in
  `TRANSLATIONS.tsv`; a part marked `review` or
  `reviewed` there is no longer only the machine
  translation described above.
- Reformed (Soviet) spelling, as written in Armenia
  today.
- The lines match the Grabar one for one: one
  Grabar sentence per line and its translation on the
  same line of the translated file, so the web reader shows the
  two side by side. Where the translation joins what
  the Grabar says in two sentences (mostly the words
  before a quotation, which the Grabar ends with
  `։`), it is cut at the same place, so some lines
  end in a comma or a `.`.
- Quotations keep the parentheses (Ամառան հատոր)
  or the «» (Ձմեռան հատոր, Smbat's Տարեգիրք, with
  its one unopened `»` too) of the Grabar; the
  Datastanagirk has neither, and none are added.
  Slips and repeated passages in the Digilib text are
  translated as they stand, not corrected.

## grabar/nerses-shnorhali/

Seven works of Nerses Shnorhali (Ներսէս Շնորհալի,
1102–1173, Catholicos of the Armenians), from
Digilib, like the Tatevatsi works above (same
remarks on the source and license).

| Folder | Work | Digilib | Sections |
|--------|------|---------|---------:|
| `1-tught-yndhanrakan/` | Թուղթ ընդհանրական (General Epistle), prose | [299](https://www.digilib.am/book/299/) | 10 |
| `2-voghb-edesioy/` | Ողբ Եդեսիոյ (Lament on Edessa), verse | [301](https://www.digilib.am/book/301/) | 14 |
| `3-vipasanutyun/` | Վիպասանութիւն (a history in verse) | [300](https://www.digilib.am/book/300/) | 2 |
| `4-gandzer/` | Գանձեր, տաղեր, փոխեր (hymns) | [296](https://www.digilib.am/book/296/) | 14 |
| `5-tagher/` | Տաղեր (songs) | [298](https://www.digilib.am/book/298/) | 102 |
| `6-yaghags-yerkni/` | Յաղագս երկնի եւ զարդուց նորա (On the heavens), verse | [295](https://www.digilib.am/book/295/) | 1 |
| `7-hanelukner/` | Հանելուկներ (riddles), verse | [297](https://www.digilib.am/book/297/) | 1 |

Downloaded on 2026-11-07 with
`scripts/fetch-digilib.py`, made the same way as
the Tatevatsi works:

```sh
D=books/grabar/nerses-shnorhali
scripts/fetch-digilib.py 299 "Թուղթ ընդհանրական" $D/1-tught-yndhanrakan
scripts/fetch-digilib.py 301 "Ողբ Եդեսիոյ" $D/2-voghb-edesioy
scripts/fetch-digilib.py 300 "Վիպասանութիւն" $D/3-vipasanutyun
scripts/fetch-digilib.py 296 "Գանձեր, տաղեր, փոխեր" $D/4-gandzer
scripts/fetch-digilib.py 298 "Տաղեր" $D/5-tagher
scripts/fetch-digilib.py 295 "Յաղագս երկնի եւ զարդուց նորա" $D/6-yaghags-yerkni
scripts/fetch-digilib.py 297 "Հանելուկներ" $D/7-hanelukner
```

Notes:

- Each work is small enough for one part (`01.txt`).
- The headings are Digilib's section numbers
  (`[Ա]`, `[1]`, …). In `4-gandzer/` they start at
  `[ՃԳ]`, as on Digilib, and one section is only a
  group heading (`- ՀԱՎԵԼՎԱԾՆԵՐ ՏԱՂԵՐ ՓՈԽԵՐ`) with
  no text of its own.
- The poems have one verse per line; the General
  Epistle has long paragraphs, like Tatevatsi.
- Digilib writes `:` for the Armenian full stop `։`
  and `'` for the stress mark `՛` here; they are kept
  as on Digilib (the reader counts `:` as a sentence
  end too).
- The riddles (`7-hanelukner/`) are not Grabar but
  Middle Armenian, the language of the 12th–13th
  centuries (`զետ` "like", `ու` "and", `կու`,
  `հանց`, verbs such as `դառնա`, `կարդա`). They are
  kept here with the other works under his name.

`2-voghb-edesioy/01.txt` is the 14-section poem
Ողբ Եդեսիոյ, copied from Digilib 301 with its verse
lines and section markers intact (1091 lines including
titles and blank lines). The source file was not
modified for this translation. The modern Armenian
draft is a deliberately non-graphic adaptation in the
siege and later polemical passages; it is not a strict
line-faithful rendering of every violent image and
requires human review before scholarly use.

`6-yaghags-yerkni/01.txt` is the poem Յաղագս երկնի
եւ զարդուց նորա, as on Digilib 295 (265 lines with
the title, one section and blank lines; 260 verse
lines). The source was not changed. It has many
scanning slips (`Բնուէթեամբ`, `Րոպէից`, `էաղեցաւ`,
`թառք`); the translation reads them as the sense
asks and lists them in
`notes/nerses-shnorhali-yaghags-yerkni.md`.

`4-gandzer/01.txt` is the hymn book Գանձեր, տաղեր,
փոխեր, as on Digilib 296 (1,141 lines with titles
and blank lines; 13 sections, `[ՃԳ]` to `[ՃԺԵ]`,
and the group heading `- ՀԱՎԵԼՎԱԾՆԵՐ ՏԱՂԵՐ ՓՈԽԵՐ`).
The source was not changed. It has scanning slips
(`փալյման`, `Մարբամու`, `Հագւոյ`, `մարկան`,
`իմաբտութեան`, `Էղեալ ... ՚ստ`); the translation
reads them as the sense asks and lists them in
`notes/nerses-shnorhali-gandzer.md`.

`3-vipasanutyun/01.txt` is the poem Վիպասանութիւն,
as on Digilib 300 (1,636 lines with titles and blank
lines; two sections, `[Ա]` the preface and `[Բ]` the
history, written in 570 of the Armenian era, 1121).
The source was not changed. Line 71 holds two verses
on one line, kept so. It has scanning slips
(`ակզբնաւորեալ`, `աշխահի`, `էագաւորեալ`,
`լուսաւերոալ`, `Իամստութեան`, `մեց`, `Ջարաց`, a `«`
closed by `ե`); the translation reads them as the
sense asks and lists them in
`notes/nerses-shnorhali-vipasanutyun.md`.

`5-tagher/01.txt` is the song book Տաղեր, as on
Digilib 298 (3,947 lines with titles and blank
lines; 102 sections, `[Ա]` to `[ՃԲ]`, one written
`[ժէ]`). The source was not changed. Some songs come
twice or three times with small differences, under
headings that are not sections (`ԼԶա.`, `ԼԶբ.`,
`ԼԸա.`, `ԽԳա.`, `ԾԸա.`, `ԾԸբ.`, `Ճա.`). It has
scanning slips (`ÿստ`, `՚ստ`, `Իիւսեալ`, a `«` closed
by `ե`); the translation reads them as the sense asks
and lists them in
`notes/nerses-shnorhali-tagher.md`.

## grabar/mkhitar-gosh/

The law book of Mkhitar Gosh (Մխիթար Գոշ, about
1130–1213), Գիրք Դատաստանի (Datastanagirk), from
Digilib, like the Tatevatsi works above (same
remarks on the source and license). Digilib has it
in three redactions (խմբագրութիւն), each a book of
its own; they are the same work, worded and
numbered differently. These are Gosh's only books
on Digilib (his fables are not there).

| Folder | Work | Digilib | Sections | Parts |
|--------|------|---------|---------:|------:|
| `1-datastanagirk-a/` | Գիրք Դատաստանի, Ա խմբ. | [277](https://www.digilib.am/book/277/) | 264 | 2 |
| `2-datastanagirk-b/` | Գիրք Դատաստանի, Բ խմբ. | [278](https://www.digilib.am/book/278/) | 268 | 2 |
| `3-datastanagirk-c/` | Գիրք Դատաստանի, Գ խմբ. | [279](https://www.digilib.am/book/279/) | 263 | 2 |

Downloaded on 2026-11-11 with
`scripts/fetch-digilib.py`, made the same way as
the Tatevatsi works:

```sh
D=books/grabar/mkhitar-gosh
scripts/fetch-digilib.py 277 "Գիրք Դատաստանի, Ա խմբագրութիւն" $D/1-datastanagirk-a
scripts/fetch-digilib.py 278 "Գիրք Դատաստանի, Բ խմբագրութիւն" $D/2-datastanagirk-b
scripts/fetch-digilib.py 279 "Գիրք Դատաստանի, Գ խմբագրութիւն" $D/3-datastanagirk-c
```

Notes:

- The headings are Digilib's section numbers
  (`[Ա]`, `[Բ]`, …); the title of each law
  (`ՅԱՂԱԳՍ ԴԱՏԱՍՏԱՆԱՑ …`, in Գ `ԳԼՈՒԽ … ՎԱՍՆ …`)
  is the first line under it. The numbers start
  again where the laws begin, after the preface.
- 2 sections in Ա, 3 in Բ and 2 in Գ are only
  headings (the title or `Նախադրութիւն`, and the
  start of the laws) with no text of their own.
- Բ numbers the laws in the text as well
  (`1. «…`), and puts them in «».
- `1-datastanagirk-a/01.txt` and `02.txt`, and
  `2-datastanagirk-b/01.txt` and `02.txt`, are cut
  into reader lines, like the Tatevatsi parts above,
  to be read beside their translations in
  `ashkharhabar/` (no `։` without a following space
  in any of these files).

## grabar/eznik-koghbatsi/

Եղծ աղանդոց, the four-book work of Եզնիկ Կողբացի
(Eznik Koghbatsi), from Digilib, book
[162](https://www.digilib.am/book/162/). The work is
in the public domain; Digilib does not state a license
for its typed copy.

| Folder | Work | Digilib | Parts |
|--------|------|---------|------:|
| `1-yeghts-aghandots/` | Եղծ աղանդոց | [162](https://www.digilib.am/book/162/) | 2 |

The Grabar files `01.txt` and `02.txt` are the two
parts. They were cut into reader lines: one sentence
per line after `։`, with a blank line where a Digilib
paragraph ended. Only line breaks changed. Part 1 has
976 source lines and 2,042 reader lines; one `։` had
no space after it. Part 2 has 430 source lines and 904
reader lines; no `։` lacked a following space.

The translation leaves out Digilib's inline page
references and page-folio marks, and joins words split
by page breaks. The section markers are kept exactly.

The first part contains a repeated passage: the block
under `[Գ]` repeats the preceding block under `[Բ]`.
This repetition is present in the Grabar source and was
preserved in the translation. The first part has one
instance of `։` without a following space; this was
counted when splitting it into reader lines.
Choices and uncertain readings for the translation
are in `notes/eznik-koghbatsi.md`.

## grabar/grigor-narekatsi/

The Book of Lamentations of Grigor Narekatsi
(Գրիգոր Նարեկացի, about 951–1003), Մատեան
ողբերգութեան, from Digilib, like the Tatevatsi
works above (same remarks on the source and
license).

| Folder | Work | Digilib | Sections | Parts |
|--------|------|---------|---------:|------:|
| `1-matean-voghbergutyan/` | Մատեան ողբերգութեան (Book of Lamentations), verse | [178](https://www.digilib.am/book/178/) | 96 | 3 |

Downloaded on 2026-11-11 with
`scripts/fetch-digilib.py`, made the same way as
the Tatevatsi works:

```sh
D=books/grabar/grigor-narekatsi
scripts/fetch-digilib.py 178 "Մատեան ողբերգութեան" $D/1-matean-voghbergutyan
```

Notes:

- The 95 chapters (Բան) have Digilib's numbers as
  headings, `[Ա]` to `[ՂԵ]`, after one group
  heading (`- ԲԱՆ`) with no text of its own. Each
  chapter starts with its title (`Ի ԽՈՐՈՑ ՍՐՏԻՑ
  ԽԱՒՍՔ ԸՆԴ ԱՍՏՈՒԾՈՅ`) and the numbers of its
  parts (`Ա`, `Բ`, …) stand on lines of their own.
- The parts preserve Digilib's sentence and
  paragraph breaks: `01.txt` has 964 reader lines,
  `02.txt` has 3,933, and `03.txt` has 1,795.
  Parts 2 and 3 contain verse fragments, so a sentence
  may run across several lines; the long meditations
  in part 3 (`[ՂԲ]` and `[ՂԳ]`) remain as paragraphs.
  No `։` in part 3 lacked a following space.
- Digilib writes `~` for the exclamation mark `՜`,
  mostly inside a word (`Ձա~յն`), where the reader
  would cut the word in two; all 121 were replaced
  with `՜`. Otherwise the text is as on Digilib:
  `:` for `։`, `` ` `` for `՝` and `'` for the
  stress mark `՛`, as in the Shnorhali works.

Translation of part 1 (`01.txt`) was made by ChatGPT
(GPT-6) on 2026-11-15 in modern Eastern Armenian, line for line
(964 lines). It remains a machine draft, not yet
human-reviewed; see `notes/grigor-narekatsi.md`.

Translation of part 2 (`02.txt`) was made by Claude on
2026-11-24 in modern Eastern Armenian, line for line
(3,933 lines, chapters `[ԼԷ]` to `[ՀԴ]`). It remains a
machine draft, not yet human-reviewed. The Grabar lines
of this part are verse lines, not whole sentences, so
the translation keeps one fragment on each line. Source
oddities (a repeated or missing chapter letter, a stray
character) are listed in `notes/grigor-narekatsi.md`.

Translation of part 3 (`03.txt`) was made by GPT-6
on 2026-12-06 in modern Eastern Armenian, line for line
(1,795 lines, chapters `[ՀԵ]` to `[ՂԵ]`). It remains a
machine draft, not yet human-reviewed. The source has
no `։` without a following space. The marker `[ՁԴ ]`
at line 957 has a space before `]`, and the marker
of chapter 87 (line 1130) reads `[ԶԷ]`; both are
copied exactly;
see `notes/grigor-narekatsi.md` for translation notes
and points for human review.


## grabar/grigor-narekatsi/2-gandzer-tagher/

Գանձեր եւ Տաղեր, the odes and songs of Grigor
Narekatsi, from Digilib
(<https://www.digilib.am/book/3052/>; book 3052),
typed Grabar fetched with `scripts/fetch-digilib.py`.
Digilib attributes the collection to Grigor
Narekatsi; this records the source's attribution, not
an independent check of every text in it. (This note
was `SOURCE.md` in the book's folder, where the
Library took it for a part of the book.)

| Folder | Work | Digilib | Sections | Parts |
|--------|------|---------|---------:|------:|
| `2-gandzer-tagher/` | Գանձեր և տաղեր (Odes and Songs) | [3052](https://www.digilib.am/book/3052/) | 31 | 1 |

The single Grabar part (`01.txt`) has 2,327 reader lines.
It contains 31 main numbered headings, from Ա to ԼԱ,
with additional subheadings and a separate `Գանձեր`
heading. Duplicate title lines are retained. One `։`
has no following space (line 783, followed by a comma).
The source also contains apparent typing or transcription
irregularities in headings, such as `ԵԿԵՂԵՑԻՈ8` at line
746; the Grabar text is left unchanged.

## grabar/anania-shirakatsi/

Nineteen works of Anania Shirakatsi (Անանիա Շիրակացի,
c. 610–685) in Grabar, from Digilib
(<https://www.digilib.am>): the texts are centuries
old and in the public domain; Digilib states no
license for its typed copies.

| Folder | Work | Digilib |
|--------|------|---------|
| `1-zatki-char/` | Զատկի ճառ | [81](https://www.digilib.am/book/81/) |
| `2-ampoc-nshanac/` | Յաղագս ամպոց եւ նշանաց | [60](https://www.digilib.am/book/60/) |
| `3-i-yaytnutyun/` | Ի յայտնութիւն Տեառն եւ Փրկչին մերոյ | [64](https://www.digilib.am/book/64/) |
| `4-yishatakaran/` | Յիշատակարան | [66](https://www.digilib.am/book/66/) |
| `5-harcman-lucman/` | Յաղագս հարցման եւ լուծման | [67](https://www.digilib.am/book/67/) |
| `6-kenac-iuroc/` | Վասն որպիսութեան կենաց իւրոց | [68](https://www.digilib.am/book/68/) |
| `7-khrakhchanakank/` | Խրախճանականք | [70](https://www.digilib.am/book/70/) |
| `8-mghonachapk/` | Մղոնաչափք եւ Օդաչափք | [74](https://www.digilib.am/book/74/) |
| `9-patmutyun/` | Պատմութիւն | [75](https://www.digilib.am/book/75/) |
| `10-bacayaytutyan-tvoc/` | Սակս բացայայտութեան թուոց | [76](https://www.digilib.am/book/76/) |
| `11-shrjagayutyan-erknic/` | Յաղագս շրջագայութեան երկնից | [79](https://www.digilib.am/book/79/) |
| `12-tomarakan-patarik/` | Տոմարական պատառիկ | [80](https://www.digilib.am/book/80/) |
| `13-akanc-patuakanac/` | Յաղագս ականց պատուականաց | [59](https://www.digilib.am/book/59/) |
| `14-shaghkaputyan/` | Յաղագս շաղկապութեան արեգական եւ լուսնի | [61](https://www.digilib.am/book/61/) |
| `15-ashkharhacuyc/` | Աշխարհացոյց | [62](https://www.digilib.am/book/62/) |
| `16-yapoc-chapuc/` | Յաղագս յափոց, չափուց եւ պատարաց | [63](https://www.digilib.am/book/63/) |
| `17-kendanatesakac/` | Յաղագս կենդանատեսակաց | [69](https://www.digilib.am/book/69/) |
| `18-kshroy-kshroc/` | Յաղագս կշռոյ, կշռոց եւ կշռորդաց | [72](https://www.digilib.am/book/72/) |
| `19-orchaputyun-sheki/` | Որչափութիւն շեկի | [77](https://www.digilib.am/book/77/) |

Downloaded on 2026-11-13 with
`scripts/fetch-digilib.py` (`ID TITLE OUT`), each
work as one part; made as for Grigor Tatevatsi above.
`1`–`12` are the books Digilib's list marks `grabar`;
`13`–`19` are marked `unclear` or `modern` there, and
were taken after the user read a sentence of each
and judged them Grabar (many are lists of numbers
and measures). Not taken: 58 and 65 (tables of
letter-numerals), 73 and 78 (no typed text).

`5-harcman-lucman/01.txt` had 111 lines before
sentence splitting and has 279 lines after it. None of
the 170 `։` marks lacked a following space in the
Digilib text. Nineteen page marks are kept in the
Grabar and omitted from the translation.

`6-kenac-iuroc/01.txt` is split into 54 lines
(49 sentences); none of its 49 `։` marks lacked a
following space in the Digilib text. Its page marks
interrupt words in several places.

`11-shrjagayutyan-erknic/01.txt` had 33 lines before
sentence splitting and has 97 lines after it (54
sentences). None of the 54 `։` marks lacked a following
space in the Digilib text. There are no page marks.

`12-tomarakan-patarik/01.txt` is split into 48 lines
(37 sentences); none of its 37 `։` marks lacked a
following space in the Digilib text. Page marks occur
at `/3b/`, `/4a/`, `/5a/` and `/5b/`.

`19-orchaputyun-sheki/01.txt` had 16 lines before
sentence splitting and has 90 lines after it (76
sentences). None of the 76 `։` marks lacked a following
space in the Digilib text. Nine page marks are kept in
the Grabar and omitted from the translation.

## grabar/agathangelos/1-patmutiun-hayots/

*Պատմութիւն Հայոց* by Agathangelos, from Digilib,
the digital library of Armenian literature of the
American University of Armenia
(<https://www.digilib.am/book/54/>; book 54).
The work has 138 sections in four parts. The text is
from an old printed edition; the work is in the public
domain, while Digilib does not state a license for its
typed copy.

Downloaded with `scripts/fetch-digilib.py`. Each part
is split at section boundaries. Part 1 had 499 lines
before sentence splitting and has 1300 lines after it;
one sentence per line, with blank lines between the
source paragraphs. No `։` lacked a following space in
the source. Only line breaks and paragraph spacing were
changed; the Grabar wording is unchanged.

## grabar/movses-khorenatsi/1-patmutiun-hayots/

*Պատմութիւն Հայոց* by Movses Khorenatsi, from
Digilib, in three books (`01.txt`-`03.txt`).

`01.txt` (Book 1): the Digilib text wrote every
sentence end as an ASCII `:`; all 913 were changed
to `։` (24 real `։` were already there), and the
file was cut one sentence per line, with a blank
line between paragraphs (1,662 lines). Nothing else
was changed. `02.txt` (1,380 lines) and `03.txt` (396 lines) got
the same change (colons to `։`, one sentence per line).

## ashkharhabar/movses-khorenatsi/1-patmutiun-hayots/

`01.txt`: a translation into modern Eastern
Armenian of `grabar/movses-khorenatsi/1-patmutiun-hayots/01.txt`
(Book 1), line for line (1,662 lines). A machine
translation (Claude), not yet reviewed; the doubts
are in `notes/movses-khorenatsi.md`.

`02.txt`: the same for Book 2 (1,380 lines).

`03.txt`: the same for Book 3 (396 lines).

## grabar/yeghishe/1-vasn-vardanay/

*Վասն Վարդանայ եւ Հայոց պատերազմին* by Yeghishe,
from Digilib (book 150), in two parts. Part 1 was cut
into sentences on 2026-12-18, before its translation
(a line after each `։` followed by a space; a `»` or
`)` right after it stays on the line; a blank line
between Digilib's long paragraphs, none between the
short lines of the lists): 366 lines became 1036.
Only line breaks changed. None of its 731 `։` lacked
a following space. Digilib's verse numbers (`1`, `2`,
...; they start again in each chapter) and its `*`
marks are kept, as in `hovhan-mamikonean/`; so are
its oddities: a space before `։` and `,`, `՟` for a
dash (lines 163 and 365), a stray backquote (lines
508 and 620), and a `1` glued to the heading
`1Երրորդ յեղանակ` (line 557).
Part 2 was cut in the same way on 2026-12-18 (a
blank line on either side of a source line over 200
characters, the rule that gives part 1's split):
377 lines became 1224, only line breaks changed, and
none of its 895 `։` lacked a following space. Its
oddities, kept: `՟` for a dash (line 572), a stray
backquote (lines 634 and 723), a `1` glued to
`1Եւթներորդ յեղանակ` (line 491), `1ԱՆՈՒԱՆՔ
ՆԱԽԱՐԱՐԱՑՆ` (line 1083) and `1ԴԱՐՁԵԱԼ ...
ԱՇԱԿԵՐՏԱՑ2 ՆՈՑՈՒՆՑ3` (line 960), and words split by
a space (`եթ է` at line 432, `թ է` at 867, `իբրե ւ`
at 1131, `յիշէի ն` at 299).

## grabar/yeghishe/2-meknutiun-ararodzots/

*Մեկնութիւն Արարածոց* by Yeghishe, from Digilib
(<https://www.digilib.am/book/1394/>; book 1394), a
critical edition of fragments attributed to him, in
108 sections and three parts; fetched with `--by-id`
(Digilib lists the first sections out of order).
Part 1 had 847 lines before sentence splitting and has
1483 lines after it, split at `։`, with blank lines
between the source paragraphs. Part 2 had 367 lines
before sentence splitting and has 852 reader lines
after it, split at `։`, with blank lines between the
source paragraphs. Across Part 2, 757 full stops were
found and none lacked a following space. Part 3 (the
editor's notes on the manuscripts and the appendix of
fragments) had 313 lines before sentence splitting and
has 978 after it, split at `։`, with blank lines
between the source paragraphs; of its 633 full stops
one lacked a following space. Only line breaks and
paragraph spacing were changed; the Grabar wording is
unchanged.

## ashkharhabar/yeghishe/2-meknutiun-ararodzots/

`03.txt`: a translation into modern Eastern Armenian
of `grabar/yeghishe/2-meknutiun-ararodzots/03.txt`,
the third and last part (the editor's notes on which
manuscripts name Yeghishe, and the appendix of
fragments), line for line, made by Claude (Anthropic's
AI model) on 2026-12-23 at the user's request, in
twelve chunks of 60-100 lines, each aligned with the
Grabar (section 6 of `TRANSLATION_GUIDE.md`). It is a
machine translation, not yet read by a person.
Choices and doubts: `notes/yeghishe.md`.

## grabar/yeghishe/4-kanonk/

*Կանոնք* attributed to Yeghishe, from Digilib
(<https://www.digilib.am/book/1396/>; book 1396),
one part of 36 numbered canons. The source had 7 lines
before sentence splitting and has 42 lines after it.
None of its 36 `։` marks lacked a following space in
the Digilib text. Only line breaks and paragraph
spacing were changed; the Grabar wording is unchanged.

## grabar/smbat-sparapet/1-datastanagirk/

*Դատաստանագիրք* by Smbat Sparapet, from Digilib
(<https://www.digilib.am/book/332/>; book 332), in
211 sections and one part. Part 1 had 1059 lines
before sentence splitting and has 1707 lines after
it, split at `։`, with blank lines between the
source paragraphs. One `։` had no space after it in
the source; it is cut there like the others. Only
line breaks and paragraph spacing were changed; the
Grabar wording is unchanged.

## grabar/smbat-sparapet/2-taregirk/

*Տարեգիրք* (the Chronicle) of Smbat Sparapet, from
the Paris 1859 edition: Տարեգիրք Սմբատայ
Սպարապետի, edited by K. Shahnazareants (public
domain), printed pages 21–141, from the scan Google
made and Robert Bedrosian put on the Internet
Archive
(<https://archive.org/details/SmbatGrabarTaregirk1859>;
PDF pages 26–156, where 51–60 scan 41–50 a second
time). The Archive's own text of the scan is
unreadable, so the text was typed by Claude (Anthropic's AI model) from the
page images, with a Tesseract OCR (`hye`) as a
first draft, page by page, each page read against
its image. 50 words whose letters were hard to read
in the scan are listed in
`notes/smbat-sparapet-taregirk.md`.

- Two parts, cut at the year 516 (`Ի թուին 516`),
  each under the library's 150,000 letters.
- One sentence per line, split at `։`; a blank line
  between the edition's paragraphs; the words cut at
  the line ends joined again.
- The editor's note numbers `(1)`–`(92)` are left
  out; his notes (pages 142–181) are not copied.
  His own additions in brackets, `(զնա)`, stay.
- Kept as printed: the misprints of the edition
  (`Ի թուին 841` for 741, `620` for 720), its
  spelling and its punctuation.
- After the chronicle the edition prints lists that
  belong to it (pages 133–141: the sees of Antioch,
  the princes and kings of Cilicia, the Roman
  emperors, the patriarchs of Constantinople, the
  eras, two last entries); they are at the end of
  part 2, their titles as lines of their own.
- The edition differs from the Venice 1956 one that
  Digilib has; when Digilib is back, its text can
  be compared with this one.

## grabar/smbat-sparapet/3-taregirk-digilib/

*Տարեգիրք* of Smbat Sparapet as typed on Digilib
(digilib.am, book 333,
<https://www.digilib.am/book/333/>), fetched with
`scripts/fetch-digilib.py --by-id 333` on 2026-11-19:
169 sections (the years) in two parts. Digilib's page
does not name the edition; our note on the 1859 text
(`notes/smbat-sparapet-taregirk.md`) says it is the
Venice 1956 one. It is a longer text than the 1859
edition in `2-taregirk/` (about 290,000 letters
against 120,000; 164 year headings against 114) and
ends with the colophon of Catholicos Grigor, 1007.
Kept as Digilib has it: each year is a heading line
of its own, the paragraphs follow, one per line.
The two are separate texts, not translations of each
other: the lines do not correspond.

Cut one sentence to a line on 2026-11-20 (only line
breaks changed; 1,041 and 1,056 lines; one `։` with no
space after it in part 1, none in part 2), for the
translation at the same path under `ashkharhabar/`.
Digilib's page marks (`/12ա/`, 354 in the text) and
its brackets `[ ]` are in the Grabar as they were; the
translation leaves out the page marks. The source has
an unclosed `«` here and there (the `»` typed as `ե`).


## grabar/davit-anyaght/, giwt-arahezatsi/, mambre-vertsanogh/

Six works from Digilib (digilib.am), fetched with
`scripts/fetch-digilib.py --by-id` on 2026-11-21, kept
as Digilib has them (a section is a heading line, its
paragraphs follow, one per line):

| Folder | Work | Digilib | Sections |
|--------|------|---------|----------|
| `davit-anyaght/1-sahmanq` | Սահմանք եւ տրամատութիւնք իմաստասիրութեան | [2600](https://www.digilib.am/book/2600/) | 34 |
| `davit-anyaght/2-verlutsakan` | Ի վերլուծականն Արիստոտէլի | [2601](https://www.digilib.am/book/2601/) | 14 |
| `davit-anyaght/3-nerazutyun` | Վերլուծութիւն Ներածութեան Պորփիւրի | [2602](https://www.digilib.am/book/2602/) | 29 |
| `davit-anyaght/4-storogutyun` | Մեկնութիւն Ստորոգութեանցն Արիստոտէլի | [2603](https://www.digilib.am/book/2603/) | 36 |
| `giwt-arahezatsi/1-tught-vache` | Թուղթ Գիւտայ առ սուրբն Վաչէ | [1519](https://www.digilib.am/book/1519/) | 1 |
| `mambre-vertsanogh/1-charq` | Մամբրէի վերծանողի ճառք | [1520](https://www.digilib.am/book/1520/) | 5 |

The Mambre Vertsanogh text was split into 647 numbered sentences
across five sermons, in 670 lines including titles and paragraph
breaks. Sentence counts are 203, 258, 90, 31 and 65; the first
sermon skips number 202 in the source. Twelve blank lines are
preserved, and no Armenian full stop is immediately followed by a
non-space character. The source has a trailing `*` after sentence
186 of the second sermon and `Ç`/`È` encoding artifacts in the
fifth sermon; see `notes/mambre-vertsanogh.md`. Only line breaks
were changed in the Grabar file.

Giwt Arahezatsi's letter to Vache (book 1519) was split
into 85 numbered sentences in 24 paragraphs. The source
part and translation each have 114 lines. Four sentence
endings use ASCII `:` instead of `։` (sentences 38, 57,
72 and 74); none of the Armenian full stops is followed
immediately by a non-space character. Sentence 61 has no
space after its number in the Digilib text. Only line
breaks were changed in the Grabar file.

### davit-anyaght/1-sahmanq (translated)

The Grabar file `01.txt` was cut at the numbers that
Digilib puts in front of each unit of the text, one
unit on a line; only line breaks changed. It had 451
lines and has 1,157. The section lines (`ՊՐԱԿՔ Ա` and
the rest, and the ordinal headings of the second work,
`ԱՌԱՋԻՆ` to `ՄԵՏԱՍԱՆԵՐՈՐԴ`) are kept as they are, and
so are the editor's notes (`[1] Վերականգնում ենք ըստ
յուն.`). The title lines are translated. In the notes
the Greek words in Latin letters are left out, and the
wrong name in the note of section Ը (Plato for
Plotinus) is given as printed. Choices and doubtful
readings of the translation:
`notes/davit-anyaght-definitions.md`.

### davit-anyaght/3-nerazutyun (translated)

The Grabar file `01.txt` was cut at the numbers that
Digilib puts in front of each unit of the text (`1 `,
`2 `, ...), one unit on a line; only line breaks
changed. It had 360 lines and has 1,112. The section
lines (`ՊՐԱԿՔ Ա` and the rest) are kept as they are,
and so are the two notes of the editor (`[1] Հայ. ...`).
The page marks (`[17]`) stay in the Grabar and are left
out of the translation, as in the other Digilib books.
Section III is empty in the source. Choices and doubtful
readings of the translation: `notes/davit-anyaght-isagoge.md`.

Digilib marks 2600 to 2602 and 1519, 1520 as "mixed"
(a modern foreword or notes with the Grabar): look
before using them as a model of the language. Three
sections are empty on Digilib (two in 2600, one in
2602): headings with no text.

### davit-anyaght/2-verlutsakan (translated)

The Grabar file `01.txt` was cut at the numbers that
Digilib puts in front of each unit of the text, one
unit on a line; only line breaks changed. It had 758
lines and has 1,080: 431 units, the section lines, and
the 590 lines of the editor's notes at the ends of the
sections (variant readings of the manuscripts A to F,
`[3] AE չիք ասէ`). The page marks (`[17]`) stay in the
Grabar and are left out of the translation. The
translation of a note keeps the variant reading and
turns the rest into modern Armenian: the letters A to
F are written Ա to Զ (as in `notes/yeghishe.md`),
`չիք` is `չկա`, `փխ` is `փոխարեն`. Choices:
`notes/davit-anyaght-analytics.md`.

### davit-anyaght/4-storogutyun (translated)

The two Grabar files `01.txt` and `02.txt` were cut at
the numbers that Digilib puts in front of each unit of
the text, one unit on a line; where the numbers skip
(`3 ... 12 ... 17`) and the translation has a line for
each sentence, the unit is cut after each `։` too. Only
line breaks changed. Part 1 had 388 lines and has 1,014;
part 2 had 84 and has 249. Section lines (`ՊՐԱԿՔ Ա`,
`ՊՐԱԿՔՍ ԻԱ`) and the editor's notes (`[1] Բանական,
յուն.`) are kept as lines; the page marks (`[17]`) stay
in the Grabar and are left out of the translation. In
the notes `յուն.` is `հունարեն։`; a note that only
gives a variant reading is kept as printed. Choices:
`notes/davit-anyaght-categories.md`.

## grabar/vrtanes-kertogh/, grigoris-arsharuni/, anonymous-684/, hovhan-mamikonean/, sahak-vardapet-mrut/

Eight works from Digilib (digilib.am), fetched with
`scripts/fetch-digilib.py --by-id` on 2026-11-21, kept
as Digilib has them (page numbers and `[ ]` stay):

| Folder | Work | Digilib | Sections |
|--------|------|---------|----------|
| `vrtanes-kertogh/1-patkeramartits` | Յաղագս պատկերամարտից | [1153](https://www.digilib.am/book/1153/) | 1 |
| `vrtanes-kertogh/2-tghter` | Թղթեր | [1154](https://www.digilib.am/book/1154/) | 7 |
| `grigoris-arsharuni/1-meknutiun` | Մեկնութիւն ընթերցուածոց | [2051](https://www.digilib.am/book/2051/) | 36 |
| `anonymous-684/1-patmutiun` | 684 թուականի պատմութիւն | [1597](https://www.digilib.am/book/1597/) | 35 |
| `hovhan-mamikonean/1-patmutiun-taronoy` | Պատմութիւն Տարաւնոյ | [1533](https://www.digilib.am/book/1533/) | 11 |
| `sahak-vardapet-mrut/1-bacayaytutiun` | Բացայայտութիւն | [2202](https://www.digilib.am/book/2202/) | 1 |
| `sahak-vardapet-mrut/2-patasxani-photay` | Պատասխանի թղթոյն Փոտայ | [2203](https://www.digilib.am/book/2203/) | 1 |
| `sahak-vardapet-mrut/3-patasxani-ashotoy` | Պատասխանի թղթոյն Աշոտոյ թագաւորի | [2204](https://www.digilib.am/book/2204/) | 1 |

One section of 2051 and two of 1597 are empty on
Digilib (their titles and prefaces).

`sahak-vardapet-mrut/3-patasxani-ashotoy/01.txt` is the single section
from Digilib 2204. Its original 14 lines contain eight prose paragraphs
and 33 Armenian `։` sentence marks; they are split at those marks for
parallel reading, making 39 lines including titles and blank lines. None
of the marks was immediately followed by a non-space character. ASCII
periods within the sentences are retained in the source and are not used
as sentence boundaries.

`hovhan-mamikonean/1-patmutiun-taronoy/01.txt` was cut
into sentences on 2026-11-22, before its translation
(a line after each `։`; a blank line where a Digilib
paragraph ended): 375 lines became 1704; only line
breaks changed, and no `։` had a missing space after
it. Digilib writes some quotation marks as `Ç` and
`È` (`«` and `»` in a wrong code page) and its
verse numbers (`1`, `2`, ...) start the lines; both
are kept.

`grigoris-arsharuni/1-meknutiun/01.txt` was cut into
sentences on 2026-12-16, before its translation (a
line after each `։` or `:` followed by a space; a
blank line where a Digilib paragraph ended; the
footnote lines `[1] ...` kept whole): 261 lines
became 789; only line breaks changed. The part uses
ASCII `:` (303) more often than `։` (232); no mark
had a missing space after it. The Grabar `.` inside
sentences is not a cut.

`grigoris-arsharuni/1-meknutiun/02.txt` was cut the
same way on 2026-12-16: 61 lines became 149; only
line breaks changed. The list of bishops at its end
keeps its lines; only its first line, prose, is cut
at its `:`. The part has 94 ASCII `:` and 2 `։`;
no mark had a missing space after it. One Latin
letter is in the text (`ամս միn`, line 134).

## grabar/grigor-magistros/, vardan-areveltsi/

Four works from Digilib (digilib.am), fetched with
`scripts/fetch-digilib.py --by-id` on 2026-11-21, kept
as Digilib has them (page numbers and `[ ]` stay):

| Folder | Work | Digilib | Sections |
|--------|------|---------|----------|
| `grigor-magistros/1-tghter` | Թղթեր | [177](https://www.digilib.am/book/177/) | 88 |
| `vardan-areveltsi/1-patmutiun` | Պատմութիւն | [356](https://www.digilib.am/book/356/) | 101 |
| `vardan-areveltsi/2-ashkharhatsuyts` | Աշխարհացոյց | [354](https://www.digilib.am/book/354/) | 8 |
| `vardan-areveltsi/3-meknutiun-kerakani` | Մեկնութիւն քերականի | [355](https://www.digilib.am/book/355/) | 21 |

The Grabar file `vardan-areveltsi/3-meknutiun-kerakani/01.txt` was split into 1,819 sentence lines from 1,261 original lines. The Digilib transcription uses 994 ASCII colons and 335 periods (and two Armenian full stops) as sentence-ending marks; it was split after `:` or `.` followed by whitespace. No colon, period or Armenian full stop is immediately followed by a non-space character. Only line breaks changed; the text itself is preserved. Translation choices and uncertain readings are in `notes/vardan-areveltsi.md`.

The Grigor Magistros `1-tghter/01.txt` transcription
uses the ASCII colon `:` as its sentence-ending mark
instead of Armenian `։`. It was split after each colon
into 960 sentence lines; no colon is immediately
followed by a non-space character.
The `02.txt` part was split the same way, into 722
lines (455 colons, none followed by a non-space
character).

The Patmutiun starts with the editor's preface of the
printed edition (`[յԱռաջաբան]`, about 20,000 letters,
in Grabar, with notes on the author's life), kept as
Digilib has it, like the edition notes in other books.
Digilib answered with 502 and 504 errors for a while;
the fetch tried again and every section arrived.

## grabar/mkhitar-anetsi/, mkhitar-heratsi/

Two works from Digilib (digilib.am), fetched with
`scripts/fetch-digilib.py --by-id` on 2026-11-21, kept
as Digilib has them (page marks like `/232ա/` and
`[ ]` stay):

| Folder | Work | Digilib | Sections |
|--------|------|---------|----------|
| `mkhitar-anetsi/1-ashkharhavep` | Մատեան աշխարհավէպ հանդիսարանաց | [276](https://www.digilib.am/book/276/) | 22 |
| `mkhitar-heratsi/1-jermants-mkhitarutyun` | Ջերմանց մխիթարութիւն | [280](https://www.digilib.am/book/280/) | 49 |

Digilib's list marked both "unclear"; the samples are
Grabar throughout. The first section of 280 (`- ԳԼՈՒԽ`,
a title) is empty; its last section, ՆՈՒՍԽԱՅՔ, is a
list of remedies.

## Abraham Aghbatanetsi, Խոստովանութիւն (2026-12-01)

`abraham-aghbatanetsi/2-khostovanutiun/01.txt` is the existing
repository transcription. Its source edition is not recorded here.
The part has 15 numbered sentences and uses Armenian `։` throughout;
none of the 15 marks is followed immediately by a non-space character.
The transcription originally put sentences 1–2, 12–13, and 14–15 on
shared lines; it is now split after each sentence for parallel reading.
The name `Ծիհնա` and the wording `երկու առաջնաւորութիւնս` need review.

## Abraham Aghbatanetsi, Կանոն (2026-12-01)

`abraham-aghbatanetsi/1-kanon/01.txt` is the existing repository
transcription; its source edition is not recorded here. The original
11-line text has 27 numbered items and 28 Armenian `։` marks; item 11
contains two sentences. It is split after each mark for parallel reading,
making 34 lines including the title and blank lines. No mark was followed
immediately by a non-space character. The wording and kinship degrees in
items 10–14 and 21–27 need review; item 12's `երկիր եւ երիր ազգ` appears
corrupt. Items 17–18 also contain split words (`ստու թիւն`, `երկ րի`,
`ամուսնու թիւն`), translated by context without altering the source.

## Kirakos Rshtuntsi, Ժամանակագրութիւն (2026-12-01)

`kirakos-rshtuntsi/1-zhamanakagrutyun/01.txt` is the existing
repository transcription; its edition is not recorded here. It has 50
sentences with Armenian `։` marks and no mark immediately followed by
a non-space character. Eight sentence boundaries were inside longer
lines; those were split for parallel reading. The account first runs
from 1249 to 1443, then returns to 1187 and continues to 1311. The
unclear readings `Դմշ[խ]`, `Խեցգետին`, and `ղաբալով` are noted for review.

## Grigor Aknertsi and Sargis Pitsak (2026-11-21)

From Digilib, as it has them:

| Folder | Work | Digilib | Sections |
|--------|------|---------|----------|
| `grigor-aknertsi/1-patmutiun-tatarats` | Պատմութիւն թաթարաց | [1534](https://www.digilib.am/book/1534/) | 17 |
| `sargis-pitsak/1-zhamanakagrutyun` | Ժամանակագրութիւն | [317](https://www.digilib.am/book/317/) | 1 |

Sargis Pitsak's part has 38 lines: its title, blank
lines, a section marker, 30 yearly entries and three
bibliographic lines. The source uses 39 ASCII colons
as sentence marks, no Armenian `։`, and no `։` without
a following space. The entries cover 1187–1310; the
last three lines give manuscript and edition details.

Aknertsi (13th c.) wrote the history of the
Mongols; chapters `ԳԼՈՒԽ Ա.`, 17 sections in one
part. Sargis Pitsak's chronicle is a short list of
years (1187 on) in Middle Armenian, with the year
twice (in digits, then in letters), one line each.
Not taken: 202 (Hetum II's annals, a long modern
foreword), 336 (Orbelian, modern text).



## Three short translations (2026-12-01)

- Hovhan Mandakuni, `1-kanonk/01.txt`: nine canons and 46 textual
  notes translated; manuscript sigla are retained in the Grabar and
  omitted from the Armenian translation.
- Grigor Lusavorich, `3-kanonk-aratelov/01.txt`: 30 canon headings and
  31 canons; the source line containing canons 14 and 15 is split at
  the sentence boundary.
- Nerses Shnorhali, `7-hanelukner/01.txt`: 37 Middle Armenian riddles
  translated verse line by verse line; the source's 37 colons are
  rendered as Armenian sentence marks.

Translation doubts and choices: `notes/hovhan-mandakuni.md`,
`notes/grigor-lusavorich-kanonk.md`, and
`notes/nerses-shnorhali-hanelukner.md`.


## Vrtanes Kertogh, Յաղագս պատկերամարտից (2026-12-01)

`vrtanes-kertogh/1-patkeramartits/01.txt` is the single section from Digilib 1153 (<https://www.digilib.am/book/1153/>). It was split from its original paragraphs into 70 numbered sentences, making 77 lines including the title, headings, blank lines and final newline. The source wording is unchanged; only line breaks were changed. It contains 64 Armenian `։` marks, none immediately followed by a non-space character. The unusual initial `բ’` before the two cherubim, the reading of `նարաւտով`, several pigment names, and some historical names and attributions need review. Translation choices: `notes/vrtanes-kertogh.md`.


## Matthew of Edessa, Պատմութիւն (2026-12-02)

`matthew-urhayetsi/1-patmutiun/` is Digilib 1480
(<https://www.digilib.am/book/1480/>), in four parts,
fetched with `scripts/fetch-digilib.py` on 2026-11-19.
On 2026-12-02 its paragraphs (98, 139, 110 and 53 lines)
were cut one sentence a line, split after `։` and a
space, with a blank line between the source's paragraphs
(635, 847, 493 and 233 lines). Where one translated
sentence spans two Grabar sentences, they stay on one
line (5, 7, 4 and 7 lines). The wording is unchanged;
only line breaks changed. Every `։` is followed by a
space. The `.` inside sentences is the edition's middle
stop, not a sentence end.

Kept as printed: `ևՇԾԴ` and `ևՇԿԱ` (part 3), with `և`
where the other years have the hyphen, and `Շի` (part
2) in small letters; the Contents do not read these
three as years. `-Ճմճմ $138` (part 2) is a stray mark
of the typed copy.

The translation (`ashkharhabar/`, a machine draft) is
cut to the same lines; how, and what was mended in it:
`notes/matthew-urhayetsi.md`.


## The Chronicle of Edessa, in Syriac (2026-12-02)

`anonymous-edessa/1-zhamanakagrutiun/01.txt` is the
anonymous Syriac Chronicle of Edessa (mid-6th
century), the one book in the library that is not
Armenian. It sits under `grabar/` because that is
the shelf of the originals: the Library, the book
page and the side-by-side reader all read it from
there. The text is the Digital Syriac Corpus edition
of Guidi's text (`sources/chronicle-of-edessa/`,
CC BY 4.0, James E. Walters; the Syriac text public
domain), in the order of the manuscript (Vat. sir.
163), not Assemani's order by date.

Made by a script, nothing typed by hand: the TEI's
title (an editor's) is left out, the manuscript's
own heading (`ܬܘܒ ܬܫ̈ܥܝܬܐ ܕܣܘܥܪ̈ܢܐ ...`) is the
first line, each of the 106 sections is a paragraph,
and a section longer than 150 letters is cut after a
`.` or `܀` once its line has 150 letters (137 lines
of text). Guidi's page marks and section numbers are
left out. The wording, the vowel signs and the stops
are as in the TEI file.

Kept as given, to check against Guidi's scan: four
misspelt years (`ܒܬܡܐܐ`, section 19; `ܬܡܢܐܝܬ`, 30;
`ܐܡܢܐܡܐܐ`, 79; `ܒܫܬܢ` for `ܒܫܢܬ`, 104), which the
Contents do not read; a repeated phrase in section
101 (`ܗܼܘܐ ܡܪܝ ܝܘܣܛܝܢܝܢܐ ܩܣܪ. ܘܒܥܣܪ̈ܐ ܒܐܝܪܚ ܢܝܣܢ`)
and in section 105 (`ܒܐܝܪܚ ܬܡܢܐܡܐܐ ...`); `ܫܝܢܐ`
twice in section 104; and a gap in section 106
after `ܟܕ ܐܝܬܘܗܝ ܗܘܐ ܡܝܪ` (Cowper: "when Mar
Rabula had become bishop in Edessa. And the fourth
time"). The translation renders them as they stand
and fills the gap in parentheses
(`notes/chronicle-of-edessa.md`).

## grabar/komitas-aghtsetsi/

`1-knik-havatoy/` is `Կնիք հաւատոյ` (The Seal of Faith), a
florilegium compiled in Komitas Aghtsetsi's time. The
Digilib catalogue lists it as a work of Armenian classical
literature in theology: [book 1586](https://www.digilib.am/book/1586/),
nine sections in four parts. The book is centuries old and
in the public domain; Digilib does not state a license for
its typed copy.

Downloaded from Digilib with `scripts/fetch-digilib.py`:

```sh
D=books/grabar/komitas-aghtsetsi
scripts/fetch-digilib.py 1586 "Կնիք հաւատոյ" $D/1-knik-havatoy
```

The first part, `01.txt`, is split into 889 sentence-level
lines for the side-by-side reader; its translation has the
same 889 lines and blank-line positions. Only line breaks
changed. No Armenian full stop lacked a following space
before splitting.

Part 2, `02.txt`, is split into 1,376 sentence-level lines;
its translation has the same line count and blank-line
positions. One Armenian full stop lacked a following space
before splitting.

Part 3, `03.txt`, is split into 643 sentence-level lines;
its translation has the same line count and blank-line
positions. No Armenian full stop lacked a following space
before splitting.

Part 4, `04.txt`, is split into 1,143 sentence-level lines;
its translation has the same line count and blank-line
positions. No Armenian full stop lacked a following space
before splitting.

The machine translations are in
`ashkharhabar/komitas-aghtsetsi/1-knik-havatoy/01.txt`,
`02.txt`, `03.txt`, and `04.txt`; all four are line-aligned
with their Grabar sources and have not been human-reviewed.
Working notes and translation choices:
`notes/komitas-aghtsetsi.md`.

## Grigor Lusavorich, Կանոնք Գրիգորի Պարթեւի

The Parthian canons, `grigor-lusavorich/2-kanonk-parthevi/01.txt`,
are preserved as one part. The source is a sequence of
118 numbered questions, answers and explanatory
passages. The original file grouped several numbered
entries on a line; it was reflowed at the numbered
entry boundaries for parallel reading. The wording is
unchanged. It has 76 Armenian sentence marks (`։`),
none without a following space. The final entry (118) is the end of the preserved text and
forms a complete closing sentence. This was cross-checked
against the American University of Armenia Digital Library
transcription (<https://digilib.aua.am/book/370/376/8880/?section=50>),
which has the same 118 entries and ending. Entry 103 contains
an abrupt unfinished phrase (“but angels and”) in the source;
it is retained as transmitted before the next numbered question.
Translation choices and uncertainties:
`notes/grigor-lusavorich-kanonk.md`.


## Nerses Shnorhali, Թուղթ ընդհանրական (2026-12-13)

`nerses-shnorhali/1-tught-yndhanrakan/01.txt` (Digilib
299) was split from its long paragraphs into one
sentence per line, cut after Digilib's `:` (its
Armenian full stop), with a blank line where a
paragraph ended: 805 lines with the title, the ten
section lines `[Ա]`–`[Ժ]` and the blank lines. Only
line breaks changed. No `:` lacked a following
space. Source oddities, kept as they are:

- The closing quotation mark `»` is printed as the
  letter `ե` (`... իմե [Յովհ. ԻԱ 17]`), about 90 times;
  the translation restores `»`.
- Line 480 ends with a comma and the sentence goes on
  after a blank line, at line 482.
- Line 547 quotes Ephesians 4:26 under the reference
  `[Յովհ. ԺԳ 35]` of the line before; line 328 quotes
  Matthew 5:16 as `[Մատթ. Ե 10]`.
- Line 759 has its words out of order.

The machine translation is
`ashkharhabar/nerses-shnorhali/1-tught-yndhanrakan/01.txt`,
line for line, not yet reviewed by a person.
Translation choices and doubts:
`notes/nerses-shnorhali-tught-yndhanrakan.md`.


## Ghazar Parpetsi, Թուղթ (2026-12-16)

`ghazar-parpetsi/2-tught/01.txt` (Digilib 1592) was
split from its long paragraphs into one sentence per
line, cut after `։`, before its translation: 67 lines
became 200 with the title, the headings and the
blank lines. The nine lines of the title and the
headings are as they were. A line that starts with
`*` (where Digilib lost a verse number, and often
text before it) goes on the paragraph above it, with
no blank line; a blank line stands only where a
numbered paragraph starts. Two lines start with
`* ։` and keep it, with the next sentence, on one
line (46, 93). Only line breaks changed. The part
has 184 `։`; none lacked a following space.

Source oddities, kept as they are: verse numbers
start the lines and skip where text is lost (48 `*`
lines); words broken by a space (`ա սէ`, `մարգա
րէէն`); a `*` inside a line,
a footnote mark (27, 46, 110); `՛...՛`
around words in line 77; `.....` and `....` where
text is cut (122, 183); `…` at the start of 185.

The machine translation is
`ashkharhabar/ghazar-parpetsi/2-tught/01.txt`, line
for line, not yet reviewed by a person. Translation
choices and doubts: `notes/ghazar-parpetsi-tught.md`.

## Tovma Metsopetsi, Պատմագրութիւն (2026-12-16)

`tovma-metsopetsi/1-patmagrutiun/01.txt` is the
Digilib text, fetched 2026-11-15, in one part. On
2026-12-16 its 372 paragraph lines were cut one
sentence a line, split after `։` (a run `։։` and a
closing `)` stay on the line), with a blank line
between the source's paragraphs: 1,068 lines. The
wording is unchanged; only line breaks changed. In
48 places `։` had no space after it. Kept as
printed: words run together (`ելեալգնաց`,
`էրգերութեամբ`), quotations opened with `«` and
closed with `ե` (a lost `»`), the section `Լ` with
no dot and no text, empty sections ԽԴ., ԾԱ., ԿԳ.,
ԾԷ., and the appendix headings 2.–5. without text.

The translation (`ashkharhabar/`, a machine draft)
is cut to the same lines; its choices and the
readings to check: `notes/tovma-metsopetsi.md`.

## grabar/koriun/1-vark-mashtotsi/

*Վարք Մաշտոցի* by Koriun, from Digilib (book 252),
four editions as Digilib gives them: `01.txt` holds
Abeghyan's (Yerevan), Matevosyan's (Yerevan) and
Ananean's (Venice); `02.txt` holds Fntglean's
(Jerusalem, 1930). On 2027-01-01 the paragraph lines
were cut one sentence a line, split after `։` (a run
`։։` and a closing `)` stay on the line), with a
blank line between the source's paragraphs: `01.txt`
569 lines become 1,262, `02.txt` 102 become 321. The
wording is unchanged; only line breaks changed. No
`։` lacked a space after it. The Abeghyan and
Matevosyan texts on Digilib are the same, line for
line, but for their heading. Kept as printed:
quotations opened with `«` and closed with `ե` (a
lost `»`); in `02.txt` the old `՚ի`, a stray `՚՚Ի`
(line 22), a sentence cut at `՝։` (lines 193-194),
`ո¯րչափ` (line 289).

## ashkharhabar/koriun/1-vark-mashtotsi/

`01.txt` and `02.txt`: a translation into modern
Eastern Armenian of all four editions, line for line,
made by Claude (Anthropic's AI model) on 2027-01-01
at the user's request, in chunks of 55-85 lines, each
checked against the Grabar (section 6 of
`TRANSLATION_GUIDE.md`). The Matevosyan edition,
the same text as Abeghyan's, has the same
translation. It is a machine translation, not yet
read by a person. Choices and doubts:
`notes/koriun.md`.
