# Girk harcmanc: notes on the parts

Grigor Tatevatsi's Book of Questions (Գիրք հարցմանց),
12 parts. Files: `books/grabar/grigor-tatevatsi/
1-girk-harcmanc/` and the same path under
`books/ashkharhabar/`, aligned line for line. The
method is in `TRANSLATION_GUIDE.md`.

## How to do the next part

Parts 1 to 3 are done. To do part 4 (of 12):

1. The Grabar of part 4 is still in Digilib
   paragraphs (1,585 lines). Cut it into sentences
   with the script in step 1 of
   `notes/3-amaran-hator.md`, commit the split on its
   own, and count the `։` without a space after it
   (none in parts 1 to 3).
2. Translate in chunks of 150–250 lines into
   `books/ashkharhabar/.../04.txt`; the title line is
   `Հարցումների գիրք · 4/12`. Check each chunk with
   the check of `TRANSLATION_GUIDE.md`. Part 3 ends
   with `Գլուխ ԺԳ։` and the heading of what follows
   (on each of the elements): part 4 goes on from
   there, under the table of contents at lines
   1060–1188 of part 3 (questions 35 to 60).
3. Keep every `(Պրակ X)` line as it is (the letter in
   a capital, `(Պրակ բ)` becomes `(Պրակ Բ)`) and
   translate its topic: the Contents lists these
   headings with their topics, and the check of the
   guide compares the two lists. A `Գլուխ X` line is
   copied as it is. (In part 1, one `(Տետր Ա)` was
   changed back to `(Պրակ Ա)`.)
4. Doubtful lines get a trailing ` *`, as in parts 1
   to 3; every other line of a sentence ends with
   `։`. A line that is a heading with a full stop
   in the Grabar (`Հարցումն առաջին.`) may end with
   `։`.
5. Records: this file, `books/SOURCES.md`,
   `books/TRANSLATIONS.tsv`, `timeline.tsv`.

## Part 1

Translated 2026-11-12 by GPT-6 (a contributor's
work), status `machine`. 2,865 lines on both sides,
blank lines in the same places. Uncertain or damaged
passages are marked `*` in the translation (78
lines): search for them when reviewing. Needs a
reader of Grabar for the philosophical and
theological terms and for readings damaged in the
OCR.

## Part 2

Translated 2026-11-13 by Claude (Sonnet 5.5), status
`machine`. 3,439 lines on both sides (the Grabar was
cut into sentences first, like part 1), blank lines
in the same places, `Contents` identical (the two
chapter lines `Գլուխ Ը` and `Գլուխ Թ`). The title
line is `Հարցումների գիրք · 2/12`, as in part 1.

What it covers (line numbers in both files):

- 3–105 (Պրակ Բ): fourteen questions against the
  two-natures teachers (երկաբնակք).
- 107–285 (Պրակ Գ, Դ): proofs from Scripture that
  Christ is true God (twenty), and that He is one,
  God born of the Virgin in the body (twenty).
- 287–360 (Պրակ Ե–Զ): why only the Word is incarnate
  when the nature is common; Christ is man by the
  divine nature and God by the human one, in the
  sense of the union.
- 362–1550 (Պրակ Է–Ի): the Chalcedonians and the
  Nestorians against the union by nature; the four
  ways of the union; the sayings of Gregory and
  Cyril (Պրակ Ժ, ԺԱ); how to flee from Nestorius
  and from Eutyches (ԺԳ); one nature, two natures
  (ԺԴ); the dialogues (ԺԵ, ԺԶ); the parts of
  Christ's body are God (ԺԸ); the questions of
  Gevorg (ԺԹ); whether Christ's human mind knew
  God (Ի, thirty proofs). The second volume ends
  at line 1550.
- 1552–1675: the third volume begins: the table of
  contents of the theology of Dionysius, of the
  angels and of the demons.
- 1677–3271 (`Գլուխ Ը`, Պրակ Ա–ԻԵ): the theology of
  Dionysius as questions and answers: the
  ineffable and the sayable, the rest of the mind
  (1732), union and distinction (1770), the
  Trinity (1899–2063), one and many (2064), the
  exemplar `յարացոյց` (2214), eternity and time
  (2330–2487), life (2488), the vision of God, of
  angels and of men (2555–2764), the word and truth
  and faith (2765–2824), the four kinds of theology
  (2826), the sun as a likeness of God (2945), wonder
  and jealousy (3115), love and the good (3165),
  breadth, length, depth, height (3202), alpha and
  omega (3229), why the body is called Christ's foot
  (3257).
- 3273–3439 (`Գլուխ Թ`, Պրակ Ա–Զ): on the angels:
  the intelligible and the intelligent, why gifts
  are unequal, the word and the voice, why the
  visions are so humble, the nine orders (ends
  mid-chapter; part 3 goes on).

Notes on the text and choices:

- `Պրակ` is kept as it is (part 1 put `տետրակ` where
  the Grabar said `Պրակ Հատորիս`, in the prose, not
  in these headings).
- The names follow the Grabar: Եվտիքես, Նեստոր,
  Ապողինար, Կյուրեղ, Իրենեոս; `Ռեթեոս` (an author of
  Dionysian passages, line 739) is kept as the
  text has it. `Ալպերա` (1507) is Albert, left as is.
- `երկաբնակ` is kept (a holder of two natures), and
  `բաժանող` is used for the one who divides
  Christ (a Nestorian). Pronouns for God and
  Christ are capitalised in some lines (as in part
  1) and not in others; to be made even by the
  reviewer.
- 63 lines end with ` *` (the doubtful ones, as in
  part 1): a damaged word, a garbled sentence or a
  term not found. Find them with `grep -n ' \*$'`.
  The check in the guide counts these as `no_end`;
  without them it is 0.
- Terms the Wiktionary lists do not have, and so
  left as in the Grabar: `յարացոյց` / `յարացույց`
  (exemplar, from 2147), `տուտ` (1671), `ախեղծ`
  (1238), `վանգ` (1884), `զտրամորոշություն` (757).
- Slips and repeats in the Grabar, translated as
  they stand: at 3033 the third head is named
  `Երկրորդ` (the second is at 3030); 3393–3403 the two
  opinions on the ten orders are written twice; the
  punctuation of quotes is broken in places (738,
  746, 1264, 1469); the third volume's headings at
  1556–1675 repeat the table of contents of the
  chapters that follow.
- Words broken by the OCR (`Երկ րորդ`, `ո ՛ր`) were
  read as the words they should be.

## Part 3

Translated 2026-12-13 by Claude (Opus 5.5), status
`machine`. The Grabar was cut into sentences first
(1,344 Digilib lines became 3,513; no `։` without a
space). 3,513 lines on both sides, blank lines in
the same places, `Contents` identical (60 entries,
with `Գլուխ ԺԱ`, `ԺԲ`, `ԺԳ`). The title line is
`Հարցումների գիրք · 3/12`.

What it covers (line numbers in both files):

- 3–588 (Պրակ Է–ԺԹ): the angels, end of the third
  volume: the order of the nine choirs, their names,
  what is common and proper to them, hierarchy,
  grace, angel and soul, their number, their motion,
  why man needs writing (ԺԵ), love, the names of
  nine archangels, their hymns, how angels speak.
- 590–1056 (Պրակ Ա–Է): the demons: their fall,
  Satan's sin and the choir he fell from, the
  four living creatures of Ezekiel, nymphs and
  `քաջք`, how spirits appear, the fiery dragon
  (seven heads, ten horns, the tail), the threefold
  fall of Satan. 1058: the end of the third volume.
- 1060–1188: the fourth volume begins: its table of
  contents (sixty questions, on the six days).
- 1190–1438 (Պրակ Ա–Գ): God's work and man's,
  creation and providence, why the just are tempted.
- 1440–1677 (Պրակ Դ): that the world cannot be made
  not to be, and that a fallen virgin cannot become
  a virgin; why such a priest is not restored.
- 1679–2068 (Պրակ Ե–ԺԲ): power and act in God, no
  accident in God, the ten categories said of God
  (1816–1906), being from nothing, God acts by nature
  and by will, essence, person and place, God's
  simplicity and matter (against two natures,
  2040–2066).
- 2070–2343 (`Գլուխ ԺԱ`, Պրակ ԺԳ–ԺԶ): why God
  speaks by writing, the letter Ա (2110–2189),
  Genesis as `Ծնունդ` and `Արարած`, the making of
  the world (the Queen of Sheba's question, 2245),
  the four elements.
- 2345–2740 (Պրակ ԺԷ–ԻԲ): the earth unmoved, the
  shape and number of the heavens (twenty), their
  properties, light, the sun, the stars, the moon.
- 2742–3068 (`Գլուխ ԺԲ`, Պրակ ԻԳ–ԻԷ): the
  luminaries, the zodiac and the planets (with
  their Persian names), day, month, year, the week
  and the planet-gods, hours, the epact, the old
  Roman, Armenian and Hebrew reckonings of the first
  day, minutes, the six days, one day, Sunday, the
  last day.
- 3070–3510 (Պրակ ԻԸ–ԼԴ): the beginning of the
  day, fifteen meanings of "day", morning, noon,
  evening, night, the four seasons, seeds, time,
  the New Year and the names of the months
  (Armenian, Hebrew, Albanian, Georgian, Greek,
  Roman). 3512: `Գլուխ ԺԳ։` and the heading of the
  next chapter (on each of the elements).

Notes on the text and choices:

- The choirs are capitalised as names: Աթոռներ,
  Քերովբեներ, Սերովբեներ, Տերություններ,
  Զորություններ, Իշխանություններ, Պետություններ,
  Հրեշտակապետներ, Հրեշտակներ.
- Numbers written with letters are given in words
  where the sum is clear (Ժ, Ճ, Ռ in 349–360,
  the calendar in 2843–2977, the planets'
  periods). Kept as letters, marked `*`: `ԺՃՌ`
  (359), `ՍԲՃ` (2956), `ՑՊԽ` (2967).
- Kept as the text has them: `ալք`, `քաջք`,
  `հավերժահարս`; the planets' Persian names
  (`զոհալ`, `մուշթարի`, `մարեխ`, `շամս`, `զոհրա`,
  `օտարիտ`, `կամի` *); `Մեդոթ` (691; Methodius at
  989), `Սատիել` (991), `Հոմերոն` (2223),
  `Կրիտես` (2291), the Georgian and Albanian month
  names (3493–3495).
- Readings of words broken in the OCR: `ժամ` read as
  `տասն` (1818, the ten categories); `ի դ տարին`
  (2909, four years); `լուսնի` read as light (2545);
  `բաժան կենդանակերպ` read as twelve (2794 on);
  `զինուայ` as `զի նուազ` (3253); `քձ` as Christ
  (2755).
- Slips in the Grabar, translated as they stand:
  the numbering skips the third point (333–339);
  `մայր` after `հայր` (692–693); `ի չարութեան`
  twice (1037); `(Պրակ ԻԵ)` twice (2843, 3018; the
  second should be ԻԷ); the tenth and eleventh
  meanings of "day" both `ժամանակեան` (3148–3150);
  `Պրակ Դ` and `Պրակ Ե` twice (813/855, 869/909).
- Word plays on names, translated with a `*`: night
  `գիշեր` (2855, 3258), summer, autumn, winter,
  spring (3297–3344), the months (3460–3489).
- 46 lines end with ` *` (find them with
  `grep -n ' \*$'`); the check counts them as
  `no_end`, without them it is 0.
