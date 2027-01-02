# Ոսկեփորիկ: notes on the parts

Working notes gathered while translating Grigor
Tatevatsi's Golden Pouch (Գիրք որ կոչի Ոսկեփորիկ)
into modern Eastern Armenian. Not on the shelf and
not on the Pages site.

Files: `books/grabar/grigor-tatevatsi/4-oskeporik/`
and the translation at the same path under
`books/ashkharhabar/`. Line numbers are the same in
both. The text is the 1746 Constantinople printing,
read from the scan (`books/SOURCES.md`): five parts,
one per volume (Հատոր).

How the book is built: each chapter opens with a
verse or a short heading in capitals, then a list
of points (նախ, երկրորդ, ... տասներկուերորդ),
objections (առարկութիւն, ընդդիմութիւն) and
answers (պատասխանի), proofs from reason
(Aristotle, Plato, Averroes, Dionysius) and
witnesses from Scripture, often counted at the end
(վկայութիւնք ... թուով).

## How to do the next part

1. Cut the Grabar into sentences in place. The
   script of `notes/3-amaran-hator.md`, step 1,
   with two changes: a blank line only where the
   line before ended with `։` (so the title page
   and the poems keep their lines together), and
   no blank line before a `(Գլուխ X)` line (the
   reader takes the line above it as the chapter's
   heading):

   ```python
   import re, sys
   p = sys.argv[1]
   lines = open(p).read().split("\n")
   cut = re.compile(
       r"(։+)(\s*\))?\s*(?=[^\s)])")
   def sub(m):
       close = ")" if m.group(2) else ""
       return m.group(1) + close + "\n"
   out = [lines[0]]
   prev = ""
   for ln in lines[1:]:
       s = ln.strip()
       if not s:
           prev = ""
           continue
       brk = prev == "" or re.search(
           r"։\)?$", prev)
       if (out[-1] != "" and brk
               and not s.startswith("(Գլուխ")):
           out.append("")
       part = cut.sub(sub, s)
       out += [x.strip()
               for x in part.split("\n")]
       prev = s
   open(p, "w").write("\n".join(out) + "\n")
   ```

   Check that only line breaks changed and that
   the Contents (☰) list the same chapters before
   and after.
2. Translate line for line, in chunks of about 90
   lines, and run the check of
   `TRANSLATION_GUIDE.md` (section 6) after each.
   A partial file can show a Contents mismatch
   (lines of points, Երկրորդ՝ ..., are taken as
   entries when no Գլուխ line is in it yet): only
   the whole part counts.
3. The title line: `Գիրք, որ կոչվում է Ոսկեփորիկ ·
   N/5`. `(Գլուխ X)` and `Գլուխ X։` stay as they
   are; `Հատոր Առաջին։` is `Հատոր առաջին։`.
4. All five parts (pages 3-584) are clean or
   proofread against the scan. When proofreading,
   watch for lines the OCR lost (whole printed
   lines missing), page footers left in the text,
   and words split at a line end or across a page
   with no `+`.

## Part 1 · Հատոր Ա, Գլուխ Ա-ԺԴ

`01.txt`, 1,411 lines, on God and the Trinity.

- 3-9: the title page (joined into sentences by
  hand after the translation, in both files).
- 11-29: the publishers' preface (the name of the
  book, the gold of Havilah, the ark, Aaron's rod;
  the book of Grigor Vkayaser bound with it).
- 31-61: the list of the fourteen chapters.
- 63-67: the poem on the author (four lines and a
  half, kept as printed).
- 69-130: Գլուխ Ա, without a heading: the
  kingdom of heaven like a treasure hidden in a
  field, ten meanings of kingdom; to brother
  Mashdus.
- 132-171: Գլուխ Բ: the three beginnings (God,
  love, prudence); the author's foreword.
- 173-251: Գ, on theology: the five ways God is
  known, the four questions (is it, what is it,
  of what kind, why).
- 253-303: Դ, against those who say there is no
  God (Epicurus).
- 305-413: Ե, that God is: ten proofs from reason,
  then faith, Scripture, comparison, the saints,
  the creatures.
- 415-572: Զ, against many gods: the causes of
  idolatry, its kinds, against the worship of
  demons, of the stars, of idols.
- 574-687: Է, against two gods (the Manicheans):
  five objections and the answers.
- 689-822: Ը, that God is one: twelve proofs, the
  Scripture, four things to know about one.
- 824-869: Թ (the heading not yet read): against
  Sabellius, the Jews and the pagans.
- 871-1120: Ժ, that the Trinity is true: sixty-two
  witnesses of Scripture, ten from the
  philosophers, ten images (the sun, the soul,
  Adam, Eve and Seth, the apple ...).
- 1122-1193: ԺԱ, against Arius; light from light.
- 1195-1273: ԺԲ, the Holy Spirit, against
  Macedonius.
- 1275-1373: ԺԳ, against those who say the Spirit
  proceeds from the Father and the Son: questions,
  images, witnesses.
- 1375-1411: ԺԴ (the heading not yet read): the
  equal names of the three persons, and a short
  confession of the Trinity (from 1403).

Terms:

- Աստուած with the mark, ա՟ծ, is Աստված; ս՟բ
  սուրբ; տ՟ր Տեր; ք՟ս Քրիստոս. The persons are
  Հայր, Որդի, Սուրբ Հոգի, with capitals.
- էութիւն էություն, գոյացութիւն գոյացություն,
  պատահումն պատահում, ստորոգել ստորոգել,
  ունակութիւն and պակասութիւն ունակություն and
  պակասություն (habit and privation), բղխումն
  բխում, անձնաւորութիւն անձնավորություն.
- `է` used as a noun (being, that which is) stays
  `է` (`բոլորովին է է`, `էի մեջ`): modern
  Armenian has no better word, and the argument
  plays on it.
- Grabar `թէ` before a quoted saying of the
  opponents is a colon or a comma; the quotations
  keep the parentheses of the print, with the
  unclosed ones left unclosed (101, 117, 385,
  1243).

Notes on the text:

- 298: Չորրորդ follows Երկրորդ, with no Երրորդ;
  kept.
- 630: ա՟ծ ստեղծանէ զչարն ՚ի մարդկանէ եւ թէ ՚ի
  դեւաց, read as it is (God creates the evil one,
  of men or of demons: the one who then became
  evil).
- 909: Դարձեալ՝ իսկ, Հայր. բան, Որդի. է, Հոգին
  ս՟բ: three words taken as figures of the three
  persons; kept as words, it is not clear from
  which verse.
- 1068: Եւ թէ ասէ հակառակն ունի ա՟ծ բան. այլ
  արարած է: the subject of արարած is the Word,
  added in parentheses.
- 1173: վ՟ս պատերազմութ՟ե ("for war") makes no
  sense; read as պարզութեան (purity). The scan
  (PDF page 124) has պատերազմութ՟ե: a slip of the
  1736 print, not of the reading.

English (`books/english/.../01.txt`, 2027-01-02,
`machine`), translated from the Grabar as it
stands; the check passes and the Contents are the
same:

- The marks: `Chapter 2.`, `(Chapter 3)` and so on;
  the title line `The Book Called the Golden Pouch
  · 1/5`. Names: `notes/english-names.tsv` (Mashdus,
  Havilah, Averroes, Ninus, the aralez).
- 63-67: the poem keeps its printed lines, with the
  word Tatev split over 63-64 as Ta- / tev.
- 71, 307, 873: the stray `)` after the verse is
  kept; 91, 405, 755, 1257: a parenthesis that does
  not close, kept.
- 298: "Fourth" after "Second", as in the Grabar.
- 909: the three words kept as words: "in the
  beginning, the Father; the Word, the Son; was,
  the Holy Spirit".
- 1173: read as simplicity, like the modern
  version (the note above).
- 1264 «՚ի սիրեցէքն» (the Wisdom of Solomon, from
  its first words): "in the Book of Wisdom".
- 1212: «ոսկէբերանն յօհաննէս», "John the
  Golden-mouthed" (the epithet, as in the Summer
  Volume).

## Part 2 · Հատոր Բ, Գլուխ ԺԵ-ԻԳ

`02.txt`, 790 lines, on the Incarnation and
Christ against the angels, Adam, the prophets
and the priests of the old law (on Hebrews).

- 3-31: the list of the nine chapters.
- 33-36: a four-line poem to the Virgin.
- 38-174: Հատոր Բ, then ԺԵ, on the Incarnation
  of the Word: the objections of those who deny
  it, why it was fitting, why the Son and not the Father or the
  Spirit, ten proofs that Christ is God, then
  that he is one and God in his flesh.
- 175-270: ԺԶ, witnesses from Paul (Hebrews 1):
  the four eternities, the image, sitting at the
  right hand.
- 271-453: ԺԷ, the Lord and the angels: the
  throne, the sceptre, the three anointings, the
  heavens that pass and whether paradise is
  corrupted; the church above the angels.
- 454-496: ԺԸ, Adam and the angels (Psalm 8).
- 497-526: ԺԹ, the first and the second Adam.
- 527-596: Ի, the Lord and the prophets: Moses
  compared, the signs.
- 597-643: ԻԱ, the high priests of the old law;
  the kinds of sending; God's oath.
- 644-699: ԻԲ, Melchizedek; the meaning of the
  tithe; tithed in the loins of Abraham.
- 701-790: ԻԳ, the answer to the Jews on the law
  of Sinai, the four figures of the descent on
  Sinai, God a consuming fire.

Notes on the text:

- 90: Երկրորդ գլուխն is the second of the four
  questions of ԺԵ, not a chapter of the book;
  kept as Երկրորդ գլուխը.
- 217: Ք՟ս լոյս եկն յ՟խս: the scan has եկն at the
  end of one line and յ՟խս at the start of the
  next; they were joined with no space when the
  pages were built into the book. Fixed (only the
  space); read as եկն յաշխարհս.
- 412: Մինչեւ կրկին է: the word մինչեւ (until) of
  Psalm 110 is meant; given as Մինչև-ը.
- 537: արարն, the word "made" itself, given as
  արեց-ը.
- 25, 688, 690: յերանս (in the loins) is
  մեջքում.
- 692: ղեւի յորոյ ցեղէն զքահանայութ՟ին ետ
  յակօբայ (so in the scan), read literally (Levi, from whose tribe
  Jacob gave the priesthood).
- The opening and closing parentheses of the print
  are kept where they are, also where only the
  closing one is printed (191, 195, 419-420) and
  where a quotation runs over two lines (377-378).

## Part 4 · Հատոր Դ, Գլուխ ԼԴ-ԽԵ

`04.txt`, 1,777 lines, Christ against the
unbelievers (his birth, baptism, sufferings,
death, burial and resurrection) and against the
two-nature churches.

- 3-93: the list of the twelve chapters.
- 94: the line on the Nativity (Luke 2:11).
- 96-174: Հատոր Չորրորդ, then ԼԴ: eight questions
  of the unbelievers (Muslims and Jews) and the
  answers; փեղամպէր (145) is kept as փեղամպեր (a
  prophet, from Persian).
- 175-267: ԼԵ, the Nativity; հապաշիք (219) is
  given as հաբեշներ (the Ethiopians).
- 268-330: ԼԶ, the Baptism.
- 331-426: ԼԷ, the sufferings.
- 427-633: ԼԸ, the death on the cross.
- 634-691: ԼԹ, the burial.
- 692-831: Խ, the resurrection of Christ and of
  all; ՚ի յարտեան լերինն (808), unclear, is
  given as Արտյան լեռան.
- 832-1094: ԽԱ, ten questions on the
  resurrection (the guard, the folded cloth, the
  witnesses, the wonders of the body and the
  blood, the descent into hell, why on the third
  day).
- 1095-1298: ԽԲ, against the councils of the two
  natures: Aristotle's հոմանուն, փաղանուն,
  յարանուն (1100-1107) are kept as terms; առինչ
  (the relatives, 1185-1196) is առնչական; the
  number twenty-five, and the line, surface and
  body as figures of the Trinity.
- 1299-1440: ԽԳ, the questions of the two-nature
  side and the answers (one nature, one will, one
  working; the ten questions from Scripture).
- 1441-1628: ԽԴ, being, nature, person and
  hypostasis; the kinds of union; Athanasius,
  Cyril, Dionysius, Hierotheos (յրռեթէոս, given
  as Հիերոթեոս) and Albert the Great (վարդապետն
  Ֆռանգաց ալպերտ).
- 1629-1777: ԽԵ, does the manhood of Christ know
  the Godhead: thirty answers, from Scripture and
  the Latin doctors (Albert, Isidore, John of
  Damascus, Augustine, Thomas); the end of the
  volume.

Notes on the text:

- 756, 854, 1699: a parenthesis opens and never
  closes in the print; kept so.
- 400: մեք փրկեաք, read as a subjunctive.
- 856: refers to "the fourth volume, number
  five".
- 864: տըչութ՟ի, read as տվչություն.
- 1194: սեռական կամ առաքական, the genitive or
  the dative (case).
- 1230-1231: Ալֆ (alef) and երեք ըստեղամբ (with
  three strokes).
- 1258: մի իր եւ ս՟բ, so printed, unclear;
  translated as printed.
- 1293: անօրէնութեանն խորհուրդ, so printed
  (perhaps for տնօրէնութեանն); translated as
  printed.
- 1433: շամբուշ իմացմամբ, "with a crooked
  understanding".
- 1488: յերեքսրբեանն, the Trisagion
  (Երեքսրբյան).
- 1557: մին գեհ. մին շեղջ: գեհ unclear, kept;
  շեղջ is դեզ (a heap).
- 1755: առեցեալ մարդոյն, so printed (for
  առեալ?), given as առնված մարդուն.
- 1760: the line begins with a small ապա in the
  print; kept.
- In the proofreading, words split at the old
  print line ends (and one at a page end, 470)
  were joined; doubled words left at page ends
  were taken out.

## Part 3 · Հատոր Գ, Գլուխ ԻԴ-ԼԳ

`03.txt`, 2,081 lines, the witnesses about Christ
gathered from Scripture and the Fathers.

- 3-35: the list of the ten chapters.
- 37-41: a two-couplet poem to the Virgin.
- 43-196: Հատոր Երրորդ, then ԻԴ: the appearances
  of the Word to the patriarchs, the prophets on
  Christ, his descent from Adam.
- 197-354: ԻԵ, from Matthew (and Mark with it).
- 355-453: ԻԶ, from Luke.
- 454-597: ԻԷ, from John.
- 598-671: ԻԸ, from Paul, Romans to Titus
  (Hebrews was taken in part 2).
- 672-826: ԻԹ, from Acts, with the ends of Paul
  and Peter.
- 828-987: Լ, from the seven Catholic letters.
- 989-1054: ԼԱ, from the death of John (his
  prayer and last words).
- 1056-1871: ԼԲ, Revelation in seventy-two
  sections, each `N գլուխն։` (given as `N-րդ
  գլուխը։`, a section, not a chapter of the book)
  with its commentary under `Մեկնիչ։` (Մեկնիչը).
- 1873-2081: ԼԳ, the Fathers: Grigor the
  Illuminator, Gregory the Theologian (the
  Nativity sermon), Gregory the Wonderworker, Basil
  (fire in iron), Epiphanius, Cyril against
  Nestorius, Athanasius on the Virgin; the end of
  the volume.

Notes on the text:

- 1112, 1119: անկատաածն, so printed (no ր), read
  as անկատարածն (without end).
- 1482: չկզ, the number of the beast (600, 60, 6)
  in letters, kept as letters; 1487, Hippolytus'
  names for it (լամպէտին, տիտան) are kept as
  names; 1488, the words whose letters make the
  number, translated.
- 1548: եօթն վէրս զինի, so printed, unclear;
  translated as seven plagues (Revelation 15:1).
- 1566: է՟ է՟ (seven and seven) is յոթ-յոթ.
- 1595: գալի, so printed, unclear; read as "to
  come".
- 1689: a phrase printed twice (որ ունի
  զխորհուրդ կրկին...), translated once.
- 1992: ա՟րդ տուէն, unclear in the scan.
- 2069: ապենիազն, unclear in the scan; left out of
  the sense (Աստված մկրտվում էր).
- Lines the OCR lost and that were added from the
  scan, and other doubts of the proofreading, are
  in the commits of each page.


## Part 5 · Հատոր Ե, Գլուխ ԽԶ-Ծ

`05.txt`, 643 lines, the last volume: the Trinity,
the confession of faith, and the end of the book.

- 3-23: the list of the five chapters.
- 25-351: ԽԶ, Vahram's words on the Trinity and
  the one Godhead (the names of the persons, the
  Scriptures on the three and the one, what is and
  is not said of God, the names of God), ending
  with a short letter (347-351).
- 353-398: ԽԷ, Grigor's confession of faith; then
  two questions (the sight of the mind and of the
  senses, the beginning and end of reason).
- 400-423: ԽԸ, the truth of faith.
- 425-452: ԽԹ, faith, hope and love.
- 454-532: Ծ, faith and works; the letter to the
  pupil the book is given to (486-532).
- 534-611: the acrostic poem on the author, kept
  line for line; the acrostic is lost in the
  translation.
- 613-643: the printer's colophon (1745-1746),
  kept line for line; the words the print breaks
  at a line end are broken in the same places
  where the sense allows.

Notes on the text:

- 231: the print has սկզբ|բանէ across pages
  543-544; the book has սկզբանէ.
- 347: ՚Ի նոյն դաւանութ՟ե Վահրամ վարդապետի...
  is translated as it stands; whose words end
  where is not clear in the print.
- 486: the name of the pupil, printed Մատուտշա and
  hard to read in the scan, is kept; part 1 (line
  125) names him Մաշդուս.
- 548: զ՟ եակ քառիւք, unclear, given as "the
  fives and fours of the book".
- 539, 581, 608: եփրակայ, ըստ աքէի and
  պի՛տակացըլ are unclear; kept close to the
  letters.
- 618: ռճղե (1195 of the Armenian era, 1746) is
  kept in letters.
